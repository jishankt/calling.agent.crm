import { useState } from "react";
import { API_BASE_URL } from "../../config";



const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 14, 30, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(5px);
  }

  .modal-fullscreen {
    background: #f5f4fb;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    animation: slideUp 0.22s cubic-bezier(0.16,1,0.3,1);
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── HEADER ── */
  .modal-header {
    padding: 0 32px;
    height: 58px;
    border-bottom: 1px solid #e4e2f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #fff;
    flex-shrink: 0;
    gap: 16px;
  }

  .modal-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .modal-header-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: linear-gradient(135deg, #6355dc, #4336b0);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .modal-header-icon svg {
    width: 15px;
    height: 15px;
    stroke: #fff;
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .modal-title {
    font-family: 'Sora', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: #1c1b2e;
    margin: 0;
  }

  .modal-subtitle {
    font-size: 12.5px;
    color: #9b98b8;
    margin-left: 4px;
  }

  .close-btn {
    background: #f5f4fb;
    border: 1px solid #e4e2f0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    cursor: pointer;
    color: #7a788e;
    font-size: 18px;
    line-height: 1;
    transition: all 0.15s;
  }

  .close-btn:hover {
    background: #edeaf8;
    color: #1c1b2e;
    border-color: #c0bde0;
  }

  /* ── BODY ── */
  .modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 24px 32px 0;
    scroll-behavior: smooth;
  }

  .modal-body::-webkit-scrollbar { width: 6px; }
  .modal-body::-webkit-scrollbar-track { background: transparent; }
  .modal-body::-webkit-scrollbar-thumb { background: #d0cde8; border-radius: 10px; }

  /* ── ERROR BANNER ── */
  .error-banner {
    background: #fde8e8;
    color: #b02020;
    padding: 11px 16px;
    border-radius: 8px;
    border: 1px solid #f5c0c0;
    margin-bottom: 20px;
    font-size: 13.5px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .error-close {
    background: none;
    border: none;
    cursor: pointer;
    color: #b02020;
    font-size: 18px;
    flex-shrink: 0;
    padding: 0;
    line-height: 1;
  }

  /* ── TWO-COLUMN LAYOUT ── */
  .form-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    align-items: start;
  }

  /* ── SECTION CARD ── */
  .form-section {
    background: #fff;
    border: 1px solid #e4e2f0;
    border-radius: 12px;
    padding: 20px 22px;
    margin-bottom: 16px;
  }

  .section-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 18px;
    padding-bottom: 14px;
    border-bottom: 1px solid #f0eef8;
  }

  .section-number {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: #6355dc;
    color: #fff;
    font-family: 'Sora', sans-serif;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .section-title {
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #1c1b2e;
  }

  .section-icon {
    margin-left: auto;
    width: 16px;
    height: 16px;
    stroke: #c0bde0;
    fill: none;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* ── FORM GRID ── */
  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px 16px;
  }

  .form-grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 14px 16px;
  }

  .col-span-2 { grid-column: span 2; }
  .col-span-3 { grid-column: span 3; }

  /* ── FIELD ── */
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-label {
    font-size: 11.5px;
    font-weight: 500;
    color: #6b6884;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }

  .form-label.required::after {
    content: ' *';
    color: #e74c3c;
  }

  .form-input,
  .form-select,
  .form-textarea {
    height: 38px;
    padding: 0 12px;
    border: 1.5px solid #e4e2f0;
    border-radius: 8px;
    font-size: 13.5px;
    font-family: 'DM Sans', sans-serif;
    color: #1c1b2e;
    background: #fff;
    transition: border-color 0.15s, box-shadow 0.15s;
    outline: none;
    width: 100%;
  }

  .form-textarea {
    height: auto;
    padding: 10px 12px;
    resize: vertical;
    min-height: 72px;
    line-height: 1.5;
  }

  .form-input::placeholder,
  .form-textarea::placeholder { color: #b5b3c8; }

  .form-input:focus,
  .form-select:focus,
  .form-textarea:focus {
    border-color: #6355dc;
    box-shadow: 0 0 0 3px rgba(99, 85, 220, 0.1);
  }

  .form-select {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    padding-right: 32px;
    cursor: pointer;
  }

  /* ── CURRENCY ROW ── */
  .currency-row {
    display: flex;
    gap: 8px;
  }

  .currency-row .form-select { width: 82px; flex-shrink: 0; }
  .currency-row .form-input  { flex: 1; }

  /* ── CHECKBOX GROUP ── */
  .checkbox-section {
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid #f0eef8;
  }

  .checkbox-section-label {
    font-size: 11px;
    font-weight: 500;
    color: #9b98b8;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 10px;
  }

  .checkbox-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px 12px;
  }

  .checkbox-option {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    font-size: 13px;
    color: #3e3c52;
    user-select: none;
    padding: 6px 10px;
    border-radius: 7px;
    border: 1.5px solid #edeaf8;
    background: #faf9fd;
    transition: border-color 0.15s, background 0.15s;
  }

  .checkbox-option:hover { border-color: #c0bde0; background: #f3f0ff; }

  .checkbox-option input[type="checkbox"] {
    width: 15px;
    height: 15px;
    accent-color: #6355dc;
    cursor: pointer;
    margin: 0;
    flex-shrink: 0;
  }

  /* ── FILE UPLOAD ── */
  .file-upload-area {
    border: 1.5px dashed #d0cde8;
    border-radius: 10px;
    padding: 22px;
    text-align: center;
    cursor: pointer;
    background: #faf9fd;
    transition: border-color 0.15s, background 0.15s;
  }

  .file-upload-area:hover { border-color: #6355dc; background: #f0eeff; }

  .file-upload-icon {
    width: 32px;
    height: 32px;
    stroke: #c0bde0;
    fill: none;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    margin: 0 auto 8px;
    display: block;
  }

  .file-upload-text { font-size: 13px; color: #6355dc; font-weight: 500; margin-bottom: 3px; }
  .file-upload-hint { font-size: 11.5px; color: #9b98b8; }

  /* ── FOOTER ── */
  .modal-footer {
    padding: 16px 32px;
    border-top: 1px solid #e4e2f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #fff;
    flex-shrink: 0;
  }

  .footer-hint { font-size: 12px; color: #9b98b8; }
  .footer-hint span { color: #e74c3c; }

  .footer-actions { display: flex; gap: 10px; }

  .btn {
    height: 38px;
    padding: 0 20px;
    border-radius: 8px;
    font-size: 13.5px;
    font-weight: 500;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.15s;
    border: none;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .btn-secondary {
    background: #fff;
    border: 1.5px solid #e4e2f0;
    color: #5e5c72;
  }

  .btn-secondary:hover { background: #f5f4fb; border-color: #c0bde0; }

  .btn-primary {
    background: linear-gradient(135deg, #6355dc, #4f3fc0);
    color: #fff;
    font-family: 'Sora', sans-serif;
  }

  .btn-primary:hover { opacity: 0.9; }
  .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; }

  .btn svg {
    width: 14px;
    height: 14px;
    stroke: currentColor;
    fill: none;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* ── DIVIDER LABEL ── */
  .field-divider {
    grid-column: span 2;
    height: 1px;
    background: #f0eef8;
    margin: 2px 0;
  }

  @media (max-width: 900px) {
    .form-layout { grid-template-columns: 1fr; }
    .modal-body { padding: 16px 20px 0; }
    .modal-header { padding: 0 20px; }
    .modal-footer { padding: 14px 20px; }
  }

  @media (max-width: 600px) {
    .form-grid, .form-grid-3 { grid-template-columns: 1fr; }
    .col-span-2, .col-span-3 { grid-column: span 1; }
    .checkbox-grid { grid-template-columns: 1fr; }
  }
`;

const INITIAL = {
  salutation: 'Mr.',
  firstName: '',
  middleName: '',
  lastName: '',
  gender: '',
  title: '',
  leadOwner: '',
  status: 'Lead',
  source: '',
  leadType: '',
  requestType: '',
  email: '',
  phone1: '',
  phone2: '',
  website: '',
  whatsapp: '',
  phoneExt: '',
  designation: '',
  department: '',
  company: '',
  industry: '',
  fax: '',
  address: '',
  city: '',
  state: '',
  country: 'India',
  pincode: '',
  dealValue: '',
  currency: 'INR',
  rating: 'Warm',
  expectedClose: '',
  employeeCount: '',
  annualRevenue: '',
  leadScore: '',
  tags: '',
  notes: '',
  assignedTo: '',
  territory: '',
  marketSegment: '',
  campaignName: '',
  printLanguage: '',
  isSubscribed: true,
  doNotCall: false,
  emailOptOut: false,
  disabled: false,
  unsubscribed: false,
  blogSubscriber: false,
};

export default function CreateLeadModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
  const [formData, setFormData] = useState(initialData || INITIAL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      let cleanWebsite = formData.website?.replace(/^https?:\/\//, '') || null;
      if (!cleanWebsite) cleanWebsite = null;

      const fullName = [formData.firstName, formData.middleName, formData.lastName]
        .filter(n => n?.trim()).join(' ');

      const leadData = {
        salutation: formData.salutation || null,
        first_name: formData.firstName,
        middle_name: formData.middleName || null,
        last_name: formData.lastName || null,
        full_name: fullName || null,
        gender: formData.gender || null,
        email: formData.email || null,
        title: formData.title || null,
        phone1: formData.phone1 || null,
        phone2: formData.phone2 || null,
        whatsapp: formData.whatsapp || null,
        phone_ext: formData.phoneExt || null,
        website: cleanWebsite,
        designation: formData.designation || null,
        department: formData.department || null,
        company: formData.company || null,
        industry: formData.industry || null,
        fax: formData.fax || null,
        address: formData.address || null,
        city: formData.city || null,
        state: formData.state || null,
        country: formData.country || null,
        pincode: formData.pincode || null,
        deal_value: parseFloat(formData.dealValue) || 0,
        currency: formData.currency || 'INR',
        rating: formData.rating || 'Warm',
        expected_close: formData.expectedClose || null,
        employee_count: formData.employeeCount || null,
        annual_revenue: formData.annualRevenue || null,
        lead_score: parseInt(formData.leadScore) || 0,
        source: formData.source || null,
        status: formData.status,
        tags: formData.tags || null,
        notes: formData.notes || null,
        assigned_to: formData.assignedTo === 'Priya Nair' ? 1 : formData.assignedTo === 'Rohan Das' ? 2 : null,
        is_subscribed: formData.isSubscribed,
        do_not_call: formData.doNotCall,
        email_opt_out: formData.emailOptOut,
        territory: formData.territory || null,
        market_segment: formData.marketSegment || null,
        lead_type: formData.leadType || null,
        request_type: formData.requestType || null,
      };

      Object.keys(leadData).forEach(k => {
        if (leadData[k] === null || leadData[k] === '' || leadData[k] === undefined) delete leadData[k];
      });

      let response;
      if (isEditing && initialData?.id) {
        response = await fetch(`${API_BASE_URL}/leads/${initialData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(leadData),
        });
      } else {
        response = await fetch(`${API_BASE_URL}/leads/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(leadData),
        });
      }

      if (!response.ok) {
        const err = await response.json();
        if (response.status === 409 || err.detail?.includes('UNIQUE constraint')) {
          throw new Error('A lead with this email already exists!');
        }
        throw new Error(`Server error ${response.status}: ${JSON.stringify(err)}`);
      }

      const saved = await response.json();
      onSubmit(saved);
      if (!isEditing) setFormData(INITIAL);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{modalCss}</style>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-fullscreen" onClick={e => e.stopPropagation()}>

          {/* ── HEADER ── */}
          <div className="modal-header">
            <div className="modal-header-left">
              <div className="modal-header-icon">
                <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>
              </div>
              <h2 className="modal-title">
                {isEditing ? 'Edit Lead' : 'Create New Lead'}
                <span className="modal-subtitle">· Fill all required fields</span>
              </h2>
            </div>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>

          {/* ── BODY ── */}
          <form onSubmit={handleSubmit} className="modal-body">
            {error && (
              <div className="error-banner">
                <span><strong>Error:</strong> {error}</span>
                <button type="button" className="error-close" onClick={() => setError('')}>×</button>
              </div>
            )}

            <div className="form-layout">

              {/* ══ LEFT COLUMN ══ */}
              <div>

                {/* 1. Basic Information */}
                <div className="form-section">
                  <div className="section-header">
                    <div className="section-number">1</div>
                    <div className="section-title">Basic Information</div>
                    <svg className="section-icon" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  </div>

                  {/* Row: Salutation + First Name + Middle Name + Last Name */}
                  <div className="form-grid" style={{gridTemplateColumns:"80px 1fr 1fr 1fr",marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">Sal.</label>
                      <select name="salutation" className="form-select" value={formData.salutation} onChange={handle}>
                        <option>Mr.</option><option>Ms.</option><option>Mrs.</option><option>Dr.</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label required">First Name</label>
                      <input type="text" name="firstName" className="form-input" value={formData.firstName} onChange={handle} required placeholder="First" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Middle Name</label>
                      <input type="text" name="middleName" className="form-input" value={formData.middleName} onChange={handle} placeholder="Middle" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input type="text" name="lastName" className="form-input" value={formData.lastName} onChange={handle} placeholder="Last" />
                    </div>
                  </div>

                  {/* Row: Gender + Title */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">Gender</label>
                      <select name="gender" className="form-select" value={formData.gender} onChange={handle}>
                        <option value="">Select</option>
                        <option>Male</option><option>Female</option><option>Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Title / Job Title</label>
                      <input type="text" name="title" className="form-input" value={formData.title} onChange={handle} placeholder="e.g. CEO, Director" />
                    </div>
                  </div>

                  {/* Row: Status + Source */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label required">Status</label>
                      <select name="status" className="form-select" value={formData.status} onChange={handle} required>
                        <option value="Lead">Lead</option>
                        <option value="Open">Open</option>
                        <option value="Replied">Replied</option>
                        <option value="Opportunity">Opportunity</option>
                        <option value="Quotation">Quotation</option>
                        <option value="Lost Quotation">Lost Quotation</option>
                        <option value="Interested">Interested</option>
                        <option value="Converted">Converted</option>
                        <option value="Do Not Contact">Do Not Contact</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Lead Source</label>
                      <select name="source" className="form-select" value={formData.source} onChange={handle}>
                        <option value="">Select source</option>
                        <option>Website</option>
                        <option>Referral</option>
                        <option>LinkedIn</option>
                        <option>Email Campaign</option>
                        <option>Cold Call</option>
                        <option>Trade Show</option>
                      </select>
                    </div>
                  </div>

                  {/* Row: Lead Type + Request Type */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">Lead Type</label>
                      <select name="leadType" className="form-select" value={formData.leadType} onChange={handle}>
                        <option value="">Select</option>
                        <option>Client</option>
                        <option>Channel Partner</option>
                        <option>Consultant</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Request Type</label>
                      <select name="requestType" className="form-select" value={formData.requestType} onChange={handle}>
                        <option value="">Select</option>
                        <option>Product Enquiry</option>
                        <option>Request for Information</option>
                        <option>Suggestions</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Row: Lead Owner + Assigned To */}
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Lead Owner</label>
                      <input type="text" name="leadOwner" className="form-input" value={formData.leadOwner} onChange={handle} placeholder="Owner name" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Assigned To</label>
                      <select name="assignedTo" className="form-select" value={formData.assignedTo} onChange={handle}>
                        <option value="">Select user</option>
                        <option>Priya Nair</option>
                        <option>Rohan Das</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2. Contact Information */}
                <div className="form-section">
                  <div className="section-header">
                    <div className="section-number">2</div>
                    <div className="section-title">Contact Information</div>
                    <svg className="section-icon" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.81a16 16 0 0 0 6.14 6.14l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  </div>

                  {/* Email full width */}
                  <div className="form-group" style={{marginBottom:14}}>
                    <label className="form-label">Email Address</label>
                    <input type="email" name="email" className="form-input" value={formData.email} onChange={handle} placeholder="name@company.com" />
                  </div>

                  {/* Phone + Mobile */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">Phone</label>
                      <input type="tel" name="phone1" className="form-input" value={formData.phone1} onChange={handle} placeholder="+91 00000 00000" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Mobile No.</label>
                      <input type="tel" name="phone2" className="form-input" value={formData.phone2} onChange={handle} placeholder="+91 00000 00000" />
                    </div>
                  </div>

                  {/* WhatsApp + Phone Ext */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">WhatsApp</label>
                      <input type="tel" name="whatsapp" className="form-input" value={formData.whatsapp} onChange={handle} placeholder="+91 00000 00000" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Ext.</label>
                      <input type="text" name="phoneExt" className="form-input" value={formData.phoneExt} onChange={handle} placeholder="e.g. 204" />
                    </div>
                  </div>

                  {/* Website full width */}
                  <div className="form-group">
                    <label className="form-label">Website</label>
                    <input type="text" name="website" className="form-input" value={formData.website} onChange={handle} placeholder="example.com" />
                  </div>
                </div>

                {/* 3. Organization */}
                <div className="form-section">
                  <div className="section-header">
                    <div className="section-number">3</div>
                    <div className="section-title">Organization</div>
                    <svg className="section-icon" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                  </div>

                  {/* Company full width */}
                  <div className="form-group" style={{marginBottom:14}}>
                    <label className="form-label required">Company Name</label>
                    <input type="text" name="company" className="form-input" value={formData.company} onChange={handle} required placeholder="Company / Organisation" />
                  </div>

                  {/* Designation + Department */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">Designation</label>
                      <input type="text" name="designation" className="form-input" value={formData.designation} onChange={handle} placeholder="e.g. Sales Manager" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Department</label>
                      <input type="text" name="department" className="form-input" value={formData.department} onChange={handle} placeholder="e.g. Operations" />
                    </div>
                  </div>

                  {/* Industry + Market Segment */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">Industry</label>
                      <select name="industry" className="form-select" value={formData.industry} onChange={handle}>
                        <option value="">Select industry</option>
                        <option>Information Technology</option>
                        <option>Manufacturing</option>
                        <option>Healthcare</option>
                        <option>Retail</option>
                        <option>Finance</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Market Segment</label>
                      <select name="marketSegment" className="form-select" value={formData.marketSegment} onChange={handle}>
                        <option value="">Select</option>
                        <option>Enterprise</option>
                        <option>SMB</option>
                        <option>Startup</option>
                        <option>Government</option>
                      </select>
                    </div>
                  </div>

                  {/* No of Employees + Annual Revenue */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">No. of Employees</label>
                      <select name="employeeCount" className="form-select" value={formData.employeeCount} onChange={handle}>
                        <option value="">Select size</option>
                        <option>1-10</option>
                        <option>11-50</option>
                        <option>51-200</option>
                        <option>201-500</option>
                        <option>501-1000</option>
                        <option>1000+</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Annual Revenue</label>
                      <input type="text" name="annualRevenue" className="form-input" value={formData.annualRevenue} onChange={handle} placeholder="e.g. ₹50,00,000" />
                    </div>
                  </div>

                  {/* Territory + Fax */}
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Territory</label>
                      <input type="text" name="territory" className="form-input" value={formData.territory} onChange={handle} placeholder="e.g. South India" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Fax</label>
                      <input type="text" name="fax" className="form-input" value={formData.fax} onChange={handle} placeholder="Fax number" />
                    </div>
                  </div>
                </div>

              </div>{/* END LEFT */}

              {/* ══ RIGHT COLUMN ══ */}
              <div>

                {/* 4. Address */}
                <div className="form-section">
                  <div className="section-header">
                    <div className="section-number">4</div>
                    <div className="section-title">Address</div>
                    <svg className="section-icon" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  </div>

                  {/* Street Address full width */}
                  <div className="form-group" style={{marginBottom:14}}>
                    <label className="form-label">Street Address</label>
                    <textarea name="address" className="form-textarea" value={formData.address} onChange={handle} rows="2" placeholder="Building, Street, Area" />
                  </div>

                  {/* City + State */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">City</label>
                      <input type="text" name="city" className="form-input" value={formData.city} onChange={handle} placeholder="City" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State / Province</label>
                      <input type="text" name="state" className="form-input" value={formData.state} onChange={handle} placeholder="State" />
                    </div>
                  </div>

                  {/* Pincode + Country */}
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Postal / PIN Code</label>
                      <input type="text" name="pincode" className="form-input" value={formData.pincode} onChange={handle} placeholder="600001" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Country</label>
                      <select name="country" className="form-select" value={formData.country} onChange={handle}>
                        <option>India</option>
                        <option>USA</option>
                        <option>UK</option>
                        <option>Canada</option>
                        <option>Australia</option>
                        <option>UAE</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 5. Deal Information */}
                <div className="form-section">
                  <div className="section-header">
                    <div className="section-number">5</div>
                    <div className="section-title">Deal Information</div>
                    <svg className="section-icon" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                  </div>

                  {/* Deal Value (currency + amount on same row) */}
                  <div className="form-group" style={{marginBottom:14}}>
                    <label className="form-label">Deal Value</label>
                    <div className="currency-row">
                      <select name="currency" className="form-select" value={formData.currency} onChange={handle}>
                        <option>INR</option><option>USD</option><option>EUR</option><option>GBP</option>
                      </select>
                      <input type="number" name="dealValue" className="form-input" value={formData.dealValue} onChange={handle} placeholder="0.00" />
                    </div>
                  </div>

                  {/* Rating + Expected Close Date */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">Rating</label>
                      <select name="rating" className="form-select" value={formData.rating} onChange={handle}>
                        <option>Hot</option>
                        <option>Warm</option>
                        <option>Cold</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Expected Close Date</label>
                      <input type="date" name="expectedClose" className="form-input" value={formData.expectedClose} onChange={handle} />
                    </div>
                  </div>

                  {/* Lead Score full width */}
                  <div className="form-group">
                    <label className="form-label">Lead Score <span style={{color:"#9b98b8",fontWeight:400,textTransform:"none",letterSpacing:0}}>(0–100)</span></label>
                    <input type="number" name="leadScore" className="form-input" value={formData.leadScore} onChange={handle} min="0" max="100" placeholder="e.g. 75" />
                  </div>
                </div>

                {/* 6. Additional Information */}
                <div className="form-section">
                  <div className="section-header">
                    <div className="section-number">6</div>
                    <div className="section-title">Additional Information</div>
                    <svg className="section-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  </div>

                  {/* Campaign + Print Language */}
                  <div className="form-grid" style={{marginBottom:14}}>
                    <div className="form-group">
                      <label className="form-label">Campaign Name</label>
                      <input type="text" name="campaignName" className="form-input" value={formData.campaignName} onChange={handle} placeholder="Campaign name" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Print Language</label>
                      <select name="printLanguage" className="form-select" value={formData.printLanguage} onChange={handle}>
                        <option value="">Select</option>
                        <option>English</option><option>Spanish</option><option>French</option><option>German</option>
                      </select>
                    </div>
                  </div>

                  {/* Tags full width */}
                  <div className="form-group" style={{marginBottom:14}}>
                    <label className="form-label">Tags</label>
                    <input type="text" name="tags" className="form-input" value={formData.tags} onChange={handle} placeholder="Separate tags with commas — e.g. priority, enterprise" />
                  </div>

                  {/* Notes full width */}
                  <div className="form-group" style={{marginBottom:16}}>
                    <label className="form-label">Notes / Remarks</label>
                    <textarea name="notes" className="form-textarea" value={formData.notes} onChange={handle} rows="3" placeholder="Any internal notes about this lead..." />
                  </div>

                  {/* Checkboxes */}
                  <div className="checkbox-section">
                    <div className="checkbox-section-label">Preferences &amp; Flags</div>
                    <div className="checkbox-grid">
                      {[
                        { name:"isSubscribed",  label:"Newsletter subscriber" },
                        { name:"doNotCall",     label:"Do not call" },
                        { name:"emailOptOut",   label:"Email opt-out" },
                        { name:"blogSubscriber",label:"Blog subscriber" },
                        { name:"unsubscribed",  label:"Unsubscribed" },
                        { name:"disabled",      label:"Disabled" },
                      ].map(opt => (
                        <label key={opt.name} className="checkbox-option">
                          <input type="checkbox" name={opt.name} checked={formData[opt.name]} onChange={handle} />
                          {opt.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 7. Attachments */}
                <div className="form-section">
                  <div className="section-header">
                    <div className="section-number">7</div>
                    <div className="section-title">Attachments</div>
                    <svg className="section-icon" viewBox="0 0 24 24"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                  </div>
                  <div className="file-upload-area">
                    <input type="file" id="fileUpload" style={{display:'none'}} multiple />
                    <label htmlFor="fileUpload" style={{cursor:'pointer',display:'block'}}>
                      <svg className="file-upload-icon" viewBox="0 0 24 24"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>
                      <div className="file-upload-text">Click to upload or drag and drop</div>
                      <div className="file-upload-hint">PDF, DOC, XLS, JPG, PNG · Max 10MB per file</div>
                    </label>
                  </div>
                </div>

              </div>{/* END RIGHT */}
            </div>{/* END LAYOUT */}

            {/* ── FOOTER (inside form so submit works) ── */}
            <div className="modal-footer" style={{margin:"0 -32px"}}>
              <div className="footer-hint">Fields marked <span>*</span> are required</div>
              <div className="footer-actions">
                <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading
                    ? <>{isEditing ? 'Updating...' : 'Creating...'}</>
                    : <>
                        <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                        {isEditing ? 'Update Lead' : 'Create Lead'}
                      </>
                  }
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}