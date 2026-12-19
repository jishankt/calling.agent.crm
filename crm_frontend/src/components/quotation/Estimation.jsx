import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';
import ItemModal from '../item/ItemModal';
import PermissionGuard from '../PermissionGuard';
import { usePermissions } from '../../hooks/usePermissions';

const css = `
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
    --pl-btn-secondary-bg: #ffffff;
    --pl-btn-secondary-border: #cbd5e1;
    --pl-btn-secondary-text: #334155;
    --pl-btn-secondary-hover-bg: #f8fafc;
    --pl-table-head-bg: #f8fafc;
    --pl-table-border: #e2e8f0;
    --pl-row-border: #f1f5f9;
    --pl-scrollbar-thumb: #cbd5e1;

    background: var(--pl-bg);
    color: var(--pl-text);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    height: 100vh;
    overflow: hidden;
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
    --pl-btn-secondary-bg: #182230;
    --pl-btn-secondary-border: #263445;
    --pl-btn-secondary-text: #CBD5E1;
    --pl-btn-secondary-hover-bg: #222d3d;
    --pl-table-head-bg: #151e29;
    --pl-table-border: #263445;
    --pl-row-border: #1e293b;
    --pl-scrollbar-thumb: #263445;
  }

  /* Sticky Top Header */
  .clp-header, .pl-header {
    height: 52px;
    background: var(--pl-header-bg);
    border-bottom: 1px solid var(--pl-header-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    flex-shrink: 0;
    z-index: 40;
    box-sizing: border-box;
    width: 100%;
  }

  .clp-header-left, .pl-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* Back Button */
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
  .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }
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
  .uiverse-back-btn:hover .back-arrow-box {
    width: calc(100% - 5px);
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 11px;
    height: 11px;
    fill: #ffffff;
    stroke: none;
    flex-shrink: 0;
  }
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
  [data-theme="dark"] .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover,
  [data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
  }
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
  html[data-theme="dark"] .uiverse-back-btn:hover .btn-label,
  [data-theme="dark"] .uiverse-back-btn:hover .btn-label { color: #ffffff; }

  .clp-title-row, .pl-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }
  .clp-title, .pl-title {
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: var(--pl-card-title-color) !important;
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif !important;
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
    flex-shrink: 0;
  }
  .clp-status-pill.status-submitted { background: #dcfce7; color: #166534; border-color: #bbf7d0; }
  .clp-status-pill.status-cancelled { background: #fee2e2; color: #991b1b; border-color: #fecaca; }
  .clp-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #f59e0b;
    flex-shrink: 0;
  }
  .clp-status-pill.status-submitted .clp-status-dot { background: #10b981; }
  .clp-status-pill.status-cancelled .clp-status-dot { background: #ef4444; }
  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .pl-btn-secondary {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    min-height: 28px;
    padding: 0 11px;
    border-radius: 6px;
    border: 1px solid var(--pl-btn-secondary-border);
    background: var(--pl-btn-secondary-bg);
    color: var(--pl-btn-secondary-text);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
    font-family: 'DM Sans', sans-serif;
  }
  .pl-btn-secondary:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }

  /* 3D Primary Button */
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
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    box-shadow: 0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12);
  }
  .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1); }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 11px !important;
    height: 27px !important;
    min-height: 27px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition: box-shadow 300ms ease, clip-path 250ms ease, transform 250ms ease;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
  }
  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    font-weight: 600;
    font-size: 11px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner {
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
  }

  .pl-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 40px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    margin: 0;
    box-sizing: border-box;
  }
  .pl-body::-webkit-scrollbar { width: 6px; }
  .pl-body::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  .clp-section-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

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

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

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
  .pl-field-label .req { color: #ef4444; margin-left: 2px; font-weight: 700; }

  .pl-input, .pl-select {
    height: 34px !important;
    background: var(--pl-input-bg) !important;
    border: 1px solid var(--pl-input-border) !important;
    border-radius: 7px !important;
    padding: 0 10px !important;
    color: var(--pl-input-text) !important;
    font-size: 12.5px !important;
    outline: none !important;
    transition: border-color 0.2s, box-shadow 0.2s !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: 'Inter', sans-serif !important;
  }
  .pl-input:focus, .pl-select:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
  }
  html[data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-select:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.2) !important;
  }

  .pl-table-wrap {
    border: 1px solid var(--pl-table-border);
    border-radius: 8px;
    overflow: visible;
  }
  .pl-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 600px;
  }
  .pl-table th {
    background: var(--pl-table-head-bg);
    padding: 10px 13px;
    font-size: 11px;
    font-weight: 700;
    color: var(--pl-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border-bottom: 1px solid var(--pl-table-border);
    text-align: left;
    white-space: nowrap;
  }
  .pl-table td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--pl-row-border);
    vertical-align: middle;
  }
  .pl-table tr:last-child td { border-bottom: none; }

  .trash-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    color: #94a3b8;
    padding: 6px;
    border-radius: 6px;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.15); }

  @media (max-width: 900px) {
    .pl-grid-3 { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 768px) {
    .pl-grid-3, .pl-grid-2 { grid-template-columns: 1fr !important; column-gap: 0 !important; }
    .pl-body { padding: 14px; }
    .clp-header, .pl-header {
      padding: 0 12px !important;
      height: 52px !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
    }
    .clp-header-left, .pl-header-left, .clp-title-row, .pl-title-row {
      gap: 8px !important;
      min-width: 0 !important;
      flex: 1 1 auto !important;
      overflow: hidden !important;
    }
    .clp-header-actions, .pl-header-actions {
      width: auto !important;
      flex-shrink: 0 !important;
    }
    .clp-section-header { padding: 10px 14px; }
    .clp-section-body { padding: 14px; }
    .pl-table-wrap { overflow-x: auto; }
  }
`;

