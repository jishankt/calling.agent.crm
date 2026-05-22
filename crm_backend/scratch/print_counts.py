from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    print("=== PUBLIC TABLES ===")
    res = conn.execute(text("""
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    """))
    tables = [row[0] for row in res]
    for table in tables:
        try:
            count = conn.execute(text(f"SELECT COUNT(*) FROM public.{table}")).scalar()
            print(f"Table public.{table}: {count} records")
            if count > 0:
                res2 = conn.execute(text(f"SELECT * FROM public.{table} LIMIT 5"))
                print("  Sample:")
                for r in res2:
                    d = dict(r._mapping)
                    # truncate values for readability
                    d_trunc = {k: (str(v)[:50] + "...") if len(str(v)) > 50 else v for k, v in d.items()}
                    print("    ", d_trunc)
        except Exception as e:
            print(f"Error querying public.{table}: {e}")
            
    print("\n=== TENANT SCHEMAS ===")
    res_sch = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"))
    schemas = [row[0] for row in res_sch]
    for sch in schemas:
        print(f"\nSchema {sch}:")
        res_t = conn.execute(text(f"""
            SELECT table_name FROM information_schema.tables 
            WHERE table_schema = '{sch}' AND table_type = 'BASE TABLE'
        """))
        sch_tables = [row[0] for row in res_t]
        for table in sch_tables:
            try:
                count = conn.execute(text(f"SELECT COUNT(*) FROM {sch}.{table}")).scalar()
                if count > 0:
                    print(f"  Table {sch}.{table}: {count} records")
                    res2 = conn.execute(text(f"SELECT * FROM {sch}.{table} LIMIT 2"))
                    print("    Sample:")
                    for r in res2:
                        d = dict(r._mapping)
                        d_trunc = {k: (str(v)[:50] + "...") if len(str(v)) > 50 else v for k, v in d.items()}
                        print("      ", d_trunc)
            except Exception as e:
                print(f"  Error querying {sch}.{table}: {e}")
