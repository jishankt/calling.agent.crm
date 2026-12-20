import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, CheckCircle2, XCircle, Trash2, Loader2 } from 'lucide-react';
import '../../styles/clp-theme.css';

import { API_BASE_URL } from '../../config';
import useGlobalPageSize, { paginateItems } from '../../hooks/useGlobalPageSize';
import PaginationBar from '../../components/common/PaginationBar';
import PermissionGuard from '../PermissionGuard';

const listCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap');

  .pfl-app-container {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 72px);
    background: #0b0e17;
    color: #f8fafc;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }
  .pfl-main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #0b0e17;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
    height: 100%;
    box-sizing: border-box;
  }
  [data-theme="light"] .pfl-app-container,
  [data-theme="light"] .pfl-main-content {
    background: #f4f5fa;
    color: #0f172a;
  }

  .pfl-page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-wrap: wrap;
    gap: 12px;
  }
  .pfl-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .pfl-page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    margin: 0;
  }
  .pfl-page-subtitle {
    font-size: 13px;
    color: #94a3b8;
    font-weight: 500;
  }
  [data-theme="light"] .pfl-page-title { color: #0f172a; }
  [data-theme="light"] .pfl-page-subtitle { color: #64748b; }

  .pfl-filter-bar {
    background: #151d27;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    flex-wrap: wrap;
  }
  [data-theme="light"] .pfl-filter-bar {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }
  .pfl-filter-input {
    height: 36px;
    border: 1px solid #263044;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    background: #0b0e17;
    color: #f8fafc;
    outline: none;
    padding: 0 12px;
    font-family: 'Inter', sans-serif;
    min-width: 240px;
    flex: 1 1 260px;
    max-width: 380px;
  }
  [data-theme="light"] .pfl-filter-input {
    background: #ffffff;
    color: #0f172a;
    border-color: #cbd5e1;
  }
  .pfl-filter-input::placeholder { color: #64748b; }

  .pfl-tabs-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .pfl-tab-btn {
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid #263044;
    background: #131827;
    color: #94a3b8;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    font-family: 'Inter', sans-serif;
  }
  .pfl-tab-btn.active {
    border-color: #2563eb;
    background: rgba(37, 99, 235, 0.14);
    color: #60a5fa;
  }
  [data-theme="light"] .pfl-tab-btn {
    border-color: #e2e8f0;
    background: #ffffff;
    color: #475569;
  }
  [data-theme="light"] .pfl-tab-btn.active {
    border-color: #2563eb;
    background: #eff6ff;
    color: #2563eb;
  }

  .pfl-table-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 14px;
    box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
  [data-theme="light"] .pfl-table-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(15, 14, 30, 0.03);
  }
  .pfl-table-scroll {
    overflow: auto;
    flex: 1;
    min-height: 0;
  }
  .pfl-data-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
  }
  .pfl-data-table thead {
    background: #0f1422;
    border-bottom: 1px solid #1e2638;
    height: 44px;
    position: sticky;
    top: 0;
    z-index: 10;
  }
  [data-theme="light"] .pfl-data-table thead {
    background: #f8fafc;
    border-bottom-color: #e2e8f0;
  }
  .pfl-data-table th {
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  [data-theme="light"] .pfl-data-table th { color: #64748b; }
  .pfl-data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: background 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 56px;
  }
  [data-theme="light"] .pfl-data-table tbody tr {
    background: #ffffff;
    border-bottom-color: #f1f5f9;
  }
  .pfl-data-table tbody tr:hover { background: #171e30; }
  [data-theme="light"] .pfl-data-table tbody tr:hover { background: #f8fafc; }
  .pfl-data-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #e2e8f0;
    vertical-align: middle;
  }
  [data-theme="light"] .pfl-data-table td { color: #334155; }

  .pfl-action-btn {
    height: 30px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid #263044;
    background: #151b2b;
    color: #e2e8f0;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-family: 'Inter', sans-serif;
  }
  .pfl-action-btn:hover { border-color: #3b82f6; color: #60a5fa; }
  [data-theme="light"] .pfl-action-btn {
    border-color: #e2e8f0;
    background: #ffffff;
    color: #334155;
  }
  [data-theme="light"] .pfl-action-btn:hover { border-color: #2563eb; color: #2563eb; }
`;

export default function PrintFormatList() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [formats, setFormats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocTypeFilter, setSelectedDocTypeFilter] = useState('All');

  useEffect(() => {
    fetchPrintFormats();
  }, []);

  const fetchPrintFormats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/print-format/list`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setFormats(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to retrieve print format matrices:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFormat = async (fmt) => {
    if (!window.confirm(`Are you sure you want to delete "${fmt.format_name}"?`)) return;
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/print-format/delete/${fmt.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || 'Failed to delete print format');
      }
      setFormats((prev) => prev.filter((item) => item.id !== fmt.id));
    } catch (err) {
      console.error('Failed to delete print format:', err);
      alert(err.message || 'Failed to delete print format');
    }
  };

  const filteredFormats = formats.filter((fmt) => {
    const matchesSearch =
      (fmt.format_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (fmt.doc_type || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedDocTypeFilter === 'All' || fmt.doc_type === selectedDocTypeFilter;
    return matchesSearch && matchesFilter;
  });

  const uniqueDocTypes = ['All', ...new Set(formats.map((f) => f.doc_type).filter(Boolean))];

  return (
    <div className="pfl-app-container">
      <style>{listCss}</style>
      <div className="pfl-main-content">
        {/* Header */}
        <div className="pfl-page-action-bar">
          <div className="pfl-header-titles">
            <h1 className="pfl-page-title">Print Format Registry</h1>
            <span className="pfl-page-subtitle">
              Manage structural layout blueprints and HTML customization mappings across system modules ({filteredFormats.length})
            </span>
          </div>

          <PermissionGuard doctype="PrintFormat" action="create">
            <button type="button" className="primary-btn-3d" onClick={() => navigate('/print-format')}>
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    <Plus size={14} />
                    <span>Create Print Format</span>
                  </span>
                </span>
              </span>
            </button>
          </PermissionGuard>
        </div>

        {/* Filter Bar */}
        <div className="pfl-filter-bar">
          <input
            type="text"
            className="pfl-filter-input"
            placeholder="Search templates or modules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="pfl-tabs-row">
            {uniqueDocTypes.map((dt) => (
              <button
                key={dt}
                type="button"
                onClick={() => setSelectedDocTypeFilter(dt)}
                className={`pfl-tab-btn ${selectedDocTypeFilter === dt ? 'active' : ''}`}
              >
                {dt}
              </button>
            ))}
          </div>
        </div>

        {/* Table Card */}
        <div className="pfl-table-card">
          <div className="pfl-table-scroll">
            {loading ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <Loader2 className="animate-spin" size={20} />
                <span>Loading Template Directories...</span>
              </div>
            ) : filteredFormats.length > 0 ? (
              <table className="pfl-data-table">
                <thead>
                  <tr>
                    <th>Template Name</th>
                    <th>Target Module / DocType</th>
                    <th>Default Status</th>
                    <th>Active State</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginateItems(filteredFormats, __pgPage, __pgSize).map((fmt) => (
                    <tr key={fmt.id} onClick={() => navigate(`/print-format/edit/${fmt.id}`)}>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                          <FileText size={15} color="#64748b" />
                          <span style={{ color: '#2563eb' }}>{fmt.format_name}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600, background: 'rgba(148,163,184,0.12)', border: '1px solid rgba(148,163,184,0.2)' }}>
                          {fmt.doc_type}
                        </span>
                      </td>
                      <td>
                        {fmt.is_default ? (
                          <span style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11.5, fontWeight: 600, background: 'rgba(37,99,235,0.12)', color: '#2563eb' }}>
                            Primary Default
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>—</span>
                        )}
                      </td>
                      <td>
                        {fmt.is_enabled ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6, fontSize: 11.5, fontWeight: 600, background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>
                            <CheckCircle2 size={13} /> Active
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6, fontSize: 11.5, fontWeight: 600, background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
                            <XCircle size={13} /> Suspended
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <PermissionGuard doctype="PrintFormat" action="delete">
                          <button
                            type="button"
                            onClick={() => handleDeleteFormat(fmt)}
                            className="pfl-action-btn"
                            style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)' }}
                            title="Delete print format"
                          >
                            <Trash2 size={13} />
                          </button>
                        </PermissionGuard>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                No print format configurations match the selected filtering rules.
              </div>
            )}
          </div>
          {!loading && filteredFormats.length > 0 && (
            <PaginationBar
              totalItems={filteredFormats.length}
              currentPage={__pgPage}
              pageSize={__pgSize}
              onPageChange={__setPgPage}
              onPageSizeChange={__setPgSize}
            />
          )}
        </div>
      </div>
    </div>
  );
}