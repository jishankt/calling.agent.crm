with open(r"c:\Users\Fujitsu\react\New folder\KyleCrm\crm_backend\app\api\users.py", "r", encoding="utf-8") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "@router" in line or "def " in line:
        print(f"Line {i+1}: {line.strip()}")
