import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
 
import { API_BASE_URL } from '../../config';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListPurchaseChargeTemplate = ({ currentModule }) => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [filters, setFilters] = useState({
    id: '',
    title: '',
    company: '',
  });
  const [isFilterActive, setIsFilterActive] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/purchase-taxes-templates`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setTemplates(response.data);
    } catch (err) {
      console.error("Error fetching templates:", err);
      setError(err.response?.data?.detail || "Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setIsFilterActive(Object.values({ ...filters, [name]: value }).some(v => v !== ''));
  };

  const clearFilters = () => {
    setFilters({ id: '', title: '', company: '' });
    setStatusFilter('all');
    setSearchTerm('');
    setIsFilterActive(false);
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = searchTerm === '' ||
      template.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.company?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'enabled' && !template.disabled) ||
      (statusFilter === 'disabled' && template.disabled);

    const matchesId = filters.id === '' || template.id?.toString().includes(filters.id);
    const matchesTitle = filters.title === '' || template.title?.toLowerCase().includes(filters.title.toLowerCase());
    const matchesCompany = filters.company === '' || template.company?.toLowerCase().includes(filters.company.toLowerCase());

    return matchesSearch && matchesStatus && matchesId && matchesTitle && matchesCompany;
  });

  const getStatusBadgeClass = (disabled) => {
    return disabled ? 'status-disabled' : 'status-enabled';
  };

  const getStatusText = (disabled) => {
    return disabled ? 'Disabled' : 'Enabled';
  };

  // Styles
  const styles = `
    :root {
      --primary: #099268;
      --primary-dark: #087f5b;
      --primary-light: #ebfbee;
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
      --font-sans: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    /* 👇 പുതിയ Layout Styles */
    .app-container {
      display: flex;
      height: 100vh;
      overflow: hidden;
      background: var(--gray-50);
      font-family: var(--font-sans);
    }

    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    /* 👆 Layout Styles End */

    .top-bar {
      background: white;
      border-bottom: 1px solid var(--gray-200);
      padding: 16px var(--spacing-xl);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
    }

    .page-title {
      font-size: 22px;
      font-weight: 600;
      color: var(--gray-900);
    }

    .top-bar-actions {
      display: flex;
      gap: var(--spacing-sm);
      align-items: center;
    }

    .btn {
      padding: 8px 18px;
      border-radius: var(--border-radius-sm);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      border: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .btn-primary {
      background: var(--primary);
      color: white;
    }

    .btn-primary:hover {
      background: var(--primary-dark);
    }

    .icon-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px;
      border-radius: var(--border-radius-sm);
      display: inline-flex;
      align-items: center;
      color: var(--gray-600);
    }

    .icon-btn:hover {
      background: var(--gray-100);
      color: var(--primary);
    }

    .filter-bar {
      background: white;
      border-bottom: 1px solid var(--gray-200);
      padding: 16px var(--spacing-xl);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
      flex-shrink: 0;
    }

    .filter-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--spacing-md);
    }

    .filter-inputs {
      display: flex;
      gap: var(--spacing-md);
      flex-wrap: wrap;
      align-items: center;
    }

    .filter-input-field {
      padding: 8px 14px;
      border: 1px solid var(--gray-300);
      border-radius: 24px;
      font-size: 13px;
      width: 150px;
      background: white;
    }

    .filter-input-field:focus {
      outline: none;
      border-color: var(--primary);
    }

    .status-select {
      padding: 8px 14px;
      border: 1px solid var(--gray-300);
      border-radius: 24px;
      font-size: 13px;
      background: white;
      cursor: pointer;
    }

    .active-filter {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      background: var(--primary-light);
      border-radius: 20px;
      font-size: 12px;
      color: var(--primary);
      cursor: pointer;
    }

    .active-filter:hover {
      background: var(--primary);
      color: white;
    }

    .table-container {
      flex: 1;
      overflow: auto;
      padding: var(--spacing-lg) var(--spacing-xl);
    }

    .data-table {
      width: 100%;
      background: white;
      border-radius: var(--border-radius);
      border: 1px solid var(--gray-200);
      border-collapse: collapse;
    }

    .data-table th {
      text-align: left;
      padding: 14px 16px;
      font-size: 12px;
      font-weight: 600;
      color: var(--gray-600);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid var(--gray-200);
      background: var(--gray-50);
    }

    .data-table td {
      padding: 14px 16px;
      border-bottom: 1px solid var(--gray-200);
      font-size: 13px;
    }

    .data-table tr:hover {
      background: var(--gray-50);
      cursor: pointer;
    }

    .checkbox-cell {
      width: 40px;
      text-align: center;
    }

    .checkbox-cell input {
      width: 16px;
      height: 16px;
      cursor: pointer;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-enabled {
      background: #e3f2fd;
      color: #1565c0;
    }

    .status-disabled {
      background: #fce8e6;
      color: #c5221f;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100%;
      min-height: 400px;
    }

    .spinner {
      border: 3px solid var(--gray-200);
      border-top: 3px solid var(--primary);
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .error-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100%;
      min-height: 400px;
    }

    .error-message {
      background: #fce8e6;
      color: #c5221f;
      padding: 24px;
      border-radius: var(--border-radius);
      text-align: center;
      max-width: 400px;
    }

    .retry-btn {
      margin-top: var(--spacing-md);
      padding: 8px 16px;
      background: var(--primary);
      color: white;
      border: none;
      border-radius: var(--border-radius-sm);
      cursor: pointer;
    }

    @media (max-width: 768px) {
      .top-bar, .filter-bar {
        padding: var(--spacing-md);
      }
      .filter-inputs {
        flex-direction: column;
        align-items: stretch;
      }
      .filter-input-field {
        width: 100%;
      }
      .table-container {
        padding: var(--spacing-md);
      }
    }
  `;

  const RefreshIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 4v6h-6M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );

  const DeleteIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  );

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this template?")) {
      try {
        const token = localStorage.getItem('access_token');
        await axios.delete(`${API_BASE_URL}/purchase-taxes-templates/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        fetchTemplates();
      } catch (err) {
        console.error("Error deleting template:", err);
        alert(err.response?.data?.detail || "Failed to delete template");
      }
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="app-container">
        
                
        <div className="main-content">
          <div className="top-bar">
            <h2 className="page-title">{pluralize(getDoctypeAlias('Sales Taxes and Charges Template'))}</h2>
            <div className="top-bar-actions">
              <button className="icon-btn" onClick={fetchTemplates} title="Refresh">
                <RefreshIcon />
              </button>
              <button className="btn btn-primary" onClick={() => navigate('/purchase-taxes-templates/new')}>
                + Add Template
              </button>
            </div>
          </div>

          <div className="filter-bar">
            <div className="filter-row">
              <div className="filter-inputs">
                <input
                  type="text"
                  name="id"
                  className="filter-input-field"
                  placeholder="ID"
                  value={filters.id}
                  onChange={handleFilterChange}
                />
                <input
                  type="text"
                  name="title"
                  className="filter-input-field"
                  placeholder="Title"
                  value={filters.title}
                  onChange={handleFilterChange}
                />
                <input
                  type="text"
                  name="company"
                  className="filter-input-field"
                  placeholder="Company"
                  value={filters.company}
                  onChange={handleFilterChange}
                />
                <select className="status-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="enabled">Enabled</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>
            </div>
            <div className="filter-row">
              <div className="filter-inputs">
                <input
                  type="text"
                  className="filter-input-field"
                  placeholder="Search title or company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '220px' }}
                />
                {isFilterActive && (
                  <span className="active-filter" onClick={clearFilters}>
                    Clear Filters ✕
                  </span>
                )}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="spinner" />
            </div>
          ) : error ? (
            <div className="error-container">
              <div className="error-message">
                <p>⚠️ {error}</p>
                <button className="retry-btn" onClick={fetchTemplates}>Retry</button>
              </div>
            </div>
          ) : (
            <>
<div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="checkbox-cell">
                      <input type="checkbox" disabled />
                    </th>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Default</th>
                    <th>Company</th>
                    <th>ID</th>
                    <th>✕</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTemplates.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '48px', color: 'var(--gray-500)' }}>
                        No templates found.
                      </td>
                    </tr>
                  ) : (
                    paginateItems(filteredTemplates, __pgPage, __pgSize).map((template) => (
                      <tr key={template.id} onClick={() => navigate(`/purchase-taxes-templates/${template.id}`)}>
                        <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                          <input type="checkbox" />
                        </td>
                        <td style={{ fontWeight: 500 }}>{template.title}</td>
                        <td>
                          <span className={`status-badge ${getStatusBadgeClass(template.disabled)}`}>
                            {getStatusText(template.disabled)}
                          </span>
                        </td>
                        <td>
                          <input type="checkbox" checked={template.is_default || false} readOnly disabled />
                        </td>
                        <td>{template.company}</td>
                        <td>{template.id}</td>
                        <td className="table-meta" style={{ textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                          <span className="time-elapsed" style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
                            {template.updated_at ? new Date(template.updated_at).toLocaleDateString() : 'N/A'}
                          </span>
                          <button 
                            className="icon-btn delete-btn" 
                            onClick={(e) => handleDelete(e, template.id)} 
                            title="Delete"
                            style={{ color: '#ef4444', border: 'none', background: 'transparent', cursor: 'pointer', padding: '4px' }}
                          >
                            <DeleteIcon />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
      <PaginationBar
        totalItems={(filteredTemplates || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
          )}
        </div>
      </div>
    </>
  );
};

export default ListPurchaseChargeTemplate;

