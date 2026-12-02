// src/pages/PrintFormatList.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, CheckCircle2, XCircle, Edit, Trash2, Loader2, Search } from 'lucide-react';
import './PrintFormatList.css';

import { API_BASE_URL } from '../../config';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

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
      const token = localStorage.getItem('token');
      // Hits the baseline collection route on your print format router
      const response = await fetch(`${API_BASE_URL}/print-format/list`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setFormats(data);
    } catch (err) {
      console.error("Failed to retrieve print format matrices:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFormat = async (fmt) => {
    if (!window.confirm(`Are you sure you want to delete "${fmt.format_name}"?`)) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/print-format/delete/${fmt.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || 'Failed to delete print format');
      }
      setFormats((prev) => prev.filter((item) => item.id !== fmt.id));
    } catch (err) {
      console.error("Failed to delete print format:", err);
      alert(err.message || 'Failed to delete print format');
    }
  };

  // Filter criteria logic loops
  const filteredFormats = formats.filter(fmt => {
    const matchesSearch = fmt.format_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          fmt.doc_type.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedDocTypeFilter === 'All' || fmt.doc_type === selectedDocTypeFilter;
    return matchesSearch && matchesFilter;
  });

  // Extract unique DocTypes Dynamically to build filtering buttons
  const uniqueDocTypes = ['All', ...new Set(formats.map(f => f.doc_type))];

  if (loading) {
    return (
      <div className="list-loading-screen">
        <Loader2 className="animate-spin" size={24} color="#00897b" />
        <span>Loading Template Directories...</span>
      </div>
    );
  }

  return (
    <div className="print-list-container">
      
      {/* Top Banner Toolbar Section */}
      <div className="print-list-header">
        <div>
          <h1 className="list-title">Print Format Registry</h1>
          <p className="list-subtitle">Manage structural layout blueprints and HTML customization mappings across system modules.</p>
        </div>
        <button onClick={() => navigate('/print-format')} className="btn-create-template">
          <Plus size={16} /> Create Print Format
        </button>
      </div>

      {/* Control Workspace: Filter Tabs & Search Bar */}
      <div className="print-list-filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} className="search-icon-inside" />
          <input 
            type="text" 
            placeholder="Search templates or modules..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-field"
          />
        </div>
        
        <div className="filter-tabs-group">
          {uniqueDocTypes.map(dt => (
            <button
              key={dt}
              onClick={() => setSelectedDocTypeFilter(dt)}
              className={`tab-filter-btn ${selectedDocTypeFilter === dt ? 'active' : ''}`}
            >
              {dt}
            </button>
          ))}
        </div>
      </div>

      {/* Main Framework Layout Data Grid Table */}
      <div className="print-list-card-frame">
        {filteredFormats.length > 0 ? (
          <>
<table className="print-formats-table">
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
                <tr key={fmt.id} onClick={() => navigate(`/print-format/edit/${fmt.id}`)} style={{ cursor: 'pointer' }}>
                  <td className="cell-format-name">
                    <FileText size={16} color="#64748b" />
                    <span 
                      className="format-name-link" 
                      onClick={() => navigate(`/print-format/edit/${fmt.id}`)}
                    >
                      {fmt.format_name}
                    </span>
                  </td>
                  <td>
                    <span className="doctype-badge-pill">{fmt.doc_type}</span>
                  </td>
                  <td>
                    {fmt.is_default ? (
                      <span className="system-indicator-pill primary">Primary Default</span>
                    ) : (
                      <span className="system-indicator-pill fallback"></span>
                    )}
                  </td>
                  <td>
                    {fmt.is_enabled ? (
                      <span className="state-badge enabled"><CheckCircle2 size={14} /> Active</span>
                    ) : (
                      <span className="state-badge disabled"><XCircle size={14} /> Suspended</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <button 
                        onClick={() => navigate(`/print-format/edit/${fmt.id}`)}
                        className="btn-edit-action"
                        title="Edit source template configuration"
                      >
                        <Edit size={14} /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteFormat(fmt)}
                        className="btn-delete-action"
                        title="Delete print format"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
      <PaginationBar
        totalItems={(filteredFormats || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
        ) : (
          <div className="empty-list-fallback-block">
            <p>No print format configurations match the selected filtering rules.</p>
          </div>
        )}
      </div>
    </div>
  );
}

