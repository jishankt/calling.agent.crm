import sys
import os
import urllib.request
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.auth import create_access_token

token = create_access_token(data={"sub": "admin@example.com", "role": "superadmin", "user_id": 1, "company_name": "Test"})
req = urllib.request.Request("http://localhost:8000/api/companies?limit=500", headers={"Authorization": f"Bearer {token}"})
try:
    with urllib.request.urlopen(req) as response:
        print("Status Code:", response.getcode())
        print("Response Body:", response.read().decode())
except urllib.error.HTTPError as e:
    print("Status Code:", e.code)
    print("Response Body:", e.read().decode())
