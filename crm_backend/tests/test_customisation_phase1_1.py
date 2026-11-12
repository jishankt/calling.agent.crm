import sys
import os
import pytest
import json
from datetime import date
from jose import jwt

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app
from app.database import SECRET_KEY, ALGORITHM
from app import models, schemas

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
# 1. CUSTOM FIELD PERSISTENCE TESTS (Customer, SO, SI, Lead, Opp, Quotation)
# =========================================================================

def test_customer_custom_fields_persistence():
    import uuid
    unique_name = f"Test Cust CF {uuid.uuid4().hex[:8]}"
    cust_payload = {
        "customer_name": unique_name,
        "currency": "INR",
        "custom_fields": {"vip_level": "Tier-1", "contract_ref": "CTR-990"}
    }
    # 1. Create
    res = client.post("/api/customers", json=cust_payload, headers=headers_comp1)
    assert res.status_code == 200, f"Customer create failed: {res.text}"
    cust = res.json()
    cust_id = cust["id"]
    assert cust.get("custom_fields", {}).get("vip_level") == "Tier-1"

    try:
        # 2. Detail read
        get_res = client.get(f"/api/customers/{cust_id}", headers=headers_comp1)
        assert get_res.status_code == 200
        assert get_res.json().get("custom_fields", {}).get("contract_ref") == "CTR-990"

        # 3. Update
        update_payload = {
            "custom_fields": {"vip_level": "Tier-1-Diamond", "contract_ref": "CTR-990", "renewed": True}
        }
        put_res = client.put(f"/api/customers/{cust_id}", json=update_payload, headers=headers_comp1)
        assert put_res.status_code == 200

        # 4. Reopen and verify persistence
        reopen_res = client.get(f"/api/customers/{cust_id}", headers=headers_comp1)
        assert reopen_res.status_code == 200
        saved_cf = reopen_res.json().get("custom_fields", {})
        assert saved_cf.get("vip_level") == "Tier-1-Diamond"
        assert saved_cf.get("renewed") is True
    finally:
        client.delete(f"/api/customers/{cust_id}", headers=headers_comp1)


def test_sales_order_custom_fields_persistence():
    so_payload = {
        "customer": "Test Customer SO",
        "current_date": date.today().isoformat(),
        "order_type": "Sales",
        "items": [],
        "sales_taxes": [],
        "custom_fields": {"dispatch_priority": "Express", "special_packing": True}
    }
    # 1. Create
    res = client.post("/api/sales-orders", json=so_payload, headers=headers_comp1)
    assert res.status_code == 201, f"SO create failed: {res.text}"
    so = res.json()
    so_id = so["order_id"]

    try:
        # 2. Detail read
        get_res = client.get(f"/api/sales-orders/{so_id}", headers=headers_comp1)
        assert get_res.status_code == 200
        assert get_res.json().get("custom_fields", {}).get("special_packing") is True

        # 3. Update
        so_update_payload = {
            "customer": "Test Customer SO",
            "current_date": date.today().isoformat(),
            "order_type": "Sales",
            "items": [],
            "sales_taxes": [],
            "custom_fields": {"dispatch_priority": "Super-Urgent", "special_packing": True}
        }
        put_res = client.put(f"/api/sales-orders/{so_id}", json=so_update_payload, headers=headers_comp1)
        assert put_res.status_code == 200

        # 4. Reopen
        reopen_res = client.get(f"/api/sales-orders/{so_id}", headers=headers_comp1)
        assert reopen_res.status_code == 200
        assert reopen_res.json().get("custom_fields", {}).get("dispatch_priority") == "Super-Urgent"
    finally:
        client.delete(f"/api/sales-orders/{so_id}", headers=headers_comp1)


def test_sales_invoice_custom_fields_persistence():
    si_payload = {
        "customer": "Test Customer SI",
        "date": date.today().isoformat(),
        "items": [],
        "sales_taxes": [],
        "custom_fields": {"einvoice_ack": "ACK-8812", "custom_notes": "Handle with care"}
    }
    # 1. Create
    res = client.post("/api/sales-invoices", json=si_payload, headers=headers_comp1)
    assert res.status_code == 200, f"SI create failed: {res.text}"
    si = res.json()
    si_id = si["id"]
    assert si.get("custom_fields", {}).get("einvoice_ack") == "ACK-8812"

    try:
        # 2. Detail read
        get_res = client.get(f"/api/sales-invoices/{si_id}", headers=headers_comp1)
        assert get_res.status_code == 200
        assert get_res.json().get("custom_fields", {}).get("custom_notes") == "Handle with care"

        # 3. Update
        si_update_payload = {
            "customer": "Test Customer SI",
            "date": date.today().isoformat(),
            "items": [],
            "sales_taxes": [],
            "custom_fields": {"einvoice_ack": "ACK-8812-VERIFIED", "custom_notes": "Handle with care"}
        }
        put_res = client.put(f"/api/sales-invoices/{si_id}", json=si_update_payload, headers=headers_comp1)
        assert put_res.status_code == 200

        # 4. Reopen
        reopen_res = client.get(f"/api/sales-invoices/{si_id}", headers=headers_comp1)
        assert reopen_res.status_code == 200
        assert reopen_res.json().get("custom_fields", {}).get("einvoice_ack") == "ACK-8812-VERIFIED"
    finally:
        client.delete(f"/api/sales-invoices/{si_id}", headers=headers_comp1)


