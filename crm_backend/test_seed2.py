import sys
sys.path.append('c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend')
from app.database import SessionLocal
from sqlalchemy import text
from app.models import Company
from app.services.coa_seeder import create_default_coa

db = SessionLocal()
db.execute(text("SET search_path TO comp_10"))
comp = db.query(Company).first()
if comp:
    print(f"Found company: {comp.id}, {comp.company_name}")
    try:
        create_default_coa(comp.id, comp.company_name, comp.abbr, db)
        db.commit()
        print("Success")
    except Exception as e:
        print(f"Error: {e}")
else:
    print("No company found in comp_10")
