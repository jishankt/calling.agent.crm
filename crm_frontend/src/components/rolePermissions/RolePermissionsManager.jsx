import "../../styles/clp-theme.css";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Shield,
  Search,
  Plus,
  Trash2,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  X,
  ChevronDown,
  ChevronRight,
  Info,
  Lock,
  Save,
  RotateCcw,
  Sliders,
  Filter,
  FileCode,
  Building2,
  MoreHorizontal,
  PanelRight,
  Users
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";

const css = `
  .rpm-container {
    padding: 20px 24px;
    max-width: 1600px;
    margin: 0 auto;
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    min-height: calc(100vh - 64px);
  }

  /* Header Bar (Matching Brand / User Permission / Dashboard Chart) */
  .rpm-header {
    background: transparent;
    border: none;
    border-radius: 6px !important;
    padding: 0 0 6px 0;
    margin-bottom: 14px;
    box-shadow: none;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 16px;
    transition: all 0.2s ease;
  }

  .rpm-title-area {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .rpm-title-icon {
    width: 40px;
    height: 40px;
    border-radius: 6px !important;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #2563eb;
  }

  .rpm-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    margin: 0;
    letter-spacing: -0.02em;
    color: var(--clp-text-primary, #0f172a);
    line-height: 1.2;
  }

  .rpm-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
    margin-top: 2px;
  }

  .rpm-container .rpm-toolbar,
  .rpm-container .rpm-table-card,
  .rpm-container .rpm-banner,
  .rpm-container .rpm-modal,
  .rpm-container .rpm-btn,
  .rpm-container .rpm-select,
  .rpm-container .rpm-input,
  .rpm-container .rpm-badge,
  .rpm-container .rpm-icon-btn,
  .rpm-container .rpm-checkbox-box,
  .rpm-container .rpm-expand-btn {
    border-radius: 6px !important;
  }

  .rpm-container .clp-switch-track,
  .rpm-modal .clp-switch-track {
    border-radius: 6px !important;
  }

  .rpm-container .clp-switch-thumb,
  .rpm-modal .clp-switch-thumb {
    border-radius: 4px !important;
  }

  .rpm-container .rpm-toolbar,
  .rpm-container .rpm-table-card,
  .rpm-container .rpm-modal {
    background: var(--clp-card-bg, #ffffff);
    border-color: var(--clp-border, #e2e8f0);
  }

  .rpm-container .rpm-title {
    color: var(--clp-text-primary, #0f172a);
  }

  .rpm-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
    flex-wrap: wrap;
  }

  .rpm-rect-control {
    height: 30px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px !important;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-primary, #334155);
    cursor: pointer;
    outline: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }

  .rpm-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }

  .rpm-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }

  .rpm-container .primary-btn-3d,
  .rpm-container .primary-btn-3d .button-outer,
  .rpm-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }

  .rpm-kanban-board {
    display: grid;
    grid-template-columns: repeat(3, minmax(260px, 1fr));
    gap: 16px;
    padding: 16px;
    align-items: start;
  }

  @media (max-width: 960px) {
    .rpm-kanban-board {
      grid-template-columns: 1fr;
    }
  }

  .rpm-kanban-column {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .rpm-kanban-header {
    padding: 12px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 700;
  }

  .rpm-kanban-count {
    padding: 2px 8px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #cbd5e1);
    font-size: 11px;
    font-weight: 700;
  }

  .rpm-kanban-cards {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .rpm-kanban-card {
    padding: 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
  }

  .rpm-subtitle {
    font-size: 13.5px;
    color: #94a3b8;
    margin-top: 4px;
  }

  /* Actions Toolbar */
  .rpm-toolbar {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 14px;
    padding: 16px 20px;
    margin-bottom: 24px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  html[data-theme="light"] .rpm-toolbar {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }

  .rpm-selectors-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 14px;
    flex: 1;
    min-width: 300px;
  }

  .rpm-field-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .rpm-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #94a3b8;
  }

  .rpm-select {
    height: 40px;
    padding: 0 14px;
    background: #1f2937;
    border: 1px solid #374151;
    border-radius: 9px;
    color: #f1f5f9;
    font-size: 14px;
    font-weight: 500;
    outline: none;
    min-width: 220px;
    transition: all 0.2s;
  }

  .rpm-select:focus {
    border-color: #a855f7;
    box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.2);
  }

  html[data-theme="light"] .rpm-select {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #0f172a;
  }

  html[data-theme="light"] .rpm-select:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2);
  }

  .rpm-buttons-group {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .rpm-btn {
    height: 40px;
    padding: 0 16px;
    border-radius: 9px;
    font-size: 13.5px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
  }

  .rpm-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .rpm-btn-primary {
    background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(168, 85, 247, 0.3);
  }

  .rpm-btn-primary:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 18px rgba(168, 85, 247, 0.45);
  }

  .rpm-btn-secondary {
    background: #1f2937;
    border: 1px solid #374151;
    color: #e2e8f0;
  }

  .rpm-btn-secondary:hover:not(:disabled) {
    background: #374151;
    color: #ffffff;
  }

  html[data-theme="light"] .rpm-btn-secondary {
    background: #f1f5f9;
    border-color: #cbd5e1;
    color: #334155;
  }

  html[data-theme="light"] .rpm-btn-secondary:hover:not(:disabled) {
    background: #e2e8f0;
    color: #0f172a;
  }

  .rpm-btn-save {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  }

  .rpm-btn-save:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 18px rgba(16, 185, 129, 0.45);
  }

  .rpm-btn-danger {
    background: #ef4444;
    color: #ffffff;
  }

  .rpm-btn-danger:hover:not(:disabled) {
    background: #dc2626;
  }

  /* Info / Alert Banners */
  .rpm-banner {
    padding: 12px 18px;
    border-radius: 12px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 13.5px;
    animation: fadeIn 0.2s ease-out;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .rpm-banner-warning {
    background: rgba(245, 158, 11, 0.12);
    border: 1px solid rgba(245, 158, 11, 0.3);
    color: #fbbf24;
  }

  .rpm-banner-success {
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #34d399;
  }

  .rpm-banner-error {
    background: rgba(239, 68, 68, 0.12);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #f87171;
  }

  .rpm-banner-info {
    background: rgba(99, 102, 241, 0.1);
    border: 1px solid rgba(99, 102, 241, 0.25);
    color: #a5b4fc;
  }

  html[data-theme="light"] .rpm-banner-info {
    background: #eff6ff;
    border-color: #bfdbfe;
    color: #1d4ed8;
  }

  /* Matrix Card & Table */
  .rpm-matrix-card {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }

  html[data-theme="light"] .rpm-matrix-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  }

  .rpm-table-wrapper {
    overflow-x: auto;
    width: 100%;
    -webkit-overflow-scrolling: touch;
  }

  .rpm-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13.5px;
    text-align: left;
    min-width: 1100px;
  }

  .rpm-table th {
    background: #1a2234;
    padding: 14px 16px;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #cbd5e1;
    border-bottom: 1px solid #2d3748;
    white-space: nowrap;
    user-select: none;
  }

  html[data-theme="light"] .rpm-table th {
    background: #f8fafc;
    color: #475569;
    border-bottom: 1px solid #e2e8f0;
  }

  .rpm-table th.col-center, .rpm-table td.col-center {
    text-align: center;
  }

  .rpm-table th.col-unsupported {
    background: #141b2b;
    color: #64748b;
    opacity: 0.8;
  }

  html[data-theme="light"] .rpm-table th.col-unsupported {
    background: #f1f5f9;
    color: #94a3b8;
  }

  .rpm-table tbody tr {
    border-bottom: 1px solid #1f2937;
    transition: background 0.15s ease;
  }

  html[data-theme="light"] .rpm-table tbody tr {
    border-bottom: 1px solid #f1f5f9;
  }

  .rpm-table tbody tr:hover {
    background: rgba(168, 85, 247, 0.04);
  }

  html[data-theme="light"] .rpm-table tbody tr:hover {
    background: #f8fafc;
  }

  .rpm-table tbody tr.row-dirty {
    background: rgba(245, 158, 11, 0.06);
  }

  .rpm-table tbody tr.row-dirty:hover {
    background: rgba(245, 158, 11, 0.1);
  }

  .rpm-table td {
    padding: 12px 16px;
    vertical-align: middle;
  }

  /* Role Badge */
  .rpm-role-name {
    font-weight: 600;
    color: #f8fafc;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  html[data-theme="light"] .rpm-role-name {
    color: #0f172a;
  }

  .rpm-badge {
    padding: 3px 8px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
  }

  .rpm-badge-level {
    background: #1e293b;
    color: #94a3b8;
    border: 1px solid #334155;
  }

  html[data-theme="light"] .rpm-badge-level {
    background: #f1f5f9;
    color: #64748b;
    border-color: #cbd5e1;
  }

  .rpm-badge-dirty {
    background: #fef3c7;
    color: #92400e;
    font-size: 10px;
    margin-left: 6px;
  }

  /* Custom Checkbox Styling */
  .rpm-checkbox-wrapper {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
  }

  .rpm-checkbox {
    width: 18px;
    height: 18px;
    border-radius: 5px;
    border: 2px solid #4b5563;
    background: #1f2937;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
    color: transparent;
  }

  html[data-theme="light"] .rpm-checkbox {
    background: #ffffff;
    border-color: #94a3b8;
  }

  .rpm-checkbox.checked {
    background: #a855f7;
    border-color: #a855f7;
    color: #ffffff;
  }

  html[data-theme="light"] .rpm-checkbox.checked {
    background: #2563eb;
    border-color: #2563eb;
  }

  .rpm-checkbox:hover {
    border-color: #a855f7;
  }

  html[data-theme="light"] .rpm-checkbox:hover {
    border-color: #2563eb;
  }

  .rpm-checkbox.disabled {
    opacity: 0.35;
    cursor: not-allowed;
    background: #1e293b;
    border-color: #334155;
  }

  html[data-theme="light"] .rpm-checkbox.disabled {
    background: #f1f5f9;
    border-color: #cbd5e1;
  }

  /* Granular Owner Drawer */
  .rpm-drawer-row {
    background: #0d131f !important;
  }

  html[data-theme="light"] .rpm-drawer-row {
    background: #f8fafc !important;
  }

  .rpm-drawer-content {
    padding: 16px 20px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 24px;
    border-top: 1px dashed #1f2937;
  }

  html[data-theme="light"] .rpm-drawer-content {
    border-top-color: #e2e8f0;
  }

  .rpm-drawer-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #cbd5e1;
  }

  html[data-theme="light"] .rpm-drawer-item {
    color: #334155;
  }

  /* Modal */
  .rpm-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1200;
    padding: 20px;
    animation: fadeIn 0.2s ease-out;
  }

  .rpm-modal {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 16px;
    width: 100%;
    max-width: 520px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    padding: 24px 28px;
    color: #f1f5f9;
  }

  html[data-theme="light"] .rpm-modal {
    background: #ffffff;
    border-color: #e2e8f0;
    color: #0f172a;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  }

  .rpm-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .rpm-modal-title {
    font-size: 18px;
    font-weight: 700;
    margin: 0;
  }

  .rpm-modal-body {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 24px;
  }

  .rpm-modal-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
  }

  /* Empty State */
  .rpm-empty-state {
    padding: 60px 24px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }

  .rpm-empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    background: #1f2937;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #94a3b8;
  }

  html[data-theme="light"] .rpm-empty-icon {
    background: #f1f5f9;
    color: #64748b;
  }

  /* Spin animation */
  .spin {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

export default function RolePermissionsManager() {
  const navigate = useNavigate();
  const location = useLocation();

  // State
  const [doctypes, setDoctypes] = useState([]);
  const [selectedDoctype, setSelectedDoctype] = useState("");
  const [availableRoles, setAvailableRoles] = useState([]);
  const [roleMasterList, setRoleMasterList] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  
  // Rules loaded from server vs pending edits
  const [serverRules, setServerRules] = useState([]);
  const [rules, setRules] = useState([]);
  const [deletedRuleIds, setDeletedRuleIds] = useState([]);
  
  const [loadingDoctypes, setLoadingDoctypes] = useState(true);
  const [loadingRules, setLoadingRules] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [expandedRows, setExpandedRows] = useState({});
  const [showExtendedColumns, setShowExtendedColumns] = useState(false);
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRuleRole, setNewRuleRole] = useState("");
  const [newRuleInitialFlags, setNewRuleInitialFlags] = useState({
    can_read: true,
    can_write: false,
    can_create: false,
    can_delete: false,
    can_submit: false,
    can_cancel: false,
    only_if_creator: false,
  });

  const [confirmDeleteRule, setConfirmDeleteRule] = useState(null);
  const [confirmPendingSwitch, setConfirmPendingSwitch] = useState(null);

  // Status banners
  const [successMessage, setSuccessMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  // Get token helper
  const getAuthToken = () => localStorage.getItem("token") || localStorage.getItem("access_token");

  // Determine if active user is Super Admin
  const isSuperAdmin = useMemo(() => {
    try {
      const token = getAuthToken();
      if (!token) return false;
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role === "super_admin" || payload.role === "superadmin";
    } catch (e) {
      return false;
    }
  }, []);

  // Tenant companies list and active selection (Super Admin only)
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [loadingCompanies, setLoadingCompanies] = useState(false);

  // Fetch authorized companies list for Super Admin
  const fetchCompanies = async () => {
    setLoadingCompanies(true);
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data?.data || []);
        setCompanies(list);
        const urlParams = new URLSearchParams(location.search);
        const cid = urlParams.get("company_id");
        if (cid && list.some(c => c.id === cid)) {
          setSelectedCompanyId(cid);
        }
      }
    } catch (err) {
      // console.error("Failed to load companies:", err);
    } finally {
      setLoadingCompanies(false);
    }
  };

  // Initial load: Super Admin loads companies; Tenant Admin loads tenant doctypes directly
  useEffect(() => {
    if (isSuperAdmin) {
      fetchCompanies();
    } else {
      fetchDoctypes();
      fetchRolesMaster();
    }
  }, [isSuperAdmin]);

  // When Super Admin switches company: reload DocTypes and Role Master
  useEffect(() => {
    if (isSuperAdmin) {
      if (selectedCompanyId) {
        fetchDoctypes(selectedCompanyId);
        fetchRolesMaster(selectedCompanyId);
      } else {
        setDoctypes([]);
        setSelectedDoctype("");
        setRules([]);
        setServerRules([]);
        setRoleMasterList([]);
        setAvailableRoles([]);
      }
    }
  }, [selectedCompanyId, isSuperAdmin]);

  const fetchRolesMaster = async (companyId = selectedCompanyId) => {
    try {
      const token = getAuthToken();
      const compParam = companyId ? `?company_id=${encodeURIComponent(companyId)}` : "";
      const res = await fetch(`${API_BASE_URL}/role-master/${compParam}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data?.data || data?.items || []);
        const names = list.map(r => (typeof r === "string" ? r : r.role_name)).filter(Boolean);
        const sorted = Array.from(new Set(names)).sort((a, b) => a.localeCompare(b));
        setRoleMasterList(sorted);
        if (sorted.length > 0) {
          setAvailableRoles(sorted);
        }
      }
    } catch (err) {
      // console.error("Failed to load roles from role-master:", err);
    }
  };

  const fetchDoctypes = async (companyId = selectedCompanyId) => {
    setLoadingDoctypes(true);
    try {
      const token = getAuthToken();
      const compParam = companyId ? `?company_id=${encodeURIComponent(companyId)}` : "";
      // Dynamically source DocTypes from /api/doctypes/
      const res = await fetch(`${API_BASE_URL}/doctypes/${compParam}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let dts = [];
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          dts = data.map(d => (typeof d === "string" ? d : d.name || d.label)).filter(Boolean);
        } else if (data?.doctypes && Array.isArray(data.doctypes)) {
          dts = data.doctypes.map(d => (typeof d === "string" ? d : d.name || d.label)).filter(Boolean);
        }
      }

      // Merge with /api/role-permissions/doctypes to include any doctypes with active permissions
      try {
        const rpRes = await fetch(`${API_BASE_URL}/role-permissions/doctypes${compParam}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (rpRes.ok) {
          const rpData = await rpRes.json();
          if (rpData?.doctypes && Array.isArray(rpData.doctypes)) {
            dts = [...dts, ...rpData.doctypes];
          }
        }
      } catch (e) {
        // Fallback gracefully
      }

      const seen = new Map();
      for (const dt of dts) {
        if (!dt) continue;
        const norm = String(dt).toLowerCase().replace(/[\s_\-]+/g, "");
        if (!seen.has(norm) || dt.includes(" ") || dt.includes("-")) {
          seen.set(norm, dt);
        }
      }
      const sorted = Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
      setDoctypes(sorted);
      
      // Pick first doctype or from URL query
      const urlParams = new URLSearchParams(location.search);
      const queryDt = urlParams.get("doctype");
      if (queryDt && sorted.some(d => d.toLowerCase() === queryDt.toLowerCase())) {
        setSelectedDoctype(sorted.find(d => d.toLowerCase() === queryDt.toLowerCase()));
      } else if (sorted.length > 0) {
        const defaultDt = sorted.find(d => d.toLowerCase() === "customer") || sorted.find(d => d.toLowerCase() === "lead") || sorted[0];
        setSelectedDoctype(defaultDt);
      }
    } catch (err) {
      // console.error("Failed to load doctypes:", err);
      setErrorMessage("Failed to load DocTypes list from server.");
    } finally {
      setLoadingDoctypes(false);
    }
  };

  // Fetch rules when selectedDoctype or selectedCompanyId changes
  useEffect(() => {
    if (selectedDoctype) {
      if (!isSuperAdmin || selectedCompanyId) {
        fetchRulesForDoctype(selectedDoctype, selectedCompanyId);
      }
    }
  }, [selectedDoctype, selectedCompanyId, isSuperAdmin]);

  const fetchRulesForDoctype = async (doctype, companyId = selectedCompanyId) => {
    if (!doctype) return;
    setLoadingRules(true);
    setErrorMessage(null);
    try {
      const token = getAuthToken();
      let url = `${API_BASE_URL}/role-permissions?doctype=${encodeURIComponent(doctype)}`;
      if (companyId) {
        url += `&company_id=${encodeURIComponent(companyId)}`;
      }
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const loadedRules = data.rules || [];
        setServerRules(JSON.parse(JSON.stringify(loadedRules)));
        setRules(JSON.parse(JSON.stringify(loadedRules)));
        // If roleMasterList is not populated yet, use data.all_roles as fallback
        if (data.all_roles && data.all_roles.length > 0) {
          setAvailableRoles(prev => (prev.length > 0 ? prev : data.all_roles));
          setRoleMasterList(prev => (prev.length > 0 ? prev : data.all_roles));
        }
        setDeletedRuleIds([]);
      } else {
        const errData = await res.json().catch(() => ({}));
        setErrorMessage(errData.detail || "Failed to load rules for selected DocType.");
      }
    } catch (err) {
      // console.error("Error fetching rules:", err);
      setErrorMessage("Network error while loading permissions.");
    } finally {
      setLoadingRules(false);
    }
  };

  // Check for unsaved changes
  const hasUnsavedChanges = useMemo(() => {
    if (deletedRuleIds.length > 0) return true;
    if (rules.length !== serverRules.length) return true;
    return JSON.stringify(rules) !== JSON.stringify(serverRules);
  }, [rules, serverRules, deletedRuleIds]);

  // Handle switching doctype safely with unsaved check
  const handleSelectDoctype = (newDt) => {
    if (newDt === selectedDoctype) return;
    if (hasUnsavedChanges) {
      setConfirmPendingSwitch(newDt);
    } else {
      setSelectedDoctype(newDt);
    }
  };

  // Toggle a core permission flag
  const toggleFlag = (ruleId, flag) => {
    setRules(prev => prev.map(r => {
      if (r.id !== ruleId) return r;
      const newVal = !r[flag];
      const updated = { ...r, [flag]: newVal };

      // If flag is only_if_creator, sync with owner restrictions
      if (flag === "only_if_creator") {
        updated.read_if_owner = newVal;
        updated.write_if_owner = newVal;
        updated.delete_if_owner = newVal;
        updated.submit_if_owner = newVal;
        updated.cancel_if_owner = newVal;
      }
      return updated;
    }));
  };

  // Toggle granular owner flag in drawer
  const toggleGranularOwnerFlag = (ruleId, flag) => {
    setRules(prev => prev.map(r => {
      if (r.id !== ruleId) return r;
      const updated = { ...r, [flag]: !r[flag] };
      // Sync only_if_creator: true if any of the core operations has owner constraint
      updated.only_if_creator = Boolean(updated.read_if_owner || updated.write_if_owner || updated.delete_if_owner);
      return updated;
    }));
  };

  // Add rule
  const handleAddRule = () => {
    if (!newRuleRole) return;
    const isOwner = Boolean(newRuleInitialFlags.only_if_creator);
    const tempId = -Date.now(); // temporary negative ID for pending local addition
    const newRule = {
      id: tempId,
      role_name: newRuleRole,
      doctype: selectedDoctype,
      permlevel: 0,
      can_read: Boolean(newRuleInitialFlags.can_read),
      can_write: Boolean(newRuleInitialFlags.can_write),
      can_create: Boolean(newRuleInitialFlags.can_create),
      can_delete: Boolean(newRuleInitialFlags.can_delete),
      can_submit: Boolean(newRuleInitialFlags.can_submit),
      can_cancel: Boolean(newRuleInitialFlags.can_cancel),
      only_if_creator: isOwner,
      read_if_owner: isOwner,
      write_if_owner: isOwner,
      create_if_owner: isOwner,
      delete_if_owner: isOwner,
      submit_if_owner: isOwner,
      cancel_if_owner: isOwner,
      isNew: true
    };

    setRules(prev => [...prev, newRule]);
    setShowAddModal(false);
    setNewRuleRole("");
  };

  // Delete rule
  const handleDeleteRule = (rule) => {
    if (rule.id < 0) {
      // It was newly added locally, just drop from state
      setRules(prev => prev.filter(r => r.id !== rule.id));
    } else {
      // Mark for deletion on save
      setDeletedRuleIds(prev => [...prev, rule.id]);
      setRules(prev => prev.filter(r => r.id !== rule.id));
    }
    setConfirmDeleteRule(null);
  };

  // Reset / Discard changes
  const handleResetChanges = () => {
    setRules(JSON.parse(JSON.stringify(serverRules)));
    setDeletedRuleIds([]);
    setErrorMessage(null);
  };

  // Handle switching tenant company safely
  const handleCompanyChange = (newCompanyId) => {
    if (newCompanyId === selectedCompanyId) return;
    if (hasUnsavedChanges) {
      if (!window.confirm("You have unsaved permission changes. Discard them and switch company?")) {
        return;
      }
    }
    setRules([]);
    setServerRules([]);
    setDeletedRuleIds([]);
    setSelectedCompanyId(newCompanyId);
  };

  // Save all changes via atomic batch endpoint
  const handleSaveChanges = async () => {
    if (isSuperAdmin && !selectedCompanyId) {
      setErrorMessage("Please select a tenant company before saving permissions.");
      return;
    }

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const token = getAuthToken();

      // Separate additions, updates, deletions
      const additions = rules.filter(r => r.id < 0).map(r => ({
        role_name: r.role_name,
        doctype: selectedDoctype,
        company_id: selectedCompanyId || undefined,
        can_read: r.can_read,
        can_write: r.can_write,
        can_create: r.can_create,
        can_delete: r.can_delete,
        can_submit: r.can_submit,
        can_cancel: r.can_cancel,
        only_if_creator: r.only_if_creator,
        read_if_owner: r.read_if_owner,
        write_if_owner: r.write_if_owner,
        create_if_owner: r.create_if_owner,
        delete_if_owner: r.delete_if_owner,
        submit_if_owner: r.submit_if_owner,
        cancel_if_owner: r.cancel_if_owner
      }));

      const updates = rules.filter(r => r.id > 0).map(r => ({
        id: r.id,
        can_read: r.can_read,
        can_write: r.can_write,
        can_create: r.can_create,
        can_delete: r.can_delete,
        can_submit: r.can_submit,
        can_cancel: r.can_cancel,
        only_if_creator: r.only_if_creator,
        read_if_owner: r.read_if_owner,
        write_if_owner: r.write_if_owner,
        create_if_owner: r.create_if_owner,
        delete_if_owner: r.delete_if_owner,
        submit_if_owner: r.submit_if_owner,
        cancel_if_owner: r.cancel_if_owner
      }));

      const payload = {
        doctype: selectedDoctype,
        company_id: selectedCompanyId || undefined,
        additions,
        updates,
        deletions: deletedRuleIds
      };

      let saveUrl = `${API_BASE_URL}/role-permissions/batch-save`;
      if (selectedCompanyId) {
        saveUrl += `?company_id=${encodeURIComponent(selectedCompanyId)}`;
      }

      const res = await fetch(saveUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        const updatedRules = data.rules || [];
        setServerRules(JSON.parse(JSON.stringify(updatedRules)));
        setRules(JSON.parse(JSON.stringify(updatedRules)));
        setDeletedRuleIds([]);
        window.dispatchEvent(new Event("permissions-refresh"));
        setSuccessMessage(`Permissions for "${selectedDoctype}" saved successfully.`);
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        const errData = await res.json().catch(() => ({}));
        setErrorMessage(errData.detail || "Failed to save permissions.");
      }
    } catch (err) {
      // console.error("Save error:", err);
      setErrorMessage("Network error during save operation.");
    } finally {
      setSaving(false);
    }
  };

  // Filter rules by selected role filter
  const filteredRules = useMemo(() => {
    if (!roleFilter) return rules;
    return rules.filter(r => r.role_name.toLowerCase() === roleFilter.toLowerCase());
  }, [rules, roleFilter]);

  // Roles available to be added (exclude roles already in rules)
  const availableRolesToAdd = useMemo(() => {
    const existingRoleNames = new Set(rules.map(r => r.role_name.toLowerCase()));
    const sourceRoles = roleMasterList.length > 0 ? roleMasterList : availableRoles;
    return sourceRoles.filter(r => !existingRoleNames.has(r.toLowerCase()));
  }, [roleMasterList, availableRoles, rules]);

  const [viewMode, setViewMode] = useState("table");
  const [showFilters, setShowFilters] = useState(true);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <>
      <style>{css}</style>
      <div className="rpm-container">
        
        {/* Header Bar (Matching Brand / Dashboard Chart / User Permission) */}
        <div className="rpm-header">
          <div className="rpm-title-area">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <h1 className="rpm-title">Role Permission Manager</h1>
                {hasUnsavedChanges && (
                  <span className="clp-status-pill" style={{ borderRadius: "6px" }}>
                    <span className="clp-status-dot" style={{ borderRadius: "2px" }} />
                    Not Saved
                  </span>
                )}
              </div>
              <div className="rpm-subtitle">
                Configure DocType-level role access permissions, submission privileges, and ownership restrictions.
              </div>
            </div>
          </div>

          <div className="rpm-action-group">
            <select
              className="rpm-rect-control"
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
            >
              <option value="table">List View</option>
              <option value="card">Card View</option>
              <option value="kanban">Kanban View</option>
              <option value="report">Report View</option>
            </select>

            <button
              type="button"
              className="rpm-rect-control rpm-icon-btn"
              onClick={() => fetchRulesForDoctype(selectedDoctype)}
              disabled={loadingRules || saving || (isSuperAdmin && !selectedCompanyId)}
              title="Refresh"
            >
              <RefreshCw size={15} className={loadingRules ? "spin" : ""} />
            </button>

            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="rpm-rect-control rpm-icon-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                title="More Options"
              >
                <MoreHorizontal size={15} />
              </button>
              {showMoreMenu && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    right: 0,
                    marginTop: "6px",
                    background: "var(--clp-card-bg, #ffffff)",
                    border: "1px solid var(--clp-border, #e2e8f0)",
                    borderRadius: "6px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                    minWidth: "200px",
                    zIndex: 40,
                    padding: "4px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      navigate("/roles");
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      width: "100%",
                      padding: "8px 12px",
                      background: "none",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "13px",
                      fontWeight: 500,
                      color: "var(--clp-text-primary, #0f172a)",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <Shield size={14} />
                    Role Master
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      navigate("/user-permissions");
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      width: "100%",
                      padding: "8px 12px",
                      background: "none",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "13px",
                      fontWeight: 500,
                      color: "var(--clp-text-primary, #0f172a)",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <Users size={14} />
                    User Permissions
                  </button>
                  {selectedDoctype && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMoreMenu(false);
                        navigate(`/settings/permissions/${encodeURIComponent(selectedDoctype)}`);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        width: "100%",
                        padding: "8px 12px",
                        background: "none",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "var(--clp-text-primary, #0f172a)",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <ExternalLink size={14} />
                      Field Permissions ({selectedDoctype})
                    </button>
                  )}
                </div>
              )}
            </div>

            {hasUnsavedChanges && (
              <button
                type="button"
                className="rpm-rect-control"
                onClick={handleResetChanges}
                disabled={saving}
                title="Discard all pending changes"
              >
                <RotateCcw size={14} /> Discard
              </button>
            )}

            <button
              type="button"
              className="rpm-rect-control"
              onClick={handleSaveChanges}
              disabled={!hasUnsavedChanges || saving || (isSuperAdmin && !selectedCompanyId)}
              style={
                hasUnsavedChanges
                  ? { background: "#099268", color: "#ffffff", borderColor: "#099268" }
                  : { opacity: 0.65 }
              }
              title="Save permission changes"
            >
              {saving ? (
                <>
                  <RefreshCw size={14} className="spin" /> Saving...
                </>
              ) : (
                <>
                  <Save size={14} /> Save {hasUnsavedChanges ? "Changes" : ""}
                </>
              )}
            </button>

            <button
              type="button"
              className="primary-btn-3d"
              onClick={() => setShowAddModal(true)}
              disabled={availableRolesToAdd.length === 0 || saving || (isSuperAdmin && !selectedCompanyId)}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <Plus size={14} strokeWidth={2.5} />
                    Add Rule
                  </span>
                </div>
              </div>
            </button>

            <button
              type="button"
              className="rpm-rect-control rpm-icon-btn"
              onClick={() => setShowFilters((prev) => !prev)}
              title="Toggle Filters"
            >
              <PanelRight size={15} />
            </button>
          </div>
        </div>

        {/* Filter & Selector Bar (Matching Brand / User Permission Filter Bar) */}
        {showFilters && (
        <div className="rpm-toolbar" style={{ padding: "10px 14px", marginBottom: "14px" }}>
          <div className="rpm-selectors-group">
            {/* Tenant Company Selector (Super Admin Only) */}
            {isSuperAdmin && (
              <div className="rpm-field-group">
                <label className="rpm-label" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Building2 size={13} style={{ color: "#3b82f6" }} /> Tenant Company <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <select
                  className="rpm-select"
                  style={{ height: "32px", minWidth: "220px", borderColor: !selectedCompanyId ? "#3b82f6" : undefined }}
                  value={selectedCompanyId}
                  onChange={(e) => handleCompanyChange(e.target.value)}
                  disabled={loadingCompanies || saving}
                >
                  <option value="">Select Tenant Company...</option>
                  {companies.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.company_name} {c.abbr ? `(${c.abbr})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* DocType Selector */}
            <div className="rpm-field-group">
              <label className="rpm-label">Document Type</label>
              <select
                className="rpm-select"
                style={{ height: "32px" }}
                value={selectedDoctype}
                onChange={(e) => handleSelectDoctype(e.target.value)}
                disabled={loadingDoctypes || saving || (isSuperAdmin && !selectedCompanyId)}
              >
                {doctypes.map(dt => (
                  <option key={dt} value={dt}>{dt}</option>
                ))}
              </select>
            </div>

            {/* Role Filter */}
            <div className="rpm-field-group">
              <label className="rpm-label">Role Filter</label>
              <select
                className="rpm-select"
                style={{ height: "32px" }}
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                disabled={loadingRules || saving}
              >
                <option value="">
                  All Roles ({(roleMasterList.length > 0 ? roleMasterList : availableRoles).length})
                </option>
                {(roleMasterList.length > 0 ? roleMasterList : availableRoles).map(rName => (
                  <option key={rName} value={rName}>{rName}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Filter Bar Right Controls */}
          <div className="rpm-buttons-group">
            <button
              className={`rpm-rect-control ${showExtendedColumns ? "rpm-btn-primary" : ""}`}
              onClick={() => setShowExtendedColumns(prev => !prev)}
              title="Toggle unsupported ERPNext columns (Print, Email, Report, Import, etc.)"
              style={{ height: "32px" }}
            >
              <Sliders size={14} /> {showExtendedColumns ? "Hide Extended Columns" : "Show ERPNext Columns"}
            </button>
          </div>
        </div>
        )}

        {/* Notifications (Matching Brand / Dashboard Chart / User Permission) */}
        {successMessage && (
          <div
            style={{
              background: "rgba(16, 185, 129, 0.12)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              color: "#059669",
              borderRadius: "6px",
              padding: "12px 18px",
              marginBottom: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "13.5px",
              fontWeight: "600",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <CheckCircle2 size={18} />
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage(null)} style={{ background: "none", border: "none", color: "#059669", cursor: "pointer", fontSize: "16px" }}>
              ✕
            </button>
          </div>
        )}

        {errorMessage && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.10)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              color: "#EF4444",
              borderRadius: "6px",
              padding: "12px 18px",
              marginBottom: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "13.5px",
              fontWeight: "500",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <AlertCircle size={18} />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage(null)} style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: "16px" }}>
              ✕
            </button>
          </div>
        )}

        {/* Information note on supported vs extended actions */}
        <div className="rpm-banner rpm-banner-info">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Info size={18} style={{ flexShrink: 0 }} />
            <span>
              <strong>Permission Architecture:</strong> Core permissions (<strong>Read, Write, Create, Delete, Submit, Cancel</strong>) and <strong>Only if Creator</strong> are enforced by backend APIs. Extended permissions ({showExtendedColumns ? "Print, Email, Report, Import, Export, Share" : "hidden"}) are shown as disabled to preserve ERPNext matrix compatibility without implying false security.
            </span>
          </div>
        </div>

        {/* Matrix Card */}
        <div className="rpm-matrix-card">
          {isSuperAdmin && !selectedCompanyId ? (
            <div style={{ padding: "60px 24px", textAlign: "center" }}>
              <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgba(59, 130, 246, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px auto" }}>
                <Building2 size={28} style={{ color: "#3b82f6" }} />
              </div>
              <h3 style={{ fontSize: "17px", fontWeight: "600", marginBottom: "8px" }}>Select a Tenant Company</h3>
              <p style={{ fontSize: "14px", color: "#94a3b8", maxWidth: "480px", margin: "0 auto 20px auto", lineHeight: "1.5" }}>
                As Super Admin, you must choose a specific tenant company to configure role permissions. Your changes will be securely applied strictly to that tenant's database schema.
              </p>
              {companies.length > 0 && (
                <div style={{ display: "inline-flex", gap: "8px", flexWrap: "wrap", justifyContent: "center", maxWidth: "600px" }}>
                  {companies.map(c => (
                    <button
                      key={c.id}
                      className="rpm-btn rpm-btn-secondary"
                      style={{ fontSize: "13px", padding: "8px 14px" }}
                      onClick={() => handleCompanyChange(c.id)}
                    >
                      <Building2 size={13} style={{ color: "#3b82f6" }} /> {c.company_name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : viewMode === "card" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "14px", padding: "16px" }}>
              {filteredRules.map((rule) => {
                const enabledPerms = ["read", "write", "create", "delete", "submit", "cancel"].filter(
                  (a) => rule[`can_${a}`]
                );
                return (
                  <div
                    key={rule.id}
                    style={{
                      padding: "16px",
                      borderRadius: "6px",
                      border: "1px solid var(--clp-border, #e2e8f0)",
                      background: "var(--clp-card-subtle, #f8fafc)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <span
                        onClick={() => navigate("/roles")}
                        style={{ fontWeight: 700, fontSize: "14px", cursor: "pointer", color: "var(--clp-text-primary, #0f172a)" }}
                        title="Open Role Master"
                      >
                        {rule.role_name}
                      </span>
                      <button
                        type="button"
                        className="rpm-btn rpm-btn-secondary"
                        style={{ height: "26px", padding: "0 8px", fontSize: "11px" }}
                        onClick={() => navigate(`/settings/permissions/${encodeURIComponent(selectedDoctype)}`)}
                      >
                        Field Perms
                      </button>
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)", marginBottom: "10px" }}>
                      DocType: <strong>{selectedDoctype}</strong> · {rule.if_owner ? "Only if Creator" : "All Records"}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {enabledPerms.length === 0 ? (
                        <span className="rpm-badge" style={{ fontSize: "11px" }}>No permissions</span>
                      ) : (
                        enabledPerms.map((p) => (
                          <span
                            key={p}
                            style={{
                              padding: "3px 8px",
                              borderRadius: "6px",
                              fontSize: "11px",
                              fontWeight: 700,
                              textTransform: "uppercase",
                              background: "rgba(37, 99, 235, 0.12)",
                              color: "#2563eb",
                              border: "1px solid rgba(37, 99, 235, 0.3)",
                            }}
                          >
                            {p}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : viewMode === "kanban" ? (
            <div className="rpm-kanban-board">
              {[
                {
                  label: "Full / Write Access",
                  items: filteredRules.filter((r) => r.can_write || r.can_create || r.can_delete),
                },
                {
                  label: "Read Only",
                  items: filteredRules.filter((r) => r.can_read && !r.can_write && !r.can_create && !r.can_delete),
                },
                {
                  label: "No Access",
                  items: filteredRules.filter((r) => !r.can_read && !r.can_write && !r.can_create && !r.can_delete),
                },
              ].map((col) => (
                <div key={col.label} className="rpm-kanban-column">
                  <div className="rpm-kanban-header">
                    <span>{col.label}</span>
                    <span className="rpm-kanban-count">{col.items.length}</span>
                  </div>
                  <div className="rpm-kanban-cards">
                    {col.items.length === 0 ? (
                      <div style={{ padding: "20px", textAlign: "center", color: "var(--clp-text-secondary)", fontSize: "12px" }}>
                        No roles in this group
                      </div>
                    ) : (
                      col.items.map((rule) => (
                        <div key={rule.id} className="rpm-kanban-card">
                          <div style={{ fontWeight: 700, fontSize: "13.5px", marginBottom: "6px" }}>
                            {rule.role_name}
                          </div>
                          <div style={{ fontSize: "12px", color: "var(--clp-text-secondary)", marginBottom: "8px" }}>
                            {rule.if_owner ? "Only if Creator" : "All Records"}
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontSize: "11px", fontWeight: 600, color: "#2563eb" }}>
                              {selectedDoctype}
                            </span>
                            <button
                              type="button"
                              className="rpm-btn rpm-btn-secondary"
                              style={{ height: "24px", padding: "0 8px", fontSize: "11px" }}
                              onClick={() => setViewMode("table")}
                            >
                              Edit in Matrix
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : viewMode === "report" ? (
            <div className="rpm-table-wrapper">
              <table className="rpm-table">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>DocType</th>
                    <th className="col-center">Only if Creator</th>
                    <th className="col-center">Read</th>
                    <th className="col-center">Write</th>
                    <th className="col-center">Create</th>
                    <th className="col-center">Delete</th>
                    <th className="col-center">Submit</th>
                    <th className="col-center">Cancel</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRules.map((rule) => (
                    <tr key={rule.id}>
                      <td style={{ fontWeight: 700 }}>{rule.role_name}</td>
                      <td>{selectedDoctype}</td>
                      <td className="col-center">{rule.if_owner ? "Yes" : "No"}</td>
                      <td className="col-center">{rule.can_read ? "Yes" : "No"}</td>
                      <td className="col-center">{rule.can_write ? "Yes" : "No"}</td>
                      <td className="col-center">{rule.can_create ? "Yes" : "No"}</td>
                      <td className="col-center">{rule.can_delete ? "Yes" : "No"}</td>
                      <td className="col-center">{rule.can_submit ? "Yes" : "No"}</td>
                      <td className="col-center">{rule.can_cancel ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rpm-table-wrapper">
            <table className="rpm-table">
              <thead>
                <tr>
                  <th style={{ width: "240px" }}>Role</th>
                  <th className="col-center" style={{ width: "120px" }} title="Restricts operations to records created/owned by the user">
                    Only if Creator
                  </th>
                  <th className="col-center" style={{ width: "70px" }} title="View documents">Read</th>
                  <th className="col-center" style={{ width: "70px" }} title="Edit documents">Write</th>
                  <th className="col-center" style={{ width: "70px" }} title="Create new documents">Create</th>
                  <th className="col-center" style={{ width: "70px" }} title="Delete documents">Delete</th>
                  <th className="col-center" style={{ width: "70px" }} title="Submit submittable documents">Submit</th>
                  <th className="col-center" style={{ width: "70px" }} title="Cancel submitted documents">Cancel</th>

                  {/* Extended ERPNext columns (disabled) */}
                  {showExtendedColumns && (
                    <>
                      <th className="col-center col-unsupported" title="Select: Unsupported in backend">Select <Lock size={10} /></th>
                      <th className="col-center col-unsupported" title="Print: Managed via print formats">Print <Lock size={10} /></th>
                      <th className="col-center col-unsupported" title="Email: Not enforced at DocType level">Email <Lock size={10} /></th>
                      <th className="col-center col-unsupported" title="Report: Managed via report_roles">Report <Lock size={10} /></th>
                      <th className="col-center col-unsupported" title="Import: Not enforced at DocType level">Import <Lock size={10} /></th>
                      <th className="col-center col-unsupported" title="Export: Not enforced at DocType level">Export <Lock size={10} /></th>
                      <th className="col-center col-unsupported" title="Share: Not implemented">Share <Lock size={10} /></th>
                    </>
                  )}

                  <th className="col-center" style={{ width: "100px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingRules ? (
                  <tr>
                    <td colSpan={showExtendedColumns ? 16 : 9} style={{ textAlign: "center", padding: "40px" }}>
                      <RefreshCw size={24} className="spin" style={{ margin: "0 auto 8px auto", color: "#a855f7" }} />
                      <div>Loading rules for {selectedDoctype}...</div>
                    </td>
                  </tr>
                ) : filteredRules.length === 0 ? (
                  <tr>
                    <td colSpan={showExtendedColumns ? 16 : 9}>
                      <div className="rpm-empty-state">
                        <div className="rpm-empty-icon">
                          <Shield size={28} />
                        </div>
                        <div style={{ fontWeight: 600, fontSize: "16px" }}>
                          {roleFilter
                            ? `No permission rules configured for role "${roleFilter}" on ${selectedDoctype}`
                            : `No permission rules configured for ${selectedDoctype}`}
                        </div>
                        <div style={{ color: "#94a3b8", fontSize: "13.5px", maxWidth: "420px" }}>
                          {roleFilter
                            ? `Create a permission rule for "${roleFilter}" to configure read, write, create, or submission access.`
                            : "Add a rule for a role to grant read, write, create, or submission access to this document type."}
                        </div>
                        <button
                          className="rpm-btn rpm-btn-primary"
                          onClick={() => {
                            if (roleFilter && availableRolesToAdd.includes(roleFilter)) {
                              setNewRuleRole(roleFilter);
                            }
                            setShowAddModal(true);
                          }}
                          disabled={availableRolesToAdd.length === 0}
                          style={{ marginTop: "8px" }}
                        >
                          <Plus size={15} /> {roleFilter ? `Add Rule for ${roleFilter}` : "Add First Rule"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRules.map(rule => {
                    const isRowExpanded = Boolean(expandedRows[rule.id]);
                    const isRowDirty = rule.id < 0 || JSON.stringify(rule) !== JSON.stringify(serverRules.find(s => s.id === rule.id));

                    return (
                      <React.Fragment key={rule.id}>
                        <tr className={isRowDirty ? "row-dirty" : ""}>
                          {/* Role Name */}
                          <td>
                            <div className="rpm-role-name">
                              <span>{rule.role_name}</span>
                              {isRowDirty && <span className="rpm-badge rpm-badge-dirty">Modified</span>}
                              {rule.id < 0 && <span className="rpm-badge" style={{ background: "#dbeafe", color: "#1e40af" }}>New</span>}
                            </div>
                          </td>

                          {/* Only if Creator */}
                          <td className="col-center" title="Restricts all core actions to records owned by user">
                            <ToggleSwitch
                              id={`rpm-${rule.id}-only_if_creator`}
                              checked={Boolean(rule.only_if_creator)}
                              onChange={() => toggleFlag(rule.id, "only_if_creator")}
                            />
                          </td>

                          {/* Read */}
                          <td className="col-center">
                            <ToggleSwitch
                              id={`rpm-${rule.id}-can_read`}
                              checked={Boolean(rule.can_read)}
                              onChange={() => toggleFlag(rule.id, "can_read")}
                            />
                          </td>

                          {/* Write */}
                          <td className="col-center">
                            <ToggleSwitch
                              id={`rpm-${rule.id}-can_write`}
                              checked={Boolean(rule.can_write)}
                              onChange={() => toggleFlag(rule.id, "can_write")}
                            />
                          </td>

                          {/* Create */}
                          <td className="col-center">
                            <ToggleSwitch
                              id={`rpm-${rule.id}-can_create`}
                              checked={Boolean(rule.can_create)}
                              onChange={() => toggleFlag(rule.id, "can_create")}
                            />
                          </td>

                          {/* Delete */}
                          <td className="col-center">
                            <ToggleSwitch
                              id={`rpm-${rule.id}-can_delete`}
                              checked={Boolean(rule.can_delete)}
                              onChange={() => toggleFlag(rule.id, "can_delete")}
                            />
                          </td>

                          {/* Submit */}
                          <td className="col-center">
                            <ToggleSwitch
                              id={`rpm-${rule.id}-can_submit`}
                              checked={Boolean(rule.can_submit)}
                              onChange={() => toggleFlag(rule.id, "can_submit")}
                            />
                          </td>

                          {/* Cancel */}
                          <td className="col-center">
                            <ToggleSwitch
                              id={`rpm-${rule.id}-can_cancel`}
                              checked={Boolean(rule.can_cancel)}
                              onChange={() => toggleFlag(rule.id, "can_cancel")}
                            />
                          </td>

                          {/* Extended Columns (disabled with lock icon) */}
                          {showExtendedColumns && (
                            <>
                              <td className="col-center" title="Select: Not supported"><ToggleSwitch id={`rpm-${rule.id}-ext-select`} disabled checked={false} onChange={() => {}} /></td>
                              <td className="col-center" title="Print: Not supported"><ToggleSwitch id={`rpm-${rule.id}-ext-print`} disabled checked={false} onChange={() => {}} /></td>
                              <td className="col-center" title="Email: Not supported"><ToggleSwitch id={`rpm-${rule.id}-ext-email`} disabled checked={false} onChange={() => {}} /></td>
                              <td className="col-center" title="Report: Managed via reports"><ToggleSwitch id={`rpm-${rule.id}-ext-report`} disabled checked={false} onChange={() => {}} /></td>
                              <td className="col-center" title="Import: Not supported"><ToggleSwitch id={`rpm-${rule.id}-ext-import`} disabled checked={false} onChange={() => {}} /></td>
                              <td className="col-center" title="Export: Not supported"><ToggleSwitch id={`rpm-${rule.id}-ext-export`} disabled checked={false} onChange={() => {}} /></td>
                              <td className="col-center" title="Share: Not supported"><ToggleSwitch id={`rpm-${rule.id}-ext-share`} disabled checked={false} onChange={() => {}} /></td>
                            </>
                          )}

                          {/* Actions */}
                          <td className="col-center">
                            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                              <button
                                className="rpm-btn rpm-btn-secondary"
                                style={{ width: "32px", height: "32px", padding: 0, justifyContent: "center" }}
                                onClick={() => setExpandedRows(prev => ({ ...prev, [rule.id]: !prev[rule.id] }))}
                                title="Expand granular owner restrictions"
                              >
                                {isRowExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                              </button>
                              <button
                                className="rpm-btn rpm-btn-secondary"
                                style={{ width: "32px", height: "32px", padding: 0, justifyContent: "center", color: "#f87171" }}
                                onClick={() => setConfirmDeleteRule(rule)}
                                title="Delete this rule"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Granular Owner Restrictions Drawer */}
                        {isRowExpanded && (
                          <tr className="rpm-drawer-row">
                            <td colSpan={showExtendedColumns ? 16 : 9} style={{ padding: 0 }}>
                              <div className="rpm-drawer-content">
                                <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "#a855f7" }}>
                                  Granular Owner Restrictions ({rule.role_name}):
                                </div>

                                <div className="rpm-drawer-item">
                                  <ToggleSwitch
                                    id={`rpm-${rule.id}-read_if_owner`}
                                    checked={Boolean(rule.read_if_owner)}
                                    onChange={() => toggleGranularOwnerFlag(rule.id, "read_if_owner")}
                                    label="Read if Owner"
                                  />
                                </div>

                                <div className="rpm-drawer-item">
                                  <ToggleSwitch
                                    id={`rpm-${rule.id}-write_if_owner`}
                                    checked={Boolean(rule.write_if_owner)}
                                    onChange={() => toggleGranularOwnerFlag(rule.id, "write_if_owner")}
                                    label="Write if Owner"
                                  />
                                </div>

                                <div className="rpm-drawer-item">
                                  <ToggleSwitch
                                    id={`rpm-${rule.id}-create_if_owner`}
                                    checked={Boolean(rule.create_if_owner)}
                                    onChange={() => toggleGranularOwnerFlag(rule.id, "create_if_owner")}
                                    label="Create if Owner"
                                  />
                                </div>

                                <div className="rpm-drawer-item">
                                  <ToggleSwitch
                                    id={`rpm-${rule.id}-delete_if_owner`}
                                    checked={Boolean(rule.delete_if_owner)}
                                    onChange={() => toggleGranularOwnerFlag(rule.id, "delete_if_owner")}
                                    label="Delete if Owner"
                                  />
                                </div>

                                <div className="rpm-drawer-item">
                                  <ToggleSwitch
                                    id={`rpm-${rule.id}-submit_if_owner`}
                                    checked={Boolean(rule.submit_if_owner)}
                                    onChange={() => toggleGranularOwnerFlag(rule.id, "submit_if_owner")}
                                    label="Submit if Owner"
                                  />
                                </div>

                                <div className="rpm-drawer-item">
                                  <ToggleSwitch
                                    id={`rpm-${rule.id}-cancel_if_owner`}
                                    checked={Boolean(rule.cancel_if_owner)}
                                    onChange={() => toggleGranularOwnerFlag(rule.id, "cancel_if_owner")}
                                    label="Cancel if Owner"
                                  />
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
        </div>

        {/* Modal: Add Rule */}
        {showAddModal && (
          <div className="rpm-modal-overlay">
            <div className="rpm-modal">
              <div className="rpm-modal-header">
                <h3 className="rpm-modal-title">Add Rule for {selectedDoctype}</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="rpm-modal-body">
                <div>
                  <label className="rpm-label" style={{ display: "block", marginBottom: "8px" }}>Select Role</label>
                  <select
                    className="rpm-select"
                    style={{ width: "100%" }}
                    value={newRuleRole}
                    onChange={(e) => setNewRuleRole(e.target.value)}
                  >
                    <option value="">-- Choose a Role --</option>
                    {availableRolesToAdd.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="rpm-label" style={{ display: "block", marginBottom: "12px" }}>Initial Permissions</label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    {[
                      { key: "can_read", label: "Read" },
                      { key: "can_write", label: "Write" },
                      { key: "can_create", label: "Create" },
                      { key: "can_delete", label: "Delete" },
                      { key: "can_submit", label: "Submit" },
                      { key: "can_cancel", label: "Cancel" },
                      { key: "only_if_creator", label: "Only if Creator" }
                    ].map(perm => (
                      <div key={perm.key} style={{ display: "flex", alignItems: "center" }}>
                        <ToggleSwitch
                          id={`rpm-new-${perm.key}`}
                          checked={Boolean(newRuleInitialFlags[perm.key])}
                          onChange={() => setNewRuleInitialFlags(prev => ({ ...prev, [perm.key]: !prev[perm.key] }))}
                          label={perm.label}
                          labelStyle={{ fontSize: "13.5px", fontWeight: 500 }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rpm-modal-footer">
                <button
                  className="rpm-btn rpm-btn-secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="rpm-btn rpm-btn-primary"
                  onClick={handleAddRule}
                  disabled={!newRuleRole}
                >
                  Add Rule
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Confirm Delete Rule */}
        {confirmDeleteRule && (
          <div className="rpm-modal-overlay">
            <div className="rpm-modal">
              <div className="rpm-modal-header">
                <h3 className="rpm-modal-title">Delete Permission Rule</h3>
                <button
                  onClick={() => setConfirmDeleteRule(null)}
                  style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="rpm-modal-body">
                <p style={{ margin: 0, fontSize: "14px", lineHeight: "1.6" }}>
                  Are you sure you want to remove the permission rule for role <strong>"{confirmDeleteRule.role_name}"</strong> on DocType <strong>"{selectedDoctype}"</strong>?
                </p>
                <p style={{ margin: 0, fontSize: "13px", color: "#94a3b8" }}>
                  Users with only this role will lose document-level access to this DocType once saved.
                </p>
              </div>

              <div className="rpm-modal-footer">
                <button
                  className="rpm-btn rpm-btn-secondary"
                  onClick={() => setConfirmDeleteRule(null)}
                >
                  Cancel
                </button>
                <button
                  className="rpm-btn rpm-btn-danger"
                  onClick={() => handleDeleteRule(confirmDeleteRule)}
                >
                  Delete Rule
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Confirm Switch DocType with Unsaved Changes */}
        {confirmPendingSwitch && (
          <div className="rpm-modal-overlay">
            <div className="rpm-modal">
              <div className="rpm-modal-header">
                <h3 className="rpm-modal-title">Unsaved Changes</h3>
                <button
                  onClick={() => setConfirmPendingSwitch(null)}
                  style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="rpm-modal-body">
                <p style={{ margin: 0, fontSize: "14px", lineHeight: "1.6" }}>
                  You have unsaved changes for <strong>"{selectedDoctype}"</strong>. Switching to <strong>"{confirmPendingSwitch}"</strong> will discard those changes.
                </p>
              </div>

              <div className="rpm-modal-footer">
                <button
                  className="rpm-btn rpm-btn-secondary"
                  onClick={() => setConfirmPendingSwitch(null)}
                >
                  Stay on Page
                </button>
                <button
                  className="rpm-btn rpm-btn-danger"
                  onClick={() => {
                    const target = confirmPendingSwitch;
                    setConfirmPendingSwitch(null);
                    setSelectedDoctype(target);
                  }}
                >
                  Discard & Switch
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
