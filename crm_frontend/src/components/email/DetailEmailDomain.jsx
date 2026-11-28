import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';

const DetailEmailDomain = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    domain_name: '',
    incoming_server: '',
    incoming_port: '',
    use_imap: false,
    attachment_limit: '25',
    incoming_use_ssl: false,
    use_starttls: false,
    outgoing_server: '',
    outgoing_port: '',
    use_tls: false,
    outgoing_use_ssl: false,
    append_emails_to_sent_folder: false,
  });

  useEffect(() => {
    if (id) {
      fetchDomainDetails();
    }
  }, [id]);

  const fetchDomainDetails = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/email-domains/${id}`);
      setFormData(response.data);
    } catch (error) {
      console.error("Error fetching domain details:", error);
      alert("Error fetching domain details");
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async () => {
    try {
      if (!formData.domain_name) {
        alert("Domain name is required");
        return;
      }
      await axios.put(`${API_BASE_URL}/email-domains/${id}`, formData);
      alert("Domain updated successfully!");
    } catch (error) {
      console.error("Error saving domain:", error);
      alert(error.response?.data?.detail || "Error saving domain");
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this email domain?")) {
      try {
        await axios.delete(`${API_BASE_URL}/email-domains/${id}`);
        navigate('/email-domain');
      } catch (error) {
        console.error("Error deleting domain:", error);
        alert(error.response?.data?.detail || "Error deleting domain");
      }
    }
  };

  return (
    <div className="email-domain-container">
      <style>{`
        .email-domain-container {
          padding: 24px;
          background-color: #f3f4f6;
          min-height: 100vh;
        }

        .header-actions {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 24px;
        }

        .save-btn {
          background-color: #111827;
          color: #ffffff;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .save-btn:hover {
          background-color: #374151;
        }

        .delete-btn {
          background-color: #ef4444;
          color: #ffffff;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          margin-right: 12px;
          transition: background-color 0.2s;
        }
        
        .delete-btn:hover {
          background-color: #dc2626;
        }

        .form-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-width: 900px;
          margin: 0 auto;
        }

        .form-card {
          background-color: #ffffff;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
          overflow: visible;
        }

        .section-card-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 20px;
          border-bottom: 1px solid #f1f5f9;
        }

        .section-number-badge {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          background: #eff6ff;
          color: #2563eb;
          border: 1px solid #bfdbfe;
          font-size: 11px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .section-card-body {
          padding: 20px 24px 24px;
        }

        .form-section {
          margin-bottom: 0;
        }

        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
        }

        .form-row {
          display: flex;
          gap: 24px;
          margin-bottom: 24px;
        }

        .form-group {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .form-group.full-width {
          width: 100%;
          flex: none;
        }

        .form-group label {
          font-size: 13px;
          font-weight: 500;
          color: #6b7280;
          margin-bottom: 8px;
        }

        .required {
          color: #ef4444;
        }

        .form-group input[type="text"] {
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          color: #111827;
          outline: none;
          transition: border-color 0.2s;
        }

        /* Specific style for domain name input to match screenshot */
        .domain-input {
          background-color: #e0f2fe;
          border-color: #7dd3fc !important;
        }

        .form-group input[type="text"]:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 1px #3b82f6;
        }

        .help-text {
          font-size: 12px;
          color: #6b7280;
          margin-top: 6px;
        }

        .checkbox-group {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 16px;
          cursor: pointer;
        }

        .checkbox-group input[type="checkbox"] {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          border: 1px solid #d1d5db;
          cursor: pointer;
        }

        .checkbox-group span {
          font-size: 14px;
          color: #374151;
          font-weight: 500;
        }

        .divider {
          height: 1px;
          background-color: #e5e7eb;
          margin: 32px 0;
        }

        .left-col {
          flex: 1;
        }

        .right-col {
          flex: 1;
        }
      `}</style>

      <div className="header-actions">
        <button className="delete-btn" onClick={handleDelete}>Delete</button>
        <button className="save-btn" onClick={handleSave}>Save Changes</button>
      </div>

      <div className="form-stack">
        <div className="form-card">
          <div className="section-card-header">
            <span className="section-number-badge">01</span>
            <h3 className="section-title">Domain Information</h3>
          </div>
          <div className="section-card-body">
            <div className="form-section">
              <div className="form-group full-width">
                <label>Domain Name <span className="required">*</span></label>
                <input
                  type="text"
                  name="domain_name"
                  className="domain-input"
                  value={formData.domain_name}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="form-card">
          <div className="section-card-header">
            <span className="section-number-badge">02</span>
            <h3 className="section-title">Incoming Settings</h3>
          </div>
          <div className="section-card-body">
            <div className="form-section">
          <div className="form-row">
            <div className="form-group left-col">
              <label>Incoming Server <span className="required">*</span></label>
              <input
                type="text"
                name="incoming_server"
                value={formData.incoming_server}
                onChange={handleChange}
              />
              <span className="help-text">e.g. pop.gmail.com / imap.gmail.com</span>
            </div>
            <div className="form-group right-col">
              <label>Port</label>
              <input
                type="text"
                name="incoming_port"
                value={formData.incoming_port}
                onChange={handleChange}
              />
              <span className="help-text">If non-standard port (e.g. POP3: 995/110, IMAP: 993/143)</span>
            </div>
          </div>

          <div className="form-row" style={{ alignItems: 'flex-start', marginTop: '24px' }}>
            <div className="left-col">
              <label className="checkbox-group">
                <input
                  type="checkbox"
                  name="use_imap"
                  checked={formData.use_imap}
                  onChange={handleChange}
                />
                <span>Use IMAP</span>
              </label>

              <label className="checkbox-group" style={{ marginTop: '24px' }}>
                <input
                  type="checkbox"
                  name="incoming_use_ssl"
                  checked={formData.incoming_use_ssl}
                  onChange={handleChange}
                />
                <span>Use SSL</span>
              </label>
              
              {formData.use_imap && (
                <label className="checkbox-group" style={{ marginTop: '16px' }}>
                  <input
                    type="checkbox"
                    name="use_starttls"
                    checked={formData.use_starttls}
                    onChange={handleChange}
                  />
                  <span>Use STARTTLS</span>
                </label>
              )}
            </div>
            
            <div className="form-group right-col">
              <label>Attachment Limit (MB)</label>
              <input
                type="text"
                name="attachment_limit"
                value={formData.attachment_limit}
                onChange={handleChange}
              />
              <span className="help-text">Ignore attachments over this size</span>
            </div>
            </div>
            </div>
          </div>
        </div>

        <div className="form-card">
          <div className="section-card-header">
            <span className="section-number-badge">03</span>
            <h3 className="section-title">Outgoing Settings</h3>
          </div>
          <div className="section-card-body">
            <div className="form-section">
          <div className="form-row">
            <div className="form-group left-col">
              <label>Outgoing Server <span className="required">*</span></label>
              <input
                type="text"
                name="outgoing_server"
                value={formData.outgoing_server}
                onChange={handleChange}
              />
              <span className="help-text">e.g. smtp.gmail.com</span>
            </div>
            <div className="form-group right-col">
              <label>Port</label>
              <input
                type="text"
                name="outgoing_port"
                value={formData.outgoing_port}
                onChange={handleChange}
              />
              <span className="help-text">If non-standard port (e.g. 587)</span>
            </div>
          </div>

          <div className="form-row" style={{ marginTop: '24px' }}>
            <div className="left-col">
              <label className="checkbox-group">
                <input
                  type="checkbox"
                  name="use_tls"
                  checked={formData.use_tls}
                  onChange={handleChange}
                />
                <span>Use TLS</span>
              </label>
              
              <label className="checkbox-group" style={{ marginTop: '16px' }}>
                <input
                  type="checkbox"
                  name="outgoing_use_ssl"
                  checked={formData.outgoing_use_ssl}
                  onChange={handleChange}
                />
                <span>Use SSL</span>
              </label>
            </div>
            <div className="right-col">
              {formData.use_imap && (
                <label className="checkbox-group">
                  <input
                    type="checkbox"
                    name="append_emails_to_sent_folder"
                    checked={formData.append_emails_to_sent_folder}
                    onChange={handleChange}
                  />
                  <span>Append Emails to Sent Folder</span>
                </label>
              )}
            </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default DetailEmailDomain;
