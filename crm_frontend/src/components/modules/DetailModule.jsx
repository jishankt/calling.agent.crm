import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { WANTED_DOCTYPES } from '../../utils/constants';
import { IconMap, COMMON_ICONS } from '../../utils/IconMap';

const DetailModule = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    label: '',
    icon: '',
    sequence: 0,
    is_system: false,
  });

  const [systemDoctypes, setSystemDoctypes] = useState([]);
  const [registeredDoctypes, setRegisteredDoctypes] = useState([]);
  const [selectedDoctypes, setSelectedDoctypes] = useState([]);
  const [initialSelectedDoctypes, setInitialSelectedDoctypes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [doctypeSearch, setDoctypeSearch] = useState('');
  const [existingModules, setExistingModules] = useState([]);

  useEffect(() => {
    const fetchDetails = async () => {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      try {
        const [modRes, sysRes, regRes, allModsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/modules/${id}`, { headers }),
          fetch(`${API_BASE_URL}/system/doctypes`, { headers }),
          fetch(`${API_BASE_URL}/doctypes/`, { headers }),
          fetch(`${API_BASE_URL}/modules/`, { headers })
        ]);

        if (modRes.ok && sysRes.ok && regRes.ok && allModsRes.ok) {
          const mod = await modRes.json();
          const sysData = await sysRes.json();
          const regData = await regRes.json();
          const allMods = await allModsRes.json();

          setFormData({
            name: mod.name,
            label: mod.label,
            icon: mod.icon || '',
            sequence: mod.sequence,
            is_system: mod.is_system,
          });

          setSystemDoctypes(sysData.doctypes || []);
          setRegisteredDoctypes(regData || []);
          setExistingModules(allMods || []);

          // Find doctypes that already belong to this module and are active
          const currentDoctypes = (regData || []).filter(dt => dt.module_id === id && dt.is_active).map(dt => dt.name);
          setInitialSelectedDoctypes(currentDoctypes);
          setSelectedDoctypes(currentDoctypes);
        } else {
          throw new Error("Failed to load module details");
        }
      } catch (err) {
        console.error(err);
        alert(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleCheckboxChange = (doctypeName) => {
    setSelectedDoctypes((prev) =>
      prev.includes(doctypeName)
        ? prev.filter(name => name !== doctypeName)
        : [...prev, doctypeName]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check for duplicate name or label before submitting (exclude current module)
    const nameExists = existingModules.some(m => m.id !== id && m.name.toLowerCase() === formData.name.toLowerCase());
    const labelExists = existingModules.some(m => m.id !== id && m.label.toLowerCase() === formData.label.toLowerCase());

    if (nameExists || labelExists) {
      alert(`A module with this ${nameExists ? 'name' : 'label'} already exists!`);
      return;
    }

    setSaving(true);

    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };

    try {
      console.log("Sending module update payload:", formData);
      // 1. Update the Module
      const moduleRes = await fetch(`${API_BASE_URL}/modules/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(formData)
      });

      if (!moduleRes.ok) {
        const errorData = await moduleRes.json().catch(() => ({}));
        const errorMessage = typeof errorData.detail === 'object' ? JSON.stringify(errorData.detail) : errorData.detail;
        throw new Error(errorMessage || "Failed to update module");
      }

      // 2. Update newly selected Doctypes to belong to this module
      const newlySelected = selectedDoctypes.filter(dtName => !initialSelectedDoctypes.includes(dtName));

      for (const dtName of newlySelected) {
        const existing = registeredDoctypes.find(r => r.name === dtName);
        if (existing) {
          // Update existing
          await fetch(`${API_BASE_URL}/doctypes/${existing.id}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ module_id: id, is_active: true })
          });
        } else {
          // Register new system doctype
          await fetch(`${API_BASE_URL}/doctypes/`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              name: dtName,
              label: dtName,
              module_id: id,
              is_system: true,
              is_active: true
            })
          });
        }
      }

      // 3. Unassign removed Doctypes from this module
      const removedDoctypes = initialSelectedDoctypes.filter(dtName => !selectedDoctypes.includes(dtName));

      for (const dtName of removedDoctypes) {
        const existing = registeredDoctypes.find(r => r.name === dtName);
        if (existing) {
          await fetch(`${API_BASE_URL}/doctypes/${existing.id}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ is_active: false })
          });
        }
      }

      alert("Module updated successfully!");
      navigate('/modules');
    } catch (err) {
      console.error(err);
      alert(err.message || "Error updating module");
    } finally {
      setSaving(false);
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
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .cm-title {
      font-family: 'Sora', sans-serif; 
      font-size: 24px; 
      font-weight: 700; 
      color: #0f172a;
      margin: 0;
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
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      margin-bottom: 6px;
    }
    .cm-form-group input {
      width: 100%;
      padding: 10px 14px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 14px;
      color: #1e293b;
      transition: all 0.2s;
    }
    .cm-form-group input:focus {
      border-color: #099268;
      outline: none;
      box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
    }
    .cm-btn {
      background: #099268;
      color: white;
      padding: 10px 20px;
      border-radius: 8px;
      border: none;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .cm-btn:hover {
      background: #087f5b;
    }
    .cm-btn-secondary {
      background: #e2e8f0;
      color: #334155;
      padding: 10px 20px;
      border-radius: 8px;
      border: none;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .cm-btn-secondary:hover {
      background: #cbd5e1;
    }
    .doctype-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 12px;
    }
    .doctype-card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .doctype-card:hover {
      border-color: #cbd5e1;
      background: #f8fafc;
    }
    .doctype-card.selected {
      border-color: #099268;
      background: #ebfbee;
    }
    .doctype-card.disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .search-input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 13px;
      margin-bottom: 16px;
    }
  `;

  if (loading) return <div style={{ padding: '24px' }}>Loading module details...</div>;

  const allDoctypes = [...new Set([...systemDoctypes, ...registeredDoctypes.map(r => r.name)])]
    .filter(dt => !dt.includes(" D B"))
    .filter(dt => WANTED_DOCTYPES.includes(dt));
  const filteredDoctypes = allDoctypes.filter(dt => dt.toLowerCase().includes(doctypeSearch.toLowerCase()));

  return (
    <>
      <style>{styles}</style>
      <div className="cm-container">
        <form onSubmit={handleSubmit}>
          <div className="cm-header">
            <h1 className="cm-title">Edit Module: {formData.label}</h1>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="cm-btn-secondary" onClick={() => navigate('/modules')} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="cm-btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="cm-card">
              <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', color: '#0f172a' }}>Module Settings</h3>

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
              <div style={{ marginTop: '20px' }}>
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
              </div>
            </div>

            <div className="cm-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', color: '#0f172a' }}>Manage DocTypes</h3>
                <span style={{ fontSize: '12px', background: '#e2e8f0', padding: '4px 8px', borderRadius: '12px', fontWeight: 600, color: '#475569' }}>
                  {selectedDoctypes.length} Selected
                </span>
              </div>

              <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px' }}>
                Select the DocTypes that should belong to this module.
                <strong> Note:</strong> Unchecking a DocType will hide it from the sidebar navigation.
              </p>

              <input
                type="text"
                placeholder="Search doctypes..."
                className="search-input"
                value={doctypeSearch}
                onChange={(e) => setDoctypeSearch(e.target.value)}
              />

              <div className="doctype-grid">
                {filteredDoctypes.map(dtName => {
                  const isSelected = selectedDoctypes.includes(dtName);
                  const isOriginal = initialSelectedDoctypes.includes(dtName);

                  return (
                    <div
                      key={dtName}
                      className={`doctype-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleCheckboxChange(dtName)}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                        style={{ width: '16px', height: '16px', margin: 0, accentColor: '#099268', cursor: 'pointer' }}
                      />
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{ fontSize: '14px', fontWeight: 500, color: '#1e293b', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                          {dtName === "Item Master" ? "Item" : dtName}
                        </div>
                        {isOriginal && <div style={{ fontSize: '11px', color: '#099268', fontWeight: 600 }}>Currently Assigned</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default DetailModule;

