from sqlalchemy import text
from app.database import engine, SessionLocal
from app import models
import traceback

def sync_tables():
    db = SessionLocal()
    try:
        # Get all comp_ schemas
        schemas_res = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).all()
        
        for row in schemas_res:
            schema_name = row[0]
            print(f"Syncing tables for schema: {schema_name}")
            
            # Switch to this schema
            with engine.connect() as conn:
                conn.execute(text(f"SET search_path TO {schema_name}"))
                # Create all missing tables in this schema
                models.Base.metadata.create_all(bind=conn)
                conn.commit()
                
            print(f"  -> Successfully created missing tables in {schema_name}")
            
    except Exception as e:
        print(f"Error: {e}")
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    sync_tables()
