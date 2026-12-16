import "../../styles/clp-theme.css";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import CustomizeFormModal from "../CustomizeFormModal";
import {
  Plus,
  RefreshCw,
  MoreHorizontal,
  Filter,
  ArrowDownUp,
  Trash2,
  PanelRight,
  Settings,
} from "lucide-react";

const listCss = `
  .bat-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .bat-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .bat-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .bat-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .bat-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .bat-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .bat-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .bat-rect-control {
    height: 30px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 8px !important;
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
  .bat-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .bat-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .bat-list-container .primary-btn-3d,
  .bat-list-container .primary-btn-3d .button-outer,
  .bat-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .bat-filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    padding: 10px 14px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .bat-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .bat-filter-input {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    outline: none;
    min-width: 170px;
  }
  .bat-filter-input:focus {
    border-color: #2563eb;
    background: var(--clp-card-bg, #ffffff);
  }
  .bat-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    overflow: hidden;
    min-height: 0;
  }
  .bat-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .bat-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .bat-list-table thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 12px 16px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--clp-text-secondary, #64748b);
  }
  .bat-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .bat-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .bat-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .bat-avatar-badge {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    background: #2563eb;
    color: #ffffff;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .bat-id-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 4px;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-secondary, #475569);
    font-size: 12px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .bat-delete-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--clp-text-muted, #94a3b8);
    cursor: pointer;
    padding: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .bat-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .bat-list-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    flex-shrink: 0;
  }
  /* ── CARD VIEW ── */
  .bat-list-container .clp-list-card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    padding: 4px 0;
    width: 100%;
    overflow-y: auto;
  }
  .bat-list-container .clp-list-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: var(--clp-card-shadow);
  }
  .bat-list-container .clp-list-card:hover {
    border-color: var(--clp-primary, #2563eb);
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
  }
  .bat-list-container .clp-list-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
    gap: 8px;
  }
  .bat-list-container .clp-list-card-avatar-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
  }
  .bat-list-container .clp-list-card-title {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    line-height: 1.25;
    margin-bottom: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .bat-list-container .clp-list-card-subtitle {
    font-size: 12px;
    color: var(--clp-text-muted, #94a3b8);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .bat-list-container .clp-list-card-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
  }
  .bat-list-container .clp-list-card-detail {
    font-size: 12px;
    color: var(--clp-text-muted, #94a3b8);
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .bat-list-container .clp-list-card-detail-val {
    font-weight: 600;
    color: var(--clp-text-primary, #0f172a);
    text-align: right;
  }
  .bat-list-container .clp-list-card-footer {
    margin-top: auto;
    padding-top: 10px;
    border-top: 1px solid var(--clp-border-subtle, #f1f5f9);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .bat-list-container .clp-list-card-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11.5px;
    color: var(--clp-text-muted, #94a3b8);
    font-weight: 600;
  }

  /* ── KANBAN VIEW ── */
  .bat-list-container .clp-kanban-board {
    display: flex;
    gap: 14px;
    overflow-x: auto;
    padding: 4px 2px 12px;
    align-items: flex-start;
    min-height: 260px;
  }
  .bat-list-container .clp-kanban-column {
    flex: 0 0 290px;
    min-width: 290px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    max-height: 62vh;
  }
  .bat-list-container .clp-kanban-column-header {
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
  .bat-list-container .clp-kanban-count {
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
  .bat-list-container .clp-kanban-cards {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .bat-list-container .clp-kanban-card {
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
  .bat-list-container .clp-kanban-card:hover {
    border-color: var(--clp-primary, #2563eb);
    box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
  }
  .bat-list-container .clp-kanban-card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }
  .bat-list-container .clp-kanban-card-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    flex: 1;
  }
  .bat-list-container .clp-kanban-card-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--clp-text-primary, #0f172a);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .bat-list-container .clp-kanban-card-meta {
    font-size: 11.5px;
    color: var(--clp-text-muted, #94a3b8);
    font-family: 'JetBrains Mono', monospace;
  }
  .bat-list-container .clp-kanban-card-value {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-primary, #2563eb);
    padding-top: 2px;
  }
  .bat-list-container .clp-kanban-empty {
    padding: 32px 16px;
    text-align: center;
    font-size: 13px;
    color: var(--clp-text-muted, #94a3b8);
  }

  /* ── REPORT VIEW ── */
  .bat-list-container .clp-report-container {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    background: var(--clp-card-bg, #ffffff);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .bat-list-container .clp-report-toolbar {
    padding: 10px 14px;
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    color: var(--clp-text-primary, #0f172a);
  }
  .bat-list-container .clp-report-scroll {
    overflow-x: auto;
    width: 100%;
  }
  .bat-list-container .clp-report-table {
    width: 100%;
    min-width: 500px;
    border-collapse: collapse;
  }
  .bat-list-container .clp-report-table th {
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
  .bat-list-container .clp-report-table td {
    padding: 11px 14px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
    font-size: 13px;
    color: var(--clp-text-primary, #0f172a);
  }
  .bat-list-container .clp-report-table tbody tr:last-child td {
    border-bottom: none;
  }
  .bat-list-container .clp-report-table tbody tr {
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .bat-list-container .clp-report-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .bat-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
  }
  .bat-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .bat-af-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
  }
  .bat-af-close {
    background: transparent;
    border: none;
    color: var(--clp-text-secondary, #64748b);
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
    padding: 2px 6px;
  }
  .bat-af-close:hover {
    color: var(--clp-text-primary, #0f172a);
  }
  .bat-af-empty {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    margin-bottom: 12px;
  }
  .bat-af-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 14px;
  }
  .bat-af-row {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  .bat-af-select,
  .bat-af-input {
    height: 34px;
    background: var(--clp-input-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px;
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    padding: 0 10px;
    outline: none;
    min-width: 150px;
  }
  .bat-af-input {
    flex: 1;
    min-width: 180px;
  }
  .bat-af-select:focus,
  .bat-af-input:focus {
    border-color: #2563eb;
  }
  .bat-af-remove {
    width: 34px;
    height: 34px;
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
    border: 1px solid rgba(239, 68, 68, 0.25);
    border-radius: 6px;
    cursor: pointer;
    font-size: 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .bat-af-remove:hover {
    background: #ef4444;
    color: #ffffff;
  }
  .bat-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .bat-af-add-btn {
    background: transparent;
    color: #2563eb;
    border: 1px dashed #2563eb;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .bat-af-add-btn:hover {
    background: rgba(37, 99, 235, 0.08);
  }
  .bat-af-clear-btn {
    background: transparent;
    color: #ef4444;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .bat-af-clear-btn:hover {
    text-decoration: underline;
  }
`;

