import sys
import os

# Add parent dir to sys.path to resolve imports
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy.orm import Session
from app.database import SessionLocal, Base
from app import models, schemas

def debug_contact():
    db = SessionLocal()
    try:
        # Check current search path or search schemas
        print("Connected to database.")
        from sqlalchemy import text
        res = db.execute(text("SHOW search_path")).fetchone()
        print("Current search path:", res)
        
        # Let's set search path to a comp_ schema or public
        # Let's list comp schemas
        schemas_res = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).all()
        print("Found schemas:", [r[0] for r in schemas_res])
        if schemas_res:
            db.execute(text(f"SET search_path TO {schemas_res[0][0]}, public"))
            print(f"Set search path to: {schemas_res[0][0]}, public")
        else:
            db.execute(text("SET search_path TO public"))
            print("Set search path to: public")
            
        # Try to execute the creation logic
        payload = schemas.ContactCreateSchema(
            first_name="Debug",
            middle_name="Test",
            last_name="User",
            email_address="debug_test@example.com",
            designation="Engineer",
            gender="Prefer not to say",
            status="Open",
            company_name="Acme",
            address_id=None,
            supplier_id=None,
            phone_numbers=[],
            social_links=[]
        )
        
        duplicate = db.query(models.ContactModel).filter(
            models.ContactModel.email_address == payload.email_address.lower().strip()
        ).first()
        print("Duplicate check passed. Duplicate found:", duplicate)
        if duplicate:
            print("Already exists. Deleting it first...")
            db.delete(duplicate)
            db.commit()
            print("Deleted.")
            
        db_contact = models.ContactModel(
            first_name=payload.first_name.strip(),
            middle_name=payload.middle_name.strip() if payload.middle_name else None,
            last_name=payload.last_name.strip(),
            email_address=payload.email_address.lower().strip(),
            designation=payload.designation.strip() if payload.designation else None,
            gender=payload.gender,
            status=payload.status,
            company_name=payload.company_name.strip() if payload.company_name else None,
            address_id=payload.address_id,
            supplier_id=payload.supplier_id
        )
        
        print("Adding contact to db...")
        db.add(db_contact)
        print("Committing contact to db...")
        db.commit()
        print("Refreshing contact...")
        db.refresh(db_contact)
        print("SUCCESS! Created contact ID:", db_contact.id)
        
    except Exception as e:
        print("\n=== ERROR DETECTED ===")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    debug_contact()
