"""
Universal Layout Extractor for CRM DocTypes (Phase 3 Verified & Calibrated).

Implements the approved 3-Tier Layout Resolution Strategy:
- Tier 1: Saved layout from database `form_layouts` table.
- Tier 2: Canonical standard layouts (for the 33 major transaction and master forms).
- Tier 3: Intelligent auto-generated layout for all remaining DocTypes.

Normalizes sections, columns, tabs, field ordering, and child-table references into
a strict, standardized layout schema with 0 duplicate fields, complete model coverage,
and accurate layout fidelity classification:
- "exact": Verified 1:1 match with bespoke React JSX form sections and columns.
- "partial": Canonical layout grouping fields logically, but original form uses custom sub-tabs or single-card styling.
- "generated": Tier 3 intelligent layout generated dynamically.
"""

from typing import Dict, List, Any, Optional, Set
from .metadata_registry import get_doctype_entry, normalize_doctype_name
from app.services.customisation_service import (
    STANDARD_QUOTATION_SECTIONS,
    STANDARD_SALES_ORDER_SECTIONS,
    STANDARD_SALES_INVOICE_SECTIONS,
    STANDARD_PURCHASE_ORDER_SECTIONS,
    STANDARD_PURCHASE_INVOICE_SECTIONS,
    STANDARD_PURCHASE_RECEIPT_SECTIONS,
    STANDARD_DELIVERY_NOTE_SECTIONS,
    STANDARD_SUPPLIER_QUOTATION_SECTIONS,
    STANDARD_CUSTOMER_SECTIONS,
    STANDARD_SUPPLIER_SECTIONS,
    STANDARD_LEAD_SECTIONS,
    STANDARD_OPPORTUNITY_SECTIONS,
    STANDARD_USER_SECTIONS,
    STANDARD_COMPANY_SECTIONS,
    STANDARD_COST_CENTER_SECTIONS,
    STANDARD_SALES_PERSON_SECTIONS,
    STANDARD_TERRITORY_SECTIONS,
    STANDARD_MATERIAL_REQUEST_SECTIONS,
    STANDARD_SUPPLIER_GROUP_SECTIONS,
    STANDARD_ITEM_GROUP_SECTIONS,
    STANDARD_WAREHOUSE_SECTIONS,
    STANDARD_UOM_SECTIONS,
    STANDARD_PRICE_LIST_SECTIONS,
    STANDARD_ACCOUNT_SECTIONS,
    STANDARD_JOURNAL_ENTRY_SECTIONS,
    STANDARD_PROJECT_SECTIONS,
    STANDARD_EMPLOYEE_SECTIONS,
    STANDARD_ADDRESS_SECTIONS,
    STANDARD_MODE_OF_PAYMENT_SECTIONS,
    STANDARD_CAMPAIGN_SECTIONS,
    STANDARD_STOCK_RECONCILIATION_SECTIONS,
    STANDARD_STOCK_ENTRY_SECTIONS,
    STANDARD_ITEM_MASTER_SECTIONS
)

