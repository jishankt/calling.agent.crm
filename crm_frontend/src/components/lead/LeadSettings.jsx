import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, User, MapPin } from 'lucide-react';
import { API_BASE_URL } from "../../config";

function SearchableDropdown({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  onAdvancedSearch,
  loading = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = (options || []).filter(opt => {
    if (!opt || opt === undefined) return false;
    return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
  });

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <div className="searchable-wrapper" ref={dropdownRef} style={{ flex: 1, position: 'relative' }}>
        <input
          ref={inputRef}
          type="text"
          className="searchable-input"
          style={{ width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '14px' }}
          value={isOpen ? searchTerm : value || ""}
          onClick={() => !loading && setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          placeholder={loading ? `Loading ${entityName}...` : placeholder}
          disabled={loading}
        />
        {isOpen && !loading && (
          <div className="dropdown-list" style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid #d1d5db', borderRadius: '4px', zIndex: 10, maxHeight: '200px', overflowY: 'auto', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
            {filteredOptions.length > 0 ? (
              filteredOptions.slice(0, 20).map(opt => (
                <div
                  key={opt}
                  className="dropdown-item"
                  style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f3f4f6' }}
                  onMouseDown={() => {
                    onChange(opt);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                >
                  {opt}
                </div>
              ))
            ) : (
              <div className="dropdown-item" style={{ padding: '8px 12px', color: "#868e96", fontStyle: "italic" }}>
                No results found
              </div>
            )}
            {onCreateNew && (
              <>
                <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
                <div
                  className="dropdown-item"
                  style={{ padding: '8px 12px', color: "#099268", fontWeight: 600, cursor: 'pointer' }}
                  onMouseDown={() => {
                    onCreateNew();
                    setIsOpen(false);
                  }}
                >
                  + Create New {entityName}
                </div>
              </>
            )}
            {onAdvancedSearch && (
              <div
                className="dropdown-item"
                style={{ padding: '8px 12px', color: "#099268", fontWeight: 600, cursor: 'pointer' }}
                onMouseDown={() => {
                  onAdvancedSearch();
                  setIsOpen(false);
                }}
              >
                🔎 Advanced Search
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const LeadSettings = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    userIds: [],
    country: '',
    territory: ''
  });

  const [users, setUsers] = useState([]);
  const [countries, setCountries] = useState([]);
  const [territories, setTerritories] = useState([]);
  const [mappings, setMappings] = useState([]);

  useEffect(() => {
    fetchUsers();
    fetchCountries();
    fetchTerritories();
    fetchMappings();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (e) { console.error(e); }
  };

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCountries(data.map(c => c.country_name));
      }
    } catch (e) { console.error(e); }
  };

  const fetchTerritories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/territories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setTerritories(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchMappings = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/user-area-mapping`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setMappings(await res.json());
      }
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this mapping?")) return;
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/user-area-mapping/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Mapping deleted successfully!");
        fetchMappings();
      } else {
        alert("Failed to delete mapping.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred while deleting.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleUserToggle = (userId, checked) => {
    setFormData(prev => {
      const newUserIds = checked 
        ? [...prev.userIds, userId] 
        : prev.userIds.filter(id => id !== userId);
      return { ...prev, userIds: newUserIds };
    });
  };

  const handleSave = async () => {
    if (formData.userIds.length === 0 || !formData.country || !formData.territory) {
      alert("Please select at least one user, a country, and a territory.");
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        user_ids: formData.userIds,
        country: formData.country,
        territory: formData.territory
      };
      const res = await fetch(`${API_BASE_URL}/user-area-mapping`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        alert(data.message || "User Territory Mapping saved successfully!");
        setFormData({ userIds: [], country: '', territory: '' }); // Reset form
        fetchMappings();
      } else {
        alert("Failed to save mapping. Please try again.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred while saving.");
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .ls-wrapper {
          font-family: 'Inter', sans-serif;
          background: linear-gradient(135deg, #f6f8fb 0%, #eef1f6 100%);
          min-height: 100vh;
          padding: 40px 60px;
          color: #111827;
        }

        .ls-header {
          margin-bottom: 32px;
        }

        .ls-header h1 {
          font-size: 32px;
          font-weight: 800;
          background: linear-gradient(90deg, #1f2937 0%, #4b5563 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 6px;
          letter-spacing: -0.5px;
        }

        .ls-header p {
          font-size: 15px;
          color: #6B7280;
          margin-bottom: 0;
          font-weight: 400;
        }

        .ls-top-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
        }

        .ls-back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: white;
          border: 1px solid #E5E7EB;
          border-radius: 8px;
          color: #4B5563;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          padding: 10px 16px;
          transition: all 0.2s ease;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }

        .ls-back-btn:hover {
          color: #111827;
          border-color: #D1D5DB;
          background: #F9FAFB;
          box-shadow: 0 4px 6px rgba(0,0,0,0.04);
        }

        .ls-save-btn {
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
          color: white;
          border: none;
          padding: 10px 24px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(4, 120, 87, 0.2);
        }

        .ls-save-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(4, 120, 87, 0.3);
          background: linear-gradient(135deg, #047857 0%, #065F46 100%);
        }

        .ls-save-btn:active {
          transform: translateY(1px);
          box-shadow: 0 2px 8px rgba(4, 120, 87, 0.2);
        }

        .ls-card {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.6);
          border-radius: 16px;
          padding: 32px;
          margin-bottom: 32px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02);
        }

        .ls-card-header {
          margin-bottom: 24px;
          border-bottom: 1px solid #F3F4F6;
          padding-bottom: 16px;
        }

        .ls-card-header h2 {
          font-size: 18px;
          font-weight: 700;
          color: #1F2937;
          margin-bottom: 6px;
          letter-spacing: -0.3px;
        }

        .ls-card-header p {
          font-size: 14px;
          color: #6B7280;
        }

        .ls-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
          margin-bottom: 24px;
        }

        .ls-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .ls-field-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .ls-label {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
        }

        .ls-label.required::after {
          content: " *";
          color: #EF4444;
          margin-left: 2px;
        }
        
        .ls-new-btn {
            background: none;
            border: none;
            color: #10B981;
            font-size: 12px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 2px;
            cursor: pointer;
        }
        
        .ls-new-btn:hover {
            color: #059669;
        }

        .ls-input, .ls-select {
          padding: 12px 16px;
          border: 1px solid #E5E7EB;
          border-radius: 8px;
          font-size: 14px;
          color: #1F2937;
          background-color: #F9FAFB;
          outline: none;
          transition: all 0.2s ease;
          font-family: inherit;
          box-shadow: inset 0 1px 2px rgba(0,0,0,0.01);
        }
        
        .ls-input::placeholder {
            color: #9CA3AF;
        }

        .ls-input:hover, .ls-select:hover {
          background-color: #fff;
          border-color: #D1D5DB;
        }

        .ls-input:focus, .ls-select:focus {
          background-color: #fff;
          border-color: #10B981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15);
        }

        .ls-user-option {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          cursor: pointer;
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.2s ease;
          margin-bottom: 2px;
        }

        .ls-user-option:hover {
          background-color: #F3F4F6;
          transform: translateX(4px);
        }
        
        .ls-user-option input[type="checkbox"] {
          accent-color: #10B981;
          width: 18px;
          height: 18px;
          cursor: pointer;
        }

        .ls-textarea {
          padding: 10px 14px;
          border: 1px solid #D1D5DB;
          border-radius: 6px;
          font-size: 14px;
          color: #111827;
          min-height: 80px;
          resize: vertical;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          font-family: inherit;
        }

        .ls-textarea:focus {
          border-color: #047857;
          box-shadow: 0 0 0 3px rgba(4, 120, 87, 0.1);
        }

        .ls-helper-text {
          font-size: 12px;
          color: #6B7280;
          margin-top: 4px;
        }

        /* Toggle Switch */
        .ls-toggle-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 10px;
        }

        .ls-toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
        }

        .ls-toggle input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .ls-slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: #ccc;
          transition: .4s;
          border-radius: 24px;
        }

        .ls-slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: .4s;
          border-radius: 50%;
        }

        input:checked + .ls-slider {
          background-color: #047857;
        }

        input:focus + .ls-slider {
          box-shadow: 0 0 1px #047857;
        }

        input:checked + .ls-slider:before {
          transform: translateX(20px);
        }

        .ls-bottom-action {
          display: flex;
          justify-content: flex-end;
          margin-top: 20px;
        }

        /* Modern Scrollbar for the users list */
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #F3F4F6;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #D1D5DB;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #9CA3AF;
        }

        /* Mappings Table Styles */
        .ls-table-container {
          overflow-x: auto;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        }

        .ls-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 14px;
        }

        .ls-table th {
          padding: 16px;
          font-weight: 600;
          color: #4B5563;
          background-color: #F9FAFB;
          border-bottom: 1px solid #E5E7EB;
          text-transform: uppercase;
          font-size: 12px;
          letter-spacing: 0.5px;
        }

        .ls-table td {
          padding: 16px;
          border-bottom: 1px solid #F3F4F6;
          color: #1F2937;
          vertical-align: middle;
        }

        .ls-table tr:last-child td {
          border-bottom: none;
        }

        .ls-table tbody tr {
          transition: background-color 0.2s ease;
        }

        .ls-table tbody tr:hover {
          background-color: #F9FAFB;
        }

        .btn-delete {
          background: #FEF2F2;
          border: 1px solid #FEE2E2;
          color: #DC2626;
          cursor: pointer;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .btn-delete:hover {
          background: #FEE2E2;
          border-color: #FCA5A5;
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(220, 38, 38, 0.1);
        }
      `}</style>

      <div className="ls-wrapper">
        <div className="ls-header">
          <h1>User Territory Mapping</h1>
          <p>Define which user is assigned to which country and territory.</p>
        </div>

        <div className="ls-top-actions">
          <button className="ls-back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} /> Back
          </button>
          <button className="ls-save-btn" onClick={handleSave}>
            Save Mapping
          </button>
        </div>

        <div className="ls-card" style={{ position: 'relative', zIndex: 50 }}>
          <div className="ls-card-header">
            <h2>Assignment Details</h2>
            <p>Select the user and their assigned locations.</p>
          </div>
          
          <div className="ls-row" style={{ alignItems: 'flex-start' }}>
            <div className="ls-field">
              <label className="ls-label required">Users ({formData.userIds.length} selected)</label>
              <div className="custom-scrollbar" style={{ border: '1px solid #E5E7EB', borderRadius: '10px', maxHeight: '220px', overflowY: 'auto', padding: '10px', background: '#F9FAFB', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)' }}>
                {users.length === 0 ? (
                  <div style={{ padding: '8px', fontSize: '13px', color: '#6B7280' }}>Loading users...</div>
                ) : (
                  users.map(u => (
                    <label key={u.id} className="ls-user-option">
                      <input 
                         type="checkbox" 
                         checked={formData.userIds.includes(u.id)}
                         onChange={(e) => handleUserToggle(u.id, e.target.checked)}
                         style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <span>{u.username} <span style={{ color: '#6B7280', fontSize: '12px' }}>({u.email})</span></span>
                    </label>
                  ))
                )}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="ls-field">
                <label className="ls-label required">Country</label>
                <select 
                  name="country" 
                  className="ls-select" 
                  value={formData.country} 
                  onChange={handleChange}
                >
                  <option value="">Select a country...</option>
                  {countries.map((c, idx) => (
                    <option key={idx} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="ls-field">
                <label className="ls-label required">Territory</label>
                <SearchableDropdown
                  options={(formData.country ? territories.filter(t => t.country === formData.country) : territories).map(t => t.territory_name)}
                  value={formData.territory}
                  onChange={(val) => setFormData(prev => ({ ...prev, territory: val }))}
                  placeholder="Select a territory..."
                  entityName="Territory"
                  onCreateNew={() => navigate('/territories/new', { state: { returnTo: '/lead-settings' } })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Existing Mappings Table */}
        <div className="ls-card" style={{ marginTop: '24px' }}>
          <div className="ls-card-header">
            <h2>Existing Mappings</h2>
            <p>View and manage the currently assigned territories for users.</p>
          </div>
          
          <div className="ls-table-container">
            <table className="ls-table">
              <thead>
                <tr>
                  <th>User Email</th>
                  <th>Country</th>
                  <th>Territory</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mappings.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ padding: '32px', textAlign: 'center', color: '#6B7280', fontSize: '14px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={24} color="#9CA3AF" />
                        No mappings found. Create one above.
                      </div>
                    </td>
                  </tr>
                ) : (
                  mappings.map(m => {
                    const mappedUser = users.find(u => u.id === m.user_id);
                    return (
                      <tr key={m.id}>
                        <td style={{ fontWeight: '500' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#E0E7FF', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>
                              {mappedUser ? mappedUser.email.charAt(0).toUpperCase() : 'U'}
                            </div>
                            {mappedUser ? mappedUser.email : `User ID: ${m.user_id}`}
                          </div>
                        </td>
                        <td>
                          <span style={{ background: '#F3F4F6', padding: '4px 10px', borderRadius: '20px', fontSize: '13px', fontWeight: '500', border: '1px solid #E5E7EB' }}>
                            {m.country}
                          </span>
                        </td>
                        <td>
                          <span style={{ background: '#ECFDF5', color: '#065F46', padding: '4px 10px', borderRadius: '20px', fontSize: '13px', fontWeight: '500', border: '1px solid #D1FAE5' }}>
                            {m.territory}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button 
                            className="btn-delete"
                            onClick={() => handleDelete(m.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>


        {/* <div className="ls-bottom-action">
          <button className="ls-save-btn" onClick={handleSave}>
             Save Mapping
          </button>
        </div> */}
      </div>
    </>
  );
};

export default LeadSettings;