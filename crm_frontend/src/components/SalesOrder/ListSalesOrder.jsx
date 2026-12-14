import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import CustomizeFormModal from "../CustomizeFormModal";
import { SALES_ORDER_DEFAULT_SECTIONS } from "./CreateSalesOrder";
import PermissionGuard from "../PermissionGuard";
import ExportReportModal from "../common/ExportReportModal";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import { formatListCurrency } from "../../hooks/useCompanyCurrency";

const ListSalesOrder = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const leadIdParam = queryParams.get("lead_id");
  const customerIdParam = queryParams.get("customer_id");
  const customerNameParam = (queryParams.get("customer_name") || "").trim().toLowerCase();
  const quotationIdParam = queryParams.get("quotation_id");
  const quotationSeriesParam = queryParams.get("quotation_series");
  const projectParam = (queryParams.get("project") || "").trim().toLowerCase();
  const searchParam = (queryParams.get("search") || "").trim().toLowerCase();
  const [orders, setOrders] = useState([]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [viewMode, setViewMode] = useState('table');
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  // --- Icons ---
  const RefreshIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>;
  const MoreIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>;

  const filterOptions = [
    { value: 'id', label: 'Order ID' },
    { value: 'customer', label: 'Customer' },
    { value: 'customer_name', label: 'Customer Name' },
    { value: 'company', label: 'Company' },
    { value: 'current_date', label: 'Date / Transaction Date' },
    { value: 'delivery_date', label: 'Delivery Date / To Date' },
    { value: 'order_type', label: 'Order Type' },
    { value: 'currency', label: 'Currency' },
    { value: 'price_list', label: 'Price List' },
    { value: 'set_warehouse', label: 'Warehouse' },
    { value: 'doc_status', label: 'Status' },
    { value: 'net_total', label: 'Total / Net Total' },
    { value: 'total_taxes_and_charges', label: 'Total Taxes' },
    { value: 'grand_total', label: 'Grand Total' }
  ];

  const operatorOptions = [
    { value: 'equals', label: 'Equals' },
    { value: 'not_equals', label: 'Not Equals' },
    { value: 'like', label: 'Like' },
    { value: 'not_like', label: 'Not Like' },
    { value: 'in', label: 'In' },
    { value: 'not_in', label: 'Not In' },
    { value: 'is', label: 'Is' },
    { value: 'greater_than', label: '>' },
    { value: 'less_than', label: '<' }
  ];

  const handleAddFilter = () => {
    setAdvancedFilters([...advancedFilters, { field: 'customer', operator: 'contains', value: '' }]);
  };

  const handleRemoveFilter = (index) => {
    const newFilters = [...advancedFilters];
    newFilters.splice(index, 1);
    setAdvancedFilters(newFilters);
  };

  const handleFilterChange = (index, key, value) => {
    const newFilters = [...advancedFilters];
    newFilters[index][key] = value;
    setAdvancedFilters(newFilters);
  };

  const clearAdvancedFilters = () => {
    setAdvancedFilters([]);
  };

  const [filters, setFilters] = useState({
    id: "",
    customer: "",
    company: "",
    date: "",
    status: ""
  });

  useEffect(() => {
    fetchOrders();
  }, [leadIdParam]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };

      const url = leadIdParam
        ? `${API_BASE_URL}/sales-orders/?lead_id=${encodeURIComponent(leadIdParam)}`
        : `${API_BASE_URL}/sales-orders/`;
      const response = await fetch(url, {
        method: "GET",
        headers: headers
      });

      if (response.ok) {
        const data = await response.json();
        setOrders([...data].sort((a, b) => b.id - a.id));
      } else {
        setError("Failed to fetch orders from server.");
      }
    } catch (err) {
      setError("Network error. Please check if backend is running.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedOrders(filteredOrders.map((o) => o.id));
    } else {
      setSelectedOrders([]);
    }
  };

  const handleSelectOrder = (orderId, e) => {
    e.stopPropagation();
    setSelectedOrders((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  };

  const deleteOrder = async (e, id, docStatus) => {
    e.stopPropagation();
    if (docStatus === "Submitted") {
      alert("Cannot delete a submitted document. Please cancel it first before deleting.");
      return;
    }
    if (!window.confirm(" Are you sure you want to delete this order? ")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/sales-orders/${id}`, {
        method: 'DELETE',
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        setOrders(orders.filter(order => order.id !== id));
        setSelectedOrders(prev => prev.filter(selectedId => selectedId !== id));
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(errData.detail || "Failed to delete the order");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    const selectedOrderObjs = orders.filter(o => selectedOrders.includes(o.id));
    if (selectedOrderObjs.some(o => o.doc_status === "Submitted")) {
      alert("Cannot delete a submitted document. Please deselect any submitted orders or cancel them first.");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedOrders.length} selected orders?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      const results = await Promise.all(
        selectedOrders.map(async (id) => {
          const res = await fetch(`${API_BASE_URL}/sales-orders/${id}`, {
            method: 'DELETE',
            headers: {
              "Authorization": `Bearer ${token}`
            }
          });
          if (res.ok) return { id, ok: true };
          const errData = await res.json().catch(() => ({}));
          return { id, ok: false, detail: errData.detail };
        })
      );

      const succeededIds = results.filter(r => r.ok).map(r => r.id);
      const failed = results.filter(r => !r.ok);
      if (failed.length > 0) {
        const firstDetail = failed.find(f => f.detail)?.detail;
        alert(firstDetail || `Failed to delete ${failed.length} orders.`);
      }

      if (succeededIds.length > 0) {
        setOrders(orders.filter(order => !succeededIds.includes(order.id)));
      }
      setSelectedOrders([]);
    } catch (err) {
      console.error(err);
      alert("Network error while deleting.");
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (projectParam) {
      const orderProj = String(order.project || order.custom_fields?.project || "").trim().toLowerCase();
      if (orderProj !== projectParam) return false;
    }
    if (quotationIdParam || quotationSeriesParam) {
      if (order.doc_status !== "Submitted") return false;
      const orderQuots = [order.quotation_id, order.quotation, order.custom_fields?.quotation_id, order.custom_fields?.quotation_series].filter(Boolean).map(String);
      const qMatch = (quotationIdParam && orderQuots.includes(String(quotationIdParam))) ||
        (quotationSeriesParam && orderQuots.includes(String(quotationSeriesParam)));
      if (!qMatch) return false;
    }
    if (customerIdParam || customerNameParam) {
      const idMatch = customerIdParam && String(order.customer_id || "") === String(customerIdParam);
      const nameMatch = customerNameParam && (
        String(order.customer_name || "").trim().toLowerCase() === customerNameParam ||
        String(order.customer || "").trim().toLowerCase() === customerNameParam ||
        String(order.party_name || "").trim().toLowerCase() === customerNameParam
      );
      if (!idMatch && !nameMatch) return false;
    }
    if (searchParam) {
      const sMatch =
        String(order.series || order.id || "").toLowerCase().includes(searchParam) ||
        String(order.customer || order.customer_name || "").toLowerCase().includes(searchParam) ||
        String(order.company || "").toLowerCase().includes(searchParam);
      if (!sMatch) return false;
    }
    if (filters.id && !String(order.series || order.id).toLowerCase().includes(filters.id.toLowerCase())) return false;
    if (filters.customer && !String(order.customer || "").toLowerCase().includes(filters.customer.toLowerCase())) return false;
    if (filters.company && !String(order.company || "").toLowerCase().includes(filters.company.toLowerCase())) return false;
    if (filters.date && !String(order.current_date || "").includes(filters.date)) return false;
    if (filters.status && (order.doc_status || "Draft").toLowerCase() !== filters.status.toLowerCase()) return false;

    if (advancedFilters.length > 0) {
      for (const af of advancedFilters) {
        if (!af.value && af.value !== 0) continue;

        let fieldName = af.field;
        if (fieldName === 'id') fieldName = order.series ? 'series' : 'id';
        const orderVal = order[fieldName] !== undefined && order[fieldName] !== null ? order[fieldName] : '';
        const orderStr = String(orderVal).toLowerCase();
        const filterStr = String(af.value).toLowerCase();

        const filterValues = filterStr.split(',').map(s => s.trim()).filter(Boolean);

        if (af.operator === 'equals') {
          if (orderStr !== filterStr) return false;
        } else if (af.operator === 'not_equals') {
          if (orderStr === filterStr) return false;
        } else if (af.operator === 'like' || af.operator === 'contains') {
          if (!orderStr.includes(filterStr)) return false;
        } else if (af.operator === 'not_like') {
          if (orderStr.includes(filterStr)) return false;
        } else if (af.operator === 'in') {
          if (!filterValues.includes(orderStr)) return false;
        } else if (af.operator === 'not_in') {
          if (filterValues.includes(orderStr)) return false;
        } else if (af.operator === 'is') {
          if (filterStr === 'set' && !orderStr) return false;
          if (filterStr === 'not set' && orderStr) return false;
        } else if (af.operator === 'greater_than') {
          const numOrder = parseFloat(orderVal);
          const numFilter = parseFloat(af.value);
          if (!isNaN(numOrder) && !isNaN(numFilter)) {
            if (numOrder <= numFilter) return false;
          } else {
            if (orderStr <= filterStr) return false;
          }
        } else if (af.operator === 'less_than') {
          const numOrder = parseFloat(orderVal);
          const numFilter = parseFloat(af.value);
          if (!isNaN(numOrder) && !isNaN(numFilter)) {
            if (numOrder >= numFilter) return false;
          } else {
            if (orderStr >= filterStr) return false;
          }
        }
      }
    }
    return true;
  });

  const validStatuses = ['Draft', 'Submitted', 'Completed', 'Cancelled'];
  const kanbanColumns = validStatuses.reduce((acc, status) => {
    acc[status] = filteredOrders.filter(o => (o.doc_status || 'Draft') === status);
    return acc;
  }, {});

  const getStatusColorClass = (status) => {
    const s = (status || "Draft").toLowerCase();
    switch (s) {
      case "submitted":
      case "completed":
        return "status-completed"; // green
      case "cancelled":
        return "status-cancelled"; // red
      default:
        return "status-draft"; // gray
    }
  };

  const listCss = `
    /* --- KyleCRM Dark Theme (Linear / Shopify Admin Inspired Density) --- */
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
    .view-dropdown:hover { border-color: #3b4d6e; background: #1a2236; }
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
      background: #f1f5f9 !important;
      color: #0f172a !important;
      border-color: #94a3b8 !important;
    }

    html[data-theme="light"] .view-dropdown option,
    [data-theme="light"] .view-dropdown option {
      background: #ffffff !important;
      color: #0f172a !important;
    }

    html[data-theme="light"] .icon-btn,
    [data-theme="light"] .icon-btn {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
      color: #334155 !important;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
    }

    html[data-theme="light"] .icon-btn:hover,
    [data-theme="light"] .icon-btn:hover {
      background: #f1f5f9 !important;
      color: #0f172a !important;
      border-color: #94a3b8 !important;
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
    .icon-btn svg { width: 14px; height: 14px; }

    /* 3D Primary Button (Same as Add Lead button) */
    .primary-btn-3d {
      all: unset;
      cursor: pointer;
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
      position: relative;
      border-radius: 8px;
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
      background: linear-gradient(
        -135deg,
        rgba(5, 5, 5, 0.5),
        transparent 20%,
        transparent 100%
      );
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
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-sizing: border-box !important;
      white-space: nowrap !important;
      background-image: linear-gradient(
        135deg,
        #1e293b,
        #0f172a
      );
      border: 1px solid rgba(255, 255, 255, 0.15);
      transition:
        box-shadow 300ms ease,
        clip-path 250ms ease,
        background-image 250ms ease,
        transform 250ms ease;
      will-change: box-shadow, clip-path, background-image, transform;
      overflow: clip;
      clip-path: inset(0 0 0 0 round 8px);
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
      clip-path: inset(
        clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
          clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 8px
      );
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

    .primary-btn-3d:hover .button-inner span {
      transform: scale(0.975);
    }

    .primary-btn-3d:active .button-inner {
      transform: scale(0.975);
    }

    html[data-theme="light"] .primary-btn-3d:hover .button-outer,
    [data-theme="light"] .primary-btn-3d:hover .button-outer {
      box-shadow:
        0 0 0 0 rgba(30, 58, 138, 0.6),
        0 0 0 0 rgba(30, 58, 138, 0.4),
        0 0 0 0 rgba(37, 99, 235, 0.25) !important;
    }

    html[data-theme="light"] .primary-btn-3d .button-inner,
    [data-theme="light"] .primary-btn-3d .button-inner {
      height: 30px !important;
      padding: 0 12px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow:
        0 1px 4px rgba(37, 99, 235, 0.3),
        inset 0 1px 1px rgba(255, 255, 255, 0.5),
        inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
    }

    html[data-theme="light"] .primary-btn-3d .button-inner span,
    [data-theme="light"] .primary-btn-3d .button-inner span {
      font-size: 12px !important;
      gap: 5px !important;
      color: #ffffff !important;
      text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
      font-weight: 700 !important;
    }

    .btn-primary-pill svg {
      width: 15px;
      height: 15px;
      stroke-width: 2.5px;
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

    .filter-input, 
    .status-select, 
    .sort-select {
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

    [data-theme="light"] .filter-input,
    [data-theme="light"] .status-select,
    [data-theme="light"] .sort-select {
      background: #ffffff;
      color: #0f172a;
      border-color: #cbd5e1;
    }

    .filter-input::placeholder { color: #64748b; }

    .filter-input:focus, 
    .status-select:focus, 
    .sort-select:focus { 
      border-color: #d946ef; 
      box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2); 
    }

    .filter-input.id { width: 100px; flex-shrink: 1; min-width: 80px; }
    .filter-input.name { width: 150px; flex-shrink: 1; min-width: 100px; }
    .filter-input.org { width: 150px; flex-shrink: 1; min-width: 100px; }
    .filter-input.date { width: 130px; flex-shrink: 1; min-width: 110px; }

    .filter-input.date::-webkit-calendar-picker-indicator {
      filter: invert(1);
      cursor: pointer;
    }

    [data-theme="light"] .filter-input.date::-webkit-calendar-picker-indicator {
      filter: none;
    }

    .status-select {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 10px center;
      background-size: 14px;
      appearance: none;
      padding-right: 28px;
    }

    .status-select { min-width: 130px; }
    .status-select option, .sort-select option { background: #131827; color: #ffffff; }

    [data-theme="light"] .status-select option,
    [data-theme="light"] .sort-select option { background: #ffffff; color: #0f172a; }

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

    [data-theme="light"] .data-table thead {
      background: #f8fafc;
      border-bottom-color: #e2e8f0;
    }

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

    [data-theme="light"] .data-table th {
      background: #f8fafc;
      color: #64748b;
    }

    .data-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
    .data-table th:last-child { width: 60px; text-align: center; padding-right: 16px; }

    .data-table tbody tr {
      border-bottom: 1px solid #1a2234;
      transition: all 0.15s ease;
      cursor: pointer;
      background: #131827;
      height: 56px;
    }

    [data-theme="light"] .data-table tbody tr {
      background: #ffffff;
      border-bottom-color: #f1f5f9;
    }

    .data-table tbody tr:last-child { border-bottom: none; }
    .data-table tbody tr:hover { background: #171e30; }
    
    [data-theme="light"] .data-table tbody tr:hover { background: #f8fafc; }

    .data-table td {
      padding: 10px 14px;
      font-size: 13px;
      color: #e2e8f0;
      vertical-align: middle;
    }

    [data-theme="light"] .data-table td {
      color: #334155;
    }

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
    .row-checkbox:focus { outline: none; box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.25); }

    html[data-theme="light"] .row-checkbox,
    [data-theme="light"] .row-checkbox {
      background-color: #ffffff;
      border-color: #cbd5e1;
    }

    html[data-theme="light"] .row-checkbox:hover,
    [data-theme="light"] .row-checkbox:hover {
      background-color: #f8fafc;
      border-color: #d946ef;
    }

    html[data-theme="light"] .row-checkbox:checked,
    [data-theme="light"] .row-checkbox:checked {
      background-color: #d946ef;
      border-color: #d946ef;
    }

    /* ID Badge */
    .lead-id-code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      color: #94a3b8;
      background: #0b0e17;
      padding: 2px 7px;
      border-radius: 6px;
      border: 1px solid #1e2638;
      display: inline-block;
      width: 130px;
      min-width: 130px;
      max-width: 130px;
      box-sizing: border-box;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      text-align: center;
      vertical-align: middle;
    }

    [data-theme="light"] .lead-id-code {
      background: #f1f5f9;
      border-color: #e2e8f0;
      color: #475569;
    }

    /* Customer Details */
    .customer-name {
      font-weight: 600;
      color: #ffffff;
      font-size: 13.5px;
    }

    [data-theme="light"] .customer-name {
      color: #0f172a;
    }

    /* Chevron / Segmented Interlocking Pipeline Status Badges */
    .status-pipeline-track {
      display: inline-flex;
      align-items: center;
      width: 320px;
      max-width: 100%;
      filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.06));
    }

    .pipeline-step {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 24px;
      padding: 0 10px 0 16px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      white-space: nowrap;
      flex: 1;
      min-width: 0;
      clip-path: polygon(
        0% 0%, 
        calc(100% - 8px) 0%, 
        100% 50%, 
        calc(100% - 8px) 100%, 
        0% 100%, 
        8px 50%
      );
      margin-left: -5px;
      transition: all 0.2s ease;
      cursor: default;
      box-sizing: border-box;
      text-align: center;
    }

    /* Specific step flex basis to keep text balanced and identical lengths */
    .pipeline-step.first-step {
      flex: 0 0 95px;
      margin-left: 0;
      padding-left: 10px;
      padding-right: 12px;
      clip-path: polygon(
        0% 0%, 
        calc(100% - 8px) 0%, 
        100% 50%, 
        calc(100% - 8px) 100%, 
        0% 100%
      );
      border-top-left-radius: 12px;
      border-bottom-left-radius: 12px;
    }

    .pipeline-step.middle-step {
      flex: 0 0 115px;
    }

    /* Last segment: rounded right end */
    .pipeline-step.last-step {
      flex: 0 0 115px;
      padding-left: 16px;
      padding-right: 10px;
      clip-path: polygon(
        0% 0%, 
        100% 0%, 
        100% 100%, 
        0% 100%, 
        8px 50%
      );
      border-top-right-radius: 12px;
      border-bottom-right-radius: 12px;
    }

    /* Single segment fallback (if only one) */
    .pipeline-step.first-step.last-step {
      clip-path: none;
      border-radius: 12px;
      padding: 0 12px;
    }

    /* Color Variants: Success (Green) */
    .pipeline-step.step-success {
      background: #10b981;
      color: #ffffff;
      text-shadow: 0 1px 1px rgba(0, 0, 0, 0.15);
    }

    /* Color Variants: Warning / Amber (Pending or In-progress) */
    .pipeline-step.step-warning {
      background: #f59e0b;
      color: #ffffff;
      text-shadow: 0 1px 1px rgba(0, 0, 0, 0.15);
    }

    /* Color Variants: Danger / Red (Not existing / cancelled) */
    .pipeline-step.step-danger {
      background: #ef4444;
      color: #ffffff;
      text-shadow: 0 1px 1px rgba(0, 0, 0, 0.15);
    }

    /* Color Variants: Neutral / Gray (Draft) */
    .pipeline-step.step-draft {
      background: #64748b;
      color: #ffffff;
    }

    /* Dark Mode fine-tuning */
    html[data-theme="dark"] .pipeline-step.step-success,
    [data-theme="dark"] .pipeline-step.step-success {
      background: #059669;
    }
    html[data-theme="dark"] .pipeline-step.step-danger,
    [data-theme="dark"] .pipeline-step.step-danger {
      background: #dc2626;
    }
    html[data-theme="dark"] .pipeline-step.step-draft,
    [data-theme="dark"] .pipeline-step.step-draft {
      background: #475569;
    }

    .trash-btn {
      background: transparent;
      border: none;
      cursor: pointer;
      color: #64748b;
      padding: 5px;
      border-radius: 6px;
      transition: all 0.2s;
      display: inline-flex;
    }
    .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.15); }
    .trash-btn svg { width: 15px; height: 15px; }

    /* Advanced Filters */
    .advanced-filter-panel {
      background: #131827;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 16px;
      margin-top: -4px;
      animation: slideDown 0.2s ease-out;
    }
    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    html[data-theme="light"] .advanced-filter-panel,
    [data-theme="light"] .advanced-filter-panel {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
    .af-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .af-title {
      font-size: 14px;
      font-weight: 700;
      color: #ffffff;
      margin: 0;
    }
    html[data-theme="light"] .af-title,
    [data-theme="light"] .af-title { color: #0f172a; }
    .af-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 20px;
      cursor: pointer;
    }
    .af-close:hover { color: #f8fafc; }
    html[data-theme="light"] .af-close:hover,
    [data-theme="light"] .af-close:hover { color: #0f172a; }
    
    .af-empty {
      font-size: 13px;
      color: #64748b;
      margin-bottom: 12px;
    }
    .af-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }
    .af-row {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    @media (max-width: 600px) {
      .af-row { flex-wrap: wrap; }
      .af-row > * { flex: 1; min-width: 120px; }
      .af-remove { flex: 0 0 36px !important; }
    }
    .af-select, .af-input {
      height: 36px;
      background: #0b0e17;
      border: 1px solid #263044;
      border-radius: 8px;
      color: #f8fafc;
      font-size: 13px;
      padding: 0 10px;
      outline: none;
    }
    .af-select:focus, .af-input:focus { border-color: #d946ef; }
    html[data-theme="light"] .af-select,
    html[data-theme="light"] .af-input,
    [data-theme="light"] .af-select,
    [data-theme="light"] .af-input {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #0f172a;
    }
    .af-select option { background: #131827; color: #fff; }
    html[data-theme="light"] .af-select option,
    [data-theme="light"] .af-select option { background: #fff; color: #0f172a; }

    .af-remove {
      width: 36px;
      height: 36px;
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: 8px;
      cursor: pointer;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .af-remove:hover { background: #ef4444; color: #fff; }
    .af-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .af-add-btn {
      background: transparent;
      color: #38bdf8;
      border: 1px dashed #38bdf8;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .af-add-btn:hover { background: rgba(56, 189, 248, 0.1); }
    .af-clear-btn {
      background: transparent;
      color: #ef4444;
      border: none;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .af-clear-btn:hover { text-decoration: underline; }

    /* View Dropdown Styles */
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
    .view-dropdown:hover { border-color: #3b4d6e; background: #1a2236; }
    .view-dropdown option { background: #131827; color: #ffffff; }

    html[data-theme="light"] .view-dropdown,
    [data-theme="light"] .view-dropdown,
    html[data-theme="light"] .icon-btn,
    [data-theme="light"] .icon-btn {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
      color: #334155 !important;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
    }
    html[data-theme="light"] .view-dropdown:hover,
    [data-theme="light"] .view-dropdown:hover,
    html[data-theme="light"] .icon-btn:hover,
    [data-theme="light"] .icon-btn:hover {
      background: #f1f5f9 !important;
      color: #0f172a !important;
      border-color: #94a3b8 !important;
    }

    html[data-theme="light"] .more-menu-dropdown,
    [data-theme="light"] .more-menu-dropdown {
      background: #ffffff !important;
      border-color: #cbd5e1 !important;
      box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.15) !important;
    }

    html[data-theme="light"] .more-menu-item,
    [data-theme="light"] .more-menu-item {
      color: #334155 !important;
    }

    html[data-theme="light"] .more-menu-item:hover,
    [data-theme="light"] .more-menu-item:hover {
      background: #f1f5f9 !important;
      color: #0f172a !important;
    }

    html[data-theme="light"] .more-menu-item.active-view,
    [data-theme="light"] .more-menu-item.active-view {
      color: #2563eb !important;
      background: rgba(37, 99, 235, 0.08) !important;
    }

    /* Kanban View Styles (Light & Dark) */
    .kanban-board {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      padding-bottom: 16px;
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
      border-color: #d946ef;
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
    }
    .delete-btn-small:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.15);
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
    
    /* Card View Styles */
    .card-view-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 16px;
      padding: 10px 0;
      width: 100%;
    }
    .order-card {
      background: #151b2b;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 16px;
      cursor: pointer;
      transition: all 0.2s;
      overflow: hidden;
      min-width: 0;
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
      flex-direction: column;
      gap: 10px;
      margin-bottom: 12px;
      min-width: 0;
    }
    .order-card .status-pipeline-track {
      width: 100%;
      max-width: 100%;
    }
    .order-card .pipeline-step {
      flex: 1 1 0;
      min-width: 0;
      font-size: 8.5px;
      letter-spacing: 0.02em;
      padding: 0 8px 0 12px;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .order-card .pipeline-step.first-step {
      flex: 0.75 1 0;
      padding-left: 8px;
      padding-right: 10px;
    }
    .order-card .pipeline-step.middle-step,
    .order-card .pipeline-step.last-step {
      flex: 1.15 1 0;
    }
    .order-card .pipeline-step.last-step {
      padding-left: 12px;
      padding-right: 8px;
    }
    .order-card-id {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: #94a3b8;
      font-weight: 600;
    }
    .order-card-customer {
      font-size: 15px;
      font-weight: 700;
      color: #ffffff;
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
      font-size: 14px;
      font-weight: 700;
      color: #10b981;
    }

    /* Report View Styles */
    .report-view-container {
      background: #151b2b;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 20px;
      overflow-x: auto;
      width: 100%;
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
    }
    .report-table th, .report-table td {
      padding: 10px 12px;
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

    /* Loaders & Empty State */
    .loading-container { display: flex; justify-content: center; align-items: center; min-height: 250px; }
    .spinner { border: 3px solid #1e2638; border-top: 3px solid #d946ef; border-radius: 50%; width: 36px; height: 36px; animation: spin 1s linear infinite; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    
    [data-theme="light"] .spinner { border-color: #e2e8f0; border-top-color: #d946ef; }

    .empty-state {
      padding: 60px 20px;
      text-align: center;
      color: #64748b;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .empty-icon {
      width: 48px;
      height: 48px;
      color: #334155;
      margin-bottom: 8px;
    }

    [data-theme="light"] .empty-icon { color: #94a3b8; }
    
    .mobile-tablet-only { display: none; }

    /* Responsive */
    @media (max-width: 1023px) {
      .filter-bar {
        padding: 12px;
        gap: 10px;
        border-radius: 10px;
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        height: auto;
      }
      .filter-group-left,
      .filter-group-right {
        display: contents !important;
      }
      .filter-input.id,
      .filter-input.name,
      .filter-input.org,
      .filter-input.date,
      .status-select,
      .filter-group-right button {
        width: 100% !important;
        min-width: 0 !important;
        grid-column: span 1 !important;
        justify-content: center;
      }
      .desktop-only { display: none !important; }
      .mobile-tablet-only { display: block !important; }
    }

    @media (max-width: 768px) {
      .main-content { padding: 14px; gap: 12px; }
      .page-action-bar { 
        flex-direction: row !important; 
        align-items: center !important; 
        justify-content: space-between !important; 
        gap: 10px; 
      }
      .page-title { font-size: 20px; }
      .page-subtitle { font-size: 12px; }
    }

    @media (max-width: 599px) {
      .main-content { padding: 10px 8px; gap: 10px; }
      .page-title { font-size: 17px; }
      .primary-btn-3d .button-inner { height: 29px !important; padding: 0 10px !important; }
      .primary-btn-3d .button-inner span { font-size: 11px !important; gap: 4px !important; }
      .filter-bar { 
        padding: 10px; 
        gap: 8px; 
      }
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
              <h1 className="page-title">{pluralize(getDoctypeAlias('Sales Order'))}</h1>
              <span className="page-subtitle">Manage and view all your {pluralize(getDoctypeAlias('Sales Order'))}.</span>
            </div>

            <div className="action-group">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button className="icon-btn" onClick={fetchOrders} title="Refresh"><RefreshIcon /></button>

              <div style={{ position: 'relative' }}>
                <button className="icon-btn" onClick={() => setShowMoreMenu(!showMoreMenu)} title="More Options"><MoreIcon /></button>
                {showMoreMenu && (
                  <div className="more-menu-dropdown" style={{ position: 'absolute', top: '100%', right: 0, marginTop: 6, background: '#131827', border: '1px solid #263044', borderRadius: 12, boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)', zIndex: 100, minWidth: 140, overflow: 'hidden' }}>
                    {viewMode === 'report' && (
                      <button className="more-menu-item" onClick={() => { setShowExportModal(true); setShowMoreMenu(false); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', fontSize: 13, cursor: 'pointer', color: '#f8fafc', fontWeight: 600 }}>↓ Export</button>
                    )}
                    <button className="more-menu-item" onClick={() => { setShowCustomizeModal(true); setShowMoreMenu(false); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', fontSize: 13, cursor: 'pointer', color: '#f8fafc', fontWeight: 600 }}>⚙ Customize</button>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                {selectedOrders.length > 0 && (
                  <PermissionGuard doctype="Sales Order" action="delete">
                    <button
                      className="btn-primary-pill"
                      style={{
                        background: '#ef4444',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0 12px',
                        height: '30px',
                        fontSize: '12px',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 10px 20px -5px rgba(239, 68, 68, 0.4)',
                        transition: 'background 0.15s ease, transform 0.15s ease',
                      }}
                      onClick={handleDeleteSelected}
                    >
                      Delete ({selectedOrders.length})
                    </button>
                  </PermissionGuard>
                )}
                <PermissionGuard doctype="Sales Order" action="create">
                  <button
                    className="primary-btn-3d"
                    onClick={() => {
                      sessionStorage.removeItem('soFormData');
                      sessionStorage.removeItem('soItemsData');
                      sessionStorage.removeItem('soSalesTaxesData');
                      sessionStorage.removeItem('soPaymentScheduleData');
                      sessionStorage.removeItem('soPrefillData');
                      sessionStorage.removeItem('soActiveSection');
                      navigate("/sales-orders/new");
                    }}
                  >
                    <div className="button-outer">
                      <div className="button-inner">
                        <span>
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                          Add {getDoctypeAlias('Sales Order')}
                        </span>
                      </div>
                    </div>
                  </button>
                </PermissionGuard>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group-left">
              <input
                type="text"
                className="filter-input id"
                placeholder="ID..."
                value={filters.id}
                onChange={(e) => setFilters({ ...filters, id: e.target.value })}
              />
              <input
                type="text"
                className="filter-input name"
                placeholder="Customer..."
                value={filters.customer}
                onChange={(e) => setFilters({ ...filters, customer: e.target.value })}
              />
              <input
                type="text"
                className="filter-input org"
                placeholder="Company..."
                value={filters.company}
                onChange={(e) => setFilters({ ...filters, company: e.target.value })}
              />
              <input
                type="text"
                className="filter-input date"
                placeholder="Date"
                onFocus={(e) => e.target.type = 'date'}
                onBlur={(e) => { if (!e.target.value) e.target.type = 'text'; }}
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              />
            </div>
            <div className="filter-group-right">
              <select
                className="status-select"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Submitted">Submitted</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <button
                className="icon-btn"
                title="Advanced Filters"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                style={{ width: 'auto', height: '36px', padding: '0 10px', gap: '6px', display: 'flex', alignItems: 'center', background: showAdvancedFilters || advancedFilters.length > 0 ? 'rgba(56, 189, 248, 0.1)' : '', borderColor: showAdvancedFilters || advancedFilters.length > 0 ? '#38bdf8' : '', color: showAdvancedFilters || advancedFilters.length > 0 ? '#38bdf8' : '' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                </svg>
                <span style={{ fontSize: '12px', fontWeight: 600 }}>Filters {advancedFilters.length > 0 ? `(${advancedFilters.length})` : ''}</span>
              </button>
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="advanced-filter-panel">
              <div className="af-header">
                <h3 className="af-title">Advanced Filters</h3>
                <button className="af-close" onClick={() => setShowAdvancedFilters(false)}>×</button>
              </div>
              <div className="af-body">
                {advancedFilters.length === 0 ? (
                  <div className="af-empty">No advanced filters applied. Add one below.</div>
                ) : (
                  <div className="af-list">
                    {advancedFilters.map((af, idx) => (
                      <div key={idx} className="af-row">
                        <select className="af-select" value={af.field} onChange={(e) => handleFilterChange(idx, 'field', e.target.value)}>
                          {filterOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        <select className="af-select" value={af.operator} onChange={(e) => handleFilterChange(idx, 'operator', e.target.value)}>
                          {operatorOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        {
                          (() => {
                            if (af.field === 'doc_status') {
                              return (
                                <select className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)}>
                                  <option value="">Select Status...</option>
                                  <option value="Draft">Draft</option>
                                  <option value="Submitted">Submitted</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              );
                            } else if (af.field === 'current_date' || af.field === 'delivery_date') {
                              return (
                                <input type="date" className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)} />
                              );
                            } else if (['grand_total', 'net_total', 'total_taxes_and_charges'].includes(af.field)) {
                              return (
                                <input type="number" className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)} placeholder="0.00" />
                              );
                            } else if (af.operator === 'is') {
                              return (
                                <select className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)}>
                                  <option value="">Select...</option>
                                  <option value="set">set</option>
                                  <option value="not set">not set</option>
                                </select>
                              );
                            } else {
                              return (
                                <input type="text" className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)} placeholder="Value..." />
                              );
                            }
                          })()
                        }
                        <button className="af-remove" onClick={() => handleRemoveFilter(idx)}>×</button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="af-actions">
                  <button className="af-add-btn" onClick={handleAddFilter}>+ Add a Filter</button>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {advancedFilters.length > 0 && <button className="af-clear-btn" onClick={clearAdvancedFilters}>Clear Filters</button>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Table Container */}
          <div className="table-wrapper">
            <div className="table-card">
              <div className="table-scroll-container">
                {loading ? (
                  <div className="loading-container">
                    <div className="spinner"></div>
                  </div>
                ) : error ? (
                  <div className="empty-state" style={{ color: "#ef4444" }}>
                    {error}
                  </div>
                ) : (
                  <>
                    {viewMode === 'table' && (
                      <>
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  onChange={handleSelectAll}
                                  checked={filteredOrders.length > 0 && selectedOrders.length === filteredOrders.length}
                                />
                              </th>
                              <th>ID</th>
                              <th>Customer</th>
                              <th>Date</th>
                              <th>Order Type</th>
                              <th style={{ textAlign: "center" }}>Status</th>
                              <th style={{ textAlign: "right" }}>Grand Total</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          {filteredOrders.length > 0 && (
                            <tbody>
                              {paginateItems(filteredOrders, __pgPage, __pgSize).map((order) => {
                                const isSelected = selectedOrders.includes(order.id);
                                return (
                                  <tr
                                    key={order.id}
                                    onClick={() => navigate(`/sales-orders/${order.id}`)}
                                    className={isSelected ? "selected-row" : ""}
                                  >
                                    <td onClick={(e) => e.stopPropagation()}>
                                      <input
                                        type="checkbox"
                                        className="row-checkbox"
                                        checked={isSelected}
                                        onChange={(e) => handleSelectOrder(order.id, e)}
                                      />
                                    </td>
                                    <td>
                                      <span className="lead-id-code" title={order.series || `SO-${order.id}`}>
                                        {order.series || `SO-${order.id}`}
                                      </span>
                                    </td>
                                    <td>
                                      <span className="customer-name">{order.customer || "N/A"}</span>
                                    </td>
                                    <td style={{ color: "#94a3b8" }}>{order.current_date || "N/A"}</td>
                                    <td style={{ color: "#94a3b8" }}>{order.order_type || "N/A"}</td>
                                    <td style={{ textAlign: "center" }}>
                                      <div className="status-pipeline-track">
                                        {/* Segment 1: Sales Order Status */}
                                        <span
                                          className={`pipeline-step first-step ${(order.doc_status || "Draft").toLowerCase() === "submitted" ? "step-success" : (order.doc_status || "Draft").toLowerCase() === "cancelled" ? "step-danger" : "step-draft"}`}
                                          title={`Sales Order: ${order.doc_status || 'Draft'}`}
                                        >
                                          {order.doc_status || 'Draft'}
                                        </span>

                                        {/* Segment 2: Delivery Note Status */}
                                        <span
                                          className={`pipeline-step middle-step ${order.has_delivery_note ? "step-success" : "step-danger"}`}
                                          title={order.has_delivery_note ? "Delivery Note Exists" : "No Delivery Note"}
                                        >
                                          {order.has_delivery_note ? "Delivery Note" : "No Delivery Note"}
                                        </span>

                                        {/* Segment 3: Sales Invoice Status */}
                                        <span
                                          className={`pipeline-step last-step ${order.has_sales_invoice ? "step-success" : "step-danger"}`}
                                          title={order.has_sales_invoice ? "Sales Invoice Exists" : "No Sales Invoice"}
                                        >
                                          {order.has_sales_invoice ? "Sales Invoice" : "No Sales Invoice"}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="crm-currency-cell" style={{ textAlign: "right", fontWeight: 600 }}>
                                      {formatListCurrency(order.grand_total || 0, order.currency)}
                                    </td>
                                    <td>
                                      <PermissionGuard doctype="Sales Order" action="delete">
                                        <button
                                          className="trash-btn"
                                          onClick={(e) => deleteOrder(e, order.id, order.doc_status)}
                                          title="Delete Order"
                                        >
                                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                          </svg>
                                        </button>
                                      </PermissionGuard>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          )}
                        </table>
                      </>
                    )}

                    {viewMode === 'kanban' && filteredOrders.length > 0 && (
                      <div className="kanban-board">
                        {Object.entries(kanbanColumns).map(([status, statusOrders]) => (
                          <div key={status} className="kanban-column">
                            <div className="column-header">
                              <span>{status}</span>
                              <span className="column-count">{statusOrders.length}</span>
                            </div>
                            <div className="column-cards">
                              {statusOrders.map(order => (
                                <div key={order.id} className="kanban-card" onClick={() => navigate(`/sales-orders/${order.id}`)}>
                                  <div className="kanban-card-header">
                                    <div className="kanban-card-content">
                                      <div className="order-card-id" style={{ marginBottom: '4px' }}>{order.series || `SO-${order.id}`}</div>
                                      <div className="kanban-card-title">{order.customer || "N/A"}</div>
                                      <div className="kanban-card-company">{order.order_type || "N/A"}</div>
                                      <div className="kanban-card-value">{order.currency} {Number(order.grand_total || 0).toFixed(2)}</div>
                                    </div>
                                    <PermissionGuard doctype="Sales Order" action="delete">
                                      <button className="delete-btn-small" onClick={(e) => deleteOrder(e, order.id, order.doc_status)}>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                          <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                          <path d="M10 11v5M14 11v5" />
                                        </svg>
                                      </button>
                                    </PermissionGuard>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {viewMode === 'card' && filteredOrders.length > 0 && (
                      <div className="card-view-grid">
                        {filteredOrders.map(order => (
                          <div key={order.id} className="order-card" onClick={() => navigate(`/sales-orders/${order.id}`)}>
                            <div className="order-card-header">
                              <div>
                                <div className="order-card-id">{order.series || `SO-${order.id}`}</div>
                                <div className="order-card-customer">{order.customer || "N/A"}</div>
                              </div>
                              <div className="status-pipeline-track">
                                <span
                                  className={`pipeline-step first-step ${(order.doc_status || "Draft").toLowerCase() === "submitted" ? "step-success" : (order.doc_status || "Draft").toLowerCase() === "cancelled" ? "step-danger" : "step-draft"}`}
                                >
                                  {order.doc_status || 'Draft'}
                                </span>
                                <span
                                  className={`pipeline-step middle-step ${order.has_delivery_note ? "step-success" : "step-danger"}`}
                                >
                                  {order.has_delivery_note ? "Delivery Note" : "No Delivery Note"}
                                </span>
                                <span
                                  className={`pipeline-step last-step ${order.has_sales_invoice ? "step-success" : "step-danger"}`}
                                >
                                  {order.has_sales_invoice ? "Sales Invoice" : "No Sales Invoice"}
                                </span>
                              </div>
                            </div>
                            <div className="order-card-detail">
                              <span>Date:</span>
                              <span>{order.current_date || "N/A"}</span>
                            </div>
                            <div className="order-card-detail">
                              <span>Type:</span>
                              <span>{order.order_type || "N/A"}</span>
                            </div>
                            <div className="order-card-footer">
                              <span className="order-card-total">{order.currency} {Number(order.grand_total || 0).toFixed(2)}</span>
                              <PermissionGuard doctype="Sales Order" action="delete">
                                <button className="trash-btn" onClick={(e) => deleteOrder(e, order.id, order.doc_status)}>
                                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </PermissionGuard>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {viewMode === 'report' && filteredOrders.length > 0 && (
                      <div className="report-view-container">
                        <table className="report-table">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Customer</th>
                              <th>Company</th>
                              <th>Date</th>
                              <th>Type</th>
                              <th>Status</th>
                              <th>Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredOrders.map(order => (
                              <tr key={order.id} onClick={() => navigate(`/sales-orders/${order.id}`)} style={{ cursor: 'pointer' }}>
                                <td>{order.series || `SO-${order.id}`}</td>
                                <td style={{ color: '#fff', fontWeight: 600 }}>{order.customer || "N/A"}</td>
                                <td>{order.company || "N/A"}</td>
                                <td>{order.current_date || "N/A"}</td>
                                <td>{order.order_type || "N/A"}</td>
                                <td>{order.doc_status || 'Draft'}</td>
                                <td className="crm-currency-cell" style={{ color: '#10b981', fontWeight: 600, textAlign: 'right' }}>{formatListCurrency(order.grand_total || 0, order.currency)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {filteredOrders.length === 0 && (
                      <div className="empty-state" style={{ flex: 1, minHeight: "350px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <svg className="empty-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <div>
                          <h3 style={{ fontSize: "15px", fontWeight: "600", marginBottom: "4px" }}>No sales orders found</h3>
                          <p style={{ fontSize: "13px" }}>Try adjusting your filters or create a new Sales Order.</p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            {viewMode === 'table' && (
              <PaginationBar
                totalItems={(filteredOrders || []).length}
                currentPage={__pgPage}
                pageSize={__pgSize}
                onPageChange={__setPgPage}
                onPageSizeChange={__setPgSize}
              />
            )}
          </div>
        </div>
      </div>

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Sales Order"
          defaultSections={SALES_ORDER_DEFAULT_SECTIONS}
          onSave={() => {
            fetchOrders();
          }}
        />
      )}
      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Sales Order"
        data={filteredOrders}
        totalCount={orders.length}
      />
    </>
  );
};

export default ListSalesOrder;