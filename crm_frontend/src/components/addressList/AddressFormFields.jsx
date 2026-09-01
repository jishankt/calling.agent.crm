import "./AddressFormFields.css";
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
} from "lucide-react";
import { API_BASE_URL } from "../../config";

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

// SearchableSelect component - same as CustomerGroupModal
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
  showCreateNew = true,
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownStyle, setDropdownStyle] = useState({});
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Calculate position whenever dropdown opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownStyle({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
        width: rect.width,
        position: "fixed",
        zIndex: 99999,
      });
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
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Recalculate on scroll/resize
  useEffect(() => {
    if (!isOpen) return;
    const handleScroll = () => {
      if (inputRef.current) {
        const rect = inputRef.current.getBoundingClientRect();
        setDropdownStyle({
          top: rect.bottom + window.scrollY + 4,
          left: rect.left + window.scrollX,
          width: rect.width,
          position: "fixed",
          zIndex: 99999,
        });
      }
    };
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isOpen]);

  const displayValue = value || searchTerm;

  const filteredOptions = (options || []).filter((opt) => {
    if (!opt) return false;
    return opt
      .toString()
      .toLowerCase()
      .includes((searchTerm || "").toLowerCase());
  });

  return (
    <div className="customer-group">

      {label && (
        <label
          className={`customer-label ${required ? "customer-label-required" : ""}`}
        >
          {label}
        </label>
      )}
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <div style={{ flex: 1, position: "relative" }}>
          <input
            ref={inputRef}
            type="text"
            className="customer-input"
            value={displayValue}
            onClick={() => !loading && !disabled && setIsOpen(true)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onChange(e.target.value);
              setIsOpen(true);
            }}
            placeholder={loading ? `Loading ${entityName}...` : placeholder}
            disabled={loading || disabled}
          />

          {/* Dropdown rendered via fixed positioning */}
          {isOpen && !loading && (
            <div
              ref={dropdownRef}
              className="dropdown-list"
              style={dropdownStyle}
            >
              <input
                type="text"
                className="customer-input"
                style={{
                  margin: "8px",
                  width: "calc(100% - 16px)",
                  height: "36px",
                  fontSize: "13px",
                }}
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
              {filteredOptions.length > 0 ? (
                filteredOptions.slice(0, 20).map((opt) => (
                  <div
                    key={opt}
                    className="dropdown-item"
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
                <div
                  className="dropdown-item"
                  style={{ color: "#868e96", fontStyle: "italic" }}
                >
                  No results found
                </div>
              )}

              <div
                style={{ borderTop: "1px solid #e2e8f0", margin: "4px 0" }}
              />

              {/* Conditionally render Create New button */}
              {showCreateNew && onCreateNew && (
                <div
                  className="dropdown-item"
                  style={{ color: "#099268", fontWeight: 600 }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onCreateNew?.();
                    setIsOpen(false);
                  }}
                >
                  + Create New {entityName}
                </div>
              )}

              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onMouseDown={(e) => {
                  e.preventDefault();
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
          <button disabled={disabled}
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
              flexShrink: 0,
            }}
            title={`View ${value} details`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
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
            ×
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

export default function AddressFormFields({
  formData,
  handleChange,
  handleLinkChange,
  addLinkRow,
  removeLinkRow,
  isReadOnly = false,
  showLinks = false
}) {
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
  const [taxCategories, setTaxCategories] = useState([]);
  const [countries, setCountries] = useState([]);

  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  const fetchTaxCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTaxCategories(data.map((c) => c.tax_category_name || c.name || c.title || c.category_name));
      }
    } catch (e) {
      console.error("Error fetching tax categories:", e);
    }
  };

  const fetchCountries = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCountries(data.map((c) => c.country_name || c.name || c.title));
      }
    } catch (e) {
      console.error("Error fetching countries:", e);
    }
  };

  useEffect(() => {
    fetchTaxCategories();
    fetchCountries();
  }, []);
  return (
    <div className="address-form-fields-container">
{/* Section 1: Basic Information */}
            <div className="am-section">
              <div className="am-section-header">
                <div className="am-section-number">1</div>
                <div className="am-section-title">Basic Information</div>
              </div>
              <div className="am-section-body">
                <div className="am-grid-2col">
                  {/* Left Column */}
                  <div>
                    <div className="customer-group">
                      <label className="customer-label">Address Title</label>
                      <input disabled={isReadOnly}
                        type="text"
                        className="customer-input"
                        value={formData.address_title}
                        onChange={(e) =>
                          handleChange("address_title", e.target.value)
                        }
                        placeholder="e.g., Head Office"
                      />
                    </div>
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <label className="customer-label customer-label-required">
                        Address Type
                      </label>
                      <select disabled={isReadOnly}
                        className="customer-input"
                        value={formData.address_type}
                        onChange={(e) =>
                          handleChange("address_type", e.target.value)
                        }
                      >
                        {addressTypes.map((type) => (
                          <option key={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <label className="customer-label customer-label-required">
                        Address Line 1
                      </label>
                      <input disabled={isReadOnly}
                        type="text"
                        className="customer-input"
                        value={formData.address_line1}
                        onChange={(e) =>
                          handleChange("address_line1", e.target.value)
                        }
                        placeholder="Street address"
                        required
                      />
                    </div>
                    {(!isReadOnly || formData.address_line2) && (
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <label className="customer-label">Address Line 2</label>
                      <input disabled={isReadOnly}
                        type="text"
                        className="customer-input"
                        value={formData.address_line2}
                        onChange={(e) =>
                          handleChange("address_line2", e.target.value)
                        }
                        placeholder="Apartment, suite, etc."
                      />
                    </div>
                  )}
                    {(!isReadOnly || formData.city) && (
                      <div
                        className="customer-group"
                        style={{ marginTop: "16px" }}
                      >
                        <label className="customer-label customer-label-required">
                          City/Town
                        </label>
                        <input disabled={isReadOnly}
                          type="text"
                          className="customer-input"
                          value={formData.city}
                          onChange={(e) => handleChange("city", e.target.value)}
                          placeholder="City/Town"
                        />
                      </div>
                    )}
                    {(!isReadOnly || formData.county) && (
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <label className="customer-label">County</label>
                      <input disabled={isReadOnly}
                        type="text"
                        className="customer-input"
                        value={formData.county}
                        onChange={(e) => handleChange("county", e.target.value)}
                      />
                    </div>
                  )}
                    {(!isReadOnly || formData.state) && (
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <label className="customer-label">State/Province</label>
                      <input disabled={isReadOnly}
                        type="text"
                        className="customer-input"
                        value={formData.state}
                        onChange={(e) => handleChange("state", e.target.value)}
                      />
                    </div>
                  )}
                  </div>

                  {/* Right Column */}
                  <div>
                    {(!isReadOnly || formData.email_id) && (
                    <div className="customer-group">
                      <label className="customer-label">Email Address</label>
                      <input disabled={isReadOnly}
                        type="email"
                        className="customer-input"
                        value={formData.email_id}
                        onChange={(e) =>
                          handleChange("email_id", e.target.value)
                        }
                        placeholder="email@example.com"
                      />
                    </div>
                  )}
                    {(!isReadOnly || formData.phone) && (
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <label className="customer-label">Phone</label>
                      <input disabled={isReadOnly}
                        type="text"
                        className="customer-input"
                        value={formData.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        placeholder="Phone number"
                      />
                    </div>
                  )}
                    {(!isReadOnly || formData.fax) && (
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <label className="customer-label">Fax</label>
                      <input disabled={isReadOnly}
                        type="text"
                        className="customer-input"
                        value={formData.fax}
                        onChange={(e) => handleChange("fax", e.target.value)}
                        placeholder="Fax number"
                      />
                    </div>
                  )}
                    {(!isReadOnly || formData.tax_category) && (
                      <div
                        className="customer-group"
                        style={{ marginTop: "16px" }}
                      >
                        <SearchableSelect disabled={isReadOnly}
                          options={taxCategories}
                          value={formData.tax_category}
                          onChange={(val) => handleChange("tax_category", val)}
                          placeholder="Select tax category..."
                          entityName="Tax Category"
                          onCreateNew={() => {
                            saveModalState();
                            setShowCreateTaxCategoryModal(true);
                          }}
                          onAdvancedSearch={() =>
                            handleAdvancedSearch("tax_category")
                          }
                          canNavigate={true}
                          onNavigateToDetail={() => {
                            if (
                              formData.tax_category &&
                              taxCategoriesData.length > 0
                            ) {
                              const found = taxCategoriesData.find(
                                (c) =>
                                  (c.tax_category_name || c.name || c.title) ===
                                  formData.tax_category,
                              );
                              if (found?.id) {
                                saveModalState();
                                navigate(`/tax-categories/${found.id}`);
                              }
                            }
                          }}
                          label="Tax Category"
                          required={false}
                        />
                      </div>
                    )}
                    {(!isReadOnly || formData.emirate) && (
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <label className="customer-label">Emirate</label>
                      <select disabled={isReadOnly}
                        className="customer-input"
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
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <SearchableSelect disabled={isReadOnly}
                        options={countries}
                        value={formData.country}
                        onChange={(val) => handleChange("country", val)}
                        placeholder="Select country..."
                        entityName="Country"
                        showCreateNew={false} // 👈 ഈ ഒരു വരി മാത്രം പുതിയത്
                        onAdvancedSearch={() => handleAdvancedSearch("country")}
                        canNavigate={true}
                        onNavigateToDetail={() => {
                          if (formData.country && countriesData.length > 0) {
                            const found = countriesData.find(
                              (c) => c.country_name === formData.country,
                            );
                            if (found?.id) {
                              saveModalState();
                              navigate(`/countries/${found.id}`);
                            }
                          }
                        }}
                        label="Country"
                        required={true}
                      />
                    </div>
                    {(!isReadOnly || formData.postal_code) && (
                    <div
                      className="customer-group"
                      style={{ marginTop: "16px" }}
                    >
                      <label className="customer-label">Postal Code</label>
                      <input disabled={isReadOnly}
                        type="text"
                        className="customer-input"
                        value={formData.postal_code}
                        onChange={(e) =>
                          handleChange("postal_code", e.target.value)
                        }
                      />
                    </div>
                  )}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Flags & Status */}
            <div className="am-section">
              <div className="am-section-header">
                <div className="am-section-number">2</div>
                <div className="am-section-title">Flags & Status</div>
              </div>
              <div className="am-section-body">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "8px 32px",
                  }}
                >
                  <label className="customer-checkbox">
                    <input disabled={isReadOnly}
                      type="checkbox"
                      checked={formData.is_primary_address}
                      onChange={(e) =>
                        handleChange("is_primary_address", e.target.checked)
                      }
                    />
                    <span>Preferred Billing Address</span>
                  </label>
                  <label className="customer-checkbox">
                    <input disabled={isReadOnly}
                      type="checkbox"
                      checked={formData.is_shipping_address}
                      onChange={(e) =>
                        handleChange("is_shipping_address", e.target.checked)
                      }
                    />
                    <span>Preferred Shipping Address</span>
                  </label>
                  <label className="customer-checkbox">
                    <input disabled={isReadOnly}
                      type="checkbox"
                      checked={formData.is_company_address}
                      onChange={(e) =>
                        handleChange("is_company_address", e.target.checked)
                      }
                    />
                    <span>Is Your Company Address</span>
                  </label>
                  <label className="customer-checkbox">
                    <input disabled={isReadOnly}
                      type="checkbox"
                      checked={formData.disabled}
                      onChange={(e) =>
                        handleChange("disabled", e.target.checked)
                      }
                    />
                    <span style={{ color: "#dc2626" }}>Disabled</span>
                  </label>
                </div>
              </div>
            </div>

            {showLinks && (
<>
{/* Section 3: Linked Entities */}
            <div className="am-section">
              <div className="am-section-header">
                <div className="am-section-number">3</div>
                <div className="am-section-title">Links</div>
              </div>
              <div className="am-section-body">
                <div className="links-table-container">
                  <table className="links-table">
                    <thead>
                      <tr>
                        <th style={{ width: "40px" }}>No.</th>
                        <th>Link Document Type</th>
                        <th>Link Name</th>
                        <th style={{ width: "100px", textAlign: "right" }}>
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.links.length > 0 ? (
                        formData.links.map((link, index) => (
                          <tr key={index}>
                            <td
                              style={{ textAlign: "center", color: "#9b98b8" }}
                            >
                              {index + 1}
                            </td>
                            <td>
                              <input disabled={isReadOnly}
                                type="text"
                                className="link-input"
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
                              <input disabled={isReadOnly}
                                type="text"
                                className="link-input"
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
                              <div className="link-actions">
                                <button disabled={isReadOnly}
                                  className="link-action-btn remove"
                                  onClick={() => removeLinkRow(index)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="4"
                            style={{
                              padding: "32px",
                              textAlign: "center",
                              color: "#9b98b8",
                            }}
                          >
                            <LinkIcon
                              size={32}
                              style={{
                                margin: "0 auto 8px",
                                display: "block",
                                opacity: 0.5,
                              }}
                            />
                            No links added
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <button disabled={isReadOnly} className="add-row-btn" onClick={addLinkRow}>
                  <Plus size={14} />
                  Add Row
                </button>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#9b98b8",
                    marginTop: "8px",
                  }}
                >
                  Link this address to Customers, Leads, or Contacts
                </div>
              </div>
            </div>
          </>
        )}
      </div>
  );
}