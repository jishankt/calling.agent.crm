import re, json

with open(r'crm-test\crm_frontend\src\components\item\ItemModal.jsx', 'r', encoding='utf-8') as f:
    text = f.read()

# Find all sections with data-section
sec_regex = re.compile(r'data-section="([^"]+)"[\s\S]*?data-section-label="([^"]+)"(?:[\s\S]*?data-section-columns="(\d+)")?([\s\S]*?)(?=(?:data-section=|<CustomizeFormModal|$))')
matches = sec_regex.findall(text)

results = []
for sec_key, sec_label, sec_cols, sec_body in matches:
    if "custom_section" in sec_key or "{cSec" in sec_key or "{sec" in sec_key or sec_key == 'variants':
        continue
    fields = []
    cf_regex = re.compile(r'<CustomFormField[\s\S]*?fieldname="([^"]+)"[\s\S]*?label="([^"]+)"([\s\S]*?)/>|<CustomFormField[\s\S]*?fieldname="([^"]+)"[\s\S]*?label="([^"]+)"([\s\S]*?)>([\s\S]*?)</CustomFormField>')
    for m in cf_regex.finditer(sec_body):
        fn = m.group(1) or m.group(4)
        lbl = m.group(2) or m.group(5)
        rest = (m.group(3) or "") + (m.group(6) or "") + (m.group(7) or "")
        req = 'required' in rest
        ftype = "Data"
        if "type=\"checkbox\"" in rest or "type='checkbox'" in rest or "Check" in rest:
            ftype = "Check"
        elif "type=\"date\"" in rest or "type='date'" in rest:
            ftype = "Date"
        elif "type=\"number\"" in rest or "type='number'" in rest:
            ftype = "Float"
        elif "<select" in rest or "options=" in rest:
            ftype = "Select"
        elif "textarea" in rest.lower():
            ftype = "Text"
        
        fields.append({
            "fieldname": fn,
            "label": lbl,
            "fieldtype": ftype,
            "required": req,
            "read_only": False,
            "is_custom": False
        })
    results.append({
        "key": sec_key,
        "label": sec_label,
        "columns": int(sec_cols) if sec_cols else 2,
        "fields": fields
    })

print(f"Total sections found: {len(results)}")
for r in results:
    print(f"[{r['key']}] {r['label']}: {len(r['fields'])} fields")

