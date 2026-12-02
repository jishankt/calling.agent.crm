import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "../company/CompanyCreateModal";

/* --------------------------- STYLES --------------------------- */
const css = `

  .fy-page {
    width: 100%;
    height: calc(100vh - 64px);
    background: #f4f5fa;
    font-family: 'Inter', sans-serif;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* -- ACTION BAR -- */
  .fy-action-bar {
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    padding: 10px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .fy-action-bar h2 {
    font-size: 20px;
    font-weight: 600;
    color: #1e293b;
    letter-spacing: -0.3px;
  }
  .fy-action-bar .bar-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .btn-fy-save {
    background: #099268;
    color: #fff;
    border: none;
    padding: 7px 20px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
  }
  .btn-fy-save:hover { background: #087a56; }
  .btn-fy-cancel {
    background: none;
    color: #64748b;
    border: 1px solid #e2e8f0;
    padding: 7px 16px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.12s;
  }
  .btn-fy-cancel:hover { background: #f1f5f9; }

  /* -- SCROLLABLE Body -- */
  .fy-body {
    flex: 1;
    overflow-y: auto;
    padding: 16px 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* -- SECTION CARD -- */
  .fy-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 16px 20px;
  }
  .fy-card-title {
    font-size: 14px;
    font-weight: 600;
    color: #334155;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #f1f5f9;
  }

  /* -- GRID -- */
  .fy-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 20px;
  }

  /* -- FORM GROUP -- */
  .fy-form-group { display: flex; flex-direction: column; gap: 4px; }
  .fy-form-group label {
    font-size: 13px;
    font-weight: 500;
    color: #64748b;
  }
  .fy-form-group input[type="text"],
  .fy-form-group input[type="date" onClick={(e) => { try { e.target.showPicker(); } catch {} }}] {
    font-size: 13px;
    font-weight: 400;
    color: #1e293b;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 6px 10px;
    background: #fff;
    outline: none;
    transition: border-color 0.15s;
    height: 32px;
  }
  .fy-form-group input[type="text"]:focus,
  .fy-form-group input[type="date" onClick={(e) => { try { e.target.showPicker(); } catch {} }}]:focus { border-color: #099268; }
  
  .fy-form-group input[type="date" onClick={(e) => { try { e.target.showPicker(); } catch {} }}] {
    position: relative;
  }
  .fy-form-group input[type="date" onClick={(e) => { try { e.target.showPicker(); } catch {} }}]::-webkit-calendar-picker-indicator {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
    background: transparent;
  }

  .fy-helper-text {
    font-size: 11px;
    color: #94a3b8;
    margin-top: 2px;
  }

  /* -- CHECKBOX ROW -- */
  .fy-checkbox-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 500;
    color: #334155;
    cursor: pointer;
    padding: 4px 0;
  }
  .fy-checkbox-row input[type="checkbox"] {
    width: 15px;
    height: 15px;
    cursor: pointer;
    accent-color: #099268;
  }

  /* -- CHILD TABLE -- */
  .fy-table-wrap {
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    margin-top: 10px;
  }
  .fy-table-header {
    background: #f8fafc;
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #e2e8f0;
  }
  .fy-table-header span {
    font-size: 13px;
    font-weight: 600;
    color: #334155;
  }
  .fy-empty-state {
    padding: 30px 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    color: #94a3b8;
    font-size: 13px;
  }
  .fy-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .fy-table thead tr { background: #f8fafc; }
  .fy-table th {
    padding: 8px 10px;
    font-size: 13px;
    font-weight: 600;
    color: #475569;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
  }
  .fy-table td {
    padding: 5px 8px;
    border-bottom: 1px solid #f1f5f9;
    color: #64748b;
    font-size: 13px;
  }
  .fy-table tr:last-child td { border-bottom: none; }
  .fy-table td select {
    width: 100%;
    font-size: 13px;
    border: 1px solid #e2e8f0;
    border-radius: 5px;
    padding: 5px 8px;
    background: #fff;
    outline: none;
    height: 30px;
    color: #1e293b;
  }
  .fy-table td select:focus { border-color: #099268; }
  .btn-fy-remove-row {
    background: none;
    border: none;
    color: #ef4444;
    cursor: pointer;
    font-size: 15px;
    line-height: 1;
  }
  .btn-fy-remove-row:hover { color: #b91c1c; }
  .fy-table-footer {
    padding: 8px 12px;
    background: #fff;
    border-top: 1px solid #f1f5f9;
  }
  .btn-fy-add-row {
    background: none;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 5px 14px;
    font-size: 13px;
    font-weight: 500;
    color: #475569;
    cursor: pointer;
    transition: background 0.12s;
  }
  .btn-fy-add-row:hover { background: #f1f5f9; }

  .req-star { color: #ef4444; margin-left: 2px; }
`;

