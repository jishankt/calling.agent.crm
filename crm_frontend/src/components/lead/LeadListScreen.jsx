import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { usePermissions, canViewLead } from "../../hooks/usePermissions";
import LeadReportView from "./LeadReportView";

const css = `
  /* --- Frappe/SaaS Inspired Design --- */
  :root {
    --primary: #0c9b63; /* KyleCRM Green */
    --primary-dark: #0a7d51;
    --primary-light: #e6f7ef;
    
    --gray-50: #f8f9fa;
    --gray-100: #f1f3f5;
    --gray-200: #e9ecef;
    --gray-300: #dee2e6;
    --gray-400: #ced4da;
    --gray-500: #adb5bd;
    --gray-600: #868e96;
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
    
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.06);
    --shadow-md: 0 4px 6px rgba(0,0,0,0.06);
    --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
    --font-sans: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }
  Body {
    font-family: var(--font-sans);
    font-size: 14px;
    color: var(--gray-700);
    background: #f8f9fa;
  }

  .app-container {
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  /* Main Layout */
  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #f8f9fa;
  }

  /* 1. Top Breadcrumb & Search Bar */
  .top-header {
    background: #ffffff;
    padding: 10px var(--spacing-xl);
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--gray-200);
    flex-shrink: 0;
  }

  .breadcrumb-area {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--gray-500);
  }

  .breadcrumb-separator { color: var(--gray-300); }
  .breadcrumb-current { color: var(--gray-800); font-weight: 500; }

  .header-actions-area {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .global-search {
    display: flex;
    align-items: center;
    background: white;
    border: 1px solid var(--gray-200);
    border-radius: 20px;
    padding: 6px 14px;
    width: 240px;
    transition: all 0.2s;
  }
  .global-search:focus-within { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(12, 155, 99, 0.1); }
  .global-search svg { color: var(--gray-400); width: 16px; height: 16px; margin-right: 8px; }
  .global-search input {
    border: none; outline: none; background: transparent;
    font-size: 13px; width: 100%; color: var(--gray-700);
  }
  .global-search input::placeholder { color: var(--gray-400); }
  .kbd-hint {
    font-size: 10px; color: var(--gray-400); background: var(--gray-100);
    padding: 2px 6px; border-radius: 4px; border: 1px solid var(--gray-200);
    margin-left: auto; white-space: nowrap;
  }

  .user-badge {
    display: flex; align-items: center; gap: 8px;
    cursor: pointer;
  }
  .user-avatar-sm {
    width: 32px; height: 32px; border-radius: 50%;
    background: #7048e8; color: white;
    display: flex; align-items: center; justify-content: center;
    font-weight: 600; font-size: 14px;
  }
  .user-details { display: flex; flex-direction: column; line-height: 1.2; }
  .user-name { font-size: 13px; font-weight: 600; color: var(--gray-800); }
  .user-role { font-size: 10px; color: var(--primary); font-weight: 600; text-transform: uppercase; }

  /* 2. Page Title & Action Bar */
  .page-action-bar {
    padding: 24px var(--spacing-xl) 16px var(--spacing-xl);
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8f9fa;
  }

  .page-title {
    font-size: 24px; font-weight: 700; color: var(--gray-900);
  }

  .action-group {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  /* View Toggle */
  .view-dropdown {
    background: white; border: 1px solid var(--gray-200);
    border-radius: 6px; padding: 8px 14px; font-size: 13px;
    color: var(--gray-700); cursor: pointer; outline: none;
  }
  .view-dropdown:focus { border-color: var(--primary); }

  /* Icons */
  .icon-btn {
    background: transparent; border: none; cursor: pointer;
    color: var(--gray-500); padding: 6px; border-radius: 6px;
    transition: all 0.2s; display: flex; align-items: center;
  }
  .icon-btn:hover { background: var(--gray-100); color: var(--gray-700); }
  .icon-btn svg { width: 18px; height: 18px; }

  /* Primary Pill Action Button */
  .btn-primary-pill {
    background: var(--primary); color: white;
    padding: 8px 16px; border-radius: 6px; border: none;
    font-size: 13px; font-weight: 600; cursor: pointer;
    display: flex; align-items: center; gap: 6px;
    transition: all 0.2s;
    white-space: nowrap;
  }
  .btn-primary-pill:hover { background: var(--primary-dark); }

  /* 3. Filter Bar - ALIGNED (single row, sort pinned top-right) */
.filter-bar {
  background: #f8f9fa;
  padding: 0 var(--spacing-xl) 20px var(--spacing-xl);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
  flex-wrap: nowrap;
  gap: 12px;
}

.filter-group-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: nowrap;
  flex: 1 1 auto;
  min-width: 0;
}

.filter-group-right {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

  /* UNIFORM HEIGHT & PILL SHAPE FOR BOTH LEFT AND RIGHT */
  .filter-input, 
  .status-select, 
  .sort-select {
    height: 40px; /* Forces identical height */
    border: 1px solid var(--gray-200);
    border-radius: 999px; /* Matches pill shape of inputs */
    font-size: 14px;
    background: white;
    color: var(--gray-700);
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    padding: 0 16px;
  }

  .filter-input:focus, 
  .status-select:focus, 
  .sort-select:focus { 
    border-color: var(--primary); 
    box-shadow: 0 0 0 3px rgba(12, 155, 99, 0.1); 
  }

  /* Specific widths for inputs */
.filter-input.id { width: 90px; flex-shrink: 1; min-width: 70px; }
.filter-input.name { width: 130px; flex-shrink: 1; min-width: 100px; }
.filter-input.org { width: 160px; flex-shrink: 1; min-width: 120px; }

  /* Dropdown arrow overrides - uniform for both */
  .status-select, .sort-select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 14px center;
    background-size: 16px;
    appearance: none;
    padding-right: 36px;
  }

  .status-select { min-width: 150px; }
  .sort-select { min-width: 160px; font-weight: 500; }

  /* 4. Table Container */
  .table-wrapper {
    flex: 1;
    overflow: auto;
    padding: 0 var(--spacing-xl) var(--spacing-xl) var(--spacing-xl);
  }

  .table-card {
    background: white;
    border: 1px solid var(--gray-200);
    border-radius: var(--border-radius);
    box-shadow: var(--shadow-sm);
    overflow: hidden;
  }

  /* 5. Table Design */
  .data-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  .data-table thead {
    background: #fafbfc;
    border-bottom: 1px solid var(--gray-200);
  }

  .data-table th {
    padding: 12px 16px;
    font-size: 11px;
    font-weight: 600;
    color: var(--gray-600);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .data-table th:first-child { width: 40px; padding-left: 24px; padding-right: 0; }
  .data-table th:last-child { width: 60px; text-align: center; padding-right: 24px; }

  .data-table tbody tr {
    border-bottom: 1px solid var(--gray-100);
    transition: background 0.15s;
    cursor: pointer;
  }
  .data-table tbody tr:last-child { border-bottom: none; }
  .data-table tbody tr:hover { background: var(--gray-50); }

  .data-table td {
    padding: 16px 16px;
    font-size: 14px;
    color: var(--gray-700);
    vertical-align: middle;
  }
  .data-table td:first-child { padding-left: 24px; }
  .data-table td:last-child { text-align: center; padding-right: 24px; }

  /* Row Data Styling */
  .row-checkbox {
    width: 16px; height: 16px; cursor: pointer;
    accent-color: var(--primary);
  }

  .lead-name { font-weight: 600; color: var(--gray-900); }
  .lead-company { font-size: 12px; color: var(--gray-400); margin-top: 2px; display: block; }

  .status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 130px;
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 500;
  }
  /* Status Colors */
  .status-lead { background: #e3f2fd; color: #1565c0; }
  .status-open { background: #fff3e0; color: #e65100; }
  .status-replied { background: #e8f5e9; color: #2e7d32; }
  .status-opportunity { background: #e8f0fe; color: #1967d2; }
  .status-quotation { background: #f3e5f5; color: #6a1b9a; }
  .status-lost { background: #fce8e6; color: #c5221f; }
  .status-interested { background: #fff9c4; color: #f57f17; }
  .status-converted { background: #e8f5e9; color: #1b5e20; }
  .status-do-not-contact { background: #efebe9; color: #5d4037; }

  .workspace-badge {
    background: #e8f5e9; color: #2e7d32;
    padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;
    display: inline-block;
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

  /* Pagination */
  .pagination {
    display: flex; justify-content: flex-end; gap: 6px;
    padding: 16px var(--spacing-xl);
    border-top: 1px solid var(--gray-200); background: white;
  }
  .page-btn {
    padding: 6px 12px; border: 1px solid var(--gray-200);
    background: white; border-radius: 6px; cursor: pointer;
    font-size: 13px; color: var(--gray-600);
  }
  .page-btn:hover { background: var(--gray-50); }
  .page-btn.active { background: var(--primary); color: white; border-color: var(--primary); }

  /* Loaders & Modals */
  .loading-container { display: flex; justify-content: center; align-items: center; height: 100%; }
  .spinner { border: 3px solid var(--gray-200); border-top: 3px solid var(--primary); border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; }
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  
  .success-toast {
    position: fixed; bottom: 24px; right: 24px;
    background: white; border: 1px solid var(--gray-200);
    border-left: 4px solid var(--primary);
    padding: 12px 20px; border-radius: var(--border-radius);
    box-shadow: var(--shadow-lg); display: flex; align-items: center; gap: 10px;
    font-size: 14px; color: var(--gray-800); font-weight: 500;
    z-index: 1000; animation: fadeIn 0.3s ease;
  }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  /* Card View Styles */
  .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: var(--spacing-lg); padding: var(--spacing-lg) var(--spacing-xl); overflow-y: auto; }
  .quotation-card { background: white; border: 1px solid var(--gray-200); border-radius: var(--border-radius); padding: var(--spacing-lg); transition: all 0.2s; cursor: pointer; }
  .quotation-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
  .card-header { display: flex; align-items: center; gap: 14px; margin-bottom: var(--spacing-md); }
  .card-avatar { width: 52px; height: 52px; background: var(--primary-light); color: var(--primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: var(--font-size-lg); }
  .card-title h3 { font-size: var(--font-size-md); font-weight: 600; margin-bottom: 6px; color: var(--gray-900); }
  .card-title p { font-size: var(--font-size-sm); color: var(--gray-600); }
  .card-details { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-md); margin-bottom: var(--spacing-md); }
  .detail-item { font-size: var(--font-size-sm); }
  .detail-label { color: var(--gray-500); margin-bottom: 6px; font-size: var(--font-size-xs); text-transform: uppercase; letter-spacing: 0.3px; }
  .detail-value { font-weight: 500; color: var(--gray-800); font-size: var(--font-size-sm); }
  .card-footer { display: flex; justify-content: space-between; align-items: center; padding-top: var(--spacing-md); border-top: 1px solid var(--gray-200); }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag { padding: 4px 10px; background: var(--gray-100); border-radius: 6px; font-size: var(--font-size-xs); color: var(--gray-600); }
  
  /* Kanban View Styles */
  .kanban-board { display: flex; gap: var(--spacing-lg); padding: var(--spacing-lg) var(--spacing-xl); overflow-x: auto; flex: 1; align-items: flex-start; }
  .kanban-column { min-width: 320px; background: var(--gray-100); border-radius: var(--border-radius); display: flex; flex-direction: column; max-height: 100%; }
  .column-header { padding: var(--spacing-md); background: white; border-radius: var(--border-radius) var(--border-radius) 0 0; border-bottom: 1px solid var(--gray-200); font-weight: 600; font-size: var(--font-size-sm); display: flex; justify-content: space-between; align-items: center; }
  .column-count { background: var(--gray-200); padding: 4px 10px; border-radius: 20px; font-size: var(--font-size-xs); font-weight: 500; }
  .column-cards { flex: 1; padding: var(--spacing-md); display: flex; flex-direction: column; gap: var(--spacing-sm); overflow-y: auto; min-height: 200px; }
  .kanban-card { background: white; border-radius: var(--border-radius-sm); padding: var(--spacing-md); border: 1px solid var(--gray-200); transition: all 0.2s; }
  .kanban-card:hover { box-shadow: var(--shadow-sm); border-color: var(--gray-300); }
  .kanban-card-header { display: flex; justify-content: space-between; align-items: flex-start; }
  .kanban-card-content { flex: 1; cursor: pointer; }
  .kanban-card-title { font-weight: 600; font-size: var(--font-size-sm); margin-bottom: 6px; }
  .kanban-card-company { font-size: var(--font-size-xs); color: var(--gray-600); margin-bottom: 10px; }
  .kanban-card-value { font-size: var(--font-size-sm); font-weight: 500; color: var(--gray-800); }
`;

