import sys
import os
import pytest
import json
from jose import jwt

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app
from app.database import SECRET_KEY, ALGORITHM
from app import schemas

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
# 1. CUSTOM FIELD TESTS
# =========================================================================

def test_custom_field_lifecycle_and_validation():
    unique_fieldname = "test_custom_color"

    # Clean up if exists from previous runs
    existing = client.get("/api/custom-fields/Quotation", headers=headers_comp1).json()
    for f in existing:
        if f.get("fieldname") == unique_fieldname:
            client.delete(f"/api/custom-fields/{f['id']}", headers=headers_comp1)

    # 1. Reject invalid field type
    bad_type_payload = {
        "doctype": "Quotation",
        "fieldname": unique_fieldname,
        "label": "Test Color",
        "fieldtype": "NonExistentType",
        "section": "main"
    }
    res = client.post("/api/custom-fields", json=bad_type_payload, headers=headers_comp1)
    assert res.status_code == 422, f"Expected 422 for invalid fieldtype, got {res.status_code}: {res.text}"

    # 2. Reject Select type without options
    bad_select_payload = {
        "doctype": "Quotation",
        "fieldname": unique_fieldname,
        "label": "Test Color",
        "fieldtype": "Select",
        "options": "",
        "section": "main"
    }
    res = client.post("/api/custom-fields", json=bad_select_payload, headers=headers_comp1)
    assert res.status_code == 422, f"Expected 422 for Select without options, got {res.status_code}: {res.text}"

    # 3. Create valid custom field
    valid_payload = {
        "doctype": "Quotation",
        "fieldname": unique_fieldname,
        "label": "Test Color",
        "fieldtype": "Select",
        "options": "Red\nGreen\nBlue",
        "section": "main",
        "required": False,
        "read_only": False,
        "idx": 10
    }
    create_res = client.post("/api/custom-fields", json=valid_payload, headers=headers_comp1)
    assert create_res.status_code == 200, f"Failed to create custom field: {create_res.text}"
    created_id = create_res.json()["id"]

    try:
        # 4. Reject duplicate fieldname for same DocType
        dup_res = client.post("/api/custom-fields", json=valid_payload, headers=headers_comp1)
        assert dup_res.status_code == 400, f"Expected 400 for duplicate fieldname, got {dup_res.status_code}: {dup_res.text}"

        # 5. Retrieve custom fields
        list_res = client.get("/api/custom-fields/Quotation", headers=headers_comp1)
        assert list_res.status_code == 200
        field_names = [f["fieldname"] for f in list_res.json()]
        assert unique_fieldname in field_names

        # 6. Update custom field
        update_payload = {
            "label": "Updated Test Color",
            "idx": 15
        }
        update_res = client.put(f"/api/custom-fields/{created_id}", json=update_payload, headers=headers_comp1)
        assert update_res.status_code == 200
        assert update_res.json()["label"] == "Updated Test Color"
        assert update_res.json()["idx"] == 15

        # 7. Verify tenant isolation (Tenant 2 should not see Tenant 1's custom field)
        list_comp2 = client.get("/api/custom-fields/Quotation", headers=headers_comp2)
        assert list_comp2.status_code == 200
        comp2_names = [f["fieldname"] for f in list_comp2.json()]
        assert unique_fieldname not in comp2_names

    finally:
        # 8. Delete custom field
        del_res = client.delete(f"/api/custom-fields/{created_id}", headers=headers_comp1)
        assert del_res.status_code == 200

        # Subsequent delete should return 404
        del_again = client.delete(f"/api/custom-fields/{created_id}", headers=headers_comp1)
        assert del_again.status_code == 404


# =========================================================================
# 2. PROPERTY SETTER TESTS
# =========================================================================

