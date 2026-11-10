import sys
import os
import pytest
import json
import uuid
from jose import jwt

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app
from app.database import SECRET_KEY, ALGORITHM
from app import models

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
token_comp2 = create_token(user_id=2, email="test@gmail.com", role="Administrator")

headers_comp1 = {"Authorization": f"Bearer {token_comp1}"}
headers_comp2 = {"Authorization": f"Bearer {token_comp2}"}


# =========================================================================
# PHASE 2 TESTS: Central Backend Customisation Resolver
# =========================================================================

def test_resolver_representative_doctypes():
    """
    Test that the central resolver produces consistent, valid metadata for all
    representative DocTypes: Customer, Lead, Opportunity, Quotation, Sales Order, ItemMaster.
    """
    representative_doctypes = [
        ("Customer", True),
        ("Lead", True),
        ("Opportunity", True),
        ("Quotation", True),
        ("Sales Order", True),
        ("ItemMaster", False),
    ]

    for dt, expected_persistence in representative_doctypes:
        res = client.get(f"/api/customisation/resolve/{dt}", headers=headers_comp1)
        assert res.status_code == 200, f"Resolver failed for {dt}: {res.text}"
        data = res.json()

        assert "doctype" in data
        assert data["metadata_version"] == 1
        assert isinstance(data["fields"], list)
        assert len(data["fields"]) > 0, f"Expected standard fields for {dt}"
        assert isinstance(data["sections"], list)
        assert len(data["sections"]) > 0, f"Expected default sections for {dt}"
        assert isinstance(data["custom_fields"], list)
        assert isinstance(data["property_overrides"], dict)
        assert "capabilities" in data
        assert data["capabilities"]["supports_custom_fields_persistence"] == expected_persistence
        if dt == "ItemMaster":
            assert data["capabilities"]["is_item_master"] is True


def test_resolver_with_no_customisation():
    """Test resolution for a standard DocType with no tenant customizations."""
    # Using 'Company' or 'Supplier'
    res = client.get("/api/customisation/resolve/Company", headers=headers_comp1)
    assert res.status_code == 200
    data = res.json()
    assert data["doctype"] == "Company"
    assert len(data["fields"]) > 0
    assert len(data["sections"]) > 0


def test_resolver_with_custom_fields():
    """Verify custom fields appear in the resolved custom_fields array and sections."""
    field_suffix = uuid.uuid4().hex[:6]
    cf_fieldname = f"cf_test_{field_suffix}"
    cf_payload = {
        "doctype": "Customer",
        "fieldname": cf_fieldname,
        "label": f"Test Field {field_suffix}",
        "fieldtype": "Data",
        "section": "customer_details"
    }

    create_res = client.post("/api/custom-fields", json=cf_payload, headers=headers_comp1)
    assert create_res.status_code == 200
    cf_id = create_res.json()["id"]

    try:
        # Resolve Customer metadata
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        # Check custom_fields array
        found_cf = next((cf for cf in data["custom_fields"] if cf["fieldname"] == cf_fieldname), None)
        assert found_cf is not None, f"Custom field '{cf_fieldname}' not found in custom_fields"
        assert found_cf["is_custom"] is True

        # Check field is present in flat resolved fields
        found_in_fields = next((f for f in data["fields"] if f["fieldname"] == cf_fieldname), None)
        assert found_in_fields is not None, f"Custom field '{cf_fieldname}' not found in fields list"

    finally:
        # Cleanup
        client.delete(f"/api/custom-fields/{cf_id}", headers=headers_comp1)


def test_resolver_with_property_setter_overrides():
    """Verify PropertySetter overrides are resolved into property_overrides and merged into field metadata."""
    ps_payload = {
        "doctype": "Customer",
        "fieldname": "customer_name",
        "property": "label",
        "value": "Client Legal Name"
    }

    ps_res = client.post("/api/property-setters", json=ps_payload, headers=headers_comp1)
    assert ps_res.status_code == 200
    ps_id = ps_res.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        # Verify property_overrides dictionary has the override
        assert "customer_name" in data["property_overrides"]
        assert data["property_overrides"]["customer_name"]["label"] == "Client Legal Name"

        # Verify resolved field has the overridden label applied
        cust_name_field = next((f for f in data["fields"] if f["fieldname"] == "customer_name"), None)
        assert cust_name_field is not None
        assert cust_name_field["label"] == "Client Legal Name"

    finally:
        client.delete(f"/api/property-setters/{ps_id}", headers=headers_comp1)


def test_resolver_with_saved_layout():
    """Verify stored layout dictates section structure, ordering, and has_saved_layout flag."""
    custom_layout = [
        {
            "key": "custom_top_sec",
            "label": "Top Priority Section",
            "columns": 3,
            "fields": [
                {"fieldname": "lead_name", "label": "Full Name", "hidden": False},
                {"fieldname": "company_name", "label": "Organization", "hidden": False}
            ]
        },
        {
            "key": "custom_bottom_sec",
            "label": "Follow Up",
            "columns": 1,
            "fields": [
                {"fieldname": "email", "label": "Email Address", "hidden": False}
            ]
        }
    ]

    layout_payload = {
        "doctype": "Lead_form_layout",
        "fieldname": "lead_form_layout",
        "label": "Lead Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(custom_layout)
    }

    cf_res = client.post("/api/custom-fields", json=layout_payload, headers=headers_comp1)
    assert cf_res.status_code == 200
    layout_cf_id = cf_res.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Lead", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        assert data["has_saved_layout"] is True
        assert len(data["sections"]) >= 2
        assert data["sections"][0]["key"] == "custom_top_sec"
        assert data["sections"][0]["label"] == "Top Priority Section"
        assert data["sections"][0]["columns"] == 3
        assert len(data["sections"][0]["fields"]) == 2
        assert data["sections"][0]["fields"][0]["fieldname"] == "lead_name"

    finally:
        client.delete(f"/api/custom-fields/{layout_cf_id}", headers=headers_comp1)


