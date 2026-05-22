from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    print("=== PUBLIC USERS ===")
    res = conn.execute(text("SELECT id, email, hashed_password, company_name FROM public.users"))
    for row in res:
        print(f"ID: {row[0]}, Email: {row[1]}, Hash: {row[2]}, Company: {row[3]}")
    
    print("\n=== SCHEMAS ===")
    res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"))
    schemas = [row[0] for row in res]
    print(f"Tenant schemas: {schemas}")
    
    for sch in schemas:
        print(f"\n=== TENANT {sch} USERS ===")
        try:
            res = conn.execute(text(f"SELECT id, email, hashed_password, company_name FROM {sch}.users"))
            for row in res:
                print(f"ID: {row[0]}, Email: {row[1]}, Hash: {row[2]}, Company: {row[3]}")
        except Exception as e:
            print(f"Error querying {sch}: {e}")
