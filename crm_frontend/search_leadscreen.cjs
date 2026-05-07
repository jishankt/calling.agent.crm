const fs = require('fs');
const content = fs.readFileSync('c:/Users/Fujitsu/react/New folder/KyleCrm/crm_frontend/src/components/lead/LeadScreen.jsx', 'utf-8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('handleChange') || line.includes('function') || line.includes('const [form')) {
    if (line.includes('handleChange') || line.includes('const [form')) {
      console.log(`${idx + 1}: ${line.trim()}`);
    }
  }
});
