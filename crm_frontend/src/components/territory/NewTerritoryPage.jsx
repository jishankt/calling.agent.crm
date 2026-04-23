import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  .page-container {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #f8f9fa;
    color: #1a1a1a;
    font-size: 15px;
  }

  /* ── Top bar ── */
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 32px;
    height: 70px;
    background: white;
    border-bottom: 1px solid #e5e7eb;
    flex-shrink: 0;
  }

  .top-bar-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .back-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #6b7280;
    padding: 8px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    transition: all 0.2s;
  }
  .back-btn:hover { background: #f3f4f6; color: #374151; }

  .page-title {
    font-size: 24px;
    font-weight: 600;
    color: #111827;
  }

  .save-btn {
    background: #111827;
    color: white;
    border: none;
    border-radius: 8px;
    padding: 10px 28px;
    height: 42px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.2s;
  }
  .save-btn:hover { background: #1f2937; }
  .save-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  /* ── Body layout ── */
  .body-wrap {
    flex: 1;
    overflow-y: auto;
    padding: 32px 40px;
  }

  .two-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
    margin-bottom: 48px;
    background: white;
    padding: 32px;
    border-radius: 16px;
    border: 1px solid #e5e7eb;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 24px;
  }

  .form-group label {
    font-size: 14px;
    font-weight: 600;
    color: #374151;
  }

  .required-star {
    color: #dc2626;
    margin-left: 4px;
  }

  .form-hint {
    font-size: 12px;
    color: #9ca3af;
    margin-top: 4px;
  }

  .form-input {
    width: 100%;
    height: 44px;
    padding: 0 16px;
    border: 1.5px solid #e5e7eb;
    border-radius: 10px;
    font-size: 15px;
    font-family: inherit;
    color: #111827;
    background: white;
    outline: none;
    transition: all 0.2s;
  }
  .form-input:focus {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99,102,241,0.08);
  }
  .form-input:read-only {
    background: #f9fafb;
    color: #6b7280;
  }

  .form-select {
    width: 100%;
    height: 44px;
    padding: 0 16px;
    border: 1.5px solid #e5e7eb;
    border-radius: 10px;
    font-size: 15px;
    font-family: inherit;
    color: #111827;
    background: white;
    outline: none;
    cursor: pointer;
  }
  .form-select:focus {
    border-color: #6366f1;
  }

  .checkbox-group {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
  }
  .checkbox-group input {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: #6366f1;
  }
  .checkbox-group label {
    margin: 0;
    cursor: pointer;
  }

  /* Searchable Dropdown */
  .searchable-wrapper {
    position: relative;
    width: 100%;
  }

  .searchable-input {
    width: 100%;
    height: 44px;
    padding: 0 16px;
    border: 1.5px solid #e5e7eb;
    border-radius: 10px;
    font-size: 15px;
    font-family: inherit;
    color: #111827;
    background: white;
    outline: none;
    cursor: pointer;
  }
  .searchable-input:focus {
    border-color: #6366f1;
  }

  .dropdown-list {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    border: 1.5px solid #e5e7eb;
    border-radius: 10px;
    margin-top: 6px;
    max-height: 280px;
    overflow-y: auto;
    z-index: 100;
    box-shadow: 0 8px 20px rgba(0,0,0,0.12);
  }

  .dropdown-item {
    padding: 12px 16px;
    cursor: pointer;
    font-size: 14px;
    transition: background 0.15s;
    border-bottom: 1px solid #f1f3f5;
  }
  .dropdown-item:hover { background: #f8f9fa; }

  /* ── Targets Table ── */
  .targets-section {
    background: white;
    border-radius: 16px;
    border: 1px solid #e5e7eb;
    overflow: hidden;
  }

  .section-header {
    padding: 20px 24px;
    border-bottom: 1px solid #e5e7eb;
  }

  .section-header h3 {
    font-size: 18px;
    font-weight: 600;
    color: #111827;
    margin-bottom: 4px;
  }

  .section-header p {
    font-size: 13px;
    color: #6b7280;
  }

  .targets-table {
    width: 100%;
    border-collapse: collapse;
  }

  .targets-table th {
    text-align: left;
    padding: 14px 16px;
    font-size: 13px;
    font-weight: 600;
    color: #6b7280;
    background: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
  }

  .targets-table td {
    padding: 12px 16px;
    border-bottom: 1px solid #f1f3f5;
  }

  .target-input {
    width: 100%;
    height: 38px;
    padding: 0 12px;
    border: 1.5px solid #e5e7eb;
    border-radius: 8px;
    font-size: 14px;
    font-family: inherit;
  }
  .target-input:focus {
    outline: none;
    border-color: #6366f1;
  }

  .delete-row-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    color: #dc2626;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }
  .delete-row-btn:hover { background: #fef2f2; }

  .add-row-btn {
    margin: 20px 24px;
    padding: 10px 20px;
    background: white;
    border: 1.5px dashed #cbd5e1;
    border-radius: 10px;
    color: #6366f1;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s;
  }
  .add-row-btn:hover {
    background: #f8f9fa;
    border-color: #6366f1;
  }

  .empty-state {
    text-align: center;
    padding: 60px 24px;
    color: #9ca3af;
    font-size: 14px;
  }

  .error-banner {
    background: #fef2f2;
    color: #dc2626;
    padding: 14px 20px;
    border-radius: 10px;
    margin-bottom: 24px;
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-left: 3px solid #dc2626;
  }

  .error-close {
    background: none;
    border: none;
    font-size: 20px;
    cursor: pointer;
    color: #dc2626;
  }

  .loading-spinner {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
  }
  .spinner {
    border: 3px solid #e5e7eb;
    border-top: 3px solid #6366f1;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const TrashIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M10 11v5M14 11v5" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

// Searchable Dropdown Component
function SearchableDropdown({ options, value, onChange, placeholder, loading = false }) {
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

  const filteredOptions = options.filter(opt =>
    opt?.toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  const handleSelect = (opt) => {
    onChange(opt);
    setSearchTerm("");
    setIsOpen(false);
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <input
        ref={inputRef}
        type="text"
        className="searchable-input"
        value={searchTerm || value || ""}
        onClick={() => !loading && setIsOpen(true)}
        onChange={(e) => { setSearchTerm(e.target.value); setIsOpen(true); }}
        placeholder={loading ? "Loading..." : placeholder}
        disabled={loading}
      />
      {isOpen && !loading && (
        <div className="dropdown-list" ref={dropdownRef}>
          <input
            type="text"
            className="searchable-input"
            style={{ margin: "8px", width: "calc(100% - 16px)", height: "38px" }}
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
          {filteredOptions.length > 0 ? (
            filteredOptions.map(opt => (
              <div key={opt} className="dropdown-item" onClick={() => handleSelect(opt)}>
                {opt}
              </div>
            ))
          ) : (
            <div className="dropdown-item" style={{ color: "#9ca3af" }}>No options found</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function NewTerritoryPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  
  // Form state
  const [territoryName, setTerritoryName] = useState("");
  const [parentTerritory, setParentTerritory] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [territoryManager, setTerritoryManager] = useState("");
  
  // Targets state
  const [targets, setTargets] = useState([]);
  
  // Dropdown options
  const [parentOptions, setParentOptions] = useState([]);
  const [parentLoading, setParentLoading] = useState(false);
  const [userOptions, setUserOptions] = useState([]);
  const [userLoading, setUserLoading] = useState(false);
  
  // Fiscal year options
  const fiscalYearOptions = ["2024-25", "2025-26", "2026-27", "2027-28", "2028-29"];
  const targetDistributionOptions = ["Monthly", "Quarterly", "Yearly", "Seasonal"];

  useEffect(() => {
    fetchParentTerritories();
    fetchUsers();
  }, []);

  const fetchParentTerritories = async () => {
    setParentLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        // Only show territories where is_group = true
        const groupTerritories = data.filter(t => t.is_group === true).map(t => t.territory_name);
        setParentOptions(groupTerritories);
      }
    } catch (err) {
      console.error("Failed to fetch parent territories:", err);
    } finally {
      setParentLoading(false);
    }
  };

  const fetchUsers = async () => {
    setUserLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/users/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.users) {
          const userNames = data.users.map(u => u.email);
          setUserOptions(userNames);
        }
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setUserLoading(false);
    }
  };

  const addTargetRow = () => {
    setTargets([
      ...targets,
      {
        id: Date.now(),
        item_group: "",
        fiscal_year: "",
        target_qty: 0,
        target_amount: 0,
        target_distribution: ""
      }
    ]);
  };

  const updateTarget = (index, field, value) => {
    const updated = [...targets];
    updated[index][field] = value;
    setTargets(updated);
  };

  const deleteTargetRow = (index) => {
    setTargets(targets.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    if (!territoryName.trim()) {
      setError("Territory Name is required");
      return false;
    }
    
    for (let i = 0; i < targets.length; i++) {
      if (!targets[i].fiscal_year) {
        setError(`Row ${i + 1}: Fiscal Year is required`);
        return false;
      }
      if (!targets[i].target_distribution) {
        setError(`Row ${i + 1}: Target Distribution is required`);
        return false;
      }
    }
    
    return true;
  };

const handleSave = async () => {
  if (!validateForm()) return;
  
  setSaving(true);
  setError("");
  
  try {
    const token = localStorage.getItem('access_token');
    
    const payload = {
      territory_name: territoryName,
      parent_territory: parentTerritory || null,
      is_group: isGroup,
      territory_manager: territoryManager || null,
      targets: targets.map(t => ({
        item_group: t.item_group || null,
        fiscal_year: t.fiscal_year,
        target_qty: t.target_qty || 0,
        target_amount: t.target_amount || 0,
        target_distribution: t.target_distribution
      }))
    };
    
    const response = await fetch(`${API_BASE_URL}/api/territories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.detail || "Failed to create territory");
    }
    
    const newTerritory = await response.json();
    
    // Check if we came from lead modal (same as gender/salutation)
    const fromLeadModal = sessionStorage.getItem('leadModalOpen') === 'true';
    
    if (fromLeadModal) {
      // Store the created territory name to auto-select it in the modal
      sessionStorage.setItem('newTerritoryCreated', newTerritory.territory_name);
      // Go back to the lead modal
      window.history.back();
    } else {
      navigate("/territories");
    }
  } catch (err) {
    setError(err.message);
  } finally {
    setSaving(false);
  }
};

  return (
    <>
      <style>{css}</style>
      <div className="page-container">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="top-bar-left">
            <button className="back-btn" onClick={() => navigate("/territories")}>
              <ArrowLeftIcon />
            </button>
            <h1 className="page-title">New Territory</h1>
          </div>
          <button className="save-btn" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
        </div>

        {/* Body */}
        <div className="body-wrap">
          {error && (
            <div className="error-banner">
              <span>{error}</span>
              <button className="error-close" onClick={() => setError("")}>×</button>
            </div>
          )}

          {/* Two Column Form */}
          <div className="two-col-grid">
            {/* Left Column */}
            <div>
              <div className="form-group">
                <label>Territory Name <span className="required-star">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  value={territoryName}
                  onChange={(e) => setTerritoryName(e.target.value)}
                  placeholder="Enter territory name"
                />
              </div>
              
              <div className="form-group">
                <label>Parent Territory</label>
                <SearchableDropdown
                  options={parentOptions}
                  value={parentTerritory}
                  onChange={setParentTerritory}
                  placeholder="Select parent territory..."
                  loading={parentLoading}
                />
                <div className="form-hint">Only group territories can be parents</div>
              </div>
              
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="isGroup"
                  checked={isGroup}
                  onChange={(e) => setIsGroup(e.target.checked)}
                />
                <label htmlFor="isGroup">Is Group</label>
              </div>
            </div>

            {/* Right Column */}
            <div>
              <div className="form-group">
                <label>Territory Manager</label>
                <SearchableDropdown
                  options={userOptions}
                  value={territoryManager}
                  onChange={setTerritoryManager}
                  placeholder="Select territory manager..."
                  loading={userLoading}
                />
                <div className="form-hint">For reference only</div>
              </div>
            </div>
          </div>

          {/* Territory Targets Section */}
          <div className="targets-section">
            <div className="section-header">
              <h3>Territory Targets</h3>
              <p>Set Item Group-wise budgets on this Territory. You can also include seasonality by setting the Distribution.</p>
            </div>

            {targets.length > 0 ? (
              <table className="targets-table">
                <thead>
                  <tr>
                    <th style={{ width: "60px" }}>No.</th>
                    <th>Item Group</th>
                    <th>Fiscal Year</th>
                    <th>Target Qty</th>
                    <th>Target Amount</th>
                    <th>Target Distribution</th>
                    <th style={{ width: "60px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {targets.map((target, index) => (
                    <tr key={target.id}>
                      <td>{index + 1}</td>
                      <td>
                        <input
                          type="text"
                          className="target-input"
                          value={target.item_group}
                          onChange={(e) => updateTarget(index, "item_group", e.target.value)}
                          placeholder="e.g., Electronics"
                        />
                      </td>
                      <td>
                        <select
                          className="target-input"
                          value={target.fiscal_year}
                          onChange={(e) => updateTarget(index, "fiscal_year", e.target.value)}
                        >
                          <option value="">Select</option>
                          {fiscalYearOptions.map(yr => (
                            <option key={yr} value={yr}>{yr}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          className="target-input"
                          value={target.target_qty}
                          onChange={(e) => updateTarget(index, "target_qty", parseFloat(e.target.value) || 0)}
                          placeholder="0"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="target-input"
                          value={target.target_amount}
                          onChange={(e) => updateTarget(index, "target_amount", parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                        />
                      </td>
                      <td>
                        <select
                          className="target-input"
                          value={target.target_distribution}
                          onChange={(e) => updateTarget(index, "target_distribution", e.target.value)}
                        >
                          <option value="">Select</option>
                          {targetDistributionOptions.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="delete-row-btn"
                          onClick={() => deleteTargetRow(index)}
                        >
                          <TrashIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                No Data
              </div>
            )}

            <button className="add-row-btn" onClick={addTargetRow}>
              <PlusIcon /> Add Row
            </button>
          </div>
        </div>
      </div>
    </>
  );
}