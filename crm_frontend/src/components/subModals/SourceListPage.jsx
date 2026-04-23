

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const listCss = `
  .sl-page {
    padding: 24px 32px;
    font-family: 'Inter', sans-serif;
    background: #f8f9fa;
    min-height: 100vh;
  }

  .sl-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
  }

  .sl-title-section h1 {
    font-size: 24px;
    font-weight: 700;
    color: #1a1830;
    margin: 0;
  }

  .sl-title-section p {
    color: #64748b;
    margin: 4px 0 0 0;
    font-size: 14px;
  }

  .sl-btn-add {
    background: #6355dc;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: background 0.2s;
  }

  .sl-btn-add:hover { background: #4f3fc0; }

  .sl-card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }

  .sl-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  .sl-table th {
    background: #f8fafc;
    padding: 14px 20px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    color: #64748b;
    border-bottom: 1px solid #e2e8f0;
  }

  .sl-table td {
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
    color: #334155;
    font-size: 14px;
  }

  .sl-table tr:hover { background: #fdfdfd; }

  .status-pill {
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
  }

  .status-active { background: #ecfdf5; color: #059669; }
  .status-inactive { background: #fef2f2; color: #dc2626; }

  .action-btn {
    background: none;
    border: none;
    padding: 6px;
    cursor: pointer;
    color: #94a3b8;
    border-radius: 4px;
  }

  .action-btn:hover { color: #6355dc; background: #f1f5f9; }
  .delete-btn:hover { color: #dc2626; background: #fef2f2; }

  .empty-state {
    padding: 60px;
    text-align: center;
    color: #94a3b8;
  }
`;

export default function SourceListPage() {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchSources = async () => {
  try {
    setLoading(true);
    const token = localStorage.getItem("access_token");
    const res = await axios.get(`${API_BASE_URL}/api/sources`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log("Full API Response:", res.data);
    // നേരിട്ട് അറേ സെറ്റ് ചെയ്യുന്നു
    setSources(res.data); 
  } catch (err) {
    setError("Failed to load sources.");
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchSources();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this source?")) return;
    try {
      const token = localStorage.getItem("access_token");
      await axios.delete(`${API_BASE_URL}/api/sources/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSources(sources.filter(s => s.id !== id));
    } catch (err) {
      alert("Error deleting source");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="sl-page">
        <div className="sl-header">
          <div className="sl-title-section">
            <h1>Lead Sources</h1>
            <p>Manage where your leads are coming from</p>
          </div>
          <button className="sl-btn-add" onClick={() => navigate('/sources/new')}>
            <span>+</span> Add Source
          </button>
        </div>

        {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}

        <div className="sl-card">
          {loading ? (
            <div className="empty-state">Loading sources...</div>
          ) : sources.length === 0 ? (
            <div className="empty-state">No sources found. Click "Add Source" to create one.</div>
          ) : (
            <table className="sl-table">
              <thead>
                <tr>
                  <th>Source Name</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
 {sources.map((item, index) => (
  <tr key={index}>
    <td 
      style={{ 
        fontWeight: '600', 
        color: '#6355dc', 
        cursor: 'pointer' 
      }}
      onClick={() => navigate(`/sources/${encodeURIComponent(item)}`)}
    >
      {item}
    </td>
    
    <td style={{ color: '#64748b' }}>—</td> 
    <td>
      <span className="status-pill status-active">Active</span>
    </td>
    <td style={{ textAlign: 'right' }}>
      <button 
        className="action-btn delete-btn" 
        onClick={(e) => {
          e.stopPropagation(); 
          handleDelete(item);
        }}
      >
        🗑️
      </button>
    </td>
  </tr>
))}
</tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}