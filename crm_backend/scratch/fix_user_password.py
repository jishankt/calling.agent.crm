from app.database import SessionLocal
from app.models import User
from app.auth import get_password_hash
from sqlalchemy import text

hashed = get_password_hash("admin@123")
print(f"Setting hash to: {hashed}")

# 1. Update in public schema
db_pub = SessionLocal()
try:
    db_pub.execute(text("SET search_path TO public"))
    u_pub = db_pub.query(User).filter(User.email == "jlkshmikv@gmail.com").first()
    if u_pub:
        u_pub.hashed_password = hashed
        db_pub.commit()
        print(f"Successfully updated public schema user ID {u_pub.id} to new hash.")
    else:
        print("User not found in public schema.")
finally:
    db_pub.close()

# 2. Update in comp_49 schema
db_49 = SessionLocal()
try:
    db_49.execute(text("SET search_path TO comp_49"))
    u_tenant = db_49.query(User).filter(User.email == "jlkshmikv@gmail.com").first()
    if u_tenant:
        u_tenant.hashed_password = hashed
        db_49.commit()
        print(f"Successfully updated comp_49 schema user ID {u_tenant.id} to new hash.")
    else:
        print("User not found in comp_49 schema.")
finally:
    db_49.close()

# 3. Update in comp_48 schema
db_48 = SessionLocal()
try:
    db_48.execute(text("SET search_path TO comp_48"))
    u_tenant_48 = db_48.query(User).filter(User.email == "jlkshmikv@gmail.com").first()
    if u_tenant_48:
        u_tenant_48.hashed_password = hashed
        db_48.commit()
        print(f"Successfully updated comp_48 schema user ID {u_tenant_48.id} to new hash.")
    else:
        print("User not found in comp_48 schema.")
finally:
    db_48.close()

print("All updates completed successfully!")
