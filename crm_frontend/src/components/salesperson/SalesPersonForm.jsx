import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import ItemGroupCreate from "../item/ItemGroupCreate";
import SearchableSelect from "../common/SearchableSelect";

/* --------------------------- STYLES --------------------------- */
const css = `

  .sp-page {
    width: 100%;
    height: calc(100vh - 64px);
    background: #f4f5fa;
    font-family: 'Inter', sans-serif;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    line-height: 1.5;
  }

  /* -- ACTION BAR -- */
  .sp-action-bar {
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    padding: 10px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .sp-action-bar h2 {
    font-size: 20px;
    font-weight: 600;
    color: #1e293b;
    letter-spacing: -0.3px;
  }
  .sp-action-bar .bar-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .btn-save {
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
  .btn-save:hover { background: #087a56; }
  
  .btn-cancel {
    background: #ffffff;
    color: #475569;
    border: 1px solid #cbd5e1;
    padding: 7px 20px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn-cancel:hover {
    background: #f8fafc;
    color: #0f172a;
    border-color: #94a3b8;
  }

  /* -- SCROLLABLE Body -- */
  .sp-body {
    flex: 1;
    overflow-y: auto;
    padding: 16px 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* -- SECTION CARD -- */
  .sp-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 16px 20px;
  }
  .sp-card-title {
    font-size: 16px;
    font-weight: 600;
    color: #334155;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #f1f5f9;
  }

  /* -- GRID -- */
  .sp-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px 20px;
  }
  .sp-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 20px;
  }

  /* -- FORM GROUP -- */
  .sp-form-group { display: flex; flex-direction: column; gap: 4px; }
  .sp-form-group label {
    font-size: 14px;
    font-weight: 500;
    color: #64748b;
  }
  .sp-form-group input,
  .sp-form-group select {
    font-size: 14px;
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
  .sp-form-group input:focus,
  .sp-form-group select:focus { border-color: #099268; }

  /* -- CHECKBOX ROW -- */
  .sp-checkbox-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 500;
    color: #334155;
    cursor: pointer;
    padding: 6px 0;
  }
  .sp-checkbox-row input[type="checkbox"] {
    width: 15px;
    height: 15px;
    cursor: pointer;
    accent-color: #099268;
  }

  /* -- CHILD TABLE -- */
  .sp-table-wrap {
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    margin-top: 10px;
  }
  .sp-table-header {
    background: #f8fafc;
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #e2e8f0;
  }
  .sp-table-header span {
    font-size: 18px;
    font-weight: 600;
    color: #334155;
  }
  .sp-empty-state {
    padding: 30px 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    color: #94a3b8;
    font-size: 13px;
  }
  .sp-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .sp-table thead tr { background: #f8fafc; }
  .sp-table th {
    padding: 8px 10px;
    font-size: 14px;
    font-weight: 600;
    color: #475569;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
  }
  .sp-table td {
    padding: 5px 8px;
    border-bottom: 1px solid #f1f5f9;
    font-variant-numeric: tabular-nums;
  }
  .sp-table tr:last-child td { border-bottom: none; }
  .sp-table td input,
  .sp-table td select {
    width: 100%;
    font-size: 13px;
    border: 1px solid #e2e8f0;
    border-radius: 5px;
    padding: 5px 8px;
    background: #fff;
    outline: none;
    height: 30px;
  }
  .sp-table td input:focus,
  .sp-table td select:focus { border-color: #099268; }
  .btn-remove-row {
    background: none;
    border: none;
    color: #ef4444;
    cursor: pointer;
    font-size: 15px;
    line-height: 1;
  }
  .btn-remove-row:hover { color: #b91c1c; }
  .sp-table-footer {
    padding: 8px 12px;
    background: #fff;
    border-top: 1px solid #f1f5f9;
  }
  .btn-add-row {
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
  .btn-add-row:hover { background: #f1f5f9; }
`;

