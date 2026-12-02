import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListBankAccountSubtype = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [subtypes, setSubtypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubtypes, setSelectedSubtypes] = useState([]);


  useEffect(() => {
    fetchSubtypes();
  }, []);

  const fetchSubtypes = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` })
      };

      const response = await fetch(`${API_BASE_URL}/bank-account-subtypes/`, {
        method: "GET",
        headers: headers
      });

      if (response.ok) {
        const data = await response.json();
        setSubtypes([...data].sort((a, b) => b.id - a.id));
      } else {
        setError("Failed to fetch bank account subtypes from server.");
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
      setSelectedSubtypes(subtypes.map((o) => o.id));
    } else {
      setSelectedSubtypes([]);
    }
  };

  const handleSelectSubtype = (subtypeId, e) => {
    e.stopPropagation();
    setSelectedSubtypes((prev) =>
      prev.includes(subtypeId)
        ? prev.filter((id) => id !== subtypeId)
        : [...prev, subtypeId]
    );
  };

  const deleteSubtype = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this bank account subtype?")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/bank-account-subtypes/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` })
        }
      });

      if (response.ok || response.status === 204) {
        setSubtypes(subtypes.filter(subtype => subtype.id !== id));
      } else {
        alert("Failed to delete the bank account subtype");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedSubtypes.length} selected subtypes?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const deletePromises = selectedSubtypes.map(id => 
        fetch(`${API_BASE_URL}/bank-account-subtypes/${id}`, {
          method: 'DELETE',
          headers: {
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        })
      );
      await Promise.all(deletePromises);
      setSubtypes(subtypes.filter(subtype => !selectedSubtypes.includes(subtype.id)));
      setSelectedSubtypes([]);
    } catch (err) {
      console.error(err);
      alert("Error deleting selected subtypes");
    }
  };

  const listCss = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    .list-container {
      background: #f8fafc;
      min-height: 100vh;
      font-family: 'DM Sans', sans-serif;
      color: #0f172a;
      padding: 24px 32px;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .page-title {
      font-family: 'Sora', sans-serif;
      font-size: 24px;
      font-weight: 700;
      color: #0f172a;
    }

    .btn-primary {
      background: #2563eb;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-family: 'Sora', sans-serif;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.1);
    }
    .btn-primary:hover {
      background: #1d4ed8;
      transform: translateY(-1px);
      box-shadow: 0 6px 8px -1px rgba(37, 99, 235, 0.2);
    }

    .btn-danger {
      background: #ef4444;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-family: 'Sora', sans-serif;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.1);
      margin-right: 12px;
    }
    .btn-danger:hover {
      background: #dc2626;
      transform: translateY(-1px);
    }

    .table-container {
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
      overflow: hidden;
    }

    .custom-table {
      width: 100%;
      border-collapse: collapse;
    }

    .custom-table th {
      background: #f1f5f9;
      color: #475569;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 16px 24px;
      text-align: left;
      border-bottom: 1px solid #e2e8f0;
    }

    .custom-table td {
      padding: 16px 24px;
      color: #334155;
      font-size: 14px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: middle;
    }

    .custom-table tbody tr {
      transition: background-color 0.15s ease;
      cursor: pointer;
    }

    .custom-table tbody tr:hover {
      background-color: #f8fafc;
    }

    .custom-table tbody tr:last-child td {
      border-bottom: none;
    }

    .checkbox-cell {
      width: 48px;
      padding-right: 0 !important;
    }

    .custom-checkbox {
      width: 18px;
      height: 18px;
      border-radius: 4px;
      border: 2px solid #cbd5e1;
      cursor: pointer;
      accent-color: #2563eb;
    }

    .action-btn {
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 6px;
      border-radius: 6px;
      transition: all 0.2s ease;
    }
    .action-btn:hover {
      background: #f1f5f9;
      color: #ef4444;
    }

    .loading-state, .error-state, .empty-state {
      padding: 48px;
      text-align: center;
      color: #64748b;
      font-size: 15px;
    }

    .error-state {
      color: #ef4444;
    }
  `;

  return (
    <div className="list-container">
      <style>{listCss}</style>
      
      <div className="page-header">
        <h1 className="page-title">{pluralize(getDoctypeAlias('Bank Account Subtype'))}</h1>
        <div>
          {selectedSubtypes.length > 0 && (
            <button className="btn-danger" onClick={handleDeleteSelected}>
              Delete Selected ({selectedSubtypes.length})
            </button>
          )}
          <button className="btn-primary" onClick={() => navigate('/bank-account-subtypes/new')}>
            + New Subtype
          </button>
        </div>
      </div>

      <div className="table-container">
        {loading ? (
          <div className="loading-state">Loading bank account subtypes...</div>
        ) : error ? (
          <div className="error-state">{error}</div>
        ) : subtypes.length === 0 ? (
          <div className="empty-state">No bank account subtypes found. Create one to get started.</div>
        ) : (
          <>
<table className="custom-table">
            <thead>
              <tr>
                <th className="checkbox-cell">
                  <input 
                    type="checkbox" 
                    className="custom-checkbox"
                    checked={selectedSubtypes.length === subtypes.length && subtypes.length > 0}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>ID</th>
                <th>Account Subtype</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginateItems(subtypes, __pgPage, __pgSize).map((subtype) => (
                <tr key={subtype.id} onClick={() => navigate(`/bank-account-subtypes/${subtype.id}`)}>
                  <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                    <input 
                      type="checkbox" 
                      className="custom-checkbox"
                      checked={selectedSubtypes.includes(subtype.id)}
                      onChange={(e) => handleSelectSubtype(subtype.id, e)}
                    />
                  </td>
                  <td style={{ fontWeight: 500, color: '#2563eb' }}>{subtype.id}</td>
                  <td style={{ fontWeight: 500 }}>{subtype.account_subtype}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="action-btn"
                      onClick={(e) => deleteSubtype(e, subtype.id)}
                      title="Delete Subtype"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
      <PaginationBar
        totalItems={(subtypes || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
        )}
      </div>
    </div>
  );
};

export default ListBankAccountSubtype;

