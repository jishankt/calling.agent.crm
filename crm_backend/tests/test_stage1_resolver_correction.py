import sys
import os
import pytest
import json
import uuid
from jose import jwt
from sqlalchemy import inspect

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app
from app.database import SECRET_KEY, ALGORITHM
from app import models
from app.services.customisation_service import (
    apply_precedence_and_resolve,
    extract_standard_fields,
    find_sqlalchemy_model,
    UI_FIELDS_MAP
)

client = TestClient(app)

def create_token(user_id: int, email: str, role: str):
    payload = {
        "user_id": user_id,
        "email": email,
        "sub": email,
        "role": role,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

token_comp1 = create_token(user_id=1, email="user@gmail.com", role="Administrator")
token_comp2 = create_token(user_id=2, email="user2@gmail.com", role="Administrator")

headers_comp1 = {"Authorization": f"Bearer {token_comp1}"}
headers_comp2 = {"Authorization": f"Bearer {token_comp2}"}


# =========================================================================
# STAGE 1 AUTOMATED TESTS: Backend Resolver Correction
# =========================================================================

def test_1_no_saved_layout_all_standard_fields_returned():
    """
    Test 1:
    When no saved layout exists, every eligible SQLAlchemy model column
    must be returned in 'fields' and organized into 'sections'.
    """
    model_class = find_sqlalchemy_model("Customer")
    assert model_class is not None
    mapper = inspect(model_class)
    filter_set = UI_FIELDS_MAP.get("Customer")
    if filter_set:
        expected_standard_cols = {c.lower() for c in filter_set}
    else:
        expected_standard_cols = {
            c.name.lower() for c in mapper.columns
            if c.name not in ['id', 'created_at', 'updated_at', 'company_id', 'custom_fields']
        }

    res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
    assert res.status_code == 200
    data = res.json()

    assert data["doctype"] == "Customer"
    resolved_fieldnames = {f["fieldname"].lower() for f in data["fields"]}
    
    # Verify every expected standard database column is present
    missing_cols = expected_standard_cols - resolved_fieldnames
    assert len(missing_cols) == 0, f"Standard columns missing from fields: {missing_cols}"

    # Verify sections contain all standard fields as well
    section_fieldnames = set()
    for sec in data["sections"]:
        for f in sec.get("fields", []):
            section_fieldnames.add(f["fieldname"].lower())
            assert f["is_custom"] is False, f"Standard field marked as custom: {f['fieldname']}"
    
    assert expected_standard_cols.issubset(section_fieldnames), "Standard columns missing from sections"


def test_2_complete_saved_layout_all_fields_and_saved_ordering_preserved():
    """
    Test 2:
    When a complete saved layout exists, its section definitions,
    field ordering, and user-defined properties are strictly preserved.
    """
    layout_data = [
        {
            "key": "custom_header_sec",
            "label": "Custom Header Section",
            "columns": 3,
            "hidden": False,
            "read_only": False,
            "fields": [
                {"fieldname": "customer_type", "label": "Account Type", "required": True},
                {"fieldname": "customer_name", "label": "Full Legal Name", "required": True}
            ]
        },
        {
            "key": "custom_contact_sec",
            "label": "Direct Contacts",
            "columns": 1,
            "hidden": False,
            "read_only": False,
            "fields": [
                {"fieldname": "email_id", "label": "Work Email", "required": False},
                {"fieldname": "mobile_no", "label": "Work Phone", "required": False}
            ]
        }
    ]

    layout_payload = {
        "doctype": "Customer_form_layout",
        "fieldname": "customer_form_layout",
        "label": "Customer Layout Complete",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(layout_data)
    }

    res_post = client.post("/api/custom-fields", json=layout_payload, headers=headers_comp1)
    assert res_post.status_code == 200
    layout_id = res_post.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        assert data["has_saved_layout"] is True
        # First two sections must exactly match the saved layout
        assert data["sections"][0]["key"] == "custom_header_sec"
        assert data["sections"][0]["label"] == "Custom Header Section"
        assert data["sections"][0]["columns"] == 3
        assert [f["fieldname"] for f in data["sections"][0]["fields"]] == ["customer_type", "customer_name"]

        assert data["sections"][1]["key"] == "custom_contact_sec"
        assert data["sections"][1]["label"] == "Direct Contacts"
        assert data["sections"][1]["columns"] == 1
        assert [f["fieldname"] for f in data["sections"][1]["fields"]] == ["email_id", "mobile_no"]

    finally:
        client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)


