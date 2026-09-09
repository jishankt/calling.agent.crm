import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { QUOTATION_DEFAULT_SECTIONS } from "./QuotationDefaults";
import { usePermissions } from "../../hooks/usePermissions";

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

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  Body {
    font-family: var(--font-sans);
    font-size: var(--font-size-base);
    line-height: 1.5;
    color: var(--gray-800);
    background: var(--gray-50);
  }

  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    overflow: hidden;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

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
    font-size: var(--font-size-xl);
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
    font-size: var(--font-size-sm);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    font-family: var(--font-sans);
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

  .btn-secondary {
    background: white;
    border: 1px solid var(--gray-300);
    color: var(--gray-700);
  }

  .btn-secondary:hover {
    background: var(--gray-50);
    border-color: var(--gray-400);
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
    padding: 10px 14px;
    border: 1px solid var(--gray-300);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    width: 150px;
    background: white;
  }
  
  .filter-input-field:focus {
    outline: none;
    border-color: var(--primary);
  }
  
  .status-select {
    padding: 10px 14px;
    border: 1px solid var(--gray-300);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    background: white;
    cursor: pointer;
  }
  
  .active-filter {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    background: var(--primary-light);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    color: var(--primary);
    cursor: pointer;
  }
  
  .active-filter:hover {
    background: var(--primary);
    color: white;
  }
  
  .sort-button {
    padding: 10px 18px;
    border: 1px solid var(--gray-300);
    border-radius: 24px;
    background: white;
    font-size: var(--font-size-sm);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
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
    padding: 16px 16px;
    font-size: var(--font-size-xs);
    font-weight: 600;
    color: var(--gray-600);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid var(--gray-200);
    background: var(--gray-50);
    cursor: pointer;
    user-select: none;
  }
  
  .data-table td {
    padding: 16px 16px;
    border-bottom: 1px solid var(--gray-200);
    font-size: var(--font-size-sm);
  }
  
  .data-table td:first-child {
    font-weight: 500;
  }
  
  .data-table tr:hover {
    background: var(--gray-50);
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
    padding: 6px 14px;
    border-radius: 24px;
    font-size: var(--font-size-xs);
    font-weight: 500;
  }
  
  .status-ordered {
    background: #e8f5e9;
    color: #2e7d32;
  }
  
  .status-submitted {
    background: #e3f2fd;
    color: #1565c0;
  }
  
  .status-draft {
    background: #fff3e0;
    color: #e65100;
  }
  
  .status-expired {
    background: #efebe9;
    color: #5d4037;
  }
  
  .status-lost {
    background: #fce8e6;
    color: #c5221f;
  }
  
  .table-meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .time-elapsed {
    font-size: var(--font-size-xs);
    color: var(--gray-500);
  }
  
  .comment-count {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--font-size-xs);
    color: var(--gray-600);
  }
  
  .favorite-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--gray-400);
    padding: 4px;
    display: inline-flex;
    align-items: center;
  }
  
  .favorite-btn:hover {
    color: #ea4335;
  }
  
  .favorite-btn.active {
    color: #ea4335;
  }
  
  .delete-btn-small {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    color: #dc3545;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  
  .delete-btn-small:hover {
    background: #fce8e6;
    color: #c5221f;
  }
  
  .view-dropdown {
    padding: 8px 18px;
    border: 1px solid var(--gray-300);
    border-radius: var(--border-radius-sm);
    background: white;
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  
  .action-icons {
    display: flex;
    gap: var(--spacing-sm);
    align-items: center;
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
  
  .icon-btn svg {
    width: 20px;
    height: 20px;
  }
  
  .icon-btn:hover {
    background: var(--gray-100);
    color: var(--primary);
  }
  
  .bulk-actions-bar {
    background: var(--primary-light);
    padding: 12px var(--spacing-xl);
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--gray-200);
  }
  
  .selected-count {
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--primary);
  }
  
  .bulk-action-buttons {
    display: flex;
    gap: var(--spacing-md);
  }
  
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-y: auto;
  }
  
  .quotation-card {
    background: white;
    border: 1px solid var(--gray-200);
    border-radius: var(--border-radius);
    padding: var(--spacing-lg);
    transition: all 0.2s;
    cursor: pointer;
  }
  
  .quotation-card:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }
  
  .card-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: var(--spacing-md);
  }
  
  .card-avatar {
    width: 52px;
    height: 52px;
    background: var(--primary-light);
    color: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: var(--font-size-lg);
  }
  
  .card-title h3 {
    font-size: var(--font-size-md);
    font-weight: 600;
    margin-bottom: 6px;
    color: var(--gray-900);
  }
  
  .card-title p {
    font-size: var(--font-size-sm);
    color: var(--gray-600);
  }
  
  .card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-md);
  }
  
  .detail-item {
    font-size: var(--font-size-sm);
  }
  
  .detail-label {
    color: var(--gray-500);
    margin-bottom: 6px;
    font-size: var(--font-size-xs);
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
  
  .detail-value {
    font-weight: 500;
    color: var(--gray-800);
    font-size: var(--font-size-sm);
  }
  
  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: var(--spacing-md);
    border-top: 1px solid var(--gray-200);
  }
  
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  
  .tag {
    padding: 4px 10px;
    background: var(--gray-100);
    border-radius: 6px;
    font-size: var(--font-size-xs);
    color: var(--gray-600);
  }
  
  .kanban-board {
    display: flex;
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-x: auto;
    flex: 1;
    align-items: flex-start;
  }
  
  .kanban-column {
    min-width: 320px;
    background: var(--gray-100);
    border-radius: var(--border-radius);
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  
  .column-header {
    padding: var(--spacing-md);
    background: white;
    border-radius: var(--border-radius) var(--border-radius) 0 0;
    border-bottom: 1px solid var(--gray-200);
    font-weight: 600;
    font-size: var(--font-size-sm);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .column-count {
    background: var(--gray-200);
    padding: 4px 10px;
    border-radius: 20px;
    font-size: var(--font-size-xs);
    font-weight: 500;
  }
  
  .column-cards {
    flex: 1;
    padding: var(--spacing-md);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    overflow-y: auto;
    min-height: 200px;
  }
  
  .kanban-card {
    background: white;
    border-radius: var(--border-radius-sm);
    padding: var(--spacing-md);
    border: 1px solid var(--gray-200);
    transition: all 0.2s;
  }
  
  .kanban-card:hover {
    box-shadow: var(--shadow-sm);
    border-color: var(--gray-300);
  }
  
  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  
  .kanban-card-content {
    flex: 1;
    cursor: pointer;
  }
  
  .kanban-card-title {
    font-weight: 600;
    font-size: var(--font-size-sm);
    margin-bottom: 6px;
  }
  
  .kanban-card-company {
    font-size: var(--font-size-xs);
    color: var(--gray-600);
    margin-bottom: 10px;
  }
  
  .kanban-card-value {
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--gray-800);
  }
  
  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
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
  }
  
  .error-message {
    background: #fce8e6;
    color: #c5221f;
    padding: var(--spacing-lg);
    border-radius: var(--border-radius);
    text-align: center;
    font-size: var(--font-size-sm);
  }
  
  .retry-btn {
    margin-top: var(--spacing-md);
    padding: 10px 20px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: var(--border-radius-sm);
    cursor: pointer;
    font-size: var(--font-size-sm);
  }
  
  .pagination {
    display: flex;
    justify-content: flex-end;
    gap: var(--spacing-sm);
    padding: var(--spacing-md) var(--spacing-xl);
    background: white;
    border-top: 1px solid var(--gray-200);
    flex-shrink: 0;
  }
  
  .page-btn {
    padding: 8px 14px;
    border: 1px solid var(--gray-300);
    background: white;
    border-radius: var(--border-radius-sm);
    cursor: pointer;
    font-size: var(--font-size-sm);
    transition: all 0.2s;
  }
  
  .page-btn:hover {
    background: var(--gray-50);
  }
  
  .page-btn.active {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
  }
  
  .page-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  @media (max-width: 768px) {
    .filter-bar {
      padding: var(--spacing-md);
    }
    
    .filter-inputs {
      flex-direction: column;
      align-items: stretch;
    }
    
    .filter-input-field {
      width: 100%;
    }
    
    .card-grid {
      grid-template-columns: 1fr;
      padding: var(--spacing-md);
    }
    
    .kanban-column {
      min-width: 280px;
    }
    
    .table-container {
      padding: var(--spacing-md);
    }
    
    .page-title {
      font-size: var(--font-size-lg);
    }
  }
