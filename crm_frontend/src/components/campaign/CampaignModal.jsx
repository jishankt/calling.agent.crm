import { getDoctypeAlias } from "../../utils/doctypeAliases";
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

const CampaignModal = ({ isOpen, onClose, onSubmit }) => {
  if (!isOpen) return null;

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

      const response = await fetch(`${API_BASE_URL}/campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const newCampaign = await response.json(); 
        onSubmit(newCampaign); 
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
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        /* Overlay - Full screen modal */
        .campaign-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .campaign-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: campaignSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes campaignSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .campaign-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .campaign-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .campaign-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .campaign-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .campaign-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .campaign-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .campaign-close {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f5f4fb;
          border: 1px solid #e4e2f0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 20px;
          color: #7a788e;
          transition: all 0.15s;
        }

        .campaign-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body */
        .campaign-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .campaign-body::-webkit-scrollbar {
          width: 6px;
        }
        .campaign-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .campaign-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Cards */
        .campaign-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .campaign-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .campaign-card-number {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .campaign-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .campaign-card-body {
          padding: 24px;
        }

        /* Form elements */
        .campaign-field-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .campaign-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .campaign-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .campaign-input,
        .campaign-textarea {
          height: 44px;
          padding: 0 14px;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .campaign-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 100px;
        }

        .campaign-input:focus,
        .campaign-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .campaign-input::placeholder,
        .campaign-textarea::placeholder {
          color: #b5b3c8;
        }

        /* Schedule Table */
        .campaign-table-wrapper {
          overflow-x: auto;
        }

        .campaign-schedule-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0 8px;
        }

        .campaign-schedule-table th {
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          padding: 0 12px 8px;
        }

        .campaign-row td {
          background: #faf9fd;
          padding: 12px;
          border-radius: 10px;
        }

        .campaign-row td:first-child {
          border-radius: 10px 0 0 10px;
        }

        .campaign-row td:last-child {
          border-radius: 0 10px 10px 0;
        }

        .campaign-row-input {
          width: 100%;
          height: 40px;
          padding: 0 12px;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
        }

        .campaign-row-input:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .campaign-delete-btn {
          background: none;
          border: none;
          color: #c0bde0;
          cursor: pointer;
          padding: 8px;
          border-radius: 6px;
          transition: all 0.15s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .campaign-delete-btn:hover {
          color: #e74c3c;
          background: #fdecea;
        }

        /* Add Row Button */
        .campaign-add-btn {
          margin-top: 16px;
          padding: 10px 20px;
          background: #faf9fd;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          color: #0e8a66;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
        }

        .campaign-add-btn:hover {
          background: #f5f4fb;
          border-color: #0e8a66;
        }

        /* Empty State */
        .campaign-empty-state {
          text-align: center;
          padding: 48px;
          color: #9b98b8;
          font-size: 13px;
        }

        /* Footer */
        .campaign-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .campaign-btn {
          height: 44px;
          padding: 0 28px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .campaign-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .campaign-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .campaign-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .campaign-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .campaign-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .campaign-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .campaign-header {
            padding: 0 20px;
          }
          .campaign-body {
            padding: 20px;
          }
          .campaign-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .campaign-btn {
            width: 100%;
            justify-content: center;
          }
          .campaign-schedule-table th,
          .campaign-schedule-table td {
            padding: 8px;
          }
        }
      `}</style>

      <div className="campaign-overlay" onClick={onClose}>
        <div className="campaign-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="campaign-header">
            <div className="campaign-header-left">
              <div className="campaign-header-icon">
                <Mail size={18} />
              </div>
              <h2 className="campaign-title">
                Create New {getDoctypeAlias('Campaign')}
                <span className="campaign-subtitle">— Define outreach stages and schedule</span>
              </h2>
            </div>
            <button className="campaign-close" onClick={onClose}>—</button>
          </div>

          {/* body */}
          <div className="campaign-body">
            {/* Card 1: Basic Information */}
            <div className="campaign-card">
              <div className="campaign-card-header">
                <div className="campaign-card-number">1</div>
                <div className="campaign-card-title">Basic Information</div>
              </div>
              <div className="campaign-card-body">
                <div className="campaign-field-group">
                  <label className="campaign-label campaign-label-required">Campaign Name</label>
                  <input
                    type="text"
                    className="campaign-input"
                    placeholder="e.g., Summer Outreach 2024"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Campaign Schedule */}
            <div className="campaign-card">
              <div className="campaign-card-header">
                <div className="campaign-card-number">2</div>
                <div className="campaign-card-title">Campaign Schedule</div>
              </div>
              <div className="campaign-card-body">
                <div className="campaign-table-wrapper">
                  <table className="campaign-schedule-table">
                    <thead>
                      <tr>
                        <th style={{ width: '50px' }}>No.</th>
                        <th>Email Template</th>
                        <th style={{ width: '160px' }}>Wait (Days)</th>
                        <th style={{ width: '50px' }}>✕</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schedules.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="campaign-empty-state">
                            No stages added. Click "Add Stage" to begin.
                          </td>
                        </tr>
                      ) : (
                        schedules.map((row, index) => (
                          <tr key={row.id} className="campaign-row">
                            <td style={{ fontWeight: '600', color: '#9b98b8' }}>{index + 1}</td>
                            <td>
                              <input
                                type="text"
                                className="campaign-row-input"
                                placeholder="Select template..."
                                value={row.email_template}
                                onChange={(e) => updateRow(row.id, 'email_template', e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                className="campaign-row-input"
                                placeholder="Days"
                                value={row.send_after_days}
                                onChange={(e) => updateRow(row.id, 'send_after_days', e.target.value)}
                              />
                            </td>
                            <td>
                              <button
                                className="campaign-delete-btn"
                                onClick={() => deleteRow(row.id)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <button className="campaign-add-btn" onClick={addRow}>
                  <Plus size={16} /> Add Stage
                </button>
              </div>
            </div>

            {/* Card 3: Description */}
            <div className="campaign-card">
              <div className="campaign-card-header">
                <div className="campaign-card-number">3</div>
                <div className="campaign-card-title">Description</div>
              </div>
              <div className="campaign-card-body">
                <div className="campaign-field-group">
                  <textarea
                    className="campaign-textarea"
                    placeholder="Notes about this campaign..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="campaign-footer">
            <button 
              type="button" 
              className="campaign-btn campaign-btn-secondary" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="campaign-btn campaign-btn-primary" 
              onClick={handleSave} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="campaign-spinner"></div>
                  Creating...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Create Campaign
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CampaignModal;




