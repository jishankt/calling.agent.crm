const fs = require('fs');
const path = 'c:/Users/Fujitsu/react/New folder/KyleCrm/crm_frontend/src/components/lead/LeadScreen.jsx';
let content = fs.readFileSync(path, 'utf-8');

// 1. Replace renderFieldContainer
const rfcSignature = 'const renderFieldContainer = (field) => {';
const rfcStartIdx = content.indexOf(rfcSignature);
if (rfcStartIdx === -1) {
  console.error("renderFieldContainer function signature not found!");
  process.exit(1);
}
const rfcClosingIdx = content.indexOf('};', rfcStartIdx);
if (rfcClosingIdx === -1) {
  console.error("renderFieldContainer closing brace not found!");
  process.exit(1);
}

const rfcReplacement = `const renderFieldContainer = (field, sectionIdx, fieldIdx) => {
    const isEditingThisLabel = editingLabelField && editingLabelField.sectionIdx === sectionIdx && editingLabelField.fieldIdx === fieldIdx;

    return (
      <div
        key={field.fieldname}
        draggable={isCustomizeMode}
        onDragStart={(e) => handleDragStart(e, sectionIdx, fieldIdx)}
        onDragOver={(e) => handleDragOver(e, sectionIdx, fieldIdx)}
        onDrop={(e) => handleDrop(e, sectionIdx, fieldIdx)}
        style={{
          border: isCustomizeMode ? "1.5px dashed #4263eb" : "none",
          padding: isCustomizeMode ? "8px" : "0",
          borderRadius: "8px",
          position: "relative",
          background: isCustomizeMode ? "#f8f9fa" : "transparent",
          gridColumn: (field.fieldname === "addressLine1" || field.fieldname === "addressLine2") ? "span 4" : "span 1",
          cursor: isCustomizeMode ? "grab" : "default"
        }}
      >
        {isCustomizeMode && (
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "6px",
            borderBottom: "1px solid #dee2e6",
            paddingBottom: "4px"
          }}>
            <span style={{ fontSize: "10px", fontWeight: 600, color: "#868e96" }}>
              {field.is_custom ? "Custom Field" : "Core Field"}
            </span>
            <div style={{ display: "flex", gap: "6px" }}>
              {isEditingThisLabel ? (
                <button
                  type="button"
                  onClick={saveLabelEdit}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                >
                  ✅
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => startEditingLabel(sectionIdx, fieldIdx, field.label)}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                  title="Rename field label"
                >
                  ✏️
                </button>
              )}
              {field.is_custom && (
                <button
                  type="button"
                  onClick={async (e) => {
                    e.stopPropagation();
                    if (window.confirm(\`Are you sure you want to delete custom field "\${field.label}"? This will delete all saved data for this field.\`)) {
                      const token = localStorage.getItem('access_token');
                      const cfRecord = customFields.find(cf => cf.fieldname === field.fieldname);
                      if (cfRecord && cfRecord.id) {
                        const res = await fetch(\`\${API_BASE_URL}/custom-fields/\${cfRecord.id}\`, {
                          method: "DELETE",
                          headers: { 'Authorization': 'Bearer ' + token }
                        });
                        if (res.ok) {
                          const updatedLayout = getActiveLayout().map(sec => {
                            return {
                              ...sec,
                              fields: sec.fields.filter(f => f.fieldname !== field.fieldname)
                            };
                          });
                          await saveCustomLayout(updatedLayout);
                          await fetchCustomFields();
                        }
                      }
                    }
                  }}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                  title="Delete custom field"
                >
                  🗑️
                </button>
              )}
            </div>
          </div>
        )}

        {isEditingThisLabel ? (
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ fontSize: "11px", fontWeight: 600, color: "#495057", marginBottom: "4px" }}>Edit Label</label>
            <input
              type="text"
              value={tempLabelValue}
              onChange={(e) => setTempLabelValue(e.target.value)}
              onBlur={saveLabelEdit}
              onKeyDown={(e) => { if (e.key === 'Enter') saveLabelEdit(); }}
              autoFocus
              style={{
                height: "36px",
                fontSize: "13px",
                padding: "0 10px",
                border: "1.5px solid #4263eb",
                borderRadius: "8px",
                outline: "none"
              }}
            />
          </div>
        ) : (
          field.is_custom ? renderCustomField(field) : renderDefaultField(field.fieldname, field.label)
        )}
      </div>
    );
  }`;

content = content.substring(0, rfcStartIdx) + rfcReplacement + content.substring(rfcClosingIdx + 2);

// 2. Find and replace Tabs block and Details tab rendering block
const tabsBarSignature = '            {/* Tabs */}';
const tabsBarIdx = content.indexOf(tabsBarSignature);
if (tabsBarIdx === -1) {
  console.error("Tabs bar comment not found!");
  process.exit(1);
}

