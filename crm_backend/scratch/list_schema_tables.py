with open(r"c:\Users\Fujitsu\react\New folder\KyleCrm\crm_backend\app\api\auth.py", "r", encoding="utf-8") as f:
    content = f.read()

# Search for CREATE TABLE statements
import re
matches = re.findall(r"CREATE TABLE IF NOT EXISTS {schema_name}\.(\w+)", content)
print("Tables created in schema:")
for m in set(matches):
    print(f"  - {m}")
