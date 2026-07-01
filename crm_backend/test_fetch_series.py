import urllib.request
import json
import urllib.parse

req = urllib.request.Request(
    f"http://127.0.0.1:8000/api/naming-series-setup/{urllib.parse.quote('Sales Order')}",
    headers={"Content-Type": "application/json"}
)
res = urllib.request.urlopen(req)
print(res.read().decode('utf-8'))
