import logging
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session
from typing import Any, Dict, List, Optional, Set, Tuple
from pydantic import BaseModel, Field

from app.database import get_db
from app.auth import get_current_user
from app.permissions import is_admin_user
from app.global_customization.configuration_builder import get_final_doctype_configuration
from app.global_customization.metadata_registry import (
    get_doctype_entry,
    is_registered_doctype,
    normalize_doctype_name
)
from app.global_customization.cache_manager import metadata_cache
from app.global_customization.validation_engine import (
    validate_custom_field_payload,
    validate_property_setter_payload
)
from app.global_customization.company_context import (
    resolve_validated_company_context,
    apply_company_filter
)
from app import models

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/customisation", tags=["Customisation Engine"])

_CLEARABLE_STRING_PROPERTIES = {"placeholder", "default_value", "options", "label"}


def _get_doctype_variants(doctype: str) -> Tuple[Set[str], Set[str]]:
    """
    Returns (target_variants, legacy_layout_variants) of normalized doctype keys
    strictly isolated to the specified DocType and its dynamically discovered aliases.
    """
    raw = (doctype or "").strip()
    clean_dt = normalize_doctype_name(raw)
    variants: Set[str] = set()
    if clean_dt:
        variants.add(clean_dt)
        variants.add(clean_dt.replace("_", "").replace("-", "").replace(" ", ""))

    entry = get_doctype_entry(raw)
    if entry:
        variants.add(normalize_doctype_name(entry.doctype))
        for alias in entry.aliases:
            norm_a = normalize_doctype_name(alias)
            if norm_a:
                variants.add(norm_a)

    legacy_variants: Set[str] = {f"{v}formlayout" for v in variants if v}
    return variants, legacy_variants


def _normalized_sql_expr(column):
    return func.lower(func.replace(func.replace(func.replace(column, " ", ""), "_", ""), "-", ""))


def _deduplicate_tabs(raw_tabs: Optional[List[Dict[str, Any]]]) -> List[Dict[str, Any]]:
    """
    Deduplicates tab definitions by normalized key and normalized label while
    preserving order and merging unique section_keys.
    """
    if not isinstance(raw_tabs, list):
        return []
    deduped: List[Dict[str, Any]] = []
    by_key: Dict[str, Dict[str, Any]] = {}
    by_label: Dict[str, Dict[str, Any]] = {}

    for tab in raw_tabs:
        if not isinstance(tab, dict):
            continue
        raw_label = str(tab.get("label") or tab.get("title") or tab.get("key") or "").strip()
        raw_key = str(tab.get("key") or tab.get("id") or raw_label).strip()
        norm_k = normalize_doctype_name(raw_key)
        norm_l = normalize_doctype_name(raw_label)
        if not norm_k and not norm_l:
            continue
        if norm_k in {"reviewsave", "reviewandsave"} or norm_l in {"reviewsave", "reviewandsave"}:
            continue

        existing = by_key.get(norm_k) or by_label.get(norm_l) or by_key.get(norm_l) or by_label.get(norm_k)
        incoming_sec_keys = tab.get("section_keys") if isinstance(tab.get("section_keys"), list) else []

        if existing is not None:
            if incoming_sec_keys:
                cur_keys = existing.setdefault("section_keys", [])
                seen_sk = {normalize_doctype_name(str(s)) for s in cur_keys}
                for sk in incoming_sec_keys:
                    sk_norm = normalize_doctype_name(str(sk))
                    if sk_norm and sk_norm not in seen_sk:
                        cur_keys.append(sk)
                        seen_sk.add(sk_norm)
            continue

        clean_tab: Dict[str, Any] = {
            "key": raw_key or raw_label,
            "label": raw_label or raw_key,
        }
        if tab.get("is_custom"):
            clean_tab["is_custom"] = True
        if incoming_sec_keys:
            seen_sk = set()
            clean_sk = []
            for sk in incoming_sec_keys:
                sk_norm = normalize_doctype_name(str(sk))
                if sk_norm and sk_norm not in seen_sk:
                    seen_sk.add(sk_norm)
                    clean_sk.append(sk)
            clean_tab["section_keys"] = clean_sk

        deduped.append(clean_tab)
        if norm_k:
            by_key[norm_k] = clean_tab
        if norm_l:
            by_label[norm_l] = clean_tab

    return deduped