/* --------------------------- GRID TABLE ----------------------- */
const GridTable = ({ title, data, columns, onAdd, onRemove, onChange }) => (
    <div className="sp-table-wrap">
        <div className="sp-table-header">
            <span>{title}</span>
        </div>

        {data.length === 0 ? (
            <div className="sp-empty-state">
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
                <table className="sp-table">
                    <thead>
                        <tr>
                            {columns.map(c => <th key={c.key}>{c.label}</th>)}
                            <th style={{ width: 36 }}>✕</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row, i) => (
                            <tr key={i}>
                                {columns.map(c => (
                                    <td key={c.key}>
                                        {c.type === "select" ? (
                                            <select value={row[c.key]} onChange={e => {
                                                if (e.target.value === "__create_new__" && c.onCreateNew) {
                                                    c.onCreateNew(i);
                                                } else {
                                                    onChange(i, c.key, e.target.value);
                                                }
                                            }}>
                                                <option value="">Select</option>
                                                {c.options.map(o => <option key={o} value={o}>{o}</option>)}
                                                {c.onCreateNew && (
                                                    <option value="__create_new__" style={{ fontWeight: "bold", color: "#2563eb" }}>
                                                        {c.createNewText || `+ Create {getDoctypeAlias('New')} ${c.label}`}
                                                    </option>
                                                )}
                                            </select>
                                        ) : (
                                            <input
                                                type={c.type}
                                                value={row[c.key]}
                                                onChange={e => onChange(i, c.key, e.target.value)}
                                            />
                                        )}
                                    </td>
                                ))}
                                <td style={{ textAlign: "center" }}>
                                    <button className="btn-remove-row" onClick={() => onRemove(i)}>✕</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}

        <div className="sp-table-footer">
            <button className="btn-add-row" onClick={onAdd}>+ Add Row</button>
        </div>
    </div>
);

let pageLoadDetected = false;

/* --------------------------- MAIN PAGE ----------------------- */
const SalesPersonForm = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState(() => {
        if (!pageLoadDetected) {
            pageLoadDetected = true;
            sessionStorage.removeItem('salesPersonCreateFormState');
        } else {
            const saved = sessionStorage.getItem('salesPersonCreateFormState');
            if (saved) {
                try {
                    return JSON.parse(saved);
                } catch (e) {
                    console.error("Error parsing saved form data:", e);
                }
            }
        }
        return {
            sales_person_name: "",
            employee_id: "",
            parent_sales_person_name: "",
            cost_centre: "",
            commission_rate: 0,
            is_group: false,
            enabled: true,
            user_id: "",
            targets: [],
            monthly_targets: [],
            quarterly_targets: [],
        };
    });

    useEffect(() => {
        sessionStorage.setItem('salesPersonCreateFormState', JSON.stringify(formData));
    }, [formData]);

    const [costCenters, setCostCenters] = useState([]);
    const [users, setUsers] = useState([]);
    const [salesPersons, setSalesPersons] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [itemGroups, setItemGroups] = useState([]);
    const [showItemGroupModal, setShowItemGroupModal] = useState(false);
    const [editingTargetIdx, setEditingTargetIdx] = useState(null);
    const [fiscalYears, setFiscalYears] = useState([]);

    const fetchItemGroups = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.get(`${API_BASE_URL}/items/groups/?limit=500`, config);
            const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
            setItemGroups(data.map(g => g.name));
        } catch (err) {
            console.error("ItemGroup Error", err);
        }
    };

    const fetchFiscalYears = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.get(`${API_BASE_URL}/fiscal-years/`, config);
            const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
            setFiscalYears(data.map(fy => fy.year_name));
        } catch (err) {
            console.error("FiscalYear Error", err);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token") || localStorage.getItem("access_token");
                const config = { headers: { Authorization: `Bearer ${token}` } };

                const [ccRes, usersRes, spRes, empRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/cost-centers`, config).catch(err => { console.error("CC Error", err); return { data: [] }; }),
                    axios.get(`${API_BASE_URL}/users`, config).catch(err => { console.error("User Error", err); return { data: [] }; }),
                    axios.get(`${API_BASE_URL}/sales-persons/`, config).catch(err => { console.error("SP Error", err); return { data: [] }; }),
                    axios.get(`${API_BASE_URL}/employees/`, config).catch(err => { console.error("Emp Error", err); return { data: [] }; })
                ]);
                setCostCenters(ccRes.data);
                setUsers(Array.isArray(usersRes.data) ? usersRes.data : usersRes.data.users || usersRes.data.data || []);
                setSalesPersons(Array.isArray(spRes.data) ? spRes.data : spRes.data.data || []);
                setEmployees(Array.isArray(empRes.data) ? empRes.data : empRes.data.data || []);
            } catch (error) {
                console.error("Error fetching form data:", error);
            }
        };
        fetchData();
        fetchItemGroups();
        fetchFiscalYears();

        if (location.state?.newCostCenter) {
            setFormData(prev => ({ ...prev, cost_centre: location.state.newCostCenter }));
            window.history.replaceState({}, '');
        }
        if (location.state?.newUser) {
            setFormData(prev => ({ ...prev, user_id: location.state.newUser }));
            window.history.replaceState({}, '');
        }
        if (location.state?.newEmployee) {
            setFormData(prev => ({ ...prev, employee_id: location.state.newEmployee }));
            window.history.replaceState({}, '');
        }
        if (location.state?.newSalesPerson) {
            setFormData(prev => ({ ...prev, parent_sales_person_name: location.state.newSalesPerson }));
            window.history.replaceState({}, '');
        }
        if (location.state?.newFiscalYear) {
            const idx = sessionStorage.getItem("sp_editing_row_idx");
            if (idx !== null) {
                setFormData(prev => {
                    const newTargets = [...prev.targets];
                    if (newTargets[idx]) {
                        newTargets[idx] = { ...newTargets[idx], fiscal_year: location.state.newFiscalYear };
                    }
                    return { ...prev, targets: newTargets };
                });
                sessionStorage.removeItem("sp_editing_row_idx");
            }
            window.history.replaceState({}, '');
        }
    }, []);

    const handleChange = e => {
        const { name, value, type, checked } = e.target;
        if (value === "create_new") {
            if (name === "cost_centre") navigate("/cost-centers/new", { state: { returnUrl: location.pathname } });
            if (name === "user_id") navigate("/users/create", { state: { returnUrl: location.pathname } });
            if (name === "employee_id") navigate("/employee-create", { state: { returnUrl: location.pathname } });
            if (name === "parent_sales_person_name") navigate("/salesperson/new", { state: { returnUrl: location.pathname } });
            return;
        }
        setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const addRow = (table, defaultRow) =>
        setFormData(prev => ({ ...prev, [table]: [...prev[table], defaultRow] }));

    const removeRow = (table, idx) =>
        setFormData(prev => ({ ...prev, [table]: prev[table].filter((_, i) => i !== idx) }));

    const handleTableChange = (table, idx, field, val) => {
        const updated = [...formData[table]];
        updated[idx][field] = val;
        setFormData(prev => ({ ...prev, [table]: updated }));
    };

    const handleSubmit = async e => {
        e.preventDefault();

        if (!formData.sales_person_name || formData.sales_person_name.trim() === "") {
            alert("Please enter Sales Person Name.");
            return;
        }

        try {
            const payload = { ...formData };
            if (payload.parent_sales_person_name === "") payload.parent_sales_person_name = null;
            else if (payload.parent_sales_person_name) payload.parent_sales_person_name = String(payload.parent_sales_person_name);

            if (payload.user_id === "") payload.user_id = null;
            else if (payload.user_id) payload.user_id = String(payload.user_id);

            if (payload.employee_id === "") payload.employee_id = null;
            else if (payload.employee_id) payload.employee_id = String(payload.employee_id);

            if (payload.cost_centre === "") payload.cost_centre = null;
            else if (payload.cost_centre) payload.cost_centre = String(payload.cost_centre);
            
            payload.commission_rate = parseFloat(payload.commission_rate) || 0;

            payload.targets = payload.targets.map(t => ({
                ...t,
                target_qty: parseFloat(t.target_qty) || 0,
                target_amount: parseFloat(t.target_amount) || 0
            }));

            payload.monthly_targets = payload.monthly_targets.map(t => {
                const target = { 
                    ...t,
                    target_qty: parseFloat(t.target_qty) || 0,
                    target_amount: parseFloat(t.target_amount) || 0
                };
                if (target.from_date === "") target.from_date = null;
                return target;
            });
            
            payload.quarterly_targets = payload.quarterly_targets.map(t => ({
                ...t,
                target_qty: parseFloat(t.target_qty) || 0,
                target_amount: parseFloat(t.target_amount) || 0
            }));

            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            await axios.post(`${API_BASE_URL}/sales-persons/`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Sales Person created successfully!");
            sessionStorage.removeItem('salesPersonCreateFormState');
            sessionStorage.setItem('newlyCreatedSalesPerson', formData.sales_person_name);
            if (location.state?.returnUrl) {
                navigate(location.state.returnUrl, { state: { newSalesPerson: formData.sales_person_name }, replace: true });
            } else {
                navigate("/salesperson");
            }
        } catch (err) {
            console.error(err);
            let msg = "Error saving Sales Person. Check the console.";
            if (err.response?.data?.detail) {
                if (Array.isArray(err.response.data.detail)) {
                    msg = err.response.data.detail.map(d => `${d.loc.join('.')}: ${d.msg}`).join('\n');
                } else {
                    msg = err.response.data.detail;
                }
            }
            alert(msg);
        }
    };

    return (
        <>
            <style>{css}</style>
            <div className="sp-page">

                {/* -- Action Bar -- */}
                <div className="sp-action-bar">
                    <h2>New Sales Person</h2>
                    <div className="bar-right">
                        <button className="btn-cancel" onClick={() => {
                            sessionStorage.removeItem('salesPersonCreateFormState');
                            if (location.state?.returnUrl) {
                                navigate(location.state.returnUrl, { replace: true });
                            } else {
                                navigate("/salesperson");
                            }
                        }}>Cancel</button>
                        <button className="btn-save" onClick={handleSubmit}>Save</button>
                    </div>
                </div>

                {/* -- Scrollable Body -- */}
                <div className="sp-body">

                    {/* Card 1 — Name and Employee ID */}
                    <div className="sp-card">
                        <div className="sp-card-title">Name and Employee ID</div>
                        <div className="sp-grid-2">
                            <div className="sp-form-group">
                                <label>Sales Person Name <span style={{ color: "#ef4444" }}>*</span></label>
                                <input
                                    type="text"
                                    name="sales_person_name"
                                    value={formData.sales_person_name}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="sp-form-group">
                                <label>Employee</label>
                                <SearchableSelect
                                    value={formData.employee_id || ""}
                                    onChange={(val) => handleChange({ target: { name: "employee_id", value: val } })}
                                    options={employees.map(e => ({
                                        value: e.id || e.employee_id,
                                        label: e.employee_name || (e.first_name ? `${e.first_name || ''} ${e.last_name || ''}`.trim() : (e.name || e.id || e.employee_id))
                                    }))}
                                    placeholder="Select Employee"
                                    onCreateNew={() => navigate("/employee-create", { state: { returnUrl: location.pathname } })}
                                    createNewText={`+ Create New ${getDoctypeAlias('Employee')}`}
                                />
                            </div>
                            <div className="sp-form-group">
                                <label>Parent Sales Person</label>
                                <SearchableSelect
                                    value={formData.parent_sales_person_name || ""}
                                    onChange={(val) => handleChange({ target: { name: "parent_sales_person_name", value: val } })}
                                    options={salesPersons.filter(sp => sp.is_group).map(sp => ({
                                        value: sp.sales_person_name,
                                        label: sp.sales_person_name
                                    }))}
                                    placeholder="Select Parent Sales Person"
                                    onCreateNew={() => navigate("/salesperson/new", { state: { returnUrl: location.pathname } })}
                                    createNewText={`+ Create New ${getDoctypeAlias('Sales Person')}`}
                                />
                            </div>
                            <div className="sp-form-group">
                                <label>Cost Centre</label>
                                <SearchableSelect
                                    value={formData.cost_centre || ""}
                                    onChange={(val) => handleChange({ target: { name: "cost_centre", value: val } })}
                                    options={costCenters.map(cc => ({
                                        value: cc.cost_center_name,
                                        label: cc.cost_center_name
                                    }))}
                                    placeholder="Select Cost Centre"
                                    onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: location.pathname } })}
                                    createNewText={`+ Create New ${getDoctypeAlias('Cost Center')}`}
                                />
                            </div>
                            <div className="sp-form-group">
                                <label>Commission Rate</label>
                                <input
                                    type="number"
                                    name="commission_rate"
                                    value={formData.commission_rate}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="sp-form-group">
                                <label>User</label>
                                <SearchableSelect
                                    value={formData.user_id || ""}
                                    onChange={(val) => handleChange({ target: { name: "user_id", value: val } })}
                                    options={users.map(u => ({
                                        value: u.id || u.user_id,
                                        label: u.full_name || u.first_name || u.username || u.name || u.email || u.id || u.user_id
                                    }))}
                                    placeholder="Select User"
                                    onCreateNew={() => navigate("/users/create", { state: { returnUrl: location.pathname } })}
                                    createNewText={`+ Create New ${getDoctypeAlias('User')}`}
                                />
                            </div>
                        </div>

                        {/* Checkboxes vertically stacked */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
                            <label className="sp-checkbox-row">
                                <input type="checkbox" name="is_group" checked={formData.is_group} onChange={handleChange} />
                                Is Group
                            </label>
                            <label className="sp-checkbox-row">
                                <input type="checkbox" name="enabled" checked={formData.enabled} onChange={handleChange} />
                                Enabled
                            </label>
                        </div>
                    </div>

                    {/* Card 2 — Sales Person Targets */}
                    <div className="sp-card">
                        <div className="sp-card-title">Sales Person Targets</div>
                        <GridTable
                            title="Targets"
                            data={formData.targets}
                            columns={[
                                {
                                    key: "item_group",
                                    label: "Item Group",
                                    type: "select",
                                    options: itemGroups,
                                    onCreateNew: (idx) => {
                                        setEditingTargetIdx(idx);
                                        setShowItemGroupModal(true);
                                    },
                                    createNewText: "+ Create New {getDoctypeAlias('Item Group')}"
                                },
                                {
                                    key: "fiscal_year",
                                    label: "Fiscal Year",
                                    type: "select",
                                    options: fiscalYears,
                                    onCreateNew: (idx) => {
                                        sessionStorage.setItem("sp_editing_row_idx", idx);
                                        navigate("/fiscal-year/new", { state: { returnUrl: location.pathname } });
                                    },
                                    createNewText: "+ Create New {getDoctypeAlias('Fiscal Year')}"
                                },
                                { key: "target_qty", label: "Target Qty", type: "number" },
                                { key: "target_amount", label: "Target Amount", type: "number" },
                                { key: "target_distribution", label: "Distribution", type: "select", options: ["Monthly", "Quarterly", "Yearly"] },
                            ]}
                            onAdd={() => addRow("targets", { item_group: "", fiscal_year: "", target_qty: 0, target_amount: 0, target_distribution: "Monthly" })}
                            onRemove={idx => removeRow("targets", idx)}
                            onChange={(idx, key, val) => handleTableChange("targets", idx, key, val)}
                        />
                    </div>

                </div>
            </div>

            {/* Item Group Create Modal */}
            {showItemGroupModal && (
                <ItemGroupCreate
                    isOpen={showItemGroupModal}
                    onClose={() => setShowItemGroupModal(false)}
                    onSuccess={async (newGroup) => {
                        await fetchItemGroups();
                        setShowItemGroupModal(false);
                        if (editingTargetIdx !== null) {
                            setFormData(prev => {
                                const newTargets = [...prev.targets];
                                if (newTargets[editingTargetIdx]) {
                                    newTargets[editingTargetIdx].item_group = newGroup.name || newGroup;
                                }
                                return { ...prev, targets: newTargets };
                            });
                            setEditingTargetIdx(null);
                        }
                    }}
                    navigate={navigate}
                />
            )}
        </>
    );
};

export default SalesPersonForm;


