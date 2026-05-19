import sys
import os

# Add parent directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app import models
from sqlalchemy import text

def find_lead():
    db = SessionLocal()
    try:
        schemas_list = db.execute(text("SELECT schema_name FROM information_schema.schemata")).all()
        comp_schemas = [s[0] for s in schemas_list if s[0].startswith("comp_")]
        
        for schema in comp_schemas:
            db.execute(text(f"SET search_path TO {schema}, public"))
            lead = db.query(models.Lead).filter(models.Lead.id == "6aa61ed3-3039-47ed-a63b-b3154b1db9a7").first()
            if lead:
                print(f"Lead '6aa61ed3-3039-47ed-a63b-b3154b1db9a7' found in schema: {schema}")
                return
        print("Lead '6aa61ed3-3039-47ed-a63b-b3154b1db9a7' NOT found in any schema!")
    finally:
        db.close()

if __name__ == "__main__":
    find_lead()
