import { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import {
  X, User, Building2, Globe, Phone, Mail,
  Hash, CreditCard, Award, Briefcase, Shield,
  MapPin, Home, CheckCircle2, Zap, FileText,
  Upload, Calendar, AlertCircle, Trash2, Plus,
  Edit2, Save, Eye, Download, ChevronDown, ChevronUp
} from "lucide-react";

import NewSourcePage from "../subModals/NewSourcePage";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CountryCreateForm from "../country/CountryCreateForm";
import AddSalutation from "../subModals/AddSalutation";
import NewGenderPage from "../subModals/NewGenderPage";
import CustomerGroupModal from "../customer/CustomerGroupModal";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import CampaignModal from "../campaign/CampaignModal";
import AddressModal from "../addressList/AddressModal";
import CreateContact from "../contact/CreateContact";

import PaymentTermsTemplateModal from "../modeOfPayment/PaymentTermsTemplateModal";
import SalesStageModal from "../salesStage/SalesStageModal";
import PriceListModal from "../priceList/PriceListModal";

const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

  .customer-modal-overlay {
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 14, 30, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(5px);
  }

  .customer-modal {
    background: #f4f5fa;
    width: 100vw;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    animation: customerSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes customerSlide {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .customer-header {
    height: 68px;
    padding: 0 32px;
    border-bottom: 1px solid #e2e8f0;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 10;
  }

  .customer-header-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .customer-header-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, #099268, #0a6b50);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .customer-header-icon svg {
    width: 18px;
    height: 18px;
    stroke: #fff;
    stroke-width: 2;
  }

  .customer-title {
    font-family: 'Sora', sans-serif;
    font-size: 18px;
    font-weight: 600;
    color: #1c1b2e;
    margin: 0;
  }

  .customer-subtitle {
    font-size: 12px;
    color: #9b98b8;
    margin-left: 8px;
    font-weight: 400;
  }

  .customer-close {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    background: #f5f4fb;
    border: 1px solid #e4e2f0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 20px;
    color: #7a788e;
    transition: all 0.15s;
  }

  .customer-close:hover {
    background: #edeaf8;
    color: #1c1b2e;
    border-color: #c0bde0;
  }

  .customer-body {
    flex: 1;
    overflow-y: auto;
    overflow-x: visible;
    padding: 28px 32px;
    background: #f4f5fa;
  }

  .customer-body::-webkit-scrollbar {
    width: 6px;
  }
  .customer-body::-webkit-scrollbar-track {
    background: transparent;
  }
  .customer-body::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
  }

  .customer-card {
    background: #fff;
    border: 1px solid #e9ecf2;
    border-radius: 16px;
    overflow: visible;
    margin-bottom: 24px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
    position: relative;
  }
  .customer-card:focus-within {
    z-index: 10;
  }

  .customer-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 18px 24px;
    border-bottom: 2px solid #f1f5f9;
    background: #fefefe;
    cursor: pointer;
    user-select: none;
  }

  .customer-card-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .customer-card-number {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #099268;
    color: #fff;
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .customer-card-title {
    font-family: 'Sora', sans-serif;
    font-size: 14px;
    font-weight: 600;
    color: #0f172a;
  }

  .customer-card-badge {
    font-size: 11px;
    color: #099268;
    background: #ecfdf5;
    padding: 4px 10px;
    border-radius: 20px;
    font-weight: 600;
  }

  .customer-card-body {
    padding: 24px;
    overflow: visible;
    transition: all 0.3s ease;
  }

  .customer-card-body.collapsed {
    display: none;
  }

  .customer-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    overflow: visible;
  }

  .customer-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow: visible;
    position: relative;
  }

  .customer-group-full {
    grid-column: span 3;
  }

  .customer-group-half {
    grid-column: span 2;
  }

  .customer-label {
    font-size: 12px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .customer-label-required::after {
    content: ' *';
    color: #ef4444;
  }

  .customer-input,
  .customer-select,
  .customer-textarea {
    height: 46px;
    padding: 0 18px;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    font-size: 15px;
    font-family: 'DM Sans', sans-serif;
    color: #1e293b;
    background: #fff;
    outline: none;
    transition: all 0.2s;
    width: 100%;
  }

  .customer-textarea {
    height: auto;
    padding: 12px 18px;
    resize: vertical;
    min-height: 80px;
  }

  .customer-input:focus,
  .customer-select:focus,
  .customer-textarea:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  }

  .customer-select {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 16px center;
    padding-right: 42px;
    cursor: pointer;
  }

  .customer-checkbox-group {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 8px;
  }

  .customer-checkbox {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    padding: 8px 12px;
    background: #faf9fd;
    border-radius: 10px;
    border: 1.5px solid #e2e8f0;
    transition: all 0.15s;
  }

  .customer-checkbox:hover {
    background: #f5f4fb;
    border-color: #099268;
  }

  .customer-checkbox input {
    width: 16px;
    height: 16px;
    accent-color: #099268;
    cursor: pointer;
  }

  .customer-checkbox span {
    font-size: 13px;
    font-weight: 500;
    color: #2d2a44;
  }

  .child-table-container {
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    overflow: hidden;
  }

  .child-table {
    width: 100%;
    border-collapse: collapse;
  }

  .child-table th {
    padding: 12px 16px;
    background: #f8fafc;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid #e2e8f0;
  }

  .child-table td {
    padding: 12px 16px;
    font-size: 13px;
    color: #1c1b2e;
    border-bottom: 1px solid #f1f5f9;
  }

  .child-table tr:last-child td {
    border-bottom: none;
  }

  .child-table-actions {
    display: flex;
    gap: 8px;
  }

  .child-btn {
    padding: 4px 8px;
    border-radius: 6px;
    border: none;
    background: transparent;
    cursor: pointer;
    transition: all 0.15s;
    color: #94a3b8;
  }

  .child-btn:hover {
    background: #f1f5f9;
    color: #099268;
  }

  .child-btn-delete:hover {
    background: #fef2f2;
    color: #e11d48;
  }

  .add-row-btn {
    margin-top: 16px;
    padding: 10px 18px;
    background: #ffffff;
    border: 1.5px dashed #099268;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    color: #099268;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s ease;
  }

  .add-row-btn:hover {
    background: #ecfdf5;
    border-color: #087f5b;
    color: #087f5b;
    transform: translateY(-1px);
  }

  .customer-footer {
    padding: 18px 32px;
    border-top: 1px solid #e2e8f0;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-shrink: 0;
  }

  .customer-footer-hint {
    font-size: 14px;
    color: #64748b;
    font-weight: 500;
  }

  .customer-footer-hint span {
    color: #ef4444;
  }

  .customer-footer-actions {
    display: flex;
    gap: 14px;
  }

  .customer-btn {
    height: 46px;
    padding: 0 32px;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s;
    font-family: 'DM Sans', sans-serif;
    border: none;
  }

  .customer-btn-secondary {
    background: #fff;
    border: 1.5px solid #e2e8f0;
    color: #475569;
  }

  .customer-btn-secondary:hover {
    background: #f8fafc;
    border-color: #94a3b8;
  }

  .customer-btn-primary {
    background: #099268;
    color: #fff;
    font-family: 'Sora', sans-serif;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.25);
  }

  .customer-btn-primary:hover:not(:disabled) {
    background: #087f5b;
    transform: translateY(-1px);
  }

  .customer-btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .customer-spinner {
    width: 18px;
    height: 18px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .error-banner {
    background: #fef2f2;
    color: #991b1b;
    padding: 14px 18px;
    border-radius: 12px;
    border-left: 4px solid #ef4444;
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .searchable-wrapper {
    position: relative;
    width: 100%;
  }

  .dropdown-list {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    z-index: 10000;
    max-height: 280px;
    overflow-y: auto;
    margin-top: 4px;
  }

  .dropdown-item {
    padding: 12px 18px;
    cursor: pointer;
    font-size: 14px;
    border-bottom: 1px solid #f1f5f9;
    transition: all 0.15s;
  }

  .dropdown-item:hover {
    background: #f8fafc;
    color: #099268;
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

  @media (max-width: 1024px) {
    .customer-grid {
      grid-template-columns: 1fr 1fr;
    }
    .customer-group-full {
      grid-column: span 2;
    }
  }

  @media (max-width: 768px) {
    .customer-header {
      padding: 0 20px;
    }
    .customer-body {
      padding: 20px;
    }
    .customer-footer {
      padding: 16px 20px;
      flex-direction: column-reverse;
    }
    .customer-footer-actions {
      width: 100%;
    }
    .customer-btn {
      flex: 1;
      justify-content: center;
    }
    .customer-grid {
      grid-template-columns: 1fr;
    }
    .customer-group-full,
    .customer-group-half {
      grid-column: span 1;
    }
  }
`;

// SearchableSelect component (same as before)
function SearchableSelect({
  options = [], value, onChange, placeholder, entityName, onCreateNew,
  onAdvancedSearch, onNavigateToDetail, canNavigate = false,
  loading = false, label = "", required = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = (options || []).filter(opt =>
    opt?.toString().toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  const handleCreateNew = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(false);
    setSearchTerm("");
    if (onCreateNew) {
      onCreateNew();
    }
  };

  const handleAdvancedSearch = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(false);
    setSearchTerm("");
    if (onAdvancedSearch) {
      onAdvancedSearch();
    }
  };

  const handleSelectOption = (opt) => {
    onChange(opt);
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div className="customer-group">
      {label && <label className={`customer-label ${required ? 'customer-label-required' : ''}`}>{label}</label>}
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <div className="searchable-wrapper" style={{ flex: 1, position: 'relative' }}>
          <input
            ref={inputRef}
            type="text"
            className="customer-input"
            value={value || searchTerm || ""}
            onClick={() => !loading && setIsOpen(!isOpen)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onChange(e.target.value);
              setIsOpen(true);
            }}
            placeholder={loading ? `Loading...` : placeholder}
            disabled={loading}
          />

          {isOpen && !loading && (
            <div
              ref={dropdownRef}
              className="dropdown-list"
              style={{
                zIndex: 2000,
                maxHeight: '300px',
                overflowY: 'auto'
              }}
            >
              <input
                type="text"
                className="customer-input"
                style={{ margin: "8px", width: "calc(100% - 16px)", height: "40px", fontSize: "14px" }}
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
              <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {filteredOptions.length > 0 ? (
                  filteredOptions.slice(0, 20).map(opt => (
                    <div
                      key={opt}
                      className="dropdown-item"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectOption(opt);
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
              </div>
              <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600, cursor: "pointer" }}
                onMouseDown={handleCreateNew}
              >
                + Create New {entityName}
              </div>
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600, cursor: "pointer" }}
                onMouseDown={handleAdvancedSearch}
              >
                🔍 Advanced Search
              </div>
            </div>
          )}
        </div>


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

  return (
    <div className="sub-modal-overlay" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "white", borderRadius: 20, width: 600,
        maxWidth: "90vw", maxHeight: "80vh", overflow: "hidden",
        display: "flex", flexDirection: "column",
        boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
      }}>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "20px 24px", borderBottom: "1px solid #e2e8f0"
        }}>
          <h4 style={{ margin: 0, fontFamily: "Sora, sans-serif", fontSize: 18, fontWeight: 600 }}>
            Advanced Search — {title}
          </h4>
          <button onClick={onClose} style={{
            background: "none", border: "none",
            fontSize: 24, cursor: "pointer", color: "#64748b"
          }}>×</button>
        </div>
        <div style={{ padding: 24, flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{
              fontSize: 12, fontWeight: 600, color: "#475569",
              textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8
            }}>
              Search Pattern (use % for wildcard)
            </label>
            <input
              autoFocus
              type="text"
              className="customer-input"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="Examples: Tech%, %Corp, %Solutions%"
            />
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>
              Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
            </div>
          </div>
          <div style={{
            flex: 1, overflowY: "auto", border: "1px solid #e2e8f0",
            borderRadius: 12, marginBottom: 16
          }}>
            {filtered.length > 0 ? filtered.map(opt => (
              <div key={opt} onClick={() => { onSelect(opt); onClose(); }}
                style={{
                  padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                  fontSize: 14, transition: "background 0.15s"
                }}
                onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                onMouseLeave={e => e.currentTarget.style.background = "white"}
              >
                {opt}
              </div>
            )) : (
              <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>
                No results found
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button onClick={onClose} className="add-form-btn add-form-btn-secondary">Cancel</button>
            <button onClick={onClose} className="add-form-btn add-form-btn-primary">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Section component for collapsible sections
function CollapsibleSection({ number, title, badge, children, defaultExpanded = true }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="customer-card">
      <div className="customer-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="customer-card-header-left">
          <div className="customer-card-number">{number}</div>
          <div className="customer-card-title">{title}</div>
          {badge && <span className="customer-card-badge">{badge}</span>}
        </div>
        {expanded ? <ChevronUp size={18} color="#64748b" /> : <ChevronDown size={18} color="#64748b" />}
      </div>
      <div className={`customer-card-body ${expanded ? '' : 'collapsed'}`}>
        {children}
      </div>
    </div>
  );
}

export default function CustomerModal({ isOpen = true, onClose, onSuccess, initialData, editingCustomer, isPage = false }) {
  const navigate = useNavigate();
  const location = useLocation();

  let prefillData = null;
  const prefillStr = sessionStorage.getItem('customerPrefillData');
  if (prefillStr && !editingCustomer) {
    try { prefillData = JSON.parse(prefillStr); } catch (e) { }
  }

  const initState = editingCustomer || initialData || location.state || prefillData || {};

  // Initialize URL Search Params for Modal State Management
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSubModal = searchParams.get('modal');
  const activeAdvSearch = searchParams.get('adv_search');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // State for showing inline add forms
  const [showAddContact, setShowAddContact] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [showAddDocument, setShowAddDocument] = useState(false);
  const [showAddBankAccount, setShowAddBankAccount] = useState(false);

  // Editing states for inline child tables
  const [editingContactIndex, setEditingContactIndex] = useState(null);
  const [editingContact, setEditingContact] = useState(null);

  const [editingAddressIndex, setEditingAddressIndex] = useState(null);
  const [editingAddress, setEditingAddress] = useState(null);

  const [editingBankIndex, setEditingBankIndex] = useState(null);
  const [editingBank, setEditingBank] = useState(null);

  const [editingDocIndex, setEditingDocIndex] = useState(null);
  const [editingDoc, setEditingDoc] = useState(null);
  const [genderIdMap, setGenderIdMap] = useState({});

  const [linkedContactsData, setLinkedContactsData] = useState([]);
  const [linkedAddressesData, setLinkedAddressesData] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(false);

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
    // Using replace: true cleans the URL without leaving a broken forward-button path
    setSearchParams(newParams, { replace: true });
  };

  const handleMainClose = () => {
    // Wipe any saved state so it doesn't accidentally restore later
    sessionStorage.removeItem('customerModalFormData');
    sessionStorage.removeItem('customerModalIsOpen');
    sessionStorage.removeItem('navigatingFromCustomerModal');

    closeSubModal();
    if (typeof onClose === 'function') {
      onClose();
    } else {
      window.history.back();
    }
  };

  // Store full data objects for navigation
  const [territoriesData, setTerritoriesData] = useState([]);
  const [salutationsData, setSalutationsData] = useState([]);
  const [gendersData, setGendersData] = useState([]);
  const [countriesData, setCountriesData] = useState([]);
  const [currenciesData, setCurrenciesData] = useState([]);
  const [sourcesData, setSourcesData] = useState([]);
  const [campaignsData, setCampaignsData] = useState([]);
  const [salesStagesData, setSalesStagesData] = useState([]);
  const [customerGroupsData, setCustomerGroupsData] = useState([]);
  const [taxCategoriesData, setTaxCategoriesData] = useState([]);
  const [priceListsData, setPriceListsData] = useState([]);
  const [paymentTermsTemplatesData, setPaymentTermsTemplatesData] = useState([]);
  const [salesPersonsData, setSalesPersonsData] = useState([]);

  // Main Form Data
  const [formData, setFormData] = useState({
    customer_name: initState.customer_name || "",
    customer_type: initState.customer_type || "Individual",
    customer_group: initState.customer_group || "",
    territory: initState.territory || "",
    salutation: initState.salutation || "",
    gender: initState.gender || "",
    customer_since: new Date().toISOString().split('T')[0],
    mobile_no: initState.mobile_no || "",
    email_id: initState.email_id || "",
    phone_no: initState.phone_no || "",
    whatsapp_no: initState.whatsapp_no || "",
    website: initState.website || "",
    addresses: initState.addresses || [],
    contacts: [],
    tax_registration_no: "",
    tax_category: "",
    trade_license_no: "",
    trade_license_expiry: "",
    currency: initState.default_currency || initState.currency || "",
    credit_limit: "",
    payment_terms_template: "",
    price_list: "",
    auto_create_price_list: true,
    is_tax_payer: true,
    lead_source: initState.lead_source || "",
    sales_person: initState.sales_person || "",
    account_manager: "",
    campaign: initState.campaign || "",
    sales_stage: initState.sales_stage || "",
    customer_category: "",
    annual_revenue: initState.annual_revenue || "",
    employee_count: initState.employee_count || "",
    loyalty_program: "",
    loyalty_tier: "",
    primary_contact_id: null,
    primary_contact_name: "",
    primary_contact_number: initState.primary_contact_number || "",
    primary_address_id: initState.primary_address_id || null,
    primary_address_text: initState.primary_address_text || "",
    documents: [],
    bank_accounts: [],
    disabled: false,
    is_frozen: false,
    is_internal_customer: false,
    freeze_reason: "",
    notes: initState.notes || "",
    status: ""
  });

  // Dropdown Options
  const [meta, setMeta] = useState({
    customer_groups: [],
    territories: [],
    customer_types: [],
    salutations: [],
    tax_categories: [],
    price_lists: [],
    payment_terms_templates: [],
    loyalty_programs: [],
    countries: [],
    lead_sources: [],
    sales_stages: [],
    customer_categories: [],
    document_types: [],
    currencies: [],
    genders: [],
    campaigns: []
  });

  // Temporary states for child table additions
  const [newAddress, setNewAddress] = useState({
    address_type: "Billing",
    building_name: "",
    street: "",
    area: "",
    city: "",
    state: "",
    country: "India",
    postal_code: "",
    is_primary_address: false,
    is_billing_address: false,
    is_shipping_address: false
  });

  const [newContact, setNewContact] = useState({
    salutation: "",
    first_name: "",
    last_name: "",
    designation: "",
    department: "",
    email_id: "",
    mobile_no: "",
    phone_no: "",
    is_primary_contact: false,
    is_billing_contact: false,
    is_technical_contact: false
  });

  const [newDocument, setNewDocument] = useState({
    document_type: "",
    document_number: "",
    issuing_authority: "",
    issue_date: "",
    expiry_date: "",
    attachment: null,
    verification_status: "Pending"
  });

  const [newBankAccount, setNewBankAccount] = useState({
    bank_name: "",
    branch_name: "",
    account_name: "",
    account_number: "",
    iban: "",
    swift_code: "",
    currency: "",
    is_primary_account: false
  });

  // Save modal state for external navigation (used for Campaigns)
  const saveModalState = () => {
    sessionStorage.setItem('customerModalFormData', JSON.stringify(formData));
    sessionStorage.setItem('customerModalIsOpen', 'true');
    sessionStorage.setItem('navigatingFromCustomerModal', 'true');
  };

  // Fetch functions
  const fetchTerritories = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTerritoriesData(data);
        return data.map(t => t.territory_name);
      }
    } catch (err) {
      console.error("Failed to fetch territories:", err);
    }
    return ["All Territories", "North", "South", "East", "West", "International"];
  };

  // Fetch linked contacts
  const fetchLinkedContacts = async (token) => {
    setLoadingContacts(true);
    try {
      const response = await fetch(`${API_BASE_URL}/contacts`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        // Access the nested 'data' array
        setLinkedContactsData(result.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch contacts:", err);
    } finally {
      setLoadingContacts(false);
    }
  };

  const fetchLinkedAddresses = async (token) => {
    setLoadingAddresses(true);
    try {
      // If you are editing a customer, you likely have the customer code/name
      // Let's assume you have a way to know the 'customer_code' 
      // If you are creating a NEW customer, you might just want to see ALL addresses 
      // or address templates available for selection.

      // For now, try fetching with no filters to get all available addresses:
      const response = await fetch(`${API_BASE_URL}/addresses/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        // Debug: see exactly what you get
        console.log("DEBUG: Addresses data received:", data);

        // If your API returns just the list, use data.
        // If it returns a paginated structure { data: [...] }, use data.data
        let addresses = Array.isArray(data) ? data : (data.data || []);
        if (initialData?.addresses?.length) {
          addresses = [...addresses, ...initialData.addresses];
        }
        setLinkedAddressesData(addresses);
      }
    } catch (err) {
      console.error("Failed to fetch addresses:", err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const fetchPriceLists = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPriceListsData(data);
        return data.map(pl => pl.price_list_name);
      }
    } catch (err) {
      console.error("Failed to fetch price lists:", err);
    }
    return ["Standard", "Wholesale", "Retail", "Premium", "Export"];
  };



  const fetchPaymentTermsTemplates = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/payment-terms-templates?is_active=true`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPaymentTermsTemplatesData(data);
        return data.map(t => t.template_name);
      }
    } catch (err) {
      console.error("Failed to fetch payment terms templates:", err);
    }
    return [];
  };

  const fetchTaxCategories = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTaxCategoriesData(data);
        return data.map(tc => tc.title);
      }
    } catch (err) {
      console.error("Failed to fetch tax categories:", err);
    }
    return ["GST 5%", "GST 12%", "GST 18%", "GST 28%", "VAT 5%", "VAT 13%", "Income Tax", "Service Tax", "None"];
  };

  const fetchSalutations = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/salutations/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalutationsData(data);
        return data.map(s => s.name);
      }
    } catch (err) {
      console.error("Failed to fetch salutations:", err);
    }
    return ["Mr", "Mrs", "Ms", "Dr", "Prof", "Master", "Miss"];
  };

  const fetchGenders = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/genders/details`, { // Use the 'details' endpoint
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        // Store the full objects
        setGendersData(data);
        // Create the map
        const idMap = {};
        data.forEach(g => { idMap[g.name] = g.id; });
        setGenderIdMap(idMap);
        return data.map(g => g.name);
      }
    } catch (err) {
      console.error("Failed to fetch genders:", err);
    }
    return [];
  };

  const fetchCountries = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCountriesData(data);
        return data.map(c => c.country_name);
      }
    } catch (err) {
      console.error("Failed to fetch countries:", err);
    }
    return ["India", "United Arab Emirates", "United States", "United Kingdom", "Canada", "Australia", "Germany", "France", "Japan", "Singapore"];
  };

  const fetchCurrencies = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCurrenciesData(data);
        return data.map(c => c.currency_name);
      }
    } catch (err) {
      console.error("Failed to fetch currencies:", err);
    }
    return ["INR", "USD", "EUR", "GBP", "AED", "SAR"];
  };

  const fetchSources = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/sources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSourcesData(data);
        return data;
      }
    } catch (err) {
      console.error("Failed to fetch sources:", err);
    }
    return ["Website", "Referral", "Walk-in", "Phone Call", "Email", "Social Media", "Campaign", "Exhibition"];
  };

  const fetchCampaigns = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCampaignsData(data);
        return data.map(c => c.campaign_name);
      }
    } catch (err) {
      console.error("Failed to fetch campaigns:", err);
    }
    return [];
  };

  const fetchSalesStages = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/sales-stages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalesStagesData(data);
        return data.map(s => s.name);
      }
    } catch (err) {
      console.error("Failed to fetch sales stages:", err);
    }
    return ["Lead", "Prospect", "Negotiation", "Converted", "Lost"];
  };

  const fetchCustomerGroups = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/customer-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCustomerGroupsData(data);
        return data.map(g => g.group_name);
      }
    } catch (err) {
      console.error("Failed to fetch customer groups:", err);
    }
    return ["Premium", "Regular", "Wholesale", "Government", "International"];
  };

  // Refresh functions
  const refreshSalutations = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/salutations/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSalutationsData(data);
        setMeta(prev => ({ ...prev, salutations: data.map(s => s.name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshTaxCategories = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTaxCategoriesData(data);
        setMeta(prev => ({ ...prev, tax_categories: data.map(tc => tc.title) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshGenders = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/genders`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setGendersData(data);
        setMeta(prev => ({ ...prev, genders: data }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshSources = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/sources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSourcesData(data);
        setMeta(prev => ({ ...prev, lead_sources: data }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshTerritories = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTerritoriesData(data);
        setMeta(prev => ({ ...prev, territories: data.map(t => t.territory_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshCurrencies = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrenciesData(data);
        setMeta(prev => ({ ...prev, currencies: data.map(c => c.currency_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshSalesStages = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/sales-stages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSalesStagesData(data);
        setMeta(prev => ({ ...prev, sales_stages: data.map(s => s.name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshCampaigns = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCampaignsData(data);
        setMeta(prev => ({ ...prev, campaigns: data.map(c => c.campaign_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshPriceLists = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPriceListsData(data);
        setMeta(prev => ({ ...prev, price_lists: data.map(pl => pl.price_list_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshCountries = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCountriesData(data);
        setMeta(prev => ({ ...prev, countries: data.map(c => c.country_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshPaymentTermsTemplates = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/payment-terms-templates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPaymentTermsTemplatesData(data);
        setMeta(prev => ({ ...prev, payment_terms_templates: data.map(t => t.template_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const refreshCustomerGroups = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/customer-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomerGroupsData(data);
        setMeta(prev => ({ ...prev, customer_groups: data.map(g => g.group_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const fetchSalesPersons = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/sales-persons/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalesPersonsData(data);
        return data.map(sp => sp.sales_person_name);
      }
    } catch (err) {
      console.error("Failed to fetch sales persons:", err);
    }
    return [];
  };

  const refreshSalesPersons = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/sales-persons/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSalesPersonsData(data);
        setMeta(prev => ({ ...prev, sales_persons: data.map(sp => sp.sales_person_name) }));
      }
    } catch (err) { console.error(err); }
  };

  const fetchMeta = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');

      const [
        territories,
        salutations,
        genders,
        countries,
        currencies,
        sources,
        campaigns,
        salesStages,
        customerGroups,
        taxCategories,
        priceLists,
        paymentTermsTemplates,
        salesPersons
      ] = await Promise.all([
        fetchTerritories(token),
        fetchSalutations(token),
        fetchGenders(token),
        fetchCountries(token),
        fetchCurrencies(token),
        fetchSources(token),
        fetchCampaigns(token),
        fetchSalesStages(token),
        fetchCustomerGroups(token),
        fetchTaxCategories(token),
        fetchPriceLists(token),
        fetchPaymentTermsTemplates(token),
        fetchSalesPersons(token)
      ]);

      const res = await fetch(`${API_BASE_URL}/customers/meta`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      let metaData = {};
      if (res.ok) {
        metaData = await res.json();
      }

      setMeta({
        territories: territories,
        salutations: salutations,
        genders: genders,
        countries: countries,
        currencies: currencies,
        lead_sources: sources,
        campaigns: campaigns,
        sales_stages: salesStages,
        customer_groups: customerGroups,
        tax_categories: taxCategories,
        price_lists: priceLists,
        payment_terms_templates: paymentTermsTemplates,
        sales_persons: salesPersons,
        customer_types: metaData.customer_types || [],
        loyalty_programs: metaData.loyalty_programs || [],
        customer_categories: metaData.customer_categories || [],
        document_types: metaData.document_types || []
      });

    } catch (err) {
      console.error("Failed to fetch meta data:", err);
      setError("Error loading form data. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  const loadCustomerData = () => {
    if (editingCustomer) {
      setFormData({
        ...formData,
        customer_name: editingCustomer.customer_name || "",
        customer_type: editingCustomer.customer_type || "Individual",
        customer_group: editingCustomer.customer_group || "",
        territory: editingCustomer.territory || "All Territories",
        salutation: editingCustomer.salutation || "",
        gender: editingCustomer.gender || "",
        customer_since: editingCustomer.customer_since?.split('T')[0] || new Date().toISOString().split('T')[0],
        mobile_no: editingCustomer.mobile_no || "",
        email_id: editingCustomer.email_id || "",
        phone_no: editingCustomer.phone_no || "",
        whatsapp_no: editingCustomer.whatsapp_no || "",
        website: editingCustomer.website || "",
        tax_registration_no: editingCustomer.tax_registration_no || "",
        tax_category: editingCustomer.tax_category || "",
        trade_license_no: editingCustomer.trade_license_no || "",
        trade_license_expiry: editingCustomer.trade_license_expiry || "",
        currency: editingCustomer.currency || "",
        credit_limit: editingCustomer.credit_limit || "",
        payment_terms_template: editingCustomer.payment_terms_template || "",
        price_list: editingCustomer.price_list || "Standard",
        is_tax_payer: editingCustomer.is_tax_payer !== false,
        lead_source: editingCustomer.lead_source || "",
        sales_person: editingCustomer.sales_person || "",
        account_manager: editingCustomer.account_manager || "",
        campaign: editingCustomer.campaign || "",
        sales_stage: editingCustomer.sales_stage || "",
        customer_category: editingCustomer.customer_category || "",
        annual_revenue: editingCustomer.annual_revenue || "",
        employee_count: editingCustomer.employee_count || "",
        loyalty_program: editingCustomer.loyalty_program || "",
        loyalty_tier: editingCustomer.loyalty_tier || "",
        disabled: editingCustomer.disabled || false,
        is_frozen: editingCustomer.is_frozen || false,
        is_internal_customer: editingCustomer.is_internal_customer || false,
        freeze_reason: editingCustomer.freeze_reason || "",
        notes: editingCustomer.notes || "",
        status: editingCustomer.status || "Draft",
        addresses: editingCustomer.addresses || [],
        contacts: editingCustomer.contacts || [],
        documents: editingCustomer.documents || [],
        bank_accounts: editingCustomer.bank_accounts || []
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      const token = localStorage.getItem('access_token');
      const navigatingBack = sessionStorage.getItem('navigatingFromCustomerModal') === 'true';
      const savedFormData = sessionStorage.getItem('customerModalFormData');

      if (navigatingBack && savedFormData) {
        try {
          const parsedData = JSON.parse(savedFormData);

          // NEW LOGIC: Check if CreateContact passed a new ID back to us
          const newContactId = sessionStorage.getItem('newlyCreatedContactId');
          if (newContactId) {
            parsedData.primary_contact_id = parseInt(newContactId, 10);
            sessionStorage.removeItem('newlyCreatedContactId'); // Clean up
          }

          setFormData(parsedData);
          sessionStorage.removeItem('navigatingFromCustomerModal');
          sessionStorage.removeItem('customerModalFormData');
          // Leave 'customerModalIsOpen' alone so the modal stays open!
        } catch (err) {
          console.error("Error restoring form data:", err);
        }
      } else {
        fetchMeta();
        if (editingCustomer) {
          loadCustomerData();
        }
        // Clean up prefill data so it doesn't pollute normal customer creations later
        sessionStorage.removeItem('customerPrefillData');
      }

      // Always fetch fresh contacts/addresses when modal opens or returns
      fetchLinkedContacts(token);
      fetchLinkedAddresses(token);
    }
  }, [isOpen, editingCustomer]);

  // Clear modal session storage on page refresh or tab close
  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.removeItem('customerModalFormData');
      sessionStorage.removeItem('customerModalIsOpen');
      sessionStorage.removeItem('navigatingFromCustomerModal');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDocumentFileChange = (file) => {
    if (!file) return;

    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (!allowed.includes(file.type)) {
      setError("Only PDF, JPG, and PNG files are allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be under 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setNewDocument(prev => ({
        ...prev,
        attachment: {
          name: file.name,
          size: file.size,
          type: file.type,
          base64: ev.target.result
        }
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddAddress = () => {
    if (newAddress.building_name || newAddress.street) {
      setFormData(prev => ({
        ...prev,
        addresses: [...prev.addresses, { ...newAddress, id: Date.now().toString() }]
      }));
      setNewAddress({
        address_type: "Billing",
        building_name: "",
        street: "",
        area: "",
        city: "",
        state: "",
        country: "India",
        postal_code: "",
        is_primary_address: false,
        is_billing_address: false,
        is_shipping_address: false
      });
      setShowAddAddress(false);
    } else {
      setError("Please fill in at least building name or street");
    }
  };

  const removeAddress = (index) => {
    setFormData(prev => ({
      ...prev,
      addresses: prev.addresses.filter((_, i) => i !== index)
    }));
  };

  const handleUpdateContact = () => {
    if (editingContactIndex !== null && editingContact) {
      const updatedContacts = [...formData.contacts];
      updatedContacts[editingContactIndex] = { ...editingContact, id: Date.now().toString() };
      setFormData(prev => ({ ...prev, contacts: updatedContacts }));
      setEditingContactIndex(null);
      setEditingContact(null);
    }
  };

  const handleUpdateAddress = () => {
    if (editingAddressIndex !== null && editingAddress) {
      const updatedAddresses = [...formData.addresses];
      updatedAddresses[editingAddressIndex] = { ...editingAddress, id: Date.now().toString() };
      setFormData(prev => ({ ...prev, addresses: updatedAddresses }));
      setEditingAddressIndex(null);
      setEditingAddress(null);
    }
  };

  const handleUpdateBank = () => {
    if (editingBankIndex !== null && editingBank) {
      if (!editingBank.bank_name || !editingBank.account_number) {
        setError("Bank name and account number are required");
        return;
      }
      const updatedBanks = [...formData.bank_accounts];
      updatedBanks[editingBankIndex] = { ...editingBank, id: Date.now().toString() };
      setFormData(prev => ({ ...prev, bank_accounts: updatedBanks }));
      setEditingBankIndex(null);
      setEditingBank(null);
    }
  };

  const handleUpdateDoc = () => {
    if (editingDocIndex !== null && editingDoc) {
      if (!editingDoc.document_type) {
        setError("Document type is required");
        return;
      }
      const updatedDocs = [...formData.documents];
      updatedDocs[editingDocIndex] = { ...editingDoc, id: Date.now().toString() };
      setFormData(prev => ({ ...prev, documents: updatedDocs }));
      setEditingDocIndex(null);
      setEditingDoc(null);
    }
  };

  const handleAddContact = () => {
    if (newContact.first_name) {
      // Clear any editing state first
      setEditingContactIndex(null);
      setEditingContact(null);

      setFormData(prev => ({
        ...prev,
        contacts: [...prev.contacts, { ...newContact, id: Date.now().toString() }]
      }));
      setNewContact({
        salutation: "",
        first_name: "",
        last_name: "",
        designation: "",
        department: "",
        email_id: "",
        mobile_no: "",
        phone_no: "",
        is_primary_contact: false,
        is_billing_contact: false,
        is_technical_contact: false
      });
      setShowAddContact(false);
    } else {
      setError("First name is required for contact person");
    }
  };

  const removeContact = (index) => {
    setFormData(prev => ({
      ...prev,
      contacts: prev.contacts.filter((_, i) => i !== index)
    }));
  };

  const handleAddDocument = () => {
    if (!newDocument.document_type) {
      setError("Document type is required");
      return;
    }
    setFormData(prev => ({
      ...prev,
      documents: [...prev.documents, { ...newDocument, id: Date.now().toString() }]
    }));
    setNewDocument({
      document_type: "",
      document_number: "",
      issuing_authority: "",
      issue_date: "",
      expiry_date: "",
      attachment: null,
      verification_status: "Pending"
    });
    setShowAddDocument(false);
  };

  const removeDocument = (index) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index)
    }));
  };

  const handleAddBankAccount = () => {
    if (newBankAccount.bank_name && newBankAccount.account_number) {
      setFormData(prev => ({
        ...prev,
        bank_accounts: [...prev.bank_accounts, { ...newBankAccount, id: Date.now().toString() }]
      }));
      setNewBankAccount({
        bank_name: "",
        branch_name: "",
        account_name: "",
        account_number: "",
        iban: "",
        swift_code: "",
        currency: "",
        is_primary_account: false
      });
      setShowAddBankAccount(false);
    } else {
      setError("Bank name and account number are required");
    }
  };

  const removeBankAccount = (index) => {
    setFormData(prev => ({
      ...prev,
      bank_accounts: prev.bank_accounts.filter((_, i) => i !== index)
    }));
  };

  useEffect(() => {
    const modalAction = sessionStorage.getItem('modalAction');
    const editingData = sessionStorage.getItem('editingData');
    const editingIdx = sessionStorage.getItem('editingIndex');

    if (!isOpen || !modalAction) return;

    if (modalAction.startsWith('edit_') && editingData) {
      const item = JSON.parse(editingData);
      const index = parseInt(editingIdx);

      if (modalAction.includes('contact')) {
        setEditingContactIndex(index);
        setEditingContact(item);
      }

      if (modalAction.includes('address')) {
        setEditingAddressIndex(index);
        setEditingAddress(item);
      }

      if (modalAction.includes('document')) {
        setEditingDocIndex(index);
        setEditingDoc(item);
      }

      if (modalAction.includes('bank')) {
        setEditingBankIndex(index);
        setEditingBank(item);
      }
    }

    setTimeout(() => {
      sessionStorage.removeItem('modalAction');
      sessionStorage.removeItem('editingData');
      sessionStorage.removeItem('editingIndex');
    }, 500);
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!formData.customer_name.trim()) {
      setError("Customer name is required");
      return;
    }

    if (!formData.customer_type || formData.customer_type === "") {
      setError("Customer type is required");
      return;
    }

    if (!formData.customer_group || formData.customer_group === "") {
      setError("Please select a specific Customer Group");
      return;
    }

    if (!formData.territory || formData.territory === "All Territories") {
      setError("Please select a specific Territory");
      return;
    }

    if (!formData.currency || formData.currency.trim() === "") {
      setError("Please select a Currency");
      return;
    }







    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem('access_token');
      const url = editingCustomer
        ? `${API_BASE_URL}/customers/${editingCustomer.id}`
        : `${API_BASE_URL}/customers`;
      const method = editingCustomer ? "PUT" : "POST";

      let submitAddresses = [...(formData.addresses || [])];
      if (formData.primary_address_id) {
        const addr = linkedAddressesData.find(a => a.id === formData.primary_address_id);
        if (addr) {
          submitAddresses = submitAddresses.filter(a => a.id !== addr.id);
          submitAddresses.push({ ...addr, is_primary_address: true });
        }
      }

      let submitContacts = [...(formData.contacts || [])];
      if (formData.primary_contact_id) {
        const contact = linkedContactsData.find(c => c.id === formData.primary_contact_id);
        if (contact) {
          submitContacts = submitContacts.filter(c => c.id !== contact.id);
          submitContacts.push({ ...contact, is_primary_contact: true });
        }
      }

      const submitData = {
        ...formData,
        credit_limit: formData.credit_limit ? parseFloat(formData.credit_limit) : null,
        annual_revenue: formData.annual_revenue ? parseFloat(formData.annual_revenue) : null,
        employee_count: formData.employee_count ? parseInt(formData.employee_count) : null,
        trade_license_expiry: formData.trade_license_expiry || null,
        primary_contact_id: formData.primary_contact_id,
        primary_address_id: formData.primary_address_id,
        addresses: submitAddresses,
        contacts: submitContacts,
        documents: formData.documents.map(doc => ({
          ...doc,
          document_number: doc.document_number || null,
          issue_date: doc.issue_date || null,
          expiry_date: doc.expiry_date || null,
          attachment: doc.attachment?.base64 || doc.attachment || null,
          attachment_name: doc.attachment?.name || doc.attachment_name || null,
          attachment_size: doc.attachment?.size || doc.attachment_size || null,
        })),
      };

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });

      if (response.ok) {
        const resData = await response.json();
        if (onSuccess) onSuccess(resData);

        if (typeof onClose === 'function') {
          handleMainClose();
        } else {
          // If used as a full page, redirect to the newly created customer's detail screen
          sessionStorage.removeItem('customerModalFormData');
          sessionStorage.removeItem('customerModalIsOpen');
          sessionStorage.removeItem('navigatingFromCustomerModal');
          if (location.state?.returnUrl) {
            navigate(location.state.returnUrl, { replace: true, state: { newCustomer: resData.customer_name || resData.name } });
          } else {
            navigate(`/customers/${resData.id}`, { replace: true });
          }
        }
      } else {
        const errorData = await response.json();
        if (errorData.detail) {
          if (Array.isArray(errorData.detail)) {
            const errorMessages = errorData.detail.map(err =>
              `${err.loc.join('.')}: ${err.msg}`
            ).join(', ');
            setError(errorMessages);
          } else {
            setError(errorData.detail);
          }
        } else {
          setError("Failed to save customer");
        }
      }
    } catch (err) {
      console.error("Save error:", err);
      setError("Error saving customer: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const addFormStyles = `
  .add-form {
    margin-top: 16px;
    padding: 20px;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
  }
  .add-form-title {
    font-size: 14px;
    font-weight: 700;
    color: #099268;
    margin-bottom: 16px;
    font-family: 'Sora', sans-serif;
  }
  .add-form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
    margin-bottom: 20px;
  }
  .add-form-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }
  .add-form-btn {
    padding: 10px 20px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    transition: all 0.2s ease;
    font-family: 'DM Sans', sans-serif;
  }
  .add-form-btn-primary {
    background: #099268;
    color: white;
  }
  .add-form-btn-primary:hover {
    background: #087f5b;
    transform: translateY(-1px);
  }
  .add-form-btn-secondary {
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    color: #475569;
  }
  .add-form-btn-secondary:hover {
    background: #f8fafc;
    border-color: #94a3b8;
  }
  @media (max-width: 768px) {
    .add-form-grid {
      grid-template-columns: 1fr;
    }
  }
`;

  const pageContainerStyle = isPage ? {
    padding: "20px",
    background: "#f8fafc",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start"
  } : {};

  const pageContentStyle = isPage ? {
    background: "#fff",
    width: "100%",
    maxWidth: "1200px",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    overflow: "visible"
  } : {};

  return (
    <>
      <style>{modalCss}</style>
      <style>{addFormStyles}</style>
      <div
        className={isPage ? "" : "customer-modal-overlay"}
        style={pageContainerStyle}
        onClick={isPage ? undefined : handleMainClose}
      >
        <div
          className={isPage ? "" : "customer-modal"}
          style={pageContentStyle}
          onClick={isPage ? undefined : e => e.stopPropagation()}
        >
          <div className="customer-header">
            <div className="customer-header-left">
              <div className="customer-header-icon">
                <Building2 size={18} />
              </div>
              <h2 className="customer-title">
                {editingCustomer ? "Edit Customer" : "Create New Customer"}
                <span className="customer-subtitle">· Complete customer profile</span>
              </h2>
            </div>
            <button className="customer-close" onClick={handleMainClose}>×</button>
          </div>

          <div className="customer-body">
            {error && (
              <div className="error-banner">
                <AlertCircle size={18} color="#e74c3c" />
                <div style={{ fontSize: '13px', color: '#b02020', flex: 1 }}>
                  {typeof error === 'string' ? error : JSON.stringify(error)}
                </div>
                <button onClick={() => setError('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>×</button>
              </div>
            )}

            {/* Section 1: Organization Information */}
            <CollapsibleSection number="1" title="Organization Information" defaultExpanded={true}>
              <div className="customer-grid">
                <div className="customer-group customer-group-full">
                  <label className="customer-label customer-label-required">
                    {formData.customer_type === 'Company' ? 'Organization Name' : 'Customer Name'}
                  </label>
                  <input
                    type="text"
                    className="customer-input"
                    value={formData.customer_name}
                    onChange={e => handleChange("customer_name", e.target.value)}
                    placeholder="Enter customer/organization name"
                    autoFocus
                  />
                </div>

                <div className="customer-group">
                  <label className="customer-label customer-label-required">Customer Type</label>
                  <select
                    className="customer-select"
                    value={formData.customer_type}
                    onChange={(e) => handleChange("customer_type", e.target.value)}
                  >
                    <option value="Individual">Individual</option>
                    <option value="Company">Company</option>
                    <option value="Partnership">Partnership</option>
                  </select>
                </div>

                <SearchableSelect
                  options={meta.customer_groups}
                  value={formData.customer_group}
                  onChange={(val) => handleChange("customer_group", val)}
                  placeholder="Select customer group..."
                  entityName="Customer Group"
                  onCreateNew={() => openSubModal('new-customer-group')}
                  onAdvancedSearch={() => openAdvSearch("customer_group")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.customer_group && customerGroupsData.length > 0) {
                      const found = customerGroupsData.find(g => g.group_name === formData.customer_group);
                      if (found?.id) {
                        saveModalState();
                        navigate(`/customer-groups/${found.id}`);
                      }
                    }
                  }}
                  label="Customer Group"
                  required={true}
                />

                <SearchableSelect
                  options={meta.territories}
                  value={formData.territory}
                  onChange={(val) => handleChange("territory", val)}
                  placeholder="Select territory..."
                  entityName="Territory"
                  onCreateNew={() => openSubModal('new-territory')}
                  onAdvancedSearch={() => openAdvSearch("territory")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.territory && territoriesData.length > 0) {
                      const found = territoriesData.find(t => t.territory_name === formData.territory);
                      if (found?.id) {
                        saveModalState();
                        navigate(`/territories/${found.id}`);
                      }
                    }
                  }}
                  label="Territory"
                  required={true}
                />

                <div className="customer-group">
                  <label className="customer-label">Customer Since</label>
                  <input
                    type="date"
                    className="customer-input"
                    value={formData.customer_since}
                    onChange={e => handleChange("customer_since", e.target.value)}
                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                  />
                </div>
              </div>
            </CollapsibleSection>

            {/* Section 2: Contact Details */}
            <CollapsibleSection number="2" title="Address" defaultExpanded={true}>
              <div style={{ marginBottom: '16px' }}>
                <p style={{ fontSize: '14px', color: '#475569', marginBottom: '16px' }}>
                  Select, to make the customer searchable with these fields
                </p>
              </div>

              <div className="customer-grid">
                {/* Customer Primary Address - Linked Doctype */}
                <div className="customer-group">
                  <label className="customer-label">Customer Primary Address</label>
                  <SearchableSelect
                    options={linkedAddressesData.map(a =>
                      `${a.address_type}: ${a.building_name || ''} ${a.street || ''}, ${a.city || ''}`
                    )}
                    // FIX: Ensure the value exactly matches the generated option format
                    value={formData.primary_address_id ?
                      (() => {
                        const a = linkedAddressesData.find(a => a.id === formData.primary_address_id);
                        return a ? `${a.address_type}: ${a.building_name || ''} ${a.street || ''}, ${a.city || ''}` : "";
                      })() : ""}
                    onChange={(val) => {
                      // FIX: Match the exact string to avoid splitting errors
                      const address = linkedAddressesData.find(a =>
                        `${a.address_type}: ${a.building_name || ''} ${a.street || ''}, ${a.city || ''}` === val
                      );
                      if (address) {
                        handleChange("primary_address_id", address.id);
                        handleChange("primary_address_text", `${address.building_name || ''} ${address.street || ''}`);
                      }
                    }}
                    placeholder="Select address..."
                    entityName="Address"
                    onCreateNew={() => openSubModal('new-address')}
                    onAdvancedSearch={() => openAdvSearch("address")}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      if (formData.primary_address_id) {
                        // FIX: Added saveModalState before navigating
                        saveModalState();
                        navigate(`/addresses/${formData.primary_address_id}`);
                      }
                    }}
                    loading={loadingAddresses}
                  />
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                    Reselect, if the chosen address is edited after save
                  </div>
                </div>
              </div>
            </CollapsibleSection>

            {/* Section 3: Contact */}
            <CollapsibleSection number="3" title="Contact" defaultExpanded={true}>
              <div className="customer-grid">

                {/* Customer Primary Contact - Linked Doctype */}
                <div className="customer-group">
                  <label className="customer-label">Customer Primary Contact</label>
                  <SearchableSelect
                    options={linkedContactsData.map(c =>
                      `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}`
                    )}
                    value={formData.primary_contact_id ?
                      (() => {
                        const c = linkedContactsData.find(c => c.id === formData.primary_contact_id);
                        return c ? `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` : "";
                      })() : ""}
                    onChange={(val) => {
                      const contact = linkedContactsData.find(c =>
                        `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` === val
                      );
                      if (contact) {
                        handleChange("primary_contact_id", contact.id);
                        handleChange("primary_contact_name", `${contact.first_name} ${contact.last_name || ''}`);
                      }
                    }}
                    placeholder="Select contact..."
                    entityName="Contact"
                    // CHANGE THIS - Navigate instead of opening modal
                    onCreateNew={() => {
                      // Save current CustomerModal state before navigating
                      sessionStorage.setItem('customerModalFormData', JSON.stringify(formData));
                      sessionStorage.setItem('customerModalIsOpen', 'true');
                      sessionStorage.setItem('returnToCustomerModal', 'true');
                      if (editingCustomer?.id) {
                        sessionStorage.setItem('editingCustomerId', editingCustomer.id);
                      }
                      saveModalState();
                      // Navigate to CreateContact page
                      navigate('/create-contact');
                    }}
                    onAdvancedSearch={() => openAdvSearch("contact")}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      if (formData.primary_contact_id) {
                        saveModalState();
                        navigate(`/contact-list?contact_id=${formData.primary_contact_id}`);
                      }
                    }}
                    loading={loadingContacts}
                  />
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                    Reselect, if the chosen contact is edited after save
                  </div>
                </div>

                {/* Primary Contact Number */}
                <div className="customer-group">
                  <label className="customer-label">Primary Contact Number</label>
                  <input
                    type="text"
                    className="customer-input"
                    value={formData.primary_contact_number || ""}
                    onChange={e => handleChange("primary_contact_number", e.target.value)}
                    placeholder="Enter contact number..."
                  />
                </div>

                <SearchableSelect
                  options={meta.salutations}
                  value={formData.salutation}
                  onChange={(val) => handleChange("salutation", val)}
                  placeholder="Select salutation..."
                  entityName="Salutation"
                  onCreateNew={() => openSubModal('new-salutation')}
                  onAdvancedSearch={() => openAdvSearch("salutation")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.salutation && salutationsData.length > 0) {
                      const found = salutationsData.find(s => s.name === formData.salutation);
                      if (found?.id) {
                        saveModalState();
                        navigate(`/salutations/${found.id}`);
                      }
                    }
                  }}
                  label="Salutation"
                />

                <SearchableSelect
                  options={meta.genders}
                  value={formData.gender}
                  onChange={(val) => handleChange("gender", val)}
                  placeholder="Select gender..."
                  entityName="Gender"
                  onCreateNew={() => openSubModal('new-gender')}
                  onAdvancedSearch={() => openAdvSearch("gender")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    // Look up the ID in the map we created in step 1
                    const genderId = genderIdMap[formData.gender];

                    if (genderId) {
                      saveModalState();
                      navigate(`/genders/${genderId}`); // Now this will be /genders/1
                    } else {
                      alert("Could not find ID for this gender. Please select a valid gender.");
                    }
                  }}
                  label="Gender"
                />
              </div>
            </CollapsibleSection>

            {/* Section 4: Tax & Legal */}
            <CollapsibleSection number="4" title="Tax & Legal Information" defaultExpanded={false}>
              <div className="customer-grid">
                <SearchableSelect
                  options={meta.tax_categories}
                  value={formData.tax_category}
                  onChange={(val) => handleChange("tax_category", val)}
                  placeholder="Select tax category..."
                  entityName="Tax Category"
                  onCreateNew={() => openSubModal('new-tax-category')}
                  onAdvancedSearch={() => openAdvSearch("tax_category")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.tax_category && taxCategoriesData.length > 0) {
                      const found = taxCategoriesData.find(tc => tc.title === formData.tax_category);
                      if (found?.id) {
                        saveModalState();
                        navigate(`/tax-categories/${found.id}`);
                      }
                    }
                  }}
                  label="Tax Category"
                />

                <div className="customer-group">
                  <label className="customer-label">Tax Registration No / TRN</label>
                  <input
                    type="text"
                    className="customer-input"
                    value={formData.tax_registration_no}
                    onChange={e => handleChange("tax_registration_no", e.target.value)}
                    placeholder="e.g., 1001234567890"
                  />
                </div>

                <div className="customer-group">
                  <label className="customer-label">Trade License No</label>
                  <input
                    type="text"
                    className="customer-input"
                    value={formData.trade_license_no}
                    onChange={e => handleChange("trade_license_no", e.target.value)}
                    placeholder="Trade license number"
                  />
                </div>

                <div className="customer-group">
                  <label className="customer-label">Trade License Issued</label>
                  <input
                    type="date"
                    className="customer-input"
                    value={formData.trade_license_issued || ""}
                    onChange={e => handleChange("trade_license_issued", e.target.value)}
                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                  />
                </div>

                <div className="customer-group">
                  <label className="customer-label">Trade License Expiry</label>
                  <input
                    type="date"
                    className="customer-input"
                    value={formData.trade_license_expiry}
                    onChange={e => handleChange("trade_license_expiry", e.target.value)}
                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                  />
                </div>

                <div className="customer-group customer-group-full">
                  <label className="customer-label">Is Tax Payer?</label>
                  <label className="customer-checkbox" style={{ width: 'auto', display: 'inline-flex' }}>
                    <input
                      type="checkbox"
                      checked={formData.is_tax_payer}
                      onChange={e => handleChange("is_tax_payer", e.target.checked)}
                    />
                    <span>Yes, registered for tax</span>
                  </label>
                </div>
              </div>
            </CollapsibleSection>

            {/* Section 5: Financial Settings */}
            <CollapsibleSection number="5" title="Financial Settings" defaultExpanded={false}>
              <div className="customer-grid">
                <SearchableSelect
                  options={meta.currencies}
                  value={formData.currency}
                  onChange={(val) => handleChange("currency", val)}
                  placeholder="Select currency..."
                  entityName="Currency"
                  onCreateNew={() => openSubModal('new-currency')}
                  onAdvancedSearch={() => openAdvSearch("currency")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.currency && currenciesData.length > 0) {
                      const found = currenciesData.find(c => c.currency_name === formData.currency);
                      if (found?.id) {
                        saveModalState();
                        navigate(`/currencies/${found.id}`);
                      }
                    }
                  }}
                  label="Currency"
                />

                <div className="customer-group">
                  <label className="customer-label">Pricing Type</label>
                  <label className="customer-checkbox" style={{ width: 'auto', display: 'inline-flex', marginTop: '4px', marginBottom: '8px' }}>
                    <input
                      type="checkbox"
                      checked={formData.auto_create_price_list}
                      onChange={e => {
                        const isAuto = e.target.checked;
                        handleChange("auto_create_price_list", isAuto);
                        if (isAuto) handleChange("price_list", ""); // Clear manual selection when auto is enabled
                      }}
                    />
                    <span>Auto-create separate price list for this customer</span>
                  </label>
                </div>

                {!formData.auto_create_price_list && (
                  <SearchableSelect
                    options={meta.price_lists}
                    value={formData.price_list}
                    onChange={(val) => handleChange("price_list", val)}
                    placeholder="Select price list..."
                    entityName="Price List"
                    onCreateNew={() => openSubModal('new-price-list')}
                    onAdvancedSearch={() => openAdvSearch("price_list")}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      if (formData.price_list && priceListsData.length > 0) {
                        const found = priceListsData.find(pl => pl.price_list_name === formData.price_list);
                        if (found?.id) {
                          saveModalState();
                          navigate(`/price-lists/${found.id}`);
                        }
                      }
                    }}
                    label="Price List"
                  />
                )}

                <SearchableSelect
                  options={meta.payment_terms_templates}
                  value={formData.payment_terms_template}
                  onChange={(val) => handleChange("payment_terms_template", val)}
                  placeholder="Select payment terms template..."
                  entityName="Payment Terms Template"
                  onCreateNew={() => openSubModal('new-payment-terms-template')}
                  onAdvancedSearch={() => openAdvSearch("payment_terms_template")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.payment_terms_template && paymentTermsTemplatesData.length > 0) {
                      const found = paymentTermsTemplatesData.find(t => t.template_name === formData.payment_terms_template);
                      if (found?.id) {
                        saveModalState();
                        navigate(`/payment-terms-templates/${found.id}`);
                      }
                    }
                  }}
                  label="Payment Terms Template"
                />

                <div className="customer-group">
                  <label className="customer-label">Credit Limit</label>
                  <input
                    type="number"
                    className="customer-input"
                    value={formData.credit_limit}
                    onChange={e => handleChange("credit_limit", e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Bank Accounts Section */}
              <div style={{ marginTop: 24 }}>
                <div className="customer-card-header" style={{ paddingLeft: 0, borderBottom: "2px solid #f1f5f9" }}>
                  <div className="customer-card-header-left">
                    <div className="customer-card-number" style={{ width: 28, height: 28, fontSize: 11 }}>5a</div>
                    <div className="customer-card-title" style={{ fontSize: 13 }}>Bank Accounts</div>
                  </div>
                </div>
                <div className="child-table-container">
                  <table className="child-table">
                    <thead>
                      <tr>
                        <th>Bank Name</th>
                        <th>Account Name</th>
                        <th>Account Number</th>
                        <th>IBAN</th>
                        <th>Primary</th>
                        <th style={{ width: '60px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.bank_accounts.map((bank, idx) => (
                        <tr key={idx}>
                          {editingBankIndex === idx ? (
                            <>
                              <td colSpan={5}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, padding: '8px 0' }}>
                                  <input className="customer-input" style={{ height: 36 }} placeholder="Bank Name *"
                                    value={editingBank.bank_name}
                                    onChange={e => setEditingBank({ ...editingBank, bank_name: e.target.value })} />
                                  <input className="customer-input" style={{ height: 36 }} placeholder="Account Name"
                                    value={editingBank.account_name || ''}
                                    onChange={e => setEditingBank({ ...editingBank, account_name: e.target.value })} />
                                  <input className="customer-input" style={{ height: 36 }} placeholder="Account Number *"
                                    value={editingBank.account_number}
                                    onChange={e => setEditingBank({ ...editingBank, account_number: e.target.value })} />
                                  <input className="customer-input" style={{ height: 36 }} placeholder="IBAN"
                                    value={editingBank.iban || ''}
                                    onChange={e => setEditingBank({ ...editingBank, iban: e.target.value })} />
                                  <input className="customer-input" style={{ height: 36 }} placeholder="SWIFT"
                                    value={editingBank.swift_code || ''}
                                    onChange={e => setEditingBank({ ...editingBank, swift_code: e.target.value })} />
                                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                                    <input type="checkbox" checked={editingBank.is_primary_account || false}
                                      onChange={e => setEditingBank({ ...editingBank, is_primary_account: e.target.checked })} />
                                    Primary
                                  </label>
                                </div>
                              </td>
                              <td>
                                <div className="child-table-actions">
                                  <button className="child-btn" style={{ color: '#099268' }}
                                    onClick={() => handleUpdateBank(idx)}>✓</button>
                                  <button className="child-btn child-btn-delete"
                                    onClick={() => { setEditingBankIndex(null); setEditingBank(null); }}>✕</button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td>{bank.bank_name}</td>
                              <td>{bank.account_name}</td>
                              <td>{bank.account_number}</td>
                              <td>{bank.iban || '—'}</td>
                              <td>{bank.is_primary_account ? '✓' : ''}</td>
                              <td>
                                <div className="child-table-actions">
                                  <button className="child-btn" title="Edit"
                                    onClick={() => { setEditingBankIndex(idx); setEditingBank({ ...bank }); }}>
                                    <Edit2 size={13} />
                                  </button>
                                  <button className="child-btn child-btn-delete" onClick={() => removeBankAccount(idx)}>
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {!showAddBankAccount ? (
                  <div className="add-row-btn" onClick={() => setShowAddBankAccount(true)}>
                    <Plus size={14} /> Add Bank Account
                  </div>
                ) : (
                  <div className="add-form">
                    <div className="add-form-title">New Bank Account</div>
                    <div className="add-form-grid">
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="Bank Name *"
                        value={newBankAccount.bank_name}
                        onChange={e => setNewBankAccount({ ...newBankAccount, bank_name: e.target.value })}
                      />
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="Account Name *"
                        value={newBankAccount.account_name}
                        onChange={e => setNewBankAccount({ ...newBankAccount, account_name: e.target.value })}
                      />
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="Account Number *"
                        value={newBankAccount.account_number}
                        onChange={e => setNewBankAccount({ ...newBankAccount, account_number: e.target.value })}
                      />
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="IBAN"
                        value={newBankAccount.iban}
                        onChange={e => setNewBankAccount({ ...newBankAccount, iban: e.target.value })}
                      />
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="SWIFT Code"
                        value={newBankAccount.swift_code}
                        onChange={e => setNewBankAccount({ ...newBankAccount, swift_code: e.target.value })}
                      />
                      <select
                        className="customer-select"
                        value={newBankAccount.currency}
                        onChange={e => setNewBankAccount({ ...newBankAccount, currency: e.target.value })}
                      >
                        {meta.currencies?.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="customer-checkbox-group">
                      <label className="customer-checkbox">
                        <input
                          type="checkbox"
                          checked={newBankAccount.is_primary_account}
                          onChange={e => setNewBankAccount({ ...newBankAccount, is_primary_account: e.target.checked })}
                        />
                        <span>Primary Account</span>
                      </label>
                    </div>
                    <div className="add-form-actions">
                      <button className="add-form-btn add-form-btn-secondary" onClick={() => setShowAddBankAccount(false)}>
                        Cancel
                      </button>
                      <button className="add-form-btn add-form-btn-primary" onClick={handleAddBankAccount}>
                        Add Bank Account
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </CollapsibleSection>

            {/* Section 6: CRM & Sales */}
            <CollapsibleSection number="6" title="CRM & Sales" defaultExpanded={false}>
              <div className="customer-grid">
                <SearchableSelect
                  options={meta.lead_sources}
                  value={formData.lead_source}
                  onChange={(val) => handleChange("lead_source", val)}
                  placeholder="Select lead source..."
                  entityName="Source"
                  onCreateNew={() => openSubModal('new-lead-source')}
                  onAdvancedSearch={() => openAdvSearch("lead_source")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.lead_source && sourcesData.length > 0) {
                      const found = sourcesData.find(s => s === formData.lead_source);
                      if (found) {
                        saveModalState();
                        navigate(`/sources/${encodeURIComponent(formData.lead_source)}`);
                      }
                    }
                  }}
                  label="Lead Source"
                />

                <SearchableSelect
                  options={meta.sales_stages}
                  value={formData.sales_stage}
                  onChange={(val) => handleChange("sales_stage", val)}
                  placeholder="Select sales stage..."
                  entityName="Sales Stage"
                  onCreateNew={() => openSubModal('new-sales-stage')}
                  onAdvancedSearch={() => openAdvSearch("sales_stage")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.sales_stage && salesStagesData.length > 0) {
                      const found = salesStagesData.find(s => s.name === formData.sales_stage);
                      if (found?.id) {
                        saveModalState();
                        navigate(`/sales-stages/${found.id}`);
                      }
                    }
                  }}
                  label="Sales Stage"
                />

                <SearchableSelect
                  options={meta.sales_persons}
                  value={formData.sales_person}
                  onChange={(val) => handleChange("sales_person", val)}
                  placeholder="Select sales person..."
                  entityName="Sales Person"
                  onCreateNew={() => {
                    saveModalState();
                    navigate('/salesperson/new');
                  }}
                  onAdvancedSearch={() => openAdvSearch("sales_person")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.sales_person && salesPersonsData.length > 0) {
                      const found = salesPersonsData.find(s => s.sales_person_name === formData.sales_person);
                      if (found?.id) {
                        saveModalState();
                        navigate(`/salesperson/${found.id}`);
                      }
                    }
                  }}
                  label="Sales Person"
                />

                <div className="customer-group">
                  <label className="customer-label">Account Manager</label>
                  <input
                    type="text"
                    className="customer-input"
                    value={formData.account_manager}
                    onChange={e => handleChange("account_manager", e.target.value)}
                    placeholder="Account manager"
                  />
                </div>

                <SearchableSelect
                  options={meta.campaigns}
                  value={formData.campaign}
                  onChange={(val) => handleChange("campaign", val)}
                  placeholder="Select campaign..."
                  entityName="Campaign"
                  // 1. Change this from navigate() to openSubModal()
                  onCreateNew={() => openSubModal('new-campaign')}
                  onAdvancedSearch={() => openAdvSearch("campaign")}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.campaign && campaignsData.length > 0) {
                      const found = campaignsData.find(c => c.campaign_name === formData.campaign);
                      if (found?.id) {
                        // Keeping navigation here for detail view is fine, 
                        // but remember to save state so you can return!
                        saveModalState();
                        navigate(`/campaigns/${found.id}`);
                      }
                    }
                  }}
                  label="Campaign"
                />

                <div className="customer-group">
                  <label className="customer-label">Annual Revenue</label>
                  <input
                    type="text"
                    className="customer-input"
                    value={formData.annual_revenue}
                    onChange={e => handleChange("annual_revenue", e.target.value)}
                    placeholder="Annual revenue"
                  />
                </div>

                <div className="customer-group">
                  <label className="customer-label">Employee Count</label>
                  <input
                    type="text"
                    className="customer-input"
                    value={formData.employee_count}
                    onChange={e => handleChange("employee_count", e.target.value)}
                    placeholder="Number of employees"
                  />
                </div>
              </div>
            </CollapsibleSection>

            {/* Section 7: Documents / KYC */}
            <CollapsibleSection number="7" title="Documents & KYC" defaultExpanded={false}>
              <div className="child-table-container">
                <table className="child-table">
                  <thead>
                    <tr>
                      <th>Document Type</th>
                      <th>Document Number</th>
                      <th>Issue Date</th>
                      <th>Expiry Date</th>
                      <th>Attachment</th>
                      <th>Status</th>
                      <th style={{ width: '60px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.documents.map((doc, idx) => {
                      const isExpired = doc.expiry_date && new Date(doc.expiry_date) < new Date();
                      const expiringSoon = doc.expiry_date && !isExpired &&
                        new Date(doc.expiry_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

                      return editingDocIndex === idx ? (
                        // EDIT ROW
                        <tr key={idx}>
                          <td>
                            <select className="customer-select" style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                              value={editingDoc.document_type}
                              onChange={e => setEditingDoc({ ...editingDoc, document_type: e.target.value })}>
                              {["Passport", "National ID", "Trade License", "VAT Certificate",
                                "Bank Statement", "Utility Bill", "Company MOA", "Power of Attorney"]
                                .map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </td>
                          <td>
                            <input className="customer-input" style={{ height: 36, padding: '0 8px', fontSize: 13 }} placeholder="Document Number"
                              value={editingDoc.document_number || ''}
                              onChange={e => setEditingDoc({ ...editingDoc, document_number: e.target.value })} />
                          </td>
                          <td>
                            <input className="customer-input" style={{ height: 36, padding: '0 8px', fontSize: 13 }} type="date" placeholder="Issue Date"
                              value={editingDoc.issue_date || ''}
                              onChange={e => setEditingDoc({ ...editingDoc, issue_date: e.target.value })}
                              onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                          </td>
                          <td>
                            <input className="customer-input" style={{ height: 36, padding: '0 8px', fontSize: 13 }} type="date" placeholder="Expiry Date"
                              value={editingDoc.expiry_date || ''}
                              onChange={e => setEditingDoc({ ...editingDoc, expiry_date: e.target.value })}
                              onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                          </td>
                          <td>
                            {editingDoc.attachment ? (
                              <span style={{ fontSize: 12, color: '#099268', fontWeight: 600 }}>{editingDoc.attachment.name}</span>
                            ) : (
                              <span style={{ color: '#cbd5e1' }}>—</span>
                            )}
                          </td>
                          <td>
                            <select className="customer-select" style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                              value={editingDoc.verification_status || 'Pending'}
                              onChange={e => setEditingDoc({ ...editingDoc, verification_status: e.target.value })}>
                              <option>Pending</option><option>Verified</option><option>Rejected</option>
                            </select>
                          </td>
                          <td>
                            <div className="child-table-actions">
                              <button className="child-btn" style={{ color: '#099268' }}
                                onClick={() => handleUpdateDoc(idx)}>✓</button>
                              <button className="child-btn child-btn-delete"
                                onClick={() => { setEditingDocIndex(null); setEditingDoc(null); }}>✕</button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        // VIEW ROW
                        <tr key={idx}>
                          <td style={{ fontWeight: 500 }}>{doc.document_type}</td>
                          <td>{doc.document_number || '—'}</td>
                          <td>{doc.issue_date || '—'}</td>
                          <td>
                            {doc.expiry_date ? (
                              <span style={{ color: isExpired ? '#e11d48' : expiringSoon ? '#d97706' : '#1e293b', fontWeight: isExpired || expiringSoon ? 600 : 400 }}>
                                {doc.expiry_date}
                                {isExpired && <span style={{ marginLeft: 6, fontSize: 10, background: '#fee2e2', color: '#e11d48', padding: '1px 6px', borderRadius: 10, fontWeight: 700 }}>EXPIRED</span>}
                                {expiringSoon && <span style={{ marginLeft: 6, fontSize: 10, background: '#fef3c7', color: '#d97706', padding: '1px 6px', borderRadius: 10, fontWeight: 700 }}>SOON</span>}
                              </span>
                            ) : '—'}
                          </td>
                          <td>
                            {doc.attachment ? (
                              <a href={doc.attachment.base64} download={doc.attachment.name}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#099268', fontWeight: 600, textDecoration: 'none', padding: '4px 10px', background: '#ecfdf5', borderRadius: 20, border: '1px solid #6ee7b7' }}>
                                <FileText size={11} />{doc.attachment.name}
                              </a>
                            ) : <span style={{ color: '#cbd5e1' }}>—</span>}
                          </td>
                          <td>
                            <span style={{
                              display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                              background: doc.verification_status === 'Verified' ? '#ecfdf5' : doc.verification_status === 'Rejected' ? '#fef2f2' : '#fff7ed',
                              color: doc.verification_status === 'Verified' ? '#065f46' : doc.verification_status === 'Rejected' ? '#991b1b' : '#92400e'
                            }}>
                              {doc.verification_status}
                            </span>
                          </td>
                          <td>
                            <div className="child-table-actions">
                              <button className="child-btn" title="Edit"
                                onClick={() => { setEditingDocIndex(idx); setEditingDoc({ ...doc }); }}>
                                <Edit2 size={13} />
                              </button>
                              <button className="child-btn child-btn-delete" onClick={() => removeDocument(idx)}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {!showAddDocument ? (
                <div className="add-row-btn" onClick={() => setShowAddDocument(true)}>
                  <Plus size={14} /> Upload Document
                </div>
              ) : (
                <div className="add-form">
                  <div className="add-form-title">New Document</div>

                  <div className="add-form-grid">
                    <div>
                      <label className="customer-label customer-label-required" style={{ display: 'block', marginBottom: 8 }}>
                        Document Type
                      </label>
                      <select
                        className="customer-select"
                        value={newDocument.document_type}
                        onChange={e => setNewDocument(prev => ({ ...prev, document_type: e.target.value }))}
                      >
                        <option value="">Select Document Type</option>
                        {(meta.document_types?.length ? meta.document_types : [
                          "Passport", "National ID", "Trade License",
                          "VAT Certificate", "Bank Statement", "Utility Bill",
                          "Company MOA", "Power of Attorney"
                        ]).map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Document Number
                      </label>
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="e.g. A12345678"
                        value={newDocument.document_number}
                        onChange={e => setNewDocument(prev => ({ ...prev, document_number: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Issuing Authority
                      </label>
                      <input
                        type="text"
                        className="customer-input"
                        placeholder="e.g. Ministry of Interior"
                        value={newDocument.issuing_authority}
                        onChange={e => setNewDocument(prev => ({ ...prev, issuing_authority: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Issue Date
                      </label>
                      <input
                        type="date"
                        className="customer-input"
                        value={newDocument.issue_date}
                        max={new Date().toISOString().split('T')[0]}
                        onChange={e => setNewDocument(prev => ({ ...prev, issue_date: e.target.value }))}
                        onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      />
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Expiry Date
                      </label>
                      <input
                        type="date"
                        className="customer-input"
                        value={newDocument.expiry_date}
                        onChange={e => setNewDocument(prev => ({ ...prev, expiry_date: e.target.value }))}
                        onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      />
                    </div>

                    <div>
                      <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                        Verification Status
                      </label>
                      <select
                        className="customer-select"
                        value={newDocument.verification_status}
                        onChange={e => setNewDocument(prev => ({ ...prev, verification_status: e.target.value }))}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Verified">Verified</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ marginTop: 20 }}>
                    <label className="customer-label" style={{ display: 'block', marginBottom: 8 }}>
                      Attachment{' '}
                      <span style={{ color: '#94a3b8', fontSize: 11, fontWeight: 400, textTransform: 'none' }}>
                        PDF, JPG or PNG · max 5MB
                      </span>
                    </label>

                    {newDocument.attachment ? (
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '12px 16px', background: '#ecfdf5',
                        border: '1.5px solid #6ee7b7', borderRadius: 12
                      }}>
                        <div style={{
                          width: 38, height: 38, borderRadius: 8, flexShrink: 0,
                          background: '#d1fae5', display: 'flex',
                          alignItems: 'center', justifyContent: 'center'
                        }}>
                          <FileText size={18} color="#099268" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: 13, fontWeight: 600, color: '#065f46',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                          }}>
                            {newDocument.attachment.name}
                          </div>
                          <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
                            {(newDocument.attachment.size / 1024).toFixed(1)} KB
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setNewDocument(prev => ({ ...prev, attachment: null }))}
                          style={{
                            width: 28, height: 28, borderRadius: 6, flexShrink: 0,
                            background: '#fee2e2', border: 'none', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#e11d48'
                          }}
                          title="Remove file"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ) : (
                      <label
                        style={{
                          display: 'flex', flexDirection: 'column', alignItems: 'center',
                          gap: 10, padding: '32px 20px', cursor: 'pointer',
                          border: '2px dashed #cbd5e1', borderRadius: 12,
                          background: '#f8fafc', transition: 'all 0.2s'
                        }}
                        onDragOver={e => {
                          e.preventDefault();
                          e.currentTarget.style.borderColor = '#099268';
                          e.currentTarget.style.background = '#f0fdf4';
                        }}
                        onDragLeave={e => {
                          e.currentTarget.style.borderColor = '#cbd5e1';
                          e.currentTarget.style.background = '#f8fafc';
                        }}
                        onDrop={e => {
                          e.preventDefault();
                          e.currentTarget.style.borderColor = '#cbd5e1';
                          e.currentTarget.style.background = '#f8fafc';
                          const file = e.dataTransfer.files[0];
                          if (file) handleDocumentFileChange(file);
                        }}
                      >
                        <div style={{
                          width: 48, height: 48, borderRadius: 12,
                          background: '#e2e8f0', display: 'flex',
                          alignItems: 'center', justifyContent: 'center'
                        }}>
                          <Upload size={22} color="#64748b" />
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>
                            Click to upload or drag & drop
                          </div>
                          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                            PDF, JPG, PNG up to 5MB
                          </div>
                        </div>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          style={{ display: 'none' }}
                          onChange={e => {
                            const file = e.target.files[0];
                            if (file) handleDocumentFileChange(file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}
                  </div>

                  <div className="add-form-actions" style={{ marginTop: 20 }}>
                    <button
                      className="add-form-btn add-form-btn-secondary"
                      onClick={() => {
                        setShowAddDocument(false);
                        setNewDocument({
                          document_type: "", document_number: "",
                          issuing_authority: "", issue_date: "",
                          expiry_date: "", attachment: null,
                          verification_status: "Pending"
                        });
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className="add-form-btn add-form-btn-primary"
                      onClick={handleAddDocument}
                    >
                      Add Document
                    </button>
                  </div>
                </div>
              )}
            </CollapsibleSection>

            {/* Section 8: Internal Controls */}
            <CollapsibleSection number="8" title="Internal Controls" defaultExpanded={false}>
              <div className="customer-checkbox-group">
                <label className="customer-checkbox">
                  <input
                    type="checkbox"
                    checked={formData.disabled}
                    onChange={e => handleChange("disabled", e.target.checked)}
                  />
                  <span>Disabled Account</span>
                </label>
                <label className="customer-checkbox">
                  <input
                    type="checkbox"
                    checked={formData.is_frozen}
                    onChange={e => handleChange("is_frozen", e.target.checked)}
                  />
                  <span>Frozen Account</span>
                </label>
                <label className="customer-checkbox">
                  <input
                    type="checkbox"
                    checked={formData.is_internal_customer}
                    onChange={e => handleChange("is_internal_customer", e.target.checked)}
                  />
                  <span>Internal Customer</span>
                </label>
              </div>

              {formData.is_frozen && (
                <div className="customer-group customer-group-full" style={{ marginTop: '20px' }}>
                  <label className="customer-label">Freeze Reason</label>
                  <textarea
                    className="customer-textarea"
                    rows="2"
                    value={formData.freeze_reason}
                    onChange={e => handleChange("freeze_reason", e.target.value)}
                    placeholder="Reason for freezing this account..."
                  />
                </div>
              )}

              <div className="customer-group customer-group-full" style={{ marginTop: '20px' }}>
                <label className="customer-label">Internal Notes</label>
                <textarea
                  className="customer-textarea"
                  rows="3"
                  value={formData.notes}
                  onChange={e => handleChange("notes", e.target.value)}
                  placeholder="Additional notes about this customer..."
                />
              </div>
            </CollapsibleSection>
          </div>

          <div className="customer-footer">
            <div className="customer-footer-hint">
              Fields marked <span>*</span> are required
            </div>
            <div className="customer-footer-actions">
              <button type="button" className="customer-btn customer-btn-secondary" onClick={handleMainClose}>
                Cancel
              </button>
              <button type="button" className="customer-btn customer-btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? (
                  <>
                    <div className="customer-spinner"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    {editingCustomer ? "Update Customer" : "Create Customer"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* URL Parameter Driven Sub-modals */}
      {activeSubModal === 'new-territory' && (
        <div className="sub-modal-overlay" onClick={closeSubModal}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <NewTerritoryPage
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newTerritoryName) => {
                await refreshTerritories();
                if (newTerritoryName) {
                  handleChange("territory", newTerritoryName);
                }
                closeSubModal();
              }}
            />
          </div>
        </div>
      )}

      {/* Add this block to the bottom of CustomerModal.jsx */}
      {activeSubModal === 'new-campaign' && (
        <CampaignModal
          isOpen={true}
          onClose={closeSubModal}
          onSubmit={async (newCampaign) => {
            // 1. Refresh your campaign list
            await refreshCampaigns();

            // 2. Update the form data with the new campaign name
            if (newCampaign?.campaign_name) {
              handleChange("campaign", newCampaign.campaign_name);
            }

            // 3. Close the sub-modal
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-currency' && (
        <CurrencyCreateForm
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newCurrencyName) => {
            await refreshCurrencies();
            const name = typeof newCurrencyName === "string"
              ? newCurrencyName
              : (newCurrencyName?.currency_name || newCurrencyName?.name || newCurrencyName?.code);
            if (name) handleChange("currency", name);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-sales-stage' && (
        <SalesStageModal
          isOpen={true}
          onClose={closeSubModal}
          isEditing={false}
          editingStage={null}
          onSuccess={async (newName) => {
            await refreshSalesStages();
            if (newName) handleChange("sales_stage", newName);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-tax-category' && (
        <TaxCategoryModal
          isOpen={true}
          onClose={closeSubModal}
          onSubmit={async (newTaxCategory) => {
            await refreshTaxCategories();
            if (newTaxCategory?.title) handleChange("tax_category", newTaxCategory.title);
            closeSubModal();
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {activeSubModal === 'new-payment-terms-template' && (
        <div className="sub-modal-overlay" onClick={closeSubModal}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 1200 }}>
            <PaymentTermsTemplateModal
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newTemplate) => {
                await refreshPaymentTermsTemplates();
                if (newTemplate?.template_name) handleChange("payment_terms_template", newTemplate.template_name);
                closeSubModal();
              }}
              isEditing={false}
              initialData={null}
            />
          </div>
        </div>
      )}

      {activeSubModal === 'new-salutation' && (
        <AddSalutation
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newSalutationName) => {
            await refreshSalutations();
            if (newSalutationName) handleChange("salutation", newSalutationName);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-address' && (
        <div className="sub-modal-overlay" onClick={closeSubModal}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <AddressModal
              isOpen={true}
              onClose={closeSubModal}
              // Notice we are using onSubmit here, matching AddressModal's props!
              onSubmit={async (newAddressData) => {
                const token = localStorage.getItem('access_token');

                // 1. Extract ID (fallback to address_id or name depending on your API)
                const addressId = newAddressData?.id || newAddressData?.address_id || newAddressData?.name;

                if (newAddressData && addressId) {
                  // 2. Inject into local array instantly
                  setLinkedAddressesData(prev => {
                    const exists = prev.find(a => a.id === addressId);
                    return exists ? prev : [...prev, { ...newAddressData, id: addressId }];
                  });

                  // 3. Auto-select in the main form
                  handleChange("primary_address_id", addressId);

                  // Format the display text carefully to match the dropdown mapping
                  const displayText = `${newAddressData.address_type || 'Billing'}: ${newAddressData.address_line1 || newAddressData.building_name || ''} ${newAddressData.address_line2 || newAddressData.street || ''}, ${newAddressData.city || ''}`;
                  handleChange("primary_address_text", displayText);
                }

                // 4. Close the modal and silently refresh backend list
                closeSubModal();
                await fetchLinkedAddresses(token);
              }}
            />
          </div>
        </div>
      )}



      {activeSubModal === 'new-customer-group' && (
        <CustomerGroupModal
          isOpen={true}
          onClose={closeSubModal}
          onSubmit={async (newGroup) => {
            await refreshCustomerGroups();
            if (newGroup?.group_name) handleChange("customer_group", newGroup.group_name);
            closeSubModal();
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {activeSubModal === 'new-gender' && (
        <NewGenderPage
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newGenderName) => {
            await refreshGenders();
            if (newGenderName) handleChange("gender", newGenderName);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-lead-source' && (
        <NewSourcePage
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newSourceName) => {
            await refreshSources();
            if (newSourceName) handleChange("lead_source", newSourceName);
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-country' && (
        <CountryCreateForm
          isOpen={true}
          onClose={closeSubModal}
          onSuccess={async (newCountryName) => {
            await refreshCountries();
            if (newCountryName) setNewAddress({ ...newAddress, country: newCountryName });
            closeSubModal();
          }}
        />
      )}

      {activeSubModal === 'new-price-list' && (
        <PriceListModal
          isOpen={true}
          onClose={closeSubModal}
          onSubmit={async (newPriceList) => {
            await refreshPriceLists();
            if (newPriceList?.price_list_name) handleChange("price_list", newPriceList.price_list_name);
            closeSubModal();
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {/* Advanced Search Modal (Also controlled by URL) */}
      {activeAdvSearch && (
        <AdvancedSearchModal
          title={activeAdvSearch.replace(/_/g, " ")}
          options={
            activeAdvSearch === "territory" ? meta.territories :
              activeAdvSearch === "currency" ? meta.currencies :
                activeAdvSearch === "lead_source" ? meta.lead_sources :
                  activeAdvSearch === "sales_stage" ? meta.sales_stages :
                    activeAdvSearch === "tax_category" ? meta.tax_categories :
                      activeAdvSearch === "customer_group" ? meta.customer_groups :
                        activeAdvSearch === "price_list" ? meta.price_lists :
                          activeAdvSearch === "country" ? meta.countries :
                            activeAdvSearch === "campaign" ? meta.campaigns :
                              activeAdvSearch === "salutation" ? meta.salutations :
                                activeAdvSearch === "gender" ? meta.genders :
                                  activeAdvSearch === "payment_terms_template" ? meta.payment_terms_templates :
                                    activeAdvSearch === "contact" ? linkedContactsData.map(c =>
                                      `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}`
                                    ) :
                                      activeAdvSearch === "address" ? linkedAddressesData.map(a =>
                                        `${a.address_type}: ${a.building_name || ''} ${a.street || ''}, ${a.city || ''}`
                                      ) :
                                        []
          }
          onSelect={(val) => {
            if (activeAdvSearch === "contact") {
              // Find the contact by name and set its ID
              const contact = linkedContactsData.find(c =>
                `${c.first_name} ${c.last_name || ''}` === val.split(' - ')[0]
              );
              if (contact) {
                handleChange("primary_contact_id", contact.id);
                handleChange("primary_contact_name", `${contact.first_name} ${contact.last_name || ''}`);
              }
            } else if (activeAdvSearch === "address") {
              // Find the address by description and set its ID
              const address = linkedAddressesData.find(a =>
                `${a.address_type}: ${a.building_name || ''}` === val.split(',')[0]
              );
              if (address) {
                handleChange("primary_address_id", address.id);
                handleChange("primary_address_text", `${address.building_name || ''} ${address.street || ''}`);
              }
            } else {
              handleChange(activeAdvSearch, val);
            }
          }}
          onClose={closeSubModal}
        />
      )}
    </>
  );
}
