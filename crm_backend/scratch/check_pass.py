from app.database import SessionLocal
from app.models import User
from sqlalchemy import text

db = SessionLocal()
try:
    # 1. In public schema
    db.execute(text("SET search_path TO public"))
    user_public = db.query(User).filter(User.email == "jlkshmikv@gmail.com").first()
    print("PUBLIC SCHEMA:")
    if user_public:
        print(f"  ID: {user_public.id}")
        print(f"  Email: {user_public.email}")
        print(f"  Hashed Password: {user_public.hashed_password}")
        print(f"  Temp Password (OTP): {user_public.temp_password}")
    else:
        print("  User not found in public schema")

    # 2. In tenant schema (comp_49)
    db.execute(text("SET search_path TO comp_49"))
    user_tenant = db.query(User).filter(User.email == "jlkshmikv@gmail.com").first()
    print("\nTENANT SCHEMA (comp_49):")
    if user_tenant:
        print(f"  ID: {user_tenant.id}")
        print(f"  Email: {user_tenant.email}")
        print(f"  Hashed Password: {user_tenant.hashed_password}")
        print(f"  Temp Password (OTP): {user_tenant.temp_password}")
    else:
        print("  User not found in comp_49 schema")

finally:
    db.close()
