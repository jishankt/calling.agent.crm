import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";

const css = `
  /* Modern Design System - Frappe Inspired */
:root {
    --primary: #099268;
    --primary-dark: #087f5b;
    --primary-light: #ebfbee;
    --secondary: #6c757d;
    --success: #34a853;
    --warning: #fbbc04;
    --danger: #ea4335;
    
    --gray-50: #f8f9fa;
    --gray-100: #f1f3f5;
    --gray-200: #e9ecef;
    --gray-300: #dee2e6;
    --gray-400: #ced4da;
    --gray-500: #adb5bd;
    --gray-600: #6c757d;
    --gray-700: #495057;
    --gray-800: #343a40;
    --gray-900: #212529;
    
    --border-radius: 8px;
    --border-radius-sm: 4px;
    --spacing-xs: 4px;
    --spacing-sm: 8px;
    --spacing-md: 16px;
    --spacing-lg: 24px;
    --spacing-xl: 32px;
    
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
    
    --font-sans: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
    
    --font-size-xs: 12px;
    --font-size-sm: 14px;
    --font-size-base: 15px;
    --font-size-md: 16px;
    --font-size-lg: 18px;
    --font-size-xl: 22px;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }

  Body { font-family: var(--font-sans); font-size: var(--font-size-base); line-height: 1.5; color: var(--gray-800); background: var(--gray-50); }

  .app-container { display: flex; height: calc(100vh - 72px); overflow: hidden; }

  .main-content { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #fdfdfe; }

  .filter-bar { padding: 16px 32px 24px 32px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--gray-200); flex-shrink: 0; background: #fff; }
  
  .filter-inputs { display: flex; gap: 12px; align-items: center; }
  
  .filter-input-field { padding: 9px 14px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13.5px; width: 140px; color: #475569; background: #fff; outline: none; transition: border-color 0.2s; }
  .filter-input-field:focus { border-color: var(--primary); }
  
  .status-select { padding: 9px 14px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13.5px; width: 140px; color: #475569; background: #fff; outline: none; cursor: pointer; transition: border-color 0.2s; }
  
  .filter-actions { display: flex; gap: 12px; align-items: center; }

  .btn { padding: 9px 14px; border-radius: 6px; font-size: 13.5px; font-weight: 500; cursor: pointer; transition: all 0.2s; border: 1px solid #cbd5e1; background: white; color: #475569; display: inline-flex; align-items: center; gap: 8px; outline: none; }
  .btn:hover { background: var(--gray-50); }

  .table-container { flex: 1; overflow: auto; padding: 0; background: #fff; }
  
  .data-table { width: 100%; border-collapse: collapse; min-width: 1000px; }
  
  .data-table th { text-align: left; padding: 14px 16px; font-size: 13px; font-weight: 600; color: #475569; background: #f1f5f9; border-bottom: 1px solid #e2e8f0; border-top: 1px solid #e2e8f0; cursor: pointer; user-select: none; }
  
  .data-table td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #1e293b; vertical-align: middle; }
  
  .data-table tr:hover { background: #f8fafc; }
  
  .checkbox-cell { width: 48px; text-align: center; }
  .checkbox-cell input { width: 15px; height: 15px; cursor: pointer; accent-color: var(--primary); }

  .status-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 20px; font-size: 12.5px; font-weight: 500; }
  
  /* Overdue status styling matching screenshot */
  .status-overdue { background: #fee2e2; color: #ef4444; }
  .status-draft { background: #f1f5f9; color: #475569; }
  .status-paid { background: #dcfce7; color: #16a34a; }
  .status-submitted { background: #dbeafe; color: #3b82f6; }
  .status-cancelled { background: #fee2e2; color: #ef4444; }
  .status-unpaid { background: #ffedd5; color: #f97316; }
  .status-partly-paid { background: #fef9c3; color: #eab308; }
  
  .table-meta { display: flex; align-items: center; gap: 16px; justify-content: flex-end; }
  
  .time-elapsed { font-size: 13px; color: #64748b; width: 30px; text-align: right; }
  
  .comment-count { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: #64748b; }
  
  .favorite-btn { background: none; border: none; cursor: pointer; color: #94a3b8; display: inline-flex; align-items: center; padding: 2px; transition: color 0.2s; }
  .favorite-btn:hover { color: #ef4444; }
  .favorite-btn.active { color: #ef4444; }

  .title-cell { font-weight: 600; color: #0f172a; }
  .amount-cell { color: #475569; }
  .id-cell { color: #64748b; font-size: 13px; }
`;

