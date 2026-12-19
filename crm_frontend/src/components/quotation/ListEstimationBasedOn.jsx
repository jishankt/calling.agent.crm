import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import { PermissionGuard } from "../../components/PermissionGuard";

const css = `
  .app-container {
    display: flex;
    height: 100%;
    min-height: 100%;
    background: #0b0e17;
    color: #f8fafc;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #0b0e17;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
    height: 100%;
    box-sizing: border-box;
  }

  .page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    background: transparent;
    padding: 0;
    min-height: 48px;
  }

  .header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    margin: 0;
  }

  .page-subtitle {
    font-size: 13px;
    color: #94a3b8;
    font-weight: 500;
  }

  .action-group {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .view-dropdown {
    height: 30px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 8px;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: #f8fafc;
    cursor: pointer;
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
  }
  .view-dropdown:hover { border-color: #3b4d6e; background: #1a2236; }
  .view-dropdown option { background: #131827; color: #ffffff; }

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
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .icon-btn:hover { background: #1e293b; color: #ffffff; border-color: #3b4d6e; }
  .icon-btn svg { width: 14px; height: 14px; }

  .btn-primary-pill {
    height: 30px;
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%);
    color: white;
    padding: 0 12px;
    border-radius: 9999px;
    border: none;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    box-shadow: 0 8px 16px -4px rgba(217, 70, 239, 0.4);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    white-space: nowrap;
    box-sizing: border-box;
  }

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
    padding: 0 13px !important;
    height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    background-image: linear-gradient(-135deg, #00b074 0%, #008f5d 50%, #00734a 100%);
    box-shadow:
      inset var(--inset) var(--inset) calc(var(--inset) * 2) 0 rgba(255, 255, 255, 0.35),
      inset calc(var(--inset) * -1) calc(var(--inset) * -1) calc(var(--inset) * 2) 0 rgba(0, 0, 0, 0.7);
    transition: transform 300ms ease, background-image 300ms ease;
  }

  .primary-btn-3d:hover .button-inner {
    transform: translateY(-0.04em);
    background-image: linear-gradient(-135deg, #00c984 0%, #00a36a 50%, #008757 100%);
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 2;
    display: inline-flex !important;
    align-items: center !important;
    gap: 6px !important;
    color: #ffffff !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5) !important;
    letter-spacing: 0.02em !important;
    white-space: nowrap !important;
  }

  .filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 6px 10px;
    gap: 10px;
    min-height: 44px;
    box-sizing: border-box;
  }

  .filter-group-left, .filter-group-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .filter-input-container {
    position: relative;
    display: flex;
    align-items: center;
  }

  .filter-input {
    height: 32px;
    background: #0b0e17;
    border: 1px solid #1e2638;
    border-radius: 8px;
    padding: 0 12px;
    font-size: 12px;
    color: #f8fafc;
    outline: none;
    transition: all 0.2s;
  }
  .filter-input:focus { border-color: #d946ef; box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.2); }
  .filter-input.search-field { width: 260px; }

  .clear-filters-btn {
    height: 32px;
    padding: 0 10px;
    background: transparent;
    border: 1px dashed #ef4444;
    color: #f87171;
    border-radius: 8px;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    margin-left: 6px;
    display: inline-flex;
    align-items: center;
  }
  .clear-filters-btn:hover { background: rgba(239, 68, 68, 0.1); }

  .sort-select {
    height: 32px;
    background: #0b0e17;
    border: 1px solid #1e2638;
    border-radius: 8px;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: #f8fafc;
    outline: none;
    cursor: pointer;
    transition: all 0.2s;
    min-width: 160px;
  }
  .sort-select option { background: #131827; color: #ffffff; }

  .table-wrapper {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .table-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 14px;
    box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  .table-scroll-container {
    overflow-y: auto;
    overflow-x: auto;
    flex: 1;
    min-height: 0;
    position: relative;
    scrollbar-width: thin !important;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
    table-layout: auto;
  }

  .data-table thead {
    background: #0f1422;
    border-bottom: 1px solid #1e2638;
    height: 44px;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .data-table th {
    position: sticky;
    top: 0;
    background: #0f1422;
    z-index: 10;
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    cursor: pointer;
    user-select: none;
  }
  .data-table th:first-child { width: 44px; padding-left: 14px; padding-right: 0; text-align: center; }
  .data-table th:nth-child(2) { width: 110px; }
  .data-table th:last-child { width: 90px; text-align: center; }

  .data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: all 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 54px;
  }
  .data-table tbody tr:last-child { border-bottom: none; }
  .data-table tbody tr:hover { background: #171f33; }
  .data-table tbody tr.selected-row {
    background: rgba(217, 70, 239, 0.08) !important;
    border-left: 3px solid #d946ef;
  }

  .data-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #cbd5e1;
  }
  .data-table td:first-child { width: 44px; padding-left: 14px; padding-right: 0; text-align: center; }

  .row-checkbox {
    appearance: none;
    -webkit-appearance: none;
    width: 16px;
    height: 16px;
    border: 1.5px solid #2e3c54;
    border-radius: 4px;
    background-color: #0b0e17;
    cursor: pointer;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
    transition: all 0.15s ease;
    margin: 0;
  }
  .row-checkbox:hover { border-color: #d946ef; background-color: #151b2b; }
  .row-checkbox:checked { background-color: #d946ef; border-color: #d946ef; }
  .row-checkbox:checked::after {
    content: '';
    position: absolute;
    width: 4px;
    height: 8px;
    border: solid #ffffff;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
    top: 1px;
    left: 4.5px;
  }

  .sal-name-cell {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .sal-avatar {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(217, 70, 239, 0.2), rgba(56, 189, 248, 0.2));
    border: 1px solid rgba(217, 70, 239, 0.4);
    color: #f472b6;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 11px;
    flex-shrink: 0;
  }

  .sal-info-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  }

  .sal-name {
    font-weight: 600;
    color: #ffffff;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 360px;
  }

  .series-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10.5px;
    color: #38bdf8;
    background: #0b0e17;
    padding: 2px 10px;
    border-radius: 5px;
    border: 1px solid #1e2638;
    display: inline-block;
    font-weight: 600;
    white-space: nowrap;
  }

  .trash-btn, .edit-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    color: #64748b;
    padding: 5px;
    border-radius: 6px;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.15); }
  .edit-btn:hover { color: #38bdf8; background: rgba(56, 189, 248, 0.15); }

  .pagination {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 6px;
    padding: 10px 16px;
    border-top: 1px solid #1e2638;
    background: #0f1422;
  }
  .page-btn {
    padding: 5px 10px;
    border: 1px solid #263044;
    background: #131827;
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    transition: all 0.2s;
  }
  .page-btn:hover { background: #1e293b; color: #ffffff; }
  .page-btn.active {
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%);
    color: white;
    border: none;
    box-shadow: 0 4px 10px rgba(217, 70, 239, 0.3);
  }

  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 16px;
    overflow-y: auto;
    flex: 1;
    padding-bottom: 16px;
  }

  .gender-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .gender-card:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.35);
  }

  .sal-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .sal-card-title h3 { font-size: 15px; font-weight: 700; color: #ffffff; margin: 0; }
  .sal-card-title p { font-size: 12px; color: #94a3b8; margin-top: 4px; }
  .sal-card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #1e2638;
    padding-top: 10px;
  }

  /* Light Theme Overrides */
  html[data-theme="light"] .app-container,
  [data-theme="light"] .app-container,
  html[data-theme="light"] .main-content,
  [data-theme="light"] .main-content {
    background: #f8fafc !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
    font-size: 0.8em !important;
    background-color: rgba(37, 99, 235, 0.35) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner {
    height: 28px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    color: #ffffff !important;
  }

  html[data-theme="light"] .page-title, [data-theme="light"] .page-title { color: #0f172a !important; }
  html[data-theme="light"] .page-subtitle, [data-theme="light"] .page-subtitle { color: #64748b !important; }

  html[data-theme="light"] .view-dropdown,
  [data-theme="light"] .view-dropdown,
  html[data-theme="light"] .icon-btn,
  [data-theme="light"] .icon-btn {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    color: #334155 !important;
  }
  html[data-theme="light"] .view-dropdown option, [data-theme="light"] .view-dropdown option {
    background: #ffffff !important; color: #0f172a !important;
  }

  html[data-theme="light"] .filter-bar, [data-theme="light"] .filter-bar {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04) !important;
  }
  html[data-theme="light"] .filter-input,
  [data-theme="light"] .filter-input,
  html[data-theme="light"] .sort-select,
  [data-theme="light"] .sort-select {
    background-color: #f8fafc !important;
    border-color: #cbd5e1 !important;
    color: #0f172a !important;
  }
  html[data-theme="light"] .sort-select option, [data-theme="light"] .sort-select option {
    background: #ffffff !important; color: #0f172a !important;
  }

  html[data-theme="light"] .table-card, [data-theme="light"] .table-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05) !important;
  }
  html[data-theme="light"] .data-table thead, [data-theme="light"] .data-table thead,
  html[data-theme="light"] .data-table th, [data-theme="light"] .data-table th {
    background: #f1f5f9 !important;
    color: #475569 !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .data-table tbody tr, [data-theme="light"] .data-table tbody tr {
    background: #ffffff !important;
    border-bottom: 1px solid #f1f5f9 !important;
  }
  html[data-theme="light"] .data-table tbody tr:hover, [data-theme="light"] .data-table tbody tr:hover {
    background: #f8fafc !important;
  }
  html[data-theme="light"] .data-table td, [data-theme="light"] .data-table td { color: #1e293b !important; }
  html[data-theme="light"] .sal-name, [data-theme="light"] .sal-name { color: #0f172a !important; font-weight: 700 !important; }
  html[data-theme="light"] .sal-avatar, [data-theme="light"] .sal-avatar {
    background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%) !important;
    color: #c026d3 !important;
    border: 1px solid #fbcfe8 !important;
  }
  html[data-theme="light"] .series-badge, [data-theme="light"] .series-badge {
    background: #f1f5f9 !important;
    color: #0369a1 !important;
    border: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .row-checkbox, [data-theme="light"] .row-checkbox {
    background-color: #ffffff; border-color: #cbd5e1;
  }
  html[data-theme="light"] .pagination, [data-theme="light"] .pagination {
    background: #ffffff !important;
    border-top: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .page-btn, [data-theme="light"] .page-btn {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    color: #475569 !important;
  }
  html[data-theme="light"] .page-btn.active, [data-theme="light"] .page-btn.active {
    background: #2563eb !important;
    color: #ffffff !important;
    border-color: #2563eb !important;
  }
  html[data-theme="light"] .gender-card, [data-theme="light"] .gender-card {
    background: #ffffff !important;
    border-color: #e2e8f0 !important;
  }
  html[data-theme="light"] .sal-card-title h3, [data-theme="light"] .sal-card-title h3 { color: #0f172a !important; }
  html[data-theme="light"] .sal-card-footer, [data-theme="light"] .sal-card-footer { border-top-color: #e2e8f0 !important; }
`;

