from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    # 1. Get all schemas starting with 'comp_'
    res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"))
    schemas = [row[0] for row in res]
    
    print(f"Found schemas: {schemas}")
    
    # 2. Count leads and custom_fields in public and in each schema
    for schema in ["public"] + schemas:
        print(f"\n=== Schema: {schema} ===")
        try:
            lead_count = conn.execute(text(f"SELECT COUNT(*) FROM {schema}.leads")).scalar()
            print(f"Leads count: {lead_count}")
        except Exception as e:
            print(f"Leads query failed: {e}")
            
        try:
            cf_count = conn.execute(text(f"SELECT COUNT(*) FROM {schema}.custom_fields")).scalar()
            print(f"Custom fields count: {cf_count}")
            if cf_count > 0:
                cfs = conn.execute(text(f"SELECT doctype, fieldname, label FROM {schema}.custom_fields")).all()
                for cf in cfs:
                    print(f"  - {cf[0]} : {cf[1]} ({cf[2]})")
        except Exception as e:
            print(f"Custom fields query failed: {e}")
            
        try:
            users_count = conn.execute(text(f"SELECT COUNT(*) FROM {schema}.users")).scalar()
            print(f"Users count: {users_count}")
            users = conn.execute(text(f"SELECT email, company_name, role FROM {schema}.users")).all()
            for u in users:
                print(f"  - {u[0]} | {u[1]} | {u[2]}")
        except Exception as e:
            print(f"Users query failed: {e}")
