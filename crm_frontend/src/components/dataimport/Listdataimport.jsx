import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListDataImport = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();

  const [imports, setImports] = useState([]);

  const fetchImports = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.get(`${API_BASE_URL}/data-imports`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setImports(res.data);
    } catch (error) {
      console.error("Error fetching data imports:", error);
    }
  };

  useEffect(() => {
    fetchImports();
  }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Prevent row click
    if (!window.confirm("Are you sure you want to delete this data import?")) return;
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      await axios.delete(`${API_BASE_URL}/data-imports/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchImports(); // Refresh list
    } catch (error) {
      console.error("Error deleting data import:", error);
      alert("Failed to delete data import.");
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Mapping Pending':
        return <span className="badge badge-light-orange">{status}</span>;
      case 'Pending':
        return <span className="badge badge-orange">{status}</span>;
      case 'Partial Success':
        return <span className="badge badge-light-orange">{status}</span>;
      case 'Success':
        return <span className="badge badge-green">{status}</span>;
      case 'Failed':
        return <span className="badge" style={{ backgroundColor: '#fee2e2', color: '#b91c1c' }}>{status}</span>;
      default:
        return <span className="badge" style={{ backgroundColor: '#f3f4f6', color: '#374151' }}>{status || 'Unknown'}</span>;
    }
  };

  return (
    <div className="lead-page" style={{ backgroundColor: 'var(--clp-bg)', minHeight: '100vh', padding: '24px' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        :root, [data-theme="light"], html[data-theme="light"] {
          --clp-bg: #F8FAFC;
          --clp-header-bg: #FFFFFF;
          --clp-card-bg: #FFFFFF;
          --clp-border: #E2E8F0;
          --clp-border-focus: #2563EB;
          --clp-input-bg: #FFFFFF;
          --clp-input-border: #E2E8F0;
          --clp-text-primary: #0F172A;
          --clp-text-secondary: #475569;
          --clp-text-muted: #94A3B8;
          --clp-primary: #2563EB;
          --clp-primary-tint: #EFF6FF;
          --clp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
          --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        [data-theme="dark"], html[data-theme="dark"] {
          --clp-bg: #0B1118;
          --clp-header-bg: #0D141D;
          --clp-card-bg: #111A24;
          --clp-border: #263445;
          --clp-border-focus: #00A878;
          --clp-input-bg: #182330;
          --clp-input-border: #263445;
          --clp-text-primary: #F1F5F9;
          --clp-text-secondary: #94A3B8;
          --clp-text-muted: #64748B;
          --clp-primary: #00A878;
          --clp-primary-tint: rgba(0, 168, 120, 0.14);
          --clp-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
          --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .lead-page {
          font-family: var(--clp-font-family);
        }

        .header-actions {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          margin-bottom: 16px;
          gap: 12px;
        }

        .clp-card {
          background: var(--clp-card-bg);
          border-radius: 12px;
          border: 1px solid var(--clp-border);
          box-shadow: var(--clp-card-shadow);
          overflow: hidden;
        }

        .btn-ghost {
          background: transparent;
          border: 1px solid var(--clp-border);
          color: var(--clp-text-primary);
          padding: 0 14px;
          height: 30px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: background 0.2s;
        }
        
        .btn-ghost:hover {
          background: var(--clp-primary-tint);
        }

        .icon-btn {
          padding: 8px;
          border-radius: 6px;
          border: 1px solid var(--clp-border);
          background: transparent;
          color: var(--clp-text-secondary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .icon-btn:hover {
          background: var(--clp-primary-tint);
        }

        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          position: relative;
          border-radius: 100em;
          background-color: rgba(0, 0, 0, 0.75);
          box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
          display: inline-block;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }
        
        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
        }
        
        .primary-btn-3d .button-inner {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          padding: 0 16px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
          border: 1px solid rgba(255, 255, 255, 0.45);
          overflow: clip;
          clip-path: inset(0 0 0 0 round 100em);
        }
        
        .primary-btn-3d .button-inner span {
          position: relative;
          z-index: 4;
          font-family: "Inter", sans-serif;
          letter-spacing: -0.02em;
          font-weight: 700;
          font-size: 13.5px;
          color: #ffffff;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .filters-row {
          display: flex;
          padding: 16px 24px;
          gap: 12px;
          border-bottom: 1px solid var(--clp-border);
          align-items: center;
        }

        .clp-input {
          padding: 0 12px;
          height: 34px;
          border: 1px solid var(--clp-input-border);
          border-radius: 6px;
          font-size: 13.5px;
          font-family: var(--clp-font-family);
          color: var(--clp-text-primary);
          background-color: var(--clp-input-bg);
          outline: none;
          width: 250px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .clp-input:focus {
          border-color: var(--clp-primary);
          box-shadow: 0 0 0 2px var(--clp-primary-tint);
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
          background-color: var(--clp-bg);
        }

        th {
          padding: 12px 24px;
          font-weight: 600;
          color: var(--clp-text-secondary);
          border-bottom: 1px solid var(--clp-border);
        }

        td {
          padding: 12px 24px;
          border-bottom: 1px solid var(--clp-border);
          color: var(--clp-text-primary);
        }

        tr:hover {
          background-color: var(--clp-primary-tint);
        }

        /* Badges */
        .badge {
          padding: 4px 10px;
          border-radius: 9999px;
          font-size: 12px;
          font-weight: 500;
          display: inline-block;
        }
        
        .badge-orange {
          background-color: #FEF3C7;
          color: #92400E;
        }
        
        .badge-light-orange {
          background-color: #FFFBEB;
          color: #B45309;
        }
        
        .badge-green {
          background-color: var(--clp-primary-tint);
          color: var(--clp-primary);
        }

        .action-icons {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--clp-text-muted);
          justify-content: flex-end;
        }
        
        .action-icons svg {
          cursor: pointer;
        }
        
        .action-icons span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      `}</style>

      <div className="header-actions">
        <button className="btn-ghost">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="8" y1="6" x2="21" y2="6"></line>
            <line x1="8" y1="12" x2="21" y2="12"></line>
            <line x1="8" y1="18" x2="21" y2="18"></line>
            <line x1="3" y1="6" x2="3.01" y2="6"></line>
            <line x1="3" y1="12" x2="3.01" y2="12"></line>
            <line x1="3" y1="18" x2="3.01" y2="18"></line>
          </svg>
          List View
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
        <button className="icon-btn" title="Refresh">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
        </button>
        <button className="icon-btn" title="More Actions">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="19" cy="12" r="1"></circle>
            <circle cx="5" cy="12" r="1"></circle>
          </svg>
        </button>
        <button className="primary-btn-3d" onClick={() => navigate('/data-import/new')}>
          <div className="button-outer">
            <div className="button-inner">
              <span>+ Add Data Import</span>
            </div>
          </div>
        </button>
      </div>

      <div className="clp-card">
        <div className="filters-row">
          <input 
            type="text" 
            className="clp-input" 
            placeholder="ID"
          />
          <input 
            type="text" 
            className="clp-input" 
            placeholder="Reference Document Type" 
          />
          <div className="filter-actions">
            <button className="btn-ghost">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
              </svg>
              Filter
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th className="checkbox-cell">
                  <input type="checkbox" className="checkbox-input" />
                </th>
                <th>ID</th>
                <th>Status</th>
                <th>Document Type</th>
                <th>Import Type</th>
                <th>Import File</th>
                <th>Time Taken</th>
                <th style={{ width: '80px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginateItems(imports, __pgPage, __pgSize).map((item, index) => (
                <tr key={index} className={item.selected ? 'selected-row' : ''} onClick={() => navigate(`/data-import/${item.id}`)} style={{ cursor: 'pointer' }}>
                  <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="checkbox-input" defaultChecked={item.selected} />
                  </td>
                  <td style={{ fontWeight: 500 }}>{item.id}</td>
                  <td>{getStatusBadge(item.status)}</td>
                  <td style={{ color: '#4b5563' }}>{item.document_type}</td>
                  <td style={{ color: '#4b5563' }}>{item.import_type}</td>
                  <td style={{ color: '#6b7280' }}>
                    {item.file_path ? item.file_path.split('/').pop().split('\\').pop() : (item.google_sheets_url ? 'Google Sheets' : 'None')}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.time_taken || '0s'}</span>
                  </td>
                  <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                    <div className="action-icons" style={{ justifyContent: 'center' }}>
                      <span onClick={(e) => handleDelete(e, item.id)} title="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      <PaginationBar
        totalItems={(imports || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
      </div>
    </div>
  );
};

export default ListDataImport;
