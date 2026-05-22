import urllib.request
import urllib.parse
import json

url = "http://127.0.0.1:8000/api/login"
data = urllib.parse.urlencode({
    "username": "jlkshmikv@gmail.com",
    "password": "jaya@123"
}).encode("utf-8")

req = urllib.request.Request(
    url,
    data=data,
    headers={
        "Content-Type": "application/x-www-form-urlencoded"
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
    print(f"Failed to log in: {e}")
