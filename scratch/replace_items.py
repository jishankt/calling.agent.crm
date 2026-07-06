import sys

file_path = "/home/kyle/Desktop/CRM/New folder (1)/New folder/KyleCrm/crm_frontend/src/components/quotation/CreateQuotation.jsx"

with open(file_path, "r") as f:
    lines = f.readlines()

# We know that line 1603 is the comment {/* Items Table */}
# Let's search for it just to be safe.
start_idx = -1
end_idx = -1
for i, line in enumerate(lines):
    if "{/* Items Table */}" in line:
        start_idx = i
        break

if start_idx != -1:
    for i in range(start_idx, len(lines)):
        if "{/* Taxes and Charges Section */}" in lines[i]:
            end_idx = i
            break

if start_idx != -1 and end_idx != -1:
    new_block = """                  {/* Items Table */}
                  <ItemTable 
                    items={items} 
                    setItems={setItems} 
                    onCreateNewItem={(index) => {
                      setPendingItemRowIndex(index);
                      setShowItemModal(true);
                    }}
                  />
"""
    # Replace the chunk
    new_lines = lines[:start_idx] + [new_block] + lines[end_idx:]
    with open(file_path, "w") as f:
        f.writelines(new_lines)
    print("Success")
else:
    print(f"Could not find markers. start: {start_idx}, end: {end_idx}")
