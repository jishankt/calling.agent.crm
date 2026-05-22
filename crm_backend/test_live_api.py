import sys
import urllib.request
import json

# Setup path so we can import from app
sys.path.append(".")

from app.auth import create_access_token

# Generate a token for user 42
token = create_access_token(
    data={
        "sub": "jlkshmikv@gmail.com",
        "user_id": 42,
        "role": "Administrator",
        "company_name": "Kyle"
    }
)

print(f"Generated token: {token}")

url = "http://127.0.0.1:8000/api/users/42/change-password"
payload = json.dumps({"new_password": "jaya@123"}).encode("utf-8")

req = urllib.request.Request(
    url,
    data=payload,
    headers={
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    },
    method="POST"
)

try:
    with urllib.request.urlopen(req) as response:
        status_code = response.getcode()
        body = response.read().decode("utf-8")
        print(f"Status Code: {status_code}")
        print(f"Response: {body}")
except Exception as e:
    print(f"Failed to send request to server: {e}")
