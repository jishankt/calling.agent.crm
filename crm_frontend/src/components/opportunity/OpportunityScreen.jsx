import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";


// --- CSS ---
const css = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body, #root { height: 100%; width: 100%; }
  Body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f7fa; color: #1e293b; }
  .opportunity-container { height: 100vh; width: 100%; background: #f5f7fa; display: flex; flex-direction: column; overflow: hidden; }
  .top-nav { background: white; border-bottom: 1px solid #e2e8f0; padding: 0 32px; height: 64px; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
  .nav-left { display: flex; align-items: center; gap: 16px; }
  .back-btn { display: flex; align-items: center; gap: 8px; padding: 8px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; color: #475569; cursor: pointer; font-size: 13px; font-weight: 500; transition: all 0.2s; }
  .back-btn:hover { background: #f1f5f9; border-color: #cbd5e1; color: #1e293b; transform: translateX(-2px); }
  .breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #64748b; }
  .breadcrumb span:last-child { color: #0f172a; font-weight: 500; }
  .action-buttons { display: flex; gap: 12px; }
  .btn { padding: 8px 20px; border-radius: 6px; font-size: 13px; font-weight: 500; cursor: pointer; border: none; }
  .btn-secondary { background: white; border: 1px solid #cbd5e1; color: #475569; }
  .btn-primary { background: #2490ef; color: white; }
  .profile-header { background: white; border-bottom: 1px solid #e2e8f0; padding: 24px 32px; flex-shrink: 0; }
  .header-main { display: flex; align-items: flex-start; gap: 24px; }
  .avatar-large { width: 72px; height: 72px; background: #2490ef; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 600; flex-shrink: 0; }
  .header-info { flex: 1; }
  .name-section { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
  .opportunity-name { font-size: 24px; font-weight: 600; color: #0f172a; }
  .badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; }
  .badge-info { background: #e8f0fe; color: #1967d2; }
  .title { font-size: 14px; color: #475569; margin-bottom: 12px; }
  .info-row { display: flex; gap: 24px; flex-wrap: wrap; }
  .info-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #475569; }
  .tabs { display: flex; gap: 4px; padding: 0 32px; background: white; border-bottom: 1px solid #e2e8f0; flex-shrink: 0; }
  .tab-btn { padding: 14px 24px; background: none; border: none; font-size: 14px; font-weight: 500; color: #64748b; cursor: pointer; border-bottom: 2px solid transparent; }
  .tab-btn.active { color: #2490ef; border-bottom-color: #2490ef; }
  .content-area { flex: 1; overflow-y: auto; padding: 24px 32px; }
  .two-column { display: grid; grid-template-columns: 1fr 360px; gap: 24px; }
  .card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 24px; overflow: hidden; }
  .card-header { padding: 16px 24px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; }
  .card-body { padding: 8px 24px 16px; }
  .detail-row { display: flex; padding: 12px 0; border-bottom: 1px solid #f1f5f9; }
  .detail-label { width: 130px; font-size: 13px; color: #64748b; font-weight: 500; flex-shrink: 0; }
  .detail-value { flex: 1; font-size: 14px; color: #0f172a; }
  .probability-value { font-weight: 600; color: #2490ef; }
  .stage-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; display: inline-block; }
  .stage-qualification { background: #e8f0fe; color: #1967d2; }
  .stage-proposal { background: #fef7e0; color: #b45f06; }
  .stage-negotiation { background: #fce8e6; color: #c5221f; }
  .stage-closed-won { background: #e6f4ea; color: #137333; }
  .stage-closed-lost { background: #fce8e6; color: #c5221f; }
  .priority-high { color: #c5221f; font-weight: 600; }
  .priority-medium { color: #b45f06; font-weight: 600; }
  .priority-low { color: #137333; font-weight: 600; }
  .tags-container { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 0; }
  .tag { padding: 4px 12px; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 20px; font-size: 12px; color: #334155; }
  .action-btn { width: 100%; padding: 10px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; display: flex; align-items: center; gap: 12px; font-size: 14px; color: #334155; cursor: pointer; margin-bottom: 10px; }
  .icon { width: 16px; height: 16px; color: #64748b; }
`;

// --- Icons ---
const Icons = {
  briefcase: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" /></svg>,
  user: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>,
  calendar: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>,
  tag: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M17.707 9.293l-5-5A1 1 0 0012 4H5a2 2 0 00-2 2v7a2 2 0 002 2h7a1 1 0 00.707-.293l5-5a1 1 0 000-1.414zM7 9a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>,
  back: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>,
};

export default function OpportunityScreen() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [opportunity, setOpportunity] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    const fetchOpportunityDetails = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const searchParams = new URLSearchParams(window.location.search);
        const schemaParam = searchParams.get('schema');

        let url = `${API_BASE_URL}/opportunities`;
        if (schemaParam) {
          url = `${API_BASE_URL}/opportunities?company_schema=${schemaParam}`;
        }

        const response = await fetch(url, {
          headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        });
        const data = await response.json();

        // Find the specific opportunity by ID
        const found = data.find(opp => opp.id === id);

        if (found) {
          setOpportunity({
            ...found,
            leadInitials: (found.lead_name || found.party || "UN").substring(0, 2).toUpperCase(),
            leadName: found.lead_name || found.party || "Unknown",
            company: found.company || found.party || "Unknown",
            deal_value: found.deal_value || found.opportunity_amount || 0,
            closing_date: found.closing_date || found.expected_closing_date,
            assigned_to: found.opportunity_owner || "Unassigned",
            contact_person: found.contact_person || found.party || "",
            priority: "Medium",
            products: ["Product A"],
            tags: ["New"],
            activities: [],
            notes: found.loss_reason || "No additional notes."
          });
        }
      } catch (error) {
        console.error("Failed to load opportunity:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchOpportunityDetails();
    }
  }, [id]);

  const handleEditOpportunity = async (updatedData) => {
    try {
      // Backend expects OpportunityCreate schema format
      const payload = {
        series: opportunity.series || "CRM-OPP-.YYYY.-",
        opportunity_from: opportunity.opportunity_from || getDoctypeAlias('Lead'),
        lead_name: updatedData.leadName || opportunity.leadName || "Unknown Lead",
        title: updatedData.title || opportunity.title,
        company: updatedData.company || opportunity.company || "Unknown Company",
        status: updatedData.stage === "Closed Lost" ? "Closed" : "Open",
        opportunity_owner: updatedData.assigned_to || opportunity.assigned_to,
        stage: updatedData.stage || opportunity.stage,
        probability: parseFloat(updatedData.probability || opportunity.probability || 0),
        closing_date: updatedData.closing_date ? new Date(updatedData.closing_date).toISOString().split('T')[0] : (opportunity.closing_date ? new Date(opportunity.closing_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]),
        currency: updatedData.currency || opportunity.currency || "",
        deal_value: parseFloat(updatedData.deal_value || opportunity.deal_value || 0),
      };

      const token = localStorage.getItem('access_token');
      const searchParams = new URLSearchParams(window.location.search);
      const schemaParam = searchParams.get('schema');

      let url = `${API_BASE_URL}/opportunities/${id}`;
      if (schemaParam) {
        url = `${API_BASE_URL}/opportunities/${id}?company_schema=${schemaParam}`;
      }

      const response = await fetch(url, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to update");
      }

      const updatedOpp = await response.json();

      // Update UI with new data
      setOpportunity(prev => ({
        ...prev,
        ...updatedOpp,
        leadName: updatedOpp.lead_name,
        company: updatedOpp.company,
        deal_value: updatedOpp.deal_value,
        closing_date: updatedOpp.closing_date,
        stage: updatedOpp.stage
      }));

      setIsEditModalOpen(false);
      alert("Opportunity updated successfully!");

    } catch (error) {
      console.error("Error updating opportunity:", error);
      alert(`Could not update: ${error.message}`);
    }
  };


  const handleDelete = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this opportunity?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem('access_token');
      const searchParams = new URLSearchParams(window.location.search);
      const schemaParam = searchParams.get('schema');

      let url = `${API_BASE_URL}/opportunities/${id}`;
      if (schemaParam) {
        url = `${API_BASE_URL}/opportunities/${id}?company_schema=${schemaParam}`;
      }

      const response = await fetch(url, {
        method: "DELETE",
        headers: {
          "Authorization": token ? `Bearer ${token}` : ''
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Backend Error:", errorData);
        throw new Error(errorData.detail || "Failed to delete");
      }

      alert("Opportunity deleted successfully!");
      navigate("/opportunity");

    } catch (error) {
      console.error("Error deleting opportunity:", error);
      alert(`Could not delete: ${error.message}`);
    }
  };

  const handleBack = () => {
    navigate(-1); // Go back to the previous page (list screen)
  };

  const getStageClass = (stage) => {
    switch (stage) {
      case 'Qualification': return 'stage-qualification';
      case 'Proposal': return 'stage-proposal';
      case 'Negotiation': return 'stage-negotiation';
      case 'Closed Won': return 'stage-closed-won';
      case 'Closed Lost': return 'stage-closed-lost';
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

  const formatCurrency = (amount, currency = '') => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: currency, maximumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (isLoading) return <div style={{ padding: 40 }}>Loading details...</div>;
  if (!opportunity) return <div style={{ padding: 40 }}>Opportunity not found!</div>;

  const expectedRevenue = opportunity.deal_value && opportunity.probability
    ? (opportunity.deal_value * opportunity.probability) / 100
    : null;

  return (
    <>
      <style>{css}</style>
      <div className="opportunity-container">

        {/* TOP NAV */}
        <div className="top-nav">
          <div className="nav-left">
            <button className="back-btn" onClick={handleBack}>
              {Icons.back} Back
            </button>
            <div className="breadcrumb">
              <span>CRM</span>
              <span>/</span>
              <span>Sales</span>
              <span>/</span>
              <span>Opportunities</span>
              <span>/</span>
              <span>{opportunity.title}</span>
            </div>
          </div>
          <div className="action-buttons">
            <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            <button className="btn btn-secondary" onClick={() => {
              sessionStorage.removeItem('oppFormData');
              sessionStorage.removeItem('oppItemsData');
              sessionStorage.removeItem('oppAddressesData');
              navigate('/opportunities/new', { state: { initialData: opportunity } });
            }}>Edit</button>
            <button className="btn btn-primary">Create Quote</button>

          </div>
        </div>

        {/* HEADER */}
        <div className="profile-header">
          <div className="header-main">
            <div className="avatar-large">{opportunity.leadInitials}</div>
            <div className="header-info">
              <div className="name-section">
                <h1 className="opportunity-name">{opportunity.title}</h1>
                <span className={`badge ${getStageClass(opportunity.stage)}`}>{opportunity.stage}</span>
                <span className="badge badge-info">{opportunity.priority} Priority</span>
              </div>
              <div className="title">{opportunity.company} — Lead: {opportunity.leadName}</div>
              <div className="info-row">
                <span className="info-item">{Icons.briefcase} Deal Value: {formatCurrency(opportunity.deal_value, opportunity.currency)}</span>
                <span className="info-item">{Icons.calendar} Closing: {formatDate(opportunity.closing_date)}</span>
                <span className="info-item">{Icons.user} {opportunity.assigned_to}</span>
              </div>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="tabs">
          <button className={`tab-btn ${activeTab === "overview" ? "active" : ""}`} onClick={() => setActiveTab("overview")}>Overview</button>
          <button className={`tab-btn ${activeTab === "activity" ? "active" : ""}`} onClick={() => setActiveTab("activity")}>Activity</button>
        </div>

        {/* CONTENT */}
        <div className="content-area">
          {activeTab === "overview" && (
            <div className="two-column">
              <div>
                <div className="card">
                  <div className="card-header">{Icons.briefcase} {getDoctypeAlias('Opportunity')} Details</div>
                  <div className="card-body">
                    <div className="detail-row"><div className="detail-label">Title</div><div className="detail-value">{opportunity.title}</div></div>
                    <div className="detail-row"><div className="detail-label">Company</div><div className="detail-value">{opportunity.company}</div></div>
                    <div className="detail-row"><div className="detail-label">Deal Value</div><div className="detail-value">{formatCurrency(opportunity.deal_value, opportunity.currency)}</div></div>
                    <div className="detail-row"><div className="detail-label">Stage</div><div className="detail-value"><span className={`stage-badge ${getStageClass(opportunity.stage)}`}>{opportunity.stage}</span></div></div>
                    <div className="detail-row"><div className="detail-label">Probability</div><div className="detail-value"><span className="probability-value">{opportunity.probability}%</span></div></div>
                    <div className="detail-row"><div className="detail-label">Expected Revenue</div><div className="detail-value">{expectedRevenue ? formatCurrency(expectedRevenue, opportunity.currency) : '—'}</div></div>
                    <div className="detail-row"><div className="detail-label">Closing Date</div><div className="detail-value">{formatDate(opportunity.closing_date)}</div></div>
                  </div>
                </div>
              </div>

              <div>
                <div className="card">
                  <div className="card-header">Assignment</div>
                  <div className="card-body">
                    <div className="detail-row"><div className="detail-label">Assigned To</div><div className="detail-value">{opportunity.assigned_to}</div></div>
                    <div className="detail-row"><div className="detail-label">Created On</div><div className="detail-value">{formatDate(opportunity.created_at)}</div></div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">{Icons.tag} Tags</div>
                  <div className="card-body">
                    <div className="tags-container">
                      {opportunity.tags?.map(tag => (<span key={tag} className="tag">{tag}</span>))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "activity" && (
            <div>
              <p>Activity timeline components go here...</p>
            </div>
          )}
        </div>

      </div>
    </>
  );
}



