from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    print("=== NON-EMPTY PUBLIC TABLES ===")
    res = conn.execute(text("""
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    """))
    tables = [row[0] for row in res]
    for table in tables:
        try:
            count = conn.execute(text(f"SELECT COUNT(*) FROM public.{table}")).scalar()
            if count > 0:
                print(f"Table public.{table}: {count} records")
        except Exception as e:
            print(f"Error querying public.{table}: {e}")

    # Find comp_% schemas
    res_sch = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"))
    schemas = [row[0] for row in res_sch]
    for sch in schemas:
        print(f"\n=== NON-EMPTY TENANT TABLES FOR {sch} ===")
        res_t = conn.execute(text(f"""
            SELECT table_name FROM information_schema.tables 
            WHERE table_schema = '{sch}' AND table_type = 'BASE TABLE'
        """))
        sch_tables = [row[0] for row in res_t]
        for table in sch_tables:
            try:
                count = conn.execute(text(f"SELECT COUNT(*) FROM {sch}.{table}")).scalar()
                if count > 0:
                    print(f"Table {sch}.{table}: {count} records")
            except Exception as e:
                print(f"Error querying {sch}.{table}: {e}")
