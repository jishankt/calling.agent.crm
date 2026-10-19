import sys
import os
import pytest
from jose import jwt
from fastapi import HTTPException

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from sqlalchemy import text
from app.main import app
from app.database import engine, SECRET_KEY, ALGORITHM, SessionLocal
from app.api.role_permissions import validate_schema_identifier
from app.permissions import get_user_roles, has_permission
from app import models

client = TestClient(app)

def create_token(user_id: int, email: str, role: str, company_name: str = None):
    payload = {
        "user_id": user_id,
        "email": email,
        "sub": email,
        "role": role,
    }
    if company_name:
        payload["company_name"] = company_name
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

admin_token_comp1 = create_token(user_id=1, email="user@gmail.com", role="Administrator")
nonadmin_token_comp1 = create_token(user_id=1, email="user@gmail.com", role="user")
admin_token_comp2 = create_token(user_id=2, email="test@gmail.com", role="Administrator")
super_admin_token = create_token(user_id=1, email="admin@example.com", role="super_admin")

COMP1_COMPANY_ID = "5a0256d0-67d7-42d7-98ed-cb33cd6e29bc"
COMP2_COMPANY_ID = "928a28cf-fb45-4634-87f6-a9e59f7b00ac"



# =========================================================================
# 1. READ AUTHORIZATION TESTS (Step 2)
# =========================================================================

