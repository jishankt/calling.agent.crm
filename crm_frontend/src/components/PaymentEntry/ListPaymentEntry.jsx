import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import {
  Plus,
  Trash2,
  RefreshCw,
  Search,
  X,
  CreditCard,
  AlertCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const listCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&display=swap');

  /* Full Page & App Container */
  .pe-list-page {
    display: flex;
    flex-direction: column;
    min-height: calc(100vh - 72px);
    height: 100%;
    width: 100%;
    background: #0b0e17;
    color: #f8fafc;
    overflow-x: hidden;
    font-family: 'Inter', sans-serif;
    padding: 24px 32px;
    box-sizing: border-box;
    gap: 16px;
  }

  html[data-theme="light"] .pe-list-page,
  [data-theme="light"] .pe-list-page {
    background: #f4f5fa;
    color: #0f172a;
  }

  /* Page Header / Action Bar */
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
    gap: 3px;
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
    margin: 0;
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
    width: 32px;
    height: 32px;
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

  /* Bulk Delete Button */
  .bulk-delete-btn {
    background-color: #ef4444;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 0 14px;
    height: 32px;
    font-weight: 600;
    font-size: 12px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    white-space: nowrap;
    box-sizing: border-box;
    gap: 6px;
  }
  .bulk-delete-btn:hover {
    background-color: #dc2626;
    transform: translateY(-1px);
  }

  /* Custom Checkbox */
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
    border-color: #2563eb;
    background-color: #1e2638;
  }
  .row-checkbox:checked {
    background-color: #2563eb;
    border-color: #2563eb;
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
  .row-checkbox:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.25);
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
    padding: 0 14px !important;
    height: 32px !important;
    min-height: 32px !important;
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
    font-size: 12px !important;
    color: #ffffff !important;
    display: flex;
    align-items: center;
    gap: 6px !important;
    white-space: nowrap !important;
    word-break: keep-all !important;
    flex-shrink: 0 !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
    user-select: none;
  }

  .primary-btn-3d:hover .button-inner span {
    transform: scale(0.98);
  }

  .primary-btn-3d:active .button-inner {
    transform: scale(0.98);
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
    height: 32px !important;
    min-height: 32px !important;
    padding: 0 14px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 1px 4px rgba(37, 99, 235, 0.22),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span {
    font-size: 12px !important;
    gap: 6px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
    font-weight: 700 !important;
  }

  /* Filter Bar */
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
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
    min-width: 0;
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
  .filter-input:focus {
    border-color: #2563eb !important;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2) !important;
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
    min-width: 140px;
    cursor: pointer;
  }
  .filter-dropdown-select:focus {
    border-color: #2563eb !important;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2) !important;
  }
  .filter-dropdown-select option {
    background: #131827;
    color: #ffffff;
  }

  .search-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 200px;
    max-width: 380px;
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

  /* Table Card & Scroll Container */
  .table-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 14px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.25);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 400px;
  }
  [data-theme="light"] .table-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(15, 14, 30, 0.03);
  }

  .table-scroll-container {
    overflow-x: auto;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
  }
  .table-scroll-container::-webkit-scrollbar { width: 6px; height: 6px; }
  .table-scroll-container::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 3px; }

  /* Data Table */
  .data-table {
    width: 100%;
    min-width: 900px;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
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
    padding: 10px 16px;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    user-select: none;
  }
  [data-theme="light"] .data-table th {
    color: #64748b;
  }

  .data-table th.col-checkbox,
  .data-table td.col-checkbox {
    width: 44px !important;
    text-align: center !important;
    padding: 0 12px !important;
  }

  .data-table th.col-actions,
  .data-table td.col-actions {
    width: 80px !important;
    text-align: center !important;
    padding: 0 12px !important;
  }

  .data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: background 0.15s ease;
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

  .data-table tbody tr.selected-row {
    background: #172554;
  }
  [data-theme="light"] .data-table tbody tr.selected-row {
    background: #eff6ff;
  }

  .data-table td {
    padding: 12px 16px;
    font-size: 13px;
    color: #e2e8f0;
    vertical-align: middle;
  }
  [data-theme="light"] .data-table td {
    color: #334155;
  }

  .series-cell {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 600;
    color: #38bdf8;
  }
  [data-theme="light"] .series-cell {
    color: #0284c7;
  }

  .series-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 136px;
    padding: 4px 8px;
    border-radius: 6px;
    border: 1px solid rgba(56, 189, 248, 0.3);
    background: rgba(56, 189, 248, 0.12);
    color: #38bdf8;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
  }
  [data-theme="light"] .series-badge {
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    color: #0284c7;
  }

  .party-cell {
    font-weight: 600;
    color: #f8fafc;
  }
  [data-theme="light"] .party-cell {
    color: #0f172a;
  }

  /* Status Badges */
  .status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    width: 112px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.02em;
    white-space: nowrap;
    text-transform: capitalize;
  }
  .status-draft {
    background: rgba(148, 163, 184, 0.15);
    color: #94a3b8;
    border: 1px solid rgba(148, 163, 184, 0.3);
  }
  .status-submitted {
    background: rgba(34, 197, 94, 0.15);
    color: #4ade80;
    border: 1px solid rgba(34, 197, 94, 0.3);
  }
  .status-cancelled {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.3);
  }

  [data-theme="light"] .status-draft {
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #cbd5e1;
  }
  [data-theme="light"] .status-submitted {
    background: #dcfce7;
    color: #15803d;
    border: 1px solid #86efac;
  }
  [data-theme="light"] .status-cancelled {
    background: #fee2e2;
    color: #b91c1c;
    border: 1px solid #fca5a5;
  }

  .type-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    width: 112px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid rgba(148, 163, 184, 0.25);
    background: rgba(148, 163, 184, 0.12);
    font-weight: 700;
    font-size: 11px;
  }
  [data-theme="light"] .type-badge {
    border: 1px solid #cbd5e1;
    background: #f8fafc;
  }
  .type-receive { color: #34d399; }
  .type-pay { color: #f87171; }
  .type-internal { color: #60a5fa; }

  [data-theme="light"] .type-receive { color: #059669; }
  [data-theme="light"] .type-pay { color: #dc2626; }
  [data-theme="light"] .type-internal { color: #2563eb; }

  /* Action Buttons */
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

  .empty-state {
    padding: 80px 20px;
    text-align: center;
    color: #94a3b8;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .empty-state p {
    font-size: 14px;
    margin: 0;
  }
`;

const ListPaymentEntry = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const purchaseInvoiceParam = searchParams.get("purchase_invoice_id") || "";
  const customerIdFilter = searchParams.get("customer_id");
  const customerNameFilter = (searchParams.get("customer_name") || "").trim().toLowerCase();
  const salesOrderIdFilter = searchParams.get("sales_order_id");
  const salesOrderPkFilter = searchParams.get("sales_order_pk");
  const salesInvoiceIdFilter = searchParams.get("sales_invoice_id");
  const salesInvoicePkFilter = searchParams.get("sales_invoice_pk");
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEntries, setSelectedEntries] = useState([]);
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` })
      };

      const response = await fetch(`${API_BASE_URL}/payment-entries/?limit=1000`, {
        method: "GET",
        headers: headers
      });

      if (response.ok) {
        const data = await response.json();
        setEntries([...data].sort((a, b) => b.id - a.id));
      } else {
        setError("Failed to fetch payment entries from server.");
      }
    } catch (err) {
      setError("Network error. Please check if backend is running.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredEntries = useMemo(() => {
    let linkedPaymentIdSet = null;
    if (purchaseInvoiceParam) {
      const ids = [];
      if (Array.isArray(location.state?.linkedPaymentEntryIds)) {
        location.state.linkedPaymentEntryIds.forEach(peId => ids.push(String(peId)));
      }
      const keyIds = Array.from(new Set([location.state?.purchaseInvoiceId, purchaseInvoiceParam].filter(Boolean)));
      keyIds.forEach(k => {
        try {
          const stored = JSON.parse(localStorage.getItem(`pi_linked_payments_${k}`) || "[]");
          if (Array.isArray(stored)) stored.forEach(peId => ids.push(String(peId)));
        } catch (e) { }
      });
      linkedPaymentIdSet = new Set(ids);
    }

    return entries.filter(entry => {
      if (purchaseInvoiceParam) {
        const matchesIdSet = linkedPaymentIdSet && linkedPaymentIdSet.has(String(entry.id));
        const matchesPI = Boolean(
          entry.purchase_invoice_id &&
          (String(entry.purchase_invoice_id) === purchaseInvoiceParam ||
            (location.state?.purchaseInvoiceId && String(entry.purchase_invoice_id) === String(location.state.purchaseInvoiceId)))
        );
        const matchesRef = Boolean(
          Array.isArray(entry.references) &&
          entry.references.some(r =>
            r &&
            String(r.reference_doctype || "").toLowerCase() === "purchase invoice" &&
            (String(r.reference_name || "") === purchaseInvoiceParam ||
              (location.state?.purchaseInvoiceId && String(r.reference_name || "") === String(location.state.purchaseInvoiceId)))
          )
        );
        if (!matchesIdSet && !matchesPI && !matchesRef) return false;
      }

      const series = (entry.series || `PE-${entry.id}`).toLowerCase();
      const party = (entry.party_name || entry.party || entry.party_type || "").toLowerCase();
      const mode = (entry.mode_of_payment || "").toLowerCase();
      const type = (entry.payment_type || "").toLowerCase();
      const search = searchTerm.toLowerCase();

      const matchesSearch = !searchTerm || series.includes(search) || party.includes(search) || mode.includes(search) || type.includes(search);

      const status = entry.docstatus || "Draft";
      const matchesStatus = statusFilter === "All" || status.toLowerCase() === statusFilter.toLowerCase();
      const matchesCustomer = (!customerIdFilter && !customerNameFilter) ||
        (customerIdFilter && (String(entry.customer_id || "") === String(customerIdFilter) || String(entry.party_id || "") === String(customerIdFilter))) ||
        (customerNameFilter && (
          (entry.party_name || "").trim().toLowerCase() === customerNameFilter ||
          (entry.party || "").trim().toLowerCase() === customerNameFilter ||
          (entry.customer_name || "").trim().toLowerCase() === customerNameFilter
        ));

      const cf = entry.custom_fields || {};
      const peSoCandidates = [entry.sales_order_id, cf.sales_order_id, cf.sales_order_pk, cf.sales_order_series].filter(Boolean).map(String);
      const matchesSalesOrder = (!salesOrderIdFilter && !salesOrderPkFilter) ||
        (salesOrderIdFilter && peSoCandidates.includes(String(salesOrderIdFilter))) ||
        (salesOrderPkFilter && peSoCandidates.includes(String(salesOrderPkFilter))) ||
        (Array.isArray(entry.references) && entry.references.some(r =>
          (salesOrderIdFilter && String(r.reference_name || "") === String(salesOrderIdFilter)) ||
          (salesOrderPkFilter && String(r.reference_name || "") === String(salesOrderPkFilter))
        ));

      const peSiCandidates = [entry.sales_invoice_id, cf.sales_invoice_id, cf.sales_invoice_pk, cf.sales_invoice_series].filter(Boolean).map(String);
      const matchesSalesInvoice = (!salesInvoiceIdFilter && !salesInvoicePkFilter) ||
        (salesInvoiceIdFilter && peSiCandidates.includes(String(salesInvoiceIdFilter))) ||
        (salesInvoicePkFilter && peSiCandidates.includes(String(salesInvoicePkFilter))) ||
        (Array.isArray(entry.references) && entry.references.some(r =>
          (salesInvoiceIdFilter && String(r.reference_name || "") === String(salesInvoiceIdFilter)) ||
          (salesInvoicePkFilter && String(r.reference_name || "") === String(salesInvoicePkFilter))
        ));

      return matchesSearch && matchesStatus && matchesCustomer && matchesSalesOrder && matchesSalesInvoice;
    });
  }, [entries, searchTerm, statusFilter, purchaseInvoiceParam, location.state, customerIdFilter, customerNameFilter, salesOrderIdFilter, salesOrderPkFilter, salesInvoiceIdFilter, salesInvoicePkFilter]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedEntries(filteredEntries.map((o) => o.id));
    } else {
      setSelectedEntries([]);
    }
  };

  const handleSelectEntry = (entryId, e) => {
    e.stopPropagation();
    setSelectedEntries((prev) =>
      prev.includes(entryId)
        ? prev.filter((id) => id !== entryId)
        : [...prev, entryId]
    );
  };

  const deleteEntry = async (e, id, docStatus) => {
    e.stopPropagation();
    if (docStatus === "Submitted") {
      alert("Cannot delete a submitted document. Please cancel it first before deleting.");
      return;
    }
    if (!window.confirm("Are you sure you want to delete this payment entry?")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/payment-entries/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` })
        }
      });

      if (response.ok || response.status === 204) {
        setEntries(prev => prev.filter(entry => entry.id !== id));
        setSelectedEntries(prev => prev.filter(selId => selId !== id));
      } else {
        alert("Failed to delete the payment entry");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    const selectedEntryObjs = entries.filter(o => selectedEntries.includes(o.id));
    if (selectedEntryObjs.some(o => o.docstatus === "Submitted")) {
      alert("Cannot delete a submitted document. Please deselect any submitted entries or cancel them first.");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedEntries.length} selected entries?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const deletePromises = selectedEntries.map(id =>
        fetch(`${API_BASE_URL}/payment-entries/${id}`, {
          method: 'DELETE',
          headers: {
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        })
      );

      const responses = await Promise.all(deletePromises);
      const failed = responses.filter(r => !r.ok && r.status !== 204);
      if (failed.length > 0) {
        alert(`Failed to delete ${failed.length} payment entries.`);
      }

      setEntries(prev => prev.filter(entry => !selectedEntries.includes(entry.id)));
      setSelectedEntries([]);
    } catch (err) {
      console.error(err);
      alert("Network error while deleting.");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="pe-list-page">
        {/* Top Header / Action Bar */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">{pluralize(getDoctypeAlias('Payment Entry'))}</h1>
            <p className="page-subtitle">
              Manage, monitor, and view all your recorded payment entries
            </p>
          </div>

          <div className="action-group">
            {selectedEntries.length > 0 && (
              <PermissionGuard doctype="Payment Entry" action="delete">
                <button
                  className="bulk-delete-btn"
                  onClick={handleDeleteSelected}
                >
                  <Trash2 size={14} />
                  Delete Selected ({selectedEntries.length})
                </button>
              </PermissionGuard>
            )}

            <button
              className="icon-btn"
              title="Refresh Payment Entries"
              onClick={fetchEntries}
            >
              <RefreshCw size={14} />
            </button>

            <PermissionGuard doctype="Payment Entry" action="create">
              <button
                className="primary-btn-3d"
                onClick={() => {
                  sessionStorage.removeItem('peFormData');
                  sessionStorage.removeItem('peAdvanceTaxes');
                  navigate("/payment-entries/new");
                }}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={14} strokeWidth={2.5} />
                      Add Payment Entry
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="filter-bar">
          <div className="filter-group-left">
            <div className="search-input-wrapper">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                className="filter-input search-input"
                placeholder="Search series, party, payment mode..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  className="search-clear-btn"
                  onClick={() => setSearchTerm("")}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <select
              className="filter-dropdown-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Submitted">Submitted</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Table Container */}
        <div className="table-card">
          {loading ? (
            <div className="empty-state">
              <RefreshCw size={24} className="animate-spin" style={{ animation: "spin 1s linear infinite" }} />
              <p>Loading payment entries...</p>
            </div>
          ) : error ? (
            <div className="empty-state" style={{ color: "#ef4444" }}>
              <AlertCircle size={24} />
              <p>{error}</p>
            </div>
          ) : (
            <>
              <div className="table-scroll-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="col-checkbox">
                        <input
                          type="checkbox"
                          className="row-checkbox"
                          onChange={handleSelectAll}
                          checked={filteredEntries.length > 0 && selectedEntries.length === filteredEntries.length}
                        />
                      </th>
                      <th style={{ width: "160px" }}>ID</th>
                      <th style={{ width: "240px" }}>Party</th>
                      <th style={{ width: "130px" }}>Posting Date</th>
                      <th style={{ width: "130px" }}>Payment Type</th>
                      <th style={{ width: "160px" }}>Mode of Payment</th>
                      <th style={{ width: "120px" }}>Status</th>
                      <th className="col-actions">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntries.length === 0 ? (
                      <tr>
                        <td colSpan="8">
                          <div className="empty-state">
                            <CreditCard size={32} strokeWidth={1.5} style={{ opacity: 0.5 }} />
                            <p>No payment entries found.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginateItems(filteredEntries, __pgPage, __pgSize).map((entry) => {
                        const isSelected = selectedEntries.includes(entry.id);
                        const status = entry.docstatus || "Draft";
                        const statusClass = `status-${status.toLowerCase().replace(/\s+/g, '-')}`;
                        const paymentType = entry.payment_type || "Receive";
                        const typeClass =
                          paymentType === "Receive"
                            ? "type-receive"
                            : paymentType === "Pay"
                              ? "type-pay"
                              : "type-internal";

                        return (
                          <tr
                            key={entry.id}
                            className={isSelected ? "selected-row" : ""}
                            onClick={() => navigate(`/payment-entries/${entry.id}`)}
                          >
                            <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={isSelected}
                                onChange={(e) => handleSelectEntry(entry.id, e)}
                              />
                            </td>
                            <td className="series-cell">
                              <span className="series-badge">
                                {entry.series || `PE-${entry.id}`}
                              </span>
                            </td>
                            <td className="party-cell">
                              {entry.party_name || entry.party || entry.party_type || "N/A"}
                            </td>
                            <td>{entry.posting_date || "—"}</td>
                            <td>
                              <span className={`type-badge ${typeClass}`}>
                                {paymentType}
                              </span>
                            </td>
                            <td>{entry.mode_of_payment || "—"}</td>
                            <td>
                              <span className={`status-badge ${statusClass}`}>
                                {status}
                              </span>
                            </td>
                            <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                              <PermissionGuard doctype="Payment Entry" action="delete">
                                <button
                                  className="action-btn action-btn-delete"
                                  title="Delete Payment Entry"
                                  onClick={(e) => deleteEntry(e, entry.id, entry.docstatus)}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </PermissionGuard>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <PaginationBar
                totalItems={(filteredEntries || []).length}
                currentPage={__pgPage}
                pageSize={__pgSize}
                onPageChange={__setPgPage}
                onPageSizeChange={__setPgSize}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ListPaymentEntry;