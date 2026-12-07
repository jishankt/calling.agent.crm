"""
Idempotent Metadata Reconciliation Engine.

Reconciles a resolved layout (Tier 1 saved / Tier 2 canonical / Tier 3 generated)
against the live DocType SQLAlchemy columns + custom fields so:
  - Legacy field aliases (e.g. `address_line1` -> `address_line_1`) normalize safely
    while retaining all user customizations (`label`, `order`, `hidden`, `custom_column`).
  - Newly added standard model columns appear in their canonical/default section
    without overwriting customized placements or spawning synthetic sections.
  - Removed fields / deleted custom fields do not linger as dangling references.
  - Companion fields owned by composite widgets are excluded from standalone render.
  - Section column counts strictly clamp to 1..4 consistently.
"""

import copy
from typing import Dict, List, Any, Optional, Set
from .metadata_registry import normalize_doctype_name

AUDIT_FIELD_KEYS: Set[str] = {
    "id", "created_at", "updated_at", "created_by", "updated_by", "company_id", "custom_fields"
}

LEGACY_SECTION_ALIASES: Dict[str, str] = {
    "primary_details": "main_info",
    "lead_details": "main_info",
    "address_contacts": "address",
    "contact_address": "address",
    "more_info": "additional_info",
    "additional_information": "additional_info",
}


def clamp_section_columns(raw_cols: Any, default: int = 2) -> int:
    try:
        val = int(raw_cols)
        if 1 <= val <= 4:
            return val
        return max(1, min(4, val))
    except (TypeError, ValueError):
        return default


def resolve_canonical_fieldname(
    raw_fn: str,
    field_aliases: Dict[str, str],
    valid_fieldnames: Set[str],
) -> str:
    if not raw_fn:
        return ""
    fn_low = str(raw_fn).strip().lower()
    if fn_low in valid_fieldnames:
        return fn_low
    norm = normalize_doctype_name(fn_low)
    aliased = field_aliases.get(norm) or field_aliases.get(fn_low)
    if aliased and aliased.lower() in valid_fieldnames:
        return aliased.lower()
    return fn_low


