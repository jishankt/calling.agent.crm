import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListBankAccountType = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [accountTypes, setAccountTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTypes, setSelectedTypes] = useState([]);


  useEffect(() => {
    fetchAccountTypes();
  }, []);

  const fetchAccountTypes = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` })
      };

      const response = await fetch(`${API_BASE_URL}/bank-account-types/`, {
        method: "GET",
        headers: headers
      });

      if (response.ok) {
        const data = await response.json();
        setAccountTypes([...data].sort((a, b) => b.id - a.id));
      } else {
        setError("Failed to fetch bank account types from server.");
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
      setSelectedTypes(accountTypes.map((o) => o.id));
    } else {
      setSelectedTypes([]);
    }
  };

  const handleSelectType = (typeId, e) => {
    e.stopPropagation();
    setSelectedTypes((prev) =>
      prev.includes(typeId)
        ? prev.filter((id) => id !== typeId)
        : [...prev, typeId]
    );
  };

  const deleteType = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this account type?")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/bank-account-types/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` })
        }
      });

      if (response.ok || response.status === 204) {
        setAccountTypes(accountTypes.filter(type => type.id !== id));
      } else {
        alert("Failed to delete the bank account type");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedTypes.length} selected types?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const deletePromises = selectedTypes.map(id => 
        fetch(`${API_BASE_URL}/bank-account-types/${id}`, {
          method: 'DELETE',
          headers: {
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        })
      );
      await Promise.all(deletePromises);
      setAccountTypes(accountTypes.filter(type => !selectedTypes.includes(type.id)));
      setSelectedTypes([]);
    } catch (err) {
      console.error(err);
      alert("Error deleting selected account types");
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

    .table-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.025);
      border: 1px solid #e2e8f0;
      overflow: hidden;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 14px;
    }

    .data-table th {
      background: #f8fafc;
      padding: 16px 20px;
      font-family: 'Sora', sans-serif;
      font-size: 12px;
      font-weight: 600;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #e2e8f0;
    }

    .data-table td {
      padding: 16px 20px;
      border-bottom: 1px solid #e2e8f0;
      color: #334155;
      font-weight: 500;
      vertical-align: middle;
      cursor: pointer;
    }

    .data-table tr:last-child td {
      border-bottom: none;
    }
    
    .checkbox-cell {
      width: 48px;
      text-align: center;
    }
    
    .checkbox-cell input {
      width: 16px;
      height: 16px;
      cursor: pointer;
    }

    .data-table tr:hover { background: #f8fafc; }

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
                <h1 className="page-title">{pluralize(getDoctypeAlias('Bank Account Type'))}</h1>
                <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                  Manage and view all bank account types.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                {selectedTypes.length > 0 && (
                  <button
                    className="btn-primary"
                    style={{ background: '#ef4444' }}
                    onClick={handleDeleteSelected}
                  >
                    Delete Selected ({selectedTypes.length})
                  </button>
                )}
                <button
                  className="btn-primary"
                  onClick={() => navigate("/bank-account-types/new")}
                >
                  + Create New {getDoctypeAlias('Account Type')}
                </button>
              </div>
            </div>

            {/* Table Section */}
            <div className="table-card">
              {loading ? (
                <div className="empty-state">Loading bank account types...</div>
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
                            checked={accountTypes.length > 0 && selectedTypes.length === accountTypes.length}
                          />
                        </th>
                        <th>ID</th>
                        <th>Account Type</th>
                        <th style={{ textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {accountTypes.length === 0 ? (
                        <tr>
                          <td colSpan="4" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            No bank account types found. Create one to get started!
                          </td>
                        </tr>
                      ) : (
                        paginateItems(accountTypes, __pgPage, __pgSize).map((type) => (
                          <tr key={type.id} onClick={() => navigate(`/bank-account-types/${type.id}`)}>
                            <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                              <input 
                                type="checkbox"
                                checked={selectedTypes.includes(type.id)}
                                onChange={(e) => handleSelectType(type.id, e)}
                              />
                            </td>
                            <td style={{ color: '#2563eb', fontWeight: 600 }}>{type.id}</td>
                            <td>{type.account_type}</td>
                            <td style={{ textAlign: "center" }}>
                              <button 
                                onClick={(e) => deleteType(e, type.id)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: '#ef4444',
                                  cursor: 'pointer',
                                  padding: '4px',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                                title="Delete"
                              >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6"></polyline>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
      <PaginationBar
        totalItems={(accountTypes || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
              )}
            </div>
      </div>
    </>
  );
};

export default ListBankAccountType;
