import re

with open(r"c:\Users\Fujitsu\react\New folder\KyleCrm\crm_backend\app\models.py", "r", encoding="utf-8") as f:
    models_content = f.read()

with open(r"c:\Users\Fujitsu\react\New folder\KyleCrm\crm_backend\app\api\auth.py", "r", encoding="utf-8") as f:
    auth_content = f.read()

# Find all __tablename__ inside models.py
tablenames = re.findall(r'__tablename__\s*=\s*"([^"]+)"', models_content)
tablenames += re.findall(r"__tablename__\s*=\s*'([^']+)'", models_content)

# Find all CREATE TABLE inside setup_tenant_database
created_tables = re.findall(r"CREATE TABLE IF NOT EXISTS {schema_name}\.(\w+)", auth_content)

print(f"All tables in models.py ({len(tablenames)}):")
print(sorted(list(set(tablenames))))

print(f"\nTables created in tenant schema ({len(created_tables)}):")
print(sorted(list(set(created_tables))))

missing = set(tablenames) - set(created_tables)
print(f"\nMissing tables from tenant schema ({len(missing)}):")
print(sorted(list(missing)))
