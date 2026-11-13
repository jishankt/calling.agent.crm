import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";

const ListPaymentEntry = () => {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEntries, setSelectedEntries] = useState([]);


  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` })
      };

      const response = await fetch(`${API_BASE_URL}/payment-entries/`, {
        method: "GET",
        headers: headers
      });

      if (response.ok) {
        const data = await response.json();
        setEntries([...data].sort((a, b) => b.id - a.id));
      } else {
        setError("Failed to fetch payment entries from server.");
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
      setSelectedEntries(entries.map((o) => o.id));
    } else {
      setSelectedEntries([]);
    }
  };

  const handleSelectEntry = (entryId, e) => {
    e.stopPropagation();
    setSelectedEntries((prev) =>
      prev.includes(entryId)
        ? prev.filter((id) => id !== entryId)
        : [...prev, entryId]
    );
  };

  const deleteEntry = async (e, id, docStatus) => {
    e.stopPropagation();
    if (docStatus === "Submitted") {
      alert("Cannot delete a submitted document. Please cancel it first before deleting.");
      return;
    }
    if (!window.confirm("Are you sure you want to delete this payment entry?")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/payment-entries/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` })
        }
      });

      if (response.ok || response.status === 204) {
        setEntries(entries.filter(entry => entry.id !== id));
      } else {
        alert("Failed to delete the payment entry");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    const selectedEntryObjs = entries.filter(o => selectedEntries.includes(o.id));
    if (selectedEntryObjs.some(o => o.docstatus === "Submitted")) {
        alert("Cannot delete a submitted document. Please deselect any submitted entries or cancel them first.");
        return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedEntries.length} selected entries?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const deletePromises = selectedEntries.map(id => 
        fetch(`${API_BASE_URL}/payment-entries/${id}`, {
          method: 'DELETE',
          headers: {
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        })
      );

      const responses = await Promise.all(deletePromises);
      const failed = responses.filter(r => !r.ok && r.status !== 204);
      if (failed.length > 0) {
        alert(`Failed to delete ${failed.length} payment entries.`);
      }
      
      setEntries(entries.filter(entry => !selectedEntries.includes(entry.id)));
      setSelectedEntries([]);
    } catch (err) {
      console.error(err);
      alert("Network error while deleting.");
    }
  };

  // ---------- Styles ----------
  const listCss = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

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
    .status-submitted { background: #dcfce7; color: #166534; }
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
                <h1 className="page-title">{pluralize(getDoctypeAlias('Payment Entry'))}</h1>
                <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                  Manage and view all your {pluralize(getDoctypeAlias('Payment Entry'))}.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                {selectedEntries.length > 0 && (
                  <PermissionGuard doctype="Payment Entry" action="delete">
                    <button
                      className="btn-primary"
                      style={{ background: '#ef4444' }}
                      onClick={handleDeleteSelected}
                    >
                      Delete Selected ({selectedEntries.length})
                    </button>
                  </PermissionGuard>
                )}
                <PermissionGuard doctype="Payment Entry" action="create">
                  <button
                    className="btn-primary"
                    onClick={() => {
                      sessionStorage.removeItem('peFormData');
                      sessionStorage.removeItem('peAdvanceTaxes');
                      navigate("/payment-entries/new");
                    }}
                  >
                    + Create New {getDoctypeAlias('Payment Entry')}
                  </button>
                </PermissionGuard>
              </div>
            </div>

            {/* Table Section */}
            <div className="table-card">
              {loading ? (
                <div className="empty-state">Loading payment entries...</div>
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
                            checked={entries.length > 0 && selectedEntries.length === entries.length}
                          />
                        </th>
                        <th>Series / ID</th>
                        <th>Party</th>
                        <th>Posting Date</th>
                        <th>Payment Type</th>
                        <th>Mode of Payment</th>
                        <th>Status</th>
                        <th style={{ textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.length === 0 ? (
                        <tr>
                          <td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            No payment entries found. Create one to get started!
                          </td>
                        </tr>
                      ) : (
                        entries.map((entry) => (
                          <tr key={entry.id} onClick={() => navigate(`/payment-entries/${entry.id}`)} style={{ cursor: "pointer" }}>
                            <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                              <input 
                                type="checkbox" 
                                checked={selectedEntries.includes(entry.id)}
                                onChange={(e) => handleSelectEntry(entry.id, e)}
                              />
                            </td>
                            <td style={{ fontWeight: 600, color: "#1e293b" }}>{entry.series || `PE-${entry.id}`}</td>
                            <td>{entry.party_name || entry.party || entry.party_type || "N/A"}</td>
                            <td>{entry.posting_date || "N/A"}</td>
                            <td>
                              <span style={{
                                fontWeight: 600,
                                color: entry.payment_type === "Receive" ? "#099268" : entry.payment_type === "Pay" ? "#ef4444" : "#0284c7"
                              }}>
                                {entry.payment_type || "N/A"}
                              </span>
                            </td>
                            <td>{entry.mode_of_payment || "N/A"}</td>
                            <td>
                              <span className={`status-badge status-${(entry.docstatus || 'Draft').toLowerCase().replace(' ', '-')}`}>
                                {entry.docstatus || 'Draft'}
                              </span>
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <PermissionGuard doctype="Payment Entry" action="delete">
                                <button
                                  onClick={(e) => deleteEntry(e, entry.id, entry.docstatus)}
                                  style={{ background: '#ff4d4f', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}
                                >
                                  Delete
                                </button>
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
    </>
  );
};

export default ListPaymentEntry;
