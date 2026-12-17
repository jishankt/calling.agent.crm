import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  RefreshCw,
  ArrowRight,
  Plus,
  Trash2,
  MoreHorizontal,
  MoreVertical,
  Filter,
  ArrowDownUp,
  PanelRight,
  Settings,
  Check,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import ToggleSwitch from "../common/ToggleSwitch";
import SearchableSelect from "../common/SearchableSelect";
import CustomizeFormModal from "../CustomizeFormModal";
import UOMModal from "./UOMModal";

const pageCss = `
  .uomc-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .uomc-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px 24px;
    overflow: hidden;
  }
  .uomc-action-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .uomc-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .uomc-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .uomc-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .uomc-action-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .uomc-rect-control {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: all 0.15s ease;
  }
  .uomc-rect-control:hover {
    border-color: #cbd5e1;
    background: var(--clp-card-subtle, #f8fafc);
  }
  .uomc-icon-btn {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
  .uomc-stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 14px;
  }
  @media (max-width: 768px) {
    .uomc-stats-grid {
      grid-template-columns: 1fr;
    }
  }
  .uomc-stat-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 12px 16px;
  }
  .uomc-stat-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--clp-text-secondary, #64748b);
  }
  .uomc-stat-value {
    font-size: 22px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    margin-top: 2px;
  }
  .uomc-filter-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }
  .uomc-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .uomc-filter-input {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    min-width: 170px;
    outline: none;
  }
  .uomc-filter-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
  }
  .uomc-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: hidden;
  }
  .uomc-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .uomc-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .uomc-list-table thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 12px 16px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--clp-text-secondary, #64748b);
  }
  .uomc-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .uomc-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .uomc-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .uomc-avatar-badge {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    background: #2563eb;
    color: #ffffff;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .uomc-id-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    padding: 0 8px;
    border-radius: 6px;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-secondary, #475569);
    font-size: 12px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .uomc-type-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-secondary, #475569);
    white-space: nowrap;
  }
  .uomc-delete-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--clp-text-muted, #94a3b8);
    cursor: pointer;
    padding: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .uomc-delete-btn:hover {
    color: #dc2626;
    background: #fef2f2;
    border-color: #fecaca;
  }
  .uomc-cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 14px;
    padding: 16px;
  }
  .uomc-card-item {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    background: var(--clp-card-bg, #ffffff);
    cursor: pointer;
    transition: box-shadow 0.15s ease, border-color 0.15s ease;
  }
  .uomc-card-item:hover {
    border-color: #93c5fd;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }
  .uomc-kanban-board {
    display: flex;
    gap: 14px;
    padding: 16px;
    overflow-x: auto;
    height: 100%;
    align-items: flex-start;
  }
  .uomc-kanban-column {
    flex: 0 0 290px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  .uomc-kanban-col-header {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    font-weight: 700;
  }
  .uomc-kanban-col-body {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .uomc-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px;
    padding: 10px 12px;
    cursor: pointer;
  }
  .uomc-report-table-wrap {
    overflow-x: auto;
    width: 100%;
  }
  .uomc-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .uomc-report-table th {
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 10px 14px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--clp-text-secondary, #64748b);
  }
  .uomc-report-table td {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
  }
  .uomc-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 14px 16px;
    margin-bottom: 14px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
  }
  .uomc-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  .uomc-af-title {
    font-size: 13px;
    font-weight: 700;
    margin: 0;
  }
  .uomc-af-close {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    color: var(--clp-text-secondary, #64748b);
  }
  .uomc-af-row {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
    flex-wrap: wrap;
  }
  .uomc-af-select,
  .uomc-af-input {
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
  }
  .uomc-af-input {
    flex: 1;
    min-width: 150px;
  }
  .uomc-af-remove {
    background: none;
    border: 1px solid #fecaca;
    color: #dc2626;
    border-radius: 6px;
    height: 32px;
    padding: 0 10px;
    cursor: pointer;
    font-size: 12px;
  }
  .uomc-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
  }
  .uomc-af-add-btn {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #cbd5e1);
    border-radius: 6px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .uomc-af-clear-btn {
    background: transparent;
    border: none;
    color: #dc2626;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .uomc-af-apply-btn {
    background: #2563eb;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    padding: 6px 14px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .clp-uomc-page .clp-status-pill,
  .clp-uomc-page .clp-save-btn-compact,
  .clp-uomc-page .clp-save-btn-compact .button-outer,
  .clp-uomc-page .clp-save-btn-compact .button-inner,
  .clp-uomc-page .clp-btn,
  .clp-uomc-page .clp-more-menu-btn {
    border-radius: 6px !important;
  }
`;