def test_item_master_absence_documented():
    # Verify ItemMaster model currently lacks custom_fields attribute
    assert not hasattr(models.ItemMaster, "custom_fields"), "ItemMaster unexpectedly has custom_fields"


# =========================================================================
# 2. PROPERTY SETTER UPSERT & CONCURRENCY CHECKS
# =========================================================================

def test_property_setter_upsert_criteria_and_updates():
    payload = {
        "doctype": "Quotation",
        "fieldname": "valid_till",
        "property": "label",
        "value": "Initial Expiry"
    }
    # Create
    res1 = client.post("/api/property-setters", json=payload, headers=headers_comp1)
    assert res1.status_code == 200
    ps1 = res1.json()
    ps_id = ps1["id"]

    try:
        # Upsert with new value
        payload_update = {
            "doctype": "Quotation",
            "fieldname": "valid_till",
            "property": "label",
            "value": "Final Expiration Date"
        }
        res2 = client.post("/api/property-setters", json=payload_update, headers=headers_comp1)
        assert res2.status_code == 200
        ps2 = res2.json()

        # Must update the existing row, not create a duplicate
        assert ps2["id"] == ps_id
        assert ps2["value"] == "Final Expiration Date"

        # Verify only 1 record exists in list
        list_res = client.get("/api/property-setters/Quotation", headers=headers_comp1)
        matching = [p for p in list_res.json() if p["fieldname"] == "valid_till" and p["property"] == "label"]
        assert len(matching) == 1
    finally:
        client.delete(f"/api/property-setters/{ps_id}", headers=headers_comp1)


# =========================================================================
# 3. CUSTOM FIELD DUPLICATE PROTECTION & MULTI-DOCTYPE COMPATIBILITY
# =========================================================================

def test_custom_field_duplicate_rules():
    fieldname = "shared_serial_no"

    # Clean up
    for dt in ["Quotation", "Opportunity"]:
        for f in client.get(f"/api/custom-fields/{dt}", headers=headers_comp1).json():
            if f["fieldname"] == fieldname:
                client.delete(f"/api/custom-fields/{f['id']}", headers=headers_comp1)

    cf_quotation = {
        "doctype": "Quotation",
        "section": "main",
        "label": "Serial No",
        "fieldname": fieldname,
        "fieldtype": "Data"
    }
    # 1. Create in Quotation
    res_q = client.post("/api/custom-fields", json=cf_quotation, headers=headers_comp1)
    assert res_q.status_code == 200
    q_id = res_q.json()["id"]

    try:
        # 2. Reject duplicate within same DocType
        dup_res = client.post("/api/custom-fields", json=cf_quotation, headers=headers_comp1)
        assert dup_res.status_code == 400

        # 3. Allow same fieldname in a different DocType (Opportunity)
        cf_opportunity = {
            "doctype": "Opportunity",
            "section": "main",
            "label": "Serial No",
            "fieldname": fieldname,
            "fieldtype": "Data"
        }
        res_opp = client.post("/api/custom-fields", json=cf_opportunity, headers=headers_comp1)
        assert res_opp.status_code == 200
        opp_id = res_opp.json()["id"]

        try:
            # 4. Updating field without changing name does not conflict with itself
            update_res = client.put(f"/api/custom-fields/{q_id}", json={"label": "New Serial Label", "idx": 5}, headers=headers_comp1)
            assert update_res.status_code == 200
            assert update_res.json()["label"] == "New Serial Label"
        finally:
            client.delete(f"/api/custom-fields/{opp_id}", headers=headers_comp1)
    finally:
        client.delete(f"/api/custom-fields/{q_id}", headers=headers_comp1)


# =========================================================================
# 4. REAL TENANT ISOLATION TESTS (comp_1 vs comp_2)
# =========================================================================

