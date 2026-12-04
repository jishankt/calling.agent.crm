import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  RefreshCw,
  MoreVertical,
  Trash2
} from 'lucide-react';
import { API_BASE_URL } from '../../config';
import CustomizeFormModal from '../CustomizeFormModal';
import RecordSidebar from '../common/RecordSidebar';
import { SearchableSelect } from './CostCenterForm';

// =============================================
// CSS (Matched 1:1 to DetailsDeliveryTrip.jsx)
// =============================================
const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');

  :root {
    --pl-shell-bg: #f8fafc;
    --pl-header-bg: #ffffff;
    --pl-header-border: #e2e8f0;
    --pl-card-bg: #ffffff;
    --pl-card-border: #e2e8f0;
    --pl-card-shadow: 0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02);
    --pl-card-title-color: #0f172a;
    --pl-field-label: #334155;
    --pl-field-desc: #64748b;
    --pl-input-bg: #ffffff;
    --pl-input-border: #cbd5e1;
    --pl-input-text: #0f172a;
    --pl-btn-secondary-bg: #ffffff;
    --pl-btn-secondary-border: #cbd5e1;
    --pl-btn-secondary-text: #334155;
    --pl-btn-secondary-hover-bg: #f8fafc;
    --pl-scrollbar-thumb: #cbd5e1;
    --pl-checkbox-desc: #64748b;
  }

  html[data-theme="dark"],
  [data-theme="dark"],
  :root:not([data-theme="light"]) {
    --pl-shell-bg: #0b131e;
    --pl-header-bg: #111A24;
    --pl-header-border: #263445;
    --pl-card-bg: #111A24;
    --pl-card-border: #263445;
    --pl-card-shadow: 0 4px 20px rgba(0,0,0,0.4);
    --pl-card-title-color: #ffffff;
    --pl-field-label: #CBD5E1;
    --pl-field-desc: #94A3B8;
    --pl-input-bg: #1B2430;
    --pl-input-border: #263445;
    --pl-input-text: #ffffff;
    --pl-btn-secondary-bg: #1B2430;
    --pl-btn-secondary-border: #263445;
    --pl-btn-secondary-text: #CBD5E1;
    --pl-btn-secondary-hover-bg: #222d3d;
    --pl-scrollbar-thumb: #263445;
    --pl-checkbox-desc: #94A3B8;
  }

  .pl-form-shell {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 64px);
    overflow: hidden;
    background: var(--pl-shell-bg);
    font-family: 'DM Sans', sans-serif;
  }

  .clp-header, .pl-header {
    height: 52px;
    background: var(--pl-header-bg);
    border-bottom: 1px solid var(--pl-header-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 20;
  }

  .clp-header-left, .pl-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .clp-title-row, .pl-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .clp-title, .pl-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .pl-btn-secondary {
    height: 30px;
    padding: 0 12px;
    border-radius: 6px;
    font-size: 11.5px;
    font-weight: 600;
    background: var(--pl-btn-secondary-bg);
    border: 1px solid var(--pl-btn-secondary-border);
    color: var(--pl-btn-secondary-text);
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .pl-btn-secondary:hover {
    background: var(--pl-btn-secondary-hover-bg);
  }

  /* Form Body & 2-Column Workspace Layout */
  .pl-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 260px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 100%;
    margin: 0;
    box-sizing: border-box;
  }
  .pl-body::-webkit-scrollbar { width: 6px; }
  .pl-body::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  .pl-layout {
    display: flex;
    gap: 24px;
    width: 100%;
    align-items: flex-start;
    box-sizing: border-box;
  }
  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
  }
  .pl-summary-column {
    flex: 0 0 310px;
    min-width: 290px;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column;
      gap: 20px;
    }
    .pl-summary-column {
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
      position: static;
    }
  }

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

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0;
    font-family: 'DM Sans', sans-serif;
  }

  .clp-section-body {
    padding: 20px 24px;
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff !important;
    color: #2563eb !important;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25) !important;
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }

  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34d399 !important;
    border: 1px solid rgba(0, 168, 120, 0.3) !important;
  }

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
  }

  @media (max-width: 768px) {
    .pl-grid-2 { grid-template-columns: 1fr !important; column-gap: 0 !important; }
    .pl-body { padding: 14px; }
    .clp-header, .pl-header { padding: 0 16px; }
    .clp-section-header { padding: 10px 14px; }
    .clp-section-body { padding: 14px; }
  }

  .pl-field-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .pl-field-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-field-label);
  }
  .pl-field-label .req {
    color: #ef4444;
    margin-left: 2px;
    font-weight: 700;
  }

  .pl-input {
    height: 32px !important;
    background: var(--pl-input-bg) !important;
    border: 1px solid var(--pl-input-border) !important;
    border-radius: 7px !important;
    padding: 0 10px !important;
    color: var(--pl-input-text) !important;
    font-size: 12px !important;
    outline: none !important;
    transition: border-color 0.2s, box-shadow 0.2s !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: 'Inter', sans-serif !important;
  }
  .pl-input:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
  }

  .pl-display-value {
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    background: var(--pl-input-bg);
    color: var(--pl-input-text);
    font-size: 12px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    display: flex;
    align-items: center;
    box-sizing: border-box;
  }
  .pl-display-value.editable {
    cursor: pointer;
  }
  .pl-display-value.editable:hover {
    border-color: #3b82f6;
  }
  .pl-display-value.muted {
    color: var(--pl-field-desc);
  }

  .pl-checkbox-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    user-select: none;
    font-size: 12px;
    font-weight: 500;
    color: var(--pl-field-label);
  }
  .pl-checkbox {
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
  .pl-checkbox::before {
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
  .pl-checkbox::after {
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
  .pl-checkbox:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28) !important;
  }
  .pl-checkbox:checked::before {
    transform: translateX(14.5px) !important;
  }
  .pl-checkbox:checked::after {
    content: "✓" !important;
    left: 3.5px !important;
    right: auto !important;
    color: #ffffff !important;
    font-size: 9px !important;
    font-weight: 800 !important;
  }
  .pl-checkbox:disabled {
    opacity: 0.6 !important;
    cursor: not-allowed !important;
  }
  html[data-theme="dark"] .pl-checkbox:not(:checked),
  [data-theme="dark"] .pl-checkbox:not(:checked) {
    background: #1E293B !important;
    border-color: #334155 !important;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3) !important;
  }
  html[data-theme="dark"] .pl-checkbox:checked,
  [data-theme="dark"] .pl-checkbox:checked {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4) !important;
  }

  .cc-tabs-bar {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .cc-tab-pill {
    height: 28px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--pl-card-border);
    background: var(--pl-card-bg);
    color: var(--pl-field-desc);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .cc-tab-pill.active {
    background: #eff6ff;
    border-color: rgba(37, 99, 235, 0.3);
    color: #2563eb;
  }
  [data-theme="dark"] .cc-tab-pill.active,
  html[data-theme="dark"] .cc-tab-pill.active {
    background: rgba(0, 168, 120, 0.16);
    border-color: rgba(0, 168, 120, 0.35);
    color: #34d399;
  }

  /* ===== ACCORDION LIVE SUMMARY ===== */
  .ls-panel {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow-y: auto;
    max-height: calc(100vh - 120px);
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .ls-panel::-webkit-scrollbar { display: none; }
  .ls-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 16px 11px;
    border-bottom: 1px solid #f1f5f9;
  }
  .ls-panel-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .ls-panel-icon {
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
  .ls-panel-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-panel-id {
    font-size: 11px;
    font-weight: 600;
    color: #94a3b8;
    letter-spacing: 0.02em;
    font-family: monospace;
  }
  .ls-section {
    border-bottom: 1px solid #f1f5f9;
  }
  .ls-section:last-of-type,
  .ls-section:last-child {
    border-bottom: none;
  }
  .ls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    cursor: pointer;
    transition: background 0.15s ease;
    gap: 8px;
    user-select: none;
  }
  .ls-row:hover { background: #f8fafc; }
  .ls-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .ls-row-icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #eff6ff;
    color: #2563eb;
  }
  .ls-row-label {
    font-size: 12.5px;
    font-weight: 600;
    color: #334155;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
  }
  .ls-row-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .ls-row-preview {
    font-size: 11.5px;
    font-weight: 600;
    color: #64748b;
    white-space: nowrap;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ls-chevron {
    width: 14px;
    height: 14px;
    color: #94a3b8;
    flex-shrink: 0;
    transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-chevron.open { transform: rotate(90deg); }
  .ls-body {
    overflow: hidden;
    max-height: 0;
    transition: max-height 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-body.open { max-height: 600px; }
  .ls-body-inner {
    padding: 4px 16px 12px;
    border-top: 1px solid #f1f5f9;
  }
  .ls-kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 6px 0;
    border-bottom: 1px solid #f8fafc;
    gap: 8px;
  }
  .ls-kv:last-child { border-bottom: none; }
  .ls-k {
    font-size: 11px;
    color: #94a3b8;
    font-weight: 500;
    white-space: nowrap;
  }
  .ls-v {
    font-size: 12px;
    font-weight: 600;
    color: #1e293b;
    text-align: right;
    word-break: break-word;
    max-width: 170px;
  }

  html[data-theme="dark"] .ls-panel, [data-theme="dark"] .ls-panel { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .ls-panel-head, [data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-heading, [data-theme="dark"] .ls-panel-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-panel-id, [data-theme="dark"] .ls-panel-id { color: #475569; }
  html[data-theme="dark"] .ls-section, [data-theme="dark"] .ls-section { border-color: #1E293B; }
  html[data-theme="dark"] .ls-row:hover, [data-theme="dark"] .ls-row:hover { background: #182330; }
  html[data-theme="dark"] .ls-row-label, [data-theme="dark"] .ls-row-label { color: #CBD5E1; }
  html[data-theme="dark"] .ls-row-preview, [data-theme="dark"] .ls-row-preview { color: #64748B; }
  html[data-theme="dark"] .ls-chevron, [data-theme="dark"] .ls-chevron { color: #475569; }
  html[data-theme="dark"] .ls-body-inner, [data-theme="dark"] .ls-body-inner { border-color: #1E293B; }
  html[data-theme="dark"] .ls-kv, [data-theme="dark"] .ls-kv { border-color: #182330; }
  html[data-theme="dark"] .ls-k, [data-theme="dark"] .ls-k { color: #475569; }
  html[data-theme="dark"] .ls-v, [data-theme="dark"] .ls-v { color: #F1F5F9; }
  html[data-theme="dark"] .ls-panel-icon, html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-panel-icon, [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #00A878 !important;
  }

  /* Record Actions in sidebar */
  .ls-record-wrap {
    background: transparent;
    border: none;
    box-shadow: none;
    border-radius: 0;
    margin-top: 0;
    border-top: none;
  }
  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 13px 16px 8px;
    border-bottom: none;
  }
  .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-record-body {
    padding: 4px 0 6px;
  }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #CBD5E1; }
  .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 16px !important; }
  .ls-record-body > div > div { border-bottom-color: #f1f5f9 !important; }
  html[data-theme="dark"] .ls-record-body > div > div { border-bottom-color: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body span { color: #CBD5E1 !important; }
  html[data-theme="dark"] .ls-record-body svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button { background: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body button svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button:hover { background: #334155 !important; }

  .cc-options-wrap { position: relative; }
  .cc-options-btn {
    height: 30px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--pl-btn-secondary-border);
    background: var(--pl-btn-secondary-bg);
    color: var(--pl-btn-secondary-text);
    font-size: 11.5px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
  }
  .cc-options-btn:hover { background: var(--pl-btn-secondary-hover-bg); }
  .cc-options-menu {
    position: absolute;
    right: 0;
    top: calc(100% + 6px);
    min-width: 170px;
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
    padding: 4px;
    z-index: 60;
  }
  .cc-options-item {
    width: 100%;
    padding: 8px 10px;
    border: none;
    background: transparent;
    color: var(--pl-input-text);
    font-size: 12px;
    font-weight: 500;
    border-radius: 6px;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    text-align: left;
  }
  .cc-options-item:hover { background: var(--pl-btn-secondary-hover-bg); }
  .cc-options-item.danger { color: #ef4444; }

  @keyframes spin { to { transform: rotate(360deg); } }
`;

// =============================================
// MAIN COMPONENT
// =============================================
export default function CostCenterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const [costCenter, setCostCenter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [activeTab, setActiveTab] = useState("Details");

  // Per-field editing state
  const [editingField, setEditingField] = useState(null);
  const inputRef = useRef(null);

  // Data for lookups
  const [companiesData, setCompaniesData] = useState([]);
  const [costCentersData, setCostCentersData] = useState([]);

  const [formData, setFormData] = useState({
    cost_center_name: "",
    cost_center_number: "",
    parent_cost_center_id: null,
    company_id: "",
    is_group: false,
    disabled: false,
  });

  const [initialFormData, setInitialFormData] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [summaryOverviewOpen, setSummaryOverviewOpen] = useState(true);

  // Helper to get initials
  const getInitials = (name) => {
    if (!name) return "CC";
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  };

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const dataArray = Array.isArray(data) ? data : data.data || [];
        setCompaniesData(dataArray);
      }
    } catch (e) { console.error("Failed to fetch companies:", e); }
  };

  const fetchCostCenter = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCostCenter(data);
        const newFormData = {
          cost_center_name: data.cost_center_name || "",
          cost_center_number: data.cost_center_number || "",
          parent_cost_center_id: data.parent_cost_center_id || null,
          company_id: data.company_id || "",
          is_group: data.is_group || false,
          disabled: data.disabled || false,
        };
        setFormData(newFormData);
        setInitialFormData(newFormData);
      } else {
        navigate('/cost-centers');
      }
    } catch (err) {
      console.error(err);
      navigate('/cost-centers');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllCostCenters = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/cost-centers`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCostCentersData(Array.isArray(data) ? data : data.data || []);
      }
    } catch (e) { console.error("Failed to fetch cost centers:", e); }
  };

  useEffect(() => {
    fetchCompanies();
    fetchAllCostCenters();
    fetchCostCenter();
  }, [id]);

  useEffect(() => {
    if (!initialFormData) return;
    const formChanged = JSON.stringify(formData) !== JSON.stringify(initialFormData);
    setHasUnsavedChanges(formChanged);
  }, [formData, initialFormData]);

  // Auto-focus input when editing starts
  useEffect(() => {
    if (editingField && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingField]);

  const handleFieldClick = (fieldName) => {
    setEditingField(fieldName);
  };

  const handleFieldChange = (e, fieldName) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleFieldBlur = (fieldName) => {
    if (editingField === fieldName) {
      setEditingField(null);
      // Only save if there are actual changes
      if (hasUnsavedChanges) {
        handleSave();
      }
    }
  };

  const handleFieldKeyDown = (e, fieldName) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setEditingField(null);
      if (hasUnsavedChanges) {
        handleSave();
      }
    }
    if (e.key === 'Escape') {
      // Revert to initial data and exit edit mode
      setFormData(initialFormData);
      setEditingField(null);
      setHasUnsavedChanges(false);
    }
  };

  const handleSave = async () => {
    if (!hasUnsavedChanges) {
      alert("No changes to save.");
      return;
    }
    if (!formData.cost_center_name?.trim()) {
      alert("Cost Center Name is required.");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        cost_center_name: formData.cost_center_name.trim(),
        cost_center_number: formData.cost_center_number?.trim() || null,
        parent_cost_center_id: formData.parent_cost_center_id || null,
        company_id: String(formData.company_id).trim(),
        is_group: Boolean(formData.is_group),
        disabled: Boolean(formData.disabled),
      };

      const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setHasUnsavedChanges(false);
        alert("Changes saved successfully!");
        navigate('/cost-centers');
      } else {
        const err = await res.json();
        console.error("Backend Validation Error:", err);
        alert(err.detail || "Failed to update cost center.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setEditingField(null);
    setHasUnsavedChanges(false);
  };

  const handleDeleteCostCenter = async () => {
    setIsMoreMenuOpen(false);
    if (!window.confirm(`Permanently delete cost center "${costCenter?.cost_center_name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/cost-centers');
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || "Failed to delete cost center.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error while deleting cost center.");
    }
  };

  if (loading) {
    return (
      <div className="pl-form-shell" style={{ alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <RefreshCw size={22} style={{ animation: 'spin 0.8s linear infinite', color: '#2563eb' }} />
        <span style={{ fontSize: 13, color: 'var(--pl-field-desc)' }}>Loading Cost Center...</span>
      </div>
    );
  }
  if (!costCenter) {
    return (
      <div className="pl-form-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 14, color: 'var(--pl-field-desc)' }}>Cost Center not found.</span>
      </div>
    );
  }

  const companyName = companiesData.find(c => String(c.id) === String(formData.company_id))?.company_name || '';
  const parentCostCenterName = costCentersData.find(cc => String(cc.id) === String(formData.parent_cost_center_id))?.cost_center_name || costCenter.parent?.cost_center_name || '';
  const parentOptions = costCentersData.filter(cc => String(cc.id) !== String(id)).map(cc => cc.cost_center_name);
  const companyOptions = companiesData.map(c => c.company_name);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageCss }} />
      <div className="pl-form-shell">
        {/* Header - Matching DetailsDeliveryTrip */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => navigate('/cost-centers')}
              >
                <div className="back-arrow-box green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24">
                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {costCenter.cost_center_name || getDoctypeAlias('Cost Center')}
              </h1>
              <div className={`clp-status-pill pl-status-pill ${costCenter.disabled ? 'status-cancelled' : 'status-submitted'}`}>
                <div className={`clp-status-dot ${costCenter.disabled ? 'status-cancelled' : 'status-submitted'}`} />
                {costCenter.disabled ? 'Disabled' : 'Active'}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={isSaving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <CheckCircle2 size={12} strokeWidth={2.5} />
                    {isSaving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Form Body with 2-Column Workspace Layout */}
        <div className="pl-body">
          <div className="pl-layout">
            {/* Left Column: Separated Section Cards */}
            <div className="pl-main-column">
              <div className="clp-section-stack">
                {/* SECTION 01: COST CENTER DETAILS */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {getDoctypeAlias('Cost Center')} Details
                        </h3>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="pl-grid-2">
                      <div className="pl-field-group">
                        <label className="pl-field-label">
                          Cost Center Name <span className="req">*</span>
                        </label>
                        <input
                          className="clp-input"
                          value={formData.cost_center_name}
                          onChange={(e) => handleFieldChange(e, 'cost_center_name')}
                          placeholder="e.g., Marketing, R&D, Admin"
                        />
                      </div>

                      <div className="pl-field-group">
                        <label className="pl-field-label">Cost Center Number</label>
                        <input
                          className="clp-input"
                          value={formData.cost_center_number}
                          onChange={(e) => handleFieldChange(e, 'cost_center_number')}
                          placeholder="Optional unique identifier"
                        />
                      </div>

                      <div className="pl-field-group">
                        <label className="pl-field-label">Group Flag</label>
                        <div style={{ display: 'flex', alignItems: 'center', minHeight: 32, paddingTop: 4 }}>
                          <label className="pl-checkbox-label">
                            <input
                              type="checkbox"
                              className="pl-checkbox"
                              checked={formData.is_group}
                              onChange={(e) => handleFieldChange(e, 'is_group')}
                            />
                            <span>Is Group</span>
                          </label>
                        </div>
                      </div>

                      <div className="pl-field-group">
                        <label className="pl-field-label">Status Flag</label>
                        <div style={{ display: 'flex', alignItems: 'center', minHeight: 32, paddingTop: 4 }}>
                          <label className="pl-checkbox-label">
                            <input
                              type="checkbox"
                              className="pl-checkbox"
                              checked={formData.disabled}
                              onChange={(e) => handleFieldChange(e, 'disabled')}
                            />
                            <span>Disabled</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 02: HIERARCHY & COMPANY */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">02</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">Hierarchy &amp; Company</h3>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="pl-grid-2">
                      <div className="pl-field-group">
                        <SearchableSelect
                          options={parentOptions}
                          value={parentCostCenterName}
                          onChange={(val) => {
                            const found = costCentersData.find(cc => cc.cost_center_name === val);
                            setFormData(prev => ({ ...prev, parent_cost_center_id: found ? found.id : null }));
                          }}
                          placeholder="Select parent cost center..."
                          entityName="Cost Center"
                          label="Parent Cost Center"
                        />
                      </div>

                      <div className="pl-field-group">
                        <SearchableSelect
                          options={companyOptions}
                          value={companyName}
                          onChange={(val) => {
                            const found = companiesData.find(c => c.company_name === val);
                            setFormData(prev => ({ ...prev, company_id: found ? found.id : "" }));
                          }}
                          placeholder="Select company..."
                          entityName="Company"
                          label="Company"
                          required={true}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Live Summary Sidebar (Matching DetailsDeliveryTrip) */}
            <aside className="pl-summary-column">
              <div className="ls-panel">
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <path d="M9 9h6M9 12h6M9 15h4" />
                      </svg>
                    </div>
                    <span className="ls-panel-heading">Live Summary</span>
                  </div>
                  <span className="ls-panel-id">{formData.cost_center_name || costCenter.cost_center_name}</span>
                </div>

                <div className="ls-section">
                  <div className="ls-row" onClick={() => setSummaryOverviewOpen(v => !v)}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Cost Center Overview</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{costCenter.disabled ? 'Disabled' : 'Active'}</span>
                      <svg className={`ls-chevron${summaryOverviewOpen ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${summaryOverviewOpen ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span className="ls-v">{costCenter.disabled ? 'Disabled' : 'Active'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Company</span>
                        <span className="ls-v">{companyName || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Parent Cost Center</span>
                        <span className="ls-v">{parentCostCenterName || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Classification</span>
                        <span className="ls-v">{formData.is_group ? 'Group (Folder)' : 'Unit Center'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Number</span>
                        <span className="ls-v">{formData.cost_center_number || '—'}</span>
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
                      doctype="cost-centers"
                      docId={id}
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
}