import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from "../../config";

const CampaignList = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCampaigns = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCampaigns(data);
      }
    } catch (error) {
      console.error("Error fetching campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation(); 
    if (window.confirm("Are you sure you want to delete this campaign?")) {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/api/campaigns/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          setCampaigns(campaigns.filter(c => c.id !== id));
        }
      } catch (error) {
        console.error("Error deleting campaign:", error);
      }
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1a1f2e' }}>Campaigns</h2>
        <button 
          onClick={() => navigate('/campaigns/new')}
          style={{ 
            padding: '10px 20px', 
            background: '#1a1f2e', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '8px', 
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          + Add Campaign
        </button>
      </div>

      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e9ecef', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f8f9fa' }}>
            <tr>
              <th style={{ padding: '16px', borderBottom: '1px solid #e9ecef', color: '#868e96', fontSize: '13px' }}>ID</th>
              <th style={{ padding: '16px', borderBottom: '1px solid #e9ecef', color: '#868e96', fontSize: '13px' }}>Campaign Name</th>
              <th style={{ padding: '16px', borderBottom: '1px solid #e9ecef', color: '#868e96', fontSize: '13px' }}>Status</th>
              <th style={{ padding: '16px', borderBottom: '1px solid #e9ecef', color: '#868e96', fontSize: '13px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center' }}>Loading...</td></tr>
            ) : campaigns.length === 0 ? (
              <tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center' }}>No campaigns found.</td></tr>
            ) : (
              campaigns.map((item, index) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
                  <td style={{ padding: '16px', color: '#495057' }}>#{index + 1}</td>
                  
                  <td 
                    onClick={() => navigate(`/campaigns/${item.id}`)}
                    style={{ 
                      padding: '16px', 
                      color: '#4263eb', 
                      fontWeight: '600', 
                      cursor: 'pointer' 
                    }}
                    onMouseEnter={(e) => (e.target.style.textDecoration = 'underline')}
                    onMouseLeave={(e) => (e.target.style.textDecoration = 'none')}
                  >
                    {item.campaign_name}
                  </td>

                  <td style={{ padding: '16px' }}>
                    <span style={{ 
                      padding: '4px 10px', 
                      borderRadius: '20px', 
                      fontSize: '12px', 
                      background: '#e7f5ff', 
                      color: '#228be6' 
                    }}>
                      {item.status || 'Active'}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <button 
                      onClick={(e) => handleDelete(e, item.id)}
                      style={{ color: '#fa5252', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CampaignList;