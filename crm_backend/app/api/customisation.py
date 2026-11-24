from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.database import get_db
from app.auth import get_current_user
from app.permissions import is_admin_user
from app.services.customisation_service import resolve_doctype_customisation as legacy_resolve
from app.global_customization.configuration_builder import get_final_doctype_configuration
from app.global_customization.metadata_registry import is_registered_doctype, normalize_doctype_name
from app.global_customization.cache_manager import metadata_cache
from app.global_customization.validation_engine import (
    validate_custom_field_payload,
    validate_property_setter_payload
)
from app import models

router = APIRouter(prefix="/api/customisation", tags=["Customisation Engine"])


class FieldMetadata(BaseModel):
    fieldname: str
    label: str
    fieldtype: str
    options: Optional[str] = None
    is_custom: bool = False
    required: bool = False
    hidden: bool = False
    read_only: bool = False
    default_value: Optional[Any] = None
    placeholder: Optional[str] = None
    custom_column: Optional[str] = None


class SectionMetadata(BaseModel):
    key: str
    label: str
    columns: int = 2
    hidden: bool = False
    read_only: bool = False
    mandatory: bool = False
    is_custom: bool = False
    fields: List[Dict[str, Any]] = []


class CapabilitiesMetadata(BaseModel):
    supports_custom_fields_persistence: bool
    has_custom_fields_column: bool
    is_item_master: bool = False


class CustomisationResolveResponse(BaseModel):
    doctype: str
    metadata_version: int = 1
    fields: List[Dict[str, Any]]
    custom_fields: List[Dict[str, Any]]
    sections: List[Dict[str, Any]]
    property_overrides: Dict[str, Dict[str, Any]]
    layout: Optional[Any] = None
    has_saved_layout: bool
    capabilities: CapabilitiesMetadata


@router.get("/resolve/{doctype}", response_model=CustomisationResolveResponse)
def resolve_customisation(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Central API Resolver:
    Resolves standard schema, custom fields, PropertySetter overrides, and saved layout
    for any DocType within the authenticated user's tenant schema.
    Powered by the Centralized Global Customization Engine with transparent legacy fallback.
    """
    if not doctype or not doctype.strip():
        raise HTTPException(status_code=400, detail="DocType parameter cannot be empty.")

    clean_dt = doctype.strip()

    try:
        if is_registered_doctype(clean_dt):
            resolved = get_final_doctype_configuration(
                doctype=clean_dt,
                db=db,
                current_user=current_user,
                use_cache=True
            )
            return resolved
    except Exception as e:
        # Fallback safely to legacy resolver if any edge case occurs
        pass

    return legacy_resolve(doctype=clean_dt, db=db, current_user=current_user)


class SaveCustomizationRequest(BaseModel):
    doctype: str
    sections: Optional[List[Dict[str, Any]]] = None
    property_setters: Optional[List[Dict[str, Any]]] = None
    custom_fields: Optional[List[Dict[str, Any]]] = None


@router.post("/save")
def save_doctype_customization(
    payload: SaveCustomizationRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Central Save Endpoint:
    Enforces administrator authorization, semantic validation, tenant-isolated persistence,
    and cache invalidation across sections, property setters, and custom fields.
    """
    # 1. Authorize: Only administrator roles can customize forms
    user_roles = current_user.get("roles") or [current_user.get("role")]
    if not is_admin_user(user_roles):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators are authorized to customize DocTypes."
        )

    doctype = payload.doctype.strip()
    if not doctype:
        raise HTTPException(status_code=400, detail="DocType cannot be empty.")

    clean_dt = normalize_doctype_name(doctype)
    active_schema = getattr(db, "active_schema", "public")
    clean_target = clean_dt.replace(" ", "").replace("_", "").lower()

    def is_target_doctype(d: str) -> bool:
        if not d:
            return False
        d_norm = d.strip().lower().replace(" ", "").replace("_", "")
        return (
            d_norm in [clean_target, f"{clean_target}formlayout"]
            or d_norm.startswith(f"{clean_target}formlayout")
            or d.strip().lower() in [doctype.lower(), f"{clean_target}_form_layout", f"{clean_dt}_form_layout"]
        )

    # 2. Save / Update Form Layout
    if payload.sections is not None:
        matching_layouts = [
            l for l in db.query(models.FormLayout).all()
            if is_target_doctype(l.doctype) or l.doctype == doctype
        ]
        if matching_layouts:
            fl = matching_layouts[0]
            fl.doctype = doctype
            fl.layout_json = payload.sections
            for extra in matching_layouts[1:]:
                db.delete(extra)
        else:
            fl = models.FormLayout(doctype=doctype, layout_json=payload.sections)
            db.add(fl)

        # Clean up legacy layout records from CustomField table so they never ghost or override FormLayout
        legacy_cf_layouts = [
            cf for cf in db.query(models.CustomField).all()
            if (cf.doctype or "").strip().lower().replace(" ", "").replace("_", "") == f"{clean_target}formlayout"
            or (cf.doctype or "").strip().lower().startswith(f"{clean_target}_form_layout")
        ]
        for lcf in legacy_cf_layouts:
            db.delete(lcf)

    # 3. Save / Upsert Property Setters
    if payload.property_setters:
        for ps in payload.property_setters:
            prop_name = (ps.get("property") or ps.get("property_name") or "").strip().lower()
            val = ps.get("value")
            fn = ps.get("fieldname")
            if not prop_name or not fn:
                continue

            val_check = validate_property_setter_payload(prop_name, val)
            if not val_check["valid"]:
                raise HTTPException(status_code=400, detail=val_check["error"])

            existing_ps = db.query(models.PropertySetter).filter(
                models.PropertySetter.doctype == doctype,
                models.PropertySetter.fieldname == fn,
                models.PropertySetter.property == prop_name
            ).first()

            safe_val = str(val) if val is not None else ""
            if existing_ps:
                existing_ps.value = safe_val
            else:
                new_ps = models.PropertySetter(
                    doctype=doctype,
                    fieldname=fn,
                    property=prop_name,
                    value=safe_val
                )
                db.add(new_ps)

    # 4. Save Custom Fields
    if payload.custom_fields:
        for cf in payload.custom_fields:
            fn = cf.get("fieldname")
            if not fn:
                continue
            val_check = validate_custom_field_payload(doctype, cf)
            if not val_check["valid"]:
                raise HTTPException(status_code=400, detail=val_check["error"])

            existing_cf = db.query(models.CustomField).filter(
                models.CustomField.doctype == doctype,
                models.CustomField.fieldname == fn
            ).first()

            if existing_cf:
                existing_cf.label = cf.get("label", existing_cf.label)
                existing_cf.fieldtype = cf.get("fieldtype", existing_cf.fieldtype)
                existing_cf.options = cf.get("options", existing_cf.options)
                existing_cf.section = cf.get("section", existing_cf.section)
                existing_cf.idx = cf.get("idx", existing_cf.idx)
            else:
                new_cf = models.CustomField(
                    doctype=doctype,
                    fieldname=fn,
                    label=cf.get("label", fn),
                    fieldtype=cf.get("fieldtype", "Data"),
                    options=cf.get("options"),
                    section=cf.get("section", "main"),
                    idx=cf.get("idx", 0)
                )
                db.add(new_cf)

    db.commit()

    # 5. Invalidate tenant cache so next resolve delivers fresh data
    metadata_cache.invalidate_tenant(active_schema, clean_dt)

    return {"status": "success", "detail": f"Customization for DocType '{doctype}' saved successfully."}


