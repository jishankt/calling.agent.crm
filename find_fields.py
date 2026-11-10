with open(r'crm-test\crm_frontend\src\components\item\ItemModal.jsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if 'name="selling_price"' in line or 'name="purchase_price"' in line or 'name="item_code"' in line:
        print(f"Line {i+1}: {line.strip()}")
        for k in range(max(0, i-5), min(len(lines), i+6)):
            print(f"  {k+1}: {lines[k].rstrip()}")

