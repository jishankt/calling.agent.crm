const fs = require('fs');
const filePath = 'c:/Users/Fujitsu/react/New folder/KyleCrm/crm_frontend/src/components/lead/LeadScreen.jsx';
let content = fs.readFileSync(filePath, 'utf-8');

// 1. Fix Country Navigation
content = content.replace('session_storage_logic();', `sessionStorage.setItem('returnToLeadScreen', 'true');
      sessionStorage.setItem('activeTab', activeTab);
      sessionStorage.setItem('leadFormData', JSON.stringify(form));
      sessionStorage.setItem('leadId', id);`);

// 2. Gender Salutation Logic
const handleChangeTarget = `  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };`;
const handleChangeRepl = `  const handleChange = (field, value) => {
    setForm(prev => {
      const newForm = { ...prev, [field]: value };
      if (field === 'gender') {
        if (value && value.toLowerCase() === 'female') newForm.salutation = 'Miss';
        else if (value && value.toLowerCase() === 'male') newForm.salutation = 'Mr';
      }
      return newForm;
    });
    setIsDirty(true);
  };`;
content = content.replace(handleChangeTarget, handleChangeRepl);

// 3. Remove canNavigate from Gender
content = content.replace(
  /entityName="Gender"([\s\S]*?)onNavigateToDetail=\{handleNavigateToGender\}\s*canNavigate=\{true\}/g,
  'entityName="Gender"\n                            canNavigate={false}'
);

// 4. Remove canNavigate from Salutation
content = content.replace(
  /entityName="Salutation"([\s\S]*?)onNavigateToDetail=\{handleNavigateToSalutation\}\s*canNavigate=\{true\}/g,
  'entityName="Salutation"\n                            canNavigate={false}'
);

// 5. CSS Changes
const oldCss = `  .form-content {
    padding: 32px 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  /* ── Section ── */
  .form-section-card {
    background: white;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-color);
    box-shadow: var(--shadow-sm);
    /* removed overflow: hidden to allow dropdowns to be visible */
    position: relative;
  }

  .section-header-row {
    padding: 20px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    background: #fcfcfd;
    border-bottom: 1px solid var(--border-color);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }

  .section-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--text-main);
  }

  .section-body {
    padding: 28px;
  }

  .four-col-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    align-items: end;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0; /* Ensures content doesn't break grid */
  }

  .field-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-muted);
    letter-spacing: 0.01em;
  }

  .field-input, .field-select {
    height: 44px;
    padding: 0 12px;
    border: 1.5px solid var(--border-color);
    border-radius: 10px;
    font-size: 14px;
    font-weight: 500;
    color: var(--text-main);
    background: #fff;
    transition: all 0.2s;
    width: 100%;
  }
  .field-input:focus, .field-select:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
    outline: none;
  }`;

const newCss = `  .form-sections-container {
    width: 100%; max-width: 100%; margin: 0 auto; column-count: 2; column-gap: 24px;
    padding: 24px;
  }

  .form-section-card {
    background: #ffffff; border-radius: 12px; border: 1px solid #eef0f6;
    padding: 24px 32px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
    margin-bottom: 24px; break-inside: avoid; display: inline-block; width: 100%;
  }

  .section-title-wrapper {
    display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;
  }

  .section-title-left { display: flex; align-items: center; gap: 12px; }

  .step-number {
    width: 24px; height: 24px; border-radius: 50%; background: #00875a; color: white;
    display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700;
  }

  .section-title-wrapper h3 {
    font-family: 'Outfit', sans-serif; font-size: 15px; font-weight: 700; color: #1e293b; margin: 0;
  }

  .section-icon-right { color: #cbd5e1; font-size: 16px; }

  .four-col-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px 24px; }

  .form-group { display: flex; flex-direction: column; gap: 6px; }

  .field-label {
    font-size: 11px; font-weight: 700; color: #64748b; letter-spacing: 0.5px;
    text-transform: uppercase; display: flex; align-items: center; margin: 0;
  }

  .required-star { color: #ef4444; margin-left: 4px; font-size: 14px; }

  .field-input, .field-select, .searchable-input {
    height: 44px; padding: 0 16px; border: 1px solid #e2e8f0; border-radius: 8px;
    font-size: 14px; font-weight: 500; color: #1e293b; background: #ffffff;
    transition: 0.2s; outline: none; width: 100%; box-shadow: 0 1px 2px rgba(0,0,0,0.01);
  }

  .field-input:focus, .field-select:focus, .searchable-input:focus {
    border-color: #00875a; box-shadow: 0 0 0 3px rgba(0, 135, 90, 0.1);
  }
  .field-input::placeholder { color: #94a3b8; }`;
  
content = content.replace(oldCss, newCss);

// 6. Change <div className="form-content"> to form-sections-container
content = content.replace('<div className="form-content">', '<div className="form-sections-container">');

// 7. HTML Replacements for Sections
const sections = [
  { id: 'main', label: 'Main Information', num: '1', icon: '✨', orig: 'Main Information' },
  { id: 'contact', label: 'Contact Information', num: '2', icon: '📞', orig: 'Contact Info' },
  { id: 'organization', label: 'Organization', num: '3', icon: '🏢', orig: 'Organization' },
  { id: 'address', label: 'Address & Contacts', num: '4', icon: '📍', orig: 'Address & Contacts' },
  { id: 'qualification', label: 'Qualification', num: '5', icon: '✅', orig: 'Qualification' },
  { id: 'additional', label: 'Additional Information', num: '6', icon: '➕', orig: 'Additional Info' }
];

sections.forEach(sec => {
  const regexHeader = new RegExp(
    '<div className="section-header-row" onClick=\\{\\(\\) => toggleSection\\(\\'' + sec.id + '\\'\\)\\}>[\\s\\S]*?<span className=\\{.*\\}><ChevronDown /><\\/span>\\s*<\\/div>\\s*\\{\\!collapsed\\.' + sec.id + ' && \\(\\s*<div className="section-body">\\s*<div className="four-col-grid">\\s*'
  );
  content = content.replace(regexHeader, 
    '<div className="section-title-wrapper">\\n' +
    '                    <div className="section-title-left">\\n' +
    '                      <div className="step-number">' + sec.num + '</div>\\n' +
    '                      <h3>' + sec.label + '</h3>\\n' +
    '                    </div>\\n' +
    '                    <div className="section-icon-right">' + sec.icon + '</div>\\n' +
    '                  </div>\\n' +
    '                  <div className="four-col-grid">\\n');
});

// For Extra custom sections loop:
const extraSectionRegex = /<div className="section-header-row" onClick=\{\(\) => toggleSection\(sectionName\)\}>[\s\S]*?<span className=\{.*\}><ChevronDown \/><\/span>\s*<\/div>\s*\{\!collapsed\[sectionName\] && \(\s*<div className="section-body">\s*<div className="four-col-grid">\s*/;
content = content.replace(extraSectionRegex, 
  '<div className="section-title-wrapper">\\n' +
  '                        <div className="section-title-left">\\n' +
  '                          <div className="step-number">+</div>\\n' +
  '                          <h3>{sectionName}</h3>\\n' +
  '                        </div>\\n' +
  '                        <div className="section-icon-right">📂</div>\\n' +
  '                      </div>\\n' +
  '                      <div className="four-col-grid">\\n');

// 8. Remove the trailing `</div>\n )}` at the end of every section-body
content = content.replace(/<\/div>\s*<\/div>\s*\)\}\s*<\/div>/g, '</div>\\n                </div>');

fs.writeFileSync(filePath, content, 'utf-8');
console.log('Done modifying LeadScreen.jsx');
