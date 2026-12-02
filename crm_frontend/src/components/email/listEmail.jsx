import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListEmail = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEmails();
  }, []);

  const fetchEmails = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/email-accounts/`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!res.ok) {
        throw new Error('Failed to fetch email accounts');
      }
      const data = await res.json();
      setEmails(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="email-list-wrapper">
      <style>{`
        .email-list-wrapper {
          padding: 24px;
          background-color: #f3f4f6;
          min-height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }

        .header-actions {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          margin-bottom: 16px;
          gap: 12px;
        }

        .btn {
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          border: 1px solid #d1d5db;
          background: #ffffff;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .btn-primary {
          background-color: #111827;
          color: #ffffff;
          border-color: #111827;
        }
        
        .btn-primary:hover {
          background-color: #374151;
        }

        .card {
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }

        .filters-row {
          display: flex;
          padding: 16px;
          gap: 12px;
          border-bottom: 1px solid #e5e7eb;
        }

        .filter-input {
          padding: 6px 12px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          font-size: 13px;
          width: 150px;
        }

        .filter-actions {
          margin-left: auto;
          display: flex;
          gap: 8px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 13px;
        }

        thead {
          background-color: #f3f4f6;
        }

        th {
          padding: 10px 16px;
          font-weight: 600;
          color: #374151;
          border-bottom: 1px solid #e5e7eb;
        }

        td {
          padding: 12px 16px;
          border-bottom: 1px solid #e5e7eb;
          color: #111827;
        }

        tr:hover {
          background-color: #f9fafb;
        }

        .checkbox-cell {
          width: 40px;
        }

        .status-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 12px;
          background-color: #f3f4f6;
          color: #374151;
          font-size: 12px;
        }

        .status-badge.primary {
          background-color: #e0f2fe;
          color: #0369a1;
        }

        .text-muted {
          color: #6b7280;
        }
        
        .pagination-footer {
          padding: 16px;
          display: flex;
          gap: 4px;
        }
        
        .page-btn {
          padding: 4px 12px;
          border: 1px solid #d1d5db;
          background: #ffffff;
          border-radius: 4px;
          font-size: 13px;
          cursor: pointer;
        }
      `}</style>

      <div className="header-actions">
        <button className="btn">List View</button>
        <button className="btn" onClick={fetchEmails}>↻</button>
        <button className="btn">•••</button>
        <button className="btn btn-primary" onClick={() => navigate('/email-accounts/new')}>
          + Add Email Account
        </button>
      </div>

      <div className="card">
        <div className="filters-row">
          <input type="text" className="filter-input" placeholder="ID" />
          <input type="text" className="filter-input" placeholder="Domain" />
          <input type="text" className="filter-input" placeholder="Append To" />
          
          <div className="filter-actions">
            <button className="btn">≡ Filter ✕</button>
            <button className="btn">↓ Last Updated On</button>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '24px', textAlign: 'center' }}>Loading...</div>
        ) : error ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'red' }}>{error}</div>
        ) : (
          <>
<div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th className="checkbox-cell"><input type="checkbox" /></th>
                  <th>ID</th>
                  <th>Status</th>
                  <th>Email Address</th>
                  <th>Domain</th>
                  <th style={{ textAlign: 'right' }}><span className="text-muted">{emails.length} of {emails.length}</span> ♡</th>
                </tr>
              </thead>
              <tbody>
                {emails.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px' }}>No email accounts found</td>
                  </tr>
                ) : (
                  paginateItems(emails, __pgPage, __pgSize).map((email) => (
                    <tr 
                      key={email.id} 
                      onClick={() => navigate(`/email-accounts/${email.id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}><input type="checkbox" /></td>
                      <td style={{ fontWeight: 500 }}>{email.email_account_name || 'New Account'}</td>
                      <td>
                        <span className={`status-badge ${email.enable_outgoing ? 'primary' : ''}`}>
                          {email.enable_outgoing ? 'Default Sending' : 'Inbox'}
                        </span>
                      </td>
                      <td>{email.email_address}</td>
                      <td>{email.domain}</td>
                      <td style={{ textAlign: 'right' }} className="text-muted">
                        1 d &nbsp; 💬 0 &nbsp; ♡
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
      <PaginationBar
        totalItems={(emails || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
        )}

        <div className="pagination-footer">
          <button className="page-btn">20</button>
          <button className="page-btn">100</button>
          <button className="page-btn">500</button>
        </div>
      </div>
    </div>
  );
};

export default ListEmail;
