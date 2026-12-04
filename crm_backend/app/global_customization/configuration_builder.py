"""
Configuration Builder for CRM Customization.

Unifies all customization layers according to approved precedence rules:
  1. Base Metadata: Extracted from SQLAlchemy models via metadata_extractor.
  2. Standard / Canonical Layout: Tier 2 canonical definitions.
  3. Saved Form Layout: Tier 1 persisted tenant layout overrides.
  4. Custom Fields: Injected into respective sections with full type and persistence attributes.
  5. PropertySetter Overrides: Label, hidden, read_only, required, options, placeholder, default_value.
  6. Role & User Security Permissions: Highest precedence (can_view=False forces hidden=True;
     can_edit=False forces read_only=True; user field hide; user section hide).
     Security overrides display customization strictly.

Produces a standardized, fully backward-compatible configuration payload.
"""

from typing import Dict, List, Any, Optional
from sqlalchemy.orm import Session

from .metadata_registry import get_doctype_entry, find_model_for_doctype, normalize_doctype_name
from .metadata_extractor import extract_doctype_metadata
from .layout_extractor import extract_doctype_layout
from .layout_reconciler import reconcile_layout
from .customization_manager import (
    fetch_custom_fields_for_doctype,
    fetch_property_setters_for_doctype,
    fetch_saved_layout_for_doctype,
    fetch_saved_tabs_for_doctype,
    fetch_layout_revision_for_doctype,
    fetch_role_field_permissions,
    fetch_user_field_permissions,
    fetch_user_section_permissions
)
from .validation_engine import validate_final_configuration
from .cache_manager import metadata_cache
from .company_context import resolve_validated_company_context


