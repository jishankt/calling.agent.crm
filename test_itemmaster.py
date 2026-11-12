import sys
sys.path.insert(0, r'c:\Users\tharu\OneDrive\Desktop\CRM 37\crm-test\crm_backend')
from app.services.customisation_service import apply_precedence_and_resolve

res = apply_precedence_and_resolve(
    doctype="ItemMaster",
    standard_fields=[],
    custom_fields=[],
    property_overrides={},
    saved_layout=None
)

sections = res.get("sections", [])
print(f"Total resolved sections for ItemMaster: {len(sections)}")
for s in sections:
    print(f"  [{s.get('key')}] {s.get('label')} - {len(s.get('fields', []))} fields")

