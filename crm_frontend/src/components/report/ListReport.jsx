import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListReport = () => {
    const [__pgPage, __setPgPage] = useState(1);
    const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedReports, setSelectedReports] = useState([]);
    const [deleteLoading, setDeleteLoading] = useState(false);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (!res.ok) throw new Error("Failed to fetch reports");
            const data = await res.json();
            const builtInReports = [
                {
                    id: "accounts-payable",
                    report_name: "Accounts Payable",
                    report_type: "Script Report",
                    ref_doctype: "Purchase Invoice",
                    disabled: 0,
                    customRoute: "/reports/accounts-payable/details",
                },
                {
                    id: "accounts-receivable",
                    report_name: "Accounts Receivable",
                    report_type: "Script Report",
                    ref_doctype: "Sales Invoice",
                    disabled: 0,
                    customRoute: "/reports/accounts-receivable/details",
                },
                {
                    id: "balance-sheet",
                    report_name: "Balance Sheet",
                    report_type: "Script Report",
                    ref_doctype: "GL Entry",
                    disabled: 0,
                    customRoute: "/reports/balance-sheet/details",
                },
                {
                    id: "general-ledger",
                    report_name: "General Ledger",
                    report_type: "Script Report",
                    ref_doctype: "Journal Entry",
                    disabled: 0,
                    customRoute: "/reports/general-ledger/details",
                },
                {
                    id: "profit-and-loss",
                    report_name: "Profit and Loss Statement",
                    report_type: "Script Report",
                    ref_doctype: "GL Entry",
                    disabled: 0,
                    customRoute: "/reports/profit-and-loss/details",
                },
                {
                    id: "cash-flow",
                    report_name: "Cash Flow",
                    report_type: "Script Report",
                    ref_doctype: "GL Entry",
                    disabled: 0,
                    customRoute: "/reports/cash-flow/details",
                },
                {
                    id: "trial-balance",
                    report_name: "Trial Balance",
                    report_type: "Script Report",
                    ref_doctype: "GL Entry",
                    disabled: 0,
                    customRoute: "/reports/trial-balance/details",
                },
            ];
            const existingNames = new Set((data || []).map((r) => r.report_name));
            const merged = [
                ...(data || []),
                ...builtInReports.filter((b) => !existingNames.has(b.report_name)),
            ];
            setReports(merged);
        } catch (err) {
            console.error("Error fetching reports:", err);
            setError("Failed to load reports.");
        } finally {
            setLoading(false);
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedReports(reports.map((r) => r.id));
        } else {
            setSelectedReports([]);
        }
    };

    const handleSelectReport = (e, id) => {
        e.stopPropagation();
        setSelectedReports((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleDeleteSingle = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this report?")) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/${id}`, {
                method: "DELETE",
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });

            if (!res.ok) throw new Error("Failed to delete report");

            setSelectedReports((prev) => prev.filter((itemId) => itemId !== id));
            fetchReports();
        } catch (err) {
            console.error("Error deleting report:", err);
            alert("Failed to delete report.");
        }
    };

    const handleDeleteSelected = async () => {
        if (!window.confirm(`Are you sure you want to delete ${selectedReports.length} selected report(s)?`)) return;

        setDeleteLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const deletePromises = selectedReports.map((id) =>
                fetch(`${API_BASE_URL}/reports/${id}`, {
                    method: "DELETE",
                    headers: { Authorization: token ? `Bearer ${token}` : "" },
                })
            );
            await Promise.all(deletePromises);
            setSelectedReports([]);
            fetchReports();
        } catch (err) {
            console.error("Error deleting reports:", err);
            alert("Failed to delete selected reports.");
        } finally {
            setDeleteLoading(false);
        }
    };

    const filteredReports = reports.filter(
        (r) =>
            r.report_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.ref_doctype.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (r.module && r.module.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    .list-container {
      background: #f4f5fa;
      min-height: 100vh;
      font-family: 'DM Sans', sans-serif;
      padding: 32px 40px;
    }
    .page-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;
    }
    .page-title {
      font-family: 'Sora', sans-serif; font-size: 20px; font-weight: 700; color: #0f172a;
    }
    .btn-primary {
      background: #099268; color: #ffffff; height: 40px; padding: 0 20px; border-radius: 7px;
      font-size: 14px; font-weight: 600; cursor: pointer; border: none; display: flex;
      align-items: center; gap: 8px; transition: all 0.2s; font-family: 'DM Sans', sans-serif;
    }
    .btn-primary:hover { background: #087f5b; }
    .btn-danger {
      background: #ef4444; color: #ffffff; height: 40px; padding: 0 16px; border-radius: 7px;
      font-size: 13.5px; font-weight: 600; cursor: pointer; border: none; transition: all 0.2s;
    }
    .btn-danger:hover { background: #dc2626; }

    .action-bar {
      background: #ffffff; border-radius: 12px 12px 0 0; padding: 16px 24px;
      display: flex; justify-content: space-between; align-items: center; border: 1px solid #e9ecf2; border-bottom: none;
    }
    .search-input {
      height: 38px; width: 300px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 7px;
      font-size: 13.5px; outline: none; font-family: 'DM Sans', sans-serif; transition: border-color 0.15s;
    }
    .search-input:focus { border-color: #099268; }

    .table-card {
      background: #ffffff; border: 1px solid #e9ecf2; border-radius: 0 0 12px 12px;
      box-shadow: 0 2px 8px rgba(15,14,30,0.03); overflow: hidden;
    }
    .data-table { width: 100%; border-collapse: collapse; text-align: left; }
    .data-table th {
      background: #f8fafc; padding: 12px 16px; font-size: 12px; font-weight: 600;
      color: #475569; border-bottom: 1px solid #e2e8f0; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .data-table td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; color: #1e293b; vertical-align: middle; }
    .data-table tr:hover { background: #f8fafc; }
    
    .status-badge {
      display: inline-block; padding: 3px 9px; border-radius: 20px; font-size: 11.5px; font-weight: 600;
    }
    .status-active { background: #e6fcf5; color: #099268; }
    .status-disabled { background: #f1f5f9; color: #64748b; }

    .del-row-btn {
      background: none; border: none; color: #ef4444; font-size: 15px; cursor: pointer;
      padding: 4px 8px; border-radius: 4px; transition: all 0.15s;
    }
    .del-row-btn:hover { background: #fef2f2; transform: scale(1.1); }

    .empty-state { padding: 48px; text-align: center; color: #64748b; font-size: 14px; }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="list-container">
                <div className="page-header">
                    <h1 className="page-title">{pluralize(getDoctypeAlias('Report'))}</h1>
                    <div style={{ display: "flex", gap: "10px" }}>
                        {selectedReports.length > 0 && (
                            <button className="btn-danger" onClick={handleDeleteSelected} disabled={deleteLoading}>
                                {deleteLoading ? "Deleting..." : `Delete Selected (${selectedReports.length})`}
                            </button>
                        )}
                        <button className="btn-primary" onClick={() => navigate("/reports/new")}>
                            + New Report
                        </button>
                    </div>
                </div>

                <div className="action-bar">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search report name, doctype..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <span style={{ fontSize: 13, color: "#64748b" }}>
                        Total: {filteredReports.length} reports
                    </span>
                </div>

                <div className="table-card">
                    {loading ? (
                        <div className="empty-state">Loading reports...</div>
                    ) : error ? (
                        <div className="empty-state" style={{ color: "#ef4444" }}>
                            {error}
                        </div>
                    ) : (
                        <>
                        <div style={{ overflowX: "auto" }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: "40px", textAlign: "center" }}>
                                            <input
                                                type="checkbox"
                                                onChange={handleSelectAll}
                                                checked={reports.length > 0 && selectedReports.length === reports.length}
                                                style={{ cursor: "pointer" }}
                                            />
                                        </th>
                                        <th>Report Name</th>
                                        <th>Report Type</th>
                                        <th>Ref DocType</th>

                                        <th>Status</th>
                                        <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredReports.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                                                No reports found. Click "+ New Report" to create one!
                                            </td>
                                        </tr>
                                    ) : (
                                        paginateItems(filteredReports, __pgPage, __pgSize).map((report) => (
                                            <tr
                                                key={report.id}
                                                onClick={() => navigate(report.customRoute || `/reports/${report.id}`)}
                                                style={{ cursor: "pointer" }}
                                            >
                                                <td onClick={(e) => e.stopPropagation()} style={{ textAlign: "center" }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedReports.includes(report.id)}
                                                        onChange={(e) => handleSelectReport(e, report.id)}
                                                        style={{ cursor: "pointer" }}
                                                    />
                                                </td>
                                                <td style={{ fontWeight: 600, color: "#0f172a" }}>
                                                    {report.report_name}
                                                </td>
                                                <td>{report.report_type}</td>
                                                <td>{report.report_name === "Stock Balance" ? "Stock Ledger Entry" : report.ref_doctype}</td>

                                                <td>
                                                    <span className={`status-badge ${report.disabled ? "status-disabled" : "status-active"}`}>
                                                        {report.disabled ? "Disabled" : "Active"}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: "center" }}>
                                                    {![
                                                        "Stock Ledger",
                                                        "Stock Balance",
                                                        "Purchase Register",
                                                        "Sales Register",
                                                        "Accounts Payable",
                                                        "Accounts Receivable",
                                                        "Balance Sheet",
                                                        "General Ledger",
                                                        "Profit and Loss Statement",
                                                        "Cash Flow",
                                                        "Trial Balance",
                                                    ].includes(report.report_name) && (
                                                        <button
                                                            className="del-row-btn"
                                                            onClick={(e) => handleDeleteSingle(e, report.id)}
                                                            title="Delete Report"
                                                        >
                                                            🗑️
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
                            totalItems={(filteredReports || []).length}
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

export default ListReport;
