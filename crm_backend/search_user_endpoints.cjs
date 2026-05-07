const fs = require('fs');
const content = fs.readFileSync('c:/Users/Fujitsu/react/New folder/KyleCrm/crm_backend/app/main.py', 'utf-8');
const lines = content.split('\n');
let insideEndpoint = 0;
lines.forEach((line, idx) => {
  if (line.includes('/create-user') || line.includes('/api/users/')) {
    insideEndpoint = 15;
  }
  if (insideEndpoint > 0) {
    console.log(`${idx + 1}: ${line}`);
    insideEndpoint--;
  }
});
