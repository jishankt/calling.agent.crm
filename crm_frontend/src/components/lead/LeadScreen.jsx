import { useState } from "react";

const lead = {
  id: "LEAD-2024-0087",
  name: "Arjun Mehta",
  initials: "AM",
  title: "Chief Technology Officer",
  company: "NovaTech Solutions Pvt. Ltd.",
  industry: "Information Technology",
  website: "www.novatech.in",
  employees: "501–1000",
  annualRevenue: "₹42 Cr",
  status: "Qualified",
  source: "LinkedIn Campaign",
  rating: "Hot",
  score: 87,
  assignedTo: "Priya Nair",
  assignedInitials: "PN",
  createdOn: "04 Apr 2025",
  lastActivity: "2 hours ago",
  expectedClose: "30 Jun 2025",
  dealValue: "₹18,50,000",
  email: "arjun.mehta@novatech.in",
  phone: "+91 98451 23456",
  mobile: "+91 87654 32109",
  location: "Bengaluru, Karnataka",
  linkedin: "linkedin.com/in/arjunmehta",
  notes: "Arjun is interested in our ERP suite for NovaTech's operations division. They are currently using a legacy SAP system and want to migrate in Q3. Budget approval pending from CFO — follow up after 15th April.",
  activities: [
    { type: "call", label: "Discovery call completed", time: "2 hrs ago", by: "Priya Nair" },
    { type: "email", label: "Proposal email sent", time: "Yesterday", by: "Priya Nair" },
    { type: "meeting", label: "Product demo scheduled", time: "3 days ago", by: "Rohan Das" },
    { type: "note", label: "Lead qualified after screening", time: "1 week ago", by: "Priya Nair" },
  ],
  tags: ["ERP Migration", "High Priority", "Q3 Target"],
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

  /* Main Layout - Full Screen */
  .lead-container {
    height: 100vh;
    width: 100%;
    background: #f5f7fa;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* Top Navigation Bar */
  .top-nav {
    background: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 32px;
    height: 60px;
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
    gap: 6px;
    padding: 6px 12px;
    background: none;
    border: none;
    color: #64748b;
    cursor: pointer;
    font-size: 13px;
    border-radius: 6px;
    transition: all 0.2s;
    font-family: inherit;
  }

  .back-btn:hover {
    background: #f1f5f9;
    color: #1e293b;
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
    border-radius: 8px;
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
    background: #0f172a;
    color: white;
  }

  .btn-primary:hover {
    background: #1e293b;
  }

  /* Profile Header */
  .profile-header {
    background: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 20px 32px;
    flex-shrink: 0;
  }

  .header-main {
    display: flex;
    align-items: flex-start;
    gap: 24px;
  }

  .avatar-large {
    width: 64px;
    height: 64px;
    background: #0f172a;
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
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
    margin-bottom: 6px;
  }

  .lead-name {
    font-size: 22px;
    font-weight: 600;
    color: #0f172a;
  }

  .badge {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 11px;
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

  .title {
    font-size: 14px;
    color: #475569;
    margin-bottom: 10px;
  }

  .contact-row {
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
  }

  .contact-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: #475569;
  }

  .score-card {
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    border-radius: 12px;
    padding: 10px 20px;
    text-align: center;
    flex-shrink: 0;
  }

  .score-number {
    font-size: 28px;
    font-weight: 700;
    color: #166534;
  }

  .score-label {
    font-size: 10px;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-top: 4px;
  }

  /* Tabs */
  .tabs {
    display: flex;
    gap: 4px;
    padding: 0 32px;
    background: white;
    border-bottom: 1px solid #e2e8f0;
    flex-shrink: 0;
  }

  .tab-btn {
    padding: 12px 20px;
    background: none;
    border: none;
    font-size: 13px;
    font-weight: 500;
    color: #64748b;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
    font-family: inherit;
  }

  .tab-btn.active {
    color: #0f172a;
    border-bottom-color: #0f172a;
  }

  .tab-btn:hover {
    color: #334155;
  }

  /* Content Area - Scrollable */
  .content-area {
    flex: 1;
    overflow-y: auto;
    padding: 24px 32px;
  }

  .content-area::-webkit-scrollbar {
    width: 6px;
  }

  .content-area::-webkit-scrollbar-track {
    background: #e2e8f0;
    border-radius: 3px;
  }

  .content-area::-webkit-scrollbar-thumb {
    background: #94a3b8;
    border-radius: 3px;
  }

  /* Two Column Grid */
  .two-column {
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 24px;
  }

  /* Cards */
  .card {
    background: white;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    margin-bottom: 20px;
    overflow: hidden;
  }

  .card-header {
    padding: 14px 20px;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .card-title {
    font-size: 11px;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .card-body {
    padding: 6px 20px 10px;
  }

  /* Info Rows */
  .info-row {
    display: flex;
    padding: 10px 0;
    border-bottom: 1px solid #f1f5f9;
  }

  .info-row:last-child {
    border-bottom: none;
  }

  .info-label {
    width: 110px;
    font-size: 12px;
    color: #64748b;
    font-weight: 500;
    flex-shrink: 0;
  }

  .info-value {
    flex: 1;
    font-size: 13px;
    color: #0f172a;
  }

  .info-value a {
    color: #2563eb;
    text-decoration: none;
  }

  .info-value a:hover {
    text-decoration: underline;
  }

  /* Status Grid */
  .status-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 14px;
  }

  .status-card {
    padding: 10px;
    border-radius: 8px;
  }

  .status-card.green {
    background: #f0fdf4;
  }

  .status-card.red {
    background: #fef2f2;
  }

  .status-label {
    font-size: 9px;
    font-weight: 600;
    text-transform: uppercase;
    color: #475569;
    margin-bottom: 4px;
  }

  .status-value {
    font-size: 13px;
    font-weight: 600;
  }

  .status-value.green {
    color: #166534;
  }

  .status-value.red {
    color: #991b1b;
  }

  /* Tags */
  .tags-container {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 6px 0;
  }

  .tag {
    padding: 4px 12px;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
    border-radius: 20px;
    font-size: 11px;
    color: #334155;
  }

  .tag-add {
    background: white;
    border: 1px dashed #cbd5e1;
    color: #64748b;
    cursor: pointer;
  }

  /* Action Buttons Sidebar */
  .action-btn {
    width: 100%;
    padding: 9px 14px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    color: #334155;
    cursor: pointer;
    margin-bottom: 8px;
    transition: all 0.2s;
    font-family: inherit;
  }

  .action-btn:hover {
    background: white;
    border-color: #cbd5e1;
  }

  /* Activity Timeline */
  .activity-item {
    display: flex;
    gap: 14px;
    padding: 14px 0;
    border-bottom: 1px solid #f1f5f9;
  }

  .activity-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .activity-content {
    flex: 1;
  }

  .activity-title {
    font-size: 13px;
    font-weight: 500;
    color: #0f172a;
    margin-bottom: 4px;
  }

  .activity-meta {
    font-size: 11px;
    color: #64748b;
  }

  /* Notes Section */
  .note-box {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 14px;
    font-size: 13px;
    line-height: 1.6;
    color: #334155;
    margin-bottom: 14px;
  }

  .note-textarea {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 13px;
    font-family: inherit;
    resize: vertical;
    margin-bottom: 12px;
  }

  .note-textarea:focus {
    outline: none;
    border-color: #94a3b8;
  }

  /* Icons */
  .icon {
    width: 15px;
    height: 15px;
    color: #64748b;
  }

  .avatar-small {
    width: 22px;
    height: 22px;
    background: #0f172a;
    color: white;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 9px;
    font-weight: 600;
    margin-right: 6px;
  }

  /* Utilities */
  .max-width-600 {
    max-width: 600px;
  }
`;

const Icons = {
  back: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>,
  user: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>,
  mail: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>,
  phone: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>,
  location: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>,
  deal: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" /><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.028 2.353 1.169V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.028-2.354-1.169V5z" clipRule="evenodd" /></svg>,
  calendar: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>,
  clock: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>,
  note: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>,
  call: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>,
  meeting: <svg className="icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>,
};

export default function LeadScreen({ onBack }) {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <>
      <style>{css}</style>
      <div className="lead-container">
        {/* Top Navigation */}
        <div className="top-nav">
          <div className="nav-left">
            <button className="back-btn" onClick={onBack}>
              {Icons.back} Back
            </button>
            <div className="breadcrumb">
              <span>ERP</span>
              <span>/</span>
              <span>Sales</span>
              <span>/</span>
              <span>Leads</span>
              <span>/</span>
              <span>{lead.name}</span>
            </div>
          </div>
          <div className="action-buttons">
            <button className="btn btn-secondary">Edit</button>
            <button className="btn btn-primary">Convert to Opportunity</button>
          </div>
        </div>

        {/* Profile Header */}
        <div className="profile-header">
          <div className="header-main">
            <div className="avatar-large">{lead.initials}</div>
            <div className="header-info">
              <div className="name-section">
                <h1 className="lead-name">{lead.name}</h1>
                <span className="badge badge-success">{lead.status}</span>
                <span className="badge badge-warning">{lead.rating}</span>
              </div>
              <div className="title">{lead.title} · {lead.company}</div>
              <div className="contact-row">
                <span className="contact-item">{Icons.mail} {lead.email}</span>
                <span className="contact-item">{Icons.phone} {lead.phone}</span>
                <span className="contact-item">{Icons.location} {lead.location}</span>
              </div>
            </div>
            <div className="score-card">
              <div className="score-number">{lead.score}</div>
              <div className="score-label">Lead Score</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button 
            className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === "activity" ? "active" : ""}`}
            onClick={() => setActiveTab("activity")}
          >
            Activity
          </button>
          <button 
            className={`tab-btn ${activeTab === "notes" ? "active" : ""}`}
            onClick={() => setActiveTab("notes")}
          >
            Notes
          </button>
        </div>

        {/* Content */}
        <div className="content-area">
          {activeTab === "overview" && (
            <div className="two-column">
              {/* Left Column */}
              <div>
                <div className="card">
                  <div className="card-header">
                    {Icons.user}
                    <span className="card-title">Basic Information</span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <div className="info-label">Full Name</div>
                      <div className="info-value">{lead.name}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Job Title</div>
                      <div className="info-value">{lead.title}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Company</div>
                      <div className="info-value">{lead.company}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Industry</div>
                      <div className="info-value">{lead.industry}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Company Size</div>
                      <div className="info-value">{lead.employees} employees</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Website</div>
                      <div className="info-value"><a href="#">{lead.website}</a></div>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    {Icons.phone}
                    <span className="card-title">Contact Details</span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <div className="info-label">Email</div>
                      <div className="info-value"><a href="mailto:{lead.email}">{lead.email}</a></div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Phone</div>
                      <div className="info-value">{lead.phone}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Mobile</div>
                      <div className="info-value">{lead.mobile}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Location</div>
                      <div className="info-value">{lead.location}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">LinkedIn</div>
                      <div className="info-value"><a href="#">{lead.linkedin}</a></div>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    {Icons.deal}
                    <span className="card-title">Deal Information</span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <div className="info-label">Deal Value</div>
                      <div className="info-value">{lead.dealValue}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Annual Revenue</div>
                      <div className="info-value">{lead.annualRevenue}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Expected Close</div>
                      <div className="info-value">{lead.expectedClose}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Lead Source</div>
                      <div className="info-value">{lead.source}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div>
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Status & Assignment</span>
                  </div>
                  <div className="card-body">
                    <div className="status-grid">
                      <div className="status-card green">
                        <div className="status-label">Status</div>
                        <div className="status-value green">{lead.status}</div>
                      </div>
                      <div className="status-card red">
                        <div className="status-label">Rating</div>
                        <div className="status-value red">{lead.rating}</div>
                      </div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Assigned To</div>
                      <div className="info-value">
                        <span className="avatar-small">PN</span>
                        {lead.assignedTo}
                      </div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Lead ID</div>
                      <div className="info-value">{lead.id}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Created On</div>
                      <div className="info-value">{lead.createdOn}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Last Activity</div>
                      <div className="info-value">{lead.lastActivity}</div>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Tags</span>
                  </div>
                  <div className="card-body">
                    <div className="tags-container">
                      {lead.tags.map(tag => (
                        <span key={tag} className="tag">{tag}</span>
                      ))}
                      <span className="tag tag-add">+ Add Tag</span>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Quick Actions</span>
                  </div>
                  <div className="card-body">
                    <button className="action-btn">
                      {Icons.call} Log a Call
                    </button>
                    <button className="action-btn">
                      {Icons.mail} Send Email
                    </button>
                    <button className="action-btn">
                      {Icons.meeting} Schedule Meeting
                    </button>
                    <button className="action-btn">
                      {Icons.note} Add Note
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="max-width-600">
              <div className="card">
                <div className="card-header">
                  {Icons.clock}
                  <span className="card-title">Activity Timeline</span>
                </div>
                <div className="card-body">
                  {lead.activities.map((activity, idx) => {
                    const iconColors = {
                      call: { bg: "#f0fdf4", color: "#166534" },
                      email: { bg: "#eff6ff", color: "#1e40af" },
                      meeting: { bg: "#fef3c7", color: "#92400e" },
                      note: { bg: "#f3e8ff", color: "#6b21a5" },
                    };
                    const icons = {
                      call: Icons.call,
                      email: Icons.mail,
                      meeting: Icons.meeting,
                      note: Icons.note,
                    };
                    return (
                      <div key={idx} className="activity-item">
                        <div 
                          className="activity-icon" 
                          style={{ background: iconColors[activity.type].bg, color: iconColors[activity.type].color }}
                        >
                          {icons[activity.type]}
                        </div>
                        <div className="activity-content">
                          <div className="activity-title">{activity.label}</div>
                          <div className="activity-meta">by {activity.by} · {activity.time}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === "notes" && (
            <div className="max-width-600">
              <div className="card">
                <div className="card-header">
                  {Icons.note}
                  <span className="card-title">Notes</span>
                </div>
                <div className="card-body">
                  <div className="note-box">
                    {lead.notes}
                  </div>
                  <textarea 
                    className="note-textarea" 
                    placeholder="Add a note about this lead..."
                    rows={3}
                  />
                  <button className="btn btn-primary" style={{ width: "100%" }}>
                    Save Note
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}