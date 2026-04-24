import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import Sidebar from "../Sidebar";  // Add this import

const css = `
  /* Modern Design System - Frappe Inspired */
  :root {
    --primary: #2490ef;
    --primary-dark: #1a6db8;
    --primary-light: #e8f4ff;
    --secondary: #6c757d;
    --success: #34a853;
    --warning: #fbbc04;
    --danger: #ea4335;
    --info: #00acc1;
    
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
    
    /* Increased font sizes for better readability */
    --font-size-xs: 13px;
    --font-size-sm: 15px;
    --font-size-base: 16px;
    --font-size-md: 18px;
    --font-size-lg: 20px;
    --font-size-xl: 24px;
    --font-size-2xl: 28px;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: var(--font-sans);
    font-size: var(--font-size-base);
    line-height: 1.5;
    color: var(--gray-800);
    background: var(--gray-50);
  }

  .app-container {
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  .sidebar {
    width: 260px;
    background: white;
    border-right: 1px solid var(--gray-200);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    flex-shrink: 0;
  }

  .sidebar-header {
    padding: var(--spacing-xl);
    border-bottom: 1px solid var(--gray-200);
  }

  .sidebar-header h1 {
    font-size: var(--font-size-lg);
    font-weight: 600;
    color: var(--gray-900);
    margin-bottom: var(--spacing-xs);
  }

  .sidebar-header p {
    font-size: var(--font-size-xs);
    color: var(--gray-600);
  }

  .nav-items {
    flex: 1;
    padding: var(--spacing-md) 0;
  }

  .nav-item {
    padding: 12px var(--spacing-xl);
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--gray-700);
    cursor: pointer;
    transition: all 0.2s;
    border-left: 3px solid transparent;
    font-size: var(--font-size-sm);
  }

  .nav-item:hover {
    background: var(--gray-50);
    color: var(--primary);
  }

  .nav-item.active {
    background: var(--primary-light);
    color: var(--primary);
    border-left-color: var(--primary);
    font-weight: 500;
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
    padding: 20px var(--spacing-xl);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .page-title {
    font-size: var(--font-size-2xl);
    font-weight: 600;
    color: var(--gray-900);
  }

  .top-bar-actions {
    display: flex;
    gap: var(--spacing-md);
    align-items: center;
  }

  .btn {
    padding: 10px 20px;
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
    padding: 20px var(--spacing-xl);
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
    padding: 10px 16px;
    border: 1px solid var(--gray-300);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    width: 180px;
    background: white;
  }
  
  .filter-input-field:focus {
    outline: none;
    border-color: var(--primary);
  }
  
  .active-filter {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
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
  
  .view-dropdown {
    padding: 10px 18px;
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
  
  /* Table Styles */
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
    padding: 18px 20px;
    font-size: var(--font-size-sm);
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
    padding: 18px 20px;
    border-bottom: 1px solid var(--gray-200);
    font-size: var(--font-size-base);
  }
  
  .data-table tr:hover {
    background: var(--gray-50);
    cursor: pointer;
  }
  
  .checkbox-cell {
    width: 50px;
    text-align: center;
  }
  
  .checkbox-cell input {
    width: 18px;
    height: 18px;
    cursor: pointer;
  }
  
  .table-meta {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  
  .time-elapsed {
    font-size: var(--font-size-sm);
    color: var(--gray-500);
  }
  
  .comment-count {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--font-size-sm);
    color: var(--gray-600);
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
  
  /* Card View Styles */
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-y: auto;
  }
  
  .salutation-card {
    background: white;
    border: 1px solid var(--gray-200);
    border-radius: var(--border-radius);
    padding: var(--spacing-lg);
    transition: all 0.2s;
    cursor: pointer;
  }
  
  .salutation-card:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }
  
  .card-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: var(--spacing-md);
  }
  
  .card-avatar {
    width: 56px;
    height: 56px;
    background: var(--primary-light);
    color: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: var(--font-size-xl);
  }
  
  .card-title h3 {
    font-size: var(--font-size-lg);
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
    font-size: var(--font-size-base);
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
    padding: 4px 12px;
    background: var(--gray-100);
    border-radius: 6px;
    font-size: var(--font-size-xs);
    color: var(--gray-600);
  }
  
  /* Kanban View Styles */
  .kanban-board {
    display: flex;
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-x: auto;
    flex: 1;
    align-items: flex-start;
  }
  
  .kanban-column {
    min-width: 350px;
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
    font-size: var(--font-size-md);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .column-count {
    background: var(--gray-200);
    padding: 4px 12px;
    border-radius: 20px;
    font-size: var(--font-size-sm);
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
    font-size: var(--font-size-md);
    margin-bottom: 6px;
  }
  
  .kanban-card-id {
    font-size: var(--font-size-sm);
    color: var(--gray-600);
    margin-bottom: 8px;
  }
  
  .kanban-card-date {
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--gray-800);
  }
  
  /* Pagination */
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
    padding: 8px 16px;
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
  }
  
  .retry-btn {
    margin-top: var(--spacing-md);
    padding: 10px 20px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: var(--border-radius-sm);
    cursor: pointer;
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
    
    .table-container {
      padding: var(--spacing-md);
    }
    
    .sidebar {
      display: none;
    }
  }
`;

const DeleteIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M10 11v5M14 11v5" />
  </svg>
);

const RefreshIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 4v6h-6M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const MoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </svg>
);

const CommentIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const calculateTimeElapsed = (createdAt) => {
  if (!createdAt) return '—';
  const created = new Date(createdAt + 'Z'); // add 'Z' here
  const now = new Date();
  const diffMins = Math.floor((now - created) / (1000 * 60));
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  const date = new Date(dateString + 'Z'); // 'Z' tells JS it's UTC
  if (isNaN(date)) return '—';
  return date.toLocaleDateString('en-IN', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit',
    timeZone: 'Asia/Kolkata'
  });
};

export default function SalutationListPage({ currentModule = "salutations" }) {
  const navigate = useNavigate();
  const [salutations, setSalutations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedSalutations, setSelectedSalutations] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [filters, setFilters] = useState({
    id: '',
  });
  const [isFilterActive, setIsFilterActive] = useState(false);

  const itemsPerPage = 10;

  useEffect(() => {
    fetchSalutations();
  }, []);

  const fetchSalutations = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/salutations/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log(data[0]);
        const formattedSalutations = data.map(salutation => ({
          ...salutation,
          timeElapsed: calculateTimeElapsed(salutation.created_at),
          commentCount: salutation.comments?.length || 0,
          initials: salutation.name.charAt(0).toUpperCase(),
        }));
        setSalutations(formattedSalutations);
      } else {
        throw new Error('Failed to fetch salutations');
      }
    } catch (err) {
      console.error("Error fetching salutations:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSalutation = async (salutationId, event) => {
    if (event) event.stopPropagation();
    if (window.confirm('Are you sure you want to delete this salutation?')) {
      setDeleteLoading(true);
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/api/salutations/${salutationId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) throw new Error(`Failed to delete salutation: ${response.status}`);
        
        setSalutations(prevSalutations => prevSalutations.filter(s => s.id !== salutationId));
        setSuccessMessage('Salutation deleted successfully');
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } catch (err) {
        console.error('Error deleting salutation:', err);
        setError(err.message);
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Delete ${selectedSalutations.length} salutations?`)) {
      setDeleteLoading(true);
      try {
        const token = localStorage.getItem('access_token');
        for (const salutationId of selectedSalutations) {
          await fetch(`${API_BASE_URL}/api/salutations/${salutationId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
        }
        setSalutations(prev => prev.filter(s => !selectedSalutations.includes(s.id)));
        setSelectedSalutations([]);
        setShowBulkActions(false);
        setSuccessMessage(`${selectedSalutations.length} salutations deleted successfully`);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } catch (err) {
        console.error('Error bulk deleting salutations:', err);
        setError(err.message);
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  const handleSalutationClick = (salutation) => {
    navigate(`/salutations/${salutation.id}`);
  };

  const handleAddClick = () => {
    navigate('/salutations/new');
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedSalutations(paginatedSalutations.map(s => s.id));
      setShowBulkActions(true);
    } else {
      setSelectedSalutations([]);
      setShowBulkActions(false);
    }
  };

  const handleSelectSalutation = (salutationId, e) => {
    e.stopPropagation();
    setSelectedSalutations(prev => {
      const newSelection = prev.includes(salutationId)
        ? prev.filter(id => id !== salutationId)
        : [...prev, salutationId];
      setShowBulkActions(newSelection.length > 0);
      return newSelection;
    });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setIsFilterActive(value !== '');
  };

  const clearFilters = () => {
    setFilters({ id: '' });
    setSearchTerm('');
    setIsFilterActive(false);
  };

  // Apply filters
  const filteredSalutations = salutations.filter(salutation => {
    const matchesSearch = searchTerm === '' ||
      salutation.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesId = filters.id === '' || salutation.id.toString().includes(filters.id);
    
    return matchesSearch && matchesId;
  });

  const sortedSalutations = [...filteredSalutations].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    
    if (sortField === 'name') {
      aVal = aVal?.toLowerCase() || '';
      bVal = bVal?.toLowerCase() || '';
    } else if (sortField === 'createdAt') {
      aVal = new Date(a.created_at || 0);
      bVal = new Date(b.created_at || 0);
    } else if (sortField === 'commentCount') {
      aVal = a.commentCount || 0;
      bVal = b.commentCount || 0;
    } else if (sortField === 'id') {
      aVal = a.id || 0;
      bVal = b.id || 0;
    }
    
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedSalutations.length / itemsPerPage);
  const paginatedSalutations = sortedSalutations.slice(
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

  // Kanban columns (by first letter of salutation name)
  const kanbanColumns = {};
  filteredSalutations.forEach(salutation => {
    const firstLetter = salutation.name.charAt(0).toUpperCase();
    if (!kanbanColumns[firstLetter]) {
      kanbanColumns[firstLetter] = [];
    }
    kanbanColumns[firstLetter].push(salutation);
  });

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="app-container">
          <Sidebar currentModule={currentModule} navigate={navigate} />
          <div className="main-content">
            <div className="loading-container"><div className="spinner" /></div>
          </div>
        </div>
      </>
    );
  }

  if (error && salutations.length === 0) {
    return (
      <>
        <style>{css}</style>
        <div className="app-container">
          <Sidebar currentModule={currentModule} navigate={navigate} />
          <div className="main-content">
            <div className="error-container">
              <div className="error-message">
                <p>Error loading salutations: {error}</p>
                <button className="retry-btn" onClick={fetchSalutations}>Retry</button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <Sidebar currentModule={currentModule} navigate={navigate} />

        <div className="main-content">
          {/* Top Bar */}
          <div className="top-bar">
            <h2 className="page-title">Salutations</h2>
            <div className="top-bar-actions">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
              </select>
              
              <div className="action-icons">
                <button className="icon-btn" onClick={fetchSalutations} title="Refresh">
                  <RefreshIcon />
                </button>
                <button className="icon-btn" title="More Actions">
                  <MoreIcon />
                </button>
              </div>
              
              <button className="btn btn-primary" onClick={handleAddClick}>
                + Add Salutation
              </button>
            </div>
          </div>

          {/* Bulk Actions Bar */}
          {showBulkActions && viewMode === 'table' && (
            <div className="bulk-actions-bar">
              <span className="selected-count">{selectedSalutations.length} salutations selected</span>
              <div className="bulk-action-buttons">
                <button className="btn btn-secondary" onClick={handleBulkDelete} disabled={deleteLoading}>
                  Delete Selected
                </button>
                <button className="btn btn-secondary" onClick={() => setSelectedSalutations([])}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-row">
              <div className="filter-inputs">
                <input
                  type="text"
                  name="id"
                  className="filter-input-field"
                  placeholder="Filter by ID"
                  value={filters.id}
                  onChange={handleFilterChange}
                />
                
                <div className="search-wrapper" style={{ position: 'relative' }}>
                  <input
                    type="text"
                    className="filter-input-field"
                    placeholder="Search salutations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '220px' }}
                  />
                </div>
                
                {isFilterActive && (
                  <span className="active-filter" onClick={clearFilters}>
                    Clear Filters ✕
                  </span>
                )}
                
                <button className="sort-button" onClick={() => handleSort('createdAt')}>
                  Created Date
                  {sortField === 'createdAt' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </button>
                
                <button className="sort-button" onClick={() => handleSort('name')}>
                  Name
                  {sortField === 'name' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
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
                        checked={paginatedSalutations.length > 0 && selectedSalutations.length === paginatedSalutations.length}
                      />
                    </th>
                    <th onClick={() => handleSort('id')}>ID</th>
                    <th onClick={() => handleSort('name')}>Salutation Name</th>
                    <th onClick={() => handleSort('createdAt')}>Created Date</th>
                    <th onClick={() => handleSort('commentCount')}>Comments</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedSalutations.map((salutation) => (
                    <tr key={salutation.id} onClick={() => handleSalutationClick(salutation)}>
                      <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedSalutations.includes(salutation.id)}
                          onChange={(e) => handleSelectSalutation(salutation.id, e)}
                        />
                      </td>
                      <td style={{ fontWeight: 500 }}>{salutation.id}</td>
                      <td>
                        <div style={{ fontWeight: 500, fontSize: 'var(--font-size-md)' }}>{salutation.name}</div>
                      </td>
                      <td>{formatDate(salutation.created_at)}</td>
                      <td>
                        <span className="comment-count">
                          <CommentIcon /> {salutation.commentCount}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="table-meta">
                          <span className="time-elapsed">{salutation.timeElapsed}</span>
                          <button
                            className="delete-btn-small"
                            onClick={(e) => handleDeleteSalutation(salutation.id, e)}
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
              {paginatedSalutations.map((salutation) => (
                <div key={salutation.id} className="salutation-card" onClick={() => handleSalutationClick(salutation)}>
                  <div className="card-header">
                    <div className="card-avatar">{salutation.initials}</div>
                    <div className="card-title">
                      <h3>{salutation.name}</h3>
                      <p>ID: {salutation.id}</p>
                    </div>
                  </div>
                  <div className="card-details">
                    <div className="detail-item">
                      <div className="detail-label">Created Date</div>
                      <div className="detail-value">{formatDate(salutation.created_at)}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Comments</div>
                      <div className="detail-value">{salutation.commentCount}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Time Elapsed</div>
                      <div className="detail-value">{salutation.timeElapsed}</div>
                    </div>
                  </div>
                  <div className="card-footer">
                    <div className="tags">
                      <span className="tag">Salutation</span>
                    </div>
                    <button
                      className="delete-btn-small"
                      onClick={(e) => handleDeleteSalutation(salutation.id, e)}
                      disabled={deleteLoading}
                    >
                      <DeleteIcon />
                    </button>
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
              {Object.entries(kanbanColumns).sort().map(([letter, letterSalutations]) => (
                <div key={letter} className="kanban-column">
                  <div className="column-header">
                    <span>Starts with "{letter}"</span>
                    <span className="column-count">{letterSalutations.length}</span>
                  </div>
                  <div className="column-cards">
                    {letterSalutations.map(salutation => (
                      <div key={salutation.id} className="kanban-card">
                        <div className="kanban-card-header">
                          <div className="kanban-card-content" onClick={() => handleSalutationClick(salutation)}>
                            <div className="kanban-card-title">{salutation.name}</div>
                            <div className="kanban-card-id">ID: {salutation.id}</div>
                            <div className="kanban-card-date">{formatDate(salutation.created_at)}</div>
                          </div>
                          <button
                            className="delete-btn-small"
                            onClick={(e) => handleDeleteSalutation(salutation.id, e)}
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

      {/* Success Toast */}
      {showSuccess && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, background: '#f8f9fa', color: '#495057',
          padding: '12px 24px', borderRadius: '8px', fontSize: 'var(--font-size-sm)', fontWeight: '500',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #e9ecef',
          animation: 'fadeIn 0.3s ease', zIndex: 1000,
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#34a853" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            {successMessage}
          </span>
        </div>
      )}
    </>
  );
}