/* Helper Functions */
const mapLead = (raw) => {
  const firstInitial = raw.first_name?.[0] || '';
  const lastInitial = raw.last_name?.[0] || '';
  const initials = (firstInitial + lastInitial).toUpperCase() || '?';
  const dealValue = raw.deal_value != null ? `?${Number(raw.deal_value).toLocaleString('en-IN')}` : 'N/A';
  const validStatuses = ['Lead', 'Open', 'Replied', 'Opportunity', 'Quotation', 'Lost Quotation', 'Interested', 'Converted', 'Do Not Contact'];
  const status = raw.status && validStatuses.includes(raw.status) ? raw.status : 'Lead';
  return {
    ...raw,
    name: raw.full_name || `${raw.first_name || ''} ${raw.last_name || ''}`.trim() || 'Unknown',
    initials, dealValue, status,
    company: raw.company || 'N/A',
    title: raw.job_title || '',
  };
};

export default function LeadListScreen({ currentModule }) {
  const permissions = usePermissions();
  const [leads, setLeads] = useState([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const [filters, setFilters] = useState({ id: '', name: '', organization: '' });
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const itemsPerPage = 10;
  const navigate = useNavigate();

  // --- API Functions ---
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      let adminCheck = false;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        adminCheck = payload.role === 'super_admin';
        setIsSuperAdmin(adminCheck);
      } catch (e) { /* ignore */ }

      const endpoint = adminCheck ? `${API_BASE_URL}/admin/all-leads` : `${API_BASE_URL}/leads`;
      const response = await fetch(endpoint, { headers: { 'Authorization': `Bearer ${token}` } });
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      const raw = data.data || data;
      setLeads(Array.isArray(raw) ? raw.map(mapLead) : [mapLead(raw)]);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedLeads(paginatedLeads.map((l) => l.id));
    } else {
      setSelectedLeads([]);
    }
  };

  const handleSelectLead = (leadId, e) => {
    e.stopPropagation();
    setSelectedLeads((prev) =>
      prev.includes(leadId)
        ? prev.filter((id) => id !== leadId)
        : [...prev, leadId]
    );
  };

  const handleDeleteLead = async (leadId, event) => {
    if (event) event.stopPropagation();
    if (!window.confirm('Delete this lead?')) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/leads/${leadId}`, {
        method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed");
      setLeads(prev => prev.filter(l => l.id !== leadId));
      setSuccessMessage('Lead deleted'); setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) { setError(err.message); } finally { setDeleteLoading(false); }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Delete ${selectedLeads.length} selected leads?`)) return;
    setDeleteLoading(true);
    let failedCount = 0;
    try {
      const token = localStorage.getItem('access_token');
      const deletePromises = selectedLeads.map(leadId => 
        fetch(`${API_BASE_URL}/leads/${leadId}`, {
          method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
        })
      );
      const responses = await Promise.all(deletePromises);
      failedCount = responses.filter(r => !r.ok).length;
      if (failedCount === 0) {
        setLeads(prev => prev.filter(l => !selectedLeads.includes(l.id)));
        setSelectedLeads([]);
        setSuccessMessage(`${selectedLeads.length} leads deleted`); setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        alert(`Failed to delete ${failedCount} leads.`);
      }
    } catch (err) {
      alert("Network error.");
    } finally {
      setDeleteLoading(false);
    }
  };

  useEffect(() => { fetchLeads(); }, []);

  const handleLeadClick = (lead) => {
    navigate(`/lead/${lead.id}${lead.company_schema ? `?schema=${lead.company_schema}` : ''}`);
  };

