import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from "../../config";

const NewCampaign = () => {
  const navigate = useNavigate();
  
  // --- State Management ---
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  
  // State for the dynamic table
  const [schedules, setSchedules] = useState([]);

  // --- Functions ---

  // Add a new empty row to the schedule table
  const addRow = () => {
    const newRow = {
      id: Date.now(), // unique ID for React keys
      email_template: '',
      send_after_days: ''
    };
    setSchedules([...schedules, newRow]);
  };

  // Update a specific field in a specific row
  const updateRow = (id, field, value) => {
    const updatedSchedules = schedules.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    );
    setSchedules(updatedSchedules);
  };

  // Delete a row
  const deleteRow = (id) => {
    setSchedules(schedules.filter(row => row.id !== id));
  };

  // Submit the form to the backend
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
        schedules: schedules // Sending the dynamic table data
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
        alert("Campaign saved successfully!");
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

  // --- Styles (Same as requested UI) ---
  const cardStyle = {
    backgroundColor: '#fff',
    border: '1px solid #ebeff2',
    borderRadius: '4px',
    marginBottom: '15px',
    width: '100%',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  };

  const sectionHeaderStyle = {
    padding: '10px 15px',
    fontSize: '14px',
    fontWeight: '700',
    color: '#36414c',
    borderBottom: '1px solid #f0f0f0',
  };

  const inputStyle = {
    padding: '8px 12px', 
    border: '1px solid #d1d8dd', 
    borderRadius: '4px', 
    backgroundColor: '#f4f5f6',
    outline: 'none',
    fontSize: '13px'
  };

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', width: '100%', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
     
    

      {/* 3. Title Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>☰</button>
          <h2 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>New Campaign</h2>
          <span style={{ backgroundColor: '#fff7ed', color: '#c2410c', fontSize: '11px', padding: '1px 8px', borderRadius: '10px', border: '1px solid #fed7aa' }}>Not Saved</span>
        </div>
        <button 
          onClick={handleSave}
          disabled={loading}
          style={{ backgroundColor: '#171717', color: '#fff', border: 'none', padding: '6px 20px', borderRadius: '4px', fontWeight: '600', cursor: 'pointer' }}
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>

      {/* 4. Main Content */}
      <div style={{ padding: '0 20px 40px 20px', width: '100%', boxSizing: 'border-box' }}>
        
        {/* Campaign Name */}
        <div style={cardStyle}>
          <div style={sectionHeaderStyle}>Campaign</div>
          <div style={{ padding: '20px' }}>
            <label style={{ fontSize: '12px', color: '#8d99a6', display: 'block', marginBottom: '6px' }}>Campaign Name <span style={{ color: '#e04f4f' }}>*</span></label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ ...inputStyle, width: '350px' }}
            />
          </div>
        </div>

        {/* Campaign Schedules Table */}
        <div style={cardStyle}>
          <div style={sectionHeaderStyle}>Campaign Schedules</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #ebeff2', textAlign: 'left' }}>
                <th style={tHeaderStyle}>No.</th>
                <th style={tHeaderStyle}>Email Template <span style={{ color: '#e04f4f' }}>*</span></th>
                <th style={tHeaderStyle}>Send After (days) <span style={{ color: '#e04f4f' }}>*</span></th>
                <th style={{ ...tHeaderStyle, textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {schedules.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '60px 0', textAlign: 'center', color: '#8d99a6' }}>
                    <div style={{ fontSize: '40px' }}>📋</div>
                    <div style={{ fontSize: '13px' }}>No Data</div>
                  </td>
                </tr>
              ) : (
                schedules.map((row, index) => (
                  <tr key={row.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '10px 15px', fontSize: '13px' }}>{index + 1}</td>
                    <td style={{ padding: '5px 15px' }}>
                      <input 
                        type="text" 
                        placeholder="Template Name"
                        value={row.email_template}
                        onChange={(e) => updateRow(row.id, 'email_template', e.target.value)}
                        style={{ ...inputStyle, width: '90%', backgroundColor: '#fff' }}
                      />
                    </td>
                    <td style={{ padding: '5px 15px' }}>
                      <input 
                        type="number" 
                        value={row.send_after_days}
                        onChange={(e) => updateRow(row.id, 'send_after_days', e.target.value)}
                        style={{ ...inputStyle, width: '80px', backgroundColor: '#fff' }}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button onClick={() => deleteRow(row.id)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <div style={{ padding: '12px 15px', borderTop: '1px solid #ebeff2' }}>
            <button 
              onClick={addRow}
              style={{ padding: '5px 12px', border: '1px solid #d1d8dd', background: '#fff', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' }}
            >
              Add Row
            </button>
          </div>
        </div>

        {/* Description */}
        <div style={cardStyle}>
          <div style={sectionHeaderStyle}>Description</div>
          <textarea 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: '100%', minHeight: '200px', border: 'none', padding: '15px', outline: 'none', resize: 'vertical' }}
            placeholder="Enter campaign description..."
          />
        </div>
      </div>
    </div>
  );
};

const tHeaderStyle = { padding: '10px 15px', fontSize: '12px', color: '#8d99a6', fontWeight: '500', borderRight: '1px solid #ebeff2' };

export default NewCampaign;