from app.database import SessionLocal
from app.models import CustomerGroup

db = SessionLocal()
group = CustomerGroup(group_name="test_none")
try:
    db.refresh(group)
except Exception as e:
    print("Error:", type(e), e)
