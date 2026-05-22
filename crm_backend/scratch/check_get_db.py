import os

api_dir = r"c:\Users\Fujitsu\react\New folder\KyleCrm\crm_backend\app\api"
files = [f for f in os.listdir(api_dir) if f.endswith(".py")]

for f in files:
    path = os.path.join(api_dir, f)
    with open(path, "r", encoding="utf-8", errors="ignore") as file:
        content = file.read()
    has_get_db = "get_db" in content
    print(f"File: {f} | Has get_db: {has_get_db}")
