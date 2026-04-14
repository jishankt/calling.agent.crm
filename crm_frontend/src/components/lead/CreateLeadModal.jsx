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
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .modal-header {
    padding: 24px 32px;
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
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    transition: all 0.2s;
  }

  .close-btn:hover {
    background: #f8f9fa;
    color: #343a40;
  }

  .modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 28px 32px;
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
    align-items: start;
  }

  .form-section {
    margin-bottom: 36px;
    background: white;
  }

  .form-section-title {
    font-size: 17px;
    font-weight: 600;
    margin-bottom: 20px;
    color: #2c3e50;
    padding-bottom: 12px;
    border-bottom: 2px solid #cbd5e1;
    letter-spacing: 0.3px;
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
    border-radius: 6px;
    font-size: 14px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    transition: all 0.2s;
    background: white;
  }

  .form-input:focus, .form-select:focus, .form-textarea:focus {
    outline: none;
    border-color: #2490ef;
    box-shadow: 0 0 0 2px rgba(36,144,239,0.1);
  }

  .form-textarea {
    resize: vertical;
    min-height: 80px;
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

  .checkbox-group {
    display: flex;
    gap: 28px;
    flex-wrap: wrap;
    padding: 8px 0;
  }

  .checkbox-option {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    font-size: 14px;
    color: #495057;
  }

  .checkbox-option input {
    width: 16px;
    height: 16px;
    cursor: pointer;
    margin: 0;
  }

  .file-upload-area {
    border: 1px dashed #dee2e6;
    border-radius: 6px;
    padding: 28px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s;
    background: #f8f9fa;
  }

  .file-upload-area:hover {
    border-color: #2490ef;
    background: #e8f4ff;
  }

  .file-upload-text {
    font-size: 14px;
    color: #6c757d;
    margin-bottom: 6px;
  }

  .file-upload-hint {
    font-size: 12px;
    color: #adb5bd;
  }

  .modal-footer {
    padding: 20px 32px;
    border-top: 1px solid #e9ecef;
    display: flex;
    justify-content: flex-end;
    gap: 14px;
    background: white;
    position: sticky;
    bottom: 0;
    z-index: 10;
    flex-shrink: 0;
  }

  .btn {
    padding: 10px 20px;
    border-radius: 6px;
    font-size: 14px;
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
    
    .modal-body {
      padding: 20px;
    }
    
    .modal-header {
      padding: 20px;
    }
    
    .modal-footer {
      padding: 16px 20px;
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
    
    .checkbox-group {
      flex-direction: column;
      gap: 12px;
    }
  }
`;

export default function CreateLeadModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    salutation: 'Mr.',
    firstName: '',
    lastName: '',
    company: '',
    title: '',
    department: '',
    source: '',
    email: '',
    phone: '',
    mobile: '',
    fax: '',
    website: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    dealValue: '',
    currency: 'INR',
    status: 'New',
    rating: 'Warm',
    expectedClose: '',
    assignedTo: '',
    industry: '',
    employeeCount: '',
    annualRevenue: '',
    leadScore: '',
    tags: '',
    notes: '',
    isSubscribed: true,
    doNotCall: false,
    emailOptOut: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fullName = `${formData.salutation} ${formData.firstName} ${formData.lastName}`.trim();
    onSubmit({ ...formData, name: fullName });
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{modalCss}</style>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-fullscreen" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Create New Lead</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
          
          <form onSubmit={handleSubmit} className="modal-body">
            <div className="form-layout">
              {/* Left Column */}
              <div>
                <div className="form-section">
                  <div className="form-section-title">Basic Information</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Salutation</label>
                      <select name="salutation" className="form-select" value={formData.salutation} onChange={handleChange}>
                        <option>Mr.</option>
                        <option>Ms.</option>
                        <option>Mrs.</option>
                        <option>Dr.</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label required">First Name</label>
                      <input type="text" name="firstName" className="form-input" value={formData.firstName} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input type="text" name="lastName" className="form-input" value={formData.lastName} onChange={handleChange} />
                    </div>
                    <div className="form-group full-width">
                      <label className="form-label required">Company Name</label>
                      <input type="text" name="company" className="form-input" value={formData.company} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Job Title</label>
                      <input type="text" name="title" className="form-input" value={formData.title} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Department</label>
                      <input type="text" name="department" className="form-input" value={formData.department} onChange={handleChange} />
                    </div>
                    <div className="form-group full-width">
                      <label className="form-label">Lead Source</label>
                      <select name="source" className="form-select" value={formData.source} onChange={handleChange}>
                        <option value="">Select source</option>
                        <option>Website</option>
                        <option>Referral</option>
                        <option>LinkedIn</option>
                        <option>Email Campaign</option>
                        <option>Cold Call</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <div className="form-section-title">Contact Information</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Email</label>
                      <input type="email" name="email" className="form-input" value={formData.email} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone</label>
                      <input type="tel" name="phone" className="form-input" value={formData.phone} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Mobile</label>
                      <input type="tel" name="mobile" className="form-input" value={formData.mobile} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Fax</label>
                      <input type="text" name="fax" className="form-input" value={formData.fax} onChange={handleChange} />
                    </div>
                    <div className="form-group full-width">
                      <label className="form-label">Website</label>
                      <input type="url" name="website" className="form-input" value={formData.website} onChange={handleChange} />
                    </div>
                    <div className="form-group full-width">
                      <label className="form-label">Address</label>
                      <textarea name="address" className="form-textarea" value={formData.address} onChange={handleChange} rows="2" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">City</label>
                      <input type="text" name="city" className="form-input" value={formData.city} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State</label>
                      <input type="text" name="state" className="form-input" value={formData.state} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Country</label>
                      <select name="country" className="form-select" value={formData.country} onChange={handleChange}>
                        <option>India</option>
                        <option>USA</option>
                        <option>UK</option>
                        <option>Canada</option>
                        <option>Australia</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Postal Code</label>
                      <input type="text" name="pincode" className="form-input" value={formData.pincode} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div>
                <div className="form-section">
                  <div className="form-section-title">Deal Information</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Deal Value</label>
                      <div className="currency-group">
                        <select name="currency" className="form-select currency-select" value={formData.currency} onChange={handleChange}>
                          <option>INR</option>
                          <option>USD</option>
                          <option>EUR</option>
                          <option>GBP</option>
                        </select>
                        <input type="text" name="dealValue" className="form-input currency-input" value={formData.dealValue} onChange={handleChange} placeholder="Amount" />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Status</label>
                      <select name="status" className="form-select" value={formData.status} onChange={handleChange}>
                        <option>New</option>
                        <option>Contacted</option>
                        <option>Qualified</option>
                        <option>Proposal Sent</option>
                        <option>Negotiation</option>
                        <option>Closed Won</option>
                        <option>Closed Lost</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Rating</label>
                      <select name="rating" className="form-select" value={formData.rating} onChange={handleChange}>
                        <option>Hot</option>
                        <option>Warm</option>
                        <option>Cold</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Expected Close Date</label>
                      <input type="date" name="expectedClose" className="form-input" value={formData.expectedClose} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Assigned To</label>
                      <select name="assignedTo" className="form-select" value={formData.assignedTo} onChange={handleChange}>
                        <option value="">Select user</option>
                        <option>Priya Nair</option>
                        <option>Rohan Das</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <div className="form-section-title">Additional Information</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Industry</label>
                      <select name="industry" className="form-select" value={formData.industry} onChange={handleChange}>
                        <option value="">Select industry</option>
                        <option>Information Technology</option>
                        <option>Manufacturing</option>
                        <option>Healthcare</option>
                        <option>Retail</option>
                        <option>Finance</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Employee Count</label>
                      <select name="employeeCount" className="form-select" value={formData.employeeCount} onChange={handleChange}>
                        <option value="">Select size</option>
                        <option>1-10</option>
                        <option>11-50</option>
                        <option>51-200</option>
                        <option>201-500</option>
                        <option>501-1000</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Annual Revenue</label>
                      <input type="text" name="annualRevenue" className="form-input" value={formData.annualRevenue} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Lead Score</label>
                      <input type="number" name="leadScore" className="form-input" value={formData.leadScore} onChange={handleChange} min="0" max="100" />
                    </div>
                    <div className="form-group full-width">
                      <label className="form-label">Tags</label>
                      <input type="text" name="tags" className="form-input" value={formData.tags} onChange={handleChange} placeholder="Separate tags with commas" />
                    </div>
                    <div className="form-group full-width">
                      <label className="form-label">Notes</label>
                      <textarea name="notes" className="form-textarea" value={formData.notes} onChange={handleChange} rows="3" />
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <div className="form-section-title">Preferences</div>
                  <div className="checkbox-group">
                    <label className="checkbox-option">
                      <input type="checkbox" name="isSubscribed" checked={formData.isSubscribed} onChange={handleChange} />
                      Subscribe to newsletter
                    </label>
                    <label className="checkbox-option">
                      <input type="checkbox" name="doNotCall" checked={formData.doNotCall} onChange={handleChange} />
                      Do not call
                    </label>
                    <label className="checkbox-option">
                      <input type="checkbox" name="emailOptOut" checked={formData.emailOptOut} onChange={handleChange} />
                      Email opt-out
                    </label>
                  </div>
                </div>

                <div className="form-section">
                  <div className="form-section-title">Attachments</div>
                  <div className="file-upload-area">
                    <input type="file" id="fileUpload" style={{ display: 'none' }} multiple />
                    <label htmlFor="fileUpload" style={{ cursor: 'pointer', display: 'block' }}>
                      <div className="file-upload-text">Click to upload or drag and drop</div>
                      <div className="file-upload-hint">PDF, DOC, XLS, JPG, PNG (Max 10MB)</div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Lead</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}