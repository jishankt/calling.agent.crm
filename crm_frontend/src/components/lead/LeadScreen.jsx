import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CreateLeadModal from "./CreateLeadModal";
import { API_BASE_URL } from "../../config";
import CreateOpportunityModal from "../opportunity/CreateOpportunityModal";




const css = `
  /* Your existing CSS - keeping it exactly the same */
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

  /* Loading State */
  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    width: 100%;
  }

  .spinner {
    border: 3px solid #e2e8f0;
    border-top: 3px solid #0f172a;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  /* Error State */
  .error-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    width: 100%;
  }

  .error-message {
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 12px;
    padding: 24px;
    text-align: center;
    color: #991b1b;
  }

  .retry-btn {
    margin-top: 16px;
    padding: 8px 20px;
    background: #0f172a;
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-family: inherit;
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
    display: inline-flex;
    align-items: center;
    justify-content: center;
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
    vertical-align: middle;
  }

  .back-btn svg {
    display: inline-block;
    vertical-align: middle;
    margin-top: 0;
    margin-bottom: 0;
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
    width: 140px;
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
  back: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>,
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

export default function LeadScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);


  useEffect(() => {
    fetchLeadDetails();
  }, [id]);

  const fetchLeadDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/leads`);

      if (!response.ok) {
        throw new Error(`Failed to fetch leads: ${response.status}`);
      }

      const leadsData = await response.json();
      const rawLead = leadsData.find(lead => lead.id == id);

      if (!rawLead) {
        throw new Error(`Lead with ID ${id} not found`);
      }

      const mappedLead = {
        id: rawLead.id,
        name: rawLead.full_name || [rawLead.first_name, rawLead.middle_name, rawLead.last_name]
          .filter(part => part && part.trim() && part !== 'string')
          .join(' ') || 'Unknown',
        initials: (rawLead.first_name?.[0] || '') + (rawLead.last_name?.[0] || ''),

        // Basic Information
        title: rawLead.title || '',
        leadOwner: rawLead.lead_owner || '',
        salutation: rawLead.salutation || 'Mr.',
        gender: rawLead.gender || '',
        status: rawLead.status || 'Lead',
        firstName: rawLead.first_name || '',
        source: rawLead.source || '',
        leadType: rawLead.lead_type || '',
        middleName: rawLead.middle_name === 'string' ? '' : (rawLead.middle_name || ''),
        requestType: rawLead.request_type || '',
        lastName: rawLead.last_name || '',

        // Contact Info - Store both formats
        email: rawLead.email || '',
        phone1: rawLead.phone1 || '',
        phone2: rawLead.phone2 || '',
        phone: rawLead.phone1 || '',      // For display
        mobileNo: rawLead.phone2 || '',   // For display
        website: rawLead.website?.replace('https://', '').replace('http://', '') || '',
        whatsapp: rawLead.whatsapp || '',
        phoneExt: rawLead.phone_ext || '',

        // Work Info
        designation: rawLead.designation || '',
        department: rawLead.department || '',
        company: rawLead.company || '',
        industry: rawLead.industry || '',
        fax: rawLead.fax || '',
        address: rawLead.address || '',

        // Geography
        city: rawLead.city || '',
        state: rawLead.state || '',
        country: rawLead.country || 'India',
        pincode: rawLead.pincode || '',

        // Deal Details
        dealValue: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(rawLead.deal_value || 0),
        dealValueRaw: rawLead.deal_value || 0,
        currency: rawLead.currency || 'INR',
        rating: rawLead.rating || 'Warm',
        expectedClose: rawLead.expected_close ? new Date(rawLead.expected_close).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A',
        expectedCloseRaw: rawLead.expected_close || '',

        // Company Stats
        employeeCount: rawLead.employee_count || '',
        annualRevenue: rawLead.annual_revenue || '',

        // CRM Metrics
        leadScore: rawLead.lead_score || 0,
        score: rawLead.lead_score || 0,
        tags: rawLead.tags ? rawLead.tags.split(',') : [],
        notes: rawLead.notes || 'No notes available',
        assignedTo: rawLead.assigned_to_name || "Unassigned",
        assignedInitials: rawLead.assigned_to_name?.[0] || "U",

        // Preferences
        isSubscribed: rawLead.is_subscribed !== false,
        doNotCall: rawLead.do_not_call || false,
        emailOptOut: rawLead.email_opt_out || false,

        // Additional fields
        territory: rawLead.territory || '',
        marketSegment: rawLead.market_segment || '',
        campaignName: rawLead.campaign_name || '',
        printLanguage: rawLead.print_language || '',
        disabled: rawLead.disabled || false,
        unsubscribed: rawLead.unsubscribed || false,
        blogSubscriber: rawLead.blog_subscriber || false,

        // Qualification (if you have these fields)
        qualificationStatus: rawLead.qualification_status || '',
        qualifiedBy: rawLead.qualified_by || '',
        qualifiedOn: rawLead.qualified_on || '',

        // Metadata
        createdOn: rawLead.created_at ? new Date(rawLead.created_at).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A',
        lastActivity: rawLead.updated_at ? new Date(rawLead.updated_at).toLocaleDateString() : 'Just now',
        activities: [],
      };

      setLead(mappedLead);
    } catch (err) {
      console.error('Error fetching lead:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const prepareLeadForEdit = () => {
    if (!lead) return null;

    return {
      id: lead.id,
      // Basic Information
      title: lead.title || '',
      leadOwner: lead.leadOwner || '',
      salutation: lead.salutation || 'Mr.',
      gender: lead.gender || '',
      status: lead.status || 'Lead',
      firstName: lead.firstName || '',
      source: lead.source || '',
      leadType: lead.leadType || '',
      middleName: lead.middleName || '',
      requestType: lead.requestType || '',
      lastName: lead.lastName || '',

      // Contact Info - Map correctly to modal fields
      email: lead.email || '',
      phone1: lead.phone1 || lead.phone || '',      // Map to phone1
      phone2: lead.phone2 || lead.mobileNo || '',   // Map to phone2
      website: lead.website || '',
      whatsapp: lead.whatsapp || '',
      phoneExt: lead.phoneExt || '',

      // Work Info
      designation: lead.designation || '',
      department: lead.department || '',
      company: lead.company || '',
      industry: lead.industry || '',
      fax: lead.fax || '',
      address: lead.address || '',

      // Geography
      city: lead.city || '',
      state: lead.state || '',
      country: lead.country || 'India',
      pincode: lead.pincode || '',

      // Deal Details
      dealValue: lead.dealValueRaw?.toString() || '',
      currency: lead.currency || 'INR',
      rating: lead.rating || 'Warm',
      expectedClose: lead.expectedCloseRaw || '',

      // Company Stats
      employeeCount: lead.employeeCount?.toString() || '',
      annualRevenue: lead.annualRevenue || '',

      // CRM Metrics
      leadScore: lead.leadScore?.toString() || lead.score?.toString() || '',
      tags: lead.tags?.join(', ') || '',
      notes: lead.notes || 'No notes available',
      assignedTo: lead.assignedTo || '',

      // Preferences
      isSubscribed: lead.isSubscribed !== false,
      doNotCall: lead.doNotCall || false,
      emailOptOut: lead.emailOptOut || false,

      // Additional fields
      territory: lead.territory || '',
      marketSegment: lead.marketSegment || '',
      campaignName: lead.campaignName || '',
      printLanguage: lead.printLanguage || '',
      disabled: lead.disabled || false,
      unsubscribed: lead.unsubscribed || false,
      blogSubscriber: lead.blogSubscriber || false,

      // Qualification
      qualificationStatus: lead.qualificationStatus || '',
      qualifiedBy: lead.qualifiedBy || '',
      qualifiedOn: lead.qualifiedOn || '',
    };
  };

  const handleEditLead = async (updatedLead) => {
    await fetchLeadDetails();
    setIsEditModalOpen(false);
    setEditingLead(null);
  };

  const handleBack = () => {
    navigate('/leadlist');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date)) return 'N/A';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const prepareDataForOpportunity = () => {
    if (!lead) return null;
    return {
      title: lead.company ? `${lead.company} - Deal` : `${lead.name} - Deal`, // Title auto generate cheyunnu
      leadName: lead.name,
      company: lead.company,
      contact_person: lead.name,
      contactEmail: lead.email,
      contactPhone: lead.phone || lead.mobileNo,
      deal_value: lead.dealValueRaw || 0,
      currency: lead.currency || 'INR',
      stage: 'Qualification',
      closing_date: lead.expectedCloseRaw || '',
      notes: lead.notes !== 'No notes available' ? lead.notes : '',
      assigned_to: lead.assignedTo,
      source: lead.source,
      priority: 'Medium'
    };
  };

  const handleConvertToOpportunity = async (opportunityData) => {
    try {
      const payload = {
        title: opportunityData.title,
        opportunity_from: "Lead",
        party: opportunityData.company || opportunityData.leadName,
        status: "Open",
        opportunity_owner: opportunityData.assigned_to,
        stage: opportunityData.stage,
        probability: parseFloat(opportunityData.probability || 0),
        expected_closing_date: opportunityData.closing_date ? new Date(opportunityData.closing_date).toISOString() : null,
        currency: opportunityData.currency,
        opportunity_amount: parseFloat(opportunityData.deal_value || 0),
        loss_reason: null
      };

      const response = await fetch(`${API_BASE_URL}/opportunities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to create opportunity");
      }
      alert("Converted to Opportunity successfully!");
      setIsConvertModalOpen(false);
      navigate("/opportunity"); // Redirecting to opportunities list

    } catch (error) {
      console.error("Error creating opportunity:", error);
      alert(`Failed to convert: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <style>{css}</style>
        <div className="error-container">
          <div className="error-message">
            <p>Error loading lead: {error}</p>
            <button className="retry-btn" onClick={fetchLeadDetails}>Retry</button>
          </div>
        </div>
      </>
    );
  }

  if (!lead) {
    return (
      <>
        <style>{css}</style>
        <div className="error-container">
          <div className="error-message">
            <p>Lead not found</p>
            <button className="retry-btn" onClick={handleBack}>Go Back</button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="lead-container">
        <div className="top-nav">
          <div className="nav-left">
            <button className="back-btn" onClick={handleBack} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', lineHeight: 1 }}>
                {Icons.back}
              </span>
              <span style={{ lineHeight: 1 }}>Back</span>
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
            <button
              className="btn btn-secondary"
              onClick={() => {
                setEditingLead(prepareLeadForEdit());
                setIsEditModalOpen(true);
              }}
            >
              Edit
            </button>
            <button 
              className="btn btn-primary"
              onClick={() => setIsConvertModalOpen(true)}
            >
              Convert to Opportunity
            </button>
          </div>
        </div>

        <div className="profile-header">
          <div className="header-main">
            <div className="avatar-large">{lead.initials}</div>
            <div className="header-info">
              <div className="name-section">
                <h1 className="lead-name">
                  {[lead.firstName, lead.middleName, lead.lastName]
                    .filter(part => part && part.trim() && part !== 'string')
                    .join(' ')}
                </h1>
                <span className="badge badge-success">{lead.status}</span>
              </div>
              <div className="title">{lead.title} · {lead.company}</div>
              <div className="contact-row">
                <span className="contact-item">{Icons.mail} {lead.email}</span>
                <span className="contact-item">{Icons.phone} {lead.phone || lead.mobileNo}</span>
                <span className="contact-item">{Icons.location} {lead.city}, {lead.state}</span>
              </div>
            </div>
            <div className="score-card">
              <div className="score-number">{lead.score}</div>
              <div className="score-label">Lead Score</div>
            </div>
          </div>
        </div>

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

        <div className="content-area">
          {activeTab === "overview" && (
            <div className="two-column">
              <div>
                {/* Basic Information Card */}
                <div className="card">
                  <div className="card-header">
                    {Icons.user}
                    <span className="card-title">Basic Information</span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <div className="info-label">Salutation</div>
                      <div className="info-value">{lead.salutation}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Full Name</div>
                      <div className="info-value">
                        {[lead.firstName, lead.middleName, lead.lastName]
                          .filter(part => part && part.trim() && part !== 'string')
                          .join(' ') || 'N/A'}
                      </div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Gender</div>
                      <div className="info-value">{lead.gender || 'Not specified'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Title</div>
                      <div className="info-value">{lead.title}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Lead Owner</div>
                      <div className="info-value">{lead.leadOwner || 'Unassigned'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Lead Type</div>
                      <div className="info-value">{lead.leadType || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Request Type</div>
                      <div className="info-value">{lead.requestType || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Lead Source</div>
                      <div className="info-value">{lead.source || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                {/* Organization Card */}
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Organization</span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <div className="info-label">Company Name</div>
                      <div className="info-value">{lead.company}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Designation</div>
                      <div className="info-value">{lead.designation || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Department</div>
                      <div className="info-value">{lead.department || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Industry</div>
                      <div className="info-value">{lead.industry || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Market Segment</div>
                      <div className="info-value">{lead.marketSegment || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">No of Employees</div>
                      <div className="info-value">{lead.employeeCount || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Annual Revenue</div>
                      <div className="info-value">{lead.annualRevenue || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Territory</div>
                      <div className="info-value">{lead.territory || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Website</div>
                      <div className="info-value"><a href={`https://${lead.website}`} target="_blank" rel="noopener noreferrer">{lead.website || 'N/A'}</a></div>
                    </div>
                  </div>
                </div>

                {/* Contact Details Card */}
                <div className="card">
                  <div className="card-header">
                    {Icons.phone}
                    <span className="card-title">Contact Details</span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <div className="info-label">Email</div>
                      <div className="info-value"><a href={`mailto:${lead.email}`}>{lead.email || 'N/A'}</a></div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Phone</div>
                      <div className="info-value">{lead.phone || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Mobile No</div>
                      <div className="info-value">{lead.mobileNo || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">WhatsApp</div>
                      <div className="info-value">{lead.whatsapp || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Phone Ext.</div>
                      <div className="info-value">{lead.phoneExt || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Fax</div>
                      <div className="info-value">{lead.fax || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                {/* Address Card */}
                <div className="card">
                  <div className="card-header">
                    {Icons.location}
                    <span className="card-title">Address</span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <div className="info-label">Address</div>
                      <div className="info-value">{lead.address || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">City</div>
                      <div className="info-value">{lead.city || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">State</div>
                      <div className="info-value">{lead.state || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Country</div>
                      <div className="info-value">{lead.country || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Postal Code</div>
                      <div className="info-value">{lead.pincode || 'N/A'}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                {/* Deal Information Card */}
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
                      <div className="info-label">Currency</div>
                      <div className="info-value">{lead.currency}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Rating</div>
                      <div className="info-value">{lead.rating}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Expected Close</div>
                      <div className="info-value">{lead.expectedClose}</div>
                    </div>
                  </div>
                </div>

                {/* Status & Assignment Card */}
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
                    </div>
                    <div className="info-row">
                      <div className="info-label">Assigned To</div>
                      <div className="info-value">
                        <span className="avatar-small">{lead.assignedInitials}</span>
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

                {/* Qualification Card */}
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Qualification</span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <div className="info-label">Qualification Status</div>
                      <div className="info-value">{lead.qualificationStatus || 'Not Qualified'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Qualified By</div>
                      <div className="info-value">{lead.qualifiedBy || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Qualified On</div>
                      <div className="info-value">{formatDate(lead.qualifiedOn)}</div>
                    </div>
                  </div>
                </div>

                {/* Additional Information Card */}
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Additional Information</span>
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <div className="info-label">Campaign Name</div>
                      <div className="info-value">{lead.campaignName || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Print Language</div>
                      <div className="info-value">{lead.printLanguage || 'N/A'}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Preferences</div>
                      <div className="info-value">
                        {lead.isSubscribed && <span className="tag">Subscribed</span>}
                        {lead.doNotCall && <span className="tag">Do Not Call</span>}
                        {lead.emailOptOut && <span className="tag">Email Opt Out</span>}
                        {lead.disabled && <span className="tag">Disabled</span>}
                        {lead.unsubscribed && <span className="tag">Unsubscribed</span>}
                        {lead.blogSubscriber && <span className="tag">Blog Subscriber</span>}
                        {!lead.isSubscribed && !lead.doNotCall && !lead.emailOptOut && !lead.disabled && !lead.unsubscribed && !lead.blogSubscriber && 'None'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tags Card */}
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Tags</span>
                  </div>
                  <div className="card-body">
                    <div className="tags-container">
                      {lead.tags && lead.tags.map(tag => (
                        <span key={tag} className="tag">{tag}</span>
                      ))}
                      {(!lead.tags || lead.tags.length === 0) && <span className="info-value">No tags</span>}
                      <span className="tag tag-add">+ Add Tag</span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions Card */}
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
                  <div className="info-row">
                    <div className="info-value">No activities found</div>
                  </div>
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

      {/* Edit Lead Modal */}
      {editingLead && (
        <CreateLeadModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleEditLead}
          initialData={editingLead}
          isEditing={true}
        />
      )}

      {isConvertModalOpen && (
        <CreateOpportunityModal
          isOpen={isConvertModalOpen}
          onClose={() => setIsConvertModalOpen(false)}
          onSubmit={handleConvertToOpportunity}
          initialData={prepareDataForOpportunity()}
        />
      )}
    </>
  );
}