def test_read_endpoints_authorization():
    # 1. GET /api/role-permissions/doctypes
    # Admin -> 200
    res_admin = client.get("/api/role-permissions/doctypes", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_admin.status_code == 200
    assert "doctypes" in res_admin.json()

    # Non-admin -> 403 Forbidden
    res_nonadmin = client.get("/api/role-permissions/doctypes", headers={"Authorization": f"Bearer {nonadmin_token_comp1}"})
    assert res_nonadmin.status_code == 403

    # Unauthenticated -> 401 Unauthorized
    res_unauth = client.get("/api/role-permissions/doctypes")
    assert res_unauth.status_code == 401

    # 2. GET /api/role-permissions?doctype=Lead
    # Admin -> 200
    res_admin_dt = client.get("/api/role-permissions?doctype=Lead", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_admin_dt.status_code == 200
    assert res_admin_dt.json()["doctype"] == "Lead"

    # Non-admin -> 403 Forbidden
    res_nonadmin_dt = client.get("/api/role-permissions?doctype=Lead", headers={"Authorization": f"Bearer {nonadmin_token_comp1}"})
    assert res_nonadmin_dt.status_code == 403

    # Unauthenticated -> 401 Unauthorized
    res_unauth_dt = client.get("/api/role-permissions?doctype=Lead")
    assert res_unauth_dt.status_code == 401


# =========================================================================
# 2. ROLE VALIDATION & ATOMIC ROLLBACK TESTS (Step 3)
# =========================================================================

def test_batch_save_role_validation_and_rollback():
    test_doctype = "PaymentTerm"
    test_role = "Sales Manager"

    # Clean up before testing
    db = SessionLocal()
    try:
        db.execute(text("DELETE FROM comp_1.role_permissions WHERE role_name = :r AND doctype = :d"),
                   {"r": test_role, "d": test_doctype})
        db.commit()
    finally:
        db.close()

    # Baseline: Create a rule for test_role with can_write = False
    init_res = client.post("/api/role-permissions", json={
        "role_name": test_role,
        "doctype": test_doctype,
        "can_read": True,
        "can_write": False,
        "can_create": False,
        "can_delete": False,
        "only_if_creator": False
    }, headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert init_res.status_code == 201
    baseline_rule_id = init_res.json()["id"]

    # 1. Attempt batch save with an INVALID/UNKNOWN role addition
    # Should be rejected with 400 Bad Request
    invalid_batch = {
        "doctype": test_doctype,
        "updates": [
            {
                "id": baseline_rule_id,
                "can_write": True  # This update should NOT be committed due to rollback
            }
        ],
        "additions": [
            {
                "role_name": "NonExistentFakeRoleXYZ_999",
                "doctype": test_doctype,
                "can_read": True
            }
        ],
        "deletions": []
    }

    res_invalid = client.post("/api/role-permissions/batch-save", json=invalid_batch,
                              headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_invalid.status_code == 400
    assert "not a recognized role" in res_invalid.json()["detail"].lower()

    # 2. Verify rollback: baseline rule's can_write MUST STILL BE False
    res_check = client.get(f"/api/role-permissions?doctype={test_doctype}",
                           headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_check.status_code == 200
    matching = [r for r in res_check.json()["rules"] if r["id"] == baseline_rule_id]
    assert len(matching) == 1
    assert matching[0]["can_write"] is False, "Rollback failed: partial update was committed!"

    # 3. Clean up baseline rule
    del_res = client.delete(f"/api/role-permissions/{baseline_rule_id}",
                            headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert del_res.status_code == 200


# =========================================================================
# 3. SCHEMA IDENTIFIER HARDENING TESTS (Step 4)
# =========================================================================

def test_schema_identifier_validation():
    # Valid schema identifiers
    assert validate_schema_identifier("public") == "public"
    assert validate_schema_identifier("comp_1") == "comp_1"
    assert validate_schema_identifier("comp_999") == "comp_999"
    assert validate_schema_identifier("comp_tenant_alpha") == "comp_tenant_alpha"

    # Malicious or invalid schema identifiers must be rejected with HTTP 400
    for invalid_schema in [
        "comp_1; DROP TABLE users;",
        "public' OR '1'='1",
        "../../etc/passwd",
        "comp-1",  # dashes not in regex
        "",
        " ",
        "information_schema"
    ]:
        with pytest.raises(HTTPException) as exc_info:
            validate_schema_identifier(invalid_schema)
        assert exc_info.value.status_code == 400


# =========================================================================
# 4. TENANT ISOLATION TESTS (Step 5.1)
# =========================================================================

def test_tenant_isolation():
    test_doctype = "Country"
    test_role = "Sales User"

    # Clean up any test rule in comp_1
    db = SessionLocal()
    try:
        db.execute(text("DELETE FROM comp_1.role_permissions WHERE role_name = :r AND doctype = :d"),
                   {"r": test_role, "d": test_doctype})
        db.commit()
    finally:
        db.close()

    # 1. Tenant A (comp_1) creates a permission rule
    res_comp1_create = client.post("/api/role-permissions", json={
        "role_name": test_role,
        "doctype": test_doctype,
        "can_read": True,
        "can_write": True
    }, headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_comp1_create.status_code == 201
    comp1_rule_id = res_comp1_create.json()["id"]

    try:
        # 2. Tenant B (comp_2) queries the same DocType
        # Tenant B should NOT see Tenant A's rule ID
        res_comp2_get = client.get(f"/api/role-permissions?doctype={test_doctype}",
                                   headers={"Authorization": f"Bearer {admin_token_comp2}"})
        assert res_comp2_get.status_code == 200
        comp2_rules = res_comp2_get.json()["rules"]
        assert not any(r["id"] == comp1_rule_id for r in comp2_rules), \
            "Tenant isolation breach: Tenant B can see Tenant A's rule!"

        # 3. Tenant B attempts to UPDATE Tenant A's rule -> Must return 404 Not Found
        res_comp2_update = client.put(f"/api/role-permissions/{comp1_rule_id}", json={
            "can_delete": True
        }, headers={"Authorization": f"Bearer {admin_token_comp2}"})
        assert res_comp2_update.status_code == 404, \
            "Tenant isolation breach: Tenant B updated Tenant A's rule!"

        # 4. Tenant B attempts to DELETE Tenant A's rule -> Must return 404 Not Found
        res_comp2_del = client.delete(f"/api/role-permissions/{comp1_rule_id}",
                                      headers={"Authorization": f"Bearer {admin_token_comp2}"})
        assert res_comp2_del.status_code == 404, \
            "Tenant isolation breach: Tenant B deleted Tenant A's rule!"

    finally:
        # Clean up in Tenant A
        client.delete(f"/api/role-permissions/{comp1_rule_id}",
                      headers={"Authorization": f"Bearer {admin_token_comp1}"})


# =========================================================================
# 5. SECONDARY ROLES AGGREGATION TESTS (Step 5.3)
# =========================================================================

def test_secondary_roles_aggregation():
    class DummyUser:
        def __init__(self, role, roles):
            self.role = role
            self.roles = roles

    class DummyQuery:
        def __init__(self, user):
            self._user = user
        def filter(self, *args, **kwargs):
            return self
        def first(self):
            return self._user

    class DummySession:
        def __init__(self, user):
            self._user = user
        def query(self, model):
            return DummyQuery(self._user)

    # 1. User with primary role and distinct secondary roles
    user1 = DummyUser(role="Administrator", roles=["Sales User", "Accounts User"])
    roles1 = get_user_roles(DummySession(user1), "test@example.com")
    assert roles1 == ["Administrator", "Sales User", "Accounts User"]

    # 2. User with overlap between primary and secondary (must be deduplicated)
    user2 = DummyUser(role="Sales User", roles=["Sales User", "Manager"])
    roles2 = get_user_roles(DummySession(user2), "test@example.com")
    assert roles2 == ["Sales User", "Manager"]

    # 3. User with only primary role (roles=None or empty list)
    user3 = DummyUser(role="Sales User", roles=None)
    roles3 = get_user_roles(DummySession(user3), "test@example.com")
    assert roles3 == ["Sales User"]

    # 4. Non-existent user
    roles4 = get_user_roles(DummySession(None), "nobody@example.com")
    assert roles4 == []


# =========================================================================
# 6. OWNERSHIP BEHAVIOR TESTS (Step 5.4)
# =========================================================================

def test_ownership_behavior():
    class DummyPerm:
        def __init__(self, role_name, can_read, read_if_owner):
            self.role_name = role_name
            self.can_create = False
            self.can_read = can_read
            self.can_write = False
            self.can_delete = False
            self.can_submit = False
            self.can_cancel = False
            self.create_if_owner = False
            self.read_if_owner = read_if_owner
            self.write_if_owner = False
            self.delete_if_owner = False
            self.submit_if_owner = False
            self.cancel_if_owner = False

    class DummyPermQuery:
        def __init__(self, perms):
            self._perms = perms
        def filter(self, *args, **kwargs):
            return self
        def all(self):
            return self._perms

    class DummyPermSession:
        def __init__(self, perms):
            self._perms = perms
        def query(self, model):
            return DummyPermQuery(self._perms)

    # Case A: User has restricted role (can_read=True, read_if_owner=True)
    restricted_perms = [DummyPerm("Sales User", can_read=True, read_if_owner=True)]
    db_restricted = DummyPermSession(restricted_perms)

    # When user IS owner -> Allowed
    assert has_permission(
        db=db_restricted,
        role="Sales User",
        doctype="Lead",
        action="read",
        owner_email="owner@test.com",
        current_user_email="owner@test.com",
        roles=["Sales User"]
    ) is True

    # When user IS NOT owner -> Denied
    assert has_permission(
        db=db_restricted,
        role="Sales User",
        doctype="Lead",
        action="read",
        owner_email="owner@test.com",
        current_user_email="other_user@test.com",
        roles=["Sales User"]
    ) is False

    # Case B: User has TWO roles:
    # Role 1: Sales User (restricted: can_read=True, read_if_owner=True)
    # Role 2: Regional Manager (unrestricted: can_read=True, read_if_owner=False)
    # The unrestricted role must allow reading even when current_user != owner
    multi_perms = [
        DummyPerm("Sales User", can_read=True, read_if_owner=True),
        DummyPerm("Regional Manager", can_read=True, read_if_owner=False),
    ]
    db_multi = DummyPermSession(multi_perms)

    assert has_permission(
        db=db_multi,
        role="Sales User",
        doctype="Lead",
        action="read",
        owner_email="owner@test.com",
        current_user_email="other_user@test.com",
        roles=["Sales User", "Regional Manager"]
    ) is True


# =========================================================================
# 7. LEGACY BULK ENDPOINT COMPATIBILITY TESTS (Step 5.6)
# =========================================================================

def test_legacy_bulk_endpoint_compatibility():
    # POST /api/role-permissions/bulk (in users.py)
    # Validates that bulk payload from RolePermissionModal.jsx still succeeds
    legacy_payload = {
        "role_name": "Sales User",
        "permissions": [
            {
                "doctype": "CostCenter",
                "can_read": True,
                "can_write": False,
                "can_create": False,
                "can_delete": False,
                "can_submit": False,
                "can_cancel": False,
                "read_if_owner": False,
                "write_if_owner": False,
                "create_if_owner": False,
                "delete_if_owner": False,
                "submit_if_owner": False,
                "cancel_if_owner": False
            }
        ]
    }
    res = client.post("/api/role-permissions/bulk", json=legacy_payload,
                      headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res.status_code == 200
    assert res.json()["success"] is True


# =========================================================================
# 8. LEGACY ROLE MASTER COMPATIBILITY TESTS (Step 5.7)
# =========================================================================

def test_legacy_role_master_compatibility():
    # 1. /api/role-master/
    res_rm = client.get("/api/role-master/", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_rm.status_code == 200
    assert isinstance(res_rm.json(), list)

    # 2. /api/role-permissions/{role_name} (in users.py)
    res_legacy = client.get("/api/role-permissions/Administrator", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_legacy.status_code == 200
    assert res_legacy.json()["role"] == "Administrator"
    assert "permissions" in res_legacy.json()


# =========================================================================
# 9. ROLE MASTER & DOCTYPES DYNAMIC SOURCING TESTS
# =========================================================================

def test_role_master_and_doctypes_dynamic_loading():
    # 1. /api/role-master/ returns active tenant roles as a direct array
    res_roles = client.get("/api/role-master/", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_roles.status_code == 200
    roles_data = res_roles.json()
    assert isinstance(roles_data, list)
    assert len(roles_data) > 0
    role_names = [r["role_name"] for r in roles_data if "role_name" in r]
    assert "Administrator" in role_names
    assert "Sales User" in role_names

    # 2. Unauthenticated request to /api/role-master/ must be rejected with 401
    res_unauth = client.get("/api/role-master/")
    assert res_unauth.status_code == 401

    # 3. /api/doctypes/ returns list of dynamic DocTypes
    res_doctypes = client.get("/api/doctypes/", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_doctypes.status_code == 200
    doctypes_data = res_doctypes.json()
    assert isinstance(doctypes_data, list)
    assert len(doctypes_data) > 0
    dt_names = [d["name"] for d in doctypes_data if "name" in d]
    assert "Lead" in dt_names
    assert "Customer" in dt_names

    # 4. /api/role-permissions?doctype=Lead returns rules and tenant roles
    res_rp = client.get("/api/role-permissions?doctype=Lead", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    assert res_rp.status_code == 200
    rp_data = res_rp.json()
    assert "rules" in rp_data
    assert "all_roles" in rp_data
    assert len(rp_data["all_roles"]) > 0


# =========================================================================
# 10. TENANT SELECTION & SUPER ADMIN ISOLATION TESTS
# =========================================================================

def test_super_admin_tenant_selection_required_and_authorized():
    # 1. Super Admin without company_id must receive 400 Bad Request
    res_missing = client.get("/api/role-permissions/doctypes", headers={"Authorization": f"Bearer {super_admin_token}"})
    assert res_missing.status_code == 400
    assert "Super Admin must select a tenant company" in res_missing.json()["detail"]

    res_missing_rp = client.get("/api/role-permissions?doctype=Customer", headers={"Authorization": f"Bearer {super_admin_token}"})
    assert res_missing_rp.status_code == 400

    # 2. Super Admin with non-existent company_id must receive 404 Not Found
    res_invalid = client.get("/api/role-permissions/doctypes?company_id=non-existent-uuid", headers={"Authorization": f"Bearer {super_admin_token}"})
    assert res_invalid.status_code == 404

    # 3. Super Admin with valid company_id (comp_1) must succeed with 200
    res_valid = client.get(f"/api/role-permissions/doctypes?company_id={COMP1_COMPANY_ID}", headers={"Authorization": f"Bearer {super_admin_token}"})
    assert res_valid.status_code == 200
    assert "doctypes" in res_valid.json()

    res_valid_rules = client.get(f"/api/role-permissions?doctype=Customer&company_id={COMP1_COMPANY_ID}", headers={"Authorization": f"Bearer {super_admin_token}"})
    assert res_valid_rules.status_code == 200
    assert res_valid_rules.json()["doctype"] == "Customer"


def test_super_admin_batch_save_writes_only_to_target_tenant():
    test_doctype = "Customer"
    test_role = "User"

    # Count records in public.role_permissions before save
    db = SessionLocal()
    try:
        db.execute(text("SET search_path TO public"))
        public_count_before = db.execute(
            text("SELECT COUNT(*) FROM public.role_permissions WHERE doctype = :d"),
            {"d": test_doctype}
        ).scalar() or 0
    finally:
        db.close()

    # Save via batch-save targeted to COMP1_COMPANY_ID
    payload = {
        "doctype": test_doctype,
        "company_id": COMP1_COMPANY_ID,
        "additions": [],
        "updates": [],
        "deletions": []
    }

    # Fetch existing rule in comp_1 to update
    res_get = client.get(f"/api/role-permissions?doctype={test_doctype}&company_id={COMP1_COMPANY_ID}",
                         headers={"Authorization": f"Bearer {super_admin_token}"})
    assert res_get.status_code == 200
    rules = res_get.json()["rules"]
    existing_rule = next((r for r in rules if r["role_name"].lower() == test_role.lower()), None)

    if existing_rule:
        payload["updates"].append({
            "id": existing_rule["id"],
            "can_read": True,
            "can_create": True,
            "can_delete": True
        })
    else:
        payload["additions"].append({
            "role_name": test_role,
            "doctype": test_doctype,
            "can_read": True,
            "can_create": True,
            "can_delete": True
        })

    res_save = client.post(
        f"/api/role-permissions/batch-save?company_id={COMP1_COMPANY_ID}",
        json=payload,
        headers={"Authorization": f"Bearer {super_admin_token}"}
    )
    assert res_save.status_code == 200
    saved_rules = res_save.json()["rules"]
    target_rule = next((r for r in saved_rules if r["role_name"].lower() == test_role.lower()), None)
    assert target_rule is not None
    assert target_rule["can_create"] is True
    assert target_rule["can_delete"] is True

    # VERIFY: public.role_permissions must NOT have received any new writes
    db = SessionLocal()
    try:
        db.execute(text("SET search_path TO public"))
        public_count_after = db.execute(
            text("SELECT COUNT(*) FROM public.role_permissions WHERE doctype = :d"),
            {"d": test_doctype}
        ).scalar() or 0
        assert public_count_after == public_count_before

        # VERIFY: comp_1.role_permissions has the updated permission
        db.execute(text("SET search_path TO comp_1"))
        perm_in_comp1 = db.execute(
            text("SELECT can_create, can_delete FROM comp_1.role_permissions WHERE LOWER(role_name) = 'user' AND doctype = 'Customer'")
        ).first()
        assert perm_in_comp1 is not None
        assert perm_in_comp1[0] is True
        assert perm_in_comp1[1] is True
    finally:
        db.close()


def test_tenant_admin_cannot_target_other_tenant():
    # Admin of comp_1 attempting to pass company_id for comp_2 must receive 403 Forbidden
    res_cross = client.get(
        f"/api/role-permissions/doctypes?company_id={COMP2_COMPANY_ID}",
        headers={"Authorization": f"Bearer {admin_token_comp1}"}
    )
    assert res_cross.status_code == 403
    assert "Tenant administrators are only authorized" in res_cross.json()["detail"]

    # Batch save attempt across tenants must also receive 403 Forbidden
    res_cross_save = client.post(
        f"/api/role-permissions/batch-save?company_id={COMP2_COMPANY_ID}",
        json={"doctype": "Customer", "company_id": COMP2_COMPANY_ID},
        headers={"Authorization": f"Bearer {admin_token_comp1}"}
    )
    assert res_cross_save.status_code == 403


def test_case_insensitive_role_matching_user_capitalization():
    db = SessionLocal()
    try:
        db.execute(text("SET search_path TO comp_1, public"))
        # Ensure a rule exists with 'User' (Title Case)
        db.execute(text("""
            DELETE FROM comp_1.role_permissions WHERE LOWER(role_name) = 'user' AND doctype = 'Customer';
            INSERT INTO comp_1.role_permissions (role_name, doctype, can_read, can_create, can_delete, can_write, can_submit, can_cancel)
            VALUES ('User', 'Customer', true, true, true, false, false, false);
        """))
        db.commit()

        # Check has_permission using lowercase 'user'
        can_create = has_permission(db, role="user", doctype="Customer", action="create")
        assert can_create is True

        can_delete = has_permission(db, role="user", doctype="Customer", action="delete")
        assert can_delete is True

        can_write = has_permission(db, role="user", doctype="Customer", action="write")
        assert can_write is False

        # Check has_permission using uppercase 'USER'
        can_create_upper = has_permission(db, role="USER", doctype="Customer", action="create")
        assert can_create_upper is True

        # Now test the reverse: role stored as 'user' (lowercase)
        db.execute(text("""
            UPDATE comp_1.role_permissions 
            SET role_name = 'user'
            WHERE LOWER(role_name) = 'user' AND doctype = 'Customer';
        """))
        db.commit()

        # Check has_permission using Title Case 'User'
        can_create_title = has_permission(db, role="User", doctype="Customer", action="create")
        assert can_create_title is True
    finally:
        db.close()


def test_customer_create_and_delete_authorization_checks():
    ACME_COMPANY_ID = "85e5865a-7d03-4609-81f2-f2d87a8a6946"
    rahna_token = create_token(user_id=6, email="rahna@gmail.com", role="user", company_name="Acme")
    
    db = SessionLocal()
    # Save original permissions in comp_4 to restore in finally
    orig_perm = None
    try:
        db.execute(text("SET search_path TO comp_4, public"))
        row = db.execute(text("SELECT can_create, can_delete FROM comp_4.role_permissions WHERE LOWER(role_name) = 'user' AND doctype = 'Customer'")).first()
        if row:
            orig_perm = (row[0], row[1])
            
        # 1. Deny create and delete for role 'user' in comp_4
        db.execute(text("""
            UPDATE comp_4.role_permissions
            SET can_create = false, can_delete = false
            WHERE LOWER(role_name) = 'user' AND doctype = 'Customer';
        """))
        db.commit()

        # Attempt to create customer as Rahna -> 403 Forbidden
        res_create_denied = client.post(
            "/api/customers",
            json={"customer_name": "Denied Test Co", "customer_type": "Company", "currency": "USD"},
            headers={"Authorization": f"Bearer {rahna_token}"}
        )
        assert res_create_denied.status_code == 403
        assert "No permission to create customers" in res_create_denied.json()["detail"]

        # Attempt to delete customer as Rahna -> 403 Forbidden
        res_del_denied = client.delete(
            "/api/customers/dummy-id-123",
            headers={"Authorization": f"Bearer {rahna_token}"}
        )
        assert res_del_denied.status_code == 403
        assert "No permission to delete customers" in res_del_denied.json()["detail"]

        # 2. Super Admin grants create and delete specifically for Acme tenant via batch-save
        res_get_acme = client.get(
            f"/api/role-permissions?doctype=Customer&company_id={ACME_COMPANY_ID}",
            headers={"Authorization": f"Bearer {super_admin_token}"}
        )
        assert res_get_acme.status_code == 200
        acme_rules = res_get_acme.json()["rules"]
        acme_user_rule = next((r for r in acme_rules if r["role_name"].lower() == "user"), None)
        assert acme_user_rule is not None

        res_grant = client.post(
            f"/api/role-permissions/batch-save?company_id={ACME_COMPANY_ID}",
            json={
                "doctype": "Customer",
                "company_id": ACME_COMPANY_ID,
                "additions": [],
                "updates": [{
                    "id": acme_user_rule["id"],
                    "can_read": True,
                    "can_create": True,
                    "can_delete": True
                }],
                "deletions": []
            },
            headers={"Authorization": f"Bearer {super_admin_token}"}
        )
        assert res_grant.status_code == 200

        # Verify has_permission in comp_4 now returns True for Rahna
        db.execute(text("SET search_path TO comp_4, public"))
        assert has_permission(db, role="user", doctype="Customer", action="create", current_user_email="rahna@gmail.com") is True
        assert has_permission(db, role="user", doctype="Customer", action="delete", current_user_email="rahna@gmail.com") is True

    finally:
        if orig_perm is not None:
            db.execute(text("""
                UPDATE comp_4.role_permissions
                SET can_create = :c, can_delete = :d
                WHERE LOWER(role_name) = 'user' AND doctype = 'Customer';
            """), {"c": orig_perm[0], "d": orig_perm[1]})
            db.commit()
        db.close()



