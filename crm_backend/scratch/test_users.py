import os
import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.database import SessionLocal
from app.models import User
db = SessionLocal()
for u in db.query(User).all():
    print(u.email, u.role, u.roles)
