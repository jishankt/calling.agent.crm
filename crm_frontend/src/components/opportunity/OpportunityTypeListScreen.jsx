import "../../styles/clp-theme.css";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Trash2,
  RefreshCw,
  MoreHorizontal,
  Settings,
  SlidersHorizontal,
  FileSpreadsheet
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import OpportunityTypeModal from "./OpportunityTypeModal";
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import { confirmAction } from "../../utils/crmConfirm";

export default function OpportunityTypeListScreen() {
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [error, setError] = useState("");

  const oppTypeCustom = useDocTypeCustomization("Opportunity Type");

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const loadOpportunityTypes = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/opportunity-types`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        return { data: await response.json() };
      }
      return { error: 'Failed to fetch opportunity types' };
    } catch (err) {
      console.error(err);
      return { error: 'Error connecting to server' };
    }
  }, []);

  const fetchOpportunityTypes = useCallback(async () => {
    setLoading(true);
    const result = await loadOpportunityTypes();
    if (result.data) {
      setTypes(result.data);
      setError("");
    } else if (result.error) {
      setError(result.error);
    }
    setLoading(false);
  }, [loadOpportunityTypes]);

  useEffect(() => {
    let active = true;
    loadOpportunityTypes().then((result) => {
      if (!active) return;
      if (result.data) {
        setTypes(result.data);
        setError("");
      } else if (result.error) {
        setError(result.error);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [loadOpportunityTypes]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    const confirmed = await confirmAction(
      "Are you sure you want to delete this opportunity type?",
      { title: "Confirm Deletion", doctype: "OpportunityType", isDestructive: true }
    );
    if (!confirmed) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/opportunity-types/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        window.alert("Opportunity Type Deleted Successfully!", "OpportunityType");
        fetchOpportunityTypes();
      } else {
        const errorData = await response.json();
        const errMsg = errorData.detail || 'Failed to delete opportunity type.';
        setError(errMsg);
        window.alert(errMsg, "OpportunityType");
      }
    } catch (err) {
      console.error(err);
      const errMsg = 'Error deleting opportunity type.';
      setError(errMsg);
      window.alert(errMsg, "OpportunityType");
    }
  };

  const filteredTypes = types.filter(type =>
    type.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    type.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredTypes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredTypes.slice(startIndex, startIndex + itemsPerPage);

  const css = `
    .ot-shell {
      height: 100%;
      min-height: 100%;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }
    .ot-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: var(--clp-bg);
      padding: 20px 24px;
      gap: 14px;
      min-width: 0;
      height: 100%;
      box-sizing: border-box;
    }

    /* Action Bar matching LeadListScreen & ListJournalEntry */
    .ot-action-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: transparent;
      padding: 0;
      min-height: 48px;
      flex-shrink: 0;
      gap: 12px;
    }
    .ot-header-titles {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    h1.ot-page-title,
    .ot-page-title {
      font-family: 'Sora', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: -0.02em;
      line-height: 1.45;
      margin: 0 0 4px 0;
    }
    [data-theme="dark"] h1.ot-page-title,
    html[data-theme="dark"] h1.ot-page-title,
    [data-theme="dark"] .ot-page-title,
    html[data-theme="dark"] .ot-page-title {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }
    .ot-page-subtitle {
      font-family: 'Inter', sans-serif;
      font-size: 13.5px;
      color: #64748b;
      font-weight: 500;
      line-height: 1.45;
      margin: 0;
    }
    [data-theme="dark"] .ot-page-subtitle,
    html[data-theme="dark"] .ot-page-subtitle {
      font-size: 13px;
      color: #94a3b8;
    }
    .ot-action-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .ot-view-dropdown {
      height: 30px;
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-input-border);
      border-radius: 8px;
      padding: 0 10px;
      font-size: 12px;
      font-weight: 600;
      color: var(--clp-text-primary);
      cursor: pointer;
      outline: none;
      transition: all 0.2s;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      font-family: var(--clp-font-family);
    }
    .ot-view-dropdown:hover {
      border-color: var(--clp-input-hover);
      background: var(--clp-card-subtle);
    }
    .ot-icon-btn,
    .ot-shell .universal-customize-col-btn {
      width: 30px !important;
      height: 30px !important;
      background: var(--clp-card-bg) !important;
      border: 1px solid var(--clp-input-border) !important;
      cursor: pointer;
      color: var(--clp-text-secondary) !important;
      padding: 0 !important;
      border-radius: 8px !important;
      transition: all 0.2s;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-sizing: border-box;
      flex-shrink: 0;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }
    .ot-icon-btn:hover,
    .ot-shell .universal-customize-col-btn:hover {
      background: var(--clp-card-subtle) !important;
      color: var(--clp-text-primary) !important;
      border-color: var(--clp-input-hover) !important;
    }
    .ot-more-dropdown {
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      background: var(--clp-header-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-elevated-shadow);
      z-index: 100;
      min-width: 170px;
      overflow: hidden;
      padding: 4px;
    }
    .ot-more-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 9px 12px;
      background: transparent;
      border: none;
      border-radius: 8px;
      text-align: left;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      color: var(--clp-text-primary);
      transition: background 0.15s ease;
      font-family: var(--clp-font-family);
    }
    .ot-more-item:hover {
      background: var(--clp-card-subtle);
    }

    /* 3D Primary Button matching Lead & Journal Add Button */
    html[data-theme="light"] .ot-shell .primary-btn-3d,
    [data-theme="light"] .ot-shell .primary-btn-3d {
      background-color: rgba(37, 99, 235, 0.35) !important;
      box-shadow:
        -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
        0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15) !important;
    }
    html[data-theme="light"] .ot-shell .primary-btn-3d .button-outer,
    [data-theme="light"] .ot-shell .primary-btn-3d .button-outer {
      box-shadow:
        0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
        0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
        0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2) !important;
    }
    html[data-theme="light"] .ot-shell .primary-btn-3d .button-inner,
    [data-theme="light"] .ot-shell .primary-btn-3d .button-inner {
      height: 30px !important;
      padding: 0 12px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow:
        0 1px 4px rgba(37, 99, 235, 0.3),
        inset 0 1px 1px rgba(255, 255, 255, 0.5),
        inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
    }
    html[data-theme="light"] .ot-shell .primary-btn-3d .button-inner span,
    [data-theme="light"] .ot-shell .primary-btn-3d .button-inner span {
      font-size: 12px !important;
      gap: 5px !important;
      color: #ffffff !important;
      font-weight: 700 !important;
    }

    /* Filter Bar */
    .ot-filter-bar {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      padding: 8px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: nowrap;
      gap: 10px;
      min-height: 52px;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
      flex-shrink: 0;
    }
    .ot-search-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
      width: 280px;
      max-width: 100%;
    }
    .ot-search-icon {
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--clp-text-muted);
      pointer-events: none;
    }
    .ot-filter-input {
      width: 100%;
      height: 36px;
      border: 1px solid var(--clp-input-border);
      border-radius: 8px;
      font-size: 12px;
      font-weight: 500;
      font-family: var(--clp-font-family);
      background: var(--clp-card-subtle);
      color: var(--clp-text-primary);
      outline: none;
      transition: all 0.18s ease;
      box-sizing: border-box;
      padding: 0 64px 0 34px;
    }
    .ot-filter-input::placeholder {
      color: var(--clp-text-muted);
    }
    .ot-filter-input:focus {
      background: var(--clp-input-bg);
      border-color: var(--clp-primary);
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
    }
    .ot-clear-btn {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      color: var(--clp-primary);
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      padding: 2px 6px;
      border-radius: 4px;
    }
    .ot-clear-btn:hover {
      background: var(--clp-primary-tint);
    }
    .ot-filter-tools {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    /* Error Banner */
    .ot-error-banner {
      background: rgba(239, 68, 68, 0.1);
      color: #dc2626;
      border: 1px solid rgba(239, 68, 68, 0.25);
      padding: 10px 14px;
      border-radius: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 500;
      flex-shrink: 0;
    }
    [data-theme="dark"] .ot-error-banner,
    html[data-theme="dark"] .ot-error-banner {
      color: #f87171;
    }

    /* Table Card */
    .ot-table-wrapper {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .ot-table-card {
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
    .ot-table-scroll {
      overflow-x: auto;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }
    .ot-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
    }
    .ot-table thead {
      background: #f1f5f9;
      border-bottom: 1px solid var(--clp-border);
      height: 44px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .ot-table th {
      position: sticky;
      top: 0;
      background: #f1f5f9;
      z-index: 10;
      padding: 10px 16px;
      text-align: left;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #475569;
      border-bottom: 1px solid var(--clp-border);
    }
    .ot-table th:last-child {
      text-align: right;
    }
    [data-theme="dark"] .ot-table thead,
    [data-theme="dark"] .ot-table th,
    html[data-theme="dark"] .ot-table thead,
    html[data-theme="dark"] .ot-table th {
      background: #0f1422;
      color: #94a3b8;
      border-bottom-color: #1e2638;
    }
    .ot-table tbody tr {
      border-bottom: 1px solid var(--clp-border-subtle);
      transition: background 0.15s ease;
      cursor: pointer;
      height: 56px;
      background: var(--clp-card-bg);
    }
    .ot-table tbody tr:hover {
      background: var(--clp-card-subtle);
    }
    .ot-table tbody tr:last-child {
      border-bottom: none;
    }
    .ot-table td {
      padding: 10px 16px;
      font-size: 13px;
      color: var(--clp-text-primary);
      vertical-align: middle;
    }

    .ot-type-identity {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ot-shell .ot-type-badge {
      width: 32px !important;
      min-width: 32px !important;
      max-width: 32px !important;
      height: 32px !important;
      padding: 0 !important;
      border-radius: 8px;
      background: var(--clp-primary-tint);
      color: var(--clp-primary);
      border: 1px solid var(--clp-border);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      flex: 0 0 32px;
    }
    .ot-type-name {
      font-weight: 700;
      color: var(--clp-text-primary);
      font-size: 13.5px;
    }
    .ot-desc-text {
      max-width: 400px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--clp-text-secondary);
      font-size: 13px;
    }
    .ot-action-cell {
      display: flex;
      gap: 4px;
      justify-content: flex-end;
    }
    .ot-row-btn {
      width: 30px;
      height: 30px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--clp-text-muted);
      transition: all 0.15s ease;
      border: none;
      background: transparent;
      cursor: pointer;
    }
    .ot-row-btn:hover {
      background: var(--clp-card-subtle);
      color: var(--clp-text-primary);
    }
    .ot-row-btn.is-delete:hover {
      background: rgba(239, 68, 68, 0.12);
      color: #ef4444;
    }

    .ot-empty-state {
      padding: 60px 20px;
      text-align: center;
      color: var(--clp-text-muted);
      font-size: 13.5px;
      font-weight: 500;
    }

    .ot-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 14px;
      overflow-y: auto;
      padding: 2px;
    }
    .ot-card-item {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      padding: 16px;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: var(--clp-card-shadow);
    }
    .ot-card-item:hover {
      transform: translateY(-2px);
      border-color: var(--clp-primary);
      box-shadow: var(--clp-card-elevated-shadow);
    }

    .ot-loading-box {
      padding: 64px 20px;
      text-align: center;
      color: var(--clp-text-secondary);
      font-size: 13px;
      font-weight: 600;
    }
    .ot-spinner {
      width: 34px;
      height: 34px;
      border: 3px solid var(--clp-border);
      border-top-color: var(--clp-primary);
      border-radius: 50%;
      animation: otSpin 0.8s linear infinite;
      margin: 0 auto 14px;
    }
    @keyframes otSpin { to { transform: rotate(360deg); } }

    .ot-pagination {
      padding: 8px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      background: var(--clp-card-bg);
      border-top: 1px solid var(--clp-border);
      flex-wrap: wrap;
    }
    .ot-page-btn {
      padding: 5px 12px;
      border-radius: 7px;
      font-size: 12px;
      font-weight: 600;
      background: var(--clp-card-bg);
      color: var(--clp-text-primary);
      border: 1px solid var(--clp-input-border);
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .ot-page-btn:hover:not(:disabled) {
      background: var(--clp-card-subtle);
      border-color: var(--clp-input-hover);
    }
    .ot-page-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    @media (max-width: 1024px) {
      [data-theme="dark"] h1.ot-page-title,
      html[data-theme="dark"] h1.ot-page-title,
      [data-theme="dark"] .ot-page-title,
      html[data-theme="dark"] .ot-page-title { font-size: 20px; }
      [data-theme="dark"] .ot-page-subtitle,
      html[data-theme="dark"] .ot-page-subtitle { font-size: 12px; }
    }
    @media (max-width: 768px) {
      .ot-main { padding: 12px 10px; gap: 10px; }
      .ot-action-bar { flex-direction: row; align-items: center; }
      .ot-search-wrap { width: 100%; flex: 1; }
    }
    @media (max-width: 599px) {
      .ot-main { padding: 10px 8px; gap: 10px; }
      h1.ot-page-title,
      .ot-page-title { font-size: 18px; }
      .ot-page-subtitle { font-size: 11px; }
      [data-theme="dark"] h1.ot-page-title,
      html[data-theme="dark"] h1.ot-page-title,
      [data-theme="dark"] .ot-page-title,
      html[data-theme="dark"] .ot-page-title { font-size: 17px; }
      [data-theme="dark"] .ot-page-subtitle,
      html[data-theme="dark"] .ot-page-subtitle { font-size: 11px; }
      .ot-filter-bar { padding: 10px; }
      .ot-table th { padding: 8px 10px; font-size: 10px; }
      .ot-table td { padding: 8px 10px; font-size: 12px; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page ot-shell" data-doctype="OpportunityType">
        <main className="ot-main">
          {/* Page Title & Action Bar */}
          <div className="page-action-bar ot-action-bar">
            <div className="ot-header-titles">
              <h1 className="ot-page-title">Opportunity Types</h1>
              <span className="ot-page-subtitle">Manage opportunity classification and categorization</span>
            </div>
            <div className="action-group ot-action-group">
              <select
                className="ot-view-dropdown"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button
                type="button"
                className="ot-icon-btn"
                onClick={fetchOpportunityTypes}
                title="Refresh"
              >
                <RefreshCw size={14} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="ot-icon-btn"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  title="More Options"
                >
                  <MoreHorizontal size={14} />
                </button>
                {showMoreMenu && (
                  <div className="ot-more-dropdown">
                    {viewMode === "report" && (
                      <button
                        type="button"
                        className="ot-more-item"
                        onClick={() => {
                          setShowMoreMenu(false);
                          setShowExportModal(true);
                        }}
                      >
                        <span>⤓ Export Report</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="ot-more-item"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowCustomizeModal(true);
                      }}
                    >
                      <Settings size={14} />
                      <span>Customize</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => setShowCreateModal(true)}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={13} strokeWidth={2.5} />
                      Add New Type
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="ot-filter-bar">
            <div className="ot-search-wrap">
              <Search className="ot-search-icon" size={14} />
              <input
                className="ot-filter-input"
                placeholder="Search opportunity types..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="ot-clear-btn"
                  onClick={() => { setSearchTerm(""); setCurrentPage(1); }}
                >
                  Clear
                </button>
              )}
            </div>
            <div className="ot-filter-tools">
              <button type="button" className="ot-icon-btn" title="Filter Options">
                <SlidersHorizontal size={14} />
              </button>
              <button type="button" className="ot-icon-btn" title="Export" onClick={() => setShowExportModal(true)}>
                <FileSpreadsheet size={14} />
              </button>
            </div>
          </div>

          {error && (
            <div className="ot-error-banner">
              <span>⚠️ {error}</span>
              <button
                type="button"
                onClick={() => setError('')}
                style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '16px', cursor: 'pointer' }}
              >
                —
              </button>
            </div>
          )}

          {/* Table Card or Card View */}
          <div className="ot-table-wrapper">
            {viewMode === "kanban" ? (
              <div className="clp-kanban-board">
                {(() => {
                  const groups = filteredTypes.reduce((acc, item) => {
                    const label = item.created_at
                      ? new Date(item.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                      : "General";
                    if (!acc[label]) acc[label] = [];
                    acc[label].push(item);
                    return acc;
                  }, {});
                  const entries = Object.entries(groups);
                  if (entries.length === 0) {
                    return <div className="clp-kanban-empty" style={{ width: "100%" }}>No opportunity types found.</div>;
                  }
                  return entries.map(([colName, list]) => (
                    <div key={colName} className="clp-kanban-column">
                      <div className="clp-kanban-column-header">
                        <span>{colName}</span>
                        <span className="clp-kanban-count">{list.length}</span>
                      </div>
                      <div className="clp-kanban-cards">
                        {list.map((type) => (
                          <div
                            key={type.id}
                            className="clp-kanban-card"
                            onClick={() => navigate(`/opportunity-types/${type.id}`)}
                          >
                            <div className="clp-kanban-card-header">
                              <div className="clp-kanban-card-content">
                                <div className="clp-kanban-card-title">{type.name}</div>
                                <div className="clp-kanban-card-meta">{type.description || "No description"}</div>
                                <div className="clp-kanban-card-value">
                                  {type.created_at ? new Date(type.created_at).toLocaleDateString() : "—"}
                                </div>
                              </div>
                              <button
                                type="button"
                                className="ot-row-btn is-delete"
                                title="Delete"
                                onClick={(e) => handleDelete(type.id, e)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            ) : viewMode === "report" ? (
              <div className="clp-report-container">
                <div className="clp-report-toolbar">
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    Opportunity Types Report ({filteredTypes.length})
                  </span>
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    style={{ height: 32, padding: "0 12px", fontSize: 12 }}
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
                        <th>Name</th>
                        <th>Description</th>
                        <th>Created At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTypes.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="clp-kanban-empty">No opportunity types found.</td>
                        </tr>
                      ) : (
                        filteredTypes.map((type) => (
                          <tr key={type.id} onClick={() => navigate(`/opportunity-types/${type.id}`)}>
                            <td>#{type.id}</td>
                            <td style={{ fontWeight: 600 }}>{type.name}</td>
                            <td>{type.description || "—"}</td>
                            <td>{type.created_at ? new Date(type.created_at).toLocaleDateString() : "—"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : viewMode === "card" ? (
              <div className="ot-card-grid">
                {loading ? (
                  <div className="ot-table-card">
                    <div className="ot-loading-box">
                      <div className="ot-spinner" />
                      Loading opportunity types...
                    </div>
                  </div>
                ) : currentItems.length === 0 ? (
                  <div className="ot-table-card">
                    <div className="ot-empty-state">
                      No opportunity types found. Click "Add New Type" to create one.
                    </div>
                  </div>
                ) : (
                  currentItems.map((type) => (
                    <div
                      key={type.id}
                      className="ot-card-item"
                      onClick={() => navigate(`/opportunity-types/${type.id}`)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                        <div className="ot-type-identity" style={{ minWidth: 0 }}>
                          <div className="ot-type-badge clp-jl-avatar">OT</div>
                          <div className="ot-type-name clp-jl-name" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {type.name}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="ot-row-btn is-delete"
                          title="Delete"
                          onClick={(e) => handleDelete(type.id, e)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div style={{ fontSize: "12.5px", color: "var(--clp-text-secondary)", lineHeight: 1.45 }}>
                        {type.description || "—"}
                      </div>
                      <div style={{ fontSize: "11.5px", color: "var(--clp-text-muted)", fontWeight: 600 }}>
                        Created: {new Date(type.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="ot-table-card">
                {loading ? (
                  <div className="ot-loading-box">
                    <div className="ot-spinner" />
                    Loading opportunity types...
                  </div>
                ) : (
                  <>
                    <div className="ot-table-scroll">
                      <table className="ot-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Description</th>
                            <th>Created At</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentItems.map((type) => (
                            <tr key={type.id} onClick={() => navigate(`/opportunity-types/${type.id}`)}>
                              <td>
                                <div className="ot-type-identity">
                                  <div className="ot-type-badge clp-jl-avatar">OT</div>
                                  <div className="ot-type-name clp-jl-name">{type.name}</div>
                                </div>
                              </td>
                              <td>
                                <div className="ot-desc-text clp-jl-text">
                                  {type.description || '—'}
                                </div>
                              </td>
                              <td>
                                <span className="clp-jl-text">{new Date(type.created_at).toLocaleDateString()}</span>
                              </td>
                              <td>
                                <div className="ot-action-cell">
                                  <button
                                    type="button"
                                    className="ot-row-btn is-delete"
                                    title="Delete"
                                    onClick={(e) => handleDelete(type.id, e)}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {currentItems.length === 0 && (
                            <tr>
                              <td colSpan="4" className="ot-empty-state">
                                No opportunity types found. Click "Add New Type" to create one.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {filteredTypes.length > itemsPerPage && (
                      <div className="ot-pagination">
                        <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                        <span style={{ fontSize: '12px', color: 'var(--clp-text-secondary)', fontWeight: 600 }}>
                          Showing {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredTypes.length)} of {filteredTypes.length} records
                        </span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="button" className="ot-page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
                            Prev
                          </button>
                          <button type="button" className="ot-page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Customize Modal */}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Opportunity Type"
          onSave={() => oppTypeCustom?.refresh?.()}
        />
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <OpportunityTypeModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchOpportunityTypes();
          }}
        />
      )}

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Opportunity Type"
        data={filteredTypes}
        columns={[
          { key: "id", label: "ID" },
          { key: "name", label: "Name" },
          { key: "description", label: "Description" },
          { key: "created_at", label: "Created At" }
        ]}
        totalCount={types.length}
      />
    </>
  );
}



