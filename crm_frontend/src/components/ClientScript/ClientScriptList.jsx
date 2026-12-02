import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
  Edit3,
  RefreshCw,
  FileCode,
  Plus
} from 'lucide-react';
import { getClientScripts, toggleClientScript, deleteClientScript } from '../../services/clientScriptService';
import { invalidateScriptCache } from '../../clientScriptEngine';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

export default function ClientScriptList() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [scripts, setScripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocType, setSelectedDocType] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState(null);

  const fetchScripts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getClientScripts();
      const list = Array.isArray(data) ? data : [];
      // Arrange newly created scripts on top (sorted by ID descending / created_at descending)
      list.sort((a, b) => (b.id || 0) - (a.id || 0));
      setScripts(list);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load Client Scripts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScripts();
  }, []);

  const handleToggle = async (id, dt, e) => {
    if (e) e.stopPropagation();
    try {
      await toggleClientScript(id);
      invalidateScriptCache(dt);
      setScripts((prev) =>
        prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
      );
    } catch (err) {
      alert(`Error toggling script: ${err.message}`);
    }
  };

  const handleDelete = async (id, name, dt, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Permanently delete Client Script "${name}"?`)) {
      return;
    }
    try {
      await deleteClientScript(id);
      invalidateScriptCache(dt);
      setScripts((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      alert(`Error deleting script: ${err.message}`);
    }
  };

  const distinctDocTypes = useMemo(() => {
    const dts = new Set(scripts.map((s) => s.dt).filter(Boolean));
    return ['all', ...Array.from(dts).sort()];
  }, [scripts]);

  const filteredScripts = useMemo(() => {
    return scripts.filter((s) => {
      const matchesSearch =
        !searchTerm.trim() ||
        s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.dt?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.description?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDocType =
        selectedDocType === 'all' || s.dt?.toLowerCase() === selectedDocType.toLowerCase();

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'Active' && s.enabled) ||
        (statusFilter === 'Disabled' && !s.enabled);

      return matchesSearch && matchesDocType && matchesStatus;
    });
  }, [scripts, searchTerm, selectedDocType, statusFilter]);

  return (
    <div className="main-content" style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      background: '#f8fafc',
      padding: '20px 24px',
      gap: '14px',
      minWidth: 0,
      minHeight: 'calc(100vh - 64px)',
      boxSizing: 'border-box',
      fontFamily: "'Inter', sans-serif"
    }}>
      <style>{`
        /* Lead Screen Header Typography & Density */
        .page-action-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          background: transparent;
          padding: 0;
          min-height: 48px;
        }

        .header-titles {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .page-title {
          font-family: 'Sora', 'Inter', sans-serif;
          font-size: 26px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.02em;
          margin: 0;
        }

        .page-subtitle {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
        }

        .action-group {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .icon-btn {
          width: 30px;
          height: 30px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          cursor: pointer;
          color: #334155;
          padding: 0;
          border-radius: 8px;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          flex-shrink: 0;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }

        .icon-btn:hover {
          background: #f1f5f9;
          color: #0f172a;
          border-color: #94a3b8;
        }

        /* Exact 3D Blue Button from LeadListScreen */
        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
          position: relative;
          border-radius: 8px;
          background-color: rgba(37, 99, 235, 0.35);
          box-shadow:
            -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
            0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15);
          display: inline-block;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }

        .primary-btn-3d::after {
          content: "";
          position: absolute;
          z-index: 0;
          width: calc(100% + 0.3em);
          height: calc(100% + 0.3em);
          top: -0.15em;
          left: -0.15em;
          border-radius: inherit;
          opacity: 0.15;
          mix-blend-mode: multiply;
        }

        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          transition: box-shadow 300ms ease;
          will-change: box-shadow;
          box-shadow:
            0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
            0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
            0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2);
        }

        .primary-btn-3d:hover .button-outer {
          box-shadow:
            0 0 0 0 rgba(30, 58, 138, 0.6),
            0 0 0 0 rgba(30, 58, 138, 0.4),
            0 0 0 0 rgba(37, 99, 235, 0.25);
        }

        .primary-btn-3d .button-inner {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          height: 30px !important;
          padding: 0 12px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          box-sizing: border-box !important;
          white-space: nowrap !important;
          background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
          border: 1px solid rgba(255, 255, 255, 0.45) !important;
          box-shadow:
            0 1px 4px rgba(37, 99, 235, 0.3),
            inset 0 1px 1px rgba(255, 255, 255, 0.5),
            inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
          transition: box-shadow 300ms ease, transform 250ms ease;
          clip-path: inset(0 0 0 0 round 8px);
        }

        .primary-btn-3d .button-inner span {
          position: relative;
          z-index: 4;
          font-family: 'Inter', sans-serif;
          letter-spacing: -0.02em;
          font-weight: 700;
          font-size: 12px !important;
          color: #ffffff !important;
          text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
          display: flex;
          align-items: center;
          gap: 5px !important;
          white-space: nowrap !important;
          user-select: none;
        }

        .primary-btn-3d:hover .button-inner span {
          transform: scale(0.975);
        }

        /* Lead Screen Filter Bar */
        .filter-bar {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 8px 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
        }

        .filter-group-left {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: nowrap;
          flex: 1;
        }

        .filter-input,
        .status-select {
          height: 36px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 500;
          background-color: #f8fafc;
          color: #0f172a;
          outline: none;
          transition: all 0.2s;
          box-sizing: border-box;
          padding: 0 12px;
        }

        .filter-input::placeholder {
          color: #94a3b8;
        }

        .filter-input:focus,
        .status-select:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
          background-color: #ffffff;
        }

        /* Lead Screen Table Card */
        .table-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.03);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          white-space: nowrap;
        }

        .data-table thead {
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          height: 44px;
        }

        .data-table th {
          padding: 10px 16px;
          font-size: 11px;
          font-weight: 800;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          border-bottom: 1px solid #e2e8f0;
        }

        .data-table td {
          padding: 12px 16px;
          font-size: 13px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          font-weight: 500;
        }

        .data-table tbody tr {
          transition: background 0.15s;
          cursor: pointer;
        }

        .data-table tbody tr:hover {
          background: #f8fafc;
        }

        /* Lead Screen Avatar & Badges */
        .lead-avatar-box {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #eff6ff;
          color: #2563eb;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
          border: 1px solid #dbeafe;
          flex-shrink: 0;
        }

        .lead-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 10px;
          border-radius: 9999px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          border: 1px solid transparent;
        }

        .lead-status-pill.active {
          background: #ecfdf5;
          color: #059669;
          border-color: #a7f3d0;
        }

        .lead-status-pill.disabled {
          background: #f1f5f9;
          color: #64748b;
          border-color: #e2e8f0;
        }

        .lead-dt-code {
          font-family: monospace;
          background: #f1f5f9;
          padding: 2px 7px;
          border-radius: 6px;
          font-size: 11.5px;
          color: #334155;
          font-weight: 600;
          border: 1px solid #e2e8f0;
        }

        .trash-btn {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: 1px solid transparent;
          background: transparent;
          color: #94a3b8;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s;
        }

        .trash-btn:hover {
          background: #fee2e2;
          color: #ef4444;
          border-color: #fecaca;
        }
      `}</style>

      {/* Page Action Bar (Matches Leads) */}
      <div className="page-action-bar">
        <div className="header-titles">
          <h1 className="page-title">Client Scripts</h1>
          <span className="page-subtitle">Extend and automate form behaviors dynamically using custom JavaScript</span>
        </div>

        <div className="action-group">
          <button className="icon-btn" onClick={fetchScripts} title="Refresh">
            <RefreshCw size={14} />
          </button>

          <button className="primary-btn-3d" onClick={() => navigate('/client-scripts/new')}>
            <div className="button-outer">
              <div className="button-inner">
                <span>
                  <Plus size={13} strokeWidth={2.5} />
                  Add Client Script
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Filter Bar (Matches Leads) */}
      <div className="filter-bar">
        <div className="filter-group-left">
          <input
            className="filter-input"
            style={{ width: '220px' }}
            placeholder="Search by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            className="status-select"
            value={selectedDocType}
            onChange={(e) => setSelectedDocType(e.target.value)}
          >
            <option value="all">All DocTypes</option>
            {distinctDocTypes.filter((d) => d !== 'all').map((dt) => (
              <option key={dt} value={dt}>{dt}</option>
            ))}
          </select>

          <select
            className="status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Disabled">Disabled</option>
          </select>
        </div>
      </div>

      {error && (
        <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#b91c1c', fontSize: '12px' }}>
          {error}
        </div>
      )}

      {/* Table Card (Matches Leads) */}
      <div className="table-card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
            <p style={{ marginTop: '10px', fontSize: '13px', fontWeight: 600 }}>Loading Client Scripts...</p>
          </div>
        ) : filteredScripts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px', background: '#eff6ff',
              color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 12px auto'
            }}>
              <Code size={20} />
            </div>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>
              No Client Scripts Found
            </h3>
            <p style={{ fontSize: '12.5px', margin: '0 0 16px 0', color: '#64748b' }}>
              Create your first Client Script to customize field behavior, validations, and actions.
            </p>
            <button className="primary-btn-3d" onClick={() => navigate('/client-scripts/new')}>
              <div className="button-outer">
                <div className="button-inner">
                  <span><Plus size={13} strokeWidth={2.5} /> Create Client Script</span>
                </div>
              </div>
            </button>
          </div>
        ) : (
          <>
<table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '40px', paddingLeft: '16px' }}>#</th>
                <th>Name / Description</th>
                <th>DocType</th>
                <th>Script Type</th>
                <th>View</th>
                <th>Status</th>
                <th style={{ textAlign: 'center', width: '80px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginateItems(filteredScripts, __pgPage, __pgSize).map((s, idx) => (
                <tr
                  key={s.id}
                  onClick={() => navigate(`/client-scripts/edit/${s.id}`)}
                >
                  <td style={{ paddingLeft: '16px', color: '#94a3b8', fontSize: '11px', fontWeight: 700 }}>
                    {idx + 1}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="lead-avatar-box">
                        <Code size={15} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '13px' }}>
                          {s.name}
                        </span>
                        {s.description && (
                          <span style={{ fontSize: '11.5px', color: '#64748b', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {s.description}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="lead-dt-code">{s.dt}</span>
                  </td>
                  <td>
                    <span style={{ fontSize: '12.5px', color: '#334155', fontWeight: 500 }}>
                      {s.script_type || 'DocType Event'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '12.5px', color: '#64748b' }}>
                      {s.view || 'Form'}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`lead-status-pill ${s.enabled ? 'active' : 'disabled'}`}
                      onClick={(e) => handleToggle(s.id, s.dt, e)}
                      style={{ cursor: 'pointer' }}
                      title="Click to toggle"
                    >
                      {s.enabled ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        type="button"
                        className="trash-btn"
                        title="Edit Script"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/client-scripts/edit/${s.id}`);
                        }}
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        type="button"
                        className="trash-btn"
                        title="Delete Script"
                        onClick={(e) => handleDelete(s.id, s.name, s.dt, e)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
      <PaginationBar
        totalItems={(filteredScripts || []).length}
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
}
