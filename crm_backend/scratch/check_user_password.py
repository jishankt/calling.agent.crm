import sys
import os

# Add parent directory to path so we can import app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app import models

def check_user():
    db = SessionLocal()
    user = db.query(models.User).filter(models.User.email == "jlkshmikv@gmail.com").first()
    if not user:
        print("User not found!")
        return
    print("User Email:", user.email)
    print("User Hashed Password:", user.hashed_password)
    print("User Temp Password:", user.temp_password)
    print("User Role:", user.role)
    db.close()

if __name__ == "__main__":
    check_user()
