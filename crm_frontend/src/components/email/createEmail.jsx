import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, Settings } from 'lucide-react';
import { API_BASE_URL } from '../../config';

const CreateEmail = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email_address: '',
    domain: '',
    company: '',
    service: '',
    email_account_name: '',
    method: 'Basic',
    password: '',
    awaiting_password: false,
    use_different_email_id: false,
    use_ascii_encoding: false,
    enable_incoming: false,
    create_contacts_from_incoming: true,
    enable_automatic_linking: false,
    notify_if_unreplied: false,
    enable_outgoing: false,
    send_unsubscribe_message: true,
    track_email_status: true,
    disable_smtp_server_auth: false,
    always_bcc_address: '',
    signature: '',
    auto_reply: '',
    footer: ''
  });

  const [expandedSections, setExpandedSections] = useState({
    signature: false,
    auto_reply: false,
    footer: false
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSave = async () => {
    if (!formData.email_address) {
      alert("Email Address is required.");
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/email-accounts/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        alert("Email Account created successfully!");
        navigate("/email-accounts"); // Assume this route exists or they can navigate back
      } else {
        const errData = await res.json();
        alert(`Failed to save: ${errData.detail || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="email-account-container">
      <style>{`
.email-account-container {
  padding: 24px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

.email-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.breadcrumb {
  font-size: 14px;
  color: #6b7280;
}

.breadcrumb .current {
  font-weight: 600;
  color: #111827;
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

.save-btn:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.email-form-card {
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 32px;
  position: relative;
}

.status-badge {
  position: absolute;
  top: 32px;
  left: 210px;
  background-color: #fee2e2;
  color: #b91c1c;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.form-title {
  margin: 0 0 32px 0;
  font-size: 24px;
  font-weight: 600;
  color: #111827;
}

.form-section {
  margin-bottom: 32px;
}

.form-section h3 {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 24px 0;
  color: #111827;
}

.form-row {
  display: flex;
  gap: 24px;
  margin-bottom: 20px;
}

.form-row.flex-start {
  align-items: flex-start;
}

.form-group {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
}

.form-group label .required {
  color: #ef4444;
}

.form-group input[type="text"],
.form-group input[type="email"],
.form-group input[type="password"],
.form-group select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  color: #111827;
  outline: none;
  transition: border-color 0.2s;
  background-color: #ffffff;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.help-text {
  font-size: 12px;
  color: #6b7280;
  margin-top: 6px;
}

.help-text.block {
  display: block;
}

.checkbox-align {
  justify-content: flex-end;
  padding-bottom: 10px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
  user-select: none;
  margin-bottom: 8px;
}

.checkbox-label input[type="checkbox"] {
  margin-right: 8px;
  width: 16px;
  height: 16px;
  accent-color: #2563eb;
  cursor: pointer;
}

.checkbox-stack {
  display: flex;
  flex-direction: column;
  margin-top: 16px;
}

.mt-0 { margin-top: 0 !important; }
.mt-sm { margin-top: 8px; }
.mt-md { margin-top: 16px; }
.mb-md { margin-bottom: 16px; }

.divider {
  border: none;
  border-top: 1px solid #e5e7eb;
  margin: 32px 0;
}

/* Collapsible Sections */
.collapsible-section {
  margin-bottom: 0;
}

.collapsible-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  padding: 12px 0;
  user-select: none;
}

.collapsible-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #111827;
}

.collapsible-content {
  padding: 16px 0;
}

.collapsible-content textarea {
  width: 100%;
  min-height: 120px;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  resize: vertical;
  outline: none;
  font-family: inherit;
}

.collapsible-content textarea:focus {
  border-color: #3b82f6;
}
      `}</style>
      <div className="email-header">
        <div className="breadcrumb">
          <span>Email Account</span> &gt; <span className="current">New Email Account</span>
        </div>
        <div className="header-actions">
          <button className="save-btn" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <div className="email-form-card">
        <div className="status-badge">Not Saved</div>
        <h2 className="form-title">New Email Account</h2>

        {/* ACCOUNT SECTION */}
        <div className="form-section">
          <h3>Account</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Email Address <span className="required">*</span></label>
              <input
                type="email"
                name="email_address"
                value={formData.email_address}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Domain</label>
              <input
                type="text"
                name="domain"
                value={formData.domain}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Company</label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="KEPLER TECH LLC"
              />
            </div>
            <div className="form-group">
              <label>Service</label>
              <select name="service" value={formData.service} onChange={handleChange}>
                <option value=""></option>
                <option value="GMail">GMail</option>
                <option value="Outlook">Outlook</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email Account Name</label>
              <input
                type="text"
                name="email_account_name"
                value={formData.email_account_name}
                onChange={handleChange}
              />
              <span className="help-text">e.g. "Support", "Sales", "Jerry Yang"</span>
            </div>
          </div>
        </div>

        <hr className="divider" />

        {/* AUTHENTICATION SECTION */}
        <div className="form-section">
          <h3>Authentication</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Method</label>
              <select name="method" value={formData.method} onChange={handleChange}>
                <option value="Basic">Basic</option>
                <option value="OAuth">OAuth</option>
              </select>
            </div>
            <div className="form-group checkbox-align">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="use_different_email_id"
                  checked={formData.use_different_email_id}
                  onChange={handleChange}
                />
                Use different Email ID
              </label>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="checkbox-stack">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="awaiting_password"
                checked={formData.awaiting_password}
                onChange={handleChange}
              />
              Awaiting password
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="use_ascii_encoding"
                checked={formData.use_ascii_encoding}
                onChange={handleChange}
              />
              Use ASCII encoding for password
            </label>
          </div>
        </div>

        <hr className="divider" />

        {/* INCOMING SETTINGS */}
        <div className="form-section">
          <h3>Incoming (POP/IMAP) Settings</h3>
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="enable_incoming"
              checked={formData.enable_incoming}
              onChange={handleChange}
            />
            Enable Incoming
          </label>
        </div>

        <hr className="divider" />

        {/* DOCUMENT LINKING */}
        <div className="form-section">
          <h3>Document Linking</h3>
          <div className="form-row">
            <div className="form-group checkbox-align">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="create_contacts_from_incoming"
                  checked={formData.create_contacts_from_incoming}
                  onChange={handleChange}
                />
                Create Contacts from Incoming Emails
              </label>
            </div>
            <div className="form-group checkbox-align">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="notify_if_unreplied"
                  checked={formData.notify_if_unreplied}
                  onChange={handleChange}
                />
                Notify if unreplied
              </label>
            </div>
          </div>
          <div className="checkbox-stack">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="enable_automatic_linking"
                checked={formData.enable_automatic_linking}
                onChange={handleChange}
              />
              Enable Automatic Linking in Documents
            </label>
            <span className="help-text">For more information, click here.</span>
          </div>
        </div>

        <hr className="divider" />

        {/* OUTGOING SETTINGS */}
        <div className="form-section">
          <h3>Outgoing (SMTP) Settings</h3>
          <div className="form-row flex-start">
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="enable_outgoing"
                  checked={formData.enable_outgoing}
                  onChange={handleChange}
                />
                Enable Outgoing
              </label>
              <span className="help-text block">SMTP Settings for outgoing emails</span>
            </div>
            <div className="form-group">
              <div className="checkbox-stack mt-0">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="send_unsubscribe_message"
                    checked={formData.send_unsubscribe_message}
                    onChange={handleChange}
                  />
                  Send unsubscribe message in email
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="track_email_status"
                    checked={formData.track_email_status}
                    onChange={handleChange}
                  />
                  Track Email Status
                </label>
                <span className="help-text block mb-md">
                  Track if your email has been opened by the recipient.<br/>
                  Note: If you're sending to multiple recipients, even if 1 recipient reads the email, it'll be considered "Opened"
                </span>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="disable_smtp_server_auth"
                    checked={formData.disable_smtp_server_auth}
                    onChange={handleChange}
                  />
                  Disable SMTP server authentication
                </label>

                <div className="mt-md">
                  <label>Always BCC Address</label>
                  <input
                    type="text"
                    name="always_bcc_address"
                    value={formData.always_bcc_address}
                    onChange={handleChange}
                  />
                  <span className="help-text block mt-sm">Use this, for example, if all sent emails should also be sent to an archive.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <hr className="divider" />

        {/* COLLAPSIBLE SECTIONS */}
        <div className="collapsible-section">
          <div className="collapsible-header" onClick={() => toggleSection('signature')}>
            <h4>Signature</h4>
            {expandedSections.signature ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          </div>
          {expandedSections.signature && (
            <div className="collapsible-content">
              <textarea
                name="signature"
                value={formData.signature}
                onChange={handleChange}
                placeholder="Enter signature HTML or text..."
              />
            </div>
          )}
        </div>

        <hr className="divider" />

        <div className="collapsible-section">
          <div className="collapsible-header" onClick={() => toggleSection('auto_reply')}>
            <h4>Auto Reply</h4>
            {expandedSections.auto_reply ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          </div>
          {expandedSections.auto_reply && (
            <div className="collapsible-content">
              <textarea
                name="auto_reply"
                value={formData.auto_reply}
                onChange={handleChange}
                placeholder="Enter auto reply message..."
              />
            </div>
          )}
        </div>

        <hr className="divider" />

        <div className="collapsible-section">
          <div className="collapsible-header" onClick={() => toggleSection('footer')}>
            <h4>Footer</h4>
            {expandedSections.footer ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          </div>
          {expandedSections.footer && (
            <div className="collapsible-content">
              <textarea
                name="footer"
                value={formData.footer}
                onChange={handleChange}
                placeholder="Enter footer HTML or text..."
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateEmail;
