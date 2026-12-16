import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ChevronRight,
  ChevronDown,
  MoreVertical,
  Plus,
  AlertCircle,
  Save,
  Settings,
  Trash2
} from 'lucide-react';
import { API_BASE_URL } from '../../config';
import RecordSidebar from '../common/RecordSidebar';
import ActivityLog from '../common/ActivityLog';
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { confirmAction } from "../../utils/crmConfirm";

const DOCTYPE_ID = "PurchaseTaxesandChargesTemplate";
const DOCTYPE_LABEL = "Purchase Taxes and Charges Template";

function PurchaseTaxSwitch({
  checked = false,
  onChange,
  activeText = "Active",
  inactiveText = "Inactive",
  disabled = false,
  name,
  id
}) {
  const isChecked = Boolean(checked);
  return (
    <div className="lead-switch-control-wrap" style={{ opacity: disabled ? 0.6 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
      <span
        className={`lead-switch-state-label ${isChecked ? 'is-active' : ''}`}
        onClick={() => !disabled && !isChecked && onChange?.(true)}
      >
        {activeText}
      </span>
      <label className="lead-switch-btn" title={isChecked ? activeText : inactiveText}>
        <input
          id={id}
          type="checkbox"
          className="lead-switch-input"
          name={name}
          checked={isChecked}
          onChange={e => onChange?.(e.target.checked)}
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
        className={`lead-switch-state-label ${!isChecked ? 'is-active' : ''}`}
        onClick={() => !disabled && isChecked && onChange?.(false)}
      >
        {inactiveText}
      </span>
    </div>
  );
}

const DetailPurchaseChargeTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const isEditing = true;

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('Details');
  const [collapsed, setCollapsed] = useState({ main: false, taxes: false });

  const [assignedTo, setAssignedTo] = useState("");
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [tags, setTags] = useState([]);
  const [pendingAttachments, setPendingAttachments] = useState([]);
  const [sidebarRefresh] = useState(0);
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);

  const [form, setForm] = useState({
    title: '',
    company: '',
    tax_category: '',
    is_default: false,
    disabled: false,
    is_inter_state: false
  });
  const [taxes, setTaxes] = useState([]);
  const [newTaxRow, setNewTaxRow] = useState({ type: '', account_head: '', tax_rate: 0, amount: 0, total: 0 });

  const templateCustom = useDocTypeCustomization(DOCTYPE_LABEL);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    fetch(`${API_BASE_URL}/users`, {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => {
        const rawUsers = data.users || data.data || (Array.isArray(data) ? data : []);
        setOwnerOptions(
          rawUsers.map((user) => ({
            email: user.email || user.name || user.id || "No Email",
            name:
              user.full_name ||
              [user.first_name, user.last_name].filter(Boolean).join(" ") ||
              user.first_name ||
              user.username ||
              "",
          }))
        );
      })
      .catch(() => { });
  }, []);

  const fetchTemplate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/purchase-taxes-templates/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = response.data;
      setTemplate(data);
      setForm({
        title: data.title || '',
        company: data.company || '',
        tax_category: data.tax_category || '',
        is_default: data.is_default || false,
        disabled: data.disabled || false,
        is_inter_state: data.is_inter_state || false
      });
      setTaxes(data.taxes || []);
    } catch (err) {
      console.error("Error fetching template:", err);
      setError(err.response?.data?.detail || "Failed to load template");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTemplate();
  }, [fetchTemplate]);

  const handleOpenCustomize = () => {
    setShowMoreMenu(false);
    try {
      const formEl = document.querySelector(".ptc-detail-main") || document.body;
      const discovered = discoverFormLayoutFromDOM(formEl, DOCTYPE_LABEL);
      if (discovered?.sections?.length) {
        setDiscoveredSections(discovered.sections);
      }
    } catch {
      // ignore DOM discovery fallback errors
    }
    setShowCustomizeModal(true);
  };

  const handleFormChange = (field, value) => {
    if (!isEditing) return;
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleTaxChange = (index, field, value) => {
    if (!isEditing) return;
    const updated = [...taxes];
    updated[index] = { ...updated[index], [field]: value };
    setTaxes(updated);
  };

  const addTaxRow = () => {
    if (!isEditing) return;
    if (newTaxRow.type && newTaxRow.account_head) {
      setTaxes([...taxes, { ...newTaxRow }]);
      setNewTaxRow({ type: '', account_head: '', tax_rate: 0, amount: 0, total: 0 });
    } else {
      window.alert("Please fill Type and Account Head before adding.", DOCTYPE_ID);
    }
  };

  const removeTaxRow = async (index) => {
    if (!isEditing) return;
    const confirmed = await confirmAction("Remove this tax row?", {
      title: "Confirm Deletion",
      doctype: DOCTYPE_ID,
      isDestructive: true,
    });
    if (confirmed) {
      const updated = taxes.filter((_, i) => i !== index);
      setTaxes(updated);
    }
  };

  const handleSave = async () => {
    setError(null);
    setSuccess('');

    if (!form.title?.trim()) {
      const msg = "Please fill in the required Title field.";
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        ...form,
        taxes
      };
      const response = await axios.put(`${API_BASE_URL}/purchase-taxes-templates/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTemplate(response.data);
      setActivityRefreshKey(k => k + 1);

      window.alert('Purchase Taxes and Charges Template Saved Successfully!', DOCTYPE_ID);
    } catch (err) {
      console.error("Save error:", err);
      const errMsg = err.response?.data?.detail || "Failed to save template";
      setError(errMsg);
      window.alert(errMsg, DOCTYPE_ID);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setShowMoreMenu(false);
    const confirmed = await confirmAction(
      "Are you sure you want to delete this template?",
      { title: "Confirm Deletion", doctype: DOCTYPE_ID, isDestructive: true }
    );
    if (!confirmed) {
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      await axios.delete(`${API_BASE_URL}/purchase-taxes-templates/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      sessionStorage.removeItem(`ptc_workflow_stage_${id}`);
      window.alert("Purchase Taxes and Charges Template Deleted Successfully!", DOCTYPE_ID);
      navigate('/purchase-taxes-templates');
    } catch (err) {
      console.error("Error deleting template:", err);
      const errMsg = err.response?.data?.detail || "Failed to delete template.";
      setError(errMsg);
      window.alert(errMsg, DOCTYPE_ID);
    }
  };

  const toggleSection = (key) => {
    setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = new Date() - new Date(dateStr);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days > 30) return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? 's' : ''} ago`;
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const mins = Math.floor(diff / (1000 * 60));
    if (mins > 0) return `${mins} minute${mins > 1 ? 's' : ''} ago`;
    return 'just now';
  };

  const initials = form.title ? form.title.substring(0, 2).toUpperCase() : 'PT';

  const css = `
    .ptc-detail-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }
    .ptc-detail-shell .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
    }
    .ptc-detail-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .ptc-detail-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }
    .ptc-body-wrap {
      display: flex;
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }
    .ptc-detail-main {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      background: var(--clp-bg);
    }
    .ptc-detail-main::-webkit-scrollbar { width: 6px; }
    .ptc-detail-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }
    .ptc-tabs-bar {
      background: var(--clp-card-bg);
      border-bottom: 1px solid var(--clp-border);
      padding: 0 24px;
      display: flex;
      gap: 6px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .ptc-tab {
      padding: 12px 16px;
      font-size: 13px;
      font-weight: 600;
      color: var(--clp-text-muted);
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      cursor: pointer;
      font-family: var(--clp-font-family);
    }
    .ptc-tab.active {
      color: var(--clp-primary);
      border-bottom-color: var(--clp-primary);
    }
    .ptc-form-content {
      padding: 20px 24px 32px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .ptc-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-shadow);
      overflow: hidden;
    }
    .ptc-card-header {
      padding: 13px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      background: var(--clp-card-subtle);
      border-bottom: 1px solid var(--clp-border-subtle);
    }
    .ptc-card-title-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ptc-card-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
    }
    .ptc-card-body {
      padding: 20px;
    }
    .ptc-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px 24px;
    }
    .ptc-fg {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .ptc-switch-group {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px 24px;
      align-items: start;
      padding-top: 6px;
    }
    .ptc-switch-row {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .lead-switch-control-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 4px;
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
      transition: background 0.2s ease;
    }
    .ptc-table-wrap {
      border: 1px solid var(--clp-border);
      border-radius: 10px;
      overflow-x: auto;
    }
    .ptc-tax-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    .ptc-tax-table th {
      background: var(--clp-card-subtle);
      padding: 10px 12px;
      text-align: left;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--clp-text-muted);
      border-bottom: 1px solid var(--clp-border);
    }
    .ptc-tax-table td {
      padding: 10px 12px;
      border-bottom: 1px solid var(--clp-border-subtle);
      vertical-align: middle;
    }
    .ptc-tax-table input, .ptc-tax-table select {
      width: 100%;
      height: 34px;
      padding: 0 10px;
      border: 1px solid var(--clp-border);
      border-radius: 8px;
      font-size: 13px;
      background: var(--clp-card-bg);
      color: var(--clp-text-primary);
    }
    .ptc-tax-table input:disabled, .ptc-tax-table select:disabled {
      background: var(--clp-card-subtle);
      color: var(--clp-text-muted);
      cursor: not-allowed;
    }
    .ptc-remove-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: var(--clp-text-muted);
      font-size: 16px;
      padding: 4px 6px;
    }
    .ptc-remove-btn:hover:not(:disabled) {
      color: #ef4444;
    }
    .ptc-remove-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .ptc-add-row-bar {
      margin-top: 16px;
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
    }
    .ptc-add-row-btn {
      height: 36px;
      padding: 0 16px;
      background: var(--clp-card-bg);
      border: 1.5px dashed var(--clp-border);
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--clp-text-secondary);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .ptc-add-row-btn:hover:not(:disabled) {
      border-color: var(--clp-primary);
      color: var(--clp-primary);
    }
    .ptc-add-row-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .ptc-sidebar {
      width: 300px;
      flex-shrink: 0;
      background: var(--clp-card-bg);
      border-left: 1px solid var(--clp-border);
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }
    .ptc-sidebar::-webkit-scrollbar { width: 5px; }
    .ptc-sidebar::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }
    .ptc-avatar-block {
      padding: 20px 18px;
      border-bottom: 1px solid var(--clp-border-subtle);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .ptc-avatar-circle {
      width: 68px;
      height: 68px;
      border-radius: 16px;
      background: var(--clp-primary);
      color: #fff;
      font-size: 24px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ptc-avatar-name {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
      text-align: center;
    }
    .ptc-activity-wrap {
      padding: 0 16px 20px;
      border-top: 1px solid var(--clp-border-subtle);
    }
    .ptc-footer {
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
    @media (max-width: 960px) {
      .ptc-body-wrap { flex-direction: column; overflow-y: auto; }
      .ptc-sidebar { width: 100%; border-left: none; border-top: 1px solid var(--clp-border); }
      .ptc-two-col { grid-template-columns: 1fr; }
      .ptc-switch-group { grid-template-columns: 1fr; }
    }
  `;

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="clp-page clp-page--detail ptc-detail-shell" data-doctype={DOCTYPE_ID}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--clp-text-muted)' }}>
            Loading template...
          </div>
        </div>
      </>
    );
  }

  if (error && !template) {
    return (
      <>
        <style>{css}</style>
        <div className="clp-page clp-page--detail ptc-detail-shell" data-doctype={DOCTYPE_ID}>
          <div style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ color: '#c5221f', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <AlertCircle size={16} /> {error}
            </p>
            <div>
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={fetchTemplate}
                style={{ marginTop: 16 }}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>Retry</span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail ptc-detail-shell" data-native-customize-form="true" data-doctype={DOCTYPE_ID}>
        {/* Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate('/purchase-taxes-templates')}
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
                <h1 className="clp-lead-name" title={form.title || "Purchase Tax Template"}>
                  {form.title || "Purchase Tax Template"}
                </h1>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: 'relative' }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu(prev => !prev)}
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
                    style={{ color: '#ef4444' }}
                    onClick={handleDelete}
                  >
                    <Trash2 size={14} />
                    <span>Delete Template</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={saving}
              title="Save Template"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Save size={13} strokeWidth={2.5} />
                    {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* Body + Right Sidebar */}
        <div className="ptc-body-wrap">
          <div className="ptc-detail-main">
            <div className="ptc-tabs-bar">
              {['Details', 'Connections', 'Comments', 'Activity'].map(tab => (
                <button
                  type="button"
                  key={tab}
                  className={`ptc-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {(error || success) && (
              <div
                className={error ? "clp-alert clp-alert-error" : "clp-alert clp-alert-success"}
                style={{ margin: '16px 24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>{error || success}</span>
                <button
                  type="button"
                  onClick={() => { setError(null); setSuccess(''); }}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            )}

            {activeTab === 'Details' && (
              <div className="ptc-form-content">
                {/* Section 1: Template Information */}
                <div className="ptc-card" data-section="template_information">
                  <div className="ptc-card-header" onClick={() => toggleSection('main')}>
                    <div className="ptc-card-title-group">
                      <div className="clp-section-number-badge">01</div>
                      <span className="ptc-card-title">Template Information</span>
                    </div>
                    <span>{collapsed.main ? <ChevronRight size={16} /> : <ChevronDown size={16} />}</span>
                  </div>
                  {!collapsed.main && (
                    <div className="ptc-card-body">
                      <div className="ptc-two-col">
                        <div className="ptc-fg">
                          <label className="clp-label">Title <span className="clp-required-star">*</span></label>
                          <input
                            className="clp-input"
                            value={form.title}
                            onChange={e => handleFormChange('title', e.target.value)}
                            disabled={!isEditing}
                            placeholder="e.g., Standard VAT"
                          />
                        </div>
                        <div className="ptc-fg">
                          <label className="clp-label">Company</label>
                          <input
                            className="clp-input"
                            value={form.company}
                            onChange={e => handleFormChange('company', e.target.value)}
                            disabled={!isEditing}
                          />
                        </div>
                        <div className="ptc-fg">
                          <label className="clp-label">Tax Category</label>
                          <input
                            className="clp-input"
                            value={form.tax_category}
                            onChange={e => handleFormChange('tax_category', e.target.value)}
                            disabled={!isEditing}
                            placeholder="e.g., Goods"
                          />
                        </div>
                        <div className="ptc-switch-group">
                          <div className="ptc-switch-row">
                            <label className="clp-label" htmlFor="detailDefaultCheck">Default Template</label>
                            <PurchaseTaxSwitch
                              id="detailDefaultCheck"
                              name="is_default"
                              checked={form.is_default}
                              onChange={(val) => handleFormChange('is_default', val)}
                              disabled={!isEditing}
                            />
                          </div>
                          <div className="ptc-switch-row">
                            <label className="clp-label" htmlFor="detailDisabledCheck">Disabled</label>
                            <PurchaseTaxSwitch
                              id="detailDisabledCheck"
                              name="disabled"
                              checked={form.disabled}
                              onChange={(val) => handleFormChange('disabled', val)}
                              disabled={!isEditing}
                            />
                          </div>
                          <div className="ptc-switch-row">
                            <label className="clp-label" htmlFor="detailInterStateCheck">Is Inter State</label>
                            <PurchaseTaxSwitch
                              id="detailInterStateCheck"
                              name="is_inter_state"
                              checked={form.is_inter_state}
                              onChange={(val) => handleFormChange('is_inter_state', val)}
                              disabled={!isEditing}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 2: Taxes Table */}
                <div className="ptc-card" data-section="purchase_taxes_and_charges">
                  <div className="ptc-card-header" onClick={() => toggleSection('taxes')}>
                    <div className="ptc-card-title-group">
                      <div className="clp-section-number-badge">02</div>
                      <span className="ptc-card-title">Purchase Taxes and Charges</span>
                    </div>
                    <span>{collapsed.taxes ? <ChevronRight size={16} /> : <ChevronDown size={16} />}</span>
                  </div>
                  {!collapsed.taxes && (
                    <div className="ptc-card-body">
                      <div className="ptc-table-wrap">
                        <table className="ptc-tax-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Type *</th>
                              <th>Account Head *</th>
                              <th style={{ textAlign: 'right' }}>Tax Rate (%)</th>
                              <th style={{ textAlign: 'right' }}>Amount</th>
                              <th style={{ textAlign: 'right' }}>Total</th>
                              <th style={{ textAlign: 'center' }}>✕</th>
                            </tr>
                          </thead>
                          <tbody>
                            {taxes.map((tax, idx) => (
                              <tr key={idx}>
                                <td>{idx + 1}</td>
                                <td>
                                  <select
                                    value={tax.type}
                                    onChange={e => handleTaxChange(idx, 'type', e.target.value)}
                                    disabled={!isEditing}
                                  >
                                    <option value="">Select...</option>
                                    <option value="Actual">Actual</option>
                                    <option value="On Net Total">On Net Total</option>
                                  </select>
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    value={tax.account_head}
                                    onChange={e => handleTaxChange(idx, 'account_head', e.target.value)}
                                    disabled={!isEditing}
                                    placeholder="e.g., CGST"
                                  />
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                  <input
                                    type="number"
                                    value={tax.tax_rate}
                                    onChange={e => handleTaxChange(idx, 'tax_rate', parseFloat(e.target.value) || 0)}
                                    disabled={!isEditing}
                                    step="any"
                                    style={{ textAlign: 'right' }}
                                  />
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                  <input
                                    type="number"
                                    value={tax.amount}
                                    onChange={e => handleTaxChange(idx, 'amount', parseFloat(e.target.value) || 0)}
                                    disabled={!isEditing}
                                    step="any"
                                    style={{ textAlign: 'right' }}
                                  />
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                  <input
                                    type="number"
                                    value={tax.total}
                                    onChange={e => handleTaxChange(idx, 'total', parseFloat(e.target.value) || 0)}
                                    disabled={!isEditing}
                                    step="any"
                                    style={{ textAlign: 'right' }}
                                  />
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <button
                                    type="button"
                                    className="ptc-remove-btn"
                                    onClick={() => removeTaxRow(idx)}
                                    disabled={!isEditing}
                                  >
                                    ✕
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="ptc-add-row-bar">
                        <div style={{ minWidth: 120 }}>
                          <input
                            placeholder="Type"
                            value={newTaxRow.type}
                            onChange={e => setNewTaxRow({ ...newTaxRow, type: e.target.value })}
                            disabled={!isEditing}
                            className="clp-input"
                            style={{ height: 36 }}
                          />
                        </div>
                        <div style={{ minWidth: 150 }}>
                          <input
                            placeholder="Account Head"
                            value={newTaxRow.account_head}
                            onChange={e => setNewTaxRow({ ...newTaxRow, account_head: e.target.value })}
                            disabled={!isEditing}
                            className="clp-input"
                            style={{ height: 36 }}
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            placeholder="Tax Rate"
                            value={newTaxRow.tax_rate}
                            onChange={e => setNewTaxRow({ ...newTaxRow, tax_rate: parseFloat(e.target.value) || 0 })}
                            disabled={!isEditing}
                            className="clp-input"
                            style={{ width: 96, height: 36 }}
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            placeholder="Amount"
                            value={newTaxRow.amount}
                            onChange={e => setNewTaxRow({ ...newTaxRow, amount: parseFloat(e.target.value) || 0 })}
                            disabled={!isEditing}
                            className="clp-input"
                            style={{ width: 96, height: 36 }}
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            placeholder="Total"
                            value={newTaxRow.total}
                            onChange={e => setNewTaxRow({ ...newTaxRow, total: parseFloat(e.target.value) || 0 })}
                            disabled={!isEditing}
                            className="clp-input"
                            style={{ width: 96, height: 36 }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={addTaxRow}
                          disabled={!isEditing}
                          className="ptc-add-row-btn"
                        >
                          <Plus size={14} /> Add Row
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'Connections' && (
              <div className="ptc-form-content">
                <div className="ptc-card">
                  <div className="ptc-card-body">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 12 }}>
                      {['Sales Invoice', 'Quotation', 'Delivery Note', 'POS Profile', 'Subscription', 'Tax Rule'].map(conn => (
                        <div
                          key={conn}
                          style={{
                            border: '1px solid var(--clp-border)',
                            borderRadius: 10,
                            padding: '12px 16px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: 'var(--clp-card-subtle)'
                          }}
                        >
                          <span style={{ fontSize: '13px', fontWeight: 500 }}>{conn}</span>
                          <Plus size={16} style={{ color: 'var(--clp-text-muted)', cursor: 'pointer' }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Comments' && (
              <div className="ptc-form-content">
                <div className="ptc-card">
                  <div className="ptc-card-body">
                    <textarea
                      className="clp-input"
                      rows={3}
                      placeholder="Write a comment..."
                      style={{ height: 'auto', padding: '10px 12px', marginBottom: 12 }}
                    />
                    <button type="button" className="primary-btn-3d clp-save-btn-compact">
                      <div className="button-outer">
                        <div className="button-inner">
                          <span>Post Comment</span>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Activity' && (
              <div className="ptc-form-content">
                <div className="ptc-card">
                  <div className="ptc-card-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--clp-card-subtle)', border: '1px solid var(--clp-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>A</div>
                        <div style={{ fontSize: 13 }}>
                          <strong>{localStorage.getItem('user_email') || 'Unknown User'}</strong> created this template{' '}
                          <span style={{ color: 'var(--clp-text-muted)', fontSize: 12 }}>{timeAgo(template?.created_at)}</span>
                        </div>
                      </div>
                      {template?.updated_at && template?.updated_at !== template?.created_at && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--clp-card-subtle)', border: '1px solid var(--clp-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>U</div>
                          <div style={{ fontSize: 13 }}>
                            <strong>{localStorage.getItem('user_email') || 'Unknown User'}</strong> updated this template{' '}
                            <span style={{ color: 'var(--clp-text-muted)', fontSize: 12 }}>{timeAgo(template?.updated_at)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="ptc-sidebar">
            <RecordSidebar
              doctype={DOCTYPE_LABEL}
              docId={id || "new"}
              assignedTo={assignedTo}
              onAssignedTo={setAssignedTo}
              ownerOptions={ownerOptions}
              tags={tags.join(", ")}
              onTagsChange={(newTags) => setTags(newTags.split(",").map(t => t.trim()).filter(Boolean))}
              pendingAttachments={pendingAttachments}
              onAddPendingAttachment={(file) => setPendingAttachments(prev => [...prev, file])}
              onRemovePendingAttachment={() => { }}
              refreshTrigger={sidebarRefresh}
            />

            <div className="ptc-activity-wrap">
              <ActivityLog
                doctype={DOCTYPE_LABEL}
                docId={String(id)}
                refreshKey={activityRefreshKey}
                createdAt={template?.created_at}
              />
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="ptc-footer">
          <span>Edit fields directly and click Save to update this template.</span>
        </footer>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
        discoveredSections={discoveredSections}
        onSave={() => templateCustom?.refresh?.()}
        onSaveCustomization={() => templateCustom?.refresh?.()}
      />
    </>
  );
};

export default DetailPurchaseChargeTemplate;
