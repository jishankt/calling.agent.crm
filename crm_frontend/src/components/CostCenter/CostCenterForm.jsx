import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Tag, CheckCircle2, ArrowLeft, ChevronDown, Settings, MoreVertical } from "lucide-react";
import { API_BASE_URL } from "../../config";

// Customization System
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

// ==========================================================
// SEARCHABLE SELECT (FIXED CLIPPING & INFO BUTTON REMOVED)
// ==========================================================
export function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  loading = false,
  label = "",
  required = false,
  disabled = false,
  isReadOnly = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const isDisabled = loading || disabled || isReadOnly;

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)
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

  const filteredOptions = (options || []).filter(opt => {
    if (!opt) return false;
    const str = opt.toString();
    return str.toLowerCase().includes((isOpen ? searchTerm : "").toLowerCase());
  });

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {label && (
        <label className="clp-label">
          {label} {required && <span className="clp-required-star">*</span>}
        </label>
      )}
      <div className="searchable-wrapper" style={{ position: 'relative', width: '100%', zIndex: isOpen ? 100 : 1 }}>
        <input
          ref={inputRef}
          type="text"
          className="clp-input"
          value={displayValue}
          onFocus={() => !isDisabled && setIsOpen(true)}
          onClick={() => !isDisabled && setIsOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setSearchTerm(val);
            if (!isOpen) setIsOpen(true);
            if (val === "") {
              onChange("");
            }
          }}
          placeholder={loading ? `Loading ${entityName}...` : placeholder}
          disabled={isDisabled}
          readOnly={isReadOnly}
          autoComplete="off"
          style={{ paddingRight: '32px', ...(isReadOnly ? { backgroundColor: '#f1f5f9', cursor: 'not-allowed' } : {}) }}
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
              position: 'absolute',
              top: 'calc(100% + 4px)',
              left: 0,
              right: 0,
              zIndex: 1100,
              background: 'var(--clp-card-bg, #ffffff)',
              border: '1px solid var(--clp-border, #e2e8f0)',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.1)',
              maxHeight: '260px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            <div className="searchable-select-options" style={{ flex: 1, overflowY: 'auto', maxHeight: '200px' }}>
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
                      transition: "background 0.15s ease"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  >
                    {opt}
                  </div>
                ))
              ) : (
                <div className="searchable-select-empty" style={{ padding: "10px 12px", color: "var(--clp-text-muted, #94a3b8)", fontSize: "13px", fontStyle: "italic" }}>
                  No matches found
                </div>
              )}
            </div>
            {onCreateNew && (
              <div
                className="searchable-select-footer"
                style={{
                  borderTop: '1px solid var(--clp-border, #e2e8f0)',
                  background: 'var(--clp-card-bg, #ffffff)'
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
                    transition: "background 0.15s ease"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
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

// ==========================================================
// EMBEDDED CSS & THEME TOKENS
// ==========================================================
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');

  :root,
  html[data-theme="light"] .clp-page,
  [data-theme="light"] .clp-page,
  .clp-page {
    --clp-bg: #F8FAFC;
    --clp-header-bg: #FFFFFF;
    --clp-card-bg: #FFFFFF;
    --clp-card-header-bg: #F8FAFC;
    --clp-card-hover: #F8FAFC;
    --clp-card-subtle: #F8FAFC;
    --clp-border: #E2E8F0;
    --clp-border-subtle: #F1F5F9;
    --clp-input-bg: #FFFFFF;
    --clp-input-border: #CBD5E1;
    --clp-input-hover: #94A3B8;
    --clp-input-focus-ring: rgba(37, 99, 235, 0.18);
    --clp-text-primary: #0F172A;
    --clp-text-secondary: #475569;
    --clp-text-muted: #94A3B8;
    --clp-primary: #2563EB;
    --clp-primary-hover: #1D4ED8;
    --clp-primary-tint: #EFF6FF;
    --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  html[data-theme="dark"] .clp-page,
  [data-theme="dark"] .clp-page,
  html[data-theme="dark"] .cc-page,
  [data-theme="dark"] .cc-page {
    --clp-bg: #0B1118;
    --clp-header-bg: #0D141D;
    --clp-card-bg: #111A24;
    --clp-card-header-bg: #111A24;
    --clp-card-hover: #151F2B;
    --clp-card-subtle: #151F2B;
    --clp-border: #263445;
    --clp-border-subtle: #1E293B;
    --clp-border-focus: #00A878;
    --clp-input-bg: #0D151F;
    --clp-input-border: #2A3B4E;
    --clp-input-hover: #3E546E;
    --clp-input-focus-ring: rgba(0, 168, 120, 0.22);
    --clp-text-primary: #F1F5F9;
    --clp-text-secondary: #94A3B8;
    --clp-text-muted: #64748B;
    --clp-primary: #00A878;
    --clp-primary-hover: #008F66;
    --clp-primary-tint: rgba(0, 168, 120, 0.12);
    --clp-primary-tint-hover: rgba(0, 168, 120, 0.20);
    --clp-primary-glow: rgba(0, 168, 120, 0.30);
    --clp-accent-blue: #00A878;
    --clp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    --clp-card-elevated-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.35), 0 10px 10px -5px rgba(0, 0, 0, 0.2);
  }

  [data-theme="dark"] .searchable-select-menu,
  html[data-theme="dark"] .searchable-select-menu {
    background: #111A24 !important;
    border-color: #263445 !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4) !important;
  }

  [data-theme="dark"] .searchable-select-item,
  html[data-theme="dark"] .searchable-select-item {
    color: #F1F5F9 !important;
    border-bottom-color: #1E293B !important;
  }

  [data-theme="dark"] .searchable-select-item:hover,
  html[data-theme="dark"] .searchable-select-item:hover {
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
  }

  [data-theme="dark"] .searchable-select-action:hover,
  html[data-theme="dark"] .searchable-select-action:hover {
    background-color: #151F2B !important;
  }

  .cc-page {
    background: var(--clp-bg, #f5f4fb);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    font-family: var(--clp-font-family, 'DM Sans', sans-serif);
  }

  .cc-header {
    padding: 16px 40px;
    border-bottom: 1px solid var(--clp-border, #e4e2f0);
    background: var(--clp-card-bg, #fff);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .cc-header-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, #0e8a66, #0a6b50);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .cc-header-icon svg { width: 18px; height: 18px; stroke: #fff; stroke-width: 2; }

  .cc-subtitle {
    font-size: 12px;
    color: var(--clp-text-muted, #9b98b8);
    margin-left: 8px;
    font-weight: 400;
  }

  .cc-body {
    flex: 1;
    overflow: visible;
    padding: 24px 32px 260px;
    position: relative;
  }

  .cc-body::-webkit-scrollbar { width: 6px; }
  .cc-body::-webkit-scrollbar-thumb { background: #d0cde8; border-radius: 10px; }

  /* SECTION CARDS */
  .clp-section-card, .cc-section {
    background: var(--clp-card-bg, #ffffff) !important;
    border: 1px solid var(--clp-border, #e2e8f0) !important;
    border-radius: 10px !important;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03) !important;
    margin-bottom: 16px !important;
    overflow: visible !important;
  }

  .clp-section-header {
    padding: 8px 18px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9) !important;
    background: var(--clp-card-header-bg, #f8fafc) !important;
    border-radius: 9px 9px 0 0 !important;
  }

  .clp-section-header-left {
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
  }

  .clp-section-number-badge {
    width: 22px !important;
    height: 22px !important;
    border-radius: 5px !important;
    background: var(--clp-primary-tint, #eff6ff) !important;
    color: var(--clp-primary, #2563eb) !important;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    border: 1px solid rgba(37, 99, 235, 0.25) !important;
    flex-shrink: 0 !important;
  }

  .clp-section-title-wrap {
    display: flex !important;
    flex-direction: column !important;
    gap: 1px !important;
  }

  .clp-section-title {
    font-size: 12.5px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a) !important;
    margin: 0 !important;
    letter-spacing: -0.01em !important;
  }

  .clp-section-body {
    padding: 13px 18px !important;
    background: var(--clp-card-bg, #ffffff) !important;
    overflow: visible !important;
    border-radius: 0 0 9px 9px !important;
  }

  /* FORM INPUTS & LABELS */
  .clp-form-group {
    display: flex !important;
    flex-direction: column !important;
    gap: 3px !important;
    width: 100% !important;
    margin-bottom: 0 !important;
  }

  .clp-label {
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary, #475569) !important;
    display: flex !important;
    align-items: center !important;
    gap: 3px !important;
  }

  .clp-required-star {
    color: #ef4444 !important;
    font-weight: 700 !important;
  }

  .clp-input, .cc-input {
    height: 32px !important;
    padding: 0 10px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1) !important;
    border-radius: 6px !important;
    background: var(--clp-input-bg, #ffffff) !important;
    color: var(--clp-text-primary, #0f172a) !important;
    font-size: 12px !important;
    font-family: inherit !important;
    outline: none !important;
    transition: all 0.15s ease !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }

  .clp-input:hover, .cc-input:hover {
    border-color: var(--clp-input-hover, #94a3b8) !important;
  }

  .clp-input:focus, .cc-input:focus {
    border-color: var(--clp-primary, #2563eb) !important;
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18)) !important;
  }

  .clp-input::placeholder, .cc-input::placeholder {
    color: var(--clp-text-muted, #94a3b8) !important;
  }

  /* RESPONSIVE 2-COLUMN FIELD GRID */
  .clp-grid-2 {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 9px 16px !important;
    width: 100% !important;
  }

  @media (max-width: 640px) {
    .clp-grid-2 {
      grid-template-columns: 1fr !important;
    }
  }

  /* FULL WIDTH COLUMN */
  .cc-grid-full {
    display: grid;
    grid-template-columns: 1fr;
    gap: 9px;
  }

  .cc-checkbox-group { display: flex; align-items: center; gap: 18px; padding-top: 4px; flex-wrap: wrap; min-height: 32px; }

  .cc-checkbox-label {
    display: inline-flex; align-items: center; gap: 7px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 500;
    color: var(--clp-text-primary, #2d2a44);
    user-select: none;
    line-height: 1.2;
    transition: color 0.15s ease;
  }
  .cc-checkbox-label:hover {
    color: var(--clp-primary, #2563eb);
  }
  .cc-checkbox-label input[type="checkbox"], .cc-checkbox {
    -webkit-appearance: none !important;
    appearance: none !important;
    position: relative !important;
    width: 32px !important;
    height: 17px !important;
    min-width: 32px !important;
    min-height: 17px !important;
    max-width: 32px !important;
    max-height: 17px !important;
    border-radius: 5px !important;
    background: #e2e8f0 !important;
    border: 1.2px solid #cbd5e1 !important;
    cursor: pointer !important;
    margin: 0 !important;
    padding: 0 !important;
    flex-shrink: 0 !important;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease !important;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05) !important;
    box-sizing: border-box !important;
    display: inline-block !important;
    vertical-align: middle !important;
  }

  .cc-checkbox-label input[type="checkbox"]::before, .cc-checkbox::before {
    content: "" !important;
    position: absolute !important;
    top: 1px !important;
    left: 1px !important;
    transform: translateX(0) !important;
    width: 13px !important;
    height: 13px !important;
    border-radius: 3.5px !important;
    background-color: #ffffff !important;
    background-image: linear-gradient(
      90deg,
      transparent 3px,
      #cbd5e1 3px,
      #cbd5e1 4px,
      transparent 4px,
      transparent 5.5px,
      #cbd5e1 5.5px,
      #cbd5e1 6.5px,
      transparent 6.5px,
      transparent 8px,
      #cbd5e1 8px,
      #cbd5e1 9px,
      transparent 9px
    ) !important;
    background-size: 100% 6px !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0.5px 1px rgba(0, 0, 0, 0.08) !important;
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
  }

  .cc-checkbox-label input[type="checkbox"]::after, .cc-checkbox::after {
    content: "×" !important;
    position: absolute !important;
    right: 3.5px !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    color: #94a3b8 !important;
    font-size: 9.5px !important;
    font-weight: 700 !important;
    line-height: 1 !important;
    pointer-events: none !important;
  }

  .cc-checkbox-label input[type="checkbox"]:checked, .cc-checkbox:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28) !important;
  }

  .cc-checkbox-label input[type="checkbox"]:checked::before, .cc-checkbox:checked::before {
    transform: translateX(14.5px) !important;
  }

  .cc-checkbox-label input[type="checkbox"]:checked::after, .cc-checkbox:checked::after {
    content: "✓" !important;
    left: 3.5px !important;
    right: auto !important;
    color: #ffffff !important;
    font-size: 9px !important;
    font-weight: 800 !important;
  }

  .cc-checkbox-label input[type="checkbox"]:disabled, .cc-checkbox:disabled {
    opacity: 0.6 !important;
    cursor: not-allowed !important;
  }

  html[data-theme="dark"] .cc-checkbox-label input[type="checkbox"]:not(:checked),
  [data-theme="dark"] .cc-checkbox-label input[type="checkbox"]:not(:checked),
  html[data-theme="dark"] .cc-checkbox:not(:checked),
  [data-theme="dark"] .cc-checkbox:not(:checked) {
    background: #1E293B !important;
    border-color: #334155 !important;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3) !important;
  }

  html[data-theme="dark"] .cc-checkbox-label input[type="checkbox"]:checked,
  [data-theme="dark"] .cc-checkbox-label input[type="checkbox"]:checked,
  html[data-theme="dark"] .cc-checkbox:checked,
  [data-theme="dark"] .cc-checkbox:checked {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4) !important;
  }

  .searchable-wrapper { position: relative; width: 100%; }

  .dropdown-item {
    padding: 12px 18px;
    cursor: pointer;
    font-size: 14px;
    border-bottom: 1px solid #f1f5f9;
    transition: all 0.15s;
  }
  .dropdown-item:hover { background: #f8fafc; color: #099268; }

  /* Overlay for the company submodal */
  .cc-overlay {
    position: fixed; inset: 0; background: rgba(15, 14, 30, 0.5);
    display: flex; align-items: center; justify-content: center;
    z-index: 1100; backdrop-filter: blur(4px);
    pointer-events: none;
  }

  .cc-overlay > div {
    pointer-events: auto;
  }

  .cc-spinner {
    width: 14px;
    height: 14px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: #fff;
    animation: ccSpin 0.8s linear infinite;
    display: inline-block;
  }
  @keyframes ccSpin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 768px) {
    .cc-body { padding: 16px 20px; }
  }
`;

// ==========================================================
// MAIN COMPONENT
// ==========================================================
export default function CostCenterForm({ isModal = false, onClose, onSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeId } = useParams();
  const id = isModal ? undefined : routeId;
  const isEditing = !isModal && !!id;
  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem('costCenterFormData');
    if (saved) {
      try {
        sessionStorage.removeItem('costCenterFormData');
        return JSON.parse(saved);
      } catch (_) { }
    }
    return {
      cost_center_name: "",
      cost_center_number: "",
      parent_cost_center_id: null,
      company_id: "",
      is_group: false,
      disabled: false,
      custom_fields: {},
    };
  });

  const [costCenters, setCostCenters] = useState([]);
  const [costCentersData, setCostCentersData] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companiesData, setCompaniesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [initialLoading, setInitialLoading] = useState(isEditing);

  // Customization state & hook
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const actionMenuRef = useRef(null);

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const costCenterCustom = useDocTypeCustomization("Cost Center", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
  });

  const {
    validateForm: validateCostCenterForm,
    getSectionGridProps,
    registerStandardFields,
    registerStandardSections,
    getSectionOrder,
    getSectionNumber,
    isSectionHidden,
    getSectionProperty,
    getCustomSections,
    getCustomSectionsAfter,
    getFieldProperty,
    isFieldRequired,
    isFieldReadOnly
  } = costCenterCustom;

  // Standard Sections Registration
  const standardSections = useMemo(() => [
    { key: 'cost_center_details', label: `${getDoctypeAlias('Cost Center')} Details`, columns: 2 },
    { key: 'hierarchy_and_company', label: 'Hierarchy & Company', columns: 2 }
  ], []);

  if (typeof registerStandardSections === 'function') {
    registerStandardSections(standardSections);
  }

  // Standard Fields Registration for Cost Center
  const standardFields = useMemo(() => [
    { fieldname: 'cost_center_name', label: 'Cost Center Name', defaultSection: 'cost_center_details', custom_column: 'col_0' },
    { fieldname: 'cost_center_number', label: 'Cost Center Number', defaultSection: 'cost_center_details', custom_column: 'col_1' },
    { fieldname: 'is_group', label: 'Is Group', defaultSection: 'cost_center_details', custom_column: 'col_0' },
    { fieldname: 'disabled', label: 'Disabled', defaultSection: 'cost_center_details', custom_column: 'col_1' },
    { fieldname: 'parent_cost_center_id', label: 'Parent Cost Center', defaultSection: 'hierarchy_and_company', custom_column: 'col_0' },
    { fieldname: 'company_id', label: 'Company', defaultSection: 'hierarchy_and_company', custom_column: 'col_1' }
  ], []);

  // Standard Field Renderers for Cost Center Details Section
  const standardDetailsFields = useMemo(() => [
    {
      fieldname: 'cost_center_name',
      label: 'Cost Center Name',
      required: true,
      order: 1,
      custom_column: 'col_0',
      render: () => (
        <div key="cost_center_name" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('cost_center_name', { label: 'Cost Center Name' }).label} <span className="clp-required-star">*</span>
          </label>
          <input
            type="text"
            className="clp-input"
            required
            value={formData.cost_center_name || ""}
            onChange={(e) => handleChange("cost_center_name", e.target.value)}
            placeholder={getFieldProperty('cost_center_name', { placeholder: 'e.g., Marketing, R&D, Admin' }).placeholder || "e.g., Marketing, R&D, Admin"}
            readOnly={isFieldReadOnly('cost_center_name')}
            style={isFieldReadOnly('cost_center_name') ? { backgroundColor: '#f1f5f9', cursor: 'not-allowed' } : {}}
          />
        </div>
      )
    },
    {
      fieldname: 'cost_center_number',
      label: 'Cost Center Number',
      order: 2,
      custom_column: 'col_1',
      render: () => (
        <div key="cost_center_number" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('cost_center_number', { label: 'Cost Center Number' }).label}
            {isFieldRequired('cost_center_number') && <span className="clp-required-star">*</span>}
          </label>
          <input
            type="text"
            className="clp-input"
            required={isFieldRequired('cost_center_number')}
            value={formData.cost_center_number || ""}
            onChange={(e) => handleChange("cost_center_number", e.target.value)}
            placeholder={getFieldProperty('cost_center_number', { placeholder: 'Optional unique identifier' }).placeholder || "Optional unique identifier"}
            readOnly={isFieldReadOnly('cost_center_number')}
            style={isFieldReadOnly('cost_center_number') ? { backgroundColor: '#f1f5f9', cursor: 'not-allowed' } : {}}
          />
        </div>
      )
    },
    {
      fieldname: 'is_group',
      label: 'Is Group',
      order: 3,
      custom_column: 'col_0',
      render: () => (
        <div key="is_group" className="clp-form-group">
          <label className="clp-label">{getFieldProperty('is_group', { label: 'Group Flag' }).label}</label>
          <div className="clp-checkbox-group cc-checkbox-group" style={{ marginTop: '6px' }}>
            <label className="clp-checkbox-label cc-checkbox-label">
              <input
                type="checkbox"
                className="clp-checkbox"
                checked={formData.is_group}
                onChange={(e) => handleChange("is_group", e.target.checked)}
                disabled={isFieldReadOnly('is_group')}
              />
              <span>{getFieldProperty('is_group', { label: 'Is Group' }).label}</span>
            </label>
          </div>
        </div>
      )
    },
    {
      fieldname: 'disabled',
      label: 'Disabled',
      order: 4,
      custom_column: 'col_1',
      render: () => (
        <div key="disabled" className="clp-form-group">
          <label className="clp-label">{getFieldProperty('disabled', { label: 'Status Flag' }).label}</label>
          <div className="clp-checkbox-group cc-checkbox-group" style={{ marginTop: '6px' }}>
            <label className="clp-checkbox-label cc-checkbox-label">
              <input
                type="checkbox"
                className="clp-checkbox"
                checked={formData.disabled}
                onChange={(e) => handleChange("disabled", e.target.checked)}
                disabled={isFieldReadOnly('disabled')}
              />
              <span>{getFieldProperty('disabled', { label: 'Disabled' }).label}</span>
            </label>
          </div>
        </div>
      )
    }
  ], [formData.cost_center_name, formData.cost_center_number, formData.is_group, formData.disabled, getFieldProperty, isFieldRequired, isFieldReadOnly]);

  // Standard Field Renderers for Hierarchy & Company Section
  const standardHierarchyFields = useMemo(() => [
    {
      fieldname: 'parent_cost_center_id',
      label: 'Parent Cost Center',
      order: 1,
      custom_column: 'col_0',
      render: () => (
        <div key="parent_cost_center_id" className="clp-form-group">
          <SearchableSelect
            options={costCenters}
            value={getCostCenterName(formData.parent_cost_center_id)}
            onChange={(val) => handleChange("parent_cost_center_id", getCostCenterId(val))}
            placeholder={getFieldProperty('parent_cost_center_id', { placeholder: 'Select parent cost center...' }).placeholder || "Select parent cost center..."}
            entityName="Cost Center"
            canNavigate={false}
            label={getFieldProperty('parent_cost_center_id', { label: 'Parent Cost Center' }).label}
            required={isFieldRequired('parent_cost_center_id')}
            isReadOnly={isFieldReadOnly('parent_cost_center_id')}
          />
        </div>
      )
    },
    {
      fieldname: 'company_id',
      label: 'Company',
      required: true,
      order: 2,
      custom_column: 'col_1',
      render: () => (
        <div key="company_id" className="clp-form-group">
          <SearchableSelect
            options={companies}
            value={getCompanyName(formData.company_id)}
            onChange={(val) => handleChange("company_id", getCompanyId(val))}
            placeholder={getFieldProperty('company_id', { placeholder: 'Select company...' }).placeholder || "Select company..."}
            entityName="Company"
            canNavigate={false}
            required={true}
            onCreateNew={() => {
              sessionStorage.setItem('costCenterFormData', JSON.stringify(formData));
              const returnPath = window.location.pathname + window.location.search;
              navigate('/companies/new', { state: { returnUrl: returnPath, returnTo: returnPath } });
            }}
            label={getFieldProperty('company_id', { label: 'Company' }).label}
            isReadOnly={isFieldReadOnly('company_id')}
          />
        </div>
      )
    }
  ], [formData.parent_cost_center_id, formData.company_id, costCenters, companies, costCentersData, companiesData, getFieldProperty, isFieldRequired, isFieldReadOnly]);

  const allStandardCostCenterFields = useMemo(() => [
    ...standardDetailsFields,
    ...standardHierarchyFields
  ], [standardDetailsFields, standardHierarchyFields]);

  if (typeof registerStandardFields === 'function') {
    registerStandardFields(allStandardCostCenterFields);
  }

  // Ordered sections handling custom sections dynamically
  const orderedSections = useMemo(() => {
    const getCustom = typeof getCustomSectionsAfter === 'function' ? getCustomSectionsAfter : () => [];
    const isHidden = typeof isSectionHidden === 'function' ? isSectionHidden : () => false;
    const getOrder = typeof getSectionOrder === 'function' ? getSectionOrder : (k, def) => def;

    const secs = [
      ...getCustom('__start__').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'cost_center_details', hidden: isHidden('cost_center_details') },
      ...getCustom('cost_center_details').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'hierarchy_and_company', hidden: isHidden('hierarchy_and_company') },
      ...getCustom('hierarchy_and_company').map(s => ({ key: s.key, isCustom: true, customData: s }))
    ];

    const defaultOrders = {
      cost_center_details: 1,
      hierarchy_and_company: 2
    };

    return secs
      .filter(s => !s.hidden)
      .sort((a, b) => getOrder(a.key, defaultOrders[a.key] || 99) - getOrder(b.key, defaultOrders[b.key] || 99));
  }, [costCenterCustom?.savedLayout, isSectionHidden, getCustomSectionsAfter, getSectionOrder]);

  const sectionNumbers = useMemo(() => {
    const map = {};
    let count = 1;
    orderedSections.forEach(s => {
      map[s.key] = String(count).padStart(2, '0');
      count++;
    });
    return map;
  }, [orderedSections]);

  const renderSectionGrid = (secKey, standardSecFields = []) => {
    const { numCols, columnBuckets } = getSectionGridProps(secKey, standardSecFields);
    return (
      <div
        className="clp-multi-column-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
          gap: '16px',
          alignItems: 'start',
          width: '100%'
        }}
      >
        {columnBuckets.map((colItems, cIdx) => (
          <div
            key={`col-${cIdx}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              minWidth: 0
            }}
          >
            {colItems.map((item) => {
              if (item.hidden) return null;
              if (item.render) {
                return (
                  <CustomFormField
                    key={item.fieldname}
                    fieldname={item.fieldname}
                    section={secKey}
                    customization={costCenterCustom}
                    label={item.label}
                    required={item.required}
                    defaultOrder={item.order}
                    showLabel={false}
                  >
                    {item.render()}
                  </CustomFormField>
                );
              }
              if (item.is_custom) {
                const cf = item.field || item;
                if (!cf || !cf.fieldname) return null;
                return (
                  <CustomFormField
                    key={cf.fieldname}
                    fieldname={cf.fieldname}
                    section={secKey}
                    customization={costCenterCustom}
                    label={cf.label}
                    required={cf.reqd || cf.required}
                    readOnly={cf.read_only}
                    isCustom={true}
                    showLabel={false}
                  >
                    <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-is-custom="true">
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname] !== undefined ? formData.custom_fields[cf.fieldname] : (formData.custom_fields?.[cf.fieldname.toLowerCase()] || "")}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                      />
                    </div>
                  </CustomFormField>
                );
              }
              return null;
            })}
          </div>
        ))}
      </div>
    );
  };

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden || isSectionHidden?.(sec.key)) return null;
    return (
      <div
        key={sec.key}
        className="clp-section-card"
        data-section={sec.key}
        data-section-key={sec.key}
        data-section-label={sec.label || 'Custom Section'}
        data-custom-section="true"
        data-section-columns={getSectionProperty(sec.key, { columns: 2 }).columns || 2}
        style={{ order: getSectionOrder(sec.key, 99) }}
      >
        <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">{sectionNumbers[sec.key] || '#'}</div>
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">{sec.label || 'Custom Section'}</h3>
              {sec.description && <p className="clp-section-desc">{sec.description}</p>}
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          {renderSectionGrid(sec.key, [])}
        </div>
      </div>
    );
  };

  const handleOpenCustomize = () => {
    const discovered = typeof costCenterCustom?.getDiscoveredLayout === 'function'
      ? costCenterCustom.getDiscoveredLayout()
      : [];
    if (discovered && discovered.length > 0) {
      setDiscoveredSections(discovered);
    } else {
      const formEl = document.getElementById("cost-center-form");
      if (formEl) {
        setDiscoveredSections(discoverFormLayoutFromDOM(formEl));
      }
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData((prev) => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value,
      },
    }));
  };

  // Load data on page mount
  useEffect(() => {
    fetchCompanies();
    fetchCostCenters();

    if (isEditing && id) {
      const fetchCostCenter = async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            setFormData({
              cost_center_name: data.cost_center_name || "",
              cost_center_number: data.cost_center_number || "",
              parent_cost_center_id: data.parent_cost_center_id || null,
              company_id: data.company_id || "",
              is_group: data.is_group || false,
              disabled: data.disabled || false,
              custom_fields: data.custom_fields || {},
            });
          } else {
            alert("Cost Center not found");
            navigate("/cost-centers");
          }
        } catch (err) {
          console.error(err);
        } finally {
          setInitialLoading(false);
        }
      };
      fetchCostCenter();
    } else {
      setInitialLoading(false);
    }
  }, [id, isEditing]);

  // Re-validate company_id and apply newly created company whenever companiesData finishes loading
  useEffect(() => {
    if (companiesData.length === 0) return;
    const newlyCreatedCompany = sessionStorage.getItem('newlyCreatedCompany');
    if (newlyCreatedCompany) {
      const found = companiesData.find(c => c.company_name === newlyCreatedCompany || c.name === newlyCreatedCompany);
      if (found?.id) {
        sessionStorage.removeItem('newlyCreatedCompany');
        setFormData(prev => ({ ...prev, company_id: found.id }));
        return;
      }
    }
    if (formData.company_id) {
      const exists = companiesData.some(c => c.id === formData.company_id);
      if (!exists) {
        console.warn(`Stale Company ID ${formData.company_id} cleared on load.`);
        setFormData(prev => ({ ...prev, company_id: "" }));
      }
    }
  }, [companiesData]);

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const dataArray = Array.isArray(data) ? data : data.data || [];
        setCompaniesData(dataArray);
        setCompanies(dataArray.map((c) => c.company_name));

        if (!isEditing && dataArray.length === 1) {
          setFormData(prev => {
            if (!prev.company_id) {
              return { ...prev, company_id: dataArray[0].id };
            }
            return prev;
          });
        }
      }
    } catch (e) { console.error("Failed to fetch companies:", e); }
  };

  const fetchCostCenters = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/cost-centers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const dataArray = Array.isArray(data) ? data : data.data || [];
        setCostCentersData(dataArray);
        setCostCenters(dataArray.map((c) => c.cost_center_name));
      }
    } catch (e) { console.error("Failed to fetch cost centers:", e); }
  };

  const handleChange = (field, value) => {
    // If we are updating the company_id, verify it actually exists in current data
    if (field === "company_id" && value) {
      const exists = companiesData.some(c => c.id === value);
      if (!exists) {
        console.warn(`Company ID ${value} is stale. Clearing selection.`);
        setFormData((prev) => ({ ...prev, company_id: "" }));
        return;
      }
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const getCompanyId = (name) => {
    if (!name) return "";
    const found = companiesData.find((c) => c.company_name === name);
    return found?.id || "";
  };
  const getCompanyName = (id) => {
    if (!id) return "";
    const found = companiesData.find((c) => c.id === id);
    return found?.company_name || id;
  };

  const getCostCenterId = (name) => {
    if (!name) return null;
    const found = costCentersData.find((c) => c.cost_center_name === name);
    return found?.id || null;
  };
  const getCostCenterName = (id) => {
    if (!id) return "";
    const found = costCentersData.find((c) => c.id === id);
    return found?.cost_center_name || id;
  };

  const handleNavigateToCompany = () => {
    if (formData.company_id) {
      navigate(`/companies/${formData.company_id}`);
    } else {
      alert("Please select a company first.");
    }
  };

  const handleNavigateToParentCostCenter = () => {
    if (formData.parent_cost_center_id) {
      navigate(`/cost-centers/${formData.parent_cost_center_id}`);
    } else {
      alert("Please select a parent cost center first.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.cost_center_name || !formData.company_id) {
      alert("Cost Center Name and Company are required.");
      return;
    }

    // Validate company_id exists
    const isValidCompany = companiesData.some(c => c.id === formData.company_id);
    if (!isValidCompany) {
      alert("Please select a valid company from the dropdown.");
      return;
    }

    // Validate custom fields
    if (costCenterCustom && typeof costCenterCustom.validateForm === 'function') {
      const validation = costCenterCustom.validateForm(formData);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
    }

    setLoading(true);
    try {
      const url = isEditing
        ? `${API_BASE_URL}/cost-centers/${id}`
        : `${API_BASE_URL}/cost-centers`;
      const method = isEditing ? "PUT" : "POST";

      const payload = {
        cost_center_name: formData.cost_center_name.trim(),
        cost_center_number: formData.cost_center_number?.trim() || null,
        parent_cost_center_id: formData.parent_cost_center_id || null,
        company_id: String(formData.company_id).trim() || "",
        is_group: Boolean(formData.is_group),
        disabled: Boolean(formData.disabled),
        custom_fields: formData.custom_fields || {},
      };

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const result = await res.json();
        if (isModal && onSuccess) {
          onSuccess(result);
          return;
        }
        const navigatingFromItem = sessionStorage.getItem("navigatingFromItemModal") === "true" && Boolean(sessionStorage.getItem("itemModalReturnPath"));
        sessionStorage.setItem("newlyCreatedCostCenter", result.cost_center_name || result.data?.cost_center_name || "");
        const rawReturnUrl = location.state?.returnUrl || location.state?.returnTo;
        const returnUrl = rawReturnUrl && rawReturnUrl !== location.pathname ? rawReturnUrl : null;
        if (returnUrl) {
          navigate(returnUrl, {
            state: {
              ...location.state,
              newCostCenterValue: result.cost_center_name,
              newCostCenter: result.cost_center_name
            },
            replace: true
          });
        } else if (navigatingFromItem) {
          sessionStorage.setItem("lastCreatedCostCenter", result.cost_center_name);
          const returnPath = sessionStorage.getItem("itemModalReturnPath") || "/items";
          navigate(returnPath, { replace: true });
        } else {
          const createdId = result?.id || result?.data?.id || id;
          alert(isEditing ? "Cost Center updated successfully!" : "Cost Center created successfully!");
          navigate(createdId ? `/cost-centers/${encodeURIComponent(createdId)}` : "/cost-centers", { replace: true });
        }
      } else {
        const err = await res.json().catch(() => ({}));
        const msg = Array.isArray(err.detail)
          ? err.detail.map(d => `${d.loc?.slice(-1)[0] || 'field'}: ${d.msg}`).join(', ')
          : (err.detail || "Failed to save cost center.");
        alert(msg);
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Loading Cost Center...</div>;
  }

  const renderHeader = () => (
    <div className="clp-header">
      <div className="clp-header-left">
        <button
          type="button"
          className="uiverse-back-btn"
          onClick={() => {
            if (isModal && onClose) {
              onClose();
              return;
            }
            const returnUrl = location.state?.returnTo || location.state?.returnUrl || location.state?.itemReturnUrl || sessionStorage.getItem("itemModalReturnPath") || sessionStorage.getItem("itemReturnUrl") || (sessionStorage.getItem("navigatingFromItemModal") === "true" ? "/items" : null);
            if (returnUrl) {
              navigate(returnUrl, { replace: true, state: location.state });
            } else if (window.history.length > 1) {
              window.history.back();
            } else {
              navigate('/cost-centers');
            }
          }}
          title="Go Back"
        >
          <div className="green-box">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
              <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
              <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
            </svg>
          </div>
          <span className="btn-label">Go Back</span>
        </button>

        <div className="clp-title-row">
          <h1 className="clp-title">
            {isEditing ? `Edit ${getDoctypeAlias('Cost Center')}` : "New Cost Center"}
          </h1>
        </div>
      </div>

      <div className="clp-header-actions">
        <button
          type="button"
          className="clp-btn clp-btn-ghost"
          onClick={() => {
            if (isModal && onClose) {
              onClose();
              return;
            }
            const returnUrl = location.state?.returnTo || location.state?.returnUrl || location.state?.itemReturnUrl || sessionStorage.getItem("itemModalReturnPath") || sessionStorage.getItem("itemReturnUrl") || (sessionStorage.getItem("navigatingFromItemModal") === "true" ? "/items" : null);
            if (returnUrl) {
              navigate(returnUrl, { replace: true, state: location.state });
            } else if (window.history.length > 1) {
              window.history.back();
            } else {
              navigate('/cost-centers');
            }
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          className="primary-btn-3d clp-save-btn-compact"
          onClick={handleSubmit}
          disabled={loading || !formData.cost_center_name || !formData.company_id}
        >
          <span className="button-outer">
            <span className="button-inner">
              <span>
                {loading ? (
                  <>
                    <div className="cc-spinner"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={13} strokeWidth={2.5} />
                    <span>{isEditing ? "Update Cost Center" : "Save Cost Center"}</span>
                  </>
                )}
              </span>
            </span>
          </span>
        </button>
        <div style={{ position: "relative" }} ref={actionMenuRef} data-has-customize-form="true">
          <button
            type="button"
            className="clp-btn clp-btn-secondary"
            onClick={() => setActionMenuOpen(!actionMenuOpen)}
            title="More options"
            style={{ width: "32px", height: "32px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <MoreVertical size={16} />
          </button>
          {actionMenuOpen && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 4px)",
                right: 0,
                background: "var(--clp-card-bg, #ffffff)",
                border: "1px solid var(--clp-border, #e2e8f0)",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
                zIndex: 100,
                minWidth: "160px",
                padding: "4px 0",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  handleOpenCustomize();
                }}
                style={{
                  width: "100%",
                  padding: "8px 14px",
                  background: "none",
                  border: "none",
                  textAlign: "left",
                  fontSize: "13px",
                  color: "var(--clp-text-primary, #1e293b)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Settings size={14} color="#64748b" />
                Customize Form
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderFormBody = () => (
    <form id="cost-center-form" onSubmit={handleSubmit}>
      {orderedSections.map((secMeta) => {
        if (secMeta.isCustom) {
          return renderCustomSection(secMeta.customData);
        }
        if (secMeta.key === 'cost_center_details') {
          return (
            <div
              key="cost_center_details"
              className="clp-section-card"
              data-section="cost_center_details"
              data-section-key="cost_center_details"
              data-section-label={getSectionProperty('cost_center_details', { label: `${getDoctypeAlias('Cost Center')} Details` }).label}
              data-section-columns={getSectionProperty('cost_center_details', { columns: 2 }).columns || 2}
              style={{ order: getSectionOrder('cost_center_details', 1) }}
            >
              <div id="slot-section-cost_center_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">{sectionNumbers['cost_center_details'] || '01'}</div>
                  <div className="clp-section-title-wrap">
                    <h3 className="clp-section-title">
                      {getSectionProperty('cost_center_details', { label: `${getDoctypeAlias('Cost Center')} Details` }).label}
                    </h3>
                  </div>
                </div>
              </div>
              <div className="clp-section-body">
                {renderSectionGrid('cost_center_details', standardDetailsFields)}
              </div>
            </div>
          );
        }
        if (secMeta.key === 'hierarchy_and_company') {
          return (
            <div
              key="hierarchy_and_company"
              className="clp-section-card"
              data-section="hierarchy_and_company"
              data-section-key="hierarchy_and_company"
              data-section-label={getSectionProperty('hierarchy_and_company', { label: 'Hierarchy & Company' }).label}
              data-section-columns={getSectionProperty('hierarchy_and_company', { columns: 2 }).columns || 2}
              style={{ order: getSectionOrder('hierarchy_and_company', 2) }}
            >
              <div id="slot-section-hierarchy_and_company" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">{sectionNumbers['hierarchy_and_company'] || '02'}</div>
                  <div className="clp-section-title-wrap">
                    <h3 className="clp-section-title">
                      {getSectionProperty('hierarchy_and_company', { label: 'Hierarchy & Company' }).label}
                    </h3>
                  </div>
                </div>
              </div>
              <div className="clp-section-body">
                {renderSectionGrid('hierarchy_and_company', standardHierarchyFields)}
              </div>
            </div>
          );
        }
        return null;
      })}
    </form>
  );

  return (
    <>
      <style>{css}</style>
      {isModal ? (
        <div className="clp-page" style={{ position: 'fixed', top: '64px', left: 0, right: 0, bottom: 0, zIndex: 1000, background: 'var(--clp-bg, #f8fafc)', fontFamily: 'var(--clp-font-family)', overflowY: 'auto' }}>
          {renderHeader()}
          <div className="cc-body">
            {renderFormBody()}
          </div>
        </div>
      ) : (
        <div className="clp-page">
          {renderHeader()}
          <div className="clp-workspace">
            <div className="clp-container">
              <div className="cc-body" style={{ padding: '24px 0 260px', overflow: 'visible' }}>
                {renderFormBody()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customize Form Modal */}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Cost Center"
          docType="Cost Center"
          customization={costCenterCustom}
          defaultSections={discoveredSections}
          onSave={() => {
            if (costCenterCustom && typeof costCenterCustom.refetchCustomFields === 'function') {
              costCenterCustom.refetchCustomFields();
            } else if (costCenterCustom && typeof costCenterCustom.refresh === 'function') {
              costCenterCustom.refresh();
            }
          }}
        />
      )}
    </>
  );
}

