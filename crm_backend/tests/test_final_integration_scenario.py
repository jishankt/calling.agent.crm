import os
import sys
import pytest
from jose import jwt
from fastapi.testclient import TestClient
from sqlalchemy import text

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from app.database import engine, SessionLocal, SECRET_KEY, ALGORITHM
from app import models
from app.auth import get_password_hash

client = TestClient(app)

TEST_SCHEMA = "comp_999201"
TEST_COMPANY_ID = "999201"
TEST_USER_EMAIL = "testrep999201@testcorp.com"
TEST_ROLE = "Custom Sales Rep"
TEST_PASSWORD = "StrongTestPassword123!"


def make_token(email: str, role: str, company_id: str, roles: list = None, user_id: int = 999201):
    payload = {
        "sub": email,
        "email": email,
        "role": role,
        "roles": roles or [role],
        "company_id": company_id,
        "company_name": f"Test Company {company_id}",
        "user_id": user_id,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


@pytest.fixture(scope="module", autouse=True)
def setup_test_environment():
    # Clean up prior remnants
    with engine.begin() as conn:
        conn.execute(text(f'DROP SCHEMA IF EXISTS "{TEST_SCHEMA}" CASCADE'))
        conn.execute(text("DELETE FROM users WHERE company_id = :cid OR email = :e"),
                     {"cid": TEST_COMPANY_ID, "e": TEST_USER_EMAIL})
        conn.execute(text("DELETE FROM companies WHERE id = :cid"),
                     {"cid": TEST_COMPANY_ID})

    # Create schema and company
    with engine.begin() as conn:
        conn.execute(
            text('INSERT INTO companies (id, company_name, abbr, default_currency, country) VALUES (:id, :name, :abbr, :curr, :country) ON CONFLICT DO NOTHING'),
            {"id": TEST_COMPANY_ID, "name": f"Test Company {TEST_COMPANY_ID}", "abbr": "TCR", "curr": "USD", "country": "India"}
        )
        conn.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{TEST_SCHEMA}"'))
        conn_with_schema = conn.execution_options(schema_translate_map={None: TEST_SCHEMA})
        models.Base.metadata.create_all(bind=conn_with_schema)

        conn.execute(
            text(f'INSERT INTO "{TEST_SCHEMA}".companies (id, company_name, abbr, default_currency, country) VALUES (:id, :name, :abbr, :curr, :country) ON CONFLICT DO NOTHING'),
            {"id": TEST_COMPANY_ID, "name": f"Test Company {TEST_COMPANY_ID}", "abbr": "TCR", "curr": "USD", "country": "India"}
        )

    # Insert non-admin user
    db = SessionLocal()
    try:
        hashed = get_password_hash(TEST_PASSWORD)
        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA}".users (id, email, hashed_password, first_name, last_name, role, roles, company_id, employee_type)
            VALUES (999201, :e, :p, 'Test', 'Rep', :role, :roles, :cid, 'sales_user')
            ON CONFLICT (email) DO NOTHING
        """), {
            "e": TEST_USER_EMAIL,
            "p": hashed,
            "role": TEST_ROLE,
            "roles": f'["{TEST_ROLE}"]',
            "cid": TEST_COMPANY_ID
        })
        db.commit()
    finally:
        db.close()

    yield

    # Teardown
    with engine.begin() as conn:
        conn.execute(text(f'DROP SCHEMA IF EXISTS "{TEST_SCHEMA}" CASCADE'))
        conn.execute(text("DELETE FROM users WHERE company_id = :cid OR email = :e"),
                     {"cid": TEST_COMPANY_ID, "e": TEST_USER_EMAIL})
        conn.execute(text("DELETE FROM companies WHERE id = :cid"),
                     {"cid": TEST_COMPANY_ID})


def test_custom_role_matrix_and_live_role_refresh():
    """
    Test scenario:
    Configure a test role 'Custom Sales Rep' with:
    - Customer:       Read: 1, Create: 1, Write: 0, Delete: 0, Submit: 0, Cancel: 0
    - Item:           Read: 1, Create: 0, Write: 0, Delete: 0, Submit: 0, Cancel: 0
    - Sales Order:    Read: 1, Create: 1, Write: 1, Delete: 0, Submit: 1, Cancel: 0
    - Purchase Order: Read: 0, Create: 0, Write: 0, Delete: 0, Submit: 0, Cancel: 0
    """
    token = make_token(TEST_USER_EMAIL, TEST_ROLE, TEST_COMPANY_ID)
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Seed Role Permissions into tenant table
    db = SessionLocal()
    try:
        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA}".role_permissions (role_name, doctype, can_read, can_create, can_write, can_delete, can_submit, can_cancel)
            VALUES
            ('{TEST_ROLE}', 'Customer', true, true, false, false, false, false),
            ('{TEST_ROLE}', 'Item', true, false, false, false, false, false),
            ('{TEST_ROLE}', 'Sales Order', true, true, true, false, true, false),
            ('{TEST_ROLE}', 'Purchase Order', false, false, false, false, false, false)
        """))
        db.commit()
    finally:
        db.close()

    # 2. Verify /api/role-permissions/my-permissions reflects the configured matrix
    resp = client.get("/api/role-permissions/my-permissions", headers=headers)
    assert resp.status_code == 200, resp.text
    perms_data = resp.json()
    assert perms_data.get("is_admin") is False
    perms_by_dt = perms_data.get("permissions", {})

    assert "Customer" in perms_by_dt
    assert perms_by_dt["Customer"]["read"] is True
    assert perms_by_dt["Customer"]["create"] is True
    assert perms_by_dt["Customer"]["write"] is False
    assert perms_by_dt["Customer"]["delete"] is False

    assert "Item" in perms_by_dt
    assert perms_by_dt["Item"]["read"] is True
    assert perms_by_dt["Item"]["create"] is False
    assert perms_by_dt["Item"]["write"] is False
    assert perms_by_dt["Item"]["delete"] is False

    assert "Sales Order" in perms_by_dt
    assert perms_by_dt["Sales Order"]["read"] is True
    assert perms_by_dt["Sales Order"]["create"] is True
    assert perms_by_dt["Sales Order"]["write"] is True
    assert perms_by_dt["Sales Order"]["submit"] is True
    assert perms_by_dt["Sales Order"]["cancel"] is False
    assert perms_by_dt["Sales Order"]["delete"] is False

    assert "Purchase Order" in perms_by_dt
    assert perms_by_dt["Purchase Order"]["read"] is False
    assert perms_by_dt["Purchase Order"]["create"] is False

    # =========================================================================
    # 3. VERIFY CUSTOMER: Read & Create YES; Write & Delete NO
    # =========================================================================
    # 3a. Read list
    resp = client.get("/api/customers", headers=headers)
    assert resp.status_code == 200, resp.text

    # 3b. Create Customer -> allowed
    cust_payload = {
        "customer_name": "Acme Corp Customer",
        "customer_type": "Company",
        "currency": "USD"
    }
    resp = client.post("/api/customers", json=cust_payload, headers=headers)
    assert resp.status_code in [200, 201], resp.text
    cust_id = resp.json().get("id") or resp.json().get("data", {}).get("id")

    # 3c. Edit (Write) Customer -> blocked 403
    resp = client.put(f"/api/customers/{cust_id}", json={"customer_name": "Hacked Customer", "currency": "USD"}, headers=headers)
    assert resp.status_code == 403, f"Expected 403 for Customer Update, got {resp.status_code}"

    # 3d. Delete Customer -> blocked 403
    resp = client.delete(f"/api/customers/{cust_id}", headers=headers)
    assert resp.status_code == 403, f"Expected 403 for Customer Delete, got {resp.status_code}"

    # Confirm record name was not changed in database
    db = SessionLocal()
    try:
        row = db.execute(text(f'SELECT customer_name FROM "{TEST_SCHEMA}".customers WHERE id = :id'), {"id": cust_id}).first()
        assert row is not None
        assert row[0] == "Acme Corp Customer"
    finally:
        db.close()

    # =========================================================================
    # 4. VERIFY ITEM: Read YES; Create, Write, Delete NO
    # =========================================================================
    # 4a. Read list -> allowed
    resp = client.get("/api/items", headers=headers)
    assert resp.status_code == 200, resp.text

    # 4b. Create Item -> blocked 403
    item_payload = {
        "item_code": "ITEM-TEST-001",
        "item_name": "Unauthorized Item",
        "item_group_id": "All Item Groups",
        "stock_uom_id": "Nos"
    }
    resp = client.post("/api/items", json=item_payload, headers=headers)
    assert resp.status_code == 403, f"Expected 403 for Item Create, got {resp.status_code}"

    # Seed UOM, ItemGroup, and Item directly in DB to test Edit and Delete
    db = SessionLocal()
    try:
        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA}".uom_master (id, uom_name)
            VALUES ('Nos', 'Nos')
            ON CONFLICT DO NOTHING
        """))
        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA}".item_groups (id, name, is_group)
            VALUES ('All Item Groups', 'All Item Groups', false)
            ON CONFLICT DO NOTHING
        """))
        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA}".item_master (item_code, item_name, item_group_id, stock_uom_id)
            VALUES ('ITEM-SEEDED-01', 'Seeded Item', 'All Item Groups', 'Nos')
            ON CONFLICT DO NOTHING
        """))
        db.commit()
    finally:
        db.close()

    # 4c. Edit Item -> blocked 403
    resp = client.put("/api/items/ITEM-SEEDED-01", json={"item_name": "Tampered Item"}, headers=headers)
    assert resp.status_code == 403, f"Expected 403 for Item Update, got {resp.status_code}"

    # 4d. Delete Item -> blocked 403
    resp = client.delete("/api/items/ITEM-SEEDED-01", headers=headers)
    assert resp.status_code == 403, f"Expected 403 for Item Delete, got {resp.status_code}"

    # =========================================================================
    # 5. VERIFY SALES ORDER: Read, Create, Write, Submit YES; Delete, Cancel NO
    # =========================================================================
    # 5a. Create Sales Order -> allowed
    so_payload = {
        "customer": "Acme Corp Customer",
        "current_date": "2026-11-12",
        "doc_status": "Draft",
        "items": [],
        "sales_taxes": [],
        "sales_team": []
    }
    resp = client.post(f"/api/sales-orders/?company_id={TEST_COMPANY_ID}", json=so_payload, headers=headers)
    assert resp.status_code in [200, 201], resp.text
    so_id = resp.json().get("sales_order_id") or resp.json().get("order_id") or resp.json().get("id")

    # 5b. Update (Write) Sales Order -> allowed
    so_payload["customer"] = "Acme Corp Customer Updated"
    resp = client.put(f"/api/sales-orders/{so_id}?company_id={TEST_COMPANY_ID}", json=so_payload, headers=headers)
    assert resp.status_code == 200, resp.text

    # 5c. Submit Sales Order -> allowed (Submit is granted)
    so_payload["doc_status"] = "Submitted"
    resp = client.put(f"/api/sales-orders/{so_id}?company_id={TEST_COMPANY_ID}", json=so_payload, headers=headers)
    assert resp.status_code == 200, resp.text

    # 5d. Cancel Sales Order -> blocked 403 (Cancel is NOT granted)
    so_payload["doc_status"] = "Cancelled"
    resp = client.put(f"/api/sales-orders/{so_id}?company_id={TEST_COMPANY_ID}", json=so_payload, headers=headers)
    assert resp.status_code == 403, f"Expected 403 for Sales Order Cancel, got {resp.status_code}"

    # 5e. Delete Sales Order -> blocked 403 (Delete is NOT granted)
    resp = client.delete(f"/api/sales-orders/{so_id}?company_id={TEST_COMPANY_ID}", headers=headers)
    assert resp.status_code == 403, f"Expected 403 for Sales Order Delete, got {resp.status_code}"

    # =========================================================================
    # 6. VERIFY PURCHASE ORDER: Read, Create, Write, Delete NO
    # =========================================================================
    # 6a. Read list -> blocked 403
    resp = client.get("/api/purchase-orders", headers=headers)
    assert resp.status_code == 403, f"Expected 403 for Purchase Order List, got {resp.status_code}"

    # 6b. Create Purchase Order -> blocked 403
    po_payload = {
        "supplier": "Vendor Inc",
        "transaction_date": "2026-11-12",
        "items": []
    }
    resp = client.post("/api/purchase-orders", json=po_payload, headers=headers)
    assert resp.status_code == 403, f"Expected 403 for Purchase Order Create, got {resp.status_code}"

    # =========================================================================
    # 7. ROLE CHANGES: Live Refresh without Re-login
    # =========================================================================
    # Dynamically grant Customer Write permission in the database
    db = SessionLocal()
    try:
        db.execute(text(f"""
            UPDATE "{TEST_SCHEMA}".role_permissions
            SET can_write = true
            WHERE role_name = '{TEST_ROLE}' AND doctype = 'Customer'
        """))
        db.commit()
    finally:
        db.close()

    # Call /api/role-permissions/my-permissions again using the EXACT SAME token
    resp = client.get("/api/role-permissions/my-permissions", headers=headers)
    assert resp.status_code == 200, resp.text
    new_perms = resp.json().get("permissions", {})
    assert new_perms["Customer"]["write"] is True, "Permissions did not dynamically refresh!"

    # Customer Edit operation that was previously 403 should now succeed (200)
    resp = client.put(f"/api/customers/{cust_id}", json={"customer_name": "Acme Corp Customer Updated"}, headers=headers)
    assert resp.status_code == 200, f"Expected 200 after permission grant, got {resp.status_code}"

    # Confirm database was updated
    db = SessionLocal()
    try:
        row = db.execute(text(f'SELECT customer_name FROM "{TEST_SCHEMA}".customers WHERE id = :id'), {"id": cust_id}).first()
        assert row is not None
        assert row[0] == "Acme Corp Customer Updated"
    finally:
        db.close()