const ListBankAccountType = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize(15);

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [accountTypes, setAccountTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTypes, setSelectedTypes] = useState([]);

  const [viewMode, setViewMode] = useState("table");
  const [idFilter, setIdFilter] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [sortBy, setSortBy] = useState("id_desc");
  const [showFilters, setShowFilters] = useState(true);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const filterFieldOptions = [
    { value: "account_type", label: "Account Type" },
    { value: "id", label: "ID" },
  ];

  const operatorOptions = [
    { value: "like", label: "Like / Contains" },
    { value: "not_like", label: "Not Like" },
    { value: "equals", label: "Equals" },
    { value: "not_equals", label: "Not Equals" },
    { value: "in", label: "In (comma separated)" },
    { value: "not_in", label: "Not In" },
    { value: "is", label: "Is" },
    { value: "greater_than", label: "Greater Than" },
    { value: "less_than", label: "Less Than" },
  ];

  const handleAddFilter = () => {
    setAdvancedFilters((prev) => [
      ...prev,
      { field: "account_type", operator: "like", value: "" },
    ]);
  };

  const handleFilterChange = (idx, key, val) => {
    setAdvancedFilters((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [key]: val };
      return next;
    });
    __setPgPage(1);
  };

  const handleRemoveFilter = (idx) => {
    setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx));
    __setPgPage(1);
  };

  const clearAllFilters = () => {
    setIdFilter("");
    setNameFilter("");
    setAdvancedFilters([]);
    __setPgPage(1);
  };

  useEffect(() => {
    fetchAccountTypes();
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const fetchAccountTypes = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      };

      const response = await fetch(`${API_BASE_URL}/bank-account-types/`, {
        method: "GET",
        headers: headers,
      });

      if (response.ok) {
        const data = await response.json();
        setAccountTypes([...data].sort((a, b) => b.id - a.id));
        setError(null);
      } else {
        setError("Failed to fetch bank account types from server.");
      }
    } catch (err) {
      setError("Network error. Please check if backend is running.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTypes = useMemo(() => {
    let list = [...accountTypes];
    if (idFilter.trim()) {
      const idQ = idFilter.trim().toLowerCase();
      list = list.filter(
        (t) =>
          String(t.id).toLowerCase().includes(idQ) ||
          `bat-${t.id}`.toLowerCase().includes(idQ)
      );
    }
    if (nameFilter.trim()) {
      const q = nameFilter.trim().toLowerCase();
      list = list.filter((t) => (t.account_type || "").toLowerCase().includes(q));
    }
    if (advancedFilters.length > 0) {
      list = list.filter((t) => {
        for (const af of advancedFilters) {
          if (!af.value && af.value !== 0) continue;
          const rawVal =
            af.field === "id"
              ? `BAT-${t.id}`
              : t[af.field] !== undefined && t[af.field] !== null
                ? t[af.field]
                : "";
          const entryStr = String(rawVal).toLowerCase();
          const numericId = String(t.id).toLowerCase();
          const filterStr = String(af.value).trim().toLowerCase();
          const filterValues = filterStr
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);

          const matchesEquals =
            af.field === "id"
              ? entryStr === filterStr || numericId === filterStr
              : entryStr === filterStr;
          const matchesLike =
            af.field === "id"
              ? entryStr.includes(filterStr) || numericId.includes(filterStr)
              : entryStr.includes(filterStr);
          const matchesIn =
            af.field === "id"
              ? filterValues.includes(entryStr) || filterValues.includes(numericId)
              : filterValues.includes(entryStr);

          if (af.operator === "equals" && !matchesEquals) return false;
          if (af.operator === "not_equals" && matchesEquals) return false;
          if ((af.operator === "like" || af.operator === "contains") && !matchesLike) return false;
          if (af.operator === "not_like" && matchesLike) return false;
          if (af.operator === "in" && !matchesIn) return false;
          if (af.operator === "not_in" && matchesIn) return false;
          if (af.operator === "is") {
            const hasVal = Boolean(String(t[af.field] ?? "").trim());
            if (filterStr === "set" && !hasVal) return false;
            if (filterStr === "not set" && hasVal) return false;
          }
          if (af.operator === "greater_than") {
            const numEntry = af.field === "id" ? Number(t.id) : parseFloat(rawVal);
            const numFilter = parseFloat(af.value);
            if (!isNaN(numEntry) && !isNaN(numFilter)) {
              if (numEntry <= numFilter) return false;
            } else if (entryStr <= filterStr) {
              return false;
            }
          }
          if (af.operator === "less_than") {
            const numEntry = af.field === "id" ? Number(t.id) : parseFloat(rawVal);
            const numFilter = parseFloat(af.value);
            if (!isNaN(numEntry) && !isNaN(numFilter)) {
              if (numEntry >= numFilter) return false;
            } else if (entryStr >= filterStr) {
              return false;
            }
          }
        }
        return true;
      });
    }
    if (sortBy === "name_asc") {
      list.sort((a, b) => (a.account_type || "").localeCompare(b.account_type || ""));
    } else {
      list.sort((a, b) => b.id - a.id);
    }
    return list;
  }, [accountTypes, idFilter, nameFilter, advancedFilters, sortBy]);

  const paginatedTypes = paginateItems(filteredTypes, __pgPage, __pgSize);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedTypes(paginatedTypes.map((o) => o.id));
    } else {
      setSelectedTypes([]);
    }
  };

  const handleSelectType = (typeId, e) => {
    e.stopPropagation();
    setSelectedTypes((prev) =>
      prev.includes(typeId)
        ? prev.filter((id) => id !== typeId)
        : [...prev, typeId]
    );
  };

  const deleteType = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this account type?")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/bank-account-types/${id}`, {
        method: "DELETE",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (response.ok || response.status === 204) {
        setAccountTypes(accountTypes.filter((type) => type.id !== id));
        setSelectedTypes((prev) => prev.filter((sid) => sid !== id));
      } else {
        alert("Failed to delete the bank account type");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedTypes.length} selected types?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const deletePromises = selectedTypes.map((id) =>
        fetch(`${API_BASE_URL}/bank-account-types/${id}`, {
          method: "DELETE",
          headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        })
      );
      await Promise.all(deletePromises);
      setAccountTypes(accountTypes.filter((type) => !selectedTypes.includes(type.id)));
      setSelectedTypes([]);
    } catch (err) {
      console.error(err);
      alert("Error deleting selected account types");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="bat-list-container">
        <div className="bat-list-main">
          {/* Top Action Bar */}
          <div className="bat-action-bar">
            <div className="bat-header-titles">
              <h1 className="bat-page-title">
                {pluralize(getDoctypeAlias("Bank Account Type"))}
              </h1>
              <span className="bat-page-subtitle">
                Manage and view all bank account types.
              </span>
            </div>

            <div className="bat-action-group">
              <select
                className="clp-view-dropdown"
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
                className="bat-rect-control bat-icon-btn"
                onClick={fetchAccountTypes}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="bat-rect-control bat-icon-btn"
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
                      borderRadius: "8px",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                      minWidth: "160px",
                      zIndex: 40,
                      padding: "4px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowCustomizeModal(true);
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
                      <Settings size={14} />
                      Customize Form
                    </button>
                  </div>
                )}
              </div>

              {selectedTypes.length > 0 && (
                <button
                  type="button"
                  className="bat-rect-control"
                  style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                  onClick={handleDeleteSelected}
                >
                  <Trash2 size={14} />
                  Delete ({selectedTypes.length})
                </button>
              )}

              <button
                type="button"
                className="primary-btn-3d"
                onClick={() => navigate("/bank-account-types/new")}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Plus size={14} strokeWidth={2.5} />
                      New {getDoctypeAlias("Account Type")}
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="bat-rect-control bat-icon-btn"
                onClick={() => setShowFilters((prev) => !prev)}
                title="Toggle Filters"
              >
                <PanelRight size={15} />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          {showFilters && (
            <div className="bat-filter-bar">
              <div className="bat-filter-inputs">
                <input
                  type="text"
                  className="bat-filter-input"
                  value={idFilter}
                  onChange={(e) => {
                    setIdFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="ID"
                />
                <input
                  type="text"
                  className="bat-filter-input"
                  value={nameFilter}
                  onChange={(e) => {
                    setNameFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Account Type"
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="bat-rect-control"
                  onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                  title="Toggle Sort Order"
                >
                  <ArrowDownUp size={14} />
                  {sortBy === "id_desc" ? "Last Updated On" : "Account Type (A-Z)"}
                </button>

                <button
                  type="button"
                  className="bat-rect-control"
                  onClick={() => setShowAdvancedFilters((prev) => !prev)}
                  style={
                    showAdvancedFilters || advancedFilters.length > 0
                      ? { borderColor: "#2563eb", color: "#2563eb" }
                      : undefined
                  }
                  title="Advanced Filters"
                >
                  <Filter size={14} />
                  Filter{advancedFilters.length > 0 ? ` (${advancedFilters.length})` : ""}
                </button>
              </div>
            </div>
          )}

          {showAdvancedFilters && (
            <div className="bat-advanced-filter-panel">
              <div className="bat-af-header">
                <h3 className="bat-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="bat-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ×
                </button>
              </div>
              {advancedFilters.length === 0 ? (
                <div className="bat-af-empty">
                  No advanced filters applied. Add one below.
                </div>
              ) : (
                <div className="bat-af-list">
                  {advancedFilters.map((af, idx) => (
                    <div key={idx} className="bat-af-row">
                      <select
                        className="bat-af-select"
                        value={af.field}
                        onChange={(e) => handleFilterChange(idx, "field", e.target.value)}
                      >
                        {filterFieldOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <select
                        className="bat-af-select"
                        value={af.operator}
                        onChange={(e) => handleFilterChange(idx, "operator", e.target.value)}
                      >
                        {operatorOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {af.operator === "is" ? (
                        <select
                          className="bat-af-input"
                          value={af.value}
                          onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                        >
                          <option value="">Select...</option>
                          <option value="set">set</option>
                          <option value="not set">not set</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          className="bat-af-input"
                          value={af.value}
                          onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                          placeholder="Value..."
                        />
                      )}
                      <button
                        type="button"
                        className="bat-af-remove"
                        onClick={() => handleRemoveFilter(idx)}
                        title="Remove Filter"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="bat-af-actions">
                <button type="button" className="bat-af-add-btn" onClick={handleAddFilter}>
                  + Add a Filter
                </button>
                {(advancedFilters.length > 0 || idFilter || nameFilter) && (
                  <button type="button" className="bat-af-clear-btn" onClick={clearAllFilters}>
                    Clear Filters
                  </button>
                )}
              </div>
            </div>
          )}

          {error && (
            <div style={{ padding: "12px 16px", borderRadius: "6px", background: "rgba(239, 68, 68, 0.12)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", fontSize: "13px" }}>
              {error}
            </div>
          )}

          {/* Table Card */}
          {viewMode === "card" ? (
            <div className="clp-list-card-grid">
              {paginatedTypes.length === 0 ? (
                <div className="bat-table-card" style={{ gridColumn: "1 / -1", padding: "40px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                  No bank account types found. Create one to get started!
                </div>
              ) : (
                paginatedTypes.map((type) => {
                  const words = (type.account_type || "BT").trim().split(/\s+/);
                  const initials = words.length > 1
                    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
                    : (type.account_type || "BT").slice(0, 2).toUpperCase();
                  return (
                    <div
                      key={type.id}
                      className="clp-list-card"
                      onClick={() => navigate(`/bank-account-types/${type.id}`)}
                    >
                      <div className="clp-list-card-header">
                        <div className="clp-list-card-avatar-wrap">
                          <span className="bat-avatar-badge">{initials}</span>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="clp-list-card-title">{type.account_type}</div>
                            <div className="clp-list-card-subtitle">Bank Account Type</div>
                          </div>
                        </div>
                      </div>
                      <div className="clp-list-card-body">
                        <div className="clp-list-card-detail">
                          <span>Account Type:</span>
                          <span className="clp-list-card-detail-val">{type.account_type || "—"}</span>
                        </div>
                      </div>
                      <div className="clp-list-card-footer">
                        <span className="clp-list-card-id">BAT-{type.id}</span>
                        <button
                          type="button"
                          className="bat-delete-btn"
                          onClick={(e) => deleteType(e, type.id)}
                          title="Delete Account Type"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : viewMode === "kanban" ? (
            <div className="clp-kanban-board">
              {[
                {
                  label: "A – H",
                  items: filteredTypes.filter((t) => /^[a-h]/i.test((t.account_type || "").trim())),
                },
                {
                  label: "I – P",
                  items: filteredTypes.filter((t) => /^[i-p]/i.test((t.account_type || "").trim())),
                },
                {
                  label: "Q – Z",
                  items: filteredTypes.filter((t) => /^[q-z]/i.test((t.account_type || "").trim())),
                },
                {
                  label: "Other",
                  items: filteredTypes.filter((t) => !/^[a-z]/i.test((t.account_type || "").trim())),
                },
              ].map((col) => (
                <div key={col.label} className="clp-kanban-column">
                  <div className="clp-kanban-column-header">
                    <span>{col.label}</span>
                    <span className="clp-kanban-count">{col.items.length}</span>
                  </div>
                  <div className="clp-kanban-cards">
                    {col.items.length === 0 ? (
                      <div className="clp-kanban-empty">
                        No account types in this group
                      </div>
                    ) : (
                      col.items.map((type) => (
                        <div
                          key={type.id}
                          className="clp-kanban-card"
                          onClick={() => navigate(`/bank-account-types/${type.id}`)}
                        >
                          <div className="clp-kanban-card-header">
                            <div className="clp-kanban-card-content">
                              <div className="clp-kanban-card-title">
                                {type.account_type}
                              </div>
                              <div className="clp-kanban-card-meta">
                                BAT-{type.id}
                              </div>
                              <div className="clp-kanban-card-value">
                                Bank Account Type
                              </div>
                            </div>
                            <button
                              type="button"
                              className="bat-delete-btn"
                              onClick={(e) => deleteType(e, type.id)}
                              title="Delete Account Type"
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
          ) : viewMode === "report" ? (
            <div className="clp-report-container">
              <div className="clp-report-toolbar">
                <span style={{ fontSize: 13, fontWeight: 700 }}>
                  Bank Account Types Report ({filteredTypes.length})
                </span>
              </div>
              <div className="clp-report-scroll">
                <table className="clp-report-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Account Type</th>
                      <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTypes.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="clp-kanban-empty">
                          No bank account types found. Create one to get started!
                        </td>
                      </tr>
                    ) : (
                      filteredTypes.map((type) => (
                        <tr
                          key={type.id}
                          onClick={() => navigate(`/bank-account-types/${type.id}`)}
                        >
                          <td>
                            <span className="bat-id-badge">BAT-{type.id}</span>
                          </td>
                          <td style={{ fontWeight: 600 }}>
                            {type.account_type}
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              type="button"
                              className="bat-delete-btn"
                              onClick={(e) => deleteType(e, type.id)}
                              title="Delete Account Type"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bat-table-card">
              <div className="bat-table-scroll">
                <table className="bat-list-table">
                  <thead>
                    <tr>
                      <th style={{ width: "44px" }}>
                        <input
                          type="checkbox"
                          checked={paginatedTypes.length > 0 && paginatedTypes.every((t) => selectedTypes.includes(t.id))}
                          onChange={handleSelectAll}
                          style={{ width: "15px", height: "15px", cursor: "pointer" }}
                        />
                      </th>
                      <th>Account Type</th>
                      <th>ID</th>
                      <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={4} style={{ padding: "36px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                          Loading bank account types...
                        </td>
                      </tr>
                    ) : filteredTypes.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                          No bank account types found. Create one to get started!
                        </td>
                      </tr>
                    ) : (
                      paginatedTypes.map((type) => {
                        const words = (type.account_type || "BT").trim().split(/\s+/);
                        const initials = words.length > 1
                          ? `${words[0][0]}${words[1][0]}`.toUpperCase()
                          : (type.account_type || "BT").slice(0, 2).toUpperCase();
                        return (
                          <tr key={type.id} onClick={() => navigate(`/bank-account-types/${type.id}`)}>
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedTypes.includes(type.id)}
                                onChange={(e) => handleSelectType(type.id, e)}
                                style={{ width: "15px", height: "15px", cursor: "pointer" }}
                              />
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                                <span className="bat-avatar-badge">{initials}</span>
                                <span>{type.account_type}</span>
                              </div>
                            </td>
                            <td>
                              <span className="bat-id-badge">BAT-{type.id}</span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button
                                type="button"
                                className="bat-delete-btn"
                                onClick={(e) => deleteType(e, type.id)}
                                title="Delete Account Type"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="bat-list-footer">
                <div>
                  Showing {paginatedTypes.length} of {filteredTypes.length} account types
                </div>
                <PageSizeSelector
                  value={__pgSize}
                  onChange={(val) => {
                    __setPgSize(val);
                    __setPgPage(1);
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {showCustomizeModal && (
        <CustomizeFormModal
          doctype="Bank Account Type"
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          discoveredSections={[
            {
              key: "main",
              label: "Bank Account Type Details",
              order: 1,
              columns: 2,
              fields: [
                { fieldname: "account_type", label: "Account Type", fieldtype: "Data", reqd: 1, order: 1 },
              ],
            },
          ]}
        />
      )}
    </>
  );
};

export default ListBankAccountType;
