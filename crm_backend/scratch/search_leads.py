import sys
sys.stdout.reconfigure(encoding='utf-8')

with open(r"c:\Users\Fujitsu\react\New folder\KyleCrm\crm_frontend\src\components\lead\CreateLeadModal.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "custom" in line.lower() or "layout" in line.lower():
        print(f"Line {i+1}: {line.strip()}")
