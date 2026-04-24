import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CreateUserModal from "../user/CreateUserModal";
import NewSourcePage from "../subModals/NewSourcePage";
import CustomizeFormModal from "../CustomizeFormModal";
import NewGenderPage from "../subModals/NewGenderPage";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #f4f5f7;
    color: #1a1a1a;
  }

  .lead-page {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
    font-size: 15px;
  }

  /* ── Top bar ── */
  .topbar {
    height: 60px;
    background: #fff;
    border-bottom: 1px solid #e2e6ea;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
    flex-shrink: 0;
    gap: 16px;
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
  }

  .menu-icon {
    background: none;
    border: none;
    cursor: pointer;
    color: #6c7680;
    padding: 8px;
    display: flex;
    align-items: center;
    border-radius: 6px;
    flex-shrink: 0;
  }
  .menu-icon:hover { background: #f4f5f7; }

  .lead-title {
    font-size: 20px;
    font-weight: 600;
    color: #111827;
    white-space: nowrap;
  }

  .not-saved-badge {
    font-size: 13px;
    color: #e67e22;
    background: #fef3e2;
    border: 1px solid #f8d9a0;
    border-radius: 6px;
    padding: 4px 12px;
    white-space: nowrap;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .tb-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border: 1px solid #e2e6ea;
    border-radius: 8px;
    background: white;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    color: #374151;
    font-family: inherit;
    white-space: nowrap;
    transition: background 0.12s;
  }
  .tb-btn:hover { background: #f4f5f7; }

  .tb-btn-icon {
    width: 36px;
    height: 36px;
    border: 1px solid #e2e6ea;
    border-radius: 8px;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #6b7280;
    transition: background 0.12s;
  }
  .tb-btn-icon:hover { background: #f4f5f7; }

  .save-btn {
    padding: 8px 24px;
    background: #111827;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.12s;
  }
  .save-btn:hover { background: #1f2937; }

  /* ── Body layout ── */
  .body-wrap {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  /* ── Left panel ── */
  .left-panel {
    width: 260px;
    flex-shrink: 0;
    border-right: 1px solid #e2e6ea;
    background: white;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  .avatar-box {
    padding: 32px 24px 24px;
    border-bottom: 1px solid #f1f3f5;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }

  .avatar-circle {
    width: 140px;
    height: 140px;
    background: #e9ecef;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36px;
    font-weight: 700;
    color: #6b7280;
    letter-spacing: 1px;
  }

  .meta-items {
    padding: 20px 0;
    flex: 1;
  }

  .meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 24px;
    cursor: pointer;
    transition: background 0.12s;
    color: #374151;
    font-size: 14px;
  }
  .meta-row:hover { background: #f9fafb; }

  .meta-row-left {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #6b7280;
  }

  .meta-add {
    background: none;
    border: none;
    cursor: pointer;
    color: #9ca3af;
    padding: 4px;
    display: flex;
    align-items: center;
    border-radius: 4px;
    transition: color 0.12s;
  }
  .meta-add:hover { color: #374151; }

  .meta-divider {
    height: 1px;
    background: #f1f3f5;
    margin: 10px 24px;
  }

  .meta-footer {
    padding: 20px 24px;
    border-top: 1px solid #e2e6ea;
  }

  .meta-counts {
    display: flex;
    align-items: center;
    gap: 16px;
    font-size: 14px;
    color: #6b7280;
    margin-bottom: 14px;
  }

  .meta-count-item {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }
  .meta-count-item:hover { color: #374151; }

  .follow-btn {
    background: none;
    border: 1px solid #e2e6ea;
    border-radius: 6px;
    padding: 5px 14px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    color: #374151;
    font-family: inherit;
    letter-spacing: 0.3px;
    transition: background 0.12s;
  }
  .follow-btn:hover { background: #f4f5f7; }

  .meta-audit {
    font-size: 12.5px;
    color: #9ca3af;
    line-height: 1.8;
    margin-top: 12px;
  }

  /* ── Right content area ── */
  .right-area {
    flex: 1;
    overflow-y: auto;
    background: #f4f5f7;
  }

  /* ── Tabs ── */
  .tabs-bar {
    background: white;
    border-bottom: 1px solid #e2e6ea;
    padding: 0 32px;
    display: flex;
    gap: 0;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .tab {
    padding: 16px 24px;
    font-size: 15px;
    font-weight: 500;
    color: #6b7280;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    background: none;
    border-top: none;
    border-left: none;
    border-right: none;
    font-family: inherit;
    transition: color 0.15s;
    white-space: nowrap;
  }
  .tab:hover { color: #111827; }
  .tab.active {
    color: #111827;
    border-bottom-color: #111827;
  }

  /* ── Form content ── */
  .form-content {
    padding: 0 0 56px;
  }

  /* ── Section ── */
  .form-section {
    background: white;
    border-bottom: 1px solid #e2e6ea;
    margin-bottom: 0;
  }

  .section-header-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 32px;
    cursor: pointer;
    border-bottom: 1px solid #f1f3f5;
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #111827;
  }

  .section-chevron {
    color: #9ca3af;
    transition: transform 0.2s;
  }
  .section-chevron.open { transform: rotate(180deg); }

  .section-body {
    padding: 12px 32px 28px;
  }

  /* ── Three col form grid ── */
  .form-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0;
  }

  .form-field {
    padding: 14px 20px 14px 0;
    border-bottom: 1px solid #f1f3f5;
  }

  .form-field:nth-child(3n) {
    padding-right: 0;
  }

  .field-label {
    font-size: 13px;
    font-weight: 600;
    color: #6b7280;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .required-star { color: #e53e3e; }

  .field-input {
    width: 100%;
    height: 40px;
    padding: 0 14px;
    border: 1.5px solid #e2e6ea;
    border-radius: 8px;
    font-size: 15px;
    font-family: inherit;
    color: #111827;
    background: white;
    outline: none;
    transition: border-color 0.15s;
  }
  .field-input:focus {
    border-color: #4263eb;
    box-shadow: 0 0 0 3px rgba(66,99,235,0.08);
  }
  .field-input:read-only {
    background: #f9fafb;
    color: #6b7280;
  }

  .field-select {
    width: 100%;
    height: 40px;
    padding: 0 14px;
    border: 1.5px solid #e2e6ea;
    border-radius: 8px;
    font-size: 15px;
    font-family: inherit;
    color: #111827;
    background: white;
    outline: none;
    cursor: pointer;
    transition: border-color 0.15s;
  }
  .field-select:focus { border-color: #4263eb; }

  .field-checkbox-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    font-size: 14px;
    color: #374151;
    cursor: pointer;
  }

  .field-checkbox-row input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: #4263eb;
    cursor: pointer;
  }

  /* Searchable Dropdown */
 /* Improved Dropdown Styles */
.searchable-wrapper {
  position: relative;
  width: 100%;
}

.dropdown-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  border: 1.5px solid #dee2e6;
  border-radius: 12px;
  margin-top: 8px;
  max-height: 320px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.dropdown-item {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.15s;
  border-bottom: 1px solid #f1f3f5;
}
.dropdown-item:hover { background: #f8f9fa; }

.dropdown-item:last-child {
  border-bottom: none;
}

.dropdown-divider {
  height: 1px;
  background: #e9ecef;
  margin: 8px 0;
}

.create-new-link {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #4263eb;
  font-weight: 600;
  transition: background 0.15s;
}
.create-new-link:hover { background: #f8f9fa; }

.advanced-search-link {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
  transition: background 0.15s;
  border-top: 1px solid #e9ecef;
}
.advanced-search-link:hover { background: #f8f9fa; color: #4263eb; }

  /* Loading / Error */
  .center {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    background: #f4f5f7;
  }

  .spinner {
    border: 3px solid #e2e6ea;
    border-top: 3px solid #4263eb;
    border-radius: 50%;
    width: 42px;
    height: 42px;
    animation: spin 0.9s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .error-box {
    background: #fef2f2;
    color: #dc2626;
    padding: 24px 32px;
    border-radius: 12px;
    text-align: center;
    font-size: 15px;
  }

  .retry-btn {
    margin-top: 16px;
    padding: 10px 24px;
    background: #dc2626;
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-family: inherit;
    font-size: 14px;
  }

  @media (max-width: 900px) {
    .form-grid { grid-template-columns: repeat(2, 1fr); }
    .left-panel { display: none; }
  }

  @media (max-width: 600px) {
    .form-grid { grid-template-columns: 1fr; }
  }
`;

const timeAgo = (dateString) => {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  return `${mins} min ago`;
};

const SECTIONS = ['Details', 'Activities', 'Notes', 'Connections'];

const STATUS_OPTIONS = ["Lead", "Open", "Replied", "Opportunity", "Quotation", "Lost Quotation", "Interested", "Converted", "Do Not Contact"];
const LEAD_TYPE_OPTIONS = ["", "Client", "Channel Partner", "Consultant"];
const REQUEST_TYPE_OPTIONS = ["", "Product Enquiry", "Request for Information", "Suggestions", "Other"];
const EMPLOYEE_COUNT_OPTIONS = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
const QUALIFICATION_OPTIONS = ["Unqualified", "In Process", "Qualified"];


// SVG Icons
const MenuIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>;
const ChevronLeft = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>;
const ChevronRight = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>;
const PrintIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>;
const MoreIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" /></svg>;
const PlusIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>;
const UserIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>;
const AttachIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>;
const TagIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg>;
const ShareIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></svg>;
const HeartIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>;
const CommentIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
const ChevronDown = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>;

// Add this component before the main LeadScreen component
function AdvancedSearchableDropdown({
  options,
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  onAdvancedSearch,
  onNavigateToDetail,
  canNavigate = false,
  loading = false,
  showCreateModal = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt =>
    opt?.toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  const handleSelect = (opt) => {
    onChange(opt);
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <div className="searchable-wrapper" ref={dropdownRef} style={{ flex: 1 }}>
        <input
          type="text"
          className="field-input"
          value={searchTerm || value || ""}
          onClick={() => !loading && setIsOpen(true)}
          onChange={(e) => { setSearchTerm(e.target.value); setIsOpen(true); }}
          placeholder={loading ? `Loading ${entityName}...` : placeholder}
          disabled={loading}
        />
        {isOpen && !loading && (
          <div className="dropdown-list">
            <input
              type="text"
              className="field-input"
              style={{ margin: "8px", width: "calc(100% - 16px)" }}
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
            {filteredOptions.slice(0, 15).map(opt => (
              <div key={opt} className="dropdown-item" onClick={() => handleSelect(opt)}>
                {opt}
              </div>
            ))}
            {filteredOptions.length === 0 && searchTerm && (
              <div className="create-new-link" onClick={() => { onCreateNew?.(); setIsOpen(false); }}>
                + Create new {entityName}: "{searchTerm}"
              </div>
            )}
            <div className="dropdown-divider" style={{ height: '1px', background: '#e9ecef', margin: '8px 0' }} />
            <div className="create-new-link" onClick={() => { onCreateNew?.(); setIsOpen(false); }}>
              + Create a new {entityName}
            </div>
            <div className="dropdown-divider" style={{ height: '1px', background: '#e9ecef', margin: '8px 0' }} />
            <div className="advanced-search-link" onClick={() => { onAdvancedSearch?.(); setIsOpen(false); }}>
              Advanced Search
            </div>
          </div>
        )}
      </div>
      {canNavigate && onNavigateToDetail && value && (
        <button
          type="button"
          onClick={onNavigateToDetail}
          style={{
            height: "40px",
            width: "40px",
            padding: "0",
            border: "1.5px solid #dee2e6",
            borderRadius: "8px",
            background: "#fff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#f8f9fa";
            e.currentTarget.style.borderColor = "#4263eb";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#fff";
            e.currentTarget.style.borderColor = "#dee2e6";
          }}
          title={`View ${value} details`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" />
            <path d="M12 12V16" />
            <path d="M12 8H12.01" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default function LeadScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("Details");
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);

  // Dropdown options state
  const [salutationOptions, setSalutationOptions] = useState([]);
  const [salutationsLoading, setSalutationsLoading] = useState(false);
  const [genderOptions, setGenderOptions] = useState([]);
  const [gendersLoading, setGendersLoading] = useState(false);
  const [sourceOptions, setSourceOptions] = useState([]);
  const [sourcesLoading, setSourcesLoading] = useState(false);
  const [showCreateGenderModal, setShowCreateGenderModal] = useState(false);
  const [showCreateSalutationModal, setShowCreateSalutationModal] = useState(false);
  const [showCreateSourceModal, setShowCreateSourceModal] = useState(false);

  // Add these states with your other states
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showUserAdvSearch, setShowUserAdvSearch] = useState(false);
  const [userAdvSearch, setUserAdvSearch] = useState("");
  const [showGenderAdvSearch, setShowGenderAdvSearch] = useState(false);
  const [genderAdvSearch, setGenderAdvSearch] = useState("");
  const [showSalutationAdvSearch, setShowSalutationAdvSearch] = useState(false);
  const [salutationAdvSearch, setSalutationAdvSearch] = useState("");
  const [showSourceAdvSearch, setShowSourceAdvSearch] = useState(false);
  const [sourceAdvSearch, setSourceAdvSearch] = useState("");
  const [salutationIdMap, setSalutationIdMap] = useState({});
  const [genderIdMap, setGenderIdMap] = useState({});

  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [territoriesLoading, setTerritoriesLoading] = useState(false);
  const [showTerritoryAdvSearch, setShowTerritoryAdvSearch] = useState(false);
  const [territoryAdvSearch, setTerritoryAdvSearch] = useState("");
  const [showCreateTerritoryModal, setShowCreateTerritoryModal] = useState(false);
  const [territoryIdMap, setTerritoryIdMap] = useState({});

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [customFields, setCustomFields] = useState([]);
  const [activities, setActivities] = useState([]);
  const [showActionDropdown, setShowActionDropdown] = useState(false);

  const [marketSegmentOptions, setMarketSegmentOptions] = useState([]);
  const [marketSegmentIdMap, setMarketSegmentIdMap] = useState({});
  const [marketSegmentsLoading, setMarketSegmentsLoading] = useState(false);

  const [countryOptions, setCountryOptions] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(false);

  const [industryOptions, setIndustryOptions] = useState([]);
  const [industriesLoading, setIndustriesLoading] = useState(false);
  const [industryIdMap, setIndustryIdMap] = useState({});

  const [campaignOptions, setCampaignOptions] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);
  const [campaignIdMap, setCampaignIdMap] = useState({});


  const handleNavigateToIndustry = () => {
    const selected = form?.industry;
    if (selected && industryIdMap[selected]) {
      navigate(`/industries/${industryIdMap[selected]}`);
    } else {
      alert("Please select valid industry");
    }
  };

  const handleNavigateToCampaign = () => {
  const selected = form?.campaignName;
  if (selected && campaignIdMap[selected]) {
    navigate(`/campaigns/${campaignIdMap[selected]}`);
  }
};

  const fetchCountryOptions = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const rawData = await res.json();
        const data = Array.isArray(rawData[0]) ? rawData.flat() : rawData;
        setCountryOptions(data.map(c => c.country_name));
      }
    } catch (err) { console.error("Country fetch error", err); } 
    finally { setCountriesLoading(false); }
  };

  const fetchIndustryOptions = async () => {
    setIndustriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/industries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Changed i.name to i.industry_name
        setIndustryOptions(data.map(i => i.industry_name)); 
        const idMap = {};
        // Changed i.name to i.industry_name
        data.forEach(i => { idMap[i.industry_name] = i.id; }); 
        setIndustryIdMap(idMap);
      }
    } catch (err) { console.error("Industry fetch error", err); } 
    finally { setIndustriesLoading(false); }
  };

  const fetchCampaignOptions = async () => {
    setCampaignsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/campaigns`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Changed c.name to c.campaign_name
        setCampaignOptions(data.map(c => c.campaign_name)); 
        const idMap = {};
        // Changed c.name to c.campaign_name
        data.forEach(c => { idMap[c.campaign_name] = c.id; }); 
        setCampaignIdMap(idMap);
      }
    } catch (err) { console.error("Campaign fetch error", err); } 
    finally { setCampaignsLoading(false); }
  };

  const fetchMarketSegmentOptions = async () => {
    setMarketSegmentsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/market-segments/details`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMarketSegmentOptions(data.map(item => item.name));
        const idMap = {};
        data.forEach(item => { idMap[item.name] = item.id; });
        setMarketSegmentIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setMarketSegmentsLoading(false); }
  };

  // Collapsed sections state
  const [collapsed, setCollapsed] = useState({
    main: false,
    contact: false,
    organization: false,
    address: true,
    qualification: true,
    additional: false,
  });

  // Editable form state
  const [form, setForm] = useState(null);

  useEffect(() => {
    const newTerritory = sessionStorage.getItem('newTerritoryCreated');
    if (newTerritory) {
      handleChange('territory', newTerritory);
      sessionStorage.removeItem('newTerritoryCreated');
      fetchTerritoryOptions();
    }
  }, [location.pathname]); // This will trigger when returning from territory page


  useEffect(() => {
    const handlePopState = () => {
      // Close all modals when back button is pressed
      if (showCreateGenderModal) setShowCreateGenderModal(false);
      if (showCreateSalutationModal) setShowCreateSalutationModal(false);
      if (showCreateSourceModal) setShowCreateSourceModal(false);
      if (showCreateUserModal) setShowCreateUserModal(false);
      if (showGenderAdvSearch) setShowGenderAdvSearch(false);
      if (showSalutationAdvSearch) setShowSalutationAdvSearch(false);
      if (showSourceAdvSearch) setShowSourceAdvSearch(false);
      if (showUserAdvSearch) setShowUserAdvSearch(false);
      if (showTerritoryAdvSearch) setShowTerritoryAdvSearch(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showCreateGenderModal, showCreateSalutationModal, showCreateSourceModal, showCreateUserModal, showGenderAdvSearch, showSalutationAdvSearch, showSourceAdvSearch, showUserAdvSearch]);

  const fetchTerritoryOptions = async () => {
    setTerritoriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const territoryNames = data.map(item => item.territory_name);
        setTerritoryOptions(territoryNames);

        // Create mapping from name to ID
        const idMap = {};
        data.forEach(item => {
          idMap[item.territory_name] = item.id;
        });
        setTerritoryIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setTerritoriesLoading(false); }
  };

  const handleNavigateToTerritory = () => {
    const selectedTerritory = form?.territory;
    if (selectedTerritory && territoryIdMap[selectedTerritory]) {
      const territoryId = territoryIdMap[selectedTerritory];
      sessionStorage.setItem('returnToLeadScreen', 'true');
      sessionStorage.setItem('leadFormData', JSON.stringify(form));
      sessionStorage.setItem('leadId', id);
      navigate(`/territories/${territoryId}`);
    } else {
      alert("Please select a valid territory first");
    }
  };

  const handleOpenTerritoryModal = () => {
    sessionStorage.setItem('leadModalOpen', 'true');
    sessionStorage.setItem('navigatingFromModal', 'true');
    sessionStorage.setItem('leadFormData', JSON.stringify(form));
    sessionStorage.setItem('leadId', id);
    navigate('/territories/new');
  };

  const handleAdvancedTerritorySearch = () => {
    setShowTerritoryAdvSearch(true);
    setTerritoryAdvSearch("");
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/users/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.users) {
          setUsers(data.users);
        }
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setUsersLoading(false);
    }
  };

  // Fetch dropdown options
  const fetchSalutationOptions = async () => {
    setSalutationsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/salutations/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalutationOptions(data.map(item => item.name));

        // Create mapping from name to ID
        const idMap = {};
        data.forEach(item => {
          idMap[item.name] = item.id;
        });
        setSalutationIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setSalutationsLoading(false); }
  };

  const fetchGenderOptions = async () => {
    setGendersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/genders/details`, {  // Change to /details endpoint
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const genderNames = data.map(item => item.name);
        setGenderOptions(genderNames);

        // Create mapping from name to ID
        const idMap = {};
        data.forEach(item => {
          idMap[item.name] = item.id;
        });
        setGenderIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setGendersLoading(false); }
  };


  const fetchSourceOptions = async () => {
    setSourcesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/sources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSourceOptions(data);
      }
    } catch (err) { console.error(err); }
    finally { setSourcesLoading(false); }
  };

  const handleNavigateToUser = () => {
    const selectedUser = users.find(u => u.email === form?.leadOwner);
    if (selectedUser && selectedUser.id && selectedUser.id > 0) {
      // Save current state before navigation
      sessionStorage.setItem('returnToLeadScreen', 'true');
      sessionStorage.setItem('leadFormData', JSON.stringify(form));
      sessionStorage.setItem('leadId', id);
      navigate(`/users/${selectedUser.id}`);
    } else {
      alert("Please select a valid user first");
    }
  };

  const handleNavigateToSalutation = () => {
    const selectedSalutation = form?.salutation;
    if (selectedSalutation && salutationIdMap[selectedSalutation]) {
      const salutationId = salutationIdMap[selectedSalutation];
      sessionStorage.setItem('returnToLeadScreen', 'true');
      sessionStorage.setItem('leadFormData', JSON.stringify(form));
      sessionStorage.setItem('leadId', id);
      navigate(`/salutations/${salutationId}`);
    } else {
      alert("Please select a valid salutation first");
    }
  };

  const handleNavigateToGender = () => {
    const selectedGender = form?.gender;
    if (selectedGender && genderIdMap[selectedGender]) {
      const genderId = genderIdMap[selectedGender];
      sessionStorage.setItem('returnToLeadScreen', 'true');
      sessionStorage.setItem('leadFormData', JSON.stringify(form));
      sessionStorage.setItem('leadId', id);
      navigate(`/genders/${genderId}`);  // Navigate to specific gender detail
    } else {
      alert("Please select a valid gender first");
    }
  };

  const handleNavigateToSource = () => {
    const selectedSource = form?.source;
    if (selectedSource) {
      sessionStorage.setItem('returnToLeadScreen', 'true');
      sessionStorage.setItem('leadFormData', JSON.stringify(form));
      sessionStorage.setItem('leadId', id);
      navigate(`/sources/${encodeURIComponent(selectedSource)}`);
    } else {
      alert("Please select a valid source first");
    }
  };

  useEffect(() => {
    const shouldReturn = sessionStorage.getItem('returnToLeadScreen');
    if (shouldReturn === 'true') {
      sessionStorage.removeItem('returnToLeadScreen');
      const savedFormData = sessionStorage.getItem('leadFormData');
      const savedLeadId = sessionStorage.getItem('leadId');

      if (savedFormData && savedLeadId === id) {
        setForm(JSON.parse(savedFormData));
        sessionStorage.removeItem('leadFormData');
        sessionStorage.removeItem('leadId');
      }
      // Refresh data
      fetchLead();
      fetchSalutationOptions();
      fetchGenderOptions();
      fetchSourceOptions();
      fetchUsers();
      fetchTerritoryOptions();
      fetchMarketSegmentOptions();
      fetchCountryOptions();
      fetchIndustryOptions();
      fetchCampaignOptions();

    }
  }, [location?.pathname]);

  useEffect(() => {
    fetchLead();
    fetchSalutationOptions();
    fetchGenderOptions();
    fetchSourceOptions();
    fetchUsers();
    fetchTerritoryOptions();
    fetchMarketSegmentOptions();
    fetchCustomFields();
    fetchCountryOptions();
    fetchIndustryOptions();
    fetchCampaignOptions();
  }, [id]);


  const fetchLead = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/leads/${id}`, {
        headers: { 'Authorization': token ? `Bearer ${token}` : {} }
      });
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      const raw = await res.json();
      setLead(raw);
      setForm({
        series: raw.series || "CRM-LEAD-.YYYY.-",
        salutation: raw.salutation || "",
        firstName: raw.first_name || "",
        middleName: raw.middle_name || "",
        lastName: raw.last_name || "",
        gender: raw.gender || "",
        status: raw.status || "Lead",
        jobTitle: raw.job_title || "",
        leadOwner: raw.lead_owner || "",
        leadType: raw.lead_type || "",
        requestType: raw.request_type || "",
        source: raw.source || "",
        email: raw.email || "",
        mobileNo: raw.mobile_no || "",
        phone: raw.phone || "",
        website: raw.website || "",
        whatsapp: raw.whatsapp || "",
        phoneExt: raw.phone_ext || "",
        organizationName: raw.organization_name || raw.company || "",
        company: raw.company || "",
        annualRevenue: raw.annual_revenue || "",
        territory: raw.territory || "",
        noOfEmployees: raw.employee_count || "1-10",
        industry: raw.industry || "",
        fax: raw.fax || "",
        marketSegment: raw.market_segment || "",
        city: raw.city || "",
        stateProvince: raw.state_province || "",
        country: raw.country || "India",
        qualificationStatus: raw.qualification_status || "Unqualified",
        qualifiedBy: raw.qualified_by || "",
        qualifiedOn: raw.qualified_on || "",
        campaignName: raw.campaign_name || "",
        printLanguage: raw.print_language || "English",
        disabled: raw.disabled || false,
        unsubscribed: raw.unsubscribed || false,
        blogSubscriber: raw.blog_subscriber || false,
        custom_fields: {}
      });
      setIsDirty(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomFields = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/custom-fields/Lead`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setCustomFields(await res.json());
    } catch (e) { console.error("Error fetching custom fields", e); }
  };

  const fetchActivities = async () => {
    if (id === 'new') return;
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/activities/Lead/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setActivities(await res.json());
    } catch (e) { console.error("Error fetching activities", e); }
  };

  const handleCustomChange = (fieldname, value) => {
    setForm(prev => ({
      ...prev,
      custom_fields: { ...prev.custom_fields, [fieldname]: value }
    }));
    setIsDirty(true);
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const leadData = {
        series: form.series,
        salutation: form.salutation,
        first_name: form.firstName,
        middle_name: form.middleName || null,
        last_name: form.lastName || null,
        gender: form.gender,
        status: form.status,
        job_title: form.jobTitle,
        lead_owner: form.leadOwner,
        lead_type: form.leadType,
        request_type: form.requestType,
        source: form.source,
        email: form.email || null,
        mobile_no: form.mobileNo || null,
        phone: form.phone || null,
        website: form.website || null,
        whatsapp: form.whatsapp || null,
        phone_ext: form.phoneExt || null,
        organization_name: form.organizationName,
        company: form.company || null,
        annual_revenue: form.annualRevenue || null,
        territory: form.territory || null,
        employee_count: form.noOfEmployees,
        industry: form.industry || null,
        fax: form.fax || null,
        market_segment: form.marketSegment || null,
        city: form.city || null,
        state_province: form.stateProvince || null,
        country: form.country,
        qualification_status: form.qualificationStatus,
        qualified_by: form.qualifiedBy || null,
        qualified_on: form.qualifiedOn || null,
        campaign_name: form.campaignName || null,
        print_language: form.printLanguage,
        disabled: form.disabled,
        unsubscribed: form.unsubscribed,
        blog_subscriber: form.blogSubscriber,
        custom_fields: form.custom_fields
      };

      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/leads/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          'Authorization': token ? `Bearer ${token}` : {}
        },
        body: JSON.stringify(leadData),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Failed to save");
      }
      await fetchLead();
      setIsDirty(false);
    } catch (err) {
      alert("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'Activities') {
      fetchActivities();
    }
  }, [activeTab]);

  const toggleSection = (key) => {
    setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const createdTime = lead?.created_at ? timeAgo(lead.created_at) : '';
  const updatedTime = lead?.updated_at ? timeAgo(lead.updated_at) : '';
  const userEmail = localStorage.getItem("user_email") || "user@company.com";

  const fullName = form ? [form.salutation, form.firstName, form.middleName, form.lastName].filter(Boolean).join(' ') : '';
  const initials = form ? ((form.firstName?.[0] || '') + (form.lastName?.[0] || '')).toUpperCase() : '?';

  if (loading) return (
    <><style>{css}</style>
      <div className="center"><div className="spinner" /></div></>
  );

  if (error) return (
    <><style>{css}</style>
      <div className="center">
        <div className="error-box">
          <p>{error}</p>
          <button className="retry-btn" onClick={fetchLead}>Retry</button>
        </div>
      </div></>
  );

  return (
    <>
      <style>{css}</style>
      <div className="lead-page">

        {/* ── Topbar ── */}
        <div className="topbar">
          <div className="topbar-left">
            <button className="menu-icon" onClick={() => navigate('/leadlist')}><MenuIcon /></button>
            <span className="lead-title">{fullName || "Lead"}</span>
            {isDirty && <span className="not-saved-badge">Not Saved</span>}
          </div>
          <div className="topbar-right">
            <div style={{ position: 'relative' }}>
              <button className="tb-btn" onClick={() => setShowActionDropdown(!showActionDropdown)}>
                Action <ChevronDown />
              </button>
              {showActionDropdown && (
                <div style={{ position: 'absolute', top: '100%', right: 0, background: 'white', border: '1px solid #eee', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 100, minWidth: '150px', padding: '8px 0', marginTop: '4px' }}>
                  <div onClick={() => { setShowCustomizeModal(true); setShowActionDropdown(false); }} style={{ padding: '8px 16px', cursor: 'pointer', fontSize: '14px' }}>Customize Form</div>
                  <div style={{ borderTop: '1px solid #eee', margin: '4px 0' }} />
                  <div style={{ padding: '8px 16px', cursor: 'pointer', fontSize: '14px', color: 'red' }}>Delete</div>
                </div>
              )}
            </div>
            <button className="tb-btn-icon" onClick={() => navigate(-1)}><ChevronLeft /></button>
            <button className="tb-btn-icon" onClick={() => navigate(1)}><ChevronRight /></button>
            <button className="tb-btn-icon" onClick={() => window.print()}><PrintIcon /></button>
            <button className="tb-btn-icon"><MoreIcon /></button>
            <button className="save-btn" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="body-wrap">

          {/* ── Left Panel ── */}
          <div className="left-panel">
            <div className="avatar-box">
              <div className="avatar-circle">{initials}</div>
            </div>
            <div className="meta-items">
              <div className="meta-row">
                <div className="meta-row-left"><UserIcon /> Assigned To</div>
                <button className="meta-add"><PlusIcon /></button>
              </div>
              <div className="meta-row">
                <div className="meta-row-left"><AttachIcon /> Attachments</div>
                <button className="meta-add"><PlusIcon /></button>
              </div>
              <div className="meta-row">
                <div className="meta-row-left"><TagIcon /> Tags</div>
                <button className="meta-add"><PlusIcon /></button>
              </div>
              <div className="meta-divider" />
              <div className="meta-row">
                <div className="meta-row-left"><ShareIcon /> Share</div>
                <button className="meta-add"><PlusIcon /></button>
              </div>
            </div>
            <div className="meta-footer">
              <div className="meta-counts">
                <span className="meta-count-item"><HeartIcon /> 0</span>
                <span style={{ color: '#d1d5db' }}>·</span>
                <span className="meta-count-item"><CommentIcon /> 0</span>
                <button className="follow-btn">FOLLOW</button>
              </div>
              <div className="meta-audit">
                {updatedTime && <div>{userEmail} last edited this · {updatedTime}</div>}
                {createdTime && <div>{userEmail} created this · {createdTime}</div>}
              </div>
            </div>
          </div>

          {/* ── Right area ── */}
          <div className="right-area">

            {/* Tabs */}
            <div className="tabs-bar">
              {SECTIONS.map(s => (
                <button key={s} className={`tab ${activeTab === s ? 'active' : ''}`} onClick={() => setActiveTab(s)}>{s}</button>
              ))}
            </div>

            {activeTab === 'Details' && form && (
              <div className="form-content">

                {/* ── Main Information ── */}
                <div className="form-section">
                  <div className="section-header-row" onClick={() => toggleSection('main')}>
                    <span className="section-title">Main Information</span>
                    <span className={`section-chevron ${!collapsed.main ? 'open' : ''}`}><ChevronDown /></span>
                  </div>
                  {!collapsed.main && (
                    <div className="section-body">
                      <div className="form-grid">
                        <div className="form-field">
                          <div className="field-label">Salutation</div>
                          <AdvancedSearchableDropdown
                            options={salutationOptions}
                            value={form.salutation}
                            onChange={(val) => handleChange('salutation', val)}
                            placeholder="Select salutation..."
                            entityName="Salutation"
                            onCreateNew={() => {
                              setShowCreateSalutationModal(true);
                              window.history.pushState({ modal: 'salutation' }, '');
                            }}
                            onAdvancedSearch={() => {
                              setShowSalutationAdvSearch(true);
                              window.history.pushState({ advSearch: 'salutation' }, '');
                            }}
                            onNavigateToDetail={handleNavigateToSalutation}
                            canNavigate={true}
                            loading={salutationsLoading}
                          />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Full Name</div>
                          <input className="field-input" value={fullName} readOnly />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Lead Owner</div>
                          <AdvancedSearchableDropdown
                            options={users.map(u => u.email)}
                            value={form.leadOwner}
                            onChange={(val) => handleChange('leadOwner', val)}
                            placeholder="Select lead owner..."
                            entityName="User"
                            onCreateNew={() => {
                              setShowCreateUserModal(true);
                              window.history.pushState({ modal: 'user' }, '');
                            }}
                            onAdvancedSearch={() => {
                              setShowUserAdvSearch(true);
                              window.history.pushState({ advSearch: 'user' }, '');
                            }}
                            onNavigateToDetail={handleNavigateToUser}
                            canNavigate={true}
                            loading={usersLoading}
                          />
                        </div>
                        <div className="form-field">
                          <div className="field-label">First Name <span className="required-star">*</span></div>
                          <input className="field-input" value={form.firstName} onChange={e => handleChange('firstName', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Job Title</div>
                          <input className="field-input" value={form.jobTitle} onChange={e => handleChange('jobTitle', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Status <span className="required-star">*</span></div>
                          <select className="field-select" value={form.status} onChange={e => handleChange('status', e.target.value)}>
                            {STATUS_OPTIONS.map(o => <option key={o}>{o}</option>)}
                          </select>
                        </div>
                        <div className="form-field">
                          <div className="field-label">Middle Name</div>
                          <input className="field-input" value={form.middleName} onChange={e => handleChange('middleName', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Gender</div>
                          <AdvancedSearchableDropdown
                            options={genderOptions}
                            value={form.gender}
                            onChange={(val) => handleChange('gender', val)}
                            placeholder="Select gender..."
                            entityName="Gender"
                            onCreateNew={() => {
                              setShowCreateGenderModal(true);
                              window.history.pushState({ modal: 'gender' }, '');
                            }}
                            onAdvancedSearch={() => {
                              setShowGenderAdvSearch(true);
                              window.history.pushState({ advSearch: 'gender' }, '');
                            }}
                            onNavigateToDetail={handleNavigateToGender}
                            canNavigate={true}
                            loading={gendersLoading}
                          />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Lead Type</div>
                          <select className="field-select" value={form.leadType} onChange={e => handleChange('leadType', e.target.value)}>
                            {LEAD_TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                          </select>
                        </div>
                        <div className="form-field">
                          <div className="field-label">Last Name</div>
                          <input className="field-input" value={form.lastName} onChange={e => handleChange('lastName', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Source</div>
                          <AdvancedSearchableDropdown
                            options={sourceOptions}
                            value={form.source}
                            onChange={(val) => handleChange('source', val)}
                            placeholder="Select source..."
                            entityName="Source"
                            onCreateNew={() => {
                              setShowCreateSourceModal(true);
                              window.history.pushState({ modal: 'source' }, '');
                            }}
                            onAdvancedSearch={() => {
                              setShowSourceAdvSearch(true);
                              window.history.pushState({ advSearch: 'source' }, '');
                            }}
                            onNavigateToDetail={handleNavigateToSource}
                            canNavigate={true}
                            loading={sourcesLoading}
                          />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Request Type</div>
                          <select className="field-select" value={form.requestType} onChange={e => handleChange('requestType', e.target.value)}>
                            {REQUEST_TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Contact Info ── */}
                <div className="form-section">
                  <div className="section-header-row" onClick={() => toggleSection('contact')}>
                    <span className="section-title">Contact Info</span>
                    <span className={`section-chevron ${!collapsed.contact ? 'open' : ''}`}><ChevronDown /></span>
                  </div>
                  {!collapsed.contact && (
                    <div className="section-body">
                      <div className="form-grid">
                        <div className="form-field">
                          <div className="field-label">Email</div>
                          <input className="field-input" type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Mobile No</div>
                          <input className="field-input" value={form.mobileNo} onChange={e => handleChange('mobileNo', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Phone</div>
                          <input className="field-input" value={form.phone} onChange={e => handleChange('phone', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Website</div>
                          <input className="field-input" value={form.website} onChange={e => handleChange('website', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">WhatsApp</div>
                          <input className="field-input" value={form.whatsapp} onChange={e => handleChange('whatsapp', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Phone Ext.</div>
                          <input className="field-input" value={form.phoneExt} onChange={e => handleChange('phoneExt', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Organization ── */}
                <div className="form-section">
                  <div className="section-header-row" onClick={() => toggleSection('organization')}>
                    <span className="section-title">Organization</span>
                    <span className={`section-chevron ${!collapsed.organization ? 'open' : ''}`}><ChevronDown /></span>
                  </div>
                  {!collapsed.organization && (
                    <div className="section-body">
                      <div className="form-grid">
                        <div className="form-field">
                          <div className="field-label">Organization Name <span className="required-star">*</span></div>
                          <input className="field-input" value={form.organizationName} onChange={e => handleChange('organizationName', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Annual Revenue</div>
                          <input className="field-input" value={form.annualRevenue} onChange={e => handleChange('annualRevenue', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Territory</div>
                          <AdvancedSearchableDropdown
                            options={territoryOptions}
                            value={form.territory}
                            onChange={(val) => handleChange('territory', val)}
                            placeholder="Select territory..."
                            entityName="Territory"
                            onCreateNew={() => handleOpenTerritoryModal()}
                            onAdvancedSearch={() => {
                              setShowTerritoryAdvSearch(true);
                              window.history.pushState({ advSearch: 'territory' }, '');
                            }}
                            onNavigateToDetail={handleNavigateToTerritory}
                            canNavigate={true}
                            loading={territoriesLoading}
                          />
                        </div>
                        <div className="form-field">
                          <div className="field-label">No of Employees</div>
                          <select className="field-select" value={form.noOfEmployees} onChange={e => handleChange('noOfEmployees', e.target.value)}>
                            {EMPLOYEE_COUNT_OPTIONS.map(o => <option key={o}>{o}</option>)}
                          </select>
                        </div>
                        <div className="form-field">
                          <div className="field-label">Industry</div>
                          <AdvancedSearchableDropdown
                            options={industryOptions}
                            value={form.industry}
                            onChange={(val) => handleChange('industry', val)}
                            placeholder="Select industry..."
                            entityName="Industry"
                            loading={industriesLoading}
                            onCreateNew={() => navigate('/industries/new')}
                            onNavigateToDetail={handleNavigateToIndustry}
                            canNavigate={true}
                          />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Fax</div>
                          <input className="field-input" value={form.fax} onChange={e => handleChange('fax', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Market Segment</div>
                          <AdvancedSearchableDropdown
                            options={marketSegmentOptions}
                            value={form.marketSegment}
                            onChange={(val) => handleChange('marketSegment', val)}
                            placeholder="Select market segment..."
                            entityName="Market Segment"
                            onCreateNew={() => navigate('/market-segments/new')}
                            onNavigateToDetail={() => navigate(`/market-segments/${marketSegmentIdMap[form.marketSegment]}`)}
                            canNavigate={true}
                            loading={marketSegmentsLoading}
                          />
                        </div>

                      </div>
                    </div>
                  )}
                </div>

                {/* ── Address ── */}
                <div className="form-section">
                  <div className="section-header-row" onClick={() => toggleSection('address')}>
                    <span className="section-title">Address & Contacts</span>
                    <span className={`section-chevron ${!collapsed.address ? 'open' : ''}`}><ChevronDown /></span>
                  </div>
                  {!collapsed.address && (
                    <div className="section-body">
                      <div className="form-grid">
                        <div className="form-field">
                          <div className="field-label">City</div>
                          <input className="field-input" value={form.city} onChange={e => handleChange('city', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">State / Province</div>
                          <input className="field-input" value={form.stateProvince} onChange={e => handleChange('stateProvince', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Country</div>
                          <AdvancedSearchableDropdown
                            options={countryOptions}
                            value={form.country}
                            onChange={(val) => handleChange('country', val)}
                            placeholder="Select country..."
                            entityName="Country"
                            loading={countriesLoading}
                            onCreateNew={() => navigate('/countries/new')}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Qualification ── */}
                <div className="form-section">
                  <div className="section-header-row" onClick={() => toggleSection('qualification')}>
                    <span className="section-title">Qualification</span>
                    <span className={`section-chevron ${!collapsed.qualification ? 'open' : ''}`}><ChevronDown /></span>
                  </div>
                  {!collapsed.qualification && (
                    <div className="section-body">
                      <div className="form-grid">
                        <div className="form-field">
                          <div className="field-label">Qualification Status</div>
                          <select className="field-select" value={form.qualificationStatus} onChange={e => handleChange('qualificationStatus', e.target.value)}>
                            {QUALIFICATION_OPTIONS.map(o => <option key={o}>{o}</option>)}
                          </select>
                        </div>
                        <div className="form-field">
                          <div className="field-label">Qualified By</div>
                          <input className="field-input" value={form.qualifiedBy} onChange={e => handleChange('qualifiedBy', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Qualified On</div>
                          <input className="field-input" type="date" value={form.qualifiedOn} onChange={e => handleChange('qualifiedOn', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Additional Information ── */}
                <div className="form-section">
                  <div className="section-header-row" onClick={() => toggleSection('additional')}>
                    <span className="section-title">Additional Information</span>
                    <span className={`section-chevron ${!collapsed.additional ? 'open' : ''}`}><ChevronDown /></span>
                  </div>
                  {!collapsed.additional && (
                    <div className="section-body">
                      <div className="form-grid">
                        <div className="form-field">
                          <div className="field-label">Campaign Name</div>
                          <AdvancedSearchableDropdown
                            options={campaignOptions}
                            value={form.campaignName}
                            onChange={(val) => handleChange('campaignName', val)}
                            placeholder="Select campaign..."
                            entityName="Campaign"
                            loading={campaignsLoading}
                            onCreateNew={() => navigate('/campaigns/new')}
                          />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Print Language</div>
                          <input className="field-input" value={form.printLanguage} onChange={e => handleChange('printLanguage', e.target.value)} />
                        </div>
                        <div className="form-field">
                          <div className="field-label">Company</div>
                          <input className="field-input" value={form.company} onChange={e => handleChange('company', e.target.value)} />
                        </div>
                        <div className="form-field" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px', paddingTop: '20px' }}>
                          <label className="field-checkbox-row">
                            <input type="checkbox" checked={form.disabled} onChange={e => handleChange('disabled', e.target.checked)} />
                            Disabled
                          </label>
                          <label className="field-checkbox-row">
                            <input type="checkbox" checked={form.unsubscribed} onChange={e => handleChange('unsubscribed', e.target.checked)} />
                            Unsubscribed
                          </label>
                          <label className="field-checkbox-row">
                            <input type="checkbox" checked={form.blogSubscriber} onChange={e => handleChange('blogSubscriber', e.target.checked)} />
                            Blog Subscriber
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                  {/* ── Dynamic Custom Sections ── */}
                  {Array.from(new Set(customFields.map(f => f.section))).map(sectionName => {
                    const sectionFields = customFields.filter(f => f.section === sectionName);
                    return (
                      <div className="form-section" key={sectionName}>
                        <div className="section-header-row" onClick={() => toggleSection(sectionName)}>
                          <span className="section-title">{sectionName}</span>
                          <span className={`section-chevron ${!collapsed[sectionName] ? 'open' : ''}`}><ChevronDown /></span>
                        </div>
                        {!collapsed[sectionName] && (
                          <div className="section-body">
                            <div className="form-grid">
                              {sectionFields.map(field => (
                                <div className="form-field" key={field.fieldname}>
                                  <div className="field-label">{field.label}</div>
                                  {field.fieldtype === 'Data' && (
                                    <input className="field-input" value={form.custom_fields?.[field.fieldname] || ''} onChange={e => handleCustomChange(field.fieldname, e.target.value)} />
                                  )}
                                  {field.fieldtype === 'Select' && (
                                    <select className="field-select" value={form.custom_fields?.[field.fieldname] || ''} onChange={e => handleCustomChange(field.fieldname, e.target.value)}>
                                      <option value="">Select...</option>
                                      {field.options?.split(',').map(opt => <option key={opt}>{opt.trim()}</option>)}
                                    </select>
                                  )}
                                  {field.fieldtype === 'Date' && (
                                    <input type="date" className="field-input" value={form.custom_fields?.[field.fieldname] || ''} onChange={e => handleCustomChange(field.fieldname, e.target.value)} />
                                  )}
                                  {field.fieldtype === 'Check' && (
                                    <label className="field-checkbox-row" style={{ paddingTop: '10px' }}>
                                      <input type="checkbox" checked={!!form.custom_fields?.[field.fieldname]} onChange={e => handleCustomChange(field.fieldname, e.target.checked)} />
                                      {field.label}
                                    </label>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {activeTab === 'Activities' && (
              <div style={{ padding: '32px', maxWidth: '800px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '16px', color: '#111827' }}>Activity Log</h3>
                  <button style={{ padding: '6px 12px', background: '#fff', border: '1px solid #e2e6ea', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' }}>+ New Note</button>
                </div>
                <div style={{ position: 'relative', borderLeft: '2px solid #e5e7eb', paddingLeft: '20px', marginLeft: '8px' }}>
                  {activities.length === 0 ? (
                    <div style={{ color: '#6b7280', fontSize: '14px', position: 'relative' }}>
                      <div style={{ position: 'absolute', left: '-25px', top: '4px', width: '8px', height: '8px', borderRadius: '50%', background: '#d1d5db', border: '2px solid white' }} />
                      No activity yet
                    </div>
                  ) : (
                    activities.map(log => (
                      <div key={log.id} style={{ position: 'relative', marginBottom: '24px' }}>
                        <div style={{ position: 'absolute', left: '-25px', top: '4px', width: '8px', height: '8px', borderRadius: '50%', background: '#111827', border: '2px solid white' }} />
                        <div style={{ fontSize: '14px', color: '#374151' }}>
                          <span style={{ fontWeight: 600, color: '#111827' }}>{log.user_email}</span> {log.description}
                        </div>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                          {timeAgo(log.created_at)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'Notes' && (
              <div style={{ padding: '40px 32px', color: '#9ca3af', fontSize: '15px' }}>No notes yet.</div>
            )}

            {activeTab === 'Connections' && (
              <div style={{ padding: '40px 32px', color: '#9ca3af', fontSize: '15px' }}>No connections yet.</div>
            )}

          </div>
        </div>
      </div>

      {/* Modals */}
      {showCreateGenderModal && (
        <div className="modal-overlay" onClick={() => {
          setShowCreateGenderModal(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
            <NewGenderPage
              onSuccess={(newGender) => {
                fetchGenderOptions();
                handleChange('gender', newGender);
                setShowCreateGenderModal(false);
              }}
              onCancel={() => setShowCreateGenderModal(false)}
            />
          </div>
        </div>
      )}

      {showCreateSalutationModal && (
        <div className="modal-overlay" onClick={() => {
          setShowCreateSalutationModal(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
            <AddSalutation
              onSuccess={(newSalutation) => {
                fetchSalutationOptions();
                handleChange('salutation', newSalutation);
                setShowCreateSalutationModal(false);
              }}
              onCancel={() => setShowCreateSalutationModal(false)}
            />
          </div>
        </div>
      )}

      {showCreateSourceModal && (
        <div className="modal-overlay" onClick={() => {
          setShowCreateSourceModal(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
            <NewSourcePage
              onSuccess={(newSource) => {
                fetchSourceOptions();
                handleChange('source', newSource);
                setShowCreateSourceModal(false);
              }}
              onCancel={() => setShowCreateSourceModal(false)}
            />
          </div>
        </div>
      )}
      {showCreateUserModal && (
        <div className="modal-overlay" onClick={() => {
          setShowCreateUserModal(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
            <CreateUserModal
              isOpen={showCreateUserModal}
              onClose={() => setShowCreateUserModal(false)}
              onSubmit={async (newUser) => {
                await fetchUsers();
                handleChange('leadOwner', newUser.email);
                setShowCreateUserModal(false);
              }}
              isEditing={false}
              initialData={null}
            />
          </div>
        </div>
      )}
      {/* Advanced Search Modal - Gender */}
      {showGenderAdvSearch && (
        <div className="modal-overlay" onClick={() => {
          setShowGenderAdvSearch(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '550px', maxWidth: '90%', padding: '28px 32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h4 style={{ margin: 0, fontSize: '20px' }}>Advanced Search - Gender</h4>
              <button onClick={() => {
                setShowGenderAdvSearch(false);
                window.history.back();
              }} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#666' }}>×</button>
            </div>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', display: 'block' }}>Beginning with</label>
              <input
                type="text"
                autoFocus
                value={genderAdvSearch}
                onChange={e => setGenderAdvSearch(e.target.value)}
                placeholder=""
                style={{ width: '100%', height: '48px', padding: '0 16px', border: '1.5px solid #dee2e6', borderRadius: '10px', fontSize: '14px' }}
              />
              <div style={{ fontSize: '12px', color: '#868e96', marginTop: '6px' }}>You can use wildcard %</div>
            </div>
            <div className="user-list" style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e9ecef', borderRadius: '10px', marginTop: '16px' }}>
              {genderOptions.filter(g => {
                if (!genderAdvSearch.trim()) return true;
                let p = genderAdvSearch.toLowerCase().replace(/%/g, '');
                return g.toLowerCase().includes(p);
              }).map(g => (
                <div
                  key={g}
                  className="user-list-item"
                  style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #e9ecef' }}
                  onClick={() => {
                    handleChange('gender', g);
                    setShowGenderAdvSearch(false);
                    setGenderAdvSearch("");
                    window.history.back();
                  }}
                >
                  <div className="user-name" style={{ fontWeight: 600 }}>{g}</div>
                </div>
              ))}
            </div>
            <div className="sub-modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => {
                setShowGenderAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#f1f3f5', color: '#495057' }}>Cancel</button>
              <button onClick={() => {
                setShowGenderAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#171717', color: 'white' }}>Search</button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Modal - Salutation */}
      {showSalutationAdvSearch && (
        <div className="modal-overlay" onClick={() => {
          setShowSalutationAdvSearch(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '550px', maxWidth: '90%', padding: '28px 32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h4 style={{ margin: 0, fontSize: '20px' }}>Advanced Search - Salutation</h4>
              <button onClick={() => {
                setShowSalutationAdvSearch(false);
                window.history.back();
              }} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#666' }}>×</button>
            </div>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', display: 'block' }}>Beginning with</label>
              <input
                type="text"
                autoFocus
                value={salutationAdvSearch}
                onChange={e => setSalutationAdvSearch(e.target.value)}
                placeholder=""
                style={{ width: '100%', height: '48px', padding: '0 16px', border: '1.5px solid #dee2e6', borderRadius: '10px', fontSize: '14px' }}
              />
              <div style={{ fontSize: '12px', color: '#868e96', marginTop: '6px' }}>You can use wildcard %</div>
            </div>
            <div className="user-list" style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e9ecef', borderRadius: '10px', marginTop: '16px' }}>
              {salutationOptions.filter(s => {
                if (!salutationAdvSearch.trim()) return true;
                let p = salutationAdvSearch.toLowerCase().replace(/%/g, '');
                return s.toLowerCase().includes(p);
              }).map(s => (
                <div
                  key={s}
                  className="user-list-item"
                  style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #e9ecef' }}
                  onClick={() => {
                    handleChange('salutation', s);
                    setShowSalutationAdvSearch(false);
                    setSalutationAdvSearch("");
                    window.history.back();
                  }}
                >
                  <div className="user-name" style={{ fontWeight: 600 }}>{s}</div>
                </div>
              ))}
            </div>
            <div className="sub-modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => {
                setShowSalutationAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#f1f3f5', color: '#495057' }}>Cancel</button>
              <button onClick={() => {
                setShowSalutationAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#171717', color: 'white' }}>Search</button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Modal - Source */}
      {showSourceAdvSearch && (
        <div className="modal-overlay" onClick={() => {
          setShowSourceAdvSearch(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '550px', maxWidth: '90%', padding: '28px 32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h4 style={{ margin: 0, fontSize: '20px' }}>Advanced Search - Source</h4>
              <button onClick={() => {
                setShowSourceAdvSearch(false);
                window.history.back();
              }} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#666' }}>×</button>
            </div>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', display: 'block' }}>Beginning with</label>
              <input
                type="text"
                autoFocus
                value={sourceAdvSearch}
                onChange={e => setSourceAdvSearch(e.target.value)}
                placeholder=""
                style={{ width: '100%', height: '48px', padding: '0 16px', border: '1.5px solid #dee2e6', borderRadius: '10px', fontSize: '14px' }}
              />
              <div style={{ fontSize: '12px', color: '#868e96', marginTop: '6px' }}>You can use wildcard %</div>
            </div>
            <div className="user-list" style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e9ecef', borderRadius: '10px', marginTop: '16px' }}>
              {sourceOptions.filter(s => {
                if (!sourceAdvSearch.trim()) return true;
                let p = sourceAdvSearch.toLowerCase().replace(/%/g, '');
                return s.toLowerCase().includes(p);
              }).map(s => (
                <div
                  key={s}
                  className="user-list-item"
                  style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #e9ecef' }}
                  onClick={() => {
                    handleChange('source', s);
                    setShowSourceAdvSearch(false);
                    setSourceAdvSearch("");
                    window.history.back();
                  }}
                >
                  <div className="user-name" style={{ fontWeight: 600 }}>{s}</div>
                </div>
              ))}
            </div>
            <div className="sub-modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => {
                setShowSourceAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#f1f3f5', color: '#495057' }}>Cancel</button>
              <button onClick={() => {
                setShowSourceAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#171717', color: 'white' }}>Search</button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Modal - Users */}
      {showUserAdvSearch && (
        <div className="modal-overlay" onClick={() => {
          setShowUserAdvSearch(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '550px', maxWidth: '90%', padding: '28px 32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h4 style={{ margin: 0, fontSize: '20px' }}>Advanced Search - Users</h4>
              <button onClick={() => {
                setShowUserAdvSearch(false);
                window.history.back();
              }} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#666' }}>×</button>
            </div>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', display: 'block' }}>Search (use % for wildcard)</label>
              <input
                type="text"
                autoFocus
                value={userAdvSearch}
                onChange={e => setUserAdvSearch(e.target.value)}
                placeholder="Examples: John% (starts with), %Smith (ends with), %John% (contains)"
                style={{ width: '100%', height: '48px', padding: '0 16px', border: '1.5px solid #dee2e6', borderRadius: '10px', fontSize: '14px' }}
              />
              <div style={{ fontSize: '12px', color: '#868e96', marginTop: '8px' }}>
                Tip: Use % as wildcard character. Example: "admin%" finds "admin@company.com", "administrator"
              </div>
            </div>
            <div className="user-list" style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e9ecef', borderRadius: '10px', marginTop: '16px' }}>
              {users.filter(user => {
                if (!userAdvSearch.trim()) return true;
                let pattern = userAdvSearch.toLowerCase();
                let isWildcardStart = pattern.startsWith('%');
                let isWildcardEnd = pattern.endsWith('%');
                let cleanPattern = pattern.replace(/%/g, '');

                const emailMatch = user.email?.toLowerCase() || '';
                const firstNameMatch = user.first_name?.toLowerCase() || '';
                const lastNameMatch = user.last_name?.toLowerCase() || '';
                const fullNameMatch = user.full_name?.toLowerCase() || '';

                if (isWildcardStart && isWildcardEnd) {
                  return emailMatch.includes(cleanPattern) || firstNameMatch.includes(cleanPattern) || lastNameMatch.includes(cleanPattern) || fullNameMatch.includes(cleanPattern);
                } else if (isWildcardStart) {
                  return emailMatch.endsWith(cleanPattern) || firstNameMatch.endsWith(cleanPattern) || lastNameMatch.endsWith(cleanPattern) || fullNameMatch.endsWith(cleanPattern);
                } else if (isWildcardEnd) {
                  return emailMatch.startsWith(cleanPattern) || firstNameMatch.startsWith(cleanPattern) || lastNameMatch.startsWith(cleanPattern) || fullNameMatch.startsWith(cleanPattern);
                } else {
                  return emailMatch.includes(cleanPattern) || firstNameMatch.includes(cleanPattern) || lastNameMatch.includes(cleanPattern) || fullNameMatch.includes(cleanPattern);
                }
              }).map(user => (
                <div
                  key={user.id}
                  className="user-list-item"
                  style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #e9ecef' }}
                  onClick={() => {
                    handleChange('leadOwner', user.email);
                    setShowUserAdvSearch(false);
                    setUserAdvSearch("");
                    window.history.back();
                  }}
                >
                  <div className="user-name" style={{ fontWeight: 600, fontSize: '14px' }}>{user.email}</div>
                  <div className="user-email" style={{ fontSize: '12px', color: '#868e96', marginTop: '4px' }}>
                    {user.first_name} {user.last_name || ''} • {user.role || user.employee_type || 'User'}
                  </div>
                </div>
              ))}
            </div>
            <div className="sub-modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => {
                setShowUserAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#f1f3f5', color: '#495057' }}>Cancel</button>
              <button onClick={() => {
                setShowUserAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#171717', color: 'white' }}>Search</button>
            </div>
          </div>
        </div>
      )}
      {showTerritoryAdvSearch && (
        <div className="modal-overlay" onClick={() => {
          setShowTerritoryAdvSearch(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '550px', maxWidth: '90%', padding: '28px 32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h4 style={{ margin: 0, fontSize: '20px' }}>Advanced Search - Territory</h4>
              <button onClick={() => {
                setShowTerritoryAdvSearch(false);
                window.history.back();
              }} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#666' }}>×</button>
            </div>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', display: 'block' }}>Beginning with</label>
              <input
                type="text"
                autoFocus
                value={territoryAdvSearch}
                onChange={e => setTerritoryAdvSearch(e.target.value)}
                placeholder=""
                style={{ width: '100%', height: '48px', padding: '0 16px', border: '1.5px solid #dee2e6', borderRadius: '10px', fontSize: '14px' }}
              />
              <div style={{ fontSize: '12px', color: '#868e96', marginTop: '6px' }}>You can use wildcard %</div>
            </div>
            <div className="user-list" style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e9ecef', borderRadius: '10px', marginTop: '16px' }}>
              {territoryOptions.filter(t => {
                if (!territoryAdvSearch.trim()) return true;
                let p = territoryAdvSearch.toLowerCase().replace(/%/g, '');
                return t.toLowerCase().includes(p);
              }).map(t => (
                <div
                  key={t}
                  className="user-list-item"
                  style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #e9ecef' }}
                  onClick={() => {
                    handleChange('territory', t);
                    setShowTerritoryAdvSearch(false);
                    setTerritoryAdvSearch("");
                    window.history.back();
                  }}
                >
                  <div className="user-name" style={{ fontWeight: 600 }}>{t}</div>
                </div>
              ))}
            </div>
            <div className="sub-modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => {
                setShowTerritoryAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#f1f3f5', color: '#495057' }}>Cancel</button>
              <button onClick={() => {
                setShowTerritoryAdvSearch(false);
                window.history.back();
              }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#171717', color: 'white' }}>Search</button>
            </div>
          </div>
        </div>
      )}


      {isConvertModalOpen && (
        <CreateOpportunityModal
          isOpen={isConvertModalOpen}
          onClose={() => setIsConvertModalOpen(false)}
          onSubmit={() => { setIsConvertModalOpen(false); navigate('/opportunity'); }}
          initialData={{ company: form?.organizationName || form?.company || '', source: form?.source }}
        />
      )}

      {showCreateTerritoryModal && (
        <div className="modal-overlay" onClick={() => {
          setShowCreateTerritoryModal(false);
          window.history.back();
        }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
            <NewTerritoryPage
              onSuccess={(newTerritory) => {
                fetchTerritoryOptions();
                handleChange('territory', newTerritory);
                setShowCreateTerritoryModal(false);
              }}
              onCancel={() => setShowCreateTerritoryModal(false)}
            />
          </div>
        </div>
      )}
      {/* ── Customize Form Modal ── */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Lead"
        onSave={() => fetchCustomFields()}
      />
    </>
  );
}