import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const ListSalesInvoice = () => {
    const navigate = useNavigate();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedInvoices, setSelectedInvoices] = useState([]);

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            const response = await fetch(`${API_BASE_URL}/sales-invoices/`, {
                method: "GET",
                headers: headers
            });

            if (response.ok) {
                const data = await response.json();
                setInvoices([...data].sort((a, b) => b.id - a.id));
            } else {
                setError("Failed to fetch invoices from server.");
            }
        } catch (err) {
            setError("Network error. Please check if backend is running.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const deleteInvoice = async (e, id, docStatus) => {
        e.stopPropagation();
        if (docStatus === "Submitted") {
            alert("Cannot delete a submitted document. Please cancel it first before deleting.");
            return;
        }
        if (!window.confirm(" Are you sure you want to delete this invoice? ")) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.ok) {
                setInvoices(invoices.filter(invoice => invoice.id !== id));
            } else {
                alert("Failed to delete the invoice");
            }
        } catch (err) {
            console.error(err);
            alert("Network error.");
        }
    };

    const handleDeleteSelected = async () => {
        const selectedInvoiceObjs = invoices.filter(inv => selectedInvoices.includes(inv.id));
        if (selectedInvoiceObjs.some(inv => inv.doc_status === "Submitted")) {
            alert("Cannot delete a submitted document. Please deselect any submitted invoices or cancel them first.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedInvoices.length} selected invoices?`)) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            
            const deletePromises = selectedInvoices.map(id => 
                fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
                    method: 'DELETE',
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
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

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedInvoices(invoices.map((inv) => inv.id));
        } else {
            setSelectedInvoices([]);
        }
    };

    const handleSelectInvoice = (invoiceId, e) => {
        e.stopPropagation();
        setSelectedInvoices((prev) =>
            prev.includes(invoiceId)
                ? prev.filter((id) => id !== invoiceId)
                : [...prev, invoiceId]
        );
    };

    // ---------- Styles ----------
    const listCss = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    .list-container {
      background: #f4f5fa;
      min-height: 100vh;
      font-family: 'DM Sans', sans-serif;
      padding: 32px 40px;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .page-title {
      font-family: 'Sora', sans-serif;
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
    }

    .btn-primary {
      background: #099268;
      color: #ffffff;
      height: 40px;
      padding: 0 20px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    }
    .btn-primary:hover { background: #087f5b; transform: translateY(-1px); }

    .table-card {
      background: #ffffff;
      border: 1px solid #e9ecf2;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(15, 14, 30, 0.02);
      overflow: hidden;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    .data-table th {
      background: #f8fafc;
      padding: 16px 24px;
      font-size: 12px;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid #e2e8f0;
    }

    .data-table td {
      padding: 16px 20px;
      border-bottom: 1px solid #f1f5f9;
      color: #1e293b;
      font-size: 14px;
      vertical-align: middle;
    }
    
    .checkbox-cell {
      width: 40px;
      text-align: center;
    }
    
    .checkbox-cell input {
      width: 16px;
      height: 16px;
      cursor: pointer;
    }

    .data-table tr:hover { background: #f8fafc; }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      background: #e0f2fe;
      color: #0284c7;
    }
    .status-draft { background: #f1f5f9; color: #475569; }
    .status-submitted { background: #dcfce7; color: #166534; }
    .status-completed { background: #dcfce7; color: #166534; }
    .status-pending { background: #fef9c3; color: #854d0e; }
    .status-cancelled { background: #fee2e2; color: #991b1b; }

    .empty-state {
      padding: 60px 20px;
      text-align: center;
      color: #64748b;
    }
  `;

    return (
        <>
            <style>{listCss}</style>
            <div className="list-container">
                {/* Header Section */}
                <div className="page-header">
                    <div>
                        <h1 className="page-title">{pluralize(getDoctypeAlias('Sales Invoice'))}</h1>
                        <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                            Manage and view all your {pluralize(getDoctypeAlias('Sales Invoice'))}.
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        {selectedInvoices.length > 0 && (
                            <button
                                className="btn-primary"
                                style={{ background: '#ef4444' }}
                                onClick={handleDeleteSelected}
                            >
                                Delete Selected ({selectedInvoices.length})
                            </button>
                        )}
                        <button
                            className="btn-primary"
                            onClick={() => {
                                sessionStorage.removeItem('siFormData');
                                sessionStorage.removeItem('siItemsData');
                                sessionStorage.removeItem('siSalesTaxesData');
                                sessionStorage.removeItem('siPaymentScheduleData');
                                navigate("/sales-invoices/new");
                            }}
                        >
                            + Create New {getDoctypeAlias('Invoice')}
                        </button>
                    </div>
                </div>

                {/* Table Section */}
                <div className="table-card">
                    {loading ? (
                        <div className="empty-state">Loading invoices...</div>
                    ) : error ? (
                        <div className="empty-state" style={{ color: "#ef4444" }}>
                            {error}
                        </div>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th className="checkbox-cell">
                                            <input 
                                                type="checkbox" 
                                                onChange={handleSelectAll}
                                                checked={invoices.length > 0 && selectedInvoices.length === invoices.length}
                                            />
                                        </th>
                                        <th>Invoice ID</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: "right" }}>Grand Total</th>
                                        <th style={{ textAlign: "center" }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoices.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                                                No sales invoices found. Create one to get started!
                                            </td>
                                        </tr>
                                    ) : (
                                        invoices.map((invoice) => (
                                            <tr key={invoice.id} onClick={() => navigate(`/sales-invoices/${invoice.id}`)} style={{ cursor: "pointer" }}>
                                                <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                                                    <input 
                                                        type="checkbox" 
                                                        checked={selectedInvoices.includes(invoice.id)}
                                                        onChange={(e) => handleSelectInvoice(invoice.id, e)}
                                                    />
                                                </td>
                                                <td>
                                                    {invoice.series || `SI-${invoice.id}`}
                                                    {invoice.is_return && (
                                                        <span style={{ marginLeft: "8px", fontSize: "11px", background: "#fef3c7", color: "#d97706", padding: "2px 6px", borderRadius: "12px", fontWeight: "600" }}>
                                                            Credit Note
                                                        </span>
                                                    )}
                                                </td>
                                                <td>{invoice.customer}</td>
                                                <td>{invoice.date}</td>
                                                <td>
                                                    <span className={`status-badge status-${(invoice.doc_status || 'Draft').toLowerCase().replace(' ', '-')}`}>
                                                        {invoice.doc_status || 'Draft'}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: "right", fontWeight: 600, color: "#099268" }}>
                                                    AED {Number(invoice.grand_total).toFixed(2)}
                                                </td>
                                                <td style={{ textAlign: "center" }}>
                                                    <button
                                                        onClick={(e) => deleteInvoice(e, invoice.id, invoice.doc_status)}
                                                        style={{ background: '#ff4d4f', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default ListSalesInvoice;
