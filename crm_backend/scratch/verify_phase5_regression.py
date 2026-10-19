import sys
import os
import uuid
import json
from datetime import datetime
from jose import jwt

sys.path.insert(0, r"c:\Users\tharu\OneDrive\Desktop\CRM 36.2\crm-test\crm_backend")

from fastapi.testclient import TestClient
from sqlalchemy import text
from app.main import app
from app.database import engine, SECRET_KEY, ALGORITHM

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

def get_db_snapshot():
    snapshot = {}
    with engine.connect() as conn:
        for schema in ["comp_1", "comp_2", "comp_3", "comp_4", "public"]:
            schema_data = {}
            # Users
            try:
                users = conn.execute(text(f"SELECT id, email, role, CAST(roles AS TEXT) FROM {schema}.users ORDER BY id")).fetchall()
                schema_data["users"] = [(u[0], u[1], u[2], u[3]) for u in users]
            except Exception:
                schema_data["users"] = []
            
            # Role permissions
            try:
                perms = conn.execute(text(f"SELECT id, role_name, doctype, can_read, can_create, can_write, can_delete FROM {schema}.role_permissions ORDER BY id")).fetchall()
                schema_data["role_permissions"] = [(p[0], p[1], p[2], p[3], p[4], p[5], p[6]) for p in perms]
            except Exception:
                schema_data["role_permissions"] = []

            # Field permissions
            try:
                fperms = conn.execute(text(f"SELECT id, role_name, doctype, fieldname, can_read, can_write FROM {schema}.role_field_permissions ORDER BY id")).fetchall()
                schema_data["role_field_permissions"] = [(fp[0], fp[1], fp[2], fp[3], fp[4], fp[5]) for fp in fperms]
            except Exception:
                schema_data["role_field_permissions"] = []

            # Report roles
            try:
                rroles = conn.execute(text(f"SELECT id, report_id, role FROM {schema}.report_roles ORDER BY id")).fetchall()
                schema_data["report_roles"] = [(rr[0], rr[1], rr[2]) for rr in rroles]
            except Exception:
                schema_data["report_roles"] = []

            snapshot[schema] = schema_data
    return snapshot

