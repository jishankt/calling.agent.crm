import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  MapPin,
  X,
  Search,
  MoreVertical,
  Settings,
  Trash2,
  Check,
  Plus,
  ChevronDown,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { listRegions } from "../../services/territoryService";

const DOCTYPE_ID = "LeadSettings";
const DOCTYPE_LABEL = "Lead Settings";

function LeadSettingsSwitch({
  checked = false,
  onChange,
  activeText = "Active",
  inactiveText = "Inactive",
  disabled = false,
  id = "allow_manual_status_change",
}) {
  const isChecked = Boolean(checked);
  return (
    <div
      className="lead-switch-control-wrap"
      style={{ opacity: disabled ? 0.6 : 1, pointerEvents: disabled ? "none" : "auto" }}
    >
      <span
        className={`lead-switch-state-label ${isChecked ? "is-active" : ""}`}
        onClick={() => !disabled && !isChecked && onChange?.(true)}
      >
        {activeText}
      </span>
      <label className="lead-switch-btn" title={isChecked ? activeText : inactiveText}>
        <input
          id={id}
          type="checkbox"
          className="lead-switch-input"
          checked={isChecked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
        />
        <span className="lead-switch-track">
          <span className="lead-switch-icon lead-switch-icon-check" aria-hidden="true">
            <svg
              width="8"
              height="8"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <span className="lead-switch-icon lead-switch-icon-cross" aria-hidden="true">
            <svg
              width="8"
              height="8"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#64748B"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </span>
          <span className="lead-switch-thumb">
            <span className="lead-switch-grip">
              <span />
              <span />
              <span />
            </span>
          </span>
        </span>
      </label>
      <span
        className={`lead-switch-state-label ${!isChecked ? "is-active" : ""}`}
        onClick={() => !disabled && isChecked && onChange?.(false)}
      >
        {inactiveText}
      </span>
    </div>
  );
}

function MultiSelectDropdown({
  options = [],
  selectedValues = [],
  onChange,
  placeholder,
  onCreateNew,
  createNewText = "Create New",
  renderOption = (opt) => opt,
  getOptionValue = (opt) => opt,
  getOptionLabel = (opt) => opt,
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

  const availableOptions = options.filter(
    (opt) => !selectedValues.includes(getOptionValue(opt))
  );
  const filteredOptions = availableOptions.filter((opt) => {
    const label = getOptionLabel(opt);
    if (label == null) return false;
    return label.toString().toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleSelect = (opt) => {
    onChange([...selectedValues, getOptionValue(opt)]);
    setSearchTerm("");
  };

  const handleRemove = (val) => {
    onChange(selectedValues.filter((v) => v !== val));
  };

  return (
    <div
      className={`ls-multi-wrap ${isOpen ? "is-open" : ""}`}
      ref={dropdownRef}
      onClick={() => setIsOpen(true)}
    >
      <div className="ls-multi-chips">
        {selectedValues.map((val, idx) => {
          const opt = options.find((o) => getOptionValue(o) === val);
          const label = opt ? getOptionLabel(opt) : val;
          return (
            <div key={idx} className="ls-multi-chip">
              <span>{label}</span>
              <X
                size={13}
                style={{ marginLeft: 5, cursor: "pointer", flexShrink: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(val);
                }}
              />
            </div>
          );
        })}
        <input
          type="text"
          className="ls-multi-input"
          placeholder={selectedValues.length === 0 ? placeholder : ""}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
        />
      </div>

      <button
        type="button"
        className="ls-multi-chevron"
        tabIndex={-1}
        aria-label="Toggle dropdown"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
      >
        <ChevronDown
          size={15}
          style={{
            transform: isOpen ? "rotate(180deg)" : "none",
            transition: "transform 0.15s ease",
          }}
        />
      </button>

      {isOpen && (
        <div className="ls-multi-menu">
          <div className="ls-multi-list">
            {filteredOptions.length > 0 ? (
              filteredOptions.slice(0, 30).map((opt, idx) => (
                <div
                  key={idx}
                  className="ls-multi-option"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(opt);
                  }}
                >
                  {renderOption(opt)}
                </div>
              ))
            ) : (
              <div className="ls-multi-empty">
                {searchTerm ? "No matches found" : "All options selected"}
              </div>
            )}
          </div>

          {onCreateNew && (
            <div
              className="ls-multi-create"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsOpen(false);
                onCreateNew();
              }}
            >
              <Plus size={14} />
              <span>{createNewText.replace(/^\+\s*/, "")}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const pageCss = `
  .clp-ls-page {
    height: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    overflow: hidden;
  }
  .clp-ls-page .clp-header-actions {
    gap: 8px;
  }
  .clp-ls-page .clp-save-btn-compact .button-outer {
    height: 30px;
    border-radius: 9999px;
  }
  .clp-ls-page .clp-save-btn-compact .button-inner {
    height: 30px;
    padding: 0 13px;
    font-size: 12px;
    font-weight: 700;
  }
  .clp-ls-page .clp-more-menu-btn {
    width: 30px;
    height: 30px;
    border-radius: 8px;
  }
  .clp-ls-page .clp-status-pill.status-active {
    background: rgba(16, 185, 129, 0.12);
    color: #059669;
    border-color: rgba(16, 185, 129, 0.3);
  }
  .clp-ls-page .clp-status-pill.status-active .clp-status-dot {
    background: #10b981;
  }
  [data-theme="dark"] .clp-ls-page .clp-status-pill.status-active,
  html[data-theme="dark"] .clp-ls-page .clp-status-pill.status-active {
    background: rgba(16, 185, 129, 0.16);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.32);
  }
  .ls-toggle-row-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 16px 18px;
    background: var(--clp-card-subtle);
    border: 1px solid var(--clp-border);
    border-radius: 10px;
  }
  .ls-toggle-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--clp-text-primary);
    margin-bottom: 4px;
  }
  .ls-toggle-desc {
    font-size: 12.5px;
    color: var(--clp-text-secondary);
    line-height: 1.45;
  }
  .ls-multi-wrap {
    position: relative;
    width: 100%;
    border: 1px solid var(--clp-input-border);
    border-radius: 8px;
    min-height: 40px;
    padding: 4px 34px 4px 10px;
    background: var(--clp-input-bg);
    cursor: text;
    box-sizing: border-box;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
    display: flex;
    align-items: center;
  }
  .ls-multi-wrap.is-open,
  .ls-multi-wrap:focus-within {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
  }
  .ls-multi-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    flex: 1;
    min-width: 0;
  }
  .ls-multi-chevron {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    padding: 2px;
    cursor: pointer;
    color: var(--clp-text-muted);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .ls-multi-chip {
    display: inline-flex;
    align-items: center;
    background: rgba(16, 185, 129, 0.12);
    color: #059669;
    padding: 3px 9px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid rgba(16, 185, 129, 0.28);
  }
  [data-theme="dark"] .ls-multi-chip,
  html[data-theme="dark"] .ls-multi-chip {
    background: rgba(16, 185, 129, 0.18);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.35);
  }
  .ls-multi-input {
    flex: 1;
    min-width: 120px;
    border: none;
    outline: none;
    padding: 5px 2px;
    font-size: 13px;
    background: transparent;
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
  }
  .ls-multi-input::placeholder {
    color: var(--clp-text-muted);
  }
  .ls-multi-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    z-index: 1050;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
    overflow: hidden;
  }
  .ls-multi-list {
    max-height: 190px;
    overflow-y: auto;
    padding: 4px 0;
  }
  .ls-multi-option {
    padding: 8px 12px;
    cursor: pointer;
    font-size: 13px;
    color: var(--clp-text-primary);
    transition: background 0.12s ease;
  }
  .ls-multi-option:hover {
    background: var(--clp-card-subtle);
  }
  .ls-multi-empty {
    padding: 10px 12px;
    color: var(--clp-text-muted);
    font-size: 12.5px;
    font-style: italic;
  }
  .ls-multi-create {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 12px;
    font-weight: 600;
    font-size: 13px;
    color: var(--clp-primary);
    background: var(--clp-card-bg);
    border-top: 1px solid var(--clp-border);
    cursor: pointer;
    transition: background-color 0.12s ease;
  }
  .ls-multi-create:hover {
    background: var(--clp-card-subtle);
  }
  .ls-search-box {
    position: relative;
    width: 280px;
    max-width: 100%;
  }
  .ls-search-box input {
    width: 100%;
    height: 34px;
    padding: 0 12px 0 34px;
    border: 1px solid var(--clp-input-border);
    border-radius: 8px;
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 12.5px;
    font-family: var(--clp-font-family);
    outline: none;
    box-sizing: border-box;
  }
  .ls-search-box input:focus {
    border-color: var(--clp-primary);
  }
  .ls-table-wrap {
    overflow-x: auto;
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    background: var(--clp-card-bg);
  }
  .ls-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 13px;
  }
  .ls-table thead th {
    background: var(--clp-card-subtle);
    color: var(--clp-text-secondary);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 11px 16px;
    border-bottom: 1px solid var(--clp-border);
    white-space: nowrap;
  }
  .ls-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border-subtle);
    color: var(--clp-text-primary);
    vertical-align: middle;
  }
  .ls-table tbody tr:last-child td {
    border-bottom: none;
  }
  .ls-table tbody tr:hover {
    background: var(--clp-card-subtle);
  }
  .ls-link-user {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: transparent;
    border: none;
    padding: 0;
    color: var(--clp-text-primary);
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
    font-family: var(--clp-font-family);
    text-align: left;
  }
  .ls-link-user:hover {
    color: var(--clp-primary);
    text-decoration: underline;
  }
  .ls-link-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 9px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    border: 1px solid var(--clp-border);
    background: var(--clp-card-subtle);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    transition: all 0.15s ease;
  }
  .ls-link-chip:hover {
    border-color: var(--clp-primary);
    color: var(--clp-primary);
  }
  .ls-link-chip.territory {
    background: rgba(16, 185, 129, 0.1);
    color: #047857;
    border-color: rgba(16, 185, 129, 0.25);
  }
  [data-theme="dark"] .ls-link-chip.territory,
  html[data-theme="dark"] .ls-link-chip.territory {
    background: rgba(16, 185, 129, 0.16);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.3);
  }
  .ls-link-chip.territory:hover {
    border-color: #10b981;
  }
  .ls-del-icon-btn {
    border: none;
    background: transparent;
    color: var(--clp-text-muted);
    padding: 6px;
    border-radius: 6px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
  }
  .ls-del-icon-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
  }
  .lead-switch-control-wrap {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
    user-select: none;
    flex-shrink: 0;
  }
  .lead-switch-state-label {
    font-size: 11px;
    font-weight: 500;
    color: #94a3b8;
    transition: color 0.2s ease, font-weight 0.2s ease;
    cursor: pointer;
    letter-spacing: -0.2px;
  }
  .lead-switch-state-label.is-active {
    color: var(--clp-text-primary);
    font-weight: 600;
  }
  .lead-switch-btn {
    position: relative;
    display: inline-block;
    cursor: pointer;
    margin: 0;
    padding: 0;
    line-height: 0;
  }
  .lead-switch-input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
    pointer-events: none;
  }
  .lead-switch-track {
    display: block;
    width: 38px;
    height: 20px;
    background: #e2e8f0;
    border: 1.2px solid #cbd5e1;
    border-radius: 6px;
    position: relative;
    cursor: pointer;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
    box-sizing: border-box;
  }
  [data-theme="dark"] .lead-switch-track,
  html[data-theme="dark"] .lead-switch-track {
    background: #1e293b;
    border-color: #334155;
  }
  .lead-switch-input:checked + .lead-switch-track {
    background: #16a34a;
    border-color: #15803d;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
  }
  .lead-switch-icon {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    transition: opacity 0.18s ease, transform 0.18s ease;
  }
  .lead-switch-icon-check {
    left: 4.5px;
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .lead-switch-icon-cross {
    right: 4.5px;
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-icon-check {
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-icon-cross {
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .lead-switch-thumb {
    position: absolute;
    top: 1px;
    left: 1.5px;
    width: 16px;
    height: 16px;
    background: #ffffff;
    border-radius: 4.5px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0.5px 1px rgba(0, 0, 0, 0.08);
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-thumb {
    transform: translateX(17.5px);
  }
  .lead-switch-grip {
    display: flex;
    align-items: center;
    gap: 1.5px;
    pointer-events: none;
  }
  .lead-switch-grip span {
    display: block;
    width: 1.2px;
    height: 7.5px;
    background: #cbd5e1;
    border-radius: 1px;
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-grip span {
    background: #94a3b8;
  }
  @media (max-width: 640px) {
    .ls-toggle-row-card { flex-direction: column; align-items: flex-start; }
  }
`;

const LeadSettings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef(null);

  const [formData, setFormData] = useState({
    userIds: [],
    region: "",
    countries: [],
    territories: [],
  });

  const [users, setUsers] = useState([]);
  const [regions, setRegions] = useState([]);
  const [countries, setCountries] = useState([]);
  const [countryRecords, setCountryRecords] = useState([]);
  const [territories, setTerritories] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [mappingsLoading, setMappingsLoading] = useState(false);
  const [mappingsError, setMappingsError] = useState("");
  const [tableSearch, setTableSearch] = useState("");

  // Lead Status Manual Control Setting
  const [allowManualStatusChange, setAllowManualStatusChange] = useState(true);
  const [savingStatusSetting, setSavingStatusSetting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Header Customize Form dropdown
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);

  const leadSettingsCustom = useDocTypeCustomization(DOCTYPE_LABEL, {
    form: formData,
    setForm: setFormData,
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchLeadSettings = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/lead-settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAllowManualStatusChange(data.allow_manual_status_change !== false);
      }
    } catch (e) {
      console.error("Failed to load lead settings:", e);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchRegions = async () => {
    try {
      const data = await listRegions({ is_active: true });
      setRegions(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to fetch regions:", e);
      setRegions([]);
    }
  };

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setCountryRecords(list);
        setCountries(list.map((c) => c.country_name));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchTerritories = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/territories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setTerritories(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMappings = async () => {
    setMappingsLoading(true);
    setMappingsError("");
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/user-area-mapping`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMappings(Array.isArray(data) ? data : []);
      } else {
        let errDetail = "Failed to load mappings.";
        try {
          const errData = await res.json();
          if (errData?.detail) errDetail = errData.detail;
        } catch {
          // Non-blocking
        }
        setMappingsError(errDetail);
        setMappings([]);
      }
    } catch (e) {
      console.error(e);
      setMappingsError("Unable to load mappings. Please try again.");
    } finally {
      setMappingsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRegions();
    fetchCountries();
    fetchTerritories();
    fetchMappings();
    fetchLeadSettings();
  }, []);

  // Restore draft when returning from /territories/new or /regions/new
  useEffect(() => {
    const draftRaw = sessionStorage.getItem("lead_settings_draft");
    const newTerritory =
      sessionStorage.getItem("newlyCreatedTerritoryName") ||
      sessionStorage.getItem("newlyCreatedTerritory") ||
      location.state?.newTerritory;
    const newRegionName = sessionStorage.getItem("newlyCreatedRegionName");

    if (draftRaw) {
      try {
        const parsed = JSON.parse(draftRaw);
        sessionStorage.removeItem("lead_settings_draft");
        if (parsed && typeof parsed === "object") {
          const nextTerritories = Array.isArray(parsed.territories) ? [...parsed.territories] : [];
          if (newTerritory && !nextTerritories.includes(newTerritory)) {
            nextTerritories.push(newTerritory);
          }
          setFormData({
            userIds: Array.isArray(parsed.userIds) ? parsed.userIds : [],
            region: newRegionName || parsed.region || "",
            countries: Array.isArray(parsed.countries) ? parsed.countries : [],
            territories: nextTerritories,
          });
        }
      } catch {
        // Non-blocking
      }
    } else if (newTerritory || newRegionName) {
      setFormData((prev) => ({
        ...prev,
        ...(newRegionName ? { region: newRegionName } : {}),
        ...(newTerritory
          ? {
              territories: prev.territories.includes(newTerritory)
                ? prev.territories
                : [...prev.territories, newTerritory],
            }
          : {}),
      }));
    }

    sessionStorage.removeItem("newlyCreatedTerritoryName");
    sessionStorage.removeItem("newlyCreatedTerritoryId");
    sessionStorage.removeItem("newlyCreatedTerritory");
    sessionStorage.removeItem("newlyCreatedRegionId");
    sessionStorage.removeItem("newlyCreatedRegionName");
  }, [location.state]);

  const handleToggleManualStatusChange = async (val) => {
    setAllowManualStatusChange(val);
    setSavingStatusSetting(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/lead-settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ allow_manual_status_change: val }),
      });
      if (!res.ok) {
        setAllowManualStatusChange(!val);
        window.alert("Failed to update Lead Status setting.", DOCTYPE_LABEL);
      } else {
        window.alert(
          `Lead Status Manual Change set to ${val ? "Active" : "Inactive"} successfully!`,
          DOCTYPE_LABEL
        );
      }
    } catch (e) {
      console.error(e);
      setAllowManualStatusChange(!val);
      window.alert("Error saving Lead Status setting.", DOCTYPE_LABEL);
    } finally {
      setSavingStatusSetting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!(await window.confirm("Are you sure you want to delete this mapping?", DOCTYPE_LABEL))) {
      return;
    }
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/user-area-mapping/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        window.alert("Mapping deleted successfully!", DOCTYPE_LABEL);
        await fetchMappings();
      } else {
        let errMsg = "Failed to delete mapping.";
        try {
          const errData = await res.json();
          if (errData?.detail) errMsg = errData.detail;
        } catch {
          // Non-blocking
        }
        window.alert(errMsg, DOCTYPE_LABEL);
      }
    } catch (e) {
      console.error(e);
      window.alert("An error occurred while deleting.", DOCTYPE_LABEL);
    }
  };

  const handleCreateNewRegion = () => {
    try {
      sessionStorage.setItem("lead_settings_draft", JSON.stringify(formData));
    } catch {
      // Non-blocking
    }
    navigate("/regions/new", {
      state: { returnUrl: "/lead-settings", returnTo: "/lead-settings" },
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "region" && value === "__create_new__") {
      handleCreateNewRegion();
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleOpenCustomize = () => {
    setShowMoreMenu(false);
    try {
      const root = document.querySelector(`[data-doctype="${DOCTYPE_ID}"]`);
      if (root) {
        setDiscoveredSections(discoverFormLayoutFromDOM(root) || []);
      }
    } catch {
      // Non-blocking
    }
    setShowCustomizeModal(true);
  };

  const handleCreateNewTerritory = (e) => {
    if (e) e.stopPropagation();
    try {
      sessionStorage.setItem("lead_settings_draft", JSON.stringify(formData));
    } catch {
      // Non-blocking
    }
    navigate("/territories/new", {
      state: { returnUrl: "/lead-settings", returnTo: "/lead-settings" },
    });
  };

  const handleSave = async () => {
    const hasAnyAssignmentInput =
      formData.userIds.length > 0 ||
      formData.countries.length > 0 ||
      formData.territories.length > 0 ||
      Boolean(formData.region);

    const hasCompleteAssignment =
      formData.userIds.length > 0 &&
      formData.countries.length > 0 &&
      formData.territories.length > 0;

    if (hasAnyAssignmentInput && !hasCompleteAssignment) {
      window.alert(
        "Please select at least one user, at least one country, and at least one territory before saving.",
        DOCTYPE_LABEL
      );
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const statusRes = await fetch(`${API_BASE_URL}/lead-settings`, {
        method: "POST",
        headers,
        body: JSON.stringify({ allow_manual_status_change: allowManualStatusChange }),
      });
      if (!statusRes.ok) {
        window.alert("Failed to update Lead Status setting.", DOCTYPE_LABEL);
        return;
      }

      if (hasCompleteAssignment) {
        const payload = {
          user_ids: formData.userIds,
          region: formData.region,
          countries: formData.countries,
          territories: formData.territories,
        };
        const mapRes = await fetch(`${API_BASE_URL}/user-area-mapping`, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });
        if (!mapRes.ok) {
          let errMsg = "Failed to save mapping. Please try again.";
          try {
            const errData = await mapRes.json();
            if (errData?.detail) errMsg = errData.detail;
          } catch {
            // Non-blocking
          }
          window.alert(errMsg, DOCTYPE_LABEL);
          return;
        }
        const data = await mapRes.json();
        if (data.created === 0) {
          window.alert(
            "This mapping already exists for the selected user(s).",
            DOCTYPE_LABEL
          );
          await fetchMappings();
        } else {
          window.alert(
            data.message || "User Territory Mapping saved successfully!",
            DOCTYPE_LABEL
          );
          setFormData({ userIds: [], region: "", countries: [], territories: [] });
          await fetchMappings();
        }
      } else {
        window.alert("Lead Settings saved successfully!", DOCTYPE_LABEL);
      }
    } catch (e) {
      console.error(e);
      window.alert("An error occurred while saving.", DOCTYPE_LABEL);
    } finally {
      setIsSaving(false);
    }
  };

  const handleNavigateUser = (userId) => {
    if (userId) navigate(`/users/${userId}`);
    else navigate("/users");
  };

  const handleNavigateCountry = (countryName) => {
    const match = countryRecords.find(
      (c) => String(c.country_name || "").toLowerCase() === String(countryName || "").toLowerCase()
    );
    if (match?.id) navigate(`/countries/${match.id}`);
    else navigate("/countries");
  };

  const handleNavigateTerritory = (territoryName) => {
    const match = territories.find(
      (t) =>
        String(t.territory_name || "").toLowerCase() === String(territoryName || "").toLowerCase()
    );
    if (match?.id) navigate(`/territories/${match.id}`);
    else navigate("/territories");
  };

  const selectableRegions = regions.filter(
    (r) => Array.isArray(r.countries) && r.countries.length > 0
  );

  const selectedRegionRecord = formData.region
    ? regions.find(
        (r) =>
          String(r.region_name || "").trim().toLowerCase() ===
          String(formData.region).trim().toLowerCase()
      )
    : null;

  const selectedRegionCountryNames = new Set(
    (selectedRegionRecord?.countries || [])
      .map((c) => String(c.country_name || "").trim().toLowerCase())
      .filter(Boolean)
  );

  const displayedCountries = formData.region
    ? countries.filter((c) =>
        selectedRegionCountryNames.has(String(c || "").trim().toLowerCase())
      )
    : countries;

  const displayedTerritories = territories
    .map((t) => t.territory_name)
    .filter(Boolean);

  const filteredMappings = mappings.filter((m) => {
    if (!tableSearch) return true;
    const search = tableSearch.toLowerCase();
    const user = users.find((u) => u.id === m.user_id);
    const userMatch =
      user &&
      (user.email?.toLowerCase().includes(search) ||
        user.full_name?.toLowerCase().includes(search));
    const regionMatch = m.region && m.region.toLowerCase().includes(search);
    const countriesMatch =
      m.countries && m.countries.some((c) => c.toLowerCase().includes(search));
    const territoriesMatch =
      m.territories && m.territories.some((t) => t.toLowerCase().includes(search));
    return userMatch || regionMatch || countriesMatch || territoriesMatch;
  });

  return (
    <>
      <style>{pageCss}</style>
      <div
        className="clp-page clp-ls-page"
        data-native-customize-form="true"
        data-doctype={DOCTYPE_ID}
      >
        {/* Sticky Top Header (Main Doc Page Style) */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/dashboard")}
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

            <div style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 }}>
              <div className="clp-title-row">
                <h1 className="clp-title">Lead Settings &amp; Territory Mapping</h1>
                <span
                  className={`clp-status-pill clp-status-rect ${allowManualStatusChange ? "status-active" : ""
                    }`}
                >
                  <span className="clp-status-dot" />
                  {allowManualStatusChange ? "Active" : "Locked"}
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                aria-label="More options"
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>
              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={handleOpenCustomize}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={isSaving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Check size={13} strokeWidth={2.5} />
                    {isSaving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* Main Scrollable Workspace */}
        <main className="clp-workspace">
          <div className="clp-container">
            <div className="clp-form-column">
              {/* 01 LEAD STATUS CONTROL */}
              <section
                id="sec-ls-status"
                data-section="lead_status_control"
                className="clp-section-card"
              >
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Lead Status Control</h2>
                      <p className="clp-section-desc">
                        Control whether users can change lead statuses manually or if the status field remains read-only.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="ls-toggle-row-card">
                    <div>
                      <div className="ls-toggle-title">Lead Status Manual Change</div>
                      <div className="ls-toggle-desc">
                        {allowManualStatusChange
                          ? "Active — Sales representatives can manually update lead statuses from Lead Details dropdown."
                          : "Inactive — Lead status dropdown is read-only (locked from manual changes)."}
                      </div>
                    </div>
                    <LeadSettingsSwitch
                      checked={allowManualStatusChange}
                      disabled={savingStatusSetting}
                      onChange={handleToggleManualStatusChange}
                    />
                  </div>
                </div>
              </section>

              {/* 02 ASSIGNMENT DETAILS */}
              <section
                id="sec-ls-assignment"
                data-section="assignment_details"
                className="clp-section-card"
                style={{ position: "relative", zIndex: 30, overflow: "visible" }}
              >
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">02</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">
                        {getDoctypeAlias("Assignment")} Details
                      </h2>
                      <p className="clp-section-desc">
                        Select the user and their assigned locations.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="clp-grid-2" style={{ alignItems: "flex-start" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                      <div className="clp-form-group">
                        <label className="clp-label">
                          <span>
                            Users ({formData.userIds.length} selected){" "}
                            <span className="clp-required-star">*</span>
                          </span>
                        </label>
                        <MultiSelectDropdown
                          options={users}
                          selectedValues={formData.userIds}
                          onChange={(newVal) =>
                            setFormData((prev) => ({ ...prev, userIds: newVal }))
                          }
                          placeholder="Select users..."
                          getOptionValue={(u) => u.id}
                          getOptionLabel={(u) => u.full_name || u.first_name || u.email}
                          renderOption={(u) => (
                            <div>
                              <span style={{ fontWeight: 600 }}>
                                {u.full_name || u.first_name || "User"}
                              </span>
                              <span
                                style={{
                                  color: "var(--clp-text-muted)",
                                  fontSize: "12px",
                                  marginLeft: "6px",
                                }}
                              >
                                ({u.email})
                              </span>
                            </div>
                          )}
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">
                          <span>
                            Territories ({formData.territories.length} selected){" "}
                            <span className="clp-required-star">*</span>
                          </span>
                        </label>
                        <MultiSelectDropdown
                          options={displayedTerritories}
                          selectedValues={formData.territories}
                          onChange={(newVal) =>
                            setFormData((prev) => ({ ...prev, territories: newVal }))
                          }
                          onCreateNew={handleCreateNewTerritory}
                          createNewText={`Create ${getDoctypeAlias("New")} ${getDoctypeAlias("Territory")}`}
                          placeholder="Select territories..."
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                      <div className="clp-form-group">
                        <label className="clp-label">Region</label>
                        <select
                          name="region"
                          className="clp-select"
                          value={formData.region}
                          onChange={handleChange}
                        >
                          <option value="">Select a region...</option>
                          {selectableRegions.map((r) => (
                            <option key={r.id} value={r.region_name}>
                              {r.region_name}
                            </option>
                          ))}
                          <option value="__create_new__" style={{ color: "#2563eb", fontWeight: 600 }}>
                            + Create New Region
                          </option>
                        </select>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">
                          <span>
                            Countries ({formData.countries.length} selected){" "}
                            <span className="clp-required-star">*</span>
                          </span>
                        </label>
                        <MultiSelectDropdown
                          options={displayedCountries}
                          selectedValues={formData.countries}
                          onChange={(newVal) =>
                            setFormData((prev) => ({ ...prev, countries: newVal }))
                          }
                          placeholder={
                            formData.region
                              ? "Select countries..."
                              : countries.length > 0
                                ? "Select countries..."
                                : "Loading countries..."
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 03 EXISTING MAPPINGS */}
              <section
                id="sec-ls-mappings"
                data-section="existing_mappings"
                className="clp-section-card"
              >
                <div
                  className="clp-section-header"
                  style={{ justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}
                >
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">03</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Existing Mappings</h2>
                      <p className="clp-section-desc">
                        View and manage the currently assigned territories for users.
                      </p>
                    </div>
                  </div>
                  <div className="ls-search-box">
                    <Search
                      size={14}
                      style={{
                        position: "absolute",
                        left: 11,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "var(--clp-text-muted)",
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Search by user email, region or country..."
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="ls-table-wrap">
                    <table className="ls-table">
                      <thead>
                        <tr>
                          <th>User Email</th>
                          <th>Region &amp; Countries</th>
                          <th>Territories</th>
                          <th style={{ textAlign: "right", width: 80 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mappingsLoading ? (
                          <tr>
                            <td
                              colSpan="4"
                              style={{
                                padding: "32px",
                                textAlign: "center",
                                color: "var(--clp-text-muted)",
                                fontSize: "13px",
                              }}
                            >
                              Loading mappings...
                            </td>
                          </tr>
                        ) : mappingsError ? (
                          <tr>
                            <td
                              colSpan="4"
                              style={{
                                padding: "32px",
                                textAlign: "center",
                                color: "#dc2626",
                                fontSize: "13px",
                              }}
                            >
                              {mappingsError}
                            </td>
                          </tr>
                        ) : filteredMappings.length === 0 ? (
                          <tr>
                            <td
                              colSpan="4"
                              style={{
                                padding: "32px",
                                textAlign: "center",
                                color: "var(--clp-text-muted)",
                                fontSize: "13px",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  gap: "8px",
                                }}
                              >
                                <MapPin size={22} />
                                <span>
                                  {tableSearch
                                    ? "No matching mappings found."
                                    : "No mappings found. Create one above."}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredMappings.map((m) => {
                            const mappedUser = users.find((u) => u.id === m.user_id);
                            const mappedCountries =
                              m.countries || (m.country ? [m.country] : []);
                            const mappedTerritories =
                              m.territories || (m.territory ? [m.territory] : []);
                            return (
                              <tr key={m.id}>
                                <td>
                                  <button
                                    type="button"
                                    className="ls-link-user"
                                    onClick={() => handleNavigateUser(m.user_id)}
                                    title="Open User"
                                  >
                                    <span
                                      style={{
                                        width: 28,
                                        height: 28,
                                        borderRadius: "50%",
                                        background: "#e0e7ff",
                                        color: "#4338ca",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "12px",
                                        fontWeight: 700,
                                        flexShrink: 0,
                                      }}
                                    >
                                      {mappedUser?.email
                                        ? mappedUser.email.charAt(0).toUpperCase()
                                        : "U"}
                                    </span>
                                    <span>
                                      {mappedUser ? mappedUser.email : `User ID: ${m.user_id}`}
                                    </span>
                                  </button>
                                </td>
                                <td>
                                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                    {m.region && (
                                      <span
                                        style={{
                                          fontSize: "11.5px",
                                          color: "var(--clp-text-secondary)",
                                          fontWeight: 600,
                                        }}
                                      >
                                        Region: {m.region}
                                      </span>
                                    )}
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                                      {mappedCountries.map((c) => (
                                        <button
                                          key={c}
                                          type="button"
                                          className="ls-link-chip"
                                          onClick={() => handleNavigateCountry(c)}
                                          title={`Open Country: ${c}`}
                                        >
                                          <span>{c}</span>
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                                    {mappedTerritories.map((t) => (
                                      <button
                                        key={t}
                                        type="button"
                                        className="ls-link-chip territory"
                                        onClick={() => handleNavigateTerritory(t)}
                                        title={`Open Territory: ${t}`}
                                      >
                                        <span>{t}</span>
                                      </button>
                                    ))}
                                  </div>
                                </td>
                                <td style={{ textAlign: "right" }}>
                                  <button
                                    type="button"
                                    className="ls-del-icon-btn"
                                    onClick={() => handleDelete(m.id)}
                                    title="Delete Mapping"
                                    aria-label="Delete Mapping"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
        discoveredSections={discoveredSections}
        onSave={() => leadSettingsCustom?.refresh?.()}
        onSaveCustomization={() => leadSettingsCustom?.refresh?.()}
      />
    </>
  );
};

export default LeadSettings;
