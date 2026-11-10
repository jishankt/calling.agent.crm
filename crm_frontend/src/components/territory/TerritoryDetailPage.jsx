import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Check,
  Layers,
  Settings,
  MoreVertical,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import ItemGroupCreate from "../item/ItemGroupCreate";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  :root,
  html[data-theme="light"],
  [data-theme="light"] {
    --lp-bg-main: #f8fafc;
    --lp-bg-header: #ffffff;
    --lp-bg-card: #ffffff;
    --lp-bg-card-hover: #f8fafc;
    --lp-bg-card-secondary: #f8fafc;
    --lp-bg-input: #ffffff;
    --lp-bg-input-hover: #f1f5f9;
    --lp-border: #E8ECF2;
    --lp-border-subtle: #EEF1F6;
    --lp-border-input: #cbd5e1;
    --lp-text-primary: #0f172a;
    --lp-text-secondary: #475569;
    --lp-text-muted: #94a3b8;
    --lp-accent-primary: #2563eb;
    --lp-accent-hover: #1d4ed8;
    --lp-accent-soft: #eff6ff;
    --lp-accent-soft-text: #2563eb;
    --lp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
  }

  [data-theme="dark"],
  html[data-theme="dark"] {
    --lp-bg-main: #0B1118;
    --lp-bg-header: #080D13;
    --lp-bg-card: #151D27;
    --lp-bg-card-hover: #1A2430;
    --lp-bg-card-secondary: #1B2634;
    --lp-bg-input: #1B2634;
    --lp-bg-input-hover: #202C39;
    --lp-border: #293646;
    --lp-border-subtle: #202C39;
    --lp-border-input: #293646;
    --lp-text-primary: #F1F5F9;
    --lp-text-secondary: #94A3B8;
    --lp-text-muted: #718096;
    --lp-accent-primary: #00A878;
    --lp-accent-hover: #10B981;
    --lp-accent-soft: rgba(0, 168, 120, 0.12);
    --lp-accent-soft-text: #34d399;
    --lp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  }

  .terr-detail-page {
    width: 100%;
    height: 100vh;
    max-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--lp-bg-main);
    color: var(--lp-text-primary);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    overflow: hidden;
  }

  /* ── 1. COMPACT 48px TOP HEADER ── */
  .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--lp-bg-header);
    border-bottom: 1px solid var(--lp-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  /* UIVERSE BACK BUTTON */
  .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 12px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25);
  }
  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 24px;
    width: 24px;
    background: #2563eb;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 5px;
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
  }
  .uiverse-back-btn:hover .green-box {
    width: calc(100% - 6px);
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 13px;
    height: 13px;
    fill: #ffffff;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11.5px;
    font-weight: 600;
    color: #0f172a;
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  [data-theme="dark"] .uiverse-back-btn,
  html[data-theme="dark"] .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  [data-theme="dark"] .uiverse-back-btn .btn-label,
  html[data-theme="dark"] .uiverse-back-btn .btn-label {
    color: #CBD5E1;
  }
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .green-box {
    background: #00A878;
  }
  [data-theme="dark"] .uiverse-back-btn:hover,
  html[data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 3px 10px rgba(0, 168, 120, 0.25);
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .clp-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 9px;
    border-radius: 9999px;
    background: var(--lp-bg-card-secondary);
    color: var(--lp-text-secondary);
    border: 1px solid var(--lp-border);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .clp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  /* 3D Primary Button */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    position: relative;
    border-radius: 100em;
    background-color: rgba(0, 0, 0, 0.75);
    box-shadow:
      -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25),
      0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }

  .primary-btn-3d::after {
    content: "";
    position: absolute;
    z-index: 0;
    width: calc(100% + 0.3em);
    height: calc(100% + 0.3em);
    top: -0.15em;
    left: -0.15em;
    border-radius: inherit;
    background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
    filter: blur(0.0125em);
    opacity: 0.25;
    mix-blend-mode: multiply;
  }

  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    will-change: box-shadow;
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1),
      0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5),
      0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
  }

  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }

  .primary-btn-3d .button-inner {
    --inset: 0.035em;
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 14px !important;
    height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #2563eb, #1d4ed8);
    border: 1px solid rgba(255, 255, 255, 0.25);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 100em);
  }

  .primary-btn-3d:hover .button-inner {
    background-image: linear-gradient(135deg, #3b82f6, #2563eb);
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em);
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 11.5px !important;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px !important;
    white-space: nowrap !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
    user-select: none;
  }

  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

  /* ── 2. MAIN WORKSPACE ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 24px 32px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    background: var(--lp-bg-main);
  }

  .clp-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
    min-width: 0;
  }

  .clp-alert-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
  }

  .clp-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }

  .clp-alert-success {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #047857;
  }

  [data-theme="dark"] .clp-alert-error {
    background: rgba(239, 68, 68, 0.12);
    border-color: rgba(239, 68, 68, 0.3);
    color: #f87171;
  }

  [data-theme="dark"] .clp-alert-success {
    background: rgba(16, 185, 129, 0.12);
    border-color: rgba(16, 185, 129, 0.3);
    color: #34d399;
  }

  /* ── 3. SECTION CARD ── */
  .clp-section-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: var(--lp-card-shadow);
  }

  .clp-section-header {
    padding: 16px 20px;
    background: var(--lp-bg-card);
    border-bottom: 1px solid var(--lp-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--lp-accent-soft);
    color: var(--lp-accent-soft-text);
    font-size: 11.5px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .clp-section-title {
    font-family: 'Sora', sans-serif;
    font-size: 14px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
  }

  .clp-section-desc {
    font-size: 12px;
    color: var(--lp-text-muted);
    margin: 0;
  }

  .clp-section-body {
    padding: 20px;
  }

  .details-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 18px 24px;
  }

  @media (max-width: 768px) {
    .details-grid {
      grid-template-columns: 1fr;
    }
  }

  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .clp-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--lp-text-secondary);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .clp-required-star {
    color: #ef4444;
    margin-left: 2px;
  }

  .clp-input {
    height: 38px;
    padding: 0 12px;
    background: var(--lp-bg-input);
    border: 1px solid var(--lp-border-input);
    border-radius: 8px;
    font-size: 13px;
    color: var(--lp-text-primary);
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
    font-family: 'Inter', sans-serif;
  }

  .clp-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .terr-hint-subtle {
    font-size: 12px;
    color: var(--lp-text-muted);
    margin-top: 4px;
    display: block;
    font-weight: 400;
    line-height: 1.4;
  }

  /* Targets Table */
  .terr-stages-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  .terr-stages-table th {
    padding: 8px 12px;
    font-size: 11px;
    font-weight: 700;
    color: var(--lp-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid var(--lp-border);
  }

  .terr-stages-table td {
    padding: 6px 12px;
    font-size: 12px;
    border-bottom: 1px solid var(--lp-border-subtle);
    vertical-align: middle;
  }

  .terr-empty-state {
    text-align: center;
    padding: 16px 12px !important;
    color: var(--lp-text-muted);
    font-size: 12px !important;
    font-weight: 500;
    line-height: 1.4;
  }

  .terr-add-btn {
    height: 32px;
    background: var(--lp-bg-card-secondary);
    border: 1px solid var(--lp-border);
    border-radius: 8px;
    padding: 0 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--lp-accent-primary);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: all 0.2s;
    margin-top: 14px;
  }

  .terr-add-btn:hover {
    background: var(--lp-accent-soft);
    border-color: var(--lp-accent-primary);
  }

  .terr-del-btn {
    background: transparent;
    border: none;
    color: var(--lp-text-muted);
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .terr-del-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.15);
  }

  .terr-dropdown-menu {
    background: #ffffff;
    border: 1px solid #e2e8f0;
  }

  .terr-dropdown-item {
    color: #0f172a;
    border-bottom: 1px solid #f1f5f9;
  }

  .terr-dropdown-item:hover {
    background: #f8fafc;
    color: #2563eb;
  }

  html[data-theme="dark"] .terr-dropdown-menu,
  [data-theme="dark"] .terr-dropdown-menu,
  .dark .terr-dropdown-menu {
    background: #151d27 !important;
    border-color: #263044 !important;
  }

  html[data-theme="dark"] .terr-dropdown-item,
  [data-theme="dark"] .terr-dropdown-item,
  .dark .terr-dropdown-item {
    color: #f8fafc !important;
    border-bottom-color: #1e2638 !important;
  }

  html[data-theme="dark"] .terr-dropdown-item:hover,
  [data-theme="dark"] .terr-dropdown-item:hover,
  .dark .terr-dropdown-item:hover {
    background: #1e293b !important;
    color: #38bdf8 !important;
  }

  .sal-spinner-mini {
    width: 12px;
    height: 12px;
    border: 2px solid rgba(255, 255, 255, 0.35);
    border-radius: 50%;
    border-top-color: #ffffff;
    animation: spin 0.75s linear infinite;
  }

  .page-spinner {
    width: 36px;
    height: 36px;
    border: 3px solid rgba(37, 99, 235, 0.2);
    border-top-color: #2563eb;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

function SearchableDropdown({
  options = [],
  value,
  onChange,
  placeholder,
  disabled = false,
  loading = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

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

  const filteredOptions = options.filter((opt) =>
    (opt || "").toString().toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  return (
    <div style={{ position: "relative", width: "100%" }} ref={dropdownRef}>
      <input
        ref={inputRef}
        type="text"
        className="clp-input"
        value={isOpen ? searchTerm : value || ""}
        onClick={() => !disabled && !loading && setIsOpen(true)}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          if (!isOpen) setIsOpen(true);
        }}
        placeholder={loading ? "Loading..." : placeholder}
        disabled={disabled || loading}
      />
      {isOpen && !disabled && (
        <div
          className="terr-dropdown-menu"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            borderRadius: "8px",
            margin: "4px 0 0 0",
            zIndex: 50,
            maxHeight: "200px",
            overflowY: "auto",
            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
          }}
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.slice(0, 50).map((opt) => (
              <div
                key={opt}
                className="terr-dropdown-item"
                style={{
                  padding: "9px 14px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: 500,
                }}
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
            <div
              style={{
                padding: "10px 14px",
                color: "var(--lp-text-muted)",
                fontSize: "12px",
              }}
            >
              No results found
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function TerritoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [territoryData, setTerritoryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editName, setEditName] = useState("");
  const [editManager, setEditManager] = useState("");
  const [editCountry, setEditCountry] = useState("");
  const [editParent, setEditParent] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [editTargets, setEditTargets] = useState([]);
  const [allTerritories, setAllTerritories] = useState([]);
  const [customFields, setCustomFields] = useState({});
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const territoryCustom = useDocTypeCustomization("Territory", {
    form: {
      territory_name: editName,
      country: editCountry,
      territory_manager: editManager,
      parent_territory: editParent,
      is_group: isGroup,
      targets: editTargets,
      custom_fields: customFields,
    },
    setForm: (updater) => {
      if (typeof updater === "function") {
        const next = updater({
          territory_name: editName,
          country: editCountry,
          territory_manager: editManager,
          parent_territory: editParent,
          is_group: isGroup,
          targets: editTargets,
          custom_fields: customFields,
        });
        if (next && next.custom_fields) setCustomFields(next.custom_fields);
      } else if (updater && updater.custom_fields) {
        setCustomFields(updater.custom_fields);
      }
    },
    custom_fields: customFields,
  });

  const handleOpenCustomize = () => {
    const formEl = document.getElementById("territory-detail-form");
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setCustomFields((prev) => ({
      ...(prev || {}),
      [fieldname]: value,
    }));
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = territoryCustom?.getSectionCustomFields(sectionKey) || [];
    return fields.map((cf) => (
      <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname}>
        <DynamicCustomField
          field={cf}
          value={customFields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={cf.read_only || (!canWrite && permissionsLoaded)}
        />
      </div>
    ));
  };
  const [countryOptions, setCountryOptions] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(false);

  const [itemGroups, setItemGroups] = useState([]);
  const [itemGroupsLoading, setItemGroupsLoading] = useState(false);
  const [showItemGroupModal, setShowItemGroupModal] = useState(false);
  const [editingTargetIdx, setEditingTargetIdx] = useState(null);

  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    fetchTerritoryDetails();
    fetchTerritoriesList();
    fetchCountries();
    fetchItemGroups();
    checkPermissions();
  }, [id]);

  const fetchItemGroups = async () => {
    setItemGroupsLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : data?.data || [];
        setItemGroups(list.map((g) => g.name || g.item_group_name).filter(Boolean));
      }
    } catch (err) {
      console.error("Failed to fetch item groups", err);
    } finally {
      setItemGroupsLoading(false);
    }
  };

  const fetchCountries = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCountryOptions(data.map((c) => c.country_name || c.name));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCountriesLoading(false);
    }
  };

  const fetchTerritoriesList = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) setAllTerritories(await response.json());
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTerritoryDetails = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/territories/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Administrative territory record not found");
      const data = await res.json();
      setTerritoryData(data);
      setEditName(data.territory_name || "");
      setEditManager(data.territory_manager || "");
      setEditCountry(data.country || "");
      setEditParent(data.parent_territory || "");
      setIsGroup(Boolean(data.is_group));
      setEditTargets(data.targets || []);
      setCustomFields(data.custom_fields || {});
    } catch (err) {
      setError(err.message || "Failed to load territory details");
    } finally {
      setLoading(false);
    }
  };

  const checkPermissions = async () => {
    const token = localStorage.getItem("access_token");
    if (!token) return;
    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const perm = data.permissions?.find((p) => p.doctype === "Territory");
      setCanWrite(perm?.can_write ?? true);
      setCanDelete(perm?.can_delete ?? true);
      setPermissionsLoaded(true);
    } catch (err) {
      console.error("Permission check failed:", err);
      setCanWrite(true);
      setCanDelete(true);
      setPermissionsLoaded(true);
    }
  };

  const addTarget = () => {
    setEditTargets([
      ...editTargets,
      {
        item_group: "",
        fiscal_year: new Date().getFullYear().toString(),
        target_qty: 0,
        target_amount: 0,
      },
    ]);
  };

  const removeTarget = (index) => {
    setEditTargets(editTargets.filter((_, i) => i !== index));
  };

  const handleTargetChange = (index, field, value) => {
    const newTargets = [...editTargets];
    newTargets[index][field] = value;
    setEditTargets(newTargets);
  };

  const handleUpdate = async (e) => {
    if (e) e.preventDefault();
    if (!editName.trim()) {
      setError("Territory identifier is required.");
      return;
    }
    if (!editCountry) {
      setError("Country is required.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("access_token");
      const payload = {
        territory_name: editName.trim(),
        territory_manager: editManager.trim() || null,
        country: editCountry || null,
        is_group: isGroup,
        parent_territory: editParent || null,
        targets: editTargets.map((t) => ({
          item_group: t.item_group || "",
          fiscal_year: String(t.fiscal_year || ""),
          target_qty: Number(t.target_qty) || 0,
          target_amount: Number(t.target_amount) || 0,
        })),
        custom_fields: customFields || {},
      };

      const res = await fetch(`${API_BASE_URL}/territories/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let detail = "Failed to update territory";
        try {
          const errData = await res.json();
          detail = errData.detail || errData.message || detail;
        } catch {
          detail = res.statusText || detail;
        }
        throw new Error(detail);
      }

      const updated = await res.json();
      setTerritoryData(updated);
      setSuccess("Territory updated successfully!");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      console.error("Save Error:", err);
      setError(err.message || "Failed to update territory");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div
          style={{
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--lp-bg-main)",
            gap: "12px",
          }}
        >
          <div className="page-spinner" />
          <span
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "var(--lp-text-muted)",
            }}
          >
            Loading territory details...
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="terr-detail-page">
        {/* ── 1. COMPACT 48px TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/territories")}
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
                {territoryData?.territory_name || "Territory"}
              </h1>
              <span className="clp-status-pill">
                <span
                  className="clp-status-dot"
                  style={{
                    background: "#10B981",
                    boxShadow: "0 0 8px #10B981",
                  }}
                />
                OPERATIONAL
              </span>
              <span
                className="clp-status-pill"
                style={{ color: "var(--lp-accent-primary)" }}
              >
                {isGroup ? (
                  <Layers size={12} style={{ marginRight: 3 }} />
                ) : (
                  <MapPin size={12} style={{ marginRight: 3 }} />
                )}
                {isGroup ? "Sector Group" : "Unit Territory"}
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                style={{
                  padding: "6px 8px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "6px",
                }}
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                title="More Actions"
              >
                <MoreVertical size={16} />
              </button>
              {isMoreMenuOpen && (
                <div
                  className="terr-dropdown-menu"
                  style={{
                    position: "absolute",
                    top: "100%",
                    right: 0,
                    marginTop: "4px",
                    borderRadius: "8px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
                    zIndex: 1000,
                    minWidth: "160px",
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    className="terr-dropdown-item"
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      background: "transparent",
                      border: "none",
                      fontSize: "13px",
                      fontWeight: 500,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      handleOpenCustomize();
                    }}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </button>
                </div>
              )}
            </div>
            {(!permissionsLoaded || canWrite) && (
              <button
                type="button"
                className="primary-btn-3d"
                onClick={handleUpdate}
                disabled={saving}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      {saving ? (
                        <>
                          <div className="sal-spinner-mini" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Check size={13} strokeWidth={2.5} />
                          <span>Save {getDoctypeAlias("Territory")}</span>
                        </>
                      )}
                    </span>
                  </span>
                </span>
              </button>
            )}
          </div>
        </header>

        {/* ── 2. MAIN WORKSPACE ── */}
        <div className="clp-workspace">
          <div className="clp-container" id="territory-detail-form">
            {/* Feedback alerts */}
            {error && (
              <div className="clp-alert-box clp-alert-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="clp-alert-box clp-alert-success">
                <CheckCircle2 size={16} />
                <span>{success}</span>
              </div>
            )}

            {/* SECTION 01: Basic Information */}
            <div className="clp-section-card" data-section="territory_details">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <div className="clp-section-title-wrap">
                    <h2 className="clp-section-title">Primary Information</h2>
                    <p className="clp-section-desc">
                      Geographic identifiers, manager assignment, and hierarchy configuration
                    </p>
                  </div>
                </div>
              </div>

              <div className="clp-section-body">
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                  }}
                >
                  <div className="details-grid">
                    {!territoryCustom?.isFieldHidden("territory_name") && (
                      <div
                        className="clp-form-group"
                        data-fieldname="territory_name"
                        data-fieldtype="Data"
                        data-original-label="Territory Identifier"
                      >
                        <label className="clp-label">
                          <span>
                            {territoryCustom?.getFieldLabel?.("territory_name", "Territory Identifier") || "Territory Identifier"}
                            {(territoryCustom?.isFieldRequired("territory_name") ?? true) && (
                              <span className="clp-required-star">*</span>
                            )}
                          </span>
                        </label>
                        <input
                          type="text"
                          className="clp-input"
                          name="territory_name"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="e.g. North America, Western Europe"
                          disabled={(permissionsLoaded && !canWrite) || territoryCustom?.isFieldReadOnly("territory_name")}
                          required
                        />
                        <span className="terr-hint-subtle">
                          Unique identifier for geographic sales attribution and analytics.
                        </span>
                      </div>
                    )}

                    {!territoryCustom?.isFieldHidden("country") && (
                      <div
                        className="clp-form-group"
                        data-fieldname="country"
                        data-fieldtype="Link"
                        data-original-label="Country"
                      >
                        <label className="clp-label">
                          <span>
                            {territoryCustom?.getFieldLabel?.("country", "Country") || "Country"}
                            {(territoryCustom?.isFieldRequired("country") ?? true) && (
                              <span className="clp-required-star">*</span>
                            )}
                          </span>
                        </label>
                        <SearchableDropdown
                          options={countryOptions}
                          value={editCountry}
                          onChange={(val) => setEditCountry(val)}
                          placeholder="Select Country..."
                          disabled={(permissionsLoaded && !canWrite) || territoryCustom?.isFieldReadOnly("country")}
                          loading={countriesLoading}
                        />
                        <span className="terr-hint-subtle">
                          Nation or primary sovereignty for this territory.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="details-grid">
                    {!territoryCustom?.isFieldHidden("territory_manager") && (
                      <div
                        className="clp-form-group"
                        data-fieldname="territory_manager"
                        data-fieldtype="Data"
                        data-original-label="Territory Manager"
                      >
                        <label className="clp-label">
                          <span>
                            {territoryCustom?.getFieldLabel?.("territory_manager", "Territory Manager") || "Territory Manager"}
                            {territoryCustom?.isFieldRequired("territory_manager") && (
                              <span className="clp-required-star">*</span>
                            )}
                          </span>
                        </label>
                        <input
                          type="text"
                          className="clp-input"
                          value={editManager}
                          onChange={(e) => setEditManager(e.target.value)}
                          placeholder="Lead Manager Name or Email"
                          disabled={(permissionsLoaded && !canWrite) || territoryCustom?.isFieldReadOnly("territory_manager")}
                        />
                        <span className="terr-hint-subtle">
                          Designated sales lead responsible for quota and operational oversight.
                        </span>
                      </div>
                    )}

                    {!territoryCustom?.isFieldHidden("parent_territory") && (
                      <div
                        className="clp-form-group"
                        data-fieldname="parent_territory"
                        data-fieldtype="Link"
                        data-original-label="Parent Territory"
                      >
                        <label className="clp-label">
                          <span>
                            {territoryCustom?.getFieldLabel?.("parent_territory", "Parent Territory") || "Parent Territory"}
                            {territoryCustom?.isFieldRequired("parent_territory") && (
                              <span className="clp-required-star">*</span>
                            )}
                          </span>
                        </label>
                        <select
                          className="clp-input"
                          value={editParent}
                          onChange={(e) => setEditParent(e.target.value)}
                          disabled={(permissionsLoaded && !canWrite) || territoryCustom?.isFieldReadOnly("parent_territory")}
                        >
                          <option value="">Top Level (Global Root)</option>
                          {(editCountry
                            ? allTerritories.filter(
                              (t) => t.country === editCountry
                            )
                            : allTerritories
                          ).map((t) => (
                            <option
                              key={t.id}
                              value={t.territory_name || t.name}
                            >
                              {t.territory_name || t.name}
                            </option>
                          ))}
                        </select>
                        <span className="terr-hint-subtle">
                          Parent node for nesting territories into multi-level hierarchies.
                        </span>
                      </div>
                    )}
                  </div>

                  {!territoryCustom?.isFieldHidden("is_group") && (
                    <div
                      className="clp-form-group"
                      data-fieldname="is_group"
                      data-fieldtype="Check"
                      data-original-label="Group Territory"
                    >
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontWeight: 500,
                          color: "inherit",
                          marginTop: "4px",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isGroup}
                          onChange={(e) => setIsGroup(e.target.checked)}
                          disabled={(permissionsLoaded && !canWrite) || territoryCustom?.isFieldReadOnly("is_group")}
                          style={{
                            width: "16px",
                            height: "16px",
                            cursor: "pointer",
                          }}
                        />
                        <span>
                          {territoryCustom?.getFieldLabel?.(
                            "is_group",
                            "Group Territory (Contains sub-sectors beneath it; cannot be directly assigned to individual leads)"
                          ) || "Group Territory (Contains sub-sectors beneath it; cannot be directly assigned to individual leads)"}
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Custom fields in Territory Details */}
                  {renderCustomFieldsForSection("territory_details")}
                </div>
              </div>
            </div>

            {/* SECTION 02: Territory Targets */}
            {!territoryCustom?.isFieldHidden("targets") && (
              <div className="clp-section-card" data-section="territory_targets">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">02</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">
                        {territoryCustom?.getFieldLabel?.("targets", "Territory Targets") || "Territory Targets"}
                      </h2>
                      <p className="clp-section-desc">
                        Fiscal performance goals, item categories, and quota commitments
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className="clp-section-body"
                  data-fieldname="targets"
                  data-fieldtype="Table"
                  data-original-label="Territory Targets"
                >
                <div style={{ width: "100%", overflowX: "auto" }}>
                  <table className="terr-stages-table">
                    <thead>
                      <tr>
                        <th style={{ width: "50px" }}>No.</th>
                        <th>Item Group</th>
                        <th style={{ width: "140px" }}>Fiscal Year</th>
                        <th style={{ width: "140px" }}>Target Qty</th>
                        <th style={{ width: "160px" }}>Target Amount (₹)</th>
                        {(!permissionsLoaded || canWrite) && (
                          <th style={{ width: "50px", textAlign: "center" }}>
                            Action
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {editTargets.length === 0 ? (
                        <tr>
                          <td
                            colSpan={(!permissionsLoaded || canWrite) ? 6 : 5}
                            className="terr-empty-state"
                          >
                            No performance targets defined. Click below to add the first target row.
                          </td>
                        </tr>
                      ) : (
                        editTargets.map((row, idx) => (
                          <tr key={idx}>
                            <td
                              style={{
                                fontWeight: "700",
                                color: "var(--lp-text-muted)",
                              }}
                            >
                              #{idx + 1}
                            </td>
                            <td>
                              <select
                                className="clp-input clp-select"
                                style={{ height: "36px", fontSize: "13px" }}
                                value={row.item_group || ""}
                                onChange={(e) => {
                                  if (e.target.value === "__create_new__") {
                                    setEditingTargetIdx(idx);
                                    setShowItemGroupModal(true);
                                  } else {
                                    handleTargetChange(
                                      idx,
                                      "item_group",
                                      e.target.value
                                    );
                                  }
                                }}
                                disabled={permissionsLoaded && !canWrite}
                              >
                                <option value="">
                                  {itemGroupsLoading ? "Loading Item Groups..." : "Select Item Group..."}
                                </option>
                                {itemGroups.map((ig) => (
                                  <option key={ig} value={ig}>
                                    {ig}
                                  </option>
                                ))}
                                {row.item_group && !itemGroups.includes(row.item_group) && (
                                  <option value={row.item_group}>{row.item_group}</option>
                                )}
                                {(!permissionsLoaded || canWrite) && (
                                  <option value="__create_new__" style={{ color: "var(--clp-primary, #2563eb)", fontWeight: 600 }}>
                                    + Create New Item Group
                                  </option>
                                )}
                              </select>
                            </td>
                            <td>
                              <input
                                type="text"
                                className="clp-input"
                                placeholder="e.g. 2026"
                                value={row.fiscal_year || ""}
                                onChange={(e) =>
                                  handleTargetChange(
                                    idx,
                                    "fiscal_year",
                                    e.target.value
                                  )
                                }
                                disabled={permissionsLoaded && !canWrite}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="0"
                                className="clp-input"
                                placeholder="0"
                                value={row.target_qty ?? ""}
                                onChange={(e) =>
                                  handleTargetChange(
                                    idx,
                                    "target_qty",
                                    e.target.value
                                  )
                                }
                                disabled={permissionsLoaded && !canWrite}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="0"
                                className="clp-input"
                                placeholder="0.00"
                                value={row.target_amount ?? ""}
                                onChange={(e) =>
                                  handleTargetChange(
                                    idx,
                                    "target_amount",
                                    e.target.value
                                  )
                                }
                                disabled={permissionsLoaded && !canWrite}
                              />
                            </td>
                            {(!permissionsLoaded || canWrite) && (
                              <td style={{ textAlign: "center" }}>
                                <button
                                  type="button"
                                  className="terr-del-btn"
                                  onClick={() => removeTarget(idx)}
                                  title="Remove Target"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {(!permissionsLoaded || canWrite) && (
                  <button
                    type="button"
                    className="terr-add-btn"
                    onClick={addTarget}
                  >
                    <Plus size={14} /> Add Target Row
                  </button>
                )}

                {/* Custom fields in Territory Targets */}
                {renderCustomFieldsForSection("territory_targets")}
              </div>
            </div>
            )}

            {/* Dynamic Custom Sections */}
            {territoryCustom?.getCustomSections()?.map((sec) => (
              <div key={sec.name} className="clp-section-card" data-section={sec.name}>
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">{sec.label || sec.name}</h2>
                      {sec.description && <p className="clp-section-desc">{sec.description}</p>}
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                      gap: "16px",
                      width: "100%",
                    }}
                  >
                    {(sec.fields || []).map((cf) => (
                      <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname}>
                        <DynamicCustomField
                          field={cf}
                          value={customFields?.[cf.fieldname]}
                          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                          disabled={cf.read_only || (permissionsLoaded && !canWrite)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {showItemGroupModal && (
        <ItemGroupCreate
          isOpen={showItemGroupModal}
          onClose={() => setShowItemGroupModal(false)}
          onSuccess={async (newGroup) => {
            await fetchItemGroups();
            setShowItemGroupModal(false);
            if (editingTargetIdx !== null) {
              const groupName = typeof newGroup === "string" ? newGroup : (newGroup?.name || newGroup?.item_group_name);
              if (groupName) {
                handleTargetChange(editingTargetIdx, "item_group", groupName);
              }
              setEditingTargetIdx(null);
            }
          }}
          navigate={navigate}
        />
      )}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Territory"
          docType="Territory"
          discoveredSections={discoveredSections}
          initialDiscoveredSections={discoveredSections}
          onSave={() => {
            territoryCustom?.refetch();
          }}
          onSaveSuccess={() => {
            territoryCustom?.refetch();
          }}
        />
      )}
    </>
  );
}