def _is_legacy_layout_record(doctype_val: Optional[str], fieldname_val: Optional[str] = None) -> bool:
    dt_low = (doctype_val or "").strip().lower()
    fn_low = (fieldname_val or "").strip().lower()
    return dt_low.endswith("_form_layout") or dt_low.endswith("formlayout") or fn_low.endswith("_form_layout")


def _invalidate_doctype_cache(tenant_key: str, doctype: str, variants: Set[str]) -> None:
    clean_dt = normalize_doctype_name(doctype)
    if clean_dt:
        metadata_cache.invalidate_tenant(tenant_key, clean_dt)
    for v in variants:
        if v:
            metadata_cache.invalidate_tenant(tenant_key, v)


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
    is_child_table: bool = False


class CustomisationResolveResponse(BaseModel):
    doctype: str
    metadata_version: int = 1
    schema_version: int = 1
    layout_version: int = 1
    layout_revision: int = 0
    layout_type: str = "generated"
    has_canonical_layout: bool = False
    companion_fields: Dict[str, str] = {}
    widgets: Dict[str, Any] = {}
    fields: List[Dict[str, Any]]
    custom_fields: List[Dict[str, Any]]
    sections: List[Dict[str, Any]]
    tabs: List[Dict[str, Any]] = []
    child_tables: List[Dict[str, Any]] = []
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
    for any DocType (SQLAlchemy-backed, dynamic DB DocType, or custom UI form) within
    the authenticated user's tenant schema.
    """
    if not doctype or not doctype.strip():
        raise HTTPException(status_code=400, detail="DocType parameter cannot be empty.")

    clean_dt = doctype.strip()
    resolve_validated_company_context(db, current_user)
    entry = get_doctype_entry(clean_dt)
    target_dt = entry.doctype if entry else clean_dt

    try:
        resolved = get_final_doctype_configuration(
            doctype=target_dt,
            db=db,
            current_user=current_user,
            use_cache=True
        )
        return resolved
    except Exception as exc:
        logger.exception("Global configuration builder failed for '%s': %s", clean_dt, exc)
        raise HTTPException(
            status_code=500,
            detail=f"Failed to resolve customization configuration for '{clean_dt}': {exc}"
        )


class SaveCustomizationRequest(BaseModel):
    doctype: str
    sections: Optional[List[Dict[str, Any]]] = None
    tabs: Optional[List[Dict[str, Any]]] = None
    property_setters: Optional[List[Dict[str, Any]]] = None
    custom_fields: Optional[List[Dict[str, Any]]] = None
    expected_revision: Optional[int] = None
    view_type: str = "form"


@router.post("/save")
def save_doctype_customization(
    payload: SaveCustomizationRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Central Save Endpoint:
    Enforces administrator authorization, semantic validation, atomic tenant-isolated persistence
    (including custom field deletion sync and clearing empty PropertySetter overrides),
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

    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_key = company_ctx["tenant_key"]
    target_variants, legacy_variants = _get_doctype_variants(doctype)

    # Pre-validate payloads before mutating DB state
    if payload.sections is not None:
        if not isinstance(payload.sections, list) or len(payload.sections) == 0:
            raise HTTPException(status_code=400, detail="Sections must be a non-empty list.")
        seen_sec_keys: Set[str] = set()
        for idx, sec in enumerate(payload.sections):
            if not isinstance(sec, dict):
                raise HTTPException(status_code=400, detail=f"Section at index {idx} must be an object.")
            sec_key = str(sec.get("key") or "").strip().lower()
            if not sec_key:
                raise HTTPException(status_code=400, detail=f"Section at index {idx} is missing a key.")
            if sec_key in seen_sec_keys:
                raise HTTPException(status_code=400, detail=f"Duplicate section key '{sec.get('key')}' in payload.")
            seen_sec_keys.add(sec_key)
            cols = sec.get("columns", 2)
            try:
                cols_int = int(cols)
                if cols_int < 1 or cols_int > 4:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Section '{sec.get('key')}' columns must be between 1 and 4 (got {cols}).",
                    )
            except (TypeError, ValueError):
                raise HTTPException(
                    status_code=400,
                    detail=f"Section '{sec.get('key')}' has invalid columns value '{cols}'.",
                )

    validated_ps: List[Dict[str, Any]] = []
    if payload.property_setters is not None:
        for ps in payload.property_setters:
            prop_name = (ps.get("property") or ps.get("property_name") or "").strip().lower()
            val = ps.get("value")
            fn = (ps.get("fieldname") or "").strip()
            if not prop_name or not fn:
                continue
            val_check = validate_property_setter_payload(prop_name, val)
            if not val_check["valid"]:
                raise HTTPException(status_code=400, detail=val_check["error"])
            validated_ps.append({
                "fieldname": fn,
                "property": prop_name,
                "value": val,
                "delete": bool(ps.get("delete"))
            })

    validated_cfs: List[Dict[str, Any]] = []
    if payload.custom_fields is not None:
        seen_cf_names: Set[str] = set()
        for cf in payload.custom_fields:
            fn = (cf.get("fieldname") or "").strip()
            if not fn:
                continue
            fn_low = fn.lower()
            if fn_low in seen_cf_names:
                raise HTTPException(status_code=400, detail=f"Duplicate custom fieldname '{fn}' in payload.")
            val_check = validate_custom_field_payload(doctype, cf, db=db)
            if not val_check["valid"]:
                raise HTTPException(status_code=400, detail=val_check["error"])
            seen_cf_names.add(fn_low)
            validated_cfs.append({**cf, "fieldname": fn})

    saved_revision: Optional[int] = None
    try:
        # 2. Save / Update Form Layout (strictly scoped to current company & view_type)
        view_type = (payload.view_type or "form").strip().lower()
        if view_type not in ("form", "list"):
            view_type = "form"

        if payload.sections is not None:
            clean_tabs = _deduplicate_tabs(payload.tabs)
            tab_lookup: Dict[str, Dict[str, Any]] = {}
            for t in clean_tabs:
                tk_norm = normalize_doctype_name(t["key"])
                tl_norm = normalize_doctype_name(t["label"])
                if tk_norm:
                    tab_lookup[tk_norm] = t
                if tl_norm:
                    tab_lookup[tl_norm] = t

            normalized_sections: List[Dict[str, Any]] = []
            for sec in payload.sections:
                sec_copy = dict(sec)
                if clean_tabs:
                    raw_t = sec_copy.get("tab_key") or sec_copy.get("tab")
                    t_match = tab_lookup.get(normalize_doctype_name(str(raw_t or "")))
                    if t_match:
                        sec_copy["tab"] = t_match["label"]
                        sec_copy["tab_key"] = t_match["key"]
                normalized_sections.append(sec_copy)

            fl_data = {
                "sections": normalized_sections,
                "tabs": clean_tabs
            }
            all_layout_variants = list(target_variants | legacy_variants)
            fl_query = db.query(models.FormLayout).filter(
                _normalized_sql_expr(models.FormLayout.doctype).in_(all_layout_variants)
            )
            if view_type == "list":
                fl_query = fl_query.filter(models.FormLayout.view_type == "list")
            else:
                fl_query = fl_query.filter(
                    or_(models.FormLayout.view_type == "form", models.FormLayout.view_type.is_(None))
                )
            matching_layouts = apply_company_filter(fl_query, models.FormLayout, company_id).all()

            if matching_layouts:
                fl = matching_layouts[0]
                current_rev = int(getattr(fl, "layout_revision", None) or 1)
                if payload.expected_revision is not None and payload.expected_revision != current_rev:
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail=f"Customization for '{doctype}' was updated elsewhere (current revision {current_rev}, expected {payload.expected_revision}). Please reload and try again.",
                    )
                new_rev = current_rev + 1
                fl.doctype = doctype
                fl.view_type = view_type
                fl.company_id = company_id
                fl.layout_json = fl_data
                fl.layout_revision = new_rev
                fl.schema_version = 2
                saved_revision = new_rev
                for extra in matching_layouts[1:]:
                    db.delete(extra)
            else:
                if payload.expected_revision not in (None, 0):
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail=f"Customization state changed for '{doctype}' (current revision 0, expected {payload.expected_revision}). Please reload and try again.",
                    )
                new_rev = 1
                fl = models.FormLayout(
                    doctype=doctype,
                    view_type=view_type,
                    layout_json=fl_data,
                    layout_revision=new_rev,
                    schema_version=2,
                    company_id=company_id,
                )
                db.add(fl)
                saved_revision = new_rev

            # Clean up legacy layout records from CustomField table ONLY for this DocType and company
            if legacy_variants:
                legacy_cf_layouts = apply_company_filter(
                    db.query(models.CustomField).filter(
                        _normalized_sql_expr(models.CustomField.doctype).in_(list(legacy_variants))
                    ),
                    models.CustomField,
                    company_id
                ).all()
                for lcf in legacy_cf_layouts:
                    db.delete(lcf)

            # Clean up stale custom_column PropertySetters for this company when saving an authoritative layout
            if payload.property_setters is not None:
                submitted_col_fns = {
                    ps["fieldname"].lower()
                    for ps in validated_ps
                    if ps["property"] == "custom_column" and not ps["delete"]
                }
                existing_col_ps = apply_company_filter(
                    db.query(models.PropertySetter).filter(
                        _normalized_sql_expr(models.PropertySetter.doctype).in_(list(target_variants)),
                        func.lower(models.PropertySetter.property) == "custom_column"
                    ),
                    models.PropertySetter,
                    company_id
                ).all()
                for eps in existing_col_ps:
                    if (eps.fieldname or "").strip().lower() not in submitted_col_fns:
                        db.delete(eps)

        # 3. Sync Custom Fields (strictly scoped to current company)
        deleted_cf_names: Set[str] = set()
        if payload.custom_fields is not None:
            existing_cfs = [
                cf for cf in apply_company_filter(
                    db.query(models.CustomField).filter(
                        _normalized_sql_expr(models.CustomField.doctype).in_(list(target_variants))
                    ),
                    models.CustomField,
                    company_id
                ).all()
                if not _is_legacy_layout_record(cf.doctype, cf.fieldname)
            ]
            existing_cf_map: Dict[str, models.CustomField] = {}
            for ecf in existing_cfs:
                fn_low = (ecf.fieldname or "").strip().lower()
                if fn_low and fn_low not in existing_cf_map:
                    existing_cf_map[fn_low] = ecf
                elif fn_low:
                    db.delete(ecf)

            submitted_cf_names = {cf["fieldname"].lower() for cf in validated_cfs}

            # Delete custom fields removed by the user so they never reappear on reload
            for fn_low, ecf in existing_cf_map.items():
                if fn_low not in submitted_cf_names:
                    deleted_cf_names.add(fn_low)
                    db.delete(ecf)

            if deleted_cf_names:
                orphan_setters = apply_company_filter(
                    db.query(models.PropertySetter).filter(
                        _normalized_sql_expr(models.PropertySetter.doctype).in_(list(target_variants)),
                        func.lower(models.PropertySetter.fieldname).in_(list(deleted_cf_names))
                    ),
                    models.PropertySetter,
                    company_id
                ).all()
                for ops in orphan_setters:
                    db.delete(ops)

            for cf in validated_cfs:
                fn = cf["fieldname"]
                fn_low = fn.lower()
                existing_cf = existing_cf_map.get(fn_low)
                if not existing_cf:
                    existing_cf = apply_company_filter(
                        db.query(models.CustomField).filter(
                            models.CustomField.doctype == doctype,
                            models.CustomField.fieldname == fn
                        ),
                        models.CustomField,
                        company_id
                    ).first()

                if existing_cf:
                    existing_cf.doctype = doctype
                    existing_cf.company_id = company_id
                    existing_cf.label = cf.get("label", existing_cf.label)
                    existing_cf.fieldtype = cf.get("fieldtype", existing_cf.fieldtype)
                    existing_cf.options = cf.get("options") if "options" in cf else existing_cf.options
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
                        idx=cf.get("idx", 0),
                        company_id=company_id
                    )
                    db.add(new_cf)

        # 4. Sync / Upsert Property Setters (strictly scoped to current company)
        if payload.property_setters is not None:
            existing_ps_list = apply_company_filter(
                db.query(models.PropertySetter).filter(
                    _normalized_sql_expr(models.PropertySetter.doctype).in_(list(target_variants))
                ),
                models.PropertySetter,
                company_id
            ).all()
            ps_map: Dict[Tuple[str, str], models.PropertySetter] = {}
            for eps in existing_ps_list:
                key = ((eps.fieldname or "").strip().lower(), (eps.property or "").strip().lower())
                if key not in ps_map:
                    ps_map[key] = eps
                else:
                    db.delete(eps)

            for ps in validated_ps:
                prop_name = ps["property"]
                fn = ps["fieldname"]
                fn_low = fn.lower()
                if fn_low in deleted_cf_names:
                    continue
                val = ps["value"]
                should_delete = ps["delete"] or (
                    prop_name in _CLEARABLE_STRING_PROPERTIES and (val is None or str(val) == "")
                )

                existing_ps = ps_map.get((fn_low, prop_name))
                if not existing_ps:
                    existing_ps = apply_company_filter(
                        db.query(models.PropertySetter).filter(
                            models.PropertySetter.doctype == doctype,
                            models.PropertySetter.fieldname == fn,
                            models.PropertySetter.property == prop_name
                        ),
                        models.PropertySetter,
                        company_id
                    ).first()

                if should_delete:
                    if existing_ps:
                        db.delete(existing_ps)
                    continue

                safe_val = str(val) if val is not None else ""
                if existing_ps:
                    existing_ps.doctype = doctype
                    existing_ps.company_id = company_id
                    existing_ps.value = safe_val
                else:
                    new_ps = models.PropertySetter(
                        doctype=doctype,
                        fieldname=fn,
                        property=prop_name,
                        value=safe_val,
                        company_id=company_id
                    )
                    db.add(new_ps)

        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        logger.exception("Failed saving customization for DocType '%s'", doctype)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save customization for '{doctype}': {exc}"
        )

    # 5. Invalidate company-scoped tenant cache across all DocType variants
    _invalidate_doctype_cache(tenant_key, doctype, target_variants)

    return {
        "status": "success",
        "detail": f"Customization for DocType '{doctype}' saved successfully.",
        "layout_revision": saved_revision,
    }


@router.delete("/reset/{doctype}")
def reset_doctype_customization(
    doctype: str,
    mode: str = Query("all", description="'layout' resets sections/tabs/positions only; 'all' resets layouts, property setters, and custom fields."),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Central Reset Endpoint:
    - mode='layout': Deletes FormLayout (plus `custom_column` property setters) while preserving
      custom_fields and label/required/hidden/read_only PropertySetters.
    - mode='all' (default): Deletes FormLayout, PropertySetters, and CustomFields for the DocType.
    """
    user_roles = current_user.get("roles") or [current_user.get("role")]
    if not is_admin_user(user_roles):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators are authorized to reset DocType customizations."
        )

    clean_input = (doctype or "").strip()
    if not clean_input:
        raise HTTPException(status_code=400, detail="DocType parameter cannot be empty.")

    reset_mode = (mode or "all").strip().lower()
    if reset_mode not in ("layout", "all"):
        raise HTTPException(status_code=400, detail="Reset mode must be 'layout' or 'all'.")

    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_key = company_ctx["tenant_key"]
    target_variants, legacy_variants = _get_doctype_variants(clean_input)
    all_layout_variants = list(target_variants | legacy_variants)

    try:
        # 1. Delete Form Layouts strictly matching target DocType and current company
        for fl in apply_company_filter(
            db.query(models.FormLayout).filter(
                _normalized_sql_expr(models.FormLayout.doctype).in_(all_layout_variants)
            ),
            models.FormLayout,
            company_id
        ).all():
            db.delete(fl)

        if reset_mode == "layout":
            # Only remove column positioning overrides so labels/required/custom_fields survive
            for ps in apply_company_filter(
                db.query(models.PropertySetter).filter(
                    _normalized_sql_expr(models.PropertySetter.doctype).in_(list(target_variants)),
                    func.lower(models.PropertySetter.property) == "custom_column",
                ),
                models.PropertySetter,
                company_id
            ).all():
                db.delete(ps)
        else:
            # 2. Delete ALL Property Setters strictly matching target DocType and current company
            for ps in apply_company_filter(
                db.query(models.PropertySetter).filter(
                    _normalized_sql_expr(models.PropertySetter.doctype).in_(list(target_variants))
                ),
                models.PropertySetter,
                company_id
            ).all():
                db.delete(ps)

            # 3. Delete Custom Fields strictly matching target DocType and current company
            for cf in apply_company_filter(
                db.query(models.CustomField).filter(
                    _normalized_sql_expr(models.CustomField.doctype).in_(all_layout_variants)
                ),
                models.CustomField,
                company_id
            ).all():
                db.delete(cf)

        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        logger.exception("Failed resetting customization for DocType '%s'", clean_input)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to reset customization for '{clean_input}': {exc}"
        )

    # 4. Invalidate company-scoped cache across all DocType variants
    _invalidate_doctype_cache(tenant_key, clean_input, target_variants)

    return {
        "status": "success",
        "mode": reset_mode,
        "detail": (
            f"Layout for DocType '{doctype}' reset to canonical defaults (custom fields preserved)."
            if reset_mode == "layout"
            else f"All customizations for DocType '{doctype}' reset to standard defaults."
        ),
    }

