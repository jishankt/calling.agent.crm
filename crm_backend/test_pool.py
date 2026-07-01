from app.database import SessionLocal
from app.models import CustomerGroup
from sqlalchemy import text

db = SessionLocal()
db.execute(text("SET search_path TO comp_1, public"))

group = CustomerGroup(group_name="Test Pool Refresh", is_group=False, created_by="test")
db.add(group)
db.flush()
print("ID after flush:", group.id)

db.commit()
print("ID after commit:", group.id)

# Now, execute a query. This will get a connection from the pool.
try:
    current_schema = db.execute(text("SHOW search_path")).scalar()
    print("Search path after commit:", current_schema)
except Exception as e:
    print(e)

try:
    db.refresh(group)
    print("Refresh successful")
except Exception as e:
    print(f"Error during refresh: {type(e).__name__}: {e}")

db.execute(text("SET search_path TO comp_1, public"))
db.execute(text("DELETE FROM customer_groups WHERE group_name = 'Test Pool Refresh'"))
db.commit()
db.close()
