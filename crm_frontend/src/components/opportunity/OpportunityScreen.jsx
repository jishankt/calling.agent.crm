import { useState } from "react";

const getOpportunityById = (id) => {
  const opportunitiesMap = {
    "OPP-2024-0001": {
      id: "OPP-2024-0001",
      title: "NovaTech ERP Implementation",
      lead_id: "LEAD-001",
      leadName: "Arjun Mehta",
      leadInitials: "AM",
      company: "NovaTech Solutions",
      deal_value: 1850000,
      currency: "INR",
      stage: "Qualification",
      probability: 60,
      closing_date: "2025-06-30T00:00:00Z",
      expectedClose: "2025-06-30",
      assigned_to: "Priya Nair",
      assignedInitials: "PN",
      priority: "High",
      status: "Active",
      created_at: "2025-04-01T00:00:00Z",
      last_activity: "2025-04-13T10:30:00Z",
      products: ["ERP Suite", "Implementation Services"],
      tags: ["Enterprise", "High Value"],
      description: "Complete ERP implementation for NovaTech's operations division including finance, HR, and supply chain modules.",
      notes: "Client is very interested. Budget approved. Looking for Q3 implementation.",
      activities: [
        { type: "meeting", label: "Initial discovery meeting", time: "2 days ago", by: "Priya Nair" },
        { type: "call", label: "Follow-up call with CTO", time: "1 day ago", by: "Priya Nair" },
        { type: "email", label: "Sent proposal document", time: "Yesterday", by: "Priya Nair" },
      ],
      contact_person: "Arjun Mehta",
      contact_email: "arjun@novatech.com",
      contact_phone: "+91 98765 43210",
      lead_source: "Inbound",
      opportunity_type: "New Business",
      pipeline: "Sales",
      loss_reason: null,
    },
    "OPP-2024-0002": {
      id: "OPP-2024-0002",
      title: "Sharma Enterprises Supply Chain",
      lead_id: "LEAD-002",
      leadName: "Neha Sharma",
      leadInitials: "NS",
      company: "Sharma Enterprises",
      deal_value: 4200000,
      currency: "INR",
      stage: "Proposal",
      probability: 75,
      closing_date: "2025-08-15T00:00:00Z",
      expectedClose: "2025-08-15",
      assigned_to: "Priya Nair",
      assignedInitials: "PN",
      priority: "Medium",
      status: "Active",
      created_at: "2025-04-02T00:00:00Z",
      last_activity: "2025-04-12T14:20:00Z",
      products: ["Supply Chain Module", "Inventory Management"],
      tags: ["Manufacturing", "Medium Priority"],
      description: "Supply chain optimization and inventory management system for manufacturing operations.",
      notes: "Waiting for technical review. Demo scheduled next week.",
      activities: [
        { type: "call", label: "Initial contact", time: "5 days ago", by: "Priya Nair" },
        { type: "meeting", label: "Product demo", time: "3 days ago", by: "Priya Nair" },
      ],
      contact_person: "Neha Sharma",
      contact_email: "neha@sharmaenterprises.com",
      contact_phone: "+91 87654 32109",
      lead_source: "Referral",
      opportunity_type: "Upsell",
      pipeline: "Sales",
      loss_reason: null,
    },
  };
  
  return opportunitiesMap[id] || opportunitiesMap["OPP-2024-0001"];
};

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

  .opportunity-container {
    height: 100vh;
    width: 100%;
    background: #f5f7fa;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .top-nav {
    background: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 32px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .nav-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .back-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    color: #475569;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    transition: all 0.2s;
  }

  .back-btn:hover {
    background: #f1f5f9;
    border-color: #cbd5e1;
    color: #1e293b;
    transform: translateX(-2px);
  }

  .back-btn svg {
    transition: transform 0.2s;
  }

  .back-btn:hover svg {
    transform: translateX(-2px);
  }

  .breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #64748b;
  }

  .breadcrumb span:last-child {
    color: #0f172a;
    font-weight: 500;
  }

  .action-buttons {
    display: flex;
    gap: 12px;
  }

  .btn {
    padding: 8px 20px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    border: none;
    transition: all 0.2s;
    font-family: inherit;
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

  .btn-primary {
    background: #2490ef;
    color: white;
  }

  .btn-primary:hover {
    background: #1a6db8;
  }

  .profile-header {
    background: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 24px 32px;
    flex-shrink: 0;
  }

  .header-main {
    display: flex;
    align-items: flex-start;
    gap: 24px;
  }

  .avatar-large {
    width: 72px;
    height: 72px;
    background: #2490ef;
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    font-weight: 600;
    flex-shrink: 0;
  }

  .header-info {
    flex: 1;
  }

  .name-section {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 8px;
  }

  .opportunity-name {
    font-size: 24px;
    font-weight: 600;
    color: #0f172a;
  }

  .badge {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
  }

  .badge-success {
    background: #dcfce7;
    color: #166534;
  }

  .badge-warning {
    background: #fef3c7;
    color: #92400e;
  }

  .badge-info {
    background: #e8f0fe;
    color: #1967d2;
  }

  .badge-danger {
    background: #fee2e2;
    color: #991b1b;
  }

  .title {
    font-size: 14px;
    color: #475569;
    margin-bottom: 12px;
  }

  .info-row {
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
  }

  .info-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #475569;
  }

  .tabs {
    display: flex;
    gap: 4px;
    padding: 0 32px;
    background: white;
    border-bottom: 1px solid #e2e8f0;
    flex-shrink: 0;
  }

  .tab-btn {
    padding: 14px 24px;
    background: none;
    border: none;
    font-size: 14px;
    font-weight: 500;
    color: #64748b;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
    font-family: inherit;
  }

  .tab-btn.active {
    color: #2490ef;
    border-bottom-color: #2490ef;
  }

  .tab-btn:hover {
    color: #334155;
  }

  .content-area {
    flex: 1;
    overflow-y: auto;
    padding: 24px 32px;
  }

  .two-column {
    display: grid;
    grid-template-columns: 1fr 360px;
    gap: 24px;
  }

  .card {
    background: white;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    margin-bottom: 24px;
    overflow: hidden;
  }

  .card-header {
    padding: 16px 24px;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .card-title {
    font-size: 13px;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .card-body {
    padding: 8px 24px 16px;
  }

  .detail-row {
    display: flex;
    padding: 12px 0;
    border-bottom: 1px solid #f1f5f9;
  }

  .detail-row:last-child {
    border-bottom: none;
  }

  .detail-label {
    width: 130px;
    font-size: 13px;
    color: #64748b;
    font-weight: 500;
    flex-shrink: 0;
  }

  .detail-value {
    flex: 1;
    font-size: 14px;
    color: #0f172a;
  }

  .probability-value {
    font-weight: 600;
    color: #2490ef;
  }

  .stage-badge {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
    display: inline-block;
  }

  .stage-qualification { background: #e8f0fe; color: #1967d2; }
  .stage-proposal { background: #fef7e0; color: #b45f06; }
  .stage-negotiation { background: #fce8e6; color: #c5221f; }
  .stage-closed-won { background: #e6f4ea; color: #137333; }
  .stage-closed-lost { background: #fce8e6; color: #c5221f; }

  .priority-high { color: #c5221f; font-weight: 600; }
  .priority-medium { color: #b45f06; font-weight: 600; }
  .priority-low { color: #137333; font-weight: 600; }

  .tags-container {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 0;
  }

  .tag {
    padding: 4px 12px;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
    border-radius: 20px;
    font-size: 12px;
    color: #334155;
  }

  .tag-add {
    background: white;
    border: 1px dashed #cbd5e1;
    color: #64748b;
    cursor: pointer;
  }

  .tag-add:hover {
    background: #f8fafc;
    border-color: #2490ef;
    color: #2490ef;
  }

  .action-btn {
    width: 100%;
    padding: 10px 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 14px;
    color: #334155;
    cursor: pointer;
    margin-bottom: 10px;
    transition: all 0.2s;
    font-family: inherit;
  }

  .action-btn:hover {
    background: white;
    border-color: #cbd5e1;
    color: #2490ef;
  }

  .activity-item {
    display: flex;
    gap: 16px;
    padding: 16px 0;
    border-bottom: 1px solid #f1f5f9;
  }

  .activity-item:last-child {
    border-bottom: none;
  }

  .activity-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .activity-content {
    flex: 1;
  }

  .activity-title {
    font-size: 14px;
    font-weight: 500;
    color: #0f172a;
    margin-bottom: 6px;
  }

  .activity-meta {
    font-size: 12px;
    color: #64748b;
  }

  .note-box {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 16px;
    font-size: 14px;
    line-height: 1.6;
    color: #334155;
    margin-bottom: 16px;
  }

  .note-textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 14px;
    font-family: inherit;
    resize: vertical;
    margin-bottom: 12px;
  }

  .note-textarea:focus {
    outline: none;
    border-color: #2490ef;
  }

  .icon {
    width: 16px;
    height: 16px;
    color: #64748b;
  }

  .max-width-600 {
    max-width: 600px;
  }

  .formatted-amount {
    font-weight: 600;
    color: #0f172a;
  }
`;

const Icons = {
  briefcase: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" /></svg>,
  user: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>,
  calendar: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>,
  tag: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M17.707 9.293l-5-5A1 1 0 0012 4H5a2 2 0 00-2 2v7a2 2 0 002 2h7a1 1 0 00.707-.293l5-5a1 1 0 000-1.414zM7 9a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>,
  clock: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>,
  call: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>,
  mail: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>,
  meeting: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>,
  back: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>,
  phone: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>,
  email: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>,
  building: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4z" clipRule="evenodd" /></svg>,
};

export default function OpportunityScreen({ opportunityId, onBack }) {
  const [activeTab, setActiveTab] = useState("overview");
  const opportunity = getOpportunityById(opportunityId);

  const getStageClass = (stage) => {
    switch(stage) {
      case 'Qualification': return 'stage-qualification';
      case 'Proposal': return 'stage-proposal';
      case 'Negotiation': return 'stage-negotiation';
      case 'Closed Won': return 'stage-closed-won';
      case 'Closed Lost': return 'stage-closed-lost';
      default: return 'stage-qualification';
    }
  };

  const getPriorityClass = (priority) => {
    switch(priority) {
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

  const formatCurrency = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const expectedRevenue = opportunity.deal_value && opportunity.probability
    ? (opportunity.deal_value * opportunity.probability) / 100
    : null;

  const iconColors = {
    call: { bg: "#f0fdf4", color: "#166534" },
    email: { bg: "#eff6ff", color: "#1e40af" },
    meeting: { bg: "#fef3c7", color: "#92400e" },
    note: { bg: "#f3e8ff", color: "#6b21a5" },
  };

  const icons = {
    call: Icons.call,
    email: Icons.email,
    meeting: Icons.meeting,
    note: Icons.note,
  };

  return (
    <>
      <style>{css}</style>
      <div className="opportunity-container">
        <div className="top-nav">
          <div className="nav-left">
            <button className="back-btn" onClick={onBack}>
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
            <button className="btn btn-secondary">Edit</button>
            <button className="btn btn-primary">Create Quote</button>
          </div>
        </div>

        <div className="profile-header">
          <div className="header-main">
            <div className="avatar-large">{opportunity.leadInitials}</div>
            <div className="header-info">
              <div className="name-section">
                <h1 className="opportunity-name">{opportunity.title}</h1>
                <span className={`badge ${getStageClass(opportunity.stage)}`}>{opportunity.stage}</span>
                <span className="badge badge-info">{opportunity.priority} Priority</span>
              </div>
              <div className="title">{opportunity.company} · Lead: {opportunity.leadName}</div>
              <div className="info-row">
                <span className="info-item">{Icons.briefcase} Deal Value: {formatCurrency(opportunity.deal_value, opportunity.currency)}</span>
                <span className="info-item">{Icons.calendar} Closing: {formatDate(opportunity.closing_date)}</span>
                <span className="info-item">{Icons.user} {opportunity.assigned_to}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${activeTab === "overview" ? "active" : ""}`} onClick={() => setActiveTab("overview")}>Overview</button>
          <button className={`tab-btn ${activeTab === "activity" ? "active" : ""}`} onClick={() => setActiveTab("activity")}>Activity</button>
          <button className={`tab-btn ${activeTab === "notes" ? "active" : ""}`} onClick={() => setActiveTab("notes")}>Notes</button>
        </div>

        <div className="content-area">
          {activeTab === "overview" && (
            <div className="two-column">
              <div>
                <div className="card">
                  <div className="card-header">{Icons.briefcase}<span className="card-title">Opportunity Details</span></div>
                  <div className="card-body">
                    <div className="detail-row"><div className="detail-label">Opportunity Title</div><div className="detail-value">{opportunity.title}</div></div>
                    <div className="detail-row"><div className="detail-label">Lead Name</div><div className="detail-value">{opportunity.leadName}</div></div>
                    <div className="detail-row"><div className="detail-label">Company</div><div className="detail-value">{opportunity.company}</div></div>
                    <div className="detail-row"><div className="detail-label">Contact Person</div><div className="detail-value">{opportunity.contact_person || '—'}</div></div>
                    <div className="detail-row"><div className="detail-label">Contact Email</div><div className="detail-value">{opportunity.contact_email || '—'}</div></div>
                    <div className="detail-row"><div className="detail-label">Contact Phone</div><div className="detail-value">{opportunity.contact_phone || '—'}</div></div>
                    <div className="detail-row"><div className="detail-label">Deal Value</div><div className="detail-value">{formatCurrency(opportunity.deal_value, opportunity.currency)}</div></div>
                    <div className="detail-row"><div className="detail-label">Currency</div><div className="detail-value">{opportunity.currency}</div></div>
                    <div className="detail-row"><div className="detail-label">Stage</div><div className="detail-value"><span className={`stage-badge ${getStageClass(opportunity.stage)}`}>{opportunity.stage}</span></div></div>
                    <div className="detail-row"><div className="detail-label">Probability</div><div className="detail-value"><span className="probability-value">{opportunity.probability}%</span></div></div>
                    <div className="detail-row"><div className="detail-label">Expected Revenue</div><div className="detail-value">{expectedRevenue ? formatCurrency(expectedRevenue, opportunity.currency) : '—'}</div></div>
                    <div className="detail-row"><div className="detail-label">Closing Date</div><div className="detail-value">{formatDate(opportunity.closing_date)}</div></div>
                    <div className="detail-row"><div className="detail-label">Pipeline</div><div className="detail-value">{opportunity.pipeline || 'Sales'}</div></div>
                    <div className="detail-row"><div className="detail-label">Opportunity Type</div><div className="detail-value">{opportunity.opportunity_type || 'New Business'}</div></div>
                    <div className="detail-row"><div className="detail-label">Lead Source</div><div className="detail-value">{opportunity.lead_source || '—'}</div></div>
                    <div className="detail-row"><div className="detail-label">Priority</div><div className={`detail-value ${getPriorityClass(opportunity.priority)}`}>{opportunity.priority}</div></div>
                    {opportunity.loss_reason && (
                      <div className="detail-row"><div className="detail-label">Loss Reason</div><div className="detail-value" style={{ color: '#c5221f' }}>{opportunity.loss_reason}</div></div>
                    )}
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">{Icons.tag}<span className="card-title">Products & Services</span></div>
                  <div className="card-body">
                    <div className="tags-container">
                      {opportunity.products.map(product => (<span key={product} className="tag">{product}</span>))}
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header"><span className="card-title">Description</span></div>
                  <div className="card-body">
                    <div className="detail-value">{opportunity.description || 'No description provided'}</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="card">
                  <div className="card-header"><span className="card-title">Assignment</span></div>
                  <div className="card-body">
                    <div className="detail-row"><div className="detail-label">Assigned To</div><div className="detail-value">{opportunity.assigned_to}</div></div>
                    <div className="detail-row"><div className="detail-label">Created On</div><div className="detail-value">{formatDate(opportunity.created_at)}</div></div>
                    <div className="detail-row"><div className="detail-label">Last Activity</div><div className="detail-value">{formatDate(opportunity.last_activity)}</div></div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header"><span className="card-title">Tags</span></div>
                  <div className="card-body">
                    <div className="tags-container">
                      {opportunity.tags.map(tag => (<span key={tag} className="tag">{tag}</span>))}
                      <span className="tag tag-add">+ Add Tag</span>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header"><span className="card-title">Quick Actions</span></div>
                  <div className="card-body">
                    <button className="action-btn">{Icons.call} Log a Call</button>
                    <button className="action-btn">{Icons.mail} Send Email</button>
                    <button className="action-btn">{Icons.meeting} Schedule Meeting</button>
                    <button className="action-btn">{Icons.briefcase} Create Quote</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="max-width-600">
              <div className="card">
                <div className="card-header">{Icons.clock}<span className="card-title">Activity Timeline</span></div>
                <div className="card-body">
                  {opportunity.activities.map((activity, idx) => (
                    <div key={idx} className="activity-item">
                      <div className="activity-icon" style={{ background: iconColors[activity.type].bg, color: iconColors[activity.type].color }}>{icons[activity.type]}</div>
                      <div className="activity-content">
                        <div className="activity-title">{activity.label}</div>
                        <div className="activity-meta">by {activity.by} · {activity.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "notes" && (
            <div className="max-width-600">
              <div className="card">
                <div className="card-header">{Icons.tag}<span className="card-title">Notes</span></div>
                <div className="card-body">
                  <div className="note-box">{opportunity.notes}</div>
                  <textarea className="note-textarea" placeholder="Add a note about this opportunity..." rows={3} />
                  <button className="btn btn-primary" style={{ width: "100%" }}>Save Note</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}