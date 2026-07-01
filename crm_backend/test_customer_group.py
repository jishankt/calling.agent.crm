import json
import urllib.request
from jose import jwt

SECRET_KEY = "your-secret-key-keep-it-hidden"
payload = {
    "user_id": 1,
    "role": "admin",
    "company_name": "Test Company",
    "email": "test@test.com"
}
token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")

data = json.dumps({
    "group_name": "Test Group 1234",
    "parent_group_id": None,
    "is_group": False,
    "credit_limits": []
}).encode('utf-8')

req = urllib.request.Request(
    "http://127.0.0.1:8000/api/customer-groups",
    data=data,
    headers={
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    },
    method="POST"
)

try:
    with urllib.request.urlopen(req) as f:
        print(f.status)
        print(f.read().decode('utf-8'))
except Exception as e:
    print(e)
