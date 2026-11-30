import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Map,
  Trash2,
  MapPin,
  RefreshCw,
  Globe,
  Edit3,
  X
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import StateCreatePage from "./StateCreatePage";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&display=swap');

  /* --- KyleCRM Dark Theme Default --- */
  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    background: #0b0e17;
    color: #f8fafc;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }

  /* Main Layout */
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

  /* Page Header */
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
    gap: 8px;
    align-items: center;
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

  .primary-btn-3d::after {
    content: "";
    position: absolute;
    z-index: 0;
    width: calc(100% + 0.3em);
    height: calc(100% + 0.3em);
    top: -0.15em;
    left: -0.15em;
    border-radius: inherit;
    background: linear-gradient(
      -135deg,
      rgba(5, 5, 5, 0.5),
      transparent 20%,
      transparent 100%
    );
    filter: blur(0.0125em);
    opacity: 0.15;
    mix-blend-mode: multiply;
  }

  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    will-change: box-shadow;
    box-shadow:
      0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7),
      0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35),
      0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18);
  }

  .primary-btn-3d:hover .button-outer {
    box-shadow:
      0 0 0 0 rgba(5, 5, 5, 1),
      0 0 0 0 rgba(5, 5, 5, 0.5),
      0 0 0 0 rgba(5, 5, 5, 0.25);
  }

  .primary-btn-3d .button-inner {
    --inset: 0.035em;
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
    background-image: linear-gradient(
      135deg,
      #1e293b,
      #0f172a
    ) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    box-shadow:
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
      0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
      0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1),
      -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5) !important;
    transition:
      box-shadow 300ms ease,
      clip-path 250ms ease,
      background-image 250ms ease,
      transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
  }

  .primary-btn-3d:hover .button-inner {
    clip-path: inset(
      clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
        clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px
    );
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.01em;
    font-weight: 700;
    font-size: 11.5px !important;
    color: #ffffff !important;
    display: flex;
    align-items: center;
    gap: 5px !important;
    white-space: nowrap !important;
    word-break: keep-all !important;
    flex-shrink: 0 !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
    user-select: none;
  }

  .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }

  .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }

  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.25) !important;
    box-shadow:
      -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2),
      0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer {
    box-shadow:
      0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25),
      0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
  }

  html[data-theme="light"] .primary-btn-3d:hover .button-outer,
  [data-theme="light"] .primary-btn-3d:hover .button-outer {
    box-shadow:
      0 0 0 0 rgba(30, 58, 138, 0.35),
      0 0 0 0 rgba(30, 58, 138, 0.25),
      0 0 0 0 rgba(37, 99, 235, 0.15) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner {
    height: 30px !important;
    min-height: 30px !important;
    padding: 0 13px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 1px 4px rgba(37, 99, 235, 0.22),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span {
    font-size: 11.5px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
    font-weight: 700 !important;
  }

  /* Filter Bar Container */
  .filter-bar {
    background: #151d27;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    min-height: 52px;
    box-sizing: border-box;
    flex-shrink: 0;
  }

  [data-theme="light"] .filter-bar,
  html[data-theme="light"] .filter-bar {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
  }

  .filter-group-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    flex: 1;
    min-width: 0;
  }

  .filter-group-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .filter-input {
    height: 36px;
    border: 1px solid #263044;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    background: #0b0e17;
    color: #f8fafc;
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    padding: 0 12px;
  }
  .filter-input::placeholder { color: #64748b; }
  .filter-input:focus, .filter-input:focus-visible {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
    outline: none;
  }

  .filter-dropdown-select {
    height: 36px;
    border: 1px solid #263044;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    background: #0b0e17;
    color: #f8fafc;
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    padding: 0 12px;
    min-width: 160px;
    cursor: pointer;
  }
  .filter-dropdown-select:focus {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
    outline: none;
  }
  .filter-dropdown-select option {
    background: #131827;
    color: #ffffff;
  }

  /* Search Input Wrapper */
  .search-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 200px;
    max-width: 360px;
  }
  .search-input-wrapper .search-icon {
    position: absolute;
    left: 12px;
    color: #64748b;
    pointer-events: none;
  }
  .search-input-wrapper .filter-input.search-input {
    width: 100%;
    padding-left: 34px;
    padding-right: 28px;
  }
  .search-clear-btn {
    position: absolute;
    right: 8px;
    background: transparent;
    border: none;
    color: #94a3b8;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    border-radius: 4px;
  }
  .search-clear-btn:hover {
    color: #ffffff;
    background: rgba(255, 255, 255, 0.1);
  }

  /* Light mode filter bar styling */
  [data-theme="light"] .filter-input,
  html[data-theme="light"] .filter-input,
  [data-theme="light"] .filter-dropdown-select,
  html[data-theme="light"] .filter-dropdown-select {
    background: #ffffff;
    color: #0f172a;
    border-color: #cbd5e1;
  }
  [data-theme="light"] .filter-dropdown-select option,
  html[data-theme="light"] .filter-dropdown-select option {
    background: #ffffff;
    color: #0f172a;
  }
  [data-theme="light"] .search-clear-btn:hover,
  html[data-theme="light"] .search-clear-btn:hover {
    color: #0f172a;
    background: #e2e8f0;
  }

  /* Table Container */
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
  [data-theme="light"] .table-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(15, 14, 30, 0.03);
  }

  .table-scroll-container {
    overflow-y: auto;
    overflow-x: auto;
    flex: 1;
    min-height: 0;
    position: relative;
    display: flex;
    flex-direction: column;
  }
  .table-scroll-container::-webkit-scrollbar { width: 6px; height: 6px; }
  .table-scroll-container::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 3px; }

  /* Data Table */
  .data-table {
    width: 100%;
    min-width: 600px;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
    table-layout: fixed;
  }

  .data-table thead {
    background: #0f1422;
    border-bottom: 1px solid #1e2638;
    height: 44px;
    position: sticky;
    top: 0;
    z-index: 10;
  }
  [data-theme="light"] .data-table thead {
    background: #f8fafc;
    border-bottom-color: #e2e8f0;
  }

  .data-table th {
    position: sticky;
    top: 0;
    background: #0f1422;
    z-index: 10;
    padding: 10px 18px;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [data-theme="light"] .data-table th {
    background: #f8fafc;
    color: #64748b;
  }

  .data-table th.col-jurisdiction,
  .data-table td.col-jurisdiction {
    width: 38% !important;
    text-align: left !important;
    padding: 10px 18px !important;
  }

  .data-table th.col-country,
  .data-table td.col-country {
    width: 24% !important;
    text-align: center !important;
    padding: 10px 10px !important;
  }

  .data-table th.col-spacer,
  .data-table td.col-spacer {
    padding: 0 !important;
  }

  .data-table th.col-actions,
  .data-table td.col-actions {
    width: 90px !important;
    min-width: 90px !important;
    text-align: center !important;
    padding: 0 14px !important;
  }

  .data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: all 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 52px;
  }
  [data-theme="light"] .data-table tbody tr {
    background: #ffffff;
    border-bottom-color: #f1f5f9;
  }
  .data-table tbody tr:hover { background: #171e30; }
  [data-theme="light"] .data-table tbody tr:hover { background: #f8fafc; }

  .data-table td {
    padding: 10px 18px;
    font-size: 13px;
    color: #e2e8f0;
    vertical-align: middle;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [data-theme="light"] .data-table td {
    color: #334155;
  }

  .item-name-cell {
    font-weight: 600;
    color: #f8fafc;
  }
  [data-theme="light"] .item-name-cell {
    color: #0f172a;
  }

  .state-icon-box {
    width: 32px;
    height: 32px;
    background: rgba(217, 70, 239, 0.12);
    color: #d946ef;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(217, 70, 239, 0.25);
    flex-shrink: 0;
  }
  html[data-theme="light"] .state-icon-box,
  [data-theme="light"] .state-icon-box {
    background: rgba(37, 99, 235, 0.1);
    color: #2563eb;
    border-color: rgba(37, 99, 235, 0.2);
  }

  /* Status Badges */
  .status-badge {
    width: 88px !important;
    min-width: 88px !important;
    max-width: 88px !important;
    height: 24px !important;
    min-height: 24px !important;
    max-height: 24px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 0 8px !important;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap !important;
    box-sizing: border-box !important;
    text-align: center;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }
  .status-template {
    background: rgba(245, 158, 11, 0.15);
    color: #f59e0b;
    border: 1px solid rgba(245, 158, 11, 0.3);
  }
  [data-theme="light"] .status-template,
  html[data-theme="light"] .status-template {
    background: #fffbeb;
    color: #d97706;
    border: 1px solid #fde68a;
  }

  /* Actions */
  .action-cell {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    justify-content: center;
  }
  .action-btn {
    padding: 6px;
    border: none;
    background: transparent;
    cursor: pointer;
    color: #94a3b8;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }
  .action-btn:hover {
    background: #1e293b;
    color: #ffffff;
  }
  .action-btn-delete:hover {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
  }
  [data-theme="light"] .action-btn:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
  [data-theme="light"] .action-btn-delete:hover {
    background: #fee2e2;
    color: #dc2626;
  }

  /* Loaders & Empty State */
  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 250px;
  }
  .spinner {
    border: 3px solid #1e2638;
    border-top: 3px solid #d946ef;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    animation: spin 1s linear infinite;
  }
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  [data-theme="light"] .spinner {
    border-color: #e2e8f0;
    border-top-color: #d946ef;
  }

  .empty-state {
    padding: 60px 20px;
    text-align: center;
    color: #64748b;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .empty-icon {
    width: 48px;
    height: 48px;
    color: #334155;
    margin-bottom: 4px;
  }
  [data-theme="light"] .empty-icon { color: #94a3b8; }
  .empty-title {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
  }
  [data-theme="light"] .empty-title { color: #0f172a; }
  .empty-subtitle {
    font-size: 12.5px;
    color: #64748b;
  }

  /* Pagination */
  .pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    border-top: 1px solid #1e2638;
    background: #0f1422;
    font-size: 12px;
    color: #94a3b8;
  }
  [data-theme="light"] .pagination {
    background: #ffffff;
    border-top-color: #e2e8f0;
    color: #64748b;
  }

  .page-btn {
    padding: 5px 12px;
    border: 1px solid #263044;
    background: #131827;
    border-radius: 6px;
    color: #94a3b8;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    transition: all 0.2s;
  }
  .page-btn:hover:not(:disabled) {
    background: #1e293b;
    color: #ffffff;
    border-color: #d946ef;
  }
  [data-theme="light"] .page-btn {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #334155;
  }
  [data-theme="light"] .page-btn:hover:not(:disabled) {
    background: #f8fafc;
    color: #0f172a;
    border-color: #d946ef;
  }
  .page-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  @media (max-width: 900px) {
    .main-content { padding: 14px; gap: 10px; }
    .page-action-bar { flex-direction: column; align-items: flex-start; gap: 10px; }
    .action-group { width: 100%; justify-content: space-between; }
    .filter-bar { flex-direction: column; align-items: stretch; }
    .filter-group-left, .filter-group-right { width: 100%; flex-wrap: wrap; }
    .search-input-wrapper { min-width: 100%; max-width: 100%; }
    .filter-dropdown-select { width: 100%; }
  }
`;

export default function StatesList() {
  const navigate = useNavigate();
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);

  useEffect(() => {
    fetchCountries();
    fetchAllStates();
  }, []);

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setCountries(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchAllStates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const countriesRes = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (countriesRes.ok) {
        const countriesList = await countriesRes.json();
        const allStates = [];
        for (const country of countriesList) {
          const statesRes = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(country.country_name)}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (statesRes.ok) {
            const data = await statesRes.json();
            allStates.push(...data.map(s => ({ ...s, country_name: country.country_name })));
          }
        }
        setStates(allStates);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this state?")) return;
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/states/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchAllStates();
    } catch (err) { console.error(err); }
  };

  const filteredStates = states.filter(state => {
    const matchesSearch =
      state.state_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      state.country_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = selectedCountry === "All" || state.country_name === selectedCountry;
    return matchesSearch && matchesCountry;
  });

  const totalPages = Math.ceil(filteredStates.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredStates.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="app-container">
      <style>{css}</style>
      <div className="main-content">
        {/* Header Action Bar */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">States</h1>
            <span className="page-subtitle">Configure sub-national administrative divisions and jurisdictions</span>
          </div>
          <div className="action-group">
            <button className="icon-btn" onClick={fetchAllStates} title="Refresh">
              <RefreshCw size={14} />
            </button>
            <button
              className="primary-btn-3d"
              onClick={() => {
                setIsEditing(false);
                setEditData(null);
                setShowCreateModal(true);
              }}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Plus size={13} strokeWidth={3} /> Add State
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-group-left">
            <div className="search-input-wrapper">
              <Search className="search-icon" size={14} />
              <input
                type="text"
                className="filter-input search-input"
                placeholder="Search jurisdiction or country..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
              {searchTerm && (
                <button
                  className="search-clear-btn"
                  onClick={() => {
                    setSearchTerm("");
                    setCurrentPage(1);
                  }}
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <select
              className="filter-dropdown-select"
              value={selectedCountry}
              onChange={(e) => {
                setSelectedCountry(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Countries</option>
              {countries.map((c) => (
                <option key={c.id} value={c.country_name}>
                  {c.country_name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group-right">
            <span style={{ fontSize: "12px", color: "var(--text-muted, #94a3b8)", fontWeight: 600 }}>
              {filteredStates.length} {filteredStates.length === 1 ? "State" : "States"}
            </span>
          </div>
        </div>

        {/* Table & Content Area */}
        {loading ? (
          <div className="table-wrapper">
            <div className="table-card">
              <div className="loading-container">
                <div className="spinner" />
              </div>
            </div>
          </div>
        ) : (
          <div className="table-wrapper">
            <div className="table-card">
              <div className="table-scroll-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="col-jurisdiction">Jurisdiction</th>
                      <th className="col-country">Country</th>
                      <th className="col-spacer"></th>
                      <th className="col-actions">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentItems.map((state) => (
                      <tr
                        key={state.id}
                        onClick={() => navigate(`/states/${state.id}`)}
                      >
                        <td className="col-jurisdiction">
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <div className="state-icon-box">
                              <MapPin size={15} />
                            </div>
                            <span className="item-name-cell">{state.state_name}</span>
                          </div>
                        </td>
                        <td className="col-country">
                          <span
                            className="status-badge status-template"
                            title={state.country_name || ""}
                            style={{
                              textTransform: "none",
                              fontWeight: 600,
                              fontSize: "11px",
                              gap: "5px",
                              width: "88px",
                              minWidth: "88px",
                              maxWidth: "88px",
                              boxSizing: "border-box",
                              display: "inline-flex",
                              margin: "0 auto"
                            }}
                          >
                            <Globe size={12} style={{ flexShrink: 0 }} />
                            <span
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                minWidth: 0,
                                textAlign: "center"
                              }}
                            >
                              {state.country_name}
                            </span>
                          </span>
                        </td>
                        <td className="col-spacer"></td>
                        <td
                          className="col-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="action-cell">
                            <button
                              className="action-btn action-btn-delete"
                              title="Delete State"
                              onClick={(e) => handleDelete(state.id, e)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredStates.length === 0 && (
                  <div className="empty-state">
                    <Map className="empty-icon" />
                    <div className="empty-title">No states found</div>
                    <div className="empty-subtitle">Try adjusting your filters or search keywords</div>
                  </div>
                )}
              </div>

              {/* Pagination */}
              {filteredStates.length > itemsPerPage && (
                <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                  <span>
                    Showing {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredStates.length)} of {filteredStates.length} states
                  </span>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      className="page-btn"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                    >
                      Prev
                    </button>
                    <button
                      className="page-btn"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => p + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Create / Edit Modal */}
        {showCreateModal && (
          <StateCreatePage
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            isEditing={isEditing}
            initialData={editData}
            onSuccess={() => {
              setShowCreateModal(false);
              fetchAllStates();
            }}
          />
        )}
      </div>
    </div>
  );
}