@router.delete("/reset/{doctype}")
def reset_doctype_customization(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Central Reset Endpoint:
    Enforces administrator authorization, deletes tenant-specific layouts and property setters,
    and invalidates the tenant cache for the target DocType.
    """
    user_roles = current_user.get("roles") or [current_user.get("role")]
    if not is_admin_user(user_roles):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators are authorized to reset DocType customizations."
        )

    clean_dt = normalize_doctype_name(doctype)
    active_schema = getattr(db, "active_schema", "public")
    clean_target = clean_dt.replace(" ", "").replace("_", "").lower()

    def is_target_doctype(d: str) -> bool:
        if not d:
            return False
        d_norm = d.strip().lower().replace(" ", "").replace("_", "")
        return (
            d_norm in [clean_target, f"{clean_target}formlayout"]
            or d_norm.startswith(f"{clean_target}formlayout")
            or d.strip().lower() in [doctype.lower(), f"{clean_target}_form_layout", f"{clean_dt}_form_layout"]
        )

    # 1. Delete Form Layouts (all naming variants)
    all_layouts = db.query(models.FormLayout).all()
    for l in all_layouts:
        if is_target_doctype(l.doctype) or l.doctype == doctype:
            db.delete(l)

    # 2. Delete Property Setters (all naming variants)
    all_setters = db.query(models.PropertySetter).all()
    for s in all_setters:
        if is_target_doctype(s.doctype) or s.doctype == doctype:
            db.delete(s)

    # 3. Delete Custom Fields for this DocType (including legacy _form_layout fields)
    all_cfs = db.query(models.CustomField).all()
    for cf in all_cfs:
        if (
            is_target_doctype(cf.doctype)
            or cf.doctype == doctype
            or (cf.fieldname or "").startswith(f"{clean_target}_form_layout")
            or (cf.fieldname or "") == f"{clean_target}_form_layout"
        ):
            db.delete(cf)

    db.commit()

    # 4. Invalidate tenant cache
    metadata_cache.invalidate_tenant(active_schema, clean_dt)

    return {"status": "success", "detail": f"Customization for DocType '{doctype}' reset to standard defaults."}

