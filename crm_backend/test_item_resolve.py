import sys
import os

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.services.customisation_service import find_sqlalchemy_model, extract_standard_fields, apply_precedence_and_resolve

model = find_sqlalchemy_model("ItemMaster")
std_fields = extract_standard_fields(model)
res = apply_precedence_and_resolve(
    doctype="ItemMaster",
    standard_fields=std_fields,
    custom_fields=[],
    property_overrides={},
    saved_layout=None
)
print("Sections count:", len(res.get("sections", [])))
for s in res.get("sections", []):
    print(f"  Sec: {s.get('key')} | {s.get('label')} | {len(s.get('fields', []))} fields")

