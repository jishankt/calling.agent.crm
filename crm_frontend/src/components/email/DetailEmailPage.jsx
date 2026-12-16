import "../../styles/clp-theme.css";
import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import JoditEditor from "jodit-react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  Settings,
  Eye,
  EyeOff,
  Plus,
  X,
  MoreVertical,
  AlertCircle,
  Save,
  Trash2,
} from "lucide-react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";
import ActivityLog from "../common/ActivityLog";
import CompanyCreateModal from "../company/CompanyCreateModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { confirmAction } from "../../utils/crmConfirm";
import {
  validateEmailAccountBeforeSave,
  formatEmailAccountServerAlert,
} from "./emailAccountValidation";

const DOCTYPE_ID = "EmailAccount";
const DOCTYPE_LABEL = "Email Account";

const emailServices = [
  {
    id: "GMail",
    label: "GMail",
    incoming_server: "imap.gmail.com",
    incoming_port: "993",
    use_imap: true,
    incoming_use_ssl: true,
    outgoing_server: "smtp.gmail.com",
    outgoing_port: "587",
    use_tls: true,
    enable_incoming: true,
    enable_outgoing: true,
  },
  {
    id: "Outlook.com",
    label: "Outlook.com / Office 365",
    incoming_server: "outlook.office365.com",
    incoming_port: "993",
    use_imap: true,
    incoming_use_ssl: true,
    outgoing_server: "smtp.office365.com",
    outgoing_port: "587",
    use_tls: true,
    enable_incoming: true,
    enable_outgoing: true,
  },
  {
    id: "Yahoo Mail",
    label: "Yahoo Mail",
    incoming_server: "imap.mail.yahoo.com",
    incoming_port: "993",
    use_imap: true,
    incoming_use_ssl: true,
    outgoing_server: "smtp.mail.yahoo.com",
    outgoing_port: "465",
    use_ssl: true,
    enable_incoming: true,
    enable_outgoing: true,
  },
  {
    id: "Sendgrid",
    label: "Sendgrid",
    outgoing_server: "smtp.sendgrid.net",
    outgoing_port: "587",
    use_tls: true,
    enable_outgoing: true,
  },
  {
    id: "SparkPost",
    label: "SparkPost",
    outgoing_server: "smtp.sparkpostmail.com",
    outgoing_port: "587",
    use_tls: true,
    enable_outgoing: true,
  },
  {
    id: "Yandex.Mail",
    label: "Yandex.Mail",
    incoming_server: "imap.yandex.com",
    incoming_port: "993",
    use_imap: true,
    incoming_use_ssl: true,
    outgoing_server: "smtp.yandex.com",
    outgoing_port: "465",
    use_ssl: true,
    enable_incoming: true,
    enable_outgoing: true,
  },
];

const appendToDocTypes = [
  "Communication",
  "Lead",
  "Opportunity",
  "Issue",
  "Customer",
  "Supplier",
  "Job Applicant",
  "Task",
  "Project",
];

