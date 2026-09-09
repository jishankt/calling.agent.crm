import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import {
  X,
  Building2,
  Globe,
  MapPin,
  Briefcase,
  Calendar,
  ShieldCheck,
  FileText,
  Info,
  Plus,
  Search
} from "lucide-react";
import { API_BASE_URL } from "../../config";

// Import the modal components
import CountryCreateForm from "../country/CountryCreateForm";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";

const INITIAL_FORM = {
  company_name: "", abbr: "", default_currency: "", country: "",
  is_group: false, default_holiday_list: "", default_letter_head: "",
  tax_id: "", domain: "", date_of_establishment: "", parent_company_id: "",
  registration_details: "", allow_lead_distribution: false, lead_distribution_type: ""
};

// --- ADVANCED SEARCH MODAL ---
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
    <div className="company-sub-modal-overlay" onClick={onClose}>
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
            fontSize: 24, cursor: "pointer", color: "#64748b",
            padding: "4px 8px", borderRadius: "8px"
          }}
            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            —
          </button>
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
              className="company-input"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="Examples: Tech%, %Corp, %Solutions%"
              style={{ width: "100%" }}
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
            <button
              onClick={onClose}
              style={{
                padding: "10px 24px",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 600,
                background: "white",
                border: "1.5px solid #e2e8f0",
                color: "#475569",
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              style={{
                padding: "10px 24px",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 600,
                background: "#099268",
                color: "white",
                border: "none",
                cursor: "pointer"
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

// --- SEARCHABLE SELECT SUB-COMPONENT ---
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
  const inputRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayValue = value || searchTerm;

  const filteredOptions = (options || []).filter(opt => {
    if (!opt) return false;
    return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
  });

  return (
    <div className="company-group" style={{ position: "relative" }}>
      {label && (
        <label className={`company-label ${required ? "company-label-required" : ""}`}>
          {label}
        </label>
      )}
      <div style={{ display: "flex", gap: "8px", alignItems: "center", width: "100%" }}>
        <div style={{ flex: 1, position: "relative" }}>
          <input
            ref={inputRef}
            type="text"
            className="company-input"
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
            <div
              ref={dropdownRef}
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "#fff",
                border: "1.5px solid #e2e8f0",
                borderRadius: "12px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                zIndex: 100000,
                maxHeight: "300px",
                overflowY: "auto",
                marginTop: "4px"
              }}
            >
              <div style={{ padding: "8px", borderBottom: "1px solid #e2e8f0" }}>
                <input
                  type="text"
                  className="company-input"
                  style={{
                    width: "100%",
                    height: "36px",
                    fontSize: "13px",
                    padding: "0 12px"
                  }}
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
              </div>
              
              <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                {filteredOptions.length > 0 ? (
                  filteredOptions.slice(0, 20).map((opt) => (
                    <div
                      key={opt}
                      className="dropdown-item"
                      onClick={() => {
                        onChange(opt);
                        setIsOpen(false);
                        setSearchTerm("");
                      }}
                      style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                    >
                      {opt}
                    </div>
                  ))
                ) : (
                  <div className="dropdown-item" style={{ color: "#868e96", fontStyle: "italic", padding: "10px 16px" }}>
                    No results found
                  </div>
                )}
              </div>
              
              <div style={{ borderTop: "1px solid #e2e8f0", marginTop: "4px" }}>
                <div
                  className="dropdown-item"
                  style={{ color: "#099268", fontWeight: 600, cursor: "pointer", padding: "10px 16px" }}
                  onClick={() => {
                    onCreateNew?.();
                    setIsOpen(false);
                  }}
                >
                  <Plus size={14} style={{ display: "inline", marginRight: "8px" }} />
                  Create New {entityName}
                </div>
                <div
                  className="dropdown-item"
                  style={{ color: "#6b7280", fontWeight: 500, cursor: "pointer", padding: "10px 16px", borderTop: "1px solid #e2e8f0" }}
                  onClick={() => {
                    onAdvancedSearch?.();
                    setIsOpen(false);
                  }}
                >
                  <Search size={14} style={{ display: "inline", marginRight: "8px" }} />
                  Advanced Search
                </div>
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
              borderRadius: "10px",
              background: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
            title={`View ${value} details`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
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

// --- MAIN COMPONENT ---
export default function CompanyCreateModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [coaNote, setCoaNote] = useState(null);
  
  // Advanced search state
  const [activeAdvSearch, setActiveAdvSearch] = useState(null);
  const [advSearchOptions, setAdvSearchOptions] = useState([]);
  const [advSearchField, setAdvSearchField] = useState("");
  
  // Modal states for create new
  const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);
  const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);
  const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
  
  // Track which field triggered the modal
  const [pendingField, setPendingField] = useState(null);
  
  // Data arrays from backend
  const [companiesRaw, setCompaniesRaw] = useState([]);
  const [countriesRaw, setCountriesRaw] = useState([]);
  const [currenciesRaw, setCurrenciesRaw] = useState([]);

  // Save modal state for navigation (for company detail navigation)
  const saveModalState = () => {
    sessionStorage.setItem('companyModalFormData', JSON.stringify(formData));
    sessionStorage.setItem('companyModalIsOpen', 'true');
    sessionStorage.setItem('navigatingFromCompanyModal', 'true');
  };

  useEffect(() => {
    if (isOpen) {
      const navigatingBack = sessionStorage.getItem('navigatingFromCompanyModal') === 'true';
      const savedFormData = sessionStorage.getItem('companyModalFormData');
      
      if (navigatingBack && savedFormData) {
        try {
          const parsedData = JSON.parse(savedFormData);
          setFormData(parsedData);
          sessionStorage.removeItem('navigatingFromCompanyModal');
          sessionStorage.removeItem('companyModalFormData');
          sessionStorage.removeItem('companyModalIsOpen');
        } catch (err) {
          console.error("Error restoring form data:", err);
        }
      } else {
        setFormData(initialData || INITIAL_FORM);
        fetchParentCompanies();
        fetchCountries();
        fetchCurrencies();
      }
    }
  }, [isOpen, initialData]);

  const fetchParentCompanies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompaniesRaw(data);
      }
    } catch (e) { console.error(e); }
  };

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/countries?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCountriesRaw(data);
      }
    } catch (e) { console.error("Error fetching countries", e); }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/currencies?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrenciesRaw(data.filter(c => c.enabled));
      }
    } catch (e) { console.error("Error fetching currencies", e); }
  };

  // Refresh functions
  const refreshCountries = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/countries?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCountriesRaw(data);
        return data;
      }
    } catch (e) { console.error("Error refreshing countries", e); }
    return [];
  };

  const refreshCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/currencies?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrenciesRaw(data.filter(c => c.enabled));
        return data;
      }
    } catch (e) { console.error("Error refreshing currencies", e); }
    return [];
  };

  const refreshParentCompanies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompaniesRaw(data);
        return data;
      }
    } catch (e) { console.error("Error refreshing parent companies", e); }
    return [];
  };

  // Helper Lookups
  const getParentCompanyName = (id) => {
    if (!id) return "";
    const found = companiesRaw.find(c => c.id === id);
    return found ? found.company_name : id;
  };

  const getParentCompanyId = (name) => {
    if (!name) return "";
    const found = companiesRaw.find(c => c.company_name === name);
    return found ? found.id : "";
  };

  const getCountryId = (name) => {
    if (!name) return "";
    const found = countriesRaw.find(c => c.country_name === name);
    return found ? found.id : "";
  };

  const getCurrencyId = (name) => {
    if (!name) return "";
    // Currency name might have symbol like "INR (?)"
    const cleanName = name.split(' ')[0];
    const found = currenciesRaw.find(c => c.currency_name === cleanName);
    return found ? found.id : "";
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleAdvancedSearch = (field, optionsList) => {
    setAdvSearchField(field);
    setAdvSearchOptions(optionsList);
    setActiveAdvSearch(true);
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setLoading(true);

    const payload = { ...formData };
    if (!payload.date_of_establishment) payload.date_of_establishment = null;
    if (!payload.parent_company_id) payload.parent_company_id = null;

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const url = isEditing ? `${API_BASE_URL}/companies/${initialData.id}` : `${API_BASE_URL}/companies`;
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const savedData = await response.json();
        // Show info banner if a generic CoA template was applied
        if (savedData.coa_note) {
          setCoaNote(savedData.coa_note);
          setTimeout(() => {
            if (onSubmit) onSubmit(savedData);
            if (!isEditing) setFormData(INITIAL_FORM);
            setCoaNote(null);
            if (onClose) onClose();
            else window.history.back();
          }, 6000);
        } else {
          if (onSubmit) onSubmit(savedData);
          if (!isEditing) setFormData(INITIAL_FORM);
          if (onClose) onClose();
          else window.history.back();
        }
      } else {
        const err = await response.json();
        alert(err.detail || "Error saving company");
      }
    } catch (error) {
      console.error(error);
      alert("Error saving company");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .company-overlay {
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

        .company-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: companySlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes companySlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .company-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .company-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .company-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .company-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .company-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .company-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .company-close {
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

        .company-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        .company-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .company-body::-webkit-scrollbar { width: 6px; }
        .company-body::-webkit-scrollbar-track { background: transparent; }
        .company-body::-webkit-scrollbar-thumb { background: #d0cde8; border-radius: 10px; }

        .company-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          align-items: start;
        }

        .company-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: visible;
          margin-bottom: 24px;
        }

        .company-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .company-card-number {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .company-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .company-card-body {
          padding: 24px;
        }

        .company-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .company-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .company-group-full {
          grid-column: span 2;
        }

        .company-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .company-label-required::after {
          content: ' *';
          color: #ef4444;
        }

        .company-input,
        .company-textarea {
          height: 44px;
          padding: 0 14px;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
          box-sizing: border-box;
        }

        .company-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 80px;
        }

        .company-input:focus,
        .company-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .dropdown-item {
          transition: background 0.15s;
        }

        .dropdown-item:hover {
          background: #f8fafc;
          color: #0e8a66;
        }

        .company-checkbox {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          background: #faf9fd;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1.5px solid #e4e2f0;
          transition: all 0.15s;
        }

        .company-checkbox:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .company-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .company-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        .company-sub-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1100;
          backdrop-filter: blur(4px);
        }

        .company-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .company-btn {
          height: 44px;
          padding: 0 28px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .company-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .company-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .company-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .company-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .company-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .company-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 1024px) {
          .company-layout { grid-template-columns: 1fr; gap: 20px; }
        }

        @media (max-width: 768px) {
          .company-header { padding: 0 20px; }
          .company-body { padding: 20px; }
          .company-footer { padding: 16px 20px; flex-direction: column-reverse; }
          .company-btn { width: 100%; justify-content: center; }
          .company-grid { grid-template-columns: 1fr; }
          .company-group-full { grid-column: span 1; }
        }
      `}</style>

      <div className="company-overlay" onClick={onClose}>
        <div className="company-modal" onClick={e => e.stopPropagation()}>
          {/* CoA Generic Template Notification Banner */}
          {coaNote && (
            <div style={{
              background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
              borderBottom: '1px solid #93c5fd',
              padding: '14px 32px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              flexShrink: 0,
              animation: 'companySlide 0.3s ease'
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: '#3b82f6', display: 'flex',
                alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <Info size={16} color="#fff" />
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#1e40af', fontFamily: 'Sora, sans-serif' }}>
                  Standard Chart of Accounts Applied
                </p>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#1d4ed8', lineHeight: 1.5 }}>
                  {coaNote}
                </p>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#3b82f6' }}>
                  This window will close automatically in a few seconds...
                </p>
              </div>
            </div>
          )}

          {/* Header */}
          <div className="company-header">
            <div className="company-header-left">
              <div className="company-header-icon">
                <Building2 size={18} />
              </div>
              <h2 className="company-title">
                {isEditing ? `Edit ${getDoctypeAlias('Company')}` : "New Company"}
                <span className="company-subtitle">— {isEditing ? "Modify core information" : "Initialize organizational entity"}</span>
              </h2>
            </div>
            <button className="company-close" onClick={onClose}>—</button>
          </div>

          {/* body */}
          <div className="company-body">
            <div className="company-layout">
              {/* Left Column */}
              <div>
                {/* Card 1: Identity & Location */}
                <div className="company-card">
                  <div className="company-card-header">
                    <div className="company-card-number">1</div>
                    <div className="company-card-title">Identity & Location</div>
                  </div>
                  <div className="company-card-body">
                    <div className="company-grid">
                      <div className="company-group">
                        <label className="company-label company-label-required">Company Name</label>
                        <input
                          type="text"
                          className="company-input"
                          required
                          value={formData.company_name}
                          onChange={e => handleChange("company_name", e.target.value)}
                          placeholder="e.g., Acme Corporation"
                        />
                      </div>
                      <div className="company-group">
                        <label className="company-label company-label-required">Abbreviation</label>
                        <input
                          type="text"
                          className="company-input"
                          required
                          value={formData.abbr}
                          onChange={e => handleChange("abbr", e.target.value)}
                          placeholder="e.g., ACME"
                        />
                      </div>
                      
                      <SearchableSelect
                        options={countriesRaw.map(c => c.country_name)}
                        value={formData.country}
                        onChange={(val) => handleChange("country", val)}
                        placeholder="Search or choose a country..."
                        entityName="Country"
                        loading={loading}
                        label="Country"
                        required={true}
                        onCreateNew={() => {
                          // Save current form state before opening modal
                          saveModalState();
                          setPendingField('country');
                          setShowCreateCountryModal(true);
                        }}
                        onAdvancedSearch={() => handleAdvancedSearch('country', countriesRaw.map(c => c.country_name))}
                        canNavigate={true}
                        onNavigateToDetail={() => {
                          if (formData.country) {
                            const found = countriesRaw.find(c => c.country_name === formData.country);
                            if (found?.id) {
                              saveModalState();
                              navigate(`/countries/${found.id}`);
                            }
                          }
                        }}
                      />

                      <SearchableSelect
                        options={currenciesRaw.map(c => `${c.currency_name} (${c.symbol})`)}
                        value={formData.default_currency}
                        onChange={(val) => handleChange("default_currency", val)}
                        placeholder="Search or choose a currency..."
                        entityName="Currency"
                        loading={loading}
                        label="Default Currency"
                        required={true}
                        onCreateNew={() => {
                          // Save current form state before opening modal
                          saveModalState();
                          setPendingField('currency');
                          setShowCreateCurrencyModal(true);
                        }}
                        onAdvancedSearch={() => handleAdvancedSearch('currency', currenciesRaw.map(c => `${c.currency_name} (${c.symbol})`))}
                        canNavigate={true}
                        onNavigateToDetail={() => {
                          if (formData.default_currency) {
                            const cleanName = formData.default_currency.split(' ')[0];
                            const found = currenciesRaw.find(c => c.currency_name === cleanName);
                            if (found?.id) {
                              saveModalState();
                              navigate(`/currencies/${found.id}`);
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card 2: Registration & Defaults */}
                <div className="company-card">
                  <div className="company-card-header">
                    <div className="company-card-number">2</div>
                    <div className="company-card-title">Registration & Defaults</div>
                  </div>
                  <div className="company-card-body">
                    <div className="company-group company-group-full" style={{ marginBottom: '16px' }}>
                      <label className="company-label">Domain</label>
                      <input
                        className="company-input"
                        type="text"
                        value={formData.domain}
                        onChange={e => handleChange("domain", e.target.value)}
                        placeholder="e.g., acme.com"
                      />
                    </div>
                    <div className="company-grid">
                      <div className="company-group">
                        <label className="company-label">Default Letter Head</label>
                        <input 
                          className="company-input" 
                          type="text" 
                          value={formData.default_letter_head} 
                          onChange={e => handleChange("default_letter_head", e.target.value)}
                          placeholder="Standard letterhead"
                        />
                      </div>
                      <div className="company-group">
                        <label className="company-label">Holiday List</label>
                        <input 
                          className="company-input" 
                          type="text" 
                          value={formData.default_holiday_list} 
                          onChange={e => handleChange("default_holiday_list", e.target.value)}
                          placeholder="Default holiday calendar"
                        />
                      </div>
                    </div>
                    <div className="company-group company-group-full" style={{ marginTop: '16px' }}>
                      <label className="company-label"> {getDoctypeAlias('Registration')} Details </label>
                      <textarea
                        className="company-textarea"
                        rows="3"
                        value={formData.registration_details}
                        onChange={e => handleChange("registration_details", e.target.value)}
                        placeholder="Tax numbers, registration IDs, etc."
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div>
                {/* Card 3: Structure & Tax */}
                <div className="company-card">
                  <div className="company-card-header">
                    <div className="company-card-number">3</div>
                    <div className="company-card-title">Structure & Tax</div>
                  </div>
                  <div className="company-card-body">
                    <div className="company-group company-group-full" style={{ marginBottom: '16px' }}>
                      <label className="company-checkbox">
                        <input type="checkbox" checked={formData.is_group} onChange={e => handleChange("is_group", e.target.checked)} />
                        <span>Is Group Company</span>
                      </label>
                    </div>
                    {formData.is_group && isEditing && (
                      <div className="company-group company-group-full" style={{ marginBottom: '20px', background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <label className="company-label" style={{ marginBottom: '12px', display: 'block' }}>Child Companies</label>
                        {(() => {
                          const childCompanies = companiesRaw.filter(c => c.parent_company_id === initialData?.id);
                          if (childCompanies.length === 0) {
                            return <div style={{ fontSize: '13.5px', color: '#64748b', fontStyle: 'italic' }}>No child companies found.</div>;
                          }
                          return (
                            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13.5px', color: '#334155', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              {childCompanies.map(child => (
                                <li key={child.id}>
                                  <span style={{ fontWeight: 600, color: '#099268', cursor: 'pointer' }} onClick={() => {
                                    saveModalState();
                                    navigate(`/company/${child.id}`);
                                  }}>
                                    {child.company_name}
                                  </span> 
                                  <span style={{ color: '#94a3b8', marginLeft: '6px' }}>{child.abbr ? `(${child.abbr})` : ''}</span>
                                </li>
                              ))}
                            </ul>
                          );
                        })()}
                      </div>
                    )}
                    <div className="company-grid">
                      <div className="company-group-full">
                        <SearchableSelect
                          options={companiesRaw
                            .filter(c => c.id !== initialData?.id && (c.is_group || c.id === formData.parent_company_id))
                            .map(c => c.company_name)
                          }
                          value={getParentCompanyName(formData.parent_company_id)}
                          onChange={(val) => handleChange("parent_company_id", getParentCompanyId(val))}
                          placeholder="Search or select parent company..."
                          entityName="Parent Company"
                          loading={loading}
                          label="Parent Company"
                          required={false}
                          onCreateNew={() => {
                            // For parent company, we stay in the same modal since it's the same entity
                            // We can open a nested company creation modal or just alert
                            alert("Please create the parent company first, then come back to select it.");
                            // OR you can open a nested modal:
                            // saveModalState();
                            // setShowCreateCompanyModal(true);
                          }}
                          onAdvancedSearch={() => handleAdvancedSearch('parent_company', companiesRaw
                            .filter(c => c.id !== initialData?.id && (c.is_group || c.id === formData.parent_company_id))
                            .map(c => c.company_name)
                          )}
                          canNavigate={true}
                          onNavigateToDetail={() => {
                            if (formData.parent_company_id) {
                              saveModalState();
                              navigate(`/company/${formData.parent_company_id}`);
                            }
                          }}
                        />
                      </div>

                      <div className="company-group company-group-full">
                        <label className="company-label">Tax ID / GSTIN</label>
                        <input
                          className="company-input"
                          type="text"
                          value={formData.tax_id}
                          onChange={e => handleChange("tax_id", e.target.value)}
                          placeholder="e.g., 22AAAAA0000A1Z"
                        />
                      </div>
                      <div className="company-group company-group-full">
                        <label className="company-label">Establishment Date</label>
                        <input
                          className="company-input"
                          type="date"
                          value={formData.date_of_establishment || ""}
                          onChange={e => handleChange("date_of_establishment", e.target.value)}
                          onClick={e => e.target.showPicker && e.target.showPicker()}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 4: Settings */}
                <div className="company-card">
                  <div className="company-card-header">
                    <div className="company-card-number">4</div>
                    <div className="company-card-title">Settings</div>
                  </div>
                  <div className="company-card-body">
                    <div className="company-grid">
                      <div className="company-group company-group-full">
                        <label className="company-label">Lead distribution</label>
                        <select
                          className="company-input"
                          value={formData.lead_distribution_type || ""}
                          onChange={e => handleChange("lead_distribution_type", e.target.value)}
                        >
                          <option value="">Select...</option>
                          <option value="Geographical">Geographical</option>
                          <option value="Roles">Roles</option>
                          <option value="Person">Person</option>
                          <option value="Product">Product</option>
                        </select>
                      </div>

                      <div className="company-group company-group-full">
                        <label className="company-checkbox">
                          <input 
                            type="checkbox" 
                            checked={formData.allow_lead_distribution || false} 
                            onChange={e => {
                              const checked = e.target.checked;
                              handleChange("allow_lead_distribution", checked);
                              if (checked) {
                                const type = formData.lead_distribution_type || "Geographical";
                                if (!formData.lead_distribution_type) {
                                  handleChange("lead_distribution_type", "Geographical");
                                }
                                setTimeout(() => {
                                  window.alert(`Would you like to enable lead distribution as ${type}`);
                                }, 10);
                              }
                            }} 
                          />
                          <span>Allow lead distribution</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="company-footer">
            <button 
              type="button" 
              className="company-btn company-btn-secondary" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="company-btn company-btn-primary" 
              onClick={handleSubmit} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="company-spinner"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Building2 size={16} />
                  {isEditing ? "Update Company" : "Create Company"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Advanced Search Modal */}
      {activeAdvSearch && (
        <AdvancedSearchModal
          title={advSearchField.replace(/_/g, " ")}
          options={advSearchOptions}
          onSelect={(val) => {
            handleChange(advSearchField, val);
            setActiveAdvSearch(false);
          }}
          onClose={() => setActiveAdvSearch(false)}
        />
      )}

      {/* Country Create Modal - Opens as overlay */}
      {showCreateCountryModal && (
        <CountryCreateForm
          isOpen={showCreateCountryModal}
          onClose={() => setShowCreateCountryModal(false)}
          onSuccess={async (newCountryName) => {
            await refreshCountries();
            if (newCountryName) {
              handleChange("country", newCountryName);
            }
            setShowCreateCountryModal(false);
          }}
        />
      )}

      {/* Currency Create Modal - Opens as overlay */}
      {showCreateCurrencyModal && (
        <CurrencyCreateForm
          isOpen={showCreateCurrencyModal}
          onClose={() => setShowCreateCurrencyModal(false)}
          onSuccess={async (newCurrencyName) => {
            await refreshCurrencies();
            if (newCurrencyName) {
              handleChange("default_currency", newCurrencyName);
            }
            setShowCreateCurrencyModal(false);
          }}
        />
      )}
    </>
  );
}