def test_3_incomplete_saved_layout_missing_standard_fields_appended():
    """
    Test 3:
    When an incomplete saved layout exists (e.g. only contains customer_name),
    all other standard database fields must be appended into the fallback section
    (Additional Information / More Information) rather than disappearing.
    """
    incomplete_layout = [
        {
            "key": "minimal_sec",
            "label": "Minimal Section",
            "columns": 2,
            "fields": [
                {"fieldname": "customer_name", "label": "Client Name"}
            ]
        }
    ]

    res_post = client.post("/api/custom-fields", json={
        "doctype": "Customer_form_layout",
        "fieldname": "customer_form_layout",
        "label": "Customer Incomplete Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(incomplete_layout)
    }, headers=headers_comp1)
    assert res_post.status_code == 200
    layout_id = res_post.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        assert data["has_saved_layout"] is True
        # Section 0 preserves saved minimal layout
        assert data["sections"][0]["key"] == "minimal_sec"
        assert len(data["sections"][0]["fields"]) == 1
        assert data["sections"][0]["fields"][0]["fieldname"] == "customer_name"

        # Missing standard fields must be present in a fallback section
        fallback_sec = next(
            (s for s in data["sections"] if s["key"] in ["additional_info", "more_info"] or "Additional" in s.get("label", "") or "More" in s.get("label", "")),
            None
        )
        assert fallback_sec is not None, "Fallback section was not created/used for missing standard fields"

        fallback_fieldnames = {f["fieldname"].lower() for f in fallback_sec["fields"]}
        # Typical Customer columns that were omitted from the minimal layout
        for col in ["customer_type", "currency", "territory", "credit_limit"]:
            assert col in fallback_fieldnames, f"Expected omitted column '{col}' to be appended in fallback section"

        # Flat fields list must still include all standard fields
        flat_fieldnames = {f["fieldname"].lower() for f in data["fields"]}
        assert "customer_name" in flat_fieldnames
        assert "currency" in flat_fieldnames
        assert "territory" in flat_fieldnames

    finally:
        client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)


def test_4_new_database_column_automatically_appears_without_frontend_changes():
    """
    Test 4:
    A newly added database column automatically appears in resolved metadata
    even when an older saved layout exists, with zero frontend code changes.
    """
    standard_fields = [
        {"fieldname": "existing_col_1", "label": "Existing Col 1", "fieldtype": "Data", "is_custom": False},
        {"fieldname": "existing_col_2", "label": "Existing Col 2", "fieldtype": "Data", "is_custom": False},
        # New database column added to table/model
        {"fieldname": "new_schema_column", "label": "New Schema Column", "fieldtype": "Currency", "is_custom": False}
    ]

    saved_layout = [
        {
            "key": "saved_sec",
            "label": "Saved Section",
            "columns": 2,
            "fields": [
                {"fieldname": "existing_col_1"},
                {"fieldname": "existing_col_2"}
            ]
        }
    ]

    resolved = apply_precedence_and_resolve(
        doctype="Lead",
        standard_fields=standard_fields,
        custom_fields=[],
        property_overrides={},
        saved_layout=saved_layout
    )

    # Verify new database column automatically appears in fields
    assert any(f["fieldname"] == "new_schema_column" for f in resolved["fields"])
    new_field = next(f for f in resolved["fields"] if f["fieldname"] == "new_schema_column")
    assert new_field["fieldtype"] == "Currency"
    assert new_field["is_custom"] is False

    # Verify new database column is appended to fallback section
    assert len(resolved["sections"]) >= 2
    fallback_sec = resolved["sections"][-1]
    assert any(f["fieldname"] == "new_schema_column" for f in fallback_sec["fields"])


