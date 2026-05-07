const fs = require('fs');
const content = fs.readFileSync('c:/Users/Fujitsu/react/New folder/KyleCrm/crm_frontend/src/components/lead/CreateLeadModal_original.jsx', 'utf-8');
console.log("Contains <form:", content.includes('<form'));
console.log("Contains onSubmit={handleSubmit}:", content.includes('onSubmit={handleSubmit}'));
console.log("Contains handleSubmit:", content.includes('handleSubmit'));
console.log("Contains modal-body:", content.includes('modal-body'));
