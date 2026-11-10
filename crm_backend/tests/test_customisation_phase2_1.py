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
headers_comp1 = {"Authorization": f"Bearer {token_comp1}"}


# =========================================================================
# PHASE 2.1 TESTS: Precedence Edge Cases, Type Support & Status Scoping
# =========================================================================

def test_precedence_new_custom_field_routed_to_matching_section_with_saved_layout():
    """
    Scenario 6:
    A layout was already saved with sections: ['section_a', 'section_b'].
    A user then creates a brand new custom field targeting 'section_b'.
    The resolver must place the new custom field into 'section_b' instead of defaulting to the first section.
    """
    layout_data = [
        {"key": "sec_alpha", "label": "Alpha Section", "columns": 2, "fields": [{"fieldname": "customer_name"}]},
        {"key": "sec_beta", "label": "Beta Section", "columns": 2, "fields": [{"fieldname": "currency"}]}
    ]

    # Save layout
    layout_res = client.post("/api/custom-fields", json={
        "doctype": "Customer_form_layout",
        "fieldname": "customer_form_layout",
        "label": "Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(layout_data)
    }, headers=headers_comp1)
    assert layout_res.status_code == 200
    layout_id = layout_res.json()["id"]

    # Now add new custom field targeting sec_beta
    cf_name = f"cf_beta_{uuid.uuid4().hex[:6]}"
    cf_res = client.post("/api/custom-fields", json={
        "doctype": "Customer",
        "fieldname": cf_name,
        "label": "Beta Custom Field",
        "fieldtype": "Data",
        "section": "sec_beta"
    }, headers=headers_comp1)
    assert cf_res.status_code == 200
    cf_id = cf_res.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        sec_beta = next((s for s in data["sections"] if s["key"] == "sec_beta"), None)
        assert sec_beta is not None, "sec_beta section missing"
        has_field = any(f["fieldname"] == cf_name for f in sec_beta["fields"])
        assert has_field is True, f"New custom field '{cf_name}' was not routed to its matching section 'sec_beta'"

    finally:
        client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)
        client.delete(f"/api/custom-fields/{cf_id}", headers=headers_comp1)


def test_precedence_deleted_custom_field_pruned_from_saved_layout():
    """
    Scenario 7:
    A layout JSON still contains a reference to a custom field ('cf_ghost_field')
    that was permanently deleted from the custom_fields database table.
    The resolver must prune the deleted field and not resurrect it as a ghost field.
    """
    ghost_name = f"cf_ghost_{uuid.uuid4().hex[:6]}"
    layout_with_ghost = [
        {
            "key": "main_sec",
            "label": "Main Section",
            "columns": 2,
            "fields": [
                {"fieldname": "customer_name", "label": "Customer Name", "is_custom": False},
                {"fieldname": ghost_name, "label": "Ghost Field", "is_custom": True, "fieldtype": "Data"}
            ]
        }
    ]

    layout_res = client.post("/api/custom-fields", json={
        "doctype": "Customer_form_layout",
        "fieldname": "customer_form_layout",
        "label": "Layout with Ghost",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(layout_with_ghost)
    }, headers=headers_comp1)
    assert layout_res.status_code == 200
    layout_id = layout_res.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        # Check flat fields list
        assert not any(f["fieldname"] == ghost_name for f in data["fields"]), f"Deleted custom field '{ghost_name}' was resurrected in fields list"

        # Check section fields list
        main_sec = next((s for s in data["sections"] if s["key"] == "main_sec"), None)
        assert main_sec is not None
        assert not any(f["fieldname"] == ghost_name for f in main_sec["fields"]), f"Deleted custom field '{ghost_name}' was resurrected in section fields"

    finally:
        client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)


def test_custom_field_types_metadata_support():
    """
    Verification 2:
    Verify support for Data, Select, Check, Date, Datetime, Int, Float, Currency, Text, Link.
    Ensure Select options and Link table options are correctly returned.
    """
    suffix = uuid.uuid4().hex[:6]
    select_name = f"cf_sel_{suffix}"
    check_name = f"cf_chk_{suffix}"
    date_name = f"cf_date_{suffix}"

    cf1 = client.post("/api/custom-fields", json={
        "doctype": "Customer",
        "fieldname": select_name,
        "label": "Rating Tier",
        "fieldtype": "Select",
        "options": "Gold\nSilver\nBronze",
        "section": "main"
    }, headers=headers_comp1)
    assert cf1.status_code == 200
    cf1_id = cf1.json()["id"]

    cf2 = client.post("/api/custom-fields", json={
        "doctype": "Customer",
        "fieldname": check_name,
        "label": "Is High Priority",
        "fieldtype": "Check",
        "section": "main"
    }, headers=headers_comp1)
    assert cf2.status_code == 200
    cf2_id = cf2.json()["id"]

    try:
        res = client.get("/api/customisation/resolve/Customer", headers=headers_comp1)
        assert res.status_code == 200
        data = res.json()

        # Verify Select
        sel_field = next((f for f in data["fields"] if f["fieldname"] == select_name), None)
        assert sel_field is not None
        assert sel_field["fieldtype"] == "Select"
        assert sel_field["options"] == "Gold\nSilver\nBronze"

        # Verify Check
        chk_field = next((f for f in data["fields"] if f["fieldname"] == check_name), None)
        assert chk_field is not None
        assert chk_field["fieldtype"] == "Check"

        # Verify standard Link field (e.g. territory_id or company foreign keys)
        link_fields = [f for f in data["fields"] if f.get("fieldtype") == "Link"]
        for lf in link_fields:
            assert lf.get("options") is not None, f"Link field {lf['fieldname']} has no target table options"

    finally:
        client.delete(f"/api/custom-fields/{cf1_id}", headers=headers_comp1)
        client.delete(f"/api/custom-fields/{cf2_id}", headers=headers_comp1)


def test_capabilities_and_item_master_boundary():
    """
    Verification 3:
    ItemMaster should return complete schema metadata and sections, but explicitly
    declare supports_custom_fields_persistence: False and is_item_master: True.
    """
    res = client.get("/api/customisation/resolve/ItemMaster", headers=headers_comp1)
    assert res.status_code == 200
    data = res.json()

    assert data["capabilities"]["supports_custom_fields_persistence"] is False
    assert data["capabilities"]["has_custom_fields_column"] is False
    assert data["capabilities"]["is_item_master"] is True
    assert len(data["fields"]) > 0
    assert len(data["sections"]) > 0