const FILTER_FIELDS = [
  { value: "from_uom_name", label: "From UOM" },
  { value: "to_uom_name", label: "To UOM" },
  { value: "conversion_factor", label: "Conversion Factor" },
];

export default function UOMConversion() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [conversions, setConversions] = useState([]);
  const [uoms, setUoms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingConversion, setEditingConversion] = useState(null);
  const [formData, setFormData] = useState({
    from_uom_id: "",
    to_uom_id: "",
    conversion_factor: 1,
    is_active: true,
  });

  const [viewMode, setViewMode] = useState("table");
  const [showFilters, setShowFilters] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("id_desc");
  const [selectedIds, setSelectedIds] = useState([]);

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [formMenuOpen, setFormMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [uomModalTarget, setUomModalTarget] = useState(null);

  const moreMenuRef = useRef(null);
  const formMoreMenuRef = useRef(null);

  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [convRes, uomRes] = await Promise.all([
        fetch(`${API_BASE_URL}/uom/conversions/`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE_URL}/uom/?is_active=true`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      if (convRes.ok) {
        const convData = await convRes.json();
        setConversions(Array.isArray(convData) ? convData : []);
      }
      if (uomRes.ok) {
        const uomData = await uomRes.json();
        setUoms(Array.isArray(uomData) ? uomData : []);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
      if (formMoreMenuRef.current && !formMoreMenuRef.current.contains(e.target)) {
        setFormMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const getUOMName = (id) => {
    const uom = uoms.find((u) => String(u.id) === String(id));
    return uom ? uom.uom_name : String(id || "");
  };

  const handleCreate = async () => {
    if (!formData.from_uom_id || !formData.to_uom_id) {
      setError("Please select both From and To UOMs");
      return;
    }
    if (Number(formData.conversion_factor) <= 0) {
      setError("Conversion factor must be greater than zero");
      return;
    }
    if (String(formData.from_uom_id) === String(formData.to_uom_id)) {
      setError("From and To UOM cannot be the same");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/uom/conversions/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowCreateModal(false);
        setFormData({ from_uom_id: "", to_uom_id: "", conversion_factor: 1, is_active: true });
        fetchData();
      } else {
        const err = await res.json().catch(() => ({}));
        setError(err.detail || "Failed to create conversion");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id) => {
    if (Number(formData.conversion_factor) <= 0) {
      setError("Conversion factor must be greater than zero");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/uom/conversions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          conversion_factor: formData.conversion_factor,
          is_active: formData.is_active,
        }),
      });
      if (res.ok) {
        setShowCreateModal(false);
        setEditingConversion(null);
        setFormData({ from_uom_id: "", to_uom_id: "", conversion_factor: 1, is_active: true });
        fetchData();
      } else {
        const err = await res.json().catch(() => ({}));
        setError(err.detail || "Failed to update conversion");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this conversion rule?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/uom/conversions/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setSelectedIds((prev) => prev.filter((item) => item !== id));
        if (editingConversion === id) {
          setShowCreateModal(false);
          setEditingConversion(null);
        }
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected conversion rule(s)?`)) return;
    try {
      await Promise.all(
        selectedIds.map((id) =>
          fetch(`${API_BASE_URL}/uom/conversions/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          })
        )
      );
      setSelectedIds([]);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredConversions = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    const list = conversions.filter((conv) => {
      const fromName = (conv.from_uom_name || getUOMName(conv.from_uom_id)).toLowerCase();
      const toName = getUOMName(conv.to_uom_id).toLowerCase();
      const matchesSearch = !search || fromName.includes(search) || toName.includes(search);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && conv.is_active) ||
        (statusFilter === "inactive" && !conv.is_active);

      if (!matchesSearch || !matchesStatus) return false;

      for (const rule of advancedFilters) {
        if (!rule.value) continue;
        const val =
          rule.field === "from_uom_name"
            ? fromName
            : rule.field === "to_uom_name"
              ? toName
              : String(conv.conversion_factor || "");
        const target = val.toLowerCase();
        const query = rule.value.toLowerCase();
        if (rule.operator === "contains" && !target.includes(query)) return false;
        if (rule.operator === "equals" && target !== query) return false;
        if (rule.operator === "not_equals" && target === query) return false;
        if (rule.operator === "starts_with" && !target.startsWith(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name_asc") {
        return getUOMName(a.from_uom_id).localeCompare(getUOMName(b.from_uom_id));
      }
      return Number(b.id) - Number(a.id);
    });
  }, [conversions, uoms, searchTerm, statusFilter, advancedFilters, sortBy]);

  const paginated = paginateItems(filteredConversions, __pgPage, __pgSize);

  const handleRowClick = (conv) => {
    setError("");
    setEditingConversion(conv.id);
    setFormData({
      from_uom_id: conv.from_uom_id,
      to_uom_id: conv.to_uom_id,
      conversion_factor: conv.conversion_factor,
      is_active: conv.is_active,
    });
    setShowCreateModal(true);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(paginated.map((c) => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id, e) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const uomOptions = uoms.map((u) => ({
    value: String(u.id),
    label: u.uom_name,
  }));

  const closeForm = () => {
    setShowCreateModal(false);
    setEditingConversion(null);
    setError("");
    setFormData({ from_uom_id: "", to_uom_id: "", conversion_factor: 1, is_active: true });
  };

  if (showCreateModal) {
    return (
      <>
        <style>{pageCss}</style>
        <div className="clp-page clp-uomc-page">
          <header className="clp-header">
            <div className="clp-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={closeForm}
                title="Go Back"
              >
                <div className="green-box">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <div className="clp-title-row">
                <h1 className="clp-title">
                  {editingConversion ? "Edit Conversion" : "New Conversion"}
                </h1>
                <span className={`clp-status-pill ${editingConversion ? "saved" : "not-saved"}`}>
                  <span className="clp-status-dot" />
                  {editingConversion ? "Saved" : "Not Saved"}
                </span>
              </div>
            </div>

            <div className="clp-header-actions">
              <div style={{ position: "relative" }} ref={formMoreMenuRef}>
                <button
                  type="button"
                  className="clp-more-menu-btn"
                  onClick={() => setFormMenuOpen((prev) => !prev)}
                  title="More Options"
                >
                  <MoreVertical size={14} />
                </button>
                {formMenuOpen && (
                  <div className="clp-more-dropdown-menu">
                    <div
                      role="button"
                      tabIndex={0}
                      className="clp-more-dropdown-item"
                      onClick={() => {
                        setFormMenuOpen(false);
                        setShowCustomizeModal(true);
                      }}
                    >
                      <Settings size={14} />
                      <span>Customize Form</span>
                    </div>
                    {editingConversion && (
                      <div
                        role="button"
                        tabIndex={0}
                        className="clp-more-dropdown-item"
                        style={{ color: "#ef4444" }}
                        onClick={() => {
                          setFormMenuOpen(false);
                          handleDelete(editingConversion);
                        }}
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                onClick={closeForm}
              >
                Discard
              </button>

              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={editingConversion ? () => handleUpdate(editingConversion) : handleCreate}
                disabled={saving}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Check size={14} strokeWidth={2.5} />
                      {saving ? "Saving..." : "Save"}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </header>

          <main className="clp-workspace">
            <div className="clp-container">
              {error && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div className="clp-form-column">
                <section className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">{getDoctypeAlias("Conversion")} Details</h2>
                        <p className="clp-section-desc">
                          {editingConversion ? "Modify existing conversion rule" : "Create a new conversion rule between UOMs"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      <div className="clp-form-group">
                        <label className="clp-label">
                          From UOM <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        <SearchableSelect
                          value={String(formData.from_uom_id || "")}
                          onChange={(val) => setFormData((prev) => ({ ...prev, from_uom_id: val }))}
                          options={uomOptions}
                          placeholder="Select From UOM..."
                          disabled={Boolean(editingConversion)}
                          onCreateNew={() => setUomModalTarget("from_uom_id")}
                          createNewText="+ Create a new UOM"
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">
                          To UOM <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        <SearchableSelect
                          value={String(formData.to_uom_id || "")}
                          onChange={(val) => setFormData((prev) => ({ ...prev, to_uom_id: val }))}
                          options={uomOptions}
                          placeholder="Select To UOM..."
                          disabled={Boolean(editingConversion)}
                          onCreateNew={() => setUomModalTarget("to_uom_id")}
                          createNewText="+ Create a new UOM"
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">
                          Conversion Factor <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        <input
                          type="number"
                          step="any"
                          className="clp-input"
                          value={formData.conversion_factor}
                          onChange={(e) => setFormData((prev) => ({ ...prev, conversion_factor: e.target.value }))}
                        />
                        <span style={{ fontSize: "11.5px", color: "var(--clp-text-secondary, #64748b)", marginTop: "4px" }}>
                          How many "To" units make 1 "From" unit
                        </span>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Status</label>
                        <ToggleSwitch
                          checked={formData.is_active}
                          onChange={(e) => setFormData((prev) => ({ ...prev, is_active: e.target.checked }))}
                          label="Active"
                        />
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </main>

          {uomModalTarget && (
            <UOMModal
              isOpen={Boolean(uomModalTarget)}
              onClose={() => setUomModalTarget(null)}
              onSuccess={(created) => {
                const targetField = uomModalTarget;
                setUomModalTarget(null);
                fetchData();
                if (created?.id) {
                  setFormData((prev) => ({ ...prev, [targetField]: String(created.id) }));
                }
              }}
            />
          )}

          {showCustomizeModal && (
            <CustomizeFormModal
              isOpen={showCustomizeModal}
              onClose={() => setShowCustomizeModal(false)}
              doctypeName="UOM Conversion Factor"
              baseSections={[
                {
                  key: "details",
                  label: "Conversion Details",
                  order: 1,
                  columns: 2,
                  fields: [
                    { fieldname: "from_uom_id", label: "From UOM", fieldtype: "Link", options: "UOM", reqd: 1, order: 1 },
                    { fieldname: "to_uom_id", label: "To UOM", fieldtype: "Link", options: "UOM", reqd: 1, order: 2 },
                    { fieldname: "conversion_factor", label: "Conversion Factor", fieldtype: "Float", reqd: 1, order: 3 },
                    { fieldname: "is_active", label: "Active", fieldtype: "Check", order: 4 },
                  ],
                },
              ]}
            />
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <style>{pageCss}</style>
      <div className="uomc-list-container">
        <div className="uomc-list-main">
          {/* Top Action Bar */}
          <div className="uomc-action-bar">
            <div className="uomc-header-titles">
              <h1 className="uomc-page-title">UOM Conversions</h1>
              <span className="uomc-page-subtitle">
                Manage global conversion rules between units of measurement
              </span>
            </div>

            <div className="uomc-action-group">
              <select
                className="uomc-rect-control"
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
                className="uomc-rect-control uomc-icon-btn"
                onClick={fetchData}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="uomc-rect-control uomc-icon-btn"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  title="More Options"
                >
                  <MoreHorizontal size={15} />
                </button>
                {showMoreMenu && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      right: 0,
                      marginTop: "6px",
                      background: "var(--clp-card-bg, #ffffff)",
                      border: "1px solid var(--clp-border, #e2e8f0)",
                      borderRadius: "8px",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                      minWidth: "160px",
                      zIndex: 40,
                      padding: "4px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowCustomizeModal(true);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        width: "100%",
                        padding: "8px 12px",
                        background: "none",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "var(--clp-text-primary, #0f172a)",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <Settings size={14} />
                      Customize Form
                    </button>
                  </div>
                )}
              </div>

              {selectedIds.length > 0 && (
                <button
                  type="button"
                  className="uomc-rect-control"
                  style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                  onClick={handleDeleteSelected}
                >
                  <Trash2 size={14} />
                  Delete ({selectedIds.length})
                </button>
              )}

              <button
                type="button"
                className="primary-btn-3d"
                onClick={() => {
                  setError("");
                  setEditingConversion(null);
                  setFormData({ from_uom_id: "", to_uom_id: "", conversion_factor: 1, is_active: true });
                  setShowCreateModal(true);
                }}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Plus size={14} strokeWidth={2.5} />
                      Add Conversion
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="uomc-rect-control uomc-icon-btn"
                onClick={() => setShowFilters((prev) => !prev)}
                title="Toggle Filters"
              >
                <PanelRight size={15} />
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="uomc-stats-grid">
            <div className="uomc-stat-card">
              <div className="uomc-stat-label">Total Conversions</div>
              <div className="uomc-stat-value">{conversions.length}</div>
            </div>
            <div className="uomc-stat-card">
              <div className="uomc-stat-label">Active</div>
              <div className="uomc-stat-value" style={{ color: "#16a34a" }}>
                {conversions.filter((c) => c.is_active).length}
              </div>
            </div>
            <div className="uomc-stat-card">
              <div className="uomc-stat-label">UOMs</div>
              <div className="uomc-stat-value">{uoms.length}</div>
            </div>
          </div>

          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: "6px", marginBottom: "14px", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px" }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Filter Bar */}
          {showFilters && (
            <div className="uomc-filter-bar">
              <div className="uomc-filter-inputs">
                <input
                  type="text"
                  className="uomc-filter-input"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Search conversions..."
                />
                <select
                  className="uomc-filter-input"
                  style={{ minWidth: "130px" }}
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    __setPgPage(1);
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="uomc-rect-control"
                  onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                  title="Toggle Sort Order"
                >
                  <ArrowDownUp size={14} />
                  {sortBy === "id_desc" ? "Last Updated On" : "From UOM (A-Z)"}
                </button>

                <button
                  type="button"
                  className="uomc-rect-control"
                  onClick={() => setShowAdvancedFilters((prev) => !prev)}
                  style={
                    showAdvancedFilters || advancedFilters.length > 0
                      ? { borderColor: "#2563eb", color: "#2563eb" }
                      : undefined
                  }
                  title="Advanced Filters"
                >
                  <Filter size={14} />
                  Filter{advancedFilters.length > 0 ? ` (${advancedFilters.length})` : ""}
                </button>
              </div>
            </div>
          )}

          {showAdvancedFilters && (
            <div className="uomc-advanced-filter-panel">
              <div className="uomc-af-header">
                <h3 className="uomc-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="uomc-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ✕
                </button>
              </div>
              {advancedFilters.map((rule, idx) => (
                <div key={idx} className="uomc-af-row">
                  <select
                    className="uomc-af-select"
                    value={rule.field}
                    onChange={(e) =>
                      setAdvancedFilters((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, field: e.target.value } : r))
                      )
                    }
                  >
                    {FILTER_FIELDS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <select
                    className="uomc-af-select"
                    value={rule.operator}
                    onChange={(e) =>
                      setAdvancedFilters((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, operator: e.target.value } : r))
                      )
                    }
                  >
                    <option value="contains">Contains</option>
                    <option value="equals">Equals</option>
                    <option value="not_equals">Not Equals</option>
                    <option value="starts_with">Starts With</option>
                  </select>
                  <input
                    type="text"
                    className="uomc-af-input"
                    value={rule.value}
                    placeholder="Value..."
                    onChange={(e) =>
                      setAdvancedFilters((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r))
                      )
                    }
                  />
                  <button
                    type="button"
                    className="uomc-af-remove"
                    onClick={() => setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="uomc-af-actions">
                <button
                  type="button"
                  className="uomc-af-add-btn"
                  onClick={() =>
                    setAdvancedFilters((prev) => [
                      ...prev,
                      { field: "from_uom_name", operator: "contains", value: "" },
                    ])
                  }
                >
                  + Add Filter
                </button>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button
                    type="button"
                    className="uomc-af-clear-btn"
                    onClick={() => setAdvancedFilters([])}
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    className="uomc-af-apply-btn"
                    onClick={() => setShowAdvancedFilters(false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Card */}
          <div className="uomc-table-card">
            <div className="uomc-table-scroll">
              {loading ? (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "48px", gap: "10px", color: "#64748b" }}>
                  <Loader2 className="animate-spin" size={20} color="#2563eb" />
                  <span>Loading conversions...</span>
                </div>
              ) : filteredConversions.length === 0 ? (
                <div style={{ padding: "48px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                  No conversion rules found. Click <strong>Add Conversion</strong> to create one.
                </div>
              ) : viewMode === "card" ? (
                <div className="uomc-cards-grid">
                  {paginated.map((conv) => (
                    <div
                      key={conv.id}
                      className="uomc-card-item"
                      onClick={() => handleRowClick(conv)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "14px" }}>
                          <span>{conv.from_uom_name || getUOMName(conv.from_uom_id)}</span>
                          <ArrowRight size={14} color="#64748b" />
                          <span>{getUOMName(conv.to_uom_id)}</span>
                        </div>
                        <span className="uomc-id-badge">{conv.conversion_factor}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span
                          className="uomc-type-pill"
                          style={
                            conv.is_active
                              ? { color: "#16a34a", borderColor: "#bbf7d0", background: "#f0fdf4", gap: "4px" }
                              : { color: "#dc2626", borderColor: "#fecaca", background: "#fef2f2", gap: "4px" }
                          }
                        >
                          {conv.is_active ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                          {conv.is_active ? "Active" : "Inactive"}
                        </span>
                        <button
                          type="button"
                          className="uomc-delete-btn"
                          onClick={(e) => handleDelete(conv.id, e)}
                          title="Delete Conversion"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "kanban" ? (
                <div className="uomc-kanban-board">
                  {[
                    { label: "Active", items: filteredConversions.filter((c) => c.is_active), color: "#16a34a" },
                    { label: "Inactive", items: filteredConversions.filter((c) => !c.is_active), color: "#dc2626" },
                  ].map((col) => (
                    <div key={col.label} className="uomc-kanban-column">
                      <div className="uomc-kanban-col-header">
                        <span style={{ color: col.color }}>{col.label}</span>
                        <span className="uomc-id-badge">{col.items.length}</span>
                      </div>
                      <div className="uomc-kanban-col-body">
                        {col.items.map((conv) => (
                          <div
                            key={conv.id}
                            className="uomc-kanban-card"
                            onClick={() => handleRowClick(conv)}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 600, fontSize: "13px", marginBottom: "6px" }}>
                              <span>{conv.from_uom_name || getUOMName(conv.from_uom_id)}</span>
                              <ArrowRight size={13} color="#64748b" />
                              <span>{getUOMName(conv.to_uom_id)}</span>
                            </div>
                            <span className="uomc-id-badge">Factor: {conv.conversion_factor}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "report" ? (
                <div className="uomc-report-table-wrap">
                  <table className="uomc-report-table">
                    <thead>
                      <tr>
                        <th>From</th>
                        <th>To</th>
                        <th>Factor</th>
                        <th>Status</th>
                        <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginated.map((conv) => (
                        <tr key={conv.id} style={{ cursor: "pointer" }} onClick={() => handleRowClick(conv)}>
                          <td style={{ fontWeight: 600 }}>{conv.from_uom_name || getUOMName(conv.from_uom_id)}</td>
                          <td style={{ fontWeight: 600 }}>{getUOMName(conv.to_uom_id)}</td>
                          <td><span className="uomc-id-badge">{conv.conversion_factor}</span></td>
                          <td>{conv.is_active ? "Active" : "Inactive"}</td>
                          <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="uomc-delete-btn"
                              onClick={(e) => handleDelete(conv.id, e)}
                              title="Delete Conversion"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <table className="uomc-list-table">
                  <thead>
                    <tr>
                      <th style={{ width: "44px" }}>
                        <input
                          type="checkbox"
                          checked={paginated.length > 0 && paginated.every((c) => selectedIds.includes(c.id))}
                          onChange={handleSelectAll}
                          style={{ width: "15px", height: "15px", cursor: "pointer" }}
                        />
                      </th>
                      <th>From</th>
                      <th>To</th>
                      <th>Factor</th>
                      <th>Status</th>
                      <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((conv) => (
                      <tr key={conv.id} onClick={() => handleRowClick(conv)}>
                        <td onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(conv.id)}
                            onChange={(e) => handleSelectOne(conv.id, e)}
                            style={{ width: "15px", height: "15px", cursor: "pointer" }}
                          />
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontWeight: 700 }}>
                            <span className="uomc-avatar-badge">
                              {(conv.from_uom_name || getUOMName(conv.from_uom_id)).slice(0, 2).toUpperCase()}
                            </span>
                            <span>{conv.from_uom_name || getUOMName(conv.from_uom_id)}</span>
                          </div>
                        </td>
                        <td style={{ fontWeight: 600 }}>
                          {getUOMName(conv.to_uom_id)}
                        </td>
                        <td>
                          <span className="uomc-id-badge">{conv.conversion_factor}</span>
                        </td>
                        <td>
                          <span
                            className="uomc-type-pill"
                            style={
                              conv.is_active
                                ? { color: "#16a34a", borderColor: "#bbf7d0", background: "#f0fdf4", gap: "5px" }
                                : { color: "#dc2626", borderColor: "#fecaca", background: "#fef2f2", gap: "5px" }
                            }
                          >
                            {conv.is_active ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                            {conv.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="uomc-delete-btn"
                            onClick={(e) => handleDelete(conv.id, e)}
                            title="Delete Conversion"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                padding: "8px 16px",
                borderTop: "1px solid var(--clp-border, #e2e8f0)",
                background: "var(--clp-card-bg, #ffffff)",
              }}
            >
              <PaginationBar
                totalItems={filteredConversions.length}
                currentPage={__pgPage}
                pageSize={__pgSize}
                onPageChange={__setPgPage}
                onPageSizeChange={__setPgSize}
              />
            </div>
          </div>
        </div>

        {showCustomizeModal && (
          <CustomizeFormModal
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
            doctypeName="UOM Conversion Factor"
            baseSections={[
              {
                key: "details",
                label: "Conversion Details",
                order: 1,
                columns: 2,
                fields: [
                  { fieldname: "from_uom_id", label: "From UOM", fieldtype: "Link", options: "UOM", reqd: 1, order: 1 },
                  { fieldname: "to_uom_id", label: "To UOM", fieldtype: "Link", options: "UOM", reqd: 1, order: 2 },
                  { fieldname: "conversion_factor", label: "Conversion Factor", fieldtype: "Float", reqd: 1, order: 3 },
                  { fieldname: "is_active", label: "Active", fieldtype: "Check", order: 4 },
                ],
              },
            ]}
          />
        )}
      </div>
    </>
  );
}
