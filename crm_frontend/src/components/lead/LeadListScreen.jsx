import { useState } from "react";
import CreateLeadModal from "./CreateLeadModal";
import { useNavigate } from "react-router-dom";


const leadsData = [
    {
        id: "LEAD-2024-0087",
        name: "Arjun Mehta",
        initials: "AM",
        title: "Chief Technology Officer",
        company: "NovaTech Solutions",
        industry: "Information Technology",
        status: "Qualified",
        rating: "Hot",
        score: 87,
        assignedTo: "Priya Nair",
        assignedInitials: "PN",
        email: "arjun@novatech.in",
        phone: "+91 98451 23456",
        location: "Bengaluru",
        dealValue: "₹18,50,000",
        expectedClose: "2025-06-30",
        lastActivity: "2025-04-13T10:30:00",
        tags: ["ERP Migration", "High Priority"],
        createdAt: "2025-04-01",
    },
    {
        id: "LEAD-2024-0088",
        name: "Neha Sharma",
        initials: "NS",
        title: "Director of Operations",
        company: "Sharma Enterprises",
        industry: "Manufacturing",
        status: "New",
        rating: "Warm",
        score: 72,
        assignedTo: "Priya Nair",
        assignedInitials: "PN",
        email: "neha@sharma.in",
        phone: "+91 99887 66554",
        location: "Mumbai",
        dealValue: "₹42,00,000",
        expectedClose: "2025-08-15",
        lastActivity: "2025-04-12T14:20:00",
        tags: ["Supply Chain", "Medium Priority"],
        createdAt: "2025-04-02",
    },
    {
        id: "LEAD-2024-0089",
        name: "Rahul Verma",
        initials: "RV",
        title: "VP of Sales",
        company: "Verma Group",
        industry: "Retail",
        status: "Contacted",
        rating: "Hot",
        score: 91,
        assignedTo: "Rohan Das",
        assignedInitials: "RD",
        email: "rahul@vermagroup.com",
        phone: "+91 87654 32109",
        location: "Delhi",
        dealValue: "₹27,50,000",
        expectedClose: "2025-07-10",
        lastActivity: "2025-04-13T09:15:00",
        tags: ["CRM Implementation", "High Priority", "Q3 Target"],
        createdAt: "2025-03-28",
    },
    {
        id: "LEAD-2024-0090",
        name: "Priya Singh",
        initials: "PS",
        title: "CEO",
        company: "Singh Industries",
        industry: "Manufacturing",
        status: "Qualified",
        rating: "Cold",
        score: 45,
        assignedTo: "Priya Nair",
        assignedInitials: "PN",
        email: "priya@singhind.com",
        phone: "+91 76543 21098",
        location: "Pune",
        dealValue: "₹12,00,000",
        expectedClose: "2025-09-30",
        lastActivity: "2025-04-10T11:00:00",
        tags: ["ERP Upgrade"],
        createdAt: "2025-03-25",
    },
    {
        id: "LEAD-2024-0091",
        name: "Vikram Malhotra",
        initials: "VM",
        title: "IT Director",
        company: "Malhotra Tech",
        industry: "Information Technology",
        status: "New",
        rating: "Warm",
        score: 68,
        assignedTo: "Rohan Das",
        assignedInitials: "RD",
        email: "vikram@malhotratech.com",
        phone: "+91 98765 43210",
        location: "Hyderabad",
        dealValue: "₹35,00,000",
        expectedClose: "2025-08-20",
        lastActivity: "2025-04-12T16:45:00",
        tags: ["Cloud Migration", "Medium Priority"],
        createdAt: "2025-03-30",
    },
    {
        id: "LEAD-2024-0092",
        name: "Anjali Nair",
        initials: "AN",
        title: "CFO",
        company: "Nair Financials",
        industry: "Finance",
        status: "Contacted",
        rating: "Hot",
        score: 84,
        assignedTo: "Priya Nair",
        assignedInitials: "PN",
        email: "anjali@nairfinancials.com",
        phone: "+91 88997 66554",
        location: "Chennai",
        dealValue: "₹52,00,000",
        expectedClose: "2025-09-05",
        lastActivity: "2025-04-13T08:30:00",
        tags: ["Financial ERP", "High Priority"],
        createdAt: "2025-03-27",
    },
];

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
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: var(--font-sans);
    font-size: 14px;
    line-height: 1.5;
    color: var(--gray-800);
    background: var(--gray-50);
  }

  /* Layout */
  .app-container {
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  /* Sidebar */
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
    font-size: 18px;
    font-weight: 600;
    color: var(--gray-900);
    margin-bottom: var(--spacing-xs);
  }

  .sidebar-header p {
    font-size: 12px;
    color: var(--gray-600);
  }

  .nav-items {
    flex: 1;
    padding: var(--spacing-md) 0;
  }

  .nav-item {
    padding: 10px var(--spacing-xl);
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--gray-700);
    cursor: pointer;
    transition: all 0.2s;
    border-left: 3px solid transparent;
    font-size: 14px;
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

  /* Main Content */
  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* Top Bar */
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
    font-size: 20px;
    font-weight: 600;
    color: var(--gray-900);
  }

  .top-bar-actions {
    display: flex;
    gap: var(--spacing-sm);
  }

  /* Buttons */
  .btn {
    padding: 8px 16px;
    border-radius: var(--border-radius-sm);
    font-size: 13px;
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

  /* Filter Bar */
  .filter-bar {
    background: white;
    border-bottom: 1px solid var(--gray-200);
    padding: 12px var(--spacing-xl);
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--spacing-md);
    flex-shrink: 0;
  }

  .filter-left {
    display: flex;
    gap: var(--spacing-md);
    align-items: center;
    flex-wrap: wrap;
  }

  .search-wrapper {
    position: relative;
    width: 280px;
  }

  .search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--gray-500);
  }

  .search-input {
    width: 100%;
    padding: 8px 12px 8px 36px;
    border: 1px solid var(--gray-300);
    border-radius: var(--border-radius-sm);
    font-size: 13px;
    transition: all 0.2s;
  }

  .search-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(36,144,239,0.1);
  }

  .filter-group {
    display: flex;
    gap: var(--spacing-sm);
  }

  .filter-select {
    padding: 7px 12px;
    border: 1px solid var(--gray-300);
    border-radius: var(--border-radius-sm);
    font-size: 13px;
    background: white;
    cursor: pointer;
  }

  .filter-right {
    display: flex;
    gap: var(--spacing-sm);
    align-items: center;
  }

  .view-toggle {
    display: flex;
    gap: 4px;
    background: var(--gray-100);
    padding: 3px;
    border-radius: var(--border-radius-sm);
  }

  .view-btn {
    padding: 6px 12px;
    border: none;
    background: transparent;
    cursor: pointer;
    border-radius: var(--border-radius-sm);
    font-size: 13px;
    transition: all 0.2s;
  }

  .view-btn.active {
    background: white;
    box-shadow: var(--shadow-sm);
    color: var(--primary);
    font-weight: 500;
  }

  /* Table View */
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
    cursor: pointer;
    user-select: none;
  }

  .data-table th:hover {
    background: var(--gray-100);
  }

  .data-table td {
    padding: 14px 16px;
    border-bottom: 1px solid var(--gray-200);
    cursor: pointer;
    font-size: 13px;
  }

  .data-table tr:hover {
    background: var(--gray-50);
  }

  /* Card View */
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
  }

  .lead-card {
    background: white;
    border: 1px solid var(--gray-200);
    border-radius: var(--border-radius);
    padding: var(--spacing-lg);
    transition: all 0.2s;
    cursor: pointer;
  }

  .lead-card:hover {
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
    width: 48px;
    height: 48px;
    background: var(--primary-light);
    color: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 16px;
  }

  .card-title h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 4px;
    color: var(--gray-900);
  }

  .card-title p {
    font-size: 12px;
    color: var(--gray-600);
  }

  .card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-md);
  }

  .detail-item {
    font-size: 12px;
  }

  .detail-label {
    color: var(--gray-500);
    margin-bottom: 4px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }

  .detail-value {
    font-weight: 500;
    color: var(--gray-800);
    font-size: 13px;
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: var(--spacing-md);
    border-top: 1px solid var(--gray-200);
  }

  /* Kanban View */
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
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .column-count {
    background: var(--gray-200);
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 12px;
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
    cursor: pointer;
    transition: all 0.2s;
  }

  .kanban-card:hover {
    box-shadow: var(--shadow-sm);
    border-color: var(--gray-300);
  }

  .kanban-card-title {
    font-weight: 600;
    font-size: 14px;
    margin-bottom: 4px;
  }

  .kanban-card-company {
    font-size: 12px;
    color: var(--gray-600);
    margin-bottom: 8px;
  }

  .kanban-card-value {
    font-size: 13px;
    font-weight: 500;
    color: var(--gray-800);
  }

  /* Badges */
  .badge {
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 500;
    display: inline-block;
  }

  .badge-success { background: #e6f4ea; color: #137333; }
  .badge-warning { background: #fef7e0; color: #b45f06; }
  .badge-info { background: #e8f0fe; color: #1967d2; }
  .badge-danger { background: #fce8e6; color: #c5221f; }

  .rating-hot { background: #fef7e0; color: #b45f06; }
  .rating-warm { background: #e8f0fe; color: #1967d2; }
  .rating-cold { background: #f1f3f5; color: #5f6368; }

  .score {
    font-weight: 600;
    font-size: 13px;
  }

  .score-high { color: #137333; }
  .score-medium { color: #b45f06; }
  .score-low { color: #5f6368; }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .tag {
    padding: 2px 8px;
    background: var(--gray-100);
    border-radius: 4px;
    font-size: 10px;
    color: var(--gray-600);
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
    padding: 6px 12px;
    border: 1px solid var(--gray-300);
    background: white;
    border-radius: var(--border-radius-sm);
    cursor: pointer;
    font-size: 13px;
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

  /* Responsive */
  @media (max-width: 768px) {
    .filter-bar {
      flex-direction: column;
      align-items: stretch;
    }
    
    .filter-left {
      flex-direction: column;
    }
    
    .search-wrapper {
      width: 100%;
    }
    
    .card-grid {
      grid-template-columns: 1fr;
    }
    
    .kanban-column {
      min-width: 280px;
    }
  }
`;

export default function LeadListScreen({ onLeadClick, onLeadCreated, onModuleChange, currentModule }) {
    const [leads, setLeads] = useState(leadsData);
    const [viewMode, setViewMode] = useState('table');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [ratingFilter, setRatingFilter] = useState('all');
    const [sortField, setSortField] = useState('createdAt');
    const [sortDirection, setSortDirection] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const itemsPerPage = 10;

    // Filter leads
    const filteredLeads = leads.filter(lead => {
        const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lead.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
        const matchesRating = ratingFilter === 'all' || lead.rating === ratingFilter;
        return matchesSearch && matchesStatus && matchesRating;
    });

    // Sort leads
    const sortedLeads = [...filteredLeads].sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];

        if (sortField === 'dealValue') {
            aVal = parseInt(aVal.replace(/[^0-9]/g, ''));
            bVal = parseInt(bVal.replace(/[^0-9]/g, ''));
        } else if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }

        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });

    // Paginate
    const paginatedLeads = sortedLeads.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const totalPages = Math.ceil(sortedLeads.length / itemsPerPage);

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const getScoreClass = (score) => {
        if (score >= 70) return 'score-high';
        if (score >= 40) return 'score-medium';
        return 'score-low';
    };

    const getRatingClass = (rating) => {
        switch (rating) {
            case 'Hot': return 'rating-hot';
            case 'Warm': return 'rating-warm';
            case 'Cold': return 'rating-cold';
            default: return '';
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Qualified': return 'badge-success';
            case 'New': return 'badge-info';
            case 'Contacted': return 'badge-warning';
            default: return 'badge-secondary';
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handleCreateLead = (newLeadData) => {
        const newLead = {
            id: `LEAD-${Date.now()}`,
            initials: newLeadData.firstName.charAt(0) + (newLeadData.lastName ? newLeadData.lastName.charAt(0) : ''),
            score: 50,
            lastActivity: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            ...newLeadData
        };

        setLeads([newLead, ...leads]);
        setIsCreateModalOpen(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        if (onLeadCreated) onLeadCreated();
    };

    // Kanban columns
    const kanbanColumns = {
        'New': leads.filter(l => l.status === 'New'),
        'Contacted': leads.filter(l => l.status === 'Contacted'),
        'Qualified': leads.filter(l => l.status === 'Qualified')
    };
    const navigate = useNavigate();

    return (
        <>
            <style>{css}</style>
            <div className="app-container">
                {/* Sidebar */}
                <div className="sidebar">
                    <div className="sidebar-header">
                        <h1>ERP System</h1>
                        <p>Enterprise Resource Planning</p>
                    </div>
                    <div className="nav-items">
                        <div
                            className={`nav-item ${currentModule === 'dashboard' ? 'active' : ''}`}
                            onClick={() => navigate('/dashboard')}
                        >
                            <span>Dashboard</span>
                        </div>
                        <div
                            className={`nav-item ${currentModule === 'leads' ? 'active' : ''}`}
                            onClick={() => navigate('/leadlist')}
                        >
                            <span>Leads</span>
                        </div>
                        <div
                            className={`nav-item ${currentModule === 'opportunities' ? 'active' : ''}`}
                            onClick={() => navigate('/opportunity')}
                        >
                            <span>Opportunities</span>
                        </div>
                        <div className="nav-item">
                            <span>Quotes</span>
                        </div>
                        <div className="nav-item">
                            <span>Orders</span>
                        </div>
                        <div className="nav-item">
                            <span>Customers</span>
                        </div>
                        <div className="nav-item">
                            <span>Reports</span>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="main-content">
                    <div className="top-bar">
                        <h2 className="page-title">Leads</h2>
                        <div className="top-bar-actions">
                            <button className="btn btn-secondary">Import</button>
                            <button className="btn btn-secondary">Export</button>
                            <button
                                className="btn btn-primary"
                                onClick={() => setIsCreateModalOpen(true)}
                            >
                                + Create Lead
                            </button>
                        </div>
                    </div>

                    <div className="filter-bar">
                        <div className="filter-left">
                            <div className="search-wrapper">
                                <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2" />
                                </svg>
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search leads..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="filter-group">
                                <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                                    <option value="all">All Status</option>
                                    <option value="New">New</option>
                                    <option value="Contacted">Contacted</option>
                                    <option value="Qualified">Qualified</option>
                                </select>
                                <select className="filter-select" value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)}>
                                    <option value="all">All Rating</option>
                                    <option value="Hot">Hot</option>
                                    <option value="Warm">Warm</option>
                                    <option value="Cold">Cold</option>
                                </select>
                            </div>
                        </div>
                        <div className="filter-right">
                            <div className="stats">
                                {sortedLeads.length} leads
                            </div>
                            <div className="view-toggle">
                                <button className={`view-btn ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')}>
                                    Table
                                </button>
                                <button className={`view-btn ${viewMode === 'card' ? 'active' : ''}`} onClick={() => setViewMode('card')}>
                                    Cards
                                </button>
                                <button className={`view-btn ${viewMode === 'kanban' ? 'active' : ''}`} onClick={() => setViewMode('kanban')}>
                                    Kanban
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
                                        <th onClick={() => handleSort('name')}>Lead</th>
                                        <th onClick={() => handleSort('status')}>Status</th>
                                        <th onClick={() => handleSort('rating')}>Rating</th>
                                        <th onClick={() => handleSort('score')}>Score</th>
                                        <th onClick={() => handleSort('dealValue')}>Deal Value</th>
                                        <th onClick={() => handleSort('expectedClose')}>Expected Close</th>
                                        <th>Assigned To</th>
                                        <th onClick={() => handleSort('lastActivity')}>Last Activity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedLeads.map((lead) => (
                                        <tr key={lead.id} onClick={() => onLeadClick(lead.id)}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    <div style={{ width: 36, height: 36, background: 'var(--primary-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600 }}>{lead.initials}</div>
                                                    <div>
                                                        <div style={{ fontWeight: 500 }}>{lead.name}</div>
                                                        <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{lead.company}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td><span className={`badge ${getStatusClass(lead.status)}`}>{lead.status}</span></td>
                                            <td><span className={`badge ${getRatingClass(lead.rating)}`}>{lead.rating}</span></td>
                                            <td><span className={`score ${getScoreClass(lead.score)}`}>{lead.score}</span></td>
                                            <td>{lead.dealValue}</td>
                                            <td>{formatDate(lead.expectedClose)}</td>
                                            <td>{lead.assignedTo}</td>
                                            <td>{formatDate(lead.lastActivity)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Card View */}
                    {viewMode === 'card' && (
                        <div className="card-grid">
                            {paginatedLeads.map((lead) => (
                                <div key={lead.id} className="lead-card" onClick={() => onLeadClick(lead.id)}>
                                    <div className="card-header">
                                        <div className="card-avatar">{lead.initials}</div>
                                        <div className="card-title">
                                            <h3>{lead.name}</h3>
                                            <p>{lead.title} · {lead.company}</p>
                                        </div>
                                    </div>
                                    <div className="card-details">
                                        <div className="detail-item">
                                            <div className="detail-label">Deal Value</div>
                                            <div className="detail-value">{lead.dealValue}</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Status</div>
                                            <div className="detail-value">{lead.status}</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Rating</div>
                                            <div className="detail-value">{lead.rating}</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Score</div>
                                            <div className="detail-value">{lead.score}</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Location</div>
                                            <div className="detail-value">{lead.location}</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Expected Close</div>
                                            <div className="detail-value">{formatDate(lead.expectedClose)}</div>
                                        </div>
                                    </div>
                                    <div className="card-footer">
                                        <div className="tags">
                                            {lead.tags.slice(0, 2).map(tag => (
                                                <span key={tag} className="tag">{tag}</span>
                                            ))}
                                        </div>
                                        <span style={{ fontSize: 11, color: 'var(--gray-500)' }}>{lead.assignedTo}</span>
                                    </div>
                                </div>
                            ))}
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
                                            <div key={lead.id} className="kanban-card" onClick={() => onLeadClick(lead.id)}>
                                                <div className="kanban-card-title">{lead.name}</div>
                                                <div className="kanban-card-company">{lead.company}</div>
                                                <div className="kanban-card-value">{lead.dealValue}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {viewMode !== 'kanban' && totalPages > 1 && (
                        <div className="pagination">
                            <button
                                className="page-btn"
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                            >
                                Previous
                            </button>
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i}
                                    className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                    onClick={() => setCurrentPage(i + 1)}
                                >
                                    {i + 1}
                                </button>
                            ))}
                            <button
                                className="page-btn"
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Lead Modal */}
            <CreateLeadModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateLead}
            />

            {/* Success Toast */}
            {showSuccess && (
                <div style={{
                    position: 'fixed',
                    bottom: 24,
                    right: 24,
                    background: 'var(--success)',
                    color: 'white',
                    padding: '12px 20px',
                    borderRadius: 8,
                    animation: 'fadeIn 0.3s ease',
                    zIndex: 1000
                }}>
                    Lead created successfully
                </div>
            )}
        </>
    );
}