def get_final_doctype_configuration(
    doctype: str,
    db: Session,
    current_user: Optional[Dict[str, Any]] = None,
    use_cache: bool = True
) -> Dict[str, Any]:
    """
    Central Configuration Compiler:
    Produces the unified customization payload for any DocType under the current company.
    Output is strictly compatible with existing frontend hook expectations.
    """
    clean_dt = normalize_doctype_name(doctype)
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_cache_key = company_ctx["tenant_key"]

    # Extract user identity and role context
    user_id: Optional[int] = None
    user_roles: List[str] = []
    if current_user:
        if isinstance(current_user, dict):
            user_id = current_user.get("user_id") or current_user.get("id")
            raw_role = current_user.get("role")
            raw_roles = current_user.get("roles") or []
        else:
            user_id = getattr(current_user, "id", None)
            raw_role = getattr(current_user, "role", None)
            raw_roles = getattr(current_user, "roles", None) or []
        if isinstance(raw_roles, list):
            user_roles = [str(r) for r in raw_roles if r]
        elif isinstance(raw_roles, str):
            user_roles = [raw_roles]
        if raw_role and str(raw_role) not in user_roles:
            user_roles.append(str(raw_role))

    # Context key for tenant-company-role-user cache isolation
    roles_str = ",".join(sorted([r.lower() for r in user_roles]))
    user_context = f"{roles_str}:uid_{user_id or 0}"

    current_revision = fetch_layout_revision_for_doctype(doctype, db, company_id=company_id)

    # 1. Check company-scoped tenant cache (validated against DB layout revision for cross-worker freshness)
    if use_cache:
        cached_conf = metadata_cache.get_tenant_configuration(
            tenant_key=tenant_cache_key,
            doctype=clean_dt,
            user_context=user_context,
            expected_revision=current_revision,
        )
        if cached_conf:
            return cached_conf

    # 2. Base metadata extraction (with immutable base cache)
    base_meta = metadata_cache.get_base_metadata(clean_dt) if use_cache else None
    if not base_meta:
        try:
            base_meta = extract_doctype_metadata(doctype, db=db)
            if use_cache and base_meta.get("category") != "dynamic_empty":
                metadata_cache.set_base_metadata(clean_dt, base_meta)
        except ValueError:
            base_meta = {
                "doctype": doctype,
                "model_name": doctype,
                "table_name": "",
                "category": "dynamic_empty",
                "primary_key": "id",
                "is_child_table": False,
                "has_custom_fields_column": False,
                "fields": [],
                "relationships": [],
                "child_tables": []
            }

    # 3. Retrieve company-isolated customization entities
    custom_fields = fetch_custom_fields_for_doctype(doctype, db, company_id=company_id)
    property_overrides = fetch_property_setters_for_doctype(doctype, db, company_id=company_id)
    saved_layout = fetch_saved_layout_for_doctype(doctype, db, company_id=company_id)
    saved_tabs = fetch_saved_tabs_for_doctype(doctype, db, company_id=company_id)

    # 4. Retrieve role and user field/section permissions
    role_perms = fetch_role_field_permissions(doctype, user_roles, db) if user_roles else {}
    user_field_perms = fetch_user_field_permissions(doctype, user_id, db) if user_id else {}
    user_section_perms = fetch_user_section_permissions(doctype, user_id, db) if user_id else {}

    # 5. Resolve layout according to 3-Tier Strategy + Reconcile against live metadata
    layout_resolution = extract_doctype_layout(
        doctype=doctype,
        fields=base_meta["fields"],
        child_tables=base_meta.get("child_tables", []),
        saved_layout=saved_layout,
        saved_tabs=saved_tabs
    )
    reconciled = reconcile_layout(
        doctype=base_meta["doctype"],
        sections=layout_resolution["sections"],
        tabs=layout_resolution.get("tabs", []),
        base_fields=base_meta["fields"],
        custom_fields=custom_fields,
        child_tables=base_meta.get("child_tables", []),
        canonical_spec=layout_resolution.get("canonical_spec"),
        is_saved_layout=bool(saved_layout),
    )
    resolved_sections = reconciled["sections"]
    resolved_tabs = reconciled["tabs"]
    companion_fields = reconciled.get("companion_fields") or {}
    widgets_meta = reconciled.get("widgets") or {}

    # 6. Build lookup map for fast base field merging
    base_fields_map: Dict[str, Dict[str, Any]] = {
        f["fieldname"].lower(): dict(f) for f in base_meta["fields"]
    }
    for cf in custom_fields:
        cf_copy = dict(cf)
        cf_copy["is_custom"] = True
        base_fields_map[cf["fieldname"].lower()] = cf_copy

    # Helper: Apply PropertySetter overrides, followed by Security Permissions (Highest Precedence)
    def apply_overrides_and_permissions(f_dict: Dict[str, Any]) -> Dict[str, Any]:
        fn = (f_dict.get("fieldname") or "").lower()
        clean_fn = fn.replace("_", "")
        overrides = property_overrides.get(fn) or property_overrides.get(clean_fn) or {}

        resolved = dict(f_dict)
        # PropertySetter Overrides
        if "label" in overrides:
            resolved["label"] = overrides["label"]
            resolved["is_label_customized"] = True
        if "hidden" in overrides:
            resolved["hidden"] = bool(overrides["hidden"])
        if "required" in overrides:
            resolved["required"] = bool(overrides["required"])
        if "read_only" in overrides:
            resolved["read_only"] = bool(overrides["read_only"])
        if "default_value" in overrides:
            resolved["default_value"] = overrides["default_value"]
        if "placeholder" in overrides:
            resolved["placeholder"] = overrides["placeholder"]
        if "options" in overrides:
            resolved["options"] = overrides["options"]
        if "custom_column" in overrides:
            resolved["custom_column"] = overrides["custom_column"]

        # Security Permissions Overlay (Absolute highest precedence)
        # A) Role Field Permissions
        if fn in role_perms:
            rp = role_perms[fn]
            if rp.get("can_view") is False:
                resolved["hidden"] = True
                resolved["permission_hidden"] = True
            if rp.get("can_edit") is False:
                resolved["read_only"] = True
                resolved["permission_read_only"] = True

        # B) User Field Permissions
        if fn in user_field_perms:
            up = user_field_perms[fn]
            if up.get("is_hidden") is True:
                resolved["hidden"] = True
                resolved["user_permission_hidden"] = True

        return resolved

    # 7. Apply overrides and permissions across all resolved sections
    final_sections: List[Dict[str, Any]] = []
    seen_fieldnames = set()

    for sec in resolved_sections:
        sec_copy = dict(sec)
        sec_key = (sec_copy.get("key") or "").strip().lower()

        # Check section permissions
        if sec_key in user_section_perms:
            usp = user_section_perms[sec_key]
            if usp.get("can_view") is False:
                sec_copy["hidden"] = True
            if usp.get("can_edit") is False:
                sec_copy["read_only"] = True

        sec_fields = []
        for f in sec.get("fields", []):
            fn = f.get("fieldname")
            if not fn:
                continue
            fn_low = fn.lower()
            # Never resurrect a deleted custom field lingering inside saved FormLayout JSON
            if f.get("is_custom") and fn_low not in base_fields_map:
                continue
            base_def = base_fields_map.get(fn_low) or dict(f)
            merged = {**base_def, **f}
            if not f.get("is_custom") and (f.get("options") in (None, "")) and base_def.get("options"):
                merged["options"] = base_def["options"]
            resolved_field = apply_overrides_and_permissions(merged)
            sec_fields.append(resolved_field)
            seen_fieldnames.add(fn_low)
        sec_copy["fields"] = sec_fields
        final_sections.append(sec_copy)

    # 8. Append any unplaced custom fields to their matching section or the last section (or create one)
    unplaced_custom = [
        cf for cf in custom_fields
        if cf.get("fieldname", "").lower() not in seen_fieldnames
    ]
    if unplaced_custom:
        if not final_sections:
            final_sections.append({
                "key": "custom_section",
                "label": "Custom Fields",
                "columns": 2,
                "hidden": False,
                "read_only": False,
                "mandatory": False,
                "is_custom": True,
                "fields": []
            })
        for cf in unplaced_custom:
            cf_sec_norm = normalize_doctype_name(cf.get("section") or "")
            target_sec = next(
                (
                    s for s in final_sections
                    if cf_sec_norm and (
                        normalize_doctype_name(s.get("key") or "") == cf_sec_norm
                        or normalize_doctype_name(s.get("label") or "") == cf_sec_norm
                    )
                ),
                final_sections[-1]
            )
            cf_resolved = apply_overrides_and_permissions(dict(cf))
            cf_resolved["is_custom"] = True
            target_sec.setdefault("fields", []).append(cf_resolved)
            seen_fieldnames.add(cf.get("fieldname", "").lower())

    # 9. Compile flattened list of all resolved fields (base fields + custom fields)
    all_resolved_fields = []
    seen_all_fields = set()
    for sf in base_meta["fields"]:
        fn = sf["fieldname"].lower()
        base_def = base_fields_map.get(fn, sf)
        all_resolved_fields.append(apply_overrides_and_permissions(base_def))
        seen_all_fields.add(fn)

    for cf in custom_fields:
        fn = cf["fieldname"].lower()
        if fn not in seen_all_fields:
            cf_def = base_fields_map.get(fn, cf)
            all_resolved_fields.append(apply_overrides_and_permissions(cf_def))
            seen_all_fields.add(fn)

    has_column = bool(base_meta.get("has_custom_fields_column", False))

    final_payload = {
        "doctype": base_meta["doctype"],
        "metadata_version": 2,
        "schema_version": reconciled.get("schema_version", 1),
        "layout_version": reconciled.get("layout_version", 1),
        "layout_revision": current_revision,
        "layout_type": reconciled.get("layout_type", layout_resolution.get("layout_type", "generated")),
        "has_canonical_layout": bool(
            layout_resolution.get("canonical_spec")
            and layout_resolution["canonical_spec"].get("layout_type") == "canonical"
        ),
        "companion_fields": companion_fields,
        "widgets": widgets_meta,
        "fields": all_resolved_fields,
        "custom_fields": custom_fields,
        "sections": final_sections,
        "property_overrides": property_overrides,
        "layout": saved_layout,
        "saved_layout": saved_layout,
        "has_saved_layout": bool(saved_layout),
        "relationships": base_meta.get("relationships", []),
        "child_tables": base_meta.get("child_tables", []),
        "tabs": resolved_tabs,
        "layout_tier": layout_resolution.get("tier", 3),
        "layout_accuracy": layout_resolution.get("layout_accuracy", "generated"),
        "is_exact_layout": layout_resolution.get("is_exact_layout", False),
        "capabilities": {
            "supports_custom_fields_persistence": has_column,
            "has_custom_fields_column": has_column,
            "is_item_master": bool(base_meta.get("is_item_master", False)),
            "is_child_table": bool(base_meta.get("is_child_table", False))
        }
    }

    # 10. Semantic validation check on compiled configuration
    validation_res = validate_final_configuration(final_payload)
    if not validation_res["valid"]:
        final_payload["configuration_warnings"] = validation_res.get("errors", [])

    # 11. Cache per tenant, company, and user context (stamped with DB layout_revision)
    if use_cache:
        metadata_cache.set_tenant_configuration(
            tenant_key=tenant_cache_key,
            doctype=clean_dt,
            data=final_payload,
            user_context=user_context,
            revision=current_revision,
        )

    return final_payload
