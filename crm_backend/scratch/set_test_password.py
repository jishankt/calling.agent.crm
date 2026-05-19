import sys
import os

# Add parent directory to path so we can import app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app import models
from app.auth import get_password_hash

def change_password():
    db = SessionLocal()
    user = db.query(models.User).filter(models.User.email == "jlkshmikv@gmail.com").first()
    if not user:
        print("User not found!")
        return
    
    # Save the old hash
    with open("scratch/old_hash.txt", "w") as f:
        f.write(user.hashed_password)
        
    print(f"Saved old hash: {user.hashed_password}")
    
    # Generate new hash
    new_hash = get_password_hash("admin123")
    user.hashed_password = new_hash
    db.commit()
    print(f"Updated user password to 'admin123' with hash: {new_hash}")
    db.close()

if __name__ == "__main__":
    change_password()