const PurchaseInvoiceList = () => {
    const navigate = useNavigate();

    const [invoices, setInvoices] = useState([]);
    const [selectedInvoices, setSelectedInvoices] = useState([]);

    const getStatusClass = (status) => {
        if (status === "Overdue") return "status-overdue";
        if (status === "Paid") return "status-paid";
        if (status === "Submitted") return "status-submitted";
        if (status === "Cancelled") return "status-cancelled";
        if (status === "Unpaid") return "status-unpaid";
        if (status === "Partly Paid") return "status-partly-paid";
        return "status-draft";
    };

    const fetchInvoices = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/purchase-invoices/`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            if (res.ok) {
                const data = await res.json();
                const formattedInvoices = data.map(inv => ({
                    title: inv.supplier || "Unknown Supplier",
                    status: inv.status || "Draft",
                    date: inv.date || "",
                    grandTotal: inv.grand_total ? `$${inv.grand_total.toFixed(2)}` : "$0.00",
                    id: inv.series || inv.id,
                    time: "1m",
                    comments: 0,
                    is_return: inv.is_return || false
                }));
                setInvoices(formattedInvoices.sort((a, b) => {
                    // Try to sort by date first, then by ID
                    if (a.date !== b.date) {
                        return new Date(b.date) - new Date(a.date);
                    }
                    return b.id.toString().localeCompare(a.id.toString(), undefined, { numeric: true });
                }));
            }
        } catch (error) {
            console.error("Failed to fetch purchase invoices", error);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedInvoices(invoices.map(inv => inv.id));
        } else {
            setSelectedInvoices([]);
        }
    };

    const handleDeleteSingle = async (id, status, e) => {
        e.stopPropagation();
        if (status === "Submitted") {
            alert("Cannot delete a submitted document. Please cancel it first.");
            return;
        }
        if (!window.confirm(`Are you sure you want to delete invoice ${id}?`)) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/purchase-invoices/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                fetchInvoices();
                setSelectedInvoices(prev => prev.filter(item => item !== id));
            } else {
                alert("Failed to delete invoice");
            }
        } catch (error) {
            console.error("Error deleting invoice", error);
            alert("An error occurred while deleting the invoice");
        }
    };

    const handleSelectInvoice = (id, e) => {
        e.stopPropagation();
        setSelectedInvoices(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
    };

    const handleDeleteSelected = async () => {
        const selectedInvoiceObjs = invoices.filter(inv => selectedInvoices.includes(inv.id));
        if (selectedInvoiceObjs.some(inv => inv.status === "Submitted")) {
            alert("Cannot delete a submitted document. Please cancel it first.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedInvoices.length} selected invoices?`)) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const deletePromises = selectedInvoices.map(id =>
                fetch(`${API_BASE_URL}/purchase-invoices/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            );

            const responses = await Promise.all(deletePromises);
            const failed = responses.filter(r => !r.ok);
            if (failed.length > 0) {
                alert(`Failed to delete ${failed.length} invoices.`);
            }

            setInvoices(invoices.filter(inv => !selectedInvoices.includes(inv.id)));
            setSelectedInvoices([]);
        } catch (err) {
            console.error(err);
            alert("Network error while deleting.");
        }
    };

    return (
        <>
            <style>{css}</style>
            <div className="app-container">
                <main className="main-content">

                    {/* Top Action Bar */}
                    <div style={{ padding: '24px 32px 0 32px', display: 'flex', justifyContent: 'flex-end', gap: '8px', background: '#fff' }}>
                        {selectedInvoices.length > 0 && (
                            <PermissionGuard doctype="Purchase Invoice" action="delete">
                                <button
                                    onClick={handleDeleteSelected}
                                    style={{ padding: '8px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', fontSize: '13.5px', transition: 'background 0.2s' }}
                                >
                                    Delete Selected ({selectedInvoices.length})
                                </button>
                            </PermissionGuard>
                        )}
                        <button style={{ padding: '6px 12px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2v6h-6"></path><path d="M3 12a9 9 0 0 1 15-6.7L21 8"></path><path d="M3 22v-6h6"></path><path d="M21 12a9 9 0 0 1-15 6.7L3 16"></path></svg>
                        </button>
                        <button style={{ padding: '6px 12px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', color: '#475569', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '1px' }}>...</button>
                        <PermissionGuard doctype="Purchase Invoice" action="create">
                            <button
                                onClick={() => navigate('/purchase-invoices/new')}
                                style={{ padding: '8px 16px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', fontSize: '13.5px', transition: 'background 0.2s' }}
                                onMouseOver={(e) => e.target.style.background = 'var(--primary-dark)'}
                                onMouseOut={(e) => e.target.style.background = 'var(--primary)'}
                            >
                                + Add Purchase Invoice
                            </button>
                        </PermissionGuard>
                    </div>

                    {/* Filter Bar */}
                    <div className="filter-bar">
                        <div className="filter-inputs">
                            <input type="text" className="filter-input-field" placeholder="ID" />
                            <input type="text" className="filter-input-field" placeholder="Title" />
                            <input type="text" className="filter-input-field" placeholder="Supplier" />
                            <input type="text" className="filter-input-field" placeholder="Company" />
                            <select className="status-select">
                                <option value="">Status</option>
                                <option value="Overdue">Overdue</option>
                                <option value="Paid">Paid</option>
                                <option value="Draft">Draft</option>
                            </select>
                        </div>
                        <div className="filter-actions">
                            <button className="btn">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                                Filter
                                <span style={{ marginLeft: "4px", color: "#94a3b8" }}>×</span>
                            </button>
                            <button className="btn">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>
                                Last Updated On
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th className="checkbox-cell">
                                        <input type="checkbox" onChange={handleSelectAll} checked={invoices.length > 0 && selectedInvoices.length === invoices.length} />
                                    </th>
                                    <th>Title</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Grand Total</th>
                                    <th>ID</th>
                                    <th style={{ textAlign: "right", fontWeight: "normal", color: "#64748b" }}>✕</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map((inv, index) => (
                                    <tr key={index} onClick={() => navigate(`/purchase-invoices/${inv.id}`)} style={{ cursor: 'pointer', backgroundColor: selectedInvoices.includes(inv.id) ? '#e2e8f0' : 'transparent' }}>
                                        <td className="checkbox-cell" onClick={(e) => handleSelectInvoice(inv.id, e)}>
                                            <input type="checkbox" checked={selectedInvoices.includes(inv.id)} onChange={() => { }} />
                                        </td>
                                        <td className="title-cell">{inv.title}</td>
                                        <td>
                                            <span className={`status-badge ${getStatusClass(inv.status)}`}>
                                                {inv.status}
                                            </span>
                                            {inv.is_return && (
                                                <span className="status-badge" style={{ marginLeft: "8px", background: "#fef3c7", color: "#d97706", border: "1px solid #fde68a" }}>
                                                    Debit Note
                                                </span>
                                            )}
                                        </td>
                                        <td>{inv.date}</td>
                                        <td className="amount-cell">{inv.grandTotal}</td>
                                        <td className="id-cell">{inv.id}</td>
                                        <td>
                                            <div className="table-meta" style={{ justifyContent: 'flex-end' }}>
                                                <PermissionGuard doctype="Purchase Invoice" action="delete">
                                                    <button
                                                        className="delete-icon-btn"
                                                        onClick={(e) => handleDeleteSingle(inv.id, inv.status, e)}
                                                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                                                        title="Delete Invoice"
                                                    >
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                                                    </button>
                                                </PermissionGuard>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </main>
            </div>
        </>
    );
};

export default PurchaseInvoiceList;

