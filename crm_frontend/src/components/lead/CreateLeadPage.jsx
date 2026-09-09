import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { mergeMetadata } from "../../utils/metaEngine";
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import CreateUserModal from "../user/CreateUserModal";
import NewGenderPage from "../subModals/NewGenderPage";
import AddSalutation from "../subModals/AddSalutation";
import NewSourcePage from "../subModals/NewSourcePage";
import CountryCreateForm from "../country/CountryCreateForm";
import IndustryModal from "../industry/IndustryModal";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import NewMarketSegmentPage from "../marketSegments/NewMarketSegmentPage";
import StateCreatePage from "../state/StateCreatePage";
import DatePicker from "react-datepicker";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CampaignModal from "../campaign/CampaignModal";
import "react-datepicker/dist/react-datepicker.css";
import { usePermissions } from "../../hooks/usePermissions";
import { Calendar as CalendarIcon } from "lucide-react";
const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .modal-overlay {
    position: fixed;
    top: 72px;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 14, 30, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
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
    height: 100%;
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

  /* LEFT SIDEBAR LAYOUT */
  .modal-body-wrapper {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: #f4f5fa;
  }

  /* Left Sidebar - Tabs */
  .modal-tabs-sidebar {
    width: 220px;
    min-width: 220px;
    background: #ffffff;
    border-right: 1px solid #e2e8f0;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    overflow-y: auto;
    flex-shrink: 0;
  }

  .modal-tabs-sidebar::-webkit-scrollbar {
    width: 4px;
  }
  .modal-tabs-sidebar::-webkit-scrollbar-track {
    background: transparent;
  }
  .modal-tabs-sidebar::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
  }

  .sidebar-tab-btn {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border: none;
    background: transparent;
    border-radius: 10px;
    color: #64748b;
    font-weight: 600;
    font-size: 13px;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    transition: all 0.2s ease;
    width: 100%;
    text-align: left;
  }

  .sidebar-tab-btn:hover {
    background: #f1f5f9;
    color: #1e293b;
  }

  .sidebar-tab-btn.active {
    background: #ebfbee;
    color: #099268;
    font-weight: 700;
  }

  .sidebar-tab-btn .tab-icon {
    font-size: 18px;
    width: 24px;
    text-align: center;
    flex-shrink: 0;
  }

  /* DatePicker Full Width */
  .react-datepicker-wrapper,
  .react-datepicker__input-container {
    display: block;
    width: 100%;
  }

  .sidebar-tab-btn .tab-badge {
    margin-left: auto;
    background: #e2e8f0;
    color: #64748b;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 10px;
    font-weight: 700;
  }

  .sidebar-tab-btn.active .tab-badge {
    background: #099268;
    color: white;
  }

  /* Right Content area */
  .modal-content-area {
    flex: 1;
    overflow-y: auto;
    padding: 24px 32px;
    background: #f4f5fa;
  }

  .modal-content-area::-webkit-scrollbar {
    width: 6px;
  }
  .modal-content-area::-webkit-scrollbar-track {
    background: transparent;
  }
  .modal-content-area::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
  }
  .modal-content-area::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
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

  .four-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px 24px;
  }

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

  .searchable-wrapper {
    position: relative;
  }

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

  .form-section-card {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 16px;
    padding: 28px;
    margin-bottom: 24px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
  }

  .section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f1f5f9;
  }

  .draggable-field-container {
    transition: all 0.2s ease;
  }
  .draggable-field-container:hover {
    border-color: #099268 !important;
    background: #f0fdf4 !important;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.08);
  }

  /* Advanced Search Modal - Improved Styling */
  .adv-search-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 14, 30, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    backdrop-filter: blur(4px);
  }

  .adv-search-modal {
    background: white;
    border-radius: 20px;
    width: 600px;
    max-width: 90vw;
    max-height: 80vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
    animation: advModalSlideIn 0.2s ease-out;
  }

  @keyframes advModalSlideIn {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  .adv-search-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 24px;
    border-bottom: 1px solid #e2e8f0;
    background: #ffffff;
  }

  .adv-search-header h4 {
    margin: 0;
    font-family: 'Sora', sans-serif;
    font-size: 18px;
    font-weight: 600;
    color: #0f172a;
  }

  .adv-search-close {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    font-size: 20px;
    cursor: pointer;
    color: #64748b;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }

  .adv-search-close:hover {
    background: #f1f5f9;
    color: #0f172a;
    border-color: #cbd5e1;
  }

  .adv-search-body {
    padding: 24px;
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 20px;
    background: #f8fafc;
  }

  .adv-search-field {
    margin-bottom: 8px;
  }

  .adv-search-field label {
    font-size: 12px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    display: block;
    margin-bottom: 8px;
  }

  .adv-search-input {
    width: 100%;
    height: 46px;
    padding: 0 18px;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    color: #1e293b;
    background: #ffffff;
    transition: all 0.2s ease;
    outline: none;
  }

  .adv-search-input:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  }

  .adv-search-hint {
    font-size: 11px;
    color: #94a3b8;
    margin-top: 6px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .adv-search-hint code {
    background: #f1f5f9;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 10px;
    color: #099268;
    font-weight: 600;
  }

  .adv-search-results {
    flex: 1;
    overflow-y: auto;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    background: #ffffff;
    min-height: 200px;
  }

  .adv-search-result-item {
    padding: 14px 18px;
    cursor: pointer;
    border-bottom: 1px solid #f1f5f9;
    font-size: 14px;
    color: #1e293b;
    transition: all 0.15s;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .adv-search-result-item:hover {
    background: #f8fafc;
    color: #099268;
  }

  .adv-search-result-item:last-child {
    border-bottom: none;
  }

  .adv-search-result-text {
    flex: 1;
  }

  .adv-search-result-icon {
    opacity: 0;
    transition: opacity 0.15s;
    color: #099268;
  }

  .adv-search-result-item:hover .adv-search-result-icon {
    opacity: 1;
  }

  .adv-search-empty {
    padding: 60px 20px;
    text-align: center;
    color: #94a3b8;
    font-size: 14px;
  }

  .adv-search-footer {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    padding-top: 8px;
  }

  .adv-search-footer .btn {
    height: 40px;
    padding: 0 24px;
    font-size: 13px;
  }

  .adv-search-examples {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }

  .adv-search-example {
    background: #f1f5f9;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 11px;
    color: #475569;
    cursor: pointer;
    transition: all 0.15s;
    font-family: monospace;
  }

  .adv-search-example:hover {
    background: #e2e8f0;
    color: #099268;
  }

  .profile-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 24px;
  font-family: 'Sora', sans-serif;
  box-shadow: 0 4px 15px rgba(79, 70, 229, 0.25);
  cursor: pointer;
  transition: all 0.2s ease;
  margin: 0 auto 8px auto;
}

.profile-avatar:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(79, 70, 229, 0.35);
}

.profile-name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  margin-top: 4px;
  text-align: center;
}

.profile-role {
  font-size: 11px;
  color: #64748b;
  text-align: center;
}

  .adv-search-results::-webkit-scrollbar {
    width: 6px;
  }

  .adv-search-results::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 10px;
  }

  .adv-search-results::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
  }

  .adv-search-results::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }

  .form-group:has(input[type="checkbox"]) {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
  }

  .form-section-card:last-child .four-col-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 1024px) {
    .form-section-card:last-child .four-col-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    .modal-tabs-sidebar {
      width: 160px;
      min-width: 160px;
      padding: 16px 12px;
    }
    .sidebar-tab-btn {
      font-size: 12px;
      padding: 10px 12px;
    }
    .sidebar-tab-btn .tab-badge {
      display: none;
    }
  }

  @media (max-width: 768px) {
    .form-section-card:last-child .four-col-grid {
      grid-template-columns: 1fr;
    }
    .modal-tabs-sidebar {
      width: 60px;
      min-width: 60px;
      padding: 12px 8px;
    }
    .sidebar-tab-btn {
      padding: 12px 8px;
      justify-content: center;
      font-size: 0;
    }
    .sidebar-tab-btn .tab-icon {
      font-size: 20px;
      margin: 0;
    }
    .sidebar-tab-btn .tab-badge {
      display: none;
    }
    .modal-content-area {
      padding: 16px;
    }
    .four-col-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 1024px) {
    .four-col-grid { grid-template-columns: 1fr; }
    .modal-body { padding: 24px; }
    .form-section-card { padding: 20px; }
  }
