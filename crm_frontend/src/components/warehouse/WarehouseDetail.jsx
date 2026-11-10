import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
    Warehouse,
    ChevronDown,
    ChevronRight,
    CheckCircle2,
    Trash2,
    Building2,
    Mail,
    Phone,
    MapPin,
    Clock,
    Layers,
    FolderTree,
    ShieldAlert,
    Truck,
    Check,
    ArrowUpRight,
    AlertCircle,
    MoreVertical,
    Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import SearchableSelect from "../common/SearchableSelect";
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
    --lp-metric-icon-bg-green: #dcfce7;
    --lp-metric-icon-color-green: #15803d;
    --lp-metric-icon-bg-blue: #eff6ff;
    --lp-metric-icon-color-blue: #2563eb;
    --lp-metric-icon-bg-slate: #f1f5f9;
    --lp-metric-icon-color-slate: #475569;
    --lp-btn-secondary-bg: #ffffff;
    --lp-btn-secondary-hover: #f8fafc;
    --lp-btn-secondary-border: #E8ECF2;
    --lp-btn-secondary-text: #0f172a;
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
    --lp-metric-icon-bg-green: rgba(0, 168, 120, 0.14);
    --lp-metric-icon-color-green: #00A878;
    --lp-metric-icon-bg-blue: rgba(37, 99, 235, 0.14);
    --lp-metric-icon-color-blue: #60a5fa;
    --lp-metric-icon-bg-slate: #1B2634;
    --lp-metric-icon-color-slate: #94A3B8;
    --lp-btn-secondary-bg: #1B2634;
    --lp-btn-secondary-hover: #202C39;
    --lp-btn-secondary-border: #293646;
    --lp-btn-secondary-text: #F1F5F9;
  }

  .wh-detail-page {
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

  .clp-btn {
    height: 30px;
    min-height: 30px;
    padding: 0 14px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition: all 0.18s ease;
    border: 1px solid transparent;
    outline: none;
    white-space: nowrap;
    box-sizing: border-box;
  }
  .clp-btn-ghost {
    background: var(--lp-btn-secondary-bg);
    color: var(--lp-text-secondary);
    border: 1px solid var(--lp-border);
  }
  .clp-btn-ghost:hover {
    background: var(--lp-bg-card-hover);
    color: var(--lp-text-primary);
    border-color: #94a3b8;
  }
  [data-theme="dark"] .clp-btn-ghost:hover {
    border-color: #3b82f6;
  }

  /* 3D Primary Save Button (Vibrant Blue) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 100em;
    display: inline-block;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4),
      0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important;
    transition: box-shadow 300ms ease;
  }
  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 16px !important;
    height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5) !important;
  }
  .primary-btn-3d .button-inner span {
    font-size: 12px !important;
    font-weight: 700 !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
  }
  [data-theme="dark"] .primary-btn-3d .button-inner,
  html[data-theme="dark"] .primary-btn-3d .button-inner {
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border-color: rgba(255, 255, 255, 0.35) !important;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.4) !important;
  }

  /* ── 2. METRIC STRIP (5 Cards) ── */
  .clp-metric-strip {
    padding: 10px 24px;
    background: var(--lp-bg-header);
    border-bottom: 1px solid var(--lp-border-subtle);
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 14px;
    box-sizing: border-box;
    width: 100%;
    flex-shrink: 0;
  }
  @media (max-width: 1279px) and (min-width: 900px) {
    .clp-metric-strip { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 8px 16px; }
  }
  @media (max-width: 899px) {
    .clp-metric-strip {
      padding: 8px 12px;
      display: flex !important;
      flex-direction: row !important;
      overflow-x: auto !important;
      gap: 8px !important;
    }
  }

  .clp-metric-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: var(--lp-card-shadow);
    min-width: 0;
    box-sizing: border-box;
    transition: all 0.15s ease;
  }
  .clp-metric-card:hover {
    border-color: #94a3b8;
    transform: translateY(-1px);
  }
  [data-theme="dark"] .clp-metric-card:hover {
    border-color: var(--lp-accent-primary);
  }
  .clp-metric-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .clp-metric-label {
    font-size: 10px;
    font-weight: 700;
    color: var(--lp-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .clp-metric-value {
    font-size: 13px;
    font-weight: 700;
    color: var(--lp-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* ── 3. MAIN WORKSPACE & SECTION CARDS ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 24px 32px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }

  .clp-container {
    width: 100%;
    max-width: 100%;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
    min-width: 0;
  }

  .clp-section-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 10px;
    box-shadow: var(--lp-card-shadow);
    transition: all 0.2s ease;
    overflow: visible;
  }
  .clp-section-card:hover {
    border-color: #94A3B8;
  }
  [data-theme="dark"] .clp-section-card:hover {
    border-color: var(--lp-accent-primary);
  }
  .clp-section-card.is-collapsed {
    overflow: hidden;
    border-radius: 10px;
  }
  .clp-section-card.is-collapsed .clp-section-header {
    border-bottom: none !important;
  }

  .clp-section-header {
    padding: 10px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
    border-bottom: 1px solid var(--lp-border-subtle);
    background: var(--lp-bg-card);
    border-radius: 9px 9px 0 0;
    cursor: pointer;
  }
  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--lp-accent-soft);
    color: var(--lp-accent-soft-text);
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border: 1px solid rgba(37, 99, 235, 0.25);
  }
  [data-theme="dark"] .clp-section-number-badge {
    border-color: rgba(0, 168, 120, 0.25);
  }
  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
  }
  .clp-section-desc {
    font-size: 11.5px;
    color: var(--lp-text-secondary);
    margin: 0;
  }

  .clp-section-body {
    padding: 14px 18px 18px;
  }

  /* ── 4. DETAILS GRID & FORM GROUPS (Exact Quotation Detail Layout) ── */
  .details-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 12px 18px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  @media (max-width: 767px) {
    .details-grid {
      grid-template-columns: 1fr !important;
      gap: 10px;
    }
  }

  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .clp-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--lp-text-secondary);
    letter-spacing: 0.01em;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0;
  }
  .clp-required-star {
    color: #ef4444;
    margin-left: 3px;
    font-weight: 700;
  }

  .clp-input, .clp-select {
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--lp-border-input);
    border-radius: 6px;
    background: var(--lp-bg-input);
    color: var(--lp-text-primary);
    font-size: 12px;
    font-weight: 500;
    font-family: inherit;
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-input:focus, .clp-select:focus {
    border-color: var(--lp-accent-primary);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18);
  }
  [data-theme="dark"] .clp-input:focus, [data-theme="dark"] .clp-select:focus {
    border-color: #00A878;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25);
  }

  .clp-input:disabled {
    background: var(--lp-bg-card-secondary) !important;
    color: var(--lp-text-muted) !important;
    cursor: not-allowed !important;
    opacity: 0.8;
  }

  /* Interactive Checkbox Row */
  .clp-checkbox-row {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--lp-border-input);
    border-radius: 6px;
    background: var(--lp-bg-input);
    box-sizing: border-box;
    cursor: pointer;
    user-select: none;
    transition: border-color 0.15s ease;
  }
  .clp-checkbox-row:hover {
    border-color: var(--lp-accent-primary);
  }
  [data-theme="dark"] .clp-checkbox-row {
    background: #1B2634;
    border-color: #293646;
  }
  [data-theme="dark"] .clp-checkbox-row:hover {
    border-color: #00A878;
  }
  .clp-checkbox-row input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: var(--lp-accent-primary);
    cursor: pointer;
  }
  .clp-checkbox-text {
    font-size: 12px;
    font-weight: 600;
    color: var(--lp-text-primary);
    cursor: pointer;
  }

  /* Alerts */
  .clp-alert-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    margin-bottom: 12px;
  }
  .clp-alert-success {
    background: rgba(16, 185, 129, 0.12);
    color: #10b981;
    border: 1px solid rgba(16, 185, 129, 0.3);
  }
  .clp-alert-error {
    background: rgba(239, 68, 68, 0.12);
    color: #ef4444;
    border: 1px solid rgba(239, 68, 68, 0.3);
  }
