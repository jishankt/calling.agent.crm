import sys
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

try:
    print("Hashing password...")
    hash_value = pwd_context.hash("defaultPassword123")
    print(f"Success: {hash_value}")
except Exception as e:
    print(f"Exception: {type(e).__name__}: {str(e)}")
