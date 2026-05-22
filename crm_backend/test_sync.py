import sys
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# Setup path so we can import from app
sys.path.append(".")

from app.database import SessionLocal, engine
from app.models import User
from app.api.users import sync_user_to_master
from app.auth import get_password_hash

# Fetch user from comp_42
db = SessionLocal()
try:
    db.execute(text("SET search_path TO comp_42, public"))
    user = db.query(User).filter(User.id == 42).first()
    print(f"Loaded tenant user: {user.email}, hashed_pwd: {user.hashed_password}")
    
    # We want to change the password and sync
    user.hashed_password = get_password_hash("jaya@123")
    db.commit()
    db.refresh(user)
    print(f"Updated tenant user password to: {user.hashed_password}")
    
    # Call sync_user_to_master
    print("Calling sync_user_to_master...")
    sync_user_to_master(user, action="update")
    
    # Check if public user was updated
    db2 = SessionLocal()
    db2.execute(text("SET search_path TO public"))
    public_user = db2.query(User).filter(User.id == 42).first()
    print(f"Public user: {public_user.email}, hashed_pwd: {public_user.hashed_password}")
    
except Exception as e:
    print(f"Error during test: {e}")
finally:
    db.close()
