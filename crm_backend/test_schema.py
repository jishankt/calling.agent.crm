import json
from pydantic import ValidationError
from app.schemas import QuotationCreate

with open("test_quotation_payload.json", "r") as f:
    data = json.load(f)

try:
    qc = QuotationCreate(**data)
    print("Valid!")
except ValidationError as e:
    print(e.json())
