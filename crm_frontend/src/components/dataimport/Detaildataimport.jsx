import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import SearchableSelect from '../common/SearchableSelect';

const DetailDataImport = () => {
  const [doctypes, setDoctypes] = useState([]);
  const { id } = useParams(); // E.g., '123' or document name
  const fileInputRef = React.useRef(null);

  const [formData, setFormData] = useState({
    document_type: '',
    import_type: '',
    dont_send_emails: true,
    google_sheets_url: '',
    status: '',
    file_path: ''
  });

  const [excelHeaders, setExcelHeaders] = useState([]);
  const [doctypeFields, setDoctypeFields] = useState([]);
  const [fieldMapping, setFieldMapping] = useState({});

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

    const fetchImportDetails = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const res = await axios.get(`${API_BASE_URL}/data-imports/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data) {
          setFormData(res.data);
          if (res.data.excel_headers) setExcelHeaders(res.data.excel_headers);

          if (res.data.document_type) {
            try {
              const schemaRes = await axios.get(`${API_BASE_URL}/system/schema/${res.data.document_type}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (schemaRes.data && schemaRes.data.fields) {
                setDoctypeFields(schemaRes.data.fields);

                if (res.data.field_mapping) {
                  setFieldMapping(res.data.field_mapping);
                } else if (res.data.excel_headers) {
                  const initialMapping = {};
                  res.data.excel_headers.forEach(header => {
                    const matchedField = schemaRes.data.fields.find(f =>
                      f.label.toLowerCase() === header.toLowerCase() ||
                      f.fieldname.toLowerCase() === header.toLowerCase()
                    );
                    initialMapping[header] = matchedField ? matchedField.fieldname : "";
                  });
                  setFieldMapping(initialMapping);
                }
              }
            } catch (err) {
              console.error("Error fetching schema:", err);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching import details:", error);
      }
    };

    fetchDoctypes();
    if (id) fetchImportDetails();
  }, [id]);

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.put(`${API_BASE_URL}/data-imports/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData(res.data);
      alert("Saved successfully!");
    } catch (error) {
      console.error("Error updating data import:", error);
      alert("Failed to save. Please try again.");
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append("file", file);

    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.post(`${API_BASE_URL}/data-imports/${id}/upload`, uploadFormData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      const dataImport = res.data.data_import;
      const headers = res.data.excel_headers || [];

      setFormData(dataImport);
      setExcelHeaders(headers);

      try {
        const schemaRes = await axios.get(`${API_BASE_URL}/system/schema/${formData.document_type || dataImport.document_type}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (schemaRes.data && schemaRes.data.fields) {
          setDoctypeFields(schemaRes.data.fields);
          const initialMapping = {};
          headers.forEach(header => {
            const matchedField = schemaRes.data.fields.find(f =>
              f.label.toLowerCase() === header.toLowerCase() ||
              f.fieldname.toLowerCase() === header.toLowerCase()
            );
            initialMapping[header] = matchedField ? matchedField.fieldname : "";
          });
          setFieldMapping(initialMapping);
        }
      } catch (err) {
        console.error("Error fetching schema:", err);
      }

      alert("File uploaded and processed! Status: " + dataImport.status);
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("File upload failed.");
    }
  };

  const handleProcessImport = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const payload = { field_mapping: fieldMapping };
      const res = await axios.post(`${API_BASE_URL}/data-imports/${id}/process`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData(res.data);
      
      let statusMsg = '';
      if (res.data.status === 'Failed') {
        statusMsg = `\nError: ${res.data.time_taken}`;
      } else if (res.data.time_taken && res.data.time_taken.includes('skipped - duplicate')) {
        statusMsg = `\nNotice: Data already existing. ${res.data.time_taken}`;
      } else if (res.data.time_taken) {
        statusMsg = `\nTime Taken: ${res.data.time_taken}`;
      }
      
      alert(`Import Processed! Status: ${res.data.status}${statusMsg}`);
    } catch (error) {
      console.error("Error processing import:", error);
      alert("Processing failed.");
    }
  };

  return (
    <div className="data-import-container">
      <style>{`
        .data-import-container {
          padding: 24px;
          background-color: #eaedf2;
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
          color: #0369a1;
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 600px;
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
        
        .form-group .helper-text {
          font-size: 12px;
          color: #6b7280;
          margin-top: 6px;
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
          height: 38px;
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
          border: 1px solid #9ca3af;
          accent-color: #6b7280;
          cursor: pointer;
        }
        
        .btn-light {
          background-color: #f3f4f6;
          border: 1px solid #d1d5db;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #374151;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        
        .btn-light:hover {
          background-color: #e5e7eb;
        }
        
        .or-divider {
          font-size: 13px;
          color: #6b7280;
          margin: 16px 0;
        }
      `}</style>

      <div className="header-top">
        <div className="header-title-group">
          <h1 className="header-title" title={`${formData.document_type || 'Data'} Import`}>
            {formData.document_type || 'Data'} Import {formData.id ? `#${formData.id}` : ''}
          </h1>
          <span className="status-badge" style={{
            backgroundColor: formData.status === 'Success' ? '#dcfce7' : formData.status === 'Failed' ? '#fee2e2' : '#fef3c7',
            color: formData.status === 'Success' ? '#166534' : formData.status === 'Failed' ? '#991b1b' : '#92400e'
          }}>{formData.status || 'Pending'}</span>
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
            <label className="checkbox-label" style={{ color: '#6b7280' }}>
              <input
                type="checkbox"
                name="dont_send_emails"
                className="checkbox-input"
                checked={formData.dont_send_emails}
                onChange={handleChange}
                style={{ opacity: 0.7 }}
              />
              Don't Send Emails
            </label>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Import Type <span className="required">*</span></label>
            <input
              type="text"
              name="import_type"
              className="form-input"
              value={formData.import_type}
              onChange={handleChange}
            />
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <button className="btn-light">Download Template</button>
        </div>

        <div className="form-group" style={{ marginBottom: '8px' }}>
          <label>Import File</label>
          <div>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              onChange={handleFileChange}
            />
            <button className="btn-light" onClick={() => fileInputRef.current.click()}>
              {formData.file_path ? "Re-attach File" : "Attach"}
            </button>
            {formData.file_path && <span style={{ marginLeft: '12px', fontSize: '13px', color: '#059669' }}>✓ File Attached</span>}
          </div>
        </div>

        <div className="or-divider">OR</div>

        <div className="form-group">
          <label>Import from Google Sheets</label>
          <input
            type="text"
            name="google_sheets_url"
            className="form-input"
            value={formData.google_sheets_url}
            onChange={handleChange}
          />
          <div className="helper-text">Must be a publicly accessible Google Sheets URL</div>
        </div>

        {excelHeaders.length > 0 && (
          <div className="mapping-section" style={{ marginTop: '40px', borderTop: '1px solid #e5e7eb', paddingTop: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '24px', color: '#111827' }}>Map Columns to Fields</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px', marginBottom: '32px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', paddingBottom: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600', color: '#4b5563', fontSize: '14px' }}>
                <div>Excel Column Header</div>
                <div>Target Document Field</div>
              </div>
              {excelHeaders.map(header => (
                <div key={header} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'center' }}>
                  <div style={{ fontWeight: '500', fontSize: '14px', color: '#374151' }}>{header}</div>
                  <div>
                    <select
                      className="form-input"
                      value={fieldMapping[header] || ''}
                      onChange={(e) => setFieldMapping(prev => ({ ...prev, [header]: e.target.value }))}
                    >
                      <option value="">-- Ignore Column --</option>
                      {doctypeFields.map(field => (
                        <option key={field.fieldname} value={field.fieldname}>{field.label} ({field.fieldname})</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="save-btn" onClick={handleProcessImport}>Process Import</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailDataImport;
