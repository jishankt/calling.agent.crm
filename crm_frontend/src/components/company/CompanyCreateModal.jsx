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
  Search,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

// Import the modal components
import CountryCreateForm from "../country/CountryCreateForm";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";

const INITIAL_FORM = {
  company_name: "", abbr: "", default_currency: "", country: "",
  is_group: false, default_holiday_list: "", default_letter_head: "",
  tax_id: "", domain: "", date_of_establishment: "", parent_company_id: "",
  registration_details: "", allow_lead_distribution: false, lead_distribution_type: "",
  custom_fields: {}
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
  required = false,
  isReadOnly = false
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
            onClick={() => !loading && !isReadOnly && setIsOpen(true)}
            onChange={(e) => {
              if (isReadOnly) return;
              setSearchTerm(e.target.value);
              onChange(e.target.value);
              setIsOpen(true);
            }}
            placeholder={loading ? `Loading ${entityName}...` : placeholder}
            disabled={loading || isReadOnly}
          />

          {isOpen && !loading && !isReadOnly && (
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
                {onCreateNew && (
                  <div
                    className="dropdown-item"
                    style={{ color: "#099268", fontWeight: 600, cursor: "pointer", padding: "10px 16px" }}
                    onClick={() => {
                      onCreateNew();
                      setIsOpen(false);
                    }}
                  >
                    <Plus size={14} style={{ display: "inline", marginRight: "8px" }} />
                    Create New {entityName}
                  </div>
                )}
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

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);

  const handleOpenCustomize = () => {
    const formEl = document.getElementById('company-form');
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const companyCustom = useDocTypeCustomization("Company", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields
  });

  const {
    getFieldProperty = (fn, def = {}) => ({ ...def }),
    isFieldHidden = () => false,
    isFieldRequired = () => false,
    isFieldReadOnly = () => false,
    getFieldOrder = (fn, def = 0) => def,
    isSectionHidden = () => false,
    getSectionProperty = (sec, def = {}) => ({ ...def }),
    getSectionCustomFields = () => [],
    getCustomSections = () => [],
    getCustomSectionsAfter = () => [],
    getSectionOrder = (k, def) => def,
    validateForm: validateCompanyForm,
    prepareCustomFieldsForSave,
    refreshCustomLayout,
    sections: customizedSections
  } = companyCustom || {};

  const renderedCustomSectionsSet = useRef(new Set());
  if (renderedCustomSectionsSet.current) renderedCustomSectionsSet.current.clear();

  const renderCustomSectionTracked = (sec, idx) => {
    if (!sec || renderedCustomSectionsSet.current.has(sec.key)) return null;
    renderedCustomSectionsSet.current.add(sec.key);
    return renderCustomSection(sec, idx);
  };

  const renderCustomFieldsForSection = (secKeyOrLabel, alreadyRenderedFields = []) => {
    let fields = [];
    if (companyCustom && typeof companyCustom.getSectionCustomFields === 'function') {
      fields = companyCustom.getSectionCustomFields(secKeyOrLabel);
    }
    if ((!fields || fields.length === 0) && companyCustom?.customFields && companyCustom.customFields.length > 0) {
      const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      fields = companyCustom.customFields.filter(cf => {
        const cfSecNorm = String(cf.section || cf.section_name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return cfSecNorm === targetNorm || cf.section === secKeyOrLabel;
      });
    }
    if (!fields || fields.length === 0) return null;

    const renderedSet = new Set((alreadyRenderedFields || []).map(f => toSnake(f.fieldname)));
    const unrendered = fields.filter(f => !renderedSet.has(toSnake(f.fieldname)));
    if (unrendered.length === 0) return null;

    return unrendered.map((f, i) => (
      <CustomFormField
        key={f.fieldname || i}
        fieldname={f.fieldname}
        section={secKeyOrLabel}
        customization={companyCustom}
        label={f.label}
        required={f.reqd || f.required}
        readOnly={f.read_only}
        defaultOrder={100 + i}
        showLabel={false}
      >
        <div className="company-group" style={{ order: getFieldOrder(f.fieldname, 100 + i) }}>
          <label className={`company-label ${(f.reqd || f.required || isFieldRequired(f.fieldname)) ? "company-label-required" : ""}`}>
            {getFieldProperty(f.fieldname, { label: f.label || f.fieldname }).label}
          </label>
          <DynamicCustomField
            field={f}
            hideLabel={true}
            inputClassName="company-input"
            value={formData.custom_fields?.[f.fieldname] !== undefined ? formData.custom_fields[f.fieldname] : ""}
            onChange={(val) => setFormData(prev => ({
              ...prev,
              custom_fields: { ...(prev.custom_fields || {}), [f.fieldname]: val }
            }))}
            disabled={Boolean(f.read_only || isFieldReadOnly(f.fieldname))}
          />
        </div>
      </CustomFormField>
    ));
  };

  const renderCustomSection = (sec, secNumber) => {
    if (!sec || sec.hidden || isSectionHidden(sec.key)) return null;
    const badgeNum = secNumber !== undefined && secNumber !== null ? secNumber : 5;

    return (
      <div
        key={sec.key}
        className="company-card"
        data-section={sec.key}
        data-section-key={sec.key}
        data-section-label={sec.label || 'Custom Section'}
        data-custom-section="true"
      >
        <div className="company-card-header">
          <div className="company-card-number">{badgeNum}</div>
          <div className="company-card-title">
            {sec.label || 'Custom Section'}
            {sec.mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
          </div>
        </div>
        <div className="company-card-body">
          <div className="company-grid">
            <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
            <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
            {sec.label && <div id={`slot-section-${toSnake(sec.label)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>}
            {sec.fields && sec.fields.length > 0
              ? sec.fields.map((f, fi) => (
                <CustomFormField
                  key={f.fieldname || fi}
                  fieldname={f.fieldname}
                  section={sec.key}
                  customization={companyCustom}
                  label={f.label}
                  required={f.reqd || f.required}
                  readOnly={f.read_only}
                  showLabel={false}
                >
                  <div className="company-group" style={{ order: getFieldOrder(f.fieldname, fi + 1) }}>
                    <label className={`company-label ${(f.reqd || f.required || isFieldRequired(f.fieldname)) ? "company-label-required" : ""}`}>
                      {getFieldProperty(f.fieldname, { label: f.label || f.fieldname }).label}
                    </label>
                    <DynamicCustomField
                      field={f}
                      hideLabel={true}
                      inputClassName="company-input"
                      value={formData.custom_fields?.[f.fieldname] !== undefined ? formData.custom_fields[f.fieldname] : ""}
                      onChange={(val) => setFormData(prev => ({
                        ...prev,
                        custom_fields: { ...(prev.custom_fields || {}), [f.fieldname]: val }
                      }))}
                      disabled={Boolean(f.read_only || isFieldReadOnly(f.fieldname))}
                    />
                  </div>
                </CustomFormField>
              ))
              : (
                <div style={{ padding: '12px', color: '#94a3b8', fontStyle: 'italic', fontSize: '13px' }}>
                  No fields in this custom section yet.
                </div>
              )}
            {renderCustomFieldsForSection(sec.key, sec.fields)}
          </div>
        </div>
      </div>
    );
  };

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

    if (typeof validateCompanyForm === 'function') {
      const validation = validateCompanyForm(formData);
      if (!validation.isValid) {
        alert(validation.errors?.[0] || "Please fill in all mandatory fields.");
        return;
      }
    }

    setLoading(true);

    const payload = { ...formData };
    if (!payload.date_of_establishment) payload.date_of_establishment = null;
    if (!payload.parent_company_id) payload.parent_company_id = null;
    if (typeof prepareCustomFieldsForSave === 'function') {
      payload.custom_fields = prepareCustomFieldsForSave(formData);
    }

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
        const savedCurrency = savedData?.default_currency || payload.default_currency;
        if (savedCurrency) {
          localStorage.setItem("company_currency", savedCurrency);
          window.dispatchEvent(new CustomEvent('companyCurrencyChanged', { detail: { currency: savedCurrency } }));
        }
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

  const renderIdentityAndLocationCard = (secNum) => (
    <div
      key="identity_and_location"
      className="company-card"
      data-section="identity_and_location"
      data-section-key="identity_and_location"
      data-section-label="Identity & Location"
    >
      <div className="company-card-header">
        <div className="company-card-number">{secNum}</div>
        <div className="company-card-title">
          {getSectionProperty('identity_and_location', { label: 'Identity & Location' }).label}
          {getSectionProperty('identity_and_location', {}).mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
        </div>
      </div>
      <div className="company-card-body">
        <div className="company-grid">
          <div id="slot-section-identity_and_location" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          <div id={`slot-section-${toSnake('identity_and_location')}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          
          <CustomFormField fieldname="company_name" label="Company Name" section="identity_and_location" customization={companyCustom} required={true} defaultOrder={1} showLabel={false}>
            {!isFieldHidden('company_name') && (
              <div className="company-group" style={{ order: getFieldOrder('company_name', 1) }}>
                <label className={`company-label ${(isFieldRequired('company_name') || true) ? "company-label-required" : ""}`}>
                  {getFieldProperty('company_name', { label: 'Company Name' }).label}
                </label>
                <input
                  type="text"
                  className="company-input"
                  required
                  value={formData.company_name}
                  onChange={e => handleChange("company_name", e.target.value)}
                  placeholder="e.g., Acme Corporation"
                  readOnly={isFieldReadOnly('company_name')}
                />
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="abbr" label="Abbreviation" section="identity_and_location" customization={companyCustom} required={true} defaultOrder={2} showLabel={false}>
            {!isFieldHidden('abbr') && (
              <div className="company-group" style={{ order: getFieldOrder('abbr', 2) }}>
                <label className={`company-label ${(isFieldRequired('abbr') || true) ? "company-label-required" : ""}`}>
                  {getFieldProperty('abbr', { label: 'Abbreviation' }).label}
                </label>
                <input
                  type="text"
                  className="company-input"
                  required
                  value={formData.abbr}
                  onChange={e => handleChange("abbr", e.target.value)}
                  placeholder="e.g., ACME"
                  readOnly={isFieldReadOnly('abbr')}
                />
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="country" label="Country" section="identity_and_location" customization={companyCustom} required={true} defaultOrder={3} showLabel={false}>
            {!isFieldHidden('country') && (
              <div className="company-group" style={{ order: getFieldOrder('country', 3) }}>
                <SearchableSelect
                  options={countriesRaw.map(c => c.country_name)}
                  value={formData.country}
                  onChange={(val) => handleChange("country", val)}
                  placeholder="Search or choose a country..."
                  entityName="Country"
                  loading={loading}
                  label={getFieldProperty('country', { label: 'Country' }).label}
                  required={isFieldRequired('country') || true}
                  isReadOnly={isFieldReadOnly('country')}
                  onCreateNew={() => {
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
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="default_currency" label="Default Currency" section="identity_and_location" customization={companyCustom} required={true} defaultOrder={4} showLabel={false}>
            {!isFieldHidden('default_currency') && (
              <div className="company-group" style={{ order: getFieldOrder('default_currency', 4) }}>
                <SearchableSelect
                  options={currenciesRaw.map(c => `${c.currency_name} (${c.symbol})`)}
                  value={formData.default_currency}
                  onChange={(val) => handleChange("default_currency", val)}
                  placeholder="Search or choose a currency..."
                  entityName="Currency"
                  loading={loading}
                  label={getFieldProperty('default_currency', { label: 'Default Currency' }).label}
                  required={isFieldRequired('default_currency') || true}
                  isReadOnly={isFieldReadOnly('default_currency')}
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
            )}
          </CustomFormField>
        </div>
        {renderCustomFieldsForSection('identity_and_location', [
          { fieldname: 'company_name' },
          { fieldname: 'abbr' },
          { fieldname: 'country' },
          { fieldname: 'default_currency' }
        ])}
      </div>
    </div>
  );

  const renderRegistrationAndDefaultsCard = (secNum) => (
    <div
      key="registration_and_defaults"
      className="company-card"
      data-section="registration_and_defaults"
      data-section-key="registration_and_defaults"
      data-section-label="Registration & Defaults"
    >
      <div className="company-card-header">
        <div className="company-card-number">{secNum}</div>
        <div className="company-card-title">
          {getSectionProperty('registration_and_defaults', { label: 'Registration & Defaults' }).label}
          {getSectionProperty('registration_and_defaults', {}).mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
        </div>
      </div>
      <div className="company-card-body">
        <div id="slot-section-registration_and_defaults" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id={`slot-section-${toSnake('registration_and_defaults')}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <CustomFormField fieldname="domain" label="Domain" section="registration_and_defaults" customization={companyCustom} defaultOrder={1} showLabel={false}>
          {!isFieldHidden('domain') && (
            <div className="company-group company-group-full" style={{ marginBottom: '16px', order: getFieldOrder('domain', 1) }}>
              <label className={`company-label ${isFieldRequired('domain') ? "company-label-required" : ""}`}>
                {getFieldProperty('domain', { label: 'Domain' }).label}
              </label>
              <input
                className="company-input"
                type="text"
                value={formData.domain}
                onChange={e => handleChange("domain", e.target.value)}
                placeholder="e.g., acme.com"
                readOnly={isFieldReadOnly('domain')}
              />
            </div>
          )}
        </CustomFormField>
        <div className="company-grid">
          <CustomFormField fieldname="default_letter_head" label="Default Letter Head" section="registration_and_defaults" customization={companyCustom} defaultOrder={2} showLabel={false}>
            {!isFieldHidden('default_letter_head') && (
              <div className="company-group" style={{ order: getFieldOrder('default_letter_head', 2) }}>
                <label className={`company-label ${isFieldRequired('default_letter_head') ? "company-label-required" : ""}`}>
                  {getFieldProperty('default_letter_head', { label: 'Default Letter Head' }).label}
                </label>
                <input
                  className="company-input"
                  type="text"
                  value={formData.default_letter_head}
                  onChange={e => handleChange("default_letter_head", e.target.value)}
                  placeholder="Standard letterhead"
                  readOnly={isFieldReadOnly('default_letter_head')}
                />
              </div>
            )}
          </CustomFormField>
          <CustomFormField fieldname="default_holiday_list" label="Holiday List" section="registration_and_defaults" customization={companyCustom} defaultOrder={3} showLabel={false}>
            {!isFieldHidden('default_holiday_list') && (
              <div className="company-group" style={{ order: getFieldOrder('default_holiday_list', 3) }}>
                <label className={`company-label ${isFieldRequired('default_holiday_list') ? "company-label-required" : ""}`}>
                  {getFieldProperty('default_holiday_list', { label: 'Holiday List' }).label}
                </label>
                <input
                  className="company-input"
                  type="text"
                  value={formData.default_holiday_list}
                  onChange={e => handleChange("default_holiday_list", e.target.value)}
                  placeholder="Default holiday calendar"
                  readOnly={isFieldReadOnly('default_holiday_list')}
                />
              </div>
            )}
          </CustomFormField>
        </div>
        <CustomFormField fieldname="registration_details" label="Registration Details" section="registration_and_defaults" customization={companyCustom} defaultOrder={4} showLabel={false}>
          {!isFieldHidden('registration_details') && (
            <div className="company-group company-group-full" style={{ marginTop: '16px', order: getFieldOrder('registration_details', 4) }}>
              <label className={`company-label ${isFieldRequired('registration_details') ? "company-label-required" : ""}`}>
                {getFieldProperty('registration_details', { label: `${getDoctypeAlias('Registration')} Details` }).label}
              </label>
              <textarea
                className="company-textarea"
                rows="3"
                value={formData.registration_details}
                onChange={e => handleChange("registration_details", e.target.value)}
                placeholder="Tax numbers, registration IDs, etc."
                readOnly={isFieldReadOnly('registration_details')}
              />
            </div>
          )}
        </CustomFormField>
        {renderCustomFieldsForSection('registration_and_defaults', [
          { fieldname: 'domain' },
          { fieldname: 'default_letter_head' },
          { fieldname: 'default_holiday_list' },
          { fieldname: 'registration_details' }
        ])}
      </div>
    </div>
  );

  const renderStructureAndTaxCard = (secNum) => (
    <div
      key="structure_and_tax"
      className="company-card"
      data-section="structure_and_tax"
      data-section-key="structure_and_tax"
      data-section-label="Structure & Tax"
    >
      <div className="company-card-header">
        <div className="company-card-number">{secNum}</div>
        <div className="company-card-title">
          {getSectionProperty('structure_and_tax', { label: 'Structure & Tax' }).label}
          {getSectionProperty('structure_and_tax', {}).mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
        </div>
      </div>
      <div className="company-card-body">
        <div id="slot-section-structure_and_tax" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id={`slot-section-${toSnake('structure_and_tax')}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <CustomFormField fieldname="is_group" label="Is Group Company" section="structure_and_tax" customization={companyCustom} defaultOrder={1} showLabel={false}>
          {!isFieldHidden('is_group') && (
            <div className="company-group company-group-full" style={{ marginBottom: '16px', order: getFieldOrder('is_group', 1) }}>
              <label className="company-checkbox">
                <input type="checkbox" checked={formData.is_group} onChange={e => handleChange("is_group", e.target.checked)} disabled={isFieldReadOnly('is_group')} />
                <span>{getFieldProperty('is_group', { label: 'Is Group Company' }).label}</span>
              </label>
            </div>
          )}
        </CustomFormField>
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
          <CustomFormField fieldname="parent_company_id" label="Parent Company" section="structure_and_tax" customization={companyCustom} defaultOrder={2} showLabel={false}>
            {!isFieldHidden('parent_company_id') && (
              <div className="company-group-full" style={{ order: getFieldOrder('parent_company_id', 2) }}>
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
                  label={getFieldProperty('parent_company_id', { label: 'Parent Company' }).label}
                  required={isFieldRequired('parent_company_id')}
                  isReadOnly={isFieldReadOnly('parent_company_id')}
                  onCreateNew={() => {
                    alert("Please create the parent company first, then come back to select it.");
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
            )}
          </CustomFormField>

          <CustomFormField fieldname="tax_id" label="Tax ID / GSTIN" section="structure_and_tax" customization={companyCustom} defaultOrder={3} showLabel={false}>
            {!isFieldHidden('tax_id') && (
              <div className="company-group company-group-full" style={{ order: getFieldOrder('tax_id', 3) }}>
                <label className={`company-label ${isFieldRequired('tax_id') ? "company-label-required" : ""}`}>
                  {getFieldProperty('tax_id', { label: 'Tax ID / GSTIN' }).label}
                </label>
                <input
                  className="company-input"
                  type="text"
                  value={formData.tax_id}
                  onChange={e => handleChange("tax_id", e.target.value)}
                  placeholder="e.g., 22AAAAA0000A1Z"
                  readOnly={isFieldReadOnly('tax_id')}
                />
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="date_of_establishment" label="Establishment Date" section="structure_and_tax" customization={companyCustom} defaultOrder={4} showLabel={false}>
            {!isFieldHidden('date_of_establishment') && (
              <div className="company-group company-group-full" style={{ order: getFieldOrder('date_of_establishment', 4) }}>
                <label className={`company-label ${isFieldRequired('date_of_establishment') ? "company-label-required" : ""}`}>
                  {getFieldProperty('date_of_establishment', { label: 'Establishment Date' }).label}
                </label>
                <input
                  className="company-input"
                  type="date"
                  value={formData.date_of_establishment || ""}
                  onChange={e => handleChange("date_of_establishment", e.target.value)}
                  onClick={e => e.target.showPicker && e.target.showPicker()}
                  readOnly={isFieldReadOnly('date_of_establishment')}
                />
              </div>
            )}
          </CustomFormField>
        </div>
        {renderCustomFieldsForSection('structure_and_tax', [
          { fieldname: 'is_group' },
          { fieldname: 'parent_company_id' },
          { fieldname: 'tax_id' },
          { fieldname: 'date_of_establishment' }
        ])}
      </div>
    </div>
  );

  const renderSettingsCard = (secNum) => (
    <div
      key="settings"
      className="company-card"
      data-section="settings"
      data-section-key="settings"
      data-section-label="Settings"
    >
      <div className="company-card-header">
        <div className="company-card-number">{secNum}</div>
        <div className="company-card-title">
          {getSectionProperty('settings', { label: 'Settings' }).label}
          {getSectionProperty('settings', {}).mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
        </div>
      </div>
      <div className="company-card-body">
        <div className="company-grid">
          <div id="slot-section-settings" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          <div id={`slot-section-${toSnake('settings')}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>

          <CustomFormField fieldname="lead_distribution_type" label="Lead distribution" section="settings" customization={companyCustom} defaultOrder={1} showLabel={false}>
            {!isFieldHidden('lead_distribution_type') && (
              <div className="company-group company-group-full" style={{ order: getFieldOrder('lead_distribution_type', 1) }}>
                <label className={`company-label ${isFieldRequired('lead_distribution_type') ? "company-label-required" : ""}`}>
                  {getFieldProperty('lead_distribution_type', { label: 'Lead distribution' }).label}
                </label>
                <select
                  className="company-input"
                  value={formData.lead_distribution_type || ""}
                  onChange={e => handleChange("lead_distribution_type", e.target.value)}
                  disabled={isFieldReadOnly('lead_distribution_type')}
                >
                  <option value="">Select...</option>
                  <option value="Geographical">Geographical</option>
                  <option value="Roles">Roles</option>
                  <option value="Person">Person</option>
                  <option value="Product">Product</option>
                </select>
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="allow_lead_distribution" label="Allow lead distribution" section="settings" customization={companyCustom} defaultOrder={2} showLabel={false}>
            {!isFieldHidden('allow_lead_distribution') && (
              <div className="company-group company-group-full" style={{ order: getFieldOrder('allow_lead_distribution', 2) }}>
                <label className="company-checkbox">
                  <input
                    type="checkbox"
                    checked={formData.allow_lead_distribution || false}
                    disabled={isFieldReadOnly('allow_lead_distribution')}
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
                  <span>{getFieldProperty('allow_lead_distribution', { label: 'Allow lead distribution' }).label}</span>
                </label>
              </div>
            )}
          </CustomFormField>
        </div>
        {renderCustomFieldsForSection('settings', [
          { fieldname: 'lead_distribution_type' },
          { fieldname: 'allow_lead_distribution' }
        ])}
      </div>
    </div>
  );

  const allSections = (companyCustom?.sections && companyCustom.sections.length > 0)
    ? companyCustom.sections
    : [
        { key: 'identity_and_location', label: 'Identity & Location' },
        { key: 'registration_and_defaults', label: 'Registration & Defaults' },
        { key: 'structure_and_tax', label: 'Structure & Tax' },
        { key: 'settings', label: 'Settings' }
      ];

  const visibleSections = allSections.filter(sec => {
    if (!sec) return false;
    if (sec.hidden) return false;
    const secKey = sec.key || toSnake(sec.label || '');
    if (isSectionHidden(secKey) || (sec.key && isSectionHidden(sec.key)) || (sec.label && isSectionHidden(sec.label))) return false;
    return true;
  });

  const renderSectionByKey = (sec, secIndex) => {
    const secKey = sec.key || toSnake(sec.label || '');
    const secNum = secIndex + 1;
    if (secKey === 'identity_and_location') return renderIdentityAndLocationCard(secNum);
    if (secKey === 'registration_and_defaults') return renderRegistrationAndDefaultsCard(secNum);
    if (secKey === 'structure_and_tax') return renderStructureAndTaxCard(secNum);
    if (secKey === 'settings') return renderSettingsCard(secNum);
    return renderCustomSection(sec, secNum);
  };

  const half = Math.ceil(visibleSections.length / 2);
  const leftSections = visibleSections.slice(0, half);
  const rightSections = visibleSections.slice(half);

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
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={handleOpenCustomize}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '7px 14px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#334155',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
              >
                <Settings size={15} /> Customize
              </button>
              <button className="company-close" onClick={onClose}>—</button>
            </div>
          </div>

          {/* body */}
          <div className="company-body">
            <div className="company-layout" id="company-form">
              {/* Left Column */}
              <div>
                {leftSections.map((sec, idx) => renderSectionByKey(sec, idx))}
              </div>

              {/* Right Column */}
              <div>
                {rightSections.map((sec, idx) => renderSectionByKey(sec, half + idx))}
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

      {/* Customize Form Modal */}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Company"
          defaultSections={discoveredSections}
          onSave={() => {
            if (companyCustom && typeof companyCustom.fetchMetadata === 'function') {
              companyCustom.fetchMetadata();
            }
          }}
        />
      )}
    </>
  );
}