// --- Filtering Logic ---
  const filteredLeads = leads.filter(lead => {
    if (!canViewLead(permissions, lead.assigned_to, permissions.email)) return false;
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesId = filters.id === '' || lead.id?.toString().includes(filters.id);
    const matchesName = filters.name === '' || lead.name?.toLowerCase().includes(filters.name.toLowerCase());
    const matchesOrg = filters.organization === '' || lead.company?.toLowerCase().includes(filters.organization.toLowerCase());
    return matchesStatus && matchesId && matchesName && matchesOrg;
  });

  const sortedLeads = [...filteredLeads].sort((a, b) => {
    let aVal = a[sortField] || '', bVal = b[sortField] || '';
    if (sortField === 'created_at') {
      aVal = aVal ? new Date(aVal).getTime() : 0;
      bVal = bVal ? new Date(bVal).getTime() : 0;
    }
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedLeads.length / itemsPerPage);
  const paginatedLeads = sortedLeads.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getStatusClass = (status) => {
    const map = {
      'Lead': 'status-lead', 'Open': 'status-open', 'Replied': 'status-replied',
      'Opportunity': 'status-opportunity', 'Quotation': 'status-quotation',
      'Lost Quotation': 'status-lost', 'Interested': 'status-interested',
      'Converted': 'status-converted', 'Do Not Contact': 'status-do-not-contact'
    };
    return map[status] || 'status-lead';
  };

  const kanbanColumns = {
    'Lead': filteredLeads.filter(l => l.status === 'Lead'),
    'Open': filteredLeads.filter(l => l.status === 'Open'),
    'Replied': filteredLeads.filter(l => l.status === 'Replied'),
    'Opportunity': filteredLeads.filter(l => l.status === 'Opportunity'),
    'Quotation': filteredLeads.filter(l => l.status === 'Quotation'),
    'Lost Quotation': filteredLeads.filter(l => l.status === 'Lost Quotation'),
    'Interested': filteredLeads.filter(l => l.status === 'Interested'),
    'Converted': filteredLeads.filter(l => l.status === 'Converted'),
    'Do Not Contact': filteredLeads.filter(l => l.status === 'Do Not Contact')
  };

  // --- Icons ---
  const SearchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;
  const RefreshIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>;
  const MoreIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" /></svg>;
  const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;
  const TrashIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        
        <div className="main-content">
          {/* 2. Page Title & Action Buttons */}
          <div className="page-action-bar">
            <h1 className="page-title">{pluralize(getDoctypeAlias('Lead'))}</h1>
            <div className="action-group">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button className="icon-btn" onClick={fetchLeads}><RefreshIcon /></button>

              <div style={{ position: 'relative' }}>
                <button className="icon-btn" onClick={() => setShowMoreMenu(!showMoreMenu)}><MoreIcon /></button>
                {showMoreMenu && (
                  <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 4, background: 'white', border: '1px solid var(--gray-200)', borderRadius: 6, boxShadow: 'var(--shadow-lg)', zIndex: 100, minWidth: 150, overflow: 'hidden' }}>
                    <button onClick={() => { setShowCustomizeModal(true); setShowMoreMenu(false); }} style={{ display: 'block', width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', fontSize: 13, cursor: 'pointer', color: 'var(--gray-700)' }}>? Customize</button>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                {selectedLeads.length > 0 && (
                  <button className="btn-primary-pill" style={{ background: '#ef4444' }} onClick={handleDeleteSelected}>
                    Delete Selected ({selectedLeads.length})
                  </button>
                )}
                <button className="btn-primary-pill" onClick={() => navigate('/lead/new')}>
                  <PlusIcon /> Add Lead
                </button>
              </div>
            </div>
          </div>

          {/* 3. Filter Bar - UNIFORM ALIGNMENT */}
          {viewMode === 'report' ? (
            <LeadReportView />
          ) : (
            <>
          <div className="filter-bar">
            <div className="filter-group-left">
              <input
                className="filter-input id"
                placeholder="ID"
                value={filters.id}
                onChange={(e) => { setFilters({ ...filters, id: e.target.value }); setIsFilterActive(true); }}
              />
              <input
                className="filter-input name"
                placeholder="Name"
                value={filters.name}
                onChange={(e) => { setFilters({ ...filters, name: e.target.value }); setIsFilterActive(true); }}
              />
              <input
                className="filter-input org"
                placeholder="Organization Name"
                value={filters.organization}
                onChange={(e) => { setFilters({ ...filters, organization: e.target.value }); setIsFilterActive(true); }}
              />

              <select className="status-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="Lead">Lead</option>
                <option value="Open">Open</option>
                <option value="Replied">Replied</option>
                <option value="Interested">Interested</option>
                <option value="Opportunity">Opportunity</option>
                <option value="Quotation">Quotation</option>
                <option value="Converted">Converted</option>
                <option value="Lost Quotation">Lost Quotation</option>
                <option value="Do Not Contact">Do Not Contact</option>
              </select>
            </div>

            <div className="filter-group-right">
              <select className="sort-select" value={sortField} onChange={(e) => { setSortField(e.target.value); setSortDirection('desc'); }}>
                <option value="created_at">Last Updated On</option>
                <option value="name">Name</option>
                <option value="status">Status</option>
                <option value="title">Job Title</option>
                <option value="id">ID</option>
              </select>
            </div>
          </div>

          {/* 4. Views area */}
          <div className="table-wrapper">
            {viewMode === 'table' && (
              <div className="table-card">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>
                        <input 
                          type="checkbox" 
                          className="row-checkbox" 
                          onChange={handleSelectAll}
                          checked={paginatedLeads.length > 0 && selectedLeads.length === paginatedLeads.length}
                        />
                      </th>
                      <th>Organization / Name</th>
                      <th>Status</th>
                      <th>Job Title</th>
                      <th>ID</th>
                      {isSuperAdmin && <th>Workspace</th>}
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedLeads.map(lead => (
                      <tr key={lead.id} onClick={() => handleLeadClick(lead)}>
                        <td onClick={(e) => e.stopPropagation()}>
                          <input 
                            type="checkbox" 
                            className="row-checkbox" 
                            checked={selectedLeads.includes(lead.id)}
                            onChange={(e) => handleSelectLead(lead.id, e)}
                          />
                        </td>
                        <td>
                          <span className="lead-name">{lead.organization_name || lead.name}</span>
                          <span className="lead-company">{lead.organization_name && lead.organization_name !== lead.name ? lead.name : ''}</span>
                        </td>
                        <td>
                          <span className={`status-badge ${getStatusClass(lead.status)}`}>
                            {lead.status}
                          </span>
                        </td>
                        <td>{lead.title || '—'}</td>
                        <td>{lead.series || lead.id}</td>
                        {isSuperAdmin && (
                          <td><span className="workspace-badge">{lead.companySchema || 'Main'}</span></td>
                        )}
                        <td onClick={(e) => e.stopPropagation()}>
                          <button className="delete-btn-small" onClick={(e) => handleDeleteLead(lead.id, e)}>
                            <TrashIcon />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {totalPages > 1 && (
                  <div className="pagination">
                    <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</button>
                    {[...Array(Math.min(totalPages, 5))].map((_, i) => (
                      <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                    ))}
                    {totalPages > 5 && <span style={{ padding: '6px 8px', color: 'var(--gray-400)' }}>...</span>}
                    <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</button>
                  </div>
                )}
              </div>
            )}

            {/* Card View */}
            {viewMode === 'card' && (
            <div className="card-grid">
              {paginatedLeads.map((lead) => (
                <div key={lead.id} className="quotation-card" onClick={() => handleLeadClick(lead)}>
                  <div className="card-header">
                    <div className="card-avatar">{(lead.organization_name || lead.name) ? (lead.organization_name || lead.name).charAt(0).toUpperCase() : 'L'}</div>
                    <div className="card-title">
                      <h3>{lead.organization_name || lead.name}</h3>
                      <p>{lead.series || lead.id} {lead.organization_name && lead.organization_name !== lead.name ? `— ${lead.name}` : ''}</p>
                    </div>
                  </div>
                  <div className="card-details">
                    <div className="detail-item">
                      <div className="detail-label">Status</div>
                      <div className="detail-value">
                        <span className={`status-badge ${getStatusClass(lead.status)}`}>{lead.status}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Job Title</div>
                      <div className="detail-value">{lead.title || '—'}</div>
                    </div>
                    {isSuperAdmin && (
                      <div className="detail-item">
                        <div className="detail-label">Workspace</div>
                        <div className="detail-value">{lead.companySchema || 'Main'}</div>
                      </div>
                    )}
                  </div>
                  <div className="card-footer">
                    <div className="tags">
                      <span className="tag">Lead</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button className="delete-btn-small" onClick={(e) => { e.stopPropagation(); handleDeleteLead(lead.id, e); }}>
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {totalPages > 1 && (
                <div className="pagination" style={{ gridColumn: '1 / -1' }}>
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</button>
                  {[...Array(Math.min(totalPages, 5))].map((_, i) => (
                    <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                  ))}
                  {totalPages > 5 && <span style={{ padding: '6px 8px', color: 'var(--gray-400)' }}>...</span>}
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</button>
                </div>
              )}
            </div>
          )}

          {/* Kanban View */}
          {viewMode === 'kanban' && (
            <div className="kanban-board">
              {Object.entries(kanbanColumns).map(([status, statusLeads]) => (
                <div key={status} className="kanban-column">
                  <div className="column-header">
                    <span>{status}</span>
                    <span className="column-count">{statusLeads.length}</span>
                  </div>
                  <div className="column-cards">
                    {statusLeads.map(lead => (
                      <div key={lead.id} className="kanban-card" onClick={() => handleLeadClick(lead)}>
                        <div className="kanban-card-header">
                          <div className="kanban-card-content">
                            <div className="kanban-card-title">{lead.organization_name || lead.name}</div>
                            <div className="kanban-card-company">{lead.organization_name && lead.organization_name !== lead.name ? lead.name : ''}</div>
                            <div className="kanban-card-value">{lead.title || '—'}</div>
                          </div>
                          <button className="delete-btn-small" onClick={(e) => { e.stopPropagation(); handleDeleteLead(lead.id, e); }}>
                            <TrashIcon />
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
            </>
          )}
        </div>
      </div>

      {/* Modals & Toasts */}
      <CustomizeFormModal isOpen={showCustomizeModal} onClose={() => setShowCustomizeModal(false)} doctype="Lead" onSave={() => { setSuccessMessage("Form layout saved"); setShowSuccess(true); setTimeout(() => setShowSuccess(false), 3000); }} />

      {showSuccess && (
        <div className="success-toast">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>
          {successMessage}
        </div>
      )}
    </>
  );
}


