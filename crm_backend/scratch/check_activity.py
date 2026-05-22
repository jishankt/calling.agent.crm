from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    # Get all schemas
    res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"))
    schemas = [row[0] for row in res]
    
    print("=== PUBLIC ACTIVITY LOGS ===")
    try:
        res = conn.execute(text("SELECT id, entity_type, entity_id, action, description, user_email FROM public.activity_logs"))
        for row in res:
            print(row)
    except Exception as e:
        print(f"Error querying public activity_logs: {e}")
        
    for sch in schemas:
        print(f"\n=== TENANT {sch} ACTIVITY LOGS ===")
        try:
            res = conn.execute(text(f"SELECT id, entity_type, entity_id, action, description, user_email FROM {sch}.activity_logs"))
            for row in res:
                print(row)
        except Exception as e:
            print(f"Error: {e}")
