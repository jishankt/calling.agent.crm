import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";

const ListPurchaseReceipt = () => {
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

      const response = await fetch(`${API_BASE_URL}/purchase-receipts/`, {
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
      const response = await fetch(`${API_BASE_URL}/purchase-receipts/${id}`, {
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
    if (selectedOrderObjs.some(o => o.status === "Submitted")) {
      alert("Cannot delete a submitted document. Please deselect any submitted orders or cancel them first.");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedOrders.length} selected orders?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      const deletePromises = selectedOrders.map(id =>
        fetch(`${API_BASE_URL}/purchase-receipts/${id}`, {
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
          <div className="list-container" style={{ padding: "16px 32px" }}>

            {/* Top Bar matching screenshot */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px', gap: '8px' }}>
              {selectedOrders.length > 0 && (
                <PermissionGuard doctype="Purchase Receipt" action="delete">
                  <button
                    onClick={handleDeleteSelected}
                    style={{ background: '#ef4444', color: 'white', padding: '6px 12px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}
                  >
                    Delete Selected ({selectedOrders.length})
                  </button>
                </PermissionGuard>
              )}
              <button style={{ padding: '6px 10px', background: 'white', border: '1px solid #dde3ea', borderRadius: '4px' }}>↺</button>
              <button style={{ padding: '6px 10px', background: 'white', border: '1px solid #dde3ea', borderRadius: '4px' }}>...</button>
              <PermissionGuard doctype="Purchase Receipt" action="create">
                <button
                  className="btn-primary"
                  onClick={() => {
                    sessionStorage.removeItem('poFormData');
                    sessionStorage.removeItem('poItemsData');
                    navigate("/purchase-receipts/new");
                  }}
                >
                  + Add Purchase Receipt
                </button>
              </PermissionGuard>
            </div>

            <div className="table-card" style={{ padding: '24px' }}>
              {/* Dummy Filter Bar */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
                <input type="text" placeholder="ID" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '120px' }} />
                <input type="text" placeholder="Supplier" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '150px' }} />
                <input type="text" placeholder="Supplier Name" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '150px' }} />
                <input type="text" placeholder="Company" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '150px' }} />

                <div style={{ flex: 1 }}></div>

                <button style={{ padding: '6px 12px', background: '#f8fafc', border: '1px solid #dde3ea', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  ≡ Filter <span style={{ color: '#94a3b8' }}>✕</span>
                </button>
                <button style={{ padding: '6px 12px', background: '#f8fafc', border: '1px solid #dde3ea', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  ↓↑ Last Updated On
                </button>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <select style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '150px' }}>
                  <option>Status</option>
                </select>
              </div>

              {/* Table Section */}
              {loading ? (
                <div className="empty-state">Loading orders...</div>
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
                            checked={orders.length > 0 && selectedOrders.length === orders.length}
                          />
                        </th>
                        <th>Supplier Name</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Grand Total</th>
                        <th>ID</th>
                        <th>✕</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan="7" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            No purchase receipts found. Create one to get started!
                          </td>
                        </tr>
                      ) : (
                        orders.map((order) => (
                          <tr key={order.id} onClick={() => navigate(`/purchase-receipts/${order.id}`)} style={{ cursor: "pointer" }}>
                            <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedOrders.includes(order.id)}
                                onChange={(e) => handleSelectOrder(order.id, e)}
                              />
                            </td>
                            <td style={{ fontWeight: 600, color: "#1e293b" }}>
                              {order.supplier || order.supplier_name || "Unknown Supplier"}
                              {(order.is_return || (order.grand_total !== undefined && order.grand_total < 0)) && (
                                <span style={{ marginLeft: '8px', padding: '2px 6px', background: '#fee2e2', color: '#b91c1c', fontSize: '11px', borderRadius: '4px', fontWeight: 'bold' }}>
                                  RETURN
                                </span>
                              )}
                            </td>
                            <td>
                              <span style={{
                                padding: '4px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                                background: order.status === 'Completed' ? '#dcfce7' :
                                  (order.status === 'Submitted' ? '#e0f2fe' :
                                    (order.status === 'To Bill' ? '#ffedd5' :
                                      (order.status === 'Cancelled' ? '#fee2e2' : '#f1f5f9'))),
                                color: order.status === 'Completed' ? '#166534' :
                                  (order.status === 'Submitted' ? '#0284c7' :
                                    (order.status === 'To Bill' ? '#c2410c' :
                                      (order.status === 'Cancelled' ? '#ef4444' : '#475569')))
                              }}>
                                {order.status || 'Draft'}
                              </span>
                              {order.is_return && (
                                <span style={{
                                  marginLeft: "8px", padding: '4px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                                  background: "#fef3c7", color: "#d97706", border: "1px solid #fde68a"
                                }}>
                                  Return
                                </span>
                              )}
                            </td>
                            <td>{order.date || order.current_date || "21-05-2026"}</td>
                            <td style={{ color: "#475569" }}>
                              {order.currency || "AED"} {Number(order.grand_total || 0).toFixed(2)}
                            </td>
                            <td style={{ color: '#94a3b8' }}>{order.series || `PR-25-10...`}</td>
                            <td style={{ color: '#ef4444', cursor: 'pointer', textAlign: 'center' }}>
                              <PermissionGuard doctype="Purchase Receipt" action="delete">
                                <span onClick={(e) => deleteOrder(e, order.id, order.status)} title="Delete Purchase Receipt">
                                  <Trash2 size={16} />
                                </span>
                              </PermissionGuard>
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
        </div>
      </div>
    </>
  );
};

export default ListPurchaseReceipt;

