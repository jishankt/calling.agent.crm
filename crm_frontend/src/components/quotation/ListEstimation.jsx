import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { Plus, RefreshCw, Trash2, FileText } from 'lucide-react';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import PermissionGuard from "../PermissionGuard";

function FilterDropdown({ value, options, onChange, minWidth = "140px", align = "left", className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = options.find((o) => o.value === value) || options[0] || { label: value, value };

  return (
    <div ref={ref} className={`filter-dropdown-wrapper ${className}`} style={{ position: "relative", minWidth }}>
      <div
        onClick={() => setOpen((v) => !v)}
        className={`status-dropdown-trigger ${open ? "open" : ""}`}
      >
        <span className="status-dropdown-text">{selected.label}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {open && (
        <div
          className="status-dropdown-menu"
          style={align === "right" ? { right: 0, left: "auto" } : { left: 0, right: "auto" }}
        >
          {options.map((o) => (
            <div
              key={o.value}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              className={`status-dropdown-item ${value === o.value ? "active" : ""}`}
            >
              <span>{o.label}</span>
              {value === o.value && <span className="status-dot-active" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const listCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .app-container {
    display: flex;
    height: 100vh;
    overflow: hidden;
    background: #0b0f19;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #ffffff;
  }
  html[data-theme="light"] .app-container,
  [data-theme="light"] .app-container {
    background: #f4f7fc;
    color: #0f172a;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 28px;
    gap: 16px;
  }

  .page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    flex-shrink: 0;
  }

  .header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .page-title {
    font-family: 'Sora', sans-serif;
    font-size: 20px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
  }
  html[data-theme="light"] .page-title,
  [data-theme="light"] .page-title {
    color: #0f172a;
  }

  .page-subtitle {
    font-size: 12px;
    color: #94a3b8;
    font-weight: 500;
  }
  html[data-theme="light"] .page-subtitle,
  [data-theme="light"] .page-subtitle {
    color: #64748b;
  }

  .action-group {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .icon-btn {
    width: 30px;
    height: 30px;
    background: #151b2b;
    border: 1px solid #263044;
    cursor: pointer;
    color: #94a3b8;
    padding: 0;
    border-radius: 8px;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .icon-btn:hover { background: #1e293b; color: #ffffff; border-color: #3b4d6e; }
  html[data-theme="light"] .icon-btn,
  [data-theme="light"] .icon-btn {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #64748b;
  }
  html[data-theme="light"] .icon-btn:hover,
  [data-theme="light"] .icon-btn:hover {
    background: #f8fafc;
    color: #0f172a;
    border-color: #94a3b8;
  }

  .view-dropdown {
    height: 30px;
    padding: 0 10px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    background: #151b2b;
    border: 1px solid #263044;
    color: #e2e8f0;
    cursor: pointer;
    outline: none;
  }
  html[data-theme="light"] .view-dropdown,
  [data-theme="light"] .view-dropdown {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #0f172a;
  }

  /* 3D Primary Button */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.5);
    box-shadow:
      -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18),
      0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    box-shadow:
      0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7),
      0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35),
      0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18);
  }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 13px !important;
    height: 30px !important;
    min-height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
  }
  .primary-btn-3d .button-inner span {
    font-family: "Inter", sans-serif;
    letter-spacing: -0.01em;
    font-weight: 700;
    font-size: 11.5px !important;
    color: #ffffff !important;
    display: flex;
    align-items: center;
    gap: 5px !important;
    white-space: nowrap !important;
  }
  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner {
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
  }

  .bulk-delete-btn {
    background-color: #e3242b;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 0 12px;
    height: 30px;
    font-weight: 600;
    font-size: 11.5px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    white-space: nowrap;
    gap: 5px;
  }
  .bulk-delete-btn:hover { background-color: rgba(227, 36, 43, 0.85); }

  /* Filter Bar */
  .filter-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: #111827;
    border: 1px solid #1e293b;
    border-radius: 12px;
    padding: 10px 14px;
    flex-shrink: 0;
  }
  html[data-theme="light"] .filter-bar,
  [data-theme="light"] .filter-bar {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  }
  .filter-group-left {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 0;
  }
  .filter-group-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .filter-input {
    height: 32px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid #263044;
    background: #0f172a;
    color: #f8fafc;
    font-size: 12.5px;
    outline: none;
    transition: border-color 0.2s;
    min-width: 180px;
    max-width: 280px;
    width: 100%;
  }
  .filter-input:focus { border-color: #3b82f6; }
  html[data-theme="light"] .filter-input,
  [data-theme="light"] .filter-input {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #0f172a;
  }

  .status-dropdown-trigger {
    width: 100%;
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid #263044;
    background: #0f172a;
    color: #e2e8f0;
    font-size: 12.5px;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    cursor: pointer;
    box-sizing: border-box;
    transition: border-color 0.2s, box-shadow 0.2s;
    user-select: none;
  }
  .status-dropdown-trigger.open {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
    outline: none;
  }
  .status-dropdown-trigger svg {
    color: #94a3b8;
    flex-shrink: 0;
    transition: transform 0.15s ease;
  }
  .status-dropdown-trigger.open svg {
    transform: rotate(180deg);
  }
  html[data-theme="light"] .status-dropdown-trigger,
  [data-theme="light"] .status-dropdown-trigger {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #0f172a;
  }
  html[data-theme="light"] .status-dropdown-trigger.open,
  [data-theme="light"] .status-dropdown-trigger.open {
    background: #ffffff !important;
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
  }
  .status-dropdown-menu {
    position: absolute;
    top: calc(100% + 6px);
    min-width: 150px;
    background: #111827;
    border: 1px solid #263044;
    border-radius: 10px;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
    z-index: 60;
    padding: 5px;
  }
  html[data-theme="light"] .status-dropdown-menu,
  [data-theme="light"] .status-dropdown-menu {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 10px 25px rgba(15, 23, 42, 0.12);
  }
  .status-dropdown-item {
    padding: 7px 10px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 500;
    color: #cbd5e1;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .status-dropdown-item:hover { background: #1e293b; color: #ffffff; }
  .status-dropdown-item.active { background: rgba(59, 130, 246, 0.15); color: #60a5fa; font-weight: 600; }
  html[data-theme="light"] .status-dropdown-item,
  [data-theme="light"] .status-dropdown-item { color: #334155; }
  html[data-theme="light"] .status-dropdown-item:hover,
  [data-theme="light"] .status-dropdown-item:hover { background: #f1f5f9; color: #0f172a; }
  html[data-theme="light"] .status-dropdown-item.active,
  [data-theme="light"] .status-dropdown-item.active { background: #eff6ff; color: #2563eb; }
  .status-dot-active { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }

  /* Table Card */
  .table-wrapper {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .table-card {
    flex: 1;
    min-height: 0;
    background: #111827;
    border: 1px solid #1e293b;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  html[data-theme="light"] .table-card,
  [data-theme="light"] .table-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  }
  .table-scroll-container {
    flex: 1;
    overflow: auto;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .data-table th {
    position: sticky;
    top: 0;
    z-index: 10;
    background: #0f172a;
    padding: 12px 18px;
    font-size: 11px;
    font-weight: 700;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #1e293b;
    white-space: nowrap;
  }
  html[data-theme="light"] .data-table th,
  [data-theme="light"] .data-table th {
    background: #f8fafc;
    color: #475569;
    border-bottom-color: #e2e8f0;
  }
  .data-table td {
    padding: 13px 18px;
    font-size: 13px;
    color: #e2e8f0;
    border-bottom: 1px solid #1e293b;
    vertical-align: middle;
  }
  html[data-theme="light"] .data-table td,
  [data-theme="light"] .data-table td {
    color: #334155;
    border-bottom-color: #f1f5f9;
  }
  .data-table tr.clickable-row { cursor: pointer; transition: background 0.15s; }
  .data-table tr.clickable-row:hover { background: rgba(59, 130, 246, 0.08); }
  html[data-theme="light"] .data-table tr.clickable-row:hover,
  [data-theme="light"] .data-table tr.clickable-row:hover { background: #f8fafc; }

  .col-checkbox { width: 44px; text-align: center !important; }
  .col-actions { width: 80px; text-align: right !important; }

  .row-checkbox {
    appearance: none;
    -webkit-appearance: none;
    width: 16px;
    height: 16px;
    background-color: #151b28;
    border: 1.5px solid #2d3748;
    border-radius: 4px;
    cursor: pointer;
    vertical-align: middle;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    transition: all 0.15s ease;
  }
  .row-checkbox:checked { background-color: #2563eb; border-color: #2563eb; }
  .row-checkbox:checked::after {
    content: '';
    display: block;
    width: 4px;
    height: 8px;
    border: solid #ffffff;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
    position: absolute;
    top: 1px;
    left: 4.5px;
  }
  html[data-theme="light"] .row-checkbox,
  [data-theme="light"] .row-checkbox {
    background-color: #ffffff;
    border-color: #cbd5e1;
  }
  html[data-theme="light"] .row-checkbox:checked,
  [data-theme="light"] .row-checkbox:checked {
    background-color: #2563eb;
    border-color: #2563eb;
  }

  .name-cell {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    color: #ffffff;
  }
  html[data-theme="light"] .name-cell,
  [data-theme="light"] .name-cell {
    color: #0f172a;
  }
  .avatar-box {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  html[data-theme="light"] .avatar-box,
  [data-theme="light"] .avatar-box {
    background: #eff6ff;
    color: #2563eb;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 22px;
    padding: 0 8px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
  }
  .status-draft { background: rgba(100, 116, 139, 0.2); color: #94a3b8; border: 1px solid rgba(100, 116, 139, 0.3); }
  .status-submitted { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }
  .status-completed { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-cancelled { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }
  html[data-theme="light"] .status-draft, [data-theme="light"] .status-draft { background: #f1f5f9; color: #64748b; border-color: #e2e8f0; }
  html[data-theme="light"] .status-submitted, [data-theme="light"] .status-submitted { background: #e0f2fe; color: #0284c7; border-color: #bae6fd; }
  html[data-theme="light"] .status-completed, [data-theme="light"] .status-completed { background: #dcfce7; color: #15803d; border-color: #bbf7d0; }
  html[data-theme="light"] .status-cancelled, [data-theme="light"] .status-cancelled { background: #fee2e2; color: #b91c1c; border-color: #fecaca; }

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
  html[data-theme="light"] .trash-btn:hover,
  [data-theme="light"] .trash-btn:hover { background: #fee2e2; color: #ef4444; }

  /* Card View */
  .card-view-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    padding: 16px;
  }
  .est-card {
    background: #151b2b;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .est-card:hover { transform: translateY(-2px); border-color: #3b82f6; }
  html[data-theme="light"] .est-card,
  [data-theme="light"] .est-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  }
  .est-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 12px; }
  .est-card-title { font-size: 14.5px; font-weight: 700; color: #ffffff; }
  html[data-theme="light"] .est-card-title, [data-theme="light"] .est-card-title { color: #0f172a; }
  .est-card-detail { display: flex; justify-content: space-between; font-size: 12px; color: #94a3b8; margin-bottom: 6px; }
  html[data-theme="light"] .est-card-detail, [data-theme="light"] .est-card-detail { color: #64748b; }
  .est-card-footer { margin-top: 10px; padding-top: 10px; border-top: 1px solid #1e2638; display: flex; justify-content: flex-end; }
  html[data-theme="light"] .est-card-footer, [data-theme="light"] .est-card-footer { border-top-color: #f1f5f9; }

  /* Kanban View */
  .kanban-board {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 14px;
    padding: 16px;
  }
  .kanban-column {
    background: #0f172a;
    border: 1px solid #1e293b;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    min-height: 260px;
  }
  html[data-theme="light"] .kanban-column, [data-theme="light"] .kanban-column {
    background: #f8fafc;
    border-color: #e2e8f0;
  }
  .kanban-column-header {
    padding: 12px 14px;
    border-bottom: 1px solid #1e293b;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    font-weight: 700;
  }
  html[data-theme="light"] .kanban-column-header, [data-theme="light"] .kanban-column-header { border-bottom-color: #e2e8f0; }
  .column-count { background: #1e293b; color: #94a3b8; padding: 2px 8px; border-radius: 12px; font-size: 11px; }
  html[data-theme="light"] .column-count, [data-theme="light"] .column-count { background: #e2e8f0; color: #475569; }
  .column-cards { padding: 12px; display: flex; flex-direction: column; gap: 10px; }
  .kanban-card {
    background: #182032;
    border: 1px solid #232d42;
    border-radius: 10px;
    padding: 12px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .kanban-card:hover { transform: translateY(-2px); border-color: #3b82f6; }
  html[data-theme="light"] .kanban-card, [data-theme="light"] .kanban-card {
    background: #ffffff;
    border-color: #e2e8f0;
  }
  .kanban-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
  .kanban-card-title { font-size: 13px; font-weight: 700; color: #ffffff; margin-bottom: 4px; }
  html[data-theme="light"] .kanban-card-title, [data-theme="light"] .kanban-card-title { color: #0f172a; }
  .kanban-card-subtitle { font-size: 11.5px; color: #94a3b8; }
  html[data-theme="light"] .kanban-card-subtitle, [data-theme="light"] .kanban-card-subtitle { color: #64748b; }

  .empty-state {
    padding: 60px 20px;
    text-align: center;
    color: #64748b;
    font-size: 13.5px;
  }

  @media (max-width: 768px) {
    .main-content { padding: 14px; }
    .filter-bar { flex-direction: column; align-items: stretch; }
    .filter-input { max-width: none; }
    .desktop-only { display: none; }
  }
`;

const ListEstimation = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();
  const [searchParams] = useSearchParams();
  const quotationIdParam = searchParams.get('quotation_id');
  const quotationPkParam = searchParams.get('quotation_pk');
  const projectParam = (searchParams.get('project') || '').trim().toLowerCase();
  const projectIdParam = (searchParams.get('project_id') || '').trim().toLowerCase();

  const [estimations, setEstimations] = useState([]);
  const [selectedEstimations, setSelectedEstimations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState('table');
  const navigate = useNavigate();

  useEffect(() => {
    fetchEstimations();
  }, [quotationIdParam, quotationPkParam]);

  const fetchEstimations = async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/estimations/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        let sortedData = Array.isArray(data)
          ? [...data].sort((a, b) => (b.estimation_id || '').localeCompare(a.estimation_id || ''))
          : [];
        if (quotationIdParam || quotationPkParam) {
          sortedData = sortedData.filter(e => {
            const qid = String(e.quotation_id || '');
            return (quotationIdParam && qid === String(quotationIdParam)) ||
              (quotationPkParam && qid === String(quotationPkParam));
          });
        }
        setEstimations(sortedData);
      }
    } catch (error) {
      console.error('Failed to fetch estimations:', error);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this estimation?')) return;

    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/estimations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setEstimations(prev => prev.filter(est => est.id !== id));
        setSelectedEstimations(prev => prev.filter(selId => selId !== id));
      } else {
        alert('Failed to delete estimation');
      }
    } catch (error) {
      console.error('Failed to delete estimation:', error);
    }
  };

  const handleDeleteSelected = async () => {
    const selectedObjs = estimations.filter(e => selectedEstimations.includes(e.id));
    if (selectedObjs.some(o => o.status === "Submitted")) {
      alert("Cannot delete a submitted document. Please deselect any submitted estimations or cancel them first.");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedEstimations.length} selected estimations?`)) return;

    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const deletePromises = selectedEstimations.map(id =>
        fetch(`${API_BASE_URL}/estimations/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        })
      );

      const responses = await Promise.all(deletePromises);
      const failed = responses.filter(r => !r.ok);
      if (failed.length > 0) {
        alert(`Failed to delete ${failed.length} estimations.`);
      }

      setEstimations(prev => prev.filter(est => !selectedEstimations.includes(est.id)));
      setSelectedEstimations([]);
    } catch (error) {
      console.error('Failed to delete selected estimations:', error);
      alert("Network error while deleting.");
    }
  };

  const filteredEstimations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return estimations.filter((est) => {
      const matchesQuery =
        !q ||
        (est.estimation_id || '').toLowerCase().includes(q) ||
        (est.based_on || '').toLowerCase().includes(q) ||
        (est.date || '').toLowerCase().includes(q);
      const matchesStatus =
        filterStatus === 'all' ||
        (est.status || '').toLowerCase() === filterStatus.toLowerCase();
      const estProj = String(est.project || '').trim().toLowerCase();
      const matchesProject = !projectParam || estProj === projectParam || (projectIdParam && estProj === projectIdParam);
      return matchesQuery && matchesStatus && matchesProject;
    });
  }, [estimations, searchQuery, filterStatus, projectParam, projectIdParam]);

  const paginatedEstimations = paginateItems(filteredEstimations, __pgPage, __pgSize);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedEstimations(filteredEstimations.map(est => est.id));
    } else {
      setSelectedEstimations([]);
    }
  };

  const handleSelectEstimation = (e, id) => {
    e.stopPropagation();
    setSelectedEstimations(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'Draft', label: 'Draft' },
    { value: 'Submitted', label: 'Submitted' },
    { value: 'Cancelled', label: 'Cancelled' },
  ];

  const kanbanColumns = useMemo(() => {
    const cols = { Draft: [], Submitted: [], Cancelled: [] };
    filteredEstimations.forEach((est) => {
      const key = est.status || 'Draft';
      if (!cols[key]) cols[key] = [];
      cols[key].push(est);
    });
    return cols;
  }, [filteredEstimations]);

  return (
    <>
      <style>{listCss}</style>
      <div className="app-container">
        <div className="main-content">
          {/* Header Section */}
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">{pluralize(getDoctypeAlias('Estimation'))}</h1>
              <span className="page-subtitle">
                Manage estimation records, source references, and statuses
              </span>
            </div>

            <div className="action-group">
              <button className="icon-btn" onClick={fetchEstimations} title="Refresh">
                <RefreshCw size={15} />
              </button>

              <select
                className="view-dropdown desktop-only"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              {selectedEstimations.length > 0 && (
                <PermissionGuard doctype="Estimation" action="delete">
                  <button
                    title="Delete Selected"
                    onClick={handleDeleteSelected}
                    className="bulk-delete-btn"
                  >
                    <Trash2 size={13} />
                    Delete Selected ({selectedEstimations.length})
                  </button>
                </PermissionGuard>
              )}

              <PermissionGuard doctype="Estimation" action="create">
                <button className="primary-btn-3d" onClick={() => navigate('/estimations/new')}>
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>
                        <Plus size={12} strokeWidth={3} />
                        New Estimation
                      </span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group-left">
              <input
                type="text"
                className="filter-input"
                placeholder="Search ID or Based On..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  __setPgPage(1);
                }}
              />
            </div>
            <div className="filter-group-right">
              <FilterDropdown
                value={filterStatus}
                options={statusOptions}
                onChange={(val) => {
                  setFilterStatus(val);
                  __setPgPage(1);
                }}
                minWidth="145px"
                align="right"
              />
            </div>
          </div>

          {/* Table / View Card */}
          <div className="table-wrapper">
            <div className="table-card">
              <div className="table-scroll-container">
                {viewMode === 'table' && (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th className="col-checkbox">
                          <input
                            type="checkbox"
                            className="row-checkbox"
                            checked={filteredEstimations.length > 0 && filteredEstimations.every(est => selectedEstimations.includes(est.id))}
                            onChange={handleSelectAll}
                          />
                        </th>
                        <th>ID</th>
                        <th>Based On</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th className="col-actions">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedEstimations.map((est) => (
                        <tr key={est.id} className="clickable-row" onClick={() => navigate(`/estimations/view/${est.id}`)}>
                          <td className="col-checkbox" onClick={e => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              checked={selectedEstimations.includes(est.id)}
                              onChange={(e) => handleSelectEstimation(e, est.id)}
                            />
                          </td>
                          <td>
                            <div className="name-cell">
                              <div className="avatar-box">
                                <FileText size={14} />
                              </div>
                              <span>{est.estimation_id}</span>
                            </div>
                          </td>
                          <td>{est.based_on || '-'}</td>
                          <td>{est.date}</td>
                          <td>
                            <span className={`status-badge status-${(est.status || 'draft').toLowerCase()}`}>
                              {est.status}
                            </span>
                          </td>
                          <td className="col-actions" onClick={e => e.stopPropagation()}>
                            <PermissionGuard doctype="Estimation" action="delete">
                              <button
                                className="trash-btn"
                                title="Delete Estimation"
                                onClick={(e) => handleDelete(e, est.id)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </PermissionGuard>
                          </td>
                        </tr>
                      ))}
                      {filteredEstimations.length === 0 && (
                        <tr>
                          <td colSpan="6" className="empty-state">No estimations found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}

                {viewMode === 'card' && (
                  filteredEstimations.length === 0 ? (
                    <div className="empty-state">No estimations found</div>
                  ) : (
                    <div className="card-view-grid">
                      {filteredEstimations.map((est) => (
                        <div key={est.id} className="est-card" onClick={() => navigate(`/estimations/view/${est.id}`)}>
                          <div className="est-card-header">
                            <span className="est-card-title">{est.estimation_id}</span>
                            <span className={`status-badge status-${(est.status || 'draft').toLowerCase()}`}>{est.status}</span>
                          </div>
                          <div className="est-card-detail">
                            <span>Based On</span>
                            <span>{est.based_on || '-'}</span>
                          </div>
                          <div className="est-card-detail">
                            <span>Date</span>
                            <span>{est.date}</span>
                          </div>
                          <div className="est-card-footer" onClick={e => e.stopPropagation()}>
                            <PermissionGuard doctype="Estimation" action="delete">
                              <button className="trash-btn" title="Delete Estimation" onClick={(e) => handleDelete(e, est.id)}>
                                <Trash2 size={16} />
                              </button>
                            </PermissionGuard>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}

                {viewMode === 'kanban' && (
                  filteredEstimations.length === 0 ? (
                    <div className="empty-state">No estimations found</div>
                  ) : (
                    <div className="kanban-board">
                      {Object.entries(kanbanColumns).map(([statusName, statusItems]) => (
                        <div key={statusName} className="kanban-column">
                          <div className="kanban-column-header">
                            <span>{statusName}</span>
                            <span className="column-count">{statusItems.length}</span>
                          </div>
                          <div className="column-cards">
                            {statusItems.length === 0 ? (
                              <div className="empty-state" style={{ padding: '24px 10px' }}>No {statusName.toLowerCase()} estimations</div>
                            ) : (
                              statusItems.map((est) => (
                                <div key={est.id} className="kanban-card" onClick={() => navigate(`/estimations/view/${est.id}`)}>
                                  <div className="kanban-card-header">
                                    <div>
                                      <div className="kanban-card-title">{est.estimation_id}</div>
                                      <div className="kanban-card-subtitle">{est.based_on || '-'} • {est.date}</div>
                                    </div>
                                    <PermissionGuard doctype="Estimation" action="delete">
                                      <button
                                        className="trash-btn"
                                        title="Delete Estimation"
                                        onClick={(e) => handleDelete(e, est.id)}
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </PermissionGuard>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}

                {viewMode === 'report' && (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Based On</th>
                        <th>Quotation ID</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEstimations.map((est) => (
                        <tr key={est.id} className="clickable-row" onClick={() => navigate(`/estimations/view/${est.id}`)}>
                          <td style={{ fontWeight: 600 }}>{est.estimation_id}</td>
                          <td>{est.based_on || '-'}</td>
                          <td>{est.quotation_id || '-'}</td>
                          <td>{est.date}</td>
                          <td>
                            <span className={`status-badge status-${(est.status || 'draft').toLowerCase()}`}>
                              {est.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {filteredEstimations.length === 0 && (
                        <tr>
                          <td colSpan="5" className="empty-state">No estimations found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {viewMode === 'table' && (
              <PaginationBar
                totalItems={(filteredEstimations || []).length}
                currentPage={__pgPage}
                pageSize={__pgSize}
                onPageChange={__setPgPage}
                onPageSizeChange={__setPgSize}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ListEstimation;
