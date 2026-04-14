import { useState } from "react";
import CreateOpportunityModal from "./CreateOpportunityModal";
import { useNavigate } from "react-router-dom";

const opportunitiesData = [
    {
        id: "OPP-2024-0001",
        name: "NovaTech ERP Implementation",
        leadName: "Arjun Mehta",
        leadInitials: "AM",
        company: "NovaTech Solutions",
        amount: "₹18,50,000",
        currency: "INR",
        stage: "Qualification",
        probability: 60,
        expectedClose: "2025-06-30",
        assignedTo: "Priya Nair",
        assignedInitials: "PN",
        priority: "High",
        status: "Active",
        createdAt: "2025-04-01",
        lastActivity: "2025-04-13T10:30:00",
        products: ["ERP Suite", "Implementation Services"],
        tags: ["Enterprise", "High Value"],
    },
    {
        id: "OPP-2024-0002",
        name: "Sharma Enterprises Supply Chain",
        leadName: "Neha Sharma",
        leadInitials: "NS",
        company: "Sharma Enterprises",
        amount: "₹42,00,000",
        currency: "INR",
        stage: "Proposal",
        probability: 75,
        expectedClose: "2025-08-15",
        assignedTo: "Priya Nair",
        assignedInitials: "PN",
        priority: "Medium",
        status: "Active",
        createdAt: "2025-04-02",
        lastActivity: "2025-04-12T14:20:00",
        products: ["Supply Chain Module", "Inventory Management"],
        tags: ["Manufacturing", "Medium Priority"],
    },
    {
        id: "OPP-2024-0003",
        name: "Verma Group CRM Integration",
        leadName: "Rahul Verma",
        leadInitials: "RV",
        company: "Verma Group",
        amount: "₹27,50,000",
        currency: "INR",
        stage: "Negotiation",
        probability: 85,
        expectedClose: "2025-07-10",
        assignedTo: "Rohan Das",
        assignedInitials: "RD",
        priority: "High",
        status: "Active",
        createdAt: "2025-03-28",
        lastActivity: "2025-04-13T09:15:00",
        products: ["CRM Module", "Analytics Dashboard"],
        tags: ["Retail", "Quick Win"],
    },
    {
        id: "OPP-2024-0004",
        name: "Singh Industries ERP Upgrade",
        leadName: "Priya Singh",
        leadInitials: "PS",
        company: "Singh Industries",
        amount: "₹12,00,000",
        currency: "INR",
        stage: "Closed Won",
        probability: 100,
        expectedClose: "2025-09-30",
        assignedTo: "Priya Nair",
        assignedInitials: "PN",
        priority: "Low",
        status: "Closed",
        createdAt: "2025-03-25",
        lastActivity: "2025-04-10T11:00:00",
        products: ["ERP Upgrade Package"],
        tags: ["Manufacturing", "Closed"],
    },
    {
        id: "OPP-2024-0005",
        name: "Malhotra Tech Cloud Migration",
        leadName: "Vikram Malhotra",
        leadInitials: "VM",
        company: "Malhotra Tech",
        amount: "₹35,00,000",
        currency: "INR",
        stage: "Qualification",
        probability: 50,
        expectedClose: "2025-08-20",
        assignedTo: "Rohan Das",
        assignedInitials: "RD",
        priority: "Medium",
        status: "Active",
        createdAt: "2025-03-30",
        lastActivity: "2025-04-12T16:45:00",
        products: ["Cloud Migration Services", "DevOps Tools"],
        tags: ["IT", "Cloud"],
    },
    {
        id: "OPP-2024-0006",
        name: "Nair Financials ERP Solution",
        leadName: "Anjali Nair",
        leadInitials: "AN",
        company: "Nair Financials",
        amount: "₹52,00,000",
        currency: "INR",
        stage: "Proposal",
        probability: 70,
        expectedClose: "2025-09-05",
        assignedTo: "Priya Nair",
        assignedInitials: "PN",
        priority: "High",
        status: "Active",
        createdAt: "2025-03-27",
        lastActivity: "2025-04-13T08:30:00",
        products: ["Financial Suite", "Compliance Module"],
        tags: ["Finance", "High Priority"],
    },
];