def reconcile_layout(
    doctype: str,
    sections: List[Dict[str, Any]],
    tabs: List[Dict[str, Any]],
    base_fields: List[Dict[str, Any]],
    custom_fields: List[Dict[str, Any]],
    child_tables: Optional[List[Dict[str, Any]]] = None,
    canonical_spec: Optional[Dict[str, Any]] = None,
    is_saved_layout: bool = False,
) -> Dict[str, Any]:
    """
    Reconciles layout sections and tabs against live model metadata.
    Idempotent: calling multiple times produces the exact same structure.
    """
    cts = child_tables or []
    spec = canonical_spec or {}
    field_aliases: Dict[str, str] = {
        normalize_doctype_name(k): str(v).lower()
        for k, v in (spec.get("field_aliases") or {}).items()
    }
    companion_fields: Dict[str, str] = {
        str(k).lower(): str(v).lower()
        for k, v in (spec.get("companion_fields") or {}).items()
    }
    has_canonical = spec.get("layout_type") == "canonical"

    # Build authoritative lookup of valid model + custom fields + child tables
    valid_base: Dict[str, Dict[str, Any]] = {}
    for bf in base_fields:
        fn = (bf.get("fieldname") or "").strip().lower()
        if fn:
            valid_base[fn] = dict(bf)
    for ct in cts:
        fn = (ct.get("fieldname") or "").strip().lower()
        if fn and fn not in valid_base:
            valid_base[fn] = {
                "fieldname": fn,
                "label": ct.get("label") or fn.replace("_", " ").title(),
                "fieldtype": "Table",
                "options": ct.get("target_doctype"),
                "required": False,
                "read_only": False,
                "hidden": False,
                "is_custom": False,
            }

    valid_custom: Dict[str, Dict[str, Any]] = {}
    for cf in custom_fields:
        fn = (cf.get("fieldname") or "").strip().lower()
        if fn:
            cf_copy = dict(cf)
            cf_copy["is_custom"] = True
            valid_custom[fn] = cf_copy

    all_valid_fns = set(valid_base.keys()) | set(valid_custom.keys())

    # Canonical section index for placing missing standard fields when reconciling saved layouts
    canonical_field_section: Dict[str, str] = {}
    canonical_field_defaults: Dict[str, Dict[str, Any]] = {}
    canonical_sections = spec.get("sections") or []
    for csec in canonical_sections:
        ckey = str(csec.get("key") or "")
        for cf in csec.get("fields") or []:
            cfn = (cf.get("fieldname") or "").strip().lower()
            if cfn:
                canonical_field_section[cfn] = ckey
                canonical_field_defaults[cfn] = dict(cf)
                if cf.get("virtual") and cfn not in valid_base:
                    valid_base[cfn] = dict(cf)

    all_valid_fns = set(valid_base.keys()) | set(valid_custom.keys())
    section_aliases: Dict[str, str] = {
        **LEGACY_SECTION_ALIASES,
        **{str(k).lower(): str(v) for k, v in (spec.get("section_aliases") or {}).items()},
    }

    # Remap legacy synthetic section keys on saved layouts if docType has canonical layout
    canonical_sec_keys_norm = {
        normalize_doctype_name(str(cs.get("key") or "")): cs
        for cs in canonical_sections
    }

    normalized_sections: List[Dict[str, Any]] = []
    seen_sec_keys: Dict[str, int] = {}
    placed_fns: Set[str] = set()

    for idx, raw_sec in enumerate(sections or []):
        if not isinstance(raw_sec, dict):
            continue
        raw_key = str(raw_sec.get("key") or f"sec_{idx + 1}")
        sec_key_norm = normalize_doctype_name(raw_key)
        if not bool(raw_sec.get("is_custom", False)) and sec_key_norm in {"systemaudit", "auditinfo", "audit"}:
            continue

        sec_key = raw_key
        if is_saved_layout and has_canonical:
            mapped = section_aliases.get(raw_key.lower())
            if mapped and normalize_doctype_name(mapped) in canonical_sec_keys_norm:
                sec_key = mapped
                sec_key_norm = normalize_doctype_name(mapped)

        cols = clamp_section_columns(raw_sec.get("columns"), 2)
        is_cols_cust = bool(raw_sec.get("is_columns_customized", False))
        is_layout_cust = bool(raw_sec.get("is_layout_customized", False))
        is_sec_custom = bool(raw_sec.get("is_custom", False))

        clean_fields: List[Dict[str, Any]] = []
        for f_idx, rf in enumerate(raw_sec.get("fields") or []):
            if not isinstance(rf, dict):
                continue
            raw_fn = rf.get("fieldname")
            if not raw_fn:
                continue
            fn = resolve_canonical_fieldname(raw_fn, field_aliases, all_valid_fns)
            is_cust = bool(rf.get("is_custom") or rf.get("isCustom") or fn in valid_custom)

            # Skip system/audit non-custom fields, widget companion columns, and non-canonical raw DB columns
            if not is_cust and (fn in AUDIT_FIELD_KEYS or fn in companion_fields):
                continue
            if not is_cust and has_canonical and fn not in canonical_field_section:
                continue
            # Drop deleted custom fields or removed model columns
            if fn not in all_valid_fns:
                continue
            if fn in placed_fns:
                continue

            base_def = valid_custom.get(fn) if is_cust else valid_base.get(fn, {})
            canon_def = canonical_field_defaults.get(fn, {})
            merged = {**base_def, **canon_def, **rf, "fieldname": fn, "is_custom": is_cust}
            if not is_cust and canon_def.get("hidden") is True:
                merged["hidden"] = True
            if not is_cust and rf.get("options") in (None, "") and (canon_def.get("options") or base_def.get("options")):
                merged["options"] = canon_def.get("options") or base_def.get("options")
            if not is_sec_custom and not is_cols_cust and not is_layout_cust:
                merged["custom_column"] = None
            elif merged.get("custom_column") is not None:
                raw_col = str(merged["custom_column"]).strip()
                if raw_col.startswith("col_"):
                    try:
                        c_idx = int(raw_col[4:])
                        merged["custom_column"] = f"col_{min(c_idx, cols - 1)}" if c_idx >= 0 else None
                    except (TypeError, ValueError):
                        merged["custom_column"] = None
                else:
                    try:
                        c_val = int(raw_col)
                        merged["custom_column"] = c_val if 1 <= c_val <= cols else None
                    except (TypeError, ValueError):
                        merged["custom_column"] = None
            merged["order"] = len(clean_fields) + 1
            clean_fields.append(merged)
            placed_fns.add(fn)

        if sec_key_norm and sec_key_norm in seen_sec_keys:
            existing = normalized_sections[seen_sec_keys[sec_key_norm]]
            for nf in clean_fields:
                nf["order"] = len(existing["fields"]) + 1
                existing["fields"].append(nf)
            continue

        sec_obj = {
            **raw_sec,
            "key": sec_key,
            "label": raw_sec.get("label") or f"Section {idx + 1}",
            "columns": cols,
            "order": raw_sec.get("order") or raw_sec.get("section_order") or (len(normalized_sections) + 1),
            "section_order": raw_sec.get("section_order") or raw_sec.get("order") or (len(normalized_sections) + 1),
            "hidden": bool(raw_sec.get("hidden", False)),
            "read_only": bool(raw_sec.get("read_only", False)),
            "mandatory": bool(raw_sec.get("mandatory", False)),
            "is_custom": is_sec_custom,
            "is_columns_customized": is_cols_cust,
            "is_layout_customized": is_layout_cust,
            "fields": clean_fields,
        }
        if sec_key_norm:
            seen_sec_keys[sec_key_norm] = len(normalized_sections)
        normalized_sections.append(sec_obj)

    # Reconcile missing standard fields cleanly without clobbering existing placements
    # or introducing synthetic Tier-3 sections.
    sec_by_norm = {normalize_doctype_name(s["key"]): s for s in normalized_sections}
    default_sec_key = spec.get("default_target_section") or (normalized_sections[-1]["key"] if normalized_sections else "main")

    # Prefer canonical field order first so defaults match canonical order
    ordered_standard_fns = [
        cf["fieldname"].lower()
        for cs in canonical_sections
        for cf in (cs.get("fields") or [])
        if cf.get("fieldname")
    ]
    for bf in base_fields:
        bfn = (bf.get("fieldname") or "").lower()
        if bfn and bfn not in ordered_standard_fns:
            ordered_standard_fns.append(bfn)

    # Reconcile missing standard fields ONLY when canonical metadata exists or no saved layout is present.
    # Preserves legacy saved forms (e.g., Opportunity/Orders) without dumping raw DB columns into them.
    if has_canonical or not is_saved_layout:
        for fn in ordered_standard_fns:
            if fn in placed_fns or fn in AUDIT_FIELD_KEYS or fn in companion_fields:
                continue
            if has_canonical and fn not in canonical_field_section:
                continue
            if fn not in valid_base:
                continue
            # Only auto-inject fields into existing sections when there is a section target
            if not normalized_sections:
                continue
            target_key = canonical_field_section.get(fn) or default_sec_key
            target_sec = (
                sec_by_norm.get(normalize_doctype_name(target_key))
                or sec_by_norm.get(normalize_doctype_name(default_sec_key))
                or normalized_sections[-1]
            )
            base_def = valid_base[fn]
            canon_def = canonical_field_defaults.get(fn, {})
            reconciled_field = {
                **base_def,
                **canon_def,
                "fieldname": fn,
                "is_custom": False,
                "order": len(target_sec["fields"]) + 1,
            }
            target_sec["fields"].append(reconciled_field)
            placed_fns.add(fn)

    # Reconcile missing custom fields cleanly
    for fn, cf in valid_custom.items():
        if fn in placed_fns:
            continue
        if not normalized_sections:
            normalized_sections.append({
                "key": "custom_fields",
                "label": "Custom Fields",
                "columns": 2,
                "order": 1,
                "section_order": 1,
                "hidden": False,
                "read_only": False,
                "mandatory": False,
                "is_custom": True,
                "fields": [],
            })
            sec_by_norm["customfields"] = normalized_sections[0]
        cf_sec_norm = normalize_doctype_name(str(cf.get("section") or ""))
        target_sec = (
            sec_by_norm.get(cf_sec_norm)
            or next(
                (s for s in normalized_sections if cf_sec_norm and normalize_doctype_name(s.get("label") or "") == cf_sec_norm),
                normalized_sections[-1],
            )
        )
        cf_entry = {**cf, "fieldname": fn, "is_custom": True, "order": len(target_sec["fields"]) + 1}
        target_sec["fields"].append(cf_entry)
        placed_fns.add(fn)

    # Reconcile tabs against canonical or saved tab metadata without spawning duplicates
    working_tabs = copy.deepcopy(tabs or [])
    if not working_tabs and spec.get("tabs") and has_canonical:
        # Only attach canonical tabs when sections actually carry canonical keys
        canon_tab_map = {}
        for cs in canonical_sections:
            if cs.get("tab_key") or cs.get("tab"):
                canon_tab_map[normalize_doctype_name(cs["key"])] = (cs.get("tab_key"), cs.get("tab"))
        matched_any_tab = False
        for sec in normalized_sections:
            sk_norm = normalize_doctype_name(sec["key"])
            if not sec.get("tab") and not sec.get("tab_key") and sk_norm in canon_tab_map:
                tk, tl = canon_tab_map[sk_norm]
                sec["tab_key"] = tk
                sec["tab"] = tl
                matched_any_tab = True
        if matched_any_tab:
            working_tabs = copy.deepcopy(spec["tabs"])

    return {
        "doctype": doctype,
        "schema_version": spec.get("schema_version", 2) if has_canonical else 1,
        "layout_version": spec.get("layout_version", 1),
        "layout_type": "saved" if is_saved_layout else spec.get("layout_type", "generated"),
        "sections": normalized_sections,
        "tabs": working_tabs,
        "companion_fields": companion_fields,
        "widgets": copy.deepcopy(spec.get("widgets") or {}),
    }
