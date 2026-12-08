import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  X,
  Home,
  Phone,
  Mail,
  Building2,
  Globe,
  Tag,
  CheckCircle2,
  Plus,
  Trash2,
  Eye,
  Edit3,
  MapPin,
  Link as LinkIcon,
  ChevronDown,
  MoreVertical,
  Settings,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

import TaxCategoryModal from "../tax/TaxCategoryModal";
import CountryCreateModal from "../country/CountryCreateForm"; // Adjust path as needed

const INITIAL_FORM = {
  address_title: "",
  address_type: "Billing",
  address_line1: "",
  address_line2: "",
  city: "",
  county: "",
  state: "",
  emirate: "",
  country: "India",
  postal_code: "",
  email_id: "",
  phone: "",
  fax: "",
  tax_category: "",
  is_primary_address: false,
  is_shipping_address: false,
  is_company_address: false,
  disabled: false,
  links: [],
  custom_fields: {},
};

const INITIAL_LINK = {
  link_doctype: "",
  link_name: "",
  link_title: "",
};

// Emirate options
const EMIRATES = [
  "Abu Dhabi",
  "Ajman",
  "Dubai",
  "Fujairah",
  "Ras Al Khaimah",
  "Sharjah",
  "Umm Al Quwain",
];

// SearchableSelect component - matches CostCenterForm and Quotation UI
function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  loading = false,
  label = "",
  required = false,
  showCreateNew = true,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const displayValue = isOpen ? searchTerm : (value || "");

  const filteredOptions = (options || []).filter((opt) => {
    if (!opt) return false;
    const str = opt.toString();
    return str.toLowerCase().includes((isOpen ? searchTerm : "").toLowerCase());
  });

  return (
    <div style={{ position: "relative", width: "100%" }}>
      {label && (
        <label className="clp-label">
          {label} {required && <span className="clp-required-star">*</span>}
        </label>
      )}
      <div
        className="searchable-wrapper"
        style={{ position: "relative", width: "100%", zIndex: isOpen ? 100 : 1 }}
      >
        <input
          ref={inputRef}
          type="text"
          className="clp-input"
          value={displayValue}
          onFocus={() => !loading && setIsOpen(true)}
          onClick={() => !loading && setIsOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setSearchTerm(val);
            if (!isOpen) setIsOpen(true);
            if (val === "") {
              onChange("");
            }
          }}
          placeholder={loading ? `Loading ${entityName}...` : (placeholder || `Search ${entityName}...`)}
          disabled={loading}
          autoComplete="off"
          style={{ paddingRight: "32px" }}
        />
        <ChevronDown
          size={14}
          style={{
            position: 'absolute',
            right: 10,
            top: '50%',
            transform: `translateY(-50%) ${isOpen ? 'rotate(180deg)' : ''}`,
            transition: 'transform 0.2s ease',
            pointerEvents: 'none',
            color: 'var(--clp-text-muted, #94a3b8)'
          }}
        />
        {isOpen && !loading && (
          <div
            ref={dropdownRef}
            className="searchable-select-menu"
            style={{
              position: "absolute",
              top: "calc(100% + 4px)",
              left: 0,
              right: 0,
              zIndex: 1100,
              background: "var(--clp-card-bg, #ffffff)",
              border: "1px solid var(--clp-border, #e2e8f0)",
              borderRadius: "8px",
              boxShadow: "var(--clp-card-shadow, 0 4px 12px rgba(0,0,0,0.15))",
              maxHeight: "260px",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div className="searchable-select-options" style={{ flex: 1, overflowY: "auto", maxHeight: "200px" }}>
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt) => (
                  <div
                    key={opt}
                    className="searchable-select-item"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onChange(opt);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                    style={{
                      padding: "10px 12px",
                      cursor: "pointer",
                      fontSize: "13px",
                      color: "var(--clp-text-primary, #334155)",
                      borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)",
                      backgroundColor: "transparent",
                      transition: "background 0.15s ease",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "transparent")
                    }
                  >
                    {opt}
                  </div>
                ))
              ) : (
                <div
                  className="searchable-select-empty"
                  style={{
                    padding: "10px 12px",
                    color: "var(--clp-text-muted, #94a3b8)",
                    fontSize: "13px",
                    fontStyle: "italic",
                  }}
                >
                  No matches found
                </div>
              )}
            </div>
            {showCreateNew && onCreateNew && (
              <div
                className="searchable-select-footer"
                style={{
                  borderTop: "1px solid var(--clp-border, #e2e8f0)",
                  background: "var(--clp-card-bg, #ffffff)",
                }}
              >
                <div
                  className="searchable-select-action"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setIsOpen(false);
                    onCreateNew();
                  }}
                  style={{
                    padding: "12px",
                    cursor: "pointer",
                    fontWeight: 600,
                    color: "var(--clp-primary, #099268)",
                    fontSize: "13px",
                    backgroundColor: "transparent",
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  + Create a new {entityName}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AdvancedSearchModal({ title, options, onSelect, onClose }) {
  const [pattern, setPattern] = useState("");

  const filtered = (options || []).filter((opt) => {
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
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "white",
          borderRadius: 20,
          width: 600,
          maxWidth: "90vw",
          maxHeight: "80vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 50px rgba(0,0,0,0.25)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "20px 24px",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <h4
            style={{
              margin: 0,
              fontFamily: "Sora, sans-serif",
              fontSize: 18,
              fontWeight: 600,
            }}
          >
            Advanced Search — {title}
          </h4>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: 24,
              cursor: "pointer",
              color: "#64748b",
              padding: "4px 8px",
              borderRadius: "8px",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#f1f5f9")}
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            —
          </button>
        </div>
        <div
          style={{
            padding: 24,
            flex: 1,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "#475569",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                display: "block",
                marginBottom: 8,
              }}
            >
              Search Pattern (use % for wildcard)
            </label>
            <input
              autoFocus
              type="text"
              className="customer-input"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Examples: Tech%, %Corp, %Solutions%"
            />
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>
              Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% =
              contains
            </div>
          </div>
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              marginBottom: 16,
              padding: "4px",
            }}
          >
            {filtered.length > 0 ? (
              filtered.map((opt) => (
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
                    fontSize: 14,
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#f8fafc")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "white")
                  }
                >
                  {opt}
                </div>
              ))
            ) : (
              <div
                style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}
              >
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
                cursor: "pointer",
                transition: "all 0.2s",
                fontFamily: "'DM Sans', sans-serif",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#f8fafc";
                e.currentTarget.style.borderColor = "#94a3b8";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "white";
                e.currentTarget.style.borderColor = "#e2e8f0";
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
                cursor: "pointer",
                transition: "all 0.2s",
                fontFamily: "'DM Sans', sans-serif",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#087f5b";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#099268";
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

export default function AddressModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isEditing,
}) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingLinkIndex, setEditingLinkIndex] = useState(null);
  const [activeAdvSearch, setActiveAdvSearch] = useState(null);
  const [advSearchOptions, setAdvSearchOptions] = useState([]);

  // Data from backend
  const [taxCategories, setTaxCategories] = useState([]);
  const [taxCategoriesData, setTaxCategoriesData] = useState([]);
  const [countries, setCountries] = useState([]);
  const [countriesData, setCountriesData] = useState([]);
  const [states, setStates] = useState([]);

  // Modal states
  const [showCreateTaxCategoryModal, setShowCreateTaxCategoryModal] =
    useState(false);
  const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);

  // Customization states
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const addressCustom = useDocTypeCustomization("Address", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setFormData(prev => ({
        ...prev,
        custom_fields: typeof nextCustom === 'function' ? nextCustom(prev.custom_fields || {}) : nextCustom
      }));
    }
  });

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const formEl = document.querySelector(".clp-form-column") || document.querySelector(".clp-page") || document.querySelector("form");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Address");
        const sections = Array.isArray(layout) ? layout : (layout?.sections || []);
        if (sections.length) {
          setDiscoveredSections(sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData(prev => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value
      }
    }));
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = addressCustom?.getSectionCustomFields?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map(cf => (
      <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
        <label className={`clp-label ${cf.required ? 'clp-label-required' : ''}`}>
          {cf.label || cf.fieldname} {cf.required && <span className="clp-required-star">*</span>}
        </label>
        <DynamicCustomField
          field={cf}
          value={formData?.custom_fields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={Boolean(cf.read_only)}
        />
      </div>
    ));
  };

  const renderCustomSection = (sec, idx) => {
    if (!sec || sec.hidden) return null;
    const customFields = (sec.fields || []).filter(f => f.is_custom || f.isCustom || true);
    if (customFields.length === 0) return null;
    const secKey = sec.key || sec.name || `sec-${idx}`;

    return (
      <div key={secKey} className="clp-section-card" data-section={secKey} data-custom-section="true">
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">
              {addressCustom?.getSectionNumber ? addressCustom.getSectionNumber(secKey, idx + 4) : String(idx + 4).padStart(2, '0')}
            </div>
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">{sec.label || 'Custom Section'}</h3>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div className="clp-grid-2">
            {customFields.map((cf) => (
              <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                <label className={`clp-label ${cf.required ? 'clp-label-required' : ''}`}>
                  {cf.label || cf.fieldname} {cf.required && <span className="clp-required-star">*</span>}
                </label>
                <DynamicCustomField
                  field={cf}
                  value={formData?.custom_fields?.[cf.fieldname]}
                  onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                  disabled={Boolean(cf.read_only)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Address types
  const addressTypes = [
    "Billing",
    "Shipping",
    "Office",
    "Personal",
    "Plant",
    "Postal",
    "Shop",
    "Subsidiary",
    "Warehouse",
    "Current",
    "Permanent",
    "Other",
  ];

  const token =
    localStorage.getItem("access_token") || localStorage.getItem("token");

  // Save modal state before navigation
  const saveModalState = () => {
    sessionStorage.setItem("addressModalFormData", JSON.stringify(formData));
    sessionStorage.setItem("addressModalIsOpen", "true");
    sessionStorage.setItem("navigatingFromAddressModal", "true");
  };

  // Restore modal state when returning from navigation
  const restoreModalState = () => {
    const savedFormData = sessionStorage.getItem("addressModalFormData");
    const navigatingBack =
      sessionStorage.getItem("navigatingFromAddressModal") === "true";

    if (navigatingBack && savedFormData) {
      try {
        const parsedData = JSON.parse(savedFormData);
        const newlyCreatedState = sessionStorage.getItem("newlyCreatedState");
        if (newlyCreatedState) {
          parsedData.state = newlyCreatedState;
          sessionStorage.removeItem("newlyCreatedState");
        }
        setFormData(parsedData);
        sessionStorage.removeItem("navigatingFromAddressModal");
        sessionStorage.removeItem("addressModalFormData");
        sessionStorage.removeItem("addressModalIsOpen");
        return true;
      } catch (err) {
        console.error("Error restoring form data:", err);
      }
    }
    return false;
  };

  // Fetch tax categories from backend
  const fetchTaxCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tax-categories?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTaxCategoriesData(data);
        setTaxCategories(
          data.map(
            (c) => c.tax_category_name || c.name || c.title || c.category_name,
          ),
        );
      }
    } catch (e) {
      console.error("Error fetching tax categories:", e);
      setTaxCategories([]);
      setTaxCategoriesData([]);
    }
  };

  // Fetch countries from backend
  const fetchCountries = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCountriesData(data);
        setCountries(data.map((c) => c.country_name));
      }
    } catch (e) {
      console.error("Error fetching countries:", e);
      setCountries(["India"]);
      setCountriesData([]);
    }
  };

  const fetchStates = async (countryName) => {
    try {
      const url = countryName
        ? `${API_BASE_URL}/states?country=${encodeURIComponent(countryName)}&t=${Date.now()}`
        : `${API_BASE_URL}/states?t=${Date.now()}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data)
          ? data.map((s) => (typeof s === "string" ? s : s.state_name || s.name)).filter(Boolean)
          : [];
        setStates(list);
      }
    } catch (e) {
      console.error("Error fetching states:", e);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStates(formData.country);
    }
  }, [isOpen, formData.country]);

  // Refresh functions
  const refreshTaxCategories = async () => {
    await fetchTaxCategories();
  };

  const refreshCountries = async () => {
    await fetchCountries();
  };

  useEffect(() => {
    if (isOpen) {
      const restored = restoreModalState();

      if (!restored) {
        if (initialData && isEditing) {
          setFormData({
            address_title: initialData.address_title || "",
            address_type: initialData.address_type || "Billing",
            address_line1: initialData.address_line1 || initialData.street || initialData.building_name || "",
            address_line2: initialData.address_line2 || initialData.area || "",
            city: initialData.city || "",
            county: initialData.county || "",
            state: initialData.state || "",
            emirate: initialData.emirate || "",
            country: initialData.country || "India",
            postal_code: initialData.postal_code || "",
            email_id: initialData.email_id || "",
            phone: initialData.phone || "",
            fax: initialData.fax || "",
            tax_category: initialData.tax_category || "",
            is_primary_address: initialData.is_primary_address || false,
            is_shipping_address: initialData.is_shipping_address || false,
            is_company_address: initialData.is_company_address || false,
            disabled: initialData.disabled || false,
            custom_fields: initialData.custom_fields || {},
            links: initialData.links?.map((l) => ({
              link_doctype: l.link_doctype,
              link_name: l.link_name,
              link_title: l.link_title || "",
            })) || [{ ...INITIAL_LINK }],
          });
        } else {
          setFormData({
            ...INITIAL_FORM,
            custom_fields: {},
            links: [{ ...INITIAL_LINK }],
          });
        }
      }

      // Fetch data from backend
      fetchTaxCategories();
      fetchCountries();
    }
  }, [isOpen, initialData, isEditing]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLinkChange = (index, field, value) => {
    const updatedLinks = [...formData.links];
    updatedLinks[index][field] = value;
    setFormData((prev) => ({ ...prev, links: updatedLinks }));
  };

  const addLinkRow = () => {
    setFormData((prev) => ({
      ...prev,
      links: [...prev.links, { ...INITIAL_LINK }],
    }));
    setEditingLinkIndex(formData.links.length);
  };

  const removeLinkRow = (index) => {
    if (formData.links.length === 1) {
      alert("At least one link row is required");
      return;
    }
    const updatedLinks = formData.links.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, links: updatedLinks }));
    if (editingLinkIndex === index) {
      setEditingLinkIndex(null);
    }
  };

  const handleAdvancedSearch = (field) => {
    let options = [];
    switch (field) {
      case "tax_category":
        options = taxCategories;
        break;
      case "country":
        options = countries;
        break;
      default:
        options = [];
    }
    setActiveAdvSearch(field);
    setAdvSearchOptions(options);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.address_line1.trim()) {
      alert("Address Line 1 is required");
      setLoading(false);
      return;
    }
    if (!formData.city.trim()) {
      alert("City is required");
      setLoading(false);
      return;
    }

    const customErrors = addressCustom?.validateRequiredFields?.(formData);
    if (customErrors && Object.keys(customErrors).length > 0) {
      alert(Object.values(customErrors)[0]);
      setLoading(false);
      return;
    }

    const filteredLinks = formData.links.filter(
      (link) => link.link_doctype.trim() || link.link_name.trim(),
    );

    const payload = {
      address_title: formData.address_title,
      address_type: formData.address_type,
      address_line1: formData.address_line1,
      address_line2: formData.address_line2,
      city: formData.city,
      county: formData.county,
      state: formData.state,
      emirate: formData.emirate,
      country: formData.country,
      postal_code: formData.postal_code,
      email_id: formData.email_id,
      phone: formData.phone,
      fax: formData.fax,
      tax_category: formData.tax_category,
      is_primary_address: formData.is_primary_address,
      is_shipping_address: formData.is_shipping_address,
      is_company_address: formData.is_company_address,
      disabled: formData.disabled,
      links: filteredLinks,
      custom_fields: formData.custom_fields || {},
    };

    try {
      const url = isEditing
        ? `${API_BASE_URL}/addresses/${initialData.id}`
        : `${API_BASE_URL}/addresses/`;
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        // 1. Await the JSON data immediately
        const result = await response.json();

        sessionStorage.removeItem("addressModalFormData");
        sessionStorage.removeItem("navigatingFromAddressModal");
        sessionStorage.removeItem("addressModalIsOpen");

        if (!isEditing) {
          sessionStorage.setItem("newlyCreatedAddress", JSON.stringify(result));
        }

        alert(
          isEditing
            ? "Address updated successfully!"
            : "Address created successfully!",
        );

        // Pass the parsed data back
        if (onSubmit) onSubmit(result);
        if (onClose) onClose();
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(errorData.detail || "Failed to save address");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        .addr-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.5);
          backdrop-filter: blur(4px);
          z-index: 1050;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .addr-modal-overlay .clp-page {
          height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #F8FAFC);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          overflow: hidden;
        }

        /* Checkbox Grid for Section 03 */
        .addr-checkbox-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px 28px;
          padding: 4px 0;
        }

        @media (max-width: 640px) {
          .addr-checkbox-grid {
            grid-template-columns: 1fr;
          }
        }

        .addr-checkbox-label {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          color: var(--clp-text-primary, #0F172A);
          user-select: none;
        }

        .addr-checkbox-label input[type="checkbox"] {
          width: 17px;
          height: 17px;
          accent-color: var(--clp-primary, #2563EB);
          cursor: pointer;
          border-radius: 4px;
        }

        .addr-checkbox-text.text-danger {
          color: #ef4444;
          font-weight: 600;
        }

        /* Links Table for Section 04 */
        .addr-links-container {
          border: 1px solid var(--clp-border, #E2E8F0);
          border-radius: 8px;
          overflow: hidden;
          background: var(--clp-card-bg, #FFFFFF);
        }

        .addr-links-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }

        .addr-links-table th {
          padding: 9px 14px;
          background: var(--clp-card-header-bg, #F8FAFC);
          border-bottom: 1px solid var(--clp-border, #E2E8F0);
          font-weight: 600;
          color: var(--clp-text-secondary, #475569);
          font-size: 11.5px;
          text-align: left;
        }

        .addr-links-table td {
          padding: 8px 12px;
          border-bottom: 1px solid var(--clp-border-subtle, #F1F5F9);
          vertical-align: middle;
        }

        .addr-links-table tr:last-child td {
          border-bottom: none;
        }

        .addr-link-input {
          height: 30px !important;
          font-size: 12px !important;
        }

        .addr-remove-btn {
          width: 28px;
          height: 28px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--clp-border, #E2E8F0);
          background: var(--clp-card-bg, #FFFFFF);
          border-radius: 6px;
          cursor: pointer;
          color: #94A3B8;
          transition: all 0.15s ease;
        }

        .addr-remove-btn:hover {
          background: #fee2e2;
          border-color: #fca5a5;
          color: #ef4444;
        }

        .addr-empty-links {
          padding: 28px 16px !important;
          text-align: center;
          color: var(--clp-text-muted, #94A3B8);
        }

        .addr-empty-icon {
          margin: 0 auto 6px;
          display: block;
          opacity: 0.45;
        }

        .addr-add-row-btn {
          font-size: 12px !important;
          height: 30px !important;
          padding: 0 12px !important;
        }

        .addr-links-hint {
          font-size: 11.5px;
          color: var(--clp-text-muted, #94A3B8);
        }

        /* Alert notifications */
        .addr-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 12.5px;
          font-weight: 500;
          margin-bottom: 14px;
        }

        .addr-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #ecfdf5;
          border: 1px solid #a7f3d0;
          color: #047857;
          font-size: 12.5px;
          font-weight: 500;
          margin-bottom: 14px;
        }

        .addr-spinner {
          width: 13px;
          height: 13px;
          border: 2px solid rgba(255, 255, 255, 0.35);
          border-radius: 50%;
          border-top-color: #ffffff;
          animation: addrSpin 0.75s linear infinite;
          display: inline-block;
        }

        @keyframes addrSpin {
          to { transform: rotate(360deg); }
        }

        /* SearchableSelect support classes */
        .customer-group {
          display: flex;
          flex-direction: column;
          gap: 3px;
          width: 100%;
        }

        .customer-label,
        .clp-label {
          font-size: 11.5px !important;
          font-weight: 600 !important;
          color: var(--clp-text-secondary, #475569) !important;
          text-transform: none !important;
          letter-spacing: normal !important;
          display: flex !important;
          align-items: center !important;
          gap: 3px !important;
          font-family: inherit !important;
        }

        .customer-label-required::after {
          content: " *" !important;
          color: #ef4444 !important;
          font-weight: 700 !important;
        }

        .customer-input {
          height: 32px;
          padding: 0 10px;
          border: 1px solid var(--clp-input-border, #CBD5E1);
          border-radius: 6px;
          background: var(--clp-input-bg, #FFFFFF);
          color: var(--clp-text-primary, #0F172A);
          font-size: 12px;
          font-family: inherit;
          outline: none;
          transition: all 0.15s ease;
          width: 100%;
          box-sizing: border-box;
        }

        .customer-input:hover {
          border-color: var(--clp-input-hover, #94A3B8);
        }

        .customer-input:focus {
          border-color: var(--clp-border-focus, #2563EB);
          box-shadow: 0 0 0 2px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
        }

        .dropdown-list {
          background: var(--clp-card-bg, #FFFFFF);
          border: 1px solid var(--clp-border, #E2E8F0);
          border-radius: 8px;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
          max-height: 240px;
          overflow-y: auto;
          box-sizing: border-box;
        }

        .dropdown-item {
          padding: 8px 12px;
          cursor: pointer;
          font-size: 12.5px;
          color: var(--clp-text-primary, #0F172A);
          transition: background 0.15s;
          border-bottom: 1px solid var(--clp-border-subtle, #F1F5F9);
        }

        .dropdown-item:last-child {
          border-bottom: none;
        }

        .dropdown-item:hover {
          background: var(--clp-card-hover, #F8FAFC);
          color: var(--clp-primary, #2563EB);
        }

        select.clp-select option,
        select.clp-input option {
          background-color: var(--clp-card-bg, #ffffff);
          color: var(--clp-text-primary, #0f172a);
        }

        [data-theme="dark"] select.clp-select,
        html[data-theme="dark"] select.clp-select,
        [data-theme="dark"] select.clp-input,
        html[data-theme="dark"] select.clp-input {
          background-color: #0D151F !important;
          color: #F1F5F9 !important;
          border-color: #2A3B4E !important;
        }

        [data-theme="dark"] select.clp-select option,
        html[data-theme="dark"] select.clp-select option,
        [data-theme="dark"] select.clp-input option,
        html[data-theme="dark"] select.clp-input option {
          background-color: #111A24 !important;
          color: #F1F5F9 !important;
        }

        [data-theme="dark"] .searchable-select-menu,
        html[data-theme="dark"] .searchable-select-menu,
        [data-theme="dark"] .dropdown-list,
        html[data-theme="dark"] .dropdown-list {
          background: #111A24 !important;
          border-color: #263445 !important;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4) !important;
        }

        [data-theme="dark"] .searchable-select-item,
        html[data-theme="dark"] .searchable-select-item,
        [data-theme="dark"] .dropdown-item,
        html[data-theme="dark"] .dropdown-item {
          color: #F1F5F9 !important;
          border-bottom-color: #1E293B !important;
        }

        [data-theme="dark"] .searchable-select-item:hover,
        html[data-theme="dark"] .searchable-select-item:hover,
        [data-theme="dark"] .dropdown-item:hover,
        html[data-theme="dark"] .dropdown-item:hover {
          background-color: #151F2B !important;
        }

        [data-theme="dark"] .searchable-select-empty,
        html[data-theme="dark"] .searchable-select-empty {
          color: #64748B !important;
        }

        [data-theme="dark"] .searchable-select-footer,
        html[data-theme="dark"] .searchable-select-footer {
          border-top-color: #263445 !important;
          background: #111A24 !important;
        }

        [data-theme="dark"] .searchable-select-action,
        html[data-theme="dark"] .searchable-select-action {
          color: #00A878 !important;
          background: #111A24 !important;
          border-top-color: #263445 !important;
        }

        [data-theme="dark"] .searchable-select-action:hover,
        html[data-theme="dark"] .searchable-select-action:hover {
          background-color: #151F2B !important;
        }
      `}</style>

      <div className="addr-modal-overlay">
        <div className="clp-page">
          {/* Header */}
          <header className="clp-header">
            <div className="clp-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={onClose}
                title="Go Back"
              >
                <div className="green-box">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 1024 1024"
                    className="back-arrow-icon"
                  >
                    <path
                      d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                      fill="#ffffff"
                    />
                    <path
                      d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                      fill="#ffffff"
                    />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <div className="clp-title-row">
                <h1 className="clp-title">
                  {isEditing ? "Edit Address" : "New Address"}
                </h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  {isEditing ? "Editing" : "Not Saved"}
                </span>
              </div>
            </div>

            <div className="clp-header-actions">
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSubmit}
                disabled={loading}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      {loading ? (
                        <>
                          <div className="addr-spinner" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={13} strokeWidth={2.5} />
                          <span>
                            {isEditing ? "Update Address" : "Save Address"}
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                </span>
              </button>
              <div ref={moreMenuRef} style={{ position: "relative" }}>
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  style={{ padding: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}
                  onClick={() => setIsMoreMenuOpen(prev => !prev)}
                  title="More Options"
                >
                  <MoreVertical size={16} />
                </button>
                {isMoreMenuOpen && (
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "100%",
                      marginTop: "4px",
                      background: "var(--clp-card-bg, #fff)",
                      border: "1px solid var(--clp-border, #e2e8f0)",
                      borderRadius: "8px",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                      zIndex: 50,
                      minWidth: "160px",
                      overflow: "hidden"
                    }}
                  >
                    <button
                      type="button"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        width: "100%",
                        padding: "10px 14px",
                        border: "none",
                        background: "none",
                        fontSize: "13px",
                        color: "var(--clp-text, #1e293b)",
                        cursor: "pointer",
                        textAlign: "left"
                      }}
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        handleOpenCustomize();
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--clp-card-hover, #f3f4f6)"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >
                      <Settings size={14} />
                      <span>Customize Form</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Main scrollable workspace */}
          <div className="clp-workspace">
            <div className="clp-container">
              <div className="clp-main-content-layout">
                <div className="clp-form-column">
                  {/* Section 01: Basic Information */}
                  {!addressCustom?.isSectionHidden("basic_information") && (
                    <div className="clp-section-card" data-section="basic_information">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">01</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">
                              {addressCustom?.getSectionLabel("basic_information", "Basic Information")}
                            </h3>
                            <p className="clp-section-desc">
                              Primary address details, physical location, and contact information
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="clp-section-body">
                        <div className="clp-grid-2">
                          {/* Left Column: Address Details */}
                          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            {!addressCustom?.isFieldHidden("address_title") && (
                              <div className="clp-form-group" data-fieldname="address_title" data-fieldtype="Data" data-original-label="Address Title">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("address_title", "Address Title")}
                                </label>
                                <input
                                  type="text"
                                  className="clp-input"
                                  value={formData.address_title}
                                  onChange={(e) =>
                                    handleChange("address_title", e.target.value)
                                  }
                                  placeholder="e.g., Head Office"
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("address_type") && (
                              <div className="clp-form-group" data-fieldname="address_type" data-fieldtype="Select" data-original-label="Address Type">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("address_type", "Address Type")} <span className="clp-required-star">*</span>
                                </label>
                                <select
                                  className="clp-select"
                                  value={formData.address_type}
                                  onChange={(e) =>
                                    handleChange("address_type", e.target.value)
                                  }
                                >
                                  {addressTypes.map((type) => (
                                    <option key={type} value={type}>{type}</option>
                                  ))}
                                </select>
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("address_line1") && (
                              <div className="clp-form-group" data-fieldname="address_line1" data-fieldtype="Data" data-original-label="Address Line 1">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("address_line1", "Address Line 1")} <span className="clp-required-star">*</span>
                                </label>
                                <input
                                  type="text"
                                  className="clp-input"
                                  value={formData.address_line1}
                                  onChange={(e) =>
                                    handleChange("address_line1", e.target.value)
                                  }
                                  placeholder="Street address"
                                  required
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("address_line2") && (
                              <div className="clp-form-group" data-fieldname="address_line2" data-fieldtype="Data" data-original-label="Address Line 2">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("address_line2", "Address Line 2")}
                                </label>
                                <input
                                  type="text"
                                  className="clp-input"
                                  value={formData.address_line2}
                                  onChange={(e) =>
                                    handleChange("address_line2", e.target.value)
                                  }
                                  placeholder="Apartment, suite, unit, etc."
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("city") && (
                              <div className="clp-form-group" data-fieldname="city" data-fieldtype="Data" data-original-label="City/Town">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("city", "City/Town")} <span className="clp-required-star">*</span>
                                </label>
                                <input
                                  type="text"
                                  className="clp-input"
                                  value={formData.city}
                                  onChange={(e) => handleChange("city", e.target.value)}
                                  placeholder="City / Town"
                                  required
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("county") && (
                              <div className="clp-form-group" data-fieldname="county" data-fieldtype="Data" data-original-label="County">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("county", "County")}
                                </label>
                                <input
                                  type="text"
                                  className="clp-input"
                                  value={formData.county}
                                  onChange={(e) => handleChange("county", e.target.value)}
                                  placeholder="County"
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("state") && (
                              <div className="clp-form-group" data-fieldname="state" data-fieldtype="Data" data-original-label="State/Province">
                                <SearchableSelect
                                  options={states}
                                  value={formData.state}
                                  onChange={(val) => handleChange("state", val)}
                                  placeholder="State / Province"
                                  entityName="State"
                                  showCreateNew={true}
                                  onCreateNew={() => {
                                    saveModalState();
                                    const returnPath = window.location.pathname + window.location.search;
                                    navigate("/states/new", {
                                      state: { returnUrl: returnPath, returnTo: returnPath, defaultCountry: formData.country },
                                    });
                                  }}
                                  label={addressCustom?.getFieldLabel("state", "State/Province")}
                                />
                              </div>
                            )}
                          </div>

                          {/* Right Column: Contact & Location */}
                          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            {!addressCustom?.isFieldHidden("email_id") && (
                              <div className="clp-form-group" data-fieldname="email_id" data-fieldtype="Data" data-original-label="Email Address">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("email_id", "Email Address")}
                                </label>
                                <input
                                  type="email"
                                  className="clp-input"
                                  value={formData.email_id}
                                  onChange={(e) =>
                                    handleChange("email_id", e.target.value)
                                  }
                                  placeholder="email@example.com"
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("phone") && (
                              <div className="clp-form-group" data-fieldname="phone" data-fieldtype="Data" data-original-label="Phone">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("phone", "Phone")}
                                </label>
                                <input
                                  type="text"
                                  className="clp-input"
                                  value={formData.phone}
                                  onChange={(e) => handleChange("phone", e.target.value)}
                                  placeholder="Phone number"
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("fax") && (
                              <div className="clp-form-group" data-fieldname="fax" data-fieldtype="Data" data-original-label="Fax">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("fax", "Fax")}
                                </label>
                                <input
                                  type="text"
                                  className="clp-input"
                                  value={formData.fax}
                                  onChange={(e) => handleChange("fax", e.target.value)}
                                  placeholder="Fax number"
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("tax_category") && (
                              <div className="clp-form-group" data-fieldname="tax_category" data-fieldtype="Link" data-original-label="Tax Category">
                                <SearchableSelect
                                  options={taxCategories}
                                  value={formData.tax_category}
                                  onChange={(val) => handleChange("tax_category", val)}
                                  placeholder="Search Tax Category..."
                                  entityName="Tax Category"
                                  onCreateNew={() => {
                                    saveModalState();
                                    setShowCreateTaxCategoryModal(true);
                                  }}
                                  label={addressCustom?.getFieldLabel("tax_category", "Tax Category")}
                                  required={false}
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("emirate") && (
                              <div className="clp-form-group" data-fieldname="emirate" data-fieldtype="Select" data-original-label="Emirate">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("emirate", "Emirate")}
                                </label>
                                <select
                                  className="clp-select"
                                  value={formData.emirate}
                                  onChange={(e) =>
                                    handleChange("emirate", e.target.value)
                                  }
                                >
                                  <option value="">Select Emirate</option>
                                  {EMIRATES.map((emirate) => (
                                    <option key={emirate} value={emirate}>
                                      {emirate}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("country") && (
                              <div className="clp-form-group" data-fieldname="country" data-fieldtype="Link" data-original-label="Country">
                                <SearchableSelect
                                  options={countries}
                                  value={formData.country}
                                  onChange={(val) => handleChange("country", val)}
                                  placeholder="Search Country..."
                                  entityName="Country"
                                  showCreateNew={false}
                                  label={addressCustom?.getFieldLabel("country", "Country")}
                                  required={true}
                                />
                              </div>
                            )}
                            {!addressCustom?.isFieldHidden("postal_code") && (
                              <div className="clp-form-group" data-fieldname="postal_code" data-fieldtype="Data" data-original-label="Postal Code">
                                <label className="clp-label">
                                  {addressCustom?.getFieldLabel("postal_code", "Postal Code")}
                                </label>
                                <input
                                  type="text"
                                  className="clp-input"
                                  value={formData.postal_code}
                                  onChange={(e) =>
                                    handleChange("postal_code", e.target.value)
                                  }
                                  placeholder="Postal / Zip code"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="clp-grid-2" style={{ marginTop: '12px' }}>
                          {renderCustomFieldsForSection("basic_information")}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Section 02: Flags & Status */}
                  {!addressCustom?.isSectionHidden("flags_status") && (
                    <div className="clp-section-card" data-section="flags_status">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">02</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">
                              {addressCustom?.getSectionLabel("flags_status", "Flags & Status")}
                            </h3>
                            <p className="clp-section-desc">
                              Address usage roles, company ownership and active state
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="clp-section-body">
                        <div className="addr-checkbox-grid">
                          {!addressCustom?.isFieldHidden("is_primary_address") && (
                            <div data-fieldname="is_primary_address">
                              <ToggleSwitch
                                checked={formData.is_primary_address}
                                onChange={(e) =>
                                  handleChange("is_primary_address", e.target.checked)
                                }
                                label={addressCustom?.getFieldLabel("is_primary_address", "Preferred Billing Address")}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("is_shipping_address") && (
                            <div data-fieldname="is_shipping_address">
                              <ToggleSwitch
                                checked={formData.is_shipping_address}
                                onChange={(e) =>
                                  handleChange("is_shipping_address", e.target.checked)
                                }
                                label={addressCustom?.getFieldLabel("is_shipping_address", "Preferred Shipping Address")}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("is_company_address") && (
                            <div data-fieldname="is_company_address">
                              <ToggleSwitch
                                checked={formData.is_company_address}
                                onChange={(e) =>
                                  handleChange("is_company_address", e.target.checked)
                                }
                                label={addressCustom?.getFieldLabel("is_company_address", "Is Your Company Address")}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("disabled") && (
                            <div data-fieldname="disabled">
                              <ToggleSwitch
                                checked={formData.disabled}
                                onChange={(e) =>
                                  handleChange("disabled", e.target.checked)
                                }
                                label={addressCustom?.getFieldLabel("disabled", "Disabled")}
                                labelStyle={{ color: "#dc2626" }}
                              />
                            </div>
                          )}
                        </div>
                        <div className="clp-grid-2" style={{ marginTop: '12px' }}>
                          {renderCustomFieldsForSection("flags_status")}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Section 03: Links */}
                  {!addressCustom?.isSectionHidden("links") && (
                    <div className="clp-section-card" data-section="links">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">03</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">
                              {addressCustom?.getSectionLabel("links", "Links")}
                            </h3>
                            <p className="clp-section-desc">
                              Entities linked to this address (Customers, Leads, Contacts)
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="clp-section-body">
                        <div className="addr-links-container">
                          <table className="addr-links-table">
                            <thead>
                              <tr>
                                <th style={{ width: "48px", textAlign: "center" }}>
                                  No.
                                </th>
                                <th>Link Document Type</th>
                                <th>Link Name</th>
                                <th style={{ width: "80px", textAlign: "right" }}>
                                  Actions
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {formData.links.length > 0 ? (
                                formData.links.map((link, index) => (
                                  <tr key={index}>
                                    <td
                                      style={{
                                        textAlign: "center",
                                        color: "var(--clp-text-muted)",
                                      }}
                                    >
                                      {index + 1}
                                    </td>
                                    <td>
                                      <input
                                        type="text"
                                        className="clp-input addr-link-input"
                                        placeholder="Customer/Lead/Contact"
                                        value={link.link_doctype}
                                        onChange={(e) =>
                                          handleLinkChange(
                                            index,
                                            "link_doctype",
                                            e.target.value,
                                          )
                                        }
                                      />
                                    </td>
                                    <td>
                                      <input
                                        type="text"
                                        className="clp-input addr-link-input"
                                        placeholder="Entity ID/Name"
                                        value={link.link_name}
                                        onChange={(e) =>
                                          handleLinkChange(
                                            index,
                                            "link_name",
                                            e.target.value,
                                          )
                                        }
                                      />
                                    </td>
                                    <td style={{ textAlign: "right" }}>
                                      <button
                                        type="button"
                                        className="addr-remove-btn"
                                        onClick={() => removeLinkRow(index)}
                                        title="Remove link"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td
                                    colSpan="4"
                                    className="addr-empty-links"
                                  >
                                    <LinkIcon
                                      size={28}
                                      className="addr-empty-icon"
                                    />
                                    <div>No links added</div>
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginTop: "12px",
                          }}
                        >
                          <button
                            type="button"
                            className="clp-btn clp-btn-ghost addr-add-row-btn"
                            onClick={addLinkRow}
                          >
                            <Plus size={14} />
                            Add Row
                          </button>
                          <span className="addr-links-hint">
                            Link this address to Customers, Leads, or Contacts
                          </span>
                        </div>
                        <div className="clp-grid-2" style={{ marginTop: '12px' }}>
                          {renderCustomFieldsForSection("links")}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Custom Sections */}
                  {addressCustom?.getCustomSections?.()?.map(renderCustomSection)}

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Search Modal */}
      {activeAdvSearch && (
        <AdvancedSearchModal
          title={activeAdvSearch.replace(/_/g, " ")}
          options={advSearchOptions}
          onSelect={(val) => {
            if (activeAdvSearch === "tax_category") {
              handleChange("tax_category", val);
            } else if (activeAdvSearch === "country") {
              handleChange("country", val);
            }
            setActiveAdvSearch(null);
          }}
          onClose={() => setActiveAdvSearch(null)}
        />
      )}

      {/* Tax Category Create Modal */}
      {showCreateTaxCategoryModal && (
        <TaxCategoryModal
          isOpen={showCreateTaxCategoryModal}
          onClose={() => setShowCreateTaxCategoryModal(false)}
          onSubmit={async (newTaxCategory) => {
            await refreshTaxCategories();
            const catName =
              typeof newTaxCategory === "string"
                ? newTaxCategory
                : newTaxCategory?.title ||
                newTaxCategory?.tax_category_name ||
                newTaxCategory?.name ||
                sessionStorage.getItem("newlyCreatedTaxCategory");
            if (catName) {
              handleChange("tax_category", catName);
              sessionStorage.removeItem("newlyCreatedTaxCategory");
            }
            setShowCreateTaxCategoryModal(false);
          }}
        />
      )}

      {/* Country Create Modal */}
      {showCreateCountryModal && (
        <CountryCreateModal
          isOpen={showCreateCountryModal}
          onClose={() => setShowCreateCountryModal(false)}
          onSuccess={async (newCountry) => {
            await refreshCountries();
            if (newCountry?.country_name) {
              handleChange("country", newCountry.country_name);
            }
            setShowCreateCountryModal(false);
          }}
        />
      )}
      {/* Customize Form Modal */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Address"
        initialSections={discoveredSections}
        onSave={() => {
          setShowCustomizeModal(false);
          addressCustom?.refetch?.();
        }}
        onLayoutSaved={() => {
          addressCustom?.refresh?.();
        }}
      />
    </>
  );
}