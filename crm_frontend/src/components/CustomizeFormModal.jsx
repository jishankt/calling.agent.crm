
import { useState, useEffect, useRef } from "react";
import { API_BASE_URL } from "../config";
import { GripVertical, History, RefreshCw } from "lucide-react";


// --- Constants ----------------------------------------------------------------

const FIELD_TYPES = ["Data", "Select", "Date", "Check", "Int", "Float", "Text", "Link"];

const DEFAULT_SECTIONS = [
  {
    key: "details",
    label: "Details",
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true },
      { fieldname: "jobTitle", label: "Job Title", fieldtype: "Data", is_default: true },
      { fieldname: "leadOwner", label: "Lead Owner", fieldtype: "Link", is_default: true },
      { fieldname: "salutation", label: "Salutation", fieldtype: "Select", is_default: true },
      { fieldname: "gender", label: "Gender", fieldtype: "Select", is_default: true },
      { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true, required: true },
      { fieldname: "leadCategory", label: "Lead Category", fieldtype: "Select", is_default: true },
      { fieldname: "firstName", label: "First Name", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "middleName", label: "Middle Name", fieldtype: "Data", is_default: true },
      { fieldname: "lastName", label: "Last Name", fieldtype: "Data", is_default: true },
      { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
      { fieldname: "date", label: "Date", fieldtype: "Date", is_default: true },
      { fieldname: "nextFollowUp", label: "Next Follow-Up", fieldtype: "Date", is_default: true },
      { fieldname: "estimatedValue", label: "Estimated Value", fieldtype: "Float", is_default: true },
      { fieldname: "requestType", label: "Request Type", fieldtype: "Select", is_default: true },
      { fieldname: "organizationName", label: "Organization Name", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "annualRevenue", label: "Annual Revenue", fieldtype: "Data", is_default: true },
      { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
      { fieldname: "noOfEmployees", label: "No of Employees", fieldtype: "Select", is_default: true },
      { fieldname: "industry", label: "Industry", fieldtype: "Select", is_default: true },
      { fieldname: "marketSegment", label: "Market Segment", fieldtype: "Select", is_default: true },
      { fieldname: "currency", label: "Currency", fieldtype: "Select", is_default: true },
      { fieldname: "qualificationStatus", label: "Qualification Status", fieldtype: "Select", is_default: true },
      { fieldname: "qualifiedBy", label: "Qualified By", fieldtype: "Data", is_default: true },
      { fieldname: "qualifiedOn", label: "Qualified On", fieldtype: "Date", is_default: true },
      { fieldname: "campaignName", label: "Campaign Name", fieldtype: "Select", is_default: true },
      { fieldname: "company", label: "Company", fieldtype: "Data", is_default: true },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", is_default: true },
      { fieldname: "unsubscribed", label: "Unsubscribed", fieldtype: "Check", is_default: true },
      { fieldname: "blogSubscriber", label: "Blog Subscriber", fieldtype: "Check", is_default: true },
    ],
  },
  {
    key: "address",
    label: "Address",
    fields: [
      { fieldname: "addressLine1", label: "Address Line 1", fieldtype: "Data", is_default: true },
      { fieldname: "addressLine2", label: "Address Line 2", fieldtype: "Data", is_default: true },
      { fieldname: "landmark", label: "Landmark", fieldtype: "Data", is_default: true },
      { fieldname: "city", label: "City", fieldtype: "Data", is_default: true },
      { fieldname: "stateProvince", label: "State/Province", fieldtype: "Data", is_default: true },
      { fieldname: "postalCode", label: "Postal Code", fieldtype: "Data", is_default: true },
      { fieldname: "country", label: "Country", fieldtype: "Select", is_default: true },
      { fieldname: "addressType", label: "Address Type", fieldtype: "Select", is_default: true },
    ],
  },
  {
    key: "contact",
    label: "Contact",
    fields: [
      { fieldname: "email", label: "Email", fieldtype: "Data", is_default: true },
      { fieldname: "mobileNo", label: "Mobile No", fieldtype: "Data", is_default: true },
      { fieldname: "primaryContactNumber", label: "Primary Contact Number", fieldtype: "Data", is_default: true },
      { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", is_default: true },
      { fieldname: "phoneExt", label: "Phone Ext.", fieldtype: "Data", is_default: true },
      { fieldname: "phone", label: "Phone", fieldtype: "Data", is_default: true },
      { fieldname: "website", label: "Website", fieldtype: "Data", is_default: true },
      { fieldname: "primaryContact", label: "Primary Contact", fieldtype: "Data", is_default: true },
    ],
  },
];

const FIELD_TYPE_ICONS = {
  Data: "T",
  Select: "?",
  Date: "??",
  Check: "?",
  Int: "#",
  Float: "~",
  Text: "—",
  Link: "??",
};
// --- Styles -------------------------------------------------------------------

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
    width: 1200px;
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

  .cfm-right-sidebar {
    width: 260px;
    background: #fff;
    border-left: 1px solid #e2e6ea;
    overflow-y: auto;
    flex-shrink: 0;
  }

  .cfm-right-sidebar-header {
    padding: 16px;
    font-size: 13px;
    font-weight: 700;
    color: #111827;
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
  }

  .cfm-right-sidebar-content {
    padding: 16px;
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
    background: #fdfaf6;
  }

  .cfm-section-container {
    background: transparent;
    margin-bottom: 32px;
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
    font-size: 16px;
    font-weight: 500;
    font-style: italic;
    color: #64748b;
    border: none;
    background: transparent;
    outline: none;
    padding: 4px 6px;
    border-radius: 6px;
    font-family: inherit;
    transition: background 0.15s;
    min-width: 80px;
  }
  .cfm-section-name-input:hover:not(:disabled) { background: rgba(0,0,0,0.05); }
  .cfm-section-name-input:focus { background: rgba(0,0,0,0.05); }
  .cfm-section-name-input:disabled {
    color: #64748b;
    -webkit-text-fill-color: #64748b;
    opacity: 1;
    cursor: default;
  }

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
    gap: 16px 24px;
    margin-bottom: 16px;
    background: transparent;
    border: 1px dashed #d1d5db;
    border-radius: 8px;
    padding: 16px;
    position: relative;
  }

  .cfm-field-card {
    background: transparent;
    border: none;
    padding: 0;
    cursor: grab;
    transition: opacity 0.15s;
    position: relative;
    user-select: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .cfm-field-card:active { cursor: grabbing; }
  .cfm-field-card:hover .cfm-field-actions-overlay {
    opacity: 1;
    pointer-events: auto;
  }
  .cfm-field-card.dragging {
    opacity: 0.4;
  }
  .cfm-field-card.drag-over {
    opacity: 0.7;
  }
  .cfm-field-card.custom-field .cfm-fake-input {
    border-color: #34d399;
  }

  .cfm-field-label {
    font-size: 14px;
    color: #4b5563;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cfm-fake-input {
    height: 30px;
    max-width: 170px;
    background: #fff;
    border: 1.5px solid #cbd5e1;
    border-radius: 8px;
    display: flex;
    align-items: center;
    padding: 0 12px;
    position: relative;
  }

  .cfm-fake-select::after {
    content: "?";
    position: absolute;
    right: 12px;
    color: #94a3b8;
    font-size: 12px;
    letter-spacing: -2px;
  }
  
  .cfm-field-menu-btn {
    position: absolute;
    top: 4px;
    right: 4px;
    background: transparent;
    border: none;
    color: #9ca3af;
    cursor: pointer;
    font-size: 14px;
    padding: 0 6px;
    border-radius: 4px;
    display: none;
    line-height: 1;
    height: 20px;
    font-weight: 700;
  }
  .cfm-field-card:hover .cfm-field-menu-btn { display: block; }
  .cfm-field-menu-btn:hover { background: #f3f4f6; color: #374151; }

  .cfm-field-dropdown {
    position: absolute;
    top: 24px;
    right: 4px;
    background: #fff;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    width: 160px;
    z-index: 100;
    padding: 6px 0;
  }

  .cfm-required-dot {
    display: inline-block;
    color: #ef4444;
    margin-left: 4px;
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
    padding: 32px 24px;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 1px dashed #cbd5e1;
    border-radius: 8px;
    background: transparent;
    margin-bottom: 16px;
  }

  .cfm-btn-add-field-empty {
    background: #e2e8f0;
    color: #475569;
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.15s;
  }
  .cfm-btn-add-field-empty:hover {
    background: #cbd5e1;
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

  .cfm-section-menu-btn {
    background: transparent;
    border: none;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #4b5563;
    font-weight: bold;
    font-size: 16px;
    transition: all 0.15s;
    padding-bottom: 6px;
  }
  .cfm-section-menu-btn:hover {
    background: rgba(0,0,0,0.05);
    border-radius: 6px;
  }

  .cfm-section-dropdown {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 4px;
    background: #fff;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    width: 180px;
    z-index: 100;
    padding: 6px 0;
  }

  .cfm-dropdown-group-label {
    font-size: 11px;
    font-weight: 700;
    color: #9ca3af;
    text-transform: uppercase;
    padding: 6px 14px 2px;
    letter-spacing: 0.5px;
  }

  .cfm-dropdown-item {
    display: block;
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    padding: 6px 14px;
    font-size: 13px;
    color: #374151;
    cursor: pointer;
    font-family: inherit;
  }
  .cfm-dropdown-item:hover {
    background: #f3f4f6;
  }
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

// --- Main Component -----------------------------------------------------------

export default function CustomizeFormModal({ isOpen, onClose, doctype = "Lead", onSave, defaultSections = DEFAULT_SECTIONS }) {
  const [sections, setSections] = useState([]);
  const [activeSection, setActiveSection] = useState(0);
  const [showAddField, setShowAddField] = useState(null);
  const [newField, setNewField] = useState({ label: "", fieldtype: "Data", options: "", required: false });
  const [editingField, setEditingField] = useState(null); // { sectionIdx, fieldIdx, field }
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [dragState, setDragState] = useState({ dragging: null, over: null }); // { sectionIdx, fieldIdx }
  const [showAddSection, setShowAddSection] = useState(false);
  const [newSectionLabel, setNewSectionLabel] = useState("");
  const [showSectionMenu, setShowSectionMenu] = useState(false);
  const [showLeftSidebar, setShowLeftSidebar] = useState(true);
  const [showFieldMenu, setShowFieldMenu] = useState(null);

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
            columns: sec.columns,
            emptyCols: sec.emptyCols,
            hidden: sec.hidden,
            read_only: sec.read_only,
            mandatory: sec.mandatory,
            is_custom: !["main", "contact", "organization", "address", "qualification", "additional", "address_contacts", "contact_info", "qualification", "additional_info"].includes(sec.key),
            fields: sec.fields.map((f) => {
              const snakeFieldname = CAMEL_TO_SNAKE[f.fieldname] || f.fieldname;
              represented.add(snakeFieldname);

              const isDefault = !f.is_custom;
              const foundSchema = allAvailableFields.find(db => db.fieldname === snakeFieldname || db.fieldname === f.fieldname);

              let options = f.options || (foundSchema ? foundSchema.options : "");
              let required = f.required !== undefined ? f.required : (foundSchema ? foundSchema.required : false);
              let fieldtype = f.fieldtype || (foundSchema ? foundSchema.fieldtype : "Data");
              let label = f.label || (foundSchema ? foundSchema.label : f.fieldname);

              return {
                fieldname: snakeFieldname,
                label,
                fieldtype,
                is_default: isDefault,
                is_custom: f.is_custom || false,
                options,
                required,
                hidden: f.hidden || false,
                read_only: f.read_only || false,
                custom_column: f.custom_column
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

      // If no saved layout, build a Dynamic default layout using defaultSections as a blueprint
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

  // -- Save: persist only custom fields and the layout configuration to backend --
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
          columns: sec.columns,
          emptyCols: sec.emptyCols,
          hidden: sec.hidden,
          read_only: sec.read_only,
          mandatory: sec.mandatory,
          fields: sec.fields.map((f) => {
            const camelFieldname = SNAKE_TO_CAMEL[f.fieldname] || f.fieldname;
            const isCustom = !f.is_default;
            return {
              fieldname: camelFieldname,
              label: f.label,
              is_custom: isCustom,
              fieldtype: f.fieldtype,
              options: f.options || "",
              required: f.required,
              hidden: f.hidden,
              read_only: f.read_only,
              custom_column: f.custom_column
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

      showToast("? Form layout saved successfully");
      onSave?.();
    } catch (e) {
      console.error("Save failed", e);
      showToast("? Save failed", false);
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreDefaults = async () => {
    if (!window.confirm(`Are you sure you want to restore the default layout for ${doctype}? This will wipe your custom layout configurations (but keep your custom fields).`)) return;

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const checkRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}_form_layout`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (checkRes.ok) {
        const data = await checkRes.json();
        const existingRecord = data.find((f) => f.fieldname === `${doctype.toLowerCase()}_form_layout`);
        if (existingRecord && existingRecord.id) {
          await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
          });
        }
      }
      showToast("? Default layout restored");
      loadSections(); // Reload the UI layout from our fixed DEFAULT_SECTIONS
      if (onSave) onSave();
    } catch (e) {
      console.error("Restore failed", e);
      showToast("? Restore failed", false);
    } finally {
      setSaving(false);
    }
  };

  // -- Add Field -------------------------------------------------------------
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

    // Check if adding to a custom column
    if (showAddField?.targetCustomCol) {
      field.custom_column = showAddField.targetCustomCol;
    }

    setSections((prev) => {
      const next = prev.map((s, i) => {
        if (i === showAddField.secIdx) {
          const updated = { ...s, fields: [...s.fields, field] };
          if (showAddField.targetCustomCol && !s.fields.some(f => f.custom_column === showAddField.targetCustomCol)) {
            updated.emptyCols = Math.max(0, (updated.emptyCols || 0) - 1);
          }
          return updated;
        }
        return s;
      });
      return next;
    });

    setNewField({ label: "", fieldtype: "Data", options: "", required: false });
    setShowAddField(null);
    showToast(`? "${field.label}" added`);
  };

  // -- Delete Field ---------------------------------------------------------
  const handleDeleteField = (secIdx, fieldIdx) => {
    const field = sections[secIdx].fields[fieldIdx];
    setSections((prev) =>
      prev.map((s, i) =>
        i === secIdx
          ? { ...s, fields: s.fields.filter((_, fi) => fi !== fieldIdx) }
          : s
      )
    );
    showToast(`"${field.label}" removed`);
  };

  // -- Edit Field ------------------------------------------------------------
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
    showToast("? Field updated");
  };

  const updateFieldProp = (secIdx, fieldIdx, prop, value) => {
    setSections((prev) => {
      const next = [...prev];
      const sec = { ...next[secIdx] };
      const fields = [...sec.fields];
      fields[fieldIdx] = { ...fields[fieldIdx], [prop]: value };
      sec.fields = fields;
      next[secIdx] = sec;
      return next;
    });
  };

  // -- Section rename --------------------------------------------------------
  const handleRenameSection = (secIdx, newLabel) => {
    setSections((prev) =>
      prev.map((s, i) => (i === secIdx ? { ...s, label: newLabel } : s))
    );
  };

  // -- Add Section -----------------------------------------------------------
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
    showToast(`? Section "${newSec.label}" added`);
  };

  const handleAddSectionBelow = (secIdx) => {
    const newSec = {
      key: `custom_section_${Date.now()}`,
      label: "No Label",
      fields: [],
      is_custom: true,
    };
    setSections((prev) => {
      const next = [...prev];
      next.splice(secIdx + 1, 0, newSec);
      return next;
    });
    setActiveSection(secIdx + 1);
    setShowSectionMenu(null);
    showToast("? Section added");

    setTimeout(() => {
      const el = document.getElementById(`section-${secIdx + 1}`);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleAddColumn = (secIdx) => {
    setSections((prev) =>
      prev.map((s, i) =>
        i === secIdx ? { ...s, emptyCols: (s.emptyCols || 0) + 1 } : s
      )
    );
  };

  const handleRemoveColumn = (secIdx) => {
    const sec = sections[secIdx];
    if ((sec.emptyCols || 0) <= 0) {
      showToast("Default columns cannot be removed", false);
      return;
    }

    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== secIdx) return s;
        return { ...s, emptyCols: s.emptyCols - 1 };
      })
    );
  };

  const updateActiveSectionProp = (prop, value) => {
    setSections((prev) =>
      prev.map((s, i) => (i === activeSection ? { ...s, [prop]: value } : s))
    );
  };

  const updateSectionProp = (secIdx, prop, value) => {
    setSections((prev) =>
      prev.map((s, i) => (i === secIdx ? { ...s, [prop]: value } : s))
    );
  };

  // -- Delete Section --------------------------------------------------------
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

  // -- Drag & Drop -----------------------------------------------------------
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
        <div className="cfm-panel" onClick={(e) => { e.stopPropagation(); setShowFieldMenu(null); }}>

          {/* Header */}
          <div className="cfm-header">
            <div className="cfm-header-left">
              <button
                className="cfm-btn cfm-btn-ghost"
                style={{ padding: "4px", marginRight: 8, display: "flex", alignItems: "center", justifyContent: "center" }}
                onClick={() => setShowLeftSidebar(!showLeftSidebar)}
                title="Toggle Sections Sidebar"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              </button>
              <span className="cfm-title">Customize Form</span>
              <span className="cfm-doctype-badge">{doctype}</span>
            </div>
            <div className="cfm-header-actions">
              <button className="cfm-btn cfm-btn-ghost" onClick={onClose}>Cancel</button>
              <button className="cfm-btn cfm-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving—" : "Save Changes"}
              </button>
              <button className="cfm-close" onClick={onClose}>—</button>
            </div>
          </div>

          {/* body */}
          <div className="cfm-body">

            {/* Sidebar */}
            {showLeftSidebar && (
              <div className="cfm-sidebar">
                <div className="cfm-sidebar-header">Sections</div>
                {sections.map((sec, i) => (
                  <div
                    key={sec.key}
                    className={`cfm-section-tab ${i === activeSection ? "active" : ""}`}
                    onClick={() => {
                      setActiveSection(i);
                      setShowAddField(null);
                      // scroll to section
                      const el = document.getElementById(`section-${i}`);
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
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
            )}

            {/* Main */}
            <div className="cfm-main">
              {sections.map((currentSection, secIdx) => (
                <div key={currentSection.key} id={`section-${secIdx}`} className={`cfm-section-container ${activeSection === secIdx ? 'active-main-section' : ''}`} onClick={() => { setActiveSection(secIdx); setShowAddField(null); }} style={{ opacity: currentSection.hidden ? 0.4 : 1 }}>
                  {/* Section header */}
                  <div className="cfm-section-head">
                    <div className="cfm-section-label-wrap">
                      <input
                        className="cfm-section-name-input"
                        value={currentSection.label}
                        onChange={(e) => handleRenameSection(secIdx, e.target.value)}
                        disabled={!currentSection.is_custom}
                        title={currentSection.is_custom ? "Click to rename" : "Default section"}
                      />
                      {currentSection.is_custom && (
                        <span style={{ fontSize: 11, color: "#6366f1", fontWeight: 600 }}>Custom</span>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", position: "relative" }}>
                      {/* Hide standard hint if menu is active */}
                      {showSectionMenu !== secIdx && <span className="cfm-hint" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><GripVertical size={14} /> Drag to reorder fields</span>}

                      <button
                        className="cfm-section-menu-btn"
                        onClick={() => setShowSectionMenu(showSectionMenu === secIdx ? null : secIdx)}
                      >
                        ...
                      </button>

                      {showSectionMenu === secIdx && (
                        <div className="cfm-section-dropdown">
                          <div className="cfm-dropdown-group-label">SECTION</div>
                          <button className="cfm-dropdown-item" onClick={() => handleAddSectionBelow(secIdx)}>Add section below</button>
                          <button className="cfm-dropdown-item" onClick={() => { setShowSectionMenu(null); handleDeleteSection(secIdx); }}>Remove section</button>

                          <div className="cfm-dropdown-group-label" style={{ marginTop: 8 }}>COLUMN</div>
                          <button className="cfm-dropdown-item" onClick={() => { setShowSectionMenu(null); handleAddColumn(secIdx); }}>Add column</button>
                          <button className="cfm-dropdown-item" onClick={() => { setShowSectionMenu(null); handleRemoveColumn(secIdx); }}>Remove column</button>

                          <div className="cfm-dropdown-group-label" style={{ marginTop: 8 }}>PROPERTIES</div>
                          <button className="cfm-dropdown-item" onClick={() => { setShowSectionMenu(null); updateSectionProp(secIdx, 'hidden', !currentSection.hidden); }}>
                            {currentSection.hidden ? 'Unhide Section' : 'Hide Section'}
                          </button>
                          <button className="cfm-dropdown-item" onClick={() => { setShowSectionMenu(null); updateSectionProp(secIdx, 'read_only', !currentSection.read_only); }}>
                            {currentSection.read_only ? 'Remove Read Only' : 'Make Read Only'}
                          </button>
                          <button className="cfm-dropdown-item" onClick={() => { setShowSectionMenu(null); updateSectionProp(secIdx, 'mandatory', !currentSection.mandatory); }}>
                            {currentSection.mandatory ? 'Make Optional' : 'Make Mandatory'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Fields Container */}
                  {(() => {
                    const normalFields = [];
                    const customColumns = {};
                    currentSection.fields.forEach((f, flatIdx) => {
                      if (f.custom_column) {
                        if (!customColumns[f.custom_column]) customColumns[f.custom_column] = [];
                        customColumns[f.custom_column].push({ field: f, flatIdx });
                      } else {
                        normalFields.push({ field: f, flatIdx });
                      }
                    });

                    return (
                      <div className="cfm-section-columns-wrapper" style={{ display: 'grid', gridTemplateColumns: `repeat(${(currentSection.columns || 3) + Object.keys(customColumns).length + (currentSection.emptyCols || 0)}, minmax(160px, 1fr))`, gap: '16px', overflowX: 'auto', paddingBottom: 8 }}>

                        {/* Populated Grid */}
                        <div style={{ gridColumn: `span ${currentSection.columns || 3}` }}>
                          {normalFields.length === 0 && showAddField?.secIdx !== secIdx ? (
                            <div className="cfm-empty-section">
                              <button
                                className="cfm-btn-add-field-empty"
                                onClick={() => { setActiveSection(secIdx); setShowAddField({ secIdx }); }}
                              >Add field</button>
                            </div>
                          ) : (
                            <div className="cfm-fields-grid" style={{ gridTemplateColumns: `repeat(${currentSection.columns || 3}, 1fr)` }}>
                              {normalFields.map(({ field, flatIdx: fi }) => {
                                const isDragging = dragState.dragging?.secIdx === secIdx && dragState.dragging?.fieldIdx === fi;
                                const isDragOver = dragState.over?.secIdx === secIdx && dragState.over?.fieldIdx === fi;

                                return (
                                  <div
                                    key={field.fieldname + fi}
                                    className={["cfm-field-card", isDragging ? "dragging" : "", isDragOver ? "drag-over" : "", field.is_custom ? "custom-field" : ""].join(" ")}
                                    draggable={true}
                                    onDragStart={(e) => handleDragStart(secIdx, fi, e)}
                                    onDragOver={(e) => handleDragOver(e, secIdx, fi)}
                                    onDrop={(e) => handleDrop(e, secIdx, fi)}
                                    onDragEnd={handleDragEnd}
                                    style={{ opacity: field.hidden ? 0.5 : 1 }}
                                  >
                                    <div className="cfm-field-label">
                                      {field.label}
                                      {field.required && <span className="cfm-required-dot" title="Required">*</span>}
                                    </div>
                                    <div className={`cfm-fake-input ${['Select', 'Link'].includes(field.fieldtype) ? 'cfm-fake-select' : ''}`}>
                                    </div>

                                    <button
                                      className="cfm-field-menu-btn"
                                      onClick={(e) => { e.stopPropagation(); setShowFieldMenu({ secIdx, fieldIdx: fi }); }}
                                    >
                                      ...
                                    </button>

                                    {showFieldMenu?.secIdx === secIdx && showFieldMenu?.fieldIdx === fi && (
                                      <div className="cfm-field-dropdown" onClick={(e) => e.stopPropagation()}>
                                        <button className="cfm-dropdown-item" onClick={() => { setShowFieldMenu(null); setEditingField({ sectionIdx: secIdx, fieldIdx: fi, field: { ...field } }); }}>Edit</button>
                                        <button className="cfm-dropdown-item" style={{ color: '#ef4444' }} onClick={() => { setShowFieldMenu(null); handleDeleteField(secIdx, fi); }}>Remove</button>
                                        <div style={{ height: 1, background: '#e5e7eb', margin: '4px 0' }} />
                                        <button className="cfm-dropdown-item" onClick={() => { setShowFieldMenu(null); updateFieldProp(secIdx, fi, 'hidden', !field.hidden); }}>
                                          {field.hidden ? 'Unhide' : 'Hide'}
                                        </button>
                                        <button className="cfm-dropdown-item" onClick={() => { setShowFieldMenu(null); updateFieldProp(secIdx, fi, 'read_only', !field.read_only); }}>
                                          {field.read_only ? 'Remove Read Only' : 'Make Read Only'}
                                        </button>
                                        <button className="cfm-dropdown-item" onClick={() => { setShowFieldMenu(null); updateFieldProp(secIdx, fi, 'required', !field.required); }}>
                                          {field.required ? 'Make Optional' : 'Make Mandatory'}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}

                              {/* Add Field card */}
                              {(!showAddField || showAddField.secIdx !== secIdx || showAddField.targetCustomCol) && (
                                <button
                                  className="cfm-add-field-card"
                                  onClick={(e) => { e.stopPropagation(); setActiveSection(secIdx); setShowAddField({ secIdx }); }}
                                >
                                  <span style={{ fontSize: 18 }}>+</span>
                                  <span>Add Field</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Custom Columns */}
                        {Object.entries(customColumns).map(([colKey, fields], colIdx) => (
                          <div key={colKey} className="cfm-custom-column" style={{ border: '1px dashed #cbd5e1', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px', background: '#fdfaf6' }}>
                            {fields.map(({ field, flatIdx: fi }) => {
                              const isDragging = dragState.dragging?.secIdx === secIdx && dragState.dragging?.fieldIdx === fi;
                              const isDragOver = dragState.over?.secIdx === secIdx && dragState.over?.fieldIdx === fi;
                              return (
                                <div
                                  key={field.fieldname + fi}
                                  className={["cfm-field-card", isDragging ? "dragging" : "", isDragOver ? "drag-over" : "", field.is_custom ? "custom-field" : ""].join(" ")}
                                  draggable={true}
                                  onDragStart={(e) => handleDragStart(secIdx, fi, e)}
                                  onDragOver={(e) => handleDragOver(e, secIdx, fi)}
                                  onDrop={(e) => handleDrop(e, secIdx, fi)}
                                  onDragEnd={handleDragEnd}
                                  style={{ margin: 0, opacity: field.hidden ? 0.4 : 1 }}
                                >
                                  <div className="cfm-field-label">
                                    {field.label}
                                    {field.required && <span className="cfm-required-dot" title="Required">*</span>}
                                  </div>
                                  <div className={`cfm-fake-input ${['Select', 'Link'].includes(field.fieldtype) ? 'cfm-fake-select' : ''}`}></div>

                                  <button
                                    className="cfm-field-menu-btn"
                                    onClick={(e) => { e.stopPropagation(); setShowFieldMenu({ secIdx, fieldIdx: fi }); }}
                                  >
                                    ...
                                  </button>

                                  {showFieldMenu?.secIdx === secIdx && showFieldMenu?.fieldIdx === fi && (
                                    <div className="cfm-field-dropdown" onClick={(e) => e.stopPropagation()}>
                                      <button className="cfm-dropdown-item" onClick={() => { setShowFieldMenu(null); setEditingField({ sectionIdx: secIdx, fieldIdx: fi, field: { ...field } }); }}>Edit</button>
                                      <button className="cfm-dropdown-item" style={{ color: '#ef4444' }} onClick={() => { setShowFieldMenu(null); handleDeleteField(secIdx, fi); }}>Remove</button>
                                      <div style={{ height: 1, background: '#e5e7eb', margin: '4px 0' }} />
                                      <button className="cfm-dropdown-item" onClick={() => { setShowFieldMenu(null); updateFieldProp(secIdx, fi, 'hidden', !field.hidden); }}>
                                        {field.hidden ? 'Unhide' : 'Hide'}
                                      </button>
                                      <button className="cfm-dropdown-item" onClick={() => { setShowFieldMenu(null); updateFieldProp(secIdx, fi, 'read_only', !field.read_only); }}>
                                        {field.read_only ? 'Remove Read Only' : 'Make Read Only'}
                                      </button>
                                      <button className="cfm-dropdown-item" onClick={() => { setShowFieldMenu(null); updateFieldProp(secIdx, fi, 'required', !field.required); }}>
                                        {field.required ? 'Make Optional' : 'Make Mandatory'}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )
                            })}

                            {(!showAddField || showAddField.secIdx !== secIdx || showAddField.targetCustomCol !== colKey) && (
                              <button
                                className="cfm-btn-add-field-empty"
                                style={{ border: 'none', background: '#e2e8f0', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveSection(secIdx);
                                  setShowAddField({ secIdx, targetCustomCol: colKey });
                                }}
                              >Add field</button>
                            )}
                          </div>
                        ))}

                        {/* Empty Columns */}
                        {Array.from({ length: currentSection.emptyCols || 0 }).map((_, colIdx) => (
                          <div
                            key={`empty-col-${colIdx}`}
                            style={{ border: '1px dashed #cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', minHeight: '120px' }}
                            onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
                            onDrop={(e) => {
                              e.preventDefault();
                              const { dragging } = dragState;
                              if (!dragging) return;

                              setSections(prev => {
                                const next = prev.map(s => ({ ...s, fields: [...s.fields] }));
                                const fieldToMove = next[dragging.secIdx].fields[dragging.fieldIdx];
                                next[dragging.secIdx].fields.splice(dragging.fieldIdx, 1);

                                const targetSec = next[secIdx];
                                targetSec.emptyCols = Math.max(0, (targetSec.emptyCols || 0) - 1);
                                fieldToMove.custom_column = 'custom_col_' + Date.now();
                                targetSec.fields.push(fieldToMove);
                                return next;
                              });
                              setDragState({ dragging: null, over: null });
                            }}
                          >
                            <button
                              className="cfm-btn-add-field-empty"
                              style={{ border: 'none', background: '#e2e8f0', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}
                              onClick={(e) => { e.stopPropagation(); setActiveSection(secIdx); setShowAddField({ secIdx, targetCustomCol: 'custom_col_' + Date.now() }); }}
                            >Add field</button>
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                  {/* Add Field Form */}
                  {showAddField?.secIdx === secIdx && (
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
                            : "—"}
                        </strong>
                      </div>

                      <div className="cfm-form-actions">
                        <button
                          className="cfm-btn cfm-btn-ghost"
                          onClick={() => { setShowAddField(null); setNewField({ label: "", fieldtype: "Data", options: "", required: false }); }}
                        >Cancel</button>
                        <button
                          className="cfm-btn cfm-btn-primary"
                          onClick={handleAddField}
                          disabled={!newField.label.trim()}
                        >Add Field</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Right Sidebar for Section Properties */}
            {sections[activeSection] && (
              <div className="cfm-right-sidebar">
                <div className="cfm-right-sidebar-header">Section Properties</div>
                <div className="cfm-right-sidebar-content">

                  <div className="cfm-form-field" style={{ marginBottom: 16 }}>
                    <label className="cfm-form-label" style={{ marginBottom: 4 }}>Label</label>
                    <input
                      className="cfm-form-input"
                      value={sections[activeSection].label || ""}
                      onChange={(e) => updateActiveSectionProp("label", e.target.value)}
                      disabled={!sections[activeSection].is_custom}
                    />
                  </div>



                  <div className="cfm-form-field" style={{ marginBottom: 24 }}>
                    <label className="cfm-form-label" style={{ marginBottom: 4 }}>Name</label>
                    <input
                      className="cfm-form-input"
                      value={sections[activeSection].fieldname || sections[activeSection].key || ""}
                      disabled
                      style={{ background: '#f8fafc', color: '#64748b' }}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, color: "#374151" }}>
                      <input type="checkbox" checked={!!sections[activeSection].hidden} onChange={(e) => updateActiveSectionProp("hidden", e.target.checked)} style={{ width: 15, height: 15, accentColor: "#1d4ed8" }} />
                      Hidden
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, color: "#374151" }}>
                      <input type="checkbox" checked={!!sections[activeSection].read_only} onChange={(e) => updateActiveSectionProp("read_only", e.target.checked)} style={{ width: 15, height: 15, accentColor: "#1d4ed8" }} />
                      Read Only
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, color: "#374151" }}>
                      <input type="checkbox" checked={!!sections[activeSection].mandatory} onChange={(e) => updateActiveSectionProp("mandatory", e.target.checked)} style={{ width: 15, height: 15, accentColor: "#1d4ed8" }} />
                      Mandatory
                    </label>
                  </div>


                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="cfm-footer">
            <span className="cfm-footer-hint">
              Changes apply globally to all {doctype} forms
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="cfm-btn cfm-btn-ghost" onClick={handleRestoreDefaults} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><History size={14} /> Restore Defaults</button>
              <button className="cfm-btn cfm-btn-ghost" onClick={loadSections} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><RefreshCw size={14} /> Reset</button>
              <button className="cfm-btn cfm-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving—" : "Save Changes"}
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