`;

export default function WarehouseDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [warehouse, setWarehouse] = useState(null);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Dropdown list options
    const [companies, setCompanies] = useState([]);
    const [warehouseTypes, setWarehouseTypes] = useState([]);
    const [warehousesList, setWarehousesList] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [customers, setCustomers] = useState([]);

    // Accordion Sections Expand / Collapse State
    const [expandedBoxes, setExpandedBoxes] = useState({
        basic_info: true,
        classification: true,
        contact_info: true,
        address_info: true,
    });

    // Customization & More menu states
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    const warehouseCustom = useDocTypeCustomization("Warehouse", {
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
            const formEl = document.querySelector(".clp-form-column") || document.querySelector(".clp-container") || document.querySelector("form");
            if (formEl) {
                const layout = discoverFormLayoutFromDOM(formEl, "Warehouse");
                if (layout?.sections?.length) {
                    setDiscoveredSections(layout.sections);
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

    const toggleBox = (boxKey) => {
        setExpandedBoxes(prev => ({
            ...prev,
            [boxKey]: !prev[boxKey]
        }));
    };

    const returnUrl = location.state?.returnUrl || sessionStorage.getItem('warehouseReturnUrl');

    useEffect(() => {
        if (location.state?.returnUrl) {
            sessionStorage.setItem('warehouseReturnUrl', location.state.returnUrl);
        }
    }, [location.state]);

    const handleBack = () => {
        if (returnUrl) {
            sessionStorage.removeItem('warehouseReturnUrl');
            navigate(returnUrl);
        } else {
            navigate('/warehouses');
        }
    };

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    const fetchDropdownData = async () => {
        try {
            const headers = { Authorization: `Bearer ${token}` };
            const [compRes, typesRes, whsRes, accsRes, custRes] = await Promise.all([
                fetch(`${API_BASE_URL}/companies`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
                fetch(`${API_BASE_URL}/warehouse-types`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
                fetch(`${API_BASE_URL}/warehouses?limit=1000`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
                fetch(`${API_BASE_URL}/accounts`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
                fetch(`${API_BASE_URL}/customers`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
            ]);

            setCompanies(Array.isArray(compRes) ? compRes : (compRes.data || []));
            setWarehouseTypes(Array.isArray(typesRes) ? typesRes : (typesRes.data || []));
            setWarehousesList(Array.isArray(whsRes) ? whsRes : (whsRes.data || []));
            setAccounts(Array.isArray(accsRes) ? accsRes : (accsRes.data || []));
            setCustomers(Array.isArray(custRes) ? custRes : (custRes.data || []));
        } catch (err) {
            console.error("Error fetching dropdown options:", err);
        }
    };

    const fetchWarehouse = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehouse(data);
                setFormData({
                    warehouse_name: data.warehouse_name || "",
                    company: data.company || "",
                    is_group: !!data.is_group,
                    disabled: !!data.disabled,
                    is_rejected_warehouse: !!data.is_rejected_warehouse,
                    warehouse_type: data.warehouse_type || "",
                    parent_warehouse: data.parent_warehouse || "",
                    default_in_transit_warehouse: data.default_in_transit_warehouse || "",
                    account: data.account || "",
                    customer: data.customer || "",
                    email_id: data.email_id || "",
                    phone_no: data.phone_no || "",
                    mobile_no: data.mobile_no || "",
                    address_line_1: data.address_line_1 || "",
                    address_line_2: data.address_line_2 || "",
                    city: data.city || "",
                    state: data.state || "",
                    pin: data.pin || "",
                    custom_fields: data.custom_fields || {},
                });
            } else if (res.status === 404) {
                navigate('/warehouses');
            }
        } catch (error) {
            console.error("Error fetching warehouse:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWarehouse();
        fetchDropdownData();
    }, [id]);

    const handleChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        if (!formData.warehouse_name?.trim()) {
            setError("Warehouse Name is required");
            return;
        }
        if (!formData.company) {
            setError("Company is required");
            return;
        }

        const reqErrors = typeof warehouseCustom?.validateRequiredFields === 'function' ? warehouseCustom.validateRequiredFields(formData) : [];
        if (reqErrors && reqErrors.length > 0) {
            setError(reqErrors.join(", "));
            return;
        }

        setSaving(true);
        setError(null);

        const payload = {
            warehouse_name: formData.warehouse_name.trim(),
            company: formData.company,
            is_group: formData.is_group ? 1 : 0,
            disabled: formData.disabled ? 1 : 0,
            is_rejected_warehouse: formData.is_rejected_warehouse ? 1 : 0,
            parent_warehouse: formData.parent_warehouse || null,
            account: formData.account || null,
            warehouse_type: formData.warehouse_type || null,
            default_in_transit_warehouse: formData.default_in_transit_warehouse || null,
            customer: formData.customer || null,
            email_id: formData.email_id || null,
            phone_no: formData.phone_no || null,
            mobile_no: formData.mobile_no || null,
            address_line_1: formData.address_line_1 || null,
            address_line_2: formData.address_line_2 || null,
            city: formData.city || null,
            state: formData.state || null,
            pin: formData.pin || null,
            custom_fields: formData.custom_fields || {},
        };

        try {
            const response = await fetch(`${API_BASE_URL}/warehouses/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                const updated = await response.json();
                setWarehouse(updated);
                setFormData({
                    ...updated,
                    is_group: !!updated.is_group,
                    disabled: !!updated.disabled,
                    is_rejected_warehouse: !!updated.is_rejected_warehouse,
                    custom_fields: updated.custom_fields || {},
                });
                setSuccess("Warehouse saved successfully");
                setTimeout(() => setSuccess(null), 3000);
            } else {
                const err = await response.json();
                setError(err.detail || "Failed to update warehouse");
            }
        } catch (err) {
            setError("Error saving warehouse: " + err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this warehouse? This action cannot be undone.")) return;
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                if (returnUrl) {
                    sessionStorage.removeItem('warehouseReturnUrl');
                    navigate(returnUrl);
                } else {
                    navigate('/warehouses');
                }
            } else {
                const err = await res.json();
                alert(err.detail || "Failed to delete warehouse");
            }
        } catch (err) {
            console.error(err);
            alert("Error deleting warehouse");
        }
    };

    // Helper names for KPI cards
    const currentCompany = companies.find(c => String(c.id) === String(formData.company));
    const currentType = warehouseTypes.find(t => String(t.id) === String(formData.warehouse_type));
    const currentParent = warehousesList.find(w => String(w.id) === String(formData.parent_warehouse));
    const currentTransit = warehousesList.find(w => String(w.id) === String(formData.default_in_transit_warehouse));

    // Filter warehouses list for parent & transit to exclude current warehouse
    const filteredWarehousesList = warehousesList.filter(w => String(w.id) !== String(id));

    const renderCustomSection = (sec) => {
        if (!sec || sec.hidden) return null;
        const customFields = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
        if (customFields.length === 0) return null;

        const isExpanded = expandedBoxes[sec.key || sec._uid] ?? true;

        return (
            <div key={sec.key || sec._uid} className={`clp-section-card ${!isExpanded ? 'is-collapsed' : ''}`}>
                <div
                    className="clp-section-header"
                    onClick={() => toggleBox(sec.key || sec._uid)}
                >
                    <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">★</div>
                        <div className="clp-section-title-wrap">
                            <h2 className="clp-section-title">{sec.label}</h2>
                            <p className="clp-section-desc">Custom section</p>
                        </div>
                    </div>
                    <div className="clp-section-toggle">
                        <ChevronDown size={17} style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                    </div>
                </div>
                {isExpanded && (
                    <div className="clp-section-body">
                        <div className="details-grid">
                            {customFields.map((cf) => (
                                <div key={cf.fieldname} className="clp-form-group">
                                    <DynamicCustomField
                                        field={cf}
                                        value={formData.custom_fields?.[cf.fieldname]}
                                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                        disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                        labelClassName="clp-label"
                                        inputClassName="clp-input"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="wh-detail-page" style={{ alignItems: 'center', justifyContent: 'center' }}>
                <style>{css}</style>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', border: '3px solid var(--lp-border)', borderTopColor: 'var(--lp-accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    <span style={{ fontSize: '13px', color: 'var(--lp-text-secondary)', fontWeight: 600 }}>Loading Warehouse Details...</span>
                </div>
            </div>
        );
    }

    if (!warehouse) return null;

    return (
        <div className="wh-detail-page">
            <style>{css}</style>

            {/* ── 1. COMPACT 48px TOPBAR ── */}
            <header className="clp-header">
                <div className="clp-header-left">
                    <button
                        type="button"
                        className="uiverse-back-btn"
                        onClick={handleBack}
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
                        <h1 className="clp-title">{formData.warehouse_name || warehouse.warehouse_name}</h1>
                        <span className="clp-status-pill">
                            <span
                                className="clp-status-dot"
                                style={{
                                    background: !formData.disabled ? '#10B981' : '#EF4444',
                                    boxShadow: !formData.disabled ? '0 0 8px #10B981' : 'none'
                                }}
                            />
                            {!formData.disabled ? "Active" : "Disabled"}
                        </span>
                        {formData.is_group && (
                            <span className="clp-status-pill" style={{ color: 'var(--lp-accent-primary)' }}>
                                <FolderTree size={12} style={{ marginRight: 3 }} /> Group Warehouse
                            </span>
                        )}
                        {formData.is_rejected_warehouse && (
                            <span className="clp-status-pill" style={{ color: '#ef4444' }}>
                                <ShieldAlert size={12} style={{ marginRight: 3 }} /> Rejected Warehouse
                            </span>
                        )}
                    </div>
                </div>

                <div className="clp-header-actions">
                    <button
                        type="button"
                        className="primary-btn-3d"
                        onClick={handleSave}
                        disabled={saving}
                    >
                        <span className="button-outer">
                            <span className="button-inner">
                                <span>
                                    {saving ? (
                                        <>
                                            <div style={{ width: '12px', height: '12px', border: '2px solid #ffffff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                                            <span>Saving...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check size={13} strokeWidth={2.5} />
                                            <span>Save {getDoctypeAlias('Warehouse')}</span>
                                        </>
                                    )}
                                </span>
                            </span>
                        </span>
                    </button>

                    <div style={{ position: 'relative' }} ref={moreMenuRef}>
                        <button
                            type="button"
                            onClick={() => setIsMoreMenuOpen(prev => !prev)}
                            className="btn-secondary"
                            style={{ padding: '7px 9px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--lp-btn-secondary-bg)', border: '1px solid var(--lp-btn-secondary-border)', borderRadius: '8px', cursor: 'pointer', color: 'var(--lp-text-primary)' }}
                            title="More actions"
                        >
                            <MoreVertical size={16} />
                        </button>
                        {isMoreMenuOpen && (
                            <div style={{
                                position: 'absolute',
                                right: 0,
                                top: '100%',
                                marginTop: '6px',
                                background: 'var(--lp-bg-card, #fff)',
                                border: '1px solid var(--lp-border, #e2e8f0)',
                                borderRadius: '8px',
                                boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                                zIndex: 1000,
                                minWidth: '160px',
                                padding: '4px 0',
                                overflow: 'hidden'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMoreMenuOpen(false);
                                        handleOpenCustomize();
                                    }}
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '8px 14px',
                                        fontSize: '13px',
                                        border: 'none',
                                        background: 'none',
                                        color: 'var(--lp-text-primary, #1e293b)',
                                        cursor: 'pointer',
                                        textAlign: 'left'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--lp-bg-card-hover, #f8fafc)'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <Settings size={14} />
                                    <span>Customize Form</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* ── 2. METRIC STRIP (5 Cards) ── */}
            <div className="clp-metric-strip">
                <div className="clp-metric-card">
                    <div className="clp-metric-icon" style={{ background: 'var(--lp-metric-icon-bg-blue)', color: 'var(--lp-metric-icon-color-blue)' }}>
                        <Warehouse size={17} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div className="clp-metric-label">Warehouse Type</div>
                        <div className="clp-metric-value" title={currentType?.warehouse_type_name || currentType?.name || 'Standard'}>
                            {currentType?.warehouse_type_name || currentType?.name || 'Standard'}
                        </div>
                    </div>
                </div>

                <div className="clp-metric-card">
                    <div className="clp-metric-icon" style={{ background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)' }}>
                        <Building2 size={17} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div className="clp-metric-label">Company</div>
                        <div className="clp-metric-value" title={currentCompany?.company_name || currentCompany?.name || '—'}>
                            {currentCompany?.company_name || currentCompany?.name || '—'}
                        </div>
                    </div>
                </div>

                <div className="clp-metric-card">
                    <div className="clp-metric-icon" style={{ background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-metric-icon-color-slate)' }}>
                        <FolderTree size={17} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div className="clp-metric-label">Parent Warehouse</div>
                        <div className="clp-metric-value" title={currentParent?.warehouse_name || currentParent?.name || 'Root'}>
                            {currentParent?.warehouse_name || currentParent?.name || 'Root (Top Level)'}
                        </div>
                    </div>
                </div>

                <div className="clp-metric-card">
                    <div className="clp-metric-icon" style={{ background: 'var(--lp-metric-icon-bg-blue)', color: 'var(--lp-metric-icon-color-blue)' }}>
                        <Truck size={17} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div className="clp-metric-label">In-Transit Linked</div>
                        <div className="clp-metric-value" title={currentTransit?.warehouse_name || currentTransit?.name || 'None'}>
                            {currentTransit?.warehouse_name || currentTransit?.name || 'None'}
                        </div>
                    </div>
                </div>

                <div className="clp-metric-card">
                    <div className="clp-metric-icon" style={{ background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)' }}>
                        <MapPin size={17} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div className="clp-metric-label">City</div>
                        <div className="clp-metric-value" title={formData.city || 'Not Specified'}>
                            {formData.city || 'Not Specified'}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── 3. MAIN WORKSPACE WITH INLINE EDITABLE CARDS ── */}
            <div className="clp-workspace">
                <div className="clp-container">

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
                    {warehouseCustom.isSectionVisible("basic_info") && (
                    <div className={`clp-section-card ${!expandedBoxes.basic_info ? 'is-collapsed' : ''}`}>
                        <div
                            className="clp-section-header"
                            onClick={() => toggleBox('basic_info')}
                        >
                            <div className="clp-section-header-left">
                                <div className="clp-section-number-badge">01</div>
                                <div className="clp-section-title-wrap">
                                    <h2 className="clp-section-title">{warehouseCustom.getSectionLabel("basic_info", "Basic Information")}</h2>
                                    <p className="clp-section-desc">Warehouse name, company, and fundamental storage parameters</p>
                                </div>
                            </div>
                            <div>
                                {expandedBoxes.basic_info ? (
                                    <ChevronDown size={18} color="var(--lp-text-secondary)" />
                                ) : (
                                    <ChevronRight size={18} color="var(--lp-text-secondary)" />
                                )}
                            </div>
                        </div>

                        {expandedBoxes.basic_info && (
                            <div className="clp-section-body">
                                <div className="details-grid">
                                    {warehouseCustom.isFieldVisible("warehouse_name") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("warehouse_name", "Warehouse Name")}{warehouseCustom.isFieldRequired("warehouse_name", true) && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="clp-input"
                                            name="warehouse_name"
                                            value={formData.warehouse_name || ''}
                                            onChange={(e) => handleChange("warehouse_name", e.target.value)}
                                            placeholder="e.g. Central Warehouse"
                                            disabled={warehouseCustom.isFieldReadOnly("warehouse_name")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("company") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("company", "Company")}{warehouseCustom.isFieldRequired("company", true) && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <SearchableSelect
                                            options={companies.map(c => ({ value: c.id, label: c.company_name || c.name }))}
                                            value={formData.company || ''}
                                            onChange={(val) => handleChange("company", val)}
                                            placeholder="Select Company..."
                                            disabled={warehouseCustom.isFieldReadOnly("company")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("is_group") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("is_group", "Is Group Warehouse")}</span>
                                        </label>
                                        <label className="clp-checkbox-row">
                                            <input
                                                type="checkbox"
                                                checked={formData.is_group || false}
                                                onChange={(e) => handleChange("is_group", e.target.checked)}
                                                disabled={warehouseCustom.isFieldReadOnly("is_group")}
                                            />
                                            <span className="clp-checkbox-text">
                                                Is Group Warehouse (Can contain sub-warehouses)
                                            </span>
                                        </label>
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("disabled") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("disabled", "Operational Status")}</span>
                                        </label>
                                        <label className="clp-checkbox-row">
                                            <input
                                                type="checkbox"
                                                checked={formData.disabled || false}
                                                onChange={(e) => handleChange("disabled", e.target.checked)}
                                                disabled={warehouseCustom.isFieldReadOnly("disabled")}
                                            />
                                            <span className="clp-checkbox-text" style={{ color: formData.disabled ? '#ef4444' : 'inherit' }}>
                                                {formData.disabled ? "Disabled (Cannot receive or dispatch stock)" : "Active & Operational"}
                                            </span>
                                        </label>
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("is_rejected_warehouse") && (
                                    <div className="clp-form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("is_rejected_warehouse", "Is Rejected Warehouse")}</span>
                                        </label>
                                        <label className="clp-checkbox-row">
                                            <input
                                                type="checkbox"
                                                checked={formData.is_rejected_warehouse || false}
                                                onChange={(e) => handleChange("is_rejected_warehouse", e.target.checked)}
                                                disabled={warehouseCustom.isFieldReadOnly("is_rejected_warehouse")}
                                            />
                                            <span className="clp-checkbox-text">
                                                Is Rejected Warehouse (Dedicated to damaged, returned, or rejected materials)
                                            </span>
                                        </label>
                                    </div>
                                    )}

                                    {warehouseCustom.getCustomFieldsForSection("basic_info").map((cf) => (
                                        <div key={cf.fieldname} className="clp-form-group">
                                            <DynamicCustomField
                                                field={cf}
                                                value={formData.custom_fields?.[cf.fieldname]}
                                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                                labelClassName="clp-label"
                                                inputClassName="clp-input"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    )}

                    {/* SECTION 02: Classification & Hierarchy */}
                    {warehouseCustom.isSectionVisible("classification") && (
                    <div className={`clp-section-card ${!expandedBoxes.classification ? 'is-collapsed' : ''}`}>
                        <div
                            className="clp-section-header"
                            onClick={() => toggleBox('classification')}
                        >
                            <div className="clp-section-header-left">
                                <div className="clp-section-number-badge">02</div>
                                <div className="clp-section-title-wrap">
                                    <h2 className="clp-section-title">{warehouseCustom.getSectionLabel("classification", "Classification & Hierarchy")}</h2>
                                    <p className="clp-section-desc">Warehouse type, tree node relationship, in-transit routing, and ledger account</p>
                                </div>
                            </div>
                            <div>
                                {expandedBoxes.classification ? (
                                    <ChevronDown size={18} color="var(--lp-text-secondary)" />
                                ) : (
                                    <ChevronRight size={18} color="var(--lp-text-secondary)" />
                                )}
                            </div>
                        </div>

                        {expandedBoxes.classification && (
                            <div className="clp-section-body">
                                <div className="details-grid">
                                    {warehouseCustom.isFieldVisible("warehouse_type") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("warehouse_type", "Warehouse Type")}{warehouseCustom.isFieldRequired("warehouse_type") && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <SearchableSelect
                                            options={warehouseTypes.map(t => ({ value: t.id, label: t.warehouse_type_name || t.name }))}
                                            value={formData.warehouse_type || ''}
                                            onChange={(val) => handleChange("warehouse_type", val)}
                                            placeholder="Select Warehouse Type..."
                                            disabled={warehouseCustom.isFieldReadOnly("warehouse_type")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("parent_warehouse") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("parent_warehouse", "Parent Warehouse")}{warehouseCustom.isFieldRequired("parent_warehouse") && <span className="clp-required-star">*</span>}</span>
                                            {formData.parent_warehouse && (
                                                <span
                                                    style={{ color: 'var(--lp-accent-primary)', cursor: 'pointer', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                                                    onClick={() => navigate(`/warehouses/${formData.parent_warehouse}`)}
                                                    title="Open Parent Warehouse"
                                                >
                                                    View Parent <ArrowUpRight size={11} />
                                                </span>
                                            )}
                                        </label>
                                        <SearchableSelect
                                            options={filteredWarehousesList.map(w => ({ value: w.id, label: w.warehouse_name || w.name }))}
                                            value={formData.parent_warehouse || ''}
                                            onChange={(val) => handleChange("parent_warehouse", val)}
                                            placeholder="Select Parent Warehouse..."
                                            disabled={warehouseCustom.isFieldReadOnly("parent_warehouse")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("default_in_transit_warehouse") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("default_in_transit_warehouse", "Default In-Transit Warehouse")}{warehouseCustom.isFieldRequired("default_in_transit_warehouse") && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <SearchableSelect
                                            options={filteredWarehousesList.map(w => ({ value: w.id, label: w.warehouse_name || w.name }))}
                                            value={formData.default_in_transit_warehouse || ''}
                                            onChange={(val) => handleChange("default_in_transit_warehouse", val)}
                                            placeholder="Select In-Transit Warehouse..."
                                            disabled={warehouseCustom.isFieldReadOnly("default_in_transit_warehouse")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("account") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("account", "Account")}{warehouseCustom.isFieldRequired("account") && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <SearchableSelect
                                            options={accounts.map(a => ({ value: a.id || a.name, label: a.account_name || a.name }))}
                                            value={formData.account || ''}
                                            onChange={(val) => handleChange("account", val)}
                                            placeholder="Select Account..."
                                            disabled={warehouseCustom.isFieldReadOnly("account")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("customer") && (
                                    <div className="clp-form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("customer", "Customer (Subcontracting)")}{warehouseCustom.isFieldRequired("customer") && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <SearchableSelect
                                            options={customers.map(cust => ({ value: cust.id, label: cust.customer_name || cust.name }))}
                                            value={formData.customer || ''}
                                            onChange={(val) => handleChange("customer", val)}
                                            placeholder="Select Customer (if subcontracting warehouse)..."
                                            disabled={warehouseCustom.isFieldReadOnly("customer")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.getCustomFieldsForSection("classification").map((cf) => (
                                        <div key={cf.fieldname} className="clp-form-group">
                                            <DynamicCustomField
                                                field={cf}
                                                value={formData.custom_fields?.[cf.fieldname]}
                                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                                labelClassName="clp-label"
                                                inputClassName="clp-input"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    )}

                    {/* SECTION 03: Contact Details */}
                    {warehouseCustom.isSectionVisible("contact_info") && (
                    <div className={`clp-section-card ${!expandedBoxes.contact_info ? 'is-collapsed' : ''}`}>
                        <div
                            className="clp-section-header"
                            onClick={() => toggleBox('contact_info')}
                        >
                            <div className="clp-section-header-left">
                                <div className="clp-section-number-badge">03</div>
                                <div className="clp-section-title-wrap">
                                    <h2 className="clp-section-title">{warehouseCustom.getSectionLabel("contact_info", "Contact Details")}</h2>
                                    <p className="clp-section-desc">Email, phone, and direct mobile communication channels for this location</p>
                                </div>
                            </div>
                            <div>
                                {expandedBoxes.contact_info ? (
                                    <ChevronDown size={18} color="var(--lp-text-secondary)" />
                                ) : (
                                    <ChevronRight size={18} color="var(--lp-text-secondary)" />
                                )}
                            </div>
                        </div>

                        {expandedBoxes.contact_info && (
                            <div className="clp-section-body">
                                <div className="details-grid">
                                    {warehouseCustom.isFieldVisible("email_id") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("email_id", "Email ID")}{warehouseCustom.isFieldRequired("email_id") && <span className="clp-required-star">*</span>}</span>
                                            {formData.email_id && (
                                                <a
                                                    href={`mailto:${formData.email_id}`}
                                                    style={{ color: 'var(--lp-accent-primary)', fontSize: '11px', textDecoration: 'none' }}
                                                >
                                                    Send Email
                                                </a>
                                            )}
                                        </label>
                                        <input
                                            type="email"
                                            className="clp-input"
                                            name="email_id"
                                            value={formData.email_id || ''}
                                            onChange={(e) => handleChange("email_id", e.target.value)}
                                            placeholder="e.g. warehouse@example.com"
                                            disabled={warehouseCustom.isFieldReadOnly("email_id")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("phone_no") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("phone_no", "Phone No")}{warehouseCustom.isFieldRequired("phone_no") && <span className="clp-required-star">*</span>}</span>
                                            {formData.phone_no && (
                                                <a
                                                    href={`tel:${formData.phone_no}`}
                                                    style={{ color: 'var(--lp-accent-primary)', fontSize: '11px', textDecoration: 'none' }}
                                                >
                                                    Call Phone
                                                </a>
                                            )}
                                        </label>
                                        <input
                                            type="tel"
                                            className="clp-input"
                                            name="phone_no"
                                            value={formData.phone_no || ''}
                                            onChange={(e) => handleChange("phone_no", e.target.value)}
                                            placeholder="e.g. +1 555-0199"
                                            disabled={warehouseCustom.isFieldReadOnly("phone_no")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("mobile_no") && (
                                    <div className="clp-form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("mobile_no", "Mobile No")}{warehouseCustom.isFieldRequired("mobile_no") && <span className="clp-required-star">*</span>}</span>
                                            {formData.mobile_no && (
                                                <a
                                                    href={`tel:${formData.mobile_no}`}
                                                    style={{ color: 'var(--lp-accent-primary)', fontSize: '11px', textDecoration: 'none' }}
                                                >
                                                    Call Mobile
                                                </a>
                                            )}
                                        </label>
                                        <input
                                            type="tel"
                                            className="clp-input"
                                            name="mobile_no"
                                            value={formData.mobile_no || ''}
                                            onChange={(e) => handleChange("mobile_no", e.target.value)}
                                            placeholder="e.g. +1 555-0188"
                                            disabled={warehouseCustom.isFieldReadOnly("mobile_no")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.getCustomFieldsForSection("contact_info").map((cf) => (
                                        <div key={cf.fieldname} className="clp-form-group">
                                            <DynamicCustomField
                                                field={cf}
                                                value={formData.custom_fields?.[cf.fieldname]}
                                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                                labelClassName="clp-label"
                                                inputClassName="clp-input"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    )}

                    {/* SECTION 04: Address & Location */}
                    {warehouseCustom.isSectionVisible("address") && (
                    <div className={`clp-section-card ${!expandedBoxes.address_info ? 'is-collapsed' : ''}`}>
                        <div
                            className="clp-section-header"
                            onClick={() => toggleBox('address_info')}
                        >
                            <div className="clp-section-header-left">
                                <div className="clp-section-number-badge">04</div>
                                <div className="clp-section-title-wrap">
                                    <h2 className="clp-section-title">{warehouseCustom.getSectionLabel("address", "Address & Location")}</h2>
                                    <p className="clp-section-desc">Physical street location, postal area, state, and city</p>
                                </div>
                            </div>
                            <div>
                                {expandedBoxes.address_info ? (
                                    <ChevronDown size={18} color="var(--lp-text-secondary)" />
                                ) : (
                                    <ChevronRight size={18} color="var(--lp-text-secondary)" />
                                )}
                            </div>
                        </div>

                        {expandedBoxes.address_info && (
                            <div className="clp-section-body">
                                <div className="details-grid">
                                    {warehouseCustom.isFieldVisible("address_line_1") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("address_line_1", "Address Line 1")}{warehouseCustom.isFieldRequired("address_line_1") && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="clp-input"
                                            name="address_line_1"
                                            value={formData.address_line_1 || ''}
                                            onChange={(e) => handleChange("address_line_1", e.target.value)}
                                            placeholder="Street address line 1"
                                            disabled={warehouseCustom.isFieldReadOnly("address_line_1")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("address_line_2") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("address_line_2", "Address Line 2")}{warehouseCustom.isFieldRequired("address_line_2") && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="clp-input"
                                            name="address_line_2"
                                            value={formData.address_line_2 || ''}
                                            onChange={(e) => handleChange("address_line_2", e.target.value)}
                                            placeholder="Apartment, suite, unit, etc."
                                            disabled={warehouseCustom.isFieldReadOnly("address_line_2")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("city") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("city", "City")}{warehouseCustom.isFieldRequired("city") && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="clp-input"
                                            name="city"
                                            value={formData.city || ''}
                                            onChange={(e) => handleChange("city", e.target.value)}
                                            placeholder="City name"
                                            disabled={warehouseCustom.isFieldReadOnly("city")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("state") && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("state", "State")}{warehouseCustom.isFieldRequired("state") && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="clp-input"
                                            name="state"
                                            value={formData.state || ''}
                                            onChange={(e) => handleChange("state", e.target.value)}
                                            placeholder="State / Province"
                                            disabled={warehouseCustom.isFieldReadOnly("state")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.isFieldVisible("pin") && (
                                    <div className="clp-form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="clp-label">
                                            <span>{warehouseCustom.getFieldLabel("pin", "PIN Code / Postal Code")}{warehouseCustom.isFieldRequired("pin") && <span className="clp-required-star">*</span>}</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="clp-input"
                                            name="pin"
                                            value={formData.pin || ''}
                                            onChange={(e) => handleChange("pin", e.target.value)}
                                            placeholder="Postal code"
                                            disabled={warehouseCustom.isFieldReadOnly("pin")}
                                        />
                                    </div>
                                    )}

                                    {warehouseCustom.getCustomFieldsForSection("address").map((cf) => (
                                        <div key={cf.fieldname} className="clp-form-group">
                                            <DynamicCustomField
                                                field={cf}
                                                value={formData.custom_fields?.[cf.fieldname]}
                                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                disabled={warehouseCustom.isFieldReadOnly(cf.fieldname, cf.read_only)}
                                                labelClassName="clp-label"
                                                inputClassName="clp-input"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    )}

                    {/* Custom Sections */}
                    {warehouseCustom.getCustomSections().map(renderCustomSection)}

                </div>
            </div>

            {showCustomizeModal && (
                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    docType="Warehouse"
                    discoveredSections={discoveredSections}
                    onLayoutSaved={() => {
                        warehouseCustom.refetchCustomization();
                    }}
                />
            )}
        </div>
    );
}
