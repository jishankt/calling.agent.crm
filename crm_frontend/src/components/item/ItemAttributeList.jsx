import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import ItemAttributeModal from "./ItemAttributeModal";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

const css = `
  /* Modern Design System - Frappe Inspired */
:root {
    --primary: #099268;
    --primary-dark: #087f5b;
    --primary-light: #ebfbee;
    --secondary: #6c757d;
    --success: #34a853;
    --warning: #fbbc04;
    --danger: #ea4335;
    --info: #099268;
    
    --gray-50: #f8f9fa;
    --gray-100: #f1f3f5;
    --gray-200: #e9ecef;
    --gray-300: #dee2e6;
    --gray-400: #ced4da;
    --gray-500: #adb5bd;
    --gray-600: #6c757d;
    --gray-700: #495057;
    --gray-800: #343a40;
    --gray-900: #212529;
    
    --border-radius: 8px;
    --border-radius-sm: 4px;
    --spacing-xs: 4px;
    --spacing-sm: 8px;
    --spacing-md: 16px;
    --spacing-lg: 24px;
    --spacing-xl: 32px;
    
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
    --shadow-md: 0 4px 6px rgba(0,0,0,0.07);
    --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
    
    --font-sans: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
    
    --font-size-xs: 12px;
    --font-size-sm: 14px;
    --font-size-base: 15px;
    --font-size-md: 16px;
    --font-size-lg: 18px;
    --font-size-xl: 22px;
    --font-size-2xl: 26px;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }

  Body {
    font-family: var(--font-sans);
    font-size: var(--font-size-base);
    line-height: 1.5;
    color: var(--gray-800);
    background: var(--gray-50);
  }

  .app-container { display: flex; height: calc(100vh - 72px); overflow: hidden; }
  .main-content { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

  .top-bar {
    background: white; border-bottom: 1px solid var(--gray-200);
    padding: 16px var(--spacing-xl); display: flex;
    align-items: center; justify-content: space-between; flex-shrink: 0;
  }

  .page-title { font-size: var(--font-size-xl); font-weight: 600; color: var(--gray-900); }
  .top-bar-actions { display: flex; gap: var(--spacing-sm); align-items: center; }

  .btn {
    padding: 8px 16px; border-radius: var(--border-radius-sm); font-size: 13px;
    font-weight: 500; cursor: pointer; transition: all 0.2s; border: none;
    font-family: var(--font-sans); display: inline-flex; align-items: center; gap: 8px;
  }
  .btn-primary { background: var(--primary); color: white; }
  .btn-primary:hover { background: var(--primary-dark); }
  .btn-secondary { background: white; border: 1px solid var(--gray-300); color: var(--gray-700); }
  .btn-secondary:hover { background: var(--gray-50); border-color: var(--gray-400); }

  .filter-bar {
    background: white; border-bottom: 1px solid var(--gray-200);
    padding: 16px var(--spacing-xl); display: flex; flex-direction: column;
    gap: var(--spacing-md); flex-shrink: 0;
  }
  
  .filter-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--spacing-md); }
  .filter-inputs { display: flex; gap: var(--spacing-md); flex-wrap: wrap; align-items: center; }
  
  .filter-input-field, .status-select {
    padding: 8px 12px; border: 1px solid var(--gray-300); border-radius: 20px;
    font-size: 13px; background: white; outline: none; transition: all 0.2s;
  }
  .filter-input-field:focus, .status-select:focus { border-color: var(--primary); }

  .active-filter {
    display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px;
    background: var(--primary-light); border-radius: 20px; font-size: 12px;
    color: var(--primary); cursor: pointer;
  }
  .active-filter:hover { background: var(--primary); color: white; }

  .sort-button {
    padding: 8px 16px; border: 1px solid var(--gray-300); border-radius: 20px;
    background: white; font-size: 13px; cursor: pointer; display: inline-flex;
    align-items: center; gap: 8px;
  }

  .table-container { flex: 1; overflow: auto; padding: var(--spacing-lg) var(--spacing-xl); }
  .data-table { width: 100%; background: white; border-radius: var(--border-radius); border: 1px solid var(--gray-200); border-collapse: collapse; }
  .data-table th {
    text-align: left; padding: 14px 16px; font-size: 12px; font-weight: 600;
    color: var(--gray-600); text-transform: uppercase; letter-spacing: 0.5px;
    border-bottom: 1px solid var(--gray-200); background: var(--gray-50); cursor: pointer; user-select: none;
  }
  .data-table td { padding: 14px 16px; border-bottom: 1px solid var(--gray-200); font-size: 13px; }
  .data-table td:first-child { font-weight: 500; }
  .data-table tr:hover { background: var(--gray-50); }

  .checkbox-cell { width: 40px; text-align: center; }
  .checkbox-cell input { width: 16px; height: 16px; cursor: pointer; }

  .status-badge { display: inline-flex; align-items: center; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; }
  .status-active { background: #e8f5e9; color: #2e7d32; }
  .status-inactive { background: #f1f5f9; color: #64748b; }

  .action-icons { display: flex; gap: var(--spacing-sm); align-items: center; }
  .icon-btn {
    background: none; border: none; cursor: pointer; padding: 8px;
    border-radius: var(--border-radius-sm); display: inline-flex; align-items: center; color: var(--gray-600);
  }
  .icon-btn:hover { background: var(--gray-100); color: var(--primary); }
  .delete-btn-small {
    background: none; border: none; cursor: pointer; padding: 4px;
    border-radius: 4px; color: #dc3545; transition: all 0.2s; display: inline-flex; align-items: center; justify-content: center;
  }
  .delete-btn-small:hover { background: #fce8e6; color: #c5221f; }

  .bulk-actions-bar {
    background: var(--primary-light); padding: 12px var(--spacing-xl);
    display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--gray-200);
  }
  .selected-count { font-size: 13px; font-weight: 500; color: var(--primary); }
  .bulk-action-buttons { display: flex; gap: var(--spacing-md); }

  .loading-container, .error-container { display: flex; justify-content: center; align-items: center; height: 100%; }
  .spinner {
    border: 3px solid var(--gray-200); border-top: 3px solid var(--primary);
    border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite;
  }
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

  .pagination {
    display: flex; justify-content: flex-end; gap: var(--spacing-sm);
    padding: var(--spacing-md) var(--spacing-xl); background: white; border-top: 1px solid var(--gray-200); flex-shrink: 0;
  }
  .page-btn {
    padding: 6px 12px; border: 1px solid var(--gray-300); background: white;
    border-radius: var(--border-radius-sm); cursor: pointer; font-size: 13px; transition: all 0.2s;
  }
  .page-btn:hover { background: var(--gray-50); }
  .page-btn.active { background: var(--primary); color: white; border-color: var(--primary); }
  .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export default function ItemAttributeList({ currentModule }) {
  const navigate = useNavigate();
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  
  const [sortField, setSortField] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();

  // Modal & Actions State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [selectedAttributes, setSelectedAttributes] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  // Toast State
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchAttributes = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/item-attributes/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch attributes");
      const data = await response.json();
      setAttributes(data);
    } catch (err) {
      console.error('Error fetching attributes:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttributes();
  }, []);

  const showToast = (msg) => {
    setSuccessMessage(msg);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedAttributes(paginatedAttributes.map(attr => attr.id));
      setShowBulkActions(true);
    } else {
      setSelectedAttributes([]);
      setShowBulkActions(false);
    }
  };

  const handleSelectAttribute = (id, e) => {
    e.stopPropagation();
    setSelectedAttributes(prev => {
      const newSelection = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      setShowBulkActions(newSelection.length > 0);
      return newSelection;
    });
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Delete ${selectedAttributes.length} attributes?`)) {
      setDeleteLoading(true);
      try {
        for (const id of selectedAttributes) {
          await fetch(`${API_BASE_URL}/item-attributes/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
        }
        setAttributes(prev => prev.filter(attr => !selectedAttributes.includes(attr.id)));
        setSelectedAttributes([]);
        setShowBulkActions(false);
        showToast(`${selectedAttributes.length} attributes deleted successfully`);
      } catch (err) {
        console.error('Error bulk deleting:', err);
        alert("Failed to delete some attributes. They might be mapped to existing items.");
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this attribute?')) {
      setDeleteLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/item-attributes/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.detail || "Failed to delete attribute");
        }
        setAttributes(prev => prev.filter(a => a.id !== id));
        showToast('Attribute deleted successfully');
      } catch (err) {
        alert(err.message);
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  // Filtering & Sorting
  const filteredAttributes = attributes.filter(attr => {
    const matchesSearch = searchTerm === '' || attr.attribute_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? attr.is_active : !attr.is_active);
    const matchesType = typeFilter === 'all' || (typeFilter === 'numeric' ? attr.is_numeric : !attr.is_numeric);
    return matchesSearch && matchesStatus && matchesType;
  });

  const sortedAttributes = [...filteredAttributes].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (typeof aVal === 'string') aVal = aVal.toLowerCase();
    if (typeof bVal === 'string') bVal = bVal.toLowerCase();
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedAttributes.length / itemsPerPage);
  const paginatedAttributes = sortedAttributes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSort = (field) => {
    if (sortField === field) setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDirection('asc'); }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setTypeFilter('all');
  };

  const isFilterActive = searchTerm !== '' || statusFilter !== 'all' || typeFilter !== 'all';

  // SVG Icons
  const DeleteIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v5M14 11v5"/></svg>
  );
  const RefreshIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
  );

  if (loading) {
    return (
      <><style>{css}</style>
      <div className="app-container">
                <div className="main-content"><div className="loading-container"><div className="spinner" /></div></div>
      </div></>
    );
  }

  if (error && attributes.length === 0) {
    return (
      <><style>{css}</style>
      <div className="app-container">
                <div className="main-content">
          <div className="error-container">
            <div style={{ textAlign: 'center', padding: '48px 32px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', maxWidth: '420px', margin: 'auto' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#fce8e6', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>⚠️</div>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0f172a', marginBottom: 10 }}>Something went wrong</h2>
              <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>Error: {error}</p>
              <button onClick={fetchAttributes} className="btn btn-primary">Retry</button>
            </div>
          </div>
        </div>
      </div></>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="app-container" style={{ visibility: 'visible' }}>
        
        <div className="main-content">
          {/* Top Bar */}
          <div className="top-bar">
            <h2 className="page-title">{pluralize(getDoctypeAlias('Item Attribute'))}</h2>
            <div className="top-bar-actions">
              <div className="action-icons">
                <button className="icon-btn" onClick={fetchAttributes} title="Refresh"><RefreshIcon /></button>
              </div>
              <button className="btn btn-primary" onClick={() => { setEditingData(null); setIsModalOpen(true); }}>
                + Add Attribute
              </button>
            </div>
          </div>

          {/* Bulk Actions */}
          {showBulkActions && (
            <div className="bulk-actions-bar">
              <span className="selected-count">{selectedAttributes.length} attributes selected</span>
              <div className="bulk-action-buttons">
                <button className="btn btn-secondary" onClick={handleBulkDelete} disabled={deleteLoading}>
                  Delete Selected
                </button>
                <button className="btn btn-secondary" onClick={() => setSelectedAttributes([])}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="filter-bar">
            <div className="filter-row">
              <div className="filter-inputs">
                <select className="status-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                  <option value="all">All Types</option>
                  <option value="text">Text Value</option>
                  <option value="numeric">Numeric Value</option>
                </select>
                <select className="status-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="filter-row">
              <div className="filter-inputs">
                <input
                  type="text"
                  className="filter-input-field"
                  placeholder="Search attributes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '250px' }}
                />
                {isFilterActive && (
                  <span className="active-filter" onClick={clearFilters}>Clear Filters ✕</span>
                )}
                <button className="sort-button" onClick={() => handleSort('attribute_name')}>
                  Sort by Name {sortField === 'attribute_name' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </button>
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="checkbox-cell">
                    <input type="checkbox" onChange={handleSelectAll} checked={paginatedAttributes.length > 0 && selectedAttributes.length === paginatedAttributes.length} />
                  </th>
                  <th onClick={() => handleSort('attribute_name')}>Attribute Name</th>
                  <th onClick={() => handleSort('is_numeric')}>Data Type</th>
                  <th onClick={() => handleSort('is_active')}>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedAttributes.length === 0 ? (
                    <tr><td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>No attributes found</td></tr>
                ) : (
                    paginatedAttributes.map((attr) => (
                    <tr key={attr.id}>
                        <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" checked={selectedAttributes.includes(attr.id)} onChange={(e) => handleSelectAttribute(attr.id, e)} />
                        </td>
                        <td onClick={() => navigate(`/item-attributes/${attr.id}`)} style={{ cursor: 'pointer', fontWeight: 500, color: 'var(--primary)' }}>
                           {attr.attribute_name}
                        </td>
                        <td onClick={() => navigate(`/item-attributes/${attr.id}`)} style={{ cursor: 'pointer' }}>
                           {attr.is_numeric ? "Numeric" : "Text"}
                        </td>
                        <td onClick={() => navigate(`/item-attributes/${attr.id}`)} style={{ cursor: 'pointer' }}>
                            <span className={`status-badge ${attr.is_active ? 'status-active' : 'status-inactive'}`}>
                                {attr.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                            <button className="delete-btn-small" onClick={(e) => handleDelete(attr.id, e)} disabled={deleteLoading} title="Delete Attribute">
                                <DeleteIcon />
                            </button>
                        </td>
                    </tr>
                    ))
                )}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                {totalPages > 1 && (<>
                <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</button>
                {[...Array(totalPages)].map((_, i) => (
                  <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                ))}
                <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</button>
              
                </>)}
              </div>
          </div>
        </div>
      </div>

      {/* Item Attribute Modal (Create/Edit) */}
      <ItemAttributeModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingData}
        isEditing={!!editingData}
        onSuccess={() => {
            fetchAttributes();
            showToast("Attribute saved successfully");
        }}
      />

      {/* Toast Notification */}
      {showSuccess && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, background: '#f8f9fa', color: '#495057',
          padding: '10px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: '500',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #e9ecef',
          animation: 'fadeIn 0.3s ease', zIndex: 1000,
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34a853" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>
            {successMessage}
          </span>
        </div>
      )}
    </>
  );
}
