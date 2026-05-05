import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Save,
  Plus,
  Trash2,
  Info,
  ChevronDown,
  Layout,
  Clock,
  Mail
} from 'lucide-react';
import { API_BASE_URL } from "../../config";

const CampaignModal = () => {
  const navigate = useNavigate();

  // --- State Management ---
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [schedules, setSchedules] = useState([]);

  // --- Functions ---
  const addRow = () => {
    const newRow = {
      id: Date.now(),
      email_template: '',
      send_after_days: ''
    };
    setSchedules([...schedules, newRow]);
  };

  const updateRow = (id, field, value) => {
    const updatedSchedules = schedules.map(row =>
      row.id === id ? { ...row, [field]: value } : row
    );
    setSchedules(updatedSchedules);
  };

  const deleteRow = (id) => {
    setSchedules(schedules.filter(row => row.id !== id));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert("Campaign Name is required");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        campaign_name: name,
        description: description,
        status: "Active",
        schedules: schedules
      };

      const response = await fetch(`${API_BASE_URL}/api/campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        navigate(-1);
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.message || "Failed to save"}`);
      }
    } catch (error) {
      console.error("Submission Error:", error);
      alert("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 40px;
          font-family: 'Inter', sans-serif;
        }
        .modal-container {
          background: rgba(255, 255, 255, 0.95);
          width: 100%;
          max-width: 900px;
          max-height: 90vh;
          border-radius: 24px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.3);
        }
        .modal-header {
          padding: 24px 32px;
          background: white;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .header-title-area h2 {
          font-size: 20px;
          font-weight: 800;
          color: #1e293b;
          margin: 0;
          letter-spacing: -0.02em;
        }
        .header-title-area p {
          font-size: 13px;
          color: #64748b;
          margin: 4px 0 0 0;
        }
        .close-btn {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.2s;
        }
        .close-btn:hover {
          background: #f1f5f9;
          color: #1e293b;
          transform: rotate(90deg);
        }
        .modal-body {
          padding: 32px;
          overflow-y: auto;
          background: #f8fafc;
          flex: 1;
        }
        .form-section {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .section-label {
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .field-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .field-group label {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .field-input {
          padding: 12px 16px;
          border-radius: 12px;
          border: 1.5px solid #e2e8f0;
          font-size: 14px;
          outline: none;
          transition: all 0.2s;
          background: #fff;
        }
        .field-input:focus {
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }
        .schedule-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0 8px;
        }
        .schedule-table th {
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          padding: 0 12px 8px;
        }
        .row-card td {
          background: #f8fafc;
          padding: 12px;
        }
        .row-card td:first-child { border-radius: 12px 0 0 12px; }
        .row-card td:last-child { border-radius: 0 12px 12px 0; }
        
        .add-row-btn {
          margin-top: 16px;
          padding: 10px 20px;
          background: #f1f5f9;
          color: #4361ee;
          border: none;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
        }
        .add-row-btn:hover {
          background: #e2e8f0;
        }
        .modal-footer {
          padding: 24px 32px;
          background: white;
          border-top: 1px solid #f1f5f9;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
        .btn-cancel {
          padding: 12px 24px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: white;
          font-weight: 700;
          color: #64748b;
          cursor: pointer;
        }
        .btn-save {
          padding: 12px 32px;
          border-radius: 12px;
          background: #4361ee;
          color: white;
          border: none;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
        }
        .btn-save:hover { background: #3a56d4; transform: translateY(-1px); }
        .btn-save:disabled { background: #94a3b8; transform: none; cursor: not-allowed; }
      `}</style>

      <div className="modal-container">
        <div className="modal-header">
          <div className="header-title-area">
            <h2>Create New Campaign</h2>
            <p>Define your outreach stages and schedule</p>
          </div>
          <button className="close-btn" onClick={() => navigate(-1)}><X size={20} /></button>
        </div>

        <div className="modal-body">
          <div className="form-section">
            <div className="section-label"><Layout size={18} color="#4361ee" /> Basic Information</div>
            <div className="field-group">
              <label>Campaign Name *</label>
              <input
                type="text"
                className="field-input"
                placeholder="e.g., Summer Outreach 2024"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="section-label"><Clock size={18} color="#4361ee" /> Campaign Schedule</div>
            <table className="schedule-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>No.</th>
                  <th>Email Template *</th>
                  <th style={{ width: '150px' }}>Wait (Days) *</th>
                  <th style={{ width: '50px' }}></th>
                </tr>
              </thead>
              <tbody>
                {schedules.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', fontSize: '13px' }}>
                      No stages added. Click "Add Stage" to begin.
                    </td>
                  </tr>
                ) : (
                  schedules.map((row, index) => (
                    <tr key={row.id} className="row-card">
                      <td style={{ fontWeight: '600', color: '#94a3b8' }}>{index + 1}</td>
                      <td>
                        <input
                          type="text"
                          className="field-input"
                          style={{ width: '100%', background: '#fff' }}
                          placeholder="Select template..."
                          value={row.email_template}
                          onChange={(e) => updateRow(row.id, 'email_template', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="field-input"
                          style={{ width: '100%', background: '#fff' }}
                          value={row.send_after_days}
                          onChange={(e) => updateRow(row.id, 'send_after_days', e.target.value)}
                        />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="action-icon delete-btn"
                          onClick={() => deleteRow(row.id)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <button className="add-row-btn" onClick={addRow}>
              <Plus size={16} /> Add Stage
            </button>
          </div>

          <div className="form-section">
            <div className="section-label"><Info size={18} color="#4361ee" /> Description</div>
            <textarea
              className="field-input"
              style={{ width: '100%', minHeight: '120px', resize: 'vertical' }}
              placeholder="Notes about this campaign..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={() => navigate(-1)}>Cancel</button>
          <button className="btn-save" onClick={handleSave} disabled={loading}>
            {loading ? "Creating..." : <><Save size={18} /> Create Campaign</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CampaignModal;