def test_real_tenant_isolation_crud_and_cross_access():
    fieldname = "tenant_isolated_field"

    # Clean up in both tenants
    for f in client.get("/api/custom-fields/Quotation", headers=headers_comp1).json():
        if f["fieldname"] == fieldname:
            client.delete(f"/api/custom-fields/{f['id']}", headers=headers_comp1)
    for f in client.get("/api/custom-fields/Quotation", headers=headers_comp2).json():
        if f["fieldname"] == fieldname:
            client.delete(f"/api/custom-fields/{f['id']}", headers=headers_comp2)

    # 1. Tenant 1 creates custom field
    cf_t1 = {
        "doctype": "Quotation",
        "section": "main",
        "label": "Tenant 1 Field",
        "fieldname": fieldname,
        "fieldtype": "Data"
    }
    res_t1 = client.post("/api/custom-fields", json=cf_t1, headers=headers_comp1)
    assert res_t1.status_code == 200
    t1_field_id = res_t1.json()["id"]

    try:
        # 2. Tenant 2 cannot see Tenant 1's custom field in list
        list_t2 = client.get("/api/custom-fields/Quotation", headers=headers_comp2)
        assert list_t2.status_code == 200
        t2_names = [f["fieldname"] for f in list_t2.json()]
        assert fieldname not in t2_names

        # 3. Tenant 2 cannot update Tenant 1's custom field (404)
        t2_put = client.put(f"/api/custom-fields/{t1_field_id}", json={"label": "Hacked"}, headers=headers_comp2)
        assert t2_put.status_code == 404

        # 4. Tenant 2 cannot delete Tenant 1's custom field (404)
        t2_del = client.delete(f"/api/custom-fields/{t1_field_id}", headers=headers_comp2)
        assert t2_del.status_code == 404

        # 5. Tenant 1 creates PropertySetter; Tenant 2 cannot see or delete it
        ps_t1 = {
            "doctype": "Quotation",
            "fieldname": "valid_till",
            "property": "label",
            "value": "T1 Specific Label"
        }
        ps_res_t1 = client.post("/api/property-setters", json=ps_t1, headers=headers_comp1)
        assert ps_res_t1.status_code == 200
        t1_ps_id = ps_res_t1.json()["id"]

        try:
            # Tenant 2 PropertySetter query does NOT return Tenant 1's override
            ps_list_t2 = client.get("/api/property-setters/Quotation", headers=headers_comp2)
            assert ps_list_t2.status_code == 200
            assert not any(p["id"] == t1_ps_id or p["value"] == "T1 Specific Label" for p in ps_list_t2.json())

            # Tenant 2 cannot delete Tenant 1's PropertySetter (404)
            ps_del_t2 = client.delete(f"/api/property-setters/{t1_ps_id}", headers=headers_comp2)
            assert ps_del_t2.status_code == 404
        finally:
            client.delete(f"/api/property-setters/{t1_ps_id}", headers=headers_comp1)

        # 6. Tenant 1 saves layout; Tenant 2 does not see it
        layout_t1 = {
            "doctype": "IsolationDoc_form_layout",
            "fieldname": "isolationdoc_form_layout",
            "label": "T1 Layout",
            "fieldtype": "Text",
            "section": "main",
            "options": json.dumps([{"key": "sec1", "label": "T1 Only Section"}])
        }
        layout_res = client.post("/api/custom-fields", json=layout_t1, headers=headers_comp1)
        assert layout_res.status_code == 200
        layout_id = layout_res.json()["id"]

        try:
            t2_layout_get = client.get("/api/custom-fields/IsolationDoc_form_layout", headers=headers_comp2)
            assert t2_layout_get.status_code == 200
            assert len(t2_layout_get.json()) == 0
        finally:
            client.delete(f"/api/custom-fields/{layout_id}", headers=headers_comp1)

    finally:
        client.delete(f"/api/custom-fields/{t1_field_id}", headers=headers_comp1)


# =========================================================================
# 5. LAYOUT VALIDATION INTEGRITY TESTS
# =========================================================================

def test_layout_structure_and_error_handling():
    layout_doctype = "IntegrityDoc_form_layout"

    # 1. Reject non-list (e.g. integer or object)
    res_not_list = client.post("/api/custom-fields", json={
        "doctype": layout_doctype,
        "fieldname": "integritydoc_form_layout",
        "label": "Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps({"key": "not_an_array"})
    }, headers=headers_comp1)
    assert res_not_list.status_code == 400

    # 2. Reject list with non-dict elements (e.g. strings or numbers)
    res_invalid_elements = client.post("/api/custom-fields", json={
        "doctype": layout_doctype,
        "fieldname": "integritydoc_form_layout",
        "label": "Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(["invalid_section_string", 42])
    }, headers=headers_comp1)
    assert res_invalid_elements.status_code == 400

    # 3. Accept valid section array
    valid_sections = [
        {"key": "main", "label": "Main Details", "columns": 2, "fields": []},
        {"key": "custom_sec", "label": "Custom Info", "columns": 1, "fields": []}
    ]
    res_valid = client.post("/api/custom-fields", json={
        "doctype": layout_doctype,
        "fieldname": "integritydoc_form_layout",
        "label": "Layout",
        "fieldtype": "Text",
        "section": "main",
        "options": json.dumps(valid_sections)
    }, headers=headers_comp1)
    assert res_valid.status_code == 200
    created_id = res_valid.json()["id"]

    try:
        # 4. Reject update with invalid section elements
        res_bad_update = client.put(f"/api/custom-fields/{created_id}", json={
            "options": json.dumps([123, 456])
        }, headers=headers_comp1)
        assert res_bad_update.status_code == 400
    finally:
        client.delete(f"/api/custom-fields/{created_id}", headers=headers_comp1)
