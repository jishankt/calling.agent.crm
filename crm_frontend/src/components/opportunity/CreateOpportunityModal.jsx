import { useState } from "react";

const modalCss = `
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(4px);
  }

  .modal-fullscreen {
    background: white;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    animation: fadeIn 0.2s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .modal-header {
    padding: 24px 40px;
    border-bottom: 1px solid #e9ecef;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: white;
    position: sticky;
    top: 0;
    z-index: 10;
    flex-shrink: 0;
  }

  .modal-header h2 {
    font-size: 24px;
    font-weight: 600;
    color: #212529;
    margin: 0;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #6c757d;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    transition: all 0.2s;
  }

  .close-btn:hover {
    background: #f8f9fa;
    color: #343a40;
  }

  .modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 32px 40px;
  }

  .modal-body::-webkit-scrollbar {
    width: 8px;
  }

  .modal-body::-webkit-scrollbar-track {
    background: #f1f3f5;
  }

  .modal-body::-webkit-scrollbar-thumb {
    background: #adb5bd;
    border-radius: 4px;
  }

  .form-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
  }

  .form-section {
    margin-bottom: 36px;
  }

  .form-section-title {
    font-size: 17px;
    font-weight: 600;
    margin-bottom: 20px;
    color: #2c3e50;
    padding-bottom: 12px;
    border-bottom: 2px solid #cbd5e1;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-group.full-width {
    grid-column: span 2;
  }

  .form-label {
    font-size: 14px;
    font-weight: 500;
    color: #495057;
  }

  .form-label.required::after {
    content: '*';
    color: #dc3545;
    margin-left: 4px;
  }

  .form-input, .form-select, .form-textarea {
    padding: 10px 14px;
    border: 1px solid #dee2e6;
    border-radius: 8px;
    font-size: 14px;
    font-family: inherit;
    transition: all 0.2s;
  }

  .form-input:focus, .form-select:focus, .form-textarea:focus {
    outline: none;
    border-color: #2490ef;
    box-shadow: 0 0 0 3px rgba(36,144,239,0.1);
  }

  .form-textarea {
    resize: vertical;
    min-height: 100px;
  }

  .currency-group {
    display: flex;
    gap: 8px;
  }

  .currency-select {
    width: 90px;
    flex-shrink: 0;
  }

  .currency-input {
    flex: 1;
  }

  .expected-revenue {
    padding: 10px 14px;
    border: 1px solid #dee2e6;
    border-radius: 8px;
    font-size: 14px;
    background: #f8f9fa;
    color: #495057;
    font-weight: 500;
  }

  .loss-reason-banner {
    grid-column: span 2;
    background: #fff5f5;
    border: 1px solid #fecaca;
    border-radius: 8px;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .loss-reason-banner .form-label {
    color: #b91c1c;
  }

  .modal-footer {
    padding: 20px 40px;
    border-top: 1px solid #e9ecef;
    display: flex;
    justify-content: flex-end;
    gap: 16px;
    background: white;
    position: sticky;
    bottom: 0;
  }

  .btn {
    padding: 10px 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    border: none;
    transition: all 0.2s;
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
    border: 1px solid #dee2e6;
    color: #495057;
  }

  .btn-secondary:hover {
    background: #f8f9fa;
  }

  @media (max-width: 900px) {
    .form-layout {
      grid-template-columns: 1fr;
      gap: 0;
    }
    
    .modal-header {
      padding: 20px 24px;
    }
    
    .modal-header h2 {
      font-size: 20px;
    }
    
    .modal-body {
      padding: 24px;
    }
    
    .modal-footer {
      padding: 16px 24px;
    }
  }

  @media (max-width: 640px) {
    .form-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    
    .form-group.full-width {
      grid-column: span 1;
    }

    .loss-reason-banner {
      grid-column: span 1;
    }
  }
`;

const CLOSED_LOST = "Closed Lost";

