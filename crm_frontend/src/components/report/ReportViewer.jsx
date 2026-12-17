import "../../styles/clp-theme.css";
import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";
import ReportBuilderModal from "./ReportBuilderModal";

const ReportViewer = () => {
    const { reportName } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [executing, setExecuting] = useState(false);
    const [error, setError] = useState(null);

    const [reportConfig, setReportConfig] = useState(null);
    const [fullReportConfig, setFullReportConfig] = useState(null);
    const [isBuilderOpen, setIsBuilderOpen] = useState(false);
    const [moreMenuOpen, setMoreMenuOpen] = useState(false);
    const [colFilters, setColFilters] = useState({});
    const [dateSortDir, setDateSortDir] = useState("desc");
    const [collapsedIndices, setCollapsedIndices] = useState({});
    const [searchParams] = useSearchParams();

    // Initialize filter values from URL params
    const [filterValues, setFilterValues] = useState(() => {
        const initial = {};
        for (const [key, value] of searchParams.entries()) {
            initial[key] = value;
        }
        if (reportName === "Balance Sheet") {
            if (!initial.filter_based_on) initial.filter_based_on = "Fiscal Year";
            if (!initial.from_fiscal_year) initial.from_fiscal_year = "2025-26";
            if (!initial.to_fiscal_year) initial.to_fiscal_year = "2025-26";
        }
        return initial;
    });

    const [data, setData] = useState([]);
    const [filterOptions, setFilterOptions] = useState({});

    useEffect(() => {
        // Initial fetch to load config and data
        fetchReportData(filterValues);
    }, [reportName]);

    const fetchReportData = async (currentFilters = {}) => {
        try {
            if (!reportConfig) setLoading(true);
            else setExecuting(true);
            setError(null);

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");

            // Build query params for filters
            const queryParams = new URLSearchParams();
            Object.entries(currentFilters).forEach(([key, val]) => {
                if (val !== "" && val !== null && val !== undefined) {
                    queryParams.append(key, val);
                }
            });
            const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";

            const res = await fetch(`${API_BASE_URL}/reports/execute/${reportName}${queryString}`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.detail || "Failed to execute report");
            }

            const result = await res.json();
            let cols = result.columns || [];
            if (reportName === "Purchase Register") {
                const gtIdx = cols.findIndex(
                    (c) => c.fieldname === "grand_total" || c.label === "Grand Total"
                );
                if (gtIdx !== -1) {
                    cols = cols.slice(0, gtIdx + 1);
                }
            } else if (reportName === "Sales Register") {
                const rtIdx = cols.findIndex(
                    (c) => c.fieldname === "rounded_total" || c.label === "Rounded Total"
                );
                if (rtIdx !== -1) {
                    cols = cols.slice(0, rtIdx + 1);
                }
            }
            setReportConfig({
                id: result.id,
                ref_doctype: result.ref_doctype,
                report_name: result.report_name,
                filters: result.filters || [],
                columns: cols,
            });
            let rows = result.data || [];
            if (rows.length > 0 && !rows.some((r) => r.indent !== undefined)) {
                const dateKey =
                    "posting_date" in rows[0] ? "posting_date" :
                    "date" in rows[0] ? "date" : null;
                if (dateKey) {
                    rows = [...rows].sort((a, b) =>
                        String(b[dateKey] || "").localeCompare(String(a[dateKey] || ""))
                    );
                }
            }
            setData(rows);
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
            setExecuting(false);
        }
    };

    useEffect(() => {
        if (!reportConfig?.filters) return;

        const fetchOptions = async () => {
            const newOptions = { ...filterOptions };
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { Authorization: token ? `Bearer ${token}` : "" };

            for (const f of reportConfig.filters) {
                if (f.fieldtype === "Link" && f.options && !newOptions[f.fieldname]) {
                    try {
                        let endpoint = "";
                        let labelKey = "name";
                        let valKey = "name";

                        switch (f.options) {
                            case "Supplier":
                                endpoint = "/suppliers?limit=1000";
                                labelKey = "supplier_name";
                                valKey = "supplier_name";
                                break;
                            case "Supplier Group":
                                endpoint = "/supplier-groups?limit=1000";
                                labelKey = "supplier_group_name";
                                valKey = "supplier_group_name";
                                break;
                            case "Company":
                                endpoint = "/companies?limit=1000";
                                labelKey = "company_name";
                                valKey = "company_name";
                                break;
                            case "Mode of Payment":
                                endpoint = "/mode-of-payment?limit=1000";
                                labelKey = "mode_name";
                                valKey = "mode_name";
                                break;
                            case "Cost Center":
                                endpoint = "/cost-centers?limit=1000";
                                labelKey = "cost_center_name";
                                valKey = "cost_center_name";
                                break;
                            case "Warehouse":
                                endpoint = "/warehouses?limit=1000";
                                labelKey = "warehouse_name";
                                valKey = "warehouse_name";
                                break;
                            case "Item":
                                endpoint = "/items?limit=1000";
                                labelKey = "item_name";
                                valKey = "item_code";
                                break;
                            case "Item Group":
                                endpoint = "/items/groups/";
                                labelKey = "name";
                                valKey = "name";
                                break;
                            case "Company":
                                endpoint = "/companies/";
                                labelKey = "company_name";
                                valKey = "id";
                                break;
                            case "Fiscal Year":
                                endpoint = "/fiscal-years/?limit=200";
                                labelKey = "year_name";
                                valKey = "year_name";
                                break;
                            case "Project":
                                endpoint = "/projects/?limit=200";
                                labelKey = "project_name";
                                valKey = "project_name";
                                break;
                            case "Currency":
                                endpoint = "/currencies/?limit=200";
                                labelKey = "currency_name";
                                valKey = "name";
                                break;
                            default:
                                endpoint = null;
                        }

                        if (endpoint) {
                            // Fetch using the built endpoint. We assume it returns an array directly, or inside 'data'
                            const res = await fetch(`${API_BASE_URL}${endpoint}`, { headers });
                            if (res.ok) {
                                const result = await res.json();
                                const arr = Array.isArray(result) ? result : (result.data || []);
                                newOptions[f.fieldname] = arr.map(item => ({
                                    value: item[valKey] || item.name || item.id,
                                    label: item[labelKey] || item.name || item.id
                                }));
                            }
                        }
                    } catch (err) {
                        console.error(`Error fetching options for ${f.fieldname}:`, err);
                    }
                }
            }
            setFilterOptions(newOptions);
        };
        fetchOptions();
    }, [reportConfig]);

    const handleEditColumnsClick = async () => {
        if (!reportConfig?.id) {
            // For standard reports without an ID in the DB, just use current config
            setFullReportConfig({
                report_name: reportConfig.report_name,
                ref_doctype: reportConfig.ref_doctype || "",
                columns: reportConfig.columns || []
            });
            setIsBuilderOpen(true);
            return;
        }
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/${reportConfig.id}`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (!res.ok) throw new Error("Failed to load report config");
            const data = await res.json();
            
            // If the user hasn't explicitly saved any custom columns (it's empty in DB),
            // we should default to the standard columns provided by the executed report.
            if (!data.columns || data.columns.length === 0) {
                data.columns = reportConfig.columns || [];
            }
            
            setFullReportConfig(data);
            setIsBuilderOpen(true);
        } catch (err) {
            alert(err.message);
        }
    };

    const handleSaveColumns = ({ columns: newColumns }) => {
        setIsBuilderOpen(false);
        setReportConfig(prev => ({ ...prev, columns: newColumns }));
    };

    const handleFilterChange = (fieldname, value) => {
        setFilterValues(prev => {
            const newFilters = { ...prev, [fieldname]: value };
            fetchReportData(newFilters);

            const params = new URLSearchParams();
            Object.entries(newFilters).forEach(([k, v]) => {
                if (v !== "" && v !== null && v !== undefined) params.append(k, v);
            });
            navigate(`?${params.toString()}`, { replace: true });

            return newFilters;
        });
    };

    const handleRefresh = () => {
        setFilterValues({});
        fetchReportData({});
        navigate(window.location.pathname, { replace: true });
    };

    // Styling
    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    
    input[type="date"]::-webkit-calendar-picker-indicator {
        display: none;
    }

    .rv-shell {
      background: #f4f5fa; min-height: 100vh; font-family: 'DM Sans', sans-serif;
      display: flex; flex-direction: column;
    }
    .rv-topbar {
      height: 60px; background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 0 32px;
      display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 40;
    }
    .rv-topbar-left { display: flex; align-items: center; gap: 12px; }
    .rv-topbar-icon {
      width: 32px; height: 32px; background: #3b82f6; border-radius: 8px;
      display: flex; align-items: center; justify-content: center; color: #fff;
    }
    .rv-topbar-title { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 700; color: #0f172a; }
    
    .rv-btn {
      height: 36px; padding: 0 16px; border-radius: 7px; font-size: 13px; font-weight: 600;
      cursor: pointer; border: none; display: flex; align-items: center; gap: 6px;
      transition: all 0.15s; font-family: 'DM Sans', sans-serif;
    }
    .rv-btn-primary { background: #3b82f6; color: #ffffff; }
    .rv-btn-primary:hover { background: #2563eb; }
    .rv-btn-secondary { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
    
    .rv-main { padding: 24px 32px; overflow-y: auto; flex: 1; }
    
    .rv-card {
      background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px;
      padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px;
    }
    
    .rv-filters {
      display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end;
    }
    
    .rv-fg { display: flex; flex-direction: column; gap: 6px; width: 220px; }
    .rv-label { font-size: 11.5px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .rv-input {
      height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px;
      font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b;
      background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s;
    }
    .rv-input:focus { border-color: #3b82f6; }
    
    .rv-table-wrap {
      border: 1px solid #e2e8f0; border-radius: 8px; overflow: auto; max-height: calc(100vh - 250px);
    }
    .rv-table { width: 100%; border-collapse: collapse; min-width: 800px; }
    .rv-table th {
      background: #f8fafc; padding: 8px 12px; font-size: 12px; font-weight: 700;
      color: #475569; border-bottom: 1px solid #e2e8f0; text-align: left; position: sticky; top: 0; z-index: 10;
      white-space: nowrap;
    }
    .rv-table td { 
      padding: 6px 12px; 
      border-bottom: 1px solid #f1f5f9; 
      font-size: 13px; 
      color: #1e293b; 
      white-space: nowrap; 
    }
    .rv-table tr:last-child td { border-bottom: none; }
    .rv-table tr:hover { background: #f8fafc; }
    `;

    if (loading) {
        return <div style={{ padding: 48, textAlign: "center", fontFamily: "DM Sans, sans-serif" }}>Executing Report...</div>;
    }

    if (error) {
        return <div style={{ padding: 48, textAlign: "center", color: "red", fontFamily: "DM Sans, sans-serif" }}>Error: {error}</div>;
    }

    // Calculate totals for numeric columns
    const totals = {};
    if (reportConfig?.columns?.length > 0 && data.length > 0) {
        reportConfig.columns.forEach(c => {
            if (["Currency", "Int", "Float"].includes(c.fieldtype) && c.fieldname.toLowerCase() !== "id") {
                totals[c.fieldname] = data.reduce((sum, row) => {
                    const val = parseFloat(row[c.fieldname]);
                    return sum + (isNaN(val) ? 0 : val);
                }, 0);
            }
        });
    }

    const handleExportXLSX = () => {
        const cols = reportConfig?.columns || [];
        const rows = data || [];
        if (!cols.length) return;
        const header = cols.map((c) => c.label || c.fieldname);
        const aoa = [
            header,
            ...rows.map((r) => cols.map((c) => (r[c.fieldname] === null || r[c.fieldname] === undefined ? "" : r[c.fieldname]))),
        ];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, (reportName || "Report").slice(0, 31));
        XLSX.writeFile(wb, `${(reportName || "report").replace(/\s+/g, "_")}.xlsx`);
        setMoreMenuOpen(false);
    };

    return (
        <>
            <style>{css}</style>
            <div className="rv-shell">
                <div className="rv-topbar">
                    <div className="rv-topbar-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate(-1)}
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
                        <div className="rv-topbar-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                        </div>
                        <span className="rv-topbar-title">{reportName}</span>
                    </div>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center", position: "relative" }}>
                        <div style={{ position: "relative" }}>
                            <button
                                type="button"
                                className="rv-btn rv-btn-secondary"
                                onClick={() => setMoreMenuOpen((prev) => !prev)}
                                title="More options"
                                style={{ padding: "8px 10px" }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="5" cy="12" r="2" />
                                    <circle cx="12" cy="12" r="2" />
                                    <circle cx="19" cy="12" r="2" />
                                </svg>
                            </button>
                            {moreMenuOpen && (
                                <div
                                    style={{
                                        position: "absolute",
                                        right: 0,
                                        top: "100%",
                                        marginTop: "6px",
                                        background: "#fff",
                                        border: "1px solid #e2e8f0",
                                        borderRadius: "8px",
                                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                                        minWidth: "140px",
                                        zIndex: 50,
                                        padding: "4px",
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={handleExportXLSX}
                                        style={{
                                            width: "100%",
                                            textAlign: "left",
                                            padding: "8px 12px",
                                            background: "transparent",
                                            border: "none",
                                            borderRadius: "6px",
                                            cursor: "pointer",
                                            fontSize: "13px",
                                            color: "#1e293b",
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.background = "#f1f5f9")}
                                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                                    >
                                        Export
                                    </button>
                                </div>
                            )}
                        </div>
                        <button type="button" className="rv-btn rv-btn-secondary" onClick={handleEditColumnsClick}>
                            Edit Columns
                        </button>
                    </div>
                </div>

                <div className="rv-main">
                    {/* FILTERS SECTION */}
                    {reportConfig?.filters?.length > 0 && (
                        <div className="rv-card">
                            <div className="rv-filters">
                                {reportConfig.filters.map((f, idx) => {
                                    const isDateRange = filterValues.filter_based_on === "Date Range";
                                    if (isDateRange && (f.fieldname === "from_fiscal_year" || f.fieldname === "to_fiscal_year")) return null;
                                    if (!isDateRange && (f.fieldname === "period_start_date" || f.fieldname === "period_end_date")) return null;
                                    return (
                                    <div className="rv-fg" key={idx}>
                                        <label className="rv-label">{f.label}</label>
                                        {f.fieldtype === "Link" ? (
                                            <div style={{ minWidth: "220px" }}>
                                                <SearchableSelect
                                                    options={filterOptions[f.fieldname] || []}
                                                    value={filterValues[f.fieldname]}
                                                    onChange={(val) => handleFilterChange(f.fieldname, val)}
                                                    placeholder={`Select ${f.label}...`}
                                                />
                                            </div>
                                        ) : f.fieldtype === "Select" ? (
                                            <select
                                                className="rv-input"
                                                value={filterValues[f.fieldname] || ""}
                                                onChange={(e) => handleFilterChange(f.fieldname, e.target.value)}
                                            >
                                                <option value="">Select {f.label}...</option>
                                                {(f.options || "").split("\n").filter(Boolean).map((opt) => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        ) : f.fieldtype === "Check" ? (
                                            <div
                                                onClick={() => handleFilterChange(f.fieldname, !filterValues[f.fieldname])}
                                                style={{ display: 'inline-flex', alignItems: 'center', height: '42px', gap: 8, cursor: 'pointer', userSelect: 'none' }}
                                            >
                                                <span style={{ fontSize: 12, fontWeight: filterValues[f.fieldname] ? 600 : 400, color: filterValues[f.fieldname] ? '#0f172a' : '#94a3b8' }}>Active</span>
                                                <div style={{
                                                    width: 44,
                                                    height: 22,
                                                    borderRadius: 6,
                                                    background: filterValues[f.fieldname] ? '#059669' : '#e2e8f0',
                                                    border: `1px solid ${filterValues[f.fieldname] ? '#059669' : '#cbd5e1'}`,
                                                    position: 'relative',
                                                    transition: 'background 0.2s',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: filterValues[f.fieldname] ? 'flex-start' : 'flex-end',
                                                    padding: '0 5px',
                                                    boxSizing: 'border-box',
                                                }}>
                                                    <span style={{ fontSize: 10, fontWeight: 700, color: filterValues[f.fieldname] ? '#fff' : '#64748b', lineHeight: 1 }}>
                                                        {filterValues[f.fieldname] ? '✓' : '×'}
                                                    </span>
                                                    <div style={{
                                                        width: 18,
                                                        height: 16,
                                                        borderRadius: 4,
                                                        background: '#fff',
                                                        position: 'absolute',
                                                        top: 2,
                                                        left: filterValues[f.fieldname] ? 22 : 2,
                                                        transition: 'left 0.2s',
                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.18)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: 1.5,
                                                    }}>
                                                        <span style={{ width: 1, height: 8, background: '#cbd5e1' }} />
                                                        <span style={{ width: 1, height: 8, background: '#cbd5e1' }} />
                                                        <span style={{ width: 1, height: 8, background: '#cbd5e1' }} />
                                                    </div>
                                                </div>
                                                <span style={{ fontSize: 12, fontWeight: !filterValues[f.fieldname] ? 600 : 400, color: !filterValues[f.fieldname] ? '#0f172a' : '#94a3b8' }}>Inactive</span>
                                            </div>
                                        ) : (
                                            <input
                                                type={f.fieldtype === "Date" ? "date" : "text"}
                                                className="rv-input"
                                                placeholder={`Select ${f.label}...`}
                                                value={filterValues[f.fieldname] || ""}
                                                onChange={(e) => handleFilterChange(f.fieldname, e.target.value)}
                                                onClick={(e) => { if (f.fieldtype === "Date") { try { e.target.showPicker() } catch (err) { } } }}
                                                style={f.fieldtype === "Date" ? { WebkitAppearance: "none" } : {}}
                                            />
                                        )}
                                    </div>
                                    );
                                })}
                                <div>
                                    <button type="button" className="rv-btn rv-btn-primary" onClick={handleRefresh} disabled={executing} style={{ display: Object.keys(filterValues).length > 0 ? 'flex' : 'none', height: '38px' }}>
                                        {executing ? "Clearing..." : "Clear Filters"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {reportConfig?.report_summary?.length > 0 && (
                        <div className="rv-card" style={{ display: "grid", gridTemplateColumns: `repeat(${reportConfig.report_summary.length}, minmax(160px, 1fr))`, gap: "16px", textAlign: "center", padding: "18px 20px" }}>
                            {reportConfig.report_summary.map((item, idx) => (
                                <div key={idx}>
                                    <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 600, marginBottom: "6px" }}>
                                        {item.label}
                                    </div>
                                    <div style={{
                                        fontSize: "20px",
                                        fontWeight: 700,
                                        color: item.indicator === "green" ? "#10b981" : item.indicator === "red" ? "#ef4444" : "#0f172a"
                                    }}>
                                        ₹{Number(item.value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* DATA TABLE SECTION */}
                    <div className="rv-card" style={{ padding: 0 }}>
                        {data.some((r) => r.indent !== undefined) && (
                            <div style={{ padding: "10px 14px", borderBottom: "1px solid #e2e8f0", display: "flex", gap: 8 }}>
                                <button
                                    type="button"
                                    className="rv-btn rv-btn-secondary"
                                    style={{ padding: "5px 12px", fontSize: 12 }}
                                    onClick={() => setCollapsedIndices({})}
                                >
                                    Expand All
                                </button>
                                <button
                                    type="button"
                                    className="rv-btn rv-btn-secondary"
                                    style={{ padding: "5px 12px", fontSize: 12 }}
                                    onClick={() => {
                                        const next = {};
                                        data.forEach((r, i) => {
                                            if (r.is_group) next[i] = true;
                                        });
                                        setCollapsedIndices(next);
                                    }}
                                >
                                    Collapse All
                                </button>
                            </div>
                        )}
                        <div className="rv-table-wrap">
                            <table className="rv-table">
                                <thead>
                                    <tr>
                                        {reportConfig?.columns?.length > 0 ? (
                                            reportConfig.columns.map((c, idx) => {
                                                const isDateCol = c.fieldtype === "Date" || (c.fieldname || "").includes("date");
                                                return (
                                                    <th
                                                        key={idx}
                                                        onClick={() => {
                                                            if (!isDateCol) return;
                                                            const nextDir = dateSortDir === "desc" ? "asc" : "desc";
                                                            setDateSortDir(nextDir);
                                                            setData((prev) =>
                                                                [...prev].sort((a, b) =>
                                                                    nextDir === "desc"
                                                                        ? String(b[c.fieldname] || "").localeCompare(String(a[c.fieldname] || ""))
                                                                        : String(a[c.fieldname] || "").localeCompare(String(b[c.fieldname] || ""))
                                                                )
                                                            );
                                                        }}
                                                        style={{
                                                            width: c.width || "auto",
                                                            whiteSpace: "nowrap",
                                                            textAlign: ["Currency", "Float", "Int"].includes(c.fieldtype) ? "right" : "left",
                                                            cursor: isDateCol ? "pointer" : "default",
                                                            userSelect: isDateCol ? "none" : "auto",
                                                        }}
                                                    >
                                                        {c.label}
                                                        {isDateCol && (
                                                            <span style={{ marginLeft: "4px", fontSize: "11px", color: "#475569" }}>
                                                                {dateSortDir === "desc" ? "↓" : "↑"}
                                                            </span>
                                                        )}
                                                    </th>
                                                );
                                            })
                                        ) : (
                                            <th>Data</th>
                                        )}
                                    </tr>
                                    {reportConfig?.columns?.length > 0 && (
                                        <tr style={{ background: "#f8fafc" }}>
                                            {reportConfig.columns.map((c, idx) => (
                                                <th key={idx} style={{ padding: "4px 6px", fontWeight: 400 }}>
                                                    <input
                                                        type="text"
                                                        value={colFilters[c.fieldname] || ""}
                                                        onChange={(e) =>
                                                            setColFilters((prev) => ({
                                                                ...prev,
                                                                [c.fieldname]: e.target.value,
                                                            }))
                                                        }
                                                        placeholder=""
                                                        style={{
                                                            width: "100%",
                                                            minWidth: "60px",
                                                            height: "24px",
                                                            padding: "2px 8px",
                                                            borderRadius: "6px",
                                                            border: "1px solid #cbd5e1",
                                                            background: "#e2e8f0",
                                                            fontSize: "12px",
                                                            color: "#0f172a",
                                                            outline: "none",
                                                        }}
                                                    />
                                                </th>
                                            ))}
                                        </tr>
                                    )}
                                </thead>
                                <tbody>
                                    {data.length === 0 ? (
                                        <tr>
                                            <td colSpan={reportConfig?.columns?.length || 1} style={{ textAlign: "center", padding: "40px" }}>
                                                <span style={{ color: "#64748b" }}>No data found for the selected filters.</span>
                                            </td>
                                        </tr>
                                    ) : (
                                        (() => {
                                            const activeColFilters = Object.entries(colFilters).filter(([, v]) => v && v.trim() !== "");
                                            const filteredData = activeColFilters.length === 0
                                                ? data
                                                : data.filter((row) =>
                                                    activeColFilters.every(([fn, q]) => {
                                                        const cell = row[fn];
                                                        return String(cell === null || cell === undefined ? "" : cell)
                                                            .toLowerCase()
                                                            .includes(q.trim().toLowerCase());
                                                    })
                                                );
                                            const isTree = filteredData.some((r) => r.indent !== undefined);
                                            const visibleRows = [];
                                            let skipIndentAbove = null;
                                            filteredData.forEach((row, idx) => {
                                                const ind = row.indent || 0;
                                                if (skipIndentAbove !== null) {
                                                    if (ind > skipIndentAbove) return;
                                                    skipIndentAbove = null;
                                                }
                                                visibleRows.push({ row, idx });
                                                if (row.is_group && collapsedIndices[idx]) {
                                                    skipIndentAbove = ind;
                                                }
                                            });
                                            return visibleRows.map(({ row, idx: rowIndex }) => (
                                                <tr key={rowIndex}>
                                                    {reportConfig?.columns?.length > 0 ? (
                                                        reportConfig.columns.map((c, colIndex) => (
                                                            <td
                                                                key={colIndex}
                                                                style={{
                                                                    ...(isTree && colIndex === 0
                                                                        ? { paddingLeft: `${12 + (row.indent || 0) * 20}px`, fontWeight: row.is_group ? 600 : 400 }
                                                                        : {}),
                                                                    ...(["Currency", "Float", "Int"].includes(c.fieldtype) ? { textAlign: "right" } : {}),
                                                                    ...((c.fieldtype === "Date" || (c.fieldname || "").includes("date") || (((c.fieldname || "").includes("voucher") || c.fieldname === "series") && !["voucher_type", "voucher_subtype"].includes(c.fieldname)))
                                                                        ? { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" }
                                                                        : {}),
                                                                }}
                                                            >
                                                                {isTree && colIndex === 0 && row.is_group && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setCollapsedIndices((prev) => ({ ...prev, [rowIndex]: !prev[rowIndex] }))}
                                                                        style={{ background: "none", border: "none", cursor: "pointer", marginRight: 6, color: "#475569", fontWeight: 700 }}
                                                                    >
                                                                        {collapsedIndices[rowIndex] ? ">" : "v"}
                                                                    </button>
                                                                )}
                                                                {c.fieldtype === "Currency" && row[c.fieldname] !== undefined && row[c.fieldname] !== null
                                                                    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(row[c.fieldname])
                                                                    : (typeof row[c.fieldname] === "object" && row[c.fieldname] !== null) ? JSON.stringify(row[c.fieldname]) : (row[c.fieldname] || "-")}
                                                            </td>
                                                        ))
                                                    ) : (
                                                        <td>{JSON.stringify(row)}</td>
                                                    )}
                                                </tr>
                                            ));
                                        })()
                                    )}
                                </tbody>
                                <tfoot>
                                    {data.length > 0 && Object.keys(totals).length > 0 && (
                                        <tr style={{ background: "#f8fafc", fontWeight: "bold", borderTop: "2px solid #e2e8f0" }}>
                                            {reportConfig.columns.map((c, colIndex) => {
                                                const hasTotal = totals[c.fieldname] !== undefined;

                                                let displayValue = "";
                                                if (hasTotal) {
                                                    displayValue = c.fieldtype === "Currency"
                                                        ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totals[c.fieldname])
                                                        : totals[c.fieldname];
                                                } else if (colIndex === 0) {
                                                    displayValue = "Total";
                                                }

                                                return (
                                                    <td key={colIndex} style={{ padding: "10px 12px", color: "#0f172a", textAlign: ["Currency", "Float", "Int"].includes(c.fieldtype) ? "right" : "left" }}>
                                                        {displayValue}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    )}
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Drag and Drop Builder Modal */}
            {fullReportConfig && (
                <ReportBuilderModal
                    isOpen={isBuilderOpen}
                    onClose={() => setIsBuilderOpen(false)}
                    refDocType={fullReportConfig.ref_doctype}
                    initialColumns={reportConfig?.columns || fullReportConfig.columns || []}
                    onSave={handleSaveColumns}
                />
            )}
        </>
    );
};

export default ReportViewer;
