import "../../styles/clp-theme.css";
import React, { useEffect, useState, useRef } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import { MoreVertical, Plus, Search, Settings, Trash2 } from "lucide-react";
import { confirmAction } from "../../utils/crmConfirm";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";

const css = `
  .lpt-shell {
    height: 100%;
    min-height: 0;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    display: flex;
    flex-direction: column;
    font-family: var(--clp-font-family);
    overflow: hidden;
    --lp-bg-card: var(--clp-card-bg);
    --lp-bg-subtle: var(--clp-card-subtle);
    --lp-border: var(--clp-border);
    --lp-border-subtle: var(--clp-border-subtle);
    --lp-text-primary: var(--clp-text-primary);
    --lp-text-secondary: var(--clp-text-secondary);
    --lp-text-muted: var(--clp-text-muted);
    --lp-primary: var(--clp-primary);
    --lp-primary-soft: var(--clp-primary-tint);
  }

  /* Page Header matching Journal Entries / Lead ListScreen */
  .lpt-topbar {
    padding: 18px 24px 12px;
    background: var(--clp-bg);
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 20;
    gap: 12px;
  }
  .lpt-topbar-left {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  h1.lpt-topbar-title,
  .lpt-topbar-title {
    font-family: 'Sora', sans-serif;
    font-size: 22px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.02em;
    line-height: 1.45;
    margin: 0 0 4px 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  [data-theme="dark"] h1.lpt-topbar-title,
  html[data-theme="dark"] h1.lpt-topbar-title,
  [data-theme="dark"] .lpt-topbar-title,
  html[data-theme="dark"] .lpt-topbar-title {
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    margin: 0;
  }
  .lpt-topbar-sub {
    font-family: 'Inter', sans-serif;
    font-size: 13.5px;
    color: #64748b;
    font-weight: 500;
    line-height: 1.45;
    margin: 0;
  }
  [data-theme="dark"] .lpt-topbar-sub,
  html[data-theme="dark"] .lpt-topbar-sub {
    font-size: 13px;
    color: #94a3b8;
  }
  .lpt-topbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .lpt-shell .clp-save-btn-compact .button-inner {
    height: 32px !important;
    padding: 0 13px !important;
  }
  .lpt-shell .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
  }

  .lpt-body {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }

  /* Main Area */
  .lpt-main {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 32px;
    background: var(--clp-bg);
    min-width: 0;
  }
  .lpt-main::-webkit-scrollbar { width: 6px; }
  .lpt-main::-webkit-scrollbar-thumb { background: var(--clp-border); border-radius: 10px; }

  .lpt-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    padding: 18px 20px;
    box-shadow: var(--clp-card-shadow);
    margin-bottom: 16px;
  }
  .lpt-card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .lpt-section-badge {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
    border: 1px solid var(--clp-primary-tint-hover);
    width: 24px;
    height: 24px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .lpt-card-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }

  .lpt-search-box {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
  }
  .lpt-search-wrap {
    position: relative;
    flex: 1;
    min-width: 0;
  }
  .lpt-search-input {
    height: 38px;
    padding: 0 38px 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 7px;
    font-size: 13px;
    font-family: var(--clp-font-family);
    color: var(--clp-text-primary);
    background: var(--clp-input-bg);
    outline: none;
    width: 100%;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .lpt-search-input:hover { border-color: var(--clp-input-hover); }
  .lpt-search-input:focus {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
  }
  .lpt-search-input::placeholder { color: var(--clp-text-muted); }
  .lpt-search-icon-svg {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--clp-text-muted);
    pointer-events: none;
    display: inline-flex;
  }

  .lpt-table-wrap {
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    overflow-x: auto;
    background: var(--clp-card-bg);
  }
  .lpt-table {
    min-width: 560px;
    width: 100%;
    border-collapse: collapse;
  }
  .lpt-table th {
    background: var(--clp-card-subtle);
    padding: 10px 14px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    border-bottom: 1px solid var(--clp-border);
    white-space: nowrap;
    text-align: left;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .lpt-table td {
    padding: 12px 14px;
    border-bottom: 1px solid var(--clp-border-subtle);
    vertical-align: middle;
    font-size: 13px;
    color: var(--clp-text-primary);
  }
  .lpt-table tbody tr:last-child td { border-bottom: none; }
  .lpt-table tbody tr {
    cursor: pointer;
    transition: background 0.15s;
  }
  .lpt-table tbody tr:hover { background: var(--clp-card-subtle); }

  .lpt-id {
    color: var(--clp-text-secondary);
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    font-weight: 600;
  }
  .lpt-name {
    font-weight: 600;
    color: var(--clp-text-primary);
  }
  .lpt-type {
    color: var(--clp-text-secondary);
  }
  .lpt-tasks-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 78px;
    gap: 6px;
    background: var(--clp-primary-tint);
    border: 1px solid var(--clp-primary-tint-hover);
    padding: 3px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-secondary);
  }
  .lpt-tasks-count span {
    color: var(--clp-primary);
    font-size: 13px;
    font-weight: 700;
  }

  .lpt-empty-state {
    padding: 52px 20px;
    text-align: center;
  }
  .lpt-empty-icon {
    font-size: 42px;
    margin-bottom: 12px;
    opacity: 0.45;
  }
  .lpt-empty-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--clp-text-primary);
    margin-bottom: 6px;
  }
  .lpt-empty-desc {
    font-size: 13px;
    color: var(--clp-text-muted);
    margin-bottom: 18px;
  }

  /* Footer */
  .lpt-footer {
    height: 48px;
    padding: 0 24px;
    border-top: 1px solid var(--clp-border);
    background: var(--clp-header-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .lpt-footer-hint {
    font-size: 12px;
    color: var(--clp-text-muted);
    font-weight: 500;
  }
  .lpt-footer-count {
    font-size: 12px;
    color: var(--clp-text-secondary);
    font-weight: 500;
  }
  .lpt-footer-count strong { color: var(--clp-text-primary); }

  /* ── VIEW DROPDOWN, CARD VIEW, KANBAN VIEW & REPORT VIEW ── */
  .lpt-shell .clp-view-dropdown {
    height: 32px;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    padding: 0 10px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
    cursor: pointer;
    outline: none;
    font-family: var(--clp-font-family);
    transition: border-color 0.15s, background 0.15s;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
  }
  .lpt-shell .clp-view-dropdown:hover {
    border-color: var(--clp-primary);
    background: var(--clp-card-subtle);
  }
  .lpt-shell .clp-view-dropdown option {
    background: var(--clp-card-bg);
    color: var(--clp-text-primary);
  }

  .lpt-shell .clp-jl-id-code {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: fit-content !important;
    max-width: fit-content !important;
    min-width: 0 !important;
    padding: 3px 10px !important;
    border-radius: 6px !important;
    background: var(--clp-btn-ghost-bg) !important;
    border: 1px solid var(--clp-border) !important;
    font-family: 'JetBrains Mono', monospace !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    line-height: 1.4 !important;
    color: var(--clp-text-secondary) !important;
    white-space: nowrap !important;
  }
  .lpt-shell .clp-jl-avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #fdf2f8;
    border: 1px solid #fbcfe8;
    color: #db2777;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    flex-shrink: 0;
    user-select: none;
  }
  [data-theme="dark"] .lpt-shell .clp-jl-avatar,
  html[data-theme="dark"] .lpt-shell .clp-jl-avatar {
    background: rgba(219, 39, 119, 0.16);
    border-color: rgba(244, 114, 182, 0.35);
    color: #f472b6;
  }

  .lpt-shell .clp-list-card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: 16px;
    padding: 4px 0 12px;
  }
  .lpt-shell .clp-list-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 12px;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  }
  .lpt-shell .clp-list-card:hover {
    border-color: var(--clp-primary);
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08);
    transform: translateY(-1px);
  }
  .lpt-shell .lpt-card-body-rows {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 2px 0;
  }
  .lpt-shell .lpt-card-detail-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12.5px;
    color: var(--clp-text-secondary);
  }
  .lpt-shell .lpt-card-detail-val {
    font-weight: 600;
    color: var(--clp-text-primary);
  }
  .lpt-shell .clp-list-card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }
  .lpt-shell .clp-list-card-avatar-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
  }
  .lpt-shell .clp-list-card-title {
    font-size: 14px;
    font-weight: 650;
    color: var(--clp-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lpt-shell .clp-list-card-subtitle {
    font-size: 12px;
    color: var(--clp-text-secondary);
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lpt-shell .clp-list-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 10px;
    border-top: 1px solid var(--clp-border-subtle);
    font-size: 12px;
    color: var(--clp-text-secondary);
  }
  .lpt-shell .clp-list-card-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    background: var(--clp-btn-ghost-bg);
    border: 1px solid var(--clp-border);
    border-radius: 5px;
    padding: 2px 8px;
  }

  .lpt-shell .clp-kanban-board {
    display: flex;
    gap: 14px;
    overflow-x: auto;
    padding: 4px 2px 12px;
    align-items: flex-start;
    min-height: 260px;
  }
  .lpt-shell .clp-kanban-column {
    flex: 0 0 280px;
    min-width: 280px;
    background: var(--clp-card-subtle);
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    max-height: 62vh;
  }
  .lpt-shell .clp-kanban-column-header {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    flex-shrink: 0;
  }
  .lpt-shell .clp-kanban-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 20px;
    padding: 0 6px;
    border-radius: 6px;
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
    font-size: 11px;
    font-weight: 700;
  }
  .lpt-shell .clp-kanban-cards {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .lpt-shell .clp-kanban-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    padding: 11px 12px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 6px;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .lpt-shell .clp-kanban-card:hover {
    border-color: var(--clp-primary);
    box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
  }
  .lpt-shell .clp-kanban-card-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--clp-text-primary);
  }
  .lpt-shell .clp-kanban-card-meta {
    font-size: 11.5px;
    color: var(--clp-text-muted);
    font-family: 'JetBrains Mono', monospace;
  }
  .lpt-shell .clp-kanban-card-value {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-primary);
    padding-top: 2px;
  }
  .lpt-shell .clp-kanban-empty {
    padding: 32px 16px;
    text-align: center;
    font-size: 13px;
    color: var(--clp-text-muted);
  }

  .lpt-shell .clp-report-container {
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    background: var(--clp-card-bg);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .lpt-shell .clp-report-toolbar {
    padding: 10px 14px;
    background: var(--clp-card-subtle);
    border-bottom: 1px solid var(--clp-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    color: var(--clp-text-primary);
  }
  .lpt-shell .clp-report-scroll {
    overflow-x: auto;
    width: 100%;
  }
  .lpt-shell .clp-report-table {
    width: 100%;
    min-width: 560px;
    border-collapse: collapse;
  }
  .lpt-shell .clp-report-table th {
    background: var(--clp-card-subtle);
    padding: 10px 14px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    border-bottom: 1px solid var(--clp-border);
    white-space: nowrap;
    text-align: left;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .lpt-shell .clp-report-table td {
    padding: 11px 14px;
    border-bottom: 1px solid var(--clp-border-subtle);
    vertical-align: middle;
    font-size: 13px;
    color: var(--clp-text-primary);
  }
  .lpt-shell .clp-report-table tbody tr:last-child td {
    border-bottom: none;
  }
  .lpt-shell .clp-report-table tbody tr {
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .lpt-shell .clp-report-table tbody tr:hover {
    background: var(--clp-card-subtle);
  }

  .lpt-delete-pill {
    height: 32px;
    padding: 0 14px;
    border-radius: 999px;
    border: 1px solid #dc2626;
    background: #ef4444;
    color: #ffffff;
    font-family: var(--clp-font-family);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    box-shadow: 0 2px 6px rgba(239, 68, 68, 0.25);
    transition: background 0.15s ease, transform 0.15s ease;
  }
  .lpt-delete-pill:hover {
    background: #dc2626;
    transform: translateY(-1px);
  }
  .lpt-checkbox {
    width: 15px;
    height: 15px;
    cursor: pointer;
    accent-color: var(--clp-primary, #2563eb);
  }
  .lpt-row-selected td {
    background: var(--clp-primary-tint, #eff6ff) !important;
  }
  .lpt-row-del-btn {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--clp-text-muted);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
  }
  .lpt-row-del-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
    border-color: rgba(239, 68, 68, 0.25);
  }

  @media (max-width: 1023px) {
    .lpt-topbar { padding: 0 16px; }
    .lpt-main { padding: 14px 16px 24px; overflow-y: visible; }
    .lpt-body { flex-direction: column; overflow-y: auto; }
  }

  @media (max-width: 1024px) {
    [data-theme="dark"] h1.lpt-topbar-title,
    html[data-theme="dark"] h1.lpt-topbar-title,
    [data-theme="dark"] .lpt-topbar-title,
    html[data-theme="dark"] .lpt-topbar-title { font-size: 20px; }
    [data-theme="dark"] .lpt-topbar-sub,
    html[data-theme="dark"] .lpt-topbar-sub { font-size: 12px; }
  }
  @media (max-width: 767px) {
    .lpt-main { padding: 12px; }
    .lpt-card { padding: 14px; }
    .lpt-search-box { flex-direction: column; align-items: stretch; }
    .lpt-footer { padding: 0 14px; }
  }
  @media (max-width: 599px) {
    h1.lpt-topbar-title,
    .lpt-topbar-title { font-size: 18px; }
    .lpt-topbar-sub { font-size: 11px; }
    [data-theme="dark"] h1.lpt-topbar-title,
    html[data-theme="dark"] h1.lpt-topbar-title,
    [data-theme="dark"] .lpt-topbar-title,
    html[data-theme="dark"] .lpt-topbar-title { font-size: 17px; }
    [data-theme="dark"] .lpt-topbar-sub,
    html[data-theme="dark"] .lpt-topbar-sub { font-size: 11px; }
  }
`;

