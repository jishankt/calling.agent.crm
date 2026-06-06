import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import CreateUserModal from "../user/CreateUserModal";
import NewGenderPage from "../subModals/NewGenderPage";
import AddSalutation from "../subModals/AddSalutation";
import NewSourcePage from "../subModals/NewSourcePage";
import CountryCreateForm from "../country/CountryCreateForm";
import IndustryModal from "../industry/IndustryModal";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import NewMarketSegmentPage from "../marketsegments/NewMarketSegmentPage";
import StateCreatePage from "../state/StateCreatePage";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { usePermissions } from "../../hooks/usePermissions";


const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 14, 30, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(8px);
    animation: fadeIn 0.3s ease-out;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .modal-container {
    background: #f4f5fa;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(30px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── HEADER ── */
  .modal-header {
    height: 58px;
    padding: 0 40px;
    border-bottom: 1px solid #e2e8f0;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 10;
  }

  .close-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #64748b;
    font-size: 16px;
    font-weight: 700;
    transition: all 0.2s ease;
  }

  .close-btn:hover {
    background: #f1f5f9;
    color: #0f172a;
    transform: scale(1.05);
    border-color: #cbd5e1;
  }

  /* ── BODY ── */
  .modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 32px 40px 24px;
    scroll-behavior: smooth;
    background: #f4f5fa;
  }

  .modal-body::-webkit-scrollbar { width: 6px; }
  .modal-body::-webkit-scrollbar-track { background: transparent; }
  .modal-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  .modal-body::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

  /* ── TWO COLUMN DASHBOARD ── */
  .two-column-dashboard {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    align-items: start;
    width: 100%;
  }

  .dashboard-column {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  /* ── SECTION CARD ── */
  .form-section-card {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 16px;
    padding: 28px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .form-section-card:hover {
    box-shadow: 0 12px 30px rgba(15, 14, 30, 0.04);
  }

  .section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f1f5f9;
  }

  /* ── GRID INSIDE CARDS ── */
  .four-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px 24px;
  }

  /* ── FORM GROUPS & LABELS ── */
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-group label {
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .required-star {
    color: #ef4444;
    font-size: 14px;
    font-weight: 700;
  }

  /* ── INPUTS, SELECTS, SEARCHABLES ── */
  .form-group input,
  .form-group select,
  .form-group .searchable-input {
    height: 44px;
    padding: 0 16px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    color: #1e293b;
    background: #ffffff;
    transition: all 0.2s ease;
    outline: none;
    width: 100%;
  }

  .form-group input:focus,
  .form-group select:focus,
  .form-group .searchable-input:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
    background: #ffffff;
  }

  .form-group input::placeholder {
    color: #94a3b8;
  }

  .searchable-wrapper {
    position: relative;
  }

  /* ── DROPDOWN LIST ── */
  .dropdown-list {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    right: 0;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.08);
    z-index: 100;
    overflow-y: auto;
    max-height: 250px;
    animation: dropdownFade 0.2s ease;
  }

  @keyframes dropdownFade {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .dropdown-item {
    padding: 10px 16px;
    cursor: pointer;
    font-size: 14px;
    color: #1e293b;
    transition: background 0.15s;
    border-bottom: 1px solid #f1f5f9;
  }

  .dropdown-item:hover {
    background: #f8fafc;
    color: #099268;
  }

  .create-new-link, .advanced-search-link {
    padding: 10px 16px;
    font-size: 13px;
    color: #099268;
    font-weight: 600;
    cursor: pointer;
    background: #f8fafc;
    transition: background 0.15s;
    border-top: 1px solid #e2e8f0;
  }

  .create-new-link:hover, .advanced-search-link:hover {
    background: #ecfdf5;
  }

  /* ── FOOTER ── */
  .modal-footer {
    height: 76px;
    padding: 0 40px;
    border-top: 1px solid #e2e8f0;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 10;
  }

  /* ── BUTTONS ── */
  .btn {
    height: 44px;
    padding: 0 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    outline: none;
  }

  .btn-secondary {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    color: #475569;
  }

  .btn-secondary:hover {
    background: #f8fafc;
    border-color: #94a3b8;
    color: #0f172a;
  }

  .btn-primary {
    background: #099268;
    color: #ffffff;
    font-family: 'Sora', sans-serif;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2);
  }

  .btn-primary:hover {
    background: #087f5b;
    box-shadow: 0 6px 16px rgba(9, 146, 104, 0.3);
    transform: translateY(-1px);
  }

  .error-banner {
    background: #fef2f2;
    color: #991b1b;
    padding: 14px 20px;
    border-radius: 12px;
    border-left: 4px solid #ef4444;
    margin-bottom: 24px;
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
  }
      .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 14, 30, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    backdrop-filter: blur(4px);
  }

  .sub-modal {
    background: white;
    border-radius: 20px;
    width: 600px;
    max-width: 90vw;
    max-height: 80vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 25px 50px rgba(0,0,0,0.25);
  }

  .sub-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 24px;
    border-bottom: 1px solid #e2e8f0;
  }

  .sub-modal-header h4 {
    margin: 0;
    font-family: 'Sora', sans-serif;
    font-size: 18px;
    font-weight: 600;
  }

  .sub-modal-body {
    padding: 24px;
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .sub-modal-footer {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-top: 16px;
  }

  @keyframes shake {
    10%, 90% { transform: translate3d(-1px, 0, 0); }
    20%, 80% { transform: translate3d(2px, 0, 0); }
    30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
    40%, 60% { transform: translate3d(4px, 0, 0); }
  }

  .error-close {
    background: none;
    border: none;
    color: #991b1b;
    cursor: pointer;
    font-size: 18px;
  }

  @media (max-width: 1024px) {
    .two-column-dashboard { grid-template-columns: 1fr; gap: 16px; }
    .modal-body { padding: 24px; }
    .form-section-card { padding: 20px; }
  }

  .draggable-field-container {
    transition: all 0.2s ease;
  }
  .draggable-field-container:hover {
    border-color: #099268 !important;
    background: #f0fdf4 !important;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.08);
  }
`;

const STATUS_OPTIONS = [
  "Lead", "Open", "Replied", "Opportunity", "Quotation",
  "Lost Quotation", "Interested", "Converted", "Do Not Contact"
];
const LEAD_TYPE_OPTIONS = ["Client", "Channel Partner", "Consultant"];
const REQUEST_TYPE_OPTIONS = ["Product Enquiry", "Request for Information", "Suggestions", "Other"];
const EMPLOYEE_COUNT_OPTIONS = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];

function LeadOwnerDropdown({ value, onChange, users, onRefreshUsers, usersLoading }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [advSearchTerm, setAdvSearchTerm] = useState("");
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const selectedUser = users.find(user => user.email === value);
  const isValidUser = selectedUser && selectedUser.id && selectedUser.id > 0;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredUsers = users.filter(user =>
  (user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleAdvancedSearch = (searchValue) => {
    let pattern = searchValue.toLowerCase();
    let isWildcardStart = pattern.startsWith('%');
    let isWildcardEnd = pattern.endsWith('%');
    let cleanPattern = pattern.replace(/%/g, '');
    return users.filter(user => {
      const emailMatch = user.email?.toLowerCase() || '';
      const firstNameMatch = user.first_name?.toLowerCase() || '';
      const lastNameMatch = user.last_name?.toLowerCase() || '';
      const fullNameMatch = user.full_name?.toLowerCase() || '';
      if (isWildcardStart && isWildcardEnd) {
        return emailMatch.includes(cleanPattern) || firstNameMatch.includes(cleanPattern) ||
          lastNameMatch.includes(cleanPattern) || fullNameMatch.includes(cleanPattern);
      } else if (isWildcardStart) {
        return emailMatch.endsWith(cleanPattern) || firstNameMatch.endsWith(cleanPattern) ||
          lastNameMatch.endsWith(cleanPattern) || fullNameMatch.endsWith(cleanPattern);
      } else if (isWildcardEnd) {
        return emailMatch.startsWith(cleanPattern) || firstNameMatch.startsWith(cleanPattern) ||
          lastNameMatch.startsWith(cleanPattern) || fullNameMatch.startsWith(cleanPattern);
      } else {
        return emailMatch.includes(cleanPattern) || firstNameMatch.includes(cleanPattern) ||
          lastNameMatch.includes(cleanPattern) || fullNameMatch.includes(cleanPattern);
      }
    });
  };

  return (
    <div style={{ position: "relative" }} ref={dropdownRef}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <div className="searchable-wrapper" style={{ flex: 1, position: 'relative' }}>
          <input
            ref={inputRef}
            type="text"
            className="searchable-input"
            value={value || searchTerm}
            onClick={() => !usersLoading && setIsOpen(true)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onChange(e.target.value);
              setIsOpen(true);
            }}
            placeholder={usersLoading ? "Loading users..." : "Type to search or select lead owner..."}
            disabled={usersLoading}
          />
          {isOpen && !usersLoading && (
            <div className="dropdown-list">
              <input
                type="text"
                className="searchable-input"
                style={{ margin: "8px", width: "calc(100% - 16px)", height: "40px" }}
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
              {filteredUsers.slice(0, 20).map(user => (
                <div key={user.id} className="dropdown-item" onClick={() => {
                  onChange(user.email);
                  setSearchTerm("");
                  setIsOpen(false);
                }}>
                  <div style={{ fontWeight: 500 }}>{user.email}</div>
                  <div style={{ fontSize: "12px", color: "#868e96" }}>
                    {user.first_name} {user.last_name || ''} • {user.role || user.employee_type || 'User'}
                  </div>
                </div>
              ))}
              <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onClick={() => {
                  setShowCreateUserModal(true);
                  setIsOpen(false);
                }}
              >
                + Create New User
              </div>
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onClick={() => {
                  setShowAdvancedSearch(true);
                  setIsOpen(false);
                }}
              >
                🔍 Advanced Search
              </div>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            if (selectedUser && selectedUser.id && selectedUser.id > 0) {
              window.history.pushState({ from: 'leadModal' }, '');
              navigate(`/users/${selectedUser.id}`);
            } else {
              alert("User details page not available for this account");
            }
          }}
          disabled={!isValidUser}
          style={{
            height: "44px", width: "44px", padding: "0",
            border: "1.5px solid #dee2e6", borderRadius: "12px",
            background: isValidUser ? "#fff" : "#f8f9fa",
            cursor: isValidUser ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s", flexShrink: 0,
          }}
          title={isValidUser ? `View ${selectedUser.email} details` : "User details not available"}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </button>
      </div>

      <CreateUserModal
        isOpen={showCreateUserModal}
        onClose={() => setShowCreateUserModal(false)}
        onSubmit={async (newUser) => {
          await onRefreshUsers();
          onChange(newUser.email);
          setShowCreateUserModal(false);
        }}
        isEditing={false}
        initialData={null}
      />

      {showAdvancedSearch && (
        <div className="sub-modal-overlay" onClick={() => setShowAdvancedSearch(false)}>
          <div className="sub-modal" onClick={e => e.stopPropagation()} style={{ width: "550px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h4 style={{ margin: 0 }}>Advanced Search - Users</h4>
              <button onClick={() => setShowAdvancedSearch(false)} style={{ background: "none", border: "none", fontSize: "22px", cursor: "pointer", color: "#868e96" }}>×</button>
            </div>
            <div className="form-group">
              <label>Search (use % for wildcard)</label>
              <input
                type="text"
                placeholder="Examples: John%, %Smith, %John%"
                value={advSearchTerm}
                onChange={(e) => setAdvSearchTerm(e.target.value)}
                autoFocus
              />
              <div style={{ fontSize: "12px", color: "#868e96", marginTop: "6px" }}>Tip: Use % as wildcard character.</div>
            </div>
            <div className="user-list" style={{ maxHeight: "300px", overflowY: "auto", border: "1px solid #e9ecef", borderRadius: "10px", marginTop: "16px" }}>
              {handleAdvancedSearch(advSearchTerm).map(user => (
                <div
                  key={user.id}
                  className="user-list-item"
                  onClick={() => {
                    onChange(user.email);
                    setShowAdvancedSearch(false);
                    setSearchTerm("");
                  }}
                  style={{ padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #e9ecef" }}
                >
                  <div className="user-name" style={{ fontWeight: 600 }}>{user.email}</div>
                  <div className="user-email" style={{ fontSize: "12px", color: "#868e96" }}>
                    {user.first_name} {user.last_name || ''} • {user.role || user.employee_type || 'User'}
                  </div>
                </div>
              ))}
            </div>
            <div className="sub-modal-actions" style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "24px" }}>
              <button onClick={() => setShowAdvancedSearch(false)} className="btn btn-secondary">Cancel</button>
              <button onClick={() => setShowAdvancedSearch(false)} className="btn btn-primary">Search</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


function SearchableDropdown({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  onAddNew,        // ← ADD THIS BACK
  onAdvancedSearch,
  onNavigateToDetail,
  canNavigate = false,
  loading = false,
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

  const displayValue = value || searchTerm;

  const filteredOptions = (options || []).filter(opt => {
    if (!opt || opt === undefined) return false;
    return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
  });

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <div className="searchable-wrapper" ref={dropdownRef} style={{ flex: 1, position: 'relative' }}>
        <input
          type="text"
          className="searchable-input"
          value={displayValue}
          onClick={() => !loading && setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            onChange(e.target.value);
            setIsOpen(true);
          }}
          placeholder={loading ? `Loading ${entityName}...` : placeholder}
          disabled={loading}
        />
        {isOpen && !loading && (
          <div className="dropdown-list">
            <input
              type="text"
              className="searchable-input"
              style={{ margin: "8px", width: "calc(100% - 16px)", height: "40px", fontSize: "14px" }}
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
            {filteredOptions.length > 0 ? (
              filteredOptions.slice(0, 20).map(opt => (
                <div
                  key={opt}
                  className="dropdown-item"
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                >
                  {opt}
                </div>
              ))
            ) : (
              <div className="dropdown-item" style={{ color: "#868e96", fontStyle: "italic" }}>
                No results found
              </div>
            )}
            <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
            {/* ADD THIS BLOCK - Create from search term */}
            {filteredOptions.length === 0 && searchTerm && onAddNew && (
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onClick={() => {
                  onAddNew(searchTerm);
                  setIsOpen(false);
                }}
              >
                + Create new {entityName}: "{searchTerm}"
              </div>
            )}
            <div
              className="dropdown-item"
              style={{ color: "#099268", fontWeight: 600 }}
              onClick={() => {
                if (onCreateNew) onCreateNew();
                setIsOpen(false);
              }}
            >
              + Create New {entityName}
            </div>
            <div
              className="dropdown-item"
              style={{ color: "#099268", fontWeight: 600 }}
              onClick={() => {
                if (onAdvancedSearch) onAdvancedSearch();
                setIsOpen(false);
              }}
            >
              🔍 Advanced Search
            </div>
          </div>
        )}
      </div>
      {canNavigate && onNavigateToDetail && value && (
        <button
          type="button"
          onClick={onNavigateToDetail}
          style={{
            height: "44px",
            width: "44px",
            padding: "0",
            border: "1.5px solid #e2e8f0",
            borderRadius: "12px",
            background: "#fff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#099268"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
          title={`View ${value} details`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </button>
      )}
    </div>
  );
}

function AdvancedSearchModal({ title, options, onSelect, onClose }) {
  const [pattern, setPattern] = useState("");

  const filtered = (options || []).filter(opt => {
    if (!pattern.trim()) return true;
    const p = pattern.toLowerCase();
    const clean = p.replace(/%/g, "");
    const isStart = p.startsWith("%");
    const isEnd = p.endsWith("%");
    const s = opt.toString().toLowerCase();
    if (isStart && isEnd) return s.includes(clean);
    if (isStart) return s.endsWith(clean);
    if (isEnd) return s.startsWith(clean);
    return s.includes(clean);
  });

  return (
    <div className="sub-modal-overlay" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "white",
        borderRadius: "20px",
        width: "600px",
        maxWidth: "90vw",
        maxHeight: "80vh",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 24px",
          borderBottom: "1px solid #e2e8f0"
        }}>
          <h4 style={{
            margin: 0,
            fontFamily: "Sora, sans-serif",
            fontSize: "18px",
            fontWeight: 600
          }}>
            Advanced Search — {title}
          </h4>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "24px",
              cursor: "pointer",
              color: "#64748b"
            }}
          >
            ×
          </button>
        </div>

        <div style={{
          padding: "24px",
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column"
        }}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "#475569",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              display: "block",
              marginBottom: "8px"
            }}>
              Search Pattern (use % for wildcard)
            </label>
            <input
              autoFocus
              type="text"
              className="searchable-input"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="Examples: Tech%, %Corp, %Solutions%"
              style={{
                width: "100%",
                height: "46px",
                padding: "0 18px",
                border: "1.5px solid #e2e8f0",
                borderRadius: "12px",
                fontSize: "15px",
                fontFamily: "DM Sans, sans-serif",
                outline: "none"
              }}
            />
            <div style={{
              fontSize: "11px",
              color: "#9ca3af",
              marginTop: "6px"
            }}>
              Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
            </div>
          </div>

          <div style={{
            flex: 1,
            overflowY: "auto",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            marginBottom: "16px"
          }}>
            {filtered.length > 0 ? (
              filtered.map(opt => (
                <div
                  key={opt}
                  onClick={() => {
                    onSelect(opt);
                    onClose();
                  }}
                  style={{
                    padding: "12px 16px",
                    cursor: "pointer",
                    borderBottom: "1px solid #f1f5f9",
                    fontSize: "14px",
                    transition: "background 0.15s"
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                  onMouseLeave={e => e.currentTarget.style.background = "white"}
                >
                  {opt}
                </div>
              ))
            ) : (
              <div style={{
                padding: "40px",
                textAlign: "center",
                color: "#9ca3af"
              }}>
                No results found
              </div>
            )}
          </div>

          <div style={{
            display: "flex",
            gap: "12px",
            justifyContent: "flex-end"
          }}>
            <button
              onClick={onClose}
              className="btn btn-secondary"
              style={{
                padding: "10px 20px",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: 600
              }}
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              className="btn btn-primary"
              style={{
                padding: "10px 20px",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: 600
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── INITIAL FORM ─────────────────────────────────────────────────────────────
const SECTION_ICONS = {
  "Main Information": "👤",
  "Contact Information": "📞",
  "Organization": "🏢",
  "Address & Contacts": "📍",
  "Qualification": "✅",
  "Additional Information": "➕"
};

const INITIAL_FORM = {
  series: "CRM-LEAD-.YYYY.-",
  jobTitle: "",
  leadOwner: "",
  salutation: "Mr",
  gender: "",
  status: "Lead",
  firstName: "",
  lastName: "",
  middleName: "",
  source: "",
  leadType: "",
  requestType: "",
  email: "",
  phone: "",
  website: "",
  whatsapp: "",
  phoneExt: "",
  organizationName: "",
  annualRevenue: "",
  territory: "",
  noOfEmployees: "1-10",
  industry: "",
  fax: "",
  marketSegment: "",
  city: "",
  stateProvince: "",
  qualificationStatus: "Unqualified",
  qualifiedBy: "",
  qualifiedOn: "",
  campaignName: "",
  printLanguage: "English",
  company: "",
  disabled: false,
  unsubscribed: false,
  blogSubscriber: false,

  country: "India",
  countryCode: "+91",
  mobileNo: "",
  // c1
  addressLine1: "",      // New
  addressLine2: "",      // New
  landmark: "",          // New
  postalCode: "",        // New
  addressType: "Office", // New
};

// ─── KNOWN DEFAULT SECTIONS (must match what CustomizeFormModal uses) ──────────
const KNOWN_SECTIONS = [
  "Main Information",
  "Contact Information",
  "Organization",
  "Address & Contacts",
  "Qualification",
  "Additional Information",
];

const INITIAL_LAYOUT = [
  {
    key: "main_info",
    label: "Main Information",
    fields: [
      { fieldname: "series", label: "Series" },
      { fieldname: "jobTitle", label: "Job Title" },
      { fieldname: "leadOwner", label: "Lead Owner" },
      { fieldname: "salutation", label: "Salutation" },
      { fieldname: "gender", label: "Gender" },
      { fieldname: "status", label: "Status" },
      { fieldname: "firstName", label: "First Name" },
      { fieldname: "middleName", label: "Middle Name" },
      { fieldname: "lastName", label: "Last Name" },
      { fieldname: "source", label: "Source" },
      { fieldname: "leadType", label: "Lead Type" },
      { fieldname: "requestType", label: "Request Type" },
    ]
  },
  {
    key: "organization",
    label: "Organization",
    fields: [
      { fieldname: "organizationName", label: "Organization Name" },
      { fieldname: "annualRevenue", label: "Annual Revenue" },
      { fieldname: "territory", label: "Territory" },
      { fieldname: "noOfEmployees", label: "No of Employees" },
      { fieldname: "industry", label: "Industry" },
      { fieldname: "fax", label: "Fax" },
      { fieldname: "marketSegment", label: "Market Segment" }
    ]
  },
  {
    key: "address_contacts",
    label: "Address & Contacts",
    fields: [
      { fieldname: "addressLine1", label: "Address Line 1" },
      { fieldname: "addressLine2", label: "Address Line 2" },
      { fieldname: "landmark", label: "Landmark" },
      { fieldname: "city", label: "City" },
      { fieldname: "stateProvince", label: "State/Province" },
      { fieldname: "postalCode", label: "Postal Code" },
      { fieldname: "country", label: "Country" },
      { fieldname: "addressType", label: "Address Type" }
    ]
  },
  {
    key: "contact_info",
    label: "Contact Information",
    fields: [
      { fieldname: "email", label: "Email" },
      { fieldname: "mobileNo", label: "Mobile No" },
      { fieldname: "phone", label: "Phone" },
      { fieldname: "website", label: "Website" },
      { fieldname: "whatsapp", label: "WhatsApp" },
      { fieldname: "phoneExt", label: "Phone Ext." }
    ]
  },
  {
    key: "qualification",
    label: "Qualification",
    fields: [
      { fieldname: "qualificationStatus", label: "Qualification Status" },
      { fieldname: "qualifiedBy", label: "Qualified By" },
      { fieldname: "qualifiedOn", label: "Qualified On" }
    ]
  },
  {
    key: "additional_info",
    label: "Additional Information",
    fields: [
      { fieldname: "campaignName", label: "Campaign Name" },
      { fieldname: "printLanguage", label: "Print Language" },
      { fieldname: "disabled", label: "Disabled" },
      { fieldname: "unsubscribed", label: "Unsubscribed" },
      { fieldname: "blogSubscriber", label: "Blog Subscriber" },
      { fieldname: "company", label: "Company" }
    ]
  }
];

const DEFAULT_FIELDS_SET = new Set(
  INITIAL_LAYOUT.flatMap(sec => sec.fields.map(f => f.fieldname))
);

const isDefaultField = (fieldname) => DEFAULT_FIELDS_SET.has(fieldname);

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CreateLeadModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem('leadModalFormData');
    if (saved) { try { return JSON.parse(saved); } catch { } }
    const baseForm = initialData || INITIAL_FORM;
    if (!baseForm.company) {
      return { ...baseForm, company: localStorage.getItem("setup_company_name") || "" };
    }
    return baseForm;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Interactive Customization Mode States
  const [isCustomizeMode, setIsCustomizeMode] = useState(false);
  const [customLayout, setCustomLayout] = useState(null);
  const [draggedField, setDraggedField] = useState(null); // { sectionIdx, fieldIdx }
  const [editingLabelField, setEditingLabelField] = useState(null); // { sectionIdx, fieldIdx }
  const [tempLabelValue, setTempLabelValue] = useState("");

  // Inline Custom Field Addition States
  const [addingFieldToSection, setAddingFieldToSection] = useState(null); // section key
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState("Data");
  const [newFieldOptions, setNewFieldOptions] = useState("");
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);

  // Dropdown options
  const [genderOptions, setGenderOptions] = useState([]);
  const [gendersLoading, setGendersLoading] = useState(false);
  const [showGenderAdvSearch, setShowGenderAdvSearch] = useState(false);
  const [genderAdvSearch, setGenderAdvSearch] = useState("");
  const [genderIdMap, setGenderIdMap] = useState({});

  const [salutationOptions, setSalutationOptions] = useState([]);
  const [salutationsLoading, setSalutationsLoading] = useState(false);
  const [showSalutationAdvSearch, setShowSalutationAdvSearch] = useState(false);
  const [salutationAdvSearch, setSalutationAdvSearch] = useState("");
  const [salutationIdMap, setSalutationIdMap] = useState({});

  const [showCreateGenderModal, setShowCreateGenderModal] = useState(false);
  const [showCreateSalutationModal, setShowCreateSalutationModal] = useState(false);

  const [sourceOptions, setSourceOptions] = useState([]);
  const [sourcesLoading, setSourcesLoading] = useState(false);
  const [showSourceAdvSearch, setShowSourceAdvSearch] = useState(false);
  const [sourceAdvSearch, setSourceAdvSearch] = useState("");
  const [showCreateSourceModal, setShowCreateSourceModal] = useState(false);

  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [territoriesLoading, setTerritoriesLoading] = useState(false);
  const [showTerritoryAdvSearch, setShowTerritoryAdvSearch] = useState(false);
  const [territoryAdvSearch, setTerritoryAdvSearch] = useState("");
  const [showCreateTerritoryModal, setShowCreateTerritoryModal] = useState(false);
  const [territoryIdMap, setTerritoryIdMap] = useState({});

  const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);
  const [countryOptions, setCountryOptions] = useState([]);
  const [countryIdMap, setCountryIdMap] = useState({});
  const [countriesLoading, setCountriesLoading] = useState(false);
  const [countriesRawData, setCountriesRawData] = useState([]);

  const [marketSegmentOptions, setMarketSegmentOptions] = useState([]);
  const [marketSegmentsLoading, setMarketSegmentsLoading] = useState(false);
  const [showMarketSegmentAdvSearch, setShowMarketSegmentAdvSearch] = useState(false);
  const [marketSegmentAdvSearch, setMarketSegmentAdvSearch] = useState("");
  const [marketSegmentIdMap, setMarketSegmentIdMap] = useState({});

  const [industryOptions, setIndustryOptions] = useState([]);
  const [industriesLoading, setIndustriesLoading] = useState(false);
  const [showIndustryModal, setShowIndustryModal] = useState(false);
  const [industriesRawData, setIndustriesRawData] = useState([]);

  const [campaignOptions, setCampaignOptions] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);
  const [campaignIdMap, setCampaignIdMap] = useState({});

  const [stateOptions, setStateOptions] = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);
  const [showCreateStateModal, setShowCreateStateModal] = useState(false);
  const [activeAdvSearch, setActiveAdvSearch] = useState(null);
  const [showCreateMarketSegmentModal, setShowCreateMarketSegmentModal] = useState(false);
  const [returningFromDoctype, setReturningFromDoctype] = useState(null);

  // ── CUSTOM FIELDS STATE ──────────────────────────────────────────────────
  const [customFields, setCustomFields] = useState([]);

  const permissions = usePermissions();

  // ─── FETCH & SAVE FORM LAYOUT CONFIGURATION ───────────────────────────────
  const fetchCustomLayout = async () => {
    try {
      const token = localStorage.getItem('access_token');
      // Look for custom fields where doctype is "Lead_form_layout" and fieldname is "lead_form_layout"
      const res = await fetch(`${API_BASE_URL}/custom-fields/Lead_form_layout`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const layoutRecord = data.find(f => f.fieldname === "lead_form_layout");
        if (layoutRecord && layoutRecord.options) {
          try {
            const parsed = JSON.parse(layoutRecord.options);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setCustomLayout(parsed);
              return;
            }
          } catch (e) {
            console.error("Failed to parse saved layout options JSON", e);
          }
        }
      }
      // Fallback to null (which triggers INITIAL_LAYOUT)
      setCustomLayout(null);
    } catch (e) {
      console.error("Failed to fetch custom layout", e);
    }
  };

  const saveCustomLayout = async (layoutToSave) => {
    try {
      const token = localStorage.getItem('access_token');
      // First, check if layout record already exists in database
      const checkRes = await fetch(`${API_BASE_URL}/custom-fields/Lead_form_layout`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      let existingRecord = null;
      if (checkRes.ok) {
        const data = await checkRes.json();
        existingRecord = data.find(f => f.fieldname === "lead_form_layout");
      }

      const payload = {
        doctype: "Lead_form_layout",
        section: "Layout",
        label: "Lead Form Layout",
        fieldname: "lead_form_layout",
        fieldtype: "Text",
        options: JSON.stringify(layoutToSave)
      };

      let res;
      if (existingRecord && existingRecord.id) {
        // Update existing record
        res = await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        // Create new layout record
        res = await fetch(`${API_BASE_URL}/custom-fields`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setCustomLayout(layoutToSave);
      } else {
        console.error("Failed to persist custom layout to database");
      }
    } catch (e) {
      console.error("Error saving custom layout", e);
    }
  };

  const getActiveLayout = () => {
    const layout = customLayout || INITIAL_LAYOUT;
    // Map customFields that are registered as "Lead" doctype
    const dbCustomFields = customFields.filter(f => f.doctype === "Lead");

    // Map existing field names inside layout to check for gaps
    const represented = new Set();
    const updatedLayout = layout.map(sec => {
      const secFields = sec.fields.map(f => {
        represented.add(f.fieldname);
        // If field is custom, look it up in current dbCustomFields to grab up-to-date attributes
        const foundDb = dbCustomFields.find(db => db.fieldname === f.fieldname);
        if (foundDb) {
          return {
            fieldname: f.fieldname,
            label: f.label || foundDb.label,
            is_custom: true,
            fieldtype: foundDb.fieldtype,
            options: foundDb.options
          };
        }
        return { ...f, is_custom: isDefaultField(f.fieldname) ? false : true };
      });
      return { ...sec, fields: secFields };
    });

    // Find custom fields that are NOT represented in the customized layout configuration yet (e.g. created from elsewhere)
    const gapFields = dbCustomFields
      .filter(f => !represented.has(f.fieldname))
      .map(f => ({
        fieldname: f.fieldname,
        label: f.label,
        is_custom: true,
        fieldtype: f.fieldtype,
        options: f.options
      }));

    if (gapFields.length > 0) {
      // Append unrepresented custom fields to the very first section by default
      updatedLayout[0].fields = [...updatedLayout[0].fields, ...gapFields];
    }

    return updatedLayout;
  };

  // ─── DRAG & DROP EVENT HANDLERS ──────────────────────────────────────────
  const handleDragStart = (e, sectionIdx, fieldIdx) => {
    setDraggedField({ sectionIdx, fieldIdx });
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "");
    }
  };

  const handleDragOver = (e, sectionIdx, fieldIdx) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDropOnSection = async (e, targetSectionIdx) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedField) return;

    const sourceSecIdx = draggedField.sectionIdx;
    const sourceFldIdx = draggedField.fieldIdx;

    const layout = JSON.parse(JSON.stringify(getActiveLayout()));

    if (sourceSecIdx === targetSectionIdx) {
      // Reordering to the end of the same section
      const fields = [...layout[sourceSecIdx].fields];
      const [movedField] = fields.splice(sourceFldIdx, 1);
      fields.push(movedField);
      layout[sourceSecIdx].fields = fields;
    } else {
      // Moving to the end of another section
      const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
      layout[targetSectionIdx].fields.push(movedField);
    }

    setDraggedField(null);
    await saveCustomLayout(layout);
  };

  const handleDrop = async (e, targetSectionIdx, targetFieldIdx) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedField) return;

    const sourceSecIdx = draggedField.sectionIdx;
    const sourceFldIdx = draggedField.fieldIdx;

    const layout = JSON.parse(JSON.stringify(getActiveLayout()));

    if (sourceSecIdx === targetSectionIdx) {
      // Reordering within the same section
      const fields = [...layout[sourceSecIdx].fields];
      const [movedField] = fields.splice(sourceFldIdx, 1);
      fields.splice(targetFieldIdx, 0, movedField);
      layout[sourceSecIdx].fields = fields;
    } else {
      // Moving from one section to another
      const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
      layout[targetSectionIdx].fields.splice(targetFieldIdx, 0, movedField);
    }

    setDraggedField(null);
    await saveCustomLayout(layout);
  };

  // ─── INLINE LABEL RENAMING HANDLERS ──────────────────────────────────────
  const startEditingLabel = (sectionIdx, fieldIdx, currentLabel) => {
    setEditingLabelField({ sectionIdx, fieldIdx });
    setTempLabelValue(currentLabel);
  };

  const saveLabelEdit = async () => {
    if (!editingLabelField || !tempLabelValue.trim()) {
      setEditingLabelField(null);
      return;
    }

    const { sectionIdx, fieldIdx } = editingLabelField;
    const layout = JSON.parse(JSON.stringify(getActiveLayout()));
    layout[sectionIdx].fields[fieldIdx].label = tempLabelValue.trim();

    setEditingLabelField(null);
    await saveCustomLayout(layout);
  };

  // ─── Fetch functions ──────────────────────────────────────────────────────

  const getReactDateFormat = (apiFormat) => {
    if (!apiFormat) return "dd-MM-yyyy"; // Default format
    return apiFormat.replace('mm', 'MM').replace('YYYY', 'yyyy');
  };

  const fetchCustomFields = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/custom-fields/Lead`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomFields(data);
      }
    } catch (e) {
      console.error("Failed to fetch custom fields", e);
    }
  };

  const fetchCampaignOptions = async () => {
    setCampaignsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/campaigns`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (response.ok) {
        const data = await response.json();
        setCampaignOptions(data.map(item => item.name || item.campaign_name));
        const idMap = {};
        data.forEach(item => { idMap[item.name || item.campaign_name] = item.id; });
        setCampaignIdMap(idMap);
      }
    } catch (err) { console.error("Failed to fetch campaigns", err); }
    finally { setCampaignsLoading(false); }
  };

  const fetchIndustryOptions = async () => {
    setIndustriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/industries`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (response.ok) {
        const data = await response.json();
        setIndustriesRawData(data);
        setIndustryOptions(data.map(item => item.industry_name));
      }
    } catch (err) { console.error(err); }
    finally { setIndustriesLoading(false); }
  };

  const fetchMarketSegmentOptions = async () => {
    setMarketSegmentsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/market-segments/details`, { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } });
      if (response.ok) {
        const data = await response.json();
        setMarketSegmentOptions(data.map(item => item.name));
        const idMap = {};
        data.forEach(item => { idMap[item.name] = item.id; });
        setMarketSegmentIdMap(idMap);
      }
    } catch (err) { console.error("Failed to fetch market segments:", err); }
    finally { setMarketSegmentsLoading(false); }
  };


  const fetchCountryOptions = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setCountriesRawData(data);
        setCountryOptions(data.map(c => c.country_name));

        // 👇 ADD THIS ID MAP POPULATION LOGIC HERE
        const idMap = {};
        data.forEach(item => {
          idMap[item.country_name] = item.id;
        });
        setCountryIdMap(idMap); // Now countryIdMap has the IDs mapped to names!

        const indiaObj = data.find(c => c.country_name === "India");

        if (indiaObj) {
          handleChange("countryCode", indiaObj.phone_code);
        } else {
          handleChange("countryCode", "+91");
        }
      }
    } catch (err) {
      console.error("Country fetch error", err);
      handleChange("countryCode", "+91");
    } finally {
      setCountriesLoading(false);
    }
  };

  const handleNavigateToState = async () => {
    const selectedStateName = formData.stateProvince;

    if (!selectedStateName) {
      alert("Please select a state first");
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(formData.country)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        const foundState = data.find(s => s.state_name === selectedStateName || s.name === selectedStateName);

        if (foundState && foundState.id) {
          sessionStorage.setItem('leadModalOpen', 'true');
          sessionStorage.setItem('navigatingFromModal', 'true');
          sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));

          navigate(`/states/${foundState.id}`);
        } else {
          alert("State details not found in the database.");
        }
      }
    } catch (err) {
      console.error("Error navigating to state details:", err);
      alert("Something went wrong.");
    }
  };

  const fetchStatesForCountry = async (countryName) => {
    if (!countryName) {
      setStateOptions([]);
      return;
    }

    setStatesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(countryName)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setStateOptions(data.map(s => s.state_name || s.name));
      } else {
        setStateOptions([]);
      }
    } catch (err) {
      console.error("State fetch error", err);
      setStateOptions([]);
    } finally {
      setStatesLoading(false);
    }
  };

  useEffect(() => {
    if (formData.country) {
      fetchStatesForCountry(formData.country);
    } else {
      setStateOptions([]);
    }

    if (!isEditing) {
      handleChange("stateProvince", "");
    }
  }, [formData.country]);

  const fetchTerritoryOptions = async () => {
    setTerritoriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/territories`, { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setTerritoryOptions(data.map(item => item.territory_name));
          const idMap = {};
          data.forEach(item => { idMap[item.territory_name] = item.id; });
          setTerritoryIdMap(idMap);
        }
      }
    } catch (err) { console.error("Failed to fetch territory options:", err); }
    finally { setTerritoriesLoading(false); }
  };

  const fetchGenderOptions = async () => {
    setGendersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/genders/details`, { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setGenderOptions(data.map(item => item.name));
          const idMap = {};
          data.forEach(item => { idMap[item.name] = item.id; });
          setGenderIdMap(idMap);
        } else {
          setGenderOptions(["Female", "Male", "Other", "Prefer not to say"]);
        }
      } else {
        setGenderOptions(["Female", "Male", "Other", "Prefer not to say"]);
      }
    } catch (err) {
      console.error("Failed to fetch gender options:", err);
      setGenderOptions(["Female", "Male", "Other", "Prefer not to say"]);
    } finally { setGendersLoading(false); }
  };

  const fetchSalutationOptions = async () => {
    setSalutationsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/salutations`, { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setSalutationOptions(data.map(item => item.name));
          const idMap = {};
          data.forEach(item => { idMap[item.name] = item.id; });
          setSalutationIdMap(idMap);
        }
      }
    } catch (err) { console.error("Failed to fetch salutation options:", err); }
    finally { setSalutationsLoading(false); }
  };

  const fetchSourceOptions = async () => {
    setSourcesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/sources`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (response.ok) { const data = await response.json(); setSourceOptions(data); }
    } catch (err) { console.error(err); }
    finally { setSourcesLoading(false); }
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/users`, { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } });
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.users) {
          let usersList = data.users;
          const hasAdmin = usersList.some(u => u.email === "admin@company.com" || u.role === "Administrator" || u.role === "super_admin" || u.first_name === "Administrator");
          if (!hasAdmin) {
            usersList = [{ id: 0, email: "admin@company.com", first_name: "Administrator", last_name: "", full_name: "Administrator", role: "Administrator" }, ...usersList];
          }
          setUsers(usersList);
          if (!formData.leadOwner && usersList.length > 0) {
            const admin = usersList.find(u => u.role === "Administrator" || u.role === "super_admin" || u.email === "admin@company.com");
            if (admin) setFormData(prev => ({ ...prev, leadOwner: admin.email }));
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
      const mockUsers = [
        { id: 1, email: "admin@company.com", first_name: "Administrator", last_name: "", full_name: "Administrator", role: "Administrator" },
      ];
      setUsers(mockUsers);
      if (!formData.leadOwner) setFormData(prev => ({ ...prev, leadOwner: "admin@company.com" }));
    } finally { setUsersLoading(false); }
  };

  // ─── Navigation helpers ───────────────────────────────────────────────────

  const handleNavigateToMarketSegment = () => {
    const sel = formData.marketSegment;
    if (sel && marketSegmentIdMap[sel]) { sessionStorage.setItem('leadModalOpen', 'true'); sessionStorage.setItem('navigatingFromModal', 'true'); navigate(`/market-segments/${marketSegmentIdMap[sel]}`); }
    else alert("Please select a valid market segment first");
  };

  const handleNavigateToCountry = () => {
    const sel = formData.country;
    if (sel && countryIdMap[sel]) { sessionStorage.setItem('leadModalOpen', 'true'); sessionStorage.setItem('navigatingFromModal', 'true'); sessionStorage.setItem('leadModalFormData', JSON.stringify(formData)); navigate(`/countries/${countryIdMap[sel]}`); }
    else alert("Please select a valid country first");
  };


  const handleNavigateToTerritory = () => {
    const sel = formData.territory;
    if (sel && territoryIdMap[sel]) { sessionStorage.setItem('leadModalOpen', 'true'); sessionStorage.setItem('navigatingFromModal', 'true'); navigate(`/territories/${territoryIdMap[sel]}`); }
    else alert("Please select a valid territory first");
  };

  const handleNavigateToGender = () => {
    const sel = formData.gender;
    if (sel && genderIdMap[sel]) { sessionStorage.setItem('leadModalOpen', 'true'); sessionStorage.setItem('navigatingFromModal', 'true'); navigate(`/genders/${genderIdMap[sel]}`); }
    else alert("Please select a valid gender first");
  };

  const handleNavigateToSalutation = () => {
    const sel = formData.salutation;
    if (sel && salutationIdMap[sel]) { sessionStorage.setItem('leadModalOpen', 'true'); sessionStorage.setItem('navigatingFromModal', 'true'); navigate(`/salutations/${salutationIdMap[sel]}`); }
    else alert("Please select a valid salutation first");
  };

  const handleNavigateToSource = () => {
    if (formData.source) navigate(`/sources/${encodeURIComponent(formData.source)}`);
    else alert("Please select a source first");
  };

  useEffect(() => {
    if (!isEditing) {
      setFormData(prev => ({
        ...prev,
        country: "India",
        countryCode: "+91"
      }));
    }
  }, [isEditing]);

  // ─── useEffects ───────────────────────────────────────────────────────────

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
      fetchGenderOptions();
      fetchSalutationOptions();
      fetchSourceOptions();
      fetchTerritoryOptions();
      fetchCountryOptions();
      fetchMarketSegmentOptions();
      fetchIndustryOptions();
      fetchCampaignOptions();
      fetchCustomFields(); // ← loads custom fields on open
      fetchCustomLayout(); // ← loads custom layout configuration on open
    }
  }, [isOpen]);


  // Unified useEffect to handle returning from any doctype that navigates away
  useEffect(() => {
    const returningFrom = sessionStorage.getItem('returningFromDoctype');
    const savedFormData = sessionStorage.getItem('leadModalFormData');

    if (returningFrom && savedFormData && !isOpen) {
      // Clear the flag
      sessionStorage.removeItem('returningFromDoctype');

      // Restore form data
      try {
        const parsedData = JSON.parse(savedFormData);
        setFormData(parsedData);
      } catch (e) {
        console.error("Error restoring form data", e);
      }

      // Reopen the modal
      sessionStorage.setItem('leadModalOpen', 'true');

      // Refresh options based on which doctype we were creating
      if (returningFrom === 'territory') {
        fetchTerritoryOptions();
      } else if (returningFrom === 'industry') {
        fetchIndustryOptions();
      } else if (returningFrom === 'country') {
        fetchCountryOptions();
      } else if (returningFrom === 'marketSegment') {
        fetchMarketSegmentOptions();
      } else if (returningFrom === 'state' && formData.country) { // 👇 ADD THIS CHECK
        fetchStatesForCountry(formData.country);
      }
    }
  }, [location?.pathname]); // Ensure optional chaining is applied safely




  useEffect(() => {
    const newMarketSegment = sessionStorage.getItem('newMarketSegmentCreated');
    if (newMarketSegment && isOpen) {  // Add isOpen check
      handleChange('marketSegment', newMarketSegment);
      sessionStorage.removeItem('newMarketSegmentCreated');
      fetchMarketSegmentOptions();
    }
  }, [isOpen, location.pathname]);  // Add isOpen to dependencies

  useEffect(() => {
    const handlePopState = () => {
      if (showCreateGenderModal) setShowCreateGenderModal(false);
      if (showCreateSalutationModal) setShowCreateSalutationModal(false);
      if (showCreateSourceModal) setShowCreateSourceModal(false);
      if (showCreateTerritoryModal) setShowCreateTerritoryModal(false);
      if (showCreateCountryModal) setShowCreateCountryModal(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showCreateGenderModal, showCreateSalutationModal, showCreateSourceModal, showCreateTerritoryModal, showCreateCountryModal]);

  // ─── Helpers ──────────────────────────────────────────────────────────────

  const handleChange = (field, value) => {
    setFormData(prev => {
      let updated = { ...prev, [field]: value };

      // Auto-set salutation dynamically if gender is chosen
      if (field === "gender" && value) {
        const valLower = value.toLowerCase();
        if (valLower === "female") {
          updated.salutation = "Miss";
        } else if (valLower === "male") {
          updated.salutation = "Mr.";
        }
      }

      sessionStorage.setItem('leadModalFormData', JSON.stringify(updated));
      return updated;
    });
  };

  // Returns custom fields belonging to a specific section
  const getCustomFieldsForSection = (sectionLabel) =>
    customFields.filter(cf => cf.section === sectionLabel);

  // Returns custom sections that are NOT one of the 6 default sections
  const getExtraSections = () => {
    const seen = new Set();
    return customFields
      .filter(cf => !KNOWN_SECTIONS.includes(cf.section))
      .map(cf => cf.section)
      .filter(s => { if (seen.has(s)) return false; seen.add(s); return true; });
  };

  const renderDefaultField = (fieldname, label) => {
    switch (fieldname) {
      case "series":
        return (
          <div className="form-group" key="series">
            <label>{label}</label>
            <input type="text" value={formData.series} onChange={(e) => handleChange("series", e.target.value)} />
          </div>
        );
      case "jobTitle":
        return (
          <div className="form-group" key="jobTitle">
            <label>{label}</label>
            <input type="text" value={formData.jobTitle} onChange={(e) => handleChange("jobTitle", e.target.value)} placeholder="e.g., Sales Manager, CEO" />
          </div>
        );
      case "leadOwner":
        return (
          <div className="form-group" key="leadOwner">
            <label>{label}</label>
            {usersLoading ? (
              <input type="text" value="Loading users..." disabled />
            ) : (
              <LeadOwnerDropdown value={formData.leadOwner} onChange={(val) => handleChange("leadOwner", val)} users={users} onRefreshUsers={fetchUsers} usersLoading={usersLoading} />
            )}
          </div>
        );
      case "salutation":
        return (
          <div className="form-group" key="salutation">
            <label>{label}</label>
            {salutationsLoading ? <input type="text" className="searchable-input" value="Loading salutations..." disabled /> : (
              <SearchableDropdown
                options={salutationOptions}
                value={formData.salutation}
                onChange={(val) => handleChange("salutation", val)}
                placeholder="Select salutation..."
                entityName="Salutation"
                onCreateNew={() => {
                  setShowCreateSalutationModal(true);
                  window.history.pushState({ modal: 'salutation' }, '');
                }}
                onAdvancedSearch={() => setActiveAdvSearch("salutation")}  // Changed
                canNavigate={true}
                onNavigateToDetail={handleNavigateToSalutation}
                loading={salutationsLoading}
              />
            )}
          </div>
        );
      case "gender":
        return (
          <div className="form-group" key="gender">
            <label>{label}</label>
            {gendersLoading ? <input type="text" className="searchable-input" value="Loading genders..." disabled /> : (
              // Replace the old SearchableDropdown with the new one
              <SearchableDropdown
                options={genderOptions}
                value={formData.gender}
                onChange={(val) => handleChange("gender", val)}
                placeholder="Select gender..."
                entityName="Gender"
                onCreateNew={() => {
                  console.log("Opening gender modal");
                  setShowCreateGenderModal(true);
                  window.history.pushState({ modal: 'gender' }, '');
                }}
                onAdvancedSearch={() => setActiveAdvSearch("gender")}
                canNavigate={true}
                onNavigateToDetail={handleNavigateToGender}
                loading={gendersLoading}
              />
            )}
          </div>
        );
      case "status":
        return (
          <div className="form-group" key="status">
            <label>{label} <span className="required-star">*</span></label>
            <select value={formData.status} onChange={(e) => handleChange("status", e.target.value)} required>
              {STATUS_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
            </select>
          </div>
        );
      case "firstName":
        return (
          <div className="form-group" key="firstName">
            <label>{label} <span className="required-star">*</span></label>
            <input type="text" value={formData.firstName} onChange={(e) => handleChange("firstName", e.target.value)} required placeholder="Enter first name" />
          </div>
        );
      case "source":
        return (
          <div className="form-group" key="source">
            <label>{label}</label>
            {sourcesLoading ? <input type="text" className="searchable-input" value="Loading sources..." disabled /> : (
              <SearchableDropdown
                options={sourceOptions}
                value={formData.source}
                onChange={(val) => handleChange("source", val)}
                placeholder="Select lead source..."
                entityName="Lead Source"
                onCreateNew={() => {
                  setShowCreateSourceModal(true);
                  window.history.pushState({ modal: 'source' }, '');
                }}
                onAdvancedSearch={() => setActiveAdvSearch("source")}  // Changed
                canNavigate={true}
                onNavigateToDetail={handleNavigateToSource}
                loading={sourcesLoading}
              />
            )}
          </div>
        );
      case "leadType":
        return (
          <div className="form-group" key="leadType">
            <label>{label}</label>
            <select value={formData.leadType} onChange={(e) => handleChange("leadType", e.target.value)}>
              <option value="">Select</option>
              {LEAD_TYPE_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
            </select>
          </div>
        );
      case "middleName":
        return (
          <div className="form-group" key="middleName">
            <label>{label}</label>
            <input type="text" value={formData.middleName} onChange={(e) => handleChange("middleName", e.target.value)} placeholder="Middle name (optional)" />
          </div>
        );
      case "requestType":
        return (
          <div className="form-group" key="requestType">
            <label>{label}</label>
            <select value={formData.requestType} onChange={(e) => handleChange("requestType", e.target.value)}>
              <option value="">Select</option>
              {REQUEST_TYPE_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
            </select>
          </div>
        );
      case "lastName":
        return (
          <div className="form-group" key="lastName">
            <label>{label}</label>
            <input type="text" value={formData.lastName} onChange={(e) => handleChange("lastName", e.target.value)} placeholder="Last name (optional)" />
          </div>
        );
      case "email":
        return (
          <div className="form-group" key="email">
            <label>{label}</label>
            <input type="email" value={formData.email} onChange={(e) => handleChange("email", e.target.value)} placeholder="name@company.com" />
          </div>
        );
      case "mobileNo":
        return (
          <div className="form-group" key="mobileNo">
            <label>{label}</label>
            <div style={{ display: "flex", gap: "0" }}>
              <select
                value={formData.countryCode || "+91"}
                onChange={(e) => handleChange("countryCode", e.target.value)}
                style={{
                  width: "80px",
                  height: "52px",
                  border: "1.5px solid #dee2e6",
                  borderRight: "none",
                  borderRadius: "12px 0 0 12px",
                  background: "#f8f9fa",
                  textAlign: "center",
                  outline: "none"
                }}
              >
                {!countriesRawData.some(c => c.phone_code === "+91") && (
                  <option value="+91">+91</option>
                )}

                {countriesRawData.length > 0 &&
                  [...new Set(countriesRawData.map(c => c.phone_code))].filter(Boolean).map(code => (
                    <option key={code} value={code}>{code}</option>
                  ))
                }
              </select>

              <input
                type="tel"
                value={formData.mobileNo}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  handleChange("mobileNo", val);
                }}
                placeholder="Mobile number"
                style={{
                  flex: 1,
                  borderRadius: "0 12px 12px 0",
                  borderLeft: "1.5px solid #dee2e6",
                  height: "52px"
                }}
              />
            </div>
          </div>
        );
      case "phone":
        return (
          <div className="form-group" key="phone">
            <label>{label}</label>
            <input type="tel" value={formData.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="+91 22 1234 5678" />
          </div>
        );
      case "website":
        return (
          <div className="form-group" key="website">
            <label>{label}</label>
            <input type="text" value={formData.website} onChange={(e) => handleChange("website", e.target.value)} placeholder="www.company.com" />
          </div>
        );
      case "whatsapp":
        return (
          <div className="form-group" key="whatsapp">
            <label>{label}</label>
            <input type="tel" value={formData.whatsapp} onChange={(e) => handleChange("whatsapp", e.target.value)} placeholder="+91 98765 43210" />
          </div>
        );
      case "phoneExt":
        return (
          <div className="form-group" key="phoneExt">
            <label>{label}</label>
            <input type="text" value={formData.phoneExt} onChange={(e) => handleChange("phoneExt", e.target.value)} placeholder="Ext. 123" />
          </div>
        );
      case "organizationName":
        return (
          <div className="form-group" key="organizationName">
            <label>{label} <span className="required-star">*</span></label>
            <input type="text" value={formData.organizationName} onChange={(e) => handleChange("organizationName", e.target.value)} required placeholder="Company / Organization name" />
          </div>
        );
      case "annualRevenue":
        return (
          <div className="form-group" key="annualRevenue">
            <label>{label}</label>
            <input type="text" value={formData.annualRevenue} onChange={(e) => handleChange("annualRevenue", e.target.value)} placeholder="e.g., 10,00,00,000" />
          </div>
        );
      case "territory":
        return (
          <div className="form-group" key="territory">
            <label>{label}</label>
            {territoriesLoading ? <input type="text" className="searchable-input" value="Loading territories..." disabled /> : (
              <SearchableDropdown
                options={territoryOptions}
                value={formData.territory}
                onChange={(val) => handleChange("territory", val)}
                placeholder="Select territory..."
                entityName="Territory"
                onCreateNew={() => {
                  sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                  sessionStorage.setItem('returningFromDoctype', 'territory');
                  setShowCreateTerritoryModal(true);
                }}
                onAdvancedSearch={() => setActiveAdvSearch("territory")}
                canNavigate={true}
                onNavigateToDetail={handleNavigateToTerritory}
                loading={territoriesLoading}
              />
            )}
          </div>
        );
      case "noOfEmployees":
        return (
          <div className="form-group" key="noOfEmployees">
            <label>{label}</label>
            <select value={formData.noOfEmployees} onChange={(e) => handleChange("noOfEmployees", e.target.value)}>
              {EMPLOYEE_COUNT_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
            </select>
          </div>
        );
      case "industry":
        return (
          <div className="form-group" key="industry">
            <label>{label}</label>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                {industriesLoading ? (
                  <input type="text" className="searchable-input" value="Loading industries..." disabled />
                ) : (
                  <SearchableDropdown
                    options={industryOptions || []}
                    value={formData.industry || ""}
                    onChange={(val) => handleChange("industry", val)}
                    placeholder="Select industry..."
                    entityName="Industry"
                    onCreateNew={() => {
                      sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                      sessionStorage.setItem('returningFromDoctype', 'industry');
                      setShowIndustryModal(true);
                    }}
                    onAdvancedSearch={() => setActiveAdvSearch("industry")}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      const sel = industriesRawData.find(i => i.industry_name === formData.industry);
                      if (sel) {
                        sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                        navigate(`/industries/${sel.id}`);
                      }
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        );
      case "fax":
        return (
          <div className="form-group" key="fax">
            <label>{label}</label>
            <input type="text" value={formData.fax} onChange={(e) => handleChange("fax", e.target.value)} placeholder="Fax number" />
          </div>
        );
      case "marketSegment":
        return (
          <div className="form-group" key="marketSegment">
            <label>{label}</label>
            <SearchableDropdown
              options={marketSegmentOptions}
              value={formData.marketSegment}
              onChange={(val) => handleChange("marketSegment", val)}
              placeholder="Select market segment..."
              entityName="Market Segment"
              onCreateNew={() => {
                // 👇 ADD FLAG SETUP HERE BEFORE TOGGLING MODAL
                sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                sessionStorage.setItem('returningFromDoctype', 'marketSegment');
                sessionStorage.setItem('leadModalOpen', 'true');
                setShowCreateMarketSegmentModal(true);
              }}
              onAdvancedSearch={() => setActiveAdvSearch("marketSegment")}
              canNavigate={true}
              onNavigateToDetail={handleNavigateToMarketSegment}
              loading={marketSegmentsLoading}
            />
          </div>
        );
      case "addressLine1":
        return (
          <div className="form-group" key="addressLine1" style={{ gridColumn: "span 4" }}>
            <label>{label}</label>
            <input
              type="text"
              value={formData.addressLine1}
              onChange={(e) => handleChange("addressLine1", e.target.value)}
              placeholder="e.g., Flat No, Building Name"
            />
          </div>
        );
      case "addressLine2":
        return (
          <div className="form-group" key="addressLine2" style={{ gridColumn: "span 4" }}>
            <label>{label}</label>
            <input
              type="text"
              value={formData.addressLine2}
              onChange={(e) => handleChange("addressLine2", e.target.value)}
              placeholder="e.g., Main Street, Cross Road"
            />
          </div>
        );
      case "landmark":
        return (
          <div className="form-group" key="landmark">
            <label>{label}</label>
            <input
              type="text"
              value={formData.landmark}
              onChange={(e) => handleChange("landmark", e.target.value)}
              placeholder="Nearby famous place"
            />
          </div>
        );
      case "city":
        return (
          <div className="form-group" key="city">
            <label>{label}</label>
            <input type="text" value={formData.city} onChange={(e) => handleChange("city", e.target.value)} />
          </div>
        );
      case "stateProvince":
        return (
          <div className="form-group" key="stateProvince">
            <label>{label}</label>
            {statesLoading ? (
              <input type="text" className="searchable-input" value="Loading states..." disabled />
            ) : (
              <SearchableDropdown
                options={stateOptions}
                value={formData.stateProvince}
                onChange={(val) => handleChange("stateProvince", val)}
                placeholder={formData.country ? "Select state..." : "Please select a country first"}
                entityName="State"
                onCreateNew={() => {
                  if (!formData.country) {
                    alert("Please select a country first");
                    return;
                  }
                  setShowCreateStateModal(true);
                }}
                onAdvancedSearch={() => setActiveAdvSearch("state")}
                canNavigate={true}
                onNavigateToDetail={handleNavigateToState}
              />
            )}
          </div>
        );
      case "postalCode":
        return (
          <div className="form-group" key="postalCode">
            <label>{label}</label>
            <input
              type="text"
              value={formData.postalCode}
              onChange={(e) => handleChange("postalCode", e.target.value)}
              placeholder="PIN Code"
            />
          </div>
        );
      case "country":
        return (
          <div className="form-group" key="country">
            <label>{label}</label>
            {countriesLoading ? (
              <input type="text" className="searchable-input" value="Loading..." disabled />
            ) : (
              <SearchableDropdown
                options={countryOptions}
                value={formData.country}
                onChange={(val) => {
                  handleChange("country", val);
                  if (val && countriesRawData?.length > 0) {
                    const selectedCountry = countriesRawData.find(c => c.country_name === val);
                    if (selectedCountry?.phone_code) {
                      handleChange("countryCode", selectedCountry.phone_code);
                    }
                    if (selectedCountry?.date_format) {
                      handleChange("countryDateFormat", selectedCountry.date_format);
                    }
                  }
                }}
                placeholder="Select country..."
                entityName="Country"
                onCreateNew={() => {
                  sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                  sessionStorage.setItem('returningFromDoctype', 'country');
                  setShowCreateCountryModal(true);
                }}
                onAdvancedSearch={() => setActiveAdvSearch("country")}
                canNavigate={true}
                onNavigateToDetail={handleNavigateToCountry}
              />
            )}
          </div>
        );
      case "addressType":
        return (
          <div className="form-group" key="addressType">
            <label>{label}</label>
            <select value={formData.addressType} onChange={(e) => handleChange("addressType", e.target.value)}>
              <option value="Office">Office</option>
              <option value="Home">Home</option>
              <option value="Business">Business</option>
              <option value="Other">Other</option>
            </select>
          </div>
        );
      case "qualificationStatus":
        return (
          <div className="form-group" key="qualificationStatus">
            <label>{label}</label>
            <select value={formData.qualificationStatus} onChange={(e) => handleChange("qualificationStatus", e.target.value)}>
              <option>Unqualified</option><option>In Process</option><option>Qualified</option>
            </select>
          </div>
        );
      case "qualifiedBy":
        return (
          <div className="form-group" key="qualifiedBy">
            <label>{label}</label>
            <input type="text" value={formData.qualifiedBy} onChange={(e) => handleChange("qualifiedBy", e.target.value)} />
          </div>
        );
      case "qualifiedOn":
        return (
          <div className="form-group" key="qualifiedOn">
            <label>{label}</label>
            <DatePicker
              selected={formData.qualifiedOn ? new Date(formData.qualifiedOn) : null}
              onChange={(date) => handleChange("qualifiedOn", date)}
              dateFormat={getReactDateFormat(formData.countryDateFormat)}
              placeholderText={getReactDateFormat(formData.countryDateFormat)}
              className="searchable-input"
              wrapperClassName="searchable-wrapper"
              isClearable
            />
          </div>
        );
      case "campaignName":
        return (
          <div className="form-group" key="campaignName">
            <label>{label}</label>
            {campaignsLoading ? (
              <input type="text" className="searchable-input" value="Loading campaigns..." disabled />
            ) : (
              <SearchableDropdown
                options={campaignOptions || []}
                value={formData.campaignName}
                onChange={(val) => handleChange("campaignName", val)}
                placeholder="Select campaign..."
                entityName="Campaign"
                onAddNew={(newVal) => {  // ← ADD THIS
                  handleChange("campaignName", newVal);
                  sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                  navigate("/campaigns/new");
                }}
                onCreateNew={() => {
                  sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                  navigate("/campaigns/new");
                }}
                onAdvancedSearch={() => setActiveAdvSearch("campaign")}
                canNavigate={true}
                onNavigateToDetail={() => {
                  const id = campaignIdMap[formData.campaignName];
                  if (id) navigate(`/campaigns/${id}`);
                }}
              />
            )}
          </div>
        );
      case "printLanguage":
        return (
          <div className="form-group" key="printLanguage">
            <label>{label}</label>
            <input type="text" value={formData.printLanguage} onChange={(e) => handleChange("printLanguage", e.target.value)} />
          </div>
        );
      case "disabled":
        return (
          <div className="form-group" key="disabled" style={{ justifyContent: "center" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
              <input type="checkbox" checked={formData.disabled} onChange={(e) => handleChange("disabled", e.target.checked)} style={{ width: 16, height: 16, accentColor: "#4263eb" }} />{label}
            </label>
          </div>
        );
      case "unsubscribed":
        return (
          <div className="form-group" key="unsubscribed" style={{ justifyContent: "center" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
              <input type="checkbox" checked={formData.unsubscribed} onChange={(e) => handleChange("unsubscribed", e.target.checked)} style={{ width: 16, height: 16, accentColor: "#4263eb" }} />{label}
            </label>
          </div>
        );
      case "blogSubscriber":
        return (
          <div className="form-group" key="blogSubscriber" style={{ justifyContent: "center" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
              <input type="checkbox" checked={formData.blogSubscriber} onChange={(e) => handleChange("blogSubscriber", e.target.checked)} style={{ width: 16, height: 16, accentColor: "#4263eb" }} />{label}
            </label>
          </div>
        );
      case "company":
        return (
          <div className="form-group" key="company">
            <label>{label}</label>
            <input type="text" value={formData.company} onChange={(e) => handleChange("company", e.target.value)} />
          </div>
        );
      default:
        return null;
    }
  };

  const renderSectionCard = (section, sectionIdx) => {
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
          border: "1.5px dashed #099268",
          padding: "24px 28px",
          background: "#f0fdf4",
          marginBottom: "24px",
          borderRadius: "16px"
        } : {}}
      >
        <div className="section-title-wrapper">
          <div className="section-icon" style={{
            background: isCustomizeMode ? "#adb5bd" : "#099268",
            color: "#ffffff",
            width: "26px",
            height: "26px",
            borderRadius: "50%",
            fontSize: "13px",
            fontWeight: "700",
            fontFamily: "'Sora', sans-serif",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}>
            {sectionIdx + 1}
          </div>
          <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "15px", fontWeight: "700", color: "#0f172a" }}>{section.label}</h3>
        </div>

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
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Options (Comma-separated)</label>
                    <input
                      type="text"
                      value={newFieldOptions}
                      onChange={(e) => setNewFieldOptions(e.target.value)}
                      placeholder="Option 1, Option 2, Option 3"
                      style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }}
                    />
                  </div>
                )}

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={() => setAddingFieldToSection(null)}
                    style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#f1f3f5", color: "#495057", border: "1.5px solid #dee2e6" }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (newFieldName.trim()) {
                        const slug = "custom_" + newFieldName.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
                        const token = localStorage.getItem('access_token');

                        try {
                          // First, save the custom field definition to the database so it is registered
                          const fieldPayload = {
                            doctype: "Lead",
                            section: section.label,
                            label: newFieldName.trim(),
                            fieldname: slug,
                            fieldtype: newFieldType,
                            options: newFieldType === "Select" ? newFieldOptions : null,
                            idx: section.fields.length
                          };

                          const postRes = await fetch(`${API_BASE_URL}/custom-fields`, {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                              "Authorization": `Bearer ${token}`
                            },
                            body: JSON.stringify(fieldPayload)
                          });

                          if (!postRes.ok) {
                            console.error("Failed to register custom field in the backend database");
                          }
                        } catch (err) {
                          console.error("Error creating custom field in database:", err);
                        }

                        const layout = getActiveLayout().map(s => {
                          if (s.key === section.key) {
                            return {
                              ...s,
                              fields: [...s.fields, {
                                fieldname: slug,
                                label: newFieldName.trim(),
                                is_custom: true,
                                fieldtype: newFieldType,
                                options: newFieldType === "Select" ? newFieldOptions : ""
                              }]
                            };
                          }
                          return s;
                        });

                        // Add to custom fields definition in state as well
                        setCustomFields(prev => {
                          const existing = prev.find(cf => cf.fieldname === slug);
                          if (existing) return prev;
                          return [...prev, {
                            fieldname: slug,
                            label: newFieldName.trim(),
                            is_custom: true,
                            fieldtype: newFieldType,
                            options: newFieldType === "Select" ? newFieldOptions : ""
                          }];
                        });
                        await saveCustomLayout(layout);

                        setNewFieldName("");
                        setNewFieldOptions("");
                        setNewFieldType("Data");
                        setAddingFieldToSection(null);
                        await fetchCustomFields();
                      }
                    }}
                    style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#099268", color: "#fff", border: "none" }}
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
                    border: "1.5px dashed #099268",
                    background: "#ebfbee",
                    color: "#099268",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#d0ebff"; e.currentTarget.style.borderColor = "#099268"; e.currentTarget.style.color = "#099268"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#099268"; e.currentTarget.style.color = "#099268"; e.currentTarget.style.background = "#ebfbee"; }}
                >
                  ➕ Add Custom Field to {section.label}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderFieldContainer = (field, sectionIdx, fieldIdx) => {
    const isEditingThisLabel = editingLabelField && editingLabelField.sectionIdx === sectionIdx && editingLabelField.fieldIdx === fieldIdx;

    return (
      <div
        key={field.fieldname}
        className={isCustomizeMode ? "draggable-field-container" : ""}
        draggable={isCustomizeMode}
        onDragStart={(e) => handleDragStart(e, sectionIdx, fieldIdx)}
        onDragOver={(e) => handleDragOver(e, sectionIdx, fieldIdx)}
        onDrop={(e) => handleDrop(e, sectionIdx, fieldIdx)}
        onDragEnd={() => setDraggedField(null)}
        style={{
          border: isCustomizeMode ? "1.5px dashed #4263eb" : "none",
          padding: isCustomizeMode ? "8px" : "0",
          borderRadius: "8px",
          position: "relative",
          background: isCustomizeMode ? "#f8f9fa" : "transparent",
          gridColumn: (field.fieldname === "addressLine1" || field.fieldname === "addressLine2" || field.fieldname === "notes" || field.fieldname === "description" || field.fieldname === "products_services" || field.fieldname === "tags" || field.fieldname === "landmark") ? "span 2" : "span 1",
          cursor: isCustomizeMode ? "grab" : "default",
          userSelect: isCustomizeMode ? "none" : "auto",
          transition: "all 0.2s ease",
          opacity: draggedField && draggedField.sectionIdx === sectionIdx && draggedField.fieldIdx === fieldIdx ? 0.4 : 1,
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
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ cursor: "grab", color: "#adb5bd", fontSize: "12px", fontWeight: "bold" }}>⠿</span>
              <span style={{ fontSize: "10px", fontWeight: 600, color: "#868e96" }}>
                {field.is_custom ? "Custom Field" : "Core Field"}
              </span>
            </div>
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
                    if (window.confirm(`Are you sure you want to delete custom field "${field.label}"? This will delete all saved data for this field.`)) {
                      const token = localStorage.getItem('access_token');
                      const cfRecord = customFields.find(cf => cf.fieldname === field.fieldname);
                      if (cfRecord && cfRecord.id) {
                        const res = await fetch(`${API_BASE_URL}/custom-fields/${cfRecord.id}`, {
                          method: "DELETE",
                          headers: { 'Authorization': `Bearer ${token}` }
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
          <div style={{ pointerEvents: isCustomizeMode ? "none" : "auto" }}>
            {isDefaultField(field.fieldname) ? renderDefaultField(field.fieldname, field.label) : renderCustomField({ fieldname: field.fieldname, label: field.label, fieldtype: field.fieldtype, options: field.options })}
          </div>
        )}
      </div>
    );
  };

  // Renders a single custom field input based on its type
  const renderCustomField = (cf) => {
    const value = formData.custom_fields?.[cf.fieldname] || "";
    const setValue = (v) =>
      handleChange("custom_fields", { ...(formData.custom_fields || {}), [cf.fieldname]: v });

    if (cf.fieldtype === "Select") {
      return (
        <div className="form-group" key={cf.fieldname}>
          <label>{cf.label}</label>
          <select value={value} onChange={e => setValue(e.target.value)}>
            <option value="">Select...</option>
            {(cf.options || "").split("\n").filter(Boolean).map(opt => (
              <option key={opt.trim()}>{opt.trim()}</option>
            ))}
          </select>
        </div>
      );
    }
    if (cf.fieldtype === "Check") {
      return (
        <div className="form-group" key={cf.fieldname} style={{ justifyContent: "center" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
            <input type="checkbox" checked={!!value} onChange={e => setValue(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#4263eb" }} />
            {cf.label}
          </label>
        </div>
      );
    }
    if (cf.fieldtype === "Date") {
      return (
        <div className="form-group" key={cf.fieldname}>
          <label>{cf.label}</label>
          <input type="date" value={value} onChange={e => setValue(e.target.value)} />
        </div>
      );
    }
    if (cf.fieldtype === "Text") {
      return (
        <div className="form-group" key={cf.fieldname}>
          <label>{cf.label}</label>
          <textarea value={value} onChange={e => setValue(e.target.value)} rows={3}
            style={{ padding: "10px 18px", border: "1.5px solid #dee2e6", borderRadius: 12, fontSize: 16, fontFamily: "Inter, sans-serif", outline: "none", resize: "vertical" }} />
        </div>
      );
    }
    // Data / Int / Float / Link
    return (
      <div className="form-group" key={cf.fieldname}>
        <label>{cf.label}</label>
        <input
          type={cf.fieldtype === "Int" || cf.fieldtype === "Float" ? "number" : "text"}
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={cf.label}
        />
      </div>
    );
  };

  // ─── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (loading) return;

    // Required field validation
    if (!formData.firstName || !formData.status || !formData.organizationName) {
      setError("Please fill all required fields (*)");
      return;
    }

    // 🔥 FRAppe-style owner logic
    let leadOwner = formData.leadOwner;
    const currentUserEmail = permissions.email;
    const currentUserRole = permissions.role;

    // Rule 1: Sales Users can only create leads for themselves
    if (currentUserRole === 'sales_user') {
      leadOwner = currentUserEmail;
    }

    // Rule 2: Support agents cannot create leads
    if (currentUserRole === 'support_agent') {
      setError("Support agents cannot create leads");
      return;
    }

    // Rule 3: If no owner selected and user is admin/manager, leave unassigned
    // (they'll assign later)

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem('access_token');

      if (!token) {
        setError("Authentication required. Please log in again.");
        setLoading(false);
        return;
      }

      const leadData = {
        series: formData.series,
        job_title: formData.jobTitle,
        lead_owner: leadOwner,  // Use the determined owner
        salutation: formData.salutation,
        gender: formData.gender,
        status: formData.status,
        first_name: formData.firstName,
        middle_name: formData.middleName || null,
        last_name: formData.lastName || null,
        source: formData.source,
        lead_type: formData.leadType,
        request_type: formData.requestType,
        email: formData.email || null,
        mobile_no: formData.mobileNo || null,
        phone: formData.phone || null,
        website: formData.website || null,
        whatsapp: formData.whatsapp || null,
        phone_ext: formData.phoneExt || null,
        organization_name: formData.organizationName,
        annual_revenue: formData.annualRevenue || null,
        territory: formData.territory,
        no_of_employees: formData.noOfEmployees,
        industry: formData.industry,
        fax: formData.fax || null,
        market_segment: formData.marketSegment,
        address_line_1: formData.addressLine1,
        address_line_2: formData.addressLine2,
        landmark: formData.landmark,
        city: formData.city,
        state_province: formData.stateProvince,
        country: formData.country,
        postal_code: formData.postalCode,
        address_type: formData.addressType,
        qualification_status: formData.qualificationStatus,
        qualified_by: formData.qualifiedBy,
        qualified_on: formData.qualifiedOn,
        campaign_name: formData.campaignName,
        print_language: formData.printLanguage,
        company: formData.company,
        disabled: formData.disabled,
        unsubscribed: formData.unsubscribed,
        blog_subscriber: formData.blogSubscriber,
        custom_fields: formData.custom_fields,
      };

      // Remove null/undefined values
      Object.keys(leadData).forEach(k => {
        if (leadData[k] === null || leadData[k] === "" || leadData[k] === undefined) delete leadData[k];
      });

      let response;
      if (isEditing && initialData?.id) {
        response = await fetch(`${API_BASE_URL}/leads/${initialData.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(leadData),
        });
      } else {
        response = await fetch(`${API_BASE_URL}/leads`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(leadData),
        });
      }

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "Failed to save lead");
      }

      const saved = await response.json();
      onSubmit(saved);
      if (!isEditing) setFormData(INITIAL_FORM);
      sessionStorage.removeItem('leadModalFormData');
      sessionStorage.removeItem('leadModalOpen');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // ─── RENDER ───────────────────────────────────────────────────────────────
  return (
    <>
      <style>{modalCss}</style>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <div className="modal-header-left" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div className="modal-header-icon" style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "linear-gradient(135deg, #0e8a66, #0a6b50)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                <svg viewBox="0 0 24 24" style={{ width: "15px", height: "15px", stroke: "#fff", fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }}>
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="8.5" cy="7" r="4" />
                  <line x1="20" y1="8" x2="20" y2="14" />
                  <line x1="23" y1="11" x2="17" y2="11" />
                </svg>
              </div>
              <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: 600, color: "#1c1b2e", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                {isEditing ? "Edit Lead" : "Create New Lead"}
                <span style={{ fontSize: "12.5px", color: "#9b98b8", fontWeight: 400, fontFamily: "'DM Sans', sans-serif" }}>· Fill all required fields</span>
              </h2>
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <button
                type="button"
                onClick={() => setIsCustomizeMode(!isCustomizeMode)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  background: isCustomizeMode ? "#099268" : "#ffffff",
                  color: isCustomizeMode ? "#ffffff" : "#475569",
                  border: isCustomizeMode ? "none" : "1px solid #cbd5e1",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: isCustomizeMode ? "0 4px 12px rgba(9, 146, 104, 0.2)" : "none",
                  fontFamily: "'DM Sans', sans-serif"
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
                    padding: "6px 14px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    background: "#f1f3f5",
                    color: "#495057",
                    border: "1px solid #dee2e6",
                    transition: "all 0.2s",
                    fontFamily: "'DM Sans', sans-serif"
                  }}
                >
                  Reset Default Layout
                </button>
              )}
              <button className="close-btn" onClick={onClose}>✕</button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="modal-body">
            {error && (
              <div style={{
                background: "#fff5f5",
                color: "#e03131",
                border: "1px solid #ffc9c9",
                borderRadius: "10px",
                padding: "12px 16px",
                fontSize: "14px",
                fontWeight: 500,
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                animation: "fadeIn 0.2s ease-in-out",
                fontFamily: "'DM Sans', sans-serif"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontSize: "16px" }}>⚠️</span>
                  <span>{error}</span>
                </div>
                <button type="button" onClick={() => setError("")} style={{
                  background: "none",
                  border: "none",
                  color: "#fa5252",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: 700,
                  padding: "0 4px"
                }}>✕</button>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', marginBottom: '24px' }}>
              {getActiveLayout().map((section, sectionIdx) => {
                return renderSectionCard(section, sectionIdx);
              })}
            </div>
          </form>

          <div className="modal-footer">
            <div className="modal-footer-hint" style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>
              Fields marked <span style={{ color: "#ef4444", fontWeight: 700 }}>*</span> are required
            </div>
            <div className="modal-footer-actions" style={{ display: "flex", gap: "12px" }}>
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                Cancel
              </button>
              <button type="submit" onClick={handleSubmit} className="btn btn-primary" disabled={loading}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {loading ? (isEditing ? "Saving..." : "Creating...") : (isEditing ? "Update Lead" : "Create Lead")}
              </button>
            </div>
          </div>

          {/* ── Sub-modals ── */}
          {showCreateGenderModal && (
            <NewGenderPage
              isOpen={showCreateGenderModal}
              onClose={() => setShowCreateGenderModal(false)}
              onSuccess={(newGender) => {
                fetchGenderOptions();
                handleChange('gender', newGender);
                setShowCreateGenderModal(false);
              }}
            />
          )}
          {showCreateTerritoryModal && (
            <NewTerritoryPage
              isOpen={showCreateTerritoryModal}
              onClose={() => setShowCreateTerritoryModal(false)}
              onSuccess={(newTerritory) => {
                fetchTerritoryOptions();
                handleChange('territory', newTerritory);
                setShowCreateTerritoryModal(false);
              }}
            />
          )}
          {/* Salutation Create Modal */}
          {showCreateSalutationModal && (
            <AddSalutation
              isOpen={showCreateSalutationModal}
              onClose={() => setShowCreateSalutationModal(false)}
              onSuccess={(newSalutation) => {
                fetchSalutationOptions();
                handleChange('salutation', newSalutation);
                setShowCreateSalutationModal(false);
              }}
            />
          )}
          {showCreateSourceModal && (
            <NewSourcePage
              isOpen={showCreateSourceModal}
              onClose={() => setShowCreateSourceModal(false)}
              onSuccess={(newSource) => {
                fetchSourceOptions();
                handleChange('source', newSource);
                setShowCreateSourceModal(false);
              }}
            />
          )}

          {showCreateCountryModal && (
            <CountryCreateForm
              isOpen={showCreateCountryModal}
              onClose={() => setShowCreateCountryModal(false)}
              onSuccess={async (newCountryName) => {
                await fetchCountryOptions();
                const name = typeof newCountryName === "string" ? newCountryName : newCountryName?.country_name;
                if (name) handleChange("country", name);
                setShowCreateCountryModal(false);
              }}
            />
          )}
          {showIndustryModal && (
            <IndustryModal
              isOpen={showIndustryModal}
              onClose={() => setShowIndustryModal(false)}
              onSuccess={async (newIndustry) => {
                await fetchIndustryOptions();
                handleChange("industry", newIndustry);
                setShowIndustryModal(false);
              }}
              isEditing={false}
            />
          )}
          {showCreateStateModal && (
            <StateCreatePage
              isOpen={showCreateStateModal}
              onClose={() => setShowCreateStateModal(false)}
              defaultCountry={formData.country}
              onSuccess={async (newStateName) => {
                const name = typeof newStateName === "string" ? newStateName : newStateName?.state_name;

                // 👇 FORCE RE-FETCH DIRECTLY BEFORE CHANGING VALUE
                if (formData.country) {
                  await fetchStatesForCountry(formData.country);
                }

                if (name) {
                  handleChange("stateProvince", name);
                }
                setShowCreateStateModal(false);
              }}
            />
          )}
          {showCreateMarketSegmentModal && (
            <NewMarketSegmentPage
              isOpen={showCreateMarketSegmentModal}
              onClose={() => {
                // Clear background cache tags safely
                sessionStorage.removeItem('returningFromDoctype');
                setShowCreateMarketSegmentModal(false);
              }}
              onSuccess={async (newSegmentName) => {
                // 1. Force fetch up-to-date options straight from database
                await fetchMarketSegmentOptions();

                // 2. Resolve both possible database object shapes safely
                const name = typeof newSegmentName === "string"
                  ? newSegmentName
                  : (newSegmentName?.name || newSegmentName?.market_segment_name);

                if (name) {
                  // This updates formData.marketSegment inline immediately
                  handleChange("marketSegment", name);
                }

                // 3. Clean up context tokens completely 
                sessionStorage.removeItem('returningFromDoctype');

                // 4. Close the segment overlay sheet cleanly
                setShowCreateMarketSegmentModal(false);
              }}
            />
          )}


          {activeAdvSearch && (
            <AdvancedSearchModal
              title={activeAdvSearch.replace(/_/g, " ")}
              options={
                activeAdvSearch === "gender" ? genderOptions :
                  activeAdvSearch === "salutation" ? salutationOptions :
                    activeAdvSearch === "source" ? sourceOptions :
                      activeAdvSearch === "territory" ? territoryOptions :
                        activeAdvSearch === "marketSegment" ? marketSegmentOptions :
                          activeAdvSearch === "country" ? countryOptions :
                            activeAdvSearch === "campaign" ? campaignOptions :
                              activeAdvSearch === "industry" ? industryOptions :
                                activeAdvSearch === "state" ? stateOptions :
                                  []
              }
              onSelect={(val) => {
                handleChange(activeAdvSearch, val);
                setActiveAdvSearch(null);
              }}
              onClose={() => setActiveAdvSearch(null)}
            />
          )}



        </div>
      </div>

    </>
  );
}