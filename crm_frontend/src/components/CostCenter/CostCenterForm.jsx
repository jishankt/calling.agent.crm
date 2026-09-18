import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Tag, CheckCircle2, ArrowLeft } from "lucide-react";
import { API_BASE_URL } from "../../config";

// Import the Company Modal
import CompanyCreateModal from "../../components/company/CompanyCreateModal";

// ==========================================================
// SEARCHABLE SELECT (FIXED CLIPPING & INFO BUTTON REMOVED)
// ==========================================================
function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  onAdvancedSearch,
  onNavigateToDetail,
  canNavigate = false,
  loading = false,
  label = "",
  required = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const updateDropdownPosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width
      });
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen || !inputRef.current) return;

    updateDropdownPosition();

    const handleScroll = () => {
      updateDropdownPosition();
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isOpen]);

  const displayValue = value || searchTerm;

  const filteredOptions = (options || []).filter(opt => {
    if (!opt || opt === undefined) return false;
    return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
  });

  return (
    <div className="cc-form-group">
      {label && (
        <label className={`cc-label ${required ? 'cc-label-required' : ''}`}>
          {label}
        </label>
      )}
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <div className="searchable-wrapper" style={{ flex: 1, position: 'relative' }}>
          <input
            ref={inputRef}
            type="text"
            className="cc-input"
            value={displayValue}
            onClick={() => !loading && setIsOpen(true)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onChange(e.target.value);
              setIsOpen(true);
            }}
            placeholder={loading ? `Loading ${entityName}...` : placeholder}
            disabled={loading}
          />
          {isOpen && !loading && (
            <div
              ref={dropdownRef}
              style={{
                position: 'absolute',
                top: 'calc(100% + 4px)',
                left: 0,
                right: 0,
                zIndex: 1101,
                background: '#ffffff',
                border: '1.5px solid #e2e8f0',
                borderRadius: '12px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                maxHeight: '280px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <input
                type="text"
                className="cc-input"
                style={{ margin: "8px", width: "calc(100% - 16px)", height: "40px", fontSize: "14px" }}
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {filteredOptions.length > 0 ? (
                  filteredOptions.slice(0, 20).map(opt => (
                    <div
                      key={opt}
                      className="dropdown-item"
                      onClick={() => {
                        onChange(opt);
                        setIsOpen(false);
                        setSearchTerm("");
                      }}
                    >
                      {opt}
                    </div>
                  ))
                ) : (
                  <div className="dropdown-item" style={{ color: "#868e96", fontStyle: "italic" }}>
                    No results found
                  </div>
                )}
              </div>
              <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onClick={() => {
                  onCreateNew?.();
                  setIsOpen(false);
                }}
              >
                + Create {getDoctypeAlias('New')} {entityName}
              </div>
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onClick={() => {
                  onAdvancedSearch?.();
                  setIsOpen(false);
                }}
              >
                🔍 Advanced Search
              </div>
            </div>
          )}
        </div>

        {/* ? INFO BUTTON REMOVED COMPLETELY HERE */}
        {/* The canNavigate prop controls this. If false, the button never renders. */}

      </div>
    </div>
  );
}

