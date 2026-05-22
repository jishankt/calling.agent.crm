from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

tables = ["leads", "opportunities", "companies", "users", "activity_logs", "lead_tasks", "lead_events"]

with engine.connect() as conn:
    # Public schema
    print("=== PUBLIC SCHEMA ===")
    for table in tables:
        try:
            count = conn.execute(text(f"SELECT COUNT(*) FROM public.{table}")).scalar()
            print(f"Table public.{table}: {count} records")
            if count > 0:
                res = conn.execute(text(f"SELECT * FROM public.{table} LIMIT 3"))
                print("Sample:")
                for row in res:
                    print("  ", dict(row._mapping))
        except Exception as e:
            print(f"Error querying public.{table}: {e}")

    # Find comp_% schemas
    res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"))
    schemas = [row[0] for row in res]
    print(f"\nTenant schemas: {schemas}")

    for sch in schemas:
        print(f"\n=== TENANT {sch} ===")
        for table in tables:
            try:
                count = conn.execute(text(f"SELECT COUNT(*) FROM {sch}.{table}")).scalar()
                print(f"Table {sch}.{table}: {count} records")
                if count > 0:
                    res = conn.execute(text(f"SELECT * FROM {sch}.{table} LIMIT 3"))
                    print("Sample:")
                    for row in res:
                        print("  ", dict(row._mapping))
            except Exception as e:
                print(f"Error querying {sch}.{table}: {e}")
