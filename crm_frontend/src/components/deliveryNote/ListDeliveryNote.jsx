import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const ListDeliveryNote = () => {
    const navigate = useNavigate();
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedNotes, setSelectedNotes] = useState([]);
    const [deleteLoading, setDeleteLoading] = useState(false);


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

            const [dnResponse, srResponse] = await Promise.all([
                fetch(`${API_BASE_URL}/delivery-notes/`, { method: "GET", headers }),
                fetch(`${API_BASE_URL}/sales-returns/`, { method: "GET", headers })
            ]);

            let dnData = [];
            let srData = [];

            if (dnResponse.ok) dnData = await dnResponse.json();
            if (srResponse.ok) srData = await srResponse.json();

            const combined = [
                ...dnData.map(d => ({ ...d, _type: 'delivery_note', _uid: `dn_${d.id}` })),
                ...srData.map(s => ({ ...s, _type: 'sales_return', _uid: `sr_${s.id}` }))
            ];

            // Sort descending by date, then id
            combined.sort((a, b) => {
                const dateA = new Date(a.date || 0);
                const dateB = new Date(b.date || 0);
                if (dateB > dateA) return 1;
                if (dateA > dateB) return -1;
                return b.id - a.id;
            });

            setNotes(combined);
        } catch (err) {
            setError("Network error. Please check if backend is running.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const deleteNote = async (e, note) => {
        e.stopPropagation();

        if (note.doc_status === "Submitted") {
            alert("Cannot delete a submitted document. Please cancel it first before deleting.");
            return;
        }

        if (!window.confirm(" Are you sure you want to delete this document? ")) return;

        const endpoint = note._uid && note._uid.startsWith('sr_') ? 'sales-returns' : 'delivery-notes';

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/${endpoint}/${note.id}`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.ok || response.status === 204) {
                setNotes(notes.filter(n => n._uid !== note._uid));
                setSelectedNotes(prev => prev.filter(uid => uid !== note._uid));
            } else {
                alert("Failed to delete the document");
            }
        } catch (err) {
            console.error(err);
            alert("Network error.");
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedNotes(notes.map((n) => n._uid));
        } else {
            setSelectedNotes([]);
        }
    };

    const handleSelectNote = (e, uid) => {
        e.stopPropagation();
        setSelectedNotes((prev) =>
            prev.includes(uid)
                ? prev.filter((noteUid) => noteUid !== uid)
                : [...prev, uid]
        );
    };

    const handleDeleteSelected = async () => {
        const hasSubmitted = selectedNotes.some(uid => {
            const note = notes.find(n => n.uid === uid);
            return note && note.doc_status === "Submitted";
        });

        if (hasSubmitted) {
            alert("Cannot delete a submitted document. Please cancel it first before deleting.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedNotes.length} selected items?`)) return;

        setDeleteLoading(true);
        let failedCount = 0;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const deletePromises = selectedNotes.map(uid => {
                const [typePrefix, idStr] = uid.split('_');
                const id = parseInt(idStr, 10);
                const endpoint = typePrefix === 'sr' ? 'sales-returns' : 'delivery-notes';

                return fetch(`${API_BASE_URL}/${endpoint}/${id}`, {
                    method: 'DELETE',
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });
            });

            const responses = await Promise.all(deletePromises);
            failedCount = responses.filter(r => !(r.ok || r.status === 204)).length;

            if (failedCount === 0) {
                setNotes(prev => prev.filter(n => !selectedNotes.includes(n._uid)));
                setSelectedNotes([]);
            } else {
                alert(`Failed to delete ${failedCount} items.`);
                fetchNotes();
                setSelectedNotes([]);
            }
        } catch (err) {
            console.error(err);
            alert("Network error while deleting selected items.");
        } finally {
            setDeleteLoading(false);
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
    
    .status-cancelled {
      background: #fee2e2;
      color: #ef4444;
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
                        <h1 className="page-title">{pluralize(getDoctypeAlias('Delivery Note'))}</h1>
                        <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                            Manage and view all your {pluralize(getDoctypeAlias('Delivery Note'))}.
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        {selectedNotes.length > 0 && (
                            <button
                                className="btn-primary"
                                style={{ background: '#ef4444' }}
                                onClick={handleDeleteSelected}
                                disabled={deleteLoading}
                            >
                                {deleteLoading ? "Deleting..." : `Delete Selected (${selectedNotes.length})`}
                            </button>
                        )}
                        <button
                            className="btn-primary"
                            onClick={() => {
                                sessionStorage.removeItem('dnCreateFormData');
                                sessionStorage.removeItem('dnCreateItemsData');
                                sessionStorage.removeItem('dnCreateSalesTaxesData');
                                navigate("/delivery-notes/new");
                            }}
                        >
                            + Create {getDoctypeAlias('Delivery Note')}
                        </button>
                    </div>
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
                                        <th style={{ width: '40px', textAlign: 'center' }}>
                                            <input
                                                type="checkbox"
                                                onChange={handleSelectAll}
                                                checked={notes.length > 0 && selectedNotes.length === notes.length}
                                                style={{ cursor: "pointer" }}
                                            />
                                        </th>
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
                                            <td colSpan="7" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                                                No records found. Create one to get started!
                                            </td>
                                        </tr>
                                    ) : (
                                        notes.map((note) => (
                                            <tr
                                                key={note._uid}
                                                onClick={() => {
                                                    if (note._type === 'delivery_note') {
                                                        navigate(`/delivery-notes/${note.id}`);
                                                    } else {
                                                        navigate(`/sales-returns/${note.id}`);
                                                    }
                                                }}
                                                style={{ cursor: "pointer" }}
                                            >
                                                <td onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedNotes.includes(note._uid)}
                                                        onChange={(e) => handleSelectNote(e, note._uid)}
                                                        style={{ cursor: "pointer" }}
                                                    />
                                                </td>
                                                <td>
                                                    {note.series || (note._type === 'sales_return' || note.is_return ? `RET-${note.id}` : `DEL-${note.id}`)}
                                                    <span style={{ fontSize: '11px', color: '#64748b', display: 'block', marginTop: '2px' }}>
                                                        {note._type === 'sales_return' || note.is_return ? 'Sales Return' : 'Delivery Note'}
                                                    </span>
                                                </td>
                                                <td>{note.customer}</td>
                                                <td>{note.date || "N/A"}</td>
                                                <td>
                                                    <span className={`status-badge ${note.doc_status === 'Draft' ? 'status-draft' : note.doc_status === 'Cancelled' ? 'status-cancelled' : ''}`}>
                                                        {note.doc_status || "Completed"}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: "right", fontWeight: 600, color: "#099268" }}>
                                                    {note.currency || ""} {Number(note.grand_total || 0).toFixed(2)}
                                                </td>
                                                <td style={{ textAlign: "center" }}>
                                                    <button
                                                        onClick={(e) => deleteNote(e, note)}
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
