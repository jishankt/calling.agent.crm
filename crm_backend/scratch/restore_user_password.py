import sys
import os

# Add parent directory to path so we can import app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app import models

def restore_password():
    if not os.path.exists("scratch/old_hash.txt"):
        print("Old hash file not found, nothing to restore.")
        return
        
    with open("scratch/old_hash.txt", "r") as f:
        old_hash = f.read().strip()
        
    db = SessionLocal()
    user = db.query(models.User).filter(models.User.email == "jlkshmikv@gmail.com").first()
    if not user:
        print("User not found!")
        return
        
    user.hashed_password = old_hash
    db.commit()
    print(f"Restored user password hash to: {old_hash}")
    db.close()
    
    # clean up
    try:
        os.remove("scratch/old_hash.txt")
        print("Cleaned up old_hash.txt")
    except Exception as e:
        print("Error deleting old_hash.txt:", e)

if __name__ == "__main__":
    restore_password()
