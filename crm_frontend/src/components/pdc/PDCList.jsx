import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Plus, RefreshCw, Trash2, BarChart3 } from "lucide-react";
import { API_BASE_URL } from "../../config";

const REPORT_TABS = [
    { key: "register", label: "PDC Register (All)" },
    { key: "upcoming", label: "Upcoming" },
    { key: "overdue", label: "Overdue" },
    { key: "cleared", label: "Cleared" },
    { key: "bounced", label: "Bounced" },
    { key: "outstanding", label: "Outstanding" },
];

const STATUS_COLORS = {
    Draft: { bg: "rgba(100,116,139,0.12)", color: "#475569" },
    Received: { bg: "rgba(37,99,235,0.12)", color: "#2563eb" },
    Deposited: { bg: "rgba(124,58,237,0.12)", color: "#7c3aed" },
    Approved: { bg: "rgba(2,132,199,0.12)", color: "#0284c7" },
    Issued: { bg: "rgba(217,119,6,0.12)", color: "#d97706" },
    Cleared: { bg: "rgba(5,150,105,0.12)", color: "#059669" },
    Bounced: { bg: "rgba(220,38,38,0.12)", color: "#dc2626" },
    Cancelled: { bg: "rgba(148,163,184,0.18)", color: "#64748b" },
};

const listCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap');

  .pdc-app-container {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 72px);
    background: #0b0e17;
    color: #f8fafc;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }
  .pdc-main-content {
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
  [data-theme="light"] .pdc-app-container,
  [data-theme="light"] .pdc-main-content {
    background: #f4f5fa;
    color: #0f172a;
  }

  .pdc-page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-wrap: wrap;
    gap: 12px;
  }
  .pdc-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .pdc-page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    margin: 0;
  }
  .pdc-page-subtitle {
    font-size: 13px;
    color: #94a3b8;
    font-weight: 500;
  }
  [data-theme="light"] .pdc-page-title { color: #0f172a; }
  [data-theme="light"] .pdc-page-subtitle { color: #64748b; }

  .pdc-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .pdc-icon-btn {
    height: 30px;
    padding: 0 10px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    color: #f8fafc;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'Inter', sans-serif;
  }
  [data-theme="light"] .pdc-icon-btn {
    background: #ffffff;
    border-color: #e2e8f0;
    color: #334155;
  }

  .pdc-tabs-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .pdc-tab-btn {
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid #263044;
    background: #131827;
    color: #94a3b8;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    font-family: 'Inter', sans-serif;
  }
  .pdc-tab-btn.active {
    border-color: #2563eb;
    background: rgba(37, 99, 235, 0.14);
    color: #60a5fa;
  }
  [data-theme="light"] .pdc-tab-btn {
    border-color: #e2e8f0;
    background: #ffffff;
    color: #475569;
  }
  [data-theme="light"] .pdc-tab-btn.active {
    border-color: #2563eb;
    background: #eff6ff;
    color: #2563eb;
  }

  .pdc-filter-bar {
    background: #151d27;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    flex-wrap: wrap;
  }
  [data-theme="light"] .pdc-filter-bar {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }
  .pdc-filter-input,
  .pdc-status-select {
    height: 36px;
    border: 1px solid #263044;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    background: #0b0e17;
    color: #f8fafc;
    outline: none;
    padding: 0 12px;
    font-family: 'Inter', sans-serif;
  }
  [data-theme="light"] .pdc-filter-input,
  [data-theme="light"] .pdc-status-select {
    background: #ffffff;
    color: #0f172a;
    border-color: #cbd5e1;
  }
  .pdc-filter-input::placeholder { color: #64748b; }

  .pdc-table-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 14px;
    box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
  [data-theme="light"] .pdc-table-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(15, 14, 30, 0.03);
  }
  .pdc-table-scroll {
    overflow: auto;
    flex: 1;
    min-height: 0;
  }
  .pdc-data-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
  }
  .pdc-data-table thead {
    background: #0f1422;
    border-bottom: 1px solid #1e2638;
    height: 44px;
    position: sticky;
    top: 0;
    z-index: 10;
  }
  [data-theme="light"] .pdc-data-table thead {
    background: #f8fafc;
    border-bottom-color: #e2e8f0;
  }
  .pdc-data-table th {
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  [data-theme="light"] .pdc-data-table th { color: #64748b; }
  .pdc-data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: background 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 56px;
  }
  [data-theme="light"] .pdc-data-table tbody tr {
    background: #ffffff;
    border-bottom-color: #f1f5f9;
  }
  .pdc-data-table tbody tr:hover { background: #171e30; }
  [data-theme="light"] .pdc-data-table tbody tr:hover { background: #f8fafc; }
  .pdc-data-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #e2e8f0;
    vertical-align: middle;
  }
  [data-theme="light"] .pdc-data-table td { color: #334155; }
`;

export default function PDCList() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const initialTab = searchParams.get("report") || "register";

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reportTab, setReportTab] = useState(initialTab);
    const [search, setSearch] = useState("");
    const [pdcType, setPdcType] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const fetchPDCs = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const qp = new URLSearchParams();
            if (reportTab && reportTab !== "register") qp.set("report_type", reportTab);
            if (search.trim()) qp.set("search", search.trim());
            if (pdcType) qp.set("pdc_type", pdcType);
            if (statusFilter) qp.set("status", statusFilter);
            if (fromDate) qp.set("from_date", fromDate);
            if (toDate) qp.set("to_date", toDate);

            const res = await fetch(`${API_BASE_URL}/pdc/?${qp.toString()}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.detail || "Failed to fetch PDC entries");
            }
            const data = await res.json();
            setItems(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [reportTab, search, pdcType, statusFilter, fromDate, toDate]);

    useEffect(() => {
        fetchPDCs();
    }, [fetchPDCs]);

    const handleTabChange = (key) => {
        setReportTab(key);
        setSearchParams(key === "register" ? {} : { report: key });
    };

    const handleDelete = async (e, item) => {
        e.stopPropagation();
        if (!window.confirm(`Delete Draft PDC "${item.pdc_number}"?`)) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/pdc/${item.id}`, {
                method: "DELETE",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.detail || "Failed to delete PDC entry");
            }
            fetchPDCs();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="pdc-app-container">
            <style>{listCss}</style>
            <div className="pdc-main-content">
                <div className="pdc-page-action-bar">
                    <div className="pdc-header-titles">
                        <h1 className="pdc-page-title">Post-Dated Cheques</h1>
                        <span className="pdc-page-subtitle">
                            Manage PDC Received &amp; Issued, maturity tracking, and reports ({items.length})
                        </span>
                    </div>

                    <div className="pdc-action-group">
                        <button type="button" className="pdc-icon-btn" onClick={fetchPDCs} title="Refresh">
                            <RefreshCw size={14} />
                        </button>
                        <button type="button" className="pdc-icon-btn" onClick={() => navigate("/pdc/dashboard")}>
                            <BarChart3 size={14} />
                            <span>Dashboard</span>
                        </button>
                        <button type="button" className="primary-btn-3d" onClick={() => navigate("/pdc/new")}>
                            <span className="button-outer">
                                <span className="button-inner">
                                    <span>
                                        <Plus size={14} />
                                        <span>New PDC</span>
                                    </span>
                                </span>
                            </span>
                        </button>
                    </div>
                </div>

                {/* Report Tabs */}
                <div className="pdc-tabs-row">
                    {REPORT_TABS.map((t) => (
                        <button
                            key={t.key}
                            type="button"
                            onClick={() => handleTabChange(t.key)}
                            className={`pdc-tab-btn ${reportTab === t.key ? "active" : ""}`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* Filter Bar */}
                <div className="pdc-filter-bar">
                    <input
                        type="text"
                        className="pdc-filter-input"
                        style={{ flex: "2 1 220px" }}
                        placeholder="Search PDC #, cheque #, party, bank, invoice..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <select className="pdc-status-select" style={{ flex: "1 1 130px" }} value={pdcType} onChange={(e) => setPdcType(e.target.value)}>
                        <option value="">All Types</option>
                        <option value="Received">PDC Received</option>
                        <option value="Issued">PDC Issued</option>
                    </select>
                    <select className="pdc-status-select" style={{ flex: "1 1 130px" }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                        <option value="">All Statuses</option>
                        <option value="Draft">Draft</option>
                        <option value="Received">Received</option>
                        <option value="Deposited">Deposited</option>
                        <option value="Approved">Approved</option>
                        <option value="Issued">Issued</option>
                        <option value="Cleared">Cleared</option>
                        <option value="Bounced">Bounced</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                    <input type="date" className="pdc-filter-input" value={fromDate} onChange={(e) => setFromDate(e.target.value)} title="Cheque Date From" />
                    <input type="date" className="pdc-filter-input" value={toDate} onChange={(e) => setToDate(e.target.value)} title="Cheque Date To" />
                </div>

                {error && (
                    <div style={{ padding: 12, borderRadius: 8, background: "#fef2f2", color: "#dc2626", fontSize: 13 }}>
                        {error}
                    </div>
                )}

                {/* Table Card */}
                <div className="pdc-table-card">
                    <div className="pdc-table-scroll">
                        <table className="pdc-data-table">
                            <thead>
                                <tr>
                                    <th>PDC Number</th>
                                    <th>Type</th>
                                    <th>Party</th>
                                    <th>Cheque #</th>
                                    <th>Cheque Date</th>
                                    <th>Bank</th>
                                    <th style={{ textAlign: "right" }}>Amount</th>
                                    <th>Accounting</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: "center" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={10} style={{ padding: 36, textAlign: "center", color: "#94a3b8" }}>
                                            Loading PDC entries...
                                        </td>
                                    </tr>
                                ) : items.length === 0 ? (
                                    <tr>
                                        <td colSpan={10} style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>
                                            No PDC entries found.
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item) => {
                                        const st = STATUS_COLORS[item.status] || STATUS_COLORS.Draft;
                                        return (
                                            <tr key={item.id} onClick={() => navigate(`/pdc/${item.id}`)}>
                                                <td style={{ fontWeight: 600, color: "#2563eb" }}>{item.pdc_number}</td>
                                                <td>{item.pdc_type}</td>
                                                <td>
                                                    <div style={{ fontWeight: 500 }}>{item.party}</div>
                                                    <div style={{ fontSize: 11, color: "#94a3b8" }}>{item.party_type}</div>
                                                </td>
                                                <td>{item.cheque_number}</td>
                                                <td>{item.cheque_date}</td>
                                                <td>{item.bank_name || "—"}</td>
                                                <td style={{ textAlign: "right", fontWeight: 600 }}>
                                                    {item.currency || "AED"} {Number(item.cheque_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </td>
                                                <td style={{ fontSize: 12 }}>
                                                    {item.accounting_status}
                                                    {item.journal_entry_no ? ` (${item.journal_entry_no})` : ""}
                                                </td>
                                                <td>
                                                    <span style={{ padding: "4px 10px", borderRadius: 6, fontSize: 11.5, fontWeight: 600, background: st.bg, color: st.color, display: "inline-block" }}>
                                                        {item.status}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: "center" }}>
                                                    {item.status === "Draft" ? (
                                                        <button
                                                            type="button"
                                                            onClick={(e) => handleDelete(e, item)}
                                                            title="Delete Draft"
                                                            style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", padding: 4 }}
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    ) : (
                                                        <span style={{ color: "#94a3b8", fontSize: 11 }}>—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}