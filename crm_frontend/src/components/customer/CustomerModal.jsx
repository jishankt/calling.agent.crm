import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import {
  X, User, Building2, Globe, Phone, Mail,
  Hash, CreditCard, Award, Briefcase, Shield,
  MapPin, Home, CheckCircle2, Zap, FileText,
  Upload, Calendar, AlertCircle, Trash2, Plus,
  Edit2, Save, Eye, Download
} from "lucide-react";



import NewSourcePage from "../subModals/NewSourcePage";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CountryCreateForm from "../country/CountryCreateForm";
import SalesStageModal from "../salesstage/SalesStageModal";
import AddSalutation from "../subModals/AddSalutation";
import NewGenderPage from "../subModals/NewGenderPage";
import CustomerGroupModal from "../customergroup/CustomerGroupModal";
import TaxCategoryModal from "../taxcategory/TaxCategoryModal";
import PriceListModal from "../pricelist/PriceListModal";
import PaymentTermsTemplateModal from "../paymenttermstemplate/PaymentTermsTemplateModal";

const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

  .customer-modal-overlay {
    position: fixed;
    inset: 0;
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
    height: 100vh;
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

  .customer-close:hover {
    background: #edeaf8;
    color: #1c1b2e;
    border-color: #c0bde0;
  }

  .customer-tabs {
    background: #fff;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 32px;
    display: flex;
    gap: 8px;
    flex-shrink: 0;
    overflow-x: auto;
    scrollbar-width: thin;
  }

  .customer-tab {
    padding: 16px 20px;
    font-size: 13px;
    font-weight: 600;
    color: #6b6884;
    cursor: pointer;
    border: none;
    background: none;
    transition: all 0.2s;
    white-space: nowrap;
    position: relative;
  }

  .customer-tab:hover {
    color: #099268;
  }

  .customer-tab.active {
    color: #099268;
  }

  .customer-tab.active::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 2px;
    background: #099268;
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

  .customer-tab-content {
    animation: fadeIn 0.25s ease;
    overflow: visible;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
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

  .customer-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 18px 24px;
    border-bottom: 2px solid #f1f5f9;
    background: #fefefe;
  }

  .customer-card-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .customer-card-number {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #099268;
    color: #fff;
    font-family: 'Sora', sans-serif;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .customer-card-title {
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .customer-card-body {
    padding: 24px;
    overflow: visible;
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

  /* Child Table Styles - Updated for Green Theme */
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

  /* Add Row Button - Green Theme */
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

  .add-row-btn svg {
    stroke: #099268;
    stroke-width: 2;
  }

  .add-row-btn:hover svg {
    stroke: #087f5b;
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

  /* Searchable Dropdown Styles - Global (not inside media query) */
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
    .customer-tabs {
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

// Add this component BEFORE your CustomerModal component (outside of it)

function SearchableSelect({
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
  label = "",
  required = false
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
    <div className="customer-group">
      {label && (
        <label className={`customer-label ${required ? 'customer-label-required' : ''}`}>
          {label}
        </label>
      )}
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <div className="searchable-wrapper" ref={dropdownRef} style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            className="customer-input"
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
                className="customer-input"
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
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onClick={() => {
                  onCreateNew?.();
                  setIsOpen(false);
                }}
              >
                + Create New {entityName}
              </div>
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onClick={() => {
                  onAdvancedSearch?.();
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
              height: "46px",
              width: "46px",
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



export default function CustomerModal({ isOpen, onClose, onSuccess, editingCustomer }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("basic");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Add state for showing add forms
  const [showAddContact, setShowAddContact] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [showAddDocument, setShowAddDocument] = useState(false);
  const [showAddBankAccount, setShowAddBankAccount] = useState(false);
  const [loadingMeta, setLoadingMeta] = useState(true);

  // Sub-modal visibility
  const [showCreateTerritoryModal, setShowCreateTerritoryModal] = useState(false);
  const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);
  const [showCreateSalesStageModal, setShowCreateSalesStageModal] = useState(false);
  const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);

  // Advanced search state
  const [activeAdvSearch, setActiveAdvSearch] = useState(null); // field name string
  const [advSearchTerm, setAdvSearchTerm] = useState("");

  // Add these state declarations for storing full data objects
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
  const [showCreateSalutationModal, setShowCreateSalutationModal] = useState(false);
  const [showCreateGenderModal, setShowCreateGenderModal] = useState(false);
  const [showCreateSourceModal, setShowCreateSourceModal] = useState(false);
  const [showCreateCustomerGroupModal, setShowCreateCustomerGroupModal] = useState(false);
  const [showCreateTaxCategoryModal, setShowCreateTaxCategoryModal] = useState(false);
  const [showCreatePriceListModal, setShowCreatePriceListModal] = useState(false);
  const [priceListsData, setPriceListsData] = useState([]);
  const [paymentTermsTemplatesData, setPaymentTermsTemplatesData] = useState([]);
  const [showCreatePaymentTermsTemplateModal, setShowCreatePaymentTermsTemplateModal] = useState(false);



  const saveModalState = () => {
    sessionStorage.setItem('customerModalFormData', JSON.stringify(formData));
    sessionStorage.setItem('customerModalActiveTab', activeTab);
    sessionStorage.setItem('customerModalIsOpen', 'true');
    sessionStorage.setItem('navigatingFromCustomerModal', 'true');
  };


  // Main Form Data
  const [formData, setFormData] = useState({
    // Basic Information
    customer_name: "",
    customer_type: "Individual",
    customer_group: "All Customer Groups",
    territory: "All Territories",
    salutation: "",
    gender: "",
    customer_since: new Date().toISOString().split('T')[0],

    // Contact Details
    mobile_no: "",
    email_id: "",
    phone_no: "",
    whatsapp_no: "",
    website: "",

    // Address Information
    addresses: [],

    // Contact Persons
    contacts: [],

    // Tax & Legal
    tax_registration_no: "",
    tax_category: "",
    trade_license_no: "",
    trade_license_expiry: "",
    legal_document: "",

    // Financial Settings
    currency: "INR",
    credit_limit: "",
    payment_terms_template: "",
    price_list: "Standard",
    tax_template: "",
    is_tax_payer: true,

    // CRM & Sales
    lead_source: "",
    sales_person: "",
    account_manager: "",
    lead_source: "",
    campaign: "",
    sales_stage: "",
    customer_category: "",
    annual_revenue: "",
    employee_count: "",

    // Loyalty
    loyalty_program: "",
    loyalty_tier: "",

    // Documents/KYC
    documents: [],

    // Bank Accounts
    bank_accounts: [],

    // Internal Controls
    disabled: false,
    is_frozen: false,
    is_internal_customer: false,
    freeze_reason: "",
    notes: "",

    // Workflow
    status: "Draft"
  });

  // Dropdown Options
  const [meta, setMeta] = useState({
    customer_groups: [],
    territories: [],
    customer_types: [],
    salutations: [],
    tax_categories: [],
    price_lists: [],
    payment_terms: [],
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
    attachment: "",
    verification_status: "Pending"
  });

  const [newBankAccount, setNewBankAccount] = useState({
    bank_name: "",
    branch_name: "",
    account_name: "",
    account_number: "",
    iban: "",
    swift_code: "",
    currency: "INR",
    is_primary_account: false
  });

  // Update these fetch functions to store full data objects

  const fetchTerritories = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTerritoriesData(data); // Now this works
        return data.map(t => t.territory_name);
      }
    } catch (err) {
      console.error("Failed to fetch territories:", err);
    }
    return ["All Territories", "North", "South", "East", "West", "International"];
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
        setPaymentTermsTemplatesData(data); // Store full data for navigation
        return data.map(t => t.template_name); // Return just the names for dropdown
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
      const response = await fetch(`${API_BASE_URL}/genders`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setGendersData(data);
        return data;
      }
    } catch (err) {
      console.error("Failed to fetch genders:", err);
    }
    return ["Male", "Female", "Other"];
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
    return ["All Customer Groups", "Premium", "Regular", "Wholesale", "Government", "International"];
  };

  const refreshSalutations = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(`${API_BASE_URL}/salutations/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSalutationsData(data); // Update full data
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
        setTerritoriesData(data); // Update full data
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
        setCurrenciesData(data); // Update full data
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
        setSalesStagesData(data); // Update full data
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
        setCampaignsData(data); // Update full data
        setMeta(prev => ({ ...prev, campaigns: data.map(c => c.campaign_name) }));
      }
    } catch (err) {
      console.error(err);
    }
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
        setCountriesData(data); // Update full data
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
    } catch (err) {
      console.error(err);
    }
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

  useEffect(() => {
    if (isOpen) {
      // Check if we're returning from navigation
      const navigatingBack = sessionStorage.getItem('navigatingFromCustomerModal') === 'true';
      const savedFormData = sessionStorage.getItem('customerModalFormData');
      const savedActiveTab = sessionStorage.getItem('customerModalActiveTab');

      if (navigatingBack && savedFormData) {
        try {
          const parsedData = JSON.parse(savedFormData);
          setFormData(parsedData);
          if (savedActiveTab) {
            setActiveTab(savedActiveTab);
          }
          // Clear session storage after restoring
          sessionStorage.removeItem('navigatingFromCustomerModal');
          sessionStorage.removeItem('customerModalFormData');
          sessionStorage.removeItem('customerModalActiveTab');
          sessionStorage.removeItem('customerModalIsOpen');
        } catch (err) {
          console.error("Error restoring form data:", err);
        }
      } else {
        // Fresh open - fetch meta data
        fetchMeta();
        if (editingCustomer) {
          loadCustomerData();
        }
      }
    }
  }, [isOpen, editingCustomer]);



  const fetchMeta = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');

      // Fetch all master data in parallel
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
        paymentTermsTemplates  // This is the array of template names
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
        fetchPaymentTermsTemplates(token)  // This returns the template names array
      ]);

      // Also fetch the main meta endpoint for other dropdowns
      const res = await fetch(`${API_BASE_URL}/customers/meta`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      let metaData = {};
      if (res.ok) {
        metaData = await res.json();
      }

      // Update all dropdown options with fetched data
      setMeta(prev => ({
        ...prev,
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
        payment_terms_templates: paymentTermsTemplates,  // Use the fetched array directly
        // Keep other meta data from the endpoint
        customer_types: metaData.customer_types || prev.customer_types,
        loyalty_programs: metaData.loyalty_programs || prev.loyalty_programs,
        customer_categories: metaData.customer_categories || prev.customer_categories,
        document_types: metaData.document_types || prev.document_types,
      }));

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
        customer_group: editingCustomer.customer_group || "All Customer Groups",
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
        currency: editingCustomer.currency || "INR",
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

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Address Management
  const handleAddAddress = () => {
    if (newAddress.building_name || newAddress.street) {
      setFormData(prev => ({
        ...prev,
        addresses: [...prev.addresses, { ...newAddress, id: Date.now().toString() }]
      }));
      // Reset form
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

  // Contact Management
  const handleAddContact = () => {
    if (newContact.first_name) {
      setFormData(prev => ({
        ...prev,
        contacts: [...prev.contacts, { ...newContact, id: Date.now().toString() }]
      }));
      // Reset form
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

  // Document Management
  const handleAddDocument = () => {
    if (newDocument.document_type) {
      setFormData(prev => ({
        ...prev,
        documents: [...prev.documents, { ...newDocument, id: Date.now().toString() }]
      }));
      // Reset form
      setNewDocument({
        document_type: "",
        document_number: "",
        issuing_authority: "",
        issue_date: "",
        expiry_date: "",
        attachment: "",
        verification_status: "Pending"
      });
      setShowAddDocument(false);
    } else {
      setError("Document type is required");
    }
  };

  const removeDocument = (index) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index)
    }));
  };

  // Bank Account Management
  const handleAddBankAccount = () => {
    if (newBankAccount.bank_name && newBankAccount.account_number) {
      setFormData(prev => ({
        ...prev,
        bank_accounts: [...prev.bank_accounts, { ...newBankAccount, id: Date.now().toString() }]
      }));
      // Reset form
      setNewBankAccount({
        bank_name: "",
        branch_name: "",
        account_name: "",
        account_number: "",
        iban: "",
        swift_code: "",
        currency: "INR",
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

  const handleSubmit = async () => {
    if (!formData.customer_name.trim()) {
      setError("Customer name is required");
      return;
    }

    if (!formData.customer_type || formData.customer_type === "") {
      setError("Customer type is required");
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

      // Format data properly for backend
      const submitData = {
        ...formData,
        // Convert empty strings to null for Optional fields
        credit_limit: formData.credit_limit ? parseFloat(formData.credit_limit) : null,
        annual_revenue: formData.annual_revenue ? parseFloat(formData.annual_revenue) : null,
        employee_count: formData.employee_count ? parseInt(formData.employee_count) : null,
        trade_license_expiry: formData.trade_license_expiry || null,

        // Ensure contacts have proper data
        contacts: formData.contacts.map(contact => ({
          ...contact,
          first_name: contact.first_name || null,
          last_name: contact.last_name || null,
          email_id: contact.email_id || null,
          mobile_no: contact.mobile_no || null,
        })),

        // Ensure addresses have proper data
        addresses: formData.addresses.map(address => ({
          ...address,
          building_name: address.building_name || null,
          street: address.street || null,
          city: address.city || null,
          state: address.state || null,
          postal_code: address.postal_code || null,
        })),

        // Ensure documents have proper data
        documents: formData.documents.map(doc => ({
          ...doc,
          document_number: doc.document_number || null,
          issue_date: doc.issue_date || null,
          expiry_date: doc.expiry_date || null,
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
        if (onSuccess) onSuccess();
        onClose();
      } else {
        const errorData = await response.json();
        // Handle FastAPI validation errors properly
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

  const tabs = [
    { id: "basic", label: "Basic Information", icon: User },
    { id: "contact", label: "Contact Details", icon: Phone },
    { id: "address", label: "Address Information", icon: MapPin },
    { id: "tax", label: "Tax & Legal", icon: FileText },
    { id: "financial", label: "Financial Settings", icon: CreditCard },
    { id: "crm", label: "CRM & Sales", icon: Briefcase },
    { id: "documents", label: "Documents / KYC", icon: Upload },
    { id: "controls", label: "Internal Controls", icon: Shield }
  ];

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

  return (
    <>
      <style>{modalCss}</style>
      <style>{addFormStyles}</style>
      <div className="customer-modal-overlay" onClick={onClose}>
        <div className="customer-modal" onClick={e => e.stopPropagation()}>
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
            <button className="customer-close" onClick={onClose}>×</button>
          </div>

          <div className="customer-tabs">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`customer-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                {tab.label}
              </button>
            ))}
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

            {/* Tab 1: Basic Information */}
            {/* Tab 1: Basic Information */}
            {activeTab === "basic" && (
              <div className="customer-tab-content">
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">1</div>
                      <div className="customer-card-title">Identity & Classification</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
                    <div className="customer-grid">
                      <div className="customer-group customer-group-full">
                        <label className="customer-label customer-label-required">Customer Name</label>
                        <input
                          type="text"
                          className="customer-input"
                          value={formData.customer_name}
                          onChange={e => handleChange("customer_name", e.target.value)}
                          placeholder="Enter customer/organization name"
                          autoFocus
                        />
                      </div>

                      {/* Customer Type - Static Dropdown */}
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

                      {/* Customer Group */}
                      <SearchableSelect
                        options={meta.customer_groups}
                        value={formData.customer_group}
                        onChange={(val) => handleChange("customer_group", val)}
                        placeholder="Select customer group..."
                        entityName="Customer Group"
                        onCreateNew={() => {
                          saveModalState();
                          setShowCreateCustomerGroupModal(true);
                        }}
                        onAdvancedSearch={() => setActiveAdvSearch("customer_group")}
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
                      />

                      {/* Territory */}
                      <SearchableSelect
                        options={meta.territories}
                        value={formData.territory}
                        onChange={(val) => handleChange("territory", val)}
                        placeholder="Select territory..."
                        entityName="Territory"
                        onCreateNew={() => setShowCreateTerritoryModal(true)}  // Use modal, not navigation
                        onAdvancedSearch={() => setActiveAdvSearch("territory")}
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
                      />

                      {/* Salutation */}
                      <SearchableSelect
                        options={meta.salutations}
                        value={formData.salutation}
                        onChange={(val) => handleChange("salutation", val)}
                        placeholder="Select salutation..."
                        entityName="Salutation"
                        onCreateNew={() => setShowCreateSalutationModal(true)}  // ← Open the modal
                        onAdvancedSearch={() => setActiveAdvSearch("salutation")}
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


                      {/* Gender */}
                      <SearchableSelect
                        options={meta.genders}
                        value={formData.gender}
                        onChange={(val) => handleChange("gender", val)}
                        placeholder="Select gender..."
                        entityName="Gender"
                        onCreateNew={() => setShowCreateGenderModal(true)}  // ← Open gender modal
                        onAdvancedSearch={() => setActiveAdvSearch("gender")}
                        canNavigate={true}
                        onNavigateToDetail={() => {
                          if (formData.gender && gendersData.length > 0) {
                            const found = gendersData.find(g => g === formData.gender);
                            if (found) {
                              saveModalState();
                              navigate(`/genders/${encodeURIComponent(formData.gender)}`);
                            }
                          }
                        }}
                        label="Gender"
                      />

                      {/* Customer Since */}
                      <div className="customer-group">
                        <label className="customer-label">Customer Since</label>
                        <input
                          type="date"
                          className="customer-input"
                          value={formData.customer_since}
                          onChange={e => handleChange("customer_since", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Contact Details */}
            {activeTab === "contact" && (
              <div className="customer-tab-content">
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">2</div>
                      <div className="customer-card-title">Communication Channels</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
                    <div className="customer-grid">
                      <div className="customer-group">
                        <label className="customer-label">Mobile Number</label>
                        <input
                          type="tel"
                          className="customer-input"
                          value={formData.mobile_no}
                          onChange={e => handleChange("mobile_no", e.target.value)}
                          placeholder="+91 XXXXXXXXXX"
                        />
                      </div>
                      <div className="customer-group">
                        <label className="customer-label">Email ID</label>
                        <input
                          type="email"
                          className="customer-input"
                          value={formData.email_id}
                          onChange={e => handleChange("email_id", e.target.value)}
                          placeholder="customer@example.com"
                        />
                      </div>
                      <div className="customer-group">
                        <label className="customer-label">Phone Number</label>
                        <input
                          type="tel"
                          className="customer-input"
                          value={formData.phone_no}
                          onChange={e => handleChange("phone_no", e.target.value)}
                          placeholder="Landline number"
                        />
                      </div>
                      <div className="customer-group">
                        <label className="customer-label">WhatsApp Number</label>
                        <input
                          type="tel"
                          className="customer-input"
                          value={formData.whatsapp_no}
                          onChange={e => handleChange("whatsapp_no", e.target.value)}
                          placeholder="WhatsApp number"
                        />
                      </div>
                      <div className="customer-group customer-group-full">
                        <label className="customer-label">Website</label>
                        <input
                          type="url"
                          className="customer-input"
                          value={formData.website}
                          onChange={e => handleChange("website", e.target.value)}
                          placeholder="https://example.com"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Persons Section */}
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">3</div>
                      <div className="customer-card-title">Contact Persons</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
                    <div className="child-table-container">
                      <table className="child-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Designation</th>
                            <th>Email</th>
                            <th>Mobile</th>
                            <th>Primary</th>
                            <th style={{ width: '60px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formData.contacts.map((contact, idx) => (
                            <tr key={idx}>
                              <td>{contact.first_name} {contact.last_name}</td>
                              <td>{contact.designation || '—'}</td>
                              <td>{contact.email_id || '—'}</td>
                              <td>{contact.mobile_no || '—'}</td>
                              <td>{contact.is_primary_contact ? '✓' : ''}</td>
                              <td>
                                <div className="child-table-actions">
                                  <button className="child-btn child-btn-delete" onClick={() => removeContact(idx)}>
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {!showAddContact ? (
                      <div className="add-row-btn" onClick={() => setShowAddContact(true)}>
                        <Plus size={14} /> Add Contact Person
                      </div>
                    ) : (
                      <div className="add-form">
                        <div className="add-form-title">New Contact Person</div>
                        <div className="add-form-grid">
                          <input
                            type="text"
                            className="customer-input"
                            placeholder="First Name *"
                            value={newContact.first_name}
                            onChange={e => setNewContact({ ...newContact, first_name: e.target.value })}
                          />
                          <input
                            type="text"
                            className="customer-input"
                            placeholder="Last Name"
                            value={newContact.last_name}
                            onChange={e => setNewContact({ ...newContact, last_name: e.target.value })}
                          />
                          <input
                            type="text"
                            className="customer-input"
                            placeholder="Designation"
                            value={newContact.designation}
                            onChange={e => setNewContact({ ...newContact, designation: e.target.value })}
                          />
                          <input
                            type="text"
                            className="customer-input"
                            placeholder="Department"
                            value={newContact.department}
                            onChange={e => setNewContact({ ...newContact, department: e.target.value })}
                          />
                          <input
                            type="email"
                            className="customer-input"
                            placeholder="Email"
                            value={newContact.email_id}
                            onChange={e => setNewContact({ ...newContact, email_id: e.target.value })}
                          />
                          <input
                            type="tel"
                            className="customer-input"
                            placeholder="Mobile"
                            value={newContact.mobile_no}
                            onChange={e => setNewContact({ ...newContact, mobile_no: e.target.value })}
                          />
                        </div>
                        <div className="customer-checkbox-group">
                          <label className="customer-checkbox">
                            <input
                              type="checkbox"
                              checked={newContact.is_primary_contact}
                              onChange={e => setNewContact({ ...newContact, is_primary_contact: e.target.checked })}
                            />
                            <span>Primary Contact</span>
                          </label>
                        </div>
                        <div className="add-form-actions">
                          <button className="add-form-btn add-form-btn-secondary" onClick={() => setShowAddContact(false)}>
                            Cancel
                          </button>
                          <button className="add-form-btn add-form-btn-primary" onClick={handleAddContact}>
                            Add Contact
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Address Information */}
            {activeTab === "address" && (
              <div className="customer-tab-content">
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">4</div>
                      <div className="customer-card-title">Addresses</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
                    <div className="child-table-container">
                      <table className="child-table">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Address</th>
                            <th>City</th>
                            <th>Country</th>
                            <th>Primary</th>
                            <th style={{ width: '60px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formData.addresses.map((address, idx) => (
                            <tr key={idx}>
                              <td>{address.address_type}</td>
                              <td>{address.building_name} {address.street}</td>
                              <td>{address.city || '—'}</td>
                              <td>{address.country}</td>
                              <td>{address.is_primary_address ? '✓' : ''}</td>
                              <td>
                                <div className="child-table-actions">
                                  <button className="child-btn child-btn-delete" onClick={() => removeAddress(idx)}>
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {!showAddAddress ? (
                      <div className="add-row-btn" onClick={() => setShowAddAddress(true)}>
                        <Plus size={14} /> Add Address
                      </div>
                    ) : (
                      <div className="add-form">
                        <div className="add-form-title">New Address</div>
                        <div className="add-form-grid">
                          <div className="info-field">
                            <span className="info-label">Type</span>
                            <select
                              className="customer-select"
                              value={newAddress.address_type}
                              onChange={e => setNewAddress({ ...newAddress, address_type: e.target.value })}
                            >
                              <option value="Billing">Billing</option>
                              <option value="Shipping">Shipping</option>
                              <option value="Office">Office</option>
                              <option value="Home">Home</option>
                            </select>
                          </div>

                          <div className="info-field">
                            <span className="info-label">Building Name</span>
                            <input
                              type="text"
                              className="customer-input"
                              placeholder="Building Name"
                              value={newAddress.building_name}
                              onChange={e => setNewAddress({ ...newAddress, building_name: e.target.value })}
                            />
                          </div>

                          <div className="info-field">
                            <span className="info-label">Street</span>
                            <input
                              type="text"
                              className="customer-input"
                              placeholder="Street"
                              value={newAddress.street}
                              onChange={e => setNewAddress({ ...newAddress, street: e.target.value })}
                            />
                          </div>

                          <div className="info-field">
                            <span className="info-label">City</span>
                            <input
                              type="text"
                              className="customer-input"
                              placeholder="City"
                              value={newAddress.city}
                              onChange={e => setNewAddress({ ...newAddress, city: e.target.value })}
                            />
                          </div>

                          <div className="info-field">
                            <span className="info-label">State</span>
                            <input
                              type="text"
                              className="customer-input"
                              placeholder="State"
                              value={newAddress.state}
                              onChange={e => setNewAddress({ ...newAddress, state: e.target.value })}
                            />
                          </div>

                          {/* Country - Searchable Dropdown from Backend */}
                          <div className="info-field">
                            <span className="info-label">Country</span>
                            <SearchableSelect
                              options={meta.countries}
                              value={newAddress.country}
                              onChange={(val) => setNewAddress({ ...newAddress, country: val })}
                              placeholder="Select country..."
                              entityName="Country"
                              onCreateNew={() => setShowCreateCountryModal(true)}
                              onAdvancedSearch={() => setActiveAdvSearch("country")}
                              canNavigate={true}
                              onNavigateToDetail={() => {
                                if (newAddress.country && countriesData.length > 0) {
                                  const found = countriesData.find(c => c.country_name === newAddress.country);
                                  if (found?.id) {
                                    saveModalState();
                                    navigate(`/countries/${found.id}`);
                                  }
                                }
                              }}
                            />
                          </div>

                          <div className="info-field">
                            <span className="info-label">Postal Code</span>
                            <input
                              type="text"
                              className="customer-input"
                              placeholder="Postal Code"
                              value={newAddress.postal_code}
                              onChange={e => setNewAddress({ ...newAddress, postal_code: e.target.value })}
                            />
                          </div>
                        </div>

                        <div className="customer-checkbox-group">
                          <label className="customer-checkbox">
                            <input
                              type="checkbox"
                              checked={newAddress.is_primary_address}
                              onChange={e => setNewAddress({ ...newAddress, is_primary_address: e.target.checked })}
                            />
                            <span>Primary Address</span>
                          </label>
                          <label className="customer-checkbox">
                            <input
                              type="checkbox"
                              checked={newAddress.is_billing_address}
                              onChange={e => setNewAddress({ ...newAddress, is_billing_address: e.target.checked })}
                            />
                            <span>Billing Address</span>
                          </label>
                          <label className="customer-checkbox">
                            <input
                              type="checkbox"
                              checked={newAddress.is_shipping_address}
                              onChange={e => setNewAddress({ ...newAddress, is_shipping_address: e.target.checked })}
                            />
                            <span>Shipping Address</span>
                          </label>
                        </div>

                        <div className="add-form-actions">
                          <button className="add-form-btn add-form-btn-secondary" onClick={() => setShowAddAddress(false)}>
                            Cancel
                          </button>
                          <button className="add-form-btn add-form-btn-primary" onClick={handleAddAddress}>
                            Add Address
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Tax & Legal */}
            {activeTab === "tax" && (
              <div className="customer-tab-content">
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">5</div>
                      <div className="customer-card-title">Tax & Legal Information</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
                    <div className="customer-grid">
                      {/* Tax Category */}
                      <SearchableSelect
                        options={meta.tax_categories}
                        value={formData.tax_category}
                        onChange={(val) => handleChange("tax_category", val)}
                        placeholder="Select tax category..."
                        entityName="Tax Category"
                        onCreateNew={() => {
                          saveModalState();
                          setShowCreateTaxCategoryModal(true);
                        }}
                        onAdvancedSearch={() => setActiveAdvSearch("tax_category")}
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

                      {/* Tax Registration No */}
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

                      {/* Trade License No */}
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

                      {/* Trade License Expiry */}
                      <div className="customer-group">
                        <label className="customer-label">Trade License Expiry</label>
                        <input
                          type="date"
                          className="customer-input"
                          value={formData.trade_license_expiry}
                          onChange={e => handleChange("trade_license_expiry", e.target.value)}
                        />
                      </div>

                      {/* Is Tax Payer */}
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
                  </div>
                </div>
              </div>
            )}

            {/* Tab 5: Financial Settings */}
            {activeTab === "financial" && (
              <div className="customer-tab-content">
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">6</div>
                      <div className="customer-card-title">Financial Configuration</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
                    <div className="customer-grid">
                      {/* Currency */}
                      <SearchableSelect
                        options={meta.currencies}
                        value={formData.currency}
                        onChange={(val) => handleChange("currency", val)}
                        placeholder="Select currency..."
                        entityName="Currency"
                        onCreateNew={() => setShowCreateCurrencyModal(true)}
                        onAdvancedSearch={() => setActiveAdvSearch("currency")}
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

                      {/* Price List */}
                      <SearchableSelect
                        options={meta.price_lists}
                        value={formData.price_list}
                        onChange={(val) => handleChange("price_list", val)}
                        placeholder="Select price list..."
                        entityName="Price List"
                        onCreateNew={() => {
                          saveModalState();
                          setShowCreatePriceListModal(true);
                        }}
                        onAdvancedSearch={() => setActiveAdvSearch("price_list")}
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

                      {/* Payment Terms Template - NEW */}
                      <SearchableSelect
                        options={meta.payment_terms_templates || []}
                        value={formData.payment_terms_template}
                        onChange={(val) => handleChange("payment_terms_template", val)}
                        placeholder="Select payment terms template..."
                        entityName="Payment Terms Template"
                        onCreateNew={() => {
                          saveModalState();
                          setShowCreatePaymentTermsTemplateModal(true);  // You need to add this state
                        }}
                        onAdvancedSearch={() => setActiveAdvSearch("payment_terms_template")}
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

                      {/* Credit Limit */}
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
                  </div>
                </div>

                {/* Bank Accounts Section */}
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">7</div>
                      <div className="customer-card-title">Bank Accounts</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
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
                              <td>{bank.bank_name}</td>
                              <td>{bank.account_name}</td>
                              <td>{bank.account_number}</td>
                              <td>{bank.iban || '—'}</td>
                              <td>{bank.is_primary_account ? '✓' : ''}</td>
                              <td>
                                <div className="child-table-actions">
                                  <button className="child-btn child-btn-delete" onClick={() => removeBankAccount(idx)}>
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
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
                </div>
              </div>
            )}
            {/* Tab 6: CRM & Sales */}
            {activeTab === "crm" && (
              <div className="customer-tab-content">
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">8</div>
                      <div className="customer-card-title">Sales & Marketing Profile</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
                    <div className="customer-grid">
                      {/* Lead Source */}
                      <SearchableSelect
                        options={meta.lead_sources}
                        value={formData.lead_source}
                        onChange={(val) => handleChange("lead_source", val)}
                        placeholder="Select lead source..."
                        entityName="Source"
                        onCreateNew={() => setShowCreateSourceModal(true)}  // ← Open source modal
                        onAdvancedSearch={() => setActiveAdvSearch("lead_source")}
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

                      {/* Sales Stage */}
                      <SearchableSelect
                        options={meta.sales_stages}
                        value={formData.sales_stage}
                        onChange={(val) => handleChange("sales_stage", val)}
                        placeholder="Select sales stage..."
                        entityName="Sales Stage"
                        onCreateNew={() => setShowCreateSalesStageModal(true)}
                        onAdvancedSearch={() => setActiveAdvSearch("sales_stage")}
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


                      {/* Customer Category */}
                      <SearchableSelect
                        options={meta.customer_categories}
                        value={formData.customer_category}
                        onChange={(val) => handleChange("customer_category", val)}
                        placeholder="Select customer category..."
                        entityName="Customer Category"
                        onCreateNew={() => alert("Create new customer category")}
                        onAdvancedSearch={() => setActiveAdvSearch("customer_category")}  // ← CHANGE THIS
                        label="Customer Category"
                      />

                      {/* Loyalty Program */}
                      <SearchableSelect
                        options={meta.loyalty_programs}
                        value={formData.loyalty_program}
                        onChange={(val) => handleChange("loyalty_program", val)}
                        placeholder="Select loyalty program..."
                        entityName="Loyalty Program"
                        onCreateNew={() => alert("Create new loyalty program")}
                        onAdvancedSearch={() => setActiveAdvSearch("loyalty_program")}  // ← CHANGE THIS
                        label="Loyalty Program"
                      />

                      {/* Sales Person */}
                      <div className="customer-group">
                        <label className="customer-label">Sales Person</label>
                        <input
                          type="text"
                          className="customer-input"
                          value={formData.sales_person}
                          onChange={e => handleChange("sales_person", e.target.value)}
                          placeholder="Assigned sales person"
                        />
                      </div>

                      {/* Account Manager */}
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

                      {/* Campaign */}
                      <SearchableSelect
                        options={meta.campaigns}
                        value={formData.campaign}
                        onChange={(val) => handleChange("campaign", val)}
                        placeholder="Select campaign..."
                        entityName="Campaign"
                        onCreateNew={() => {
                          saveModalState();
                          navigate('/campaigns/new');
                        }}
                        onAdvancedSearch={() => setActiveAdvSearch("campaign")}
                        canNavigate={true}
                        onNavigateToDetail={() => {
                          if (formData.campaign && campaignsData.length > 0) {
                            const found = campaignsData.find(c => c.campaign_name === formData.campaign);
                            if (found?.id) {
                              saveModalState();
                              navigate(`/campaigns/${found.id}`);
                            }
                          }
                        }}
                        label="Campaign"
                      />


                      {/* Annual Revenue */}
                      <div className="customer-group">
                        <label className="customer-label">Annual Revenue</label>
                        <input
                          type="number"
                          className="customer-input"
                          value={formData.annual_revenue}
                          onChange={e => handleChange("annual_revenue", e.target.value)}
                          placeholder="Annual revenue"
                        />
                      </div>

                      {/* Employee Count */}
                      <div className="customer-group">
                        <label className="customer-label">Employee Count</label>
                        <input
                          type="number"
                          className="customer-input"
                          value={formData.employee_count}
                          onChange={e => handleChange("employee_count", e.target.value)}
                          placeholder="Number of employees"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 7: Documents / KYC */}
            {activeTab === "documents" && (
              <div className="customer-tab-content">
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">9</div>
                      <div className="customer-card-title">KYC & Documents</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
                    <div className="child-table-container">
                      <table className="child-table">
                        <thead>
                          <tr>
                            <th>Document Type</th>
                            <th>Document Number</th>
                            <th>Issue Date</th>
                            <th>Expiry Date</th>
                            <th>Status</th>
                            <th style={{ width: '60px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formData.documents.map((doc, idx) => (
                            <tr key={idx}>
                              <td>{doc.document_type}</td>
                              <td>{doc.document_number || '—'}</td>
                              <td>{doc.issue_date || '—'}</td>
                              <td>{doc.expiry_date || '—'}</td>
                              <td>
                                <span className={`status-badge ${doc.verification_status === 'Verified' ? 'active' : 'pending'}`}>
                                  {doc.verification_status}
                                </span>
                              </td>
                              <td>
                                <div className="child-table-actions">
                                  <button className="child-btn child-btn-delete" onClick={() => removeDocument(idx)}>
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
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
                          <select
                            className="customer-select"
                            value={newDocument.document_type}
                            onChange={e => setNewDocument({ ...newDocument, document_type: e.target.value })}
                          >
                            <option value="">Select Document Type</option>
                            {meta.document_types?.map(d => <option key={d} value={d}>{d}</option>)}
                          </select>
                          <input
                            type="text"
                            className="customer-input"
                            placeholder="Document Number"
                            value={newDocument.document_number}
                            onChange={e => setNewDocument({ ...newDocument, document_number: e.target.value })}
                          />
                          <input
                            type="date"
                            className="customer-input"
                            placeholder="Issue Date"
                            value={newDocument.issue_date}
                            onChange={e => setNewDocument({ ...newDocument, issue_date: e.target.value })}
                          />
                          <input
                            type="date"
                            className="customer-input"
                            placeholder="Expiry Date"
                            value={newDocument.expiry_date}
                            onChange={e => setNewDocument({ ...newDocument, expiry_date: e.target.value })}
                          />
                        </div>
                        <div className="add-form-actions">
                          <button className="add-form-btn add-form-btn-secondary" onClick={() => setShowAddDocument(false)}>
                            Cancel
                          </button>
                          <button className="add-form-btn add-form-btn-primary" onClick={handleAddDocument}>
                            Add Document
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 8: Internal Controls */}
            {activeTab === "controls" && (
              <div className="customer-tab-content">
                <div className="customer-card">
                  <div className="customer-card-header">
                    <div className="customer-card-header-left">
                      <div className="customer-card-number">10</div>
                      <div className="customer-card-title">Access & Restrictions</div>
                    </div>
                  </div>
                  <div className="customer-card-body">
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
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="customer-footer">
            <div className="customer-footer-hint">
              Fields marked <span>*</span> are required
            </div>
            <div className="customer-footer-actions">
              <button type="button" className="customer-btn customer-btn-secondary" onClick={onClose}>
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
      {/* Sub-modals */}
      {showCreateTerritoryModal && (
        <div className="sub-modal-overlay" onClick={() => setShowCreateTerritoryModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 800 }}>
            <NewTerritoryPage
              isOpen={showCreateTerritoryModal}
              onClose={() => setShowCreateTerritoryModal(false)}
              onSuccess={async (newTerritoryName) => {
                await refreshTerritories();
                if (newTerritoryName) {
                  handleChange("territory", newTerritoryName);
                }
                setShowCreateTerritoryModal(false);
              }}
            />
          </div>
        </div>
      )}

      {showCreateCurrencyModal && (
        <CurrencyCreateForm
          isOpen={showCreateCurrencyModal}
          onClose={() => setShowCreateCurrencyModal(false)}
          onSuccess={async (newCurrencyName) => {
            await refreshCurrencies();
            if (newCurrencyName) {
              handleChange("currency", newCurrencyName);
            }
            setShowCreateCurrencyModal(false);
          }}
        />
      )}

      {showCreateSalesStageModal && (
        <SalesStageModal
          isOpen={showCreateSalesStageModal}
          onClose={() => setShowCreateSalesStageModal(false)}
          isEditing={false}
          editingStage={null}
          onSuccess={async (newName) => {
            await refreshSalesStages();
            if (newName) {
              handleChange("sales_stage", newName);
            }
            setShowCreateSalesStageModal(false);
          }}
        />
      )}
      {showCreateTaxCategoryModal && (
        <TaxCategoryModal
          isOpen={showCreateTaxCategoryModal}
          onClose={() => setShowCreateTaxCategoryModal(false)}
          onSubmit={async (newTaxCategory) => {
            await refreshTaxCategories();
            if (newTaxCategory?.title) {
              handleChange("tax_category", newTaxCategory.title);
            }
            setShowCreateTaxCategoryModal(false);
          }}
          initialData={null}
          isEditing={false}
        />
      )}
      {showCreatePaymentTermsTemplateModal && (
        <div className="sub-modal-overlay" onClick={() => setShowCreatePaymentTermsTemplateModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "90vw", maxWidth: 1200 }}>
            <PaymentTermsTemplateModal
              isOpen={showCreatePaymentTermsTemplateModal}
              onClose={() => setShowCreatePaymentTermsTemplateModal(false)}
              onSuccess={async (newTemplate) => {
                await refreshPaymentTermsTemplates();
                if (newTemplate?.template_name) {
                  handleChange("payment_terms_template", newTemplate.template_name);
                }
                setShowCreatePaymentTermsTemplateModal(false);
              }}
              isEditing={false}
              initialData={null}
            />
          </div>
        </div>
      )}
      {/* Create Salutation Modal */}
      {showCreateSalutationModal && (
        <AddSalutation
          isOpen={showCreateSalutationModal}
          onClose={() => setShowCreateSalutationModal(false)}
          onSuccess={async (newSalutationName) => {
            await refreshSalutations();
            if (newSalutationName) {
              handleChange("salutation", newSalutationName);
            }
            setShowCreateSalutationModal(false);
          }}
        />
      )}

      {showCreateCustomerGroupModal && (
        <CustomerGroupModal
          isOpen={showCreateCustomerGroupModal}
          onClose={() => setShowCreateCustomerGroupModal(false)}
          onSubmit={async (newGroup) => {
            await refreshCustomerGroups();
            if (newGroup?.group_name) {
              handleChange("customer_group", newGroup.group_name);
            }
            setShowCreateCustomerGroupModal(false);
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {/* Create Gender Modal */}
      {showCreateGenderModal && (
        <NewGenderPage
          isOpen={showCreateGenderModal}
          onClose={() => setShowCreateGenderModal(false)}
          onSuccess={async (newGenderName) => {
            await refreshGenders();
            if (newGenderName) {
              handleChange("gender", newGenderName);
            }
            setShowCreateGenderModal(false);
          }}
        />
      )}

      {/* Create Source Modal */}
      {showCreateSourceModal && (
        <NewSourcePage
          isOpen={showCreateSourceModal}
          onClose={() => setShowCreateSourceModal(false)}
          onSuccess={async (newSourceName) => {
            await refreshSources();
            if (newSourceName) {
              handleChange("lead_source", newSourceName);
            }
            setShowCreateSourceModal(false);
          }}
        />
      )}

      {showCreateCountryModal && (
        <CountryCreateForm
          isOpen={showCreateCountryModal}
          onClose={() => setShowCreateCountryModal(false)}
          onSuccess={async (newCountryName) => {
            await refreshCountries();
            if (newCountryName) {
              setNewAddress({ ...newAddress, country: newCountryName });
            }
            setShowCreateCountryModal(false);
          }}
        />
      )}

      {showCreatePriceListModal && (
        <PriceListModal
          isOpen={showCreatePriceListModal}
          onClose={() => setShowCreatePriceListModal(false)}
          onSubmit={async (newPriceList) => {
            await refreshPriceLists();
            if (newPriceList?.price_list_name) {
              handleChange("price_list", newPriceList.price_list_name);
            }
            setShowCreatePriceListModal(false);
          }}
          initialData={null}
          isEditing={false}
        />
      )}

      {/* Advanced Search Modal */}
      {activeAdvSearch && (
        <AdvancedSearchModal
          title={activeAdvSearch.replace(/_/g, " ")}
          options={
            activeAdvSearch === "territory" ? meta.territories :
              activeAdvSearch === "currency" ? meta.currencies :
                activeAdvSearch === "payment_terms" ? meta.payment_terms :
                  activeAdvSearch === "lead_source" ? meta.lead_sources :
                    activeAdvSearch === "sales_stage" ? meta.sales_stages :
                      activeAdvSearch === "tax_category" ? meta.tax_categories :
                        activeAdvSearch === "customer_group" ? meta.customer_groups :
                          activeAdvSearch === "price_list" ? meta.price_lists :
                            activeAdvSearch === "country" ? meta.countries :
                              activeAdvSearch === "campaign" ? meta.campaigns :
                                activeAdvSearch === "salutation" ? meta.salutations :
                                  activeAdvSearch === "gender" ? meta.genders :
                                    activeAdvSearch === "customer_category" ? meta.customer_categories :
                                      activeAdvSearch === "loyalty_program" ? meta.loyalty_programs :
                                        activeAdvSearch === "payment_terms_template" ? meta.payment_terms_templates :
                                          []
          }
          onSelect={(val) => handleChange(activeAdvSearch, val)}
          onClose={() => setActiveAdvSearch(null)}
        />
      )}
    </>
  );
}