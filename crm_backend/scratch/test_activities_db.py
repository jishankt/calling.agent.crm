import sys
import os
from sqlalchemy import text

# Add parent directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app.models import LeadTask, LeadEvent

def test_db():
    db = SessionLocal()
    try:
        # Find all schemas
        schemas_list = db.execute(text("SELECT schema_name FROM information_schema.schemata")).all()
        comp_schemas = [s[0] for s in schemas_list if s[0].startswith("comp_")]
        
        print("Available comp schemas:", comp_schemas)
        
        for comp_schema in comp_schemas:
            print(f"\n--- Testing Schema: {comp_schema} ---")
            db.execute(text(f"SET search_path TO {comp_schema}, public"))
            
            # Check if tables exist
            tables = db.execute(text(
                "SELECT table_name FROM information_schema.tables WHERE table_schema = :schema"
            ), {"schema": comp_schema}).all()
            table_names = [t[0] for t in tables]
            print(f"Tables in {comp_schema}:", table_names)
            
            # Test query LeadTask
            try:
                tasks_count = db.query(LeadTask).count()
                print(f"LeadTask query: OK, count={tasks_count}")
            except Exception as e:
                print(f"LeadTask query: FAILED! Error: {e}")
                db.rollback()
                
            # Test query LeadEvent
            try:
                events_count = db.query(LeadEvent).count()
                print(f"LeadEvent query: OK, count={events_count}")
            except Exception as e:
                print(f"LeadEvent query: FAILED! Error: {e}")
                db.rollback()
                
    finally:
        db.close()

if __name__ == "__main__":
    test_db()