const Estimation = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const isEditMode = Boolean(id);
    const { hasPermission } = usePermissions();
    const canSubmitEstimation = hasPermission('Estimation', 'submit');
    const canCancelEstimation = hasPermission('Estimation', 'cancel');
    const canWriteEstimation = hasPermission('Estimation', isEditMode ? 'write' : 'create');

    const [form, setForm] = useState({
        estimation_id: '',
        based_on: '',
        quotation_id: '',
        date: '',
        status: '',
        quotation_details: []
    });

    const [basedOnTypes, setBasedOnTypes] = useState([]);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [itemsList, setItemsList] = useState([]);
    const [focusedRateIndex, setFocusedRateIndex] = useState(null);
    const [focusedAmountIndex, setFocusedAmountIndex] = useState(null);

    const [showItemModal, setShowItemModal] = useState(() => {
        return sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('estimation') || sessionStorage.getItem('itemReturnUrl')?.includes('estimation'));
    });
    const [pendingItemRowIndex, setPendingItemRowIndex] = useState(() => {
        const savedIdx = sessionStorage.getItem('itemModalPendingIndex');
        return savedIdx !== null && savedIdx !== undefined ? parseInt(savedIdx, 10) : null;
    });

    useEffect(() => {
        if (sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('estimation') || sessionStorage.getItem('itemReturnUrl')?.includes('estimation'))) {
            setShowItemModal(true);
        }
    }, [location]);

    useEffect(() => {
        fetchBasedOnTypes();
        fetchItems();
        if (isEditMode) {
            fetchEstimation();
        } else {
            const searchParams = new URLSearchParams(location.search);
            const basedOnParam = searchParams.get('based_on');
            const quotationIdParam = searchParams.get('quotation_id');

            let draftForm = null;
            const savedDraft = sessionStorage.getItem('estimationFormDraft');
            if (savedDraft) {
                try { draftForm = JSON.parse(savedDraft); } catch (e) { }
                sessionStorage.removeItem('estimationFormDraft');
            }

            let prefillDetails = [];
            const savedPrefill = sessionStorage.getItem('estPrefillData');
            if (savedPrefill) {
                try {
                    const parsed = JSON.parse(savedPrefill);
                    if (parsed.items && Array.isArray(parsed.items)) {
                        prefillDetails = parsed.items.map(item => ({
                            item: item.item_name || item.item_code || '',
                            description: item.description || item.item_name || '',
                            qty: item.qty || 1,
                            rate: item.rate || item.standard_rate || 0,
                            amount: item.amount || 0,
                            id: Date.now() + Math.random()
                        }));
                    }
                } catch (e) { }
                sessionStorage.removeItem('estPrefillData');
            }

            const hasPrefill = Boolean(basedOnParam || quotationIdParam || savedPrefill);
            fetchSeries(hasPrefill);

            setForm(prev => ({
                ...prev,
                ...(draftForm || {}),
                based_on: basedOnParam || (draftForm ? draftForm.based_on : prev.based_on),
                quotation_id: quotationIdParam || (draftForm ? draftForm.quotation_id : prev.quotation_id),
                date: (draftForm ? draftForm.date : prev.date) || (hasPrefill ? new Date().toISOString().split('T')[0] : ''),
                status: (draftForm ? draftForm.status : prev.status) || (hasPrefill ? 'Draft' : ''),
                quotation_details: prefillDetails.length > 0 ? prefillDetails : (draftForm ? draftForm.quotation_details : prev.quotation_details)
            }));
        }
    }, [id, location.search]);

    const fetchBasedOnTypes = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimation-based-on/lookup`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setBasedOnTypes(data);
            }
        } catch (error) {
            console.error('Failed to fetch based on types:', error);
        }
    };

    const fetchSeries = async (autoSelectFirst = false) => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/naming-series-setup/Estimation`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                if (data && data.series_list) {
                    const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
                    setSeriesOptions(seriesArray);
                    if (autoSelectFirst) {
                        setForm(prev => ({ ...prev, estimation_id: prev.estimation_id || seriesArray[0] || '' }));
                    }
                }
            }
        } catch (error) {
            console.error('Failed to fetch naming series:', error);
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
                setItemsList(data);
            }
        } catch (error) {
            console.error('Failed to fetch items:', error);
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
                setForm(data);
            }
        } catch (error) {
            console.error('Failed to fetch estimation:', error);
        }
    };

    const validateEstimationForm = () => {
        const missingFields = [];
        if (!form.estimation_id || !String(form.estimation_id).trim()) missingFields.push('Estimation ID');
        if (!form.date || !String(form.date).trim()) missingFields.push('Date');
        if (!form.status || !String(form.status).trim()) missingFields.push('Status');
        if (form.quotation_details.some(row => !row.item || !String(row.item).trim())) {
            missingFields.push('Item Code (in Quotation Details)');
        }
        if (missingFields.length > 0) {
            alert(`Please fill in all required fields:\n• ${missingFields.join('\n• ')}`);
            return false;
        }
        return true;
    };

    const handleSave = async (e) => {
        e.preventDefault();

        if (!validateEstimationForm()) return;

        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const url = isEditMode ? `${API_BASE_URL}/estimations/${id}` : `${API_BASE_URL}/estimations/`;
            const method = isEditMode ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(form)
            });

            if (res.ok) {
                const savedData = await res.json();
                if (!isEditMode) {
                    alert('Estimation created successfully!');
                    navigate(`/estimations/${savedData.id}`);
                } else {
                    alert('Saved successfully!');
                    setForm(savedData);
                }
            } else {
                const errData = await res.json().catch(() => ({}));
                let errMsg = errData.detail || 'Failed to save estimation';
                if (typeof errMsg === 'object') {
                    errMsg = JSON.stringify(errMsg);
                }
                alert(`Error: ${errMsg}`);
                console.error('Failed to save:', errMsg);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateEstimationForm()) return;

        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const url = `${API_BASE_URL}/estimations/${id}`;
            const method = 'PUT';

            const payload = { ...form, status: 'Submitted' };

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const savedData = await res.json();
                alert('Estimation Submitted successfully!');
                setForm(savedData);
            } else {
                const errData = await res.json().catch(() => ({}));
                let errMsg = errData.detail || 'Failed to submit estimation';
                if (typeof errMsg === 'object') {
                    errMsg = JSON.stringify(errMsg);
                }
                alert(`Error: ${errMsg}`);
                console.error('Failed to submit:', errMsg);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const addDetailRow = () => {
        setForm(prev => ({
            ...prev,
            quotation_details: [
                ...prev.quotation_details,
                { item: '', description: '', qty: 1, rate: 0, amount: 0, id: Date.now() + Math.random() }
            ]
        }));
    };

    const updateDetailRow = (index, field, value) => {
        setForm(prev => {
            const newDetails = [...prev.quotation_details];
            const row = { ...newDetails[index], [field]: value };

            if (field === 'qty' || field === 'rate') {
                const qty = parseFloat(row.qty) || 0;
                const rate = parseFloat(row.rate) || 0;
                row.amount = qty * rate;
            }

            newDetails[index] = row;
            return { ...prev, quotation_details: newDetails };
        });
    };

    const removeDetailRow = (index) => {
        const newDetails = form.quotation_details.filter((_, i) => i !== index);
        setForm(prev => ({ ...prev, quotation_details: newDetails }));
    };

    return (
        <>
            <style>{css}</style>
            <div className="pl-form-shell">
                {/* Sticky Top Header (Matching Contact Create Page) */}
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
                                {isEditMode ? (form.estimation_id || 'Edit Estimation') : 'New Estimation'}
                            </h1>
                            <div className={`clp-status-pill pl-status-pill ${form.status === 'Submitted' ? 'status-submitted' :
                                form.status === 'Cancelled' ? 'status-cancelled' : ''
                                }`}>
                                <div className="clp-status-dot" />
                                {form.status || 'Draft'}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        {form.status !== 'Cancelled' && (
                            <PermissionGuard doctype="Estimation" action={isEditMode ? "write" : "create"}>
                                <button
                                    type="button"
                                    className="primary-btn-3d clp-save-btn-compact"
                                    onClick={handleSave}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <CheckCircle2 size={12} />
                                                Save
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </PermissionGuard>
                        )}
                    </div>
                </div>

                {/* Section Cards Stack */}
                <div className="pl-body">
                    <div className="clp-section-stack">
                        {/* SECTION 01: ESTIMATION DETAILS */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">01</div>
                                    <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">{getDoctypeAlias('Estimation')} Details</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="clp-section-body">
                                <div className="pl-grid-3">
                                    <div className="pl-field-group">
                                        <label className="pl-field-label">Estimation ID <span className="req">*</span></label>
                                        {isEditMode ? (
                                            <input
                                                type="text"
                                                className="pl-input"
                                                value={form.estimation_id}
                                                disabled
                                            />
                                        ) : (
                                            <select
                                                className="pl-input pl-select"
                                                value={form.estimation_id}
                                                onChange={e => setForm({ ...form, estimation_id: e.target.value })}
                                            >
                                                <option value="">-- Select Series --</option>
                                                {seriesOptions.map((opt, i) => (
                                                    <option key={i} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        )}
                                    </div>

                                    <div className="pl-field-group">
                                        <label className="pl-field-label">Based On</label>
                                        <SearchableSelect
                                            value={form.based_on}
                                            onChange={(val) => setForm({ ...form, based_on: val })}
                                            options={basedOnTypes.map(t => ({ value: t.name, label: t.name }))}
                                            placeholder="-- Select Type --"
                                            onCreateNew={() => {
                                                sessionStorage.setItem('estimationFormDraft', JSON.stringify(form));
                                                navigate(`/estimation-based-on/new?returnTo=${encodeURIComponent(location.pathname)}`);
                                            }}
                                            createNewText={`+ Create New ${getDoctypeAlias('Type')}`}
                                            className="pl-input pl-select"
                                        />
                                    </div>

                                    <div className="pl-field-group">
                                        <label className="pl-field-label">Date <span className="req">*</span></label>
                                        <input
                                            type="date"
                                            className="pl-input"
                                            value={form.date}
                                            onChange={e => setForm({ ...form, date: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="pl-grid-2">
                                    <div className="pl-field-group">
                                        <label className="pl-field-label">Quotation ID</label>
                                        <input
                                            type="text"
                                            className="pl-input"
                                            value={form.quotation_id || ''}
                                            onChange={e => setForm({ ...form, quotation_id: e.target.value })}
                                        />
                                    </div>

                                    <div className="pl-field-group">
                                        <label className="pl-field-label">Status <span className="req">*</span></label>
                                        <select
                                            className="pl-input pl-select"
                                            value={form.status}
                                            onChange={e => setForm({ ...form, status: e.target.value })}
                                            disabled={!canWriteEstimation && !canSubmitEstimation && !canCancelEstimation}
                                        >
                                            <option value="">-- Select Status --</option>
                                            {(form.status === 'Draft' || form.status === '' || canWriteEstimation) && (
                                                <option value="Draft">Draft</option>
                                            )}
                                            {(form.status === 'Submitted' || canSubmitEstimation) && (
                                                <option value="Submitted">Submitted</option>
                                            )}
                                            {(form.status === 'Cancelled' || canCancelEstimation) && (
                                                <option value="Cancelled">Cancelled</option>
                                            )}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 02: QUOTATION DETAILS */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">02</div>
                                    <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">{getDoctypeAlias('Quotation')} Details</h3>
                                    </div>
                                </div>
                                <button type="button" className="pl-btn-secondary" onClick={addDetailRow}>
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
                                            {form.quotation_details.map((row, index) => (
                                                <tr key={row.id || index}>
                                                    <td>
                                                        <SearchableSelect
                                                            value={row.item || ''}
                                                            onChange={val => {
                                                                const matchedItem = itemsList.find(i => i.item_code === val || i.item_name === val || i.name === val);
                                                                setForm(prev => {
                                                                    const newDetails = [...prev.quotation_details];
                                                                    const currentQty = parseFloat(newDetails[index].qty) || 1;
                                                                    const itemRate = matchedItem ? (parseFloat(matchedItem.selling_price || matchedItem.standard_rate || matchedItem.rate) || 0) : 0;
                                                                    newDetails[index] = {
                                                                        ...newDetails[index],
                                                                        item: val,
                                                                        description: matchedItem ? (matchedItem.description || matchedItem.item_name || matchedItem.name || '') : '',
                                                                        rate: itemRate,
                                                                        amount: currentQty * itemRate
                                                                    };
                                                                    return { ...prev, quotation_details: newDetails };
                                                                });
                                                            }}
                                                            options={itemsList.map(item => ({ value: item.item_code || item.item_name || item.name, label: item.item_code || item.item_name || item.name }))}
                                                            placeholder="Search/Type Item..."
                                                            onCreateNew={() => {
                                                                setPendingItemRowIndex(index);
                                                                sessionStorage.setItem('itemModalPendingIndex', String(index));
                                                                setShowItemModal(true);
                                                            }}
                                                            createNewText="+ Create a new Item"
                                                            className="pl-input pl-select"
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            type="text"
                                                            className="pl-input"
                                                            value={row.description || ''}
                                                            onChange={e => updateDetailRow(index, 'description', e.target.value)}
                                                        />
                                                    </td>
                                                    <td style={{ width: 88 }}>
                                                        <input
                                                            type="number"
                                                            className="pl-input"
                                                            style={{ textAlign: 'right' }}
                                                            value={row.qty === undefined ? 1 : row.qty}
                                                            onChange={e => updateDetailRow(index, 'qty', e.target.value)}
                                                        />
                                                    </td>
                                                    <td style={{ width: 108 }}>
                                                        <input
                                                            type={focusedRateIndex === index ? "number" : "text"}
                                                            step="0.01"
                                                            className="pl-input"
                                                            style={{ textAlign: 'right' }}
                                                            value={focusedRateIndex === index ? (row.rate ?? '') : Number(row.rate || 0).toFixed(2)}
                                                            onFocus={() => setFocusedRateIndex(index)}
                                                            onBlur={() => setFocusedRateIndex(null)}
                                                            onChange={e => updateDetailRow(index, 'rate', e.target.value)}
                                                        />
                                                    </td>
                                                    <td style={{ width: 120 }}>
                                                        <input
                                                            type={focusedAmountIndex === index ? "number" : "text"}
                                                            step="0.01"
                                                            className="pl-input"
                                                            style={{ textAlign: 'right' }}
                                                            value={focusedAmountIndex === index ? (row.amount ?? '') : Number(row.amount || 0).toFixed(2)}
                                                            onFocus={() => setFocusedAmountIndex(index)}
                                                            onBlur={() => setFocusedAmountIndex(null)}
                                                            onChange={e => updateDetailRow(index, 'amount', parseFloat(e.target.value) || 0)}
                                                        />
                                                    </td>
                                                    <td style={{ textAlign: 'center' }}>
                                                        <button type="button" className="trash-btn" onClick={() => removeDetailRow(index)} title="Remove Row">
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {form.quotation_details.length === 0 && (
                                                <tr>
                                                    <td colSpan="6" style={{ textAlign: 'center', padding: '28px 20px', color: 'var(--pl-text-muted)', fontSize: '13px' }}>
                                                        No quotation details added. Click "Add Row" to start.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showItemModal && (
                <div style={{ position: "fixed", inset: 0, zIndex: 99999 }}>
                    <ItemModal
                        isOpen={showItemModal}
                        onClose={() => {
                            setShowItemModal(false);
                            sessionStorage.removeItem('navigatingFromItemModal');
                            sessionStorage.removeItem('itemModalOpen');
                            sessionStorage.removeItem('itemModalFormData');
                            sessionStorage.removeItem('itemModalActiveTab');
                            sessionStorage.removeItem('itemModalReturnPath');
                            sessionStorage.removeItem('itemReturnUrl');
                            sessionStorage.removeItem('itemModalPendingIndex');
                            setPendingItemRowIndex(null);
                        }}
                        onSubmit={(newItem) => {
                            sessionStorage.removeItem('navigatingFromItemModal');
                            sessionStorage.removeItem('itemModalOpen');
                            sessionStorage.removeItem('itemModalFormData');
                            sessionStorage.removeItem('itemModalActiveTab');
                            sessionStorage.removeItem('itemModalReturnPath');
                            sessionStorage.removeItem('itemReturnUrl');
                            sessionStorage.removeItem('itemModalPendingIndex');
                            fetchItems().then(() => {
                                const itemVal = newItem?.item_code || newItem?.name || newItem?.item_name;
                                if (itemVal && pendingItemRowIndex !== null) {
                                    setForm(prev => {
                                        const newDetails = [...prev.quotation_details];
                                        const currentQty = parseFloat(newDetails[pendingItemRowIndex]?.qty) || 1;
                                        const itemRate = parseFloat(newItem?.selling_price || newItem?.standard_rate || newItem?.rate) || 0;
                                        if (newDetails[pendingItemRowIndex]) {
                                            newDetails[pendingItemRowIndex] = {
                                                ...newDetails[pendingItemRowIndex],
                                                item: itemVal,
                                                description: newItem?.description || newItem?.item_name || newItem?.name || '',
                                                rate: itemRate,
                                                amount: currentQty * itemRate
                                            };
                                        }
                                        return { ...prev, quotation_details: newDetails };
                                    });
                                }
                                setShowItemModal(false);
                                setPendingItemRowIndex(null);
                            });
                        }}
                        onSave={(newItem) => {
                            sessionStorage.removeItem('navigatingFromItemModal');
                            sessionStorage.removeItem('itemModalOpen');
                            sessionStorage.removeItem('itemModalFormData');
                            sessionStorage.removeItem('itemModalActiveTab');
                            sessionStorage.removeItem('itemModalReturnPath');
                            sessionStorage.removeItem('itemReturnUrl');
                            sessionStorage.removeItem('itemModalPendingIndex');
                            fetchItems().then(() => {
                                const itemVal = newItem?.item_code || newItem?.name || newItem?.item_name;
                                if (itemVal && pendingItemRowIndex !== null) {
                                    setForm(prev => {
                                        const newDetails = [...prev.quotation_details];
                                        const currentQty = parseFloat(newDetails[pendingItemRowIndex]?.qty) || 1;
                                        const itemRate = parseFloat(newItem?.selling_price || newItem?.standard_rate || newItem?.rate) || 0;
                                        if (newDetails[pendingItemRowIndex]) {
                                            newDetails[pendingItemRowIndex] = {
                                                ...newDetails[pendingItemRowIndex],
                                                item: itemVal,
                                                description: newItem?.description || newItem?.item_name || newItem?.name || '',
                                                rate: itemRate,
                                                amount: currentQty * itemRate
                                            };
                                        }
                                        return { ...prev, quotation_details: newDetails };
                                    });
                                }
                                setShowItemModal(false);
                                setPendingItemRowIndex(null);
                            });
                        }}
                    />
                </div>
            )}
        </>
    );
};

export default Estimation;
