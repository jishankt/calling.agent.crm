import requests

login_data = {"username": "admin", "password": "password"} # assuming default
r = requests.post("http://localhost:8000/api/login", data=login_data)
if r.status_code != 200:
    print("Login failed:", r.text)
    exit(1)

token = r.json()["access_token"]
headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}

payload = {
  "sales_person_name": "Test Sales Person XYZ",
  "employee_id": None,
  "parent_sales_person_name": None,
  "cost_centre": None,
  "commission_rate": "10",
  "is_group": False,
  "enabled": True,
  "user_id": None,
  "targets": [],
  "monthly_targets": [],
  "quarterly_targets": []
}

r2 = requests.post("http://localhost:8000/api/sales-persons/", headers=headers, json=payload)
print("Status Code:", r2.status_code)
print("Response:", r2.text)
