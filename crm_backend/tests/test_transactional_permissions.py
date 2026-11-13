import os
import sys
import pytest
from jose import jwt
from fastapi.testclient import TestClient
from sqlalchemy import text
from datetime import date

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from app.database import engine, SessionLocal, SECRET_KEY, ALGORITHM
from app import models
from app.auth import get_password_hash

client = TestClient(app)

TEST_SCHEMA = "comp_999201"
TEST_COMPANY_ID = "999201"

ADMIN_EMAIL = "admin999201@testcorp.com"
USER_1_EMAIL = "user1_999201@testcorp.com"
USER_2_EMAIL = "user2_999201@testcorp.com"
TEST_PASSWORD = "StrongTestPassword123!"


def make_token(email: str, role: str, company_id: str, roles: list = None, user_id: int = None):
    payload = {
        "sub": email,
        "email": email,
        "role": role,
        "roles": roles or [role],
        "company_id": company_id,
        "company_name": f"Test Company {company_id}",
        "user_id": user_id or int(company_id),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def valid_quotation_payload(series="QTN-.#####", customer="Test Customer"):
    return {
        "series": series,
        "date": str(date.today()),
        "valid_till": "2026-12-31",
        "order_type": "Sales",
        "quotation_to": "Customer",
        "customer": customer,
        "totals": {
            "total_qty": 1.0,
            "net_total": 100.0,
            "total_taxes": 0.0,
            "grand_total": 100.0,
        },
        "termsData": {},
        "moreInfoData": {"status": "Draft"},
        "items": [],
        "taxes": [],
        "paymentSchedules": [],
    }


def valid_opportunity_payload(title="Test Opp"):
    return {
        "series": "OPP-.#####",
        "opportunity_from": "Lead",
        "lead_name": "Test Lead",
        "title": title,
        "company": f"Test Company {TEST_COMPANY_ID}",
        "closing_date": str(date.today()),
        "status": "Open",
        "stage": "Prospecting",
        "addresses": [],
        "items": [],
    }


@pytest.fixture(scope="module", autouse=True)
def setup_ephemeral_tenant():
    with engine.begin() as conn:
        conn.execute(text(f'DROP SCHEMA IF EXISTS "{TEST_SCHEMA}" CASCADE'))
        conn.execute(text("DELETE FROM users WHERE company_id = :cid OR email IN (:ae, :u1, :u2)"),
                     {"cid": TEST_COMPANY_ID, "ae": ADMIN_EMAIL, "u1": USER_1_EMAIL, "u2": USER_2_EMAIL})
        conn.execute(text("DELETE FROM companies WHERE id = :cid"), {"cid": TEST_COMPANY_ID})

    with engine.begin() as conn:
        conn.execute(
            text('INSERT INTO companies (id, company_name, abbr, default_currency, country) VALUES (:id, :name, :abbr, :curr, :country) ON CONFLICT DO NOTHING'),
            {"id": TEST_COMPANY_ID, "name": f"Test Company {TEST_COMPANY_ID}", "abbr": f"TC{TEST_COMPANY_ID[-2:]}", "curr": "USD", "country": "India"}
        )
        conn.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{TEST_SCHEMA}"'))
        conn_with_schema = conn.execution_options(schema_translate_map={None: TEST_SCHEMA})
        models.Base.metadata.create_all(bind=conn_with_schema)

        conn.execute(
            text(f'INSERT INTO "{TEST_SCHEMA}".companies (id, company_name, abbr, default_currency, country) VALUES (:id, :name, :abbr, :curr, :country) ON CONFLICT DO NOTHING'),
            {"id": TEST_COMPANY_ID, "name": f"Test Company {TEST_COMPANY_ID}", "abbr": f"TC{TEST_COMPANY_ID[-2:]}", "curr": "USD", "country": "India"}
        )

    db = SessionLocal()
    try:
        hashed = get_password_hash(TEST_PASSWORD)
        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA}".users (id, email, hashed_password, first_name, last_name, role, roles, company_id, employee_type)
            VALUES (999201, :e, :p, 'Admin', 'Test', 'Administrator', '["Administrator"]'::json, :cid, 'admin')
            ON CONFLICT (email) DO NOTHING
        """), {"e": ADMIN_EMAIL, "p": hashed, "cid": TEST_COMPANY_ID})

        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA}".users (id, email, hashed_password, first_name, last_name, role, roles, company_id, employee_type)
            VALUES (999202, :e, :p, 'User', 'One', 'Restricted User', '["Restricted User"]'::json, :cid, 'staff')
            ON CONFLICT (email) DO NOTHING
        """), {"e": USER_1_EMAIL, "p": hashed, "cid": TEST_COMPANY_ID})

        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA}".users (id, email, hashed_password, first_name, last_name, role, roles, company_id, employee_type)
            VALUES (999203, :e, :p, 'User', 'Two', 'Other User', '["Other User"]'::json, :cid, 'staff')
            ON CONFLICT (email) DO NOTHING
        """), {"e": USER_2_EMAIL, "p": hashed, "cid": TEST_COMPANY_ID})

        db.commit()
    finally:
        db.close()

    # Pre-register roles in role-master
    admin_token = make_token(ADMIN_EMAIL, "Administrator", TEST_COMPANY_ID, ["Administrator"])
    for rname in ["Restricted User", "Other User", "RoleA", "RoleB", "OwnerRestrictedRole"]:
        client.post(
            f"/api/role-master/?company_id={TEST_COMPANY_ID}",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"role_name": rname}
        )

    yield

    with engine.begin() as conn:
        conn.execute(text(f'DROP SCHEMA IF EXISTS "{TEST_SCHEMA}" CASCADE'))
        conn.execute(text("DELETE FROM users WHERE company_id = :cid OR email IN (:ae, :u1, :u2)"),
                     {"cid": TEST_COMPANY_ID, "ae": ADMIN_EMAIL, "u1": USER_1_EMAIL, "u2": USER_2_EMAIL})
        conn.execute(text("DELETE FROM companies WHERE id = :cid"), {"cid": TEST_COMPANY_ID})


def set_role_permission(admin_token, doctype, role_name, read=False, create=False, write=False, delete=False, submit=False, cancel=False, only_if_creator=False):
    # Check if a rule for this doctype and role already exists
    res = client.get(
        f"/api/role-permissions/?doctype={doctype}&company_id={TEST_COMPANY_ID}",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    existing_rules = res.json().get("rules", []) if res.status_code == 200 else []
    rule = next((r for r in existing_rules if r["role_name"].lower() == role_name.lower()), None)

    rule_data = {
        "role_name": role_name,
        "doctype": doctype,
        "can_read": read,
        "can_create": create,
        "can_write": write,
        "can_delete": delete,
        "can_submit": submit,
        "can_cancel": cancel,
        "only_if_creator": only_if_creator,
        "read_if_owner": only_if_creator,
        "write_if_owner": only_if_creator,
        "delete_if_owner": only_if_creator,
    }

    if rule:
        payload = {
            "doctype": doctype,
            "company_id": TEST_COMPANY_ID,
            "updates": [{"id": rule["id"], **rule_data}],
            "additions": [],
            "deletions": [],
        }
    else:
        payload = {
            "doctype": doctype,
            "company_id": TEST_COMPANY_ID,
            "updates": [],
            "additions": [rule_data],
            "deletions": [],
        }

    save_res = client.post(
        f"/api/role-permissions/batch-save?company_id={TEST_COMPANY_ID}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json=payload
    )
    assert save_res.status_code == 200, save_res.text


def test_sales_order_permission_enforcement():
    admin_token = make_token(ADMIN_EMAIL, "Administrator", TEST_COMPANY_ID, ["Administrator"])
    user_token = make_token(USER_1_EMAIL, "Restricted User", TEST_COMPANY_ID, ["Restricted User"])

    # 1. Without permission, user cannot list or create SalesOrder
    res = client.get(f"/api/sales-orders/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403, res.text

    order_payload = {
        "customer": "Test Customer",
        "current_date": str(date.today()),
        "doc_status": "Draft",
        "items": [],
        "sales_taxes": [],
        "sales_team": []
    }
    res = client.post(f"/api/sales-orders/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"}, json=order_payload)
    assert res.status_code == 403, res.text

    # 2. Grant Read + Create to Restricted User
    set_role_permission(admin_token, "Sales Order", "Restricted User", read=True, create=True, write=False, delete=False, submit=False)

    # Now create Draft succeeds
    res = client.post(f"/api/sales-orders/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"}, json=order_payload)
    assert res.status_code == 201, res.text
    so_id = res.json().get("sales_order_id") or res.json().get("order_id")
    assert so_id is not None

    # Read succeeds
    res = client.get(f"/api/sales-orders/{so_id}?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 200

    # Write fails (403)
    order_payload["customer"] = "Updated Name"
    res = client.put(f"/api/sales-orders/{so_id}?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"}, json=order_payload)
    assert res.status_code == 403

    # Delete fails (403)
    res = client.delete(f"/api/sales-orders/{so_id}?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403

    # 3. Grant Write (WITHOUT Submit)
    set_role_permission(admin_token, "Sales Order", "Restricted User", read=True, create=True, write=True, delete=False, submit=False)

    # Updating draft fields succeeds
    res = client.put(f"/api/sales-orders/{so_id}?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"}, json=order_payload)
    assert res.status_code == 200

    # But attempting to submit fails because Submit permission is NOT granted
    order_payload["doc_status"] = "Submitted"
    res = client.put(f"/api/sales-orders/{so_id}?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"}, json=order_payload)
    assert res.status_code == 403

    # Direct creation as Submitted also fails
    order_payload["doc_status"] = "Submitted"
    res = client.post(f"/api/sales-orders/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"}, json=order_payload)
    assert res.status_code == 403


def test_quotation_permission_and_workflow_separation():
    admin_token = make_token(ADMIN_EMAIL, "Administrator", TEST_COMPANY_ID, ["Administrator"])
    user_token = make_token(USER_1_EMAIL, "Restricted User", TEST_COMPANY_ID, ["Restricted User"])

    # Grant Read + Create + Write on Quotation (but NO Submit and NO Cancel)
    set_role_permission(admin_token, "Quotation", "Restricted User", read=True, create=True, write=True, delete=False, submit=False, cancel=False)

    q_payload = valid_quotation_payload()
    res = client.post(f"/api/quotations/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"}, json=q_payload)
    assert res.status_code in (200, 201), res.text
    q_id = res.json()["quotation_id"]

    # Submit fails with 403
    res = client.post(f"/api/quotations/{q_id}/submit?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403, res.text

    # Grant Submit permission
    set_role_permission(admin_token, "Quotation", "Restricted User", read=True, create=True, write=True, delete=False, submit=True, cancel=False)

    # Now Submit succeeds
    res = client.post(f"/api/quotations/{q_id}/submit?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 200, res.text

    # Cancel fails (403) because cancel is False
    res = client.post(f"/api/quotations/{q_id}/cancel?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403, res.text

    # Grant Cancel permission
    set_role_permission(admin_token, "Quotation", "Restricted User", read=True, create=True, write=True, delete=False, submit=True, cancel=True)

    # Cancel succeeds
    res = client.post(f"/api/quotations/{q_id}/cancel?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 200, res.text


def test_multi_role_merging():
    admin_token = make_token(ADMIN_EMAIL, "Administrator", TEST_COMPANY_ID, ["Administrator"])

    # Role A has Read only
    set_role_permission(admin_token, "Opportunity", "RoleA", read=True, create=False, write=False, delete=False)
    # Role B has Create only
    set_role_permission(admin_token, "Opportunity", "RoleB", read=False, create=True, write=False, delete=False)

    # Token with only Role A cannot create
    token_a = make_token(USER_1_EMAIL, "RoleA", TEST_COMPANY_ID, ["RoleA"])
    opp_payload = valid_opportunity_payload(title="Role Merging Test Opp")
    res = client.post(f"/api/opportunities?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {token_a}"}, json=opp_payload)
    assert res.status_code == 403

    # Token with both Role A and Role B can read AND create
    token_ab = make_token(USER_1_EMAIL, "RoleA", TEST_COMPANY_ID, ["RoleA", "RoleB"])
    res = client.post(f"/api/opportunities?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {token_ab}"}, json=opp_payload)
    assert res.status_code in (200, 201), res.text
    opp_id = res.json()["id"]

    res = client.get(f"/api/opportunities/{opp_id}?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {token_ab}"})
    assert res.status_code == 200


def test_if_owner_restriction():
    admin_token = make_token(ADMIN_EMAIL, "Administrator", TEST_COMPANY_ID, ["Administrator"])
    user1_token = make_token(USER_1_EMAIL, "OwnerRestrictedRole", TEST_COMPANY_ID, ["OwnerRestrictedRole"])
    user2_token = make_token(USER_2_EMAIL, "OwnerRestrictedRole", TEST_COMPANY_ID, ["OwnerRestrictedRole"])

    # Grant Read + Create + Write + Delete with only_if_creator=True
    set_role_permission(
        admin_token, "Quotation", "OwnerRestrictedRole",
        read=True, create=True, write=True, delete=True, only_if_creator=True
    )

    # User 1 creates Quotation
    q_payload = valid_quotation_payload(customer="User 1 Customer")
    res = client.post(f"/api/quotations/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user1_token}"}, json=q_payload)
    assert res.status_code in (200, 201), res.text
    q1_id = res.json()["quotation_id"]

    # User 1 can read own quotation
    res = client.get(f"/api/quotations/{q1_id}?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user1_token}"})
    assert res.status_code == 200

    # User 2 CANNOT read User 1's quotation (403 Forbidden)
    res = client.get(f"/api/quotations/{q1_id}?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user2_token}"})
    assert res.status_code == 403

    # User 2 list query filters out User 1's quotation
    res = client.get(f"/api/quotations/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user2_token}"})
    assert res.status_code == 200
    ids = [q["id"] for q in res.json()]
    assert q1_id not in ids

    # Admin bypass: Admin can access without restrictions
    res = client.get(f"/api/quotations/{q1_id}?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200


def test_purchase_and_inventory_transaction_doctypes():
    admin_token = make_token(ADMIN_EMAIL, "Administrator", TEST_COMPANY_ID, ["Administrator"])
    user_token = make_token(USER_1_EMAIL, "Restricted User", TEST_COMPANY_ID, ["Restricted User"])

    # Verify 403 on all purchase routers when user lacks permissions
    # MaterialRequest
    res = client.get(f"/api/material-requests?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403

    # PurchaseOrder
    res = client.get(f"/api/purchase-orders/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403

    # PurchaseInvoice
    res = client.get(f"/api/purchase-invoices/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403

    # PurchaseReceipt
    res = client.get(f"/api/purchase-receipts/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403

    # SupplierQuotation
    res = client.get(f"/api/supplier-quotations/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403

    # DeliveryNote
    res = client.get(f"/api/delivery-notes/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403

    # SalesReturn
    res = client.get(f"/api/sales-returns/?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 403

    # Now grant Read on MaterialRequest
    set_role_permission(admin_token, "Material Request", "Restricted User", read=True, create=False)
    res = client.get(f"/api/material-requests?company_id={TEST_COMPANY_ID}", headers={"Authorization": f"Bearer {user_token}"})
    assert res.status_code == 200