const ListEstimationBasedOn = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [viewMode, setViewMode] = useState('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('id');
  const [sortDirection, setSortDirection] = useState('asc');
  const [selectedIds, setSelectedIds] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTypes();
  }, []);

  const fetchTypes = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/estimation-based-on/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTypes(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch types:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this type?')) return;

    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/estimation-based-on/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setTypes(prev => prev.filter(t => t.id !== id));
        setSelectedIds(prev => prev.filter(sid => sid !== id));
      } else {
        alert('Failed to delete type');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected type(s)?`)) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const results = await Promise.all(
        selectedIds.map(id =>
          fetch(`${API_BASE_URL}/estimation-based-on/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          })
        )
      );
      const deletedIds = selectedIds.filter((_, idx) => results[idx].ok);
      setTypes(prev => prev.filter(t => !deletedIds.includes(t.id)));
      setSelectedIds([]);
      if (deletedIds.length < selectedIds.length) {
        alert('Some types could not be deleted.');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredTypes = types
    .filter(t => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return String(t.name || '').toLowerCase().includes(q) || String(t.id || '').includes(q);
    })
    .sort((a, b) => {
      let valA = sortField === 'name' ? String(a.name || '').toLowerCase() : Number(a.id || 0);
      let valB = sortField === 'name' ? String(b.name || '').toLowerCase() : Number(b.id || 0);
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

  const totalPages = Math.max(1, Math.ceil(filteredTypes.length / itemsPerPage));
  const paginatedTypes = filteredTypes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(paginatedTypes.map(t => t.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id, e) => {
    e.stopPropagation();
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const getInitials = (name) => {
    const clean = String(name || '').trim();
    if (!clean) return 'EB';
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  };

  const PlusIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );

  const RefreshIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10"></polyline>
      <polyline points="1 20 1 14 7 14"></polyline>
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
    </svg>
  );

  const TrashIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  );

  const EditIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
    </svg>
  );

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <div className="main-content">
          <div className="page-action-bar">
            <div className="header-titles">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h1 className="page-title">{pluralize(getDoctypeAlias('Estimation Based On Type'))}</h1>
              </div>
              <span className="page-subtitle">Manage estimation basis types and classifications</span>
            </div>

            <div className="action-group">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
              </select>

              <button className="icon-btn" onClick={fetchTypes} title="Refresh">
                <RefreshIcon />
              </button>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {selectedIds.length > 0 && viewMode === 'table' && (
                  <PermissionGuard doctype="EstimationBasedOn" action="delete">
                    <button
                      className="btn-primary-pill"
                      style={{ background: '#ef4444', boxShadow: '0 10px 20px -5px rgba(239, 68, 68, 0.4)' }}
                      onClick={handleBulkDelete}
                      disabled={deleteLoading}
                    >
                      Delete ({selectedIds.length})
                    </button>
                  </PermissionGuard>
                )}
                <PermissionGuard doctype="EstimationBasedOn" action="create">
                  <button
                    className="primary-btn-3d"
                    onClick={() => navigate('/estimation-based-on/new')}
                  >
                    <div className="button-outer">
                      <div className="button-inner">
                        <span><PlusIcon /> Add {getDoctypeAlias('Type')}</span>
                      </div>
                    </div>
                  </button>
                </PermissionGuard>
              </div>
            </div>
          </div>

          <div className="filter-bar">
            <div className="filter-group-left">
              <div className="filter-input-container">
                <input
                  type="text"
                  className="filter-input search-field"
                  placeholder="Search types..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="clear-filters-btn"
                    onClick={() => { setSearchTerm(''); setCurrentPage(1); }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            <div className="filter-group-right">
              <select
                className="sort-select"
                value={sortField}
                onChange={(e) => { setSortField(e.target.value); setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc'); }}
              >
                <option value="id">ID</option>
                <option value="name">Type Name</option>
              </select>
            </div>
          </div>

          {viewMode === 'table' && (
            <div className="table-wrapper">
              <div className="table-card">
                <div className="table-scroll-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            className="row-checkbox"
                            onChange={handleSelectAll}
                            checked={paginatedTypes.length > 0 && selectedIds.length === paginatedTypes.length}
                          />
                        </th>
                        <th onClick={() => handleSort('id')} style={{ width: 110 }}>ID</th>
                        <th onClick={() => handleSort('name')}>Type Name</th>
                        <th style={{ width: 90, textAlign: 'center' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedTypes.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                            {loading ? 'Loading types...' : 'No types found.'}
                          </td>
                        </tr>
                      ) : (
                        paginatedTypes.map((t) => {
                          const isSelected = selectedIds.includes(t.id);
                          return (
                            <tr
                              key={t.id}
                              className={isSelected ? 'selected-row' : ''}
                              onClick={() => navigate(`/estimation-based-on/${t.id}`)}
                            >
                              <td onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={isSelected}
                                  onChange={(e) => handleSelectOne(t.id, e)}
                                />
                              </td>
                              <td>
                                <span className="series-badge">{t.id}</span>
                              </td>
                              <td>
                                <div className="sal-name-cell">
                                  <div className="sal-avatar">{getInitials(t.name)}</div>
                                  <div className="sal-info-text">
                                    <span className="sal-name" title={t.name}>
                                      {t.name}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                  <button
                                    type="button"
                                    className="edit-btn"
                                    onClick={() => navigate(`/estimation-based-on/${t.id}`)}
                                    title="View Type"
                                  >
                                    <EditIcon />
                                  </button>
                                  <PermissionGuard doctype="EstimationBasedOn" action="delete">
                                    <button
                                      type="button"
                                      className="trash-btn"
                                      onClick={(e) => handleDelete(t.id, e)}
                                      title="Delete Type"
                                      disabled={deleteLoading}
                                    >
                                      <TrashIcon />
                                    </button>
                                  </PermissionGuard>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                  {totalPages > 1 && (
                    <>
                      <button
                        className="page-btn"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      >
                        Previous
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter(page => {
                          if (totalPages <= 5) return true;
                          if (page === 1 || page === totalPages) return true;
                          return Math.abs(page - currentPage) <= 1;
                        })
                        .reduce((acc, page, idx, arr) => {
                          if (idx > 0 && page - arr[idx - 1] > 1) {
                            acc.push(`ellipsis-${page}`);
                          }
                          acc.push(page);
                          return acc;
                        }, [])
                        .map(item => {
                          if (typeof item === 'string') {
                            return <span key={item} style={{ padding: '4px 6px', color: '#64748b' }}>...</span>;
                          }
                          return (
                            <button
                              key={item}
                              className={`page-btn ${currentPage === item ? 'active' : ''}`}
                              onClick={() => setCurrentPage(item)}
                            >
                              {item}
                            </button>
                          );
                        })}
                      <button
                        className="page-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {viewMode === 'card' && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <div className="card-grid">
                {paginatedTypes.length === 0 ? (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    {loading ? 'Loading types...' : 'No types found.'}
                  </div>
                ) : (
                  paginatedTypes.map((t) => (
                    <div
                      key={t.id}
                      className="gender-card"
                      onClick={() => navigate(`/estimation-based-on/${t.id}`)}
                    >
                      <div className="sal-card-header">
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <div className="sal-avatar">{getInitials(t.name)}</div>
                          <div className="sal-card-title">
                            <h3>{t.name}</h3>
                            <p>ID: {t.id}</p>
                          </div>
                        </div>
                      </div>
                      <div className="sal-card-footer" onClick={(e) => e.stopPropagation()}>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>Estimation Based On</span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button
                            type="button"
                            className="edit-btn"
                            onClick={() => navigate(`/estimation-based-on/${t.id}`)}
                            title="View Type"
                          >
                            <EditIcon />
                          </button>
                          <PermissionGuard doctype="EstimationBasedOn" action="delete">
                            <button
                              type="button"
                              className="trash-btn"
                              onClick={(e) => handleDelete(t.id, e)}
                              title="Delete Type"
                              disabled={deleteLoading}
                            >
                              <TrashIcon />
                            </button>
                          </PermissionGuard>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ListEstimationBasedOn;
