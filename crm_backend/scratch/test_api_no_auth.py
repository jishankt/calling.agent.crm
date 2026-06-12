import urllib.request
req = urllib.request.Request("http://localhost:8000/api/companies?limit=500")
try:
    with urllib.request.urlopen(req) as response:
        print("Status Code:", response.getcode())
except urllib.error.HTTPError as e:
    print("Status Code:", e.code)
    print("Response Body:", e.read().decode())
