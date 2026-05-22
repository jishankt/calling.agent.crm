import os

backend_dir = r"c:\Users\Fujitsu\react\New folder\KyleCrm\crm_backend"
for root, dirs, files in os.walk(backend_dir):
    for file in files:
        if file.endswith(".py"):
            path = os.path.join(root, file)
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            if "CREATE TABLE" in content and "customer" in content.lower():
                print(f"File: {path} | Contains CREATE TABLE for customers/etc.")
