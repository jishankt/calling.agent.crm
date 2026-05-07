path = 'c:/Users/Fujitsu/react/New folder/KyleCrm/crm_frontend/src/components/lead/LeadScreen.jsx'
with open(path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

print(f"Total lines: {len(lines)}")
for idx, line in enumerate(lines):
    if 'meta-row' in line or 'Assigned To' in line or 'Tags' in line or 'sidebar' in line.lower():
        print(f"Line {idx+1}: {line.strip()}")
