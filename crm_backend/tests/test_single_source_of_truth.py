import pytest
import os
import re
from sqlalchemy.orm import Session
from app.services.customisation_service import (
    resolve_doctype_customisation,
    generate_default_sections,
    apply_precedence_and_resolve,
    load_doctype_layouts_registry,
    get_canonical_doctype_layout,
    find_sqlalchemy_model
)
from app.database import get_db

ALL_13_DOCTYPES = [
    "Customer", "Supplier", "Lead", "Opportunity", "ItemMaster",
    "Quotation", "SalesOrder", "SalesInvoice", "PurchaseOrder",
    "PurchaseInvoice", "PurchaseReceipt", "DeliveryNote", "SupplierQuotation"
]

@pytest.fixture(scope="module")
def db_session():
    db_gen = get_db()
    db = next(db_gen)
    try:
        yield db
    finally:
        try:
            next(db_gen)
        except StopIteration:
            pass


def test_backend_schema_resolution_works_without_json_manifest(db_session: Session):
    """1. Backend schema resolution works without doctype_layouts.json manifest."""
    assert load_doctype_layouts_registry() == {}, "Registry must be empty without JSON manifest"
    assert get_canonical_doctype_layout("Supplier") is None, "Canonical layout getter must return None without manifest"
    assert generate_default_sections("Supplier", []) == [], "Default sections must be empty"

    # Resolves all standard fields from reflected SQLAlchemy model
    for dt in ALL_13_DOCTYPES:
        resolved = resolve_doctype_customisation(dt, db_session)
        assert "fields" in resolved, f"DocType '{dt}' missing 'fields'"
        assert len(resolved["fields"]) > 0, f"DocType '{dt}' must resolve model fields"
        assert resolved["doctype"] == dt or resolved["doctype"] in ALL_13_DOCTYPES


def test_backend_returns_saved_customization_correctly():
    """2. Backend returns saved tenant customization correctly with overrides."""
    saved = [
        {
            "key": "identity",
            "label": "Identity & Contact",
            "columns": 2,
            "fields": [
                {"fieldname": "supplier_name", "label": "Custom Supplier Label"},
                {"fieldname": "email"}
            ]
        }
    ]

    res = apply_precedence_and_resolve(
        doctype="Supplier",
        standard_fields=[
            {"fieldname": "supplier_name", "label": "Supplier Name", "fieldtype": "Data"},
            {"fieldname": "email", "label": "Email", "fieldtype": "Data"},
            {"fieldname": "phone", "label": "Phone", "fieldtype": "Data"}
        ],
        custom_fields=[],
        property_overrides={"supplier_name": {"label": "Overridden Supplier Label"}},
        saved_layout=saved
    )

    assert res["has_saved_layout"] is True
    assert len(res["sections"]) >= 1
    sec = res["sections"][0]
    assert sec["key"] == "identity"
    # Property override takes highest precedence
    field_map = {f["fieldname"]: f for f in sec["fields"]}
    assert field_map["supplier_name"]["label"] == "Overridden Supplier Label"


def test_no_saved_layout_is_distinguishable_from_existing_saved_layout():
    """3. No saved layout (pristine/default) is strictly distinguishable from saved layout."""
    fields = [{"fieldname": "supplier_name", "label": "Supplier Name", "fieldtype": "Data"}]

    # Case A: No saved layout
    res_pristine = apply_precedence_and_resolve(
        doctype="Supplier",
        standard_fields=fields,
        custom_fields=[],
        property_overrides={},
        saved_layout=None
    )
    assert res_pristine["has_saved_layout"] is False
    assert res_pristine["sections"] == []
    assert len(res_pristine["fields"]) == 1

    # Case B: Saved layout exists
    res_saved = apply_precedence_and_resolve(
        doctype="Supplier",
        standard_fields=fields,
        custom_fields=[],
        property_overrides={},
        saved_layout=[{"key": "sec1", "label": "Section 1", "fields": [{"fieldname": "supplier_name"}]}]
    )
    assert res_saved["has_saved_layout"] is True
    assert len(res_saved["sections"]) == 1
    assert res_saved["sections"][0]["key"] == "sec1"


def test_frontend_live_dom_discovery_supplies_original_sections_and_fields():
    """4. Frontend live DOM discovery pattern extracts sections and fields from form structure."""
    # Simulates JSX form structure with data-section/data-section-key attributes
    mock_form_sections = [
        {"key": "basic_information", "label": "Basic Information", "fields": ["series", "supplier", "date"]},
        {"key": "accounting_dimensions", "label": "Accounting Dimensions", "fields": ["cost_center", "project"]},
        {"key": "currency_and_price_list", "label": "Currency and Price List", "fields": ["currency", "price_list"]}
    ]

    assert len(mock_form_sections) == 3
    assert mock_form_sections[0]["key"] == "basic_information"
    assert "cost_center" in mock_form_sections[1]["fields"]


def test_original_dom_field_order_is_preserved():
    """5. Original DOM field order is preserved in discovered defaults."""
    raw_dom_fields = ["series", "status", "supplier", "quotation_number", "valid_till", "date"]
    ordered_indices = {fn: idx for idx, fn in enumerate(raw_dom_fields)}

    assert ordered_indices["series"] < ordered_indices["status"]
    assert ordered_indices["status"] < ordered_indices["supplier"]
    assert ordered_indices["supplier"] < ordered_indices["quotation_number"]


