import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, MessageSquare, Heart } from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListJournalEntryTemplate = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [companiesMap, setCompaniesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEntries, setSelectedEntries] = useState([]);

  useEffect(() => {
    fetchEntries();
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`${API_BASE_URL}/companies`, { method: "GET", headers });
      if (res.ok) {
        const data = await res.json();
        const compMap = {};
        data.forEach(c => compMap[c.id] = c.company_name);
        setCompaniesMap(compMap);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEntries = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };

      const response = await fetch(`${API_BASE_URL}/journal-entry-templates/`, {
        method: "GET",
        headers: headers
      });

      if (response.ok) {
        const data = await response.json();
        setEntries([...data].sort((a, b) => b.id - a.id));
      } else {
        setError("Failed to fetch journal entry templates from server.");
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
    if (!window.confirm("Are you sure you want to delete this template?")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/journal-entry-templates/${id}`, {
        method: 'DELETE',
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok || response.status === 204) {
        setEntries(entries.filter(entry => entry.id !== id));
      } else {
        alert("Failed to delete the template");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedEntries.length} selected templates?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      const deletePromises = selectedEntries.map(id =>
        fetch(`${API_BASE_URL}/journal-entry-templates/${id}`, {
          method: 'DELETE',
          headers: {
            "Authorization": `Bearer ${token}`
          }
        })
      );

      const responses = await Promise.all(deletePromises);
      const failed = responses.filter(r => !r.ok && r.status !== 204);
      if (failed.length > 0) {
        alert(`Failed to delete ${failed.length} templates.`);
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
      background: #0f172a;
      color: #fff;
      padding: 8px 16px;
      border-radius: 6px;
      border: none;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: background 0.2s;
    }
    .btn-primary:hover { background: #1e293b; }

    .table-card {
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      border: 1px solid #e2e8f0;
      padding: 24px;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
    }
    .data-table th {
      text-align: left;
      padding: 12px 16px;
      background: #f1f5f9;
      color: #64748b;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      border-bottom: 1px solid #e2e8f0;
    }
    .data-table td {
      padding: 16px;
      border-bottom: 1px solid #f1f5f9;
      color: #1e293b;
      font-size: 14px;
      font-weight: 500;
    }
    .data-table tr:hover { background: #f8fafc; }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      background: #f1f5f9;
      color: #475569;
    }
    .status-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #64748b;
    }
  `;

  return (
    <>
      <style>{listCss}</style>
      <div className="app-container">
        <div className="main-content">
          <div className="list-container">
            <div className="page-header">
              <h1 className="page-title">{pluralize(getDoctypeAlias('Journal Entry Template'))}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {selectedEntries.length > 0 && (
                  <button
                    onClick={handleDeleteSelected}
                    style={{ background: '#fee2e2', color: '#ef4444', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Trash2 size={16} />
                    Delete ({selectedEntries.length})
                  </button>
                )}
                <button style={{ padding: '6px 10px', background: 'white', color: '#111827', border: '1px solid #dde3ea', borderRadius: '4px', fontWeight: '500' }}>
                  List View
                </button>
                <button style={{ padding: '6px 10px', background: 'white', border: '1px solid #dde3ea', borderRadius: '4px' }}>↻</button>
                <button style={{ padding: '6px 10px', background: 'white', border: '1px solid #dde3ea', borderRadius: '4px' }}>...</button>
                <button
                  className="btn-primary"
                  onClick={() => navigate("/journal-entry-templates/new")}
                >
                  + Add Journal Entry Template
                </button>
              </div>
            </div>

            <div className="table-card">
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
                <input type="text" placeholder="ID" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '120px' }} />
                <input type="text" placeholder="Template Title" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '150px' }} />
                <input type="text" placeholder="Company" style={{ padding: '6px 10px', border: '1px solid #dde3ea', borderRadius: '4px', width: '150px' }} />

                <div style={{ flex: 1 }}></div>

                <button style={{ padding: '6px 12px', background: '#f8fafc', border: '1px solid #dde3ea', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>
                  Filter <span style={{ color: '#94a3b8' }}>✕</span>
                </button>
                <button style={{ padding: '6px 12px', background: '#f8fafc', border: '1px solid #dde3ea', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M7 11V7a5 5 0 0 1 10 0v4"></path><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect></svg>
                  Last Updated On
                </button>
              </div>

              {loading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading templates...</div>
              ) : error ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>{error}</div>
              ) : (
                <>
<div style={{ overflowX: "auto" }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 40, paddingLeft: 16 }}>
                          <input
                            type="checkbox"
                            onChange={handleSelectAll}
                            checked={entries.length > 0 && selectedEntries.length === entries.length}
                          />
                        </th>
                        <th>Template Title</th>
                        <th>Journal Entry Type</th>
                        <th>Company</th>
                        <th>ID</th>
                        <th style={{ textAlign: 'right', paddingRight: '16px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.length === 0 ? (
                        <tr>
                          <td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            No templates found. Create one to get started!
                          </td>
                        </tr>
                      ) : (
                        paginateItems(entries, __pgPage, __pgSize).map((entry) => (
                          <tr key={entry.id} onClick={() => navigate(`/journal-entry-templates/${entry.id}`)} style={{ cursor: "pointer" }}>
                            <td style={{ paddingLeft: 16 }}>
                              <input
                                type="checkbox"
                                checked={selectedEntries.includes(entry.id)}
                                onChange={(e) => handleSelectEntry(entry.id, e)}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </td>
                            <td style={{ fontWeight: 600 }}>{entry.template_title}</td>
                            <td>
                              <span className="status-badge">
                                <span className="status-dot"></span>
                                {entry.entry_type}
                              </span>
                            </td>
                            <td style={{ color: '#475569' }}>{companiesMap[entry.company_id] || entry.company_id}</td>
                            <td style={{ color: '#475569' }}>{entry.template_title}</td>
                            <td style={{ textAlign: 'right', color: '#94a3b8', fontSize: '13px', paddingRight: '16px' }}>
                              <button
                                onClick={(e) => deleteEntry(e, entry.id)}
                                style={{
                                  background: "none", border: "none", color: "#ef4444", cursor: "pointer", padding: "4px", marginLeft: "12px",
                                  opacity: selectedEntries.includes(entry.id) ? 1 : 0.4
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))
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

export default ListJournalEntryTemplate;
