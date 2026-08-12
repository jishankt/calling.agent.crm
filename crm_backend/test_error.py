import traceback
from fastapi.testclient import TestClient
from app.main import app
from app.auth import get_current_user

def override_get_current_user():
    return {"email": "test@example.com", "role": "admin", "company_id": 1}

app.dependency_overrides[get_current_user] = override_get_current_user

client = TestClient(app)

payload = {
    "sales_person_name": "Test Person",
    "parent_sales_person_name": None,
    "targets": [],
    "monthly_targets": [],
    "quarterly_targets": []
}

try:
    response = client.post("/api/sales-persons/", json=payload)
    print("Status code:", response.status_code)
    print("Response text:", response.text)
except Exception as e:
    traceback.print_exc()

