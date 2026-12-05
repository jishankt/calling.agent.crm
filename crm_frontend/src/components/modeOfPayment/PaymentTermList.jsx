import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState } from "react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Trash2,
  RefreshCw,
  Edit3,
  CheckCircle2,
  XCircle,
  Calendar
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PaymentTermModal from "./PaymentTermModal";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../common/PageSizeSelector";

export default function PaymentTermList() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");
  const [filterActive, setFilterActive] = useState("all");
  const [selectedTerms, setSelectedTerms] = useState(new Set());
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [viewMode, setViewMode] = useState("table");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    fetchTerms();
  }, [filterActive]);

  const fetchTerms = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/payment-terms`;
      if (filterActive === "active") {
        url = `${API_BASE_URL}/payment-terms?is_active=true`;
      } else if (filterActive === "inactive") {
        url = `${API_BASE_URL}/payment-terms?is_active=false`;
      }

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        const sorted = data.sort((a, b) => a.term_name.localeCompare(b.term_name));
        setTerms(sorted);
        setSelectedTerms(new Set());
      } else {
        setError('Failed to fetch payment terms');
      }
    } catch (err) {
      console.error(err);
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const response = await fetch(`${API_BASE_URL}/payment-terms/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchTerms();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to delete');
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting payment term');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedTerms.size === 0) {
      setError("Please select at least one payment term to delete");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedTerms.size} payment term(s)? This action cannot be undone.`)) return;

    setIsBulkDeleting(true);
    setError("");

    try {
      const deletePromises = Array.from(selectedTerms).map(id =>
        fetch(`${API_BASE_URL}/payment-terms/${id}`, {
          method: "DELETE",
          headers: { 'Authorization': `Bearer ${token}` }
        })
      );

      const results = await Promise.all(deletePromises);
      const failed = results.filter(res => !res.ok);

      if (failed.length === 0) {
        fetchTerms();
        setSelectedTerms(new Set());
      } else {
        setError(`Failed to delete ${failed.length} item(s). Please try again.`);
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting payment terms');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const filteredTerms = terms.filter(term =>
    term.term_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (term.description && term.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.max(1, Math.ceil(filteredTerms.length / pageSize));
  const paginatedTerms = filteredTerms.slice(page * pageSize, (page + 1) * pageSize);

  useEffect(() => {
    setPage(0);
  }, [searchTerm, filterActive]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedTerms(new Set(paginatedTerms.map(term => term.id)));
    } else {
      setSelectedTerms(new Set());
    }
  };

  const handleSelectTerm = (id, e) => {
    e.stopPropagation();
    const newSelected = new Set(selectedTerms);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedTerms(newSelected);
  };

  const handleRowClick = (id) => {
    navigate(`/payment-terms/${id}`);
  };

  const getDueDateLabel = (type) => {
    switch (type) {
      case "Day(s) after invoice date":
      case "Days after invoice date":
        return "Days from invoice";
      case "Day(s) after the end of the invoice month":
      case "Days after end of invoice month":
        return "Days after month end";
      case "Month(s) after the end of the invoice month":
      case "Months after end of invoice month":
        return "Months after month end";
      default:
        return type;
    }
  };

  const kanbanColumns = {
    Active: filteredTerms.filter(t => t.is_active),
    Inactive: filteredTerms.filter(t => !t.is_active)
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&display=swap');

        .app-container {
          display: flex;
          height: calc(100vh - 72px);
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

        html[data-theme="light"] .app-container,
        [data-theme="light"] .app-container,
        html[data-theme="light"] .main-content,
        [data-theme="light"] .main-content {
          background: #f4f5fa;
          color: #0f172a;
        }

        .page-action-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          background: transparent;
          padding: 0;
          min-height: 48px;
          flex-shrink: 0;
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

        html[data-theme="light"] .page-title,
        [data-theme="light"] .page-title {
          color: #0f172a;
        }

        html[data-theme="light"] .page-subtitle,
        [data-theme="light"] .page-subtitle {
          color: #64748b;
        }

        .action-group {
          display: flex;
          gap: 6px;
          align-items: center;
        }

        .view-dropdown {
          height: 28px;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 6px;
          padding: 0 8px;
          font-size: 11.5px;
          font-weight: 600;
          color: #f8fafc;
          cursor: pointer;
          outline: none;
          transition: all 0.2s;
          box-sizing: border-box;
          display: inline-flex;
          align-items: center;
        }
        .view-dropdown:hover { border-color: #3b82f6; background: #1a2236; }
        .view-dropdown option { background: #131827; color: #ffffff; }

        html[data-theme="light"] .view-dropdown,
        [data-theme="light"] .view-dropdown {
          background: #ffffff !important;
          border-color: #cbd5e1 !important;
          color: #334155 !important;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
        }
        html[data-theme="light"] .view-dropdown:hover,
        [data-theme="light"] .view-dropdown:hover {
          background: #f8fafc !important;
          border-color: #3b82f6 !important;
        }
        html[data-theme="light"] .view-dropdown option,
        [data-theme="light"] .view-dropdown option {
          background: #ffffff !important;
          color: #0f172a !important;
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
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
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
          padding: 0 10px;
          height: 28px;
          font-weight: 600;
          font-size: 11.5px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          transition: all 0.2s ease;
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(227, 36, 43, 0.25);
        }
        .bulk-delete-btn:hover {
          background-color: rgba(227, 36, 43, 0.88);
          transform: translateY(-1px);
        }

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
          padding: 10px 14px;
          flex-shrink: 0;
        }
        html[data-theme="light"] .filter-bar,
        [data-theme="light"] .filter-bar {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
        }

        .filter-input {
          height: 30px;
          background: #0b0e17;
          border: 1px solid #263044;
          border-radius: 6px;
          padding: 0 10px;
          font-size: 12px;
          color: #f8fafc;
          outline: none;
          width: 240px;
          font-family: 'Inter', sans-serif;
        }
        .filter-input:focus { border-color: #2563eb; }
        .filter-input::placeholder { color: #64748b; }
        html[data-theme="light"] .filter-input,
        [data-theme="light"] .filter-input {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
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
          padding: 10px 14px;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #94a3b8;
          background: #111726;
          border-bottom: 1px solid #263044;
          position: sticky;
          top: 0;
          z-index: 10;
        }
        html[data-theme="light"] .data-table th,
        [data-theme="light"] .data-table th {
          background: #f8fafc;
          color: #64748b;
          border-bottom-color: #e2e8f0;
        }
        .data-table td {
          padding: 11px 14px;
          font-size: 13px;
          color: #f1f5f9;
          border-bottom: 1px solid #1e293b;
        }
        html[data-theme="light"] .data-table td,
        [data-theme="light"] .data-table td {
          color: #0f172a;
          border-bottom-color: #f1f5f9;
        }
        .data-table tbody tr:hover {
          background: rgba(37, 99, 235, 0.06);
          cursor: pointer;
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

        .info-chip,
        .status-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          min-width: 72px;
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
        }
        .info-chip-due {
          min-width: 170px;
        }
        .info-chip-discount {
          min-width: 96px;
        }
        .status-badge {
          min-width: 78px;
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
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid transparent;
          background: transparent;
          cursor: pointer;
          color: #94a3b8;
          border-radius: 6px;
          transition: all 0.15s;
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
        .group-card-title { font-size: 14px; font-weight: 700; color: #ffffff; }
        [data-theme="light"] .group-card-title { color: #0f172a; }
        .group-card-row { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #94a3b8; }
        .group-card-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid #1e2638; font-size: 11.5px; color: #64748b; }
        [data-theme="light"] .group-card-footer { border-top-color: #f1f5f9; }

        .kanban-board { display: flex; gap: 18px; padding: 18px; overflow-x: auto; flex: 1; align-items: flex-start; }
        .kanban-column { flex: 1; min-width: 320px; background: #0f1422; border: 1px solid #1e2638; border-radius: 12px; display: flex; flex-direction: column; max-height: 100%; overflow: hidden; }
        [data-theme="light"] .kanban-column { background: #f8fafc; border-color: #e2e8f0; }
        .kanban-col-header { padding: 14px 16px; border-bottom: 1px solid #1e2638; display: flex; justify-content: space-between; align-items: center; font-weight: 700; font-size: 13px; color: #f8fafc; }
        [data-theme="light"] .kanban-col-header { border-bottom-color: #e2e8f0; color: #0f172a; }
        .kanban-col-count { background: #1e2638; color: #94a3b8; font-size: 11px; padding: 2px 7px; border-radius: 10px; font-weight: 700; }
        [data-theme="light"] .kanban-col-count { background: #e2e8f0; color: #475569; }
        .kanban-cards { padding: 12px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
        .kanban-card { background: #151d2b; border: 1px solid #222d42; border-radius: 10px; padding: 12px; cursor: pointer; transition: all 0.15s ease; }
        .kanban-card:hover { border-color: #3b82f6; transform: translateY(-1px); }
        [data-theme="light"] .kanban-card { background: #ffffff; border-color: #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.03); }

        .report-view-container { padding: 18px; display: flex; flex-direction: column; gap: 16px; }
        .report-summary-bar { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
        .summary-chip { background: #151d2b; border: 1px solid #222d42; border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
        [data-theme="light"] .summary-chip { background: #ffffff; border-color: #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }
        .summary-chip-label { font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
        .summary-chip-value { font-size: 20px; font-weight: 800; color: #ffffff; font-family: 'Sora', sans-serif; }
        [data-theme="light"] .summary-chip-value { color: #0f172a; }
        .report-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
        .report-table th { background: #0f1422; color: #94a3b8; padding: 10px 14px; text-align: left; font-size: 11px; font-weight: 800; text-transform: uppercase; border-bottom: 1px solid #1e2638; }
        [data-theme="light"] .report-table th { background: #f8fafc; color: #64748b; border-bottom-color: #e2e8f0; }
        .report-table td { padding: 10px 14px; border-bottom: 1px solid #1a2234; color: #e2e8f0; }
        [data-theme="light"] .report-table td { border-bottom-color: #f1f5f9; color: #334155; }

        @media (max-width: 768px) {
          .main-content { padding: 14px; }
          .page-action-bar { flex-direction: column; align-items: stretch; gap: 10px; }
          .filter-input { width: 100%; }
        }
      `}</style>

      <div className="app-container">
        <div className="main-content">
          {/* Top Action Bar */}
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">{pluralize(getDoctypeAlias('Payment Term'))}</h1>
              <span className="page-subtitle">Manage payment terms, credit days, and early payment discounts</span>
            </div>

            <div className="action-group">
              <select
                className="view-dropdown"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                title="Select View"
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button
                type="button"
                className="icon-btn"
                onClick={fetchTerms}
                title="Refresh"
              >
                <RefreshCw size={14} />
              </button>

              {selectedTerms.size > 0 && (
                <button
                  type="button"
                  title="Delete Selected"
                  onClick={handleBulkDelete}
                  disabled={isBulkDeleting}
                  className="bulk-delete-btn"
                >
                  <Trash2 size={12} />
                  {isBulkDeleting ? "Deleting..." : `Delete (${selectedTerms.size})`}
                </button>
              )}

              <button
                type="button"
                className="primary-btn-3d"
                onClick={() => {
                  setIsEditing(false);
                  setEditData(null);
                  setShowCreateModal(true);
                }}
                title="Add Payment Term"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Add Payment Term
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <input
              type="text"
              className="filter-input"
              placeholder="Search payment terms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="view-dropdown"
              style={{ height: "32px", minWidth: "120px" }}
              value={filterActive}
              onChange={(e) => {
                setFilterActive(e.target.value);
                __setPgPage(1);
              }}
              title="Filter by Status"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {error && (
            <div className="error-banner">
              <span>{error}</span>
              <button onClick={() => setError('')} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: "16px" }}>×</button>
            </div>
          )}

          {/* Content Container */}
          <div className="table-container">
            <div className="table-scroll-area">
              {loading ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                </div>
              ) : (
                <>
                  {viewMode === "table" && (
                    <>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th className="col-checkbox">
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={paginatedTerms.length > 0 && paginatedTerms.every(t => selectedTerms.has(t.id))}
                                onChange={handleSelectAll}
                              />
                            </th>
                            <th>Payment Term Name</th>
                            <th>Due Date Logic</th>
                            <th>Credit Days</th>
                            <th>Discount</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedTerms.map((term) => (
                            <tr key={term.id} onClick={() => handleRowClick(term.id)}>
                              <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={selectedTerms.has(term.id)}
                                  onChange={(e) => handleSelectTerm(term.id, e)}
                                />
                              </td>
                              <td style={{ fontWeight: 600 }}>{term.term_name}</td>
                              <td>
                                <span className="info-chip info-chip-due">
                                  <Calendar size={11} />
                                  {getDueDateLabel(term.due_date_based_on)}
                                </span>
                              </td>
                              <td>{term.credit_days} days</td>
                              <td>
                                {(term.discount_value > 0 || term.discount > 0) ? (
                                  <span className="info-chip info-chip-discount">
                                    {term.discount_value || term.discount}{term.discount_type === "Percentage" ? "%" : " fixed"}
                                  </span>
                                ) : (
                                  <span className="info-chip info-chip-discount">No discount</span>
                                )}
                              </td>
                              <td>
                                <span className={`status-badge ${term.is_active ? 'status-active' : 'status-inactive'}`}>
                                  {term.is_active ? <><CheckCircle2 size={12} /> Active</> : <><XCircle size={12} /> Inactive</>}
                                </span>
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    className="action-btn"
                                    onClick={() => {
                                      setEditData(term);
                                      setIsEditing(true);
                                      setShowCreateModal(true);
                                    }}
                                    title="Edit"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                  <button
                                    className="action-btn action-btn-delete"
                                    onClick={(e) => handleDelete(term.id, term.term_name, e)}
                                    title="Delete"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {filteredTerms.length === 0 && (
                            <tr>
                              <td colSpan="7">
                                <div className="empty-state">
                                  <span className="empty-title">No payment terms found</span>
                                  <span className="empty-subtitle">Click "Add Payment Term" to create your first payment term.</span>
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </>
                  )}

                  {viewMode === "card" && (
                    filteredTerms.length === 0 ? (
                      <div className="empty-state">
                        <span className="empty-title">No payment terms found</span>
                        <span className="empty-subtitle">Click "Add Payment Term" to create your first payment term.</span>
                      </div>
                    ) : (
                      <div className="card-view-grid">
                        {filteredTerms.map((term) => (
                          <div key={term.id} className="group-card" onClick={() => handleRowClick(term.id)}>
                            <div className="group-card-header">
                              <div className="group-card-title">{term.term_name}</div>
                              <span className={`status-badge ${term.is_active ? 'status-active' : 'status-inactive'}`}>
                                {term.is_active ? "Active" : "Inactive"}
                              </span>
                            </div>
                            <div className="group-card-row">
                              <span>Credit Days</span>
                              <span style={{ fontWeight: 600 }}>{term.credit_days} days</span>
                            </div>
                            <div className="group-card-row">
                              <span>Discount</span>
                              <span className="info-chip">
                                {(term.discount_value > 0 || term.discount > 0)
                                  ? `${term.discount_value || term.discount}${term.discount_type === "Percentage" ? "%" : " fixed"}`
                                  : "No discount"}
                              </span>
                            </div>
                            <div className="group-card-footer">
                              <span>{getDueDateLabel(term.due_date_based_on)}</span>
                              <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                                <button
                                  className="action-btn action-btn-delete"
                                  onClick={(e) => handleDelete(term.id, term.term_name, e)}
                                  title="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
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
                          <div className="kanban-col-header">
                            <span>{colName}</span>
                            <span className="kanban-col-count">{colItems.length}</span>
                          </div>
                          <div className="kanban-cards">
                            {colItems.length === 0 ? (
                              <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>
                                No payment terms in this status
                              </div>
                            ) : (
                              colItems.map((term) => (
                                <div key={term.id} className="kanban-card" onClick={() => handleRowClick(term.id)}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                    <span style={{ fontWeight: 600, fontSize: '13px' }}>{term.term_name}</span>
                                    <span className="info-chip">{term.credit_days}d</span>
                                  </div>
                                  <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                                    {getDueDateLabel(term.due_date_based_on)}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {viewMode === "report" && (
                    <div className="report-view-container">
                      <div className="report-summary-bar">
                        <div className="summary-chip">
                          <span className="summary-chip-label">Total Terms</span>
                          <span className="summary-chip-value">{filteredTerms.length}</span>
                        </div>
                        <div className="summary-chip">
                          <span className="summary-chip-label">Active</span>
                          <span className="summary-chip-value">{filteredTerms.filter(t => t.is_active).length}</span>
                        </div>
                        <div className="summary-chip">
                          <span className="summary-chip-label">With Discount</span>
                          <span className="summary-chip-value">{filteredTerms.filter(t => (t.discount_value || t.discount) > 0).length}</span>
                        </div>
                        <div className="summary-chip">
                          <span className="summary-chip-label">Immediate (0d)</span>
                          <span className="summary-chip-value">{filteredTerms.filter(t => Number(t.credit_days) === 0).length}</span>
                        </div>
                      </div>

                      <table className="report-table">
                        <thead>
                          <tr>
                            <th>Payment Term Name</th>
                            <th>Due Date Logic</th>
                            <th>Credit Days</th>
                            <th>Discount</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredTerms.map((term) => (
                            <tr key={term.id} onClick={() => handleRowClick(term.id)} style={{ cursor: "pointer" }}>
                              <td style={{ fontWeight: 600 }}>{term.term_name}</td>
                              <td>{getDueDateLabel(term.due_date_based_on)}</td>
                              <td>{term.credit_days} days</td>
                              <td>
                                {(term.discount_value > 0 || term.discount > 0)
                                  ? `${term.discount_value || term.discount}${term.discount_type === "Percentage" ? "%" : " fixed"}`
                                  : "No discount"}
                              </td>
                              <td>
                                <span className={`status-badge ${term.is_active ? 'status-active' : 'status-inactive'}`}>
                                  {term.is_active ? "Active" : "Inactive"}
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
                  Showing {paginatedTerms.length > 0 ? page * pageSize + 1 : 0} -{" "}
                  {Math.min((page + 1) * pageSize, filteredTerms.length)} of {filteredTerms.length} entries (Page {page + 1} of {totalPages})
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

      {showCreateModal && (
        <PaymentTermModal
          isOpen={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            fetchTerms();
          }}
          initialData={editData}
          isEditing={isEditing}
        />
      )}
    </>
  );
}