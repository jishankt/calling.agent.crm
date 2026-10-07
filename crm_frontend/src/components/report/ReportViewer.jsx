import React, { useState, useEffect } from "react";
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
    const [searchParams] = useSearchParams();

    // Initialize filter values from URL params
    const [filterValues, setFilterValues] = useState(() => {
        const initial = {};
        for (const [key, value] of searchParams.entries()) {
            initial[key] = value;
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
            setReportConfig({
                id: result.id,
                ref_doctype: result.ref_doctype,
                report_name: result.report_name,
                filters: result.filters || [],
                columns: result.columns || [],
            });
            setData(result.data || []);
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

    const handleSaveColumns = async ({ columns: newColumns }) => {
        setIsBuilderOpen(false);
        if (!reportConfig?.id) {
            // Standard reports without ID - just update local state
            setReportConfig(prev => ({ ...prev, columns: newColumns }));
            return;
        }

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");

            const payload = {
                ...fullReportConfig,
                timeout: Number(fullReportConfig.timeout) || 1500,
                roles: (fullReportConfig.roles || []).map((r) => ({ role: r.role })),
                columns: newColumns
            };

            const res = await fetch(`${API_BASE_URL}/reports/${reportConfig.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Failed to save columns");

            // Reload report to reflect new columns
            fetchReportData(filterValues);
        } catch (err) {
            alert(err.message);
        }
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

    return (
        <>
            <style>{css}</style>
            <div className="rv-shell">
                <div className="rv-topbar">
                    <div className="rv-topbar-left">
                        <div className="rv-topbar-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                        </div>
                        <span className="rv-topbar-title">{reportName}</span>
                    </div>
                    <div style={{ display: "flex", gap: "10px" }}>
                        <button type="button" className="rv-btn rv-btn-secondary" onClick={handleEditColumnsClick}>
                            Edit Columns
                        </button>
                        <button type="button" className="rv-btn rv-btn-secondary" onClick={() => navigate(-1)}>
                            Back
                        </button>
                    </div>
                </div>

                <div className="rv-main">
                    {/* FILTERS SECTION */}
                    {reportConfig?.filters?.length > 0 && (
                        <div className="rv-card">
                            <div className="rv-filters">
                                {reportConfig.filters.map((f, idx) => (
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
                                        ) : f.fieldtype === "Check" ? (
                                            <div style={{ display: 'flex', alignItems: 'center', height: '42px' }}>
                                                <input
                                                    type="checkbox"
                                                    style={{ width: '18px', height: '18px', marginRight: '8px' }}
                                                    checked={!!filterValues[f.fieldname]}
                                                    onChange={(e) => handleFilterChange(f.fieldname, e.target.checked)}
                                                />
                                                <span style={{ fontSize: '13px', color: '#334155' }}>{f.label}</span>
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
                                ))}
                                <div>
                                    <button type="button" className="rv-btn rv-btn-primary" onClick={handleRefresh} disabled={executing} style={{ display: Object.keys(filterValues).length > 0 ? 'flex' : 'none', height: '38px' }}>
                                        {executing ? "Clearing..." : "Clear Filters"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* DATA TABLE SECTION */}
                    <div className="rv-card" style={{ padding: 0 }}>
                        <div className="rv-table-wrap">
                            <table className="rv-table">
                                <thead>
                                    <tr>
                                        {reportConfig?.columns?.length > 0 ? (
                                            reportConfig.columns.map((c, idx) => (
                                                <th key={idx} style={{ width: c.width || "auto" }}>{c.label}</th>
                                            ))
                                        ) : (
                                            <th>Data</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.length === 0 ? (
                                        <tr>
                                            <td colSpan={reportConfig?.columns?.length || 1} style={{ textAlign: "center", padding: "40px" }}>
                                                <span style={{ color: "#64748b" }}>No data found for the selected filters.</span>
                                            </td>
                                        </tr>
                                    ) : (
                                        data.map((row, rowIndex) => (
                                            <tr key={rowIndex}>
                                                {reportConfig?.columns?.length > 0 ? (
                                                    reportConfig.columns.map((c, colIndex) => (
                                                        <td key={colIndex}>
                                                            {c.fieldtype === "Currency" && row[c.fieldname] !== undefined && row[c.fieldname] !== null
                                                                ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(row[c.fieldname])
                                                                : (typeof row[c.fieldname] === "object" && row[c.fieldname] !== null) ? JSON.stringify(row[c.fieldname]) : (row[c.fieldname] || "-")}
                                                        </td>
                                                    ))
                                                ) : (
                                                    <td>{JSON.stringify(row)}</td>
                                                )}
                                            </tr>
                                        ))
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
                                                    <td key={colIndex} style={{ padding: "10px 12px", color: "#0f172a" }}>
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
                    initialColumns={fullReportConfig.columns || []}
                    onSave={handleSaveColumns}
                />
            )}
        </>
    );
};

export default ReportViewer;