const ListProjectTemplate = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [templates, setTemplates] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [viewMode, setViewMode] = useState("table");
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const moreMenuRef = useRef(null);
  const navigate = useNavigate();

  const templateCustom = useDocTypeCustomization("Project Template");

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const response = await fetch(`${API_BASE_URL}/project-templates/`, { headers });
        if (response.ok) {
          const data = await response.json();
          setTemplates(Array.isArray(data) ? data : data.items || []);
        }
      } catch (error) {
        console.error("Failed to fetch templates", error);
      }
    };
    fetchTemplates();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Filter templates based on search term
  const filteredTemplates = templates.filter(
    (template) =>
      (template.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (template.project_type &&
        template.project_type.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const kanbanColumns = filteredTemplates.reduce((acc, item) => {
    const group = (item.project_type || "").trim() || "General";
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});

  const paginatedTemplates = paginateItems(filteredTemplates, __pgPage, __pgSize);

  const handleDeleteTemplate = async (templateId) => {
    const confirmed = await confirmAction(
      "Are you sure you want to delete this Project Template?",
      { title: "Confirm Deletion", doctype: "ProjectTemplate", isDestructive: true }
    );
    if (!confirmed) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/project-templates/${templateId}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        setTemplates((prev) => prev.filter((t) => t.id !== templateId));
        setSelectedIds((prev) => prev.filter((id) => id !== templateId));
        window.alert("Project Template Deleted Successfully!", "ProjectTemplate");
      } else {
        const errData = await res.json().catch(() => ({}));
        window.alert(errData.detail || "Failed to delete template.", "ProjectTemplate");
      }
    } catch (err) {
      console.error("Delete failed:", err);
      window.alert("Failed to delete template.", "ProjectTemplate");
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    const confirmed = await confirmAction(
      `Are you sure you want to delete ${selectedIds.length} selected project template(s)?`,
      { title: "Confirm Deletion", doctype: "ProjectTemplate", isDestructive: true }
    );
    if (!confirmed) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      await Promise.all(
        selectedIds.map((tid) =>
          fetch(`${API_BASE_URL}/project-templates/${tid}`, {
            method: "DELETE",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          })
        )
      );
      setTemplates((prev) => prev.filter((t) => !selectedIds.includes(t.id)));
      setSelectedIds([]);
      window.alert("Selected Project Templates Deleted Successfully!", "ProjectTemplate");
    } catch (err) {
      console.error("Bulk delete failed:", err);
      window.alert("Failed to delete selected project templates.", "ProjectTemplate");
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="clp-page lpt-shell" data-native-customize-form="true" data-doctype="ProjectTemplate">
        {/* TOP BAR */}
        <div className="lpt-topbar">
          <div className="lpt-topbar-left">
            <h1 className="lpt-topbar-title">Project Templates</h1>
            <span className="lpt-topbar-sub">
              Manage and track your project templates
            </span>
          </div>

          <div className="lpt-topbar-right">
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

            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                aria-label="More options"
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>

              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  {viewMode === "report" && (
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

            {selectedIds.length > 0 && (
              <button
                type="button"
                className="lpt-delete-pill"
                onClick={handleDeleteSelected}
              >
                Delete ({selectedIds.length})
              </button>
            )}

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={() => navigate("/project-templates/new")}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Plus size={13} strokeWidth={2.5} />
                    Create New
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="lpt-body">
          {/* MAIN */}
          <main className="lpt-main">
            <div className="lpt-card">
              <div className="lpt-card-header">
                <div className="lpt-section-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ width: 13, height: 13 }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                  </svg>
                </div>
                <span className="lpt-card-title">All Templates</span>
              </div>

              {/* Search Box */}
              <div className="lpt-search-box">
                <div className="lpt-search-wrap">
                  <input
                    type="text"
                    className="lpt-search-input"
                    placeholder="Search templates by name or type..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      __setPgPage(1);
                    }}
                  />
                  <span className="lpt-search-icon-svg">
                    <Search size={15} />
                  </span>
                </div>
                {searchTerm && (
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    onClick={() => setSearchTerm("")}
                    style={{ height: 38, padding: "0 14px" }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* View Content */}
              {viewMode === "card" ? (
                <>
                  {filteredTemplates.length === 0 ? (
                    <div className="lpt-empty-state">
                      <div className="lpt-empty-icon">📦</div>
                      <div className="lpt-empty-title">
                        {searchTerm ? "No matching templates found" : "No templates created yet"}
                      </div>
                    </div>
                  ) : (
                    <div className="clp-list-card-grid">
                      {paginateItems(filteredTemplates, __pgPage, __pgSize).map((template) => (
                        <div
                          key={template.id}
                          className="clp-list-card"
                          onClick={() => navigate(`/project-templates/${template.id}`)}
                        >
                          <div className="clp-list-card-header">
                            <div className="clp-list-card-avatar-wrap">
                              <div className="clp-jl-avatar">
                                {String(template.name || "PT").trim().substring(0, 2).toUpperCase()}
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <div className="clp-list-card-title">{template.name}</div>
                                <div className="clp-list-card-subtitle">{template.project_type || "General"}</div>
                              </div>
                            </div>
                            <span className="lpt-tasks-count">
                              <span>{template.tasks?.length || 0}</span> task{template.tasks?.length !== 1 ? "s" : ""}
                            </span>
                          </div>
                          <div className="lpt-card-body-rows">
                            <div className="lpt-card-detail-row">
                              <span>Project Type:</span>
                              <span className="lpt-card-detail-val">{template.project_type || "General"}</span>
                            </div>
                          </div>
                          <div className="clp-list-card-footer">
                            <span className="clp-list-card-id">{template.id}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <PaginationBar
                    totalItems={(filteredTemplates || []).length}
                    currentPage={__pgPage}
                    pageSize={__pgSize}
                    onPageChange={__setPgPage}
                    onPageSizeChange={__setPgSize}
                  />
                </>
              ) : viewMode === "kanban" ? (
                <div className="clp-kanban-board">
                  {Object.keys(kanbanColumns).length === 0 ? (
                    <div className="clp-kanban-empty" style={{ width: "100%" }}>No project templates found.</div>
                  ) : (
                    Object.entries(kanbanColumns).map(([groupName, items]) => (
                      <div key={groupName} className="clp-kanban-column">
                        <div className="clp-kanban-column-header">
                          <span>{groupName}</span>
                          <span className="clp-kanban-count">{items.length}</span>
                        </div>
                        <div className="clp-kanban-cards">
                          {items.map((template) => (
                            <div
                              key={template.id}
                              className="clp-kanban-card"
                              onClick={() => navigate(`/project-templates/${template.id}`)}
                            >
                              <div className="clp-kanban-card-title">{template.name}</div>
                              <div className="clp-kanban-card-meta">ID {template.id}</div>
                              <div className="clp-kanban-card-value">
                                {template.tasks?.length || 0} task{template.tasks?.length !== 1 ? "s" : ""}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : viewMode === "report" ? (
                <div className="clp-report-container">
                  <div className="clp-report-toolbar">
                    <span style={{ fontSize: 13, fontWeight: 700 }}>
                      Project Templates Report ({filteredTemplates.length})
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
                          <th>Project Type</th>
                          <th>Tasks Count</th>
                          <th>Created At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTemplates.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="clp-kanban-empty">No project templates found.</td>
                          </tr>
                        ) : (
                          filteredTemplates.map((template) => (
                            <tr key={template.id} onClick={() => navigate(`/project-templates/${template.id}`)}>
                              <td><span className="lpt-id">{template.id}</span></td>
                              <td style={{ fontWeight: 600 }}>{template.name}</td>
                              <td>{template.project_type || "—"}</td>
                              <td>{template.tasks?.length || 0}</td>
                              <td>{template.created_at ? new Date(template.created_at).toLocaleDateString() : "—"}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <>
                  <div className="lpt-table-wrap">
                    <table className="lpt-table">
                      <thead>
                        <tr>
                          <th style={{ width: 44, textAlign: "center" }}>
                            <input
                              type="checkbox"
                              className="lpt-checkbox"
                              checked={
                                paginatedTemplates.length > 0 &&
                                paginatedTemplates.every((t) => selectedIds.includes(t.id))
                              }
                              onChange={(e) => {
                                if (e.target.checked) {
                                  const pageIds = paginatedTemplates.map((t) => t.id);
                                  setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
                                } else {
                                  const pageIds = new Set(paginatedTemplates.map((t) => t.id));
                                  setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
                                }
                              }}
                              aria-label="Select all templates"
                            />
                          </th>
                          <th style={{ width: "10%" }}>ID</th>
                          <th style={{ width: "33%" }}>Name</th>
                          <th style={{ width: "28%" }}>Project Type</th>
                          <th style={{ width: "18%", textAlign: "center" }}>Tasks Count</th>
                          <th style={{ width: 80, textAlign: "center" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedTemplates.map((template) => {
                          const isSelected = selectedIds.includes(template.id);
                          return (
                          <tr
                            key={template.id}
                            className={isSelected ? "lpt-row-selected" : ""}
                            onClick={() => navigate(`/project-templates/${template.id}`)}
                          >
                            <td
                              style={{ textAlign: "center" }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                className="lpt-checkbox"
                                checked={isSelected}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedIds((prev) => [...prev, template.id]);
                                  } else {
                                    setSelectedIds((prev) => prev.filter((id) => id !== template.id));
                                  }
                                }}
                                aria-label={`Select ${template.name}`}
                              />
                            </td>
                            <td>
                              <span className="lpt-id clp-jl-id-code">{template.id}</span>
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div className="clp-jl-avatar">
                                  {String(template.name || "PT").trim().substring(0, 2).toUpperCase()}
                                </div>
                                <span className="lpt-name clp-jl-name">{template.name}</span>
                              </div>
                            </td>
                            <td>
                              <span className="lpt-type clp-jl-text">{template.project_type || "—"}</span>
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <span className="lpt-tasks-count">
                                <span>{template.tasks?.length || 0}</span> task
                                {template.tasks?.length !== 1 ? "s" : ""}
                              </span>
                            </td>
                            <td
                              style={{ textAlign: "center" }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="lpt-row-del-btn"
                                title="Delete Template"
                                aria-label={`Delete ${template.name}`}
                                onClick={() => handleDeleteTemplate(template.id)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                          );
                        })}
                        {filteredTemplates.length === 0 && (
                          <tr>
                            <td colSpan="6">
                              <div className="lpt-empty-state">
                                <div className="lpt-empty-icon">📦</div>
                                <div className="lpt-empty-title">
                                  {searchTerm ? "No matching templates found" : "No templates created yet"}
                                </div>
                                <div className="lpt-empty-desc">
                                  {searchTerm
                                    ? `Try adjusting your search for "${searchTerm}"`
                                    : "Create your first project template to get started"}
                                </div>
                                {!searchTerm && (
                                  <div style={{ display: "flex", justifyContent: "center" }}>
                                    <button
                                      type="button"
                                      className="primary-btn-3d clp-save-btn-compact"
                                      onClick={() => navigate("/project-templates/new")}
                                    >
                                      <div className="button-outer">
                                        <div className="button-inner">
                                          <span>
                                            <Plus size={13} strokeWidth={2.5} />
                                            Create Template
                                          </span>
                                        </div>
                                      </div>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <PaginationBar
                    totalItems={(filteredTemplates || []).length}
                    currentPage={__pgPage}
                    pageSize={__pgSize}
                    onPageChange={__setPgPage}
                    onPageSizeChange={__setPgSize}
                  />
                </>
              )}
            </div>
          </main>
        </div>

        {/* FOOTER */}
        <div className="lpt-footer">
          <span className="lpt-footer-hint">Click any template to view details</span>
          <span className="lpt-footer-count">
            Showing <strong>{filteredTemplates.length}</strong> of{" "}
            <strong>{templates.length}</strong> templates
          </span>
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Project Template"
        docType="Project Template"
        onSave={() => templateCustom?.refresh?.()}
        onSaveCustomization={() => templateCustom?.refresh?.()}
      />

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Project Template"
        data={filteredTemplates}
        columns={[
          { key: "id", label: "ID" },
          { key: "name", label: "Name" },
          { key: "project_type", label: "Project Type" },
          { key: "created_at", label: "Created At" }
        ]}
        totalCount={templates.length}
      />
    </>
  );
};

export default ListProjectTemplate;
