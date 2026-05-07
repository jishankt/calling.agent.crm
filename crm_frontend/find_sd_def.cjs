const fs = require('fs');
const content = fs.readFileSync('c:/Users/Fujitsu/react/New folder/KyleCrm/crm_frontend/src/components/lead/CreateLeadModal.jsx', 'utf-8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('function SearchableDropdown') || line.includes('const SearchableDropdown') || (line.includes('navigate') && idx < 500)) {
    console.log(`${idx + 1}: ${line.trim()}`);
  }
});
