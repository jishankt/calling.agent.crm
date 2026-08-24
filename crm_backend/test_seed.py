import sys
sys.path.append('c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend')
from app.database import SessionLocal
from sqlalchemy import text
from app.services.coa_seeder import create_default_coa

db = SessionLocal()
db.execute(text("SET search_path TO comp_10"))
try:
    create_default_coa("some-company-id", "Test Company", "TC", db)
    db.commit()
    print("Success")
except Exception as e:
    print(f"Error: {e}")
