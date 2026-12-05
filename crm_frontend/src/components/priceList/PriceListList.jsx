import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  RefreshCw,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PriceListModal from "./PriceListModal";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

export default function PriceListList({ currentModule, onModuleChange }) {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const location = useLocation(); // ← ADD THIS
  const [priceLists, setPriceLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState("table");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  // ← ADD THIS useEffect
  useEffect(() => {
    // Check if we should reopen the modal
    const shouldOpenModal = sessionStorage.getItem('priceListModalIsOpen') === 'true';
    const navigatingBack = sessionStorage.getItem('navigatingFromPriceListModal') === 'true';

    if (shouldOpenModal) {
      setShowCreateModal(true);
      sessionStorage.removeItem('priceListModalIsOpen');
    }
  }, [location.pathname]); // ← This runs when URL changes (back from detail page)

  useEffect(() => {
    fetchPriceLists();
  }, []);

  const fetchPriceLists = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        const sorted = data.sort((a, b) => a.price_list_name.localeCompare(b.price_list_name));
        setPriceLists(sorted);
      } else {
        setError('Failed to fetch price lists');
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
      const response = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchPriceLists();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to delete');
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting price list');
    }
  };

  const filteredPriceLists = priceLists.filter(pl => {
    const matchesSearch = pl.price_list_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && pl.enabled) ||
      (statusFilter === "inactive" && !pl.enabled);
    return matchesSearch && matchesStatus;
  });

  const paginatedPriceLists = paginateItems(filteredPriceLists, __pgPage, __pgSize);

  const kanbanColumns = {
    Active: filteredPriceLists.filter(pl => pl.enabled),
    Inactive: filteredPriceLists.filter(pl => !pl.enabled)
  };

  const toggleSelect = (id, e) => {
    e.stopPropagation();
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(paginatedPriceLists.map(pl => pl.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected price list(s)?`)) return;
    try {
      await Promise.all(selectedIds.map(id =>
        fetch(`${API_BASE_URL}/price-lists/${id}`, {
          method: "DELETE",
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ));
      setSelectedIds([]);
      fetchPriceLists();
    } catch (err) {
      console.error(err);
      setError('Error deleting selected price lists');
    }
  };

  const handleRowClick = (id) => {
    navigate(`/price-lists/${id}`);
  };

  // ← ADD THIS to clear session when modal is closed manually
  const handleModalClose = () => {
    setShowCreateModal(false);
    sessionStorage.removeItem('priceListModalIsOpen');
    sessionStorage.removeItem('priceListModalFormData');
    sessionStorage.removeItem('priceListModalSelectedCountries');
    sessionStorage.removeItem('navigatingFromPriceListModal');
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
        .icon-btn:hover,
        .icon-btn.active { background: #1e293b; color: #ffffff; border-color: #3b4d6e; }

        html[data-theme="light"] .icon-btn,
        [data-theme="light"] .icon-btn {
          background: #ffffff;
          border-color: #cbd5e1;
          color: #64748b;
        }
        html[data-theme="light"] .icon-btn:hover,
        html[data-theme="light"] .icon-btn.active,
        [data-theme="light"] .icon-btn:hover,
        [data-theme="light"] .icon-btn.active {
          background: #f8fafc;
          color: #0f172a;
          border-color: #94a3b8;
        }

        .more-dropdown-menu {
          position: absolute;
          top: 100%;
          right: 0;
          z-index: 9999;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 8px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
          margin-top: 4px;
          min-width: 140px;
          width: max-content;
          display: flex;
          flex-direction: column;
          padding: 4px;
        }

        html[data-theme="light"] .more-dropdown-menu,
        [data-theme="light"] .more-dropdown-menu {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
        }

        .status-dropdown-option {
          padding: 7px 10px;
          font-size: 12px;
          font-weight: 500;
          color: #e2e8f0;
          cursor: pointer;
          transition: background 0.15s;
        }
        .status-dropdown-option:hover { background: #1e293b; }

        html[data-theme="light"] .status-dropdown-option,
        [data-theme="light"] .status-dropdown-option {
          color: #334155;
        }
        html[data-theme="light"] .status-dropdown-option:hover,
        [data-theme="light"] .status-dropdown-option:hover {
          background: #f1f5f9;
        }

        /* Signature 3D Primary Button */
        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
          position: relative;
          border-radius: 6px;
          background-color: rgba(0, 0, 0, 0.5);
          box-shadow:
            -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18),
            0.03em 0.03em 0.03em 0 rgba(5, 5, 5, 0.35),
            0.06em 0.06em 0.06em 0 rgba(5, 5, 5, 0.3),
            0 0.14em 0.25em rgba(24, 90, 219, 0.35),
            0 0 0 0.08em rgba(255, 255, 255, 0.12);
          transition: all 0.25s ease;
          display: inline-block;
        }

        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          padding: 1px;
          background-image: linear-gradient(135deg, #2b79ff, #124bb5);
          box-shadow:
            inset 0 1px 0 0 rgba(255, 255, 255, 0.35),
            inset 0 -1px 0 0 rgba(0, 0, 0, 0.2);
          transition: all 0.25s ease;
        }

        .primary-btn-3d .button-inner {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          padding: 5px 12px;
          background-image: linear-gradient(135deg, #1b65f2, #1754d6);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.3),
            inset 0 -1px 2px rgba(0, 0, 0, 0.25);
          transition: all 0.25s ease;
        }

        .primary-btn-3d span {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          font-family: 'Inter', sans-serif;
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: -0.01em;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
          white-space: nowrap;
        }

        .primary-btn-3d:hover .button-inner {
          background-image: linear-gradient(135deg, #2573ff, #1d61eb);
        }

        .primary-btn-3d:active {
          transform: translateY(1px);
        }

        /* Filter Bar */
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
          transition: border-color 0.2s;
        }
        .filter-input:focus { border-color: #2563eb; }
        .filter-input::placeholder { color: #64748b; }

        html[data-theme="light"] .filter-input,
        [data-theme="light"] .filter-input {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
        }

        /* Table Container */
        .table-container {
          flex: 1;
          overflow: auto;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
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

        .price-list-name {
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 10px;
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
          box-shadow: 0 3px 8px rgba(227, 36, 43, 0.4);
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
        .row-checkbox:hover {
          border-color: #00A878;
          background-color: #1e2638;
        }
        .row-checkbox:checked {
          background-color: #00A878;
          border-color: #00A878;
        }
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

        .currency-tag,
        .feature-tag,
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

        .currency-tag {
          background: rgba(37, 99, 235, 0.14);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.25);
        }

        html[data-theme="light"] .currency-tag,
        [data-theme="light"] .currency-tag {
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

        .feature-buying {
          background: rgba(217, 119, 6, 0.16);
          color: #fbbf24;
          border: 1px solid rgba(245, 158, 11, 0.25);
        }
        html[data-theme="light"] .feature-buying,
        [data-theme="light"] .feature-buying {
          background: #fef3c7;
          color: #d97706;
          border: 1px solid #fde68a;
        }

        .feature-selling {
          background: rgba(37, 99, 235, 0.16);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.25);
        }
        html[data-theme="light"] .feature-selling,
        [data-theme="light"] .feature-selling {
          background: #eff6ff;
          color: #2563eb;
          border: 1px solid #bfdbfe;
        }

        .feature-non-uom {
          background: rgba(100, 116, 139, 0.18);
          color: #94a3b8;
          border: 1px solid rgba(100, 116, 139, 0.25);
        }
        html[data-theme="light"] .feature-non-uom,
        [data-theme="light"] .feature-non-uom {
          background: #f1f5f9;
          color: #475569;
          border: 1px solid #e2e8f0;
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
        .action-btn:hover {
          background: #1e293b;
          color: #ffffff;
        }
        html[data-theme="light"] .action-btn:hover,
        [data-theme="light"] .action-btn:hover {
          background: #f1f5f9;
          color: #0f172a;
        }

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
        .empty-title {
          font-size: 14px;
          font-weight: 600;
          color: #94a3b8;
        }
        html[data-theme="light"] .empty-title,
        [data-theme="light"] .empty-title {
          color: #334155;
        }
        .empty-subtitle {
          font-size: 12.5px;
          color: #64748b;
        }

        /* CARD VIEW GRID */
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
        [data-theme="light"] .group-card:hover {
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
          border-color: #3b82f6;
        }
        .group-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
        }
        .group-card-title {
          font-size: 14px;
          font-weight: 700;
          color: #ffffff;
        }
        [data-theme="light"] .group-card-title {
          color: #0f172a;
        }
        .group-card-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          color: #94a3b8;
        }
        .group-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 10px;
          border-top: 1px solid #1e2638;
          font-size: 11.5px;
          color: #64748b;
        }
        [data-theme="light"] .group-card-footer {
          border-top-color: #f1f5f9;
        }

        /* KANBAN VIEW */
        .kanban-board {
          display: flex;
          gap: 18px;
          padding: 18px;
          overflow-x: auto;
          flex: 1;
          align-items: flex-start;
        }
        .kanban-column {
          flex: 1;
          min-width: 320px;
          background: #0f1422;
          border: 1px solid #1e2638;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          max-height: 100%;
          overflow: hidden;
        }
        [data-theme="light"] .kanban-column {
          background: #f8fafc;
          border-color: #e2e8f0;
        }
        .kanban-col-header {
          padding: 14px 16px;
          border-bottom: 1px solid #1e2638;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 700;
          font-size: 13px;
          color: #f8fafc;
        }
        [data-theme="light"] .kanban-col-header {
          border-bottom-color: #e2e8f0;
          color: #0f172a;
        }
        .kanban-col-count {
          background: #1e2638;
          color: #94a3b8;
          font-size: 11px;
          padding: 2px 7px;
          border-radius: 10px;
          font-weight: 700;
        }
        [data-theme="light"] .kanban-col-count {
          background: #e2e8f0;
          color: #475569;
        }
        .kanban-cards {
          padding: 12px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .kanban-card {
          background: #151d2b;
          border: 1px solid #222d42;
          border-radius: 10px;
          padding: 12px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .kanban-card:hover {
          border-color: #3b82f6;
          transform: translateY(-1px);
        }
        [data-theme="light"] .kanban-card {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.03);
        }

        /* REPORT VIEW */
        .report-view-container {
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .report-summary-bar {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 12px;
        }
        .summary-chip {
          background: #151d2b;
          border: 1px solid #222d42;
          border-radius: 10px;
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        [data-theme="light"] .summary-chip {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .summary-chip-label {
          font-size: 11px;
          font-weight: 600;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .summary-chip-value {
          font-size: 20px;
          font-weight: 800;
          color: #ffffff;
          font-family: 'Sora', sans-serif;
        }
        [data-theme="light"] .summary-chip-value {
          color: #0f172a;
        }
        .report-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }
        .report-table th {
          background: #0f1422;
          color: #94a3b8;
          padding: 10px 14px;
          text-align: left;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          border-bottom: 1px solid #1e2638;
        }
        [data-theme="light"] .report-table th {
          background: #f8fafc;
          color: #64748b;
          border-bottom-color: #e2e8f0;
        }
        .report-table td {
          padding: 10px 14px;
          border-bottom: 1px solid #1a2234;
          color: #e2e8f0;
        }
        [data-theme="light"] .report-table td {
          border-bottom-color: #f1f5f9;
          color: #334155;
        }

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
              <h1 className="page-title">{pluralize(getDoctypeAlias('Price List'))}</h1>
              <span className="page-subtitle">Manage price lists, currencies, and item pricing</span>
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
                onClick={fetchPriceLists}
                title="Refresh"
              >
                <RefreshCw size={14} />
              </button>

              {selectedIds.length > 0 && (
                <button
                  type="button"
                  title="Delete Selected"
                  onClick={handleBulkDelete}
                  className="bulk-delete-btn"
                >
                  <Trash2 size={12} />
                  Delete ({selectedIds.length})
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
                title="Add Price List"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Add Price List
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
              placeholder="Search price lists..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="view-dropdown"
              style={{ height: "32px", minWidth: "120px" }}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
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

          {/* Table */}
          <div className="table-container">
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
                              checked={paginatedPriceLists.length > 0 && paginatedPriceLists.every(pl => selectedIds.includes(pl.id))}
                              onChange={handleSelectAll}
                            />
                          </th>
                          <th>Price List Name</th>
                          <th>Currency</th>
                          <th>Features</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedPriceLists.map((pl) => (
                          <tr
                            key={pl.id}
                            onClick={() => handleRowClick(pl.id)}
                          >
                            <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={selectedIds.includes(pl.id)}
                                onChange={(e) => toggleSelect(pl.id, e)}
                              />
                            </td>
                            <td>
                              <div className="price-list-name">
                                <span>{pl.price_list_name}</span>
                                {pl.is_default && (
                                  <span style={{
                                    fontSize: '10px',
                                    background: '#10b981',
                                    color: '#ffffff',
                                    padding: '2px 8px',
                                    borderRadius: '999px',
                                    fontWeight: '600'
                                  }}>
                                    Default
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>
                              <span className="currency-tag">{pl.currency}</span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                {pl.buying && (
                                  <span className="feature-tag feature-buying">Buying</span>
                                )}
                                {pl.selling && (
                                  <span className="feature-tag feature-selling">Selling</span>
                                )}
                                {pl.price_not_uom_dependent && (
                                  <span className="feature-tag feature-non-uom">Non-UOM</span>
                                )}
                              </div>
                            </td>
                            <td>
                              <span className={`status-badge ${pl.enabled ? 'status-active' : 'status-inactive'}`}>
                                {pl.enabled ? (
                                  <>
                                    <CheckCircle2 size={12} />
                                    Active
                                  </>
                                ) : (
                                  <>
                                    <XCircle size={12} />
                                    Inactive
                                  </>
                                )}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                                <button
                                  className="action-btn"
                                  onClick={() => {
                                    setEditData(pl);
                                    setIsEditing(true);
                                    setShowCreateModal(true);
                                  }}
                                  title="Edit"
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  className="action-btn action-btn-delete"
                                  onClick={(e) => handleDelete(pl.id, pl.price_list_name, e)}
                                  title="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filteredPriceLists.length === 0 && (
                          <tr>
                            <td colSpan="6">
                              <div className="empty-state">
                                <span className="empty-title">No price lists found</span>
                                <span className="empty-subtitle">Click "Add Price List" to create your first price list.</span>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    <PaginationBar
                      totalItems={(filteredPriceLists || []).length}
                      currentPage={__pgPage}
                      pageSize={__pgSize}
                      onPageChange={__setPgPage}
                      onPageSizeChange={__setPgSize}
                    />
                  </>
                )}

                {viewMode === "card" && (
                  filteredPriceLists.length === 0 ? (
                    <div className="empty-state">
                      <span className="empty-title">No price lists found</span>
                      <span className="empty-subtitle">Click "Add Price List" to create your first price list.</span>
                    </div>
                  ) : (
                    <div className="card-view-grid">
                      {filteredPriceLists.map((pl) => (
                        <div key={pl.id} className="group-card" onClick={() => handleRowClick(pl.id)}>
                          <div className="group-card-header">
                            <div className="group-card-title">{pl.price_list_name}</div>
                            <span className={`status-badge ${pl.enabled ? 'status-active' : 'status-inactive'}`}>
                              {pl.enabled ? "Active" : "Inactive"}
                            </span>
                          </div>
                          <div className="group-card-row">
                            <span>Currency</span>
                            <span className="currency-tag">{pl.currency}</span>
                          </div>
                          <div className="group-card-row">
                            <span>Features</span>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              {pl.buying && <span className="feature-tag feature-buying">Buying</span>}
                              {pl.selling && <span className="feature-tag feature-selling">Selling</span>}
                              {!pl.buying && !pl.selling && <span>—</span>}
                            </div>
                          </div>
                          <div className="group-card-footer">
                            <span>{pl.is_default ? "Default" : "Standard"}</span>
                            <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                              <button
                                className="action-btn action-btn-delete"
                                onClick={(e) => handleDelete(pl.id, pl.price_list_name, e)}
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
                              No price lists in this status
                            </div>
                          ) : (
                            colItems.map((pl) => (
                              <div key={pl.id} className="kanban-card" onClick={() => handleRowClick(pl.id)}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                  <span style={{ fontWeight: 600, fontSize: '13px' }}>{pl.price_list_name}</span>
                                  <span className="currency-tag">{pl.currency}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                  {pl.buying && <span className="feature-tag feature-buying">Buying</span>}
                                  {pl.selling && <span className="feature-tag feature-selling">Selling</span>}
                                  {pl.price_not_uom_dependent && <span className="feature-tag feature-non-uom">Non-UOM</span>}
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
                        <span className="summary-chip-label">Total Price Lists</span>
                        <span className="summary-chip-value">{filteredPriceLists.length}</span>
                      </div>
                      <div className="summary-chip">
                        <span className="summary-chip-label">Active</span>
                        <span className="summary-chip-value">{filteredPriceLists.filter(p => p.enabled).length}</span>
                      </div>
                      <div className="summary-chip">
                        <span className="summary-chip-label">Selling</span>
                        <span className="summary-chip-value">{filteredPriceLists.filter(p => p.selling).length}</span>
                      </div>
                      <div className="summary-chip">
                        <span className="summary-chip-label">Buying</span>
                        <span className="summary-chip-value">{filteredPriceLists.filter(p => p.buying).length}</span>
                      </div>
                    </div>

                    <table className="report-table">
                      <thead>
                        <tr>
                          <th>Price List Name</th>
                          <th>Currency</th>
                          <th>Buying</th>
                          <th>Selling</th>
                          <th>Non-UOM</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPriceLists.map((pl) => (
                          <tr key={pl.id} onClick={() => handleRowClick(pl.id)} style={{ cursor: "pointer" }}>
                            <td style={{ fontWeight: 600 }}>{pl.price_list_name}</td>
                            <td><span className="currency-tag">{pl.currency}</span></td>
                            <td>{pl.buying ? "Yes" : "No"}</td>
                            <td>{pl.selling ? "Yes" : "No"}</td>
                            <td>{pl.price_not_uom_dependent ? "Yes" : "No"}</td>
                            <td>
                              <span className={`status-badge ${pl.enabled ? 'status-active' : 'status-inactive'}`}>
                                {pl.enabled ? "Active" : "Inactive"}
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
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <PriceListModal
          isOpen={showCreateModal}
          onClose={handleModalClose} // ← USE THE NEW HANDLER
          onSubmit={(responseData) => {
            setShowCreateModal(false);
            const createdName = responseData?.price_list_name || responseData?.name || "";
            if (location.state && location.state.returnUrl && createdName) {
              sessionStorage.setItem('newlyCreatedPriceList', createdName);
              navigate(location.state.returnUrl);
            } else {
              fetchPriceLists();
            }
          }}
          initialData={editData}
          isEditing={isEditing}
        />
      )}
    </>
  );
}