import re

with open(r'crm-test\crm_frontend\src\components\item\ItemModal.jsx', 'r', encoding='utf-8') as f:
    text = f.read()

# Find all <CustomFormField ... fieldname="X" ... section="Y" ...>
cf_regex = re.compile(r'<CustomFormField[\s\S]*?fieldname="([^"]+)"[\s\S]*?section="([^"]+)"([\s\S]*?)</CustomFormField>')

sections = {}
for m in cf_regex.finditer(text):
    fn = m.group(1)
    sec = m.group(2)
    body = m.group(3)
    # find label
    lbl = fn.replace("_", " ").title()
    m_lbl = re.search(r'<label[^>]*>\{?getFieldProperty\([^)]+\)\.label\s*\|\|\s*"([^"]+)"', body)
    if not m_lbl:
        m_lbl = re.search(r'label="([^"]+)"', m.group(0)[:150])
    if not m_lbl:
        m_lbl = re.search(r'<label[^>]*>([^<]+)', body)
    if m_lbl:
        lbl = m_lbl.group(1).replace("{", "").replace("}", "").strip()
    
    req = 'isFieldRequired' in body or 'required' in body
    ftype = "Data"
    if 'type="checkbox"' in body or 'type=\'checkbox\'' in body:
        ftype = "Check"
    elif 'type="number"' in body:
        ftype = "Float"
    elif '<select' in body:
        ftype = "Select"
    elif 'textarea' in body:
        ftype = "Text"
    elif 'type="date"' in body:
        ftype = "Date"
    
    if sec not in sections:
        sections[sec] = []
    # Avoid duplicate in same section
    if not any(f['fieldname'] == fn for f in sections[sec]):
        sections[sec].append({
            "fieldname": fn,
            "label": lbl,
            "fieldtype": ftype,
            "required": req,
            "read_only": False,
            "is_custom": False
        })

print(f"Total sections: {len(sections)}")
for s, flds in sections.items():
    print(f"\n[{s}] ({len(flds)} fields):")
    for f in flds:
        print(f"  {f['fieldname']}: {f['label']} ({f['fieldtype']}) req={f['required']}")