// ==========================================================
// EMBEDDED CSS
// ==========================================================
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

  .cc-page {
    background: #f5f4fb;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    font-family: 'DM Sans', sans-serif;
  }

  .cc-header {
    padding: 16px 40px;
    border-bottom: 1px solid #e4e2f0;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .cc-header-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .cc-header-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, #0e8a66, #0a6b50);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .cc-header-icon svg { width: 18px; height: 18px; stroke: #fff; stroke-width: 2; }

  .cc-title {
    font-family: 'Sora', sans-serif;
    font-size: 18px;
    font-weight: 600;
    color: #1c1b2e;
    margin: 0;
  }

  .cc-subtitle {
    font-size: 12px;
    color: #9b98b8;
    margin-left: 8px;
    font-weight: 400;
  }

  .cc-back-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #64748b;
    padding: 8px 12px;
    border-radius: 8px;
    transition: all 0.15s;
    display: flex;
    align-items: center;
    gap: 4px;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 500;
  }
  .cc-back-btn:hover { background: #f1f5f9; color: #0f172a; }

  .cc-save-btn {
    background: #099268;
    color: #fff;
    border: none;
    padding: 10px 24px;
    border-radius: 10px;
    font-family: 'Sora', sans-serif;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.25);
    transition: all 0.2s;
  }
  .cc-save-btn:hover:not(:disabled) { background: #087f5b; transform: translateY(-1px); }
  .cc-save-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  .cc-body {
    flex: 1;
    overflow-y: auto;
    padding: 32px 40px;
    position: relative;
  }

  .cc-body::-webkit-scrollbar { width: 6px; }
  .cc-body::-webkit-scrollbar-thumb { background: #d0cde8; border-radius: 10px; }

  .cc-section {
    background: #fff;
    border: 1px solid #e4e2f0;
    border-radius: 16px;
    overflow: visible;
    margin-bottom: 24px;
    max-width: 100%;
  }

  .cc-section-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 24px;
    border-bottom: 1px solid #f0eef8;
    background: #fefefe;
    border-radius: 16px 16px 0 0;
  }

  .cc-section-number {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: #0e8a66;
    color: #fff;
    font-family: 'Sora', sans-serif;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .cc-section-title {
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #1c1b2e;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .cc-section-body { padding: 24px; }

  /* FULL WIDTH COLUMN */
  .cc-grid-full {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .cc-form-group { display: flex; flex-direction: column; gap: 8px; position: relative; }

  .cc-label {
    font-size: 12px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .cc-label-required::after { content: ' *'; color: #ef4444; }

  .cc-input {
    height: 46px;
    padding: 0 18px;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    font-size: 15px;
    font-family: 'DM Sans', sans-serif;
    color: #1e293b;
    background: #fff;
    outline: none;
    transition: all 0.2s;
    width: 100%;
    box-sizing: border-box;
  }
  .cc-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1); }

  .cc-checkbox-group { display: flex; align-items: center; gap: 24px; padding-top: 8px; flex-wrap: wrap; }

  .cc-checkbox-label {
    display: flex; align-items: center; gap: 10px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    color: #2d2a44;
  }
  .cc-checkbox-label input { width: 18px; height: 18px; accent-color: #099268; cursor: pointer; }

  .searchable-wrapper { position: relative; width: 100%; }

  .dropdown-item {
    padding: 12px 18px;
    cursor: pointer;
    font-size: 14px;
    border-bottom: 1px solid #f1f5f9;
    transition: all 0.15s;
  }
  .dropdown-item:hover { background: #f8fafc; color: #099268; }

  /* Overlay for the company submodal */
  .cc-overlay {
    position: fixed; inset: 0; background: rgba(15, 14, 30, 0.5);
    display: flex; align-items: center; justify-content: center;
    z-index: 1100; backdrop-filter: blur(4px);
    pointer-events: none;
  }

  .cc-overlay > div {
    pointer-events: auto;
  }

  @media (max-width: 768px) {
    .cc-header { padding: 16px 20px; flex-wrap: wrap; gap: 12px; }
    .cc-body { padding: 16px 20px; }
  }
`;

// ==========================================================
// MAIN COMPONENT
// ==========================================================
export default function CostCenterForm({ isModal = false, onClose, onSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const isEditing = !!id;
  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  const [formData, setFormData] = useState({
    cost_center_name: "",
    cost_center_number: "",
    parent_cost_center_id: null,
    company_id: "",
    is_group: false,
    disabled: false,
  });

  const [costCenters, setCostCenters] = useState([]);
  const [costCentersData, setCostCentersData] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companiesData, setCompaniesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);
  const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);

  // Load data on page mount
  useEffect(() => {
    fetchCompanies();
    fetchCostCenters();

    if (isEditing && id) {
      const fetchCostCenter = async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            setFormData({
              cost_center_name: data.cost_center_name || "",
              cost_center_number: data.cost_center_number || "",
              parent_cost_center_id: data.parent_cost_center_id || null,
              company_id: data.company_id || "",
              is_group: data.is_group || false,
              disabled: data.disabled || false,
            });
          } else {
            alert("Cost Center not found");
            navigate("/cost-centers");
          }
        } catch (err) {
          console.error(err);
        } finally {
          setInitialLoading(false);
        }
      };
      fetchCostCenter();
    } else {
      setInitialLoading(false);
    }
  }, [id, isEditing]);

  // Re-validate company_id whenever companiesData finishes loading
  useEffect(() => {
    if (companiesData.length > 0 && formData.company_id) {
      const exists = companiesData.some(c => c.id === formData.company_id);
      if (!exists) {
        console.warn(`Stale Company ID ${formData.company_id} cleared on load.`);
        setFormData(prev => ({ ...prev, company_id: "" }));
      }
    }
  }, [companiesData]);

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const dataArray = Array.isArray(data) ? data : data.data || [];
        setCompaniesData(dataArray);
        setCompanies(dataArray.map((c) => c.company_name));
        
        if (!isEditing && dataArray.length === 1) {
          setFormData(prev => {
            if (!prev.company_id) {
              return { ...prev, company_id: dataArray[0].id };
            }
            return prev;
          });
        }
      }
    } catch (e) { console.error("Failed to fetch companies:", e); }
  };

  const fetchCostCenters = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/cost-centers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const dataArray = Array.isArray(data) ? data : data.data || [];
        setCostCentersData(dataArray);
        setCostCenters(dataArray.map((c) => c.cost_center_name));
      }
    } catch (e) { console.error("Failed to fetch cost centers:", e); }
  };

  const handleChange = (field, value) => {
    // If we are updating the company_id, verify it actually exists in current data
    if (field === "company_id" && value) {
      const exists = companiesData.some(c => c.id === value);
      if (!exists) {
        console.warn(`Company ID ${value} is stale. Clearing selection.`);
        setFormData((prev) => ({ ...prev, company_id: "" }));
        return;
      }
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const getCompanyId = (name) => {
    if (!name) return "";
    const found = companiesData.find((c) => c.company_name === name);
    return found?.id || "";
  };
  const getCompanyName = (id) => {
    if (!id) return "";
    const found = companiesData.find((c) => c.id === id);
    return found?.company_name || id;
  };

  const getCostCenterId = (name) => {
    if (!name) return null;
    const found = costCentersData.find((c) => c.cost_center_name === name);
    return found?.id || null;
  };
  const getCostCenterName = (id) => {
    if (!id) return "";
    const found = costCentersData.find((c) => c.id === id);
    return found?.cost_center_name || id;
  };

  const handleNavigateToCompany = () => {
    if (formData.company_id) {
      navigate(`/companies/${formData.company_id}`);
    } else {
      alert("Please select a company first.");
    }
  };

  const handleNavigateToParentCostCenter = () => {
    if (formData.parent_cost_center_id) {
      navigate(`/cost-centers/${formData.parent_cost_center_id}`);
    } else {
      alert("Please select a parent cost center first.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.cost_center_name || !formData.company_id) {
      alert("Cost Center Name and Company are required.");
      return;
    }

    // Validate company_id exists
    const isValidCompany = companiesData.some(c => c.id === formData.company_id);
    if (!isValidCompany) {
      alert("Please select a valid company from the dropdown.");
      return;
    }

    setLoading(true);
    try {
      const url = isEditing
        ? `${API_BASE_URL}/cost-centers/${id}`
        : `${API_BASE_URL}/cost-centers`;
      const method = isEditing ? "PUT" : "POST";

      const payload = {
        cost_center_name: formData.cost_center_name.trim(),
        cost_center_number: formData.cost_center_number?.trim() || null,
        parent_cost_center_id: formData.parent_cost_center_id || null,
        company_id: String(formData.company_id).trim() || "",
        is_group: Boolean(formData.is_group),
        disabled: Boolean(formData.disabled),
      };

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const result = await res.json();
        if (isModal && onSuccess) {
          onSuccess(result);
          return;
        }
        const navigatingFromItem = sessionStorage.getItem("navigatingFromItemModal") === "true";
        sessionStorage.setItem("newlyCreatedCostCenter", result.cost_center_name);
        const returnUrl = location.state?.returnUrl || location.state?.returnTo;
        if (returnUrl) {
          navigate(returnUrl, {
            state: {
              ...location.state,
              newCostCenterValue: result.cost_center_name,
              newCostCenter: result.cost_center_name
            },
            replace: true
          });
        } else if (navigatingFromItem) {
          sessionStorage.setItem("lastCreatedCostCenter", result.cost_center_name);
          const returnPath = sessionStorage.getItem("itemModalReturnPath") || "/items";
          navigate(returnPath, { replace: true });
        } else {
          navigate("/cost-centers");
        }
      } else {
        const err = await res.json();
        alert(err.detail || "Failed to save cost center.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Loading Cost Center...</div>;
  }

  return (
    <>
      <style>{css}</style>
      <div className="cc-page" style={isModal ? { position: 'fixed', top: '64px', left: 0, right: 0, bottom: 0, zIndex: 1000, background: '#f4f5fa', overflowY: 'auto' } : {}}>

        {/* Sticky Header */}
        <div className="cc-header">
          <div className="cc-header-left">
            <button className="cc-back-btn" onClick={() => {
              if (isModal && onClose) {
                onClose();
                return;
              }
              const navigatingFromItem = sessionStorage.getItem("navigatingFromItemModal") === "true";
              if (location.state?.returnUrl) {
                navigate(location.state.returnUrl, { replace: true });
              } else if (navigatingFromItem) {
                const returnPath = sessionStorage.getItem("itemModalReturnPath") || "/items";
                navigate(returnPath, { replace: true });
              }
              else navigate('/cost-centers');
            }}>
              <ArrowLeft size={18} />
            </button>
            <div style={{ width: '1px', height: '24px', background: '#e2e8f0', margin: '0 12px' }} />
            <div className="cc-header-icon">
              <Tag size={18} />
            </div>
            <h2 className="cc-title">
              {isEditing ? `Edit ${getDoctypeAlias('Cost Center')}` : "New Cost Center"}
              <span className="cc-subtitle">— {isEditing ? "Modify cost center" : "Create cost center"}</span>
            </h2>
          </div>

          {/* SAVE BUTTON AT THE TOP */}
          <button
            type="button"
            className="cc-save-btn"
            onClick={handleSubmit}
            disabled={loading || !formData.cost_center_name || !formData.company_id}
          >
            {loading ? (
              <>
                <div className="cc-spinner"></div>
                Saving...
              </>
            ) : (
              <>
                <CheckCircle2 size={16} />
                {isEditing ? "Update" : "Save"}
              </>
            )}
          </button>
        </div>

        {/* body */}
        <div className="cc-body">
          <form onSubmit={handleSubmit}>
            {/* Section 1: {getDoctypeAlias('Cost Center')} Details */}
            <div className="cc-section">
              <div className="cc-section-header">
                <div className="cc-section-number">1</div>
                <div className="cc-section-title"> {getDoctypeAlias('Cost Center')} Details </div>
              </div>
              <div className="cc-section-body">
                <div className="cc-grid-full">
                  <div className="cc-form-group">
                    <label className="cc-label cc-label-required">Cost Center Name</label>
                    <input
                      type="text"
                      className="cc-input"
                      required
                      value={formData.cost_center_name || ""}
                      onChange={(e) => handleChange("cost_center_name", e.target.value)}
                      placeholder="e.g., Marketing, R&D, Admin"
                    />
                  </div>
                  <div className="cc-form-group">
                    <label className="cc-label">Cost Center Number</label>
                    <input
                      type="text"
                      className="cc-input"
                      value={formData.cost_center_number || ""}
                      onChange={(e) => handleChange("cost_center_number", e.target.value)}
                      placeholder="Optional unique identifier"
                    />
                  </div>
                  <div className="cc-form-group">
                    <label className="cc-label">Flags</label>
                    <div className="cc-checkbox-group">
                      <label className="cc-checkbox-label">
                        <input
                          type="checkbox"
                          checked={formData.is_group}
                          onChange={(e) => handleChange("is_group", e.target.checked)}
                        />
                        Is Group
                      </label>
                      <label className="cc-checkbox-label">
                        <input
                          type="checkbox"
                          checked={formData.disabled}
                          onChange={(e) => handleChange("disabled", e.target.checked)}
                        />
                        Disabled
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Relationships */}
            <div className="cc-section">
              <div className="cc-section-header">
                <div className="cc-section-number">2</div>
                <div className="cc-section-title">Hierarchy &amp; Company</div>
              </div>
              <div className="cc-section-body">
                <div className="cc-grid-full">
                  <div className="cc-form-group">
                    <label className="cc-label">Parent Cost Center</label>
                    <SearchableSelect
                      options={costCenters}
                      value={getCostCenterName(formData.parent_cost_center_id)}
                      onChange={(val) => handleChange("parent_cost_center_id", getCostCenterId(val))}
                      placeholder="Select parent cost center..."
                      entityName="Cost Center"
                      canNavigate={false} // ? Info button removed
                    />
                  </div>

                  <div className="cc-form-group">
                    <label className="cc-label cc-label-required">Company</label>
                    <SearchableSelect
                      options={companies}
                      value={getCompanyName(formData.company_id)}
                      onChange={(val) => handleChange("company_id", getCompanyId(val))}
                      placeholder="Select company..."
                      entityName="Company"
                      canNavigate={false} // ? Info button removed
                      required={true}
                      onCreateNew={() => setShowCreateCompanyModal(true)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Sub-Modal: Create Company */}
      {showCreateCompanyModal && (
        <div className="cc-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowCreateCompanyModal(false); }}>
          <div onClick={e => e.stopPropagation()} style={{ margin: 'auto', display: 'flex', justifyContent: 'center' }}>
            <CompanyCreateModal
              isOpen={true}
              onClose={() => setShowCreateCompanyModal(false)}
              onSuccess={async (newCompany) => {
                // ? Step 1: Add a small delay to let PostgreSQL finish committing
                await new Promise(resolve => setTimeout(resolve, 200));

                // ? Step 2: Fetch fresh companies list
                await fetchCompanies();

                if (newCompany?.company_name) {
                  const freshId = getCompanyId(newCompany.company_name);
                  console.log("Fresh ID after delay:", freshId); // <-- Debug log
                  if (freshId) {
                    handleChange("company_id", freshId);
                  } else {
                    alert("Error: Newly created company couldn't be found in the database.");
                  }
                }
                setShowCreateCompanyModal(false);
              }}
              isEditing={false}
            />
          </div>
        </div>
      )}
    </>
  );
}


