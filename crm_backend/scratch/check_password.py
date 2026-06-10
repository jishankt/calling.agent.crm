from app.database import SessionLocal, text
from app.api.auth import verify_password

def check():
    db = SessionLocal()
    try:
        db.execute(text("SET search_path TO public"))
        user = db.execute(text("SELECT email, hashed_password FROM users WHERE email = 'admin@example.com'")).first()
        if user:
            print("Found user:", user[0])
            for pw in ["admin", "admin123", "password", "1234", "123456", "admin@123", "1234@5678"]:
                if verify_password(pw, user[1]):
                    print(f"Password for {user[0]} is: {pw}")
                    return
            print("Could not match password.")
    finally:
        db.close()

if __name__ == "__main__":
    check()
