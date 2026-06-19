import { useEffect, useState } from "react";
import CreateOpportunityModal from "./CreateOpportunityModal";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../Sidebar";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";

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

  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  body {
    font-family: 'Inter', sans-serif; /* 👈 Changed */
    line-height: 1.5; /* 👈 Added */
    background: #f5f7fa;
    color: #1e293b;
  }

  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    overflow: hidden;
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
    font-size: 24px; /* 👈 Changed from 20px */
    font-weight: 700; /* 👈 Changed from 600 */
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
    font-size: 14px; /* 👈 Changed from 13px */
    font-weight: 600; /* 👈 Changed from 500 */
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
    font-size: 14px; /* 👈 Changed from 13px */
    font-weight: 400; /* 👈 Added */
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
    font-size: 14px; /* 👈 Changed from 13px */
    font-weight: 400; /* 👈 Added */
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
    font-size: 14px; /* 👈 Changed from 12px */
    font-weight: 600; /* 👈 Added */
    color: #334155; /* 👈 Slightly darker */
    /* text-transform: uppercase; (ഡിലീറ്റ് ചെയ്യുക) */
    /* letter-spacing: 0.5px; (ഡിലീറ്റ് ചെയ്യുക) */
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
    font-size: 13px; /* 👈 Already 13px */
    font-weight: 400; /* 👈 Added */
    font-variant-numeric: tabular-nums; /* 👈 For numbers alignment */
  }

  .data-table tr:hover {
    background: #f8fafc;
  }

  /* Stage Badges */
  .stage-badge {
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 12px; /* 👈 Changed from 11px */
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
    font-weight: 400; /* 👈 Added */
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
    font-size: 12px; /* 👈 Changed from 11px */
    font-weight: 500; /* 👈 Added */
    /* text-transform: uppercase; (ഡിലീറ്റ് ചെയ്യുക) */
  }

  .detail-value {
    font-weight: 400; /* 👈 Changed from 500 */
    font-size: 14px; /* 👈 Added */
    color: #1e293b;
    font-variant-numeric: tabular-nums; /* 👈 Added */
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
    font-size: 16px; /* 👈 Added */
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
    font-weight: 400; /* 👈 Added */
    color: #64748b;
    margin-bottom: 8px;
  }

  .kanban-amount {
    font-size: 14px;
    font-weight: 600;
    color: #0f172a;
    font-variant-numeric: tabular-nums; /* 👈 Added */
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
  .btn-danger 
  { 
  background: #fee2e2; 
  color: #dc2626; border: 1px solid #fca5a5; }
  .btn-danger:hover { background: #fecaca; }
`;

const Icons = {
  search: <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
  trash: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
};

export default function OpportunitiesListScreen({ onOpportunityClick, onModuleChange, currentModule }) {
  const [opportunities, setOpportunities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortField, setSortField] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const [searchParams] = useSearchParams();
  const leadIdFilter = searchParams.get('lead_id');

  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const itemsPerPage = 10;
  const navigate = useNavigate();
  const { id } = useParams();



  // Fetch Opportunities from Backend
  const fetchOpportunities = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('access_token');

      let isSuperAdmin = false;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        isSuperAdmin = payload.role === 'super_admin';
      } catch (e) {
        console.error("Error decoding token", e);
      }

      const endpoint = isSuperAdmin
        ? `${API_BASE_URL}/admin/master/opportunities`
        : `${API_BASE_URL}/opportunities`;

      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error("Failed to fetch data");
      const responseData = await response.json();

      const rawData = responseData.data || responseData;

      const formattedData = rawData.map(opp => ({
        id: opp.id,
        name: opp.title,
        company: opp.company || opp.party || "Unknown",
        leadName: opp.lead_name || opp.party || "Unknown",
        amount: `₹${Number(opp.deal_value || opp.opportunity_amount || 0).toLocaleString('en-IN')}`,
        rawAmount: opp.deal_value || opp.opportunity_amount || 0,
        currency: opp.currency || "INR",
        stage: opp.stage || "Qualification",
        lead_id: opp.lead_id || null,
        probability: opp.probability || 0,
        expectedClose: opp.closing_date || opp.expected_closing_date,
        assignedTo: opp.opportunity_owner || "Unassigned",
        priority: "Medium",
        status: opp.status || "Open",
        createdAt: opp.created_at,
        company_schema: opp.company_schema || null
      }));

      setOpportunities(formattedData);
    } catch (error) {
      console.error("Error fetching opportunities:", error);
    } finally {
      setIsLoading(false);
    }
  };



  useEffect(() => {
    fetchOpportunities();
  }, []);

  // Create Opportunity API Call


  // Create Opportunity API Call
  const handleCreateOpportunity = async (payload) => {
    try {


      const token = localStorage.getItem('access_token');
      const searchParams = new URLSearchParams(window.location.search);
      const schemaParam = searchParams.get('schema');

      let url = `${API_BASE_URL}/opportunities`;
      if (schemaParam) {
        url = `${API_BASE_URL}/opportunities?company_schema=${schemaParam}`;
      }

      console.log("Final Payload sending to API:", payload); // ഒന്നുറപ്പിക്കാൻ പ്രിന്റ് ചെയ്യാം

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify(payload), // നേരിട്ട് payload അയക്കുന്നു
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Server Error Details:", errorData);
        throw new Error("Failed to create opportunity");
      }

      // Refresh the list after successful creation
      await fetchOpportunities();

      // setIsCreateModalOpen(false);
      setSuccessMessage("Opportunity successfully created!"); // 👈 പുതിയ മെസ്സേജ്
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error saving opportunity:", error);
      alert("Failed to create opportunity. Check console.");
    }
  };



  const filteredOpportunities = opportunities.filter(opp => {
    const oppName = opp.name || '';
    const oppCompany = opp.company || '';
    const oppLeadName = opp.leadName || '';
    const matchesSearch = oppName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      oppCompany.toLowerCase().includes(searchTerm.toLowerCase()) ||
      oppLeadName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = stageFilter === 'all' || opp.stage === stageFilter;
    const matchesPriority = priorityFilter === 'all' || opp.priority === priorityFilter;
    const matchesLead = !leadIdFilter || opp.lead_id === leadIdFilter || String(opp.lead_id) === String(leadIdFilter);
    return matchesSearch && matchesStage && matchesPriority && matchesLead;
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

  // SEVENTEEN


  const handleDeleteOpportunity = async (e, id) => {
    e.stopPropagation();
    const oppToDelete = opportunities.find(o => o.id === id);
    if (!oppToDelete) return;

    const confirmDelete = window.confirm("Are you sure you want to delete this opportunity?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem('access_token');
      const isSuperAdmin = JSON.parse(atob(token.split('.')[1])).role === 'super_admin';

      let url = `${API_BASE_URL}/opportunities/${id}`;
      if (isSuperAdmin && oppToDelete.company_schema) {
        url = `${API_BASE_URL}/admin/master/opportunities/${id}?company_schema=${oppToDelete.company_schema}`;
      }

      const response = await fetch(url, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error("Failed to delete");
      fetchOpportunities();
      setSuccessMessage("Opportunity successfully deleted!"); // 👈 പുതിയ മെസ്സേജ്
      setTimeout(() => setSuccessMessage(""), 3000);

    } catch (error) {
      console.error("Error deleting opportunity:", error);
      alert("Failed to delete opportunity.");
    }
  };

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

  const kanbanStages = {
    'Qualification': opportunities.filter(o => o.stage === 'Qualification'),
    'Proposal': opportunities.filter(o => o.stage === 'Proposal'),
    'Negotiation': opportunities.filter(o => o.stage === 'Negotiation'),
    'Closed Won': opportunities.filter(o => o.stage === 'Closed Won')
  };


  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <Sidebar currentModule={currentModule} />
        <div className="main-content">
          <div className="top-bar">
            <h2 className="page-title">Opportunities</h2>
            <div className="top-bar-actions">

              {/* <button className="btn btn-secondary">Import</button>
              <button className="btn btn-secondary">Export</button> */}


              <div style={{ position: "relative" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    height: "36px", width: "36px", padding: 0
                  }}
                >
                  {/* 3 Dots SVG Icon */}
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="1"></circle>
                    <circle cx="12" cy="5" r="1"></circle>
                    <circle cx="12" cy="19" r="1"></circle>
                  </svg>
                </button>

                {/* Three Dot Dropdown Menu */}
                {isMoreMenuOpen && (
                  <>
                    <div
                      onClick={() => setIsMoreMenuOpen(false)}
                      style={{ position: "fixed", inset: 0, zIndex: 99998 }}
                    ></div>
                    <div style={{
                      position: "absolute", top: "100%", right: 0, marginTop: "8px",
                      background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.15)", minWidth: "160px",
                      zIndex: 99999, overflow: "hidden", display: "flex", flexDirection: "column"
                    }}>
                      <div
                        onClick={() => {
                          setIsMoreMenuOpen(false); // Menu close ചെയ്യാൻ
                          setShowCustomizeModal(true); // Customize modal തുറക്കാൻ
                        }}
                        style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", color: "#1e293b", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                        onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                        onMouseLeave={(e) => e.target.style.background = "transparent"}
                      >
                        <span>⚙️</span> Customize
                      </div>
                    </div>
                  </>
                )}
              </div>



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
          {leadIdFilter && (
            <div style={{
              padding: '10px 32px',
              background: '#eff6ff',
              borderBottom: '1px solid #bfdbfe',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '13px',
              color: '#1d4ed8'
            }}>
              <span>Showing opportunities linked to this lead</span>
              <button
                onClick={() => navigate('/opportunity')}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#1d4ed8', fontWeight: 600, fontSize: '13px',
                  textDecoration: 'underline'
                }}
              >
                Clear filter
              </button>
            </div>
          )}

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
                    <tr
                      key={opp.id}
                      onClick={() => {
                        const targetUrl = opp.company_schema
                          ? `/opportunity/${opp.id}?schema=${opp.company_schema}`
                          : `/opportunity/${opp.id}`;
                        navigate(targetUrl);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <div>
                          <div style={{ fontWeight: 500 }}>{opp.name}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: 11, color: '#64748b' }}>{opp.company}</span>
                            {opp.company_schema && (
                              <span style={{
                                fontSize: '9px',
                                background: '#f1f5f9',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                color: '#475569',
                                fontWeight: 'bold',
                                textTransform: 'uppercase'
                              }}>
                                {opp.company_schema}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td><span className={`stage-badge ${getStageClass(opp.stage)}`}>{opp.stage}</span></td>
                      <td style={{ fontWeight: 600 }}>{opp.amount}</td>
                      <td><span className="probability-percent">{opp.probability}%</span></td>
                      <td>{opp.expectedClose ? formatDate(opp.expectedClose) : 'N/A'}</td>
                      <td className={getPriorityClass(opp.priority)}>{opp.priority}</td>
                      <td>{opp.assignedTo}</td>
                      <td>
                        <button
                          onClick={(e) => handleDeleteOpportunity(e, opp.id)}
                          style={{ color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                          title="Delete Opportunity"
                        >
                          {Icons.trash}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {viewMode === 'card' && (
            <div className="card-grid">
              {paginatedOpportunities.map((opp) => (
                <div key={opp.id} className="opportunity-card" onClick={() => navigate(`/opportunity/${opp.id}`)}>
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
                      <div key={opp.id} className="kanban-card" onClick={() => navigate(`/opportunity/${opp.id}`)}>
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

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Opportunity"
        onSave={() => {
          // Optional: show a success message if you want
          console.log("Opportunity List layout saved");
        }}
      />

      <CreateOpportunityModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateOpportunity}
      />

      {successMessage && (
        <div className="success-toast">
          {successMessage}
        </div>
      )}
    </>
  );
}