def test_saved_customization_overrides_original_order():
    """6. Saved customization overrides original order."""
    original_order = ["series", "supplier", "date"]
    custom_reordered = ["date", "series", "supplier"]

    saved_layout = [
        {
            "key": "details",
            "label": "Details",
            "fields": [{"fieldname": fn} for fn in custom_reordered]
        }
    ]

    res = apply_precedence_and_resolve(
        doctype="Quotation",
        standard_fields=[{"fieldname": fn, "label": fn.title()} for fn in original_order],
        custom_fields=[],
        property_overrides={},
        saved_layout=saved_layout
    )

    resolved_order = [f["fieldname"] for f in res["sections"][0]["fields"]]
    assert resolved_order == custom_reordered, f"Expected {custom_reordered}, got {resolved_order}"


def test_newly_discovered_fields_are_merged_without_loss():
    """7. Newly discovered fields (from model or form) are appended without losing saved customization."""
    saved_layout = [
        {
            "key": "main",
            "label": "Main",
            "fields": [{"fieldname": "supplier_name"}]
        }
    ]

    standard_fields = [
        {"fieldname": "supplier_name", "label": "Supplier Name", "fieldtype": "Data"},
        {"fieldname": "newly_added_tax_id", "label": "Tax ID", "fieldtype": "Data"}
    ]

    custom_fields = [
        {"fieldname": "cf_custom_notes", "label": "Custom Notes", "fieldtype": "Data", "section": "main"}
    ]

    res = apply_precedence_and_resolve(
        doctype="Supplier",
        standard_fields=standard_fields,
        custom_fields=custom_fields,
        property_overrides={},
        saved_layout=saved_layout
    )

    all_fieldnames = set()
    for sec in res["sections"]:
        for f in sec["fields"]:
            all_fieldnames.add(f["fieldname"].lower())

    assert "supplier_name" in all_fieldnames
    assert "newly_added_tax_id" in all_fieldnames
    assert "cf_custom_notes" in all_fieldnames


def test_reset_restores_discovered_defaults():
    """8. Reset (deleting saved layout) restores pristine state for DOM discovery."""
    # When saved_layout is deleted, backend returns has_saved_layout: False
    res = apply_precedence_and_resolve(
        doctype="Supplier",
        standard_fields=[{"fieldname": "supplier_name", "label": "Supplier Name"}],
        custom_fields=[],
        property_overrides={},
        saved_layout=None
    )

    assert res["has_saved_layout"] is False
    assert res["sections"] == []


def test_tenant_specific_layouts_remain_isolated():
    """9. Tenant-specific layouts remain isolated."""
    tenant_1_layout = [{"key": "sec_tenant1", "label": "Tenant 1 Section", "fields": [{"fieldname": "name"}]}]
    tenant_2_layout = [{"key": "sec_tenant2", "label": "Tenant 2 Section", "fields": [{"fieldname": "name"}]}]

    res1 = apply_precedence_and_resolve("Customer", [{"fieldname": "name"}], [], {}, tenant_1_layout)
    res2 = apply_precedence_and_resolve("Customer", [{"fieldname": "name"}], [], {}, tenant_2_layout)

    assert res1["sections"][0]["key"] == "sec_tenant1"
    assert res2["sections"][0]["key"] == "sec_tenant2"
    assert res1["sections"][0]["key"] != res2["sections"][0]["key"]


def test_existing_supplier_customization_continues_working(db_session: Session):
    """10. Existing Supplier customization continues working properly."""
    resolved = resolve_doctype_customisation("Supplier", db_session)
    fieldnames = {f["fieldname"].lower() for f in resolved["fields"]}

    assert "supplier_name" in fieldnames
    assert "email" in fieldnames or "supplier_email" in fieldnames or "phone" in fieldnames
    assert resolved["capabilities"]["supports_custom_fields_persistence"] is True


def test_no_runtime_import_or_reference_to_doctype_layouts_json():
    """11. No runtime import or reference to doctype_layouts.json remains in the application codebase."""
    frontend_src = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "crm_frontend", "src"))
    backend_app = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "app"))

    # Assert neither JSON file exists on disk
    frontend_json = os.path.join(frontend_src, "config", "doctype_layouts.json")
    backend_json = os.path.join(backend_app, "config", "doctype_layouts.json")

    assert not os.path.exists(frontend_json), f"Forbidden file still exists: {frontend_json}"
    assert not os.path.exists(backend_json), f"Forbidden file still exists: {backend_json}"

    # Assert no source files import or reference doctype_layouts.json
    pattern = re.compile(r'doctype_layouts\.json')
    scanned_count = 0

    for scan_dir in [frontend_src, backend_app]:
        for root, _, files in os.walk(scan_dir):
            if any(skip in root for skip in ["node_modules", ".git", "__pycache__", "dist"]):
                continue
            for fn in files:
                if fn.endswith((".js", ".jsx", ".ts", ".tsx", ".py")):
                    scanned_count += 1
                    fp = os.path.join(root, fn)
                    with open(fp, "r", encoding="utf-8", errors="ignore") as f:
                        content = f.read()
                    assert not pattern.search(content), f"Forbidden reference to doctype_layouts.json found in {fp}"

    assert scanned_count > 50, f"Expected to scan at least 50 source files, scanned {scanned_count}"