/* --------------------------- MAIN COMPONENT ------------------- */
const FiscalYearForm = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState({
        year_name: "",
        disabled: false,
        is_short_long_year: false,
        year_start_date: "",
        year_end_date: "",
        companies: [],
    });

    const [companyList, setCompanyList] = useState([]);
    const [showCompanyModal, setShowCompanyModal] = useState(false);

    /* -- Fetch companies on mount -- */
    const fetchCompanies = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await axios.get(`${API_BASE_URL}/companies`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
            setCompanyList(data.map(c => c.company_name));
        } catch (err) {
            console.error("Companies fetch error:", err);
        }
    };

    useEffect(() => { fetchCompanies(); }, []);

    /* -- Handlers -- */
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const addCompanyRow = () =>
        setFormData(prev => ({ ...prev, companies: [...prev.companies, { company: "" }] }));

    const removeCompanyRow = (idx) =>
        setFormData(prev => ({ ...prev, companies: prev.companies.filter((_, i) => i !== idx) }));

    const updateCompanyRow = (idx, value) => {
        const updated = [...formData.companies];
        updated[idx].company = value;
        setFormData(prev => ({ ...prev, companies: updated }));
    };

    /* -- Submit -- */
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.year_name.trim()) { alert("Year Name is required."); return; }
        if (!formData.year_start_date) { alert("Year Start Date is required."); return; }
        if (!formData.year_end_date) { alert("Year End Date is required."); return; }
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            await axios.post(`${API_BASE_URL}/fiscal-years/`, formData, {
                headers: { Authorization: `Bearer ${token}` },
            });
            alert("Fiscal Year created successfully!");
            if (location.state?.returnUrl) {
                navigate(location.state.returnUrl, { state: { newFiscalYear: formData.year_name }, replace: true });
            } else {
                navigate(-1);
            }
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.detail || "Error saving Fiscal Year.";
            alert(typeof msg === "string" ? msg : JSON.stringify(msg));
        }
    };

    return (
        <>
            <style>{css}</style>
            <div className="fy-page">

                {/* -- Action Bar -- */}
                <div className="fy-action-bar">
                    <h2>New Fiscal Year</h2>
                    <div className="bar-right">
                        <button className="btn-fy-cancel" onClick={() => navigate(-1)}>Cancel</button>
                        <button className="btn-fy-save" onClick={handleSubmit}>Save</button>
                    </div>
                </div>

                {/* -- Scrollable Body -- */}
                <div className="fy-body">

                    {/* Card — Fiscal Year Details */}
                    <div className="fy-card">
                        <div className="fy-card-title"> {getDoctypeAlias('Fiscal Year')} Details </div>

                        {/* Year Name */}
                        <div className="fy-grid-2" style={{ marginBottom: 14 }}>
                            <div className="fy-form-group">
                                <label>Year Name <span className="req-star">*</span></label>
                                <input
                                    type="text"
                                    name="year_name"
                                    value={formData.year_name}
                                    onChange={handleChange}
                                    placeholder="e.g. 2025-2026"
                                />
                            </div>
                        </div>

                        {/* Checkboxes */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                            <label className="fy-checkbox-row">
                                <input type="checkbox" name="disabled" checked={formData.disabled} onChange={handleChange} />
                                Disabled
                            </label>
                            <label className="fy-checkbox-row">
                                <input type="checkbox" name="is_short_long_year" checked={formData.is_short_long_year} onChange={handleChange} />
                                Is Short/Long Year
                            </label>
                            <span className="fy-helper-text" style={{ marginLeft: 23 }}>More/Less than 12 months.</span>
                        </div>

                        {/* Dates */}
                        <div className="fy-grid-2">
                            <div className="fy-form-group">
                                <label>Year Start Date <span className="req-star">*</span></label>
                                <input
                                    type="date" onClick={(e) => { try { e.target.showPicker(); } catch {} }}
                                    name="year_start_date"
                                    value={formData.year_start_date}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="fy-form-group">
                                <label>Year End Date <span className="req-star">*</span></label>
                                <input
                                    type="date" onClick={(e) => { try { e.target.showPicker(); } catch {} }}
                                    name="year_end_date"
                                    value={formData.year_end_date}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Card — Companies */}
                    <div className="fy-card">
                        <div className="fy-card-title">Companies</div>

                        <div className="fy-table-wrap">
                            <div className="fy-table-header">
                                <span>Companies</span>
                            </div>

                            {formData.companies.length === 0 ? (
                                <div className="fy-empty-state">
                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5">
                                        <rect x="3" y="3" width="18" height="18" rx="2" />
                                        <line x1="3" y1="9" x2="21" y2="9" />
                                        <line x1="3" y1="15" x2="21" y2="15" />
                                        <line x1="9" y1="21" x2="9" y2="9" />
                                    </svg>
                                    <span>No rows added yet</span>
                                </div>
                            ) : (
                                <div style={{ overflowX: "auto" }}>
                                    <table className="fy-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: 48, textAlign: "center" }}>No.</th>
                                                <th>Company</th>
                                                <th style={{ width: 36 }}>✕</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {formData.companies.map((row, i) => (
                                                <tr key={i}>
                                                    <td style={{ textAlign: "center", color: "#94a3b8" }}>{i + 1}</td>
                                                    <td>
                                                        <select
                                                            value={row.company}
                                                            onChange={e => {
                                                                if (e.target.value === "__create_new__") {
                                                                    setShowCompanyModal(true);
                                                                } else {
                                                                    updateCompanyRow(i, e.target.value);
                                                                }
                                                            }}
                                                        >
                                                            <option value="">Select Company</option>
                                                            {companyList.map(name => (
                                                                <option key={name} value={name}>{name}</option>
                                                            ))}
                                                            <option value="__create_new__" style={{ fontWeight: "bold", color: "#2563eb" }}>+ Create New {getDoctypeAlias('Company')}</option>
                                                        </select>
                                                    </td>
                                                    <td style={{ textAlign: "center" }}>
                                                        <button className="btn-fy-remove-row" onClick={() => removeCompanyRow(i)}>✕</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            <div className="fy-table-footer">
                                <button className="btn-fy-add-row" onClick={addCompanyRow}>+ Add Row</button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Company Create Modal */}
            {showCompanyModal && (
                <CompanyCreateModal
                    isOpen={showCompanyModal}
                    onClose={() => setShowCompanyModal(false)}
                    onSubmit={async (newCompany) => {
                        await fetchCompanies();
                        setShowCompanyModal(false);
                    }}
                />
            )}
        </>
    );
};

export default FiscalYearForm;


