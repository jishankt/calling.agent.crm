import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';

const ListModules = () => {
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModules = async () => {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      try {
        const res = await fetch(`${API_BASE_URL}/modules/`, { headers });
        if (res.ok) {
          const data = await res.json();
          setModules(data || []);
        } else {
          console.error("Failed to fetch modules");
        }
      } catch (err) {
        console.error("Error fetching modules", err);
      } finally {
        setLoading(false);
      }
    };
    fetchModules();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this module?")) return;
    
    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    
    try {
      const res = await fetch(`${API_BASE_URL}/modules/${id}`, {
        method: 'DELETE',
        headers
      });
      
      if (res.ok) {
        setModules(modules.filter(mod => mod.id !== id));
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.detail || "Failed to delete module");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting module");
    }
  };

  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    .lm-container {
      background: #f4f5fa;
      min-height: 100vh;
      font-family: 'DM Sans', sans-serif;
      padding: 32px 40px;
    }
    .lm-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    .lm-title {
      font-family: 'Sora', sans-serif; 
      font-size: 24px; 
      font-weight: 700; 
      color: #0f172a;
    }
    .lm-btn {
      background: #099268;
      color: #ffffff;
      height: 40px;
      padding: 0 20px;
      border-radius: 7px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      display: inline-flex;
      align-items: center;
      transition: background 0.2s;
      font-family: 'DM Sans', sans-serif;
    }
    .lm-btn:hover {
      background: #087f5b;
    }
    .lm-card {
      background: #ffffff; 
      border: 1px solid #e9ecf2; 
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(15,14,30,0.03);
      overflow: hidden;
    }
    .lm-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .lm-table th {
      background: #f8fafc;
      padding: 16px 24px;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      border-bottom: 1px solid #e2e8f0;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .lm-table td {
      padding: 16px 24px;
      font-size: 14px;
      color: #1e293b;
      border-bottom: 1px solid #e2e8f0;
    }
    .lm-table tr:last-child td {
      border-bottom: none;
    }
    .lm-table tr:hover td {
      background-color: #f8fafc;
    }
    .lm-empty {
      padding: 32px;
      text-align: center;
      color: #64748b;
      font-size: 15px;
    }
    .lm-badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 600;
      background: #e0e7ff;
      color: #4338ca;
    }
    .lm-delete-btn {
      background: transparent;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 8px;
      border-radius: 6px;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .lm-delete-btn:hover {
      background: #fee2e2;
      color: #ef4444;
    }
  `;

  return (
    <>
      <style>{styles}</style>
      <div className="lm-container">
        <div className="lm-header">
          <div>
            <h1 className="lm-title">Modules</h1>
            <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>
              Manage system modules and their settings.
            </p>
          </div>
          <button className="lm-btn" onClick={() => navigate('/create-module')}>
            + Create {getDoctypeAlias('Module')}
          </button>
        </div>

        <div className="lm-card">
          {loading ? (
            <div className="lm-empty">Loading modules...</div>
          ) : modules.length === 0 ? (
            <div className="lm-empty">No modules found. Create one to get started!</div>
          ) : (
            <table className="lm-table">
              <thead>
                <tr>
                  <th>Label</th>
                  <th>Name</th>
                  <th>Doctypes</th>
                  <th>Type</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {modules.map(mod => (
                  <tr 
                    key={mod.id} 
                    onClick={() => navigate(`/modules/${mod.id}`)}
                    style={{ cursor: 'pointer' }}
                    className="lm-row-hover"
                  >
                    <td style={{ fontWeight: 500 }}>{mod.label}</td>
                    <td style={{ color: '#64748b' }}>{mod.name}</td>
                    <td>
                      {mod.doctypes && mod.doctypes.length > 0 ? (
                        <span style={{ fontWeight: 600, color: '#475569' }}>
                          {mod.doctypes.length} {mod.doctypes.length === 1 ? 'doctype' : 'doctypes'}
                        </span>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>0 doctypes</span>
                      )}
                    </td>
                    <td>
                      {mod.is_system ? (
                        <span className="lm-badge lm-badge-system">System</span>
                      ) : (
                        <span className="lm-badge lm-badge-custom">Custom</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {!mod.is_system && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(mod.id, mod.name);
                          }}
                          className="lm-delete-btn"
                          title="Delete Custom Module"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                          </svg>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
};

export default ListModules;
