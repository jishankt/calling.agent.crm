import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import { Trash2 } from 'lucide-react';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import { formatListCurrency } from "../../hooks/useCompanyCurrency";

const LandedCostVoucherList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVouchers, setSelectedVouchers] = useState([]);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [viewMode, setViewMode] = useState("table");
  const canDelete = true;

  const [filters, setFilters] = useState({
    name: "",
    code: "",
    status: ""
  });

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };

      const response = await fetch(`${API_BASE_URL}/landed-cost-vouchers/`, {
        method: "GET",
        headers: headers
      });

      if (response.ok) {
        const data = await response.json();
        setVouchers([...data].sort((a, b) => b.id.localeCompare(a.id) * -1)); // Sort by ID desc if needed
      } else {
        setError("Failed to fetch vouchers from server.");
      }
    } catch (err) {
      setError("Network error. Please check if backend is running.");
      console.error("Error fetching vouchers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!canDelete) return;
    const v = vouchers.find(v => v.id === id);
    if (v && v.status === "Submitted") {
      alert(`Cannot delete a ${v.status} document.`);
      return;
    }
    if (window.confirm("Are you sure you want to delete this landed cost voucher?")) {
      try {
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/landed-cost-vouchers/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          setVouchers(vouchers.filter(v => v.id !== id));
        } else {
          alert("Failed to delete the voucher");
        }
      } catch (error) {
        console.error("Error deleting voucher:", error);
      }
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedVouchers(filteredVouchers.map((c) => c.id));
    } else {
      setSelectedVouchers([]);
    }
  };

  const handleSelectVoucher = (voucherId, e) => {
    e.stopPropagation();
    setSelectedVouchers((prev) =>
      prev.includes(voucherId)
        ? prev.filter((id) => id !== voucherId)
        : [...prev, voucherId]
    );
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedVouchers.length} selected vouchers?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      const deletePromises = selectedVouchers.map(id =>
        fetch(`${API_BASE_URL}/landed-cost-vouchers/${id}`, {
          method: 'DELETE',
          headers: {
            "Authorization": `Bearer ${token}`
          }
        })
      );

      const responses = await Promise.all(deletePromises);
      const failed = responses.filter(r => !r.ok);
      if (failed.length > 0) {
        alert(`Failed to delete ${failed.length} vouchers.`);
      }

      setVouchers(vouchers.filter(v => !selectedVouchers.includes(v.id)));
      setSelectedVouchers([]);
    } catch (err) {
      console.error(err);
      alert("Network error while deleting.");
    }
  };

  const filteredVouchers = vouchers.filter((voucher) => {
    if (filters.name && !String(voucher.company || "").toLowerCase().includes(filters.name.toLowerCase())) return false;
    if (filters.code && !String(voucher.series || `LCV-${voucher.id.substring(0,6)}`).toLowerCase().includes(filters.code.toLowerCase())) return false;
    
    if (filters.status && filters.status !== "All Statuses") {
      if (voucher.status !== filters.status) return false;
    }
    return true;
  });

  const kanbanColumns = useMemo(() => ({
    Draft: filteredVouchers.filter(r => (r.status || 'Draft') === 'Draft'),
    Submitted: filteredVouchers.filter(r => r.status === 'Submitted'),
    Cancelled: filteredVouchers.filter(r => r.status === 'Cancelled'),
  }), [filteredVouchers]);

  const getStatusColorClass = (status) => {
    switch (status) {
      case "Draft": return "status-draft";
      case "Submitted": return "status-completed";
      case "Cancelled": return "status-cancelled";
      default: return "";
    }
  };

  const listCss = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap');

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

    .primary-btn-3d::after {
      content: "";
      position: absolute;
      z-index: 0;
      width: calc(100% + 0.3em);
      height: calc(100% + 0.3em);
      top: -0.15em;
      left: -0.15em;
      border-radius: inherit;
      background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
      filter: blur(0.0125em);
      opacity: 0.25;
      mix-blend-mode: multiply;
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
      box-sizing: border-box !important;
      white-space: nowrap !important;
      background-image: linear-gradient(135deg, #1e293b, #0f172a);
      border: 1px solid rgba(255, 255, 255, 0.15);
      transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
      will-change: box-shadow, clip-path, background-image, transform;
      overflow: clip;
      clip-path: inset(0 0 0 0 round 100em);
      box-shadow:
        0 0 0 0 inset rgba(5, 5, 5, 0.1),
        -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
        0 0 0 0 inset rgba(5, 5, 5, 0.1),
        0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
        0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
        0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1),
        -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5);
    }

    .primary-btn-3d:hover .button-inner {
      clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em);
    }

    .primary-btn-3d .button-inner span {
      position: relative;
      z-index: 4;
      font-family: "Inter", sans-serif;
      letter-spacing: -0.02em;
      font-weight: 700;
      font-size: 12px !important;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 5px !important;
      white-space: nowrap !important;
      word-break: keep-all !important;
      flex-shrink: 0 !important;
      transition: transform 250ms ease;
      will-change: transform;
      text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
      user-select: none;
    }

    .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
    .primary-btn-3d:active .button-inner { transform: scale(0.975); }

    html[data-theme="light"] .primary-btn-3d:hover .button-outer,
    [data-theme="light"] .primary-btn-3d:hover .button-outer {
      box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
    }

    html[data-theme="light"] .primary-btn-3d .button-inner,
    [data-theme="light"] .primary-btn-3d .button-inner {
      height: 28px !important;
      padding: 0 11px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow: 0 1px 4px rgba(37, 99, 235, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
    }

    html[data-theme="light"] .primary-btn-3d .button-inner span,
    [data-theme="light"] .primary-btn-3d .button-inner span {
      font-size: 11px !important;
      gap: 4px !important;
      color: #ffffff !important;
      text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
      font-weight: 700 !important;
    }

    /* Filter Bar */
    .danger-btn-flat {
      all: unset;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background-color: #ef4444;
      color: #ffffff;
      font-family: "Inter", sans-serif;
      font-size: 12px;
      font-weight: 600;
      padding: 0 13px;
      height: 28px;
      border-radius: 100em;
      transition: background-color 0.2s, transform 0.1s;
      white-space: nowrap;
      user-select: none;
    }
    .danger-btn-flat:hover {
      background-color: #dc2626;
    }
    .danger-btn-flat:active {
      transform: scale(0.97);
    }
    html[data-theme="dark"] .danger-btn-flat {
      background-color: #b91c1c;
    }
    html[data-theme="dark"] .danger-btn-flat:hover {
      background-color: #991b1b;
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
      flex-wrap: nowrap;
      gap: 10px;
      min-height: 52px;
    }

    [data-theme="light"] .filter-bar,
    html[data-theme="light"] .filter-bar,
    body[data-theme="light"] .filter-bar {
      background: #ffffff !important;
      border: 1px solid #e2e8f0 !important;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
    }

    .filter-group-left {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: nowrap;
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

    [data-theme="light"] .filter-input {
      background: #ffffff;
      color: #0f172a;
      border-color: #cbd5e1;
    }

    .filter-input::placeholder { color: #64748b; }
    .filter-input:focus { 
      border-color: #d946ef; 
      box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2); 
    }

    .filter-input.id { width: 100px; flex-shrink: 1; min-width: 80px; }
    .filter-input.name { width: 150px; flex-shrink: 1; min-width: 100px; }
    .filter-input.org { width: 150px; flex-shrink: 1; min-width: 100px; }

    /* Custom Dropdown Styling */
    .custom-dropdown-container {
      position: relative;
    }

    .custom-dropdown-btn {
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
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-width: 130px;
      cursor: pointer;
    }

    [data-theme="light"] .custom-dropdown-btn {
      background: #ffffff;
      color: #0f172a;
      border-color: #cbd5e1;
    }

    .custom-dropdown-btn:focus,
    .custom-dropdown-btn:active,
    .custom-dropdown-btn.open {
      border-color: #3b82f6;
      background-color: rgba(59, 130, 246, 0.1);
      box-shadow: none; 
    }
    
    [data-theme="light"] .custom-dropdown-btn:focus,
    [data-theme="light"] .custom-dropdown-btn:active,
    [data-theme="light"] .custom-dropdown-btn.open {
      border-color: #93c5fd; 
      background-color: #eff6ff;
      box-shadow: none; 
    }

    .dropdown-chevron {
      width: 14px;
      height: 14px;
      color: #94a3b8;
      transition: transform 0.2s;
    }
    .dropdown-chevron.open {
      transform: rotate(180deg);
    }

    .dropdown-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      z-index: 40;
    }

    .custom-dropdown-menu {
      position: absolute;
      top: calc(100% + 4px);
      right: 0;
      width: 150px;
      background: #1e2638;
      border: 1px solid #2a3441;
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
      z-index: 50;
      overflow: hidden;
      animation: fadeInDropdown 0.15s ease;
    }

    [data-theme="light"] .custom-dropdown-menu {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    }

    @keyframes fadeInDropdown {
      from { opacity: 0; transform: translateY(-5px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .custom-dropdown-option {
      padding: 10px 14px;
      font-size: 12px;
      font-weight: 500;
      color: #cbd5e1;
      cursor: pointer;
      transition: background 0.15s, color 0.15s;
    }
    .custom-dropdown-option:hover {
      background: #2a3441;
      color: #f8fafc;
    }
    .custom-dropdown-option.selected {
      background: #3b82f6;
      color: #ffffff;
      font-weight: 600;
    }

    [data-theme="light"] .custom-dropdown-option {
      color: #475569;
    }
    [data-theme="light"] .custom-dropdown-option:hover {
      background: #f1f5f9;
      color: #0f172a;
    }
    [data-theme="light"] .custom-dropdown-option.selected {
      background: #eff6ff;
      color: #1d4ed8;
    }

    /* Table Wrapper and Card */
    .table-wrapper {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      position: relative;
    }

    .table-card {
      background: #151d27;
      border: 1px solid #1e2638;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
    }

    [data-theme="light"] .table-card {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    }

    .table-scroll-container {
      flex: 1;
      overflow-y: auto;
      overflow-x: auto;
      background: #151d27;
      display: flex;
      flex-direction: column;
      min-height: 0;
      position: relative;
    }

    [data-theme="light"] .table-scroll-container {
      background: #ffffff;
    }

    .table-scroll-container::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    .table-scroll-container::-webkit-scrollbar-track {
      background: transparent;
    }
    .table-scroll-container::-webkit-scrollbar-thumb {
      background: #334155;
      border-radius: 4px;
    }
    .table-scroll-container::-webkit-scrollbar-thumb:hover {
      background: #475569;
    }
    [data-theme="light"] .table-scroll-container::-webkit-scrollbar-thumb {
      background: #cbd5e1;
    }
    [data-theme="light"] .table-scroll-container::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }

    .data-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      min-width: 900px;
    }

    .data-table th {
      background: #151d27;
      color: #64748b;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 14px 16px;
      text-align: left;
      position: sticky;
      top: 0;
      z-index: 10;
      border-bottom: 1px solid #1e2638;
      white-space: nowrap;
    }

    [data-theme="light"] .data-table th {
      background: #f8fafc;
      color: #475569;
      border-bottom-color: #e2e8f0;
    }

    .data-table td {
      padding: 12px 16px;
      font-size: 13px;
      color: #cbd5e1;
      border-bottom: 1px solid #1e2638;
      vertical-align: middle;
      white-space: nowrap;
    }

    [data-theme="light"] .data-table td {
      color: #334155;
      border-bottom-color: #e2e8f0;
    }

    .data-table tbody tr {
      transition: background-color 0.2s, transform 0.1s;
      cursor: pointer;
    }

    .data-table tbody tr:hover {
      background-color: #1a2332;
    }
    
    [data-theme="light"] .data-table tbody tr:hover {
      background-color: #f1f5f9;
    }

    .id-code {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      color: #38bdf8;
      font-weight: 600;
      background: rgba(56, 189, 248, 0.1);
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 12px;
    }
    [data-theme="light"] .id-code {
      color: #0284c7;
      background: #e0f2fe;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }

    .status-draft { background: rgba(148, 163, 184, 0.1); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.2); }
    .status-completed { background: rgba(52, 211, 153, 0.1); color: #34d399; border: 1px solid rgba(52, 211, 153, 0.2); }
    .status-cancelled { background: rgba(248, 113, 113, 0.1); color: #f87171; border: 1px solid rgba(248, 113, 113, 0.2); }

    [data-theme="light"] .status-draft { background: #f1f5f9; color: #64748b; border-color: #e2e8f0; }
    [data-theme="light"] .status-completed { background: #d1fae5; color: #059669; border-color: #a7f3d0; }
    [data-theme="light"] .status-cancelled { background: #fee2e2; color: #dc2626; border-color: #fecaca; }

    .row-checkbox {
      appearance: none;
      width: 16px;
      height: 16px;
      border: 1px solid #475569;
      border-radius: 4px;
      background: transparent;
      cursor: pointer;
      position: relative;
      transition: all 0.2s;
    }
    .row-checkbox:checked {
      background: #3b82f6;
      border-color: #3b82f6;
    }
    .row-checkbox:checked::after {
      content: '';
      position: absolute;
      top: 2px; left: 5px;
      width: 4px; height: 8px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }
    [data-theme="light"] .row-checkbox {
      border-color: #94a3b8;
    }
    [data-theme="light"] .row-checkbox:checked {
      background: #2563eb;
      border-color: #2563eb;
    }

    .table-action-btn {
      background: transparent;
      border: none;
      color: #64748b;
      cursor: pointer;
      padding: 4px;
      border-radius: 4px;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .table-action-btn:hover {
      background: rgba(248, 113, 113, 0.1);
      color: #ef4444;
    }
    [data-theme="light"] .table-action-btn:hover {
      background: #fee2e2;
      color: #dc2626;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 60px 0;
    }
    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid rgba(59, 130, 246, 0.2);
      border-radius: 50%;
      border-top-color: #3b82f6;
      animation: spin 1s ease-in-out infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .empty-state {
      padding: 60px 20px;
      text-align: center;
      color: #64748b;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    [data-theme="light"] .empty-state {
      color: #94a3b8;
    }

    /* View Selector Dropdown */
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

    /* Card View Styles */
    .card-view-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
      padding: 16px;
      width: 100%;
      box-sizing: border-box;
    }
    .order-card {
      background: #151b2b;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 16px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .order-card:hover {
      transform: translateY(-2px);
      border-color: #3b82f6;
      box-shadow: 0 8px 20px rgba(0,0,0,0.2);
    }
    html[data-theme="light"] .order-card,
    [data-theme="light"] .order-card {
      background: #ffffff !important;
      border: 1px solid #e2e8f0 !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05) !important;
    }
    html[data-theme="light"] .order-card:hover,
    [data-theme="light"] .order-card:hover {
      border-color: #3b82f6 !important;
      box-shadow: 0 6px 16px rgba(0,0,0,0.1) !important;
    }
    .order-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }
    .order-card-id {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 12px;
      color: #38bdf8;
      font-weight: 600;
    }
    .order-card-customer {
      font-size: 15px;
      font-weight: 700;
      color: #ffffff;
      margin-top: 2px;
      margin-bottom: 4px;
    }
    html[data-theme="light"] .order-card-customer,
    [data-theme="light"] .order-card-customer { color: #0f172a !important; }

    .order-card-detail {
      font-size: 12px;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    html[data-theme="light"] .order-card-detail,
    [data-theme="light"] .order-card-detail { color: #64748b !important; }

    .order-card-footer {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #1e2638;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    html[data-theme="light"] .order-card-footer,
    [data-theme="light"] .order-card-footer { border-top-color: #e2e8f0 !important; }

    .order-card-total {
      font-size: 13px;
      font-weight: 700;
      color: #10b981;
    }

    /* Kanban View Styles */
    .kanban-board {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      padding: 16px;
      flex: 1;
      min-height: 0;
    }
    .kanban-column {
      flex: 0 0 300px;
      background: #131827;
      border: 1px solid #1e2638;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      max-height: 100%;
      overflow: hidden;
    }
    html[data-theme="light"] .kanban-column,
    [data-theme="light"] .kanban-column {
      background: #ffffff !important;
      border: 1px solid #e2e8f0 !important;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
    }
    .column-header {
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 700;
      font-size: 13px;
      border-bottom: 1px solid #1e2638;
      color: #ffffff;
    }
    html[data-theme="light"] .column-header,
    [data-theme="light"] .column-header {
      border-bottom: 1px solid #e2e8f0 !important;
      color: #0f172a !important;
      background: #f8fafc !important;
    }
    .column-count {
      background: rgba(255, 255, 255, 0.1);
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      color: #94a3b8;
    }
    html[data-theme="light"] .column-count,
    [data-theme="light"] .column-count {
      background: #e2e8f0 !important;
      color: #475569 !important;
    }
    .column-cards {
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      overflow-y: auto;
      flex: 1;
    }
    .kanban-card {
      background: #182032;
      border: 1px solid #232d42;
      border-radius: 10px;
      padding: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .kanban-card:hover {
      transform: translateY(-2px);
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    }
    html[data-theme="light"] .kanban-card,
    [data-theme="light"] .kanban-card {
      background: #f8fafc !important;
      border: 1px solid #e2e8f0 !important;
    }
    html[data-theme="light"] .kanban-card:hover,
    [data-theme="light"] .kanban-card:hover {
      background: #ffffff !important;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08) !important;
    }
    .kanban-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .kanban-card-content {
      flex: 1;
      min-width: 0;
    }
    .kanban-card-title {
      font-size: 13.5px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 4px;
    }
    html[data-theme="light"] .kanban-card-title,
    [data-theme="light"] .kanban-card-title {
      color: #0f172a !important;
    }
    .kanban-card-company {
      font-size: 12px;
      color: #94a3b8;
      margin-bottom: 6px;
    }
    html[data-theme="light"] .kanban-card-company,
    [data-theme="light"] .kanban-card-company {
      color: #64748b !important;
    }
    .kanban-card-value {
      font-size: 11px;
      color: #38bdf8;
      font-weight: 600;
    }
    html[data-theme="light"] .kanban-card-value,
    [data-theme="light"] .kanban-card-value {
      color: #0284c7 !important;
    }
    .delete-btn-small {
      background: transparent;
      border: none;
      cursor: pointer;
      color: #64748b;
      padding: 4px;
      border-radius: 4px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }
    .delete-btn-small:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.15);
    }

    /* Report View Styles */
    .report-view-container {
      background: #151b2b;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 16px;
      overflow-x: auto;
      width: 100%;
      box-sizing: border-box;
      flex: 1;
    }
    html[data-theme="light"] .report-view-container,
    [data-theme="light"] .report-view-container {
      background: #ffffff !important;
      border-color: #e2e8f0 !important;
    }
    .report-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      white-space: nowrap;
    }
    .report-table th, .report-table td {
      padding: 10px 14px;
      text-align: left;
      border-bottom: 1px solid #1e2638;
      color: #94a3b8;
    }
    html[data-theme="light"] .report-table th,
    html[data-theme="light"] .report-table td,
    [data-theme="light"] .report-table th,
    [data-theme="light"] .report-table td {
      border-bottom-color: #e2e8f0 !important;
      color: #475569 !important;
    }
    .report-table th {
      font-weight: 700;
      color: #ffffff;
      text-transform: uppercase;
      font-size: 11px;
      letter-spacing: 0.05em;
    }
    html[data-theme="light"] .report-table th,
    [data-theme="light"] .report-table th { color: #0f172a !important; }

    .report-table tr:hover td {
      background: rgba(255,255,255,0.02);
    }
    html[data-theme="light"] .report-table tr:hover td,
    [data-theme="light"] .report-table tr:hover td { background: #f8fafc !important; }

    @media (max-width: 768px) {
      .desktop-only { display: none !important; }
    }
  `;

  return (
    <>
      <style>{listCss}</style>
      <div className="app-container">
        <div className="main-content">
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">Landed Cost Voucher</h1>
              <span className="page-subtitle">Manage your landed cost vouchers seamlessly.</span>
            </div>
            <div className="action-group">
              <button className="icon-btn" onClick={fetchVouchers} title="Refresh">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              </button>

              <select
                className="view-dropdown desktop-only"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              {selectedVouchers.length > 0 && viewMode === "table" && (
                <button className="danger-btn-flat" style={{ marginRight: '8px' }} onClick={handleDeleteSelected}>
                  Delete ({selectedVouchers.length})
                </button>
              )}
              
              <button 
                className="primary-btn-3d" 
                onClick={() => navigate('/landed-cost-vouchers/new')}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                      Add Voucher
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group-left">
              <input 
                type="text" 
                className="filter-input name" 
                placeholder="Company..." 
                value={filters.name}
                onChange={(e) => setFilters({...filters, name: e.target.value})}
              />
              <input 
                type="text" 
                className="filter-input org" 
                placeholder="LCV Number..." 
                value={filters.code}
                onChange={(e) => setFilters({...filters, code: e.target.value})}
              />
            </div>
            <div className="filter-group-right">
              <div className="custom-dropdown-container">
                <button 
                  className={`custom-dropdown-btn ${statusDropdownOpen ? 'open' : ''}`}
                  onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
                >
                  {filters.status === "" ? "All Statuses" : filters.status}
                  <svg className={`dropdown-chevron ${statusDropdownOpen ? 'open' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                     <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {statusDropdownOpen && (
                  <>
                    <div className="dropdown-overlay" onClick={() => setStatusDropdownOpen(false)}></div>
                    <div className="custom-dropdown-menu">
                      {["All Statuses", "Draft", "Submitted", "Cancelled"].map(opt => (
                        <div 
                          key={opt}
                          className={`custom-dropdown-option ${filters.status === (opt === "All Statuses" ? "" : opt) ? 'selected' : ''}`}
                          onClick={() => {
                            setFilters({...filters, status: opt === "All Statuses" ? "" : opt});
                            setStatusDropdownOpen(false);
                          }}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Main Views Container */}
          <div className="table-wrapper">
            <div className="table-card">
              <div className="table-scroll-container">
                {loading ? (
                  <div className="loading-container">
                    <div className="spinner"></div>
                  </div>
                ) : (
                  <>
                    {/* 1. TABLE / LIST VIEW */}
                    {viewMode === "table" && (
                      <>
<table className="data-table">
                        <thead>
                          <tr>
                            <th>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={selectedVouchers.length > 0 && selectedVouchers.length === filteredVouchers.length}
                                onChange={handleSelectAll}
                              />
                            </th>
                            <th>LCV NUMBER</th>
                            <th>COMPANY</th>
                            <th>POSTING DATE</th>
                            <th>TOTAL CHARGES</th>
                            <th>STATUS</th>
                            <th>ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredVouchers.length === 0 ? (
                            <tr>
                              <td colSpan="7">
                                <div className="empty-state">
                                  {error ? <div>{error}</div> : <div>No landed cost vouchers found matching your criteria.</div>}
                                </div>
                              </td>
                            </tr>
                          ) : (
                            paginateItems(filteredVouchers, __pgPage, __pgSize).map((voucher) => (
                              <tr 
                                key={voucher.id}
                                onClick={() => navigate(`/landed-cost-vouchers/${voucher.id}`, { state: { voucher } })}
                              >
                                <td onClick={(e) => e.stopPropagation()}>
                                  <input
                                    type="checkbox"
                                    className="row-checkbox"
                                    checked={selectedVouchers.includes(voucher.id)}
                                    onChange={(e) => handleSelectVoucher(voucher.id, e)}
                                  />
                                </td>
                                <td>
                                  <span className="id-code">{voucher.series || `LCV-${voucher.id.substring(0,6)}`}</span>
                                </td>
                                <td style={{ fontWeight: 600, color: '#f8fafc' }}>
                                  {voucher.company || "N/A"}
                                </td>
                                <td>
                                  {voucher.posting_date || "N/A"}
                                </td>
                                <td style={{ fontWeight: 600, color: '#f8fafc' }}>
                                  {Number(voucher.total_taxes_and_charges || 0).toFixed(2)}
                                </td>
                                <td>
                                  <span className={`status-badge ${getStatusColorClass(voucher.status)}`}>
                                    {voucher.status}
                                  </span>
                                </td>
                                <td>
                                  {canDelete && voucher.status !== "Submitted" && (
                                    <button 
                                      className="table-action-btn"
                                      onClick={(e) => handleDelete(e, voucher.id)}
                                      title="Delete Voucher"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
      <PaginationBar
        totalItems={(filteredVouchers || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
                    )}

                    {/* 2. CARD VIEW */}
                    {viewMode === "card" && (
                      filteredVouchers.length === 0 ? (
                        <div className="empty-state">
                          <div>No landed cost vouchers found matching your criteria.</div>
                        </div>
                      ) : (
                        <div className="card-view-grid">
                          {filteredVouchers.map((voucher) => (
                            <div
                              key={voucher.id}
                              className="order-card"
                              onClick={() => navigate(`/landed-cost-vouchers/${voucher.id}`, { state: { voucher } })}
                            >
                              <div className="order-card-header">
                                <div>
                                  <div className="order-card-id">{voucher.series || `LCV-${voucher.id.substring(0, 6)}`}</div>
                                  <div className="order-card-customer">{voucher.company || "No Company"}</div>
                                </div>
                                <span className={`status-badge ${getStatusColorClass(voucher.status)}`}>
                                  {voucher.status || "Draft"}
                                </span>
                              </div>
                              <div className="order-card-detail">
                                <span>Posting Date:</span>
                                <span style={{ fontWeight: 600 }}>{voucher.posting_date || "—"}</span>
                              </div>
                              <div className="order-card-detail">
                                <span>Distribute Based On:</span>
                                <span>{voucher.distribute_charges_based_on || "Qty"}</span>
                              </div>
                              <div className="order-card-detail">
                                <span>Total Charges:</span>
                                <span style={{ fontWeight: 600, color: '#38bdf8' }}>
                                  {formatListCurrency(voucher.total_taxes_and_charges || 0, voucher.currency)}
                                </span>
                              </div>
                              <div className="order-card-footer">
                                <span className="order-card-total">
                                  {formatListCurrency(voucher.total_taxes_and_charges || 0, voucher.currency)}
                                </span>
                                {canDelete && voucher.status !== "Submitted" && (
                                  <button
                                    className="table-action-btn"
                                    title="Delete Voucher"
                                    onClick={(e) => handleDelete(e, voucher.id)}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* 3. KANBAN VIEW */}
                    {viewMode === "kanban" && (
                      filteredVouchers.length === 0 ? (
                        <div className="empty-state">
                          <div>No landed cost vouchers found matching your criteria.</div>
                        </div>
                      ) : (
                        <div className="kanban-board">
                          {Object.entries(kanbanColumns).map(([status, statusVouchers]) => (
                            <div key={status} className="kanban-column">
                              <div className="column-header">
                                <span>{status}</span>
                                <span className="column-count">{statusVouchers.length}</span>
                              </div>
                              <div className="column-cards">
                                {statusVouchers.length === 0 ? (
                                  <div style={{ padding: '24px 12px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>
                                    No {status.toLowerCase()} vouchers
                                  </div>
                                ) : (
                                  statusVouchers.map((doc) => (
                                    <div
                                      key={doc.id}
                                      className="kanban-card"
                                      onClick={() => navigate(`/landed-cost-vouchers/${doc.id}`, { state: { voucher: doc } })}
                                    >
                                      <div className="kanban-card-header">
                                        <div className="kanban-card-content">
                                          <div className="order-card-id" style={{ marginBottom: '4px' }}>
                                            {doc.series || `LCV-${doc.id.substring(0, 6)}`}
                                          </div>
                                          <div className="kanban-card-title">{doc.company || "No Company"}</div>
                                          <div className="kanban-card-company">Posting Date: {doc.posting_date || "—"}</div>
                                          <div className="kanban-card-value">
                                            Charges: ₹{Number(doc.total_taxes_and_charges || 0).toFixed(2)}
                                          </div>
                                        </div>
                                        {canDelete && doc.status !== "Submitted" && (
                                          <button
                                            className="delete-btn-small"
                                            title="Delete Voucher"
                                            onClick={(e) => handleDelete(e, doc.id)}
                                          >
                                            <Trash2 size={14} />
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* 4. REPORT VIEW */}
                    {viewMode === "report" && (
                      filteredVouchers.length === 0 ? (
                        <div className="empty-state">
                          <div>No landed cost vouchers found matching your criteria.</div>
                        </div>
                      ) : (
                        <div className="report-view-container">
                          <table className="report-table">
                            <thead>
                              <tr>
                                <th>LCV NUMBER</th>
                                <th>COMPANY</th>
                                <th>POSTING DATE</th>
                                <th>CHARGES BASED ON</th>
                                <th>TOTAL CHARGES</th>
                                <th>STATUS</th>
                                <th>CREATED DATE</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredVouchers.map((doc) => (
                                <tr
                                  key={doc.id}
                                  onClick={() => navigate(`/landed-cost-vouchers/${doc.id}`, { state: { voucher: doc } })}
                                  style={{ cursor: "pointer" }}
                                >
                                  <td><span className="id-code">{doc.series || `LCV-${doc.id.substring(0, 6)}`}</span></td>
                                  <td style={{ fontWeight: 600, color: '#f8fafc' }}>{doc.company || "—"}</td>
                                  <td>{doc.posting_date || "—"}</td>
                                  <td>{doc.distribute_charges_based_on || "—"}</td>
                                  <td className="crm-currency-cell" style={{ fontWeight: 600, color: '#10b981', textAlign: 'right' }}>
                                    {formatListCurrency(doc.total_taxes_and_charges || 0, doc.currency)}
                                  </td>
                                  <td>
                                    <span className={`status-badge ${getStatusColorClass(doc.status)}`}>
                                      {doc.status || "Draft"}
                                    </span>
                                  </td>
                                  <td style={{ color: '#94a3b8', fontSize: '11px' }}>
                                    {doc.created_at ? new Date(doc.created_at).toLocaleDateString() : '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LandedCostVoucherList;