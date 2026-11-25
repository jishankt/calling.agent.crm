"""
Universal Metadata Extractor for CRM DocTypes.

Introspects any SQLAlchemy model using reflection and inspection:
- Field names, labels, field types, default values.
- Nullable, primary key, unique constraints, and read-only flags.
- Foreign keys (Links) and child table relationships.
"""

from typing import Dict, List, Any, Optional, Type
from sqlalchemy import inspect
from sqlalchemy.types import (
    String, Text, Integer, Float, Numeric, Boolean, Date, DateTime, JSON
)
from .metadata_registry import get_doctype_entry, find_model_for_doctype, DocTypeMetadataEntry


def format_field_label(fieldname: str) -> str:
    """Converts a snake_case fieldname to a user-friendly Title Case label."""
    if not fieldname:
        return ""
    special_labels = {
        "id": "ID",
        "uom": "UOM",
        "iban": "IBAN",
        "swift_code": "SWIFT Code",
        "kyc_status": "KYC Status",
        "tax_id": "Tax ID",
        "vat_no": "VAT Number",
        "gst_no": "GST Number"
    }
    low = fieldname.lower()
    if low in special_labels:
        return special_labels[low]
    words = fieldname.replace("_", " ").split()
    return " ".join(w.capitalize() for w in words)


def map_sqlalchemy_type_to_fieldtype(col, fieldname: str = "") -> str:
    """
    Maps an SQLAlchemy column type to the CRM's standard UI field type.
    Differentiates Numeric/Float between Currency, Percent, and Float based on column meaning.
    """
    col_type = col.type
    fn_lower = fieldname.lower()

    if isinstance(col_type, (String,)):
        if "email" in fn_lower:
            return "Email"
        if "phone" in fn_lower or "mobile" in fn_lower:
            return "Phone"
        if "password" in fn_lower:
            return "Password"
        return "Data"

    if isinstance(col_type, (Text,)):
        return "Text"

    if isinstance(col_type, (Integer,)):
        return "Int"

    if isinstance(col_type, (Numeric, Float)):
        # Check if column represents a currency amount, percentage, or plain float
        if any(k in fn_lower for k in ["rate", "price", "amount", "total", "tax", "cost", "salary", "balance", "credit", "debit", "advance"]):
            return "Currency"
        if "percent" in fn_lower or "pct" in fn_lower:
            return "Percent"
        return "Float"

    if isinstance(col_type, (Boolean,)):
        return "Check"

    if isinstance(col_type, (DateTime,)):
        return "Datetime"

    if isinstance(col_type, (Date,)):
        return "Date"

    if isinstance(col_type, (JSON,)) or "json" in str(col_type).lower():
        return "JSON"

    return "Data"


def extract_doctype_metadata(doctype: str) -> Dict[str, Any]:
    """
    Introspects a registered DocType or SQLAlchemy model and produces a
    complete standardized metadata definition.
    """
    entry: Optional[DocTypeMetadataEntry] = get_doctype_entry(doctype)
    model_class = entry.model_class if entry else find_model_for_doctype(doctype)

    if not model_class:
        raise ValueError(f"DocType '{doctype}' could not be resolved to any SQLAlchemy model.")

    mapper = inspect(model_class)
    table = mapper.tables[0] if mapper.tables else model_class.__table__

    fields: List[Dict[str, Any]] = []
    seen_fieldnames = set()

    # 1. Column Inspection
    for col in table.columns:
        fn = col.name
        if fn in seen_fieldnames:
            continue
        seen_fieldnames.add(fn)

        fieldtype = map_sqlalchemy_type_to_fieldtype(col, fn)
        label = format_field_label(fn)
        is_pk = bool(col.primary_key)

        # Foreign Key check (Link field)
        options = None
        if col.foreign_keys:
            fieldtype = "Link"
            for fk in col.foreign_keys:
                target_table = fk.column.table.name
                options = target_table

        # Default value extraction
        def_val = None
        if col.default is not None:
            if hasattr(col.default, "arg"):
                if callable(col.default.arg):
                    def_val = None
                else:
                    def_val = col.default.arg

        # UI Mandatory vs Database Nullable
        # Database nullable=False for primary key or auto-managed fields does not mean UI required
        auto_managed_fields = {
            "id", "customer_code", "supplier_code", "series", "naming_series",
            "created_at", "updated_at", "created_by", "updated_by", "company_id"
        }
        is_auto_managed = bool(is_pk or fn in auto_managed_fields)
        is_required = bool(not col.nullable and not is_auto_managed and def_val is None)
        is_read_only = bool(is_pk or fn in ["created_at", "updated_at", "created_by", "updated_by", "customer_code", "supplier_code", "series"])

        fields.append({
            "fieldname": fn,
            "label": label,
            "fieldtype": fieldtype,
            "options": options,
            "required": is_required,
            "read_only": is_read_only,
            "hidden": bool(is_pk or fn == "company_id"),
            "default_value": def_val,
            "is_custom": False,
            "primary_key": is_pk,
            "unique": bool(col.unique)
        })

    # 2. Relationship Inspection (One-to-Many, Many-to-One, Child Tables)
    relationships: List[Dict[str, Any]] = []
    child_tables: List[Dict[str, Any]] = []

    for rel_name, rel_prop in mapper.relationships.items():
        target_cls = rel_prop.mapper.class_
        direction = rel_prop.direction.name  # ONETOMANY, MANYTOONE, MANYTOMANY
        is_collection = rel_prop.uselist

        rel_info = {
            "name": rel_name,
            "target_model": target_cls.__name__,
            "target_table": target_cls.__tablename__ if hasattr(target_cls, "__tablename__") else "",
            "direction": direction,
            "is_collection": is_collection
        }
        relationships.append(rel_info)

        # Identify child tables (collections of line items, taxes, etc.)
        if is_collection and direction == "ONETOMANY":
            child_tables.append({
                "fieldname": rel_name,
                "label": format_field_label(rel_name),
                "target_doctype": target_cls.__name__,
                "fieldtype": "Table"
            })

    return {
        "doctype": entry.doctype if entry else doctype,
        "model_name": model_class.__name__,
        "table_name": table.name,
        "category": entry.category if entry else "general_master",
        "primary_key": entry.primary_key if entry else "id",
        "is_child_table": entry.is_child_table if entry else False,
        "has_custom_fields_column": entry.has_custom_fields_column if entry else hasattr(model_class, "custom_fields"),
        "fields": fields,
        "relationships": relationships,
        "child_tables": child_tables
    }