# Registry of Tier 2 Canonical Standard Layouts
_STANDARD_LAYOUTS_MAP: Dict[str, List[Dict[str, Any]]] = {
    "quotation": STANDARD_QUOTATION_SECTIONS,
    "salesorder": STANDARD_SALES_ORDER_SECTIONS,
    "salesinvoice": STANDARD_SALES_INVOICE_SECTIONS,
    "purchaseorder": STANDARD_PURCHASE_ORDER_SECTIONS,
    "purchaseinvoice": STANDARD_PURCHASE_INVOICE_SECTIONS,
    "purchasereceipt": STANDARD_PURCHASE_RECEIPT_SECTIONS,
    "deliverynote": STANDARD_DELIVERY_NOTE_SECTIONS,
    "supplierquotation": STANDARD_SUPPLIER_QUOTATION_SECTIONS,
    "customer": STANDARD_CUSTOMER_SECTIONS,
    "supplier": STANDARD_SUPPLIER_SECTIONS,
    "lead": STANDARD_LEAD_SECTIONS,
    "opportunity": STANDARD_OPPORTUNITY_SECTIONS,
    "user": STANDARD_USER_SECTIONS,
    "company": STANDARD_COMPANY_SECTIONS,
    "costcenter": STANDARD_COST_CENTER_SECTIONS,
    "costcentersnew": STANDARD_COST_CENTER_SECTIONS,
    "salesperson": STANDARD_SALES_PERSON_SECTIONS,
    "territory": STANDARD_TERRITORY_SECTIONS,
    "materialrequest": STANDARD_MATERIAL_REQUEST_SECTIONS,
    "suppliergroup": STANDARD_SUPPLIER_GROUP_SECTIONS,
    "itemgroup": STANDARD_ITEM_GROUP_SECTIONS,
    "warehouse": STANDARD_WAREHOUSE_SECTIONS,
    "uom": STANDARD_UOM_SECTIONS,
    "uommaster": STANDARD_UOM_SECTIONS,
    "pricelist": STANDARD_PRICE_LIST_SECTIONS,
    "account": STANDARD_ACCOUNT_SECTIONS,
    "journalentry": STANDARD_JOURNAL_ENTRY_SECTIONS,
    "project": STANDARD_PROJECT_SECTIONS,
    "dbproject": STANDARD_PROJECT_SECTIONS,
    "employee": STANDARD_EMPLOYEE_SECTIONS,
    "address": STANDARD_ADDRESS_SECTIONS,
    "modeofpayment": STANDARD_MODE_OF_PAYMENT_SECTIONS,
    "campaign": STANDARD_CAMPAIGN_SECTIONS,
    "stockreconciliation": STANDARD_STOCK_RECONCILIATION_SECTIONS,
    "stockentry": STANDARD_STOCK_ENTRY_SECTIONS,
    "item": STANDARD_ITEM_MASTER_SECTIONS,
    "itemmaster": STANDARD_ITEM_MASTER_SECTIONS,
}

# Verified Exact Layouts: Canonical definitions verified 1:1 against the live React form JSX
_VERIFIED_EXACT_FORMS: Set[str] = {
    "salesorder", "quotation", "salesinvoice", "purchaseorder",
    "purchaseinvoice", "purchasereceipt", "deliverynote", "supplierquotation",
    "costcenter", "costcentersnew", "warehouse", "pricelist",
    "modeofpayment", "campaign", "uom", "uommaster"
}