def test_5_custom_fields_existing_section_placement_preserved():
    """
    Test 5:
    Active custom fields preserve their configured section placement
    both when a saved layout exists and when default sections are generated.
    """
    suffix = uuid.uuid4().hex[:6]
    cf_billing_name = f"cf_vat_{suffix}"

    cf_res = client.post("/api/custom-fields", json={
        "doctype": "Customer",
        "fieldname": cf_billing_name,
        "label": f"VAT Reg {suffix}",
        "fieldtype": "Data",
        "section": "billing_settings"
    }, headers=headers_comp1)
    assert cf_res.status_code == 200
    cf_id = cf_res.json()["id"]

    try:
        # 1. No saved layout: check placement
        res_default = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res_default.status_code == 200
        data_default = res_default.json()
        billing_sec = next((s for s in data_default["sections"] if s["key"] == "billing_settings"), None)
        assert billing_sec is not None
        assert any(f["fieldname"] == cf_billing_name for f in billing_sec["fields"]), "Custom field was not placed in configured section"

        # 2. With saved layout containing that section
        saved_layout = [
            {"key": "main", "label": "Main Section", "columns": 2, "fields": [{"fieldname": "customer_name"}]},
            {"key": "billing_settings", "label": "Billing", "columns": 2, "fields": [{"fieldname": "currency"}]}
        ]
        res_l = client.post("/api/custom-fields", json={
            "doctype": "Customer_form_layout",
            "fieldname": "customer_form_layout",
            "label": "Layout",
            "fieldtype": "Text",
            "section": "main",
            "options": json.dumps(saved_layout)
        }, headers=headers_comp1)
        assert res_l.status_code == 200
        layout_id = res_l.json()["id"]

        try:
            res_layout = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
            assert res_layout.status_code == 200
            data_layout = res_layout.json()
            billing_sec_layout = next((s for s in data_layout["sections"] if s["key"] == "billing_settings"), None)
            assert billing_sec_layout is not None
            assert any(f["fieldname"] == cf_billing_name for f in billing_sec_layout["fields"]), "Custom field was not appended to its configured billing_settings section"
        finally:
            client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)

    finally:
        client.delete(f"/api/custom-fields/{cf_id}", headers=headers_comp1)


def test_6_unplaced_custom_fields_appended_safely():
    """
    Test 6:
    When a custom field was created after a layout was saved and was not explicitly placed,
    it is appended safely to the fallback section without displacing existing fields.
    """
    suffix = uuid.uuid4().hex[:6]
    cf_unplaced = f"cf_extra_{suffix}"

    # Saved layout without the custom field
    saved_layout = [
        {"key": "sec_one", "label": "Section One", "columns": 2, "fields": [{"fieldname": "lead_name"}]}
    ]
    res_l = client.post("/api/custom-fields", json={
        "doctype": "Lead_form_layout",
        "fieldname": "lead_form_layout",
        "label": "Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(saved_layout)
    }, headers=headers_comp1)
    assert res_l.status_code == 200
    layout_id = res_l.json()["id"]

    # Now add custom field targeting an unmapped section
    cf_res = client.post("/api/custom-fields", json={
        "doctype": "Lead",
        "fieldname": cf_unplaced,
        "label": f"Extra Field {suffix}",
        "fieldtype": "Data",
        "section": "non_existent_section"
    }, headers=headers_comp1)
    assert cf_res.status_code == 200
    cf_id = cf_res.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Lead", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        # Section One remains intact
        assert data["sections"][0]["key"] == "sec_one"
        assert data["sections"][0]["fields"][0]["fieldname"] == "lead_name"

        # cf_unplaced must be safely present in flat fields list and in a section
        assert any(f["fieldname"] == cf_unplaced for f in data["fields"])
        found_in_section = any(
            any(f["fieldname"] == cf_unplaced for f in s["fields"])
            for s in data["sections"]
        )
        assert found_in_section is True, "Unplaced custom field missing from sections"

    finally:
        client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)
        client.delete(f"/api/custom-fields/{cf_id}", headers=headers_comp1)


def test_7_deleted_custom_fields_not_resurrected():
    """
    Test 7:
    Stale layout JSON referencing a deleted custom field does not resurrect it.
    """
    ghost_fieldname = f"cf_deleted_custom_{uuid.uuid4().hex[:6]}"
    layout_with_deleted_field = [
        {
            "key": "main_sec",
            "label": "Main Info",
            "columns": 2,
            "fields": [
                {"fieldname": "customer_name", "label": "Customer Name", "is_custom": False},
                {"fieldname": ghost_fieldname, "label": "Dead Field", "is_custom": True, "fieldtype": "Data"}
            ]
        }
    ]

    res_l = client.post("/api/custom-fields", json={
        "doctype": "Customer_form_layout",
        "fieldname": "customer_form_layout",
        "label": "Layout with Ghost",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(layout_with_deleted_field)
    }, headers=headers_comp1)
    assert res_l.status_code == 200
    layout_id = res_l.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        # Verify ghost field was NOT resurrected
        assert not any(f["fieldname"] == ghost_fieldname for f in data["fields"]), "Deleted custom field was resurrected in fields"
        assert not any(
            any(f["fieldname"] == ghost_fieldname for f in s.get("fields", []))
            for s in data["sections"]
        ), "Deleted custom field was resurrected in sections"

    finally:
        client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)


