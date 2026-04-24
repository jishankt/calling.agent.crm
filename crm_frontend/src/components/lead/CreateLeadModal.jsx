import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import CreateUserModal from "../user/CreateUserModal";
import NewGenderPage from "../subModals/NewGenderPage";
import AddSalutation from "../subModals/AddSalutation";
import NewSourcePage from "../subModals/NewSourcePage";
import CountryModal from "../country/CountryModal";
import IndustryModal from "../industry/IndustryModal";


const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap');

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .modal-container {
    background: #ffffff;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }

  .modal-header {
    padding: 24px 32px;
    border-bottom: 1px solid #e9ecef;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    flex-shrink: 0;
  }

  .modal-header h2 {
    font-size: 28px;
    font-weight: 700;
    color: #1a1f2e;
    letter-spacing: -0.3px;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 32px;
    cursor: pointer;
    color: #868e96;
    padding: 0 12px;
    transition: color 0.2s;
    line-height: 1;
  }

  .close-btn:hover {
    color: #212529;
  }

  .modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 32px 40px;
    background: #f8f9fa;
  }

  .three-col-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 28px 32px;
    margin-bottom: 40px;
    background: #fff;
    padding: 32px;
    border-radius: 20px;
    border: 1px solid #e9ecef;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }

  .section-header {
    grid-column: span 3;
    margin-bottom: 8px;
    padding-bottom: 16px;
    border-bottom: 2px solid #e9ecef;
  }

  .section-header h3 {
    font-size: 22px;
    font-weight: 600;
    color: #1a1f2e;
    letter-spacing: -0.2px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .form-group label {
    font-size: 15px;
    font-weight: 600;
    color: #495057;
    letter-spacing: -0.2px;
  }

  .form-group label .required-star {
    color: #e03131;
    margin-left: 4px;
  }

  .form-group input,
  .form-group select,
  .form-group .searchable-input {
    height: 52px;
    padding: 0 18px;
    border: 1.5px solid #dee2e6;
    border-radius: 12px;
    font-size: 16px;
    font-family: 'Inter', sans-serif;
    color: #212529;
    background: #fff;
    outline: none;
    transition: all 0.2s;
  }

  .form-group input:focus,
  .form-group select:focus {
    border-color: #4263eb;
    box-shadow: 0 0 0 4px rgba(66, 99, 235, 0.1);
  }

  .searchable-wrapper {
    position: relative;
  }

  .searchable-input {
    width: 100%;
    cursor: pointer;
    background: #fff;
  }

  .dropdown-list {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #fff;
    border: 1.5px solid #dee2e6;
    border-radius: 12px;
    margin-top: 6px;
    max-height: 320px;
    overflow-y: auto;
    z-index: 10;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  }

  .dropdown-item {
    padding: 14px 18px;
    cursor: pointer;
    font-size: 15px;
    transition: background 0.15s;
    border-bottom: 1px solid #f1f3f5;
  }

  .dropdown-item:hover {
    background: #f1f3f5;
  }

  .dropdown-divider {
    height: 1px;
    background: #e9ecef;
    margin: 8px 0;
  }

  .create-new-link,
  .advanced-search-link {
    padding: 14px 18px;
    cursor: pointer;
    font-size: 14px;
    color: #4263eb;
    font-weight: 600;
    transition: background 0.15s;
  }

  .create-new-link:hover,
  .advanced-search-link:hover {
    background: #f8f9fa;
  }

  /* Sub-modal styles */
  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
  }

  .sub-modal {
    background: #fff;
    border-radius: 20px;
    width: 500px;
    max-width: 90%;
    padding: 28px 32px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  }

  .sub-modal h4 {
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 20px;
    color: #1a1f2e;
  }

  .sub-modal .form-group {
    margin-bottom: 20px;
  }

  .sub-modal input,
  .sub-modal select {
    width: 100%;
    height: 48px;
    padding: 0 16px;
    border: 1.5px solid #dee2e6;
    border-radius: 10px;
    font-size: 15px;
  }

  .sub-modal-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-top: 24px;
  }

  .sub-modal-actions button {
    padding: 10px 24px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    border: none;
  }

  .sub-modal-actions button:first-child {
    background: #f1f3f5;
    color: #495057;
  }

  .sub-modal-actions button:last-child {
    background: #4263eb;
    color: #fff;
  }

  /* Advanced search user list */
  .user-list {
    max-height: 300px;
    overflow-y: auto;
    border: 1px solid #e9ecef;
    border-radius: 10px;
    margin-top: 16px;
  }

  .user-list-item {
    padding: 12px 16px;
    cursor: pointer;
    border-bottom: 1px solid #e9ecef;
    transition: background 0.15s;
  }

  .user-list-item:hover {
    background: #f1f3f5;
  }

  .user-list-item .user-name {
    font-weight: 600;
    font-size: 15px;
    color: #1a1f2e;
  }

  .user-list-item .user-email {
    font-size: 13px;
    color: #868e96;
    margin-top: 4px;
  }

  .modal-footer {
    padding: 20px 40px;
    border-top: 1px solid #e9ecef;
    display: flex;
    justify-content: flex-end;
    gap: 20px;
    background: #fff;
    flex-shrink: 0;
  }

  .btn {
    padding: 14px 32px;
    border-radius: 12px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    font-family: 'Inter', sans-serif;
    transition: all 0.2s;
  }

  .btn-secondary {
    background: #f1f3f5;
    color: #495057;
  }

  .btn-secondary:hover {
    background: #e9ecef;
  }

  .btn-primary {
    background: #4263eb;
    color: #fff;
  }

  .btn-primary:hover {
    background: #364fc7;
  }

  .btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .error-banner {
    background: #ffe3e3;
    color: #c92a2a;
    padding: 16px 20px;
    border-radius: 14px;
    margin-bottom: 24px;
    font-size: 15px;
    font-weight: 500;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-left: 4px solid #c92a2a;
  }

  .error-close {
    background: none;
    border: none;
    font-size: 22px;
    cursor: pointer;
    color: #c92a2a;
    padding: 0 8px;
  }

  @media (max-width: 1000px) {
    .three-col-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    .section-header {
      grid-column: span 2;
    }
  }

  @media (max-width: 700px) {
    .modal-body {
      padding: 20px;
    }
    .three-col-grid {
      grid-template-columns: 1fr;
      padding: 20px;
    }
    .section-header {
      grid-column: span 1;
    }
  }