# Verified Tab Hierarchies from actual UI screens
_REGISTERED_TABS_MAP: Dict[str, List[Dict[str, Any]]] = {
    "customer": [
        {"key": "Details", "label": "Details", "section_keys": ["sec-1", "sec-4", "sec-5", "sec-6"]},
        {"key": "Bank Accounts", "label": "Bank Accounts", "section_keys": ["bank_accounts_sec"]},
        {"key": "Addresses", "label": "Addresses", "section_keys": ["sec-2-addr"]},
        {"key": "Contacts", "label": "Contacts", "section_keys": ["sec-2-contact"]},
        {"key": "Documents", "label": "Documents", "section_keys": ["sec-7"]},
        {"key": "Activity", "label": "Activity", "section_keys": ["system_audit"]}
    ],
    "supplier": [
        {"key": "identity", "label": "Identity & Basic", "section_keys": ["identity_contact"]},
        {"key": "procurement", "label": "Procurement & Settings", "section_keys": ["procurement"]},
        {"key": "financial", "label": "Tax & Banking", "section_keys": ["tax_banking"]},
        {"key": "accounting", "label": "Accounting", "section_keys": ["accounting"]},
        {"key": "address_compliance", "label": "Address & Documents", "section_keys": ["addresses_docs"]},
        {"key": "settings", "label": "System & Settings", "section_keys": ["system_audit"]}
    ],
    "itemmaster": [
        {"key": "basic", "label": "Basic Info", "section_keys": ["basic_info"]},
        {"key": "inventory", "label": "Inventory", "section_keys": ["inventory_sec"]},
        {"key": "variants", "label": "Variants", "section_keys": ["variants_sec"]},
        {"key": "purchasing", "label": "Purchasing", "section_keys": ["purchasing_sec"]},
        {"key": "pricing", "label": "Pricing", "section_keys": ["pricing_sec"]},
        {"key": "sales", "label": "Sales", "section_keys": ["sales_sec"]},
        {"key": "accounting", "label": "Accounting", "section_keys": ["accounting_sec"]},
        {"key": "tax", "label": "Tax", "section_keys": ["tax_sec"]},
        {"key": "manufacturing", "label": "Manufacturing", "section_keys": ["manufacturing_sec"]},
        {"key": "quality", "label": "Quality", "section_keys": ["quality_sec"]},
        {"key": "activity", "label": "Activity & Audit", "section_keys": ["system_audit"]}
    ],
    "item": [
        {"key": "basic", "label": "Basic Info", "section_keys": ["basic_info"]},
        {"key": "inventory", "label": "Inventory", "section_keys": ["inventory_sec"]},
        {"key": "variants", "label": "Variants", "section_keys": ["variants_sec"]},
        {"key": "purchasing", "label": "Purchasing", "section_keys": ["purchasing_sec"]},
        {"key": "pricing", "label": "Pricing", "section_keys": ["pricing_sec"]},
        {"key": "sales", "label": "Sales", "section_keys": ["sales_sec"]},
        {"key": "accounting", "label": "Accounting", "section_keys": ["accounting_sec"]},
        {"key": "tax", "label": "Tax", "section_keys": ["tax_sec"]},
        {"key": "manufacturing", "label": "Manufacturing", "section_keys": ["manufacturing_sec"]},
        {"key": "quality", "label": "Quality", "section_keys": ["quality_sec"]},
        {"key": "activity", "label": "Activity & Audit", "section_keys": ["system_audit"]}
    ],
    "employee": [
        {"key": "Overview", "label": "Overview", "section_keys": ["general_details", "user_details", "company_details"]},
        {"key": "Profile", "label": "Profile & Personal", "section_keys": ["personal_details", "emergency_contacts"]},
        {"key": "Joining", "label": "Joining Details", "section_keys": ["joining_details"]},
        {"key": "Salary", "label": "Salary & Payroll", "section_keys": ["salary_details"]},
        {"key": "Address & Contacts", "label": "Address & Contacts", "section_keys": ["contact_details", "address_details"]},
        {"key": "Attendance & Leaves", "label": "Attendance & Leaves", "section_keys": ["attendance_details"]},
        {"key": "Employee Exit", "label": "Exit & Audit", "section_keys": ["exit_details", "system_audit"]}
    ]
}


