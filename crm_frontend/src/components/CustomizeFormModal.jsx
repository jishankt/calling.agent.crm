import { useState, useEffect, useRef } from "react";
import { API_BASE_URL } from "../config";


// ─── Constants ────────────────────────────────────────────────────────────────

const FIELD_TYPES = ["Data", "Select", "Date", "Check", "Int", "Float", "Text", "Link"];

const DEFAULT_SECTIONS = [
  {
    key: "main",
    label: "Main Information",
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true },
      { fieldname: "job_title", label: "Job Title", fieldtype: "Data", is_default: true },
      { fieldname: "lead_owner", label: "Lead Owner", fieldtype: "Link", is_default: true },
      { fieldname: "salutation", label: "Salutation", fieldtype: "Select", is_default: true },
      { fieldname: "gender", label: "Gender", fieldtype: "Select", is_default: true },
      { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true, required: true },
      { fieldname: "first_name", label: "First Name", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
      { fieldname: "lead_type", label: "Lead Type", fieldtype: "Select", is_default: true },
      { fieldname: "middle_name", label: "Middle Name", fieldtype: "Data", is_default: true },
      { fieldname: "request_type", label: "Request Type", fieldtype: "Select", is_default: true },
      { fieldname: "last_name", label: "Last Name", fieldtype: "Data", is_default: true },
    ],
  },
  {
    key: "contact",
    label: "Contact Information",
    fields: [
      { fieldname: "email", label: "Email", fieldtype: "Data", is_default: true },
      { fieldname: "mobile_no", label: "Mobile No", fieldtype: "Data", is_default: true },
      { fieldname: "phone", label: "Phone", fieldtype: "Data", is_default: true },
      { fieldname: "website", label: "Website", fieldtype: "Data", is_default: true },
      { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", is_default: true },
      { fieldname: "phone_ext", label: "Phone Ext.", fieldtype: "Data", is_default: true },
    ],
  },
  {
    key: "organization",
    label: "Organization",
    fields: [
      { fieldname: "organization_name", label: "Organization Name", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "annual_revenue", label: "Annual Revenue", fieldtype: "Data", is_default: true },
      { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
      { fieldname: "no_of_employees", label: "No of Employees", fieldtype: "Select", is_default: true },
      { fieldname: "industry", label: "Industry", fieldtype: "Select", is_default: true },
      { fieldname: "fax", label: "Fax", fieldtype: "Data", is_default: true },
      { fieldname: "market_segment", label: "Market Segment", fieldtype: "Select", is_default: true },
    ],
  },
  {
    key: "address",
    label: "Address & Contacts",
    fields: [
      { fieldname: "city", label: "City", fieldtype: "Data", is_default: true },
      { fieldname: "state_province", label: "State / Province", fieldtype: "Data", is_default: true },
      { fieldname: "country", label: "Country", fieldtype: "Select", is_default: true },
    ],
  },
  {
    key: "qualification",
    label: "Qualification",
    fields: [
      { fieldname: "qualification_status", label: "Qualification Status", fieldtype: "Select", is_default: true },
      { fieldname: "qualified_by", label: "Qualified By", fieldtype: "Data", is_default: true },
      { fieldname: "qualified_on", label: "Qualified On", fieldtype: "Date", is_default: true },
    ],
  },
  {
    key: "additional",
    label: "Additional Information",
    fields: [
      { fieldname: "campaign_name", label: "Campaign Name", fieldtype: "Select", is_default: true },
      { fieldname: "print_language", label: "Print Language", fieldtype: "Data", is_default: true },
      { fieldname: "company", label: "Company", fieldtype: "Data", is_default: true },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", is_default: true },
      { fieldname: "unsubscribed", label: "Unsubscribed", fieldtype: "Check", is_default: true },
      { fieldname: "blog_subscriber", label: "Blog Subscriber", fieldtype: "Check", is_default: true },
    ],
  },
];

const FIELD_TYPE_ICONS = {
  Data: "T",
  Select: "▾",
  Date: "📅",
  Check: "✓",
  Int: "#",
  Float: "~",
  Text: "¶",
  Link: "🔗",
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const css = `
  .cfm-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.45);
    z-index: 2000;
    display: flex;
    align-items: stretch;
    justify-content: flex-end;
  }

  .cfm-panel {
    width: 880px;
    max-width: 100vw;
    background: #f6f7f9;
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    box-shadow: -8px 0 32px rgba(0,0,0,0.18);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    animation: cfm-slide-in 0.22s cubic-bezier(.4,0,.2,1);
  }

  @keyframes cfm-slide-in {
    from { transform: translateX(100%); opacity: 0; }
    to   { transform: translateX(0);   opacity: 1; }
  }

  .cfm-header {
    background: #fff;
    border-bottom: 1px solid #e2e6ea;
    padding: 0 24px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .cfm-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .cfm-title {
    font-size: 16px;
    font-weight: 700;
    color: #111827;
    letter-spacing: -0.2px;
  }

  .cfm-doctype-badge {
    font-size: 11px;
    background: #ecfdf5;
    color: #099268;
    padding: 3px 10px;
    border-radius: 20px;
    font-weight: 600;
  }

  .cfm-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .cfm-btn {
    padding: 7px 16px;
    border-radius: 7px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    font-family: inherit;
    transition: all 0.15s;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .cfm-btn-ghost {
    background: none;
    color: #6b7280;
    border: 1px solid #e2e6ea;
  }
  .cfm-btn-ghost:hover { background: #f4f5f7; }

  .cfm-btn-primary {
    background: #099268;
    color: #fff;
  }
  .cfm-btn-primary:hover { background: #087f5b; }

  .cfm-btn-danger {
    background: none;
    color: #dc2626;
    border: 1px solid #fecaca;
  }
  .cfm-btn-danger:hover { background: #fef2f2; }

  .cfm-close {
    width: 32px;
    height: 32px;
    background: none;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    color: #6b7280;
    font-size: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .cfm-close:hover { background: #f4f5f7; color: #111827; }

  .cfm-body {
    flex: 1;
    overflow: hidden;
    display: flex;
  }

  /* Left sidebar: section list */
  .cfm-sidebar {
    width: 220px;
    background: #fff;
    border-right: 1px solid #e2e6ea;
    overflow-y: auto;
    flex-shrink: 0;
    padding: 12px 0;
  }

  .cfm-sidebar-header {
    padding: 4px 16px 12px;
    font-size: 11px;
    font-weight: 700;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.6px;
  }

  .cfm-section-tab {
    padding: 9px 16px;
    cursor: pointer;
    font-size: 13px;
    color: #374151;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: background 0.12s;
    border-left: 3px solid transparent;
    position: relative;
  }
  .cfm-section-tab:hover { background: #f4f5f7; }
  .cfm-section-tab.active {
    background: #ecfdf5;
    color: #099268;
    border-left-color: #099268;
    font-weight: 600;
  }

  .cfm-section-tab .field-count {
    margin-left: auto;
    font-size: 11px;
    background: #e5e7eb;
    color: #6b7280;
    padding: 1px 7px;
    border-radius: 10px;
    font-weight: 600;
  }
  .cfm-section-tab.active .field-count {
    background: #d1fae5;
    color: #099268;
  }

  .cfm-add-section {
    margin: 8px 12px 0;
    padding: 8px 12px;
    background: none;
    border: 1.5px dashed #d1d5db;
    border-radius: 8px;
    color: #6b7280;
    font-size: 12px;
    cursor: pointer;
    width: calc(100% - 24px);
    text-align: center;
    font-family: inherit;
    transition: all 0.15s;
    font-weight: 600;
  }
  .cfm-add-section:hover { border-color: #099268; color: #099268; background: #ecfdf5; }

  /* Main content area */
  .cfm-main {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 40px;
  }

  .cfm-section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .cfm-section-label-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .cfm-section-name-input {
    font-size: 17px;
    font-weight: 700;
    color: #111827;
    border: none;
    background: transparent;
    outline: none;
    padding: 4px 6px;
    border-radius: 6px;
    font-family: inherit;
    transition: background 0.15s;
    min-width: 80px;
  }
  .cfm-section-name-input:hover { background: #f4f5f7; }
  .cfm-section-name-input:focus { background: #ecfdf5; }

  .cfm-hint {
    font-size: 11px;
    color: #9ca3af;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  /* Fields grid (3 col) */
  .cfm-fields-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    margin-bottom: 16px;
  }

  .cfm-field-card {
    background: #fff;
    border: 1.5px solid #e5e7eb;
    border-radius: 10px;
    padding: 10px 12px;
    cursor: grab;
    transition: all 0.15s;
    position: relative;
    user-select: none;
  }
  .cfm-field-card:active { cursor: grabbing; }
  .cfm-field-card:hover { border-color: #94a3b8; box-shadow: 0 2px 8px rgba(0,0,0,0.07); }
  .cfm-field-card.dragging {
    opacity: 0.4;
    border-style: dashed;
  }
  .cfm-field-card.drag-over {
    border-color: #099268;
    background: #ecfdf5;
  }
  .cfm-field-card.custom-field {
    border-color: #34d399;
    background: #f0fdf4;
  }

  .cfm-field-drag-handle {
    position: absolute;
    top: 8px;
    right: 8px;
    color: #d1d5db;
    font-size: 12px;
    cursor: grab;
    line-height: 1;
  }

  .cfm-field-type-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    background: #f1f5f9;
    border-radius: 5px;
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    margin-bottom: 6px;
    font-family: monospace;
  }

  .cfm-field-label {
    font-size: 13px;
    font-weight: 600;
    color: #111827;
    margin-bottom: 2px;
    padding-right: 20px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cfm-field-name {
    font-size: 10.5px;
    color: #9ca3af;
    font-family: monospace;
  }

  .cfm-field-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 8px;
  }

  .cfm-field-action-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 11px;
    color: #9ca3af;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: inherit;
    font-weight: 600;
    transition: all 0.15s;
  }
  .cfm-field-action-btn:hover { background: #f4f5f7; color: #374151; }
  .cfm-field-action-btn.delete:hover { background: #fef2f2; color: #dc2626; }

  .cfm-required-dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    background: #ef4444;
    border-radius: 50%;
    margin-left: 4px;
    vertical-align: middle;
  }

  .cfm-add-field-card {
    background: none;
    border: 1.5px dashed #d1d5db;
    border-radius: 10px;
    padding: 10px 12px;
    cursor: pointer;
    transition: all 0.15s;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: 80px;
    color: #6b7280;
    font-size: 12px;
    font-weight: 600;
    font-family: inherit;
    width: 100%;
  }
  .cfm-add-field-card:hover { border-color: #1d4ed8; color: #1d4ed8; background: #eff6ff; }

  /* Add field inline form */
  .cfm-new-field-form {
    background: #fff;
    border: 2px solid #1d4ed8;
    border-radius: 12px;
    padding: 16px;
    margin-top: 12px;
  }

  .cfm-new-field-form-title {
    font-size: 14px;
    font-weight: 700;
    color: #111827;
    margin-bottom: 14px;
  }

  .cfm-form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 12px;
  }

  .cfm-form-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .cfm-form-label {
    font-size: 11.5px;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }

  .cfm-form-input, .cfm-form-select {
    height: 36px;
    padding: 0 10px;
    border: 1.5px solid #e2e6ea;
    border-radius: 7px;
    font-size: 13px;
    font-family: inherit;
    color: #111827;
    outline: none;
    background: #fff;
    transition: border-color 0.15s;
  }
  .cfm-form-input:focus, .cfm-form-select:focus { border-color: #1d4ed8; }
  .cfm-form-input.full { grid-column: 1 / -1; }

  .cfm-form-textarea {
    padding: 8px 10px;
    border: 1.5px solid #e2e6ea;
    border-radius: 7px;
    font-size: 13px;
    font-family: inherit;
    color: #111827;
    outline: none;
    background: #fff;
    resize: vertical;
    min-height: 60px;
    transition: border-color 0.15s;
  }
  .cfm-form-textarea:focus { border-color: #1d4ed8; }

  .cfm-form-actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    margin-top: 14px;
  }

  /* Edit field inline */
  .cfm-edit-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.4);
    z-index: 3000;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .cfm-edit-dialog {
    background: #fff;
    border-radius: 16px;
    padding: 28px 28px 24px;
    width: 480px;
    max-width: 95vw;
    box-shadow: 0 20px 60px rgba(0,0,0,0.25);
  }

  .cfm-edit-dialog-title {
    font-size: 17px;
    font-weight: 700;
    color: #111827;
    margin-bottom: 20px;
  }

  .cfm-toast {
    position: fixed;
    bottom: 32px;
    right: 32px;
    background: #111827;
    color: #fff;
    padding: 12px 20px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    z-index: 9999;
    box-shadow: 0 4px 20px rgba(0,0,0,0.25);
    animation: cfm-toast-in 0.2s ease;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  @keyframes cfm-toast-in {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .cfm-empty-section {
    padding: 48px 24px;
    text-align: center;
    color: #9ca3af;
    font-size: 14px;
    border: 1.5px dashed #e5e7eb;
    border-radius: 12px;
    background: #fafafa;
    margin-bottom: 16px;
  }

  .cfm-footer {
    background: #fff;
    border-top: 1px solid #e2e6ea;
    padding: 14px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
  }

  .cfm-footer-hint {
    font-size: 12px;
    color: #9ca3af;
  }

  .cfm-section-delete-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #d1d5db;
    font-size: 14px;
    padding: 4px 6px;
    border-radius: 5px;
    transition: all 0.15s;
  }
  .cfm-section-delete-btn:hover { background: #fef2f2; color: #dc2626; }
`;

const SNAKE_TO_CAMEL = {
  job_title: "jobTitle",
  lead_owner: "leadOwner",
  first_name: "firstName",
  middle_name: "middleName",
  last_name: "lastName",
  lead_type: "leadType",
  request_type: "requestType",
  organization_name: "organizationName",
  annual_revenue: "annualRevenue",
  no_of_employees: "noOfEmployees",
  market_segment: "marketSegment",
  state_province: "stateProvince",
  qualification_status: "qualificationStatus",
  qualified_by: "qualifiedBy",
  qualified_on: "qualifiedOn",
  campaign_name: "campaignName",
  print_language: "printLanguage",
  blog_subscriber: "blogSubscriber",
  phone_ext: "phoneExt",
  mobile_no: "mobileNo"
};

const CAMEL_TO_SNAKE = {};
Object.entries(SNAKE_TO_CAMEL).forEach(([s, c]) => {
  CAMEL_TO_SNAKE[c] = s;
});

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CustomizeFormModal({ isOpen, onClose, doctype = "Lead", onSave, defaultSections = DEFAULT_SECTIONS }) {
  const [sections, setSections] = useState([]);
  const [activeSection, setActiveSection] = useState(0);
  const [showAddField, setShowAddField] = useState(false);
  const [newField, setNewField] = useState({ label: "", fieldtype: "Data", options: "", required: false });
  const [editingField, setEditingField] = useState(null); // { sectionIdx, fieldIdx, field }
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [dragState, setDragState] = useState({ dragging: null, over: null }); // { sectionIdx, fieldIdx }
  const [showAddSection, setShowAddSection] = useState(false);
  const [newSectionLabel, setNewSectionLabel] = useState("");

  // Load custom fields from backend, merge with defaults
  useEffect(() => {
    if (!isOpen) return;
    loadSections();
  }, [isOpen, doctype]);

  const loadSections = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      
      // 0. Fetch the Dynamic Schema from backend
      const schemaRes = await fetch(`${API_BASE_URL}/system/schema/${doctype}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let baseFields = [];
      if (schemaRes.ok) {
        const schemaData = await schemaRes.json();
        baseFields = schemaData.fields || [];
      } else {
        baseFields = defaultSections.flatMap(s => s.fields);
      }

      // 1. Fetch custom fields definitions
      const res = await fetch(`${API_BASE_URL}/custom-fields/${doctype}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const customFields = res.ok ? await res.json() : [];

      const allAvailableFields = [
        ...baseFields,
        ...customFields.map(cf => ({ ...cf, is_custom: true }))
      ];

      // 2. Fetch custom layout
      const layoutRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}_form_layout`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let savedLayout = null;
      if (layoutRes.ok) {
        const data = await layoutRes.json();
        const layoutRecord = data.find(f => f.fieldname === `${doctype.toLowerCase()}_form_layout`);
        if (layoutRecord && layoutRecord.options) {
          try {
            savedLayout = JSON.parse(layoutRecord.options);
          } catch (e) {
            console.error("Failed to parse saved layout options JSON", e);
          }
        }
      }

      if (savedLayout && Array.isArray(savedLayout) && savedLayout.length > 0) {
        const represented = new Set();
        // Build sections based on savedLayout
        const loadedSections = savedLayout.map((sec) => {
          return {
            key: sec.key,
            label: sec.label,
            is_custom: !["main", "contact", "organization", "address", "qualification", "additional", "address_contacts", "contact_info", "qualification", "additional_info"].includes(sec.key),
            fields: sec.fields.map((f) => {
              const snakeFieldname = CAMEL_TO_SNAKE[f.fieldname] || f.fieldname;
              represented.add(snakeFieldname);
              
              const isDefault = !f.is_custom;
              const foundSchema = allAvailableFields.find(db => db.fieldname === snakeFieldname || db.fieldname === f.fieldname);
              
              let options = f.options || (foundSchema ? foundSchema.options : "");
              let required = f.required || (foundSchema ? foundSchema.required : false);
              let fieldtype = f.fieldtype || (foundSchema ? foundSchema.fieldtype : "Data");
              let label = f.label || (foundSchema ? foundSchema.label : f.fieldname);

              return {
                fieldname: snakeFieldname,
                label,
                fieldtype,
                is_default: isDefault,
                is_custom: f.is_custom || false,
                options,
                required
              };
            })
          };
        });

        // Detect missing gap fields
        const gapFields = allAvailableFields.filter(f => !represented.has(f.fieldname));
        if (gapFields.length > 0 && loadedSections.length > 0) {
           loadedSections[0].fields = [...loadedSections[0].fields, ...gapFields.map(g => ({
             ...g,
             is_default: !g.is_custom
           }))];
        }

        setSections(loadedSections);
        setActiveSection(0);
        return;
      }

      // If no saved layout, build a dynamic default layout using defaultSections as a blueprint
      const merged = defaultSections.map(sec => ({
        ...sec,
        is_custom: !["main", "contact", "organization", "address", "qualification", "additional", "address_contacts", "contact_info", "qualification", "additional_info"].includes(sec.key),
        fields: []
      }));

      // Distribute base fields into the mapped sections
      baseFields.forEach(dbField => {
        let placed = false;
        for (let i = 0; i < defaultSections.length; i++) {
          const existsInBlueprint = defaultSections[i].fields.find(
            f => (CAMEL_TO_SNAKE[f.fieldname] || f.fieldname) === dbField.fieldname
          );
          if (existsInBlueprint) {
            merged[i].fields.push({
              ...dbField,
              is_default: true,
              label: existsInBlueprint.label || dbField.label,
              is_custom: false
            });
            placed = true;
            break;
          }
        }
        // If not in blueprint, put in the first section
        if (!placed && merged.length > 0) {
          merged[0].fields.push({ ...dbField, is_default: true, is_custom: false });
        }
      });

      const customBySection = {};
      customFields.forEach((cf) => {
        const key = cf.section || "additional";
        if (!customBySection[key]) customBySection[key] = [];
        customBySection[key].push({ ...cf, is_custom: true, is_default: false });
      });

      Object.entries(customBySection).forEach(([sectionLabel, cFields]) => {
        const secIdx = merged.findIndex(s => s.label === sectionLabel || s.key === sectionLabel);
        if (secIdx >= 0) {
          merged[secIdx].fields.push(...cFields);
        } else {
          merged.push({
            key: sectionLabel.toLowerCase().replace(/\s+/g, "_"),
            label: sectionLabel,
            is_custom: true,
            fields: cFields,
          });
        }
      });

      setSections(merged);
      setActiveSection(0);
    } catch (e) {
      console.error("Failed to load fields", e);
      setSections(defaultSections.map((s) => ({ ...s, fields: [...s.fields] })));
    }
  };

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 2500);
  };

  // ── Save: persist only custom fields and the layout configuration to backend ──
  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      // Collect all custom fields across all sections
      const allCustomFields = [];
      sections.forEach((sec) => {
        sec.fields.forEach((f, idx) => {
          if (!f.is_default) {
            allCustomFields.push({
              doctype,
              section: sec.label,
              label: f.label,
              fieldname: f.fieldname,
              fieldtype: f.fieldtype,
              options: f.options || null,
              idx: idx,
              id: f.id,
            });
          }
        });
      });

      // Delete all custom fields for this doctype then re-create
      // (simpler than diff; matches existing backend)
      const existing = await fetch(`${API_BASE_URL}/custom-fields/${doctype}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const existingFields = existing.ok ? await existing.json() : [];

      // Delete existing custom fields
      await Promise.all(
        existingFields.map((f) =>
          fetch(`${API_BASE_URL}/custom-fields/${f.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          })
        )
      );

      // Re-create all custom fields
      await Promise.all(
        allCustomFields.map((f) =>
          fetch(`${API_BASE_URL}/custom-fields`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              doctype: f.doctype,
              section: f.section,
              label: f.label,
              fieldname: f.fieldname,
              fieldtype: f.fieldtype,
              options: f.options,
              idx: f.idx,
            }),
          })
        )
      );

      // Map sections to CamelCase Lead_form_layout format and save
      const layoutToSave = sections.map((sec) => {
        return {
          key: sec.key,
          label: sec.label,
          fields: sec.fields.map((f) => {
            const camelFieldname = SNAKE_TO_CAMEL[f.fieldname] || f.fieldname;
            const isCustom = !f.is_default;
            return {
              fieldname: camelFieldname,
              label: f.label,
              is_custom: isCustom,
              fieldtype: f.fieldtype,
              options: f.options || ""
            };
          })
        };
      });

      // Save layout config
      const checkRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}_form_layout`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let existingRecord = null;
      if (checkRes.ok) {
        const data = await checkRes.json();
        existingRecord = data.find((f) => f.fieldname === `${doctype.toLowerCase()}_form_layout`);
      }

      const payload = {
        doctype: `${doctype}_form_layout`,
        section: "Layout",
        label: `${doctype} Form Layout`,
        fieldname: `${doctype.toLowerCase()}_form_layout`,
        fieldtype: "Text",
        options: JSON.stringify(layoutToSave)
      };

      if (existingRecord && existingRecord.id) {
        await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch(`${API_BASE_URL}/custom-fields`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      showToast("✓ Form layout saved successfully");
      onSave?.();
    } catch (e) {
      console.error("Save failed", e);
      showToast("✗ Save failed", false);
    } finally {
      setSaving(false);
    }
  };

  // ── Add Field ─────────────────────────────────────────────────────────────
  const handleAddField = () => {
    if (!newField.label.trim()) return;
    const fieldname = newField.label
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");

    const field = {
      label: newField.label.trim(),
      fieldname,
      fieldtype: newField.fieldtype,
      options: newField.options || null,
      required: newField.required,
      is_custom: true,
    };

    setSections((prev) => {
      const next = prev.map((s, i) =>
        i === activeSection
          ? { ...s, fields: [...s.fields, field] }
          : s
      );
      return next;
    });

    setNewField({ label: "", fieldtype: "Data", options: "", required: false });
    setShowAddField(false);
    showToast(`✓ "${field.label}" added`);
  };

  // ── Delete Field ─────────────────────────────────────────────────────────
  const handleDeleteField = (secIdx, fieldIdx) => {
    const field = sections[secIdx].fields[fieldIdx];
    if (field.is_default) {
      showToast("Default fields cannot be removed", false);
      return;
    }
    setSections((prev) =>
      prev.map((s, i) =>
        i === secIdx
          ? { ...s, fields: s.fields.filter((_, fi) => fi !== fieldIdx) }
          : s
      )
    );
    showToast(`"${field.label}" removed`);
  };

  // ── Edit Field ────────────────────────────────────────────────────────────
  const handleSaveEdit = () => {
    if (!editingField) return;
    const { sectionIdx, fieldIdx, field } = editingField;
    setSections((prev) =>
      prev.map((s, i) =>
        i === sectionIdx
          ? {
              ...s,
              fields: s.fields.map((f, fi) => (fi === fieldIdx ? { ...f, ...field } : f)),
            }
          : s
      )
    );
    setEditingField(null);
    showToast("✓ Field updated");
  };

  // ── Section rename ────────────────────────────────────────────────────────
  const handleRenameSection = (secIdx, newLabel) => {
    setSections((prev) =>
      prev.map((s, i) => (i === secIdx ? { ...s, label: newLabel } : s))
    );
  };

  // ── Add Section ───────────────────────────────────────────────────────────
  const handleAddSection = () => {
    if (!newSectionLabel.trim()) return;
    const newSec = {
      key: newSectionLabel.toLowerCase().replace(/\s+/g, "_"),
      label: newSectionLabel.trim(),
      fields: [],
      is_custom: true,
    };
    setSections((prev) => [...prev, newSec]);
    setActiveSection(sections.length);
    setNewSectionLabel("");
    setShowAddSection(false);
    showToast(`✓ Section "${newSec.label}" added`);
  };

  // ── Delete Section ────────────────────────────────────────────────────────
  const handleDeleteSection = (secIdx) => {
    const sec = sections[secIdx];
    if (!sec.is_custom) {
      showToast("Default sections cannot be removed", false);
      return;
    }
    if (!window.confirm(`Delete section "${sec.label}" and all its custom fields?`)) return;
    setSections((prev) => prev.filter((_, i) => i !== secIdx));
    setActiveSection(Math.max(0, secIdx - 1));
    showToast(`Section "${sec.label}" deleted`);
  };

  // ── Drag & Drop ───────────────────────────────────────────────────────────
  const handleDragStart = (secIdx, fieldIdx, e) => {
    setDragState({ dragging: { secIdx, fieldIdx }, over: null });
    if (e && e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "");
    }
  };

  const handleDragOver = (e, secIdx, fieldIdx) => {
    e.preventDefault();
    setDragState((prev) => ({ ...prev, over: { secIdx, fieldIdx } }));
  };

  const handleDrop = (e, targetSecIdx, targetFieldIdx) => {
    e.preventDefault();
    const { dragging } = dragState;
    if (!dragging) return;

    const { secIdx: fromSec, fieldIdx: fromField } = dragging;

    setSections((prev) => {
      const next = prev.map((s) => ({ ...s, fields: [...s.fields] }));
      const field = next[fromSec].fields[fromField];

      // Remove from source
      next[fromSec].fields.splice(fromField, 1);

      // Insert at target
      const adjustedTarget =
        fromSec === targetSecIdx && fromField < targetFieldIdx
          ? targetFieldIdx - 1
          : targetFieldIdx;
      next[targetSecIdx].fields.splice(adjustedTarget, 0, field);

      return next;
    });

    setDragState({ dragging: null, over: null });
  };

  const handleDragEnd = () => setDragState({ dragging: null, over: null });

  if (!isOpen) return null;

  const currentSection = sections[activeSection];

  return (
    <>
      <style>{css}</style>

      <div className="cfm-overlay" onClick={onClose}>
        <div className="cfm-panel" onClick={(e) => e.stopPropagation()}>

          {/* Header */}
          <div className="cfm-header">
            <div className="cfm-header-left">
              <span className="cfm-title">Customize Form</span>
              <span className="cfm-doctype-badge">{doctype}</span>
            </div>
            <div className="cfm-header-actions">
              <button className="cfm-btn cfm-btn-ghost" onClick={onClose}>Cancel</button>
              <button className="cfm-btn cfm-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
              <button className="cfm-close" onClick={onClose}>×</button>
            </div>
          </div>

          {/* Body */}
          <div className="cfm-body">

            {/* Sidebar */}
            <div className="cfm-sidebar">
              <div className="cfm-sidebar-header">Sections</div>
              {sections.map((sec, i) => (
                <div
                  key={sec.key}
                  className={`cfm-section-tab ${i === activeSection ? "active" : ""}`}
                  onClick={() => { setActiveSection(i); setShowAddField(false); }}
                  onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const { dragging } = dragState;
                    if (!dragging || dragging.secIdx === i) return;
                    
                    setSections(prev => {
                      const next = prev.map(s => ({ ...s, fields: [...s.fields] }));
                      const field = next[dragging.secIdx].fields[dragging.fieldIdx];
                      // Remove from source
                      next[dragging.secIdx].fields.splice(dragging.fieldIdx, 1);
                      // Add to end of target section
                      next[i].fields.push(field);
                      return next;
                    });
                    setDragState({ dragging: null, over: null });
                  }}
                >
                  <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {sec.label}
                  </span>
                  <span className="field-count">{sec.fields.length}</span>
                </div>
              ))}

              {showAddSection ? (
                <div style={{ padding: "8px 12px" }}>
                  <input
                    autoFocus
                    className="cfm-form-input"
                    style={{ width: "100%", marginBottom: 6 }}
                    placeholder="Section name..."
                    value={newSectionLabel}
                    onChange={(e) => setNewSectionLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddSection();
                      if (e.key === "Escape") { setShowAddSection(false); setNewSectionLabel(""); }
                    }}
                  />
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      className="cfm-btn cfm-btn-primary"
                      style={{ flex: 1, fontSize: 12, padding: "5px 8px" }}
                      onClick={handleAddSection}
                    >Add</button>
                    <button
                      className="cfm-btn cfm-btn-ghost"
                      style={{ flex: 1, fontSize: 12, padding: "5px 8px" }}
                      onClick={() => { setShowAddSection(false); setNewSectionLabel(""); }}
                    >Cancel</button>
                  </div>
                </div>
              ) : (
                <button className="cfm-add-section" onClick={() => setShowAddSection(true)}>
                  + New Section
                </button>
              )}
            </div>

            {/* Main */}
            <div className="cfm-main">
              {currentSection && (
                <>
                  {/* Section header */}
                  <div className="cfm-section-head">
                    <div className="cfm-section-label-wrap">
                      <input
                        className="cfm-section-name-input"
                        value={currentSection.label}
                        onChange={(e) => handleRenameSection(activeSection, e.target.value)}
                        disabled={!currentSection.is_custom}
                        title={currentSection.is_custom ? "Click to rename" : "Default section"}
                      />
                      {currentSection.is_custom && (
                        <span style={{ fontSize: 11, color: "#6366f1", fontWeight: 600 }}>Custom</span>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span className="cfm-hint">⟵ Drag to reorder fields</span>
                      {currentSection.is_custom && (
                        <button
                          className="cfm-section-delete-btn"
                          onClick={() => handleDeleteSection(activeSection)}
                          title="Delete section"
                        >🗑</button>
                      )}
                    </div>
                  </div>

                  {/* Fields */}
                  {currentSection.fields.length === 0 && !showAddField ? (
                    <div className="cfm-empty-section">
                      No fields in this section yet.<br />
                      <button
                        className="cfm-btn cfm-btn-ghost"
                        style={{ marginTop: 12, fontSize: 12 }}
                        onClick={() => setShowAddField(true)}
                      >+ Add First Field</button>
                    </div>
                  ) : (
                    <div className="cfm-fields-grid">
                      {currentSection.fields.map((field, fi) => {
                        const isDragging =
                          dragState.dragging?.secIdx === activeSection &&
                          dragState.dragging?.fieldIdx === fi;
                        const isDragOver =
                          dragState.over?.secIdx === activeSection &&
                          dragState.over?.fieldIdx === fi;

                        return (
                          <div
                            key={field.fieldname + fi}
                            className={[
                              "cfm-field-card",
                              isDragging ? "dragging" : "",
                              isDragOver ? "drag-over" : "",
                              field.is_custom ? "custom-field" : "",
                            ].join(" ")}
                            draggable={true}
                            onDragStart={(e) => handleDragStart(activeSection, fi, e)}
                            onDragOver={(e) => handleDragOver(e, activeSection, fi)}
                            onDrop={(e) => handleDrop(e, activeSection, fi)}
                            onDragEnd={handleDragEnd}
                          >
                            <span className="cfm-field-drag-handle" title="Drag to reorder">⠿</span>
                            <div className="cfm-field-type-badge" title={field.fieldtype}>
                              {FIELD_TYPE_ICONS[field.fieldtype] || field.fieldtype[0]}
                            </div>
                            <div className="cfm-field-label">
                              {field.label}
                              {field.required && <span className="cfm-required-dot" title="Required" />}
                            </div>
                            <div className="cfm-field-name">{field.fieldname}</div>
                            <div className="cfm-field-actions">
                              <button
                                className="cfm-field-action-btn"
                                onClick={() =>
                                  setEditingField({
                                    sectionIdx: activeSection,
                                    fieldIdx: fi,
                                    field: { ...field },
                                  })
                                }
                              >Edit</button>
                              {!field.is_default && (
                                <button
                                  className="cfm-field-action-btn delete"
                                  onClick={() => handleDeleteField(activeSection, fi)}
                                >Remove</button>
                              )}
                              {field.is_default && (
                                <span style={{ fontSize: 10, color: "#9ca3af", marginLeft: 2 }}>Default</span>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Add Field card */}
                      {!showAddField && (
                        <button
                          className="cfm-add-field-card"
                          onClick={() => setShowAddField(true)}
                        >
                          <span style={{ fontSize: 18 }}>+</span>
                          <span>Add Field</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Add Field Form */}
                  {showAddField && (
                    <div className="cfm-new-field-form">
                      <div className="cfm-new-field-form-title">New Custom Field</div>
                      <div className="cfm-form-row">
                        <div className="cfm-form-field">
                          <label className="cfm-form-label">Label *</label>
                          <input
                            className="cfm-form-input"
                            autoFocus
                            placeholder="e.g. Skype ID"
                            value={newField.label}
                            onChange={(e) => setNewField((p) => ({ ...p, label: e.target.value }))}
                            onKeyDown={(e) => e.key === "Enter" && handleAddField()}
                          />
                        </div>
                        <div className="cfm-form-field">
                          <label className="cfm-form-label">Field Type</label>
                          <select
                            className="cfm-form-select"
                            value={newField.fieldtype}
                            onChange={(e) => setNewField((p) => ({ ...p, fieldtype: e.target.value }))}
                          >
                            {FIELD_TYPES.map((t) => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {newField.fieldtype === "Select" && (
                        <div className="cfm-form-field" style={{ marginBottom: 12 }}>
                          <label className="cfm-form-label">Options (one per line)</label>
                          <textarea
                            className="cfm-form-textarea"
                            placeholder={"Option A\nOption B\nOption C"}
                            value={newField.options}
                            onChange={(e) => setNewField((p) => ({ ...p, options: e.target.value }))}
                          />
                        </div>
                      )}

                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                        <input
                          type="checkbox"
                          id="cfm-req"
                          checked={newField.required}
                          onChange={(e) => setNewField((p) => ({ ...p, required: e.target.checked }))}
                          style={{ width: 15, height: 15, accentColor: "#1d4ed8" }}
                        />
                        <label htmlFor="cfm-req" style={{ fontSize: 13, color: "#374151", cursor: "pointer", fontWeight: 600 }}>
                          Required field
                        </label>
                      </div>

                      <div
                        style={{
                          fontSize: 11,
                          color: "#9ca3af",
                          marginBottom: 14,
                          background: "#f9fafb",
                          padding: "8px 10px",
                          borderRadius: 7,
                          fontFamily: "monospace",
                        }}
                      >
                        Field name:{" "}
                        <strong>
                          {newField.label
                            ? newField.label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
                            : "…"}
                        </strong>
                      </div>

                      <div className="cfm-form-actions">
                        <button
                          className="cfm-btn cfm-btn-ghost"
                          onClick={() => { setShowAddField(false); setNewField({ label: "", fieldtype: "Data", options: "", required: false }); }}
                        >Cancel</button>
                        <button
                          className="cfm-btn cfm-btn-primary"
                          onClick={handleAddField}
                          disabled={!newField.label.trim()}
                        >Add Field</button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="cfm-footer">
            <span className="cfm-footer-hint">
              Changes apply globally to all {doctype} forms
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="cfm-btn cfm-btn-ghost" onClick={loadSections}>↺ Reset</button>
              <button className="cfm-btn cfm-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Field Dialog */}
      {editingField && (
        <div className="cfm-edit-overlay" onClick={() => setEditingField(null)}>
          <div className="cfm-edit-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="cfm-edit-dialog-title">
              Edit Field — {editingField.field.label}
              {editingField.field.is_default && (
                <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 400, marginLeft: 8 }}>
                  (default field — label only editable)
                </span>
              )}
            </div>

            <div className="cfm-form-row">
              <div className="cfm-form-field">
                <label className="cfm-form-label">Label</label>
                <input
                  className="cfm-form-input"
                  value={editingField.field.label}
                  onChange={(e) =>
                    setEditingField((p) => ({ ...p, field: { ...p.field, label: e.target.value } }))
                  }
                />
              </div>
              <div className="cfm-form-field">
                <label className="cfm-form-label">Field Type</label>
                <select
                  className="cfm-form-select"
                  value={editingField.field.fieldtype}
                  disabled={editingField.field.is_default}
                  onChange={(e) =>
                    setEditingField((p) => ({ ...p, field: { ...p.field, fieldtype: e.target.value } }))
                  }
                >
                  {FIELD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            {editingField.field.fieldtype === "Select" && !editingField.field.is_default && (
              <div className="cfm-form-field" style={{ marginBottom: 14 }}>
                <label className="cfm-form-label">Options (one per line)</label>
                <textarea
                  className="cfm-form-textarea"
                  value={editingField.field.options || ""}
                  onChange={(e) =>
                    setEditingField((p) => ({ ...p, field: { ...p.field, options: e.target.value } }))
                  }
                />
              </div>
            )}

            {!editingField.field.is_default && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <input
                  type="checkbox"
                  id="cfm-edit-req"
                  checked={!!editingField.field.required}
                  onChange={(e) =>
                    setEditingField((p) => ({ ...p, field: { ...p.field, required: e.target.checked } }))
                  }
                  style={{ width: 15, height: 15, accentColor: "#1d4ed8" }}
                />
                <label htmlFor="cfm-edit-req" style={{ fontSize: 13, color: "#374151", cursor: "pointer", fontWeight: 600 }}>
                  Required field
                </label>
              </div>
            )}

            <div className="cfm-form-actions" style={{ marginTop: 8 }}>
              <button className="cfm-btn cfm-btn-ghost" onClick={() => setEditingField(null)}>Cancel</button>
              <button className="cfm-btn cfm-btn-primary" onClick={handleSaveEdit}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="cfm-toast" style={{ background: toast.ok ? "#111827" : "#dc2626" }}>
          {toast.msg}
        </div>
      )}
    </>
  );
}