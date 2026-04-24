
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
  MoreHorizontal,
  Plus,
  FileText
} from 'lucide-react';
import { API_BASE_URL } from "../../config";

const CampaignDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State for dynamic functionality
  const [campaign, setCampaign] = useState({ campaign_name: 'test', schedules: [], description: '' });
  const [loading, setLoading] = useState(false);

  // Logic: Add Row to Table
  const addRow = () => {
    const newRow = { id: Date.now(), template: '', days: '' };
    setCampaign(prev => ({ ...prev, schedules: [...prev.schedules, newRow] }));
  };

  // Styles based on the image
  const cardStyle = {
    backgroundColor: '#fff',
    border: '1px solid #ebeff2',
    borderRadius: '4px',
    marginBottom: '15px',
  };

  const sectionHeaderStyle = {
    padding: '10px 15px',
    fontSize: '14px',
    fontWeight: '700',
    color: '#36414c',
    borderBottom: '1px solid #f0f0f0'
  };

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#f8f9fa', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* 1. Sidebar - Exactly as per image */}
      <div style={{ width: '180px', backgroundColor: '#fff', borderRight: '1px solid #d1d8dd', padding: '10px 0' }}>
        <SidebarItem icon={<UserPlus size={14}/>} title="Assigned To" />
        <SidebarItem icon={<Paperclip size={14}/>} title="Attachments" />
        <SidebarItem icon={<Tag size={14}/>} title="Tags" />
        <SidebarItem icon={<Share2 size={14}/>} title="Share" />
        
        <div style={{ marginTop: '30px', padding: '0 15px', fontSize: '12px', color: '#8d99a6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px' }}>
             <span>♡ 0</span> · <span>💬 0</span> 
             <span style={{ color: '#36414c', fontWeight: '600', marginLeft: 'auto', cursor: 'pointer' }}>FOLLOW</span>
          </div>
          <p style={{ margin: '4px 0' }}>You last edited this · 3 days ago</p>
          <p style={{ margin: '4px 0' }}>You created this · 3 days ago</p>
        </div>
      </div>

      {/* 2. Main Content Container */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        
        {/* Top Header Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 20px', borderBottom: '1px solid #d1d8dd', backgroundColor: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#8d99a6' }}>
             <button style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>☰</button>
             <span style={{ fontWeight: '700', color: '#171717', marginLeft: '5px' }}>{campaign.campaign_name}</span>
             <span style={{ backgroundColor: '#fff7ed', color: '#c2410c', fontSize: '11px', padding: '1px 8px', borderRadius: '10px', border: '1px solid #fed7aa', marginLeft: '8px' }}>Not Saved</span>
          </div>
          <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
<button 
  style={actionButtonStyle} 
  onClick={() => navigate('/leads')} // Matches your route name "leads"
>
  View Leads
</button>            <button style={actionButtonStyle}><ChevronLeft size={14}/></button>
            <button style={actionButtonStyle}><ChevronRight size={14}/></button>
            <button style={actionButtonStyle}><Printer size={14}/></button>
            <button style={actionButtonStyle}><MoreHorizontal size={14}/></button>
            <button style={{ ...actionButtonStyle, backgroundColor: '#171717', color: '#fff', border: 'none', padding: '0 15px', fontWeight: '600' }}>Save</button>
          </div>
        </div>

        {/* Form Body */}
        <div style={{ padding: '20px 40px' }}>
          
          {/* Campaign Section */}
          <div style={cardStyle}>
            <div style={sectionHeaderStyle}>Campaign</div>
            <div style={{ padding: '15px' }}>
              <label style={{ fontSize: '12px', color: '#8d99a6', display: 'block', marginBottom: '6px' }}>
                Campaign Name <span style={{ color: '#e04f4f' }}>*</span>
              </label>
              <input 
                type="text" 
                value={campaign.campaign_name}
                style={{ width: '400px', maxWidth: '100%', padding: '8px 12px', border: '1px solid #d1d8dd', borderRadius: '4px', backgroundColor: '#f4f5f6', outline: 'none' }}
                readOnly
              />
            </div>
          </div>

          {/* Campaign Schedules Section */}
          <div style={cardStyle}>
            <div style={sectionHeaderStyle}>Campaign Schedules</div>
            <div style={{ padding: '0' }}>
               <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f9fafb', textAlign: 'left', borderBottom: '1px solid #ebeff2' }}>
                      <th style={tableHeaderStyle}><input type="checkbox" /></th>
                      <th style={{...tableHeaderStyle, width: '60px'}}>No.</th>
                      <th style={tableHeaderStyle}>Email Template <span style={{ color: 'red' }}>*</span></th>
                      <th style={tableHeaderStyle}>Send After (days) <span style={{ color: 'red' }}>*</span></th>
                      <th style={{...tableHeaderStyle, textAlign: 'center'}}><MoreHorizontal size={14}/></th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaign.schedules.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ padding: '60px', textAlign: 'center', color: '#8d99a6' }}>
                          <FileText size={40} strokeWidth={1} style={{ marginBottom: '10px', color: '#d1d8dd' }} />
                          <div style={{ fontSize: '13px' }}>No Data</div>
                        </td>
                      </tr>
                    ) : (
                      campaign.schedules.map((row, index) => (
                        <tr key={row.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                          <td style={{ padding: '10px' }}><input type="checkbox" /></td>
                          <td style={{ padding: '10px' }}>{index + 1}</td>
                          <td style={{ padding: '10px' }}><input style={tableInputStyle} defaultValue={row.template} /></td>
                          <td style={{ padding: '10px' }}><input style={tableInputStyle} defaultValue={row.days} /></td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>⚙️</td>
                        </tr>
                      ))
                    )}
                  </tbody>
               </table>
               <div style={{ padding: '10px', borderTop: '1px solid #f0f0f0' }}>
                  <button onClick={addRow} style={addBtnStyle}>Add Row</button>
               </div>
            </div>
          </div>

          {/* Description Section */}
          <div style={cardStyle}>
            <div style={sectionHeaderStyle}>Description</div>
            <textarea 
              style={{ width: '100%', minHeight: '300px', border: 'none', padding: '15px', outline: 'none', resize: 'vertical', fontSize: '14px', color: '#36414c', backgroundColor: '#f9fafb' }}
              placeholder="Enter description here..."
            />
          </div>

        </div>
      </div>
    </div>
  );
};

// Sub-components
const SidebarItem = ({ icon, title }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 15px', fontSize: '13px', color: '#36414c', cursor: 'pointer' }} className="sidebar-hover">
    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
      <span style={{ color: '#8d99a6' }}>{icon}</span> {title}
    </div>
    <Plus size={14} style={{ color: '#d1d8dd' }} />
  </div>
);

// Modular Styles
const actionButtonStyle = {
  padding: '6px 12px',
  backgroundColor: '#fff',
  border: '1px solid #d1d8dd',
  borderRadius: '4px',
  fontSize: '12px',
  cursor: 'pointer',
  color: '#36414c',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

const tableHeaderStyle = {
  padding: '10px 15px',
  fontWeight: '500',
  color: '#8d99a6',
  borderRight: '1px solid #ebeff2',
  fontSize: '12px'
};

const tableInputStyle = {
  width: '100%',
  border: 'none',
  padding: '4px',
  fontSize: '13px',
  outline: 'none',
  backgroundColor: 'transparent'
};

const addBtnStyle = {
  padding: '4px 12px',
  border: '1px solid #d1d8dd',
  background: '#fff',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '12px',
  color: '#36414c',
  fontWeight: '600'
};

export default CampaignDetails;