import os
import urllib.request
import json
from jose import jwt

# Assume standard SECRET_KEY from main or utils
SECRET_KEY = "your-secret-key"
try:
    with open("app/auth.py") as f:
        for line in f:
            if "SECRET_KEY =" in line:
                SECRET_KEY = line.split("=")[1].strip().strip('"').strip("'")
except:
    pass

payload = {
    "user_id": 1,
    "role": "super_admin",
    "email": "test@admin.com",
    "company_name": "Test Company"
}
token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")

req = urllib.request.Request(
    "http://127.0.0.1:8000/api/customers",
    headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
)

try:
    res = urllib.request.urlopen(req)
    print("Status:", res.status)
    # print(res.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code, e.reason)
    print(e.read().decode('utf-8'))
except Exception as e:
    print(e)