`;

// Dropdown options
const STATUS_OPTIONS = [
  "Lead", "Open", "Replied", "Opportunity", "Quotation",
  "Lost Quotation", "Interested", "Converted", "Do Not Contact"
];
const LEAD_TYPE_OPTIONS = ["Client", "Channel Partner", "Consultant"];
const REQUEST_TYPE_OPTIONS = ["Product Enquiry", "Request for Information", "Suggestions", "Other"];
const EMPLOYEE_COUNT_OPTIONS = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];

// Updated LeadOwnerDropdown component - with CreateUserModal integration and navigation arrow
function LeadOwnerDropdown({ value, onChange, users, onRefreshUsers, usersLoading }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [advSearchTerm, setAdvSearchTerm] = useState("");
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Find the selected user object from email
  const selectedUser = users.find(user => user.email === value);

  // Check if user is a real user (not mock/admin with id 0)
  const isValidUser = selectedUser && selectedUser.id && selectedUser.id > 0;

  const handleNavigateToUser = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (selectedUser && selectedUser.id && selectedUser.id > 0) {
      console.log("Navigating to user:", selectedUser.id, selectedUser.email);
      window.history.pushState({ from: 'leadModal' }, '');
      navigate(`/users/${selectedUser.id}`);
    } else {
      console.log("Cannot navigate to mock/admin user");
      // Optional: Show a toast/notification that this user doesn't have a detail page
      alert("User details page not available for this account");
    }
  };


  // Filter users based on search term
  const filteredUsers = users.filter(user =>
  (user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.last_name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (user.full_name?.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  // Close dropdown when clicking outside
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

  useEffect(() => {
    const handlePopState = () => {
      if (showCreateUserModal) setShowCreateUserModal(false);

    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showCreateUserModal]);

  const handleSelectUser = (user) => {
    onChange(user.email);
    setSearchTerm("");
    setIsOpen(false);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    onChange(value);
    setIsOpen(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleUserCreated = async (newUser) => {
    await onRefreshUsers();
    onChange(newUser.email);
    setSearchTerm("");
    setShowCreateUserModal(false);
    setIsOpen(false);
  };

  const handleAdvancedSearch = (searchValue) => {
    if (!searchValue) return users;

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
        return emailMatch.includes(cleanPattern) ||
          firstNameMatch.includes(cleanPattern) ||
          lastNameMatch.includes(cleanPattern) ||
          fullNameMatch.includes(cleanPattern);
      } else if (isWildcardStart) {
        return emailMatch.endsWith(cleanPattern) ||
          firstNameMatch.endsWith(cleanPattern) ||
          lastNameMatch.endsWith(cleanPattern) ||
          fullNameMatch.endsWith(cleanPattern);
      } else if (isWildcardEnd) {
        return emailMatch.startsWith(cleanPattern) ||
          firstNameMatch.startsWith(cleanPattern) ||
          lastNameMatch.startsWith(cleanPattern) ||
          fullNameMatch.startsWith(cleanPattern);
      } else {
        return emailMatch.includes(cleanPattern) ||
          firstNameMatch.includes(cleanPattern) ||
          lastNameMatch.includes(cleanPattern) ||
          fullNameMatch.includes(cleanPattern);
      }
    });
  };

  return (
    <div style={{ position: "relative" }} ref={dropdownRef}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <input
          ref={inputRef}
          type="text"
          className="searchable-input"
          value={value || searchTerm}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          placeholder={usersLoading ? "Loading users..." : "Type to search or select lead owner..."}
          style={{ flex: 1 }}
        />
        <button
          type="button"
          onClick={handleNavigateToUser}
          disabled={!isValidUser}
          style={{
            height: "52px",
            width: "52px",
            padding: "0",
            border: "1.5px solid #dee2e6",
            borderRadius: "12px",
            background: isValidUser ? "#fff" : "#f8f9fa",
            cursor: isValidUser ? "pointer" : "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            if (isValidUser) {
              e.currentTarget.style.background = "#f8f9fa";
              e.currentTarget.style.borderColor = "#4263eb";
            }
          }}
          onMouseLeave={(e) => {
            if (isValidUser) {
              e.currentTarget.style.background = "#fff";
              e.currentTarget.style.borderColor = "#dee2e6";
            }
          }}
          title={isValidUser ? `View ${selectedUser.email} details` : "User details not available for this account"}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ opacity: isValidUser ? 0.7 : 0.3 }}
          >
            <path
              d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 12V16"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 8H12.01"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {isOpen && !usersLoading && (
        <div className="dropdown-list">
          {filteredUsers.length > 0 && (
            <>
              {filteredUsers.map(user => (
                <div key={user.id} className="dropdown-item" onClick={() => handleSelectUser(user)}>
                  <div style={{ fontWeight: 500 }}>{user.email}</div>
                  <div style={{ fontSize: "12px", color: "#868e96" }}>
                    {user.first_name} {user.last_name || ''} • {user.role || user.employee_type || 'User'}
                    {user.id === 0 && <span style={{ color: "#ff9800", marginLeft: "8px" }}>(Demo)</span>}
                  </div>
                </div>
              ))}
              <div className="dropdown-divider" />
            </>
          )}
          {filteredUsers.length === 0 && searchTerm && (
            <>
              <div className="dropdown-item" style={{ color: "#868e96", fontStyle: "italic" }}>
                No users found matching "{searchTerm}"
              </div>
              <div className="dropdown-divider" />
            </>
          )}
          <div className="create-new-link" onClick={() => { setShowCreateUserModal(true); window.history.pushState({ modal: 'createUser' }, ''); setIsOpen(false); }}>
            + Create New User
          </div>
          <div className="advanced-search-link" onClick={() => { setShowAdvancedSearch(true); setIsOpen(false); }}>
            Advanced Search
          </div>
        </div>
      )}
      {isOpen && usersLoading && (
        <div className="dropdown-list">
          <div className="dropdown-item" style={{ textAlign: "center", color: "#868e96" }}>
            Loading users...
          </div>
        </div>
      )}

      {/* Create User Modal */}
      <CreateUserModal
        isOpen={showCreateUserModal}
        onClose={() => setShowCreateUserModal(false)}
        onSubmit={handleUserCreated}
        isEditing={false}
        initialData={null}
      />

      {/* Advanced Search Modal */}
      {showAdvancedSearch && (
        <div className="sub-modal-overlay" onClick={() => setShowAdvancedSearch(false)}>
          <div className="sub-modal" onClick={e => e.stopPropagation()} style={{ width: "550px" }}>
            <h4>Advanced Search - Users</h4>
            <div className="form-group">
              <label>Search (use % for wildcard)</label>
              <input
                type="text"
                placeholder="Examples: John% (starts with), %Smith (ends with), %John% (contains)"
                value={advSearchTerm}
                onChange={(e) => setAdvSearchTerm(e.target.value)}
                autoFocus
              />
              <div style={{ fontSize: "12px", color: "#868e96", marginTop: "8px" }}>
                Tip: Use % as wildcard character. Example: "admin%" finds "admin@company.com", "administrator"
              </div>
            </div>
            <div className="user-list">
              {handleAdvancedSearch(advSearchTerm).map(user => (
                <div
                  key={user.id}
                  className="user-list-item"
                  onClick={() => {
                    onChange(user.email);
                    setShowAdvancedSearch(false);
                    setSearchTerm("");
                  }}
                >
                  <div className="user-name">{user.email}</div>
                  <div className="user-email">{user.first_name} {user.last_name || ''} • {user.role || user.employee_type || 'User'}</div>
                </div>
              ))}
              {handleAdvancedSearch(advSearchTerm).length === 0 && advSearchTerm && (
                <div className="user-list-item" style={{ color: "#868e96", textAlign: "center" }}>
                  No users found matching "{advSearchTerm}"
                </div>
              )}
            </div>
            <div className="sub-modal-actions">
              <button onClick={() => setShowAdvancedSearch(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// Generic searchable dropdown for other fields
// Generic searchable dropdown for other fields with navigation support
function SearchableDropdown({
  options,
  value,
  onChange,
  placeholder,
  onAddNew,
  onAdvancedSearch,
  entityName,
  onCreateNew,
  canNavigate = false,
  onNavigateToDetail = null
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

  const filteredOptions = (options || []).filter(opt => {
    if (opt === undefined || opt === null) return false;
    return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
  });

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
          className="searchable-input"
          value={searchTerm || value || ""}
          onClick={() => setIsOpen(true)}
          onChange={(e) => { setSearchTerm(e.target.value); setIsOpen(true); }}
          onKeyDown={(e) => { if (e.key === "Backspace" && !searchTerm) { onChange(""); } }}
          placeholder={placeholder}
        />
        {isOpen && (
          <div className="dropdown-list">
            <input
              type="text"
              className="searchable-input"
              style={{ margin: "8px", width: "calc(100% - 16px)", height: "40px" }}
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
            {filteredOptions.slice(0, 10).map(opt => (
              <div key={opt} className="dropdown-item" onClick={() => handleSelect(opt)}>
                {opt}
              </div>
            ))}
            {filteredOptions.length === 0 && searchTerm && (
              <div className="create-new-link" onClick={() => { onAddNew?.(searchTerm); setIsOpen(false); }}>
                + Create new {entityName}: "{searchTerm}"
              </div>
            )}
            <div className="dropdown-divider" />
            <div className="create-new-link" onClick={() => { onCreateNew?.(); setIsOpen(false); }}>
              + Create a new {entityName}
            </div>
            <div className="dropdown-divider" />
            <div className="advanced-search-link" onClick={() => { onAdvancedSearch?.(entityName); setIsOpen(false); }}>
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
            height: "52px",
            width: "52px",
            padding: "0",
            border: "1.5px solid #dee2e6",
            borderRadius: "12px",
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
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ opacity: 0.7 }}
          >
            <path
              d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 12V16"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 8H12.01"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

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
  mobileNo: "",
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
  country: "",
  qualificationStatus: "Unqualified",
  qualifiedBy: "",
  qualifiedOn: "",
  campaignName: "",
  printLanguage: "English",
  company: "",
  disabled: false,
  unsubscribed: false,
  blogSubscriber: false,
};

export default function CreateLeadModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem('leadModalFormData');
    if (saved) {
      try { return JSON.parse(saved); } catch { }
    }
    return initialData || INITIAL_FORM;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [genderOptions, setGenderOptions] = useState([]);
  const [gendersLoading, setGendersLoading] = useState(false);
  const [showGenderAdvSearch, setShowGenderAdvSearch] = useState(false);
  const [genderAdvSearch, setGenderAdvSearch] = useState("");
  const [salutationOptions, setSalutationOptions] = useState([]);
  const [salutationsLoading, setSalutationsLoading] = useState(false);
  const [showSalutationAdvSearch, setShowSalutationAdvSearch] = useState(false);
  const [salutationAdvSearch, setSalutationAdvSearch] = useState("");
  const [showCreateGenderModal, setShowCreateGenderModal] = useState(false);
  const [showCreateSalutationModal, setShowCreateSalutationModal] = useState(false);
  const [sourceOptions, setSourceOptions] = useState([]);
  const [sourcesLoading, setSourcesLoading] = useState(false);
  const [showSourceAdvSearch, setShowSourceAdvSearch] = useState(false);
  const [sourceAdvSearch, setSourceAdvSearch] = useState("");
  const [showCreateSourceModal, setShowCreateSourceModal] = useState(false);
  const [salutationIdMap, setSalutationIdMap] = useState({});
  const [genderIdMap, setGenderIdMap] = useState({});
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
  const [CountriesList, setCountriesList] = useState([]);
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
  const [showCampaignAdvSearch, setShowCampaignAdvSearch] = useState(false);
  const [campaignAdvSearch, setCampaignAdvSearch] = useState("");
  const [campaignIdMap, setCampaignIdMap] = useState({});

  const fetchCampaignOptions = async () => {
    setCampaignsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCampaignOptions(data.map(item => item.name || item.campaign_name));
        const idMap = {};
        data.forEach(item => { idMap[item.name || item.campaign_name] = item.id; });
        setCampaignIdMap(idMap);
      }
    } catch (err) {
      console.error("Failed to fetch campaigns", err);
    } finally {
      setCampaignsLoading(false);
    }
  };

  const fetchIndustryOptions = async () => {
    setIndustriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/industries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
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
      const response = await fetch(`${API_BASE_URL}/api/market-segments/details`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const segmentNames = data.map(item => item.name);
        setMarketSegmentOptions(segmentNames);

        const idMap = {};
        data.forEach(item => {
          idMap[item.name] = item.id;
        });
        setMarketSegmentIdMap(idMap);
      }
    } catch (err) {
      console.error("Failed to fetch market segments:", err);
    } finally {
      setMarketSegmentsLoading(false);
    }
  };

  const handleNavigateToMarketSegment = () => {
    const selectedSegment = formData.marketSegment;
    if (selectedSegment && marketSegmentIdMap[selectedSegment]) {
      const segmentId = marketSegmentIdMap[selectedSegment];
      sessionStorage.setItem('leadModalOpen', 'true');
      sessionStorage.setItem('navigatingFromModal', 'true');
      navigate(`/market-segments/${segmentId}`);
    } else {
      alert("Please select a valid market segment first");
    }
  };

  const handleAdvancedMarketSegmentSearch = () => {
    setShowMarketSegmentAdvSearch(true);
    setMarketSegmentAdvSearch("");
  };

  useEffect(() => {
    const newMarketSegment = sessionStorage.getItem('newMarketSegmentCreated');
    if (newMarketSegment) {
      handleChange('marketSegment', newMarketSegment);
      sessionStorage.removeItem('newMarketSegmentCreated');
      fetchMarketSegmentOptions();
    }
  }, [location.pathname]);

  const handleOpenCountryModal = () => {
    setShowCreateCountryModal(true);
    window.history.pushState({ modal: 'country' }, '');
  };

  const fetchCountryOptions = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const rawData = await response.json();
        const data = Array.isArray(rawData[0]) ? rawData.flat() : rawData;
        setCountryOptions(data.map(item => item.country_name));
        const idMap = {};
        data.forEach(item => {
          idMap[item.country_name] = item.id;
        });
        setCountryIdMap(idMap);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setCountriesLoading(false);
    }
  };

  const handleNavigateToCountry = () => {
    const selectedCountry = formData.country;
    if (selectedCountry && countryIdMap[selectedCountry]) {
      const id = countryIdMap[selectedCountry];
      sessionStorage.setItem('leadModalOpen', 'true');
      sessionStorage.setItem('navigatingFromModal', 'true');
      sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
      navigate(`/countries/${id}`);
    } else {
      alert("Please select a valid country first");
    }
  };

  const handleCreateCountry = () => {
    sessionStorage.setItem('leadModalOpen', 'true');
    sessionStorage.setItem('navigatingFromModal', 'true');
    sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
    navigate('/countries/new');
  };

  const fetchTerritoryOptions = async () => {
    setTerritoriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/territories`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const territoryNames = data.map(item => item.territory_name);
          setTerritoryOptions(territoryNames);


          const idMap = {};
          data.forEach(item => {
            idMap[item.territory_name] = item.id;
          });
          setTerritoryIdMap(idMap);
        }
      }
    } catch (err) {
      console.error("Failed to fetch territory options:", err);
    } finally {
      setTerritoriesLoading(false);
    }
  };

  const handleNavigateToTerritory = () => {
    const selectedTerritory = formData.territory;
    if (selectedTerritory && territoryIdMap[selectedTerritory]) {
      const territoryId = territoryIdMap[selectedTerritory];
      sessionStorage.setItem('leadModalOpen', 'true');
      sessionStorage.setItem('navigatingFromModal', 'true');
      navigate(`/territories/${territoryId}`);
    } else {
      alert("Please select a valid territory first");
    }
  };

  const handleOpenTerritoryModal = () => {
    sessionStorage.setItem('leadModalOpen', 'true');
    sessionStorage.setItem('navigatingFromModal', 'true');
    sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
    navigate('/territories/new');
  };

  const handleAdvancedTerritorySearch = () => {
    setShowTerritoryAdvSearch(true);
    setTerritoryAdvSearch("");
  };

  useEffect(() => {
    const newTerritory = sessionStorage.getItem('newTerritoryCreated');
    if (newTerritory && isOpen) {
      handleChange("territory", newTerritory);
      sessionStorage.removeItem('newTerritoryCreated');
      fetchTerritoryOptions(); // Refresh the list
    }
  }, [isOpen]);


  const fetchGenderOptions = async () => {
    setGendersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/genders/details`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const genderNames = data.map(item => item.name);
          setGenderOptions(genderNames);

          // Create mapping from name to ID
          const idMap = {};
          data.forEach(item => {
            idMap[item.name] = item.id;
          });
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
    } finally {
      setGendersLoading(false);
    }
  };

  const handleNavigateToSource = () => {
    const selectedSource = formData.source;
    if (selectedSource) {
      navigate(`/sources/${encodeURIComponent(selectedSource)}`);
    } else {
      alert("Please select a source first");
    }
  };

  const handleNavigateToGender = () => {
    const selectedGender = formData.gender;
    if (selectedGender && genderIdMap[selectedGender]) {
      const genderId = genderIdMap[selectedGender];
      sessionStorage.setItem('leadModalOpen', 'true');
      sessionStorage.setItem('navigatingFromModal', 'true');
      navigate(`/genders/${genderId}`);
    } else {
      alert("Please select a valid gender first");
    }
  };

  const fetchSalutationOptions = async () => {
    setSalutationsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/salutations/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const salutationNames = data.map(item => item.name);
          setSalutationOptions(salutationNames);

          // Create mapping from name to ID
          const idMap = {};
          data.forEach(item => {
            idMap[item.name] = item.id;
          });
          setSalutationIdMap(idMap);
        } else {
          setSalutationOptions(SALUTATION_OPTIONS);
        }
      } else {
        setSalutationOptions(SALUTATION_OPTIONS);
      }
    } catch (err) {
      console.error("Failed to fetch salutation options:", err);
      setSalutationOptions(SALUTATION_OPTIONS);
    } finally {
      setSalutationsLoading(false);
    }
  }

  const handleNavigateToSalutation = () => {
    const selectedSalutation = formData.salutation;
    if (selectedSalutation && salutationIdMap[selectedSalutation]) {
      const salutationId = salutationIdMap[selectedSalutation];
      sessionStorage.setItem('leadModalOpen', 'true');
      sessionStorage.setItem('navigatingFromModal', 'true');
      navigate(`/salutations/${salutationId}`);
    } else {
      alert("Please select a valid salutation first");
    }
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
    } catch (err) {
      console.error(err);
    } finally {
      setSourcesLoading(false);
    }
  };

  // Add function to create new gender
  const handleCreateGender = async (newGender) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/genders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newGender, is_active: true }),
      });

      if (response.ok) {
        await fetchGenderOptions();
        handleChange("gender", newGender);
        // ✅ removed setShowCreateGenderModal(false) — it doesn't exist
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to create gender");
      }
    } catch (err) {
      console.error("Error creating gender:", err);
      alert("Error creating gender");
    }
  };

  // Add function for advanced search of genders
  const handleAdvancedGenderSearch = () => {
    setShowGenderAdvSearch(true);
    setGenderAdvSearch("");
  };

  const handleAdvancedSalutationSearch = () => {
    setShowSalutationAdvSearch(true);
    setSalutationAdvSearch("");
  };

  const handleAdvancedSourceSearch = () => {
    setShowSourceAdvSearch(true);
    setSourceAdvSearch("");
  };

  const handleOpenGenderModal = () => {
    setShowCreateGenderModal(true);
    window.history.pushState({ modal: 'gender' }, '');
  };

  const handleOpenSalutationModal = () => {
    setShowCreateSalutationModal(true);
    window.history.pushState({ modal: 'salutation' }, '');
  };
  const handleOpenSourceModal = () => {
    setShowCreateSourceModal(true);
    window.history.pushState({ modal: 'source' }, '');
  };



  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem('access_token');

      const response = await fetch(`${API_BASE_URL}/api/users/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.users) {
          let usersList = data.users;

          const hasAdmin = usersList.some(u =>
            u.email === "admin@company.com" ||
            u.role === "Administrator" ||
            u.role === "super_admin" ||
            u.first_name === "Administrator"
          );

          if (!hasAdmin) {
            usersList = [
              {
                id: 0,
                email: "admin@company.com",
                first_name: "Administrator",
                last_name: "",
                full_name: "Administrator",
                role: "Administrator"
              },
              ...usersList
            ];
          }

          setUsers(usersList);

          if (!formData.leadOwner && usersList.length > 0) {
            const admin = usersList.find(u =>
              u.role === "Administrator" ||
              u.role === "super_admin" ||
              u.email === "admin@company.com"
            );
            if (admin) {
              setFormData(prev => ({ ...prev, leadOwner: admin.email }));
            }
          }
        } else {
          const mockUsers = [
            { id: 1, email: "admin@company.com", first_name: "Administrator", last_name: "", full_name: "Administrator", role: "Administrator" },
            { id: 2, email: "john.smith@company.com", first_name: "John", last_name: "Smith", full_name: "John Smith", role: "Sales Manager" },
            { id: 3, email: "sarah.johnson@company.com", first_name: "Sarah", last_name: "Johnson", full_name: "Sarah Johnson", role: "Sales Representative" },
          ];
          setUsers(mockUsers);
          if (!formData.leadOwner) {
            setFormData(prev => ({ ...prev, leadOwner: "admin@company.com" }));
          }
        }
      } else {
        const mockUsers = [
          { id: 1, email: "admin@company.com", first_name: "Administrator", last_name: "", full_name: "Administrator", role: "Administrator" },
          { id: 2, email: "john.smith@company.com", first_name: "John", last_name: "Smith", full_name: "John Smith", role: "Sales Manager" },
          { id: 3, email: "sarah.johnson@company.com", first_name: "Sarah", last_name: "Johnson", full_name: "Sarah Johnson", role: "Sales Representative" },
        ];
        setUsers(mockUsers);
        if (!formData.leadOwner) {
          setFormData(prev => ({ ...prev, leadOwner: "admin@company.com" }));
        }
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
      const mockUsers = [
        { id: 1, email: "admin@company.com", first_name: "Administrator", last_name: "", full_name: "Administrator", role: "Administrator" },
        { id: 2, email: "john.smith@company.com", first_name: "John", last_name: "Smith", full_name: "John Smith", role: "Sales Manager" },
        { id: 3, email: "sarah.johnson@company.com", first_name: "Sarah", last_name: "Johnson", full_name: "Sarah Johnson", role: "Sales Representative" },
      ];
      setUsers(mockUsers);
      if (!formData.leadOwner) {
        setFormData(prev => ({ ...prev, leadOwner: "admin@company.com" }));
      }
    } finally {
      setUsersLoading(false);
    }
  };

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
    }
  }, [isOpen]);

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
    }
  }, [location?.pathname]);



  useEffect(() => {
    const handlePopState = () => {
      if (showCreateGenderModal) {
        setShowCreateGenderModal(false);
      }
      if (showCreateSalutationModal) {
        setShowCreateSalutationModal(false);
      }
      if (showCreateSourceModal) {
        setShowCreateSourceModal(false);
      }
      if (showCreateTerritoryModal) setShowCreateTerritoryModal(false);
      if (showCreateCountryModal) setShowCreateCountryModal(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showCreateGenderModal, showCreateSalutationModal, showCreateSourceModal, showCreateTerritoryModal, showCreateCountryModal]);

  const handleChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      sessionStorage.setItem('leadModalFormData', JSON.stringify(updated));
      return updated;
    });
  };

  const handleAddNew = (entity, value) => {
    alert(`Create new ${entity}: "${value}"`);
  };

  const handleAdvancedSearch = (entity) => {
    alert(`Advanced search for ${entity}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.status || !formData.organizationName) {
      setError("Please fill all required fields (*)");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const leadData = {
        series: formData.series,
        job_title: formData.jobTitle,
        lead_owner: formData.leadOwner,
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
      };

      Object.keys(leadData).forEach(k => {
        if (leadData[k] === null || leadData[k] === "" || leadData[k] === undefined) delete leadData[k];
      });

      let response;
      if (isEditing && initialData?.id) {
        response = await fetch(`${API_BASE_URL}/leads/${initialData.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(leadData),
        });
      } else {
        response = await fetch(`${API_BASE_URL}/leads/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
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
      sessionStorage.removeItem('leadModalFormData');  // 👈 add
      sessionStorage.removeItem('leadModalOpen');       // 👈 add
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;
  if (showTerritoryAdvSearch) setShowTerritoryAdvSearch(false);
  if (showMarketSegmentAdvSearch) setShowMarketSegmentAdvSearch(false);

  return (
    <>
      <style>{modalCss}</style>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>{isEditing ? "Edit Lead" : "Create New Lead"}</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>

          <form onSubmit={handleSubmit} className="modal-body">
            {error && (
              <div className="error-banner">
                <span>{error}</span>
                <button type="button" className="error-close" onClick={() => setError("")}>×</button>
              </div>
            )}

            {/* Section 1 — Main Info */}
            <div className="three-col-grid">
              <div className="section-header"><h3>Main Information</h3></div>

              <div className="form-group">
                <label>Series</label>
                <input type="text" value={formData.series} onChange={(e) => handleChange("series", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Job Title</label>
                <input type="text" value={formData.jobTitle} onChange={(e) => handleChange("jobTitle", e.target.value)} placeholder="e.g., Sales Manager, CEO" />
              </div>

              <div className="form-group">
                <label>Lead Owner</label>
                {usersLoading ? (
                  <input type="text" className="form-input" value="Loading users..." disabled />
                ) : (
                  <LeadOwnerDropdown
                    value={formData.leadOwner}
                    onChange={(val) => handleChange("leadOwner", val)}
                    users={users}
                    onRefreshUsers={fetchUsers}
                    usersLoading={usersLoading}
                  />
                )}
              </div>

              <div className="form-group">
                <label>Salutation</label>
                {salutationsLoading ? (
                  <input type="text" className="searchable-input" value="Loading salutations..." disabled />
                ) : (
                  <SearchableDropdown
                    options={salutationOptions}
                    value={formData.salutation}
                    onChange={(val) => handleChange("salutation", val)}
                    placeholder="Select salutation..."
                    onAddNew={(newSalutation) => window.location.href = '/salutations/new'}
                    onAdvancedSearch={handleAdvancedSalutationSearch}
                    entityName="Salutation"
                    onCreateNew={() => handleOpenSalutationModal()}
                    canNavigate={true}
                    onNavigateToDetail={handleNavigateToSalutation}
                  />
                )}
              </div>

              <div className="form-group">
                <label>Gender</label>
                {gendersLoading ? (
                  <input type="text" className="searchable-input" value="Loading genders..." disabled />
                ) : (
                  <SearchableDropdown
                    options={genderOptions}
                    value={formData.gender}
                    onChange={(val) => handleChange("gender", val)}
                    placeholder="Select gender..."
                    onAddNew={(newGender) => window.location.href = '/genders/new'}
                    onAdvancedSearch={handleAdvancedGenderSearch}
                    entityName="Gender"
                    onCreateNew={() => handleOpenGenderModal()}
                    canNavigate={true}
                    onNavigateToDetail={handleNavigateToGender}
                  />
                )}
              </div>

              <div className="form-group">
                <label>Status <span className="required-star">*</span></label>
                <select value={formData.status} onChange={(e) => handleChange("status", e.target.value)} required>
                  {STATUS_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>First Name <span className="required-star">*</span></label>
                <input type="text" value={formData.firstName} onChange={(e) => handleChange("firstName", e.target.value)} required placeholder="Enter first name" />
              </div>

              <div className="form-group">
                <label>Source</label>
                {sourcesLoading ? (
                  <input type="text" className="searchable-input" value="Loading sources..." disabled />
                ) : (
                  <SearchableDropdown
                    options={sourceOptions}
                    value={formData.source}
                    onChange={(val) => handleChange("source", val)}
                    placeholder="Select lead source..."
                    onAddNew={(newSource) => window.location.href = '/sources/new'}
                    onAdvancedSearch={handleAdvancedSourceSearch}
                    entityName="Lead Source"
                    onCreateNew={() => handleOpenSourceModal()}

                    canNavigate={true}
                    onNavigateToDetail={handleNavigateToSource}
                  />
                )}
              </div>
              <div className="form-group">
                <label>Lead Type</label>
                <select value={formData.leadType} onChange={(e) => handleChange("leadType", e.target.value)}>
                  <option value="">Select</option>
                  {LEAD_TYPE_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Middle Name</label>
                <input type="text" value={formData.middleName} onChange={(e) => handleChange("middleName", e.target.value)} placeholder="Middle name (optional)" />
              </div>

              <div className="form-group">
                <label>Request Type</label>
                <select value={formData.requestType} onChange={(e) => handleChange("requestType", e.target.value)}>
                  <option value="">Select</option>
                  {REQUEST_TYPE_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Last Name</label>
                <input type="text" value={formData.lastName} onChange={(e) => handleChange("lastName", e.target.value)} placeholder="Last name (optional)" />
              </div>
            </div>

            {/* Section 2 — Contact Info */}
            <div className="three-col-grid">
              <div className="section-header"><h3>Contact Information</h3></div>

              <div className="form-group">
                <label>Email</label>
                <input type="email" value={formData.email} onChange={(e) => handleChange("email", e.target.value)} placeholder="name@company.com" />
              </div>

              <div className="form-group">
                <label>Mobile No</label>
                <input type="tel" value={formData.mobileNo} onChange={(e) => handleChange("mobileNo", e.target.value)} placeholder="+91 98765 43210" />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input type="tel" value={formData.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="+91 22 1234 5678" />
              </div>

              <div className="form-group">
                <label>Website</label>
                <input type="text" value={formData.website} onChange={(e) => handleChange("website", e.target.value)} placeholder="www.company.com" />
              </div>

              <div className="form-group">
                <label>WhatsApp</label>
                <input type="tel" value={formData.whatsapp} onChange={(e) => handleChange("whatsapp", e.target.value)} placeholder="+91 98765 43210" />
              </div>

              <div className="form-group">
                <label>Phone Ext.</label>
                <input type="text" value={formData.phoneExt} onChange={(e) => handleChange("phoneExt", e.target.value)} placeholder="Ext. 123" />
              </div>
            </div>

            {/* Section 3 — Organization */}
            <div className="three-col-grid">
              <div className="section-header"><h3>Organization</h3></div>

              <div className="form-group">
                <label>Organization Name <span className="required-star">*</span></label>
                <input type="text" value={formData.organizationName} onChange={(e) => handleChange("organizationName", e.target.value)} required placeholder="Company / Organization name" />
              </div>

              <div className="form-group">
                <label>Annual Revenue</label>
                <input type="text" value={formData.annualRevenue} onChange={(e) => handleChange("annualRevenue", e.target.value)} placeholder="e.g., 10,00,00,000" />
              </div>

              <div className="form-group">
                <label>Territory</label>
                {territoriesLoading ? (
                  <input type="text" className="searchable-input" value="Loading territories..." disabled />
                ) : (
                  <SearchableDropdown
                    options={territoryOptions}
                    value={formData.territory}
                    onChange={(val) => handleChange("territory", val)}
                    placeholder="Select territory..."
                    onAddNew={(newTerritory) => window.location.href = '/territories/new'}  // ← This opens new page in same tab
                    onAdvancedSearch={handleAdvancedTerritorySearch}
                    entityName="Territory"
                    onCreateNew={() => window.location.href = '/territories/new'}  // ← This also opens new page
                    canNavigate={true}
                    onNavigateToDetail={handleNavigateToTerritory}
                  />
                )}
              </div>

              <div className="form-group">
                <label>No of Employees</label>
                <select value={formData.noOfEmployees} onChange={(e) => handleChange("noOfEmployees", e.target.value)}>
                  {EMPLOYEE_COUNT_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Industry</label>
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
                        entityName="Industry Type"
                        onAddNew={(newVal) => {
                          handleChange("industry", newVal);
                          navigate("/industries/new");
                        }}
                        onCreateNew={() => {
                          sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                          navigate("/industries/new");
                        }}
                      />
                    )}
                  </div>

                  {formData.industry && (
                    <button
                      type="button"
                      onClick={() => {
                        if (formData.industry) {
                          const selected = industriesRawData.find(i => i.industry_name === formData.industry);
                          if (selected) {
                            sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                            navigate(`/industries/${selected.id}`);
                          }
                        }
                      }}
                      style={{
                        height: "44px",
                        width: "44px",
                        padding: "0",
                        border: "1.5px solid #e5e7eb",
                        borderRadius: "10px",
                        background: "#fff",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.2s",
                        flexShrink: 0,
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#f9fafb")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
                      title="View all industries"
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ opacity: 0.6 }}
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="16" x2="12" y2="12" />
                        <line x1="12" y1="8" x2="12.01" y2="8" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>Fax</label>
                <input type="text" value={formData.fax} onChange={(e) => handleChange("fax", e.target.value)} placeholder="Fax number" />
              </div>

              <div className="form-field">
                <div className="form-group">
                  <label>Market Segment</label>
                  <SearchableDropdown
                    options={marketSegmentOptions}
                    value={formData.marketSegment}
                    onChange={(val) => handleChange("marketSegment", val)}
                    placeholder="Select market segment..."
                    onAddNew={(newSegment) => window.location.href = '/market-segments/new'}
                    onAdvancedSearch={handleAdvancedMarketSegmentSearch}
                    entityName="Market Segment"
                    onCreateNew={() => {
                      sessionStorage.setItem('leadModalOpen', 'true');
                      sessionStorage.setItem('navigatingFromModal', 'true');
                      sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                      navigate('/market-segments/new');
                    }}
                    canNavigate={true}
                    onNavigateToDetail={handleNavigateToMarketSegment}
                  />
                </div>
              </div>
            </div>

            {/* Section 4 — Address & Contacts */}
            <div className="three-col-grid">
              <div className="section-header"><h3>Address & Contacts</h3></div>

              <div className="form-group">
                <label>City</label>
                <input type="text" value={formData.city} onChange={(e) => handleChange("city", e.target.value)} />
              </div>

              <div className="form-group">
                <label>State/Province</label>
                <input type="text" value={formData.stateProvince} onChange={(e) => handleChange("stateProvince", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Country</label>
                {countriesLoading ? (
                  <input type="text" className="searchable-input" value="Loading..." disabled />
                ) : (
                  <SearchableDropdown
                    options={countryOptions}
                    value={formData.country}
                    onChange={(val) => handleChange("country", val)}
                    placeholder="Select country..."
                    entityName="Country"
                    onCreateNew={handleCreateCountry}
                    canNavigate={true}
                    onNavigateToDetail={handleNavigateToCountry}
                  />
                )}
              </div>
            </div>

            {/* Section 5 — Qualification */}
            <div className="three-col-grid">
              <div className="section-header"><h3>Qualification</h3></div>

              <div className="form-group">
                <label>Qualification Status</label>
                <select value={formData.qualificationStatus} onChange={(e) => handleChange("qualificationStatus", e.target.value)}>
                  <option>Unqualified</option>
                  <option>In Process</option>
                  <option>Qualified</option>
                </select>
              </div>

              <div className="form-group">
                <label>Qualified By</label>
                <input type="text" value={formData.qualifiedBy} onChange={(e) => handleChange("qualifiedBy", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Qualified On</label>
                <input type="date" value={formData.qualifiedOn} onChange={(e) => handleChange("qualifiedOn", e.target.value)} />
              </div>
            </div>

            {/* Section 6 — Additional Information */}
            <div className="three-col-grid">
              <div className="section-header"><h3>Additional Information</h3></div>

              <div className="form-group">
                <label>Campaign Name</label>
                {campaignsLoading ? (
                  <input type="text" className="searchable-input" value="Loading campaigns..." disabled />
                ) : (
                  <SearchableDropdown
                    options={campaignOptions || []}
                    value={formData.campaignName}
                    onChange={(val) => handleChange("campaignName", val)}
                    placeholder="Select campaign..."
                    entityName="Campaign"
                    onAddNew={(newVal) => {
                      handleChange("campaignName", newVal);
                      sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                      navigate("/campaigns/new");
                    }}
                    onCreateNew={() => {
                      sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
                      navigate("/campaigns/new");
                    }}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      const id = campaignIdMap[formData.campaignName];
                      if (id) navigate(`/campaigns/${id}`);
                    }}
                  />
                )}
              </div>
              <div className="form-group">
                <label>Print Language</label>
                <input type="text" value={formData.printLanguage} onChange={(e) => handleChange("printLanguage", e.target.value)} />
              </div>

              {/* Checkboxes column */}
              <div className="form-group" style={{ justifyContent: "center", gap: "14px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
                  <input type="checkbox" checked={formData.disabled} onChange={(e) => handleChange("disabled", e.target.checked)} style={{ width: 16, height: 16, accentColor: "#4263eb" }} />
                  Disabled
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
                  <input type="checkbox" checked={formData.unsubscribed} onChange={(e) => handleChange("unsubscribed", e.target.checked)} style={{ width: 16, height: 16, accentColor: "#4263eb" }} />
                  Unsubscribed
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
                  <input type="checkbox" checked={formData.blogSubscriber} onChange={(e) => handleChange("blogSubscriber", e.target.checked)} style={{ width: 16, height: 16, accentColor: "#4263eb" }} />
                  Blog Subscriber
                </label>
              </div>

              <div className="form-group">
                <label>Company</label>
                <input type="text" value={formData.company} onChange={(e) => handleChange("company", e.target.value)} />
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? (isEditing ? "Updating..." : "Creating...") : (isEditing ? "Update Lead" : "Create Lead")}
              </button>
            </div>
          </form>
          {/* Gender Create Modal - using NewGenderPage as a modal */}
          {showCreateGenderModal && (
            <div className="sub-modal-overlay" onClick={() => setShowCreateGenderModal(false)}>
              <div className="sub-modal" onClick={e => e.stopPropagation()} style={{ width: "600px", maxWidth: "90%", padding: 0, overflow: "hidden" }}>
                <NewGenderPage
                  onSuccess={(newGender) => {
                    fetchGenderOptions();
                    handleChange("gender", newGender);
                    setShowCreateGenderModal(false);
                  }}
                  onCancel={() => setShowCreateGenderModal(false)}
                />
              </div>
            </div>
          )}

          {/* Salutation Create Modal - using AddSalutation as a modal */}
          {showCreateSalutationModal && (
            <div className="sub-modal-overlay" onClick={() => setShowCreateSalutationModal(false)}>
              <div className="sub-modal" onClick={e => e.stopPropagation()} style={{ width: "600px", maxWidth: "90%", padding: 0, overflow: "hidden" }}>
                <AddSalutation
                  onSuccess={(newSalutation) => {
                    fetchSalutationOptions();
                    handleChange("salutation", newSalutation);
                    setShowCreateSalutationModal(false);
                  }}
                  onCancel={() => setShowCreateSalutationModal(false)}
                />
              </div>
            </div>
          )}
          {/* Source Create Modal */}
          {showCreateSourceModal && (
            <div className="sub-modal-overlay">
              <div className="sub-modal">
                <NewSourcePage
                  onSuccess={async (newSourceName) => {
                    await fetchSourceOptions();
                    handleChange("source", newSourceName);
                    setShowCreateSourceModal(false);
                  }}
                  onCancel={() => setShowCreateSourceModal(false)}
                />
              </div>
            </div>
          )}
          {showCreateCountryModal && (
            <div className="sub-modal-overlay" onClick={() => setShowCreateCountryModal(false)}>
              <div className="sub-modal" onClick={e => e.stopPropagation()} style={{ width: "500px", maxWidth: "90%", padding: 0, overflow: "hidden" }}>
                <CountryModal
                  isOpen={true}
                  onClose={() => setShowCreateCountryModal(false)}
                  onSubmit={async () => {
                    await fetchCountryOptions();
                    setShowCreateCountryModal(false);
                  }}
                  isEditing={false}
                />
              </div>
            </div>
          )}

          {showIndustryModal && (
            <IndustryModal
              isOpen={showIndustryModal}
              onClose={() => setShowIndustryModal(false)}
              onSubmit={async () => {
                await fetchIndustryOptions();
                setShowIndustryModal(false);
              }}
              isEditing={false}
            />
          )}

          {showGenderAdvSearch && (
            <div className="sub-modal-overlay" onClick={() => setShowGenderAdvSearch(false)}>
              <div className="sub-modal" onClick={e => e.stopPropagation()} style={{ width: "550px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h4 style={{ margin: 0 }}>Select Gender</h4>
                  <button onClick={() => setShowGenderAdvSearch(false)} style={{ background: "none", border: "none", fontSize: "22px", cursor: "pointer", color: "#868e96" }}>×</button>
                </div>
                <div className="form-group">
                  <label>Beginning with</label>
                  <input
                    type="text"
                    autoFocus
                    value={genderAdvSearch}
                    onChange={e => setGenderAdvSearch(e.target.value)}
                    placeholder=""
                  />
                  <div style={{ fontSize: "12px", color: "#868e96", marginTop: "6px" }}>You can use wildcard %</div>
                </div>
                <div className="user-list">
                  {genderOptions
                    .filter(g => {
                      if (!genderAdvSearch.trim()) return true;
                      let p = genderAdvSearch.toLowerCase().replace(/%/g, '');
                      return g.toLowerCase().includes(p);
                    })
                    .map(g => (
                      <div key={g} className="user-list-item" onClick={() => { handleChange("gender", g); setShowGenderAdvSearch(false); }}>
                        <div className="user-name">{g}</div>
                      </div>
                    ))
                  }
                </div>
                <div className="sub-modal-actions">
                  <button onClick={() => setShowGenderAdvSearch(false)}>Cancel</button>
                  <button style={{ background: "#171717", color: "white" }} onClick={() => setShowGenderAdvSearch(false)}>Search</button>
                </div>
              </div>
            </div>
          )}
          {/* Salutation Advanced Search Modal */}
          {showSalutationAdvSearch && (
            <div className="sub-modal-overlay" onClick={() => setShowSalutationAdvSearch(false)}>
              <div className="sub-modal" onClick={e => e.stopPropagation()} style={{ width: "550px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h4 style={{ margin: 0 }}>Select Salutation</h4>
                  <button onClick={() => setShowSalutationAdvSearch(false)} style={{ background: "none", border: "none", fontSize: "22px", cursor: "pointer", color: "#868e96" }}>×</button>
                </div>
                <div className="form-group">
                  <label>Beginning with</label>
                  <input
                    type="text"
                    autoFocus
                    value={salutationAdvSearch}
                    onChange={e => setSalutationAdvSearch(e.target.value)}
                    placeholder=""
                  />
                  <div style={{ fontSize: "12px", color: "#868e96", marginTop: "6px" }}>You can use wildcard %</div>
                </div>
                <div className="user-list">
                  {salutationOptions
                    .filter(s => {
                      if (!salutationAdvSearch.trim()) return true;
                      let p = salutationAdvSearch.toLowerCase().replace(/%/g, '');
                      return s.toLowerCase().includes(p);
                    })
                    .map(s => (
                      <div key={s} className="user-list-item" onClick={() => { handleChange("salutation", s); setShowSalutationAdvSearch(false); }}>
                        <div className="user-name">{s}</div>
                      </div>
                    ))
                  }
                </div>
                <div className="sub-modal-actions">
                  <button onClick={() => setShowSalutationAdvSearch(false)}>Cancel</button>
                  <button style={{ background: "#171717", color: "white" }} onClick={() => setShowSalutationAdvSearch(false)}>Search</button>
                </div>
              </div>
            </div>
          )}
          {/* Source Advanced Search Modal */}
          {showSourceAdvSearch && (
            <div className="sub-modal-overlay" onClick={() => setShowSourceAdvSearch(false)}>
              <div className="sub-modal" onClick={e => e.stopPropagation()} style={{ width: "550px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h4 style={{ margin: 0 }}>Select Source</h4>
                  <button onClick={() => setShowSourceAdvSearch(false)} style={{ background: "none", border: "none", fontSize: "22px", cursor: "pointer", color: "#868e96" }}>×</button>
                </div>
                <div className="form-group">
                  <label>Beginning with</label>
                  <input
                    type="text"
                    autoFocus
                    value={sourceAdvSearch}
                    onChange={e => setSourceAdvSearch(e.target.value)}
                    placeholder=""
                  />
                  <div style={{ fontSize: "12px", color: "#868e96", marginTop: "6px" }}>You can use wildcard %</div>
                </div>
                <div className="user-list">
                  {sourceOptions
                    .filter(s => {
                      if (!sourceAdvSearch.trim()) return true;
                      let p = sourceAdvSearch.toLowerCase().replace(/%/g, '');
                      return s.toLowerCase().includes(p);
                    })
                    .map(s => (
                      <div key={s} className="user-list-item" onClick={() => { handleChange("source", s); setShowSourceAdvSearch(false); }}>
                        <div className="user-name">{s}</div>
                      </div>
                    ))
                  }
                </div>
                <div className="sub-modal-actions">
                  <button onClick={() => setShowSourceAdvSearch(false)}>Cancel</button>
                  <button style={{ background: "#171717", color: "white" }} onClick={() => setShowSourceAdvSearch(false)}>Search</button>
                </div>
              </div>
            </div>
          )}

          {showTerritoryAdvSearch && (
            <div className="sub-modal-overlay" onClick={() => setShowTerritoryAdvSearch(false)}>
              <div className="sub-modal" onClick={e => e.stopPropagation()} style={{ width: "550px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h4 style={{ margin: 0 }}>Select Territory</h4>
                  <button onClick={() => setShowTerritoryAdvSearch(false)} style={{ background: "none", border: "none", fontSize: "22px", cursor: "pointer", color: "#868e96" }}>×</button>
                </div>
                <div className="form-group">
                  <label>Beginning with</label>
                  <input
                    type="text"
                    autoFocus
                    value={territoryAdvSearch}
                    onChange={e => setTerritoryAdvSearch(e.target.value)}
                    placeholder=""
                  />
                  <div style={{ fontSize: "12px", color: "#868e96", marginTop: "6px" }}>You can use wildcard %</div>
                </div>
                <div className="user-list">
                  {territoryOptions
                    .filter(t => {
                      if (!territoryAdvSearch.trim()) return true;
                      let p = territoryAdvSearch.toLowerCase().replace(/%/g, '');
                      return t.toLowerCase().includes(p);
                    })
                    .map(t => (
                      <div key={t} className="user-list-item" onClick={() => { handleChange("territory", t); setShowTerritoryAdvSearch(false); }}>
                        <div className="user-name">{t}</div>
                      </div>
                    ))
                  }
                </div>
                <div className="sub-modal-actions">
                  <button onClick={() => setShowTerritoryAdvSearch(false)}>Cancel</button>
                  <button style={{ background: "#171717", color: "white" }} onClick={() => setShowTerritoryAdvSearch(false)}>Search</button>
                </div>
              </div>
            </div>
          )}

          {/* Advanced Search Modal - Market Segment */}
          {showMarketSegmentAdvSearch && (
            <div className="modal-overlay" onClick={() => {
              setShowMarketSegmentAdvSearch(false);
              window.history.back();
            }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
              <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '550px', maxWidth: '90%', padding: '28px 32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h4 style={{ margin: 0, fontSize: '20px' }}>Advanced Search - Market Segment</h4>
                  <button onClick={() => {
                    setShowMarketSegmentAdvSearch(false);
                    window.history.back();
                  }} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#666' }}>×</button>
                </div>
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', display: 'block' }}>Beginning with</label>
                  <input
                    type="text"
                    autoFocus
                    value={marketSegmentAdvSearch}
                    onChange={e => setMarketSegmentAdvSearch(e.target.value)}
                    placeholder=""
                    style={{ width: '100%', height: '48px', padding: '0 16px', border: '1.5px solid #dee2e6', borderRadius: '10px', fontSize: '14px' }}
                  />
                  <div style={{ fontSize: '12px', color: '#868e96', marginTop: '6px' }}>You can use wildcard %</div>
                </div>
                <div className="user-list" style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e9ecef', borderRadius: '10px', marginTop: '16px' }}>
                  {marketSegmentOptions.filter(s => {
                    if (!marketSegmentAdvSearch.trim()) return true;
                    let p = marketSegmentAdvSearch.toLowerCase().replace(/%/g, '');
                    return s.toLowerCase().includes(p);
                  }).map(s => (
                    <div
                      key={s}
                      className="user-list-item"
                      style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #e9ecef' }}
                      onClick={() => {
                        handleChange('marketSegment', s);
                        setShowMarketSegmentAdvSearch(false);
                        setMarketSegmentAdvSearch("");
                        window.history.back();
                      }}
                    >
                      <div className="user-name" style={{ fontWeight: 600 }}>{s}</div>
                    </div>
                  ))}
                </div>
                <div className="sub-modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                  <button onClick={() => {
                    setShowMarketSegmentAdvSearch(false);
                    window.history.back();
                  }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#f1f3f5', color: '#495057' }}>Cancel</button>
                  <button onClick={() => {
                    setShowMarketSegmentAdvSearch(false);
                    window.history.back();
                  }} style={{ padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: '#171717', color: 'white' }}>Search</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
}