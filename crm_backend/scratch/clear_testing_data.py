from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

transactional_tables = [
    "leads",
    "opportunities",
    "customers",
    "activity_logs",
    "lead_tasks",
    "lead_events",
    "lead_attachments",
    "contacts",
    "customer_addresses",
    "customer_contacts",
    "customer_documents",
    "customer_bank_accounts"
]

with engine.connect() as conn:
    trans = conn.begin()
    try:
        # 1. Clear transactional tables in public schema
        print("=== Clearing public schema transactional tables ===")
        for table in transactional_tables:
            try:
                # Check if table exists in public schema
                exists = conn.execute(text(f"""
                    SELECT EXISTS (
                        SELECT FROM information_schema.tables 
                        WHERE table_schema = 'public' AND table_name = :table
                    )
                """), {"table": table}).scalar()
                
                if exists:
                    conn.execute(text(f"TRUNCATE TABLE public.{table} RESTART IDENTITY CASCADE"))
                    print(f"  Successfully truncated public.{table}")
            except Exception as e:
                print(f"  Failed to truncate public.{table}, attempting delete: {e}")
                try:
                    conn.execute(text(f"DELETE FROM public.{table}"))
                    print(f"  Successfully deleted rows from public.{table}")
                except Exception as ex:
                    print(f"  Could not clear public.{table}: {ex}")

        # 2. Get list of tenant schemas
        res_sch = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"))
        schemas = [row[0] for row in res_sch]
        
        # 3. Clear transactional tables in each tenant schema
        for sch in schemas:
            print(f"\n=== Clearing schema: {sch} ===")
            for table in transactional_tables:
                try:
                    # Check if table exists in tenant schema
                    exists = conn.execute(text(f"""
                        SELECT EXISTS (
                            SELECT FROM information_schema.tables 
                            WHERE table_schema = :schema AND table_name = :table
                        )
                    """), {"schema": sch, "table": table}).scalar()
                    
                    if exists:
                        conn.execute(text(f"TRUNCATE TABLE {sch}.{table} RESTART IDENTITY CASCADE"))
                        print(f"  Successfully truncated {sch}.{table}")
                except Exception as e:
                    print(f"  Failed to truncate {sch}.{table}, attempting delete: {e}")
                    try:
                        conn.execute(text(f"DELETE FROM {sch}.{table}"))
                        print(f"  Successfully deleted rows from {sch}.{table}")
                    except Exception as ex:
                        print(f"  Could not clear {sch}.{table}: {ex}")

        trans.commit()
        print("\n✅ All transactional testing data cleared successfully!")
    except Exception as err:
        trans.rollback()
        print(f"\n❌ Error during truncation, transaction rolled back: {err}")