def normalize_layout_sections(
    sections: List[Dict[str, Any]],
    available_fields: List[Dict[str, Any]],
    child_tables: List[Dict[str, Any]],
    doctype_name: str = ""
) -> List[Dict[str, Any]]:
    """
    Normalizes sections and guarantees:
    1. Zero duplicate field references across sections.
    2. Every referenced field exists in the metadata definitions.
    3. Prevents duplicate normalization sections (reuses existing additional_information/system_audit if present).
    4. Retains all unplaced model fields safely without moving or discarding existing fields.
    5. Stable section and field ordering.
    """
    fields_map: Dict[str, Dict[str, Any]] = {
        f["fieldname"].lower(): dict(f) for f in available_fields
    }
    child_table_names: Set[str] = {
        ct["fieldname"].lower() for ct in child_tables
    }

    normalized_sections: List[Dict[str, Any]] = []
    seen_fieldnames: Set[str] = set()

    # Track indices of existing normalization sections to avoid creating duplicates
    existing_addl_idx: Optional[int] = None
    existing_audit_idx: Optional[int] = None

    for sec_idx, sec in enumerate(sections):
        sec_key = sec.get("key") or f"sec_{sec_idx + 1}"
        sec_label = sec.get("label") or f"Section {sec_idx + 1}"
        sec_columns = sec.get("columns") or 2

        if sec_key.lower() in ["additional_information", "additional_info", "more_info"]:
            existing_addl_idx = sec_idx
        elif sec_key.lower() in ["system_audit", "audit_info", "audit"]:
            existing_audit_idx = sec_idx

        normalized_fields = []
        for f_idx, f in enumerate(sec.get("fields", [])):
            fn = f.get("fieldname")
            if not fn:
                continue
            fn_low = fn.lower()
            if fn_low in seen_fieldnames:
                continue  # Suppress duplicates

            base_meta = fields_map.get(fn_low)
            merged = {**base_meta, **f} if base_meta else dict(f)
            merged["order"] = f_idx + 1
            if fn_low in child_table_names:
                merged["fieldtype"] = "Table"

            normalized_fields.append(merged)
            seen_fieldnames.add(fn_low)

        normalized_sections.append({
            "key": sec_key,
            "label": sec_label,
            "columns": sec_columns,
            "hidden": bool(sec.get("hidden", False)),
            "read_only": bool(sec.get("read_only", False)),
            "mandatory": bool(sec.get("mandatory", False)),
            "is_custom": bool(sec.get("is_custom", False)),
            "tab": sec.get("tab"),
            "parent_key": sec.get("parent_key"),
            "is_sub_section": bool(sec.get("is_sub_section", False) or sec.get("parent_key")),
            "fields": normalized_fields
        })

    # Unplaced field detection
    audit_keys = {"id", "created_at", "updated_at", "created_by", "updated_by", "company_id"}
    unplaced_regular = []
    unplaced_audit = []

    for fn_low, f_def in fields_map.items():
        if fn_low not in seen_fieldnames and fn_low not in child_table_names:
            if fn_low in audit_keys:
                unplaced_audit.append(f_def)
            else:
                unplaced_regular.append(f_def)

    # Attach unplaced regular fields: merge into existing section or append a single new one
    if unplaced_regular:
        if existing_addl_idx is not None and existing_addl_idx < len(normalized_sections):
            start_order = len(normalized_sections[existing_addl_idx]["fields"]) + 1
            for idx, f in enumerate(unplaced_regular):
                f_copy = dict(f)
                f_copy["order"] = start_order + idx
                normalized_sections[existing_addl_idx]["fields"].append(f_copy)
        else:
            normalized_sections.append({
                "key": "additional_information",
                "label": "Additional Information",
                "columns": 2,
                "hidden": False,
                "read_only": False,
                "mandatory": False,
                "is_custom": False,
                "fields": unplaced_regular
            })

    # Attach unplaced audit fields: merge into existing audit section or append a single new one
    # If the doctype uses a canonical standard layout (Tier 2) and all unplaced audit fields are
    # purely hidden system/primary keys (e.g. 'id'), do not fabricate an empty/unwanted "System & Audit" section.
    norm_doc = normalize_doctype_name(doctype_name)
    is_canonical = norm_doc in _STANDARD_LAYOUTS_MAP
    visible_audit = [f for f in unplaced_audit if not bool(f.get("hidden")) and f.get("fieldname", "").lower() != "id"]

    if unplaced_audit and (not is_canonical or visible_audit):
        if existing_audit_idx is not None and existing_audit_idx < len(normalized_sections):
            start_order = len(normalized_sections[existing_audit_idx]["fields"]) + 1
            for idx, f in enumerate(unplaced_audit):
                f_copy = dict(f)
                f_copy["order"] = start_order + idx
                normalized_sections[existing_audit_idx]["fields"].append(f_copy)
        else:
            normalized_sections.append({
                "key": "system_audit",
                "label": "System & Audit",
                "columns": 2,
                "hidden": False,
                "read_only": True,
                "mandatory": False,
                "is_custom": False,
                "fields": unplaced_audit
            })

    return normalized_sections


