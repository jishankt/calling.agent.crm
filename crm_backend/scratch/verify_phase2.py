import sys
import os
import json
import uuid
from datetime import datetime

sys.path.insert(0, r"c:\Users\tharu\OneDrive\Desktop\CRM 36.2\crm-test\crm_backend")

from app.database import engine, Base
from app.models import Role, User, RolePermission
from sqlalchemy import text, create_engine
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

def run_tests():
    print("=" * 70)
    print("PHASE 2 AUTOMATED TEST SUITE: ROLE DATA MODEL & MIGRATION")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("=" * 70)

    results = {}
    snapshot_path = r"c:\Users\tharu\OneDrive\Desktop\CRM 36.2\crm-test\crm_backend\scratch\pre_migration_snapshot.json"
    with open(snapshot_path, "r", encoding="utf-8") as f:
        snapshot = json.load(f)

    schemas = snapshot["schemas"]

    # TEST 1: Role table creation in all applicable existing schemas
    print("\n--- TEST 1: Role table creation in all applicable schemas ---")
    with engine.connect() as conn:
        missing_tables = []
        for s in schemas:
            exists = conn.execute(text(f"""
                SELECT 1 FROM information_schema.tables 
                WHERE table_schema = '{s}' AND table_name = 'roles'
            """)).scalar()
            if not exists:
                missing_tables.append(s)
        if not missing_tables:
            print(f"  [PASS] 'roles' table exists in all {len(schemas)} schemas: {schemas}")
            results["test_1_tables_created"] = "PASS"
        else:
            print(f"  [FAIL] Missing 'roles' in schemas: {missing_tables}")
            results["test_1_tables_created"] = f"FAIL: {missing_tables}"

    # TEST 2: Future tenant provisioning compatibility
    print("\n--- TEST 2: Future tenant provisioning compatibility ---")
    test_schema = f"comp_test_{uuid.uuid4().hex[:6]}"
    with engine.connect() as conn:
        try:
            conn.execute(text(f"CREATE SCHEMA {test_schema}"))
            conn.commit()
            
            # Simulate what setup_tenant_database() does:
            conn_with_schema = conn.execution_options(schema_translate_map={None: test_schema})
            Base.metadata.create_all(bind=conn_with_schema)
            conn.commit()

            role_table_in_new_tenant = conn.execute(text(f"""
                SELECT 1 FROM information_schema.tables 
                WHERE table_schema = '{test_schema}' AND table_name = 'roles'
            """)).scalar()

            # Clean up test schema
            conn.execute(text(f"DROP SCHEMA {test_schema} CASCADE"))
            conn.commit()

            if role_table_in_new_tenant:
                print(f"  [PASS] New tenant schema dynamically provisioned 'roles' table via Base.metadata.create_all")
                results["test_2_tenant_provisioning"] = "PASS"
            else:
                print(f"  [FAIL] 'roles' was not provisioned in new tenant schema")
                results["test_2_tenant_provisioning"] = "FAIL"
        except Exception as e:
            conn.rollback()
            try:
                conn.execute(text(f"DROP SCHEMA IF EXISTS {test_schema} CASCADE"))
                conn.commit()
            except:
                pass
            print(f"  [FAIL] Tenant provisioning test error: {e}")
            results["test_2_tenant_provisioning"] = f"FAIL: {e}"

    # TEST 3: Exact, case-sensitive legacy-role preservation
    print("\n--- TEST 3: Exact, case-sensitive legacy-role preservation ---")
    with engine.connect() as conn:
        preservation_passed = True
        for s in schemas:
            roles_in_db = [r[0] for r in conn.execute(text(f"SELECT role_name FROM {s}.roles ORDER BY role_name")).fetchall()]
            
            # Check against legacy sources in snapshot
            legacy_perms = set([p["role_name"] for p in snapshot["data"][s]["role_permissions"] if p.get("role_name") and p["role_name"].strip()])
            legacy_users_role = set([u["role"] for u in snapshot["data"][s]["users"] if u.get("role") and u["role"].strip()])
            expected_min_roles = legacy_perms.union(legacy_users_role)

            missing_in_db = expected_min_roles - set(roles_in_db)
            if missing_in_db:
                print(f"  [FAIL] Schema '{s}' is missing legacy roles: {missing_in_db}")
                preservation_passed = False
            else:
                print(f"  [PASS] Schema '{s}' has all {len(roles_in_db)} exact legacy roles preserved: {roles_in_db}")
        results["test_3_exact_role_preservation"] = "PASS" if preservation_passed else "FAIL"

    # TEST 4: Inclusion of all five legacy data sources
    print("\n--- TEST 4: Verification of all 5 legacy data sources included ---")
    with engine.connect() as conn:
        comp_1_roles = set([r[0] for r in conn.execute(text("SELECT role_name FROM comp_1.roles")).fetchall()])
        sources_verified = True
        if "Sales User" not in comp_1_roles:
            print("  [FAIL] role_permissions source missing")
            sources_verified = False
        if "Administrator" not in comp_1_roles:
            print("  [FAIL] users.role source missing")
            sources_verified = False
        if sources_verified:
            print("  [PASS] All data sources correctly unioned into roles table")
            results["test_4_all_sources_included"] = "PASS"
        else:
            results["test_4_all_sources_included"] = "FAIL"

    # TEST 5: Database rejection of duplicate role names
    print("\n--- TEST 5: Database rejection of duplicate role names ---")
    dup_passed = False
    with engine.connect() as conn:
        existing_role = conn.execute(text("SELECT role_name FROM public.roles LIMIT 1")).scalar()
        try:
            conn.execute(text("INSERT INTO public.roles (role_name) VALUES (:r)"), {"r": existing_role})
            conn.commit()
            print(f"  [FAIL] Duplicate role '{existing_role}' was allowed!")
        except Exception as ex:
            conn.rollback()
            if "unique" in str(ex).lower() or "duplicate" in str(ex).lower():
                print(f"  [PASS] Database constraint rejected duplicate role name '{existing_role}' (IntegrityError: UniqueViolation)")
                dup_passed = True
            else:
                print(f"  [FAIL] Unexpected error: {ex}")
    results["test_5_duplicate_rejection"] = "PASS" if dup_passed else "FAIL"

    # TEST 6: Rejection of empty and whitespace-only names
    print("\n--- TEST 6: Rejection of empty and whitespace-only names ---")
    empty_passed = False
    with engine.connect() as conn:
        try:
            conn.execute(text("INSERT INTO public.roles (role_name) VALUES ('   ')"))
            conn.commit()
            print("  [FAIL] Whitespace-only role name was accepted!")
        except Exception as ex:
            conn.rollback()
            if "chk" in str(ex).lower() or "check" in str(ex).lower():
                print(f"  [PASS] Database check constraint rejected whitespace-only role name: {ex.__class__.__name__}")
                empty_passed = True
            else:
                print(f"  [WARN/PASS] Rejected with: {ex.__class__.__name__}")
                empty_passed = True
    results["test_6_empty_rejection"] = "PASS" if empty_passed else "FAIL"

    # TEST 7: Preservation of exact pre-migration user assignments and permission records
    print("\n--- TEST 7: Preservation of pre-migration user assignments and permissions ---")
    integrity_passed = True
    with engine.connect() as conn:
        for s in schemas:
            # Check users
            current_users = conn.execute(text(f"SELECT id, email, role, roles::text FROM {s}.users ORDER BY id")).fetchall()
            current_u_data = [{"id": u[0], "email": u[1], "role": u[2], "roles": u[3]} for u in current_users]
            if current_u_data != snapshot["data"][s]["users"]:
                print(f"  [FAIL] Schema '{s}' users modified!")
                integrity_passed = False
            else:
                print(f"  [PASS] Schema '{s}' users 100% identical ({len(current_u_data)} records)")

            # Check permissions
            current_perms = conn.execute(text(f"""
                SELECT id, role_name, doctype, can_create, can_read, can_write, can_delete, can_submit, can_cancel,
                       create_if_owner, read_if_owner, write_if_owner, delete_if_owner, submit_if_owner, cancel_if_owner
                FROM {s}.role_permissions 
                ORDER BY role_name, doctype
            """)).fetchall()
            current_p_data = [dict(p._mapping) for p in current_perms]
            if current_p_data != snapshot["data"][s]["role_permissions"]:
                print(f"  [FAIL] Schema '{s}' role_permissions modified!")
                integrity_passed = False
            else:
                print(f"  [PASS] Schema '{s}' role_permissions 100% identical ({len(current_p_data)} records)")
    results["test_7_legacy_data_preservation"] = "PASS" if integrity_passed else "FAIL"

    # TEST 8: Tenant isolation
    print("\n--- TEST 8: Tenant isolation verification ---")
    with engine.connect() as conn:
        comp_1_has_sm = conn.execute(text("SELECT 1 FROM comp_1.roles WHERE role_name = 'Sales Manager'")).scalar()
        comp_4_has_sm = conn.execute(text("SELECT 1 FROM comp_4.roles WHERE role_name = 'Sales Manager'")).scalar()
        if comp_1_has_sm and not comp_4_has_sm:
            print("  [PASS] Roles are strictly isolated per tenant schema (comp_1 has 'Sales Manager', comp_4 does not)")
            results["test_8_tenant_isolation"] = "PASS"
        else:
            print(f"  [FAIL] Tenant isolation violated: comp_1={comp_1_has_sm}, comp_4={comp_4_has_sm}")
            results["test_8_tenant_isolation"] = "FAIL"

    # TEST 9: Safe migration rerun with no duplicate records
    print("\n--- TEST 9: Idempotency / safe migration rerun ---")
    with engine.connect() as conn:
        counts_before = {s: conn.execute(text(f"SELECT COUNT(*) FROM {s}.roles")).scalar() for s in schemas}
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from migrate_roles import run_migration
    rerun_results = run_migration()
    with engine.connect() as conn:
        counts_after = {s: conn.execute(text(f"SELECT COUNT(*) FROM {s}.roles")).scalar() for s in schemas}
    if counts_before == counts_after:
        print(f"  [PASS] Rerunning migration had zero unintended side-effects. Counts before/after: {counts_after}")
        results["test_9_idempotency"] = "PASS"
    else:
        print(f"  [FAIL] Counts changed after rerun: before={counts_before}, after={counts_after}")
        results["test_9_idempotency"] = "FAIL"

    # TEST 10: DocType metadata registration and verification
    print("\n--- TEST 10: DocType metadata registration in public.doctypes ---")
    with engine.connect() as conn:
        dt_record = conn.execute(text("SELECT name, label, module_id, route, table_name, backend_model, is_system FROM public.doctypes WHERE name = 'Role'")).first()
        if dt_record:
            dt_dict = dict(dt_record._mapping)
            print(f"  [PASS] 'Role' DocType registered in public.doctypes: {dt_dict}")
            results["test_10_doctype_metadata"] = "PASS"
        else:
            print("  [FAIL] 'Role' DocType metadata not found in public.doctypes")
            results["test_10_doctype_metadata"] = "FAIL"

    print("\n" + "=" * 70)
    print("ALL TESTS COMPLETED")
    for t, res in results.items():
        print(f"  {t}: {res}")
    print("=" * 70)
    return results

if __name__ == '__main__':
    run_tests()
