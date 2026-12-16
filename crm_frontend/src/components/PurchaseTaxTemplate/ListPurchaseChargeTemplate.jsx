import "../../styles/clp-theme.css";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Plus,
  RefreshCw,
  MoreHorizontal,
  Settings,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { API_BASE_URL } from '../../config';
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import { confirmAction } from "../../utils/crmConfirm";

const DOCTYPE_ID = "PurchaseTaxesandChargesTemplate";
const DOCTYPE_LABEL = "Purchase Taxes and Charges Template";

const ListPurchaseChargeTemplate = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState('table');
  const [showExportModal, setShowExportModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('created_at');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [filters, setFilters] = useState({
    id: '',
    title: '',
    company: '',
  });

  const filterFieldOptions = [
    { value: 'title', label: 'Title' },
    { value: 'company', label: 'Company' },
    { value: 'status', label: 'Status' },
    { value: 'is_default', label: 'Default' },
    { value: 'tax_category', label: 'Tax Category' },
    { value: 'id', label: 'ID' }
  ];

  const operatorOptions = [
    { value: 'contains', label: 'Contains' },
    { value: 'not_contains', label: 'Does not contain' },
    { value: 'equals', label: 'Equals' },
    { value: 'not_equals', label: 'Not equals' },
    { value: 'starts_with', label: 'Starts with' },
    { value: 'is', label: 'Is' }
  ];

  const templateCustom = useDocTypeCustomization(DOCTYPE_LABEL);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/purchase-taxes-templates`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setTemplates(Array.isArray(response.data) ? response.data : (response.data?.data || []));
    } catch (err) {
      console.error("Error fetching templates:", err);
      setError(err.response?.data?.detail || "Failed to load templates");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ id: '', title: '', company: '' });
    setStatusFilter('all');
    setSearchTerm('');
  };

  const handleAddAdvFilter = () => {
    setAdvancedFilters(prev => [...prev, { field: 'title', operator: 'contains', value: '' }]);
  };

  const handleAdvFilterChange = (idx, key, val) => {
    setAdvancedFilters(prev => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [key]: val };
      if (key === 'field') updated[idx].value = '';
      return updated;
    });
  };

  const handleRemoveAdvFilter = (idx) => {
    setAdvancedFilters(prev => prev.filter((_, i) => i !== idx));
  };

  const clearAdvancedFilters = () => {
    setAdvancedFilters([]);
  };

  const isFilterActive = Boolean(
    filters.id || filters.title || filters.company || statusFilter !== 'all' || searchTerm
  );

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = searchTerm === '' ||
      template.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.company?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'enabled' && !template.disabled) ||
      (statusFilter === 'disabled' && template.disabled);

    const matchesId = filters.id === '' || template.id?.toString().includes(filters.id);
    const matchesTitle = filters.title === '' || template.title?.toLowerCase().includes(filters.title.toLowerCase());
    const matchesCompany = filters.company === '' || template.company?.toLowerCase().includes(filters.company.toLowerCase());

    const matchesAdvanced = advancedFilters.every(af => {
      let rawVal = '';
      if (af.field === 'status') {
        rawVal = template.disabled ? 'Disabled' : 'Enabled';
      } else if (af.field === 'is_default') {
        rawVal = template.is_default ? 'Yes' : 'No';
      } else {
        rawVal = template[af.field] ?? '';
      }
      const strVal = String(rawVal).toLowerCase();
      const targetVal = String(af.value || '').toLowerCase();
      if (af.operator === 'is') {
        if (targetVal === 'set') return rawVal !== '' && rawVal !== null && rawVal !== undefined;
        if (targetVal === 'not set') return rawVal === '' || rawVal === null || rawVal === undefined;
        return true;
      }
      if (!targetVal) return true;
      if (af.operator === 'contains') return strVal.includes(targetVal);
      if (af.operator === 'not_contains') return !strVal.includes(targetVal);
      if (af.operator === 'equals') return strVal === targetVal;
      if (af.operator === 'not_equals') return strVal !== targetVal;
      if (af.operator === 'starts_with') return strVal.startsWith(targetVal);
      return true;
    });

    return matchesSearch && matchesStatus && matchesId && matchesTitle && matchesCompany && matchesAdvanced;
  });

  const sortedTemplates = [...filteredTemplates].sort((a, b) => {
    if (sortField === 'title') {
      return String(a.title || '').localeCompare(String(b.title || ''));
    }
    if (sortField === 'status') {
      return Number(Boolean(a.disabled)) - Number(Boolean(b.disabled));
    }
    if (sortField === 'company') {
      return String(a.company || '').localeCompare(String(b.company || ''));
    }
    if (sortField === 'id') {
      return Number(b.id || 0) - Number(a.id || 0);
    }
    const timeA = new Date(a.updated_at || a.created_at || 0).getTime();
    const timeB = new Date(b.updated_at || b.created_at || 0).getTime();
    if (timeA !== timeB) return timeB - timeA;
    return Number(b.id || 0) - Number(a.id || 0);
  });

  const paginatedTemplates = paginateItems(sortedTemplates, __pgPage, __pgSize);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredTemplates.map(t => t.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (e, id) => {
    e.stopPropagation();
    if (e.target.checked) {
      setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      setSelectedIds((prev) => prev.filter(selectedId => selectedId !== id));
    }
  };

  const handleBulkDelete = async () => {
    const confirmed = await confirmAction(
      `Are you sure you want to delete ${selectedIds.length} template(s)?`,
      { title: "Confirm Deletion", doctype: DOCTYPE_ID, isDestructive: true }
    );
    if (!confirmed) {
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      await Promise.all(
        selectedIds.map((id) =>
          axios.delete(`${API_BASE_URL}/purchase-taxes-templates/${id}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          })
        )
      );
      setSelectedIds([]);
      await fetchTemplates();
      window.alert("Selected Templates Deleted Successfully!", DOCTYPE_ID);
    } catch (err) {
      console.error("Error deleting selected templates:", err);
      window.alert(err.response?.data?.detail || "Failed to delete selected templates.", DOCTYPE_ID);
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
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
      await fetchTemplates();
      window.alert("Template Deleted Successfully!", DOCTYPE_ID);
    } catch (err) {
      console.error("Error deleting template:", err);
      window.alert(err.response?.data?.detail || "Failed to delete template.", DOCTYPE_ID);
    }
  };

  const handleExportCsv = () => {
    const headers = ["ID", "Title", "Status", "Default", "Company", "Updated At"];
    const rows = filteredTemplates.map((t) => [
      t.id ?? "",
      t.title ?? "",
      t.disabled ? "Disabled" : "Enabled",
      t.is_default ? "Yes" : "No",
      t.company ?? "",
      t.updated_at ? new Date(t.updated_at).toLocaleDateString() : ""
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "purchase-taxes-and-charges-templates.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const getInitials = (title) => {
    const clean = String(title || "PT").trim();
    return clean.substring(0, 2).toUpperCase();
  };

  const css = `
    .ptc-shell {
      height: 100%;
      min-height: 100%;
      display: flex;
      flex-direction: column;
      background: #f8fafc;
      color: #0f172a;
      font-family: 'Inter', sans-serif;
      overflow: hidden;
    }
    [data-theme="dark"] .ptc-shell,
    html[data-theme="dark"] .ptc-shell {
      background: #0b0e17;
      color: #f8fafc;
    }
    .ptc-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #f8fafc;
      padding: 20px 24px;
      gap: 14px;
      min-width: 0;
      height: 100%;
      box-sizing: border-box;
    }
    [data-theme="dark"] .ptc-body,
    html[data-theme="dark"] .ptc-body {
      background: #0b0e17;
    }
    .ptc-toolbar {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      min-height: 48px;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .ptc-title-wrap {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    h1.ptc-page-title,
    .ptc-page-title {
      font-family: 'Sora', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: -0.02em;
      line-height: 1.45;
      margin: 0 0 4px 0;
    }
    [data-theme="dark"] h1.ptc-page-title,
    html[data-theme="dark"] h1.ptc-page-title,
    [data-theme="dark"] .ptc-page-title,
    html[data-theme="dark"] .ptc-page-title {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }
    .ptc-page-subtitle {
      font-family: 'Inter', sans-serif;
      font-size: 13.5px;
      color: #64748b;
      font-weight: 500;
      line-height: 1.45;
      margin: 0;
    }
    [data-theme="dark"] .ptc-page-subtitle,
    html[data-theme="dark"] .ptc-page-subtitle {
      font-size: 13px;
      color: #94a3b8;
    }
    .ptc-toolbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .ptc-view-dropdown {
      height: 30px;
      padding: 0 10px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-size: 12px;
      font-weight: 600;
      font-family: 'Inter', sans-serif;
      cursor: pointer;
      outline: none;
      transition: all 0.2s;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }
    .ptc-view-dropdown:hover {
      border-color: #94a3b8;
      background: #f1f5f9;
      color: #0f172a;
    }
    [data-theme="dark"] .ptc-view-dropdown,
    html[data-theme="dark"] .ptc-view-dropdown {
      background: #151b2b;
      border-color: #263044;
      color: #f8fafc;
      box-shadow: none;
    }
    [data-theme="dark"] .ptc-view-dropdown:hover,
    html[data-theme="dark"] .ptc-view-dropdown:hover {
      border-color: #3b4d6e;
      background: #1a2236;
      color: #ffffff;
    }
    .ptc-icon-btn {
      width: 30px !important;
      height: 30px !important;
      border-radius: 8px !important;
      border: 1px solid #cbd5e1 !important;
      background: #ffffff !important;
      color: #334155 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer;
      transition: all 0.2s;
      padding: 0 !important;
      flex-shrink: 0;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }
    .ptc-icon-btn:hover {
      border-color: #94a3b8 !important;
      color: #0f172a !important;
      background: #f1f5f9 !important;
    }
    [data-theme="dark"] .ptc-icon-btn,
    html[data-theme="dark"] .ptc-icon-btn {
      background: #151b2b !important;
      border-color: #263044 !important;
      color: #94a3b8 !important;
      box-shadow: none;
    }
    [data-theme="dark"] .ptc-icon-btn:hover,
    html[data-theme="dark"] .ptc-icon-btn:hover {
      background: #1e293b !important;
      color: #ffffff !important;
      border-color: #3b4d6e !important;
    }
    .ptc-shell .primary-btn-3d {
      border-radius: 8px !important;
    }
    .ptc-shell .clp-save-btn-compact .button-inner {
      height: 30px !important;
      padding: 0 13px !important;
      clip-path: inset(0 0 0 0 round 8px) !important;
    }
    .ptc-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
      gap: 5px !important;
      font-weight: 700 !important;
    }
    .ptc-filter-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 8px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: nowrap;
      min-height: 52px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      flex-shrink: 0;
    }
    [data-theme="dark"] .ptc-filter-card,
    html[data-theme="dark"] .ptc-filter-card {
      background: #151d27;
      border-color: #1e2638;
      box-shadow: none;
    }
    .ptc-filter-inputs {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: nowrap;
      flex: 1;
      min-width: 0;
    }
    .ptc-filter-right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .ptc-filter-input {
      height: 36px;
      padding: 0 12px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      background: #f8fafc;
      color: #0f172a;
      font-size: 12px;
      font-weight: 500;
      font-family: 'Inter', sans-serif;
      outline: none;
      width: 145px;
      flex-shrink: 1;
      min-width: 90px;
      box-sizing: border-box;
      transition: all 0.2s;
    }
    .ptc-filter-input::placeholder { color: #94a3b8; }
    .ptc-filter-input:focus {
      border-color: #d946ef;
      background: #ffffff;
      box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15);
    }
    [data-theme="dark"] .ptc-filter-input,
    html[data-theme="dark"] .ptc-filter-input {
      background: #0b0e17;
      border-color: #263044;
      color: #f8fafc;
    }
    [data-theme="dark"] .ptc-filter-input::placeholder,
    html[data-theme="dark"] .ptc-filter-input::placeholder { color: #64748b; }
    [data-theme="dark"] .ptc-filter-input:focus,
    html[data-theme="dark"] .ptc-filter-input:focus {
      background: #0b0e17;
      border-color: #d946ef;
      box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2);
    }
    .ptc-filter-select,
    .ptc-sort-select {
      height: 36px;
      padding: 0 28px 0 12px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      background-color: #f8fafc;
      color: #0f172a;
      font-size: 12px;
      font-weight: 500;
      font-family: 'Inter', sans-serif;
      outline: none;
      cursor: pointer;
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 10px center;
      background-size: 14px;
      transition: all 0.2s;
    }
    .ptc-sort-select {
      min-width: 150px;
      font-weight: 600;
    }
    .ptc-filter-select {
      min-width: 125px;
    }
    .ptc-filter-select:focus,
    .ptc-sort-select:focus {
      border-color: #d946ef;
      background-color: #ffffff;
      box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15);
    }
    [data-theme="dark"] .ptc-filter-select,
    [data-theme="dark"] .ptc-sort-select,
    html[data-theme="dark"] .ptc-filter-select,
    html[data-theme="dark"] .ptc-sort-select {
      background-color: #0b0e17;
      border-color: #263044;
      color: #f8fafc;
    }
    [data-theme="dark"] .ptc-filter-select:focus,
    [data-theme="dark"] .ptc-sort-select:focus,
    html[data-theme="dark"] .ptc-filter-select:focus,
    html[data-theme="dark"] .ptc-sort-select:focus {
      background-color: #0b0e17;
      border-color: #d946ef;
      box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2);
    }
    .ptc-filter-adv-btn {
      width: auto !important;
      height: 36px !important;
      padding: 0 10px !important;
      gap: 6px !important;
    }
    .ptc-export-btn {
      width: 36px !important;
      height: 36px !important;
    }
    .ptc-filter-adv-btn.is-active {
      background: rgba(56, 189, 248, 0.1) !important;
      border-color: #38bdf8 !important;
      color: #0284c7 !important;
    }
    [data-theme="dark"] .ptc-filter-adv-btn.is-active,
    html[data-theme="dark"] .ptc-filter-adv-btn.is-active {
      color: #38bdf8 !important;
    }
    .ptc-clear-btn {
      height: 32px;
      padding: 0 10px;
      border-radius: 6px;
      border: none;
      background: transparent;
      color: #ec4899;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .ptc-clear-btn:hover {
      background: rgba(244, 114, 182, 0.1);
    }
    .ptc-af-panel {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
      margin-top: -4px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      flex-shrink: 0;
    }
    [data-theme="dark"] .ptc-af-panel,
    html[data-theme="dark"] .ptc-af-panel {
      background: #131827;
      border-color: #1e2638;
      box-shadow: none;
    }
    .ptc-af-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .ptc-af-title {
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
    }
    [data-theme="dark"] .ptc-af-title,
    html[data-theme="dark"] .ptc-af-title { color: #ffffff; }
    .ptc-af-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 20px;
      cursor: pointer;
    }
    .ptc-af-close:hover { color: #0f172a; }
    [data-theme="dark"] .ptc-af-close:hover,
    html[data-theme="dark"] .ptc-af-close:hover { color: #f8fafc; }
    .ptc-af-empty { font-size: 13px; color: #64748b; margin-bottom: 12px; }
    .ptc-af-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
    .ptc-af-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .ptc-af-select, .ptc-af-input {
      height: 36px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      color: #0f172a;
      font-size: 13px;
      padding: 0 10px;
      outline: none;
    }
    .ptc-af-select:focus, .ptc-af-input:focus { border-color: #d946ef; }
    [data-theme="dark"] .ptc-af-select,
    [data-theme="dark"] .ptc-af-input,
    html[data-theme="dark"] .ptc-af-select,
    html[data-theme="dark"] .ptc-af-input {
      background: #0b0e17;
      border-color: #263044;
      color: #f8fafc;
    }
    .ptc-af-remove {
      width: 36px;
      height: 36px;
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: 8px;
      cursor: pointer;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .ptc-af-remove:hover { background: #ef4444; color: #ffffff; }
    .ptc-af-actions { display: flex; justify-content: space-between; align-items: center; }
    .ptc-af-add-btn {
      background: transparent;
      color: #0284c7;
      border: 1px dashed #38bdf8;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .ptc-af-add-btn:hover { background: rgba(56, 189, 248, 0.1); }
    [data-theme="dark"] .ptc-af-add-btn,
    html[data-theme="dark"] .ptc-af-add-btn { color: #38bdf8; }
    .ptc-af-clear-btn {
      background: transparent;
      color: #ef4444;
      border: none;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .ptc-bulk-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 16px;
      border-radius: 10px;
      background: var(--clp-primary-tint);
      border: 1px solid var(--clp-primary);
      font-size: 12.5px;
      font-weight: 600;
      flex-shrink: 0;
    }
    .ptc-table-wrapper {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }
    .ptc-table-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 14px;
      box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
    }
    .ptc-table-scroll {
      overflow-x: auto;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }
    .ptc-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
    }
    .ptc-table thead {
      background: #f1f5f9;
      border-bottom: 1px solid var(--clp-border);
      height: 44px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .ptc-table th {
      position: sticky;
      top: 0;
      background: #f1f5f9;
      z-index: 10;
      text-align: left;
      padding: 10px 14px;
      font-family: 'Inter', sans-serif !important;
      font-size: 11px !important;
      font-weight: 800 !important;
      text-transform: uppercase;
      letter-spacing: 0.08em !important;
      color: #475569;
      border-bottom: 1px solid var(--clp-border);
      white-space: nowrap;
    }
    .ptc-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
    .ptc-table th:last-child { width: 60px; text-align: center; padding-right: 16px; }
    [data-theme="dark"] .ptc-table thead,
    [data-theme="dark"] .ptc-table th,
    html[data-theme="dark"] .ptc-table thead,
    html[data-theme="dark"] .ptc-table th {
      background: #0f1422;
      color: #94a3b8;
      border-bottom-color: #1e2638;
    }
    .ptc-table tbody tr {
      border-bottom: 1px solid #f1f5f9;
      cursor: pointer;
      transition: background 0.15s ease;
      height: 56px;
      background: #ffffff;
    }
    .ptc-table tbody tr:hover {
      background: #f8fafc;
    }
    [data-theme="dark"] .ptc-table tbody tr,
    html[data-theme="dark"] .ptc-table tbody tr {
      background: #131827;
      border-bottom-color: #1a2234;
    }
    [data-theme="dark"] .ptc-table tbody tr:hover,
    html[data-theme="dark"] .ptc-table tbody tr:hover {
      background: #171e30;
    }
    .ptc-table tbody tr.selected-row {
      background: #fdf2f8;
      border-left: 3px solid #d946ef;
    }
    [data-theme="dark"] .ptc-table tbody tr.selected-row,
    html[data-theme="dark"] .ptc-table tbody tr.selected-row {
      background: #1b1428;
      border-left: 3px solid #d946ef;
    }
    .ptc-checkbox {
      appearance: none;
      -webkit-appearance: none;
      width: 16px;
      height: 16px;
      background-color: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-radius: 4px;
      cursor: pointer;
      vertical-align: middle;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      position: relative;
      transition: all 0.15s ease;
      margin: 0;
    }
    .ptc-checkbox:hover {
      border-color: #d946ef;
      background-color: #f8fafc;
    }
    .ptc-checkbox:checked {
      background-color: #d946ef;
      border-color: #d946ef;
    }
    .ptc-checkbox:checked::after {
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
    [data-theme="dark"] .ptc-checkbox,
    html[data-theme="dark"] .ptc-checkbox {
      background-color: #151b28;
      border-color: #2d3748;
    }
    .ptc-table tbody tr:last-child {
      border-bottom: none;
    }
    .ptc-table td {
      padding: 10px 14px;
      font-size: 13px;
      color: #1e293b;
      vertical-align: middle;
    }
    [data-theme="dark"] .ptc-table td,
    html[data-theme="dark"] .ptc-table td {
      color: #e2e8f0;
    }
    .ptc-table td:first-child { padding-left: 16px; padding-right: 0; }
    .ptc-table td:last-child { text-align: center; padding-right: 16px; }
    .ptc-id-identity {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ptc-shell .ptc-type-badge {
      width: 32px !important;
      min-width: 32px !important;
      max-width: 32px !important;
      height: 32px !important;
      padding: 0 !important;
      border-radius: 50% !important;
      background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%) !important;
      color: #c026d3 !important;
      border: 1px solid #fbcfe8 !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 32px;
    }
    [data-theme="dark"] .ptc-shell .ptc-type-badge,
    html[data-theme="dark"] .ptc-shell .ptc-type-badge {
      background: linear-gradient(135deg, rgba(217, 70, 239, 0.2), rgba(56, 189, 248, 0.2)) !important;
      border: 1px solid rgba(217, 70, 239, 0.4) !important;
      color: #f472b6 !important;
    }
    .ptc-title-text {
      font-family: 'Inter', sans-serif;
      font-weight: 700;
      font-size: 13.5px;
      color: var(--clp-text-primary);
    }
    .ptc-company-text {
      font-family: 'Inter', sans-serif;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--clp-text-secondary);
    }
    .ptc-shell .ptc-id-code,
    .ptc-shell .clp-jl-id-code {
      font-family: 'JetBrains Mono', monospace !important;
      font-size: 11px !important;
      font-weight: 600 !important;
      color: var(--clp-text-secondary) !important;
      background: var(--clp-card-subtle) !important;
      padding: 3px 10px !important;
      border-radius: 6px !important;
      border: 1px solid var(--clp-border) !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: fit-content !important;
      max-width: fit-content !important;
      min-width: 0 !important;
      line-height: 1.4 !important;
    }

    /* ── KANBAN VIEW ── */
    .ptc-shell .clp-kanban-board {
      display: flex;
      gap: 14px;
      overflow-x: auto;
      padding: 4px 2px 12px;
      align-items: flex-start;
      min-height: 260px;
    }
    .ptc-shell .clp-kanban-column {
      flex: 0 0 290px;
      min-width: 290px;
      background: var(--clp-card-subtle, #f8fafc);
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 10px;
      display: flex;
      flex-direction: column;
      max-height: 62vh;
    }
    .ptc-shell .clp-kanban-column-header {
      padding: 10px 14px;
      border-bottom: 1px solid var(--clp-border, #e2e8f0);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--clp-text-primary, #0f172a);
      flex-shrink: 0;
    }
    .ptc-shell .clp-kanban-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 22px;
      height: 20px;
      padding: 0 6px;
      border-radius: 6px;
      background: var(--clp-primary-tint, #eff6ff);
      color: var(--clp-primary, #2563eb);
      font-size: 11px;
      font-weight: 700;
    }
    .ptc-shell .clp-kanban-cards {
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      overflow-y: auto;
    }
    .ptc-shell .clp-kanban-card {
      background: var(--clp-card-bg, #ffffff);
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 8px;
      padding: 11px 12px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .ptc-shell .clp-kanban-card:hover {
      border-color: var(--clp-primary, #2563eb);
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
    }
    .ptc-shell .clp-kanban-card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .ptc-shell .clp-kanban-card-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
    .ptc-shell .clp-kanban-card-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--clp-text-primary, #0f172a);
    }
    .ptc-shell .clp-kanban-card-meta {
      font-size: 11.5px;
      color: var(--clp-text-muted, #94a3b8);
      font-family: 'JetBrains Mono', monospace;
    }
    .ptc-shell .clp-kanban-card-value {
      font-size: 12px;
      font-weight: 600;
      color: var(--clp-primary, #2563eb);
      padding-top: 2px;
    }
    .ptc-shell .clp-kanban-empty {
      padding: 32px 16px;
      text-align: center;
      font-size: 13px;
      color: var(--clp-text-muted, #94a3b8);
    }

    /* ── REPORT VIEW ── */
    .ptc-shell .clp-report-container {
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 10px;
      background: var(--clp-card-bg, #ffffff);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .ptc-shell .clp-report-toolbar {
      padding: 10px 14px;
      background: var(--clp-card-subtle, #f8fafc);
      border-bottom: 1px solid var(--clp-border, #e2e8f0);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      color: var(--clp-text-primary, #0f172a);
    }
    .ptc-shell .clp-report-scroll {
      overflow-x: auto;
      width: 100%;
    }
    .ptc-shell .clp-report-table {
      width: 100%;
      min-width: 680px;
      border-collapse: collapse;
    }
    .ptc-shell .clp-report-table th {
      background: var(--clp-card-subtle, #f8fafc);
      padding: 10px 14px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--clp-text-secondary, #64748b);
      border-bottom: 1px solid var(--clp-border, #e2e8f0);
      white-space: nowrap;
      text-align: left;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .ptc-shell .clp-report-table td {
      padding: 11px 14px;
      border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
      vertical-align: middle;
      font-size: 13px;
      color: var(--clp-text-primary, #0f172a);
    }
    .ptc-shell .clp-report-table tbody tr:last-child td {
      border-bottom: none;
    }
    .ptc-shell .clp-report-table tbody tr {
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .ptc-shell .clp-report-table tbody tr:hover {
      background: var(--clp-card-subtle, #f8fafc);
    }
    .ptc-pagination-wrap {
      border-top: 1px solid #e2e8f0;
      background: #ffffff;
      padding: 8px 16px;
    }
    [data-theme="dark"] .ptc-pagination-wrap,
    html[data-theme="dark"] .ptc-pagination-wrap {
      border-top-color: #1e2638;
      background: #0f1422;
    }
    .ptc-status-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 26px;
      min-width: 90px;
      padding: 0 10px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      text-align: center;
      box-sizing: border-box;
      white-space: nowrap;
    }
    .ptc-status-enabled {
      background: #dcfce7;
      color: #15803d;
      border: 1px solid #86efac;
    }
    .ptc-status-disabled {
      background: #fee2e2;
      color: #b91c1c;
      border: 1px solid #fca5a5;
    }
    .ptc-row-btn {
      border: none;
      background: transparent;
      color: var(--clp-text-muted);
      padding: 5px;
      border-radius: 6px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ptc-row-btn.is-delete:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.1);
    }
    .ptc-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
      padding: 4px 0;
    }
    .ptc-grid-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      cursor: pointer;
      transition: all 0.2s;
      box-shadow: var(--clp-card-shadow);
    }
    .ptc-grid-card:hover {
      border-color: var(--clp-primary);
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
    }
    .ptc-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
      gap: 8px;
    }
    .ptc-card-avatar-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .ptc-card-name {
      font-size: 14.5px;
      font-weight: 700;
      color: var(--clp-text-primary);
      line-height: 1.25;
      margin-bottom: 2px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .ptc-card-subtitle {
      font-size: 12px;
      color: var(--clp-text-muted);
    }
    .ptc-card-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 12px;
    }
    .ptc-card-detail {
      font-size: 12px;
      color: var(--clp-text-muted);
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }
    .ptc-card-detail-val {
      font-weight: 600;
      color: var(--clp-text-primary);
    }
    .ptc-card-footer {
      margin-top: auto;
      padding-top: 10px;
      border-top: 1px solid var(--clp-border-subtle);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .ptc-card-id {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11.5px;
      color: var(--clp-text-muted);
      font-weight: 600;
    }
    .ptc-empty-state {
      text-align: center;
      padding: 44px 16px;
      color: var(--clp-text-muted);
      font-size: 13px;
    }
    @media (max-width: 1024px) {
      [data-theme="dark"] h1.ptc-page-title,
      html[data-theme="dark"] h1.ptc-page-title,
      [data-theme="dark"] .ptc-page-title,
      html[data-theme="dark"] .ptc-page-title { font-size: 20px; }
      [data-theme="dark"] .ptc-page-subtitle,
      html[data-theme="dark"] .ptc-page-subtitle { font-size: 12px; }
      .ptc-filter-card { flex-wrap: wrap; }
      .ptc-filter-inputs, .ptc-filter-right { width: 100%; flex-wrap: wrap; }
    }
    @media (max-width: 599px) {
      h1.ptc-page-title,
      .ptc-page-title { font-size: 18px; }
      .ptc-page-subtitle { font-size: 11px; }
      [data-theme="dark"] h1.ptc-page-title,
      html[data-theme="dark"] h1.ptc-page-title,
      [data-theme="dark"] .ptc-page-title,
      html[data-theme="dark"] .ptc-page-title { font-size: 17px; }
      [data-theme="dark"] .ptc-page-subtitle,
      html[data-theme="dark"] .ptc-page-subtitle { font-size: 11px; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page ptc-shell" data-doctype={DOCTYPE_ID}>
        <div className="ptc-body">
          {/* Top Toolbar */}
          <div className="ptc-toolbar">
            <div className="ptc-title-wrap">
              <h1 className="ptc-page-title">
                {pluralize(getDoctypeAlias('Purchase Taxes and Charges Template'))}
              </h1>
              <span className="ptc-page-subtitle">Manage purchase taxes and charges templates</span>
            </div>

            <div className="ptc-toolbar-actions">
              <select
                className="ptc-view-dropdown"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                aria-label="View Mode"
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button
                type="button"
                className="ptc-icon-btn"
                onClick={fetchTemplates}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: 'relative' }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="ptc-icon-btn"
                  onClick={() => setShowMoreMenu(prev => !prev)}
                  title="More Options"
                >
                  <MoreHorizontal size={16} />
                </button>
                {showMoreMenu && (
                  <div className="clp-more-dropdown-menu">
                    {viewMode === 'report' && (
                      <div
                        role="button"
                        tabIndex={0}
                        className="clp-more-dropdown-item"
                        onClick={() => {
                          setShowMoreMenu(false);
                          setShowExportModal(true);
                        }}
                      >
                        <span>⤓ Export Report</span>
                      </div>
                    )}
                    <div
                      role="button"
                      tabIndex={0}
                      className="clp-more-dropdown-item"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowCustomizeModal(true);
                      }}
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
                onClick={() => navigate('/purchase-taxes-templates/new')}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={14} strokeWidth={2.5} />
                      Add Template
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Card */}
          <div className="ptc-filter-card">
            <div className="ptc-filter-inputs">
              <input
                type="text"
                name="id"
                className="ptc-filter-input"
                placeholder="ID"
                value={filters.id}
                onChange={handleFilterChange}
                style={{ width: '90px' }}
              />
              <input
                type="text"
                name="title"
                className="ptc-filter-input"
                placeholder="Title"
                value={filters.title}
                onChange={handleFilterChange}
              />
              <input
                type="text"
                name="company"
                className="ptc-filter-input"
                placeholder="Company"
                value={filters.company}
                onChange={handleFilterChange}
              />
              <select
                className="ptc-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>
              <input
                type="text"
                className="ptc-filter-input"
                placeholder="Search title or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '200px' }}
              />
              {isFilterActive && (
                <button type="button" className="ptc-clear-btn" onClick={clearFilters}>
                  Clear Filters
                </button>
              )}
            </div>

            <div className="ptc-filter-right">
              <select
                className="ptc-sort-select"
                value={sortField}
                onChange={(e) => setSortField(e.target.value)}
                aria-label="Sort Templates"
              >
                <option value="created_at">Last Updated On</option>
                <option value="title">Title</option>
                <option value="status">Status</option>
                <option value="company">Company</option>
                <option value="id">ID</option>
              </select>

              <button
                type="button"
                className={`ptc-icon-btn ptc-filter-adv-btn ${(showAdvancedFilters || advancedFilters.length > 0) ? 'is-active' : ''}`}
                title="Advanced Filters"
                onClick={() => setShowAdvancedFilters(prev => !prev)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span style={{ fontSize: '12px', fontWeight: 600 }}>
                  Filters {advancedFilters.length > 0 ? `(${advancedFilters.length})` : ''}
                </span>
              </button>

              <button
                type="button"
                className="ptc-icon-btn ptc-export-btn"
                title="Export CSV"
                onClick={handleExportCsv}
              >
                <FileSpreadsheet size={15} />
              </button>
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="ptc-af-panel">
              <div className="ptc-af-header">
                <h3 className="ptc-af-title">Advanced Filters</h3>
                <button type="button" className="ptc-af-close" onClick={() => setShowAdvancedFilters(false)}>
                  ×
                </button>
              </div>
              <div>
                {advancedFilters.length === 0 ? (
                  <div className="ptc-af-empty">No advanced filters applied. Add one below.</div>
                ) : (
                  <div className="ptc-af-list">
                    {advancedFilters.map((af, idx) => (
                      <div key={idx} className="ptc-af-row">
                        <select
                          className="ptc-af-select"
                          value={af.field}
                          onChange={(e) => handleAdvFilterChange(idx, 'field', e.target.value)}
                        >
                          {filterFieldOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          className="ptc-af-select"
                          value={af.operator}
                          onChange={(e) => handleAdvFilterChange(idx, 'operator', e.target.value)}
                        >
                          {operatorOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {af.field === 'status' ? (
                          <select
                            className="ptc-af-input"
                            value={af.value}
                            onChange={(e) => handleAdvFilterChange(idx, 'value', e.target.value)}
                          >
                            <option value="">Select Status...</option>
                            <option value="Enabled">Enabled</option>
                            <option value="Disabled">Disabled</option>
                          </select>
                        ) : af.field === 'is_default' ? (
                          <select
                            className="ptc-af-input"
                            value={af.value}
                            onChange={(e) => handleAdvFilterChange(idx, 'value', e.target.value)}
                          >
                            <option value="">Select...</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        ) : af.operator === 'is' ? (
                          <select
                            className="ptc-af-input"
                            value={af.value}
                            onChange={(e) => handleAdvFilterChange(idx, 'value', e.target.value)}
                          >
                            <option value="">Select...</option>
                            <option value="set">set</option>
                            <option value="not set">not set</option>
                          </select>
                        ) : (
                          <input
                            type="text"
                            className="ptc-af-input"
                            value={af.value}
                            onChange={(e) => handleAdvFilterChange(idx, 'value', e.target.value)}
                            placeholder="Value..."
                          />
                        )}
                        <button type="button" className="ptc-af-remove" onClick={() => handleRemoveAdvFilter(idx)}>
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="ptc-af-actions">
                  <button type="button" className="ptc-af-add-btn" onClick={handleAddAdvFilter}>
                    + Add a Filter
                  </button>
                  {advancedFilters.length > 0 && (
                    <button type="button" className="ptc-af-clear-btn" onClick={clearAdvancedFilters}>
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {selectedIds.length > 0 && (
            <div className="ptc-bulk-bar">
              <span>{selectedIds.length} template(s) selected</span>
              <button
                type="button"
                className="clp-btn-action clp-btn-cancel"
                onClick={handleBulkDelete}
              >
                <Trash2 size={14} />
                <span>Delete Selected</span>
              </button>
            </div>
          )}

          <div className="ptc-table-wrapper">
            {loading ? (
              <div className="ptc-table-card">
                <div className="ptc-empty-state">Loading templates...</div>
              </div>
            ) : error ? (
              <div className="clp-alert clp-alert-error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{error}</span>
                <button type="button" className="ptc-clear-btn" onClick={fetchTemplates}>Retry</button>
              </div>
            ) : viewMode === 'kanban' ? (
              <div className="clp-kanban-board">
                {[
                  { label: 'Enabled', items: filteredTemplates.filter(t => !t.disabled) },
                  { label: 'Disabled', items: filteredTemplates.filter(t => Boolean(t.disabled)) }
                ].map((col) => (
                  <div key={col.label} className="clp-kanban-column">
                    <div className="clp-kanban-column-header">
                      <span>{col.label}</span>
                      <span className="clp-kanban-count">{col.items.length}</span>
                    </div>
                    <div className="clp-kanban-cards">
                      {col.items.length === 0 ? (
                        <div className="clp-kanban-empty">No templates</div>
                      ) : (
                        col.items.map((template) => (
                          <div
                            key={template.id}
                            className="clp-kanban-card"
                            onClick={() => navigate(`/purchase-taxes-templates/${template.id}`)}
                          >
                            <div className="clp-kanban-card-header">
                              <div className="clp-kanban-card-content">
                                <div className="clp-kanban-card-title">{template.title}</div>
                                <div className="clp-kanban-card-meta">
                                  #{template.id}{template.company ? ` · ${template.company}` : ''}
                                </div>
                                <div className="clp-kanban-card-value">
                                  {template.is_default ? 'Default Template' : (template.tax_category || 'Standard Template')}
                                </div>
                              </div>
                              <button
                                type="button"
                                className="ptc-row-btn is-delete"
                                onClick={(e) => handleDelete(e, template.id)}
                                title="Delete Template"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : viewMode === 'report' ? (
              <div className="clp-report-container">
                <div className="clp-report-toolbar">
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    Purchase Taxes and Charges Report ({filteredTemplates.length})
                  </span>
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                    onClick={() => setShowExportModal(true)}
                  >
                    ⤓ Export Report
                  </button>
                </div>
                <div className="clp-report-scroll">
                  <table className="clp-report-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Default</th>
                        <th>Company</th>
                        <th>Tax Category</th>
                        <th>Inter State</th>
                        <th>Updated At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTemplates.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="clp-kanban-empty">No templates found.</td>
                        </tr>
                      ) : (
                        filteredTemplates.map((template) => (
                          <tr key={template.id} onClick={() => navigate(`/purchase-taxes-templates/${template.id}`)}>
                            <td>#{template.id}</td>
                            <td style={{ fontWeight: 600 }}>{template.title}</td>
                            <td>
                              <span className={`ptc-status-badge ${template.disabled ? 'ptc-status-disabled' : 'ptc-status-enabled'}`}>
                                {template.disabled ? 'Disabled' : 'Enabled'}
                              </span>
                            </td>
                            <td>{template.is_default ? 'Yes' : 'No'}</td>
                            <td>{template.company || '—'}</td>
                            <td>{template.tax_category || '—'}</td>
                            <td>{template.is_inter_state ? 'Yes' : 'No'}</td>
                            <td>{template.updated_at ? new Date(template.updated_at).toLocaleDateString() : 'N/A'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : viewMode === 'card' ? (
              <div className="ptc-card-grid">
                {paginatedTemplates.length === 0 ? (
                  <div className="ptc-table-card" style={{ gridColumn: '1 / -1' }}>
                    <div className="ptc-empty-state">No templates found.</div>
                  </div>
                ) : (
                  paginatedTemplates.map((template) => (
                    <div
                      key={template.id}
                      className="ptc-grid-card"
                      onClick={() => navigate(`/purchase-taxes-templates/${template.id}`)}
                    >
                      <div className="ptc-card-header">
                        <div className="ptc-card-avatar-wrap">
                          <div className="ptc-type-badge">{getInitials(template.title)}</div>
                          <div style={{ minWidth: 0 }}>
                            <div className="ptc-card-name">{template.title}</div>
                            <div className="ptc-card-subtitle">
                              {template.company || 'Purchase Tax Template'}
                            </div>
                          </div>
                        </div>
                        <span className={`ptc-status-badge ${template.disabled ? 'ptc-status-disabled' : 'ptc-status-enabled'}`}>
                          {template.disabled ? 'Disabled' : 'Enabled'}
                        </span>
                      </div>

                      <div className="ptc-card-body">
                        <div className="ptc-card-detail">
                          <span>Default:</span>
                          <span className="ptc-card-detail-val">{template.is_default ? 'Yes' : 'No'}</span>
                        </div>
                        {template.tax_category && (
                          <div className="ptc-card-detail">
                            <span>Tax Category:</span>
                            <span className="ptc-card-detail-val">{template.tax_category}</span>
                          </div>
                        )}
                        <div className="ptc-card-detail">
                          <span>Updated:</span>
                          <span>{template.updated_at ? new Date(template.updated_at).toLocaleDateString() : 'N/A'}</span>
                        </div>
                      </div>

                      <div className="ptc-card-footer">
                        <span className="ptc-card-id">#{template.id}</span>
                        <button
                          type="button"
                          className="ptc-row-btn is-delete"
                          onClick={(e) => handleDelete(e, template.id)}
                          title="Delete Template"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="ptc-table-card">
                <div className="ptc-table-scroll">
                  <table className="ptc-table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }}>
                          <input
                            type="checkbox"
                            className="ptc-checkbox"
                            checked={filteredTemplates.length > 0 && selectedIds.length === filteredTemplates.length}
                            onChange={handleSelectAll}
                          />
                        </th>
                        <th style={{ width: "16%" }}>ID</th>
                        <th style={{ width: "22%" }}>Title</th>
                        <th style={{ width: "20%" }}>Status</th>
                        <th style={{ width: "18%" }}>Default</th>
                        <th style={{ width: "18%" }}>Company</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedTemplates.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="ptc-empty-state">
                            No templates found.
                          </td>
                        </tr>
                      ) : (
                        paginatedTemplates.map((template) => (
                          <tr
                            key={template.id}
                            className={selectedIds.includes(template.id) ? 'selected-row' : ''}
                            onClick={() => navigate(`/purchase-taxes-templates/${template.id}`)}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="ptc-checkbox"
                                checked={selectedIds.includes(template.id)}
                                onChange={(e) => handleSelectRow(e, template.id)}
                              />
                            </td>
                            <td><span className="ptc-id-code clp-jl-id-code" style={{ width: "fit-content", minWidth: 0, padding: "3px 10px" }}>{template.id}</span></td>
                            <td>
                              <div className="ptc-id-identity">
                                <div className="ptc-type-badge clp-jl-avatar">{getInitials(template.title)}</div>
                                <span className="ptc-title-text clp-jl-name">{template.title}</span>
                              </div>
                            </td>
                            <td>
                              <span className={`ptc-status-badge clp-jl-status-badge ${template.disabled ? 'ptc-status-disabled' : 'ptc-status-enabled'}`}>
                                {template.disabled ? 'Disabled' : 'Enabled'}
                              </span>
                            </td>
                            <td>
                              <span className="clp-jl-text">{template.is_default ? 'Yes' : 'No'}</span>
                            </td>
                            <td><span className="ptc-company-text clp-jl-text">{template.company}</span></td>
                            <td onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                className="ptc-row-btn is-delete"
                                onClick={(e) => handleDelete(e, template.id)}
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="ptc-pagination-wrap">
                  <PaginationBar
                    totalItems={(filteredTemplates || []).length}
                    currentPage={__pgPage}
                    pageSize={__pgSize}
                    onPageChange={__setPgPage}
                    onPageSizeChange={__setPgSize}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
        onSave={() => templateCustom?.refresh?.()}
        onSaveCustomization={() => templateCustom?.refresh?.()}
      />

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype={DOCTYPE_LABEL}
        data={filteredTemplates}
        columns={[
          { key: "id", label: "ID" },
          { key: "title", label: "Title" },
          { key: "disabled", label: "Disabled" },
          { key: "is_default", label: "Default Template" },
          { key: "company", label: "Company" },
          { key: "tax_category", label: "Tax Category" },
          { key: "is_inter_state", label: "Is Inter State" }
        ]}
        totalCount={templates.length}
      />
    </>
  );
};

export default ListPurchaseChargeTemplate;
