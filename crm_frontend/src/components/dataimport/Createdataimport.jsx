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
    <div className="lead-page" style={{ backgroundColor: 'var(--clp-bg)', minHeight: '100vh' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        :root, [data-theme="light"], html[data-theme="light"] {
          --clp-bg: #F8FAFC;
          --clp-header-bg: #FFFFFF;
          --clp-card-bg: #FFFFFF;
          --clp-border: #E2E8F0;
          --clp-border-focus: #2563EB;
          --clp-input-bg: #FFFFFF;
          --clp-input-border: #E2E8F0;
          --clp-text-primary: #0F172A;
          --clp-text-secondary: #475569;
          --clp-text-muted: #94A3B8;
          --clp-primary: #2563EB;
          --clp-primary-tint: #EFF6FF;
          --clp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
          --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        [data-theme="dark"], html[data-theme="dark"] {
          --clp-bg: #0B1118;
          --clp-header-bg: #0D141D;
          --clp-card-bg: #111A24;
          --clp-border: #263445;
          --clp-border-focus: #00A878;
          --clp-input-bg: #182330;
          --clp-input-border: #263445;
          --clp-text-primary: #F1F5F9;
          --clp-text-secondary: #94A3B8;
          --clp-text-muted: #64748B;
          --clp-primary: #00A878;
          --clp-primary-tint: rgba(0, 168, 120, 0.14);
          --clp-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
          --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .lead-page {
          font-family: var(--clp-font-family);
        }

        .clp-header {
          min-height: 56px;
          background: var(--clp-header-bg);
          border-bottom: 1px solid var(--clp-border);
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          z-index: 40;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
        }

        .clp-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .clp-title {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--clp-text-primary);
          margin: 0;
        }

        .clp-page-content {
          padding: 24px;
          width: 100%;
        }

        .clp-card {
          background: var(--clp-card-bg);
          border-radius: 12px;
          border: 1px solid var(--clp-border);
          box-shadow: var(--clp-card-shadow);
          padding: 24px;
          margin-bottom: 24px;
        }

        .form-row {
          display: flex;
          gap: 24px;
          margin-bottom: 20px;
          align-items: flex-end;
        }

        .form-group {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          font-size: 10.5px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--clp-text-secondary);
          margin-bottom: 6px;
        }

        .clp-input {
          padding: 0 12px;
          height: 34px;
          border: 1px solid var(--clp-input-border);
          border-radius: 6px;
          font-size: 13.5px;
          font-family: var(--clp-font-family);
          color: var(--clp-text-primary);
          background-color: var(--clp-input-bg);
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .clp-input:focus {
          border-color: var(--clp-primary);
          box-shadow: 0 0 0 2px var(--clp-primary-tint);
        }

        .btn-ghost {
          background: transparent;
          border: 1px solid var(--clp-border);
          color: var(--clp-text-primary);
          padding: 0 14px;
          height: 30px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }
        
        .btn-ghost:hover {
          background: var(--clp-primary-tint);
        }

        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          position: relative;
          border-radius: 100em;
          background-color: rgba(0, 0, 0, 0.75);
          box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
          display: inline-block;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }
        
        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
        }
        
        .primary-btn-3d .button-inner {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          padding: 0 16px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
          border: 1px solid rgba(255, 255, 255, 0.45);
          overflow: clip;
          clip-path: inset(0 0 0 0 round 100em);
        }
        
        .primary-btn-3d .button-inner span {
          position: relative;
          z-index: 4;
          font-family: "Inter", sans-serif;
          letter-spacing: -0.02em;
          font-weight: 700;
          font-size: 13.5px;
          color: #ffffff;
          display: flex;
          align-items: center;
          gap: 6px;
        }
      `}</style>

      <div className="clp-header">
        <div className="clp-header-left">
          <div style={{ color: 'var(--clp-text-muted)', fontSize: '13px' }}>Dashboard / Data Import</div>
          <div style={{ width: '1px', height: '16px', background: 'var(--clp-border)' }}></div>
          <h1 className="clp-title">
            New Data Import
          </h1>
          <span style={{
            padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 500,
            background: 'var(--clp-primary-tint)',
            color: 'var(--clp-primary)'
          }}>
            Draft
          </span>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-ghost" onClick={() => navigate('/data-imports')}>
            Cancel
          </button>
          <button className="primary-btn-3d" onClick={handleSave}>
            <div className="button-outer">
              <div className="button-inner">
                <span>Save Import</span>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className="clp-page-content">
        <div className="clp-card">
          <div className="form-row">
            <div className="form-group" style={{ position: 'relative' }}>
              <SearchableSelect
                label={<>Document Type <span style={{color: '#ef4444'}}>*</span></>}
                value={formData.document_type}
                options={doctypes}
                onChange={(val) => setFormData(prev => ({ ...prev, document_type: val }))}
                placeholder="Select Document Type"
                className="clp-input"
              />
            </div>
            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', height: '38px', gap: '8px' }}>
              <input
                type="checkbox"
                name="dont_send_emails"
                checked={formData.dont_send_emails}
                onChange={handleChange}
                style={{ width: '16px', height: '16px' }}
              />
              <label style={{ margin: 0 }}>Don't Send Emails</label>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group" style={{ maxWidth: '50%' }}>
              <label>Import Type <span style={{color: '#ef4444'}}>*</span></label>
              <select
                name="import_type"
                className="clp-input"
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
    </div>
  );
};

export default CreateDataImport;
