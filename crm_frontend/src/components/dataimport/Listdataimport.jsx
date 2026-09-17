import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';

const ListDataImport = () => {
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
    <div className="data-import-list-wrapper">
      <style>{`
        .data-import-list-wrapper {
          padding: 24px;
          background-color: #eaedf2; /* Matches the screenshot background */
          min-height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }

        .header-actions {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          margin-bottom: 16px;
          gap: 8px;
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

        .btn-dark {
          background-color: #0f172a;
          color: #ffffff;
          border-color: #0f172a;
          font-weight: 600;
        }
        
        .btn-dark:hover {
          background-color: #1e293b;
        }
        
        .icon-btn {
          padding: 6px;
          border-radius: 4px;
          border: 1px solid #d1d5db;
          background: #ffffff;
          color: #4b5563;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card {
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          border: 1px solid #e5e7eb;
        }

        .filters-row {
          display: flex;
          padding: 16px;
          gap: 12px;
          border-bottom: 1px solid #e5e7eb;
          align-items: center;
        }

        .filter-input {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 13px;
          width: 250px;
          outline: none;
        }

        .filter-actions {
          margin-left: auto;
          display: flex;
          gap: 8px;
        }

        .filter-btn {
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          border: 1px solid #d1d5db;
          background: #ffffff;
          display: flex;
          align-items: center;
          gap: 6px;
          color: #4b5563;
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
        
        tr.selected-row {
          background-color: #e0f2fe; /* Light blue highlight for selected row */
        }
        
        tr.selected-row:hover {
          background-color: #bae6fd;
        }

        .checkbox-cell {
          width: 40px;
          text-align: center;
        }

        .checkbox-input {
          width: 14px;
          height: 14px;
          border-radius: 3px;
          border: 1px solid #d1d5db;
          cursor: pointer;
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
          background-color: #ffedd5;
          color: #ea580c;
        }
        
        .badge-light-orange {
          background-color: #fff7ed;
          color: #c2410c;
        }
        
        .badge-green {
          background-color: #dcfce7;
          color: #16a34a;
        }

        .action-icons {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #6b7280;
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
        <button className="btn btn-blue">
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
        <button className="btn btn-dark" onClick={() => navigate('/data-import/new')}>
          + Add Data Import
        </button>
      </div>

      <div className="card">
        <div className="filters-row">
          <input 
            type="text" 
            className="filter-input" 
            placeholder="ID"
          />
          <div className="filter-actions">
            <button className="filter-btn">
              = Filter <span style={{ marginLeft: '4px', color: '#9ca3af' }}>x</span>
            </button>
            <button className="filter-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <polyline points="19 12 12 19 5 12"></polyline>
              </svg>
              Last Updated On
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
              {imports.map((item, index) => (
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
      </div>
    </div>
  );
};

export default ListDataImport;