`;

const STATUS_OPTIONS = [
  "Lead", "Open", "Replied", "Opportunity", "Quotation",
  "Lost Quotation", "Interested", "Converted", "Do Not Contact"
];
const LEAD_TYPE_OPTIONS = ["Client", "Channel Partner", "Consultant"];
const REQUEST_TYPE_OPTIONS = ["Product Enquiry", "Request for Information", "Suggestions", "Other"];
const EMPLOYEE_COUNT_OPTIONS = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
const LEAD_CATEGORY_OPTIONS = ["Individual", "Corporate", "Sales", "Business"];
const TOP_CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD", "AED", "SGD", "CNY"];
const TOP_COUNTRIES = ["India", "United States", "United Kingdom", "United Arab Emirates", "Australia", "Canada", "Singapore", "Germany", "China", "Saudi Arabia"];
const PRIMARY_CONTACT_OPTIONS = ["Email", "Mobile No", "Phone", "WhatsApp"];
const PRIMARY_CONTACT_FIELD_MAP = {
  "Email": "email",
  "Mobile No": "mobileNo",
  "Phone": "phone",
  "WhatsApp": "whatsapp",
};

const getStateFieldLabel = (country) => {
  return country === "United Arab Emirates" ? "Emirate" : "State/Province";
};

function LeadOwnerDropdown({ value, onChange, users, onRefreshUsers, usersLoading, onNavigateToDetail }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedUser = users.find(user => user.email === value);
  const isValidUser = selectedUser && selectedUser.id && selectedUser.id > 0;

  const openCreateUserModal = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('modal', 'new-user');
    setSearchParams(newParams);
  };

  const closeCreateUserModal = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('modal');
    setSearchParams(newParams, { replace: true });
  };

  const isCreateUserModalOpen = searchParams.get('modal') === 'new-user';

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

  const saveModalStateAndNavigate = (path) => {
    const formData = JSON.parse(sessionStorage.getItem('leadModalFormData') || '{}');
    sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
    sessionStorage.setItem('leadModalOpen', 'true');
    sessionStorage.setItem('navigatingFromLeadModal', 'true');
    navigate(path);
  };

  const getUserDisplayString = (user) => {
    return `${user.email} - ${user.first_name} ${user.last_name || ''} (${user.role || user.employee_type || 'User'})`;
  };

  const userOptions = users.map(user => getUserDisplayString(user));

  return (
    <>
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
                {filteredUsers.slice(0, 20).map(user => (
                  <div key={user.id} className="dropdown-item" onClick={() => {
                    onChange(user.email);
                    setSearchTerm("");
                    setIsOpen(false);
                  }}>
                    <div style={{ fontWeight: 500 }}>{user.email}</div>
                    <div style={{ fontSize: "12px", color: "#868e96" }}>
                      {user.first_name} {user.last_name || ''} — {user.role || user.employee_type || 'User'}
                    </div>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
                <div
                  className="dropdown-item"
                  style={{ color: "#099268", fontWeight: 600 }}
                  onClick={() => {
                    openCreateUserModal();
                    setIsOpen(false);
                  }}
                >
                  + Create New {getDoctypeAlias('User')}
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
        </div>
      </div>

      {isCreateUserModalOpen && (
        <div className="sub-modal-overlay" onClick={closeCreateUserModal}>
          <div onClick={e => e.stopPropagation()}>
            <CreateUserModal
              isOpen={true}
              onClose={closeCreateUserModal}
              onSubmit={async (newUser) => {
                await onRefreshUsers();
                onChange(newUser.email);
                closeCreateUserModal();
              }}
              isEditing={false}
              initialData={null}
            />
          </div>
        </div>
      )}

      {showAdvancedSearch && (
        <AdvancedSearchModal
          title="Users"
          options={userOptions}
          onSelect={(selectedValue) => {
            const emailMatch = selectedValue.match(/^([^\s]+)/);
            if (emailMatch) {
              onChange(emailMatch[1]);
            }
            setShowAdvancedSearch(false);
          }}
          onClose={() => setShowAdvancedSearch(false)}
        />
      )}
    </>
  );
}

function SearchableCountryCodeDropdown({ options = [], value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  const formatCode = (code) => {
    if (!code) return "";
    const str = code.toString().trim();
    return str.startsWith("+") ? str : `+${str}`;
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formattedOptions = options.map(opt => formatCode(opt)).filter(Boolean);

  const filteredOptions = formattedOptions.filter(opt =>
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const displayValue = value ? formatCode(value) : "+XX";

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '80px', height: '44px', flexShrink: 0 }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: "100%",
          height: "100%",
          border: "1px solid #cbd5e1",
          borderRight: "none",
          borderRadius: "8px 0 0 8px",
          background: "#f8f9fa",
          fontSize: "14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: "#1e293b",
          padding: "0 5px"
        }}
      >
        {displayValue}
      </div>
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          width: '120px',
          background: '#fff',
          border: '1.5px solid #dee2e6',
          borderRadius: '8px',
          marginTop: '4px',
          maxHeight: '200px',
          overflowY: 'auto',
          zIndex: 1000,
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
        }}>
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              padding: '8px',
              border: 'none',
              borderBottom: '1px solid #e2e8f0',
              outline: 'none',
              fontSize: '13px'
            }}
          />
          {filteredOptions.length > 0 ? filteredOptions.map(code => (
            <div
              key={code}
              onClick={() => {
                onChange(code);
                setIsOpen(false);
                setSearchTerm("");
              }}
              style={{
                padding: '8px',
                cursor: 'pointer',
                fontSize: '13px',
                borderBottom: '1px solid #f1f5f9'
              }}
              onMouseEnter={(e) => e.target.style.background = '#f8f9fa'}
              onMouseLeave={(e) => e.target.style.background = 'transparent'}
            >
              {code}
            </div>
          )) : (
            <div style={{ padding: '8px', fontSize: '13px', color: '#64748b' }}>No match</div>
          )}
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
  onAdvancedSearch,
  onNavigateToDetail,
  canNavigate = false,
  loading = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownStyle, setDropdownStyle] = useState({});
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  // Compute portal position from input bounds
  const openDropdown = () => {
    if (loading) return;
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: "fixed",
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
        zIndex: 99999,
        background: "#ffffff",
        border: "1px solid #cbd5e1",
        borderRadius: "8px",
        boxShadow: "0 10px 25px rgba(15,14,30,0.12)",
        maxHeight: "250px",
        overflowY: "auto",
      });
    }
    setIsOpen(true);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        wrapperRef.current && !wrapperRef.current.contains(event.target) &&
        !event.target.closest("[data-searchable-portal]")
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const updatePosition = () => {
      if (inputRef.current) {
        const rect = inputRef.current.getBoundingClientRect();
        setDropdownStyle(prev => ({
          ...prev,
          top: rect.bottom + 4,
          left: rect.left,
          width: rect.width,
        }));
      }
    };
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  const filteredOptions = (options || []).filter(opt => {
    if (!opt || opt === undefined) return false;
    return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
  });

  const portalContent = isOpen && !loading ? (
    <div data-searchable-portal="true" style={dropdownStyle}>
      {filteredOptions.length > 0 ? (
        filteredOptions.slice(0, 20).map(opt => (
          <div
            key={opt}
            style={{ padding: "10px 14px", cursor: "pointer", fontSize: "14px", color: "#1e293b", borderBottom: "1px solid #f1f5f9" }}
            onMouseOver={e => e.currentTarget.style.background = "#f8fafc"}
            onMouseOut={e => e.currentTarget.style.background = "transparent"}
            onMouseDown={(e) => {
              e.preventDefault();
              onChange(opt);
              setIsOpen(false);
              setSearchTerm("");
            }}
          >
            {opt}
          </div>
        ))
      ) : (
        <div style={{ padding: "10px 14px", color: "#868e96", fontStyle: "italic", fontSize: "14px" }}>
          No results found
        </div>
      )}
      <div style={{ borderTop: "1px solid #e2e8f0", margin: "4px 0" }} />
      {onCreateNew && (
        <div
          style={{ padding: "10px 14px", cursor: "pointer", color: "#099268", fontWeight: 600, fontSize: "14px" }}
          onMouseOver={e => e.currentTarget.style.background = "#f0fdf4"}
          onMouseOut={e => e.currentTarget.style.background = "transparent"}
          onMouseDown={(e) => {
            e.preventDefault();
            onCreateNew();
            setIsOpen(false);
          }}
        >
          + Create {getDoctypeAlias('New')} {entityName}
        </div>
      )}
      {onAdvancedSearch && (
        <div
          style={{ padding: "10px 14px", cursor: "pointer", color: "#099268", fontWeight: 600, fontSize: "14px" }}
          onMouseOver={e => e.currentTarget.style.background = "#f0fdf4"}
          onMouseOut={e => e.currentTarget.style.background = "transparent"}
          onMouseDown={(e) => {
            e.preventDefault();
            onAdvancedSearch();
            setIsOpen(false);
          }}
        >
          Advanced Search
        </div>
      )}
    </div>
  ) : null;

  return (
    <div ref={wrapperRef} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <div style={{ flex: 1, position: "relative" }}>
        <input
          ref={inputRef}
          type="text"
          className="searchable-input"
          value={value || searchTerm}
          onClick={openDropdown}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            onChange(e.target.value);
            openDropdown();
          }}
          placeholder={loading ? `Loading ${entityName}...` : placeholder}
          disabled={loading}
        />
        {portalContent ? createPortal(portalContent, document.body) : null}
      </div>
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

  const examplePatterns = [
    { label: "Starts with", pattern: "Tech%", example: "Technology" },
    { label: "Ends with", pattern: "%Corp", example: "GlobalCorp" },
    { label: "Contains", pattern: "%Solutions%", example: "TechSolutionsInc" },
    { label: "Exact", pattern: "Premium", example: "Premium" }
  ];

  const applyExample = (examplePattern) => {
    setPattern(examplePattern);
  };

  return (
    <div className="adv-search-overlay" onClick={onClose}>
      <div className="adv-search-modal" onClick={e => e.stopPropagation()}>
        <div className="adv-search-header">
          <h4>Advanced Search — {title}</h4>
          <button className="adv-search-close" onClick={onClose}>—</button>
        </div>

        <div className="adv-search-body">
          <div className="adv-search-field">
            <label>Search Pattern</label>
            <input
              autoFocus
              type="text"
              className="adv-search-input"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="Enter search pattern with wildcards..."
            />
            <div className="adv-search-hint">
              <span>?? Use <code>%</code> as wildcard character</span>
              <span>—</span>
              <span><code>Tech%</code> = starts with</span>
              <span>—</span>
              <span><code>%Corp</code> = ends with</span>
              <span>—</span>
              <span><code>%Sol%</code> = contains</span>
            </div>
            <div className="adv-search-examples">
              {examplePatterns.map((ex, idx) => (
                <span
                  key={idx}
                  className="adv-search-example"
                  onClick={() => applyExample(ex.pattern)}
                >
                  {ex.label}: {ex.pattern}
                </span>
              ))}
            </div>
          </div>

          <div className="adv-search-results">
            {filtered.length > 0 ? (
              filtered.map(opt => (
                <div
                  key={opt}
                  className="adv-search-result-item"
                  onClick={() => {
                    onSelect(opt);
                    onClose();
                  }}
                >
                  <span className="adv-search-result-text">{opt}</span>
                  <span className="adv-search-result-icon">✕</span>
                </div>
              ))
            ) : (
              <div className="adv-search-empty">
                <div>?? No results found</div>
                <div style={{ fontSize: '12px', marginTop: '8px' }}>
                  Try using % for wildcard searches
                </div>
              </div>
            )}
          </div>

          <div className="adv-search-footer">
            <button onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button onClick={onClose} className="btn btn-primary">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Initial Form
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
  date: null,
  nextFollowUp: null,
  estimatedValue: "",
  requestType: "",
  leadCategory: "",
  email: "",
  phone: "",
  website: "",
  whatsapp: "",
  whatsappCode: "",
  phoneExt: "",
  primaryContact: "Mobile No",
  organizationName: "",
  annualRevenue: "",
  territory: "",
  noOfEmployees: "1-10",
  industry: "",
  fax: "",
  currency: "",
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
  country: "",
  countryCode: "",
  mobileNo: "",
  primaryContactCode: "",
  primaryContactNumber: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  postalCode: "",
  addressType: "Office",
};

const INITIAL_LAYOUT = [
  {
    key: "main_info",
    label: "Main Information",
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true },
      { fieldname: "jobTitle", label: "Job Title", fieldtype: "Data", is_default: true },
      { fieldname: "leadOwner", label: "Lead Owner", fieldtype: "Link", is_default: true },
      { fieldname: "salutation", label: "Salutation", fieldtype: "Select", is_default: true },
      { fieldname: "gender", label: "Gender", fieldtype: "Select", is_default: true },
      { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true },
      { fieldname: "leadCategory", label: "Lead Category", fieldtype: "Select", is_default: true },
      { fieldname: "firstName", label: "First Name", fieldtype: "Data", is_default: true },
      { fieldname: "middleName", label: "Middle Name", fieldtype: "Data", is_default: true },
      { fieldname: "lastName", label: "Last Name", fieldtype: "Data", is_default: true },
      { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
      { fieldname: "date", label: "Date", fieldtype: "Date", is_default: true },
      { fieldname: "nextFollowUp", label: "Next Follow-Up", fieldtype: "Date", is_default: true },
      { fieldname: "estimatedValue", label: "Estimated Value", fieldtype: "Float", is_default: true },
      { fieldname: "requestType", label: "Request Type", fieldtype: "Select", is_default: true },
    ]
  },
  {
    key: "organization",
    label: "Organization",
    fields: [
      { fieldname: "organizationName", label: "Organization Name", fieldtype: "Data", is_default: true },
      { fieldname: "annualRevenue", label: "Annual Revenue", fieldtype: "Data", is_default: true },
      { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
      { fieldname: "noOfEmployees", label: "No of Employees", fieldtype: "Select", is_default: true },
      { fieldname: "industry", label: "Industry", fieldtype: "Select", is_default: true },
      { fieldname: "marketSegment", label: "Market Segment", fieldtype: "Select", is_default: true },
      { fieldname: "currency", label: "Currency", fieldtype: "Select", is_default: true },
    ]
  },
  {
    key: "address_contacts",
    label: "Address & Contacts",
    fields: [
      { fieldname: "addressLine1", label: "Address Line 1", fieldtype: "Data", is_default: true },
      { fieldname: "addressLine2", label: "Address Line 2", fieldtype: "Data", is_default: true },
      { fieldname: "landmark", label: "Landmark", fieldtype: "Data", is_default: true },
      { fieldname: "city", label: "City", fieldtype: "Data", is_default: true },
      { fieldname: "stateProvince", label: "State/Province", fieldtype: "Data", is_default: true },
      { fieldname: "postalCode", label: "Postal Code", fieldtype: "Data", is_default: true },
      { fieldname: "country", label: "Country", fieldtype: "Select", is_default: true },
      { fieldname: "addressType", label: "Address Type", fieldtype: "Select", is_default: true }
    ]
  },
  {
    key: "contact_info",
    label: "Contact Information",
    fields: [
      { fieldname: "email", label: "Email", fieldtype: "Data", is_default: true },
      { fieldname: "mobileNo", label: "Mobile No", fieldtype: "Data", is_default: true },
      { fieldname: "primaryContactNumber", label: "Primary Contact Number", fieldtype: "Data", is_default: true },
      { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", is_default: true },
      { fieldname: "phoneExt", label: "Phone Ext.", fieldtype: "Data", is_default: true },
      { fieldname: "phone", label: "Phone", fieldtype: "Data", is_default: true },
      { fieldname: "website", label: "Website", fieldtype: "Data", is_default: true },
      { fieldname: "primaryContact", label: "Primary Contact", fieldtype: "Data", is_default: true }
    ]
  },
  // {
  //   key: "qualification",
  //   label: "Qualification",
  //   fields: [
  //     { fieldname: "qualificationStatus", label: "Qualification Status", fieldtype: "Select", is_default: true },
  //     { fieldname: "qualifiedBy", label: "Qualified By", fieldtype: "Data", is_default: true },
  //     { fieldname: "qualifiedOn", label: "Qualified On", fieldtype: "Date", is_default: true }
  //   ]
  // },
  {
    key: "additional_info",
    label: "Additional Information",
    fields: [
      { fieldname: "campaignName", label: "Campaign Name", fieldtype: "Select", is_default: true },
      { fieldname: "company", label: "Company", fieldtype: "Data", is_default: true },
      { fieldname: "empty", label: "", fieldtype: "Data", is_default: true },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", is_default: true },
      { fieldname: "unsubscribed", label: "Unsubscribed", fieldtype: "Check", is_default: true },
      { fieldname: "blogSubscriber", label: "Blog Subscriber", fieldtype: "Check", is_default: true }
    ]
  }
];

const DEFAULT_FIELDS_SET = new Set(
  INITIAL_LAYOUT.flatMap(sec => sec.fields.map(f => f.fieldname))
);

const isDefaultField = (fieldname) => DEFAULT_FIELDS_SET.has(fieldname);

export default function CreateLeadPage({ onSubmit, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { initialData, isEditing: isEditingState } = location.state || {};
  const isEditing = isEditingState || !!initialData?.id;
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSubModal = searchParams.get('modal');
  const activeAdvSearch = searchParams.get('adv_search');

  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem('leadModalFormData');
    if (saved && sessionStorage.getItem('navigatingFromLeadModal') === 'true') {
      try {
        sessionStorage.removeItem('navigatingFromLeadModal');
        return JSON.parse(saved);
      } catch (e) { }
    }
    let baseForm = { ...INITIAL_FORM };
    if (initialData) {
      Object.keys(initialData).forEach(k => {
        if (initialData[k] !== null && initialData[k] !== undefined) {
          baseForm[k] = initialData[k];
        }
      });
    }
    if (!baseForm.company || !baseForm.leadOwner) {
      // Try localStorage first, then fall back to JWT token
      let companyName = baseForm.company || localStorage.getItem("setup_company_name") || "";
      let currentUserEmail = baseForm.leadOwner || "";
      try {
        const token = localStorage.getItem('access_token');
        if (token) {
          const decoded = JSON.parse(atob(token.split('.')[1]));
          if (!companyName) companyName = decoded.company_name || "";
          if (!currentUserEmail) currentUserEmail = decoded.sub || "";
        }
      } catch (e) { }
      return { ...baseForm, company: companyName, leadOwner: currentUserEmail };
    }
    return baseForm;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isCustomizeMode, setIsCustomizeMode] = useState(false);
  const [customLayout, setCustomLayout] = useState(null);
  const [draggedField, setDraggedField] = useState(null);
  const [editingLabelField, setEditingLabelField] = useState(null);
  const [tempLabelValue, setTempLabelValue] = useState("");
  const [addingFieldToSection, setAddingFieldToSection] = useState(null);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState("Data");
  const [newFieldOptions, setNewFieldOptions] = useState("");

  const [seriesOptions, setSeriesOptions] = useState([]);
  const [seriesLoading, setSeriesLoading] = useState(false);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);

  const [genderOptions, setGenderOptions] = useState([]);
  const [gendersLoading, setGendersLoading] = useState(false);
  const [genderIdMap, setGenderIdMap] = useState({});

  const [salutationOptions, setSalutationOptions] = useState([]);
  const [salutationsLoading, setSalutationsLoading] = useState(false);
  const [salutationIdMap, setSalutationIdMap] = useState({});

  const [sourceOptions, setSourceOptions] = useState([]);
  const [sourcesLoading, setSourcesLoading] = useState(false);

  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [territoriesLoading, setTerritoriesLoading] = useState(false);
  const [territoryIdMap, setTerritoryIdMap] = useState({});

  const [countryOptions, setCountryOptions] = useState([]);
  const [countryIdMap, setCountryIdMap] = useState({});
  const [countriesLoading, setCountriesLoading] = useState(false);
  const [countriesRawData, setCountriesRawData] = useState([]);

  const [marketSegmentOptions, setMarketSegmentOptions] = useState([]);
  const [marketSegmentsLoading, setMarketSegmentsLoading] = useState(false);
  const [marketSegmentIdMap, setMarketSegmentIdMap] = useState({});

  const [industryOptions, setIndustryOptions] = useState([]);
  const [industriesLoading, setIndustriesLoading] = useState(false);
  const [industriesRawData, setIndustriesRawData] = useState([]);

  const [campaignOptions, setCampaignOptions] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);
  const [campaignIdMap, setCampaignIdMap] = useState({});

  const [stateOptions, setStateOptions] = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);

  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [currenciesLoading, setCurrenciesLoading] = useState(false);
  const [currencyIdMap, setCurrencyIdMap] = useState({});

  const [customFields, setCustomFields] = useState([]);
  const [propertySetters, setPropertySetters] = useState([]);
  const permissions = usePermissions();

  // Active tab state for left sidebar
  const [activeTab, setActiveTab] = useState("Details");

  // Tab configuration with icons for left sidebar
  const TABS = [
    { id: "Details", label: "Details", icon: "" },
    { id: "Address", label: "Address", icon: "" },
    { id: "Contact", label: "Contact", icon: "" },
  ];

  // Maps the 'key' of each section in INITIAL_LAYOUT to a Tab
  const sectionToTabMap = {
    // Old layout keys (from saved database custom layouts)
    main: "Details",
    additional: "Details",
    address: "Address",
    contact: "Contact",

    // New layout keys (from INITIAL_LAYOUT)
    main_info: "Details",
    additional_info: "Details",
    address_contacts: "Address",
    contact_info: "Contact",

    // Shared keys
    organization: "Details",
    qualification: "Details",
  };

  // URL Helper Functions
  const openSubModal = (modalName) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('modal', modalName);
    setSearchParams(newParams);
  };

  const openAdvSearch = (entityName) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('adv_search', entityName);
    setSearchParams(newParams);
  };

  const closeSubModal = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('modal');
    newParams.delete('adv_search');
    setSearchParams(newParams, { replace: true });
  };

  const saveModalState = () => {
    sessionStorage.setItem('leadModalFormData', JSON.stringify(formData));
    sessionStorage.setItem('leadModalOpen', 'true');
    sessionStorage.setItem('navigatingFromLeadModal', 'true');
  };

  const handleMainClose = () => {
    sessionStorage.removeItem('leadModalFormData');
    sessionStorage.removeItem('leadModalOpen');
    sessionStorage.removeItem('navigatingFromLeadModal');
    closeSubModal();
    if (onClose) onClose();
    else navigate(-1);
  };

  const navigateAway = (path) => {
    saveModalState();
    navigate(path);
  };

  const handleChange = (field, value) => {
    setFormData(prev => {
      let updated = { ...prev, [field]: value };

      if (field === "custom_fields") {
        updated.custom_fields = { ...prev.custom_fields, ...value };
      }

      if (field === "gender" && value) {
        const valLower = value.toLowerCase();
        if (valLower === "female") {
          updated.salutation = "Miss";
        } else if (valLower === "male") {
          updated.salutation = "Mr.";
        }
      }
      return updated;
    });
  };

  // Navigation handlers for detail views
  const handleNavigateToTerritory = () => {
    const sel = formData.territory;
    if (sel && territoryIdMap[sel]) navigateAway(`/territories/${territoryIdMap[sel]}`);
    else alert("Please select a valid territory first");
  };

  const handleNavigateToIndustry = () => {
    const sel = industriesRawData.find(i => i.industry_name === formData.industry);
    if (sel && sel.id) navigateAway(`/industries/${sel.id}`);
    else alert("Please select a valid industry first");
  };

  const handleNavigateToCurrency = () => {
    const sel = formData.currency;
    if (sel && currencyIdMap[sel]) navigateAway(`/currencies/${currencyIdMap[sel]}`);
    else alert("Please select a valid currency first");
  };

  const handleNavigateToCountry = () => {
    const sel = formData.country;
    if (sel && countryIdMap[sel]) navigateAway(`/countries/${countryIdMap[sel]}`);
    else alert("Please select a valid country first");
  };

  const handleNavigateToGender = () => {
    const sel = formData.gender;
    if (sel && genderIdMap[sel]) navigateAway(`/genders/${genderIdMap[sel]}`);
    else alert("Please select a valid gender first");
  };

  const handleNavigateToSalutation = () => {
    const sel = formData.salutation;
    if (sel && salutationIdMap[sel]) navigateAway(`/salutations/${salutationIdMap[sel]}`);
    else alert("Please select a valid salutation first");
  };

  const handleNavigateToSource = () => {
    if (formData.source) navigateAway(`/sources/${encodeURIComponent(formData.source)}`);
    else alert("Please select a source first");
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
          navigateAway(`/states/${foundState.id}`);
        } else {
          alert("State details not found in the database.");
        }
      }
    } catch (err) {
      console.error("Error navigating to state details:", err);
      alert("Something went wrong.");
    }
  };

  // Fetch functions
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.users) {
          let usersList = data.users;
          setUsers(usersList);
          if (!formData.leadOwner && usersList.length > 0) {
            if (permissions?.email) {
              setFormData(prev => ({ ...prev, leadOwner: permissions.email }));
            }
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally { setUsersLoading(false); }
  };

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

  const fetchSeriesOptions = async () => {
    setSeriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/naming-series-setup/Lead?t=${new Date().getTime()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.series_list) {
          const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
          if (!seriesArray.includes('CRM-LEAD-.YYYY.-')) {
            seriesArray.unshift('CRM-LEAD-.YYYY.-');
          }
          setSeriesOptions(seriesArray);
          if (!formData.series || formData.series === 'CRM-LEAD-.YYYY.-') {
            setFormData(prev => ({ ...prev, series: seriesArray[0] || "" }));
          }
        }
      }
    } catch (err) {
      console.error("Error fetching series:", err);
    } finally {
      setSeriesLoading(false);
    }
  };

  const fetchGenderOptions = async () => {
    setGendersLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/genders/details`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setGenderOptions(data.map(item => item.name));
          const idMap = {};
          data.forEach(item => { idMap[item.name] = item.id; });
          setGenderIdMap(idMap);
        } else {
          setGenderOptions([]);
        }
      } else {
        setGenderOptions([]);
      }
    } catch (err) {
      console.error("Failed to fetch gender options:", err);
      setGenderOptions([]);
    } finally { setGendersLoading(false); }
  };

  const fetchSalutationOptions = async () => {
    setSalutationsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/salutations`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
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
      const response = await fetch(`${API_BASE_URL}/sources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) { const data = await response.json(); setSourceOptions(data); }
    } catch (err) { console.error(err); }
    finally { setSourcesLoading(false); }
  };

  const fetchTerritoryOptions = async () => {
    setTerritoriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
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
        const idMap = {};
        data.forEach(c => { idMap[c.country_name] = c.id; });
        setCountryIdMap(idMap);
      }
    } catch (err) { console.error("Country fetch error", err); }
    finally { setCountriesLoading(false); }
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

  const fetchMarketSegmentOptions = async () => {
    const defaultMarketSegments = ["Lower Income", "Middle Income", "Upper Income"];
    setMarketSegmentOptions(defaultMarketSegments);
    const idMap = {};
    defaultMarketSegments.forEach((segment, index) => {
      idMap[segment] = index + 1;
    });
    setMarketSegmentIdMap(idMap);
    setMarketSegmentsLoading(false);
  };

  const fetchIndustryOptions = async () => {
    setIndustriesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/industries`, {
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

  const fetchCampaignOptions = async () => {
    setCampaignsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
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

  const fetchCurrencyOptions = async () => {
    setCurrenciesLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrencyOptions(data.map(c => c.currency_name || c.name));
        const idMap = {};
        data.forEach(c => { idMap[c.currency_name || c.name] = c.id; });
        setCurrencyIdMap(idMap);
      }
    } catch (err) { console.error(err); }
    finally { setCurrenciesLoading(false); }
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

  const fetchPropertySetters = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/property-setters/Lead`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setPropertySetters(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCustomLayout = async () => {
    try {
      const token = localStorage.getItem('access_token');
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
              const mainInfoSection = parsed.find(s => s.key === 'main_info');
              if (mainInfoSection && !mainInfoSection.fields.some(f => f.fieldname === 'nextFollowUp')) {
                const sourceIndex = mainInfoSection.fields.findIndex(f => f.fieldname === 'source');
                const insertIndex = sourceIndex !== -1 ? sourceIndex + 1 : mainInfoSection.fields.length;
                mainInfoSection.fields.splice(insertIndex, 0, { fieldname: 'nextFollowUp', label: 'Next Follow-Up' });
              }
              setCustomLayout(parsed);
              return;
            }
          } catch (e) {
            console.error("Failed to parse saved layout options JSON", e);
          }
        }
      }
      setCustomLayout(null);
    } catch (e) {
      console.error("Failed to fetch custom layout", e);
    }
  };

  const saveCustomLayout = async (layoutToSave) => {
    try {
      const token = localStorage.getItem('access_token');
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
        res = await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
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

  const handleDragStart = (e, sectionIdx, fieldIdx) => {
    setDraggedField({ sectionIdx, fieldIdx });
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e, targetSectionIdx, targetFieldIdx) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedField) return;

    const sourceSecIdx = draggedField.sectionIdx;
    const sourceFldIdx = draggedField.fieldIdx;

    const currentLayout = getActiveLayout();
    const layout = JSON.parse(JSON.stringify(currentLayout));

    if (sourceSecIdx === targetSectionIdx) {
      const fields = [...layout[sourceSecIdx].fields];
      const [movedField] = fields.splice(sourceFldIdx, 1);
      fields.splice(targetFieldIdx, 0, movedField);
      layout[sourceSecIdx].fields = fields;
    } else {
      const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
      layout[targetSectionIdx].fields.splice(targetFieldIdx, 0, movedField);
    }

    setDraggedField(null);
    await saveCustomLayout(layout);
  };

  const handleDropOnSection = async (e, targetSectionIdx) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedField) return;

    const sourceSecIdx = draggedField.sectionIdx;
    const sourceFldIdx = draggedField.fieldIdx;

    const currentLayout = getActiveLayout();
    const layout = JSON.parse(JSON.stringify(currentLayout));

    if (sourceSecIdx === targetSectionIdx) {
      const fields = [...layout[sourceSecIdx].fields];
      const [movedField] = fields.splice(sourceFldIdx, 1);
      fields.push(movedField);
      layout[sourceSecIdx].fields = fields;
    } else {
      const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
      layout[targetSectionIdx].fields.push(movedField);
    }

    setDraggedField(null);
    await saveCustomLayout(layout);
  };

  const resetToDefaultLayout = async () => {
    if (window.confirm("Are you sure you want to reset the form layout to default? This will clear custom ordering and layout changes (but won't delete custom fields).")) {
      setCustomLayout(null);
      await saveCustomLayout(INITIAL_LAYOUT);
      await fetchCustomFields();
      fetchPropertySetters();
    }
  };

  const getActiveLayout = () => {
    return mergeMetadata(INITIAL_LAYOUT, customFields, propertySetters);
  };

  useEffect(() => {
    fetchUsers();
    fetchSeriesOptions();
    fetchGenderOptions();
    fetchSalutationOptions();
    fetchSourceOptions();
    fetchTerritoryOptions();
    fetchCountryOptions();
    fetchMarketSegmentOptions();
    fetchIndustryOptions();
    fetchCampaignOptions();
    fetchCustomFields();
    fetchPropertySetters();
    fetchCustomLayout();
    fetchCurrencyOptions();
  }, []);

  useEffect(() => {
    if (permissions?.email && (!formData.leadOwner || formData.leadOwner === 'admin@company.com')) {
      setFormData(prev => ({ ...prev, leadOwner: permissions.email }));
    }
  }, [permissions?.email]);

  useEffect(() => {
    if (formData.country) {
      fetchStatesForCountry(formData.country);
    }
  }, [formData.country]);

  useEffect(() => {
    fetchCustomFields();
    fetchPropertySetters();
    fetchCustomLayout();
  }, []);

  useEffect(() => {
    const navigatingBack = sessionStorage.getItem('navigatingFromLeadModal') === 'true';
    const savedFormData = sessionStorage.getItem('leadModalFormData');

    if (navigatingBack && savedFormData) {
      try {
        const parsedData = JSON.parse(savedFormData);
        setFormData(parsedData);
        sessionStorage.removeItem('navigatingFromLeadModal');
        sessionStorage.removeItem('leadModalFormData');
      } catch (err) {
        console.error("Error restoring form data:", err);
      }
    }
  }, [location.pathname]);

  const getReactDateFormat = (apiFormat) => {
    if (!apiFormat) return "dd-MM-yyyy";
    return apiFormat.replace('mm', 'MM').replace('YYYY', 'yyyy');
  };

  const renderDefaultField = (fieldname, label) => {
    switch (fieldname) {
      case "series":
        return (
          <div className="form-group" key="series">
            <label>{label}</label>
            {seriesLoading ? <input type="text" className="searchable-input" value="Loading series..." disabled /> : (
              <select
                value={formData.series}
                onChange={(e) => handleChange("series", e.target.value)}
                className="searchable-input"
              >
                <option value="">Select Series</option>
                {seriesOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            )}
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
              <LeadOwnerDropdown
                value={formData.leadOwner}
                onChange={(val) => handleChange("leadOwner", val)}
                users={users}
                onRefreshUsers={fetchUsers}
                usersLoading={usersLoading}
              />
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
                onCreateNew={() => openSubModal('new-salutation')}
                onAdvancedSearch={() => openAdvSearch("salutation")}
                canNavigate={true}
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
              <SearchableDropdown
                options={genderOptions}
                value={formData.gender}
                onChange={(val) => handleChange("gender", val)}
                placeholder="Select gender..."
                entityName="Gender"
                onCreateNew={() => openSubModal('new-gender')}
                onAdvancedSearch={() => openAdvSearch("gender")}
                canNavigate={true}
                loading={gendersLoading}
              />
            )}
          </div>
        );
      case "status":
        return (
          <div className="form-group" key="status">
            <label>{label}</label>
            <input
              type="text"
              value={formData.status}
              disabled
              style={{ background: "#f1f5f9", color: "#64748b", cursor: "not-allowed" }}
            />
          </div>
        );
      case "leadCategory":
        return (
          <div className="form-group" key="leadCategory">
            <label>{label}</label>
            <select
              value={formData.leadCategory || ""}
              onChange={(e) => handleChange("leadCategory", e.target.value)}
              className="searchable-input"
            >
              <option value="">Select Lead Category</option>
              {LEAD_CATEGORY_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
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
                onCreateNew={() => openSubModal('new-source')}
                onAdvancedSearch={() => openAdvSearch("source")}
                canNavigate={true}
                loading={sourcesLoading}
              />
            )}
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
      case "date":
        return (
          <div className="form-group" key="date">
            <label>{label}</label>
            <div className="date-picker-wrapper" style={{ position: 'relative' }}>
              <DatePicker
                selected={formData.date ? new Date(formData.date) : null}
                onChange={(date) => handleChange("date", date)}
                dateFormat="dd/MM/yyyy"
                placeholderText="Select date..."
                className="field-input"
                showPopperArrow={false}
                onFocus={(e) => e.target.showPicker && e.target.showPicker()}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
              />
              <CalendarIcon size={16} color="#94a3b8" style={{ position: 'absolute', right: '12px', top: '12px', pointerEvents: 'none' }} />
            </div>
          </div>
        );
      case "estimatedValue":
        return (
          <div className="form-group" key="estimatedValue">
            <label>{label}</label>
            <input type="number" value={formData.estimatedValue} onChange={(e) => handleChange("estimatedValue", e.target.value)} placeholder="0" />
          </div>
        );
      case "nextFollowUp":
        return (
          <div className="form-group" key="nextFollowUp">
            <label>{label}</label>
            <div className="date-picker-wrapper" style={{ position: 'relative' }}>
              <DatePicker
                selected={formData.nextFollowUp ? new Date(formData.nextFollowUp) : null}
                onChange={(date) => handleChange("nextFollowUp", date)}
                dateFormat="dd/MM/yyyy"
                placeholderText="Select date..."
                className="field-input"
                showPopperArrow={false}
                onFocus={(e) => e.target.showPicker && e.target.showPicker()}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
              />
              <CalendarIcon size={16} color="#94a3b8" style={{ position: 'absolute', right: '12px', top: '12px', pointerEvents: 'none' }} />
            </div>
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
            <label>{label} {formData.primaryContact === "Email" && <span className="required-star">*</span>}</label>
            <input type="email" value={formData.email} onChange={(e) => handleChange("email", e.target.value)} placeholder="name@company.com" />
          </div>
        );
      case "mobileNo":
        return (
          <div className="form-group" key="mobileNo">
            <label>{label} {formData.primaryContact === "Mobile No" && <span className="required-star">*</span>}</label>
            <div style={{ display: "flex", gap: "0" }}>
              <SearchableCountryCodeDropdown
                options={countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code))].filter(Boolean) : []}
                value={formData.countryCode || ""}
                onChange={(val) => handleChange("countryCode", val)}
              />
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
                  borderRadius: "0 8px 8px 0",
                  borderLeft: "none",
                  height: "44px"
                }}
              />
            </div>
          </div>
        );
      case "primaryContactNumber":
        return (
          <div className="form-group" key="primaryContactNumber">
            <label>{label}</label>
            <div style={{ display: "flex", gap: "0" }}>
              <SearchableCountryCodeDropdown
                options={countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code))].filter(Boolean) : []}
                value={formData.primaryContactCode || ""}
                onChange={(val) => handleChange("primaryContactCode", val)}
              />
              <input
                type="tel"
                value={formData.primaryContactNumber}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  handleChange("primaryContactNumber", val);
                }}
                placeholder="Primary Contact Number"
                style={{
                  flex: 1,
                  borderRadius: "0 8px 8px 0",
                  borderLeft: "none",
                  height: "44px"
                }}
              />
            </div>
          </div>
        );
      case "whatsapp":
        return (
          <div className="form-group" key="whatsapp">
            <label>{label} {formData.primaryContact === "WhatsApp" && <span className="required-star">*</span>}</label>
            <div style={{ display: "flex" }}>
              <SearchableCountryCodeDropdown
                options={countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code))].filter(Boolean) : []}
                value={formData.whatsappCode || ""}
                onChange={(val) => handleChange("whatsappCode", val)}
              />
              <input
                type="tel"
                value={formData.whatsapp}
                onChange={(e) => handleChange("whatsapp", e.target.value.replace(/\D/g, ""))}
                placeholder="WhatsApp number"
                style={{
                  flex: 1,
                  borderRadius: "0 8px 8px 0",
                  borderLeft: "none",
                  height: "44px"
                }}
              />
            </div>
          </div>
        );

      case "phone":
        return (
          <div className="form-group" key="phone">
            <label>{label} {formData.primaryContact === "Phone" && <span className="required-star">*</span>}</label>
            <input type="tel" value={formData.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="Phone number" />
          </div>
        );
      case "website":
        return (
          <div className="form-group" key="website">
            <label>{label}</label>
            <input type="text" value={formData.website} onChange={(e) => handleChange("website", e.target.value)} placeholder="www.company.com" />
          </div>
        );

      case "phoneExt":
        return (
          <div className="form-group" key="phoneExt">
            <label>{label}</label>
            <input type="text" value={formData.phoneExt} onChange={(e) => handleChange("phoneExt", e.target.value)} placeholder="Ext. 123" />
          </div>
        );
      case "primaryContact":
        return (
          <div className="form-group" key="primaryContact">
            <label>{label}</label>
            <select value={formData.primaryContact} onChange={(e) => handleChange("primaryContact", e.target.value)}>
              {PRIMARY_CONTACT_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
            </select>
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
            <input type="text" value={formData.annualRevenue} onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '');
              const formatted = digits ? Number(digits).toLocaleString('en-IN') : '';
              handleChange("annualRevenue", formatted);
            }} placeholder="e.g., 10,00,00,000" />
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
                onCreateNew={() => openSubModal('new-territory')}
                onAdvancedSearch={() => openAdvSearch("territory")}
                canNavigate={true}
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
            {industriesLoading ? (
              <input type="text" className="searchable-input" value="Loading industries..." disabled />
            ) : (
              <SearchableDropdown
                options={industryOptions || []}
                value={formData.industry || ""}
                onChange={(val) => handleChange("industry", val)}
                placeholder="Select industry..."
                entityName="Industry"
                onCreateNew={() => openSubModal('new-industry')}
                onAdvancedSearch={() => openAdvSearch("industry")}
                canNavigate={true}
              />
            )}
          </div>
        );
      case "currency":
        const topCurrencyOptions = TOP_CURRENCIES.filter(c => currencyOptions.includes(c));
        return (
          <div className="form-group" key="currency">
            <label>{label}</label>
            <SearchableDropdown
              options={topCurrencyOptions}
              value={formData.currency}
              onChange={(val) => handleChange("currency", val)}
              placeholder="Select currency..."
              entityName="Currency"
              onAdvancedSearch={() => openAdvSearch("currency")}
              canNavigate={!!formData.currency && !!currencyIdMap[formData.currency]}
              loading={currenciesLoading}
            />
          </div>
        );
      case "marketSegment":
        const fixedMarketSegments = ["Lower Income", "Middle Income", "Upper Income"];
        return (
          <div className="form-group" key="marketSegment">
            <label>{label}</label>
            <select
              value={formData.marketSegment || ""}
              onChange={(e) => handleChange("marketSegment", e.target.value)}
              className="searchable-input"
            >
              <option value="">Select Market Segment</option>
              {fixedMarketSegments.map(segment => (
                <option key={segment} value={segment}>{segment}</option>
              ))}
            </select>
          </div>
        );
      case "addressLine1":
        return (
          <div className="form-group" key="addressLine1" style={{ gridColumn: "span 2" }}>
            <label>{label}</label>
            <input type="text" value={formData.addressLine1} onChange={(e) => handleChange("addressLine1", e.target.value)} placeholder="e.g., Flat No, Building Name" />
          </div>
        );
      case "addressLine2":
        return (
          <div className="form-group" key="addressLine2" style={{ gridColumn: "span 2" }}>
            <label>{label}</label>
            <input type="text" value={formData.addressLine2} onChange={(e) => handleChange("addressLine2", e.target.value)} placeholder="e.g., Main Street, Cross Road" />
          </div>
        );
      case "landmark":
        return (
          <div className="form-group" key="landmark">
            <label>{label}</label>
            <input type="text" value={formData.landmark} onChange={(e) => handleChange("landmark", e.target.value)} placeholder="Nearby famous place" />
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
        const stateFieldLabel = getStateFieldLabel(formData.country);
        return (
          <div className="form-group" key="stateProvince">
            <label>{stateFieldLabel}</label>
            {statesLoading ? (
              <input type="text" className="searchable-input" value={`Loading ${stateFieldLabel.toLowerCase()}s...`} disabled />
            ) : (
              <SearchableDropdown
                options={stateOptions}
                value={formData.stateProvince}
                onChange={(val) => handleChange("stateProvince", val)}
                placeholder={formData.country ? `Select ${stateFieldLabel.toLowerCase()}...` : "Please select a country first"}
                entityName={stateFieldLabel}
                onCreateNew={() => {
                  if (!formData.country) {
                    alert("Please select a country first");
                    return;
                  }
                  openSubModal('new-state');
                }}
                onAdvancedSearch={() => openAdvSearch("state")}
                canNavigate={true}
              />
            )}
          </div>
        );
      case "postalCode":
        return (
          <div className="form-group" key="postalCode">
            <label>{label}</label>
            <input type="text" value={formData.postalCode} onChange={(e) => handleChange("postalCode", e.target.value)} placeholder="PIN Code" />
          </div>
        );
      case "country":
        const topCountryOptions = TOP_COUNTRIES.filter(c => countryOptions.includes(c));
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
                      handleChange("whatsappCode", selectedCountry.phone_code);
                      handleChange("primaryContactCode", selectedCountry.phone_code);
                    }
                  }
                }}
                placeholder="Select country..."
                entityName="Country"
                onAdvancedSearch={() => openAdvSearch("country")}
                canNavigate={true}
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
              onChange={(date) => {
                if (date) {
                  const y = date.getFullYear();
                  const m = String(date.getMonth() + 1).padStart(2, '0');
                  const d = String(date.getDate()).padStart(2, '0');
                  handleChange("qualifiedOn", `${y}-${m}-${d}`);
                } else {
                  handleChange("qualifiedOn", null);
                }
              }}
              dateFormat="dd-MM-yyyy"
              placeholderText="Select date"
              className="searchable-input"
              wrapperClassName="searchable-wrapper"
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
                onCreateNew={() => openSubModal('new-campaign')}
                onAdvancedSearch={() => openAdvSearch("campaign")}
                canNavigate={true}
              />
            )}
          </div>
        );

      case "disabled":
        return (
          <div className="form-group" key="disabled" style={{
            justifyContent: "flex-start",
            minHeight: "44px",
            marginTop: "auto"
          }}>
            <label style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontWeight: 500,
              cursor: "pointer",
              marginBottom: 0,
              height: "44px"
            }}>
              <input
                type="checkbox"
                checked={formData.disabled}
                onChange={(e) => handleChange("disabled", e.target.checked)}
                style={{
                  width: "18px",
                  height: "18px",
                  accentColor: "#099268",
                  cursor: "pointer",
                  margin: 0
                }}
              />
              <span style={{ fontSize: "14px", color: "#1e293b", textTransform: "none", letterSpacing: "normal" }}>
                {label}
              </span>
            </label>
          </div>
        );

      case "unsubscribed":
        return (
          <div className="form-group" key="unsubscribed" style={{
            justifyContent: "flex-start",
            minHeight: "44px",
            marginTop: "auto"
          }}>
            <label style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontWeight: 500,
              cursor: "pointer",
              marginBottom: 0,
              height: "44px"
            }}>
              <input
                type="checkbox"
                checked={formData.unsubscribed}
                onChange={(e) => handleChange("unsubscribed", e.target.checked)}
                style={{
                  width: "18px",
                  height: "18px",
                  accentColor: "#099268",
                  cursor: "pointer",
                  margin: 0
                }}
              />
              <span style={{ fontSize: "14px", color: "#1e293b", textTransform: "none", letterSpacing: "normal" }}>
                {label}
              </span>
            </label>
          </div>
        );

      case "blogSubscriber":
        return (
          <div className="form-group" key="blogSubscriber" style={{
            justifyContent: "flex-start",
            minHeight: "44px",
            marginTop: "auto"
          }}>
            <label style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontWeight: 500,
              cursor: "pointer",
              marginBottom: 0,
              height: "44px"
            }}>
              <input
                type="checkbox"
                checked={formData.blogSubscriber}
                onChange={(e) => handleChange("blogSubscriber", e.target.checked)}
                style={{
                  width: "18px",
                  height: "18px",
                  accentColor: "#099268",
                  cursor: "pointer",
                  margin: 0
                }}
              />
              <span style={{ fontSize: "14px", color: "#1e293b", textTransform: "none", letterSpacing: "normal" }}>
                {label}
              </span>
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
      case "empty":
        return <div className="form-group" key="empty" style={{ minHeight: "44px" }}></div>;
      default:
        return null;
    }
  };

  const renderCustomField = (cf) => {
    const value = formData.custom_fields?.[cf.fieldname] || "";
    const setValue = (v) => {
      setFormData(prev => ({
        ...prev,
        custom_fields: { ...prev.custom_fields, [cf.fieldname]: v }
      }));
    };

    if (cf.fieldtype === "Select") {
      return (
        <div className="form-group" key={cf.fieldname}>
          <label>{cf.label}</label>
          <select value={value} onChange={e => setValue(e.target.value)}>
            <option value="">Select...</option>
            {(cf.options || "").split(",").filter(Boolean).map(opt => (
              <option key={opt.trim()}>{opt.trim()}</option>
            ))}
          </select>
        </div>
      );
    }
    if (cf.fieldtype === "Check") {
      return (
        <div className="form-group" key={cf.fieldname}>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
            <input type="checkbox" checked={!!value} onChange={e => setValue(e.target.checked)} /> {cf.label}
          </label>
        </div>
      );
    }
    return (
      <div className="form-group" key={cf.fieldname}>
        <label>{cf.label}</label>
        <input type="text" value={value} onChange={e => setValue(e.target.value)} placeholder={cf.label} />
      </div>
    );
  };

  const renderFieldContainer = (field, sectionIdx, fieldIdx) => {
    const isEditingThisLabel = editingLabelField &&
      editingLabelField.sectionIdx === sectionIdx &&
      editingLabelField.fieldIdx === fieldIdx;

    const getGridSpan = () => {
      if (["addressLine1", "addressLine2", "notes", "description", "products_services", "tags"].includes(field.fieldname)) {
        return "span 2";
      }
      return "span 1";
    };

    return (
      <div
        key={field.fieldname}
        className={isCustomizeMode ? "draggable-field-container" : ""}
        style={{
          border: isCustomizeMode ? "1.5px dashed #4263eb" : "none",
          padding: isCustomizeMode ? "8px" : "0",
          borderRadius: "8px",
          position: "relative",
          background: isCustomizeMode ? "#f8f9fa" : "transparent",
          gridColumn: getGridSpan(),
          cursor: isCustomizeMode ? "grab" : "default",
          userSelect: isCustomizeMode ? "none" : "auto",
          transition: "all 0.2s ease",
          opacity: draggedField && draggedField.sectionIdx === sectionIdx && draggedField.fieldIdx === fieldIdx ? 0.4 : 1,
        }}
      >
        {isCustomizeMode && (
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "6px", borderBottom: "1px solid #dee2e6", paddingBottom: "4px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ cursor: "grab", color: "#adb5bd", fontSize: "12px", fontWeight: "bold" }}>✕</span>
              <span style={{ fontSize: "10px", fontWeight: 600, color: "#868e96" }}>
                {field.is_custom ? "Custom Field" : "Core Field"}
              </span>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              {isEditingThisLabel ? (
                <button type="button" onClick={saveLabelEdit}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}>
                  ?
                </button>
              ) : (
                <button type="button" onClick={() => startEditingLabel(sectionIdx, fieldIdx, field.label)}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                  title="Rename field label">
                  ??
                </button>
              )}
              {field.is_custom && (
                <button type="button" onClick={async (e) => {
                  e.stopPropagation();
                  if (window.confirm(`Delete custom field "${field.label}"?`)) {
                    const token = localStorage.getItem('access_token');
                    const cfRecord = customFields.find(cf => cf.fieldname === field.fieldname);
                    if (cfRecord && cfRecord.id) {
                      const res = await fetch(`${API_BASE_URL}/custom-fields/${cfRecord.id}`, {
                        method: "DELETE", headers: { 'Authorization': `Bearer ${token}` }
                      });
                      if (res.ok) {
                        const updatedLayout = getActiveLayout().map(sec => ({
                          ...sec, fields: sec.fields.filter(f => f.fieldname !== field.fieldname)
                        }));
                        await saveCustomLayout(updatedLayout);
                        await fetchCustomFields();
                        fetchPropertySetters();
                      }
                    }
                  }
                }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }} title="Delete custom field">
                  ???
                </button>
              )}
            </div>
          </div>
        )}

        {isEditingThisLabel ? (
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ fontSize: "11px", fontWeight: 600, color: "#495057", marginBottom: "4px" }}>Edit Label</label>
            <input type="text" value={tempLabelValue}
              onChange={(e) => setTempLabelValue(e.target.value)}
              onBlur={saveLabelEdit}
              onKeyDown={(e) => { if (e.key === 'Enter') saveLabelEdit(); }}
              autoFocus
              style={{ height: "36px", fontSize: "13px", padding: "0 10px", border: "1.5px solid #4263eb", borderRadius: "8px", outline: "none" }}
            />
          </div>
        ) : (
          <div style={{ pointerEvents: isCustomizeMode ? "none" : "auto" }}>
            {isDefaultField(field.fieldname)
              ? renderDefaultField(field.fieldname, field.label)
              : renderCustomField({ fieldname: field.fieldname, label: field.label, fieldtype: field.fieldtype, options: field.options })}
          </div>
        )}
      </div>
    );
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
          <div style={{
            background: isCustomizeMode ? "#adb5bd" : "#099268",
            color: "#ffffff",
            width: "26px", height: "26px", borderRadius: "50%",
            fontSize: "13px", fontWeight: "700",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            {sectionIdx + 1}
          </div>
          <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "15px", fontWeight: "700", color: "#0f172a" }}>
            {section.label}
          </h3>
        </div>

        <div className="four-col-grid" style={{ minHeight: isCustomizeMode ? "50px" : "auto" }}>
          {section.fields.map((field, fieldIdx) => renderFieldContainer(field, sectionIdx, fieldIdx))}
        </div>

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
                    <input type="text" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)}
                      placeholder="e.g. Spouse Name" style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Field Type</label>
                    <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}
                      style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }}>
                      <option value="Data">Data (Text)</option>
                      <option value="Select">Select (Dropdown)</option>
                      <option value="Check">Check (Checkbox)</option>
                    </select>
                  </div>
                </div>
                {newFieldType === "Select" && (
                  <div style={{ marginBottom: "12px" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Options (comma separated)</label>
                    <input type="text" value={newFieldOptions} onChange={(e) => setNewFieldOptions(e.target.value)}
                      placeholder="Option 1, Option 2" style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }} />
                  </div>
                )}
                <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                  <button type="button" onClick={() => setAddingFieldToSection(null)}
                    style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#f1f3f5", border: "1px solid #dee2e6" }}>
                    Cancel
                  </button>
                  <button type="button" onClick={async () => {
                    if (!newFieldName.trim()) return;
                    const token = localStorage.getItem('access_token');
                    const slug = "custom_" + newFieldName.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
                    const payload = {
                      doctype: "Lead", section: section.label, label: newFieldName.trim(),
                      fieldname: slug, fieldtype: newFieldType,
                      options: newFieldType === "Select" ? newFieldOptions : null, idx: section.fields.length
                    };
                    const res = await fetch(`${API_BASE_URL}/custom-fields`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                      body: JSON.stringify(payload)
                    });
                    if (res.ok) {
                      const layout = JSON.parse(JSON.stringify(getActiveLayout()));
                      layout[sectionIdx].fields.push({ fieldname: slug, label: newFieldName.trim(), is_custom: true, fieldtype: newFieldType, options: newFieldType === "Select" ? newFieldOptions : "" });
                      await saveCustomLayout(layout);
                      setNewFieldName(""); setNewFieldOptions(""); setNewFieldType("Data");
                      setAddingFieldToSection(null);
                      await fetchCustomFields();
                      fetchPropertySetters();
                    }
                  }} style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#099268", color: "#fff", border: "none" }}>
                    Save Field
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", justifyContent: "center" }}>
                <button type="button" onClick={() => setAddingFieldToSection(section.key)}
                  style={{ border: "1.5px dashed #099268", background: "#ebfbee", color: "#099268", padding: "8px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
                  ? Add Custom Field to {section.label}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (loading) return;

    if (!formData.firstName || !formData.status || !formData.organizationName) {
      setError("Please fill all required fields (*)");
      return;
    }

    const primaryField = PRIMARY_CONTACT_FIELD_MAP[formData.primaryContact];
    const primaryValue = primaryField ? formData[primaryField] : null;
    if (!primaryField || !primaryValue || !primaryValue.toString().trim()) {
      setError(`"${formData.primaryContact || "Primary Contact"}" is selected as the primary contact method but has no value. Please fill it in or choose a different primary contact.`);
      return;
    }

    let leadOwner = formData.leadOwner;
    const currentUserRole = permissions.role;


    if (currentUserRole === 'support_agent') {
      setError("Support agents cannot create leads");
      return;
    }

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
        lead_owner: leadOwner,
        salutation: formData.salutation,
        gender: formData.gender,
        status: formData.status,
        first_name: formData.firstName,
        middle_name: formData.middleName || null,
        last_name: formData.lastName || null,
        source: formData.source,
        request_type: formData.requestType,
        lead_category: formData.leadCategory || null,
        email: formData.email || null,
        mobile_no: formData.mobileNo ? (formData.countryCode || "") + " " + formData.mobileNo : null,
        phone: formData.phone || null,
        website: formData.website || null,
        whatsapp: formData.whatsapp ? (formData.whatsappCode || "") + " " + formData.whatsapp : null,
        whatsapp_code: formData.whatsappCode || "",
        phone_ext: formData.phoneExt || null,
        primary_contact: formData.primaryContact || null,
        primary_contact_number: formData.primaryContactNumber ? (formData.primaryContactCode || "") + " " + formData.primaryContactNumber : null,
        primary_contact_code: formData.primaryContactCode || "",
        organization_name: formData.organizationName,
        annual_revenue: formData.annualRevenue || null,
        territory: formData.territory,
        no_of_employees: formData.noOfEmployees,
        employee_count: formData.noOfEmployees,
        industry: formData.industry,
        fax: formData.fax || null,
        market_segment: formData.marketSegment,
        address_line_1: formData.addressLine1,
        address_line_2: formData.addressLine2,
        landmark: formData.landmark,
        city: formData.city,
        state_province: formData.stateProvince,
        country: formData.country,
        country_code: formData.countryCode || "",
        postal_code: formData.postalCode,
        address_type: formData.addressType,
        qualification_status: formData.qualificationStatus,
        qualified_by: formData.qualifiedBy,
        qualified_on: formData.qualifiedOn ?
          (() => {
            try {
              const date = new Date(formData.qualifiedOn);
              if (isNaN(date.getTime())) return null;
              const y = date.getFullYear();
              const m = String(date.getMonth() + 1).padStart(2, '0');
              const d = String(date.getDate()).padStart(2, '0');
              return `${y}-${m}-${d}`;
            } catch (e) {
              return null;
            }
          })() : null,
        campaign_name: formData.campaignName,
        print_language: formData.printLanguage,
        company: formData.company,
        disabled: formData.disabled || false,
        unsubscribed: formData.unsubscribed || false,
        blog_subscriber: formData.blogSubscriber || false,
        custom_fields: {
          ...formData.custom_fields,
          primary_contact_number: formData.primaryContactNumber ? `${formData.primaryContactCode || ''} ${formData.primaryContactNumber}` : null,
          estimated_value: formData.estimatedValue ? parseFloat(formData.estimatedValue) : null,
          date: formData.date ? (() => { try { const d = new Date(formData.date); return isNaN(d.getTime()) ? null : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; } catch { return null; } })() : null,
          next_follow_up: formData.nextFollowUp ? (() => { try { const d = new Date(formData.nextFollowUp); return isNaN(d.getTime()) ? null : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; } catch { return null; } })() : null
        },
        currency: formData.currency || null,
      };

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
      if (onSubmit) {
        onSubmit(saved);
      } else {
        alert(`Lead successfully ${isEditing ? 'updated' : 'created'}!`);
        navigate('/leadlist');
      }

      if (!isEditing) setFormData(INITIAL_FORM);
      sessionStorage.removeItem('leadModalFormData');
      sessionStorage.removeItem('leadModalOpen');
      sessionStorage.removeItem('navigatingFromLeadModal');

      if (onClose) onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{modalCss}</style>
      <div className="erp-page-viewport-wrapper text-layout-system" style={{ height: '100vh', overflow: 'hidden' }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>

          {/* NEW HEADER WITH SAVE BUTTON */}
          <div className="modal-header">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {/* Back button */}
              <button onClick={handleMainClose} style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#64748b"
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
              </button>

              <h2 style={{
                fontFamily: "'Sora', sans-serif",
                fontSize: "18px",
                fontWeight: 700,
                color: "#0f172a",
                margin: 0
              }}>
                {isEditing ? `Edit ${getDoctypeAlias('Lead')}` : "New Lead"}
              </h2>

              <span style={{
                fontSize: "11px",
                fontWeight: 600,
                color: "#b45309",
                background: "#ffedd5",
                padding: "2px 10px",
                borderRadius: "12px",
                display: "inline-block",
                border: "1px solid #fed7aa"
              }}>
                Not Saved
              </span>
            </div>

            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              {/* SAVE BUTTON */}
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={loading}
                style={{
                  height: "36px",
                  padding: "0 20px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#0f172a",
                  color: "white",
                  fontWeight: 600,
                  fontSize: "13px",
                  fontFamily: "'DM Sans', sans-serif",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#1e293b";
                  e.currentTarget.style.transform = "scale(1.02)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#0f172a";
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                {loading ? (
                  <>
                    <span style={{ animation: "spin 1s linear infinite" }}>✕</span>
                    {isEditing ? "Saving..." : "Creating..."}
                  </>
                ) : (
                  "Save"
                )}
              </button>

              {/* Close button */}
            </div>
          </div>

          <div className="modal-body-wrapper">
            {/* LEFT SIDEBAR - TABS */}
            <div className="modal-tabs-sidebar">
              <div style={{
                padding: "16px 0 20px 0",
                borderBottom: "1px solid #e2e8f0",
                marginBottom: "16px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center"
              }}>
                <div style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: 700,
                  fontSize: "24px",
                  fontFamily: "'Sora', sans-serif",
                  boxShadow: "0 4px 15px rgba(79, 70, 229, 0.25)",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  margin: "0 auto 8px auto"
                }}
                  onClick={() => {
                    const token = localStorage.getItem('access_token');
                    if (token) {
                      try {
                        const payload = JSON.parse(atob(token.split('.')[1]));
                        navigate(`/users/${payload.user_id || 'profile'}`);
                      } catch (e) {
                        navigate('/users');
                      }
                    }
                  }}
                >
                  {permissions?.email ? permissions.email.charAt(0).toUpperCase() : "U"}
                </div>
                <div style={{ fontSize: "13px", fontWeight: 600, color: "#1e293b", marginTop: "4px" }}>
                  {permissions?.email?.split('@')[0] || getDoctypeAlias('User')}
                </div>
                <div style={{ fontSize: "11px", color: "#64748b" }}>
                  {permissions?.role || ""}
                </div>
              </div>

              {TABS.map(tab => {
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`sidebar-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <span className="tab-icon">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* RIGHT CONTENT area */}
            <div className="modal-content-area" style={{ flex: 1, overflowY: "auto" }}>
              <form onSubmit={handleSubmit}>
                {error && (
                  <div style={{
                    background: "#fff5f5", color: "#e03131", border: "1px solid #ffc9c9",
                    borderRadius: "10px", padding: "12px 16px", marginBottom: "20px",
                    display: "flex", justifyContent: "space-between"
                  }}>
                    <span>{error}</span>
                    <button type="button" onClick={() => setError("")} style={{ background: "none", border: "none", cursor: "pointer" }}>—</button>
                  </div>
                )}

                {getActiveLayout().map((section, sectionIdx) => {
                  if (sectionToTabMap[section.key] !== activeTab) return null;
                  return renderSectionCard(section, sectionIdx);
                })}
              </form>
            </div>
          </div>

          <div className="modal-footer">
            <div className="modal-footer-hint">
              Fields marked <span style={{ color: "#ef4444" }}>*</span> are required
            </div>
            <div className="modal-footer-actions" style={{ display: "flex", gap: "12px" }}>

              {/* Keep this as a secondary option or remove it */}
              <button type="submit" onClick={handleSubmit} className="btn btn-primary" disabled={loading} style={{ display: "none" }}>
                {loading ? (isEditing ? "Saving..." : "Creating...") : (isEditing ? "Update Lead" : "Create Lead")}
              </button>
            </div>
          </div>

          {/* Sub-modals controlled by URL params */}
          {activeSubModal === 'new-territory' && (
            <div className="sub-modal-overlay" onClick={closeSubModal}>
              <div onClick={e => e.stopPropagation()}>
                <NewTerritoryPage
                  isOpen={true}
                  onClose={closeSubModal}
                  onSuccess={async (newTerritory) => {
                    await fetchTerritoryOptions();
                    if (newTerritory) handleChange('territory', newTerritory);
                    closeSubModal();
                  }}
                />
              </div>
            </div>
          )}

          {activeSubModal === 'new-industry' && (
            <div className="sub-modal-overlay" onClick={closeSubModal}>
              <div onClick={e => e.stopPropagation()}>
                <IndustryModal
                  isOpen={true}
                  onClose={closeSubModal}
                  onSuccess={async (newIndustry) => {
                    await fetchIndustryOptions();
                    if (newIndustry) handleChange("industry", newIndustry);
                    closeSubModal();
                  }}
                  isEditing={false}
                />
              </div>
            </div>
          )}

          {activeSubModal === 'new-country' && (
            <div className="sub-modal-overlay" onClick={closeSubModal}>
              <div onClick={e => e.stopPropagation()}>
                <CountryCreateForm
                  isOpen={true}
                  onClose={closeSubModal}
                  onSuccess={async (newCountryName) => {
                    await fetchCountryOptions();
                    const name = typeof newCountryName === "string" ? newCountryName : newCountryName?.country_name;
                    if (name) handleChange("country", name);
                    closeSubModal();
                  }}
                />
              </div>
            </div>
          )}

          {activeSubModal === 'new-gender' && (
            <div className="sub-modal-overlay" onClick={closeSubModal}>
              <div onClick={e => e.stopPropagation()}>
                <NewGenderPage
                  isOpen={true}
                  onClose={closeSubModal}
                  onSuccess={(newGender) => {
                    fetchGenderOptions();
                    handleChange('gender', newGender);
                    closeSubModal();
                  }}
                />
              </div>
            </div>
          )}

          {activeSubModal === 'new-salutation' && (
            <div className="sub-modal-overlay" onClick={closeSubModal}>
              <div onClick={e => e.stopPropagation()}>
                <AddSalutation
                  isOpen={true}
                  onClose={closeSubModal}
                  onSuccess={(newSalutation) => {
                    fetchSalutationOptions();
                    handleChange('salutation', newSalutation);
                    closeSubModal();
                  }}
                />
              </div>
            </div>
          )}

          {activeSubModal === 'new-source' && (
            <div className="sub-modal-overlay" onClick={closeSubModal}>
              <div onClick={e => e.stopPropagation()}>
                <NewSourcePage
                  isOpen={true}
                  onClose={closeSubModal}
                  onSuccess={(newSource) => {
                    fetchSourceOptions();
                    handleChange('source', newSource);
                    closeSubModal();
                  }}
                />
              </div>
            </div>
          )}

          {activeSubModal === 'new-state' && (
            <div className="sub-modal-overlay" onClick={closeSubModal}>
              <div onClick={e => e.stopPropagation()}>
                <StateCreatePage
                  isOpen={true}
                  onClose={closeSubModal}
                  defaultCountry={formData.country}
                  onSuccess={async (newStateName) => {
                    await fetchStatesForCountry(formData.country);
                    const name = typeof newStateName === "string" ? newStateName : newStateName?.state_name;
                    if (name) handleChange("stateProvince", name);
                    closeSubModal();
                  }}
                />
              </div>
            </div>
          )}

          {activeSubModal === 'new-campaign' && (
            <div className="sub-modal-overlay" onClick={closeSubModal}>
              <div onClick={e => e.stopPropagation()}>
                <CampaignModal
                  isOpen={true}
                  onClose={closeSubModal}
                  onSubmit={async (newCampaign) => {
                    await fetchCampaignOptions();
                    const campaignName = newCampaign?.campaign_name || newCampaign?.name;
                    if (campaignName) handleChange("campaignName", campaignName);
                    closeSubModal();
                  }}
                />
              </div>
            </div>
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
                                  activeAdvSearch === "currency" ? currencyOptions :
                                    []
              }
              onSelect={(val) => {
                handleChange(activeAdvSearch, val);
                closeSubModal();
              }}
              onClose={closeSubModal}
            />
          )}
        </div>
      </div>
    </>
  );
}


