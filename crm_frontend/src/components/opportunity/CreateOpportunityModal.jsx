import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .opp-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 14, 30, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(8px);
    animation: oppFadeIn 0.3s ease-out;
  }

  @keyframes oppFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .opp-modal {
    background: #f4f5fa;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    animation: oppSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes oppSlideUp {
    from { opacity: 0; transform: translateY(30px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── FLOATING CLOSE BUTTON ── */
  .opp-floating-close {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #64748b;
    font-size: 16px;
    font-weight: 700;
    transition: all 0.2s ease;
    box-shadow: 0 4px 12px rgba(15, 14, 30, 0.08);
    z-index: 1001;
    outline: none;
  }

  .opp-floating-close:hover {
    background: #f8fafc;
    color: #0f172a;
    transform: scale(1.08);
    border-color: #cbd5e1;
  }

  /* ── BODY ── */
  .opp-body {
    flex: 1;
    overflow-y: auto;
    padding: 32px 32px 24px;
    scroll-behavior: smooth;
    background: #f4f5fa;
  }

  .opp-body::-webkit-scrollbar { width: 6px; }
  .opp-body::-webkit-scrollbar-track { background: transparent; }
  .opp-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  .opp-body::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

  /* ── TWO COLUMN LAYOUT ── */
  .opp-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    align-items: start;
    max-width: 1500px;
    margin: 0 auto;
    width: 100%;
  }

  /* ── SECTION CARD ── */
  .opp-section {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 16px;
    padding: 28px;
    margin-bottom: 24px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .opp-section:hover {
    box-shadow: 0 12px 30px rgba(15, 14, 30, 0.04);
  }

  .opp-section-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f1f5f9;
  }

  .opp-section-num {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #099268;
    color: #ffffff;
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 2px 6px rgba(9, 146, 104, 0.2);
  }

  .opp-section-title {
    font-family: 'Sora', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.3px;
  }

  .opp-section-icon {
    margin-left: auto;
    width: 18px;
    height: 18px;
    stroke: #94a3b8;
    fill: none;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* ── FORM GRID ── */
  .opp-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px 20px;
  }

  .opp-span2 { grid-column: span 2; }

  /* ── FIELD ── */
  .opp-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .opp-label {
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .opp-label.req::after {
    content: ' *';
    color: #ef4444;
    font-size: 14px;
  }

  .opp-input,
  .opp-select,
  .opp-textarea {
    height: 44px;
    padding: 0 16px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    color: #1e293b;
    background: #ffffff;
    transition: all 0.2s ease;
    outline: none;
    width: 100%;
  }

  .opp-textarea {
    height: auto;
    padding: 12px 16px;
    resize: vertical;
    min-height: 110px;
    line-height: 1.6;
  }

  .opp-input::placeholder,
  .opp-textarea::placeholder { color: #94a3b8; }

  .opp-input:focus,
  .opp-select:focus,
  .opp-textarea:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
    background: #ffffff;
  }

  .opp-select {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 14px center;
    padding-right: 36px;
    cursor: pointer;
  }

  /* ── CURRENCY ROW ── */
  .opp-currency {
    display: flex;
    gap: 12px;
  }

  .opp-currency .opp-select { width: 95px; flex-shrink: 0; background-color: #f8fafc; border-color: #cbd5e1; }
  .opp-currency .opp-input  { flex: 1; }

  /* ── EXPECTED REVENUE DISPLAY ── */
  .opp-revenue-display {
    height: 44px;
    padding: 0 16px;
    border: 1px solid #a7f3d0;
    border-radius: 8px;
    font-size: 15px;
    font-family: 'Sora', sans-serif;
    font-weight: 700;
    color: #047857;
    background: #ecfdf5;
    display: flex;
    align-items: center;
    letter-spacing: -0.3px;
    box-shadow: inset 0 1px 2px rgba(4, 120, 87, 0.02);
  }

  /* ── PROBABILITY SLIDER ROW ── */
  .opp-prob-row {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
  }

  .opp-prob-row input[type="number"] {
    width: 72px;
    flex-shrink: 0;
    text-align: center;
    font-weight: 600;
  }

  .opp-prob-bar {
    flex: 1;
    height: 8px;
    background: #e2e8f0;
    border-radius: 10px;
    overflow: hidden;
    position: relative;
  }

  .opp-prob-fill {
    height: 100%;
    border-radius: 10px;
    background: linear-gradient(90deg, #099268, #10b981);
    transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  /* ── STAGE PILLS ── */
  .opp-stage-pills {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    width: 100%;
  }

  .opp-stage-pill {
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    color: #475569;
    transition: all 0.2s ease;
    font-family: 'DM Sans', sans-serif;
    user-select: none;
    outline: none;
  }

  .opp-stage-pill:hover { border-color: #94a3b8; background: #f1f5f9; }

  .opp-stage-pill.active-Prospecting   { background: #eff6ff; border-color: #3b82f6; color: #1d4ed8; }
  .opp-stage-pill.active-Qualification { background: #faf5ff; border-color: #a855f7; color: #6b21a8; }
  .opp-stage-pill.active-Proposal      { background: #fffbeb; border-color: #f59e0b; color: #b45309; }
  .opp-stage-pill.active-Negotiation   { background: #fff7ed; border-color: #f97316; color: #c2410c; }
  .opp-stage-pill.active-Closed\\ Won  { background: #ecfdf5; border-color: #10b981; color: #047857; }
  .opp-stage-pill.active-Closed\\ Lost { background: #fef2f2; border-color: #ef4444; color: #b91c1c; }

  /* ── LOSS REASON BANNER ── */
  .opp-loss-banner {
    background: #fef2f2;
    border: 1px solid #fca5a5;
    border-radius: 12px;
    padding: 16px;
    margin-top: 8px;
  }

  .opp-loss-banner-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
  }

  .opp-loss-badge {
    font-size: 10px;
    font-weight: 700;
    font-family: 'Sora', sans-serif;
    background: #fee2e2;
    color: #dc2626;
    padding: 3px 10px;
    border-radius: 20px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .opp-loss-label {
    font-size: 11px;
    font-weight: 700;
    color: #dc2626;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  /* ── PRIORITY PILLS ── */
  .opp-priority-pills {
    display: flex;
    gap: 12px;
    width: 100%;
  }

  .opp-pri-pill {
    flex: 1;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #475569;
    transition: all 0.2s ease;
    font-family: 'DM Sans', sans-serif;
    user-select: none;
    outline: none;
  }

  .opp-pri-pill:hover { border-color: #94a3b8; background: #f8fafc; }
  .opp-pri-pill.pri-High   { background: #fef2f2; border-color: #fca5a5; color: #b91c1c; font-weight: 700; }
  .opp-pri-pill.pri-Medium { background: #fefce8; border-color: #fde047; color: #854d0e; font-weight: 700; }
  .opp-pri-pill.pri-Low    { background: #ecfdf5; border-color: #a7f3d0; color: #047857; font-weight: 700; }

  /* ── FOOTER ── */
  .opp-footer {
    height: 76px;
    padding: 0 40px;
    border-top: 1px solid #e2e8f0;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 10;
  }

  .opp-footer-hint { font-size: 13px; color: #64748b; font-weight: 500; }
  .opp-footer-hint span { color: #ef4444; font-weight: 700; }
  .opp-footer-actions { display: flex; gap: 12px; }

  .opp-btn {
    height: 44px;
    padding: 0 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
    display: flex;
    align-items: center;
    gap: 8px;
    outline: none;
  }

  .opp-btn-secondary {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    color: #475569;
  }

  .opp-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; color: #0f172a; }

  .opp-btn-primary {
    background: #099268;
    color: #ffffff;
    font-family: 'Sora', sans-serif;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2);
  }

  .opp-btn-primary:hover {
    background: #087f5b;
    box-shadow: 0 6px 16px rgba(9, 146, 104, 0.3);
    transform: translateY(-1px);
  }

  .opp-btn svg {
    width: 16px;
    height: 16px;
    stroke: currentColor;
    fill: none;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  @media (max-width: 1024px) {
    .opp-layout { grid-template-columns: 1fr; gap: 16px; }
    .opp-body { padding: 24px; }
    .opp-section { padding: 20px; margin-bottom: 16px; }
  }

  @media (max-width: 640px) {
    .opp-grid { grid-template-columns: 1fr; }
    .opp-span2 { grid-column: span 1; }
    .opp-stage-pills { gap: 6px; }
    .opp-stage-pill { font-size: 12px; padding: 5px 12px; }
    .opp-footer { padding: 0 20px; }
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
  const [formData, setFormData] = useState(() => ({
    ...defaultFormState,
    company: localStorage.getItem("setup_company_name") || ""
  }));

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
          company: initialData.company || localStorage.getItem("setup_company_name") || '',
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
        setFormData({
          ...defaultFormState,
          company: localStorage.getItem("setup_company_name") || ""
        });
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
          {/* Floating Absolute Close Button */}
          <button type="button" className="opp-floating-close" onClick={onClose} title="Close">✕</button>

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
                  {isEditMode ? "Update Opportunity" : "Create Opportunity"}
                </button>
              </div>
            </div>
          </form>

        </div>
      </div>
    </>
  );
}