const css = `
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body, #root {
    height: 100%;
    width: 100%;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif;
    background: #f5f7fa;
    color: #1e293b;
  }

  .app-container {
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  /* Sidebar */
  .sidebar {
    width: 260px;
    background: white;
    border-right: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    flex-shrink: 0;
  }

  .sidebar-header {
    padding: 24px;
    border-bottom: 1px solid #e2e8f0;
  }

  .sidebar-header h1 {
    font-size: 18px;
    font-weight: 600;
    color: #0f172a;
    margin-bottom: 4px;
  }

  .sidebar-header p {
    font-size: 12px;
    color: #64748b;
  }

  .nav-items {
    flex: 1;
    padding: 16px 0;
  }

  .nav-item {
    padding: 10px 24px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: #475569;
    cursor: pointer;
    transition: all 0.2s;
    border-left: 3px solid transparent;
    font-size: 14px;
  }

  .nav-item:hover {
    background: #f8fafc;
    color: #2490ef;
  }

  .nav-item.active {
    background: #e8f4ff;
    color: #2490ef;
    border-left-color: #2490ef;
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
    border-bottom: 1px solid #e2e8f0;
    padding: 16px 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: #0f172a;
  }

  .top-bar-actions {
    display: flex;
    gap: 12px;
  }

  /* Buttons */
  .btn {
    padding: 8px 20px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    font-family: inherit;
  }

  .btn-primary {
    background: #2490ef;
    color: white;
  }

  .btn-primary:hover {
    background: #1a6db8;
  }

  .btn-secondary {
    background: white;
    border: 1px solid #cbd5e1;
    color: #475569;
  }

  .btn-secondary:hover {
    background: #f8fafc;
    border-color: #94a3b8;
  }

  /* Filter Bar */
  .filter-bar {
    background: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 12px 32px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    flex-shrink: 0;
  }

  .filter-left {
    display: flex;
    gap: 16px;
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
    color: #94a3b8;
  }

  .search-input {
    width: 100%;
    padding: 8px 12px 8px 36px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 13px;
    transition: all 0.2s;
  }

  .search-input:focus {
    outline: none;
    border-color: #2490ef;
    box-shadow: 0 0 0 2px rgba(36,144,239,0.1);
  }

  .filter-group {
    display: flex;
    gap: 12px;
  }

  .filter-select {
    padding: 7px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 13px;
    background: white;
    cursor: pointer;
  }

  .view-toggle {
    display: flex;
    gap: 4px;
    background: #f1f5f9;
    padding: 3px;
    border-radius: 6px;
  }

  .view-btn {
    padding: 6px 12px;
    border: none;
    background: transparent;
    cursor: pointer;
    border-radius: 4px;
    font-size: 13px;
    transition: all 0.2s;
  }

  .view-btn.active {
    background: white;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
    color: #2490ef;
    font-weight: 500;
  }

  /* Table View */
  .table-container {
    flex: 1;
    overflow: auto;
    padding: 24px 32px;
  }

  .data-table {
    width: 100%;
    background: white;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    border-collapse: collapse;
  }

  .data-table th {
    text-align: left;
    padding: 14px 16px;
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
    cursor: pointer;
  }

  .data-table th:hover {
    background: #f1f5f9;
  }

  .data-table td {
    padding: 14px 16px;
    border-bottom: 1px solid #f1f5f9;
    cursor: pointer;
    font-size: 13px;
  }

  .data-table tr:hover {
    background: #f8fafc;
  }

  /* Stage Badges */
  .stage-badge {
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 500;
    display: inline-block;
  }

  .stage-qualification { background: #e8f0fe; color: #1967d2; }
  .stage-proposal { background: #fef7e0; color: #b45f06; }
  .stage-negotiation { background: #fce8e6; color: #c5221f; }
  .stage-closed-won { background: #e6f4ea; color: #137333; }

  .priority-high { color: #c5221f; font-weight: 600; }
  .priority-medium { color: #b45f06; font-weight: 600; }
  .priority-low { color: #137333; font-weight: 600; }

  .probability-percent {
    font-weight: 500;
    color: #2490ef;
  }

  /* Card View */
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
    gap: 20px;
    padding: 24px 32px;
  }

  .opportunity-card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 20px;
    transition: all 0.2s;
    cursor: pointer;
  }

  .opportunity-card:hover {
    box-shadow: 0 4px 6px rgba(0,0,0,0.07);
    transform: translateY(-2px);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
  }

  .card-title h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 4px;
    color: #0f172a;
  }

  .card-title p {
    font-size: 12px;
    color: #64748b;
  }

  .card-amount {
    font-size: 18px;
    font-weight: 700;
    color: #0f172a;
  }

  .card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin: 16px 0;
  }

  .detail-item {
    font-size: 12px;
  }

  .detail-label {
    color: #64748b;
    margin-bottom: 4px;
    font-size: 11px;
    text-transform: uppercase;
  }

  .detail-value {
    font-weight: 500;
    color: #1e293b;
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 12px;
    border-top: 1px solid #e2e8f0;
  }

  /* Kanban View */
  .kanban-board {
    display: flex;
    gap: 20px;
    padding: 24px 32px;
    overflow-x: auto;
    flex: 1;
    align-items: flex-start;
  }

  .kanban-column {
    min-width: 320px;
    background: #f1f5f9;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
  }

  .column-header {
    padding: 16px;
    background: white;
    border-radius: 12px 12px 0 0;
    border-bottom: 1px solid #e2e8f0;
    font-weight: 600;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .column-count {
    background: #e2e8f0;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 12px;
  }

  .column-cards {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 200px;
  }

  .kanban-card {
    background: white;
    border-radius: 8px;
    padding: 12px;
    border: 1px solid #e2e8f0;
    cursor: pointer;
  }

  .kanban-card:hover {
    border-color: #cbd5e1;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  }

  .kanban-title {
    font-weight: 600;
    font-size: 14px;
    margin-bottom: 4px;
  }

  .kanban-company {
    font-size: 12px;
    color: #64748b;
    margin-bottom: 8px;
  }

  .kanban-amount {
    font-size: 14px;
    font-weight: 600;
    color: #0f172a;
  }

  /* Pagination */
  .pagination {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 16px 32px;
    background: white;
    border-top: 1px solid #e2e8f0;
    flex-shrink: 0;
  }

  .page-btn {
    padding: 6px 12px;
    border: 1px solid #e2e8f0;
    background: white;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
  }

  .page-btn:hover {
    background: #f8fafc;
  }

  .page-btn.active {
    background: #2490ef;
    color: white;
    border-color: #2490ef;
  }

  /* Success Toast */
  .success-toast {
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: #34a853;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    animation: slideIn 0.3s ease;
    z-index: 1000;
  }

  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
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
  }
`;

