import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import NewStatePage from "./StateCreatePage";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .states-page {
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: #f4f5f7;
    font-family: 'Inter', sans-serif;
  }

  .topbar {
    height: 60px;
    background: #fff;
    border-bottom: 1px solid #e2e6ea;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
    flex-shrink: 0;
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: #111827;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .create-btn {
    padding: 8px 16px;
    background: #111827;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: background 0.2s;
  }
  .create-btn:hover { background: #1f2937; }

  .content-area {
    flex: 1;
    overflow-y: auto;
    padding: 24px 32px;
  }

  .controls-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    gap: 16px;
  }

  .search-box {
    position: relative;
    width: 300px;
  }

  .search-input {
    width: 100%;
    height: 40px;
    padding: 0 16px 0 40px;
    border: 1.5px solid #e2e6ea;
    border-radius: 8px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s;
  }
  .search-input:focus { border-color: #4263eb; }

  .search-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
  }

  .filter-select {
    height: 40px;
    padding: 0 16px;
    border: 1.5px solid #e2e6ea;
    border-radius: 8px;
    font-size: 14px;
    outline: none;
    background: white;
    cursor: pointer;
  }

  .table-container {
    background: white;
    border: 1px solid #e2e6ea;
    border-radius: 12px;
    overflow: hidden;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  th {
    padding: 16px 24px;
    font-size: 13px;
    font-weight: 600;
    color: #6b7280;
    border-bottom: 1px solid #e2e6ea;
    background: #f9fafb;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  td {
    padding: 16px 24px;
    font-size: 14px;
    color: #111827;
    border-bottom: 1px solid #f1f3f5;
  }

  tr:last-child td { border-bottom: none; }
  tr:hover td { background: #f9fafb; }

  .action-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #6b7280;
    padding: 6px;
    border-radius: 6px;
    transition: all 0.2s;
  }
  .action-btn:hover { background: #e9ecef; color: #111827; }
  .action-btn.delete:hover { background: #fee2e2; color: #dc2626; }

  .pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 24px;
    border-top: 1px solid #e2e6ea;
    background: white;
  }

  .page-info {
    font-size: 14px;
    color: #6b7280;
  }

  .page-controls {
    display: flex;
    gap: 8px;
  }

  .page-btn {
    padding: 6px 12px;
    border: 1px solid #e2e6ea;
    background: white;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    color: #374151;
  }
  .page-btn:hover:not(:disabled) { background: #f9fafb; }
  .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export default function StatesList() {
  const navigate = useNavigate();
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("All");

const [isEditing, setIsEditing] = useState(false);
const [editData, setEditData] = useState(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchCountries();
    fetchAllStates();
  }, []);

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setCountries(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch countries", err);
    }
  };

  const fetchAllStates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');

      
      const allStates = [];
      const countriesRes = await fetch(`${API_BASE_URL}/api/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (countriesRes.ok) {
        const countriesList = await countriesRes.json();
        
        for (const country of countriesList) {
          const statesRes = await fetch(`${API_BASE_URL}/api/states?country=${encodeURIComponent(country.country_name)}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (statesRes.ok) {
            const data = await statesRes.json();

            const mappedData = data.map(s => ({ ...s, country_name: country.country_name }));
            allStates.push(...mappedData);
          }
        }
      }
      setStates(allStates);
    } catch (err) {
      console.error("Failed to fetch states", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this state?")) return;
    
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/states/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        fetchAllStates(); 
      } else {
        alert("Failed to delete state");
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };


  const filteredStates = states.filter(state => {
    const matchesSearch = 
      (state.state_name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (state.country_name?.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesCountry = selectedCountry === "All" || state.country_name === selectedCountry;

    return matchesSearch && matchesCountry;
  });

  const totalPages = Math.ceil(filteredStates.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredStates.slice(startIndex, startIndex + itemsPerPage);

  return (
    <>
      <style>{css}</style>
      <div className="states-page">
        
        {/* Topbar */}
        <div className="topbar">
          <div className="topbar-left">
            <h1 className="page-title">States</h1>
          </div>
          <div className="topbar-right">
          <button className="create-btn" onClick={() => {
  setIsEditing(false);
  setEditData(null);
  setShowCreateModal(true);
}}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add State
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="content-area">
          <div className="controls-bar">
            <div className="search-box">
              <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search states or countries..." 
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
            </div>
            <select 
              className="filter-select"
              value={selectedCountry}
              onChange={(e) => { setSelectedCountry(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Countries</option>
              {countries.map(c => (
                <option key={c.id} value={c.country_name}>{c.country_name}</option>
              ))}
            </select>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>State Name</th>
                  <th>Country</th>
                  <th style={{ width: "100px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
             <tbody>
                {loading ? (
                  <tr><td colSpan="3" style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>Loading states...</td></tr>
                ) : currentItems.length === 0 ? (
                  <tr><td colSpan="3" style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>No states found</td></tr>
                ) : (
                  currentItems.map((state) => (
                    <tr key={state.id} className="state-row">
                      <td 
                        style={{ 
                          fontWeight: 600, 
                          color: "#4263eb", 
                          cursor: "pointer",
                          transition: "color 0.2s"
                        }} 
                        onClick={() => navigate(`/states/${state.id}`)}
                        onMouseEnter={(e) => e.target.style.textDecoration = "underline"}
                        onMouseLeave={(e) => e.target.style.textDecoration = "none"}
                        title="View Details"
                      >
                        {state.state_name}
                      </td>
                      {/* 👆 ---------------------- 👆 */}
                      
                      <td>
                        <span style={{ 
                          background: "#f3f4f6", padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: 500, color: "#4b5563" 
                        }}>
                          {state.country_name}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>

<button 
  className="action-btn" 
  title="Edit"
  onClick={() => {
    setEditData(state);     
    setIsEditing(true);    
    setShowCreateModal(true); 
  }}
>
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
</button>
                        {/* Delete Button */}
                        <button className="action-btn delete" title="Delete" onClick={() => handleDelete(state.id)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {!loading && filteredStates.length > 0 && (
              <div className="pagination">
                <div className="page-info">
                  Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredStates.length)} of {filteredStates.length} entries
                </div>
                <div className="page-controls">
                  <button 
                    className="page-btn" 
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                  >
                    Previous
                  </button>
                  <button 
                    className="page-btn" 
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

{showCreateModal && (
  <NewStatePage 
    isEditing={isEditing}    
    initialData={editData}  
    onSuccess={() => {
      setShowCreateModal(false);
      setIsEditing(false);
      setEditData(null);
      fetchAllStates();
    }}
    onCancel={() => {
      setShowCreateModal(false);
      setIsEditing(false);
      setEditData(null);
    }}
  />
)}
    </>
  );
}