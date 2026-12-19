import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import { Trash2 } from 'lucide-react';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import PermissionGuard from "../PermissionGuard";
import { usePermissions } from "../../hooks/usePermissions";

const CouponList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [selectedCoupons, setSelectedCoupons] = useState([]);
    const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
    const { hasPermission } = usePermissions();
    const canCreate = hasPermission("CouponCode", "create");
    const canDelete = hasPermission("CouponCode", "delete");

    const [filters, setFilters] = useState({
        name: "",
        code: "",
        status: ""
    });

    const fetchCoupons = async () => {
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/coupons`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setCoupons(data);
            }
        } catch (error) {
            console.error("Error fetching coupons:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (!canDelete) return;
        if (window.confirm("Are you sure you want to delete this coupon?")) {
            try {
                const token = localStorage.getItem('access_token') || localStorage.getItem('token');
                const response = await fetch(`${API_BASE_URL}/coupons/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    setCoupons(coupons.filter(c => c.id !== id));
                } else {
                    alert("Failed to delete coupon");
                }
            } catch (error) {
                console.error("Error deleting coupon:", error);
            }
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedCoupons(filteredCoupons.map((c) => c.id));
        } else {
            setSelectedCoupons([]);
        }
    };

    const handleSelectCoupon = (couponId, e) => {
        e.stopPropagation();
        setSelectedCoupons((prev) =>
            prev.includes(couponId)
                ? prev.filter((id) => id !== couponId)
                : [...prev, couponId]
        );
    };

    const handleDeleteSelected = async () => {
        if (!window.confirm(`Are you sure you want to delete ${selectedCoupons.length} selected coupons?`)) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");

            const deletePromises = selectedCoupons.map(id =>
                fetch(`${API_BASE_URL}/coupons/${id}`, {
                    method: 'DELETE',
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                })
            );

            const responses = await Promise.all(deletePromises);
            const failed = responses.filter(r => !r.ok);
            if (failed.length > 0) {
                alert(`Failed to delete ${failed.length} coupons.`);
            }

            setCoupons(coupons.filter(c => !selectedCoupons.includes(c.id)));
            setSelectedCoupons([]);
        } catch (err) {
            console.error(err);
            alert("Network error while deleting.");
        }
    };

    const filteredCoupons = coupons.filter((coupon) => {
        if (filters.name && !String(coupon.coupon_name || "").toLowerCase().includes(filters.name.toLowerCase())) return false;
        if (filters.code && !String(coupon.coupon_code || "").toLowerCase().includes(filters.code.toLowerCase())) return false;

        if (filters.status) {
            const isActive = coupon.is_active ? "active" : "inactive";
            if (isActive !== filters.status.toLowerCase()) return false;
        }
        return true;
    });

    const getStatusColorClass = (isActive) => {
        return isActive ? "status-completed" : "status-draft";
    };

    const getStatusText = (isActive) => {
        return isActive ? "ACTIVE" : "INACTIVE";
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
      z-index: 99;
    }

    .custom-dropdown-menu {
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      min-width: 130px;
      background: #131827;
      border: 1px solid #263044;
      border-radius: 8px;
      padding: 6px;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -4px rgba(0, 0, 0, 0.5);
      z-index: 100;
    }

    [data-theme="light"] .custom-dropdown-menu {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -4px rgba(0, 0, 0, 0.05);
    }

    .custom-dropdown-option {
      padding: 8px 12px;
      font-size: 12px;
      font-weight: 500;
      color: #e2e8f0;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.15s;
    }

    [data-theme="light"] .custom-dropdown-option {
      color: #334155;
    }

    .custom-dropdown-option:hover { background: #334155; color: #f1f5f9; }

    [data-theme="light"] .custom-dropdown-option:hover {
      background: #f1f5f9;
      color: #0f172a;
    }

    .custom-dropdown-option.selected {
      background: #334155;
      color: #f1f5f9;
    }

    [data-theme="light"] .custom-dropdown-option.selected {
      background: #e2e8f0;
      color: #334155;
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

    /* Table Design */
    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
      table-layout: auto;
    }

    .data-table thead {
      background: #0f1422;
      border-bottom: 1px solid #1e2638;
      height: 44px;
      position: sticky;
      top: 0;
      z-index: 10;
    }

    [data-theme="light"] .data-table thead { background: #f8fafc; border-bottom-color: #e2e8f0; }

    .data-table th {
      position: sticky;
      top: 0;
      background: #0f1422;
      z-index: 10;
      padding: 10px 14px;
      font-size: 11px;
      font-weight: 800;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    [data-theme="light"] .data-table th { background: #f8fafc; color: #64748b; }

    .data-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
    .data-table th:last-child { width: 60px; text-align: center; padding-right: 16px; }

    .data-table tbody tr {
      border-bottom: 1px solid #1a2234;
      transition: all 0.15s ease;
      cursor: pointer;
      background: #131827;
      height: 56px;
    }

    [data-theme="light"] .data-table tbody tr { background: #ffffff; border-bottom-color: #f1f5f9; }
    .data-table tbody tr:last-child { border-bottom: none; }
    .data-table tbody tr:hover { background: #171e30; }
    [data-theme="light"] .data-table tbody tr:hover { background: #f8fafc; }

    .data-table td {
      padding: 10px 14px;
      font-size: 13px;
      color: #e2e8f0;
      vertical-align: middle;
    }
    [data-theme="light"] .data-table td { color: #334155; }

    .data-table td:first-child { padding-left: 16px; }
    .data-table td:last-child { text-align: center; padding-right: 16px; }

    /* Checkbox */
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
    .row-checkbox:hover { border-color: #d946ef; background-color: #1e2638; }
    .row-checkbox:checked { background-color: #d946ef; border-color: #d946ef; }
    .row-checkbox:checked::after {
      content: ''; display: block; width: 4px; height: 8px; border: solid #ffffff;
      border-width: 0 2px 2px 0; transform: rotate(45deg); position: absolute; top: 1px; left: 4.5px;
    }
    .row-checkbox:focus { outline: none; box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.25); }

    html[data-theme="light"] .row-checkbox, [data-theme="light"] .row-checkbox { background-color: #ffffff; border-color: #cbd5e1; }
    html[data-theme="light"] .row-checkbox:hover, [data-theme="light"] .row-checkbox:hover { background-color: #f8fafc; border-color: #d946ef; }
    html[data-theme="light"] .row-checkbox:checked, [data-theme="light"] .row-checkbox:checked { background-color: #d946ef; border-color: #d946ef; }

    .status-badge {
      padding: 4px 10px;
      border-radius: 100px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    
    .status-completed { background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); }
    [data-theme="light"] .status-completed { background: #d1fae5; color: #059669; border-color: #a7f3d0; }
    
    .status-draft { background: rgba(148, 163, 184, 0.1); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.2); }
    [data-theme="light"] .status-draft { background: #f1f5f9; color: #64748b; border-color: #e2e8f0; }

    .id-code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      color: #94a3b8;
      background: #0b0e17;
      padding: 2px 7px;
      border-radius: 6px;
      border: 1px solid #1e2638;
      display: inline-block;
    }
    [data-theme="light"] .id-code { background: #f8fafc; border-color: #e2e8f0; color: #64748b; }

    /* Delete Button in Table */
    .table-action-btn {
      background: none; border: none; color: #64748b; cursor: pointer; padding: 4px; border-radius: 6px; transition: all 0.2s;
    }
    .table-action-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
    [data-theme="light"] .table-action-btn:hover { background: #fee2e2; }

    .loading-container { display: flex; justify-content: center; align-items: center; min-height: 250px; }
    .spinner { border: 3px solid #1e2638; border-top: 3px solid #d946ef; border-radius: 50%; width: 36px; height: 36px; animation: spin 1s linear infinite; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    [data-theme="light"] .spinner { border-color: #e2e8f0; border-top-color: #d946ef; }

    .empty-state { padding: 60px 20px; text-align: center; color: #64748b; display: flex; flex-direction: column; align-items: center; gap: 12px; }

    @media (max-width: 1023px) {
      .filter-bar { padding: 12px; gap: 10px; border-radius: 10px; display: grid !important; grid-template-columns: 1fr 1fr !important; height: auto; }
      .filter-group-left, .filter-group-right { display: contents !important; }
      .filter-input.id, .filter-input.name, .filter-input.org, .custom-dropdown-btn { width: 100% !important; min-width: 0 !important; grid-column: span 1 !important; justify-content: center; }
    }
    @media (max-width: 768px) {
      .main-content { padding: 14px; gap: 12px; }
      .page-action-bar { flex-direction: row !important; align-items: center !important; justify-content: space-between !important; gap: 10px; }
      .page-title { font-size: 20px; }
      .page-subtitle { font-size: 12px; }
    }
    @media (max-width: 599px) {
      .main-content { padding: 10px 8px; gap: 10px; }
      .page-title { font-size: 17px; }
      .primary-btn-3d .button-inner { height: 29px !important; padding: 0 10px !important; }
      .primary-btn-3d .button-inner span { font-size: 11px !important; gap: 4px !important; }
      .filter-bar { padding: 10px; gap: 8px; }
    }
  `;

    return (
        <>
            <style>{listCss}</style>
            <div className="app-container">
                <div className="main-content">
                    {/* Header */}
                    <div className="page-action-bar">
                        <div className="header-titles">
                            <h1 className="page-title">Coupon Codes</h1>
                            <span className="page-subtitle">Manage and view all your Coupon Codes.</span>
                        </div>

                        <div className="action-group">
                            {selectedCoupons.length > 0 && (
                                <PermissionGuard doctype="CouponCode" action="delete">
                                    <button
                                        className="danger-btn-flat"
                                        title="Delete Selected"
                                        onClick={handleDeleteSelected}
                                    >
                                        Delete ({selectedCoupons.length})
                                    </button>
                                </PermissionGuard>
                            )}
                            {canCreate && (
                                <button
                                    className="primary-btn-3d"
                                    onClick={() => navigate('/coupons/new')}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14" strokeWidth="2.5">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                                </svg>
                                                Add Coupon Code
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="filter-bar">
                        <div className="filter-group-left">
                            <input
                                type="text"
                                className="filter-input name"
                                placeholder="Name..."
                                value={filters.name}
                                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                            />
                            <input
                                type="text"
                                className="filter-input org"
                                placeholder="Code..."
                                value={filters.code}
                                onChange={(e) => setFilters({ ...filters, code: e.target.value })}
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
                                            {["All Statuses", "Active", "Inactive"].map(opt => (
                                                <div
                                                    key={opt}
                                                    className={`custom-dropdown-option ${filters.status === (opt === "All Statuses" ? "" : opt) ? 'selected' : ''}`}
                                                    onClick={() => {
                                                        setFilters({ ...filters, status: opt === "All Statuses" ? "" : opt });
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

                    {/* Table */}
                    <div className="table-wrapper">
                        <div className="table-card">
                            <div className="table-scroll-container">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>
                                                <input
                                                    type="checkbox"
                                                    className="row-checkbox"
                                                    checked={selectedCoupons.length > 0 && selectedCoupons.length === filteredCoupons.length}
                                                    onChange={handleSelectAll}
                                                />
                                            </th>
                                            <th>COUPON NAME</th>
                                            <th>COUPON CODE</th>
                                            <th>VALIDITY</th>
                                            <th>STATUS</th>
                                            <th>ACTIONS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan="6">
                                                    <div className="loading-container">
                                                        <div className="spinner"></div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : filteredCoupons.length === 0 ? (
                                            <tr>
                                                <td colSpan="6">
                                                    <div className="empty-state">
                                                        <div>No coupons found matching your criteria.</div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            paginateItems(filteredCoupons, __pgPage, __pgSize).map((coupon) => (
                                                <tr
                                                    key={coupon.id}
                                                    onClick={() => navigate(`/coupons/${coupon.id}`, { state: { coupon } })}
                                                >
                                                    <td onClick={(e) => e.stopPropagation()}>
                                                        <input
                                                            type="checkbox"
                                                            className="row-checkbox"
                                                            checked={selectedCoupons.includes(coupon.id)}
                                                            onChange={(e) => handleSelectCoupon(coupon.id, e)}
                                                        />
                                                    </td>
                                                    <td style={{ fontWeight: 600, color: '#f8fafc' }}>
                                                        {coupon.coupon_name}
                                                    </td>
                                                    <td>
                                                        <span className="id-code">{coupon.coupon_code}</span>
                                                    </td>
                                                    <td>
                                                        {coupon.valid_from ? new Date(coupon.valid_from).toLocaleDateString() : 'N/A'} - {coupon.valid_upto ? new Date(coupon.valid_upto).toLocaleDateString() : 'N/A'}
                                                    </td>
                                                    <td>
                                                        <span className={`status-badge ${getStatusColorClass(coupon.is_active)}`}>
                                                            {getStatusText(coupon.is_active)}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {canDelete && (
                                                            <button
                                                                className="table-action-btn"
                                                                onClick={(e) => handleDelete(e, coupon.id)}
                                                                title="Delete Coupon"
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
                            </div>
      <PaginationBar
        totalItems={(filteredCoupons || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CouponList;