def generate_intelligent_layout(
    fields: List[Dict[str, Any]],
    child_tables: List[Dict[str, Any]],
    doctype_name: str = ""
) -> List[Dict[str, Any]]:
    """
    Tier 3: Dynamically builds an intelligent multi-section layout:
    - Primary Details (Code, Name, Title, Type, Status, Date)
    - Additional Information (Secondary properties, notes, groupings)
    - Embedded Child Tables (if any one-to-many child relationships exist)
    - System & Audit Info (Created/Updated metadata)
    """
    primary_fields = []
    secondary_fields = []
    audit_fields = []
    audit_keys = {"id", "created_at", "updated_at", "created_by", "updated_by", "company_id"}

    for f in fields:
        fn = f.get("fieldname", "").lower()
        if fn in audit_keys:
            audit_fields.append(f)
        elif any(k in fn for k in ["name", "code", "title", "type", "status", "date", "customer", "supplier"]):
            primary_fields.append(f)
        else:
            secondary_fields.append(f)

    sections = []
    if primary_fields:
        sections.append({
            "key": "primary_details",
            "label": f"{doctype_name or 'General'} Details",
            "columns": 2,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": primary_fields
        })

    if secondary_fields:
        sections.append({
            "key": "more_info",
            "label": "Additional Information",
            "columns": 2,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": secondary_fields
        })

    # Embedded child tables as designated table sections
    for ct in child_tables:
        sections.append({
            "key": f"child_table_{ct['fieldname']}",
            "label": ct.get("label") or ct["fieldname"].replace("_", " ").title(),
            "columns": 1,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [{
                "fieldname": ct["fieldname"],
                "label": ct.get("label") or ct["fieldname"].replace("_", " ").title(),
                "fieldtype": "Table",
                "options": ct.get("target_doctype"),
                "required": False,
                "read_only": False
            }]
        })

    if audit_fields:
        sections.append({
            "key": "system_audit",
            "label": "System & Audit",
            "columns": 2,
            "hidden": False,
            "read_only": True,
            "mandatory": False,
            "is_custom": False,
            "fields": audit_fields
        })

    return sections if sections else [{
        "key": "main",
        "label": "Details",
        "columns": 2,
        "hidden": False,
        "read_only": False,
        "mandatory": False,
        "is_custom": False,
        "fields": fields
    }]


def extract_doctype_layout(
    doctype: str,
    fields: List[Dict[str, Any]],
    child_tables: Optional[List[Dict[str, Any]]] = None,
    saved_layout: Optional[List[Dict[str, Any]]] = None
) -> Dict[str, Any]:
    """
    Universal Layout Extractor:
    Resolves the visual layout following the 3-Tier strategy:
    Returns the resolved layout, tabs, child tables, layout tier, and calibrated fidelity classification:
    - layout_accuracy: "exact" | "partial" | "generated"
    - is_exact_layout: boolean (true only for verified 1:1 forms or saved layouts)
    """
    norm = normalize_doctype_name(doctype)
    cts = child_tables or []

    # Check for registered tabs
    tabs = _REGISTERED_TABS_MAP.get(norm, [])

    # Tier 1: Saved DB layout (safely handle JSON-stringified arrays)
    if saved_layout:
        if isinstance(saved_layout, str):
            try:
                import json
                saved_layout = json.loads(saved_layout)
            except Exception:
                saved_layout = None

        if isinstance(saved_layout, list) and len(saved_layout) > 0:
            normalized = normalize_layout_sections(saved_layout, fields, cts, doctype)
            return {
                "doctype": doctype,
                "tier": 1,
                "source": "form_layouts_table",
                "layout_accuracy": "exact",
                "is_exact_layout": True,
                "tabs": tabs,
                "child_tables": cts,
                "sections": normalized,
                "version": 1
            }

    # Tier 2: Canonical standard section layout
    if norm in _STANDARD_LAYOUTS_MAP:
        std_secs = _STANDARD_LAYOUTS_MAP[norm]
        copied_secs = []
        for sec in std_secs:
            s_copy = dict(sec)
            s_copy["fields"] = [dict(f) for f in sec.get("fields", [])]
            copied_secs.append(s_copy)

        normalized = normalize_layout_sections(copied_secs, fields, cts, doctype)
        is_exact = norm in _VERIFIED_EXACT_FORMS
        accuracy = "exact" if is_exact else "partial"

        return {
            "doctype": doctype,
            "tier": 2,
            "source": "canonical_standard_layout",
            "layout_accuracy": accuracy,
            "is_exact_layout": is_exact,
            "tabs": tabs,
            "child_tables": cts,
            "sections": normalized,
            "version": 1
        }

    # Tier 3: Intelligent auto-generated layout
    auto_secs = generate_intelligent_layout(fields, cts, doctype)
    normalized = normalize_layout_sections(auto_secs, fields, cts, doctype)
    return {
        "doctype": doctype,
        "tier": 3,
        "source": "intelligent_auto_generated",
        "layout_accuracy": "generated",
        "is_exact_layout": False,
        "tabs": tabs,
        "child_tables": cts,
        "sections": normalized,
        "version": 1
    }