function EmailAccountSwitch({
  checked = false,
  onChange,
  activeText = "Active",
  inactiveText = "Inactive",
  disabled = false,
  name,
  id,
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
          id={id || name}
          type="checkbox"
          className="lead-switch-input"
          name={name}
          checked={isChecked}
          onChange={(e) => onChange?.(e.target.checked)}
          disabled={disabled}
        />
        <span className="lead-switch-track">
          <span className="lead-switch-icon lead-switch-icon-check" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </span>
          <span className="lead-switch-icon lead-switch-icon-cross" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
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

function EmailSearchableSelect({
  label,
  required = false,
  value,
  options = [],
  placeholder = "Select...",
  onChange,
  onCreateNew,
  createNewText = "Create New",
  allowCustom = false,
  disabled = false,
  hint = null,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const containerRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    return (options || []).map((opt) => {
      if (typeof opt === "object" && opt !== null) {
        return {
          id: opt.id ?? opt.value ?? opt.company_name ?? opt.domain_name ?? opt.name,
          label:
            opt.label ??
            opt.domain_name ??
            opt.company_name ??
            opt.name ??
            String(opt.id ?? opt.value),
          sublabel:
            opt.sublabel ??
            (opt.country ? `${opt.country}` : opt.incoming_server ? `${opt.incoming_server}` : "") ??
            "",
        };
      }
      return { id: opt, label: String(opt), sublabel: "" };
    });
  }, [options]);

  const selectedItem = useMemo(() => {
    if (value === undefined || value === null || value === "") return null;
    return normalizedOptions.find(
      (o) => String(o.id) === String(value) || String(o.label) === String(value)
    );
  }, [normalizedOptions, value]);

  const activeQuery = isTyping ? searchTerm : "";
  const inputValue = isTyping
    ? searchTerm
    : selectedItem
      ? selectedItem.label
      : allowCustom && value
        ? String(value)
        : "";

  const filteredOptions = useMemo(() => {
    if (!activeQuery.trim()) return normalizedOptions;
    const term = activeQuery.toLowerCase();
    return normalizedOptions.filter(
      (o) =>
        o.label.toLowerCase().includes(term) ||
        (o.sublabel && o.sublabel.toLowerCase().includes(term))
    );
  }, [normalizedOptions, activeQuery]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        if (
          allowCustom &&
          isTyping &&
          searchTerm.trim() &&
          (!selectedItem || selectedItem.label !== searchTerm)
        ) {
          onChange(searchTerm.trim(), { id: searchTerm.trim(), label: searchTerm.trim() });
        }
        setIsTyping(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [allowCustom, isTyping, searchTerm, selectedItem, onChange]);

  const handleSelect = (item) => {
    onChange(item.id, item);
    setSearchTerm(item.label);
    setIsTyping(false);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("", null);
    setSearchTerm("");
    setIsTyping(false);
    setIsOpen(false);
  };

  return (
    <div className={label ? "ea-fg" : ""} ref={containerRef} style={{ position: "relative", width: "100%" }}>
      {label && (
        <label className="clp-label">
          {label} {required && <span className="clp-required-star">*</span>}
        </label>
      )}

      <div style={{ position: "relative", width: "100%" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", width: "100%" }}>
          <input
            type="text"
            className="clp-input"
            disabled={disabled}
            placeholder={placeholder}
            value={inputValue}
            onChange={(e) => {
              setIsTyping(true);
              setSearchTerm(e.target.value);
              if (!isOpen) setIsOpen(true);
              if (allowCustom) {
                onChange(e.target.value, { id: e.target.value, label: e.target.value });
              }
            }}
            onFocus={() => {
              if (!disabled) {
                setIsOpen(true);
                setIsTyping(false);
              }
            }}
            style={{ width: "100%", paddingRight: "56px" }}
          />

          <div
            style={{
              position: "absolute",
              right: "8px",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            {value && !disabled && (
              <button
                type="button"
                onClick={handleClear}
                title="Clear selection"
                style={{
                  background: "none",
                  border: "none",
                  padding: "2px",
                  cursor: "pointer",
                  color: "var(--clp-text-muted)",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <X size={14} />
              </button>
            )}
            <button
              type="button"
              disabled={disabled}
              onClick={() => !disabled && setIsOpen((prev) => !prev)}
              tabIndex={-1}
              style={{
                background: "none",
                border: "none",
                padding: "2px",
                cursor: disabled ? "not-allowed" : "pointer",
                color: "var(--clp-text-muted)",
                display: "flex",
                alignItems: "center",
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
          </div>
        </div>

        {isOpen && !disabled && (
          <div className="ea-dropdown">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = selectedItem && String(selectedItem.id) === String(opt.id);
                return (
                  <div
                    key={String(opt.id)}
                    className={`ea-dropdown-item ${isSelected ? "is-selected" : ""}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(opt);
                    }}
                  >
                    <span>{opt.label}</span>
                    {opt.sublabel && <span className="ea-dropdown-sub">{opt.sublabel}</span>}
                  </div>
                );
              })
            ) : (
              <div className="ea-dropdown-empty">
                {allowCustom && searchTerm.trim()
                  ? `Press enter or click outside to use "${searchTerm}"`
                  : "No matches found."}
              </div>
            )}

            {onCreateNew && (
              <div
                className="ea-dropdown-create"
                onMouseDown={(e) => {
                  e.preventDefault();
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

      {hint && <span className="ea-helper-text">{hint}</span>}
    </div>
  );
}

const css = `
  .ea-detail-shell {
    height: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    overflow: hidden;
  }
  .ea-detail-shell .clp-input,
  .ea-detail-shell .clp-select {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
  }
  .ea-detail-shell .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }
  .ea-detail-shell .clp-header-status-btn {
    height: 30px;
    min-width: 94px;
    padding: 0 11px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 11.5px;
    font-weight: 700;
    border: 1px solid var(--clp-border);
    cursor: default;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .ea-detail-shell .clp-header-status-btn.status-sending {
    background: #dbeafe;
    color: #1d4ed8;
    border-color: #93c5fd;
  }
  .ea-detail-shell .clp-header-status-btn.status-inbox {
    background: #f1f5f9;
    color: #475569;
    border-color: #cbd5e1;
  }
  [data-theme="dark"] .ea-detail-shell .clp-header-status-btn.status-sending,
  html[data-theme="dark"] .ea-detail-shell .clp-header-status-btn.status-sending {
    background: rgba(59, 130, 246, 0.18);
    color: #60a5fa;
    border-color: rgba(59, 130, 246, 0.35);
  }
  [data-theme="dark"] .ea-detail-shell .clp-header-status-btn.status-inbox,
  html[data-theme="dark"] .ea-detail-shell .clp-header-status-btn.status-inbox {
    background: rgba(148, 163, 184, 0.14);
    color: #cbd5e1;
    border-color: rgba(148, 163, 184, 0.25);
  }
  .ea-detail-shell .clp-btn-action {
    height: 32px;
    padding: 0 12px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    font-family: var(--clp-font-family);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.15s ease;
    border: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    color: var(--clp-text-primary);
  }
  .ea-detail-shell .clp-btn-cancel {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }
  .ea-detail-shell .clp-btn-cancel:hover:not(:disabled) {
    background: #ef4444;
    color: #ffffff;
    border-color: #ef4444;
    box-shadow: 0 2px 8px rgba(239, 68, 68, 0.25);
  }
  [data-theme="dark"] .ea-detail-shell .clp-btn-cancel,
  html[data-theme="dark"] .ea-detail-shell .clp-btn-cancel {
    background: rgba(239, 68, 68, 0.14);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.3);
  }
  [data-theme="dark"] .ea-detail-shell .clp-btn-cancel:hover:not(:disabled),
  html[data-theme="dark"] .ea-detail-shell .clp-btn-cancel:hover:not(:disabled) {
    background: #ef4444;
    color: #ffffff;
    border-color: #ef4444;
  }
  .ea-detail-shell .clp-btn-action:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .ea-body-wrap {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }
  .ea-main-col {
    flex: 1;
    min-width: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }
  .ea-tabs-row {
    display: flex;
    gap: 24px;
    padding: 0 24px;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    flex-shrink: 0;
  }
  .ea-tab-item {
    padding: 12px 2px;
    font-size: 13px;
    font-weight: 500;
    color: var(--clp-text-secondary);
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.15s;
    background: transparent;
    border-top: none;
    border-left: none;
    border-right: none;
    font-family: var(--clp-font-family);
  }
  .ea-tab-item.active {
    color: var(--clp-primary);
    border-bottom-color: var(--clp-primary);
    font-weight: 600;
  }
  .ea-form-content {
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .ea-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    box-shadow: var(--clp-card-shadow);
    overflow: visible;
  }
  .ea-card-header {
    padding: 13px 20px;
    background: var(--clp-card-subtle);
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    user-select: none;
    border-radius: 12px 12px 0 0;
  }
  .ea-card-title-group {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .ea-card-title {
    margin: 0;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }
  .ea-card-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .ea-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 20px;
  }
  .ea-fg {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .ea-subcol {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .ea-switch-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .ea-switch-label {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
  }
  .ea-helper-text {
    font-size: 11.5px;
    color: var(--clp-text-muted);
    line-height: 1.4;
    display: block;
  }
  .ea-dropdown {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: 100%;
    min-width: 220px;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
    z-index: 1050;
    max-height: 220px;
    overflow-y: auto;
    padding: 4px 0;
  }
  .ea-dropdown-item {
    padding: 8px 12px;
    font-size: 13px;
    cursor: pointer;
    color: var(--clp-text-primary);
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: background-color 0.12s;
  }
  .ea-dropdown-item:hover {
    background: var(--clp-card-subtle);
  }
  .ea-dropdown-item.is-selected {
    background: var(--clp-card-subtle);
    color: var(--clp-primary);
    font-weight: 600;
  }
  .ea-dropdown-sub {
    font-size: 11px;
    color: var(--clp-text-muted);
    margin-left: 8px;
  }
  .ea-dropdown-empty {
    padding: 10px 12px;
    font-size: 12.5px;
    color: var(--clp-text-muted);
    font-style: italic;
  }
  .ea-dropdown-create {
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
  }
  .ea-dropdown-create:hover {
    background: var(--clp-card-subtle);
  }
  .ea-child-wrap {
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    overflow: visible;
  }
  .ea-child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .ea-child-table thead th {
    background: var(--clp-card-subtle);
    color: var(--clp-text-secondary);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 10px 14px;
    text-align: left;
    border-bottom: 1px solid var(--clp-border);
  }
  .ea-child-table tbody td {
    padding: 8px 14px;
    border-bottom: 1px solid var(--clp-border-subtle);
    vertical-align: middle;
  }
  .ea-child-table tbody tr:last-child td {
    border-bottom: none;
  }
  .ea-add-row-btn {
    height: 32px;
    padding: 0 14px;
    border-radius: 7px;
    border: 1px dashed var(--clp-border);
    background: var(--clp-card-bg);
    color: var(--clp-text-secondary);
    font-size: 12.5px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }
  .ea-add-row-btn:hover:not(:disabled) {
    border-color: var(--clp-primary);
    color: var(--clp-primary);
  }
  .ea-remove-row-btn {
    border: none;
    background: transparent;
    color: #94a3b8;
    padding: 5px;
    border-radius: 6px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .ea-remove-row-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
  }
  .ea-collapsible-group {
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    background: var(--clp-card-bg);
    overflow: hidden;
  }
  .ea-collapsible-sec {
    border-bottom: 1px solid var(--clp-border);
  }
  .ea-collapsible-sec:last-child {
    border-bottom: none;
  }
  .ea-collapsible-hdr {
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    padding: 13px 18px;
    user-select: none;
    color: var(--clp-text-primary);
    background: var(--clp-card-subtle);
    font-size: 13.5px;
    font-weight: 600;
  }
  .ea-collapsible-body {
    padding: 16px 18px;
    background: var(--clp-card-bg);
  }
  .ea-editor-wrap {
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    overflow: hidden;
    background: #ffffff;
  }
  .ea-sidebar {
    width: 300px;
    flex-shrink: 0;
    background: var(--clp-card-bg);
    border-left: 1px solid var(--clp-border);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }
  .ea-sidebar::-webkit-scrollbar { width: 5px; }
  .ea-sidebar::-webkit-scrollbar-thumb {
    background: var(--clp-border);
    border-radius: 10px;
  }
  .ea-avatar-block {
    padding: 20px 18px;
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .ea-avatar-circle {
    width: 68px;
    height: 68px;
    border-radius: 16px;
    background: var(--clp-primary);
    color: #ffffff;
    font-size: 24px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .ea-avatar-name {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary);
    text-align: center;
    word-break: break-word;
  }
  .ea-activity-wrap {
    padding: 0 16px 20px;
    border-top: 1px solid var(--clp-border-subtle);
  }
  .ea-footer {
    height: 40px;
    padding: 0 24px;
    border-top: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    color: var(--clp-text-muted);
    flex-shrink: 0;
  }
  .ea-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1200;
    padding: 16px;
  }
  .ea-modal-card {
    max-width: 480px;
    width: 100%;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.2);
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
    box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);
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
    box-shadow: 0 1px 2px rgba(0,0,0,0.18), 0 0.5px 1px rgba(0,0,0,0.08);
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
  @media (max-width: 960px) {
    .ea-body-wrap { flex-direction: column; overflow-y: auto; }
    .ea-sidebar { width: 100%; border-left: none; border-top: 1px solid var(--clp-border); }
    .ea-two-col { grid-template-columns: 1fr; }
  }
`;

const DetailEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const moreMenuRef = useRef(null);
  const logoInputRef = useRef(null);
  const editor = useRef(null);

  const [emailRecord, setEmailRecord] = useState(null);
  const [formData, setFormData] = useState({
    email_address: "",
    domain: "",
    company: "",
    service: "",
    email_account_name: "",
    method: "Basic",
    password: "",
    awaiting_password: false,
    use_different_email_id: false,
    alternative_email_id: "",
    use_ascii_encoding: false,
    enable_incoming: false,
    default_incoming: false,
    use_imap: true,
    incoming_use_ssl: false,
    use_starttls: false,
    email_sync_option: "UNSEEN",
    initial_sync_count: "250",
    imap_folder: [],
    incoming_server: "",
    incoming_port: "",
    attachment_limit: "",
    create_contacts_from_incoming: true,
    enable_automatic_linking: false,
    notify_if_unreplied: false,
    enable_outgoing: false,
    use_tls: false,
    use_ssl: false,
    outgoing_server: "",
    outgoing_port: "",
    default_outgoing: false,
    always_use_sender_address: false,
    always_use_sender_name: false,
    send_unsubscribe_message: true,
    track_email_status: true,
    disable_smtp_server_auth: false,
    always_bcc_address: "",
    signature: "",
    add_signature: false,
    auto_reply: "",
    enable_auto_reply: false,
    footer: "",
  });

  const [expandedSections, setExpandedSections] = useState({
    signature: false,
    auto_reply: false,
    footer: false,
  });

  const [collapsedCards, setCollapsedCards] = useState({
    account: false,
    authentication: false,
    incoming: false,
    linking: false,
    outgoing: false,
    signature_footer: false,
  });

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("Details");
  const [showPassword, setShowPassword] = useState(false);
  const [showIncomingWarning, setShowIncomingWarning] = useState(false);
  const [domains, setDomains] = useState([]);
  const [domainsData, setDomainsData] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [attachedLogoName, setAttachedLogoName] = useState("");

  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [pendingAttachments, setPendingAttachments] = useState([]);
  const [sidebarRefresh, setSidebarRefresh] = useState(0);
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  const isEditing = true;

  const emailCustom = useDocTypeCustomization(DOCTYPE_LABEL, {
    form: formData,
    setForm: setFormData,
  });

  const fetchEmailDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/email-accounts/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to fetch email account details");
      const data = await res.json();
      if (!data.imap_folder || !Array.isArray(data.imap_folder)) {
        data.imap_folder = [];
      }
      setEmailRecord(data);
      setFormData((prev) => ({
        ...prev,
        ...data,
        company: data.company || prev.company || "",
      }));
      setSidebarRefresh((r) => r + 1);
    } catch (err) {
      console.error(err);
      const msg = "Error fetching email account details.";
      setError(msg);
      window.alert(msg, DOCTYPE_LABEL);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const fetchDependencies = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const [domainRes, compRes, usersRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/email-domains/`).catch(() => null),
          fetch(`${API_BASE_URL}/companies?limit=200`, { headers }).catch(() => null),
          axios.get(`${API_BASE_URL}/users`, { headers }).catch(() => null),
        ]);

        if (domainRes && domainRes.data) {
          const domainList = domainRes.data || [];
          setDomainsData(domainList);
          setDomains(
            domainList.map((d) => ({
              value: d.id || d.domain_name,
              label: d.domain_name,
              sublabel: d.incoming_server ? `${d.incoming_server}` : "",
            }))
          );
        }

        if (compRes && compRes.ok) {
          const compData = await compRes.json();
          const list = Array.isArray(compData) ? compData : compData?.data || [];
          setCompanies(list);
          if (list.length === 1) {
            const onlyName = list[0].company_name || list[0].name || "";
            if (onlyName) {
              setFormData((prev) => (prev.company ? prev : { ...prev, company: onlyName }));
            }
          }
        }

        if (usersRes && usersRes.data) {
          const raw = Array.isArray(usersRes.data)
            ? usersRes.data
            : usersRes.data?.users || usersRes.data?.data || [];
          setOwnerOptions(raw);
        }
      } catch (err) {
        console.error("Error fetching email dependencies in detail:", err);
      }
    };

    fetchDependencies();
    fetchEmailDetails();
  }, [fetchEmailDetails]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCompanyCreated = (newComp) => {
    if (!newComp) return;
    const compName = newComp.company_name || newComp.name || "";
    setCompanies((prev) => [
      newComp,
      ...prev.filter((c) => (c.company_name || c.name) !== compName),
    ]);
    setFormData((prev) => ({ ...prev, company: compName }));
    setShowCompanyModal(false);
  };

  const handleNavigateToCreateDomain = () => {
    navigate("/email-domain/new", { state: { returnTo: location.pathname } });
  };

  const handleDomainSelect = (domainName) => {
    if (!isEditing) return;
    const domainObj = domainsData.find(
      (d) => d.domain_name === domainName || d.id === domainName
    );
    setFormData((prev) => {
      const updated = { ...prev, domain: domainName };
      if (domainObj) {
        if (domainObj.incoming_server) {
          updated.incoming_server = domainObj.incoming_server;
          updated.enable_incoming = true;
        }
        if (domainObj.incoming_port) updated.incoming_port = domainObj.incoming_port;
        if (domainObj.use_imap !== undefined && domainObj.use_imap !== null)
          updated.use_imap = domainObj.use_imap;
        if (domainObj.incoming_use_ssl !== undefined && domainObj.incoming_use_ssl !== null)
          updated.incoming_use_ssl = domainObj.incoming_use_ssl;
        if (domainObj.use_starttls !== undefined && domainObj.use_starttls !== null)
          updated.use_starttls = domainObj.use_starttls;
        if (domainObj.attachment_limit) updated.attachment_limit = domainObj.attachment_limit;
        if (domainObj.outgoing_server) {
          updated.outgoing_server = domainObj.outgoing_server;
          updated.enable_outgoing = true;
        }
        if (domainObj.outgoing_port) updated.outgoing_port = domainObj.outgoing_port;
        if (domainObj.use_tls !== undefined && domainObj.use_tls !== null)
          updated.use_tls = domainObj.use_tls;
        if (domainObj.outgoing_use_ssl !== undefined && domainObj.outgoing_use_ssl !== null)
          updated.use_ssl = domainObj.outgoing_use_ssl;
      }
      return updated;
    });
  };

  const handleServiceSelect = (serviceId) => {
    if (!isEditing) return;
    const preset = emailServices.find((s) => s.id === serviceId);
    setFormData((prev) => {
      const updated = { ...prev, service: serviceId };
      if (preset) {
        if (preset.incoming_server) {
          updated.incoming_server = preset.incoming_server;
          updated.enable_incoming = true;
        }
        if (preset.incoming_port) updated.incoming_port = preset.incoming_port;
        if (preset.use_imap !== undefined) updated.use_imap = preset.use_imap;
        if (preset.incoming_use_ssl !== undefined)
          updated.incoming_use_ssl = preset.incoming_use_ssl;
        if (preset.outgoing_server) {
          updated.outgoing_server = preset.outgoing_server;
          updated.enable_outgoing = true;
        }
        if (preset.outgoing_port) updated.outgoing_port = preset.outgoing_port;
        if (preset.use_tls !== undefined) updated.use_tls = preset.use_tls;
        if (preset.use_ssl !== undefined) updated.use_ssl = preset.use_ssl;
      }
      return updated;
    });
  };

  const joditConfig = {
    readonly: !isEditing,
    placeholder: "Enter footer HTML or text...",
    toolbarAdaptive: false,
    minHeight: 300,
    buttons: [
      "paragraph",
      "bold",
      "italic",
      "underline",
      "strikethrough",
      "font",
      "brush",
      "quote",
      "source",
      "align",
      "link",
      "image",
      "ul",
      "ol",
      "indent",
      "outdent",
      "table",
    ],
  };

  const handleChange = (e) => {
    if (!isEditing) return;
    const { name, value, type, checked } = e.target;
    if (name === "enable_incoming" && checked) {
      setShowIncomingWarning(true);
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSwitchChange = (name, val) => {
    if (!isEditing) return;
    handleChange({ target: { name, type: "checkbox", checked: val } });
  };

  const handleIMAPFolderChange = (index, field, value) => {
    if (!isEditing) return;
    const newFolders = [...formData.imap_folder];
    newFolders[index][field] = value;
    setFormData((prev) => ({ ...prev, imap_folder: newFolders }));
  };

  const addIMAPFolderRow = () => {
    if (!isEditing) return;
    setFormData((prev) => ({
      ...prev,
      imap_folder: [...prev.imap_folder, { folder_name: "", append_to: "" }],
    }));
  };

  const removeIMAPFolderRow = (index) => {
    if (!isEditing) return;
    setFormData((prev) => ({
      ...prev,
      imap_folder: prev.imap_folder.filter((_, i) => i !== index),
    }));
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const toggleCard = (key) => {
    setCollapsedCards((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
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

  const handleSave = async () => {
    setError("");
    if (!validateEmailAccountBeforeSave(formData, emailCustom, DOCTYPE_LABEL)) {
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/email-accounts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json();
        const msg = errData.detail || "Failed to update email account.";
        setError(msg);
        window.alert(formatEmailAccountServerAlert(msg), DOCTYPE_LABEL);
        return;
      }

      const updated = await res.json();
      setEmailRecord(updated);
      setFormData((prev) => ({
        ...prev,
        ...updated,
        imap_folder: Array.isArray(updated.imap_folder) ? updated.imap_folder : [],
      }));

      try {
        await axios.post(
          `${API_BASE_URL}/activity-log`,
          {
            doctype: DOCTYPE_LABEL,
            doc_id: String(id),
            action: "Updated",
            details: `Saved email account "${formData.email_account_name || formData.email_address
              }"`,
          },
          { headers: token ? { Authorization: `Bearer ${token}` } : {} }
        );
        setActivityRefreshKey((k) => k + 1);
      } catch {
        // Non-blocking
      }

      window.alert("Email Account Saved Successfully!", DOCTYPE_LABEL);
    } catch (err) {
      console.error(err);
      const msg = "An error occurred while saving.";
      setError(msg);
      window.alert(msg, DOCTYPE_LABEL);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setShowMoreMenu(false);
    const confirmed = await confirmAction(
      "Are you sure you want to delete this email account?",
      { title: "Confirm Deletion", doctype: DOCTYPE_ID, isDestructive: true }
    );
    if (!confirmed) {
      return;
    }
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/email-accounts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      window.alert("Email Account Deleted Successfully!", DOCTYPE_LABEL);
      navigate("/email-accounts");
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Failed to delete email account.";
      setError(errMsg);
      window.alert(errMsg, DOCTYPE_LABEL);
    }
  };

  const displayTitle = formData.email_account_name || formData.email_address || "Edit Email Account";
  const initials = String(displayTitle).trim().slice(0, 2).toUpperCase() || "EA";

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="clp-page clp-page--detail ea-detail-shell" data-doctype={DOCTYPE_ID}>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--clp-text-muted)",
            }}
          >
            Loading email account...
          </div>
        </div>
      </>
    );
  }

  if (!emailRecord) {
    return (
      <>
        <style>{css}</style>
        <div className="clp-page clp-page--detail ea-detail-shell" data-doctype={DOCTYPE_ID}>
          <div style={{ padding: 40, textAlign: "center", color: "#ef4444" }}>
            <AlertCircle size={16} style={{ verticalAlign: "middle", marginRight: 6 }} />
            {error || "Email Account not found."}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div
        className="clp-page clp-page--detail ea-detail-shell"
        data-native-customize-form="true"
        data-doctype={DOCTYPE_ID}
      >
        {/* Sticky Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/email-accounts")}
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

            <div className="clp-header-avatar">{initials}</div>

            <div className="clp-lead-identity">
              <div className="clp-title-row">
                <h1 className="clp-lead-name" title={displayTitle}>
                  {displayTitle}
                </h1>
                <span
                  className={`clp-header-status-btn ${formData.enable_outgoing ? "status-sending" : "status-inbox"
                    }`}
                >
                  {formData.enable_outgoing ? "Default Sending" : "Inbox"}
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
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    style={{ color: "#ef4444" }}
                    onClick={handleDelete}
                  >
                    <Trash2 size={14} />
                    <span>Delete Email Account</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={isSaving}
              title="Save Email Account"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Save size={13} strokeWidth={2.5} />
                    {isSaving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* Body & Right Sidebar */}
        <div className="ea-body-wrap">
          <div className="ea-main-col">
            <div className="ea-tabs-row">
              {["Details", "Connections", "Comments", "Activity"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`ea-tab-item ${activeTab === tab ? "active" : ""}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {error && (
              <div
                className="clp-alert clp-alert-error"
                style={{
                  margin: "16px 24px 0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <AlertCircle size={16} />
                  {error}
                </span>
                <button
                  type="button"
                  onClick={() => setError("")}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "inherit",
                    fontWeight: 700,
                  }}
                >
                  ✕
                </button>
              </div>
            )}

            {activeTab === "Details" && (
              <div className="ea-form-content">
                {/* 01 ACCOUNT SECTION */}
                <div className="ea-card" data-section="account">
                  <div className="ea-card-header" onClick={() => toggleCard("account")}>
                    <div className="ea-card-title-group">
                      <div className="clp-section-number-badge">01</div>
                      <h3 className="ea-card-title">Account</h3>
                    </div>
                    {collapsedCards.account ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  </div>
                  {!collapsedCards.account && (
                    <div className="ea-card-body">
                      <div className="ea-two-col">
                        <div className="ea-fg">
                          <label className="clp-label">
                            Email Address <span className="clp-required-star">*</span>
                          </label>
                          <input
                            type="email"
                            name="email_address"
                            className="clp-input"
                            value={formData.email_address}
                            onChange={handleChange}
                            disabled={!isEditing}
                            autoComplete="off"
                          />
                        </div>

                        <div>
                          <EmailSearchableSelect
                            label="Domain"
                            value={formData.domain}
                            options={domains}
                            onChange={handleDomainSelect}
                            onCreateNew={handleNavigateToCreateDomain}
                            createNewText="Create New Email Domain"
                            placeholder="Select Domain..."
                            allowCustom={true}
                            disabled={!isEditing}
                          />
                        </div>

                        <div>
                          <EmailSearchableSelect
                            label="Company"
                            value={formData.company}
                            placeholder="Select or enter company..."
                            options={companies.map((c) => ({
                              id: c.company_name || c.name,
                              label: c.company_name || c.name,
                              sublabel: c.country ? `${c.country}` : "",
                            }))}
                            onChange={(val) =>
                              isEditing && setFormData((prev) => ({ ...prev, company: val }))
                            }
                            onCreateNew={() => isEditing && setShowCompanyModal(true)}
                            createNewText="Create New Company"
                            allowCustom={true}
                            disabled={!isEditing}
                          />
                        </div>

                        <div>
                          <EmailSearchableSelect
                            label="Service"
                            value={formData.service}
                            placeholder="Select Email Service (Optional)..."
                            options={emailServices.map((s) => ({
                              id: s.id,
                              label: s.label,
                              sublabel: s.incoming_server ? `${s.incoming_server}` : "",
                            }))}
                            onChange={handleServiceSelect}
                            allowCustom={true}
                            disabled={!isEditing}
                          />
                        </div>

                        <div className="ea-fg" style={{ gridColumn: "1 / -1" }}>
                          <label className="clp-label">Email Account Name</label>
                          <input
                            type="text"
                            name="email_account_name"
                            className="clp-input"
                            value={formData.email_account_name}
                            onChange={handleChange}
                            disabled={!isEditing}
                            autoComplete="new-password"
                          />
                          <span className="ea-helper-text">
                            e.g. &quot;Support&quot;, &quot;Sales&quot;, &quot;Jerry Yang&quot;
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 02 AUTHENTICATION SECTION */}
                <div className="ea-card" data-section="authentication">
                  <div className="ea-card-header" onClick={() => toggleCard("authentication")}>
                    <div className="ea-card-title-group">
                      <div className="clp-section-number-badge">02</div>
                      <h3 className="ea-card-title">Authentication</h3>
                    </div>
                    {collapsedCards.authentication ? (
                      <ChevronRight size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </div>
                  {!collapsedCards.authentication && (
                    <div className="ea-card-body">
                      <div className="ea-two-col">
                        <div className="ea-fg">
                          <label className="clp-label">Method</label>
                          <select
                            name="method"
                            className="clp-select"
                            value={formData.method}
                            onChange={handleChange}
                            disabled={!isEditing}
                          >
                            <option value="Basic">Basic</option>
                            <option value="OAuth">OAuth</option>
                          </select>
                        </div>

                        <div className="ea-subcol">
                          <div className="ea-switch-field">
                            <label className="ea-switch-label" htmlFor="detail_use_different_email_id">
                              Use different Email ID
                            </label>
                            <EmailAccountSwitch
                              id="detail_use_different_email_id"
                              name="use_different_email_id"
                              checked={formData.use_different_email_id}
                              disabled={!isEditing}
                              onChange={(val) =>
                                handleSwitchChange("use_different_email_id", val)
                              }
                            />
                          </div>
                          {formData.use_different_email_id && (
                            <div className="ea-fg">
                              <label className="clp-label">Alternative Email ID</label>
                              <input
                                type="email"
                                name="alternative_email_id"
                                className="clp-input"
                                value={formData.alternative_email_id}
                                onChange={handleChange}
                                disabled={!isEditing}
                              />
                            </div>
                          )}
                        </div>

                        <div className="ea-fg" style={{ gridColumn: "1 / -1" }}>
                          <label className="clp-label">Password</label>
                          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                            <input
                              type={showPassword ? "text" : "password"}
                              name="password"
                              className="clp-input"
                              value={formData.password}
                              onChange={handleChange}
                              disabled={!isEditing}
                              style={{ width: "100%", paddingRight: "40px" }}
                              autoComplete="new-password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              style={{
                                position: "absolute",
                                right: "12px",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: "var(--clp-text-muted)",
                                padding: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
                            </button>
                          </div>
                        </div>

                        <div className="ea-switch-field">
                          <label className="ea-switch-label" htmlFor="detail_awaiting_password">
                            Awaiting password
                          </label>
                          <EmailAccountSwitch
                            id="detail_awaiting_password"
                            name="awaiting_password"
                            checked={formData.awaiting_password}
                            disabled={!isEditing}
                            onChange={(val) => handleSwitchChange("awaiting_password", val)}
                          />
                        </div>

                        <div className="ea-switch-field">
                          <label className="ea-switch-label" htmlFor="detail_use_ascii_encoding">
                            Use ASCII encoding for password
                          </label>
                          <EmailAccountSwitch
                            id="detail_use_ascii_encoding"
                            name="use_ascii_encoding"
                            checked={formData.use_ascii_encoding}
                            disabled={!isEditing}
                            onChange={(val) => handleSwitchChange("use_ascii_encoding", val)}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 03 INCOMING SETTINGS */}
                <div className="ea-card" data-section="incoming_settings">
                  <div className="ea-card-header" onClick={() => toggleCard("incoming")}>
                    <div className="ea-card-title-group">
                      <div className="clp-section-number-badge">03</div>
                      <h3 className="ea-card-title">Incoming (POP/IMAP) Settings</h3>
                    </div>
                    {collapsedCards.incoming ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  </div>
                  {!collapsedCards.incoming && (
                    <div className="ea-card-body">
                      <div className="ea-two-col" style={{ alignItems: "flex-start" }}>
                        <div className="ea-subcol">
                          <div className="ea-switch-field">
                            <label className="ea-switch-label" htmlFor="detail_enable_incoming">
                              Enable Incoming
                            </label>
                            <EmailAccountSwitch
                              id="detail_enable_incoming"
                              name="enable_incoming"
                              checked={formData.enable_incoming}
                              disabled={!isEditing}
                              onChange={(val) => handleSwitchChange("enable_incoming", val)}
                            />
                          </div>

                          {formData.enable_incoming && (
                            <>
                              <div className="ea-switch-field">
                                <label className="ea-switch-label" htmlFor="detail_default_incoming">
                                  Default Incoming
                                </label>
                                <EmailAccountSwitch
                                  id="detail_default_incoming"
                                  name="default_incoming"
                                  checked={formData.default_incoming}
                                  disabled={!isEditing}
                                  onChange={(val) => handleSwitchChange("default_incoming", val)}
                                />
                                <span className="ea-helper-text">
                                  e.g. replies@yourcompany.com. All replies will come to this inbox.
                                </span>
                              </div>

                              <div className="ea-switch-field">
                                <label className="ea-switch-label" htmlFor="detail_use_imap">
                                  Use IMAP
                                </label>
                                <EmailAccountSwitch
                                  id="detail_use_imap"
                                  name="use_imap"
                                  checked={formData.use_imap}
                                  disabled={!isEditing}
                                  onChange={(val) => handleSwitchChange("use_imap", val)}
                                />
                              </div>

                              <div className="ea-switch-field">
                                <label className="ea-switch-label" htmlFor="detail_incoming_use_ssl">
                                  Use SSL
                                </label>
                                <EmailAccountSwitch
                                  id="detail_incoming_use_ssl"
                                  name="incoming_use_ssl"
                                  checked={formData.incoming_use_ssl}
                                  disabled={!isEditing}
                                  onChange={(val) => handleSwitchChange("incoming_use_ssl", val)}
                                />
                              </div>

                              {formData.use_imap && !formData.incoming_use_ssl && (
                                <div className="ea-switch-field">
                                  <label className="ea-switch-label" htmlFor="detail_use_starttls">
                                    Use STARTTLS
                                  </label>
                                  <EmailAccountSwitch
                                    id="detail_use_starttls"
                                    name="use_starttls"
                                    checked={formData.use_starttls}
                                    disabled={!isEditing}
                                    onChange={(val) => handleSwitchChange("use_starttls", val)}
                                  />
                                </div>
                              )}

                              <div className="ea-fg">
                                <label className="clp-label">Incoming Server</label>
                                <input
                                  type="text"
                                  name="incoming_server"
                                  className="clp-input"
                                  value={formData.incoming_server}
                                  onChange={handleChange}
                                  disabled={!isEditing}
                                />
                                <span className="ea-helper-text">
                                  e.g. pop.gmail.com / imap.gmail.com
                                </span>
                              </div>

                              <div className="ea-fg">
                                <label className="clp-label">Port</label>
                                <input
                                  type="text"
                                  name="incoming_port"
                                  className="clp-input"
                                  value={formData.incoming_port}
                                  onChange={handleChange}
                                  disabled={!isEditing}
                                />
                                <span className="ea-helper-text">
                                  If non-standard port (e.g. POP3: 995/110, IMAP: 993/143)
                                </span>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="ea-subcol">
                          {formData.enable_incoming && (
                            <>
                              <div className="ea-fg">
                                <label className="clp-label">Attachment Limit (MB)</label>
                                <input
                                  type="number"
                                  name="attachment_limit"
                                  className="clp-input"
                                  value={formData.attachment_limit}
                                  onChange={handleChange}
                                  disabled={!isEditing}
                                />
                                <span className="ea-helper-text">
                                  Ignore attachments over this size
                                </span>
                              </div>

                              {formData.use_imap && (
                                <>
                                  <div className="ea-fg">
                                    <label className="clp-label">Email Sync Option</label>
                                    <select
                                      name="email_sync_option"
                                      className="clp-select"
                                      value={formData.email_sync_option}
                                      onChange={handleChange}
                                      disabled={!isEditing}
                                    >
                                      <option value="ALL">ALL</option>
                                      <option value="UNSEEN">UNSEEN</option>
                                    </select>
                                  </div>
                                  <div className="ea-fg">
                                    <label className="clp-label">Initial Sync Count</label>
                                    <select
                                      name="initial_sync_count"
                                      className="clp-select"
                                      value={formData.initial_sync_count}
                                      onChange={handleChange}
                                      disabled={!isEditing}
                                    >
                                      <option value="100">100</option>
                                      <option value="250">250</option>
                                      <option value="500">500</option>
                                    </select>
                                    <span className="ea-helper-text">
                                      Total number of emails to sync in initial sync process
                                    </span>
                                  </div>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {formData.enable_incoming && formData.use_imap && (
                        <div style={{ marginTop: "8px" }}>
                          <div style={{ fontSize: "13.5px", fontWeight: 700, marginBottom: "4px" }}>
                            IMAP Details
                          </div>
                          <span className="ea-helper-text" style={{ marginBottom: "10px" }}>
                            IMAP Folder
                          </span>

                          <div className="ea-child-wrap">
                            <table className="ea-child-table">
                              <thead>
                                <tr>
                                  <th style={{ width: 44, textAlign: "center" }}>
                                    <input type="checkbox" className="clp-jl-checkbox" disabled={!isEditing} />
                                  </th>
                                  <th style={{ width: 52, textAlign: "center" }}>No.</th>
                                  <th>
                                    Folder Name <span className="clp-required-star">*</span>
                                  </th>
                                  <th>Append To</th>
                                  <th style={{ width: 56, textAlign: "center" }}>
                                    <Settings size={14} />
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {formData.imap_folder.map((folder, idx) => (
                                  <tr key={idx}>
                                    <td style={{ textAlign: "center" }}>
                                      <input
                                        type="checkbox"
                                        className="clp-jl-checkbox"
                                        disabled={!isEditing}
                                      />
                                    </td>
                                    <td style={{ textAlign: "center", color: "var(--clp-text-muted)" }}>
                                      {idx + 1}
                                    </td>
                                    <td>
                                      <input
                                        type="text"
                                        className="clp-input"
                                        value={folder.folder_name}
                                        disabled={!isEditing}
                                        onChange={(e) =>
                                          handleIMAPFolderChange(idx, "folder_name", e.target.value)
                                        }
                                        placeholder="e.g. INBOX"
                                      />
                                    </td>
                                    <td style={{ minWidth: "180px" }}>
                                      <EmailSearchableSelect
                                        value={folder.append_to}
                                        placeholder="Append to DocType..."
                                        options={appendToDocTypes}
                                        onChange={(val) =>
                                          handleIMAPFolderChange(idx, "append_to", val)
                                        }
                                        allowCustom={true}
                                        disabled={!isEditing}
                                      />
                                    </td>
                                    <td style={{ textAlign: "center" }}>
                                      {isEditing && (
                                        <button
                                          type="button"
                                          className="ea-remove-row-btn"
                                          onClick={() => removeIMAPFolderRow(idx)}
                                          title="Remove Row"
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>

                            {isEditing && (
                              <div
                                style={{
                                  padding: "10px 14px",
                                  borderTop: "1px solid var(--clp-border-subtle)",
                                  background: "var(--clp-card-subtle)",
                                }}
                              >
                                <button
                                  type="button"
                                  className="ea-add-row-btn"
                                  onClick={addIMAPFolderRow}
                                >
                                  <Plus size={14} /> Add Row
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 04 DOCUMENT LINKING */}
                <div className="ea-card" data-section="document_linking">
                  <div className="ea-card-header" onClick={() => toggleCard("linking")}>
                    <div className="ea-card-title-group">
                      <div className="clp-section-number-badge">04</div>
                      <h3 className="ea-card-title">Document Linking</h3>
                    </div>
                    {collapsedCards.linking ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  </div>
                  {!collapsedCards.linking && (
                    <div className="ea-card-body">
                      <div className="ea-two-col">
                        <div className="ea-switch-field">
                          <label
                            className="ea-switch-label"
                            htmlFor="detail_create_contacts_from_incoming"
                          >
                            Create Contacts from Incoming Emails
                          </label>
                          <EmailAccountSwitch
                            id="detail_create_contacts_from_incoming"
                            name="create_contacts_from_incoming"
                            checked={formData.create_contacts_from_incoming}
                            disabled={!isEditing}
                            onChange={(val) =>
                              handleSwitchChange("create_contacts_from_incoming", val)
                            }
                          />
                        </div>

                        <div className="ea-switch-field">
                          <label className="ea-switch-label" htmlFor="detail_notify_if_unreplied">
                            Notify if unreplied
                          </label>
                          <EmailAccountSwitch
                            id="detail_notify_if_unreplied"
                            name="notify_if_unreplied"
                            checked={formData.notify_if_unreplied}
                            disabled={!isEditing}
                            onChange={(val) => handleSwitchChange("notify_if_unreplied", val)}
                          />
                        </div>

                        <div className="ea-switch-field" style={{ gridColumn: "1 / -1" }}>
                          <label
                            className="ea-switch-label"
                            htmlFor="detail_enable_automatic_linking"
                          >
                            Enable Automatic Linking in Documents
                          </label>
                          <EmailAccountSwitch
                            id="detail_enable_automatic_linking"
                            name="enable_automatic_linking"
                            checked={formData.enable_automatic_linking}
                            disabled={!isEditing}
                            onChange={(val) =>
                              handleSwitchChange("enable_automatic_linking", val)
                            }
                          />
                          <span className="ea-helper-text">For more information, click here.</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 05 OUTGOING SETTINGS */}
                <div className="ea-card" data-section="outgoing_settings">
                  <div className="ea-card-header" onClick={() => toggleCard("outgoing")}>
                    <div className="ea-card-title-group">
                      <div className="clp-section-number-badge">05</div>
                      <h3 className="ea-card-title">Outgoing (SMTP) Settings</h3>
                    </div>
                    {collapsedCards.outgoing ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  </div>
                  {!collapsedCards.outgoing && (
                    <div className="ea-card-body">
                      <div className="ea-two-col" style={{ alignItems: "flex-start" }}>
                        <div className="ea-subcol">
                          <div className="ea-switch-field">
                            <label className="ea-switch-label" htmlFor="detail_enable_outgoing">
                              Enable Outgoing
                            </label>
                            <EmailAccountSwitch
                              id="detail_enable_outgoing"
                              name="enable_outgoing"
                              checked={formData.enable_outgoing}
                              disabled={!isEditing}
                              onChange={(val) => handleSwitchChange("enable_outgoing", val)}
                            />
                            <span className="ea-helper-text">
                              SMTP Settings for outgoing emails
                            </span>
                          </div>

                          {formData.enable_outgoing && (
                            <>
                              <div className="ea-switch-field">
                                <label className="ea-switch-label" htmlFor="detail_use_tls">
                                  Use TLS
                                </label>
                                <EmailAccountSwitch
                                  id="detail_use_tls"
                                  name="use_tls"
                                  checked={formData.use_tls}
                                  disabled={!isEditing}
                                  onChange={(val) => handleSwitchChange("use_tls", val)}
                                />
                              </div>

                              <div className="ea-switch-field">
                                <label className="ea-switch-label" htmlFor="detail_use_ssl">
                                  Use SSL
                                </label>
                                <EmailAccountSwitch
                                  id="detail_use_ssl"
                                  name="use_ssl"
                                  checked={formData.use_ssl}
                                  disabled={!isEditing}
                                  onChange={(val) => handleSwitchChange("use_ssl", val)}
                                />
                              </div>

                              <div className="ea-fg">
                                <label className="clp-label">Outgoing Server</label>
                                <input
                                  type="text"
                                  name="outgoing_server"
                                  className="clp-input"
                                  value={formData.outgoing_server}
                                  onChange={handleChange}
                                  disabled={!isEditing}
                                />
                                <span className="ea-helper-text">e.g. smtp.gmail.com</span>
                              </div>

                              <div className="ea-fg">
                                <label className="clp-label">Port</label>
                                <input
                                  type="text"
                                  name="outgoing_port"
                                  className="clp-input"
                                  value={formData.outgoing_port}
                                  onChange={handleChange}
                                  disabled={!isEditing}
                                />
                                <span className="ea-helper-text">
                                  If non standard port (e.g. 587). If on Google Cloud, try port 2525.
                                </span>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="ea-subcol">
                          {formData.enable_outgoing && (
                            <>
                              <div className="ea-switch-field">
                                <label className="ea-switch-label" htmlFor="detail_default_outgoing">
                                  Default Outgoing
                                </label>
                                <EmailAccountSwitch
                                  id="detail_default_outgoing"
                                  name="default_outgoing"
                                  checked={formData.default_outgoing}
                                  disabled={!isEditing}
                                  onChange={(val) => handleSwitchChange("default_outgoing", val)}
                                />
                                <span className="ea-helper-text">
                                  Notifications and bulk mails will be sent from this outgoing server.
                                </span>
                              </div>

                              <div className="ea-switch-field">
                                <label
                                  className="ea-switch-label"
                                  htmlFor="detail_always_use_sender_address"
                                >
                                  Always use this email address as sender address
                                </label>
                                <EmailAccountSwitch
                                  id="detail_always_use_sender_address"
                                  name="always_use_sender_address"
                                  checked={formData.always_use_sender_address}
                                  disabled={!isEditing}
                                  onChange={(val) =>
                                    handleSwitchChange("always_use_sender_address", val)
                                  }
                                />
                              </div>

                              <div className="ea-switch-field">
                                <label
                                  className="ea-switch-label"
                                  htmlFor="detail_always_use_sender_name"
                                >
                                  Always use this name as sender name
                                </label>
                                <EmailAccountSwitch
                                  id="detail_always_use_sender_name"
                                  name="always_use_sender_name"
                                  checked={formData.always_use_sender_name}
                                  disabled={!isEditing}
                                  onChange={(val) =>
                                    handleSwitchChange("always_use_sender_name", val)
                                  }
                                />
                              </div>
                            </>
                          )}

                          <div className="ea-switch-field">
                            <label
                              className="ea-switch-label"
                              htmlFor="detail_send_unsubscribe_message"
                            >
                              Send unsubscribe message in email
                            </label>
                            <EmailAccountSwitch
                              id="detail_send_unsubscribe_message"
                              name="send_unsubscribe_message"
                              checked={formData.send_unsubscribe_message}
                              disabled={!isEditing}
                              onChange={(val) =>
                                handleSwitchChange("send_unsubscribe_message", val)
                              }
                            />
                          </div>

                          <div className="ea-switch-field">
                            <label className="ea-switch-label" htmlFor="detail_track_email_status">
                              Track Email Status
                            </label>
                            <EmailAccountSwitch
                              id="detail_track_email_status"
                              name="track_email_status"
                              checked={formData.track_email_status}
                              disabled={!isEditing}
                              onChange={(val) => handleSwitchChange("track_email_status", val)}
                            />
                            <span className="ea-helper-text">
                              Track if your email has been opened by the recipient.
                              <br />
                              Note: If you&apos;re sending to multiple recipients, even if 1 recipient
                              reads the email, it&apos;ll be considered &quot;Opened&quot;
                            </span>
                          </div>

                          <div className="ea-switch-field">
                            <label
                              className="ea-switch-label"
                              htmlFor="detail_disable_smtp_server_auth"
                            >
                              Disable SMTP server authentication
                            </label>
                            <EmailAccountSwitch
                              id="detail_disable_smtp_server_auth"
                              name="disable_smtp_server_auth"
                              checked={formData.disable_smtp_server_auth}
                              disabled={!isEditing}
                              onChange={(val) =>
                                handleSwitchChange("disable_smtp_server_auth", val)
                              }
                            />
                          </div>

                          <div className="ea-fg">
                            <label className="clp-label">Always BCC Address</label>
                            <input
                              type="text"
                              name="always_bcc_address"
                              className="clp-input"
                              value={formData.always_bcc_address}
                              onChange={handleChange}
                              disabled={!isEditing}
                            />
                            <span className="ea-helper-text">
                              Use this, for example, if all sent emails should also be sent to an
                              archive.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 06 SIGNATURE, AUTO REPLY & FOOTER */}
                <div className="ea-card" data-section="signature_footer">
                  <div className="ea-card-header" onClick={() => toggleCard("signature_footer")}>
                    <div className="ea-card-title-group">
                      <div className="clp-section-number-badge">06</div>
                      <h3 className="ea-card-title">Signature, Auto Reply &amp; Footer</h3>
                    </div>
                    {collapsedCards.signature_footer ? (
                      <ChevronRight size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </div>
                  {!collapsedCards.signature_footer && (
                    <div className="ea-card-body">
                      <div className="ea-collapsible-group">
                        <div className="ea-collapsible-sec">
                          <div
                            className="ea-collapsible-hdr"
                            onClick={() => toggleSection("signature")}
                          >
                            <span>Signature</span>
                            {expandedSections.signature ? (
                              <ChevronDown size={16} />
                            ) : (
                              <ChevronRight size={16} />
                            )}
                          </div>
                          {expandedSections.signature && (
                            <div className="ea-collapsible-body">
                              <div className="ea-switch-field" style={{ marginBottom: "14px" }}>
                                <label className="ea-switch-label" htmlFor="detail_add_signature">
                                  Add Signature
                                </label>
                                <EmailAccountSwitch
                                  id="detail_add_signature"
                                  name="add_signature"
                                  checked={formData.add_signature}
                                  disabled={!isEditing}
                                  onChange={(val) => handleSwitchChange("add_signature", val)}
                                />
                              </div>
                              {formData.add_signature && (
                                <div className="ea-fg">
                                  <label className="clp-label">Signature</label>
                                  <div className="ea-editor-wrap">
                                    <JoditEditor
                                      key={`sig-${isEditing}`}
                                      ref={editor}
                                      value={formData.signature}
                                      config={{ ...joditConfig, placeholder: "" }}
                                      tabIndex={1}
                                      onBlur={(newContent) =>
                                        isEditing &&
                                        setFormData((prev) => ({ ...prev, signature: newContent }))
                                      }
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="ea-collapsible-sec">
                          <div
                            className="ea-collapsible-hdr"
                            onClick={() => toggleSection("auto_reply")}
                          >
                            <span>Auto Reply</span>
                            {expandedSections.auto_reply ? (
                              <ChevronDown size={16} />
                            ) : (
                              <ChevronRight size={16} />
                            )}
                          </div>
                          {expandedSections.auto_reply && (
                            <div className="ea-collapsible-body">
                              <div className="ea-switch-field" style={{ marginBottom: "14px" }}>
                                <label className="ea-switch-label" htmlFor="detail_enable_auto_reply">
                                  Enable Auto Reply
                                </label>
                                <EmailAccountSwitch
                                  id="detail_enable_auto_reply"
                                  name="enable_auto_reply"
                                  checked={formData.enable_auto_reply}
                                  disabled={!isEditing}
                                  onChange={(val) => handleSwitchChange("enable_auto_reply", val)}
                                />
                              </div>
                              {formData.enable_auto_reply && (
                                <div className="ea-fg">
                                  <label className="clp-label">Auto Reply Message</label>
                                  <div className="ea-editor-wrap">
                                    <JoditEditor
                                      key={`auto-${isEditing}`}
                                      ref={editor}
                                      value={formData.auto_reply}
                                      config={{ ...joditConfig, placeholder: "" }}
                                      tabIndex={1}
                                      onBlur={(newContent) =>
                                        isEditing &&
                                        setFormData((prev) => ({ ...prev, auto_reply: newContent }))
                                      }
                                    />
                                  </div>
                                  <span className="ea-helper-text">
                                    ProTip: Add Reference:{" "}
                                    {"{{ reference_doctype }} {{ reference_name }}"} to send
                                    document reference
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="ea-collapsible-sec">
                          <div
                            className="ea-collapsible-hdr"
                            onClick={() => toggleSection("footer")}
                          >
                            <span>Footer</span>
                            {expandedSections.footer ? (
                              <ChevronDown size={16} />
                            ) : (
                              <ChevronRight size={16} />
                            )}
                          </div>
                          {expandedSections.footer && (
                            <div className="ea-collapsible-body">
                              <div className="ea-fg">
                                <label className="clp-label">Footer Content</label>
                                <div className="ea-editor-wrap">
                                  <JoditEditor
                                    key={`footer-${isEditing}`}
                                    ref={editor}
                                    value={formData.footer}
                                    config={joditConfig}
                                    tabIndex={1}
                                    onBlur={(newContent) =>
                                      isEditing &&
                                      setFormData((prev) => ({ ...prev, footer: newContent }))
                                    }
                                  />
                                </div>
                              </div>
                              <div className="ea-fg" style={{ marginTop: "14px" }}>
                                <label className="clp-label">Brand Logo</label>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                  <input
                                    ref={logoInputRef}
                                    type="file"
                                    accept="image/*"
                                    style={{ display: "none" }}
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) setAttachedLogoName(file.name);
                                    }}
                                  />
                                  <button
                                    type="button"
                                    className="clp-btn clp-btn-ghost"
                                    style={{ height: 34, padding: "0 14px" }}
                                    disabled={!isEditing}
                                    onClick={() => logoInputRef.current?.click()}
                                  >
                                    Attach
                                  </button>
                                  {attachedLogoName && (
                                    <span className="ea-helper-text">{attachedLogoName}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "Connections" && (
              <div className="ea-form-content">
                <div className="ea-card">
                  <div className="ea-card-body">
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                        gap: 12,
                      }}
                    >
                      {["Email Domain", "Communication", "Newsletter", "Notification"].map((conn) => (
                        <div
                          key={conn}
                          style={{
                            border: "1px solid var(--clp-border)",
                            borderRadius: 10,
                            padding: "12px 16px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            background: "var(--clp-card-subtle)",
                          }}
                        >
                          <span style={{ fontSize: "13px", fontWeight: 500 }}>{conn}</span>
                          <Plus size={16} style={{ color: "var(--clp-text-muted)" }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "Comments" && (
              <div className="ea-form-content">
                <div className="ea-card">
                  <div className="ea-card-body">
                    <textarea
                      className="clp-input"
                      rows={3}
                      placeholder="Write a comment..."
                      style={{ height: "auto", padding: "10px 12px" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "Activity" && (
              <div className="ea-form-content">
                <div className="ea-card">
                  <div className="ea-card-body">
                    <ActivityLog
                      doctype={DOCTYPE_LABEL}
                      docId={String(id)}
                      refreshKey={activityRefreshKey}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="ea-sidebar">
            <div className="ea-avatar-block">
              <div className="ea-avatar-circle">{initials}</div>
              <div className="ea-avatar-name">{displayTitle}</div>
            </div>

            <RecordSidebar
              doctype={DOCTYPE_LABEL}
              docId={id || "new"}
              assignedTo={assignedTo}
              onAssignedTo={setAssignedTo}
              ownerOptions={ownerOptions}
              tags={tags.join(", ")}
              onTagsChange={(newTags) =>
                setTags(
                  newTags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                )
              }
              pendingAttachments={pendingAttachments}
              onAddPendingAttachment={(file) => setPendingAttachments((prev) => [...prev, file])}
              onRemovePendingAttachment={() => { }}
              refreshTrigger={sidebarRefresh}
            />

            <div className="ea-activity-wrap">
              <ActivityLog
                doctype={DOCTYPE_LABEL}
                docId={String(id)}
                refreshKey={activityRefreshKey}
              />
            </div>
          </aside>
        </div>

        <footer className="ea-footer">
          <span>Edit fields directly and click Save to update this Email Account.</span>
        </footer>
      </div>

      {showIncomingWarning && (
        <div className="ea-modal-overlay">
          <div className="ea-modal-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 20px",
                borderBottom: "1px solid var(--clp-border)",
              }}
            >
              <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700 }}>Confirm</h3>
              <button
                type="button"
                onClick={() => {
                  setShowIncomingWarning(false);
                  setFormData((prev) => ({ ...prev, enable_incoming: false }));
                }}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "20px",
                  color: "var(--clp-text-muted)",
                }}
              >
                &times;
              </button>
            </div>
            <div
              style={{
                padding: "20px",
                color: "var(--clp-text-secondary)",
                fontSize: "13.5px",
                lineHeight: 1.5,
              }}
            >
              Enabling auto reply on an incoming email account will send automated replies to all
              the synchronized emails. Do you wish to continue?
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                padding: "12px 20px",
                borderTop: "1px solid var(--clp-border)",
                background: "var(--clp-card-subtle)",
              }}
            >
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                onClick={() => {
                  setShowIncomingWarning(false);
                  setFormData((prev) => ({ ...prev, enable_incoming: false }));
                }}
              >
                No
              </button>
              <button
                type="button"
                className="clp-btn clp-btn-primary"
                onClick={() => setShowIncomingWarning(false)}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}

      <CompanyCreateModal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        onSubmit={handleCompanyCreated}
        isEditing={false}
      />

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
        discoveredSections={discoveredSections}
        onSave={() => emailCustom?.refresh?.()}
        onSaveCustomization={() => emailCustom?.refresh?.()}
      />
    </>
  );
};

export default DetailEmailPage;
