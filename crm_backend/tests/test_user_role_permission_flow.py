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

TEST_SCHEMA_A = "comp_999101"
TEST_SCHEMA_B = "comp_999102"
TEST_COMPANY_A_ID = "999101"
TEST_COMPANY_B_ID = "999102"

ADMIN_EMAIL_A = "admin999101@testcorp.com"
ADMIN_EMAIL_B = "admin999102@testcorp.com"
USER_EMAIL_A = "salesrep1@testcorp.com"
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


@pytest.fixture(scope="module", autouse=True)
def setup_ephemeral_tenants():
    # Clean up prior remnants if any
    with engine.begin() as conn:
        conn.execute(text(f'DROP SCHEMA IF EXISTS "{TEST_SCHEMA_A}" CASCADE'))
        conn.execute(text(f'DROP SCHEMA IF EXISTS "{TEST_SCHEMA_B}" CASCADE'))
        conn.execute(text("DELETE FROM users WHERE company_id IN (:a, :b) OR email IN (:ae, :be, :ue)"),
                     {"a": TEST_COMPANY_A_ID, "b": TEST_COMPANY_B_ID, "ae": ADMIN_EMAIL_A, "be": ADMIN_EMAIL_B, "ue": USER_EMAIL_A})
        conn.execute(text("DELETE FROM companies WHERE id IN (:a, :b)"),
                     {"a": TEST_COMPANY_A_ID, "b": TEST_COMPANY_B_ID})

    # Setup test schemas and public company entries
    with engine.begin() as conn:
        for schema, company_id in [(TEST_SCHEMA_A, TEST_COMPANY_A_ID), (TEST_SCHEMA_B, TEST_COMPANY_B_ID)]:
            # Insert in public.companies so foreign key on public.users is satisfied
            conn.execute(
                text('INSERT INTO companies (id, company_name, abbr, default_currency, country) VALUES (:id, :name, :abbr, :curr, :country) ON CONFLICT DO NOTHING'),
                {"id": company_id, "name": f"Test Company {company_id}", "abbr": f"TC{company_id[-2:]}", "curr": "USD", "country": "India"}
            )
            conn.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{schema}"'))
            conn_with_schema = conn.execution_options(schema_translate_map={None: schema})
            models.Base.metadata.create_all(bind=conn_with_schema)

            # Insert company record in schema
            conn.execute(
                text(f'INSERT INTO "{schema}".companies (id, company_name, abbr, default_currency, country) VALUES (:id, :name, :abbr, :curr, :country) ON CONFLICT DO NOTHING'),
                {"id": company_id, "name": f"Test Company {company_id}", "abbr": f"TC{company_id[-2:]}", "curr": "USD", "country": "India"}
            )

    # Insert admin users in public and tenant tables
    db = SessionLocal()
    try:
        hashed = get_password_hash(TEST_PASSWORD)
        # Admin A
        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA_A}".users (id, email, hashed_password, first_name, last_name, role, roles, company_id, employee_type)
            VALUES (999101, :e, :p, 'Admin', 'A', 'Administrator', '["Administrator"]'::json, :cid, 'admin')
            ON CONFLICT (email) DO NOTHING
        """), {"e": ADMIN_EMAIL_A, "p": hashed, "cid": TEST_COMPANY_A_ID})

        # Admin B
        db.execute(text(f"""
            INSERT INTO "{TEST_SCHEMA_B}".users (id, email, hashed_password, first_name, last_name, role, roles, company_id, employee_type)
            VALUES (999102, :e, :p, 'Admin', 'B', 'Administrator', '["Administrator"]'::json, :cid, 'admin')
            ON CONFLICT (email) DO NOTHING
        """), {"e": ADMIN_EMAIL_B, "p": hashed, "cid": TEST_COMPANY_B_ID})

        # Mirror Admin A into public so login works
        db.execute(text("""
            INSERT INTO users (id, email, hashed_password, first_name, last_name, role, roles, company_id, employee_type)
            VALUES (999101, :e, :p, 'Admin', 'A', 'Administrator', '["Administrator"]'::json, :cid, 'admin')
            ON CONFLICT (email) DO UPDATE SET hashed_password = :p, role = 'Administrator', roles = '["Administrator"]'::json, company_id = :cid
        """), {"e": ADMIN_EMAIL_A, "p": hashed, "cid": TEST_COMPANY_A_ID})

        db.commit()
    finally:
        db.close()

    yield

    # Clean up ephemeral schemas
    with engine.begin() as conn:
        conn.execute(text(f'DROP SCHEMA IF EXISTS "{TEST_SCHEMA_A}" CASCADE'))
        conn.execute(text(f'DROP SCHEMA IF EXISTS "{TEST_SCHEMA_B}" CASCADE'))
        conn.execute(text("DELETE FROM users WHERE company_id IN (:a, :b) OR email IN (:ae, :be, :ue)"),
                     {"a": TEST_COMPANY_A_ID, "b": TEST_COMPANY_B_ID, "ae": ADMIN_EMAIL_A, "be": ADMIN_EMAIL_B, "ue": USER_EMAIL_A})
        conn.execute(text("DELETE FROM companies WHERE id IN (:a, :b)"),
                     {"a": TEST_COMPANY_A_ID, "b": TEST_COMPANY_B_ID})


def test_user_role_permissions_end_to_end():
    admin_token_a = make_token(ADMIN_EMAIL_A, "Administrator", TEST_COMPANY_A_ID, ["Administrator"])
    admin_token_b = make_token(ADMIN_EMAIL_B, "Administrator", TEST_COMPANY_B_ID, ["Administrator"])

    # -------------------------------------------------------------
    # 1. Create a custom role in Tenant A
    # -------------------------------------------------------------
    role_res = client.post(
        f"/api/role-master/?company_id={TEST_COMPANY_A_ID}",
        headers={"Authorization": f"Bearer {admin_token_a}"},
        json={"role_name": "Sales Rep"}
    )
    assert role_res.status_code == 201, role_res.text
    role_data = role_res.json()
    assert role_data["role_name"] == "Sales Rep"

    # Verify list roles dynamically returns the new role
    list_roles_res = client.get(
        f"/api/role-master/?company_id={TEST_COMPANY_A_ID}",
        headers={"Authorization": f"Bearer {admin_token_a}"}
    )
    assert list_roles_res.status_code == 200
    roles_list = [r["role_name"] for r in list_roles_res.json()]
    assert "Sales Rep" in roles_list

    # -------------------------------------------------------------
    # 2. Configure permissions for Sales Rep in Tenant A:
    #    Customer: Read=Yes, Create=Yes, Write=No, Delete=No
    # -------------------------------------------------------------
    batch_res = client.post(
        f"/api/role-permissions/batch-save?company_id={TEST_COMPANY_A_ID}",
        headers={"Authorization": f"Bearer {admin_token_a}"},
        json={
            "doctype": "Customer",
            "company_id": TEST_COMPANY_A_ID,
            "additions": [
                {
                    "role_name": "Sales Rep",
                    "doctype": "Customer",
                    "can_read": True,
                    "can_create": True,
                    "can_write": False,
                    "can_delete": False,
                    "can_submit": False,
                    "can_cancel": False,
                    "only_if_creator": False,
                }
            ],
            "updates": [],
            "deletions": [],
        }
    )
    assert batch_res.status_code == 200, batch_res.text

    # -------------------------------------------------------------
    # 3. Create a user and assign the role (supports multi-role list)
    # -------------------------------------------------------------
    create_user_res = client.post(
        "/api/create-user",
        headers={"Authorization": f"Bearer {admin_token_a}"},
        json={
            "email": USER_EMAIL_A,
            "password": TEST_PASSWORD,
            "mobile": "9876543210",
            "firstName": "Sales",
            "lastName": "Representative",
            "role": "Sales Rep",
            "roles": ["Sales Rep"],
            "employee_type": "Full-time",
            "company_id": TEST_COMPANY_A_ID,
        }
    )
    assert create_user_res.status_code == 200, create_user_res.text
    user_created = create_user_res.json()
    assert user_created["success"] is True
    assert user_created["role"] == "Sales Rep"
    assert user_created["roles"] == ["Sales Rep"]

    # -------------------------------------------------------------
    # 4. Log in as that user and verify JWT payload
    # -------------------------------------------------------------
    login_res = client.post(
        "/api/login",
        data={"username": USER_EMAIL_A, "password": TEST_PASSWORD}
    )
    assert login_res.status_code == 200, login_res.text
    user_token = login_res.json()["access_token"]
    decoded = jwt.decode(user_token, SECRET_KEY, algorithms=[ALGORITHM])

    # -------------------------------------------------------------
    # 5. Verify assigned role and roles are correctly retrieved in token
    # -------------------------------------------------------------
    assert decoded["email"] == USER_EMAIL_A
    assert decoded["role"] == "Sales Rep"
    assert "Sales Rep" in decoded.get("roles", [])

    # -------------------------------------------------------------
    # 6. Verify role permissions are resolved on /api/users/me & /my-permissions
    # -------------------------------------------------------------
    me_res = client.get(
        "/api/users/me",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    assert me_res.status_code == 200, me_res.text
    me_data = me_res.json()
    user_info = me_data["user"]
    assert user_info["role"] == "Sales Rep"
    assert user_info["roles"] == ["Sales Rep"]
    assert user_info["is_admin"] is False
    assert "permissions" in user_info

    customer_perms = user_info["permissions"].get("Customer")
    assert customer_perms is not None
    assert customer_perms["read"] is True
    assert customer_perms["create"] is True
    assert customer_perms["write"] is False
    assert customer_perms["delete"] is False

    my_perms_res = client.get(
        "/api/role-permissions/my-permissions",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    assert my_perms_res.status_code == 200, my_perms_res.text
    assert my_perms_res.json()["permissions"]["Customer"]["create"] is True
    assert my_perms_res.json()["permissions"]["Customer"]["write"] is False

    # -------------------------------------------------------------
    # 7. Test allowed API actions (Read, Create) vs denied (Write, Delete)
    # -------------------------------------------------------------
    # Read list -> Allowed (200)
    list_cust_res = client.get(
        "/api/customers",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    assert list_cust_res.status_code == 200, list_cust_res.text

    # Create customer -> Allowed (200)
    create_cust_res = client.post(
        "/api/customers",
        headers={"Authorization": f"Bearer {user_token}"},
        json={
            "customer_name": "Acme Widgets Corp",
            "customer_type": "Company",
            "currency": "USD"
        }
    )
    assert create_cust_res.status_code == 200, create_cust_res.text
    created_cust = create_cust_res.json()
    cust_id = created_cust["id"]

    # Read single customer -> Allowed (200)
    get_cust_res = client.get(
        f"/api/customers/{cust_id}",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    assert get_cust_res.status_code == 200, get_cust_res.text

    # Update customer (Write) -> Denied (403 Forbidden)
    put_cust_res = client.put(
        f"/api/customers/{cust_id}",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"customer_name": "Acme Renamed Corp", "currency": "USD"}
    )
    assert put_cust_res.status_code == 403, f"Expected 403, got {put_cust_res.status_code}: {put_cust_res.text}"

    # Delete customer -> Denied (403 Forbidden)
    del_cust_res = client.delete(
        f"/api/customers/{cust_id}",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    assert del_cust_res.status_code == 403, f"Expected 403, got {del_cust_res.status_code}: {del_cust_res.text}"

    # -------------------------------------------------------------
    # 8. Update role permissions (Grant Write=True) and verify immediate effect without re-login!
    # -------------------------------------------------------------
    db = SessionLocal()
    try:
        rule_row = db.execute(
            text(f'SELECT id FROM "{TEST_SCHEMA_A}".role_permissions WHERE role_name = :r AND doctype = :d'),
            {"r": "Sales Rep", "d": "Customer"}
        ).fetchone()
        assert rule_row is not None
        rule_id = rule_row[0]
    finally:
        db.close()

    update_perm_res = client.post(
        f"/api/role-permissions/batch-save?company_id={TEST_COMPANY_A_ID}",
        headers={"Authorization": f"Bearer {admin_token_a}"},
        json={
            "doctype": "Customer",
            "company_id": TEST_COMPANY_A_ID,
            "additions": [],
            "updates": [
                {
                    "id": rule_id,
                    "role_name": "Sales Rep",
                    "doctype": "Customer",
                    "can_read": True,
                    "can_create": True,
                    "can_write": True,  # granted!
                    "can_delete": False,
                    "can_submit": False,
                    "can_cancel": False,
                    "only_if_creator": False,
                }
            ],
            "deletions": [],
        }
    )
    assert update_perm_res.status_code == 200, update_perm_res.text

    # Without re-logging in (reusing existing user_token), verify /api/users/me immediately reflects write=True
    me_res_after = client.get(
        "/api/users/me",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    assert me_res_after.status_code == 200
    assert me_res_after.json()["user"]["permissions"]["Customer"]["write"] is True

    # Immediate API enforcement test: Update customer (Write) now succeeds (200)!
    put_cust_after = client.put(
        f"/api/customers/{cust_id}",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"customer_name": "Acme Renamed Corp", "currency": "USD"}
    )
    assert put_cust_after.status_code == 200, put_cust_after.text

    # Delete customer is still denied (403 Forbidden)
    del_cust_still_denied = client.delete(
        f"/api/customers/{cust_id}",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    assert del_cust_still_denied.status_code == 403

    # -------------------------------------------------------------
    # 9. Multi-tenant isolation verification
    # -------------------------------------------------------------
    # Tenant B should NOT see Tenant A's "Sales Rep" role
    roles_b_res = client.get(
        f"/api/role-master/?company_id={TEST_COMPANY_B_ID}",
        headers={"Authorization": f"Bearer {admin_token_b}"}
    )
    assert roles_b_res.status_code == 200
    roles_in_b = [r["role_name"] for r in roles_b_res.json()]
    assert "Sales Rep" not in roles_in_b

    # Tenant B permissions for Customer should NOT contain Sales Rep
    perms_b_res = client.get(
        f"/api/role-permissions?doctype=Customer&company_id={TEST_COMPANY_B_ID}",
        headers={"Authorization": f"Bearer {admin_token_b}"}
    )
    assert perms_b_res.status_code == 200
    rules_in_b = [r["role_name"] for r in perms_b_res.json().get("rules", [])]
    assert "Sales Rep" not in rules_in_b

    # User from Tenant A cannot access Tenant B with company_id tampering
    tamper_res = client.get(
        f"/api/role-permissions?doctype=Customer&company_id={TEST_COMPANY_B_ID}",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    # Non-admin user gets 403 Forbidden
    assert tamper_res.status_code == 403

