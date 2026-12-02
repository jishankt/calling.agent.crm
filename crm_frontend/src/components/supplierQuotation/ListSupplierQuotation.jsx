import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListSupplierQuotation = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedOrders, setSelectedOrders] = useState([]);


    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            const response = await fetch(`${API_BASE_URL}/supplier-quotations/`, {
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
            setSelectedOrders(orders.map((o) => o.id));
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
        if (!window.confirm(" Are you sure you want to delete this order ")) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/supplier-quotations/${id}`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.ok) {
                setOrders(orders.filter(order => order.id !== id));
            } else {
                alert("Failed to delete the order");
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

            const deletePromises = selectedOrders.map(id =>
                fetch(`${API_BASE_URL}/supplier-quotations/${id}`, {
                    method: 'DELETE',
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                })
            );

            const responses = await Promise.all(deletePromises);
            const failed = responses.filter(r => !r.ok);
            if (failed.length > 0) {
                alert(`Failed to delete ${failed.length} orders.`);
            }

            setOrders(orders.filter(order => !selectedOrders.includes(order.id)));
            setSelectedOrders([]);
        } catch (err) {
            console.error(err);
            alert("Network error while deleting.");
        }
    };

    // ---------- Styles ----------
    const listCss = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    .app-container {
      display: flex;
      height: 100vh;
      overflow: hidden;
      background: #f4f5fa;
    }

    .main-content {
      flex: 1;
      overflow-y: auto;
    }

    .list-container {
      font-family: 'DM Sans', sans-serif;
      padding: 32px 40px;
      min-height: 100%;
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
      font-size: 14px;
      color: #334155;
      border-bottom: 1px solid #f1f5f9;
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
            <div className="app-container">
                <div className="main-content">
                    <div className="list-container">
                        {/* Header Section */}
                        <div className="page-header">
                            <div>
                                <h1 className="page-title">{pluralize(getDoctypeAlias('Supplier Quotation'))}</h1>
                                <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                                    Manage and view all your supplier quotations.
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                {selectedOrders.length > 0 && (
                                    <button
                                        className="btn-primary"
                                        style={{ background: '#ef4444' }}
                                        onClick={handleDeleteSelected}
                                    >
                                        Delete Selected ({selectedOrders.length})
                                    </button>
                                )}
                                <button
                                    className="btn-primary"
                                    onClick={() => {
                                        sessionStorage.removeItem('sqFormData');
                                        sessionStorage.removeItem('soItemsData');
                                        sessionStorage.removeItem('soSalesTaxesData');
                                        sessionStorage.removeItem('soPaymentScheduleData');
                                        navigate("/supplier-quotations/new");
                                    }}
                                >
                                    + Create New {getDoctypeAlias('Supplier Quotation')}
                                </button>
                            </div>
                        </div>

                        {/* Table Section */}
                        <div className="table-card">
                            {loading ? (
                                <div className="empty-state">Loading orders...</div>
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
                                                <th className="checkbox-cell">
                                                    <input
                                                        type="checkbox"
                                                        onChange={handleSelectAll}
                                                        checked={orders.length > 0 && selectedOrders.length === orders.length}
                                                    />
                                                </th>
                                                <th>ID</th>
                                                <th>Supplier</th>
                                                <th>Date</th>
                                                <th>Status</th>
                                                <th style={{ textAlign: "right" }}>Grand Total</th>
                                                <th style={{ textAlign: "center" }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.length === 0 ? (
                                                <tr>
                                                    <td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                                                        No supplier quotations found. Create one to get started!
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginateItems(orders, __pgPage, __pgSize).map((order) => (
                                                    <tr key={order.id} onClick={() => navigate(`/supplier-quotations/${order.id}`)} style={{ cursor: "pointer" }}>
                                                        <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedOrders.includes(order.id)}
                                                                onChange={(e) => handleSelectOrder(order.id, e)}
                                                            />
                                                        </td>
                                                        <td style={{ fontWeight: 600, color: "#1e293b" }}>{order.series || `SUP-${order.id}`}</td>
                                                        <td>{order.supplier}</td>
                                                        <td>{order.date ? new Date(order.date).toLocaleDateString() : ""}</td>
                                                        <td>
                                                            <span className={`status-badge status-${(order.status || 'Draft').toLowerCase().replace(' ', '-')}`}>
                                                                {order.status || 'Draft'}
                                                            </span>
                                                        </td>
                                                        <td style={{ textAlign: "right", fontWeight: 600, color: "#099268" }}>
                                                            {order.currency} {Number(order.total).toFixed(2)}
                                                        </td>
                                                        <td style={{ textAlign: "center" }}>
                                                            <button
                                                                onClick={(e) => deleteOrder(e, order.id, order.status)}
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
      <PaginationBar
        totalItems={(orders || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ListSupplierQuotation;
