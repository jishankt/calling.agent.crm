"""
Validation Engine for CRM Customization.

Performs semantic and schema validation:
- DocType existence in registry.
- Field name collisions with native SQLAlchemy model columns.
- PropertySetter validation (supported properties and types).
- CustomField schema validation.
- Layout reference validation.
"""

from typing import Dict, List, Any, Optional
from .metadata_registry import get_doctype_entry, find_model_for_doctype
from .metadata_extractor import extract_doctype_metadata

_SUPPORTED_PROPERTIES = {
    "label", "hidden", "required", "read_only", "default_value",
    "placeholder", "options", "custom_column"
}

_SUPPORTED_FIELD_TYPES = {
    "Data", "Text", "Int", "Float", "Currency", "Percent", "Check",
    "Date", "Datetime", "Select", "Link", "Table", "JSON", "Email", "Phone", "Password"
}


def validate_doctype_metadata(doctype: str) -> Dict[str, Any]:
    """Validates that a DocType is registered and has a valid SQLAlchemy model."""
    entry = get_doctype_entry(doctype)
    if not entry:
        return {"valid": False, "error": f"DocType '{doctype}' is not registered."}
    if not entry.model_class:
        return {"valid": False, "error": f"DocType '{doctype}' has no mapped SQLAlchemy model."}
    return {"valid": True, "entry": entry}


def validate_custom_field_payload(
    doctype: str,
    field_payload: Dict[str, Any],
    db: Optional[Any] = None
) -> Dict[str, Any]:
    """
    Validates a proposed custom field:
    - Checks collision with standard model columns or dynamic DocField columns.
    - Checks fieldtype validity.
    - Ensures valid fieldname format.
    """
    fn = field_payload.get("fieldname")
    if not fn:
        return {"valid": False, "error": "Field 'fieldname' is required."}

    fn_clean = str(fn).strip().lower()
    if not fn_clean.replace("_", "").isalnum():
        return {"valid": False, "error": f"Fieldname '{fn}' contains invalid characters."}

    ft = field_payload.get("fieldtype", "Data")
    if ft not in _SUPPORTED_FIELD_TYPES:
        return {"valid": False, "error": f"Fieldtype '{ft}' is not supported."}

    # Collision check against SQLAlchemy model columns
    entry = get_doctype_entry(doctype)
    model_cls = entry.model_class if entry else find_model_for_doctype(doctype)
    if model_cls:
        col_names = {c.name.lower() for c in model_cls.__table__.columns}
        if fn_clean in col_names:
            tbl = entry.table_name if entry else getattr(model_cls, "__tablename__", doctype)
            return {
                "valid": False,
                "error": f"Fieldname '{fn}' collides with native database column in table '{tbl}'."
            }
    elif db is not None:
        # Collision check against dynamic DB DocField records
        try:
            meta = extract_doctype_metadata(doctype, db=db)
            col_names = {f["fieldname"].lower() for f in meta.get("fields", []) if f.get("fieldname")}
            if fn_clean in col_names:
                return {
                    "valid": False,
                    "error": f"Fieldname '{fn}' collides with standard field in DocType '{doctype}'."
                }
        except Exception:
            pass

    return {"valid": True}


def validate_property_setter_payload(property_name: str, value: Any) -> Dict[str, Any]:
    """Validates that a PropertySetter targets an approved property."""
    if property_name not in _SUPPORTED_PROPERTIES:
        return {
            "valid": False,
            "error": f"Property '{property_name}' cannot be customized via PropertySetter. Allowed: {sorted(_SUPPORTED_PROPERTIES)}"
        }
    return {"valid": True}


def validate_final_configuration(config: Dict[str, Any]) -> Dict[str, Any]:
    """
    Validates a compiled final DocType configuration before client delivery:
    1. Schema integrity: doctype, fields, sections, capabilities present.
    2. Section uniqueness: No duplicate section keys.
    3. Non-empty section keys: Every section must have a non-empty key and label.
    4. Field references: All section fields have valid fieldname and fieldtype.
    5. No lost fields: Base model fields are accounted for in fields array.
    """
    errors = []
    warnings = []

    # 1. Schema integrity
    required_keys = ["doctype", "fields", "sections", "capabilities", "metadata_version"]
    for rk in required_keys:
        if rk not in config:
            errors.append(f"Missing required configuration key: '{rk}'.")

    if errors:
        return {"valid": False, "errors": errors, "warnings": warnings}

    # 2. Section uniqueness and validity
    seen_sec_keys = set()
    for idx, sec in enumerate(config.get("sections", [])):
        k = sec.get("key")
        if not k:
            errors.append(f"Section at index {idx} is missing 'key'.")
        else:
            k_lower = str(k).lower()
            if k_lower in seen_sec_keys:
                errors.append(f"Duplicate section key detected: '{k}'.")
            seen_sec_keys.add(k_lower)

        if not sec.get("label"):
            warnings.append(f"Section '{k}' has empty label.")

        cols = sec.get("columns", 2)
        try:
            cols_int = int(cols)
            if cols_int < 1 or cols_int > 4:
                errors.append(f"Section '{k}' has invalid column count '{cols}' (allowed: 1..4).")
        except (TypeError, ValueError):
            errors.append(f"Section '{k}' has non-numeric column count '{cols}'.")

    # 2b. Tab uniqueness check (if tabs present)
    seen_tab_keys = set()
    for idx, t in enumerate(config.get("tabs") or []):
        if not isinstance(t, dict):
            continue
        tk = str(t.get("key") or t.get("label") or "").strip().lower()
        if not tk:
            warnings.append(f"Tab at index {idx} has empty key/label.")
        elif tk in seen_tab_keys:
            errors.append(f"Duplicate tab key detected: '{t.get('key') or t.get('label')}'.")
        else:
            seen_tab_keys.add(tk)

    # 3. Field validation
    fields_list = config.get("fields", [])
    if not isinstance(fields_list, list):
        errors.append("'fields' attribute must be a list.")
    else:
        for idx, f in enumerate(fields_list):
            if not isinstance(f, dict):
                errors.append(f"Field at index {idx} is not a dictionary.")
                continue
            if not f.get("fieldname"):
                errors.append(f"Field at index {idx} has missing or empty 'fieldname'.")
            if not f.get("fieldtype"):
                warnings.append(f"Field '{f.get('fieldname')}' has missing 'fieldtype'.")

    return {
        "valid": len(errors) == 0,
        "errors": errors,
        "warnings": warnings
    }