def run_phase5_verification():
    print("=" * 75)
    print("PHASE 5: COMPATIBILITY, REGRESSION & FINAL VERIFICATION SUITE")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("=" * 75)

    results = {}

    # STEP 1: Pre-test Snapshot
    print("\n--- STEP 1: Taking Pre-Test Snapshot of User Assignments & Permissions ---")
    pre_snapshot = get_db_snapshot()
    total_pre_users = sum(len(d["users"]) for d in pre_snapshot.values())
    total_pre_perms = sum(len(d["role_permissions"]) for d in pre_snapshot.values())
    total_pre_fperms = sum(len(d["role_field_permissions"]) for d in pre_snapshot.values())
    total_pre_rroles = sum(len(d["report_roles"]) for d in pre_snapshot.values())
    print(f"  [SNAPSHOT] Captured {total_pre_users} users, {total_pre_perms} role perms, {total_pre_fperms} field perms, {total_pre_rroles} report roles.")

    # STEP 2: Role CRUD Lifecycle with Disposable Test Data
    print("\n--- STEP 2: Disposable Role CRUD Lifecycle ---")
    test_uid = uuid.uuid4().hex[:6]
    test_role_name = f"P5 Disposable Role {test_uid}"
    created_role_id = None

    try:
        # Create
        res_create = client.post(
            "/api/role-master/",
            json={"role_name": test_role_name},
            headers={"Authorization": f"Bearer {admin_token_comp1}"}
        )
        if res_create.status_code == 201:
            data = res_create.json()
            created_role_id = data["id"]
            print(f"  [PASS] Created disposable role '{data['role_name']}' (ID: {created_role_id})")
            results["create_role"] = "PASS"
        else:
            print(f"  [FAIL] Failed to create role: {res_create.status_code} {res_create.text}")
            results["create_role"] = "FAIL"

        # Detail
        res_get = client.get(
            f"/api/role-master/{created_role_id}",
            headers={"Authorization": f"Bearer {admin_token_comp1}"}
        )
        if res_get.status_code == 200 and res_get.json()["role_name"] == test_role_name:
            print(f"  [PASS] Retrieved role detail matching ID {created_role_id}")
            results["get_role_detail"] = "PASS"
        else:
            print(f"  [FAIL] Role detail mismatch: {res_get.status_code}")
            results["get_role_detail"] = "FAIL"

        # Rename
        renamed_role_name = f"P5 Renamed Role {test_uid}"
        res_rename = client.put(
            f"/api/role-master/{created_role_id}",
            json={"role_name": renamed_role_name},
            headers={"Authorization": f"Bearer {admin_token_comp1}"}
        )
        if res_rename.status_code == 200 and res_rename.json()["role_name"] == renamed_role_name:
            print(f"  [PASS] Renamed disposable role to '{renamed_role_name}'")
            results["rename_unreferenced_role"] = "PASS"
        else:
            print(f"  [FAIL] Rename failed: {res_rename.status_code}")
            results["rename_unreferenced_role"] = "FAIL"

        # Duplicate Name Rejection
        res_dup = client.post(
            "/api/role-master/",
            json={"role_name": renamed_role_name},
            headers={"Authorization": f"Bearer {admin_token_comp1}"}
        )
        if res_dup.status_code == 409:
            print(f"  [PASS] Duplicate role rejected with 409 Conflict: '{res_dup.json()['detail']}'")
            results["duplicate_rejection"] = "PASS"
        else:
            print(f"  [FAIL] Duplicate name allowed or wrong code: {res_dup.status_code}")
            results["duplicate_rejection"] = "FAIL"

        # Blank / Whitespace Rejection
        res_blank = client.post("/api/role-master/", json={"role_name": ""}, headers={"Authorization": f"Bearer {admin_token_comp1}"})
        res_ws = client.post("/api/role-master/", json={"role_name": "     "}, headers={"Authorization": f"Bearer {admin_token_comp1}"})
        if res_blank.status_code in [400, 422] and res_ws.status_code in [400, 422]:
            print(f"  [PASS] Blank and whitespace names correctly rejected (422)")
            results["blank_whitespace_rejection"] = "PASS"
        else:
            print(f"  [FAIL] Blank/whitespace validation failed")
            results["blank_whitespace_rejection"] = "FAIL"

    finally:
        # Clean up disposable role
        if created_role_id:
            res_del = client.delete(
                f"/api/role-master/{created_role_id}",
                headers={"Authorization": f"Bearer {admin_token_comp1}"}
            )
            if res_del.status_code in [200, 204]:
                print(f"  [PASS] Cleaned up disposable test role #{created_role_id}")
                results["delete_unreferenced_role"] = "PASS"
            else:
                print(f"  [WARN] Cleanup deletion failed: {res_del.status_code}")
                results["delete_unreferenced_role"] = "FAIL"

            # Verify 404 after deletion
            res_404 = client.get(f"/api/role-master/{created_role_id}", headers={"Authorization": f"Bearer {admin_token_comp1}"})
            if res_404.status_code == 404:
                print(f"  [PASS] Confirmed role #{created_role_id} returns 404 after deletion")
                results["post_delete_404"] = "PASS"
            else:
                results["post_delete_404"] = "FAIL"

    # STEP 3: Reference Conflict Guard (Existing Referenced Roles)
    print("\n--- STEP 3: Reference Conflict Guard on Existing Active Roles ---")
    with engine.connect() as conn:
        admin_id = conn.execute(text("SELECT id FROM comp_1.roles WHERE role_name = 'Administrator'")).scalar()
    
    if admin_id:
        res_block_del = client.delete(f"/api/role-master/{admin_id}", headers={"Authorization": f"Bearer {admin_token_comp1}"})
        res_block_ren = client.put(f"/api/role-master/{admin_id}", json={"role_name": "Illegal Admin Rename"}, headers={"Authorization": f"Bearer {admin_token_comp1}"})
        
        del_blocked = res_block_del.status_code == 409
        ren_blocked = res_block_ren.status_code == 409
        if del_blocked and ren_blocked:
            print(f"  [PASS] Deletion of 'Administrator' blocked with 409: {res_block_del.json()['detail']}")
            print(f"  [PASS] Renaming of 'Administrator' blocked with 409: {res_block_ren.json()['detail']}")
            results["referenced_roles_protected"] = "PASS"
        else:
            print(f"  [FAIL] Referenced role operations were NOT blocked! Del: {res_block_del.status_code}, Ren: {res_block_ren.status_code}")
            results["referenced_roles_protected"] = "FAIL"
    else:
        results["referenced_roles_protected"] = "SKIP"

    # STEP 4: Tenant Isolation & Authentication Guard
    print("\n--- STEP 4: Tenant Isolation & Authentication Verification ---")
    # 1. Unauthenticated requests
    res_unauth = client.get("/api/role-master/")
    if res_unauth.status_code == 401:
        print("  [PASS] Unauthenticated request rejected with 401")
        results["unauth_rejected"] = "PASS"
    else:
        results["unauth_rejected"] = "FAIL"

    # 2. Non-admin mutation
    res_nonadmin = client.post("/api/role-master/", json={"role_name": "NonAdmin Attempt"}, headers={"Authorization": f"Bearer {nonadmin_token_comp1}"})
    if res_nonadmin.status_code == 403:
        print("  [PASS] Non-admin mutation rejected with 403 Forbidden")
        results["nonadmin_rejected"] = "PASS"
    else:
        results["nonadmin_rejected"] = "FAIL"

    # 3. Cross-tenant isolation
    iso_uid = uuid.uuid4().hex[:6]
    iso_role_name = f"P5 Comp1 Role {iso_uid}"
    res_iso_create = client.post("/api/role-master/", json={"role_name": iso_role_name}, headers={"Authorization": f"Bearer {admin_token_comp1}"})
    if res_iso_create.status_code == 201:
        iso_role_id = res_iso_create.json()["id"]
        # Try to access from comp_2
        res_comp2_get = client.get(f"/api/role-master/{iso_role_id}", headers={"Authorization": f"Bearer {admin_token_comp2}"})
        res_comp2_del = client.delete(f"/api/role-master/{iso_role_id}", headers={"Authorization": f"Bearer {admin_token_comp2}"})
        
        comp2_blocked = (res_comp2_get.status_code == 404 and res_comp2_del.status_code == 404)
        if comp2_blocked:
            print(f"  [PASS] Tenant comp_2 cannot view or delete comp_1's role (Both returned 404)")
            results["tenant_isolation"] = "PASS"
        else:
            print(f"  [FAIL] Tenant isolation breach: comp_2 GET={res_comp2_get.status_code}, DEL={res_comp2_del.status_code}")
            results["tenant_isolation"] = "FAIL"
        
        # Clean up from comp_1
        client.delete(f"/api/role-master/{iso_role_id}", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    else:
        results["tenant_isolation"] = "FAIL"

    # STEP 5: Existing Compatibility Checks
    print("\n--- STEP 5: Backward Compatibility of Existing /api/roles/ ---")
    res_legacy = client.get("/api/roles/", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    if res_legacy.status_code == 200:
        data = res_legacy.json()
        if isinstance(data, list) and all(isinstance(r, str) for r in data):
            print(f"  [PASS] Existing GET /api/roles/ returns List[str] with {len(data)} items: {data[:5]}")
            results["legacy_roles_compatibility"] = "PASS"
        else:
            print("  [FAIL] Legacy /api/roles/ response format changed!")
            results["legacy_roles_compatibility"] = "FAIL"
    else:
        results["legacy_roles_compatibility"] = "FAIL"

    # Verify no auto-granted permissions
    with engine.connect() as conn:
        auto_perms = conn.execute(text("SELECT count(*) FROM comp_1.role_permissions WHERE role_name LIKE 'P5%'")).scalar()
        if auto_perms == 0:
            print("  [PASS] Confirmed zero permissions automatically granted on role creation")
            results["no_auto_permissions"] = "PASS"
        else:
            print(f"  [FAIL] Auto-granted {auto_perms} permission rows on role creation!")
            results["no_auto_permissions"] = "FAIL"

    # STEP 6: Post-Test Snapshot Comparison
    print("\n--- STEP 6: Post-Test Data Integrity & Regression Verification ---")
    post_snapshot = get_db_snapshot()
    
    mutations_detected = 0
    for schema in pre_snapshot:
        pre_s = pre_snapshot[schema]
        post_s = post_snapshot[schema]

        if pre_s["users"] != post_s["users"]:
            print(f"  [FAIL] User data mutation detected in {schema}!")
            mutations_detected += 1
        if pre_s["role_permissions"] != post_s["role_permissions"]:
            print(f"  [FAIL] Role permissions mutation detected in {schema}!")
            mutations_detected += 1
        if pre_s["role_field_permissions"] != post_s["role_field_permissions"]:
            print(f"  [FAIL] Field permissions mutation detected in {schema}!")
            mutations_detected += 1
        if pre_s["report_roles"] != post_s["report_roles"]:
            print(f"  [FAIL] Report roles mutation detected in {schema}!")
            mutations_detected += 1

    if mutations_detected == 0:
        print("  [PASS] 100% Data Integrity Preserved: ZERO mutations in users, role permissions, field permissions, or report roles across all schemas.")
        results["data_integrity_regression"] = "PASS"
    else:
        results["data_integrity_regression"] = "FAIL"

    print("\n" + "=" * 75)
    print("PHASE 5 VERIFICATION SUMMARY:")
    for test_name, status in results.items():
        print(f"  {test_name:<35}: {status}")
    print("=" * 75)

    all_passed = all(s == "PASS" for s in results.values())
    print(f"\nOVERALL RESULT: {'ALL TESTS PASSED - SAFE FOR PRODUCTION' if all_passed else 'FAILURES DETECTED'}")
    return results

if __name__ == "__main__":
    run_phase5_verification()
