import httpx
import json

payload = {
    "sales_person_name": "Test Person",
    "parent_sales_person_name": None,
    "targets": [],
    "monthly_targets": [],
    "quarterly_targets": []
}

response = httpx.post("http://localhost:8000/api/sales-persons/", json=payload, headers={"Authorization": "Bearer TEST"})
print(response.status_code)
print(response.text)