const Icons = {
    search: <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
};

export default function OpportunitiesListScreen({ onOpportunityClick, onOpportunityCreated, onModuleChange, currentModule }) {
    const [opportunities, setOpportunities] = useState(opportunitiesData);
    const [viewMode, setViewMode] = useState('table');
    const [searchTerm, setSearchTerm] = useState('');
    const [stageFilter, setStageFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [sortField, setSortField] = useState('createdAt');
    const [sortDirection, setSortDirection] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const itemsPerPage = 10;

    const filteredOpportunities = opportunities.filter(opp => {
        const matchesSearch = opp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            opp.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
            opp.leadName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStage = stageFilter === 'all' || opp.stage === stageFilter;
        const matchesPriority = priorityFilter === 'all' || opp.priority === priorityFilter;
        return matchesSearch && matchesStage && matchesPriority;
    });

    const sortedOpportunities = [...filteredOpportunities].sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];

        if (sortField === 'amount') {
            aVal = parseInt(a.amount.replace(/[^0-9]/g, ''));
            bVal = parseInt(b.amount.replace(/[^0-9]/g, ''));
        } else if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }

        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });

    const paginatedOpportunities = sortedOpportunities.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const totalPages = Math.ceil(sortedOpportunities.length / itemsPerPage);

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const getStageClass = (stage) => {
        switch (stage) {
            case 'Qualification': return 'stage-qualification';
            case 'Proposal': return 'stage-proposal';
            case 'Negotiation': return 'stage-negotiation';
            case 'Closed Won': return 'stage-closed-won';
            default: return 'stage-qualification';
        }
    };

    const getPriorityClass = (priority) => {
        switch (priority) {
            case 'High': return 'priority-high';
            case 'Medium': return 'priority-medium';
            case 'Low': return 'priority-low';
            default: return '';
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handleCreateOpportunity = (newOpportunityData) => {
        const newOpportunity = {
            id: `OPP-${Date.now()}`,
            leadInitials: newOpportunityData.leadName.split(' ').map(n => n[0]).join(''),
            createdAt: new Date().toISOString(),
            lastActivity: new Date().toISOString(),
            products: newOpportunityData.products ? newOpportunityData.products.split(',').map(p => p.trim()) : [],
            tags: newOpportunityData.tags ? newOpportunityData.tags.split(',').map(t => t.trim()) : [],
            ...newOpportunityData
        };

        setOpportunities([newOpportunity, ...opportunities]);
        setIsCreateModalOpen(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        if (onOpportunityCreated) onOpportunityCreated();
    };

    const kanbanStages = {
        'Qualification': opportunities.filter(o => o.stage === 'Qualification'),
        'Proposal': opportunities.filter(o => o.stage === 'Proposal'),
        'Negotiation': opportunities.filter(o => o.stage === 'Negotiation'),
        'Closed Won': opportunities.filter(o => o.stage === 'Closed Won')
    };

    const navigate = useNavigate();

    return (
        <>
            <style>{css}</style>
            <div className="app-container">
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

                <div className="main-content">
                    <div className="top-bar">
                        <h2 className="page-title">Opportunities</h2>
                        <div className="top-bar-actions">
                            <button className="btn btn-secondary">Import</button>
                            <button className="btn btn-secondary">Export</button>
                            <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)}>
                                + Create Opportunity
                            </button>
                        </div>
                    </div>

                    <div className="filter-bar">
                        <div className="filter-left">
                            <div className="search-wrapper">
                                {Icons.search}
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search opportunities..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="filter-group">
                                <select className="filter-select" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
                                    <option value="all">All Stages</option>
                                    <option value="Qualification">Qualification</option>
                                    <option value="Proposal">Proposal</option>
                                    <option value="Negotiation">Negotiation</option>
                                    <option value="Closed Won">Closed Won</option>
                                </select>
                                <select className="filter-select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                                    <option value="all">All Priority</option>
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                </select>
                            </div>
                        </div>
                        <div className="view-toggle">
                            <button className={`view-btn ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')}>Table</button>
                            <button className={`view-btn ${viewMode === 'card' ? 'active' : ''}`} onClick={() => setViewMode('card')}>Cards</button>
                            <button className={`view-btn ${viewMode === 'kanban' ? 'active' : ''}`} onClick={() => setViewMode('kanban')}>Kanban</button>
                        </div>
                    </div>

                    {viewMode === 'table' && (
                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th onClick={() => handleSort('name')}>Opportunity</th>
                                        <th onClick={() => handleSort('stage')}>Stage</th>
                                        <th onClick={() => handleSort('amount')}>Amount</th>
                                        <th>Probability</th>
                                        <th onClick={() => handleSort('expectedClose')}>Expected Close</th>
                                        <th onClick={() => handleSort('priority')}>Priority</th>
                                        <th>Assigned To</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedOpportunities.map((opp) => (
                                        <tr key={opp.id} onClick={() => onOpportunityClick(opp.id)}>
                                            <td>
                                                <div>
                                                    <div style={{ fontWeight: 500 }}>{opp.name}</div>
                                                    <div style={{ fontSize: 11, color: '#64748b' }}>{opp.company}</div>
                                                </div>
                                            </td>
                                            <td><span className={`stage-badge ${getStageClass(opp.stage)}`}>{opp.stage}</span></td>
                                            <td style={{ fontWeight: 600 }}>{opp.amount}</td>
                                            <td><span className="probability-percent">{opp.probability}%</span></td>
                                            <td>{formatDate(opp.expectedClose)}</td>
                                            <td className={getPriorityClass(opp.priority)}>{opp.priority}</td>
                                            <td>{opp.assignedTo}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {viewMode === 'card' && (
                        <div className="card-grid">
                            {paginatedOpportunities.map((opp) => (
                                <div key={opp.id} className="opportunity-card" onClick={() => onOpportunityClick(opp.id)}>
                                    <div className="card-header">
                                        <div className="card-title">
                                            <h3>{opp.name}</h3>
                                            <p>{opp.company} · {opp.leadName}</p>
                                        </div>
                                        <div className="card-amount">{opp.amount}</div>
                                    </div>
                                    <div className="card-details">
                                        <div className="detail-item">
                                            <div className="detail-label">Stage</div>
                                            <div className="detail-value">{opp.stage}</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Priority</div>
                                            <div className={`detail-value ${getPriorityClass(opp.priority)}`}>{opp.priority}</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Probability</div>
                                            <div className="detail-value">{opp.probability}%</div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-label">Expected Close</div>
                                            <div className="detail-value">{formatDate(opp.expectedClose)}</div>
                                        </div>
                                    </div>
                                    <div className="card-footer">
                                        <span style={{ fontSize: 12, color: '#64748b' }}>{opp.assignedTo}</span>
                                        <span className={`stage-badge ${getStageClass(opp.stage)}`}>{opp.stage}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {viewMode === 'kanban' && (
                        <div className="kanban-board">
                            {Object.entries(kanbanStages).map(([stage, stageOpps]) => (
                                <div key={stage} className="kanban-column">
                                    <div className="column-header">
                                        <span>{stage}</span>
                                        <span className="column-count">{stageOpps.length}</span>
                                    </div>
                                    <div className="column-cards">
                                        {stageOpps.map(opp => (
                                            <div key={opp.id} className="kanban-card" onClick={() => onOpportunityClick(opp.id)}>
                                                <div className="kanban-title">{opp.name}</div>
                                                <div className="kanban-company">{opp.company}</div>
                                                <div className="kanban-amount">{opp.amount}</div>
                                                <div style={{ fontSize: 11, color: '#64748b', marginTop: 6 }}>{opp.probability}%</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {viewMode !== 'kanban' && totalPages > 1 && (
                        <div className="pagination">
                            <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Previous</button>
                            {[...Array(totalPages)].map((_, i) => (
                                <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                            ))}
                            <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
                        </div>
                    )}
                </div>
            </div>

            <CreateOpportunityModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateOpportunity}
            />

            {showSuccess && (
                <div className="success-toast">
                    Opportunity created successfully!
                </div>
            )}
        </>
    );
}