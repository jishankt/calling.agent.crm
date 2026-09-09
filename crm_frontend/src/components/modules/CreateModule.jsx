import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { WANTED_DOCTYPES } from '../../utils/constants';
import { IconMap, COMMON_ICONS } from '../../utils/IconMap';

const CreateModule = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    label: '',
    icon: '',
    sequence: 0,
  });

  const [systemDoctypes, setSystemDoctypes] = useState([]);
  const [registeredDoctypes, setRegisteredDoctypes] = useState([]);
  const [selectedDoctypes, setSelectedDoctypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [doctypeSearch, setDoctypeSearch] = useState('');
  const [existingModules, setExistingModules] = useState([]);

  useEffect(() => {
    const fetchDoctypes = async () => {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      try {
        const [sysRes, regRes, modRes] = await Promise.all([
          fetch(`${API_BASE_URL}/system/doctypes`, { headers }),
          fetch(`${API_BASE_URL}/doctypes/`, { headers }),
          fetch(`${API_BASE_URL}/modules/`, { headers })
        ]);
        if (sysRes.ok && regRes.ok && modRes.ok) {
          const sysData = await sysRes.json();
          const regData = await regRes.json();
          const modData = await modRes.json();
          setSystemDoctypes(sysData.doctypes || []);
          setRegisteredDoctypes(regData || []);
          setExistingModules(modData || []);
        }
      } catch (err) {
        console.error("Failed to fetch doctypes", err);
      }
    };
    fetchDoctypes();
  }, []);

  const handleCheckboxChange = (doctypeName) => {
    setSelectedDoctypes((prev) =>
      prev.includes(doctypeName)
        ? prev.filter(name => name !== doctypeName)
        : [...prev, doctypeName]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check for duplicate name or label before submitting
    const nameExists = existingModules.some(m => m.name.toLowerCase() === formData.name.toLowerCase());
    const labelExists = existingModules.some(m => m.label.toLowerCase() === formData.label.toLowerCase());

    if (nameExists || labelExists) {
      alert(`A module with this ${nameExists ? 'name' : 'label'} already exists!`);
      return;
    }

    setLoading(true);

    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };

    try {
      // 1. Create the new Module
      const moduleRes = await fetch(`${API_BASE_URL}/modules/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(formData)
      });

      if (!moduleRes.ok) {
        const errorData = await moduleRes.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to create module");
      }

      const newModule = await moduleRes.json();

      // 2. Update or Create selected Doctypes to belong to this new module
      for (const dtName of selectedDoctypes) {
        const existing = registeredDoctypes.find(r => r.name === dtName);
        if (existing) {
          // Update existing
          await fetch(`${API_BASE_URL}/doctypes/${existing.id}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ module_id: newModule.id })
          });
        } else {
          // Register new
          await fetch(`${API_BASE_URL}/doctypes/`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              name: dtName,
              label: dtName,
              module_id: newModule.id,
              is_system: true
            })
          });
        }
      }

      alert("Module created successfully!");
      navigate('/modules');
    } catch (err) {
      console.error(err);
      alert(err.message || "Error creating module");
    } finally {
      setLoading(false);
    }
  };

  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    .cm-container {
      background: #f4f5fa;
      min-height: 100vh;
      font-family: 'DM Sans', sans-serif;
      padding: 32px 40px;
    }
    .cm-header {
      margin-bottom: 24px;
    }
    .cm-title {
      font-family: 'Sora', sans-serif; 
      font-size: 24px; 
      font-weight: 700; 
      color: #0f172a;
    }
    .cm-card {
      background: #ffffff; 
      border: 1px solid #e9ecf2; 
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 2px 8px rgba(15,14,30,0.03);
    }
    .cm-form-group {
      margin-bottom: 20px;
    }
    .cm-form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #334155;
      font-size: 14px;
    }
    .cm-form-group input[type="text"], .cm-form-group input[type="number"] {
      width: 100%;
      height: 40px;
      padding: 0 12px;
      border: 1px solid #cbd5e1;
      border-radius: 7px;
      font-size: 14px;
      font-family: 'DM Sans', sans-serif;
      outline: none;
      transition: border-color 0.15s;
    }
    .cm-form-group input:focus {
      border-color: #099268;
    }
    .cm-doctype-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 12px;
      margin-top: 10px;
      max-height: 300px;
      overflow-y: auto;
      border: 1px solid #cbd5e1;
      padding: 16px;
      border-radius: 7px;
    }
    .cm-doctype-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: #475569;
    }
    .cm-doctype-item input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: #099268;
    }
    .cm-submit-btn {
      background: #099268;
      color: #ffffff;
      height: 44px;
      padding: 0 24px;
      border-radius: 7px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      display: inline-flex;
      align-items: center;
      transition: background 0.2s;
      font-family: 'DM Sans', sans-serif;
      margin-top: 24px;
    }
    .cm-submit-btn:hover {
      background: #087f5b;
    }
    .cm-submit-btn:disabled {
      background: #94a3b8;
      cursor: not-allowed;
    }
  `;

  return (
    <>
      <style>{styles}</style>
      <div className="cm-container">
        <div className="cm-header">
          <h1 className="cm-title">Create New {getDoctypeAlias('Module')}</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>
            Define a new module and group existing DocTypes under it.
          </p>
        </div>

        <div className="cm-card">
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: '24px' }}>
              <div style={{ flex: 1 }}>
                <div className="cm-form-group">
                  <label>Module Label (Display Name)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sales, HR, Logistics"
                    value={formData.label}
                    onChange={(e) => setFormData({ ...formData, label: e.target.value, name: e.target.value.trim().toLowerCase().replace(/\s+/g, '_') })}
                  />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div className="cm-form-group">
                  <label>Module Name (System Name)</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>
            </div>
            
            <div className="cm-form-group">
              <label>Module Icon</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '8px' }}>
                {COMMON_ICONS.map(iconName => {
                  const IconComponent = IconMap[iconName];
                  const isSelected = formData.icon === iconName || (!formData.icon && iconName === 'Grid');
                  return (
                    <div 
                      key={iconName}
                      onClick={() => setFormData({...formData, icon: iconName})}
                      style={{
                        padding: '10px', 
                        border: isSelected ? '2px solid #099268' : '1px solid #cbd5e1',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isSelected ? '#ebfbee' : 'white',
                        transition: 'all 0.2s'
                      }}
                      title={iconName}
                    >
                      <IconComponent size={22} color={isSelected ? '#099268' : '#475569'} strokeWidth={2} />
                    </div>
                  );
                })}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>
                Select an icon to represent this module in the sidebar.
              </div>
            </div>

            <div className="cm-form-group">
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span>Select DocTypes to Group in this Module</span>
                <input
                  type="text"
                  placeholder="Search doctypes..."
                  value={doctypeSearch}
                  onChange={(e) => setDoctypeSearch(e.target.value)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '4px',
                    fontSize: '13px',
                    width: '250px',
                    fontWeight: 'normal'
                  }}
                />
              </label>
              <div className="cm-doctype-list">
                {systemDoctypes
                  .filter(dtName => {
                    // Always allow custom dynamic doctypes if they don't look like standard static ones (optional)
                    // But to strictly follow instructions, we just check against wanted list.
                    return WANTED_DOCTYPES.includes(dtName);
                  })
                  .filter(dtName => dtName.toLowerCase().includes(doctypeSearch.toLowerCase()))
                  .map(dtName => (
                    <label key={dtName} className="cm-doctype-item">
                      <input
                        type="checkbox"
                        checked={selectedDoctypes.includes(dtName)}
                        onChange={() => handleCheckboxChange(dtName)}
                      />
                      {dtName}
                    </label>
                  ))}
              </div>
            </div>

            <button type="submit" className="cm-submit-btn" disabled={loading}>
              {loading ? 'Creating...' : 'Create Module'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreateModule;


