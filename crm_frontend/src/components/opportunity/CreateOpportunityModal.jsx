import { useEffect, useState } from "react";

const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  .opp-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 14, 30, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(5px);
  }

  .opp-modal {
    background: #f5f4fb;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    animation: oppSlide 0.22s cubic-bezier(0.16,1,0.3,1);
  }

  @keyframes oppSlide {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── HEADER ── */
  .opp-header {
    height: 58px;
    padding: 0 32px;
    border-bottom: 1px solid #e4e2f0;
    background: #fff;
    display: flex;
    align-items: center;
    gap: 16px;
    flex-shrink: 0;
  }

  .opp-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
  }

  .opp-header-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: linear-gradient(135deg, #0e8a66, #0a6b50);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .opp-header-icon svg {
    width: 15px;
    height: 15px;
    stroke: #fff;
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .opp-title {
    font-family: 'Sora', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: #1c1b2e;
    margin: 0;
  }

  .opp-subtitle {
    font-size: 12.5px;
    color: #9b98b8;
    margin-left: 4px;
    font-family: 'DM Sans', sans-serif;
    font-weight: 400;
  }

  .opp-close {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #f5f4fb;
    border: 1px solid #e4e2f0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #7a788e;
    font-size: 18px;
    line-height: 1;
    transition: all 0.15s;
    flex-shrink: 0;
  }

  .opp-close:hover {
    background: #edeaf8;
    color: #1c1b2e;
    border-color: #c0bde0;
  }

  /* ── BODY ── */
  .opp-body {
    flex: 1;
    overflow-y: auto;
    padding: 24px 32px 0;
    scroll-behavior: smooth;
  }

  .opp-body::-webkit-scrollbar { width: 6px; }
  .opp-body::-webkit-scrollbar-track { background: transparent; }
  .opp-body::-webkit-scrollbar-thumb { background: #d0cde8; border-radius: 10px; }

  /* ── TWO COLUMN LAYOUT ── */
  .opp-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    align-items: start;
  }

  /* ── SECTION CARD ── */
  .opp-section {
    background: #fff;
    border: 1px solid #e4e2f0;
    border-radius: 12px;
    padding: 20px 22px;
    margin-bottom: 16px;
  }

  .opp-section-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 18px;
    padding-bottom: 14px;
    border-bottom: 1px solid #f0eef8;
  }

  .opp-section-num {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: #0e8a66;
    color: #fff;
    font-family: 'Sora', sans-serif;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .opp-section-title {
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #1c1b2e;
  }

  .opp-section-icon {
    margin-left: auto;
    width: 15px;
    height: 15px;
    stroke: #c0bde0;
    fill: none;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* ── FORM GRID ── */
  .opp-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px 16px;
  }

  .opp-span2 { grid-column: span 2; }

  /* ── FIELD ── */
  .opp-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .opp-label {
    font-size: 11.5px;
    font-weight: 500;
    color: #6b6884;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }

  .opp-label.req::after {
    content: ' *';
    color: #e74c3c;
  }

  .opp-input,
  .opp-select,
  .opp-textarea {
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

  .opp-textarea {
    height: auto;
    padding: 10px 12px;
    resize: vertical;
    min-height: 88px;
    line-height: 1.55;
  }

  .opp-input::placeholder,
  .opp-textarea::placeholder { color: #b5b3c8; }

  .opp-input:focus,
  .opp-select:focus,
  .opp-textarea:focus {
    border-color: #0e8a66;
    box-shadow: 0 0 0 3px rgba(14,138,102,0.1);
  }

  .opp-select {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    padding-right: 32px;
    cursor: pointer;
  }

  /* ── CURRENCY ROW ── */
  .opp-currency {
    display: flex;
    gap: 8px;
  }

  .opp-currency .opp-select { width: 82px; flex-shrink: 0; }
  .opp-currency .opp-input  { flex: 1; }

  /* ── EXPECTED REVENUE DISPLAY ── */
  .opp-revenue-display {
    height: 38px;
    padding: 0 12px;
    border: 1.5px solid #e4e2f0;
    border-radius: 8px;
    font-size: 14px;
    font-family: 'Sora', sans-serif;
    font-weight: 600;
    color: #0e8a66;
    background: #f0faf6;
    display: flex;
    align-items: center;
    letter-spacing: -0.3px;
  }

  /* ── PROBABILITY SLIDER ROW ── */
  .opp-prob-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .opp-prob-row input[type="number"] {
    width: 70px;
    flex-shrink: 0;
    text-align: center;
  }

  .opp-prob-bar {
    flex: 1;
    height: 5px;
    background: #edeaf8;
    border-radius: 10px;
    overflow: hidden;
  }

  .opp-prob-fill {
    height: 100%;
    border-radius: 10px;
    background: #0e8a66;
    transition: width 0.2s;
  }

  /* ── STAGE PILLS ── */
  .opp-stage-pills {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  .opp-stage-pill {
    padding: 5px 13px;
    border-radius: 20px;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    border: 1.5px solid #e4e2f0;
    background: #faf9fd;
    color: #7a788e;
    transition: all 0.15s;
    font-family: 'DM Sans', sans-serif;
    user-select: none;
  }

  .opp-stage-pill:hover { border-color: #0e8a66; color: #0e8a66; }

  .opp-stage-pill.active-Prospecting   { background: #edf0ff; border-color: #4356cc; color: #4356cc; }
  .opp-stage-pill.active-Qualification { background: #f3ecff; border-color: #6e3db5; color: #6e3db5; }
  .opp-stage-pill.active-Proposal      { background: #fdf3e3; border-color: #b06f12; color: #b06f12; }
  .opp-stage-pill.active-Negotiation   { background: #fff4e6; border-color: #b06000; color: #b06000; }
  .opp-stage-pill.active-Closed\\ Won  { background: #e6f9f3; border-color: #0e7a57; color: #0e7a57; }
  .opp-stage-pill.active-Closed\\ Lost { background: #fdecea; border-color: #b02020; color: #b02020; }

  /* ── LOSS REASON BANNER ── */
  .opp-loss-banner {
    background: #fff5f5;
    border: 1.5px solid #fca5a5;
    border-radius: 10px;
    padding: 14px 16px;
    margin-top: 4px;
  }

  .opp-loss-banner-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }

  .opp-loss-badge {
    font-size: 10px;
    font-weight: 600;
    font-family: 'Sora', sans-serif;
    background: #fdecea;
    color: #b02020;
    padding: 2px 8px;
    border-radius: 20px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .opp-loss-label {
    font-size: 11.5px;
    font-weight: 500;
    color: #b02020;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }

  /* ── PRIORITY PILLS ── */
  .opp-priority-pills {
    display: flex;
    gap: 6px;
  }

  .opp-pri-pill {
    flex: 1;
    padding: 7px 10px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    border: 1.5px solid #e4e2f0;
    background: #faf9fd;
    color: #7a788e;
    transition: all 0.15s;
    font-family: 'DM Sans', sans-serif;
    text-align: center;
    user-select: none;
  }

  .opp-pri-pill:hover { border-color: #c0bde0; }
  .opp-pri-pill.pri-High   { background: #fdecea; border-color: #f87171; color: #b02020; }
  .opp-pri-pill.pri-Medium { background: #fff4e6; border-color: #fbbf24; color: #92400e; }
  .opp-pri-pill.pri-Low    { background: #e6f9f3; border-color: #34d399; color: #065f46; }

  /* ── FOOTER ── */
  .opp-footer {
    padding: 16px 32px;
    border-top: 1px solid #e4e2f0;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .opp-footer-hint { font-size: 12px; color: #9b98b8; }
  .opp-footer-hint span { color: #e74c3c; }
  .opp-footer-actions { display: flex; gap: 10px; }

  .opp-btn {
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

  .opp-btn-secondary {
    background: #fff;
    border: 1.5px solid #e4e2f0;
    color: #5e5c72;
  }

  .opp-btn-secondary:hover { background: #f5f4fb; border-color: #c0bde0; }

  .opp-btn-primary {
    background: linear-gradient(135deg, #0e8a66, #0a6b50);
    color: #fff;
    font-family: 'Sora', sans-serif;
  }

  .opp-btn-primary:hover { opacity: 0.9; }

  .opp-btn svg {
    width: 14px;
    height: 14px;
    stroke: currentColor;
    fill: none;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  @media (max-width: 900px) {
    .opp-layout { grid-template-columns: 1fr; }
    .opp-body { padding: 16px 20px 0; }
    .opp-header, .opp-footer { padding: 0 20px; }
    .opp-footer { padding: 14px 20px; }
  }

  @media (max-width: 600px) {
    .opp-grid { grid-template-columns: 1fr; }
    .opp-span2 { grid-column: span 1; }
    .opp-stage-pills { gap: 4px; }
    .opp-stage-pill { font-size: 11.5px; padding: 4px 10px; }
  }
`;

const STAGES = ["Prospecting","Qualification","Proposal","Negotiation","Closed Won","Closed Lost"];
const CLOSED_LOST = "Closed Lost";

// Form-nte default state
const defaultFormState = {
  title: '',
  leadName: '',
  company: '',
  contactPerson: '',
  contactEmail: '',
  contactPhone: '',
  dealValue: '',
  currency: 'INR',
  stage: 'Qualification',
  probability: 50,
  closingDate: '',
  lossReason: '',
  pipeline: 'Sales',
  opportunityType: 'New Business',
  leadSource: '',
  assignedTo: '',
  priority: 'Medium',
  products: '',
  tags: '',
  notes: '',
};

export default function CreateOpportunityModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState(defaultFormState);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const isClosedLost = formData.stage === CLOSED_LOST;

  const expectedRevenue = formData.dealValue && formData.probability
    ? (parseFloat(formData.dealValue) * parseFloat(formData.probability)) / 100
    : null;

  const formatRevenue = (val) => {
    if (isNaN(val)) return '—';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: formData.currency,
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      expectedRevenue,
      lossReason: isClosedLost ? formData.lossReason : '',
    });
  };

  

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        let formattedDate = '';
        if (initialData.closing_date) {
          const dateObj = new Date(initialData.closing_date);
          formattedDate = dateObj.toISOString().split('T')[0];
        }

        setFormData({
          title: initialData.title || '',
          leadName: initialData.leadName || '',
          company: initialData.company || '',
          contactPerson: initialData.contact_person || '',
          contactEmail: initialData.contactEmail || '',
          contactPhone: initialData.contactPhone || '',
          dealValue: initialData.deal_value || '',
          currency: initialData.currency || 'INR',
          stage: initialData.stage || 'Qualification',
          probability: initialData.probability || 50,
          closingDate: formattedDate,
          lossReason: initialData.notes || '', 
          pipeline: initialData.pipeline || 'Sales',
          opportunityType: initialData.opportunity_type || 'New Business',
          leadSource: initialData.source || '',
          assignedTo: initialData.assigned_to || '',
          priority: initialData.priority || 'Medium',
          products: Array.isArray(initialData.products) ? initialData.products.join(', ') : (initialData.products || ''),
          tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : (initialData.tags || ''),
          notes: initialData.notes || '',
        });
      } else {
        setFormData(defaultFormState);
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const isEditMode = !!initialData;

  return (
    <>
      <style>{modalCss}</style>
      <div className="opp-overlay" onClick={onClose}>
        <div className="opp-modal" onClick={e => e.stopPropagation()}>

          {/* ── HEADER ── */}
          <div className="opp-header">
            <div className="opp-header-left">
              <div className="opp-header-icon">
                <svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              </div>
              <h2 className="opp-title">
                Create New Opportunity
                <span className="opp-subtitle">· Fill all required fields</span>
              </h2>
            </div>
            <button className="opp-close" onClick={onClose}>×</button>
          </div>

          {/* ── FORM ── */}
          <form onSubmit={handleSubmit} style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden"}}>
            <div className="opp-body">
              <div className="opp-layout">

                {/* ══ LEFT COLUMN ══ */}
                <div>

                  {/* 1. Opportunity Details */}
                  <div className="opp-section">
                    <div className="opp-section-header">
                      <div className="opp-section-num">1</div>
                      <div className="opp-section-title">Opportunity Details</div>
                      <svg className="opp-section-icon" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                    </div>

                    {/* Opportunity Title — full width */}
                    <div className="opp-group" style={{marginBottom:14}}>
                      <label className="opp-label req">Opportunity Title</label>
                      <input
                        type="text"
                        name="title"
                        className="opp-input"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        placeholder="e.g. Acme Corp — Enterprise License"
                      />
                    </div>

                    {/* Lead Name + Company */}
                    <div className="opp-grid" style={{marginBottom:14}}>
                      <div className="opp-group">
                        <label className="opp-label req">Lead Name</label>
                        <input
                          type="text"
                          name="leadName"
                          className="opp-input"
                          value={formData.leadName}
                          onChange={handleChange}
                          required
                          placeholder="Lead name"
                        />
                      </div>
                      <div className="opp-group">
                        <label className="opp-label req">Company</label>
                        <input
                          type="text"
                          name="company"
                          className="opp-input"
                          value={formData.company}
                          onChange={handleChange}
                          required
                          placeholder="Company name"
                        />
                      </div>
                    </div>

                    {/* Contact Person + Email */}
                    <div className="opp-grid" style={{marginBottom:14}}>
                      <div className="opp-group">
                        <label className="opp-label">Contact Person</label>
                        <input
                          type="text"
                          name="contactPerson"
                          className="opp-input"
                          value={formData.contactPerson}
                          onChange={handleChange}
                          placeholder="Primary contact"
                        />
                      </div>
                      <div className="opp-group">
                        <label className="opp-label">Contact Email</label>
                        <input
                          type="email"
                          name="contactEmail"
                          className="opp-input"
                          value={formData.contactEmail}
                          onChange={handleChange}
                          placeholder="email@example.com"
                        />
                      </div>
                    </div>

                    {/* Contact Phone — full width */}
                    <div className="opp-group">
                      <label className="opp-label">Contact Phone</label>
                      <input
                        type="tel"
                        name="contactPhone"
                        className="opp-input"
                        value={formData.contactPhone}
                        onChange={handleChange}
                        placeholder="+91 XXXXX XXXXX"
                      />
                    </div>
                  </div>

                  {/* 2. Deal Information */}
                  <div className="opp-section">
                    <div className="opp-section-header">
                      <div className="opp-section-num">2</div>
                      <div className="opp-section-title">Deal Information</div>
                      <svg className="opp-section-icon" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                    </div>

                    {/* Deal Value */}
                    <div className="opp-group" style={{marginBottom:14}}>
                      <label className="opp-label">Deal Value</label>
                      <div className="opp-currency">
                        <select name="currency" className="opp-select" value={formData.currency} onChange={handleChange}>
                          <option>INR</option><option>USD</option><option>EUR</option><option>GBP</option><option>AED</option>
                        </select>
                        <input
                          type="number"
                          name="dealValue"
                          className="opp-input"
                          value={formData.dealValue}
                          onChange={handleChange}
                          placeholder="0"
                          min="0"
                        />
                      </div>
                    </div>

                    {/* Probability */}
                    <div className="opp-group" style={{marginBottom:14}}>
                      <label className="opp-label">Probability (%)</label>
                      <div className="opp-prob-row">
                        <input
                          type="number"
                          name="probability"
                          className="opp-input"
                          min="0" max="100" step="5"
                          value={formData.probability}
                          onChange={handleChange}
                          style={{width:70,flexShrink:0,textAlign:"center"}}
                        />
                        <div className="opp-prob-bar">
                          <div className="opp-prob-fill" style={{width: Math.min(100,Math.max(0,formData.probability||0))+"%"}}/>
                        </div>
                        <span style={{fontSize:12,color:"#9b98b8",flexShrink:0,width:36,textAlign:"right"}}>{formData.probability||0}%</span>
                      </div>
                    </div>

                    {/* Expected Revenue */}
                    <div className="opp-group" style={{marginBottom:14}}>
                      <label className="opp-label">Expected Revenue</label>
                      <div className="opp-revenue-display">
                        {expectedRevenue !== null ? formatRevenue(expectedRevenue) : '—'}
                      </div>
                    </div>

                    {/* Closing Date + Pipeline */}
                    <div className="opp-grid" style={{marginBottom:14}}>
                      <div className="opp-group">
                        <label className="opp-label req">Closing Date</label>
                        <input
                          type="date"
                          name="closingDate"
                          className="opp-input"
                          value={formData.closingDate}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="opp-group">
                        <label className="opp-label">Pipeline</label>
                        <select name="pipeline" className="opp-select" value={formData.pipeline} onChange={handleChange}>
                          <option>Sales</option>
                          <option>Renewals</option>
                          <option>Partnerships</option>
                          <option>Enterprise</option>
                        </select>
                      </div>
                    </div>

                    {/* Stage Pills */}
                    <div className="opp-group" style={{marginBottom: isClosedLost ? 14 : 0}}>
                      <label className="opp-label req">Stage</label>
                      <div className="opp-stage-pills">
                        {STAGES.map(s => (
                          <button
                            key={s}
                            type="button"
                            className={`opp-stage-pill${formData.stage === s ? " active-"+s : ""}`}
                            onClick={() => setFormData(prev => ({ ...prev, stage: s }))}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      {/* hidden select keeps form value */}
                      <input type="hidden" name="stage" value={formData.stage} />
                    </div>

                    {/* Loss Reason — only when Closed Lost */}
                    {isClosedLost && (
                      <div className="opp-loss-banner">
                        <div className="opp-loss-banner-title">
                          <span className="opp-loss-badge">Closed Lost</span>
                          <span className="opp-loss-label req">Loss Reason</span>
                        </div>
                        <select
                          name="lossReason"
                          className="opp-select"
                          value={formData.lossReason}
                          onChange={handleChange}
                          required={isClosedLost}
                          style={{borderColor:"#fca5a5"}}
                        >
                          <option value="">Select a reason</option>
                          <option>Price / Budget</option>
                          <option>Chose Competitor</option>
                          <option>No Decision / Stalled</option>
                          <option>Lost Contact</option>
                          <option>Product Not a Fit</option>
                          <option>Timeline Changed</option>
                          <option>Other</option>
                        </select>
                      </div>
                    )}
                  </div>

                </div>{/* END LEFT */}

                {/* ══ RIGHT COLUMN ══ */}
                <div>

                  {/* 3. Source & Assignment */}
                  <div className="opp-section">
                    <div className="opp-section-header">
                      <div className="opp-section-num">3</div>
                      <div className="opp-section-title">Source &amp; Assignment</div>
                      <svg className="opp-section-icon" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    </div>

                    {/* Lead Source + Opportunity Type */}
                    <div className="opp-grid" style={{marginBottom:14}}>
                      <div className="opp-group">
                        <label className="opp-label">Lead Source</label>
                        <select name="leadSource" className="opp-select" value={formData.leadSource} onChange={handleChange}>
                          <option value="">Select source</option>
                          <option>Inbound</option>
                          <option>Outbound / Cold Outreach</option>
                          <option>Referral</option>
                          <option>Website</option>
                          <option>Social Media</option>
                          <option>Event / Trade Show</option>
                          <option>Partner</option>
                          <option>Campaign</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div className="opp-group">
                        <label className="opp-label">Opportunity Type</label>
                        <select name="opportunityType" className="opp-select" value={formData.opportunityType} onChange={handleChange}>
                          <option>New Business</option>
                          <option>Upsell</option>
                          <option>Cross-sell</option>
                          <option>Renewal</option>
                        </select>
                      </div>
                    </div>

                    {/* Priority Pills */}
                    <div className="opp-group" style={{marginBottom:14}}>
                      <label className="opp-label">Priority</label>
                      <div className="opp-priority-pills">
                        {["High","Medium","Low"].map(p => (
                          <button
                            key={p}
                            type="button"
                            className={`opp-pri-pill${formData.priority===p?" pri-"+p:""}`}
                            onClick={() => setFormData(prev => ({...prev, priority:p}))}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                      <input type="hidden" name="priority" value={formData.priority} />
                    </div>

                    {/* Assigned To — full width */}
                    <div className="opp-group">
                      <label className="opp-label">Assigned To</label>
                      <select name="assignedTo" className="opp-select" value={formData.assignedTo} onChange={handleChange}>
                        <option value="">Select user</option>
                        <option>Priya Nair</option>
                        <option>Rohan Das</option>
                        <option>Anjali Menon</option>
                        <option>Kiran Raj</option>
                      </select>
                    </div>
                  </div>

                  {/* 4. Additional Information */}
                  <div className="opp-section">
                    <div className="opp-section-header">
                      <div className="opp-section-num">4</div>
                      <div className="opp-section-title">Additional Information</div>
                      <svg className="opp-section-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    </div>

                    {/* Products full width */}
                    <div className="opp-group" style={{marginBottom:14}}>
                      <label className="opp-label">Products / Services</label>
                      <input
                        type="text"
                        name="products"
                        className="opp-input"
                        value={formData.products}
                        onChange={handleChange}
                        placeholder="Separate with commas"
                      />
                    </div>

                    {/* Tags full width */}
                    <div className="opp-group" style={{marginBottom:14}}>
                      <label className="opp-label">Tags</label>
                      <input
                        type="text"
                        name="tags"
                        className="opp-input"
                        value={formData.tags}
                        onChange={handleChange}
                        placeholder="Separate with commas"
                      />
                    </div>

                    {/* Notes */}
                    <div className="opp-group">
                      <label className="opp-label">Description / Notes</label>
                      <textarea
                        name="notes"
                        className="opp-textarea"
                        rows="4"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Add any additional notes, context, or next steps..."
                      />
                    </div>
                  </div>

                </div>{/* END RIGHT */}
              </div>
            </div>{/* END BODY */}

            {/* ── FOOTER ── */}
            <div className="opp-footer">
              <div className="opp-footer-hint">Fields marked <span>*</span> are required</div>
              <div className="opp-footer-actions">
                <button type="button" className="opp-btn opp-btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="opp-btn opp-btn-primary">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                  Create Opportunity
                </button>
              </div>
            </div>
          </form>

        </div>
      </div>
    </>
  );
}