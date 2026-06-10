from app.database import SessionLocal, text

def debug():
    db = SessionLocal()
    try:
        schemas = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' OR schema_name = 'public'")).all()
        for schema_row in schemas:
            schema = schema_row[0]
            try:
                db.execute(text(f"SET search_path TO {schema}"))
                users = db.execute(text("SELECT id, email, role FROM users")).all()
                print(f"\n--- Schema: {schema} ---")
                for u in users:
                    print(f"  ID: {u[0]}, Email: {u[1]}, Role: {u[2]}")
            except Exception as e:
                db.rollback()
                # Table might not exist in this schema
                pass
    finally:
        db.close()

if __name__ == "__main__":
    debug()
