import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, MessageSquare, Heart } from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListJournalEntry = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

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
        "Authorization": `Bearer ${token}`
      };

      const response = await fetch(`${API_BASE_URL}/journal-entries/`, {
        method: "GET",
        headers: headers
      });

      if (response.ok) {
        const data = await response.json();
        setEntries([...data].sort((a, b) => b.id - a.id));
      } else {
        setError("Failed to fetch journal entries from server.");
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

  const deleteEntry = async (e, id) => {
    e.stopPropagation();
    
    const entryToDelete = entries.find(entry => entry.id === id);
    if (entryToDelete && entryToDelete.status === 'Submitted') {
      alert("Cannot delete a submitted document. Please cancel it first before deleting.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this journal entry?")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/journal-entries/${id}`, {
        method: 'DELETE',
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok || response.status === 204) {
        setEntries(entries.filter(entry => entry.id !== id));
      } else {
        alert("Failed to delete the journal entry");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    const hasSubmitted = selectedEntries.some(id => {
      const entry = entries.find(e => e.id === id);
      return entry && entry.status === 'Submitted';
    });

    if (hasSubmitted) {
      alert("Cannot delete a submitted document. Please cancel it first before deleting.");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedEntries.length} selected entries?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      const deletePromises = selectedEntries.map(id =>
        fetch(`${API_BASE_URL}/journal-entries/${id}`, {
          method: 'DELETE',
          headers: {
            "Authorization": `Bearer ${token}`
          }
        })
      );

      const responses = await Promise.all(deletePromises);
      const failed = responses.filter(r => !r.ok && r.status !== 204);
      if (failed.length > 0) {
        alert(`Failed to delete ${failed.length} entries.`);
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
      background: #111827;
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
    .btn-primary:hover { background: #000000; transform: translateY(-1px); }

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
    .status-draft { background: #fef2f2; color: #ef4444; }
    .status-je { background: #e0f2fe; color: #0284c7; }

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

            {/* Top Bar */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px', gap: '8px' }}>
              {selectedEntries.length > 0 && (
                <PermissionGuard doctype="Journal Entry" action="delete">
                  <button
                    onClick={handleDeleteSelected}
                    style={{ background: '#ef4444', color: 'white', padding: '6px 12px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}
                  >
                    Delete Selected ({selectedEntries.length})
                  </button>
                </PermissionGuard>
              )}
              <button style={{ padding: '6px 10px', background: 'white', color: '#111827', border: '1px solid #dde3ea', borderRadius: '4px', fontWeight: '500' }}>List View</button>
              <button style={{ padding: '6px 10px', background: 'white', border: '1px solid #dde3ea', borderRadius: '4px' }}>↺</button>
              <button style={{ padding: '6px 10px', background: 'white', border: '1px solid #dde3ea', borderRadius: '4px' }}>...</button>
              <PermissionGuard doctype="Journal Entry" action="create">
                <button
                  className="btn-primary"
                  onClick={() => {
                    navigate("/journal-entries/new");
                  }}
                >
                  + Add Journal Entry
                </button>
              </PermissionGuard>
            </div>

            <div className="table-card" style={{ padding: '24px' }}>
              {/* Filter Bar */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
                <input type="text" placeholder="ID" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '120px' }} />
                <input type="text" placeholder="Title" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '150px' }} />
                <select style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '150px', background: 'white' }}>
                  <option>Journal Entry</option>
                </select>
                <input type="text" placeholder="Company" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '150px' }} />

                <div style={{ flex: 1 }}></div>

                <button style={{ padding: '6px 12px', background: '#f8fafc', border: '1px solid #dde3ea', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  ≡ Filter <span style={{ color: '#94a3b8' }}>✕</span>
                </button>
                <button style={{ padding: '6px 12px', background: '#f8fafc', border: '1px solid #dde3ea', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  ↓↑ Last Updated On
                </button>
              </div>

              {/* Table Section */}
              {loading ? (
                <div className="empty-state">Loading entries...</div>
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
                            checked={entries.length > 0 && selectedEntries.length === entries.length}
                          />
                        </th>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Total Debit</th>
                        <th>ID</th>
                        <th style={{ textAlign: 'right', paddingRight: '16px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.length === 0 ? (
                        <tr>
                          <td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            No journal entries found. Create one to get started!
                          </td>
                        </tr>
                      ) : (
                        paginateItems(entries, __pgPage, __pgSize).map((entry) => {
                          const totalDebit = (entry.accounts || []).reduce((sum, acc) => sum + (parseFloat(acc.debit) || 0), 0);
                          let title = entry.user_remark || entry.company_id || 'Journal Entry';
                          if (entry.accounts && entry.accounts.length > 0) {
                            const partyAccount = entry.accounts.find(a => a.party);
                            if (partyAccount) {
                              title = partyAccount.party;
                            } else {
                              title = entry.accounts[0].account || title;
                            }
                          }
                          
                          return (
                            <tr key={entry.id} onClick={() => navigate(`/journal-entries/${entry.id}`)} style={{ cursor: "pointer" }}>
                              <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  checked={selectedEntries.includes(entry.id)}
                                  onChange={(e) => handleSelectEntry(entry.id, e)}
                                />
                              </td>
                              <td style={{ fontWeight: 600, color: "#1e293b" }}>{title}</td>
                              <td>
                                <span style={{
                                  padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                                  background: entry.status === 'Draft' ? '#e2e8f0' : entry.status === 'Submitted' ? '#bbf7d0' : '#fecaca',
                                  color: entry.status === 'Draft' ? '#475569' : entry.status === 'Submitted' ? '#166534' : '#991b1b',
                                }}>
                                  {entry.status || 'Draft'}
                                </span>
                              </td>
                              <td style={{ color: "#475569" }}>
                                AED {totalDebit.toFixed(2)}
                              </td>
                              <td style={{ color: '#94a3b8' }}>{entry.series || `ACC-JV-${entry.id}`}</td>
                              <td onClick={(e) => e.stopPropagation()} style={{ color: '#94a3b8', cursor: 'pointer', textAlign: 'right', paddingRight: '16px' }}>
                                <PermissionGuard doctype="Journal Entry" action="delete">
                                  <Trash2 size={14} style={{color: '#ef4444'}} onClick={(e) => deleteEntry(e, entry.id)} />
                                </PermissionGuard>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
      <PaginationBar
        totalItems={(entries || []).length}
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

export default ListJournalEntry;
