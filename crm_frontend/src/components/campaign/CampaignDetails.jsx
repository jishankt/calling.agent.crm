import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Paperclip,
  Tag,
  Share2,
  ChevronLeft,
  ChevronRight,
  Printer,
  MoreVertical,
  Plus,
  FileText,
  Clock,
  Layout,
  Mail,
  Heart,
  MessageSquare,
  MoreHorizontal
} from 'lucide-react';
import { API_BASE_URL } from "../../config";

const CampaignDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState({ campaign_name: '', schedules: [], description: '', status: 'Active' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/campaigns/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setCampaign(data);
        }
      } catch (error) {
        console.error("Error fetching campaign:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaign();
  }, [id]);

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "Campaign");
        setCanWrite(perm?.can_write || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);



  const addRow = () => {
    const newRow = { id: Date.now(), email_template: '', send_after_days: '' };
    setCampaign(prev => ({ ...prev, schedules: [...(prev.schedules || []), newRow] }));
  };

  const updateRow = (rowId, field, value) => {
    setCampaign(prev => ({
      ...prev,
      schedules: prev.schedules.map(row => row.id === rowId ? { ...row, [field]: value } : row)
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/campaigns/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(campaign)
      });
      if (response.ok) {
        alert("Campaign updated!");
      }
    } catch (error) {
      console.error("Save Error:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div className="campaign-page">
      <style>{`
        .campaign-page {
          display: flex;
          height: 100vh;
          background: #f8f9fc;
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }
        .sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          z-index: 10;
        }
        .sidebar-header {
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #f1f5f9;
        }
        .campaign-avatar {
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, #4361ee, #4cc9f0);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 10px 25px rgba(67, 97, 238, 0.2);
        }
        .sidebar-menu {
          padding: 24px 0;
          flex: 1;
        }
        .menu-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 24px;
          color: #1e293b;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        .menu-row:hover { background: #f8fafc; color: #4361ee; }
        .row-left { display: flex; align-items: center; gap: 12px; }
        .row-left span { color: #94a3b8; }
        .add-icon { color: #cbd5e1; }
        
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .topbar {
          height: 72px;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          flex-shrink: 0;
        }
        .topbar-left { display: flex; align-items: center; gap: 16px; }
        .campaign-title { font-size: 18px; font-weight: 700; color: #1e293b; }
        .status-badge {
          background: #ecfdf5;
          color: #10b981;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }
        .topbar-right { display: flex; gap: 8px; }
        .icon-btn {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.2s;
        }
        .icon-btn:hover { border-color: #4361ee; color: #4361ee; }
        .save-btn {
          padding: 0 24px;
          background: #4361ee;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
        }
        .scroll-area {
          flex: 1;
          overflow-y: auto;
          padding: 32px 40px;
          background: #f8fafc;
        }
        .detail-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .card-header {
          padding: 20px 24px;
          background: #fcfcfd;
          border-bottom: 1px solid #f1f5f9;
          font-size: 15px;
          font-weight: 700;
          color: #1e293b;
        }
        .card-body { padding: 24px; }
        .field-label { font-size: 12px; font-weight: 600; color: #64748b; margin-bottom: 8px; text-transform: uppercase; }
        .field-input { width: 100%; padding: 12px 16px; border-radius: 12px; border: 1.5px solid #e2e8f0; outline: none; transition: all 0.2s; }
        .field-input:focus { border-color: #4361ee; box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1); }
        .stages-table { width: 100%; border-collapse: collapse; }
        .stages-table th { text-align: left; padding: 12px; font-size: 11px; color: #94a3b8; text-transform: uppercase; border-bottom: 1px solid #f1f5f9; }
        .stages-table td { padding: 16px 12px; border-bottom: 1px solid #f1f5f9; }
        .add-row-btn { margin-top: 16px; background: none; border: 1.5px dashed #cbd5e1; width: 100%; padding: 12px; border-radius: 12px; color: #64748b; font-weight: 600; cursor: pointer; transition: all 0.2s; }
        .add-row-btn:hover { border-color: #4361ee; color: #4361ee; background: #f8fafc; }
      `}</style>

      <div className="sidebar">
        <div className="sidebar-header">
          <div className="campaign-avatar">
            <Layout size={42} strokeWidth={1.5} />
          </div>
        </div>
        <div className="sidebar-menu">
          <div className="menu-row">
            <div className="row-left"><span><UserPlus size={18} /></span> Assigned To</div>
            <Plus size={14} className="add-icon" />
          </div>
          <div className="menu-row">
            <div className="row-left"><span><Paperclip size={18} /></span> Attachments</div>
            <Plus size={14} className="add-icon" />
          </div>
          <div className="menu-row">
            <div className="row-left"><span><Tag size={18} /></span> Tags</div>
            <Plus size={14} className="add-icon" />
          </div>
          <div className="menu-row">
            <div className="row-left"><span><Share2 size={18} /></span> Share</div>
            <Plus size={14} className="add-icon" />
          </div>
          <div style={{ marginTop: 'auto', padding: '24px', borderTop: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', gap: '12px', color: '#94a3b8', fontSize: '13px', marginBottom: '12px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Heart size={14} /> 0</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MessageSquare size={14} /> 0</span>
            </div>
            <button style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #e2e8f0', background: 'white', fontWeight: '700', fontSize: '12px', cursor: 'pointer' }}>FOLLOW</button>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => navigate('/campaigns')}><ChevronLeft size={18} /></button>
            <span className="campaign-title">{campaign.campaign_name}</span>
            <span className="status-badge">{campaign.status || 'Active'}</span>
          </div>
          <div className="topbar-right">
            <button className="icon-btn" title="View Leads" onClick={() => navigate('/leads')}>
              <UserPlus size={18} />
            </button>
            <button className="icon-btn"><Printer size={18} /></button>
            <button className="icon-btn"><MoreVertical size={18} /></button>

            {permissionsLoaded && canWrite && (
              <button className="save-btn" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            )}

          </div>
        </div>

        <div className="scroll-area">
          <div className="detail-card">
            <div className="card-header">General Information</div>
            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div className="field-group">
                  <div className="field-label">Campaign Name</div>
                  <input
                    className="field-input"
                    value={campaign.campaign_name}
                    onChange={e => setCampaign({ ...campaign, campaign_name: e.target.value })}
                    disabled={!canWrite} // ? ADD THIS
                    style={{ background: !canWrite ? '#f8fafc' : 'white' }}
                  />
                </div>
                <div className="field-group">
                  <div className="field-label">Status</div>
                  <select
                    className="field-input"
                    value={campaign.status}
                    onChange={e => setCampaign({ ...campaign, status: e.target.value })}
                    disabled={!canWrite} // ? ADD THIS
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="detail-card">
            <div className="card-header">Campaign Schedules</div>
            <div className="card-body" style={{ padding: '0' }}>
              <table className="stages-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px', paddingLeft: '24px' }}>No.</th>
                    <th>Email Template</th>
                    <th style={{ width: '180px' }}>Wait (Days)</th>
                    <th style={{ width: '60px' }}>✕</th>
                  </tr>
                </thead>
                <tbody>
                  {(!campaign.schedules || campaign.schedules.length === 0) ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                        <Mail size={40} strokeWidth={1} style={{ marginBottom: '12px' }} />
                        <p>No campaign stages defined yet.</p>
                      </td>
                    </tr>
                  ) : (
                    campaign.schedules.map((row, index) => (
                      <tr key={row.id}>
                        <td style={{ paddingLeft: '24px', fontWeight: '600', color: '#94a3b8' }}>{index + 1}</td>
                        <td>
                          <input
                            className="field-input"
                            style={{ border: 'none', background: 'transparent', padding: '0' }}
                            value={row.email_template}
                            onChange={e => updateRow(row.id, 'email_template', e.target.value)}
                            placeholder="Template name..."
                            disabled={!canWrite} // ? ADD THIS
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className="field-input"
                            style={{ border: 'none', background: 'transparent', padding: '0' }}
                            value={row.send_after_days}
                            onChange={e => updateRow(row.id, 'send_after_days', e.target.value)}
                          />
                        </td>
                        <td style={{ textAlign: 'center' }}><button className="icon-btn" style={{ border: 'none' }}><MoreHorizontal size={14} /></button></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              <div style={{ padding: '24px' }}>
                {permissionsLoaded && canWrite && (
                  <button className="add-row-btn" onClick={addRow}>
                    <Plus size={16} /> Add Stage
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="detail-card">
            <div className="card-header">Campaign Description</div>
            <div className="card-body">
              <textarea
                className="field-input"
                style={{ minHeight: '150px', resize: 'vertical' }}
                value={campaign.description}
                onChange={e => setCampaign({ ...campaign, description: e.target.value })}
                placeholder="Describe your campaign goals..."
                disabled={!canWrite} // ? ADD THIS
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetails;





