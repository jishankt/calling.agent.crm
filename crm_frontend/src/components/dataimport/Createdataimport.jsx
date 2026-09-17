import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import SearchableSelect from '../common/SearchableSelect';

const CreateDataImport = () => {
  const navigate = useNavigate();
  const [doctypes, setDoctypes] = useState([]);
  const [formData, setFormData] = useState({
    document_type: '',
    import_type: '',
    dont_send_emails: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  useEffect(() => {
    const fetchDoctypes = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const res = await axios.get(`${API_BASE_URL}/system/doctypes`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data && res.data.doctypes) {
          const options = res.data.doctypes.map(dt => ({ value: dt, label: dt }));
          setDoctypes(options);
        }
      } catch (error) {
        console.error("Error fetching doctypes:", error);
      }
    };
    fetchDoctypes();
  }, []);

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.post(`${API_BASE_URL}/data-imports`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate(`/data-import/${res.data.id}`);
    } catch (error) {
      console.error("Error creating data import:", error);
      alert("Failed to save. Please try again.");
    }
  };

  return (
    <div className="data-import-container">
      <style>{`
        .data-import-container {
          padding: 24px;
          background-color: #eaedf2; /* Matches the screenshot background */
          min-height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }

        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .header-title-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .header-title {
          font-size: 20px;
          font-weight: 600;
          color: #0369a1; /* Matching the blue title */
          margin: 0;
        }

        .status-badge {
          background-color: #ffedd5;
          color: #ea580c;
          padding: 4px 10px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
        }

        .header-actions {
          display: flex;
          gap: 12px;
        }

        .support-btn {
          background-color: #1f2937;
          color: #ffffff;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .save-btn {
          background-color: #0f172a;
          color: #ffffff;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          border: none;
          cursor: pointer;
        }

        .form-card {
          background-color: #ffffff;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          padding: 32px;
          max-width: 100%;
          border: 1px solid #e5e7eb;
        }

        .form-row {
          display: flex;
          gap: 32px;
          margin-bottom: 24px;
          align-items: flex-end;
        }

        .form-group {
          flex: 1;
          display: flex;
          flex-direction: column;
          max-width: 50%;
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

        .form-input {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          color: #111827;
          outline: none;
          background-color: #ffffff;
          width: 100%;
          transition: border-color 0.2s;
        }
        
        .form-group input.form-input:focus,
        .form-group input[type="text"].form-input:focus,
        .form-group select.form-input:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
          outline: none !important;
          outline-color: transparent !important;
        }

        .checkbox-group {
          flex: 1;
          display: flex;
          align-items: center;
          height: 38px; /* matching input height */
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13.5px;
          color: #374151;
          font-weight: 500;
          cursor: pointer;
        }

        .checkbox-input {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          border: 1px solid #3b82f6;
          background-color: #3b82f6;
          cursor: pointer;
          accent-color: #0284c7; /* Make the checkbox blue */
        }
      `}</style>

      <div className="header-top">
        <div className="header-title-group">
          <h1 className="header-title">New Data Import</h1>
          <span className="status-badge">Not Saved</span>
        </div>
        <div className="header-actions">
          <button className="support-btn">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            Support
          </button>
          <button className="save-btn" onClick={handleSave}>Save</button>
        </div>
      </div>

      <div className="form-card">
        <div className="form-row">
          <div className="form-group" style={{ position: 'relative' }}>
            <SearchableSelect
              label={<>Document Type <span className="required">*</span></>}
              value={formData.document_type}
              options={doctypes}
              onChange={(val) => setFormData(prev => ({ ...prev, document_type: val }))}
              placeholder="Select Document Type"
              className="form-input"
            />
          </div>
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="dont_send_emails"
                className="checkbox-input"
                checked={formData.dont_send_emails}
                onChange={handleChange}
              />
              Don't Send Emails
            </label>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Import Type <span className="required">*</span></label>
            <select
              name="import_type"
              className="form-input"
              value={formData.import_type}
              onChange={handleChange}
            >
              <option value=""></option>
              <option value="insert">Insert New Records</option>
              <option value="update">Update Existing Records</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateDataImport;