`;

const mapQuotation = (raw) => {
  const customerInitial = raw.customer?.[0]?.toUpperCase() || '?';
  const initials = customerInitial;

  const grandTotal = raw.grand_total != null
    ? `₹${Number(raw.grand_total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
    : '₹0.00';

  const status = raw.status || 'Draft';

  return {
    ...raw,
    id: raw.id,
    customer: raw.customer || 'Unknown Customer',
    status: status,
    date: raw.date ? new Date(raw.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A',
    company: raw.company || '—',
    grandTotal: grandTotal,
    series: raw.series || `SAL-QTN-${new Date().getFullYear()}-${String(raw.id).padStart(5, '0')}`,
    initials,
    isFavorite: raw.is_favorite || false,
    commentCount: raw.comment_count || 0,
    timeElapsed: calculateTimeElapsed(raw.created_at),
    rawDate: raw.date,
    quotationTo: raw.quotation_to || 'Customer',
  };
};

const calculateTimeElapsed = (createdAt) => {
  if (!createdAt) return 'N/A';
  const created = new Date(createdAt);
  const now = new Date();
  const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d`;
};

const QuotationList = ({ currentModule }) => {
  const permissions = usePermissions();
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedQuotations, setSelectedQuotations] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [filters, setFilters] = useState({
    id: '',
    customer: '',
    company: '',
    series: '',
  });
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showListMoreOptions, setShowListMoreOptions] = useState(false);
  const listMoreOptionsRef = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (listMoreOptionsRef.current && !listMoreOptionsRef.current.contains(e.target)) {
        setShowListMoreOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const itemsPerPage = 10;
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const oppIdParam = queryParams.get('opportunity_id');

  const handleQuotationClick = (quotation) => {
    navigate(`/quotations/${quotation.id}`);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedQuotations(paginatedQuotations.map(q => q.id));
      setShowBulkActions(true);
    } else {
      setSelectedQuotations([]);
      setShowBulkActions(false);
    }
  };

  const handleSelectQuotation = (quotationId, e) => {
    e.stopPropagation();
    setSelectedQuotations(prev => {
      const newSelection = prev.includes(quotationId)
        ? prev.filter(id => id !== quotationId)
        : [...prev, quotationId];
      setShowBulkActions(newSelection.length > 0);
      return newSelection;
    });
  };

  const handleBulkDelete = async () => {
    const submittedQuots = quotations.filter(q => selectedQuotations.includes(q.id) && (q.status === 'Submitted' || q.docstatus === 1));
    if (submittedQuots.length > 0) {
      alert(`Cannot delete ${submittedQuots.length} submitted document(s). Please cancel them first before deleting.`);
      return;
    }

    if (!window.confirm(`Delete ${selectedQuotations.length} quotations?`)) return;

    setDeleteLoading(true);
    let failedCount = 0;
    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error('No authentication token');

      for (const quotationId of selectedQuotations) {
        const url = `${API_BASE_URL}/quotations/${quotationId}`;
        const response = await fetch(url, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) failedCount++;
      }

      if (failedCount === 0) {
        setQuotations(prev => prev.filter(q => !selectedQuotations.includes(q.id)));
        setSelectedQuotations([]);
        setShowBulkActions(false);
        setSuccessMessage(`${selectedQuotations.length} quotations deleted successfully`);
      } else {
        setSuccessMessage(`Deleted ${selectedQuotations.length - failedCount} out of ${selectedQuotations.length}. Check console for errors.`);
      }
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error('Bulk delete error:', err);
      setError(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleFavorite = (quotationId, e) => {
    e.stopPropagation();
    setQuotations(prev => prev.map(q =>
      q.id === quotationId ? { ...q, isFavorite: !q.isFavorite } : q
    ));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setIsFilterActive(Object.values({ ...filters, [name]: value }).some(v => v !== ''));
  };

  const clearFilters = () => {
    setFilters({ id: '', customer: '', company: '', series: '' });
    setStatusFilter('all');
    setSearchTerm('');
    setIsFilterActive(false);
  };

  const handleDeleteQuotation = async (quotationId, event) => {
    if (event) event.stopPropagation();

    const quotation = quotations.find(q => q.id === quotationId);
    if (quotation && (quotation.status === 'Submitted' || quotation.docstatus === 1)) {
      alert('Cannot delete a submitted document. Please cancel it first before deleting.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this quotation?')) return;

    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      // No trailing slash — backend route is /api/quotations/{id} (no slash)
      // A trailing slash causes a 307 redirect which drops the Authorization header
      const url = `${API_BASE_URL}/quotations/${quotationId}`;
      console.log('DELETE request to:', url);

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server responded with ${response.status}: ${errorText}`);
      }

      // Remove from UI
      setQuotations(prev => prev.filter(q => q.id !== quotationId));
      setSuccessMessage('Quotation deleted successfully');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error('Delete error:', err);
      setError(err.message);
      setSuccessMessage(`Delete failed: ${err.message}`);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 5000);
    } finally {
      setDeleteLoading(false);
    }
  };

  const fetchQuotations = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) {
        console.error("Token is missing!");
        return;
      }

      const [quotationsRes, customersRes, leadsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/quotations/`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/customers/`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/leads`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      if (quotationsRes.status === 403) throw new Error('403');
      if (!quotationsRes.ok) throw new Error(`Failed to fetch quotations: ${quotationsRes.status}`);

      const data = await quotationsRes.json();
      let customers = [];
      let leads = [];

      if (customersRes.ok) {
        const custData = await customersRes.json();
        // Handle both array and paginated {data: [...]} response
        customers = Array.isArray(custData) ? custData : (custData.data || custData.customers || []);
      }
      if (leadsRes.ok) {
        const leadData = await leadsRes.json();
        leads = Array.isArray(leadData) ? leadData : (leadData.data || leadData.leads || []);
      }

      const raw = data.data || data;
      let mappedQuots = (Array.isArray(raw) ? raw : [raw]).map(mapQuotation);
      if (oppIdParam) {
        mappedQuots = mappedQuots.filter(q => String(q.opportunity) === String(oppIdParam) || String(q.opportunity_id) === String(oppIdParam));
      }
      mappedQuots = mappedQuots.map(q => {
        let displayName = q.customer;
        if (q.quotationTo === 'Customer') {
          // Match by id OR by customer_name (in case the field stores the name directly)
          const c = customers.find(c => c.id === q.customer || c.customer_name === q.customer);
          if (c) displayName = c.customer_name || c.full_name || c.name || q.customer;
        } else {
          // quotation_to === 'Lead': customer field stores the lead UUID
          const l = leads.find(l => String(l.id) === String(q.customer));
          if (l) {
            // Lead schema uses full_name, or construct from first_name + last_name
            displayName = l.full_name || [l.first_name, l.last_name].filter(Boolean).join(' ') || q.customer;
          }
        }
        return { ...q, customer: displayName };
      });
      setQuotations(mappedQuots);
    } catch (err) {
      console.error('Error fetching quotations:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  const filteredQuotations = quotations.filter(quotation => {
    const matchesSearch = searchTerm === '' ||
      quotation.customer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.series?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || quotation.status === statusFilter;
    const matchesId = filters.id === '' || quotation.id?.toString().includes(filters.id);
    const matchesCustomer = filters.customer === '' || quotation.customer?.toLowerCase().includes(filters.customer.toLowerCase());
    const matchesCompany = filters.company === '' || quotation.company?.toLowerCase().includes(filters.company.toLowerCase());
    const matchesSeries = filters.series === '' || quotation.series?.toLowerCase().includes(filters.series.toLowerCase());

    return matchesSearch && matchesStatus && matchesId && matchesCustomer && matchesCompany && matchesSeries;
  });

  const sortedQuotations = [...filteredQuotations].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (sortField === 'grandTotal') {
      aVal = parseFloat(String(a.grandTotal).replace(/[^0-9.-]/g, '')) || 0;
      bVal = parseFloat(String(b.grandTotal).replace(/[^0-9.-]/g, '')) || 0;
    } else if (sortField === 'date') {
      aVal = new Date(a.rawDate || 0).getTime();
      bVal = new Date(b.rawDate || 0).getTime();
    } else if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = (bVal || '').toLowerCase();
    }
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedQuotations.length / itemsPerPage);
  const paginatedQuotations = sortedQuotations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Ordered': return 'status-ordered';
      case 'Submitted': return 'status-submitted';
      case 'Draft': return 'status-draft';
      case 'Expired': return 'status-expired';
      case 'Lost': return 'status-lost';
      default: return 'status-draft';
    }
  };

  const RefreshIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 4v6h-6M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );

  const MoreIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );

  const HeartIcon = ({ filled }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "#ea4335" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );

  const CommentIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );

  const DeleteIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="app-container">
          <div className="main-content">
            <div className="loading-container"><div className="spinner" /></div>
          </div>
        </div>
      </>
    );
  }

  if (error && quotations.length === 0) {
    const isUnauthorized = error === '403';
    return (
      <>
        <style>{css}</style>
        <div className="app-container">
          <div className="main-content">
            <div className="error-container">
              <div style={{
                textAlign: 'center',
                padding: '48px 32px',
                background: 'white',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                maxWidth: '420px',
                margin: 'auto',
              }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: isUnauthorized ? '#fef3e2' : '#fce8e6',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px', fontSize: 28,
                }}>
                  {isUnauthorized ? '🔒' : '⚠️'}
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0f172a', marginBottom: 10 }}>
                  {isUnauthorized ? 'Access Denied' : 'Something went wrong'}
                </h2>
                <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24, lineHeight: 1.6 }}>
                  {isUnauthorized
                    ? "You don't have permission to view quotations. Please contact your administrator."
                    : `Error: ${error}`}
                </p>
                {!isUnauthorized && (
                  <button
                    onClick={fetchQuotations}
                    style={{
                      padding: '10px 24px', background: '#099268', color: 'white',
                      border: 'none', borderRadius: '6px', cursor: 'pointer',
                      fontSize: '14px', fontWeight: '500',
                    }}
                  >
                    Retry
                  </button>
                )}
                {isUnauthorized && (
                  <button
                    onClick={() => navigate('/dashboard')}
                    style={{
                      padding: '10px 24px', background: '#f1f5f9', color: '#475569',
                      border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer',
                      fontSize: '14px', fontWeight: '500',
                    }}
                  >
                    Go to Dashboard
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Kanban columns for quotation statuses
  const kanbanColumns = {
    'Draft': filteredQuotations.filter(q => q.status === 'Draft'),
    'Submitted': filteredQuotations.filter(q => q.status === 'Submitted'),
    'Ordered': filteredQuotations.filter(q => q.status === 'Ordered'),
    'Expired': filteredQuotations.filter(q => q.status === 'Expired'),
    'Lost': filteredQuotations.filter(q => q.status === 'Lost'),
  };

  return (
    <>
      <style>{css}</style>
      <div className="app-container">

        <div className="main-content">
          {/* Top Bar */}
          <div className="top-bar">
            <h2 className="page-title">{pluralize(getDoctypeAlias('Quotation'))}</h2>
            <div className="top-bar-actions">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
              </select>

              <div className="action-icons">
                <button className="icon-btn" onClick={fetchQuotations} title="Refresh">
                  <RefreshIcon />
                </button>

                <div style={{ position: 'relative' }} ref={listMoreOptionsRef}>
                  <button
                    className="icon-btn"
                    title="More Actions"
                    onClick={() => setShowListMoreOptions(!showListMoreOptions)}
                  >
                    <MoreIcon />
                  </button>
                  {showListMoreOptions && (
                    <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', padding: '8px 0', minWidth: '160px', zIndex: 100 }}>
                      <div
                        style={{ padding: '8px 16px', fontSize: '14px', fontWeight: '500', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                        onClick={() => { setShowCustomizeModal(true); setShowListMoreOptions(false); }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                      >
                        ⚙ Customize
                      </div>
                      {selectedQuotations.length > 0 && (
                        <>
                          <div
                            style={{ padding: '8px 16px', fontSize: '14px', fontWeight: '500', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', borderTop: '1px solid #f1f5f9' }}
                            onClick={() => { setShowListMoreOptions(false); handleBulkDelete(); }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#fef2f2'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                          >
                            🗑 Delete Selected ({selectedQuotations.length})
                          </div>
                          <div
                            style={{ padding: '8px 16px', fontSize: '14px', fontWeight: '500', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                            onClick={() => { setShowListMoreOptions(false); setSelectedQuotations([]); setShowBulkActions(false); }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                          >
                            ✕ Clear Selection
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                {selectedQuotations.length > 0 && (
                  <button
                    className="btn btn-primary"
                    style={{ background: '#ef4444', borderColor: '#ef4444' }}
                    onClick={handleBulkDelete}
                  >
                    Delete Selected ({selectedQuotations.length})
                  </button>
                )}
                <button className="btn btn-primary" onClick={() => {
                  sessionStorage.removeItem('quotationCreateFormState');
                  navigate('/quotations/new');
                }}>
                  + Add Quotation
                </button>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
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
                  name="customer"
                  className="filter-input-field"
                  placeholder="Customer Name"
                  value={filters.customer}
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
                <input
                  type="text"
                  name="series"
                  className="filter-input-field"
                  placeholder="Series"
                  value={filters.series}
                  onChange={handleFilterChange}
                />

                <select className="status-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="Draft">Draft</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Ordered">Ordered</option>
                  <option value="Expired">Expired</option>
                  <option value="Lost">Lost</option>
                </select>
              </div>
            </div>

            <div className="filter-row">
              <div className="filter-inputs">
                <div className="search-wrapper" style={{ position: 'relative' }}>
                  <input
                    type="text"
                    className="filter-input-field"
                    placeholder="Search quotations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '200px' }}
                  />
                </div>

                {isFilterActive && (
                  <span className="active-filter" onClick={clearFilters}>
                    Clear Filters ✕
                  </span>
                )}

                <button className="sort-button" onClick={() => handleSort('date')}>
                  Date
                  {sortField === 'date' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </button>
                <button className="sort-button" onClick={() => handleSort('grandTotal')}>
                  Grand Total
                  {sortField === 'grandTotal' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </button>
              </div>
            </div>
          </div>

          {/* Table View */}
          {viewMode === 'table' && (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="checkbox-cell">
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={paginatedQuotations.length > 0 && selectedQuotations.length === paginatedQuotations.length}
                      />
                    </th>
                    <th onClick={() => handleSort('customer')}>Customer Name</th>
                    <th onClick={() => handleSort('status')}>Status</th>
                    <th onClick={() => handleSort('date')}>Date</th>

                    <th onClick={() => handleSort('grandTotal')} className="text-end">Grand Total</th>
                    <th onClick={() => handleSort('series')}>ID</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedQuotations.map((quotation) => (
                    <tr key={quotation.id}>
                      <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedQuotations.includes(quotation.id)}
                          onChange={(e) => handleSelectQuotation(quotation.id, e)}
                        />
                      </td>
                      <td onClick={() => handleQuotationClick(quotation)} style={{ cursor: 'pointer', fontWeight: 500 }}>
                        {quotation.customer}
                      </td>
                      <td onClick={() => handleQuotationClick(quotation)}>
                        <span className={`status-badge ${getStatusClass(quotation.status)}`}>
                          {quotation.status}
                        </span>
                      </td>
                      <td onClick={() => handleQuotationClick(quotation)}>{quotation.date}</td>

                      <td onClick={() => handleQuotationClick(quotation)} className="text-end">{quotation.grandTotal}</td>
                      <td onClick={() => handleQuotationClick(quotation)}>{quotation.series}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="table-meta">
                          <span className="time-elapsed">{quotation.timeElapsed}</span>
                          <span className="comment-count">
                            <CommentIcon /> {quotation.commentCount}
                          </span>
                          <button
                            className={`favorite-btn ${quotation.isFavorite ? 'active' : ''}`}
                            onClick={(e) => handleToggleFavorite(quotation.id, e)}
                          >
                            <HeartIcon filled={quotation.isFavorite} />
                          </button>
                          <button
                            className="delete-btn-small"
                            onClick={(e) => handleDeleteQuotation(quotation.id, e)}
                            disabled={deleteLoading}
                          >
                            <DeleteIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {totalPages > 1 && (
                <div className="pagination">
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                    Previous
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>
                      {i + 1}
                    </button>
                  ))}
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                    Next
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Card View */}
          {viewMode === 'card' && (
            <div className="card-grid">
              {paginatedQuotations.map((quotation) => (
                <div key={quotation.id} className="quotation-card" onClick={() => handleQuotationClick(quotation)}>
                  <div className="card-header">
                    <div className="card-avatar">{quotation.initials}</div>
                    <div className="card-title">
                      <h3>{quotation.customer}</h3>
                      <p>{quotation.series} · {quotation.company}</p>
                    </div>
                  </div>
                  <div className="card-details">
                    <div className="detail-item">
                      <div className="detail-label">Status</div>
                      <div className="detail-value">{quotation.status}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Grand Total</div>
                      <div className="detail-value">{quotation.grandTotal}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Date</div>
                      <div className="detail-value">{quotation.date}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Company</div>
                      <div className="detail-value">{quotation.company}</div>
                    </div>
                  </div>
                  <div className="card-footer">
                    <div className="tags">
                      <span className="tag">ID: {quotation.id}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        className="delete-btn-small"
                        onClick={(e) => handleDeleteQuotation(quotation.id, e)}
                        disabled={deleteLoading}
                      >
                        <DeleteIcon />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {totalPages > 1 && (
                <div className="pagination" style={{ gridColumn: '1 / -1' }}>
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                    Previous
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>
                      {i + 1}
                    </button>
                  ))}
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                    Next
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Kanban View */}
          {viewMode === 'kanban' && (
            <div className="kanban-board">
              {Object.entries(kanbanColumns).map(([status, statusQuotations]) => (
                <div key={status} className="kanban-column">
                  <div className="column-header">
                    <span>{status}</span>
                    <span className="column-count">{statusQuotations.length}</span>
                  </div>
                  <div className="column-cards">
                    {statusQuotations.map(quotation => (
                      <div key={quotation.id} className="kanban-card">
                        <div className="kanban-card-header">
                          <div className="kanban-card-content" onClick={() => handleQuotationClick(quotation)}>
                            <div className="kanban-card-title">{quotation.customer}</div>
                            <div className="kanban-card-company">{quotation.company}</div>
                            <div className="kanban-card-value">{quotation.grandTotal}</div>
                          </div>
                          <button
                            className="delete-btn-small"
                            onClick={(e) => handleDeleteQuotation(quotation.id, e)}
                            disabled={deleteLoading}
                          >
                            <DeleteIcon />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Quotation"
        defaultSections={QUOTATION_DEFAULT_SECTIONS}
        onSave={() => {
          setSuccessMessage("Form layout saved");
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
        }}
      />

      {/* Success Toast */}
      {showSuccess && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24,
          background: '#f8f9fa',
          color: '#495057',
          padding: '10px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: '500',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #e9ecef',
          animation: 'fadeIn 0.3s ease', zIndex: 1000,
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34a853" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            {successMessage}
          </span>
        </div>
      )}
    </>
  );
};

export default QuotationList;
