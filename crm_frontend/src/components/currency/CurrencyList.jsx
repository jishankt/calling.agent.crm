import React, { useState, useEffect } from "react";
import { setCurrencyCache } from "../../utils/currencyUtils";
import { useNavigate } from "react-router-dom";
import {
  Trash2,
  RefreshCw,
  Edit3,
  CheckCircle2,
  XCircle,
  Coins
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CurrencyCreateForm from "./CurrencyCreateForm";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../common/PageSizeSelector";

export default function CurrencyList() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [error, setError] = useState("");
  const [filterActive, setFilterActive] = useState("all");
  const [selectedCurrencies, setSelectedCurrencies] = useState(new Set());
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [viewMode, setViewMode] = useState("table");

  const [canCreate, setCanCreate] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCurrencies(data);
        setCurrencyCache(data);
      } else {
        setError('Failed to fetch currencies');
      }
    } catch (err) {
      console.error(err);
      setError('Error loading currencies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      if (!token) {
        setPermissionsLoaded(true);
        return;
      }
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "Currency");
        setCanCreate(perm?.can_create || false);
        setCanDelete(perm?.can_delete || false);
      } catch (err) {
        console.error("Permission check failed:", err);
      } finally {
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, [token]);

  const handleDelete = async (e, id, name) => {
    e.stopPropagation();
    if (!canDelete) return;
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;

    try {
      const response = await fetch(`${API_BASE_URL}/currencies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchCurrencies();
        const nextSelected = new Set(selectedCurrencies);
        nextSelected.delete(id);
        setSelectedCurrencies(nextSelected);
      } else {
        const err = await response.json().catch(() => ({}));
        setError(err.detail || "Failed to delete currency");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while deleting.");
    }
  };

  const handleBulkDelete = async () => {
    if (!canDelete || selectedCurrencies.size === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedCurrencies.size} currency record(s)? This action cannot be undone.`)) return;

    setIsBulkDeleting(true);
    setError("");
    try {
      const results = await Promise.all(
        Array.from(selectedCurrencies).map(id =>
          fetch(`${API_BASE_URL}/currencies/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          })
        )
      );
      const failed = results.filter(res => !res.ok);
      if (failed.length === 0) {
        fetchCurrencies();
        setSelectedCurrencies(new Set());
      } else {
        setError(`Failed to delete ${failed.length} item(s). Please try again.`);
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting currencies');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const filteredCurrencies = currencies.filter(c => {
    const matchesSearch =
      c.currency_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.symbol?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.fraction?.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (filterActive === "active") return !!c.enabled;
    if (filterActive === "inactive") return !c.enabled;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredCurrencies.length / pageSize));
  const paginatedCurrencies = filteredCurrencies.slice(page * pageSize, (page + 1) * pageSize);

  useEffect(() => {
    setPage(0);
  }, [searchTerm, filterActive]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedCurrencies(new Set(paginatedCurrencies.map(c => c.id)));
    } else {
      setSelectedCurrencies(new Set());
    }
  };

  const handleSelectOne = (id, e) => {
    e.stopPropagation();
    const next = new Set(selectedCurrencies);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedCurrencies(next);
  };

  const kanbanColumns = {
    Active: filteredCurrencies.filter(c => c.enabled),
    Inactive: filteredCurrencies.filter(c => !c.enabled)
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&display=swap');

        .curr-app-container {
          display: flex;
          height: 100%;
          min-height: 0;
          flex: 1;
          background: #0b0e17;
          color: #f8fafc;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
        }
        .curr-main-content {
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
        html[data-theme="light"] .curr-app-container,
        [data-theme="light"] .curr-app-container,
        html[data-theme="light"] .curr-main-content,
        [data-theme="light"] .curr-main-content {
          background: #f8fafc;
          color: #0f172a;
        }

        .col-menu-wrap { position: relative; }
        .col-menu-dropdown {
          position: absolute;
          top: calc(100% + 6px);
          right: 0;
          min-width: 180px;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 8px;
          padding: 6px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.35);
          z-index: 60;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        html[data-theme="light"] .col-menu-dropdown,
        [data-theme="light"] .col-menu-dropdown {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
        }
        .col-menu-title {
          font-size: 11px;
          font-weight: 700;
          color: #64748b;
          padding: 4px 8px 6px;
          border-bottom: 1px solid #1e2638;
          margin-bottom: 4px;
        }
        html[data-theme="light"] .col-menu-title,
        [data-theme="light"] .col-menu-title {
          border-bottom-color: #f1f5f9;
        }
        .col-menu-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 8px;
          border-radius: 6px;
          font-size: 12.5px;
          color: #e2e8f0;
          cursor: pointer;
          user-select: none;
        }
        .col-menu-item:hover { background: #1e293b; }
        html[data-theme="light"] .col-menu-item,
        [data-theme="light"] .col-menu-item { color: #1e293b; }
        html[data-theme="light"] .col-menu-item:hover,
        [data-theme="light"] .col-menu-item:hover { background: #f8fafc; }

        .header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }
        .header-left-group {
          display: flex;
          align-items: baseline;
          gap: 12px;
        }
        .page-title {
          font-family: 'Sora', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #f8fafc;
          margin: 0;
          letter-spacing: -0.02em;
        }
        html[data-theme="light"] .page-title,
        [data-theme="light"] .page-title { color: #0f172a; }
        .item-count-badge {
          font-size: 12px;
          font-weight: 500;
          color: #64748b;
        }
        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .view-select {
          height: 28px;
          padding: 0 10px;
          border-radius: 6px;
          border: 1px solid #263044;
          background: #151b2b;
          color: #e2e8f0;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          outline: none;
        }
        html[data-theme="light"] .view-select,
        [data-theme="light"] .view-select {
          background: #ffffff;
          border-color: #cbd5e1;
          color: #1e293b;
        }

        .icon-btn {
          width: 28px;
          height: 28px;
          background: #151b2b;
          border: 1px solid #263044;
          cursor: pointer;
          color: #94a3b8;
          padding: 0;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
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

        .bulk-delete-btn {
          background-color: #e3242b;
          color: #ffffff;
          border: none;
          border-radius: 6px;
          height: 28px;
          padding: 0 12px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: background 0.15s ease;
        }
        .bulk-delete-btn:hover:not(:disabled) { background-color: #dc2626; }
        .bulk-delete-btn:disabled { opacity: 0.6; cursor: not-allowed; }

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
          flex-shrink: 0;
          white-space: nowrap;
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
          height: 26px;
          padding: 0 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          white-space: nowrap;
          background-image: linear-gradient(135deg, #1b65f2, #1754d6);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.3),
            inset 0 -1px 2px rgba(0, 0, 0, 0.25);
          transition: all 0.25s ease;
        }
        .primary-btn-3d span {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          font-family: 'Inter', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
          white-space: nowrap;
        }
        .primary-btn-3d:hover .button-inner {
          background-image: linear-gradient(135deg, #2573ff, #1d61eb);
        }
        html[data-theme="light"] .primary-btn-3d,
        [data-theme="light"] .primary-btn-3d {
          background-color: rgba(37, 99, 235, 0.25);
          box-shadow: -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2), 0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12);
        }
        html[data-theme="light"] .primary-btn-3d .button-outer,
        [data-theme="light"] .primary-btn-3d .button-outer {
          box-shadow: 0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25), 0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15);
        }
        html[data-theme="light"] .primary-btn-3d .button-inner,
        [data-theme="light"] .primary-btn-3d .button-inner {
          background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
          border: 1px solid rgba(255, 255, 255, 0.45);
          box-shadow: 0 1px 4px rgba(37, 99, 235, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.18);
        }

        .filter-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 10px;
          padding: 8px 12px;
          flex-shrink: 0;
        }
        html[data-theme="light"] .filter-bar,
        [data-theme="light"] .filter-bar {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
        }
        .filter-group-left {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          min-width: 0;
        }
        .filter-group-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .search-wrap {
          position: relative;
          width: 280px;
          max-width: 100%;
          display: flex;
          align-items: center;
        }
        .search-input-crm {
          width: 100%;
          height: 30px;
          padding: 0 28px 0 30px;
          background: #0f1422;
          border: 1px solid #263044;
          border-radius: 6px;
          color: #f8fafc;
          font-size: 12px;
          outline: none;
        }
        .search-input-crm:focus { border-color: #2563eb; }
        html[data-theme="light"] .search-input-crm,
        [data-theme="light"] .search-input-crm {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
        }
        .status-filter-pills {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          background: #0f1422;
          border: 1px solid #263044;
          border-radius: 7px;
          padding: 2px;
        }
        html[data-theme="light"] .status-filter-pills,
        [data-theme="light"] .status-filter-pills {
          background: #f1f5f9;
          border-color: #e2e8f0;
        }
        .status-pill-btn {
          height: 24px;
          padding: 0 10px;
          border: none;
          border-radius: 5px;
          background: transparent;
          color: #94a3b8;
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .status-pill-btn:hover { color: #f8fafc; }
        .status-pill-btn.active {
          background: #2563eb;
          color: #ffffff;
        }
        html[data-theme="light"] .status-pill-btn,
        [data-theme="light"] .status-pill-btn { color: #64748b; }
        html[data-theme="light"] .status-pill-btn:hover,
        [data-theme="light"] .status-pill-btn:hover { color: #0f172a; }
        html[data-theme="light"] .status-pill-btn.active,
        [data-theme="light"] .status-pill-btn.active {
          background: #ffffff;
          color: #2563eb;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
        }

        .table-container {
          flex: 1;
          overflow: hidden;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
        }
        .table-scroll-area {
          flex: 1;
          overflow: auto;
          min-height: 0;
        }
        .pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 16px;
          border-top: 1px solid #1e2638;
          background: #0f1422;
          font-size: 12px;
          color: #94a3b8;
          flex-shrink: 0;
        }
        html[data-theme="light"] .pagination,
        [data-theme="light"] .pagination {
          background: #ffffff;
          border-top-color: #e2e8f0;
          color: #64748b;
        }
        .page-btn {
          padding: 5px 12px;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 6px;
          color: #f8fafc;
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .page-btn:hover:not(:disabled) {
          background: #1e293b;
          border-color: #3b82f6;
        }
        .page-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        html[data-theme="light"] .page-btn,
        [data-theme="light"] .page-btn {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
        }
        html[data-theme="light"] .page-btn:hover:not(:disabled),
        [data-theme="light"] .page-btn:hover:not(:disabled) {
          background: #e2e8f0;
          border-color: #94a3b8;
        }
        html[data-theme="light"] .table-container,
        [data-theme="light"] .table-container {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
        }
        .data-table th {
          padding: 10px 16px;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #94a3b8;
          background: #0f1422;
          border-bottom: 1px solid #263044;
          position: sticky;
          top: 0;
          z-index: 5;
          white-space: nowrap;
        }
        html[data-theme="light"] .data-table th,
        [data-theme="light"] .data-table th {
          background: #f8fafc;
          color: #64748b;
          border-bottom-color: #e2e8f0;
        }
        .data-table td {
          padding: 11px 16px;
          font-size: 13px;
          color: #f8fafc;
          border-bottom: 1px solid #1e2638;
          vertical-align: middle;
        }
        html[data-theme="light"] .data-table td,
        [data-theme="light"] .data-table td {
          color: #0f172a;
          border-bottom-color: #f1f5f9;
        }
        .data-table tbody tr {
          cursor: pointer;
          transition: background 0.12s ease;
        }
        .data-table tbody tr:hover {
          background: rgba(37, 99, 235, 0.08);
        }
        html[data-theme="light"] .data-table tbody tr:hover,
        [data-theme="light"] .data-table tbody tr:hover {
          background: #f8fafc;
        }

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
          margin: 0;
        }
        .row-checkbox:hover { border-color: #00A878; background-color: #1e2638; }
        .row-checkbox:checked { background-color: #00A878; border-color: #00A878; }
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
        html[data-theme="light"] .row-checkbox:hover,
        [data-theme="light"] .row-checkbox:hover {
          background-color: #f8fafc;
          border-color: #2563eb;
        }
        html[data-theme="light"] .row-checkbox:checked,
        [data-theme="light"] .row-checkbox:checked {
          background-color: #2563eb;
          border-color: #2563eb;
        }
        .data-table th.col-checkbox,
        .data-table td.col-checkbox {
          width: 44px !important;
          min-width: 44px !important;
          max-width: 44px !important;
          padding: 0 !important;
          text-align: center !important;
          vertical-align: middle !important;
        }

        .currency-symbol-chip {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 46px;
          min-width: 46px;
          height: 24px;
          padding: 0 6px;
          border-radius: 6px;
          background: rgba(37, 99, 235, 0.12);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.25);
          font-size: 11.5px;
          font-weight: 700;
          font-family: 'JetBrains Mono', monospace;
          margin-right: 10px;
        }
        html[data-theme="light"] .currency-symbol-chip,
        [data-theme="light"] .currency-symbol-chip {
          background: #eff6ff;
          color: #2563eb;
          border-color: #bfdbfe;
        }

        .info-chip,
        .status-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          min-width: 78px;
          height: 24px;
          padding: 0 10px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 600;
          font-family: 'Inter', sans-serif;
          line-height: 1;
          white-space: nowrap;
        }
        .info-chip {
          background: rgba(37, 99, 235, 0.12);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.25);
          font-family: 'JetBrains Mono', monospace;
        }
        .info-chip-format {
          min-width: 108px;
        }
        html[data-theme="light"] .info-chip,
        [data-theme="light"] .info-chip {
          background: #eff6ff;
          color: #2563eb;
          border: 1px solid #bfdbfe;
        }

        .status-active {
          background: rgba(22, 163, 74, 0.16);
          color: #4ade80;
          border: 1px solid rgba(34, 197, 94, 0.25);
        }
        html[data-theme="light"] .status-active,
        [data-theme="light"] .status-active {
          background: #f0fdf4;
          color: #16a34a;
          border: 1px solid #bbf7d0;
        }
        .status-inactive {
          background: rgba(220, 38, 38, 0.16);
          color: #f87171;
          border: 1px solid rgba(239, 68, 68, 0.25);
        }
        html[data-theme="light"] .status-inactive,
        [data-theme="light"] .status-inactive {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
        }

        .action-cell {
          display: inline-flex;
          gap: 4px;
          justify-content: flex-end;
        }
        .action-btn {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: none;
          background: transparent;
          color: #64748b;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .action-btn:hover { background: #1e293b; color: #ffffff; }
        html[data-theme="light"] .action-btn:hover,
        [data-theme="light"] .action-btn:hover { background: #f1f5f9; color: #0f172a; }
        .action-btn-delete:hover {
          background: rgba(239, 68, 68, 0.15) !important;
          color: #ef4444 !important;
        }

        .loading-container {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 240px;
        }
        .spinner {
          border: 3px solid #263044;
          border-top: 3px solid #2563eb;
          border-radius: 50%;
          width: 34px;
          height: 34px;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .error-banner {
          background: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #f87171;
          padding: 10px 14px;
          border-radius: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 13px;
        }
        .empty-state {
          padding: 56px 20px;
          text-align: center;
          color: #64748b;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .empty-title { font-size: 14px; font-weight: 600; color: #94a3b8; }
        html[data-theme="light"] .empty-title,
        [data-theme="light"] .empty-title { color: #334155; }
        .empty-subtitle { font-size: 12.5px; color: #64748b; }

        .card-view-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
          gap: 16px;
          padding: 18px;
        }
        .group-card {
          background: #151d2b;
          border: 1px solid #222d42;
          border-radius: 12px;
          padding: 16px;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .group-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
          border-color: #3b82f6;
        }
        [data-theme="light"] .group-card {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
        }
        .group-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
        .group-card-title { font-size: 14px; font-weight: 700; color: #f8fafc; }
        [data-theme="light"] .group-card-title { color: #0f172a; }
        .group-card-id { font-size: 11px; color: #64748b; margin-top: 2px; }
        .group-card-meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; font-size: 12px; }
        .group-card-meta-item { background: rgba(255, 255, 255, 0.03); padding: 8px 10px; border-radius: 8px; }
        [data-theme="light"] .group-card-meta-item { background: #f8fafc; }

        .kanban-board { display: flex; gap: 16px; padding: 18px; overflow-x: auto; height: 100%; align-items: flex-start; }
        .kanban-column { flex: 1; min-width: 320px; background: rgba(255, 255, 255, 0.02); border: 1px solid #1e2638; border-radius: 12px; display: flex; flex-direction: column; max-height: 100%; }
        [data-theme="light"] .kanban-column { background: #f8fafc; border-color: #e2e8f0; }
        .kanban-column-header { padding: 12px 14px; border-bottom: 1px solid #1e2638; display: flex; justify-content: space-between; align-items: center; font-weight: 700; font-size: 12.5px; }
        [data-theme="light"] .kanban-column-header { border-bottom-color: #e2e8f0; }
        .kanban-count { background: rgba(59, 130, 246, 0.15); color: #60a5fa; padding: 2px 8px; border-radius: 10px; font-size: 11px; }
        .kanban-cards { padding: 12px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }
        .kanban-card { background: #151d2b; border: 1px solid #222d42; border-radius: 10px; padding: 12px; cursor: pointer; }
        .kanban-card:hover { border-color: #3b82f6; }
        [data-theme="light"] .kanban-card { background: #ffffff; border-color: #e2e8f0; }

        .report-view-container { padding: 18px; display: flex; flex-direction: column; gap: 16px; }
        .report-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
        .report-stat-card { background: rgba(255, 255, 255, 0.03); border: 1px solid #1e2638; border-radius: 10px; padding: 14px; }
        [data-theme="light"] .report-stat-card { background: #ffffff; border-color: #e2e8f0; }
        .report-stat-label { font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: 700; }
        .report-stat-value { font-size: 22px; font-weight: 800; margin-top: 4px; color: #f8fafc; }
        [data-theme="light"] .report-stat-value { color: #0f172a; }
      `}</style>

      <div className="curr-app-container">
        <div className="curr-main-content">
          <div className="header-bar">
            <div className="header-left-group">
              <h1 className="page-title">Currencies</h1>
              <span className="item-count-badge">
                {filteredCurrencies.length} {filteredCurrencies.length === 1 ? 'currency' : 'currencies'}
              </span>
            </div>

            <div className="header-actions page-action-bar">
              <select
                className="view-select"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                title="Switch View"
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button
                type="button"
                className="icon-btn"
                onClick={fetchCurrencies}
                title="Refresh"
              >
                <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              </button>

              {permissionsLoaded && canCreate && (
                <button
                  type="button"
                  className="primary-btn-3d"
                  onClick={() => setShowCreateModal(true)}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>+ Add Currency</span>
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>

          <div className="filter-bar">
            <div className="filter-group-left">
              <div className="search-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" style={{ position: 'absolute', left: 9, pointerEvents: 'none' }}>
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  className="search-input-crm"
                  placeholder="Search by currency name or symbol..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    style={{ position: 'absolute', right: 8, background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 13 }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            <div className="filter-group-right">
              <select
                className="view-select"
                value={filterActive}
                onChange={(e) => setFilterActive(e.target.value)}
                title="Filter by Status"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              {permissionsLoaded && canDelete && selectedCurrencies.size > 0 && (
                <button
                  type="button"
                  className="bulk-delete-btn"
                  onClick={handleBulkDelete}
                  disabled={isBulkDeleting}
                >
                  <Trash2 size={14} />
                  Delete ({selectedCurrencies.size})
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="error-banner">
              <span>{error}</span>
              <button onClick={() => setError("")} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>✕</button>
            </div>
          )}

          <div className="table-container">
            <div className="table-scroll-area">
              {loading ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                </div>
              ) : (
                <>
                  {viewMode === "table" && (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th className="col-checkbox">
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              checked={paginatedCurrencies.length > 0 && paginatedCurrencies.every(c => selectedCurrencies.has(c.id))}
                              onChange={handleSelectAll}
                            />
                          </th>
                          <th>Currency</th>
                          <th>Fraction</th>
                          <th>Units</th>
                          <th>Number Format</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedCurrencies.map((curr) => (
                          <tr key={curr.id} onClick={() => navigate(`/currencies/${curr.id}`)}>
                            <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={selectedCurrencies.has(curr.id)}
                                onChange={(e) => handleSelectOne(curr.id, e)}
                              />
                            </td>
                            <td style={{ fontWeight: 600 }}>
                              <span className="currency-symbol-chip">
                                {curr.symbol || <Coins size={12} />}
                              </span>
                              {curr.currency_name}
                            </td>
                            <td>{curr.fraction || "-"}</td>
                            <td>{curr.fraction_units || "0"}</td>
                            <td>
                              <span className="info-chip info-chip-format">
                                {curr.number_format || "#,###.##"}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${curr.enabled ? 'status-active' : 'status-inactive'}`}>
                                {curr.enabled ? <><CheckCircle2 size={12} /> Active</> : <><XCircle size={12} /> Inactive</>}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  className="action-btn"
                                  onClick={() => navigate(`/currencies/${curr.id}`)}
                                  title="View / Edit"
                                >
                                  <Edit3 size={14} />
                                </button>
                                {permissionsLoaded && canDelete && (
                                  <button
                                    type="button"
                                    className="action-btn action-btn-delete"
                                    onClick={(e) => handleDelete(e, curr.id, curr.currency_name)}
                                    title="Delete"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filteredCurrencies.length === 0 && (
                          <tr>
                            <td colSpan="7">
                              <div className="empty-state">
                                <span className="empty-title">No currencies found</span>
                                <span className="empty-subtitle">Click "+ Add Currency" to create a currency standard.</span>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}

                  {viewMode === "card" && (
                    filteredCurrencies.length === 0 ? (
                      <div className="empty-state">
                        <span className="empty-title">No currencies found</span>
                        <span className="empty-subtitle">Try adjusting your search or filter.</span>
                      </div>
                    ) : (
                      <div className="card-view-grid">
                        {filteredCurrencies.map((curr) => (
                          <div key={curr.id} className="group-card" onClick={() => navigate(`/currencies/${curr.id}`)}>
                            <div className="group-card-header">
                              <div>
                                <div className="group-card-title">{curr.currency_name}</div>
                                <div className="group-card-id">Symbol: {curr.symbol || "-"}</div>
                              </div>
                              <span className={`status-badge ${curr.enabled ? 'status-active' : 'status-inactive'}`}>
                                {curr.enabled ? "Active" : "Inactive"}
                              </span>
                            </div>
                            <div className="group-card-meta">
                              <div className="group-card-meta-item">
                                <div style={{ color: '#64748b', fontSize: 10 }}>Fraction</div>
                                <div style={{ fontWeight: 600 }}>{curr.fraction || "-"}</div>
                              </div>
                              <div className="group-card-meta-item">
                                <div style={{ color: '#64748b', fontSize: 10 }}>Format</div>
                                <div style={{ fontWeight: 600 }}>{curr.number_format || "#,###.##"}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}

                  {viewMode === "kanban" && (
                    <div className="kanban-board">
                      {Object.entries(kanbanColumns).map(([colName, colItems]) => (
                        <div key={colName} className="kanban-column">
                          <div className="kanban-column-header">
                            <span>{colName}</span>
                            <span className="kanban-count">{colItems.length}</span>
                          </div>
                          <div className="kanban-cards">
                            {colItems.map((curr) => (
                              <div key={curr.id} className="kanban-card" onClick={() => navigate(`/currencies/${curr.id}`)}>
                                <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 6 }}>
                                  {curr.currency_name} {curr.symbol ? `(${curr.symbol})` : ""}
                                </div>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                  <span className="info-chip">{curr.number_format || "#,###.##"}</span>
                                  {curr.fraction && <span className="info-chip">{curr.fraction}</span>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {viewMode === "report" && (
                    <div className="report-view-container">
                      <div className="report-stats-grid">
                        <div className="report-stat-card">
                          <div className="report-stat-label">Total Currencies</div>
                          <div className="report-stat-value">{filteredCurrencies.length}</div>
                        </div>
                        <div className="report-stat-card">
                          <div className="report-stat-label">Active</div>
                          <div className="report-stat-value" style={{ color: '#10b981' }}>{filteredCurrencies.filter(c => c.enabled).length}</div>
                        </div>
                        <div className="report-stat-card">
                          <div className="report-stat-label">Inactive</div>
                          <div className="report-stat-value" style={{ color: '#ef4444' }}>{filteredCurrencies.filter(c => !c.enabled).length}</div>
                        </div>
                        <div className="report-stat-card">
                          <div className="report-stat-label">Symbol on Right</div>
                          <div className="report-stat-value">{filteredCurrencies.filter(c => c.symbol_on_right).length}</div>
                        </div>
                      </div>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Currency Name</th>
                            <th>Symbol</th>
                            <th>Fraction</th>
                            <th>Units</th>
                            <th>Number Format</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredCurrencies.map((curr) => (
                            <tr key={curr.id} onClick={() => navigate(`/currencies/${curr.id}`)}>
                              <td style={{ fontWeight: 600 }}>{curr.currency_name}</td>
                              <td>{curr.symbol || "-"}</td>
                              <td>{curr.fraction || "-"}</td>
                              <td>{curr.fraction_units || "0"}</td>
                              <td>{curr.number_format || "#,###.##"}</td>
                              <td>
                                <span className={`status-badge ${curr.enabled ? 'status-active' : 'status-inactive'}`}>
                                  {curr.enabled ? "Active" : "Inactive"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>

            {viewMode === "table" && (
              <div className="pagination">
                <span>
                  Showing {paginatedCurrencies.length > 0 ? page * pageSize + 1 : 0} -{" "}
                  {Math.min((page + 1) * pageSize, filteredCurrencies.length)} of {filteredCurrencies.length} entries (Page {page + 1} of {totalPages})
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <PageSizeSelector value={pageSize} onChange={setPageSize} onPageReset={() => setPage(0)} />
                  <button
                    type="button"
                    className="page-btn"
                    disabled={page === 0}
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="page-btn"
                    disabled={page + 1 >= totalPages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CurrencyCreateForm
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          fetchCurrencies();
        }}
      />
    </>
  );
}