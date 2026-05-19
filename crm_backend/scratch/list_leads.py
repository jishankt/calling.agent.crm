import sys
import os

# Add parent directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app import models
from sqlalchemy import text

def list_leads():
    db = SessionLocal()
    try:
        schemas_list = db.execute(text("SELECT schema_name FROM information_schema.schemata")).all()
        comp_schemas = [s[0] for s in schemas_list if s[0].startswith("comp_")]
        
        for schema in comp_schemas:
            db.execute(text(f"SET search_path TO {schema}, public"))
            leads = db.query(models.Lead).all()
            print(f"\n--- Schema: {schema} (count={len(leads)}) ---")
            for l in leads:
                print(f"  ID={l.id}, Name={l.full_name}, Email={l.email}")
    finally:
        db.close()

if __name__ == "__main__":
    list_leads()
