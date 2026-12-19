import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { CheckCircle2, Plus, Trash2, FileText, Activity, Package } from 'lucide-react';
import RecordSidebar from '../common/RecordSidebar';
import SearchableSelect from '../common/SearchableSelect';
import PermissionGuard from '../PermissionGuard';
import { usePermissions } from '../../hooks/usePermissions';

const detailCss = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .pl-form-shell {
    --pl-bg: #f8fafc;
    --pl-header-bg: #ffffff;
    --pl-header-border: #e2e8f0;
    --pl-card-bg: #ffffff;
    --pl-card-border: #e2e8f0;
    --pl-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    --pl-card-title-color: #0f172a;
    --pl-text: #0f172a;
    --pl-text-muted: #64748b;
    --pl-field-label: #334155;
    --pl-input-bg: #ffffff;
    --pl-input-border: #cbd5e1;
    --pl-input-text: #0f172a;
    --pl-info-bg: #f8fafc;
    --pl-info-border: #e2e8f0;
    --pl-table-head-bg: #f8fafc;
    --pl-table-border: #e2e8f0;
    --pl-row-border: #f1f5f9;

    background: var(--pl-bg);
    color: var(--pl-text);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    min-height: 100vh;
    width: 100%;
    display: flex;
    flex-direction: column;
  }

  html[data-theme="dark"] .pl-form-shell,
  [data-theme="dark"] .pl-form-shell {
    --pl-bg: #0D141D;
    --pl-header-bg: #0D141D;
    --pl-header-border: #1E293B;
    --pl-card-bg: #111A24;
    --pl-card-border: #263445;
    --pl-card-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    --pl-card-title-color: #F1F5F9;
    --pl-text: #F1F5F9;
    --pl-text-muted: #64748B;
    --pl-field-label: #94A3B8;
    --pl-input-bg: #1B2634;
    --pl-input-border: #293646;
    --pl-input-text: #F1F5F9;
    --pl-info-bg: #182330;
    --pl-info-border: #263445;
    --pl-table-head-bg: #151e29;
    --pl-table-border: #263445;
    --pl-row-border: #1e293b;
  }

  .clp-header, .pl-header {
    height: 52px;
    padding: 0 24px;
    background: var(--pl-header-bg);
    border-bottom: 1px solid var(--pl-header-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky;
    top: 0;
    z-index: 40;
    flex-shrink: 0;
  }

  .clp-header-left, .pl-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }
  .clp-title-row, .pl-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .clp-title, .pl-title {
    font-family: 'DM Sans', sans-serif !important;
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: var(--pl-card-title-color) !important;
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clp-status-pill, .pl-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 7px;
    border-radius: 6px;
    font-size: 9.5px;
    font-weight: 700;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .clp-status-pill.status-submitted { background: #dcfce7; color: #166534; border-color: #bbf7d0; }
  .clp-status-pill.status-completed { background: #dcfce7; color: #166534; border-color: #bbf7d0; }
  .clp-status-pill.status-cancelled { background: #fee2e2; color: #991b1b; border-color: #fecaca; }

  .clp-status-dot { width: 5px; height: 5px; border-radius: 50%; background: #f59e0b; flex-shrink: 0; }
  .clp-status-pill.status-submitted .clp-status-dot,
  .clp-status-pill.status-completed .clp-status-dot { background: #10b981; }
  .clp-status-pill.status-cancelled .clp-status-dot { background: #ef4444; }
  .clp-header-actions, .pl-header-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

  .uiverse-back-btn {
    position: relative;
    height: 28px;
    width: 88px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 9px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2); }
  .uiverse-back-btn .green-box,
  .uiverse-back-btn .back-arrow-box {
    position: absolute;
    left: 2.5px;
    top: 2.5px;
    height: 21px;
    width: 21px;
    background: #2563eb;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 4.5px;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover .green-box,
  .uiverse-back-btn:hover .back-arrow-box { width: calc(100% - 5px); background: #2563eb; }
  .uiverse-back-btn .back-arrow-icon { width: 11px; height: 11px; fill: #ffffff; stroke: none; flex-shrink: 0; }
  .uiverse-back-btn .btn-label {
    font-size: 11px;
    font-weight: 600;
    color: #1e293b;
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    position: relative;
    pointer-events: none;
    padding-left: 18px;
    font-family: 'DM Sans', sans-serif;
  }
  .uiverse-back-btn:hover .btn-label { color: #ffffff; }
  html[data-theme="dark"] .uiverse-back-btn,
  [data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn .back-arrow-box { background: #00A878; }
  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }

  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.35);
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(5, 5, 5, 0.12), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.06);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
  .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; }
  .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    border-radius: inherit;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
  }
  .primary-btn-3d .button-inner span {
    font-family: 'Inter', sans-serif;
    font-size: 11px;
    font-weight: 600;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner,
  [data-theme="dark"] .primary-btn-3d .button-inner {
    background-image: linear-gradient(135deg, #10b981, #059669) !important;
    border-color: rgba(255, 255, 255, 0.2) !important;
  }

  .pl-body {
    flex: 1;
    padding: 22px 28px 40px;
    width: 100%;
    box-sizing: border-box;
  }

  .pl-layout {
    display: flex;
    gap: 24px;
    width: 100%;
    align-items: flex-start;
  }
  .pl-main-column { flex: 1 1 0; min-width: 0; }
  .pl-summary-column {
    flex: 0 0 310px;
    min-width: 290px;
    position: sticky;
    top: 82px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .clp-section-stack { display: flex; flex-direction: column; gap: 16px; width: 100%; }
  .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    box-shadow: var(--pl-card-shadow);
    overflow: visible;
  }
  .clp-section-header {
    padding: 12px 22px;
    border-bottom: 1px solid var(--pl-card-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--pl-card-bg);
    border-radius: 11px 11px 0 0;
  }
  .clp-section-header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff;
    color: #2563eb;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25);
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }
  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15);
    color: #34d399;
    border: 1px solid rgba(0, 168, 120, 0.3);
  }
  .clp-section-title-wrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0;
    font-family: 'DM Sans', sans-serif;
  }
  .clp-section-body {
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .pl-grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    column-gap: 24px;
    row-gap: 18px;
  }
  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 24px;
    row-gap: 18px;
  }
  .pl-field-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
    position: relative;
  }
  .pl-field-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-field-label);
  }
  .pl-input {
    height: 34px !important;
    background: var(--pl-input-bg) !important;
    border: 1px solid var(--pl-input-border) !important;
    border-radius: 7px !important;
    padding: 0 10px !important;
    color: var(--pl-input-text) !important;
    font-size: 12.5px !important;
    outline: none !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: 'Inter', sans-serif !important;
  }
  .info-box {
    background: var(--pl-info-bg);
    border: 1px solid var(--pl-info-border);
    padding: 14px 16px;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .info-label {
    font-size: 11px;
    color: var(--pl-text-muted);
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 6px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .info-value {
    font-size: 14px;
    font-weight: 700;
    color: var(--pl-text);
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    width: fit-content;
    height: 22px;
    padding: 0 9px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .status-draft { background: #f1f5f9; color: #475569; }
  .status-completed { background: #dcfce7; color: #166534; }
  .status-submitted { background: #e0f2fe; color: #0284c7; }
  .status-cancelled { background: #fee2e2; color: #991b1b; }

  .pl-table-wrap {
    border: 1px solid var(--pl-table-border);
    border-radius: 8px;
    overflow: hidden;
  }
  .pl-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .pl-table th {
    background: var(--pl-table-head-bg);
    padding: 11px 16px;
    font-size: 11px;
    font-weight: 700;
    color: var(--pl-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border-bottom: 1px solid var(--pl-table-border);
  }
  .pl-table td {
    padding: 13px 16px;
    font-size: 13px;
    color: var(--pl-text);
    border-bottom: 1px solid var(--pl-row-border);
  }
  .pl-table tr:last-child td { border-bottom: none; }
  .empty-items { text-align: center; padding: 32px; color: var(--pl-text-muted); font-size: 13px; }

  /* Live Summary Sidebar (Matching ContactDetailsPage) */
  .ls-panel {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    overflow-y: auto;
    max-height: calc(100vh - 110px);
    box-shadow: var(--pl-card-shadow);
    scrollbar-width: none;
  }
  .ls-panel::-webkit-scrollbar { display: none; }
  .ls-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 16px 11px;
    border-bottom: 1px solid #f1f5f9;
  }
  .ls-panel-title-wrap { display: flex; align-items: center; gap: 7px; }
  .ls-panel-icon, .ls-row-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    flex-shrink: 0;
    background: #eff6ff;
    color: #2563eb;
  }
  .ls-row-icon { width: 22px; height: 22px; border-radius: 5px; }
  html[data-theme="dark"] .ls-panel-icon,
  html[data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #00A878 !important;
  }
  .ls-panel-heading {
    font-size: 11px;
    font-weight: 600;
    color: var(--pl-card-title-color);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .ls-panel-id {
    font-size: 11px;
    font-weight: 600;
    color: var(--pl-text-muted);
    max-width: 145px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ls-section { border-bottom: 1px solid #f1f5f9; }
  .ls-section:last-child { border-bottom: none; }
  .ls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    cursor: pointer;
    user-select: none;
    transition: background 0.15s;
  }
  .ls-row:hover { background: rgba(59, 130, 246, 0.04); }
  .ls-row-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .ls-row-label { font-size: 12.5px; font-weight: 600; color: var(--pl-field-label); white-space: nowrap; }
  .ls-row-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
  .ls-row-preview { font-size: 11.5px; font-weight: 600; color: var(--pl-text-muted); max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ls-chevron { width: 14px; height: 14px; color: var(--pl-text-muted); transition: transform 0.22s ease; }
  .ls-chevron.open { transform: rotate(90deg); }
  .ls-body { overflow: hidden; max-height: 0; transition: max-height 0.28s ease; }
  .ls-body.open { max-height: 600px; }
  .ls-body-inner { padding: 4px 16px 12px; border-top: 1px solid #f1f5f9; }
  .ls-kv { display: flex; justify-content: space-between; align-items: baseline; padding: 6px 0; border-bottom: 1px solid #f8fafc; gap: 8px; }
  .ls-kv:last-child { border-bottom: none; }
  .ls-k { font-size: 11px; color: var(--pl-text-muted); font-weight: 500; white-space: nowrap; }
  .ls-v { font-size: 12px; font-weight: 600; color: var(--pl-text); text-align: right; word-break: break-word; max-width: 170px; }

  html[data-theme="dark"] .ls-panel-head, [data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-section, [data-theme="dark"] .ls-section { border-color: #1E293B; }
  html[data-theme="dark"] .ls-body-inner, [data-theme="dark"] .ls-body-inner { border-color: #1E293B; }
  html[data-theme="dark"] .ls-kv, [data-theme="dark"] .ls-kv { border-color: #182330; }

  /* Record Actions in sidebar */
  .ls-record-wrap { background: transparent; border: none; box-shadow: none; border-radius: 0; margin-top: 0; border-top: none; }
  .ls-record-head { display: flex; align-items: center; gap: 8px; padding: 13px 16px 8px; border-bottom: none; }
  .ls-record-heading {
    font-size: 11px;
    font-weight: 600;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-record-body { padding: 4px 0 6px; }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #CBD5E1; }
  .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 16px !important; }
  .ls-record-body > div > div { border-bottom-color: #f1f5f9 !important; }
  html[data-theme="dark"] .ls-record-body > div > div { border-bottom-color: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body span { color: #CBD5E1 !important; }
  html[data-theme="dark"] .ls-record-body svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button { background: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body button svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button:hover { background: #334155 !important; }

  @media (max-width: 1080px) {
    .pl-layout { flex-direction: column; gap: 20px; }
    .pl-summary-column { flex: 1 1 auto; width: 100%; min-width: 0; position: static; }
  }
  @media (max-width: 768px) {
    .pl-grid-3, .pl-grid-2 { grid-template-columns: 1fr !important; column-gap: 0 !important; }
    .pl-body { padding: 12px !important; }
    .pl-main-column { width: 100%; max-width: 100%; min-width: 0; }
    .clp-header, .pl-header {
      padding: 8px 12px !important;
      height: auto !important;
      min-height: 52px !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
    }
    .clp-header-left, .pl-header-left, .clp-title-row, .pl-title-row {
      gap: 6px !important;
      min-width: 0 !important;
      flex: 1 1 auto !important;
      flex-wrap: nowrap !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn { width: 78px !important; padding-right: 7px !important; }
    .clp-title, .pl-title { font-size: 13px !important; min-width: 0 !important; }
    .clp-header-actions, .pl-header-actions {
      width: auto !important;
      flex-shrink: 0 !important;
    }
    .clp-section-card { width: 100%; max-width: 100%; }
    .clp-section-header { padding: 10px 14px; }
    .clp-section-body { padding: 14px; }
    .pl-table-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
  }
`;

const EstimationDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { hasPermission } = usePermissions();
    const canSubmitEstimation = hasPermission('Estimation', 'submit');
    const canCancelEstimation = hasPermission('Estimation', 'cancel');
    const canWriteEstimation = hasPermission('Estimation', 'write');
    const [estimation, setEstimation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [focusedRateIndex, setFocusedRateIndex] = useState(null);
    const [focusedAmountIndex, setFocusedAmountIndex] = useState(null);
    const [basedOnTypes, setBasedOnTypes] = useState([]);
    const [itemsList, setItemsList] = useState([]);
    const [openSections, setOpenSections] = useState({ overview: true, items: false });
    const [assignedTo, setAssignedTo] = useState("");
    const [tags, setTags] = useState([]);
    const [ownerOptions, setOwnerOptions] = useState([]);

    const toggleSidebarSection = (key) => {
        setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
    };

    useEffect(() => {
        fetchEstimation();
        fetchBasedOnTypes();
        fetchItems();
    }, [id]);

    const fetchBasedOnTypes = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimation-based-on/lookup`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setBasedOnTypes(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error('Failed to fetch based-on types:', err);
        }
    };

    const fetchItems = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/items/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setItemsList(Array.isArray(data) ? data : (data.items || data.data || []));
            }
        } catch (err) {
            console.error('Failed to fetch items:', err);
        }
    };

    const addDetailRow = () => {
        setEstimation(prev => ({
            ...prev,
            quotation_details: [
                ...(prev?.quotation_details || []),
                { item: '', description: '', qty: 1, rate: 0, amount: 0 }
            ]
        }));
    };

    const removeDetailRow = (index) => {
        setEstimation(prev => {
            const current = prev?.quotation_details || [];
            if (current.length <= 1) return prev;
            return {
                ...prev,
                quotation_details: current.filter((_, i) => i !== index)
            };
        });
    };

    const updateDetailRow = (index, field, value) => {
        setEstimation(prev => {
            const newDetails = [...(prev?.quotation_details || [])];
            const updatedRow = { ...newDetails[index], [field]: value };
            if (field === 'qty' || field === 'rate') {
                const qty = parseFloat(field === 'qty' ? value : updatedRow.qty) || 0;
                const rate = parseFloat(field === 'rate' ? value : updatedRow.rate) || 0;
                updatedRow.amount = qty * rate;
            }
            newDetails[index] = updatedRow;
            return { ...prev, quotation_details: newDetails };
        });
    };

    const handleSave = async () => {
        if (!estimation) return;
        const missingFields = [];
        if (!estimation.estimation_id || !String(estimation.estimation_id).trim()) missingFields.push('Estimation ID');
        if (!estimation.date || !String(estimation.date).trim()) missingFields.push('Date');
        if (!estimation.status || !String(estimation.status).trim()) missingFields.push('Status');
        if ((estimation.quotation_details || []).some(row => !row.item || !String(row.item).trim())) {
            missingFields.push('Item Code (in Estimation Items)');
        }
        if (missingFields.length > 0) {
            alert(`Please fill in all required fields:\n• ${missingFields.join('\n• ')}`);
            return;
        }

        setSaving(true);
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimations/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(estimation)
            });
            if (res.ok) {
                const savedData = await res.json();
                setEstimation(savedData);
                alert('Saved successfully!');
            } else {
                const errData = await res.json().catch(() => ({}));
                const errMsg = typeof errData.detail === 'object' ? JSON.stringify(errData.detail) : (errData.detail || 'Failed to save estimation');
                alert(`Error: ${errMsg}`);
            }
        } catch (err) {
            console.error('Failed to save estimation:', err);
            alert('Network error while saving estimation.');
        } finally {
            setSaving(false);
        }
    };

    const fetchEstimation = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimations/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setEstimation(data);
                if (data.assigned_to) setAssignedTo(data.assigned_to);
                if (data.tags) {
                    setTags(Array.isArray(data.tags) ? data.tags : String(data.tags).split(",").map(t => t.trim()).filter(Boolean));
                }
            }
            try {
                const usersRes = await fetch(`${API_BASE_URL}/users`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (usersRes.ok) {
                    const usersData = await usersRes.json();
                    const list = Array.isArray(usersData) ? usersData : (usersData.data || []);
                    setOwnerOptions(list.map(u => ({ email: u.email, name: u.full_name || u.name || u.email })));
                }
            } catch (userErr) {
                console.error("Error fetching users for record sidebar:", userErr);
            }
        } catch (error) {
            console.error('Failed to fetch estimation:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div style={{ padding: '40px', fontFamily: 'Inter', color: '#64748b' }}>Loading...</div>;
    }

    if (!estimation) {
        return <div style={{ padding: '40px', fontFamily: 'Inter', color: '#d9534f' }}>Estimation not found.</div>;
    }

    const detailsList = estimation.quotation_details || [];
    const totalQty = detailsList.reduce((acc, d) => acc + (parseFloat(d.qty) || 0), 0);
    const totalAmount = detailsList.reduce((acc, d) => acc + (parseFloat(d.amount) || 0), 0);

    return (
        <>
            <style>{detailCss}</style>
            <div className="pl-form-shell">
                {/* Sticky Top Header (Matching Contact Detail Page) */}
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <div className="clp-title-row pl-title-row">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={() => navigate('/estimations')}
                            >
                                <div className="back-arrow-box green-box">
                                    <svg className="back-arrow-icon" viewBox="0 0 24 24">
                                        <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                                    </svg>
                                </div>
                                <span className="btn-label">Go Back</span>
                            </button>

                            <h1 className="clp-title pl-title">
                                {estimation.estimation_id || getDoctypeAlias('Estimation')}
                            </h1>
                            <div className={`clp-status-pill pl-status-pill ${estimation.status === 'Submitted' ? 'status-submitted' :
                                estimation.status === 'Completed' ? 'status-completed' :
                                    estimation.status === 'Cancelled' ? 'status-cancelled' : ''
                                }`}>
                                <div className="clp-status-dot" />
                                {estimation.status || 'Draft'}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        <PermissionGuard doctype="Estimation" action="write">
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <CheckCircle2 size={12} />
                                            {saving ? 'Saving...' : 'Save'}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        </PermissionGuard>
                    </div>
                </div>

                {/* 2-Column Workspace Layout */}
                <div className="pl-body">
                    <div className="pl-layout">
                        {/* Left Column: Separated Section Cards */}
                        <div className="pl-main-column">
                            <div className="clp-section-stack">
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <span className="clp-section-number-badge">01</span>
                                            <div className="clp-section-title-wrap">
                                                <h2 className="clp-section-title">{getDoctypeAlias('Estimation')} Details</h2>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-grid-3">
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">Estimation ID</label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    value={estimation.estimation_id || ''}
                                                    readOnly
                                                />
                                            </div>
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">Based On</label>
                                                <SearchableSelect
                                                    value={estimation.based_on || ''}
                                                    onChange={(val) => setEstimation(prev => ({ ...prev, based_on: val }))}
                                                    options={basedOnTypes.map(t => ({ value: t.name, label: t.name }))}
                                                    placeholder="-- Select Type --"
                                                    onCreateNew={() => {
                                                        navigate(`/estimation-based-on/new?returnTo=${encodeURIComponent(`/estimations/view/${id}`)}`);
                                                    }}
                                                    createNewText={`+ Create New ${getDoctypeAlias('Type')}`}
                                                    className="pl-input pl-select"
                                                />
                                            </div>
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">Date</label>
                                                <input
                                                    type="date"
                                                    className="pl-input"
                                                    value={estimation.date || ''}
                                                    onChange={(e) => setEstimation(prev => ({ ...prev, date: e.target.value }))}
                                                />
                                            </div>
                                        </div>

                                        <div className="pl-grid-2">
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">Quotation ID</label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    value={estimation.quotation_id || ''}
                                                    onChange={(e) => setEstimation(prev => ({ ...prev, quotation_id: e.target.value }))}
                                                />
                                            </div>
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">Status</label>
                                                <select
                                                    className="pl-input pl-select"
                                                    value={estimation.status || 'Draft'}
                                                    onChange={(e) => setEstimation(prev => ({ ...prev, status: e.target.value }))}
                                                    disabled={!canWriteEstimation && !canSubmitEstimation && !canCancelEstimation}
                                                >
                                                    {(estimation.status === 'Draft' || canWriteEstimation) && (
                                                        <option value="Draft">Draft</option>
                                                    )}
                                                    {(estimation.status === 'Submitted' || canSubmitEstimation) && (
                                                        <option value="Submitted">Submitted</option>
                                                    )}
                                                    {(estimation.status === 'Cancelled' || canCancelEstimation) && (
                                                        <option value="Cancelled">Cancelled</option>
                                                    )}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <span className="clp-section-number-badge">02</span>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Estimation Items</h3>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            className="pl-btn-secondary"
                                            style={{
                                                height: '28px',
                                                padding: '0 10px',
                                                borderRadius: '7px',
                                                border: '1px solid var(--pl-input-border)',
                                                background: 'var(--pl-input-bg)',
                                                color: 'var(--pl-text)',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '5px'
                                            }}
                                            onClick={addDetailRow}
                                        >
                                            <Plus size={13} /> Add Row
                                        </button>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-table-wrap">
                                            <table className="pl-table">
                                                <thead>
                                                    <tr>
                                                        <th>Item Code</th>
                                                        <th>Description</th>
                                                        <th style={{ textAlign: 'right' }}>Qty</th>
                                                        <th style={{ textAlign: 'right' }}>Rate</th>
                                                        <th style={{ textAlign: 'right' }}>Amount</th>
                                                        <th style={{ width: 44, textAlign: 'center' }}>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {detailsList.length > 0 ? (
                                                        detailsList.map((detail, idx) => (
                                                            <tr key={idx}>
                                                                <td>
                                                                    <SearchableSelect
                                                                        value={detail.item || ''}
                                                                        onChange={(val) => {
                                                                            const matchedItem = itemsList.find(i => i.item_code === val || i.item_name === val || i.name === val);
                                                                            setEstimation(prev => {
                                                                                const newDetails = [...(prev?.quotation_details || [])];
                                                                                const currentQty = parseFloat(newDetails[idx]?.qty) || 1;
                                                                                const itemRate = matchedItem ? (parseFloat(matchedItem.selling_price || matchedItem.standard_rate || matchedItem.rate) || 0) : 0;
                                                                                newDetails[idx] = {
                                                                                    ...newDetails[idx],
                                                                                    item: val,
                                                                                    description: matchedItem ? (matchedItem.description || matchedItem.item_name || matchedItem.name || '') : (newDetails[idx]?.description || ''),
                                                                                    rate: itemRate,
                                                                                    amount: currentQty * itemRate
                                                                                };
                                                                                return { ...prev, quotation_details: newDetails };
                                                                            });
                                                                        }}
                                                                        options={itemsList.map(item => ({ value: item.item_code || item.item_name || item.name, label: item.item_code || item.item_name || item.name }))}
                                                                        placeholder="Search/Type Item..."
                                                                        className="pl-input pl-select"
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="text"
                                                                        className="pl-input"
                                                                        value={detail.description || ''}
                                                                        onChange={(e) => updateDetailRow(idx, 'description', e.target.value)}
                                                                    />
                                                                </td>
                                                                <td style={{ width: 88 }}>
                                                                    <input
                                                                        type="number"
                                                                        className="pl-input"
                                                                        style={{ textAlign: 'right' }}
                                                                        value={detail.qty === undefined ? 1 : detail.qty}
                                                                        onChange={(e) => updateDetailRow(idx, 'qty', e.target.value)}
                                                                    />
                                                                </td>
                                                                <td style={{ width: 108 }}>
                                                                    <input
                                                                        type={focusedRateIndex === idx ? "number" : "text"}
                                                                        step="0.01"
                                                                        className="pl-input"
                                                                        style={{ textAlign: 'right' }}
                                                                        value={focusedRateIndex === idx ? (detail.rate ?? '') : Number(detail.rate || 0).toFixed(2)}
                                                                        onFocus={() => setFocusedRateIndex(idx)}
                                                                        onBlur={() => setFocusedRateIndex(null)}
                                                                        onChange={(e) => updateDetailRow(idx, 'rate', e.target.value)}
                                                                    />
                                                                </td>
                                                                <td style={{ width: 120 }}>
                                                                    <input
                                                                        type={focusedAmountIndex === idx ? "number" : "text"}
                                                                        step="0.01"
                                                                        className="pl-input"
                                                                        style={{ textAlign: 'right' }}
                                                                        value={focusedAmountIndex === idx ? (detail.amount ?? '') : Number(detail.amount || 0).toFixed(2)}
                                                                        onFocus={() => setFocusedAmountIndex(idx)}
                                                                        onBlur={() => setFocusedAmountIndex(null)}
                                                                        onChange={(e) => updateDetailRow(idx, 'amount', parseFloat(e.target.value) || 0)}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: 'center' }}>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removeDetailRow(idx)}
                                                                        disabled={detailsList.length <= 1}
                                                                        title="Remove Row"
                                                                        style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: detailsList.length <= 1 ? 'not-allowed' : 'pointer', opacity: detailsList.length <= 1 ? 0.35 : 1 }}
                                                                    >
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    ) : (
                                                        <tr>
                                                            <td colSpan="6" className="empty-items">No items found for this estimation</td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Live Summary Sidebar */}
                        <aside className="pl-summary-column">
                            <div className="ls-panel">
                                <div className="ls-panel-head">
                                    <div className="ls-panel-title-wrap">
                                        <div className="ls-panel-icon">
                                            <FileText size={13} />
                                        </div>
                                        <span className="ls-panel-heading">Live Summary</span>
                                    </div>
                                    <span className="ls-panel-id" title={estimation.estimation_id || `#${id}`}>
                                        {estimation.estimation_id || `#${id}`}
                                    </span>
                                </div>

                                {/* Section 1: Estimation Overview */}
                                <div className="ls-section">
                                    <div className="ls-row" onClick={() => toggleSidebarSection('overview')}>
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <Activity size={12} />
                                            </div>
                                            <span className="ls-row-label">Estimation Overview</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{estimation.status || 'Draft'}</span>
                                            <svg className={`ls-chevron${openSections.overview ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className={`ls-body${openSections.overview ? ' open' : ''}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">ID</span>
                                                <span className="ls-v">{estimation.estimation_id || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Based On</span>
                                                <span className="ls-v">{estimation.based_on || 'N/A'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Quotation ID</span>
                                                <span className="ls-v">{estimation.quotation_id || 'None'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Date</span>
                                                <span className="ls-v">{estimation.date || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Status</span>
                                                <span className="ls-v">{estimation.status || 'Draft'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: Items Breakdown */}
                                <div className="ls-section">
                                    <div className="ls-row" onClick={() => toggleSidebarSection('items')}>
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <Package size={12} />
                                            </div>
                                            <span className="ls-row-label">Items Breakdown</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{detailsList.length} {detailsList.length === 1 ? 'Item' : 'Items'}</span>
                                            <svg className={`ls-chevron${openSections.items ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className={`ls-body${openSections.items ? ' open' : ''}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Items</span>
                                                <span className="ls-v">{detailsList.length}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Qty</span>
                                                <span className="ls-v">{totalQty}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Amount</span>
                                                <span className="ls-v">${totalAmount.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Record Actions Section in Live Summary */}
                                <div className="ls-record-wrap">
                                    <div className="ls-record-head">
                                        <div className="ls-panel-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                                <circle cx="9" cy="7" r="4" />
                                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                            </svg>
                                        </div>
                                        <span className="ls-record-heading">Record Actions</span>
                                    </div>
                                    <div className="ls-record-body">
                                        <RecordSidebar
                                            doctype="estimations"
                                            docId={id}
                                            assignedTo={assignedTo}
                                            onAssignedTo={(email) => setAssignedTo(email)}
                                            ownerOptions={ownerOptions}
                                            tags={Array.isArray(tags) ? tags.join(", ") : (tags || "")}
                                            onTagsChange={(newTags) => {
                                                setTags(typeof newTags === 'string' ? newTags.split(",").map(t => t.trim()).filter(Boolean) : newTags);
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </>
    );
};

export default EstimationDetail;
