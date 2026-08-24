import sys
sys.path.append('c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend')
from app.database import SessionLocal
from sqlalchemy import text
db = SessionLocal()
schemas = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).fetchall()
for (sch,) in schemas:
    db.execute(text(f"SET search_path TO {sch}"))
    counts = db.execute(text("SELECT COUNT(*) FROM accounts")).scalar()
    print(f"{sch} accounts: {counts}")
db.execute(text("SET search_path TO public"))
counts = db.execute(text("SELECT COUNT(*) FROM accounts")).scalar()
print(f"public accounts: {counts}")
