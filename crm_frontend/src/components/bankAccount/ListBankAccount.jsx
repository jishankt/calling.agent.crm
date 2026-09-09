import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const ListBankAccount = () => {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAccounts, setSelectedAccounts] = useState([]);


  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` })
      };

      const response = await fetch(`${API_BASE_URL}/bank-accounts/`, {
        method: "GET",
        headers: headers
      });

      if (response.ok) {
        const data = await response.json();
        setAccounts([...data].sort((a, b) => b.id - a.id));
      } else {
        setError("Failed to fetch bank accounts from server.");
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
      setSelectedAccounts(accounts.map((o) => o.id));
    } else {
      setSelectedAccounts([]);
    }
  };

  const handleSelectAccount = (accountId, e) => {
    e.stopPropagation();
    setSelectedAccounts((prev) =>
      prev.includes(accountId)
        ? prev.filter((id) => id !== accountId)
        : [...prev, accountId]
    );
  };

  const deleteAccount = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this bank account?")) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/bank-accounts/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` })
        }
      });

      if (response.ok || response.status === 204) {
        setAccounts(accounts.filter(account => account.id !== id));
      } else {
        alert("Failed to delete the bank account");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedAccounts.length} selected accounts?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const deletePromises = selectedAccounts.map(id => 
        fetch(`${API_BASE_URL}/bank-accounts/${id}`, {
          method: 'DELETE',
          headers: {
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        })
      );
      await Promise.all(deletePromises);
      setAccounts(accounts.filter(account => !selectedAccounts.includes(account.id)));
      setSelectedAccounts([]);
    } catch (err) {
      console.error(err);
      alert("Error deleting selected bank accounts");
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
    .status-disabled { background: #fee2e2; color: #991b1b; }
    .status-active { background: #dcfce7; color: #166534; }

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
                <h1 className="page-title">{pluralize(getDoctypeAlias('Bank Account'))}</h1>
                <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                  Manage and view all your company bank accounts.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                {selectedAccounts.length > 0 && (
                  <button
                    className="btn-primary"
                    style={{ background: '#ef4444' }}
                    onClick={handleDeleteSelected}
                  >
                    Delete Selected ({selectedAccounts.length})
                  </button>
                )}
                <button
                  className="btn-primary"
                  onClick={() => navigate("/bank-accounts/new")}
                >
                  + Create New {getDoctypeAlias('Bank Account')}
                </button>
              </div>
            </div>

            {/* Table Section */}
            <div className="table-card">
              {loading ? (
                <div className="empty-state">Loading bank accounts...</div>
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
                            checked={accounts.length > 0 && selectedAccounts.length === accounts.length}
                          />
                        </th>
                        <th>ID</th>
                        <th>Account Name</th>
                        <th>Company Account</th>
                        <th>Bank</th>
                        <th>Account Type</th>
                        <th>Status</th>
                        <th style={{ textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {accounts.length === 0 ? (
                        <tr>
                          <td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            No bank accounts found. Create one to get started!
                          </td>
                        </tr>
                      ) : (
                        accounts.map((account) => (
                          <tr key={account.id} onClick={() => navigate(`/bank-accounts/${account.id}`)}>
                            <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                              <input 
                                type="checkbox"
                                checked={selectedAccounts.includes(account.id)}
                                onChange={(e) => handleSelectAccount(account.id, e)}
                              />
                            </td>
                            <td style={{ color: '#2563eb', fontWeight: 600 }}>{account.id}</td>
                            <td>{account.account_name}</td>
                            <td>{account.company_account}</td>
                            <td>{account.bank}</td>
                            <td>{account.account_type || "-"}</td>
                            <td>
                              <span className={`status-badge ${account.disabled ? 'status-disabled' : 'status-active'}`}>
                                {account.disabled ? "Disabled" : "Active"}
                              </span>
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <button 
                                onClick={(e) => deleteAccount(e, account.id)}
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
              )}
            </div>
      </div>
    </>
  );
};

export default ListBankAccount;
