"""
Customization Manager for CRM DocTypes.

Interfaces with the existing multi-tenant database tables:
- `custom_fields`
- `property_setters`
- `form_layouts`
- `role_field_permissions`
- `user_field_permissions`
- `user_section_permissions`
Preserving search_path tenant isolation and company_id consistency.
"""

from typing import Dict, List, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models
from app.services.customisation_service import (
    fetch_custom_fields as _svc_fetch_custom_fields,
    fetch_property_setters as _svc_fetch_property_setters,
    fetch_saved_layout as _svc_fetch_saved_layout
)
from .metadata_registry import normalize_doctype_name


def fetch_custom_fields_for_doctype(doctype: str, db: Session, company_id: Optional[str] = None) -> List[Dict[str, Any]]:
    """
    Retrieves company-isolated custom fields using existing service logic,
    safely handling DocType name variations.
    """
    return _svc_fetch_custom_fields(doctype, db, company_id=company_id)


def fetch_property_setters_for_doctype(doctype: str, db: Session, company_id: Optional[str] = None) -> Dict[str, Dict[str, Any]]:
    """
    Retrieves company-isolated PropertySetter overrides for a DocType.
    """
    return _svc_fetch_property_setters(doctype, db, company_id=company_id)


def fetch_saved_layout_for_doctype(doctype: str, db: Session, company_id: Optional[str] = None) -> Optional[List[Dict[str, Any]]]:
    """
    Retrieves company-isolated saved form layout from form_layouts table.
    """
    return _svc_fetch_saved_layout(doctype, db, company_id=company_id)


def fetch_saved_tabs_for_doctype(doctype: str, db: Session, company_id: Optional[str] = None) -> Optional[List[Dict[str, Any]]]:
    """
    Retrieves company-isolated saved form tabs from form_layouts table.
    """
    from app.services.customisation_service import fetch_saved_tabs as _svc_fetch_saved_tabs
    return _svc_fetch_saved_tabs(doctype, db, company_id=company_id)


def fetch_layout_revision_for_doctype(doctype: str, db: Session, company_id: Optional[str] = None, view_type: str = "form") -> int:
    """
    Retrieves current DB layout revision for optimistic locking and multi-worker cache validation.
    """
    try:
        from app.services.customisation_service import fetch_layout_revision as _svc_fetch_layout_revision
        return _svc_fetch_layout_revision(doctype, db, company_id=company_id, view_type=view_type)
    except Exception:
        return 0


def fetch_role_field_permissions(
    doctype: str,
    roles: List[str],
    db: Session
) -> Dict[str, Dict[str, bool]]:
    """
    Fetches role-based field permissions for the specified roles and DocType.
    Returns mapping: fieldname.lower() -> {"can_view": bool, "can_edit": bool}
    Aggregates across multiple roles with permissive OR:
    if any role grants can_view=True, can_view is True.
    """
    if not roles or not hasattr(db, "query"):
        return {}

    clean_dt = normalize_doctype_name(doctype)
    perms_map: Dict[str, Dict[str, bool]] = {}

    try:
        # Match against variations: canonical name, clean name, raw doctype
        query = db.query(models.RoleFieldPermission).filter(
            models.RoleFieldPermission.role_name.in_(roles)
        )
        all_perms = query.all()
        for p in all_perms:
            p_dt = normalize_doctype_name(p.doctype or "")
            if p_dt == clean_dt:
                fn = (p.field_name or "").strip().lower()
                if fn not in perms_map:
                    perms_map[fn] = {"can_view": bool(p.can_view), "can_edit": bool(p.can_edit)}
                else:
                    perms_map[fn]["can_view"] = perms_map[fn]["can_view"] or bool(p.can_view)
                    perms_map[fn]["can_edit"] = perms_map[fn]["can_edit"] or bool(p.can_edit)
    except Exception:
        # Graceful degradation if permissions table is unmigrated or unavailable in session
        pass

    return perms_map


def fetch_user_field_permissions(
    doctype: str,
    user_id: int,
    db: Session
) -> Dict[str, Dict[str, bool]]:
    """
    Fetches user-specific field permissions for a given user and DocType.
    Returns mapping: fieldname.lower() -> {"is_hidden": bool}
    """
    if not user_id or not hasattr(db, "query"):
        return {}

    clean_dt = normalize_doctype_name(doctype)
    user_perms: Dict[str, Dict[str, bool]] = {}

    try:
        query = db.query(models.UserFieldPermission).filter(
            models.UserFieldPermission.user_id == user_id
        )
        all_perms = query.all()
        for p in all_perms:
            p_dt = normalize_doctype_name(p.doctype or "")
            if p_dt == clean_dt:
                fn = (p.field_name or "").strip().lower()
                user_perms[fn] = {"is_hidden": bool(p.is_hidden)}
    except Exception:
        pass

    return user_perms


def fetch_user_section_permissions(
    doctype: str,
    user_id: int,
    db: Session
) -> Dict[str, Dict[str, bool]]:
    """
    Fetches user-specific section permissions for a given user and DocType.
    Returns mapping: section_key.lower() -> {"can_view": bool, "can_edit": bool}
    """
    if not user_id or not hasattr(db, "query"):
        return {}

    clean_dt = normalize_doctype_name(doctype)
    sec_perms: Dict[str, Dict[str, bool]] = {}

    try:
        query = db.query(models.UserSectionPermission).filter(
            models.UserSectionPermission.user_id == user_id
        )
        all_perms = query.all()
        for p in all_perms:
            p_dt = normalize_doctype_name(p.doctype or "")
            if p_dt == clean_dt:
                sk = (p.section or "").strip().lower()
                sec_perms[sk] = {"can_view": bool(p.can_view), "can_edit": bool(p.can_edit)}
    except Exception:
        pass

    return sec_perms