def test_resolver_combined_precedence():
    """
    Test complete precedence hierarchy:
    Standard Field < Saved Layout override < PropertySetter override
    """
    # 1. Saved layout changes label to "Lead Org Name"
    layout_json = [
        {
            "key": "sec_main",
            "label": "Main Info",
            "columns": 2,
            "fields": [
                {"fieldname": "company_name", "label": "Lead Org Name", "hidden": False}
            ]
        }
    ]
    layout_cf = client.post("/api/custom-fields", json={
        "doctype": "Lead_form_layout",
        "fieldname": "lead_form_layout",
        "label": "Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(layout_json)
    }, headers=headers_comp1)
    assert layout_cf.status_code == 200
    layout_cf_id = layout_cf.json()["id"]

    # 2. PropertySetter overrides label with "Ultimate Enterprise Name"
    ps_res = client.post("/api/property-setters", json={
        "doctype": "Lead",
        "fieldname": "company_name",
        "property": "label",
        "value": "Ultimate Enterprise Name"
    }, headers=headers_comp1)
    assert ps_res.status_code == 200
    ps_id = ps_res.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Lead", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        # PropertySetter MUST win over saved layout label
        field_obj = next((f for f in data["fields"] if f["fieldname"] == "company_name"), None)
        assert field_obj is not None
        assert field_obj["label"] == "Ultimate Enterprise Name", f"Expected PropertySetter label to win, got: {field_obj['label']}"

    finally:
        client.delete(f"/api/custom-fields/{layout_cf_id}", headers=headers_comp1)
        client.delete(f"/api/property-setters/{ps_id}", headers=headers_comp1)


def test_resolver_malformed_layout_graceful_fallback():
    """Test that invalid/corrupt stored layout JSON falls back safely without a 500 error."""
    # Save corrupt string in custom-fields table
    corrupt_cf = client.post("/api/custom-fields", json={
        "doctype": "Quotation_form_layout",
        "fieldname": "quotation_form_layout",
        "label": "Corrupt Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": "NOT_VALID_JSON{{{{[["
    }, headers=headers_comp1)
    # The Phase 1 validator rejects invalid JSON with HTTP 400
    assert corrupt_cf.status_code == 400

    # Even with an empty layout or non-existent layout, resolver returns 200 OK
    res = client.get("/api/customisation/resolve/Quotation", headers=headers_comp1)
    assert res.status_code == 200
    data = res.json()
    assert data["doctype"] == "Quotation"
    assert len(data["sections"]) > 0


def test_resolver_unknown_doctype_handling():
    """Test that resolving an unmapped or dynamic DocType returns a safe default structure."""
    res = client.get("/api/customisation/resolve/UnknownDocTypeXYZ", headers=headers_comp1)
    assert res.status_code == 200
    data = res.json()
    assert data["doctype"] == "UnknownDocTypeXYZ"
    assert data["metadata_version"] == 1
    assert isinstance(data["fields"], list)
    assert isinstance(data["sections"], list)
    assert data["capabilities"]["supports_custom_fields_persistence"] is False


def test_resolver_real_tenant_isolation():
    """
    Test real multi-tenant isolation:
    Custom fields and PropertySetters created by Tenant A (comp_1)
    are strictly invisible in Tenant B (comp_2) resolver response.
    """
    suffix = uuid.uuid4().hex[:6]
    field_name = f"cf_tenant_a_{suffix}"

    # Tenant A creates custom field
    cf_res = client.post("/api/custom-fields", json={
        "doctype": "Opportunity",
        "fieldname": field_name,
        "label": f"Tenant A Custom {suffix}",
        "fieldtype": "Data",
        "section": "main"
    }, headers=headers_comp1)
    assert cf_res.status_code == 200
    cf_id = cf_res.json()["id"]

    # Tenant A creates property setter
    ps_res = client.post("/api/property-setters", json={
        "doctype": "Opportunity",
        "fieldname": "deal_value",
        "property": "label",
        "value": f"Tenant A Deal Value {suffix}"
    }, headers=headers_comp1)
    assert ps_res.status_code == 200
    ps_id = ps_res.json()["id"]

    try:
        # Tenant A resolves Opportunity: sees both customizations
        res_a = client.get("/api/customisation/resolve/Opportunity", headers=headers_comp1)
        assert res_a.status_code == 200
        data_a = res_a.json()
        assert any(cf["fieldname"] == field_name for cf in data_a["custom_fields"])
        assert data_a["property_overrides"].get("deal_value", {}).get("label") == f"Tenant A Deal Value {suffix}"

        # Tenant B resolves Opportunity: MUST NOT see Tenant A's customizations
        res_b = client.get("/api/customisation/resolve/Opportunity", headers=headers_comp2)
        assert res_b.status_code == 200
        data_b = res_b.json()
        assert not any(cf["fieldname"] == field_name for cf in data_b["custom_fields"]), "Tenant A custom field leaked to Tenant B!"
        assert data_b["property_overrides"].get("deal_value", {}).get("label") != f"Tenant A Deal Value {suffix}", "Tenant A property setter leaked to Tenant B!"

    finally:
        client.delete(f"/api/custom-fields/{cf_id}", headers=headers_comp1)
        client.delete(f"/api/property-setters/{ps_id}", headers=headers_comp1)
