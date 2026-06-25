import re

with open('src/components/opportunity/CreateOpportunityPage.jsx', 'r') as f:
    content = f.read()

# Fix the escaped quotes
content = content.replace(r"\'", "'")

with open('src/components/opportunity/CreateOpportunityPage.jsx', 'w') as f:
    f.write(content)

