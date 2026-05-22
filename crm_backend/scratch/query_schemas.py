from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    print("=== SCHEMAS ===")
    res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"))
    schemas = [row[0] for row in res]
    print(f"Schemas: {schemas}")
    
    # Query public custom_fields
    print("\n=== PUBLIC CUSTOM FIELDS ===")
    try:
        res = conn.execute(text("SELECT id, doctype, fieldname, label, section FROM public.custom_fields"))
        for row in res:
            print(row)
    except Exception as e:
        print(f"Error querying public custom_fields: {e}")
        
    for sch in schemas:
        print(f"\n=== TENANT {sch} CUSTOM FIELDS ===")
        try:
            res = conn.execute(text(f"SELECT id, doctype, fieldname, label, section FROM {sch}.custom_fields"))
            for row in res:
                print(row)
        except Exception as e:
            print(f"Error: {e}")
            
    print("\n=== PUBLIC LEADS ===")
    try:
        res = conn.execute(text("SELECT id, series, first_name, email FROM public.leads"))
        for row in res:
            print(row)
    except Exception as e:
        print(f"Error: {e}")
        
    for sch in schemas:
        print(f"\n=== TENANT {sch} LEADS ===")
        try:
            res = conn.execute(text(f"SELECT id, series, first_name, email FROM {sch}.leads"))
            for row in res:
                print(row)
        except Exception as e:
            print(f"Error: {e}")