// Find Details rendering section start inside Details tab condition block
const detailsTabSignature = "            {activeTab === 'Details' && form && (";
const detailsTabIdx = content.indexOf(detailsTabSignature, tabsBarIdx);
if (detailsTabIdx === -1) {
  console.error("Details tab block start not found!");
  process.exit(1);
}

// Find activities tab start block (this is our target boundary!)
const activitiesTabSignature = "            {activeTab === 'Activities' && (";
const activitiesTabIdx = content.indexOf(activitiesTabSignature, detailsTabIdx);
if (activitiesTabIdx === -1) {
  console.error("Activities tab block start not found!");
  process.exit(1);
}

// Search backwards from activitiesTabIdx to find the closing parentheses of detailsTab block.
const closingParenthesesIdx = content.lastIndexOf(')', activitiesTabIdx);
if (closingParenthesesIdx === -1 || closingParenthesesIdx < detailsTabIdx) {
  console.error("Closing parentheses of Details tab block not found!");
  process.exit(1);
}

// Let's verify if the character at closingParenthesesIdx - 1 is '}'
// The ending is usually something like "            )}"
const endOfDetailsBlockIdx = closingParenthesesIdx + 1; // inclusive of ')'

const tabsAndDetailsReplacement = `            {/* Tabs */}
            <div className="tabs-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                {SECTIONS.map(s => (
                  <button key={s} className={\`tab \${activeTab === s ? 'active' : ''}\`} onClick={() => setActiveTab(s)}>{s}</button>
                ))}
              </div>
              {activeTab === 'Details' && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setIsCustomizeMode(!isCustomizeMode)}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "8px",
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: "pointer",
                      background: isCustomizeMode ? "#228be6" : "#edf2ff",
                      color: isCustomizeMode ? "#ffffff" : "#4263eb",
                      border: "1.5px solid",
                      borderColor: isCustomizeMode ? "#228be6" : "#bac8ff",
                      transition: "all 0.2s",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    <span>⚙️</span>
                    {isCustomizeMode ? "Exit Customise Mode" : "Customise Form"}
                  </button>
                  {isCustomizeMode && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (window.confirm("Are you sure you want to reset the form layout to default? This will clear custom ordering and layout changes (but won't delete custom fields).")) {
                          await saveCustomLayout(INITIAL_LAYOUT);
                        }
                      }}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                        background: "#f1f3f5",
                        color: "#495057",
                        border: "1px solid #dee2e6",
                        transition: "all 0.2s"
                      }}
                    >
                      Reset Default Layout
                    </button>
                  )}
                </div>
              )}
            </div>

            {activeTab === 'Details' && form && (
              <div className={isCustomizeMode ? "form-sections-container" : "form-content"}>
                {getActiveLayout().map((section, sectionIdx) => {
                  const collapseKey = section.label.toLowerCase().includes("main") ? "main" :
                                      section.label.toLowerCase().includes("contact") ? "contact" :
                                      section.label.toLowerCase().includes("organization") ? "organization" :
                                      section.label.toLowerCase().includes("address") ? "address" :
                                      section.label.toLowerCase().includes("qualification") ? "qualification" :
                                      section.label.toLowerCase().includes("additional") ? "additional" : section.label;
                  const isCollapsed = !isCustomizeMode && collapsed[collapseKey];

                  return (
                    <div
                      className="form-section-card"
                      key={section.key || section.label}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        if (section.fields.length === 0) {
                          handleDropOnSection(e, sectionIdx);
                        }
                      }}
                      style={isCustomizeMode ? {
                        border: "1.5px dashed #adb5bd",
                        padding: "20px",
                        background: "#f1f3f5",
                        marginBottom: "24px"
                      } : {}}
                    >
                      {isCustomizeMode ? (
                        <div className="section-title-wrapper" style={{ marginBottom: "20px" }}>
                          <div className="section-title-left">
                            <div className="step-number" style={{ background: "#adb5bd" }}>
                              {sectionIdx + 1}
                            </div>
                            <h3>{section.label}</h3>
                          </div>
                        </div>
                      ) : (
                        <div className="section-header-row" onClick={() => toggleSection(collapseKey)}>
                          <span className="section-title">{section.label}</span>
                          <span className={\`section-chevron \${!isCollapsed ? 'open' : ''}\`}><ChevronDown /></span>
                        </div>
                      )}

                      {!isCollapsed && (
                        <div className="section-body" style={{ marginTop: isCustomizeMode ? "0" : "24px" }}>
                          <div className="four-col-grid" style={{ minHeight: isCustomizeMode ? "50px" : "auto" }}>
                            {section.fields.map((field, fieldIdx) => renderFieldContainer(field, sectionIdx, fieldIdx))}
                          </div>

                          {/* Inline adding custom field in customise form mode */}
                          {isCustomizeMode && (
                            <div style={{ marginTop: "20px", borderTop: "1px dashed #dee2e6", paddingTop: "15px" }}>
                              {addingFieldToSection === section.key ? (
                                <div style={{ background: "#fff", padding: "15px", borderRadius: "8px", border: "1px solid #dee2e6" }}>
                                  <h4 style={{ fontSize: "14px", fontWeight: 600, color: "#212529", marginBottom: "12px" }}>
                                    Add Custom Field to {section.label}
                                  </h4>
                                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                                    <div>
                                      <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Field Label</label>
                                      <input
                                        type="text"
                                        value={newFieldName}
                                        onChange={(e) => setNewFieldName(e.target.value)}
                                        placeholder="e.g. Spouse Name, Alternate Phone"
                                        style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }}
                                      />
                                    </div>
                                    <div>
                                      <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Field Type</label>
                                      <select
                                        value={newFieldType}
                                        onChange={(e) => setNewFieldType(e.target.value)}
                                        style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }}
                                      >
                                        <option value="Data">Data (Text)</option>
                                        <option value="Select">Select (Dropdown)</option>
                                        <option value="Check">Check (Checkbox)</option>
                                      </select>
                                    </div>
                                  </div>

                                  {newFieldType === "Select" && (
                                    <div style={{ marginBottom: "12px" }}>
                                      <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Options (comma separated)</label>
                                      <input
                                        type="text"
                                        value={newFieldOptions}
                                        onChange={(e) => setNewFieldOptions(e.target.value)}
                                        placeholder="Option 1, Option 2, Option 3"
                                        style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }}
                                      />
                                    </div>
                                  )}

                                  <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                                    <button
                                      type="button"
                                      onClick={() => setAddingFieldToSection(null)}
                                      style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#f1f3f5", border: "1px solid #dee2e6" }}
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        if (!newFieldName.trim()) return;
                                        const token = localStorage.getItem('access_token');
                                        const slug = newFieldName.toLowerCase().replace(/[^a-z0-9]/g, "_");

                                        const payload = {
                                          doctype: "Lead",
                                          section: section.label,
                                          label: newFieldName.trim(),
                                          fieldname: slug,
                                          fieldtype: newFieldType,
                                          options: newFieldType === "Select" ? newFieldOptions : ""
                                        };

                                        const res = await fetch(\`\${API_BASE_URL}/custom-fields\`, {
                                          method: "POST",
                                          headers: {
                                            "Content-Type": "application/json",
                                            "Authorization": \`Bearer \${token}\`
                                          },
                                          body: JSON.stringify(payload)
                                        });

                                        if (res.ok) {
                                          const layout = JSON.parse(JSON.stringify(getActiveLayout()));
                                          layout[sectionIdx].fields.push({
                                            fieldname: slug,
                                            label: newFieldName.trim(),
                                            is_custom: true,
                                            fieldtype: newFieldType,
                                            options: newFieldType === "Select" ? newFieldOptions : ""
                                          });
                                          await saveCustomLayout(layout);

                                          setNewFieldName("");
                                          setNewFieldOptions("");
                                          setNewFieldType("Data");
                                          setAddingFieldToSection(null);
                                          await fetchCustomFields();
                                        }
                                      }}
                                      style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#4263eb", color: "#fff", border: "none" }}
                                    >
                                      Save Field
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div style={{ display: "flex", justifyContent: "center" }}>
                                  <button
                                    type="button"
                                    onClick={() => setAddingFieldToSection(section.key)}
                                    style={{
                                      border: "1.5px dashed #4263eb",
                                      background: "#edf2ff",
                                      color: "#4263eb",
                                      padding: "8px 16px",
                                      borderRadius: "8px",
                                      fontSize: "13px",
                                      fontWeight: 600,
                                      cursor: "pointer",
                                      transition: "all 0.2s"
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.background = "#d0ebff"; e.currentTarget.style.borderColor = "#228be6"; e.currentTarget.style.color = "#228be6"; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#4263eb"; e.currentTarget.style.color = "#4263eb"; e.currentTarget.style.background = "#edf2ff"; }}
                                  >
                                    ➕ Add Custom Field to {section.label}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}`;

const newContent = content.substring(0, tabsBarIdx) + tabsAndDetailsReplacement + content.substring(endOfDetailsBlockIdx);
fs.writeFileSync(path, newContent, 'utf-8');
console.log("Reapplied LeadScreen.jsx customizations cleanly!");
