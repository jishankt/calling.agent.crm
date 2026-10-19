import sys
import os
import uuid
from datetime import datetime

sys.path.insert(0, r"c:\Users\tharu\OneDrive\Desktop\CRM 36.2\crm-test\crm_backend")

from app.database import engine
from sqlalchemy import text

def run_migration():
    print("=" * 60)
    print("STARTING PHASE 2: ROLE DOCTYPE SAFE ADDITIVE MIGRATION")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("=" * 60)

    with engine.connect() as conn:
        # 1. Discover all active schemas
        schema_rows = conn.execute(text("""
            SELECT schema_name 
            FROM information_schema.schemata 
            WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'
            ORDER BY schema_name
        """)).fetchall()
        schemas = [r[0] for r in schema_rows]
        conn.commit()
        print(f"\n[Step 1] Target schemas found: {schemas}")

        # 2. Iterate each schema to create table and backfill
        migration_results = {}
        for schema in schemas:
            print(f"\n--- Processing schema: '{schema}' ---")
            
            try:
                # 2.1 Create roles table if it doesn't exist
                conn.execute(text(f"""
                    CREATE TABLE IF NOT EXISTS {schema}.roles (
                        id SERIAL PRIMARY KEY,
                        role_name VARCHAR(100) NOT NULL,
                        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                    );
                """))
                
                # 2.2 Ensure unique constraint and check constraint exist
                safe_prefix = schema.replace('-', '_').replace('.', '_')
                uq_name = f"uq_{safe_prefix}_roles_role_name"
                chk_name = f"chk_{safe_prefix}_roles_not_empty"
                
                conn.execute(text(f"""
                    DO $$
                    BEGIN
                        IF NOT EXISTS (
                            SELECT 1 FROM pg_constraint 
                            WHERE conname = '{uq_name}' 
                              AND conrelid = '{schema}.roles'::regclass
                        ) THEN
                            ALTER TABLE {schema}.roles ADD CONSTRAINT {uq_name} UNIQUE (role_name);
                        END IF;
                        
                        IF NOT EXISTS (
                            SELECT 1 FROM pg_constraint 
                            WHERE conname = '{chk_name}' 
                              AND conrelid = '{schema}.roles'::regclass
                        ) THEN
                            ALTER TABLE {schema}.roles ADD CONSTRAINT {chk_name} CHECK (LENGTH(TRIM(role_name)) > 0);
                        END IF;
                    END $$;
                """))

                # 2.3 Check which legacy tables exist in this schema before querying
                existing_tables = set([
                    t[0] for t in conn.execute(text(f"""
                        SELECT table_name FROM information_schema.tables WHERE table_schema = '{schema}'
                    """)).fetchall()
                ])

                # Build the UNION query dynamically based on existing tables
                subqueries = []
                if 'role_permissions' in existing_tables:
                    subqueries.append(f"SELECT role_name AS legacy_role FROM {schema}.role_permissions WHERE role_name IS NOT NULL")
                if 'users' in existing_tables:
                    subqueries.append(f"SELECT role AS legacy_role FROM {schema}.users WHERE role IS NOT NULL")
                    # JSON array elements
                    subqueries.append(f"""
                        SELECT json_array_elements_text(roles) AS legacy_role 
                        FROM {schema}.users 
                        WHERE roles IS NOT NULL AND json_typeof(roles) = 'array'
                    """)
                if 'role_field_permissions' in existing_tables:
                    subqueries.append(f"SELECT role_name AS legacy_role FROM {schema}.role_field_permissions WHERE role_name IS NOT NULL")
                if 'report_roles' in existing_tables:
                    subqueries.append(f"SELECT role AS legacy_role FROM {schema}.report_roles WHERE role IS NOT NULL")

                if subqueries:
                    combined_union = " UNION ".join(subqueries)
                    backfill_sql = f"""
                        INSERT INTO {schema}.roles (role_name)
                        SELECT legacy_role FROM (
                            {combined_union}
                        ) all_legacy
                        WHERE legacy_role IS NOT NULL 
                          AND LENGTH(TRIM(legacy_role)) > 0
                        ON CONFLICT (role_name) DO NOTHING;
                    """
                    conn.execute(text(backfill_sql))

                conn.commit()
                
                # Verify rows in {schema}.roles
                role_rows = conn.execute(text(f"SELECT role_name FROM {schema}.roles ORDER BY role_name")).fetchall()
                imported_roles = [r[0] for r in role_rows]
                migration_results[schema] = imported_roles
                conn.commit()
                print(f"  [OK] '{schema}.roles' created & backfilled. Total rows: {len(imported_roles)}")
                print(f"  Roles: {imported_roles}")

            except Exception as e:
                conn.rollback()
                print(f"  [ERROR] Migration failed for schema '{schema}': {e}")
                raise e

        # 3. Register 'Role' in public.doctypes
        print("\n[Step 2] Registering Role in public.doctypes metadata...")
        try:
            # Check if 'Role' DocType already exists
            existing_dt = conn.execute(text("SELECT id, name FROM public.doctypes WHERE name = 'Role'")).first()
            if not existing_dt:
                team_mod_id = conn.execute(text("SELECT id FROM public.modules WHERE name = 'team' LIMIT 1")).scalar()
                if not team_mod_id:
                    team_mod_id = conn.execute(text("SELECT id FROM public.modules ORDER BY sequence LIMIT 1")).scalar()

                new_dt_id = str(uuid.uuid4())
                conn.execute(text("""
                    INSERT INTO public.doctypes (
                        id, name, label, module_id, route, icon,
                        is_system, is_custom, is_single, table_name,
                        backend_model, frontend_component, is_active, sequence, description
                    ) VALUES (
                        :id, 'Role', 'Role', :module_id, 'roles', 'ShieldCheck',
                        TRUE, FALSE, FALSE, 'roles',
                        'Role', 'RoleListPage', TRUE, 35, 'System Role definitions'
                    )
                """), {"id": new_dt_id, "module_id": team_mod_id})
                print(f"  [OK] Inserted 'Role' DocType metadata (ID: {new_dt_id}, module_id: {team_mod_id})")
            else:
                print(f"  [INFO] 'Role' DocType already registered (ID: {existing_dt[0]})")
            conn.commit()
        except Exception as e:
            conn.rollback()
            print(f"  [ERROR] Failed to register Role DocType: {e}")
            raise e

    print("\n" + "=" * 60)
    print("MIGRATION COMPLETED SUCCESSFULLY")
    print("=" * 60)
    return migration_results

if __name__ == '__main__':
    run_migration()
