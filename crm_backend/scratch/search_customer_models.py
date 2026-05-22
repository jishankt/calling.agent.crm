with open(r"c:\Users\Fujitsu\react\New folder\KyleCrm\crm_backend\app\models.py", "r", encoding="utf-8") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "class Customer" in line or "tablename" in line.lower() and "customer" in line.lower():
        print(f"Line {i+1}: {line.strip()}")
