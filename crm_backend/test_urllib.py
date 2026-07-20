import urllib.request
import json
import os

token = ""
if os.path.exists("token.txt"):
    with open("token.txt") as f:
        token = f.read().strip()

req = urllib.request.Request("http://localhost:8000/api/addresses?limit=500")
if token:
    req.add_header("Authorization", f"Bearer {token}")

try:
    with urllib.request.urlopen(req) as response:
        data = json.loads(response.read().decode())
        for a in data:
            if 'Nived' in a.get('address_title', ''):
                print("Address:", a.get('address_title'), a.get('id'))
                print("Links:", a.get('links', []))
except Exception as e:
    print(e)
