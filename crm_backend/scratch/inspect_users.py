import sys
import os

# Add parent directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app import models
from sqlalchemy import text

def inspect_users():
    db = SessionLocal()
    try:
        db.execute(text("SET search_path TO public"))
        users = db.query(models.User).all()
        print(f"Total users in public: {len(users)}")
        for u in users:
            print(f"ID={u.id}, Email={u.email}, Role={u.role}, CompanyName={u.company_name}")
    finally:
        db.close()

if __name__ == "__main__":
    inspect_users()
