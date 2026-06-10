from sqlalchemy import text
from database import SessionLocal

db = SessionLocal()
try:
    db.execute(text("SET search_path TO comp_1, public"))
    
    users = db.execute(text("SELECT * FROM users")).all()
    print("USERS IN COMP_1:")
    for u in users:
        print(dict(u._mapping))
finally:
    db.close()
