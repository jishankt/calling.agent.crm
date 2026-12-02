import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListEmailDomain = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [domains, setDomains] = useState([]);
  
  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this email domain?')) {
      try {
        await axios.delete(`${API_BASE_URL}/email-domains/${id}`);
        setDomains(domains.filter(domain => (domain.id || domain.domain_name) !== id));
      } catch (error) {
        console.error("Error deleting domain:", error);
        alert(error.response?.data?.detail || "Failed to delete domain");
      }
    }
  };

  useEffect(() => {
    const fetchDomains = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/email-domains/`);
        setDomains(response.data);
      } catch (error) {
        console.error("Error fetching email domains:", error);
      }
    };
    fetchDomains();
  }, []);

  return (
    <div className="email-domain-list-wrapper">
      <style>{`
        .email-domain-list-wrapper {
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
          color: #374151;
        }

        .btn-blue {
          background-color: #3b82f6;
          color: #ffffff;
          border-color: #3b82f6;
        }
        
        .btn-blue:hover {
          background-color: #2563eb;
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
          width: 200px;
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
          background-color: #e5e7eb;
        }

        th {
          padding: 10px 16px;
          font-weight: 600;
          color: #4b5563;
          border-bottom: 1px solid #d1d5db;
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
        
        .checkbox-cell input[type="checkbox"] {
          width: 14px;
          height: 14px;
          border-radius: 3px;
          border: 1px solid #d1d5db;
        }

        .text-right {
          text-align: right;
        }

        .text-muted {
          color: #6b7280;
        }

        .icon-group {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          color: #6b7280;
        }

        .pagination {
          display: flex;
          padding: 16px;
          gap: 4px;
        }

        .page-size-btn {
          padding: 6px 12px;
          border: 1px solid #d1d5db;
          background: #ffffff;
          font-size: 13px;
          color: #374151;
          cursor: pointer;
        }

        .page-size-btn:first-child {
          border-top-left-radius: 4px;
          border-bottom-left-radius: 4px;
          background: #f3f4f6;
        }

        .page-size-btn:last-child {
          border-top-right-radius: 4px;
          border-bottom-right-radius: 4px;
        }

        .page-size-btn:hover {
          background: #f9fafb;
        }
      `}</style>

      <div className="header-actions">
        <button className="btn btn-blue">
          <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          List View
        </button>
        <button className="btn">
          <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        </button>
        <button className="btn">...</button>
        <button className="btn btn-primary" onClick={() => navigate('/email-domain/new')}>
          + Add Email Domain
        </button>
      </div>

      <div className="card">
        <div className="filters-row">
          <input type="text" className="filter-input" placeholder="ID" />
          <div className="filter-actions">
            <button className="btn">
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '4px'}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
              Filter
              <span style={{marginLeft: '8px', borderLeft: '1px solid #d1d5db', paddingLeft: '8px', cursor: 'pointer'}}>×</span>
            </button>
            <button className="btn">
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '4px'}}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" /></svg>
              Last Updated On
            </button>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th className="checkbox-cell">
                <input type="checkbox" />
              </th>
              <th>ID</th>
              <th>Incoming Server</th>
              <th>Outgoing Server</th>
              <th style={{ textAlign: 'center' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {paginateItems(domains, __pgPage, __pgSize).map((domain, idx) => (
              <tr key={idx} onClick={() => navigate(`/email-domain/${domain.id || domain.domain_name}`)} style={{cursor: 'pointer'}}>
                <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" />
                </td>
                <td style={{fontWeight: '500'}}>{domain.id || domain.domain_name}</td>
                <td className="text-muted">{domain.incoming_server}</td>
                <td className="text-muted">{domain.outgoing_server}</td>
                <td style={{ textAlign: 'center' }}>
                  <button 
                    onClick={(e) => handleDelete(e, domain.id || domain.domain_name)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}
                    title="Delete"
                  >
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
            {domains.length === 0 && (
              <tr>
                <td colSpan="5" style={{textAlign: 'center', padding: '32px', color: '#6b7280'}}>
                  No Email Domains found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      <PaginationBar
        totalItems={(domains || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
        
        {/* Fill empty space to match the tall card in screenshot */}
        <div style={{height: '400px'}}></div>

      </div>
      
      <div className="pagination">
        <button className="page-size-btn">20</button>
        <button className="page-size-btn">100</button>
        <button className="page-size-btn">500</button>
        <button className="page-size-btn">2500</button>
      </div>
    </div>
  );
};

export default ListEmailDomain;
