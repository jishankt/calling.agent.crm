import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.database import SessionLocal
from app.models import Company
from app.schemas import CompanyResponse
db = SessionLocal()
companies = db.query(Company).all()
for c in companies:
    try:
        CompanyResponse.model_validate(c)
    except Exception as e:
        print(f"Error in Company {c.id}: {e}")
