import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const ListDeliveryNote = () => {
    const navigate = useNavigate();
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const API_BASE_URL = "http://127.0.0.1:8000/api";

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            const response = await fetch(`${API_BASE_URL}/delivery-notes/`, {
                method: "GET",
                headers: headers
            });

            if (response.ok) {
                const data = await response.json();
                setNotes(data);
            } else {
                setError("Failed to fetch delivery notes from server.");
            }
        } catch (err) {
            setError("Network error. Please check if backend is running.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const deleteNote = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm(" Are you sure you want to delete this delivery note? ")) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/delivery-notes/${id}/`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            // Usually FastAPI returns 204 No Content for delete, but even 200 OK is fine.
            if (response.ok || response.status === 204) {
                setNotes(notes.filter(note => note.id !== id));
            } else {
                alert("Failed to delete the delivery note");
            }
        } catch (err) {
            console.error(err);
            alert("Network error.");
        }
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
      padding: 16px 24px;
      border-bottom: 1px solid #f1f5f9;
      color: #1e293b;
      font-size: 14px;
      vertical-align: middle;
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
    
    .status-draft {
      background: #f1f5f9;
      color: #475569;
    }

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
                        <h1 className="page-title">Delivery Notes</h1>
                        <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                            Manage and view all your delivery notes.
                        </p>
                    </div>
                    <button
                        className="btn-primary"
                        onClick={() => {
                            sessionStorage.removeItem('dnCreateFormData');
                            sessionStorage.removeItem('dnCreateItemsData');
                            sessionStorage.removeItem('dnCreateSalesTaxesData');
                            navigate("/delivery-notes/new");
                        }}
                    >
                        + Create Delivery Note
                    </button>
                </div>

                {/* Table Section */}
                <div className="table-card">
                    {loading ? (
                        <div className="empty-state">Loading delivery notes...</div>
                    ) : error ? (
                        <div className="empty-state" style={{ color: "#ef4444" }}>
                            {error}
                        </div>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Delivery Note ID</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: "right" }}>Grand Total</th>
                                        <th style={{ textAlign: "center" }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {notes.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                                                No delivery notes found. Create one to get started!
                                            </td>
                                        </tr>
                                    ) : (
                                        notes.map((note) => (
                                            <tr key={note.id} onClick={() => navigate(`/delivery-notes/${note.id}`)} style={{ cursor: "pointer" }}>
                                                <td>{note.series || `DEL-${note.id}`}</td>
                                                <td>{note.customer}</td>
                                                <td>{note.date || "N/A"}</td>
                                                <td>
                                                    <span className={`status-badge ${note.doc_status === 'Draft' ? 'status-draft' : ''}`}>
                                                        {note.doc_status || "Completed"}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: "right", fontWeight: 600, color: "#099268" }}>
                                                    {note.currency || "AED"} {Number(note.grand_total || 0).toFixed(2)}
                                                </td>
                                                <td style={{ textAlign: "center" }}>
                                                    <button
                                                        onClick={(e) => deleteNote(e, note.id)}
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

export default ListDeliveryNote;