export default function CreateOpportunityModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    title: '',           // backend: title
    leadName: '',        // backend: lead_id (resolved on submit)
    company: '',
    contactPerson: '',
    contactEmail: '',
    contactPhone: '',
    dealValue: '',       // backend: deal_value
    currency: 'INR',
    stage: 'Qualification', // backend: stage
    probability: 50,    // backend: probability
    closingDate: '',     // backend: closing_date
    lossReason: '',      // backend: loss_reason
    pipeline: 'Sales',
    opportunityType: 'New Business',
    leadSource: '',
    assignedTo: '',
    priority: 'Medium',
    products: '',
    tags: '',
    notes: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{modalCss}</style>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-fullscreen" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Create New Opportunity</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="form-layout">

                {/* LEFT COLUMN */}
                <div>
                  {/* Opportunity Details */}
                  <div className="form-section">
                    <div className="form-section-title">Opportunity Details</div>
                    <div className="form-grid">
                      <div className="form-group full-width">
                        {/* backend: title */}
                        <label className="form-label required">Opportunity Title</label>
                        <input
                          type="text"
                          name="title"
                          className="form-input"
                          value={formData.title}
                          onChange={handleChange}
                          required
                          placeholder="e.g. Acme Corp — Enterprise License"
                        />
                      </div>
                      <div className="form-group">
                        {/* backend: lead_id resolved via leadName */}
                        <label className="form-label required">Lead Name</label>
                        <input
                          type="text"
                          name="leadName"
                          className="form-input"
                          value={formData.leadName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label required">Company</label>
                        <input
                          type="text"
                          name="company"
                          className="form-input"
                          value={formData.company}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Contact Person</label>
                        <input
                          type="text"
                          name="contactPerson"
                          className="form-input"
                          value={formData.contactPerson}
                          onChange={handleChange}
                          placeholder="Primary contact name"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Contact Email</label>
                        <input
                          type="email"
                          name="contactEmail"
                          className="form-input"
                          value={formData.contactEmail}
                          onChange={handleChange}
                          placeholder="email@example.com"
                        />
                      </div>
                      <div className="form-group full-width">
                        <label className="form-label">Contact Phone</label>
                        <input
                          type="tel"
                          name="contactPhone"
                          className="form-input"
                          value={formData.contactPhone}
                          onChange={handleChange}
                          placeholder="+91 XXXXX XXXXX"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Deal Information */}
                  <div className="form-section">
                    <div className="form-section-title">Deal Information</div>
                    <div className="form-grid">
                      <div className="form-group">
                        {/* backend: deal_value */}
                        <label className="form-label">Deal Value</label>
                        <div className="currency-group">
                          <select
                            name="currency"
                            className="form-select currency-select"
                            value={formData.currency}
                            onChange={handleChange}
                          >
                            <option>INR</option>
                            <option>USD</option>
                            <option>EUR</option>
                            <option>GBP</option>
                            <option>AED</option>
                          </select>
                          <input
                            type="number"
                            name="dealValue"
                            className="form-input currency-input"
                            value={formData.dealValue}
                            onChange={handleChange}
                            placeholder="0"
                            min="0"
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        {/* backend: probability */}
                        <label className="form-label">Probability (%)</label>
                        <input
                          type="number"
                          name="probability"
                          className="form-input"
                          min="0"
                          max="100"
                          step="5"
                          value={formData.probability}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="form-group full-width">
                        <label className="form-label">Expected Revenue</label>
                        <div className="expected-revenue">
                          {expectedRevenue !== null ? formatRevenue(expectedRevenue) : '—'}
                        </div>
                      </div>
                      <div className="form-group">
                        {/* backend: stage */}
                        <label className="form-label required">Stage</label>
                        <select
                          name="stage"
                          className="form-select"
                          value={formData.stage}
                          onChange={handleChange}
                        >
                          <option>Prospecting</option>
                          <option>Qualification</option>
                          <option>Proposal</option>
                          <option>Negotiation</option>
                          <option>Closed Won</option>
                          <option>Closed Lost</option>
                        </select>
                      </div>
                      <div className="form-group">
                        {/* backend: closing_date */}
                        <label className="form-label required">Closing Date</label>
                        <input
                          type="date"
                          name="closingDate"
                          className="form-input"
                          value={formData.closingDate}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      {/* backend: loss_reason — conditionally shown when stage = Closed Lost */}
                      {isClosedLost && (
                        <div className="loss-reason-banner">
                          <label className="form-label required">Loss Reason</label>
                          <select
                            name="lossReason"
                            className="form-select"
                            value={formData.lossReason}
                            onChange={handleChange}
                            required={isClosedLost}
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

                      <div className="form-group">
                        <label className="form-label">Pipeline</label>
                        <select
                          name="pipeline"
                          className="form-select"
                          value={formData.pipeline}
                          onChange={handleChange}
                        >
                          <option>Sales</option>
                          <option>Renewals</option>
                          <option>Partnerships</option>
                          <option>Enterprise</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Opportunity Type</label>
                        <select
                          name="opportunityType"
                          className="form-select"
                          value={formData.opportunityType}
                          onChange={handleChange}
                        >
                          <option>New Business</option>
                          <option>Upsell</option>
                          <option>Cross-sell</option>
                          <option>Renewal</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN */}
                <div>
                  {/* Source & Assignment */}
                  <div className="form-section">
                    <div className="form-section-title">Source & Assignment</div>
                    <div className="form-grid">
                      <div className="form-group">
                        <label className="form-label">Lead Source</label>
                        <select
                          name="leadSource"
                          className="form-select"
                          value={formData.leadSource}
                          onChange={handleChange}
                        >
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
                      <div className="form-group">
                        <label className="form-label">Priority</label>
                        <select
                          name="priority"
                          className="form-select"
                          value={formData.priority}
                          onChange={handleChange}
                        >
                          <option>High</option>
                          <option>Medium</option>
                          <option>Low</option>
                        </select>
                      </div>
                      <div className="form-group full-width">
                        <label className="form-label">Assigned To</label>
                        <select
                          name="assignedTo"
                          className="form-select"
                          value={formData.assignedTo}
                          onChange={handleChange}
                        >
                          <option value="">Select user</option>
                          <option>Priya Nair</option>
                          <option>Rohan Das</option>
                          <option>Anjali Menon</option>
                          <option>Kiran Raj</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Additional Information */}
                  <div className="form-section">
                    <div className="form-section-title">Additional Information</div>
                    <div className="form-grid">
                      <div className="form-group full-width">
                        <label className="form-label">Products / Services</label>
                        <input
                          type="text"
                          name="products"
                          className="form-input"
                          value={formData.products}
                          onChange={handleChange}
                          placeholder="Separate with commas"
                        />
                      </div>
                      <div className="form-group full-width">
                        <label className="form-label">Tags</label>
                        <input
                          type="text"
                          name="tags"
                          className="form-input"
                          value={formData.tags}
                          onChange={handleChange}
                          placeholder="Separate with commas"
                        />
                      </div>
                      <div className="form-group full-width">
                        <label className="form-label">Description / Notes</label>
                        <textarea
                          name="notes"
                          className="form-textarea"
                          rows="4"
                          value={formData.notes}
                          onChange={handleChange}
                          placeholder="Add any additional notes, context, or next steps..."
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Opportunity</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}