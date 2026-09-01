import { API_BASE_URL } from "../../config";
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, HelpCircle, LayoutGrid } from 'lucide-react';
import "./SupplierGroup.css";

export default function SupplierGroup() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Dropdown dependency states
  const [groupOptionsPool, setGroupOptionsPool] = useState([]);
  const [showGroupDropdown, setShowGroupDropdown] = useState(false);
  const [groupSearchQuery, setGroupSearchQuery] = useState('');
  const groupDropdownRef = useRef(null);

  // Core Schema State Matrix matching your backend Pydantic fields
  const [formData, setFormData] = useState({
    supplier_group_name: '',
    parent_supplier_group: '',
    default_payment_terms: '',
    is_group: false
  });

  // Hydrate structural option list on component mount
  useEffect(() => {
    const fetchParentGroups = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/supplier-groups?limit=200`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const result = await response.json();
          // Filter to show only records flagged as structural group nodes 'is_group === true'
          const dataArray = result.data || result || [];
          setGroupOptionsPool(dataArray.filter(g => g.is_group === true));
        }
      } catch (err) {
        console.error("Failed to sync structural tree node options:", err);
      }
    };

    fetchParentGroups();

    const handleClickOutside = (e) => {
      if (groupDropdownRef.current && !groupDropdownRef.current.contains(e.target)) {
        setShowGroupDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmitPipeline = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.supplier_group_name.trim()) {
      setErrorMessage("Validation Fault: Supplier Group Name field is strictly mandatory.");
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/supplier-groups`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          supplier_group_name: formData.supplier_group_name.trim(),
          parent_supplier_group: formData.parent_supplier_group || null,
          default_payment_terms: formData.default_payment_terms.trim() || null,
          is_group: formData.is_group
        })
      });

      if (response.ok) {
        alert("Success: Supplier Group configuration row registered safely.");
        navigate(-1); // Pop back onto previous operational view context
      } else {
        const data = await response.json();
        setErrorMessage(data.detail || "Database onboarding constraint violation fault encountered.");
      }
    } catch (err) {
      setErrorMessage("Network interface timeout connection exception channel lost.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredGroupOptions = groupOptionsPool.filter(g =>
    g.supplier_group_name?.toLowerCase().includes(groupSearchQuery.toLowerCase())
  );

  return (
    <div className="group-workspace-viewport-wrapper text-layout-system">
      
      {/* ACTION TOP HEADER CONTROLS ROW */}
      <div className="group-action-header-row">
        <div>
          <div className="group-breadcrumb-trail">Modules / Procurement Dashboard / Setup Settings</div>
          <h1 className="group-main-title-text">New Supplier Group Node</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button type="button" onClick={() => navigate(-1)} className="theme-btn-secondary" disabled={submitting}>
            <X size={16} style={{ marginRight: '6px' }} /> Cancel Setup
          </button>
          <button type="submit" form="supplier-group-creation-form" className="theme-btn-primary" disabled={submitting}>
            <Save size={16} style={{ marginRight: '6px' }} /> Compile &amp; Save Node
          </button>
        </div>
      </div>

      {errorMessage && <div className="group-alert-notification error">{errorMessage}</div>}

      {/* CORE CONFIGURATION CARD FORM BLOCK */}
      <form id="supplier-group-creation-form" onSubmit={handleSubmitPipeline} className="group-form-scrollable-container">
        
        <div className="group-workspace-data-card">
          <h3 className="group-card-group-title">Classification &amp; Parent Anchors Configuration</h3>
          
          {/* ?? APPROVED GRID CONFIGURATION: STRICTLY 2 FIELDS PER LINE ROW */}
          <div className="group-grid-layout-2-cols-fixed">
            
            {/* ROW 1 FIELD PAIR */}
            <div className="group-input-field-element">
              <label>Supplier Group Name *</label>
              <input 
                type="text" 
                name="supplier_group_name" 
                required 
                value={formData.supplier_group_name} 
                onChange={handleInputChange} 
                placeholder="e.g., Local Raw Materials, Service Providers"
              />
            </div>

            <div className="group-input-field-element search-field-control-container" ref={groupDropdownRef}>
              <label>Parent Supplier Group (Optional)</label>
              <input 
                type="text"
                className="group-search-as-you-type-box"
                placeholder="?? Type to search parent cluster..."
                value={groupSearchQuery}
                onFocus={() => setShowGroupDropdown(true)}
                onChange={(e) => {
                  setGroupSearchQuery(e.target.value);
                  setShowGroupDropdown(true);
                  if (e.target.value === "") setFormData(prev => ({ ...prev, parent_supplier_group: "" }));
                }}
              />
              {showGroupDropdown && (
                <div className="group-dropdown-floating-matrix">
                  {filteredGroupOptions.length > 0 ? (
                    filteredGroupOptions.map(g => (
                      <div key={g.id} className="group-dropdown-option-row" onClick={() => {
                        setFormData(prev => ({ ...prev, parent_supplier_group: g.supplier_group_name }));
                        setGroupSearchQuery(g.supplier_group_name);
                        setShowGroupDropdown(false);
                      }}>
                        <div className="title-bold">{g.supplier_group_name}</div>
                      </div>
                    ))
                  ) : (
                    <div className="group-no-records-row">No active Parent Groups registered.</div>
                  )}
                </div>
              )}
            </div>

            {/* ROW 2 FIELD PAIR */}
            <div className="group-input-field-element">
              <label>Default Payment Terms Template</label>
              <input 
                type="text" 
                name="default_payment_terms" 
                value={formData.default_payment_terms} 
                onChange={handleInputChange} 
                placeholder="e.g., NET-30, 50% Advance - Balance on Delivery"
              />
            </div>

            <div className="group-input-field-element checkbox-field-alignment-box">
              <div className="checkbox-toggle-flex-wrapper">
                <input 
                  type="checkbox" 
                  name="is_group" 
                  id="is_group" 
                  checked={formData.is_group} 
                  onChange={handleInputChange} 
                  className="group-field-checkbox"
                />
                <div className="checkbox-label-explanation-deck">
                  <label htmlFor="is_group" className="clickable-label">Is Group Node Checkbox</label>
                  <span className="sub-helper-explanation-text">
                    Flag this row parameter if this group node will act as a structural parent cluster housing nested sub-groups inside it.
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* INFORMATIVE USER CONTEXT EXPLANATION GUIDE CARD */}
        <div className="group-workspace-data-card conceptual-educational-card">
          <div className="educational-header-deck">
            <LayoutGrid size={18} color="#099268" />
            <h4>How Hierarchical Group Structures Synchronize</h4>
          </div>
          <p className="educational-body-paragraph">
            The Supplier Group configuration allows building tree parameters Dynamically. Leaving the <strong>Parent Supplier Group</strong> clear places this node row entry directly onto your root system registry canvas level. Assigning a fallback <strong>Default Payment Terms Template</strong> here automatically trickles down properties onto newly onboarded suppliers who join this group, bypassing manual configuration steps later.
          </p>
        </div>

      </form>
    </div>
  );
}