def test_property_setter_contract_and_upsert():
    test_doctype = "Quotation"
    test_fieldname = "valid_till"

    # Clean existing property setters for this field if any
    existing_ps = client.get(f"/api/property-setters/{test_doctype}", headers=headers_comp1).json()
    for ps in existing_ps:
        if ps.get("fieldname") == test_fieldname and ps.get("property") == "label":
            client.delete(f"/api/property-setters/{ps['id']}", headers=headers_comp1)

    # 1. Reject invalid property
    bad_prop_payload = {
        "doctype": test_doctype,
        "fieldname": test_fieldname,
        "property": "invalid_property_name",
        "value": "something"
    }
    res = client.post("/api/property-setters", json=bad_prop_payload, headers=headers_comp1)
    assert res.status_code == 422, f"Expected 422 for invalid property, got {res.status_code}: {res.text}"

    # 2. Create PropertySetter with standard contract (property, value)
    std_payload = {
        "doctype": test_doctype,
        "fieldname": test_fieldname,
        "property": "label",
        "value": "Expiration Date"
    }
    create_res = client.post("/api/property-setters", json=std_payload, headers=headers_comp1)
    assert create_res.status_code == 200
    ps_id_1 = create_res.json()["id"]
    assert create_res.json()["value"] == "Expiration Date"

    try:
        # 3. Create PropertySetter with legacy alias contract (property_name, property_value) -> Upsert
        legacy_payload = {
            "doctype": test_doctype,
            "fieldname": test_fieldname,
            "property_name": "label",
            "property_value": "Expiry Date"
        }
        upsert_res = client.post("/api/property-setters", json=legacy_payload, headers=headers_comp1)
        assert upsert_res.status_code == 200
        # Upsert should reuse/update existing row instead of duplicate
        assert upsert_res.json()["id"] == ps_id_1
        assert upsert_res.json()["value"] == "Expiry Date"

        # 4. GET property setters
        list_res = client.get(f"/api/property-setters/{test_doctype}", headers=headers_comp1)
        assert list_res.status_code == 200
        matching = [ps for ps in list_res.json() if ps["fieldname"] == test_fieldname and ps["property"] == "label"]
        assert len(matching) == 1
        assert matching[0]["value"] == "Expiry Date"

        # 5. Tenant isolation (Tenant 2 should not see Tenant 1's PropertySetter)
        list_comp2 = client.get(f"/api/property-setters/{test_doctype}", headers=headers_comp2)
        assert list_comp2.status_code == 200
        matching_comp2 = [ps for ps in list_comp2.json() if ps["fieldname"] == test_fieldname and ps["property"] == "label"]
        assert len(matching_comp2) == 0

    finally:
        # 6. DELETE property setter
        del_res = client.delete(f"/api/property-setters/{ps_id_1}", headers=headers_comp1)
        assert del_res.status_code == 200

        # Subsequent delete returns 404
        del_again = client.delete(f"/api/property-setters/{ps_id_1}", headers=headers_comp1)
        assert del_again.status_code == 404


# =========================================================================
# 3. LAYOUT STORAGE VALIDATION TESTS
# =========================================================================

def test_layout_storage_validation_and_persistence():
    layout_doctype = "TestDoc_form_layout"
    layout_fieldname = "testdoc_form_layout"

    # Clean previous test layout
    existing = client.get(f"/api/custom-fields/{layout_doctype}", headers=headers_comp1).json()
    for f in existing:
        client.delete(f"/api/custom-fields/{f['id']}", headers=headers_comp1)

    # 1. Reject invalid JSON for layout
    bad_layout_payload = {
        "doctype": layout_doctype,
        "fieldname": layout_fieldname,
        "label": "Test Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": "{corrupt-invalid-json"
    }
    res = client.post("/api/custom-fields", json=bad_layout_payload, headers=headers_comp1)
    assert res.status_code == 400, f"Expected 400 for malformed layout JSON, got {res.status_code}: {res.text}"

    # 2. Save valid layout
    valid_sections = [
        {
            "key": "main",
            "label": "Main Details",
            "columns": 2,
            "fields": [
                {"fieldname": "title", "label": "Title", "hidden": False, "required": True}
            ]
        }
    ]
    valid_payload = {
        "doctype": layout_doctype,
        "fieldname": layout_fieldname,
        "label": "Test Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(valid_sections)
    }
    save_res = client.post("/api/custom-fields", json=valid_payload, headers=headers_comp1)
    assert save_res.status_code == 200
    created_id = save_res.json()["id"]

    try:
        # 3. Retrieve saved layout
        get_res = client.get(f"/api/custom-fields/{layout_doctype}", headers=headers_comp1)
        assert get_res.status_code == 200
        saved_list = get_res.json()
        assert len(saved_list) >= 1
        retrieved_options = json.loads(saved_list[0]["options"])
        assert retrieved_options[0]["key"] == "main"
        assert retrieved_options[0]["fields"][0]["fieldname"] == "title"

        # 4. Reject corrupt JSON on PUT update
        bad_update_payload = {
            "options": "NOT_JSON"
        }
        update_bad_res = client.put(f"/api/custom-fields/{created_id}", json=bad_update_payload, headers=headers_comp1)
        assert update_bad_res.status_code == 400

    finally:
        # Clean up
        client.delete(f"/api/custom-fields/{created_id}", headers=headers_comp1)


# =========================================================================
# 4. SCHEMA PERSISTENCE VALIDATION TESTS
# =========================================================================

def test_pydantic_schema_custom_fields_support():
    from datetime import date

    # CustomerUpdate schema
    cust_update = schemas.CustomerUpdate(custom_fields={"vat_category": "Standard"})
    assert cust_update.custom_fields == {"vat_category": "Standard"}

    # SalesOrderCreate schema
    so_create = schemas.SalesOrderCreate(
        customer="CUST-001",
        current_date=date(2026, 11, 2),
        items=[],
        sales_taxes=[],
        custom_fields={"priority_shipping": True}
    )
    assert so_create.custom_fields == {"priority_shipping": True}

    # SalesInvoiceCreate schema
    si_create = schemas.SalesInvoiceCreate(
        customer="CUST-001",
        date=date(2026, 11, 2),
        custom_fields={"tax_exemption_code": "EX-102"}
    )
    assert si_create.custom_fields == {"tax_exemption_code": "EX-102"}
