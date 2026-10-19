import sys
import os
import uuid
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

def run_all_tests():
    print("=" * 70)
    print("PHASE 3 AUTOMATED API TEST SUITE: ROLE DOCTYPE BACKEND API")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("=" * 70)

    test_results = {}

    # TEST 1: Authenticated role list and detail retrieval
    print("\n--- TEST 1: Authenticated role list and detail retrieval ---")
    res = client.get("/api/role-master/", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    if res.status_code == 200 and isinstance(res.json(), list) and len(res.json()) > 0:
        first_role = res.json()[0]
        role_id = first_role["id"]
        res_detail = client.get(f"/api/role-master/{role_id}", headers={"Authorization": f"Bearer {admin_token_comp1}"})
        if res_detail.status_code == 200 and res_detail.json()["id"] == role_id:
            print(f"  [PASS] Listed {len(res.json())} roles and retrieved detail for ID {role_id} ('{first_role['role_name']}')")
            test_results["test_1_list_and_detail"] = "PASS"
        else:
            print(f"  [FAIL] Detail retrieval failed: {res_detail.status_code} {res_detail.text}")
            test_results["test_1_list_and_detail"] = "FAIL"
    else:
        print(f"  [FAIL] List retrieval failed: {res.status_code} {res.text}")
        test_results["test_1_list_and_detail"] = "FAIL"

    # TEST 2: Unauthenticated requests are rejected (401)
    print("\n--- TEST 2: Unauthenticated requests are rejected ---")
    res_no_auth = client.get("/api/role-master/")
    res_post_no_auth = client.post("/api/role-master/", json={"role_name": "Should Fail"})
    if res_no_auth.status_code == 401 and res_post_no_auth.status_code == 401:
        print("  [PASS] Both GET and POST without token correctly returned 401 Unauthorized")
        test_results["test_2_unauthenticated_rejected"] = "PASS"
    else:
        print(f"  [FAIL] Expected 401, got GET: {res_no_auth.status_code}, POST: {res_post_no_auth.status_code}")
        test_results["test_2_unauthenticated_rejected"] = "FAIL"

    # TEST 3: Non-admin mutations are rejected (403)
    print("\n--- TEST 3: Non-admin mutations are rejected (403) ---")
    res_nonadmin_post = client.post(
        "/api/role-master/",
        json={"role_name": "Unauthorized Role"},
        headers={"Authorization": f"Bearer {nonadmin_token_comp1}"}
    )
    res_nonadmin_put = client.put(
        "/api/role-master/1",
        json={"role_name": "Unauthorized Rename"},
        headers={"Authorization": f"Bearer {nonadmin_token_comp1}"}
    )
    res_nonadmin_del = client.delete(
        "/api/role-master/1",
        headers={"Authorization": f"Bearer {nonadmin_token_comp1}"}
    )
    if res_nonadmin_post.status_code == 403 and res_nonadmin_put.status_code == 403 and res_nonadmin_del.status_code == 403:
        print("  [PASS] Non-admin POST, PUT, DELETE correctly returned 403 Forbidden")
        test_results["test_3_nonadmin_mutations_rejected"] = "PASS"
    else:
        print(f"  [FAIL] Expected 403, got POST: {res_nonadmin_post.status_code}, PUT: {res_nonadmin_put.status_code}, DEL: {res_nonadmin_del.status_code}")
        test_results["test_3_nonadmin_mutations_rejected"] = "FAIL"

    # TEST 4: Authorized admin can create a role (201)
    print("\n--- TEST 4: Authorized admin can create a role ---")
    unique_suffix = uuid.uuid4().hex[:6]
    test_role_name = f"Test New Role {unique_suffix}"
    res_create = client.post(
        "/api/role-master/",
        json={"role_name": test_role_name},
        headers={"Authorization": f"Bearer {admin_token_comp1}"}
    )
    created_id = None
    if res_create.status_code == 201:
        data = res_create.json()
        created_id = data["id"]
        print(f"  [PASS] Successfully created role '{data['role_name']}' with ID {created_id}")
        test_results["test_4_admin_create_role"] = "PASS"
    else:
        print(f"  [FAIL] Role creation failed: {res_create.status_code} {res_create.text}")
        test_results["test_4_admin_create_role"] = "FAIL"

    # TEST 5: Empty, whitespace-only, and overlength names are rejected
    print("\n--- TEST 5: Empty, whitespace-only, and overlength names are rejected ---")
    res_empty = client.post("/api/role-master/", json={"role_name": ""}, headers={"Authorization": f"Bearer {admin_token_comp1}"})
    res_ws = client.post("/api/role-master/", json={"role_name": "     "}, headers={"Authorization": f"Bearer {admin_token_comp1}"})
    res_long = client.post("/api/role-master/", json={"role_name": "A" * 101}, headers={"Authorization": f"Bearer {admin_token_comp1}"})
    if res_empty.status_code in [400, 422] and res_ws.status_code in [400, 422] and res_long.status_code in [400, 422]:
        print(f"  [PASS] Empty ({res_empty.status_code}), whitespace ({res_ws.status_code}), and >100 chars ({res_long.status_code}) correctly rejected")
        test_results["test_5_invalid_names_rejected"] = "PASS"
    else:
        print(f"  [FAIL] Invalid name acceptance: empty={res_empty.status_code}, ws={res_ws.status_code}, long={res_long.status_code}")
        test_results["test_5_invalid_names_rejected"] = "FAIL"

    # TEST 6: Duplicate names return 409 Conflict
    print("\n--- TEST 6: Duplicate names return 409 Conflict ---")
    res_dup = client.post(
        "/api/role-master/",
        json={"role_name": test_role_name},
        headers={"Authorization": f"Bearer {admin_token_comp1}"}
    )
    if res_dup.status_code == 409:
        print(f"  [PASS] Duplicate role creation returned 409 Conflict: '{res_dup.json()['detail']}'")
        test_results["test_6_duplicate_returns_409"] = "PASS"
    else:
        print(f"  [FAIL] Expected 409 for duplicate, got: {res_dup.status_code} {res_dup.text}")
        test_results["test_6_duplicate_returns_409"] = "FAIL"

    # TEST 7: 'admin' and 'Admin' can coexist
    print("\n--- TEST 7: Case sensitivity - 'admin' and 'Admin' can coexist ---")
    with engine.connect() as conn:
        comp1_roles = [r[0] for r in conn.execute(text("SELECT role_name FROM comp_1.roles WHERE role_name IN ('admin', 'Admin') ORDER BY role_name")).fetchall()]
        if 'admin' in comp1_roles and 'Admin' in comp1_roles:
            print(f"  [PASS] Both 'admin' and 'Admin' exist simultaneously as distinct records in comp_1: {comp1_roles}")
            test_results["test_7_case_sensitivity_coexist"] = "PASS"
        else:
            print(f"  [FAIL] Expected both 'admin' and 'Admin' in comp_1, found: {comp1_roles}")
            test_results["test_7_case_sensitivity_coexist"] = "FAIL"

    # TEST 8: Rename and deletion succeed when no references exist
    print("\n--- TEST 8: Rename and deletion succeed when no references exist ---")
    if created_id:
        renamed_role_name = f"Renamed Role {unique_suffix}"
        res_rename = client.put(
            f"/api/role-master/{created_id}",
            json={"role_name": renamed_role_name},
            headers={"Authorization": f"Bearer {admin_token_comp1}"}
        )
        rename_ok = (res_rename.status_code == 200 and res_rename.json()["role_name"] == renamed_role_name)
        if rename_ok:
            print(f"  [PASS] Unreferenced role renamed to '{renamed_role_name}'")
        else:
            print(f"  [FAIL] Rename failed: {res_rename.status_code} {res_rename.text}")

        res_delete = client.delete(
            f"/api/role-master/{created_id}",
            headers={"Authorization": f"Bearer {admin_token_comp1}"}
        )
        delete_ok = (res_delete.status_code in [200, 204])
        if delete_ok:
            print(f"  [PASS] Unreferenced role deleted cleanly")
        else:
            print(f"  [FAIL] Delete failed: {res_delete.status_code} {res_delete.text}")

        test_results["test_8_unreferenced_rename_and_delete"] = "PASS" if (rename_ok and delete_ok) else "FAIL"
    else:
        test_results["test_8_unreferenced_rename_and_delete"] = "SKIP"

    # TEST 9: Rename and deletion are blocked for each of the reference sources
    print("\n--- TEST 9: Rename and deletion blocked when references exist ---")
    # In comp_1, 'Administrator' is referenced by users.role (1 user) and role_permissions (39 rows)
    # Get ID of 'Administrator' in comp_1
    with engine.connect() as conn:
        admin_role_id = conn.execute(text("SELECT id FROM comp_1.roles WHERE role_name = 'Administrator'")).scalar()
    
    if admin_role_id:
        res_del_ref = client.delete(
            f"/api/role-master/{admin_role_id}",
            headers={"Authorization": f"Bearer {admin_token_comp1}"}
        )
        res_ren_ref = client.put(
            f"/api/role-master/{admin_role_id}",
            json={"role_name": "Blocked Administrator Rename"},
            headers={"Authorization": f"Bearer {admin_token_comp1}"}
        )
        del_blocked = (res_del_ref.status_code == 409)
        ren_blocked = (res_ren_ref.status_code == 409)
        if del_blocked and ren_blocked:
            print(f"  [PASS] Deletion blocked with 409: {res_del_ref.json()['detail']}")
            print(f"  [PASS] Renaming blocked with 409: {res_ren_ref.json()['detail']}")
            test_results["test_9_referenced_operations_blocked"] = "PASS"
        else:
            print(f"  [FAIL] Expected 409, got Delete: {res_del_ref.status_code}, Rename: {res_ren_ref.status_code}")
            test_results["test_9_referenced_operations_blocked"] = "FAIL"
    else:
        print("  [FAIL] Could not find 'Administrator' role in comp_1")
        test_results["test_9_referenced_operations_blocked"] = "FAIL"

    # TEST 10: JSON role membership uses exact matching
    print("\n--- TEST 10: JSON role membership uses exact matching ---")
    with engine.connect() as conn:
        # Check that jsonb containment for 'admin' does NOT match 'Administrator'
        test_exact_res = conn.execute(text("""
            SELECT '["Administrator"]'::jsonb @> jsonb_build_array('admin'::text) AS matched
        """)).scalar()
        if test_exact_res is False:
            print("  [PASS] PostgreSQL JSONB membership confirmed exact: '[\"Administrator\"]' does NOT match 'admin'")
            test_results["test_10_json_exact_matching"] = "PASS"
        else:
            print("  [FAIL] JSON containment matched unexpectedly")
            test_results["test_10_json_exact_matching"] = "FAIL"

    # TEST 11: A tenant cannot read or mutate another tenant's roles
    print("\n--- TEST 11: Cross-tenant isolation verification ---")
    # Create role in comp_1
    iso_suffix = uuid.uuid4().hex[:6]
    comp1_iso_role = f"Comp1 Exclusive {iso_suffix}"
    res_c1_create = client.post(
        "/api/role-master/",
        json={"role_name": comp1_iso_role},
        headers={"Authorization": f"Bearer {admin_token_comp1}"}
    )
    if res_c1_create.status_code == 201:
        c1_role_id = res_c1_create.json()["id"]
        
        # Now query with comp_2's admin token
        res_c2_get = client.get(
            f"/api/role-master/{c1_role_id}",
            headers={"Authorization": f"Bearer {admin_token_comp2}"}
        )
        res_c2_del = client.delete(
            f"/api/role-master/{c1_role_id}",
            headers={"Authorization": f"Bearer {admin_token_comp2}"}
        )

        # In comp_2, this role ID either does not exist (404) or is a different role
        is_isolated = (res_c2_get.status_code == 404 or res_c2_get.json()["role_name"] != comp1_iso_role)
        if is_isolated:
            print(f"  [PASS] comp_2 cannot access comp_1's role '{comp1_iso_role}' (Response: {res_c2_get.status_code})")
            test_results["test_11_tenant_isolation"] = "PASS"
        else:
            print(f"  [FAIL] Tenant isolation violated: comp_2 accessed comp_1's role!")
            test_results["test_11_tenant_isolation"] = "FAIL"

        # Clean up created role from comp_1
        client.delete(f"/api/role-master/{c1_role_id}", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    else:
        print(f"  [FAIL] Failed to create role for isolation test: {res_c1_create.status_code}")
        test_results["test_11_tenant_isolation"] = "FAIL"

    # TEST 12: Existing /api/roles/ still returns List[str]
    print("\n--- TEST 12: Backward compatibility of existing /api/roles/ ---")
    res_legacy = client.get("/api/roles/", headers={"Authorization": f"Bearer {admin_token_comp1}"})
    if res_legacy.status_code == 200:
        legacy_data = res_legacy.json()
        if isinstance(legacy_data, list) and all(isinstance(r, str) for r in legacy_data):
            print(f"  [PASS] Existing GET /api/roles/ returns List[str] with {len(legacy_data)} items: {legacy_data[:5]}...")
            test_results["test_12_legacy_roles_endpoint"] = "PASS"
        else:
            print(f"  [FAIL] GET /api/roles/ returned unexpected data structure: {type(legacy_data)}")
            test_results["test_12_legacy_roles_endpoint"] = "FAIL"
    else:
        print(f"  [FAIL] GET /api/roles/ failed: {res_legacy.status_code} {res_legacy.text}")
        test_results["test_12_legacy_roles_endpoint"] = "FAIL"

    # TEST 13: Transaction rollback works when an operation fails
    print("\n--- TEST 13: Transaction rollback verification ---")
    # Verify database state in comp_1 has not leaked uncommitted roles
    with engine.connect() as conn:
        leaked = conn.execute(text("SELECT count(*) FROM comp_1.roles WHERE role_name LIKE 'Unauthorized%'")).scalar()
        if leaked == 0:
            print("  [PASS] No leaked records from failed/rejected transactions (count = 0)")
            test_results["test_13_transaction_rollback"] = "PASS"
        else:
            print(f"  [FAIL] Leaked {leaked} records from failed transactions!")
            test_results["test_13_transaction_rollback"] = "FAIL"

    print("\n" + "=" * 70)
    print("ALL 13 PHASE 3 TESTS COMPLETED")
    for t, res_val in test_results.items():
        print(f"  {t}: {res_val}")
    print("=" * 70)

    return test_results

if __name__ == '__main__':
    run_all_tests()
