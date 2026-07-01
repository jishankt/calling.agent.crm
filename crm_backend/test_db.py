from app.database import SessionLocal
from app.models import CustomerGroup
from sqlalchemy import text

db = SessionLocal()
db.execute(text("SET search_path TO comp_1, public"))

group = CustomerGroup(group_name="Test Group Refresh", is_group=False, created_by="test")
db.add(group)
db.flush()

try:
    db.refresh(group)
    print("Refresh successful BEFORE commit!")
except Exception as e:
    import traceback
    traceback.print_exc()

db.commit()
db.execute(text("DELETE FROM comp_1.customer_groups WHERE group_name = 'Test Group Refresh'"))
db.commit()
db.close()