def test_8_property_setter_higher_precedence_preserved_on_appended_fields():
    """
    Test 8:
    PropertySetter overrides take precedence even for missing standard fields
    that are appended into the fallback section.
    """
    # 1. Incomplete layout omitting currency
    incomplete_layout = [
        {"key": "sec_core", "label": "Core Info", "columns": 2, "fields": [{"fieldname": "customer_name"}]}
    ]
    res_l = client.post("/api/custom-fields", json={
        "doctype": "Customer_form_layout",
        "fieldname": "customer_form_layout",
        "label": "Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(incomplete_layout)
    }, headers=headers_comp1)
    assert res_l.status_code == 200
    layout_id = res_l.json()["id"]

    # 2. PropertySetter for currency
    ps_res = client.post("/api/property-setters", json={
        "doctype": "Customer",
        "fieldname": "currency",
        "property": "label",
        "value": "Settlement Currency (Overridden)"
    }, headers=headers_comp1)
    assert ps_res.status_code == 200
    ps_id = ps_res.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        # Verify currency is appended and has PropertySetter label
        field_obj = next((f for f in data["fields"] if f["fieldname"] == "currency"), None)
        assert field_obj is not None, "currency was not appended"
        assert field_obj["label"] == "Settlement Currency (Overridden)", f"PropertySetter label not preserved, got: {field_obj['label']}"

        # Verify PropertySetter in sections
        fallback_field = None
        for s in data["sections"]:
            for f in s.get("fields", []):
                if f["fieldname"] == "currency":
                    fallback_field = f
                    break
        assert fallback_field is not None
        assert fallback_field["label"] == "Settlement Currency (Overridden)"

    finally:
        client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)
        client.delete(f"/api/property-setters/{ps_id}", headers=headers_comp1)


def test_9_duplicate_prevention_no_standard_field_appears_twice():
    """
    Test 9:
    Duplicate prevention ensures that no standard field or custom field
    appears more than once across sections or in the flat resolved fields list.
    """
    incomplete_layout = [
        {
            "key": "sec_first",
            "label": "Primary",
            "columns": 2,
            "fields": [
                {"fieldname": "customer_name"},
                {"fieldname": "customer_type"}
            ]
        }
    ]
    res_l = client.post("/api/custom-fields", json={
        "doctype": "Customer_form_layout",
        "fieldname": "customer_form_layout",
        "label": "Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(incomplete_layout)
    }, headers=headers_comp1)
    assert res_l.status_code == 200
    layout_id = res_l.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        # Flat fields list uniqueness
        flat_names = [f["fieldname"].lower() for f in data["fields"]]
        duplicate_flat = [name for name in set(flat_names) if flat_names.count(name) > 1]
        assert len(duplicate_flat) == 0, f"Duplicate fields in flat resolved fields: {duplicate_flat}"

        # Section fields uniqueness across all sections
        all_section_fieldnames = []
        for s in data["sections"]:
            for f in s.get("fields", []):
                all_section_fieldnames.append(f["fieldname"].lower())

        duplicate_sections = [name for name in set(all_section_fieldnames) if all_section_fieldnames.count(name) > 1]
        assert len(duplicate_sections) == 0, f"Duplicate fields across sections: {duplicate_sections}"

    finally:
        client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)


def test_10_tenant_isolation_layout_does_not_affect_other_tenants():
    """
    Test 10:
    Tenant isolation ensures that Tenant A's saved layout
    does not affect Tenant B's resolved metadata or layout.
    """
    tenant_a_layout = [
        {
            "key": "tenant_a_special_sec",
            "label": "Tenant A Exclusive Section",
            "columns": 3,
            "fields": [{"fieldname": "lead_name"}]
        }
    ]

    # Tenant A saves layout
    res_l = client.post("/api/custom-fields", json={
        "doctype": "Lead_form_layout",
        "fieldname": "lead_form_layout",
        "label": "Tenant A Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(tenant_a_layout)
    }, headers=headers_comp1)
    assert res_l.status_code == 200
    layout_id = res_l.json()["id"]

    try:
        # Tenant A resolves Lead: sees their layout
        res_a = client.get("/api/customisation/resolve/Lead", headers=headers_comp1)
        assert res_a.status_code == 200
        data_a = res_a.json()
        assert data_a["has_saved_layout"] is True
        assert data_a["sections"][0]["key"] == "tenant_a_special_sec"

        # Tenant B resolves Lead: MUST NOT see Tenant A's layout
        res_b = client.get("/api/customisation/resolve/Lead", headers=headers_comp2)
        assert res_b.status_code == 200
        data_b = res_b.json()
        assert not any(s["key"] == "tenant_a_special_sec" for s in data_b["sections"]), "Tenant A layout leaked to Tenant B!"
        # Tenant B has default sections
        assert data_b["sections"][0]["key"] != "tenant_a_special_sec"

    finally:
        client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)
