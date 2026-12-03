import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Search,
    X,
    Trash2,
    ChevronRight,
    RefreshCw,
    MoreHorizontal,
    SlidersHorizontal,
    Layers,
    Building2,
    CheckCircle2,
    XCircle,
    Briefcase
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";

function FilterDropdown({ value, options, onChange, minWidth = "130px", align = "left", className = "" }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const selected = options.find((o) => o.value === value) || options[0] || { label: value, value };

    return (
        <div ref={ref} className={`filter-dropdown-wrapper ${className}`} style={{ position: "relative", minWidth }}>
            <div
                onClick={() => setOpen((v) => !v)}
                className={`status-dropdown-trigger ${open ? "open" : ""}`}
            >
                <span className="status-dropdown-text">{selected.label}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </div>
            {open && (
                <div
                    className="status-dropdown-menu"
                    style={align === "right" ? { right: 0, left: "auto" } : { left: 0, right: "auto" }}
                >
                    {options.map((o) => (
                        <div
                            key={o.value}
                            onClick={() => {
                                onChange(o.value);
                                setOpen(false);
                            }}
                            className={`status-dropdown-option ${o.value === value ? "selected" : ""}`}
                        >
                            {o.label}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function CostCenterList() {
    const navigate = useNavigate();
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    const [costCenters, setCostCenters] = useState([]);
    const [companiesData, setCompaniesData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
    const [statusFilter, setStatusFilter] = useState("All Status");
    const [companyFilter, setCompanyFilter] = useState("All Companies");
    const [viewMode, setViewMode] = useState("table");

    const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();

    const fetchCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = Array.isArray(data) ? data : data.data || [];
                setCompaniesData(dataArray);
            }
        } catch (e) {
            console.error("Failed to fetch companies:", e);
        }
    };

    const fetchCostCenters = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/cost-centers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCostCenters(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Failed to fetch cost centers:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
        fetchCostCenters();
    }, []);

    const handleDelete = async (id, name, e) => {
        if (e) e.stopPropagation();
        if (!window.confirm(`Permanently dissolve cost center "${name}"?`)) return;
        try {
            const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                fetchCostCenters();
            } else {
                alert("Failed to delete cost center.");
            }
        } catch (err) {
            console.error("Delete cost center error:", err);
        }
    };

    // Filter Logic
    const filteredCostCenters = costCenters.filter((cc) => {
        const term = searchTerm.toLowerCase();
        const nameMatch = cc.cost_center_name?.toLowerCase().includes(term);
        const idMatch = (cc.cost_center_number || cc.id)?.toString().toLowerCase().includes(term);
        const resolvedCompany = companiesData.find((c) => c.id === cc.company_id)?.company_name || "";
        const companySearchMatch = resolvedCompany.toLowerCase().includes(term);

        const matchesSearch = !searchTerm || nameMatch || idMatch || companySearchMatch;

        let matchesStatus = true;
        if (statusFilter === "Active") matchesStatus = !cc.disabled;
        else if (statusFilter === "Disabled") matchesStatus = cc.disabled;
        else if (statusFilter === "Group") matchesStatus = cc.is_group;
        else if (statusFilter === "Leaf") matchesStatus = !cc.is_group;

        let matchesCompany = true;
        if (companyFilter !== "All Companies") {
            matchesCompany = cc.company_id === companyFilter;
        }

        return matchesSearch && matchesStatus && matchesCompany;
    });

    const totalPages = Math.ceil(filteredCostCenters.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentItems = filteredCostCenters.slice(startIndex, startIndex + itemsPerPage);

    const getCompanyDisplayName = (cc) => {
        const comp = companiesData.find((c) => c.id === cc.company_id);
        return comp?.company_name || cc.parent_cost_center || "Unassigned";
    };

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
    gap: 12px;
    flex-wrap: wrap;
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
    background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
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
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }

  .primary-btn-3d .button-inner {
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
    background-image: linear-gradient(135deg, #1e293b, #0f172a) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    box-shadow:
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
      0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
      0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
      -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5) !important;
    transition: box-shadow 300ms ease, clip-path 250ms ease, transform 250ms ease;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
  }

  .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px);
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
    flex-shrink: 0 !important;
    transition: transform 250ms ease;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
    user-select: none;
  }

  .primary-btn-3d:hover .button-inner span,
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

  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner {
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 1px 4px rgba(37, 99, 235, 0.22),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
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
    flex-wrap: wrap;
    flex-shrink: 0;
  }

  .search-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 220px;
    max-width: 360px;
  }
  .search-input-wrapper .search-icon {
    position: absolute;
    left: 11px;
    color: #64748b;
    pointer-events: none;
  }

  .filter-input {
    height: 36px;
    width: 180px;
    flex-shrink: 0;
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
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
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
    min-width: 150px;
    cursor: pointer;
  }
  .filter-dropdown-select:focus {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
  }
  .filter-dropdown-select option {
    background: #131827;
    color: #ffffff;
  }

  /* Custom Floating Dropdown Styles */
  .status-dropdown-trigger {
    width: 100%;
    height: 36px;
    padding: 0 12px;
    border: 1px solid #263044;
    border-radius: 8px;
    font-size: 12px;
    background: #0b0e17;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    box-sizing: border-box;
    transition: border-color 0.2s, box-shadow 0.2s;
    user-select: none;
  }
  .status-dropdown-trigger:hover {
    border-color: #3b4d6e;
  }
  .status-dropdown-trigger.open {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
    background: #0b0e17 !important;
    outline: none;
  }
  .status-dropdown-trigger svg {
    color: #94a3b8;
    flex-shrink: 0;
    margin-left: 6px;
    transition: transform 0.15s ease;
  }
  .status-dropdown-trigger.open svg {
    transform: rotate(180deg);
  }
  .status-dropdown-text {
    color: #f8fafc;
    font-weight: 500;
    font-size: 12px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .status-dropdown-menu {
    position: absolute;
    top: 100%;
    z-index: 9999;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.5);
    margin-top: 4px;
    overflow-y: auto;
    max-height: 260px;
    display: flex;
    flex-direction: column;
    min-width: 100%;
    width: max-content;
  }
  .status-dropdown-option {
    padding: 10px 14px;
    font-size: 13px;
    cursor: pointer;
    color: #cbd5e1;
    transition: background 0.15s;
    background: transparent;
    white-space: nowrap;
    text-align: left;
  }
  .status-dropdown-option:hover {
    background: #1e293b;
    color: #ffffff;
  }
  .status-dropdown-option.selected {
    background: #263445;
    color: #ffffff;
    font-weight: 600;
  }
  .status-dropdown-option.selected:hover {
    background: #334155;
  }

  html[data-theme="light"] .status-dropdown-trigger,
  [data-theme="light"] .status-dropdown-trigger {
    background: #ffffff;
    border-color: #cbd5e1;
    height: 36px !important;
    font-size: 12px !important;
    border-radius: 8px !important;
    padding: 0 12px !important;
  }
  html[data-theme="light"] .status-dropdown-trigger:hover,
  [data-theme="light"] .status-dropdown-trigger:hover {
    border-color: #94a3b8;
  }
  html[data-theme="light"] .status-dropdown-trigger.open,
  [data-theme="light"] .status-dropdown-trigger.open {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
    background: #ffffff !important;
    outline: none;
  }
  html[data-theme="light"] .status-dropdown-text,
  [data-theme="light"] .status-dropdown-text {
    color: #0f172a;
    font-size: 12px;
    font-weight: 500;
  }
  html[data-theme="light"] .status-dropdown-trigger svg,
  [data-theme="light"] .status-dropdown-trigger svg,
  html[data-theme="light"] .status-dropdown-trigger.open svg,
  [data-theme="light"] .status-dropdown-trigger.open svg {
    color: #64748b;
  }
  html[data-theme="light"] .status-dropdown-menu,
  [data-theme="light"] .status-dropdown-menu {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 16px rgba(0,0,0,0.12);
  }
  html[data-theme="light"] .status-dropdown-option,
  [data-theme="light"] .status-dropdown-option {
    color: #334155;
    padding: 8px 12px;
    font-size: 12px;
  }
  html[data-theme="light"] .status-dropdown-option:hover,
  [data-theme="light"] .status-dropdown-option:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
  html[data-theme="light"] .status-dropdown-option.selected,
  [data-theme="light"] .status-dropdown-option.selected {
    background: #e2e8f0;
    color: #0f172a;
    font-weight: 600;
  }
  html[data-theme="light"] .status-dropdown-option.selected:hover,
  [data-theme="light"] .status-dropdown-option.selected:hover {
    background: #cbd5e1;
  }

  .reset-filters-btn {
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid #263044;
    background: transparent;
    color: #e879f9;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
    white-space: nowrap;
  }
  .reset-filters-btn:hover {
    background: rgba(217, 70, 239, 0.12);
    border-color: rgba(217, 70, 239, 0.4);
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
  [data-theme="light"] .reset-filters-btn,
  html[data-theme="light"] .reset-filters-btn {
    border-color: #cbd5e1;
    color: #2563eb;
  }
  [data-theme="light"] .reset-filters-btn:hover,
  html[data-theme="light"] .reset-filters-btn:hover {
    background: #eff6ff;
    border-color: #93c5fd;
  }

  /* Advanced Filter Sub-panel */
  .advanced-filters-panel {
    background: #151d27;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
    flex-shrink: 0;
  }
  [data-theme="light"] .advanced-filters-panel,
  html[data-theme="light"] .advanced-filters-panel {
    background: #ffffff;
    border-color: #e2e8f0;
  }
  .adv-filter-label {
    font-size: 11px;
    font-weight: 700;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.06em;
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
  [data-theme="light"] .table-card,
  html[data-theme="light"] .table-card {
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

  .data-table {
    width: 100%;
    min-width: 780px;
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
  [data-theme="light"] .data-table thead,
  html[data-theme="light"] .data-table thead {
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
    white-space: nowrap;
    user-select: none;
  }
  [data-theme="light"] .data-table th,
  html[data-theme="light"] .data-table th {
    background: #f8fafc;
    color: #64748b;
  }

  .data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: all 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 52px;
  }
  [data-theme="light"] .data-table tbody tr,
  html[data-theme="light"] .data-table tbody tr {
    background: #ffffff;
    border-bottom-color: #f1f5f9;
  }
  .data-table tbody tr:hover { background: #171e30; }
  [data-theme="light"] .data-table tbody tr:hover,
  html[data-theme="light"] .data-table tbody tr:hover { background: #f8fafc; }

  .data-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #e2e8f0;
    vertical-align: middle;
    white-space: nowrap;
  }
  [data-theme="light"] .data-table td,
  html[data-theme="light"] .data-table td {
    color: #334155;
  }

  .cc-cell {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .cc-icon-box {
    width: 30px;
    height: 30px;
    background: rgba(59, 130, 246, 0.14);
    color: #60a5fa;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(59, 130, 246, 0.25);
    flex-shrink: 0;
  }
  [data-theme="light"] .cc-icon-box,
  html[data-theme="light"] .cc-icon-box {
    background: #eff6ff;
    color: #2563eb;
    border-color: #dbeafe;
  }

  .cc-name-container {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .cc-name {
    font-weight: 600;
    color: #f8fafc;
    font-size: 13px;
  }
  [data-theme="light"] .cc-name,
  html[data-theme="light"] .cc-name {
    color: #0f172a;
  }

  .cc-number-sub {
    font-size: 11px;
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
  }

  .company-cell {
    font-weight: 500;
    color: #cbd5e1;
  }
  [data-theme="light"] .company-cell,
  html[data-theme="light"] .company-cell {
    color: #475569;
  }

  /* Badges */
  .status-badge {
    min-width: 96px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 24px;
    padding: 0 9px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
    box-sizing: border-box;
  }
  .status-group {
    background: rgba(217, 70, 239, 0.15);
    color: #e879f9;
    border: 1px solid rgba(217, 70, 239, 0.3);
  }
  .status-leaf {
    background: rgba(59, 130, 246, 0.14);
    color: #60a5fa;
    border: 1px solid rgba(59, 130, 246, 0.3);
  }
  .status-active {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border: 1px solid rgba(16, 185, 129, 0.3);
  }
  .status-disabled {
    background: rgba(148, 163, 184, 0.12);
    color: #94a3b8;
    border: 1px solid rgba(148, 163, 184, 0.25);
  }

  [data-theme="light"] .status-group,
  html[data-theme="light"] .status-group {
    background: #fdf4ff;
    color: #a21caf;
    border-color: #f0abfc;
  }
  [data-theme="light"] .status-leaf,
  html[data-theme="light"] .status-leaf {
    background: #eff6ff;
    color: #1d4ed8;
    border-color: #bfdbfe;
  }
  [data-theme="light"] .status-active,
  html[data-theme="light"] .status-active {
    background: #dcfce7;
    color: #15803d;
    border-color: #bbf7d0;
  }
  [data-theme="light"] .status-disabled,
  html[data-theme="light"] .status-disabled {
    background: #f1f5f9;
    color: #64748b;
    border-color: #cbd5e1;
  }

  /* Actions */
  .action-cell {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    justify-content: flex-end;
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
  [data-theme="light"] .action-btn:hover,
  html[data-theme="light"] .action-btn:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
  [data-theme="light"] .action-btn-delete:hover,
  html[data-theme="light"] .action-btn-delete:hover {
    background: #fee2e2;
    color: #dc2626;
  }

  /* Loaders & Empty State */
  .loading-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 12px;
    min-height: 250px;
    flex: 1;
    color: #94a3b8;
    font-size: 13px;
    font-weight: 500;
  }
  .spinner {
    border: 3px solid #1e2638;
    border-top: 3px solid #d946ef;
    border-radius: 50%;
    width: 34px;
    height: 34px;
    animation: spin 0.9s linear infinite;
  }
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  [data-theme="light"] .spinner,
  html[data-theme="light"] .spinner {
    border-color: #e2e8f0;
    border-top-color: #2563eb;
  }

  .empty-state {
    padding: 60px 20px;
    text-align: center;
    color: #64748b;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    flex: 1;
    justify-content: center;
  }
  .empty-icon {
    width: 44px;
    height: 44px;
    color: #334155;
    margin-bottom: 4px;
  }
  [data-theme="light"] .empty-icon,
  html[data-theme="light"] .empty-icon { color: #94a3b8; }
  .empty-title {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
  }
  [data-theme="light"] .empty-title,
  html[data-theme="light"] .empty-title { color: #0f172a; }
  .empty-subtitle {
    font-size: 12.5px;
    color: #64748b;
  }

  /* Pagination Footer */
  .pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    padding: 10px 16px;
    border-top: 1px solid #1e2638;
    background: #0f1422;
    font-size: 12px;
    color: #94a3b8;
    flex-shrink: 0;
  }
  [data-theme="light"] .pagination,
  html[data-theme="light"] .pagination {
    background: #ffffff;
    border-top-color: #e2e8f0;
    color: #64748b;
  }

  .pagination-controls {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .pagination-btn {
    padding: 5px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    background: #151b2b;
    border: 1px solid #263044;
    color: #e2e8f0;
    cursor: pointer;
    transition: all 0.15s;
  }
  .pagination-btn:hover:not(:disabled) {
    background: #1e293b;
    border-color: #3b4d6e;
    color: #ffffff;
  }
  .pagination-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  [data-theme="light"] .pagination-btn,
  html[data-theme="light"] .pagination-btn {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #334155;
  }
  [data-theme="light"] .pagination-btn:hover:not(:disabled),
  html[data-theme="light"] .pagination-btn:hover:not(:disabled) {
    background: #f8fafc;
    border-color: #94a3b8;
    color: #0f172a;
  }

  @media (max-width: 768px) {
    .main-content {
      padding: 14px 12px;
      gap: 10px;
    }
    .page-title {
      font-size: 20px;
    }
    .search-input-wrapper {
      max-width: 100%;
    }
    .filter-dropdown-select {
      flex: 1;
      min-width: 130px;
    }
  }

  /* View Dropdown */
  .view-dropdown {
    height: 28px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 7px;
    padding: 0 8px;
    font-size: 11px;
    font-weight: 600;
    color: #f8fafc;
    cursor: pointer;
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
  }
  .view-dropdown:hover,
  .view-dropdown:focus {
    border-color: #d946ef;
    background: #1a2236;
  }
  .view-dropdown option {
    background: #131827;
    color: #ffffff;
  }
  html[data-theme="light"] .view-dropdown,
  [data-theme="light"] .view-dropdown {
    height: 28px !important;
    padding: 0 8px !important;
    font-size: 11px !important;
    border-radius: 7px !important;
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    color: #334155 !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
  }
  html[data-theme="light"] .view-dropdown:hover,
  html[data-theme="light"] .view-dropdown:focus,
  [data-theme="light"] .view-dropdown:hover,
  [data-theme="light"] .view-dropdown:focus {
    background: #f8fafc !important;
    border-color: #d946ef !important;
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
    overflow-y: auto;
    flex: 1;
  }
  .order-card {
    background: #151b2b;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .order-card:hover {
    transform: translateY(-2px);
    border-color: #3b82f6;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  }
  html[data-theme="light"] .order-card,
  [data-theme="light"] .order-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05) !important;
  }
  html[data-theme="light"] .order-card:hover,
  [data-theme="light"] .order-card:hover {
    border-color: #3b82f6 !important;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1) !important;
  }
  .order-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 4px;
  }
  .order-card-id {
    font-size: 13.5px;
    font-weight: 700;
    color: #f8fafc;
  }
  html[data-theme="light"] .order-card-id,
  [data-theme="light"] .order-card-id {
    color: #0f172a !important;
  }
  .order-card-customer {
    font-size: 11.5px;
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
    margin-top: 2px;
  }
  .order-card-detail {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #94a3b8;
  }
  html[data-theme="light"] .order-card-detail,
  [data-theme="light"] .order-card-detail {
    color: #64748b !important;
  }
  .order-card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 6px;
    padding-top: 10px;
    border-top: 1px solid #1e2638;
  }
  html[data-theme="light"] .order-card-footer,
  [data-theme="light"] .order-card-footer {
    border-top-color: #f1f5f9 !important;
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
    flex: 0 0 320px;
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
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #1e2638;
    background: #0f1422;
    font-weight: 700;
    font-size: 13px;
    color: #f8fafc;
  }
  html[data-theme="light"] .column-header,
  [data-theme="light"] .column-header {
    background: #f8fafc !important;
    border-bottom-color: #e2e8f0 !important;
    color: #0f172a !important;
  }
  .column-count {
    background: #1e2638;
    color: #94a3b8;
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 700;
  }
  html[data-theme="light"] .column-count,
  [data-theme="light"] .column-count {
    background: #e2e8f0 !important;
    color: #64748b !important;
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
  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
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

  /* Report View Styles */
  .report-view-container {
    background: #131827;
    padding: 16px;
    overflow: auto;
    width: 100%;
    box-sizing: border-box;
    flex: 1;
  }
  html[data-theme="light"] .report-view-container,
  [data-theme="light"] .report-view-container {
    background: #ffffff !important;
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
  [data-theme="light"] .report-table th {
    color: #0f172a !important;
  }
  .report-table tr:hover td {
    background: rgba(255, 255, 255, 0.02);
  }
  html[data-theme="light"] .report-table tr:hover td,
  [data-theme="light"] .report-table tr:hover td {
    background: #f8fafc !important;
  }
`;

    return (
        <div className="app-container">
            <style>{css}</style>

            <div className="main-content">
                {/* Header Action Bar */}
                <div className="page-action-bar">
                    <div className="header-titles">
                        <h1 className="page-title">{pluralize(getDoctypeAlias("Cost Center"))}</h1>
                        <span className="page-subtitle">Hierarchical management of operational and financial cost sectors</span>
                    </div>

                    <div className="action-group">
                        <button
                            className="icon-btn"
                            onClick={fetchCostCenters}
                            title="Refresh"
                        >
                            <RefreshCw size={14} />
                        </button>

                        <select
                            className="view-dropdown"
                            value={viewMode}
                            onChange={(e) => setViewMode(e.target.value)}
                        >
                            <option value="table">List View</option>
                            <option value="card">Card View</option>
                            <option value="kanban">Kanban View</option>
                            <option value="report">Report View</option>
                        </select>

                        <button className="primary-btn-3d" onClick={() => navigate("/cost-centers/new")}>
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <Plus size={13} strokeWidth={3} />
                                        Add Cost Center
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
                            className="filter-input"
                            placeholder="Name"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                        />

                        <select
                            className="filter-dropdown-select"
                            value={companyFilter}
                            onChange={(e) => {
                                setCompanyFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="All Companies">All Companies</option>
                            {companiesData.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.company_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group-right">
                        <FilterDropdown
                            value={statusFilter}
                            onChange={(val) => {
                                setStatusFilter(val);
                                setCurrentPage(1);
                            }}
                            minWidth="130px"
                            align="right"
                            className="status-dropdown"
                            options={[
                                { label: "All Status", value: "All Status" },
                                { label: "Active", value: "Active" },
                                { label: "Disabled", value: "Disabled" }
                            ]}
                        />
                    </div>
                </div>

                {/* Table Card */}
                <div className="table-wrapper">
                    <div className="table-card">
                        {loading ? (
                            <div className="loading-container">
                                <div className="spinner" />
                                <span>Retrieving financial sector data...</span>
                            </div>
                        ) : (
                            <>
                                {viewMode === "table" && (
                                    <div className="table-scroll-container">
                                        <table className="data-table">
                                            <thead>
                                                <tr>
                                                    <th>Cost Center Identifier</th>
                                                    <th>Company / Sector</th>
                                                    <th>Classification</th>
                                                    <th>Status</th>
                                                    <th style={{ textAlign: "right" }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {currentItems.map((cc) => (
                                                    <tr key={cc.id} onClick={() => navigate(`/cost-centers/${cc.id}`)}>
                                                        <td>
                                                            <div className="cc-cell">
                                                                <div className="cc-icon-box">
                                                                    {cc.is_group ? <Layers size={15} /> : <Briefcase size={15} />}
                                                                </div>
                                                                <div className="cc-name-container">
                                                                    <span className="cc-name">{cc.cost_center_name}</span>
                                                                    {cc.cost_center_number && (
                                                                        <span className="cc-number-sub">{cc.cost_center_number}</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className="company-cell">
                                                                {getCompanyDisplayName(cc)}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`status-badge ${cc.is_group ? "status-group" : "status-leaf"}`}>
                                                                {cc.is_group ? "Sector Group" : "Unit Center"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {!cc.disabled ? (
                                                                <span className="status-badge status-active">
                                                                    <CheckCircle2 size={11} />
                                                                    OPERATIONAL
                                                                </span>
                                                            ) : (
                                                                <span className="status-badge status-disabled">
                                                                    <XCircle size={11} />
                                                                    DECOMMISSIONED
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                                                            <div className="action-cell">
                                                                <button
                                                                    type="button"
                                                                    className="action-btn action-btn-delete"
                                                                    title="Delete Cost Center"
                                                                    onClick={(e) => handleDelete(cc.id, cc.cost_center_name, e)}
                                                                >
                                                                    <Trash2 size={15} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>

                                        {currentItems.length === 0 && (
                                            <div className="empty-state">
                                                <Building2 className="empty-icon" />
                                                <div className="empty-title">No sector identifiers found</div>
                                                <div className="empty-subtitle">
                                                    {searchTerm || statusFilter !== "All Status" || companyFilter !== "All Companies"
                                                        ? "No cost centers match the search criteria."
                                                        : "Create your first cost center to get started."}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {viewMode === "card" && (
                                    filteredCostCenters.length === 0 ? (
                                        <div className="empty-state">
                                            <Building2 className="empty-icon" />
                                            <div className="empty-title">No sector identifiers found</div>
                                            <div className="empty-subtitle">No cost centers match the search criteria.</div>
                                        </div>
                                    ) : (
                                        <div className="card-view-grid">
                                            {filteredCostCenters.map((cc) => (
                                                <div
                                                    key={cc.id}
                                                    className="order-card"
                                                    onClick={() => navigate(`/cost-centers/${cc.id}`)}
                                                >
                                                    <div className="order-card-header">
                                                        <div>
                                                            <div className="order-card-id">{cc.cost_center_name}</div>
                                                            {cc.cost_center_number && (
                                                                <div className="order-card-customer">{cc.cost_center_number}</div>
                                                            )}
                                                        </div>
                                                        <span className={`status-badge ${!cc.disabled ? "status-active" : "status-disabled"}`}>
                                                            {!cc.disabled ? "Active" : "Disabled"}
                                                        </span>
                                                    </div>
                                                    <div className="order-card-detail">
                                                        <span>Company:</span>
                                                        <span style={{ fontWeight: 600 }}>{getCompanyDisplayName(cc)}</span>
                                                    </div>
                                                    <div className="order-card-detail">
                                                        <span>Classification:</span>
                                                        <span>{cc.is_group ? "Sector Group" : "Unit Center"}</span>
                                                    </div>
                                                    <div className="order-card-footer">
                                                        <span className={`status-badge ${cc.is_group ? "status-group" : "status-leaf"}`}>
                                                            {cc.is_group ? "Sector Group" : "Unit Center"}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            className="action-btn action-btn-delete"
                                                            title="Delete Cost Center"
                                                            onClick={(e) => handleDelete(cc.id, cc.cost_center_name, e)}
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                )}

                                {viewMode === "kanban" && (
                                    filteredCostCenters.length === 0 ? (
                                        <div className="empty-state">
                                            <Building2 className="empty-icon" />
                                            <div className="empty-title">No sector identifiers found</div>
                                            <div className="empty-subtitle">No cost centers match the search criteria.</div>
                                        </div>
                                    ) : (
                                        <div className="kanban-board">
                                            {[
                                                { title: "Active", items: filteredCostCenters.filter(cc => !cc.disabled) },
                                                { title: "Disabled", items: filteredCostCenters.filter(cc => cc.disabled) }
                                            ].map((col) => (
                                                <div key={col.title} className="kanban-column">
                                                    <div className="column-header">
                                                        <span>{col.title}</span>
                                                        <span className="column-count">{col.items.length}</span>
                                                    </div>
                                                    <div className="column-cards">
                                                        {col.items.map((cc) => (
                                                            <div
                                                                key={cc.id}
                                                                className="kanban-card"
                                                                onClick={() => navigate(`/cost-centers/${cc.id}`)}
                                                            >
                                                                <div className="kanban-card-header">
                                                                    <div>
                                                                        <div className="kanban-card-title">{cc.cost_center_name}</div>
                                                                        <div className="kanban-card-company">{getCompanyDisplayName(cc)}</div>
                                                                        <div className="kanban-card-value">
                                                                            {cc.is_group ? "Sector Group" : "Unit Center"}
                                                                            {cc.cost_center_number ? ` · ${cc.cost_center_number}` : ""}
                                                                        </div>
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        className="action-btn action-btn-delete"
                                                                        title="Delete Cost Center"
                                                                        onClick={(e) => handleDelete(cc.id, cc.cost_center_name, e)}
                                                                    >
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                )}

                                {viewMode === "report" && (
                                    filteredCostCenters.length === 0 ? (
                                        <div className="empty-state">
                                            <Building2 className="empty-icon" />
                                            <div className="empty-title">No sector identifiers found</div>
                                            <div className="empty-subtitle">No cost centers match the search criteria.</div>
                                        </div>
                                    ) : (
                                        <div className="report-view-container">
                                            <table className="report-table">
                                                <thead>
                                                    <tr>
                                                        <th>ID</th>
                                                        <th>Cost Center Name</th>
                                                        <th>Number</th>
                                                        <th>Company</th>
                                                        <th>Classification</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredCostCenters.map((cc) => (
                                                        <tr
                                                            key={cc.id}
                                                            onClick={() => navigate(`/cost-centers/${cc.id}`)}
                                                            style={{ cursor: "pointer" }}
                                                        >
                                                            <td>{cc.id}</td>
                                                            <td style={{ fontWeight: 600 }}>{cc.cost_center_name}</td>
                                                            <td>{cc.cost_center_number || "—"}</td>
                                                            <td>{getCompanyDisplayName(cc)}</td>
                                                            <td>{cc.is_group ? "Sector Group" : "Unit Center"}</td>
                                                            <td>
                                                                <span className={`status-badge ${!cc.disabled ? "status-active" : "status-disabled"}`}>
                                                                    {!cc.disabled ? "Active" : "Disabled"}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )
                                )}

                                {viewMode === "table" && filteredCostCenters.length > 0 && (
                                    <div className="pagination">
                                        <PageSizeSelector
                                            value={itemsPerPage}
                                            onChange={setItemsPerPage}
                                            onPageReset={() => setCurrentPage(1)}
                                        />
                                        <span>
                                            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredCostCenters.length)} of{" "}
                                            {filteredCostCenters.length} entries
                                        </span>
                                        {totalPages > 1 && (
                                            <div className="pagination-controls">
                                                <button
                                                    type="button"
                                                    className="pagination-btn"
                                                    disabled={currentPage === 1}
                                                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                                >
                                                    Previous
                                                </button>
                                                <button
                                                    type="button"
                                                    className="pagination-btn"
                                                    disabled={currentPage === totalPages}
                                                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}