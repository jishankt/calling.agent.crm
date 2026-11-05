import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, User, MapPin, ChevronDown, ChevronUp, X, Search } from 'lucide-react';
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
                  + Create {getDoctypeAlias('New')} {entityName}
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
                🔍 Advanced Search
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MultiSelectDropdown({
  options = [],
  selectedValues = [],
  onChange,
  placeholder,
  renderOption = (opt) => opt,
  getOptionValue = (opt) => opt,
  getOptionLabel = (opt) => opt
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const availableOptions = options.filter(opt => !selectedValues.includes(getOptionValue(opt)));
  const filteredOptions = availableOptions.filter(opt => {
    const label = getOptionLabel(opt);
    if (label == null) return false;
    return label.toString().toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleSelect = (opt) => {
    onChange([...selectedValues, getOptionValue(opt)]);
    setSearchTerm("");
  };

  const handleRemove = (val) => {
    onChange(selectedValues.filter(v => v !== val));
  };

  return (
    <div className="multi-select-wrapper" ref={dropdownRef} style={{ position: 'relative', width: '100%', border: '1px solid #d1d5db', borderRadius: '6px', minHeight: '42px', padding: '4px', background: '#fff', cursor: 'text' }} onClick={() => setIsOpen(true)}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
        {selectedValues.map((val, idx) => {
          const opt = options.find(o => getOptionValue(o) === val);
          const label = opt ? getOptionLabel(opt) : val;
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', background: '#E6FCF5', color: '#099268', padding: '4px 10px', borderRadius: '16px', fontSize: '13px', fontWeight: 500, border: '1px solid #C3FAE8' }}>
              <span>{label}</span>
              <X size={14} style={{ marginLeft: '6px', cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); handleRemove(val); }} />
            </div>
          );
        })}
        <input
          type="text"
          style={{ flex: 1, minWidth: '120px', border: 'none', outline: 'none', padding: '6px', fontSize: '14px', background: 'transparent' }}
          placeholder={selectedValues.length === 0 ? placeholder : ""}
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setIsOpen(true); }}
        />
      </div>
      {isOpen && (
        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid #E5E7EB', borderRadius: '8px', zIndex: 10, marginTop: '4px', maxHeight: '220px', overflowY: 'auto', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
          {filteredOptions.length > 0 ? (
            filteredOptions.slice(0, 30).map((opt, idx) => (
              <div
                key={idx}
                style={{ padding: '10px 12px', cursor: 'pointer', borderBottom: '1px solid #F3F4F6', fontSize: '14px' }}
                onMouseDown={(e) => { e.preventDefault(); handleSelect(opt); }}
              >
                {renderOption(opt)}
              </div>
            ))
          ) : (
            <div style={{ padding: '10px 12px', color: "#9CA3AF", fontSize: '13px' }}>
              {searchTerm ? "No matches found" : "All options selected"}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const REGION_COUNTRIES = {
  'Middle East': ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Oman', 'Bahrain', 'Kuwait', 'Jordan', 'Lebanon', 'Israel', 'Palestine', 'Yemen', 'Iraq', 'Syria', 'Iran', 'Turkey', 'Cyprus'],
  'Asia': ['India', 'China', 'Japan', 'South Koready', 'North Koready', 'Indonesia', 'Malaysia', 'Singapore', 'Thailand', 'Vietnam', 'Philippines', 'Pakistan', 'Bangladesh', 'Sri Lanka', 'Afghanistan', 'Nepal', 'Bhutan', 'Maldives', 'Myanmar', 'Cambodia', 'Laos', 'Brunei', 'Mongolia', 'Taiwan', 'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan'],
  'Europe': ['United Kingdom', 'Germany', 'France', 'Italy', 'Spain', 'Netherlands', 'Belgium', 'Switzerland', 'Sweden', 'Norway', 'Denmark', 'Finland', 'Poland', 'Austria', 'Ireland', 'Andorra', 'Russia', 'Ukraine', 'Belarus', 'Romania', 'Bulgaria', 'Greece', 'Portugal', 'Czechia', 'Hungary', 'Serbia', 'Croatia', 'Bosnia and Herzegovina', 'Slovakia', 'Moldova', 'Albania', 'Lithuania', 'Slovenia', 'Latvia', 'Estonia', 'Montenegro', 'Luxembourg', 'Malta', 'Iceland', 'Monaco', 'Liechtenstein', 'San Marino', 'Vatican City', 'Kosovo', 'North Macedonia'],
  'North America': ['United States', 'Canada', 'Mexico', 'Guatemala', 'Cuba', 'Haiti', 'Dominican Republic', 'Honduras', 'Nicaragua', 'El Salvador', 'Costa Rica', 'Panama', 'Jamaica', 'Trinidad and Tobago', 'Bahamas', 'Belize', 'Barbados', 'Saint Lucia', 'Grenada', 'Saint Vincent and the Grenadines', 'Antigua and Barbuda', 'Dominica', 'Saint Kitts and Nevis'],
  'South America': ['Brazil', 'Argentina', 'Colombia', 'Chile', 'Peru', 'Venezuela', 'Ecuador', 'Bolivia', 'Paraguay', 'Uruguay', 'Guyana', 'Suriname'],
  'Africa': ['Nigeria', 'South Africa', 'Egypt', 'Kenya', 'Ethiopia', 'Morocco', 'Ghana', 'Uganda', 'Algeria', 'Sudan', 'Tanzania', 'Angola', 'Mozambique', 'Madagascar', 'Cameroon', 'C—te d\'Ivoire', 'Niger', 'Burkina Faso', 'Mali', 'Malawi', 'Zambia', 'Senegal', 'Chad', 'Somalia', 'Zimbabwe', 'Guinea', 'Rwanda', 'Benin', 'Burundi', 'Tunisia', 'South Sudan', 'Togo', 'Sierra Leone', 'Libya', 'Congo', 'Liberia', 'Central African Republic', 'Mauritania', 'Eritready', 'Namibia', 'Gambia', 'Botswana', 'Gabon', 'Lesotho', 'Guinea-Bissau', 'Equatorial Guinea', 'Mauritius', 'Eswatini', 'Djibouti', 'Comoros', 'Cabody Verde', 'Sao Tome and Principe', 'Seychelles'],
  'Oceania': ['Australia', 'New Zealand', 'Fiji', 'Papua New Guinea', 'Solomon Islands', 'Vanuatu', 'Samoa', 'Kiribati', 'Tonga', 'Micronesia', 'Palau', 'Marshall Islands', 'Tuvalu', 'Nauru']
};

const LeadSettings = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    userIds: [],
    region: '',
    countries: [],
    territories: []
  });

  const [users, setUsers] = useState([]);
  const [countries, setCountries] = useState([]);
  const [territories, setTerritories] = useState([]);
  const [mappings, setMappings] = useState([]);

  const [isCountriesExpanded, setIsCountriesExpanded] = useState(false);
  const [isTerritoriesExpanded, setIsTerritoriesExpanded] = useState(false);
  const [tableSearch, setTableSearch] = useState("");

  // Lead Status Manual Control Setting
  const [allowManualStatusChange, setAllowManualStatusChange] = useState(true);
  const [savingStatusSetting, setSavingStatusSetting] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchCountries();
    fetchTerritories();
    fetchMappings();
    fetchLeadSettings();
  }, []);

  const fetchLeadSettings = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/lead-settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAllowManualStatusChange(data.allow_manual_status_change !== false);
      }
    } catch (e) {
      console.error("Failed to load lead settings:", e);
    }
  };

  const handleToggleManualStatusChange = async (val) => {
    setAllowManualStatusChange(val);
    setSavingStatusSetting(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/lead-settings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ allow_manual_status_change: val })
      });
      if (!res.ok) {
        // Revert on error
        setAllowManualStatusChange(!val);
        alert("Failed to update Lead Status setting.");
      }
    } catch (e) {
      console.error(e);
      setAllowManualStatusChange(!val);
      alert("Error saving Lead Status setting.");
    } finally {
      setSavingStatusSetting(false);
    }
  };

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

  const handleCountryToggle = (country, checked) => {
    setFormData(prev => {
      const newCountries = checked 
        ? [...prev.countries, country] 
        : prev.countries.filter(c => c !== country);
      return { ...prev, countries: newCountries };
    });
  };

  const handleTerritoryToggle = (territory, checked) => {
    setFormData(prev => {
      const newTerritories = checked 
        ? [...prev.territories, territory] 
        : prev.territories.filter(t => t !== territory);
      return { ...prev, territories: newTerritories };
    });
  };

  const handleSave = async () => {
    if (formData.userIds.length === 0 || formData.countries.length === 0 || formData.territories.length === 0) {
      alert("Please select at least one user, at least one country, and at least one territory.");
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        user_ids: formData.userIds,
        region: formData.region,
        countries: formData.countries,
        territories: formData.territories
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
        setFormData({ userIds: [], region: '', countries: [], territories: [] }); // Reset form
        fetchMappings();
      } else {
        alert("Failed to save mapping. Please try again.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred while saving.");
    }
  };

  const displayedCountries = formData.region 
    ? countries.filter(c => (REGION_COUNTRIES[formData.region] || []).includes(c))
    : countries;

  const displayedTerritories = (formData.countries.length > 0 
    ? territories.filter(t => formData.countries.includes(t.country)) 
    : territories).map(t => t.territory_name);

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

        /* Dedicated Toggle Switch (Exact Customer Page Style) */
        .cm-switch-wrapper {
          display: inline-flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          user-select: none;
        }
        .cm-switch-control-wrap {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          user-select: none;
          flex-shrink: 0;
        }
        .cm-switch-state-label {
          font-size: 11px;
          font-weight: 500;
          color: #94a3b8;
          transition: color 0.2s ease, font-weight 0.2s ease;
          cursor: pointer;
          letter-spacing: -0.2px;
        }
        .cm-switch-state-label.is-active {
          color: #1e293b;
          font-weight: 600;
        }
        .cm-switch-btn {
          position: relative;
          display: inline-block;
          cursor: pointer;
          margin: 0;
          padding: 0;
          line-height: 0;
        }
        .cm-switch-input {
          position: absolute;
          opacity: 0;
          width: 0;
          height: 0;
          pointer-events: none;
        }
        .cm-switch-track {
          display: block;
          width: 38px;
          height: 20px;
          background: #e2e8f0;
          border: 1.2px solid #cbd5e1;
          border-radius: 6px;
          position: relative;
          cursor: pointer;
          transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
          box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);
          box-sizing: border-box;
        }
        .cm-switch-input:checked + .cm-switch-track {
          background: #16a34a;
          border-color: #15803d;
          box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
        }
        .cm-switch-icon {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          transition: opacity 0.18s ease, transform 0.18s ease;
        }
        .cm-switch-icon-check {
          left: 4.5px;
          opacity: 0;
          transform: translateY(-50%) scale(0.65);
        }
        .cm-switch-icon-cross {
          right: 4.5px;
          opacity: 1;
          transform: translateY(-50%) scale(1);
        }
        .cm-switch-input:checked + .cm-switch-track .cm-switch-icon-check {
          opacity: 1;
          transform: translateY(-50%) scale(1);
        }
        .cm-switch-input:checked + .cm-switch-track .cm-switch-icon-cross {
          opacity: 0;
          transform: translateY(-50%) scale(0.65);
        }
        .cm-switch-thumb {
          position: absolute;
          top: 1px;
          left: 1.5px;
          width: 16px;
          height: 16px;
          background: #ffffff;
          border-radius: 4.5px;
          box-shadow: 0 1px 2px rgba(0,0,0,0.18), 0 0.5px 1px rgba(0,0,0,0.08);
          transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
        }
        .cm-switch-input:checked + .cm-switch-track .cm-switch-thumb {
          transform: translateX(17.5px);
        }
        .cm-switch-grip {
          display: flex;
          align-items: center;
          gap: 1.5px;
          pointer-events: none;
        }
        .cm-switch-grip span {
          display: block;
          width: 1.2px;
          height: 7.5px;
          background: #cbd5e1;
          border-radius: 1px;
          transition: background 0.2s ease;
        }
        html[data-theme="dark"] .cm-switch-state-label, [data-theme="dark"] .cm-switch-state-label { color: #64748B; }
        html[data-theme="dark"] .cm-switch-state-label.is-active, [data-theme="dark"] .cm-switch-state-label.is-active { color: #F1F5F9; }
        html[data-theme="dark"] .cm-switch-track, [data-theme="dark"] .cm-switch-track { background: #1E293B; border-color: #334155; box-shadow: inset 0 1px 3px rgba(0,0,0,0.3); }
        html[data-theme="dark"] .cm-switch-input:checked + .cm-switch-track, [data-theme="dark"] .cm-switch-input:checked + .cm-switch-track { background: #16a34a; border-color: #22c55e; box-shadow: 0 0 8px rgba(34, 197, 94, 0.4); }
        html[data-theme="dark"] .cm-switch-thumb, [data-theme="dark"] .cm-switch-thumb { background: #F8FAFC; box-shadow: 0 1px 3px rgba(0,0,0,0.5); }
        html[data-theme="dark"] .cm-switch-grip span, [data-theme="dark"] .cm-switch-grip span { background: #94A3B8; }
        html[data-theme="dark"] .cm-switch-icon-cross svg, [data-theme="dark"] .cm-switch-icon-cross svg { stroke: #94A3B8; }
      `}</style>

      <div className="ls-wrapper">
        <div className="ls-header">
          <h1>Lead Settings & Territory Mapping</h1>
          <p>Configure lead workflow status controls and user territory assignments.</p>
        </div>

        <div className="ls-top-actions">
          <button className="ls-back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} /> Back
          </button>
          <button className="ls-save-btn" onClick={handleSave}>
            Save Mapping
          </button>
        </div>

        {/* Lead Workflow & Status Control Section */}
        <div className="ls-card" style={{ marginBottom: '24px' }}>
          <div className="ls-card-header">
            <h2>Lead Status Control</h2>
            <p>Control whether users can change lead statuses manually or if the status field remains read-only.</p>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            backgroundColor: '#F9FAFB',
            borderRadius: '10px',
            border: '1px solid #E5E7EB'
          }}>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#111827', marginBottom: '4px' }}>
                Lead Status Manual Change
              </div>
              <div style={{ fontSize: '13px', color: '#6B7280' }}>
                {allowManualStatusChange 
                  ? "Active — Sales representatives can manually update lead statuses from Lead Details dropdown." 
                  : "Inactive — Lead status dropdown is read-only (locked from manual changes)."}
              </div>
            </div>

            <div className="cm-switch-control-wrap" style={{ opacity: savingStatusSetting ? 0.6 : 1, pointerEvents: savingStatusSetting ? 'none' : 'auto' }}>
              <span
                className={`cm-switch-state-label ${allowManualStatusChange ? 'is-active' : ''}`}
                onClick={() => !savingStatusSetting && !allowManualStatusChange && handleToggleManualStatusChange(true)}
              >
                Active
              </span>
              <label className="cm-switch-btn" title={allowManualStatusChange ? "Manual status change is Active" : "Manual status change is Inactive"}>
                <input
                  type="checkbox"
                  className="cm-switch-input"
                  checked={allowManualStatusChange}
                  disabled={savingStatusSetting}
                  onChange={(e) => handleToggleManualStatusChange(e.target.checked)}
                />
                <span className="cm-switch-track">
                  <span className="cm-switch-icon cm-switch-icon-check" aria-hidden="true">
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </span>
                  <span className="cm-switch-icon cm-switch-icon-cross" aria-hidden="true">
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </span>
                  <span className="cm-switch-thumb">
                    <span className="cm-switch-grip">
                      <span />
                      <span />
                      <span />
                    </span>
                  </span>
                </span>
              </label>
              <span
                className={`cm-switch-state-label ${!allowManualStatusChange ? 'is-active' : ''}`}
                onClick={() => !savingStatusSetting && allowManualStatusChange && handleToggleManualStatusChange(false)}
              >
                Inactive
              </span>
            </div>
          </div>
        </div>

        <div className="ls-card" style={{ position: 'relative', zIndex: 50 }}>
          <div className="ls-card-header">
            <h2> {getDoctypeAlias('Assignment')} Details </h2>
            <p>Select the user and their assigned locations.</p>
          </div>
          
          <div className="ls-row" style={{ alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="ls-field">
                <label className="ls-label required">Users ({formData.userIds.length} selected)</label>
                <MultiSelectDropdown
                  options={users}
                  selectedValues={formData.userIds}
                  onChange={(newVal) => setFormData(prev => ({ ...prev, userIds: newVal }))}
                  placeholder="Select users..."
                  getOptionValue={(u) => u.id}
                  getOptionLabel={(u) => u.full_name || u.first_name || u.email}
                  renderOption={(u) => (
                    <div>
                      <span style={{ fontWeight: 500, color: '#374151' }}>{u.full_name || u.first_name || 'User'}</span>
                      <span style={{ color: '#6B7280', fontSize: '12px', marginLeft: '6px' }}>({u.email})</span>
                    </div>
                  )}
                />
              </div>

              <div className="ls-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label className="ls-label required" style={{ margin: 0 }}>Territories ({formData.territories.length} selected)</label>
                  <span 
                    style={{ fontSize: '12px', color: '#099268', cursor: 'pointer', fontWeight: 600 }}
                    onClick={(e) => { e.stopPropagation(); navigate('/territories/new', { state: { returnTo: '/lead-settings' } }); }}
                  >
                    + Create {getDoctypeAlias('New')}
                  </span>
                </div>
                <MultiSelectDropdown
                  options={displayedTerritories}
                  selectedValues={formData.territories}
                  onChange={(newVal) => setFormData(prev => ({ ...prev, territories: newVal }))}
                  placeholder={formData.countries.length > 0 ? "Select territories..." : "Select countries first..."}
                />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="ls-field">
                <label className="ls-label">Region</label>
                <select 
                  name="region" 
                  className="ls-select" 
                  value={formData.region} 
                  onChange={handleChange}
                >
                  <option value="">Select a region...</option>
                  {['Middle East', 'Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania'].map((r, idx) => (
                    <option key={idx} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div className="ls-field">
                <label className="ls-label required" style={{ marginBottom: '8px' }}>Countries ({formData.countries.length} selected)</label>
                <MultiSelectDropdown
                  options={displayedCountries}
                  selectedValues={formData.countries}
                  onChange={(newVal) => setFormData(prev => ({ ...prev, countries: newVal }))}
                  placeholder={formData.region ? "Select countries..." : "Loading countries..."}
                />
              </div>

            </div>
          </div>
        </div>

        {/* Existing Mappings Table */}
        <div className="ls-card" style={{ marginTop: '24px' }}>
          <div className="ls-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2>Existing Mappings</h2>
              <p>View and manage the currently assigned territories for users.</p>
            </div>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={16} color="#9CA3AF" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                placeholder="Search by user email, region or country..." 
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 36px', border: '1px solid #E5E7EB', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
              />
            </div>
          </div>
          
          <div className="ls-table-container">
            <table className="ls-table">
              <thead>
                <tr>
                  <th>User Email</th>
                  <th>Region & Countries</th>
                  <th>Territories</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mappings.filter(m => {
                  if (!tableSearch) return true;
                  const search = tableSearch.toLowerCase();
                  const user = users.find(u => u.id === m.user_id);
                  const userMatch = user && (user.email?.toLowerCase().includes(search) || user.full_name?.toLowerCase().includes(search));
                  const regionMatch = m.region && m.region.toLowerCase().includes(search);
                  const countriesMatch = m.countries && m.countries.some(c => c.toLowerCase().includes(search));
                  const territoriesMatch = m.territories && m.territories.some(t => t.toLowerCase().includes(search));
                  return userMatch || regionMatch || countriesMatch || territoriesMatch;
                }).length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ padding: '32px', textAlign: 'center', color: '#6B7280', fontSize: '14px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={24} color="#9CA3AF" />
                        {tableSearch ? "No matching mappings found." : "No mappings found. Create one above."}
                      </div>
                    </td>
                  </tr>
                ) : (
                  mappings.filter(m => {
                    if (!tableSearch) return true;
                    const search = tableSearch.toLowerCase();
                    const user = users.find(u => u.id === m.user_id);
                    const userMatch = user && (user.email?.toLowerCase().includes(search) || user.full_name?.toLowerCase().includes(search));
                    const regionMatch = m.region && m.region.toLowerCase().includes(search);
                    const countriesMatch = m.countries && m.countries.some(c => c.toLowerCase().includes(search));
                    const territoriesMatch = m.territories && m.territories.some(t => t.toLowerCase().includes(search));
                    return userMatch || regionMatch || countriesMatch || territoriesMatch;
                  }).map(m => {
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
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {m.region && (
                              <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: '600' }}>
                                Region: {m.region}
                              </span>
                            )}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                              {(m.countries || (m.country ? [m.country] : [])).map(c => (
                                <span key={c} style={{ background: '#F3F4F6', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: '500', border: '1px solid #E5E7EB' }}>
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                            {(m.territories || (m.territory ? [m.territory] : [])).map(t => (
                              <span key={t} style={{ background: '#ECFDF5', color: '#065F46', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: '500', border: '1px solid #D1FAE5' }}>
                                {t}
                              </span>
                            ))}
                          </div>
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



