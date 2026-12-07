import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import ItemGroupCreate from "../item/ItemGroupCreate";
import SearchableSelect from "../common/SearchableSelect";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import {
    CheckCircle2,
    AlertCircle,
    Plus,
    Trash2,
    Layers,
    Settings,
    MoreVertical
} from "lucide-react";

let pageLoadDetected = false;

/* --------------------------- MAIN PAGE ----------------------- */
const SalesPersonForm = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState(() => {
        if (!pageLoadDetected) {
            pageLoadDetected = true;
            sessionStorage.removeItem("salesPersonCreateFormState");
        } else {
            const saved = sessionStorage.getItem("salesPersonCreateFormState");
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
            custom_fields: {},
        };
    });

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

    const salesPersonCustom = useDocTypeCustomization("Sales Person", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields,
    });

    const handleOpenCustomize = () => {
        const formEl = document.getElementById("sales-person-form");
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    const handleCustomFieldChange = (fieldname, value) => {
        setFormData(prev => ({
            ...prev,
            custom_fields: {
                ...(prev.custom_fields || {}),
                [fieldname]: value
            }
        }));
    };

    const renderCustomFieldsForSection = (sectionKey) => {
        const fields = salesPersonCustom?.getSectionCustomFields(sectionKey) || [];
        return fields.map((cf) => (
            <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname}>
                <DynamicCustomField
                    field={cf}
                    value={formData.custom_fields?.[cf.fieldname]}
                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                    disabled={cf.read_only}
                />
            </div>
        ));
    };

    useEffect(() => {
        sessionStorage.setItem("salesPersonCreateFormState", JSON.stringify(formData));
    }, [formData]);

    const [costCenters, setCostCenters] = useState([]);
    const [users, setUsers] = useState([]);
    const [salesPersons, setSalesPersons] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [itemGroups, setItemGroups] = useState([]);
    const [showItemGroupModal, setShowItemGroupModal] = useState(false);
    const [editingTargetIdx, setEditingTargetIdx] = useState(null);
    const [fiscalYears, setFiscalYears] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchItemGroups = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.get(`${API_BASE_URL}/items/groups/?limit=500`, config);
            const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
            setItemGroups(data.map((g) => g.name));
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
            setFiscalYears(data.map((fy) => fy.year_name));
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
                    axios.get(`${API_BASE_URL}/cost-centers`, config).catch((err) => {
                        console.error("CC Error", err);
                        return { data: [] };
                    }),
                    axios.get(`${API_BASE_URL}/users`, config).catch((err) => {
                        console.error("User Error", err);
                        return { data: [] };
                    }),
                    axios.get(`${API_BASE_URL}/sales-persons/`, config).catch((err) => {
                        console.error("SP Error", err);
                        return { data: [] };
                    }),
                    axios.get(`${API_BASE_URL}/employees/`, config).catch((err) => {
                        console.error("Emp Error", err);
                        return { data: [] };
                    }),
                ]);
                setCostCenters(ccRes.data || []);
                setUsers(
                    Array.isArray(usersRes.data)
                        ? usersRes.data
                        : usersRes.data.users || usersRes.data.data || []
                );
                setSalesPersons(
                    Array.isArray(spRes.data) ? spRes.data : spRes.data.data || []
                );
                setEmployees(
                    Array.isArray(empRes.data) ? empRes.data : empRes.data.data || []
                );
            } catch (err) {
                console.error("Error fetching form data:", err);
            }
        };
        fetchData();
        fetchItemGroups();
        fetchFiscalYears();

        if (location.state?.newCostCenter) {
            setFormData((prev) => ({ ...prev, cost_centre: location.state.newCostCenter }));
            window.history.replaceState({}, "");
        }
        if (location.state?.newUser) {
            setFormData((prev) => ({ ...prev, user_id: location.state.newUser }));
            window.history.replaceState({}, "");
        }
        if (location.state?.newEmployee) {
            setFormData((prev) => ({ ...prev, employee_id: location.state.newEmployee }));
            window.history.replaceState({}, "");
        }
        if (location.state?.newSalesPerson) {
            setFormData((prev) => ({
                ...prev,
                parent_sales_person_name: location.state.newSalesPerson,
            }));
            window.history.replaceState({}, "");
        }
        if (location.state?.newFiscalYear) {
            const idx = sessionStorage.getItem("sp_editing_row_idx");
            if (idx !== null) {
                setFormData((prev) => {
                    const newTargets = [...prev.targets];
                    if (newTargets[idx]) {
                        newTargets[idx] = {
                            ...newTargets[idx],
                            fiscal_year: location.state.newFiscalYear,
                        };
                    }
                    return { ...prev, targets: newTargets };
                });
                sessionStorage.removeItem("sp_editing_row_idx");
            }
            window.history.replaceState({}, "");
        }
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (value === "create_new") {
            if (name === "cost_centre")
                navigate("/cost-centers/new", { state: { returnUrl: location.pathname } });
            if (name === "user_id")
                navigate("/users/create", { state: { returnUrl: location.pathname } });
            if (name === "employee_id")
                navigate("/employee-create", { state: { returnUrl: location.pathname } });
            if (name === "parent_sales_person_name")
                navigate("/salesperson/new", { state: { returnUrl: location.pathname } });
            return;
        }
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const addRow = (table, defaultRow) =>
        setFormData((prev) => ({ ...prev, [table]: [...prev[table], defaultRow] }));

    const removeRow = (table, idx) =>
        setFormData((prev) => ({
            ...prev,
            [table]: prev[table].filter((_, i) => i !== idx),
        }));

    const handleTableChange = (table, idx, field, val) => {
        const updated = [...formData[table]];
        updated[idx][field] = val;
        setFormData((prev) => ({ ...prev, [table]: updated }));
    };

    const handleCancel = () => {
        sessionStorage.removeItem("salesPersonCreateFormState");
        if (location.state?.returnUrl) {
            navigate(location.state.returnUrl, { replace: true });
        } else {
            navigate("/salesperson");
        }
    };

    const handleSubmit = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        setError("");
        setSuccess("");

        if (!formData.sales_person_name || formData.sales_person_name.trim() === "") {
            setError("Please enter Sales Person Name.");
            alert("Please enter Sales Person Name.");
            return;
        }

        try {
            setLoading(true);
            const payload = { ...formData };
            if (payload.parent_sales_person_name === "") payload.parent_sales_person_name = null;
            else if (payload.parent_sales_person_name)
                payload.parent_sales_person_name = String(payload.parent_sales_person_name);

            if (payload.user_id === "") payload.user_id = null;
            else if (payload.user_id) payload.user_id = String(payload.user_id);

            if (payload.employee_id === "") payload.employee_id = null;
            else if (payload.employee_id) payload.employee_id = String(payload.employee_id);

            if (payload.cost_centre === "") payload.cost_centre = null;
            else if (payload.cost_centre) payload.cost_centre = String(payload.cost_centre);

            payload.commission_rate = parseFloat(payload.commission_rate) || 0;

            payload.targets = payload.targets.map((t) => ({
                ...t,
                target_qty: parseFloat(t.target_qty) || 0,
                target_amount: parseFloat(t.target_amount) || 0,
            }));

            payload.monthly_targets = payload.monthly_targets.map((t) => {
                const target = {
                    ...t,
                    target_qty: parseFloat(t.target_qty) || 0,
                    target_amount: parseFloat(t.target_amount) || 0,
                };
                if (target.from_date === "") target.from_date = null;
                return target;
            });

            payload.quarterly_targets = payload.quarterly_targets.map((t) => ({
                ...t,
                target_qty: parseFloat(t.target_qty) || 0,
                target_amount: parseFloat(t.target_amount) || 0,
            }));

            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            await axios.post(`${API_BASE_URL}/sales-persons/`, payload, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setSuccess("Sales Person created successfully!");
            alert("Sales Person created successfully!");
            sessionStorage.removeItem("salesPersonCreateFormState");
            sessionStorage.setItem("newlyCreatedSalesPerson", formData.sales_person_name);
            const returnUrl = location.state?.returnUrl || sessionStorage.getItem("salesPersonReturnUrl");
            if (returnUrl) {
                sessionStorage.removeItem("salesPersonReturnUrl");
                navigate(returnUrl, {
                    state: { newSalesPerson: formData.sales_person_name },
                    replace: true,
                });
            } else {
                navigate("/salesperson");
            }
        } catch (err) {
            console.error(err);
            let msg = "Error saving Sales Person. Check the console.";
            if (err.response?.data?.detail) {
                if (Array.isArray(err.response.data.detail)) {
                    msg = err.response.data.detail
                        .map((d) => `${d.loc.join(".")}: ${d.msg}`)
                        .join("\n");
                } else {
                    msg = err.response.data.detail;
                }
            }
            setError(msg);
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="clp-page">
                {/* ── 1. STICKY PAGE TOP HEADER (48px standard) ── */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={handleCancel}
                            title="Go Back"
                        >
                            <div className="green-box">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 1024 1024"
                                    className="back-arrow-icon"
                                >
                                    <path
                                        d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                                        fill="#ffffff"
                                    />
                                    <path
                                        d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                                        fill="#ffffff"
                                    />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div className="clp-title-row">
                            <h1 className="clp-title">
                                New {getDoctypeAlias("Sales Person")}
                            </h1>
                            <span className="clp-status-pill warning">
                                <span className="clp-status-dot" />
                                Not Saved
                            </span>
                        </div>
                    </div>

                    <div
                        className="clp-header-actions"
                        style={{ display: "flex", alignItems: "center", gap: "8px" }}
                    >
                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={handleCancel}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <div style={{ position: "relative" }}>
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "6px 8px" }}
                                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                                title="More Actions"
                            >
                                <MoreVertical size={16} />
                            </button>
                            {isMoreMenuOpen && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: "100%",
                                        right: 0,
                                        marginTop: "4px",
                                        background: "#ffffff",
                                        border: "1px solid #e2e8f0",
                                        borderRadius: "8px",
                                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                        zIndex: 50,
                                        minWidth: "160px",
                                        padding: "4px"
                                    }}
                                >
                                    <div
                                        onClick={() => { setIsMoreMenuOpen(false); handleOpenCustomize(); }}
                                        style={{
                                            padding: "8px 12px",
                                            fontSize: "13px",
                                            cursor: "pointer",
                                            borderRadius: "6px",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            color: "#1e293b"
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                    >
                                        <Settings size={14} /> Customize Form
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSubmit}
                            disabled={loading}
                            title="Save Sales Person"
                        >
                            <span className="button-outer">
                                <span className="button-inner">
                                    <span>
                                        {loading ? (
                                            <>
                                                <div
                                                    className="clp-spinner"
                                                    style={{
                                                        width: "13px",
                                                        height: "13px",
                                                        border: "2px solid rgba(255,255,255,0.3)",
                                                        borderRadius: "50%",
                                                        borderTopColor: "#fff",
                                                        animation: "spin 0.8s linear infinite",
                                                        display: "inline-block",
                                                    }}
                                                />
                                                <span className="save-text-desktop">Saving...</span>
                                                <span className="save-text-mobile">Saving...</span>
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle2 size={13} strokeWidth={2.5} />
                                                <span className="save-text-desktop">Save</span>
                                                <span className="save-text-mobile">Save</span>
                                            </>
                                        )}
                                    </span>
                                </span>
                            </span>
                        </button>
                    </div>
                </header>

                {/* ── 2. WORKSPACE / MAIN BODY ── */}
                <div className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-main-content-layout">
                            <div className="clp-form-column">
                                {error && (
                                    <div
                                        className="st-alert-error"
                                        style={{
                                            background: "#fef2f2",
                                            border: "1px solid #fecaca",
                                            color: "#991b1b",
                                            padding: "10px 14px",
                                            borderRadius: "8px",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px",
                                            fontSize: "13px",
                                            marginBottom: "16px",
                                        }}
                                    >
                                        <AlertCircle size={16} />
                                        <span style={{ flex: 1 }}>{error}</span>
                                        <button
                                            type="button"
                                            onClick={() => setError("")}
                                            style={{
                                                background: "none",
                                                border: "none",
                                                cursor: "pointer",
                                                color: "inherit",
                                            }}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                )}
                                {success && (
                                    <div
                                        className="st-alert-success"
                                        style={{
                                            background: "#f0fdf4",
                                            border: "1px solid #bbf7d0",
                                            color: "#166534",
                                            padding: "10px 14px",
                                            borderRadius: "8px",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px",
                                            fontSize: "13px",
                                            marginBottom: "16px",
                                        }}
                                    >
                                        <CheckCircle2 size={16} />
                                        <span>{success}</span>
                                    </div>
                                )}

                                <form
                                    id="sales-person-form"
                                    className="clp-form-cards-wrapper"
                                    onSubmit={handleSubmit}
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "16px",
                                        width: "100%",
                                    }}
                                >
                                    {/* ── SECTION 01: NAME & EMPLOYEE DETAILS ── */}
                                    {!salesPersonCustom?.isSectionHidden('sales_person_details') && (
                                        <div className="clp-section-card" data-section="sales_person_details">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {salesPersonCustom?.getSectionProperty('sales_person_details', { label: `${getDoctypeAlias("Sales Person")} Details` })?.label || `${getDoctypeAlias("Sales Person")} Details`}
                                                        </h3>
                                                        <p className="clp-section-desc">
                                                            Define sales person identification, associated employee, organizational hierarchy, and cost centre
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="clp-section-body">
                                                <div className="clp-grid-2">
                                                    {/* Sales Person Name */}
                                                    {!salesPersonCustom?.isFieldHidden('sales_person_name') && (
                                                        <div className="clp-form-group" data-fieldname="sales_person_name" data-fieldtype="Data" data-original-label="Sales Person Name" data-required="true">
                                                            <label className="clp-label">
                                                                {salesPersonCustom?.getFieldProperty('sales_person_name', { label: 'Sales Person Name' })?.label || 'Sales Person Name'}
                                                                {salesPersonCustom?.isFieldRequired('sales_person_name', true) && <span className="clp-required-star">*</span>}
                                                            </label>
                                                            <input
                                                                type="text"
                                                                className="clp-input"
                                                                name="sales_person_name"
                                                                value={formData.sales_person_name}
                                                                onChange={handleChange}
                                                                placeholder={salesPersonCustom?.getFieldProperty('sales_person_name', { placeholder: 'e.g. John Doe, East Coast Lead' })?.placeholder || 'e.g. John Doe, East Coast Lead'}
                                                                required={salesPersonCustom?.isFieldRequired('sales_person_name', true)}
                                                                disabled={salesPersonCustom?.isFieldReadOnly('sales_person_name')}
                                                            />
                                                        </div>
                                                    )}

                                                    {/* Employee */}
                                                    {!salesPersonCustom?.isFieldHidden('employee_id') && (
                                                        <div className="clp-form-group" data-fieldname="employee_id" data-fieldtype="Link" data-original-label="Employee">
                                                            <label className="clp-label">
                                                                {salesPersonCustom?.getFieldProperty('employee_id', { label: 'Employee' })?.label || 'Employee'}
                                                                {salesPersonCustom?.isFieldRequired('employee_id', false) && <span className="clp-required-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                className="clp-input"
                                                                value={formData.employee_id || ""}
                                                                onChange={(val) =>
                                                                    handleChange({
                                                                        target: { name: "employee_id", value: val },
                                                                    })
                                                                }
                                                                options={employees.map((e) => ({
                                                                    value: e.id || e.employee_id,
                                                                    label:
                                                                        e.employee_name ||
                                                                        (e.first_name
                                                                            ? `${e.first_name || ""} ${e.last_name || ""}`.trim()
                                                                            : e.name || e.id || e.employee_id),
                                                                }))}
                                                                placeholder={salesPersonCustom?.getFieldProperty('employee_id', { placeholder: 'Select Employee' })?.placeholder || 'Select Employee'}
                                                                onCreateNew={() =>
                                                                    navigate("/employee-create", {
                                                                        state: { returnUrl: location.pathname },
                                                                    })
                                                                }
                                                                createNewText={`+ Create New ${getDoctypeAlias("Employee")}`}
                                                                disabled={salesPersonCustom?.isFieldReadOnly('employee_id')}
                                                            />
                                                        </div>
                                                    )}

                                                    {/* Parent Sales Person */}
                                                    {!salesPersonCustom?.isFieldHidden('parent_sales_person_name') && (
                                                        <div className="clp-form-group" data-fieldname="parent_sales_person_name" data-fieldtype="Link" data-original-label="Parent Sales Person">
                                                            <label className="clp-label">
                                                                {salesPersonCustom?.getFieldProperty('parent_sales_person_name', { label: 'Parent Sales Person' })?.label || 'Parent Sales Person'}
                                                                {salesPersonCustom?.isFieldRequired('parent_sales_person_name', false) && <span className="clp-required-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                className="clp-input"
                                                                value={formData.parent_sales_person_name || ""}
                                                                onChange={(val) =>
                                                                    handleChange({
                                                                        target: { name: "parent_sales_person_name", value: val },
                                                                    })
                                                                }
                                                                options={salesPersons
                                                                    .filter((sp) => sp.is_group)
                                                                    .map((sp) => ({
                                                                        value: sp.sales_person_name,
                                                                        label: sp.sales_person_name,
                                                                    }))}
                                                                placeholder={salesPersonCustom?.getFieldProperty('parent_sales_person_name', { placeholder: 'Select Parent Sales Person' })?.placeholder || 'Select Parent Sales Person'}
                                                                onCreateNew={() =>
                                                                    navigate("/salesperson/new", {
                                                                        state: { returnUrl: location.pathname },
                                                                    })
                                                                }
                                                                createNewText={`+ Create New ${getDoctypeAlias("Sales Person")}`}
                                                                disabled={salesPersonCustom?.isFieldReadOnly('parent_sales_person_name')}
                                                            />
                                                        </div>
                                                    )}

                                                    {/* Cost Centre */}
                                                    {!salesPersonCustom?.isFieldHidden('cost_centre') && (
                                                        <div className="clp-form-group" data-fieldname="cost_centre" data-fieldtype="Link" data-original-label="Cost Centre">
                                                            <label className="clp-label">
                                                                {salesPersonCustom?.getFieldProperty('cost_centre', { label: 'Cost Centre' })?.label || 'Cost Centre'}
                                                                {salesPersonCustom?.isFieldRequired('cost_centre', false) && <span className="clp-required-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                className="clp-input"
                                                                value={formData.cost_centre || ""}
                                                                onChange={(val) =>
                                                                    handleChange({
                                                                        target: { name: "cost_centre", value: val },
                                                                    })
                                                                }
                                                                options={costCenters.map((cc) => ({
                                                                    value: cc.cost_center_name,
                                                                    label: cc.cost_center_name,
                                                                }))}
                                                                placeholder={salesPersonCustom?.getFieldProperty('cost_centre', { placeholder: 'Select Cost Centre' })?.placeholder || 'Select Cost Centre'}
                                                                onCreateNew={() =>
                                                                    navigate("/cost-centers/new", {
                                                                        state: { returnUrl: location.pathname },
                                                                    })
                                                                }
                                                                createNewText={`+ Create New ${getDoctypeAlias("Cost Center")}`}
                                                                disabled={salesPersonCustom?.isFieldReadOnly('cost_centre')}
                                                            />
                                                        </div>
                                                    )}

                                                    {/* Commission Rate */}
                                                    {!salesPersonCustom?.isFieldHidden('commission_rate') && (
                                                        <div className="clp-form-group" data-fieldname="commission_rate" data-fieldtype="Float" data-original-label="Commission Rate (%)">
                                                            <label className="clp-label">
                                                                {salesPersonCustom?.getFieldProperty('commission_rate', { label: 'Commission Rate (%)' })?.label || 'Commission Rate (%)'}
                                                                {salesPersonCustom?.isFieldRequired('commission_rate', false) && <span className="clp-required-star">*</span>}
                                                            </label>
                                                            <input
                                                                type="number"
                                                                step="any"
                                                                className="clp-input"
                                                                name="commission_rate"
                                                                value={formData.commission_rate}
                                                                onChange={handleChange}
                                                                placeholder={salesPersonCustom?.getFieldProperty('commission_rate', { placeholder: '0' })?.placeholder || '0'}
                                                                required={salesPersonCustom?.isFieldRequired('commission_rate', false)}
                                                                disabled={salesPersonCustom?.isFieldReadOnly('commission_rate')}
                                                            />
                                                        </div>
                                                    )}

                                                    {/* User */}
                                                    {!salesPersonCustom?.isFieldHidden('user_id') && (
                                                        <div className="clp-form-group" data-fieldname="user_id" data-fieldtype="Link" data-original-label="User">
                                                            <label className="clp-label">
                                                                {salesPersonCustom?.getFieldProperty('user_id', { label: 'User' })?.label || 'User'}
                                                                {salesPersonCustom?.isFieldRequired('user_id', false) && <span className="clp-required-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                className="clp-input"
                                                                value={formData.user_id || ""}
                                                                onChange={(val) =>
                                                                    handleChange({
                                                                        target: { name: "user_id", value: val },
                                                                    })
                                                                }
                                                                options={users.map((u) => ({
                                                                    value: u.id || u.user_id,
                                                                    label:
                                                                        u.full_name ||
                                                                        u.first_name ||
                                                                        u.username ||
                                                                        u.name ||
                                                                        u.email ||
                                                                        u.id ||
                                                                        u.user_id,
                                                                }))}
                                                                placeholder={salesPersonCustom?.getFieldProperty('user_id', { placeholder: 'Select User' })?.placeholder || 'Select User'}
                                                                onCreateNew={() =>
                                                                    navigate("/users/create", {
                                                                        state: { returnUrl: location.pathname },
                                                                    })
                                                                }
                                                                createNewText={`+ Create New ${getDoctypeAlias("User")}`}
                                                                disabled={salesPersonCustom?.isFieldReadOnly('user_id')}
                                                            />
                                                        </div>
                                                    )}

                                                    {/* Dynamic custom fields for section 01 */}
                                                    {renderCustomFieldsForSection('sales_person_details')}

                                                    {/* Settings Checkboxes */}
                                                    {(!salesPersonCustom?.isFieldHidden('is_group') || !salesPersonCustom?.isFieldHidden('enabled')) && (
                                                        <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                                            <label className="clp-label">Settings & Flags</label>
                                                            <div className="clp-checkbox-group">
                                                                {!salesPersonCustom?.isFieldHidden('is_group') && (
                                                                    <div data-fieldname="is_group" data-fieldtype="Check" data-original-label="Is Group">
                                                                        <ToggleSwitch
                                                                            id="isGroupCheck"
                                                                            name="is_group"
                                                                            checked={formData.is_group}
                                                                            onChange={handleChange}
                                                                            disabled={salesPersonCustom?.isFieldReadOnly('is_group')}
                                                                            label={salesPersonCustom?.getFieldProperty('is_group', { label: 'Is Group' })?.label || 'Is Group'}
                                                                        />
                                                                    </div>
                                                                )}

                                                                {!salesPersonCustom?.isFieldHidden('enabled') && (
                                                                    <div data-fieldname="enabled" data-fieldtype="Check" data-original-label="Enabled">
                                                                        <ToggleSwitch
                                                                            id="enabledCheck"
                                                                            name="enabled"
                                                                            checked={formData.enabled}
                                                                            onChange={handleChange}
                                                                            disabled={salesPersonCustom?.isFieldReadOnly('enabled')}
                                                                            label={salesPersonCustom?.getFieldProperty('enabled', { label: 'Enabled' })?.label || 'Enabled'}
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── SECTION 02: SALES PERSON TARGETS ── */}
                                    {!salesPersonCustom?.isSectionHidden('sales_person_targets') && (
                                        <div className="clp-section-card" data-section="sales_person_targets" data-fieldname="targets">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">02</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {salesPersonCustom?.getSectionProperty('sales_person_targets', { label: `${getDoctypeAlias("Sales Person")} Targets` })?.label || `${getDoctypeAlias("Sales Person")} Targets`}
                                                        </h3>
                                                        <p className="clp-section-desc">
                                                            Set item group quantity and amount quotas distributed across periods
                                                        </p>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="clp-btn clp-btn-ghost"
                                                    style={{ display: "flex", alignItems: "center", gap: "6px" }}
                                                    onClick={() =>
                                                        addRow("targets", {
                                                            item_group: "",
                                                            fiscal_year: "",
                                                            target_qty: 0,
                                                            target_amount: 0,
                                                            target_distribution: "Monthly",
                                                        })
                                                    }
                                                >
                                                    <Plus size={14} />
                                                    <span>Add Target</span>
                                                </button>
                                            </div>

                                            <div className="clp-section-body" style={{ padding: "0" }}>
                                                {formData.targets.length === 0 ? (
                                                    <div
                                                        style={{
                                                            padding: "36px 20px",
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            gap: "10px",
                                                            color: "var(--clp-text-muted, #94a3b8)",
                                                            textAlign: "center",
                                                        }}
                                                    >
                                                        <Layers size={36} strokeWidth={1.5} opacity={0.6} />
                                                        <div style={{ fontSize: "13px", fontWeight: 500 }}>
                                                            No sales targets added yet
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="clp-btn clp-btn-ghost"
                                                            style={{
                                                                marginTop: "4px",
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                gap: "6px",
                                                            }}
                                                            onClick={() =>
                                                                addRow("targets", {
                                                                    item_group: "",
                                                                    fiscal_year: "",
                                                                    target_qty: 0,
                                                                    target_amount: 0,
                                                                    target_distribution: "Monthly",
                                                                })
                                                            }
                                                        >
                                                            <Plus size={13} />
                                                            <span>Add First Target</span>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div style={{ overflowX: "auto", width: "100%" }}>
                                                        <table
                                                            style={{
                                                                width: "100%",
                                                                borderCollapse: "collapse",
                                                                fontSize: "12.5px",
                                                            }}
                                                        >
                                                            <thead>
                                                                <tr
                                                                    style={{
                                                                        background: "var(--clp-card-subtle, #f8fafc)",
                                                                        borderBottom: "1px solid var(--clp-border, #e2e8f0)",
                                                                    }}
                                                                >
                                                                    <th
                                                                        style={{
                                                                            padding: "10px 12px",
                                                                            textAlign: "center",
                                                                            width: "40px",
                                                                            color: "var(--clp-text-muted, #64748b)",
                                                                            fontWeight: 600,
                                                                        }}
                                                                    >
                                                                        #
                                                                    </th>
                                                                    <th
                                                                        style={{
                                                                            padding: "10px 12px",
                                                                            textAlign: "left",
                                                                            color: "var(--clp-text-secondary, #475569)",
                                                                            fontWeight: 600,
                                                                            minWidth: "160px",
                                                                        }}
                                                                    >
                                                                        Item Group
                                                                    </th>
                                                                    <th
                                                                        style={{
                                                                            padding: "10px 12px",
                                                                            textAlign: "left",
                                                                            color: "var(--clp-text-secondary, #475569)",
                                                                            fontWeight: 600,
                                                                            minWidth: "140px",
                                                                        }}
                                                                    >
                                                                        Fiscal Year
                                                                    </th>
                                                                    <th
                                                                        style={{
                                                                            padding: "10px 12px",
                                                                            textAlign: "right",
                                                                            color: "var(--clp-text-secondary, #475569)",
                                                                            fontWeight: 600,
                                                                            width: "120px",
                                                                        }}
                                                                    >
                                                                        Target Qty
                                                                    </th>
                                                                    <th
                                                                        style={{
                                                                            padding: "10px 12px",
                                                                            textAlign: "right",
                                                                            color: "var(--clp-text-secondary, #475569)",
                                                                            fontWeight: 600,
                                                                            width: "140px",
                                                                        }}
                                                                    >
                                                                        Target Amount
                                                                    </th>
                                                                    <th
                                                                        style={{
                                                                            padding: "10px 12px",
                                                                            textAlign: "left",
                                                                            color: "var(--clp-text-secondary, #475569)",
                                                                            fontWeight: 600,
                                                                            width: "140px",
                                                                        }}
                                                                    >
                                                                        Distribution
                                                                    </th>
                                                                    <th
                                                                        style={{
                                                                            padding: "10px 12px",
                                                                            textAlign: "center",
                                                                            width: "50px",
                                                                            color: "var(--clp-text-muted, #64748b)",
                                                                            fontWeight: 600,
                                                                        }}
                                                                    >
                                                                        ✕
                                                                    </th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {formData.targets.map((row, i) => (
                                                                    <tr
                                                                        key={i}
                                                                        style={{
                                                                            borderBottom:
                                                                                "1px solid var(--clp-border-subtle, #f1f5f9)",
                                                                        }}
                                                                    >
                                                                        <td
                                                                            style={{
                                                                                textAlign: "center",
                                                                                color: "var(--clp-text-muted, #94a3b8)",
                                                                                fontSize: "12px",
                                                                                padding: "6px 8px",
                                                                            }}
                                                                        >
                                                                            {i + 1}
                                                                        </td>
                                                                        <td style={{ padding: "6px 8px" }}>
                                                                            <select
                                                                                className="clp-input"
                                                                                style={{ height: "32px", fontSize: "12px" }}
                                                                                value={row.item_group}
                                                                                onChange={(e) => {
                                                                                    if (e.target.value === "__create_new__") {
                                                                                        setEditingTargetIdx(i);
                                                                                        setShowItemGroupModal(true);
                                                                                    } else {
                                                                                        handleTableChange(
                                                                                            "targets",
                                                                                            i,
                                                                                            "item_group",
                                                                                            e.target.value
                                                                                        );
                                                                                    }
                                                                                }}
                                                                            >
                                                                                <option value="">Select Item Group</option>
                                                                                {itemGroups.map((o) => (
                                                                                    <option key={o} value={o}>
                                                                                        {o}
                                                                                    </option>
                                                                                ))}
                                                                                <option
                                                                                    value="__create_new__"
                                                                                    style={{
                                                                                        fontWeight: "bold",
                                                                                        color: "var(--clp-primary, #2563eb)",
                                                                                    }}
                                                                                >
                                                                                    + Create New {getDoctypeAlias("Item Group")}
                                                                                </option>
                                                                            </select>
                                                                        </td>
                                                                        <td style={{ padding: "6px 8px" }}>
                                                                            <select
                                                                                className="clp-input"
                                                                                style={{ height: "32px", fontSize: "12px" }}
                                                                                value={row.fiscal_year}
                                                                                onChange={(e) => {
                                                                                    if (e.target.value === "__create_new__") {
                                                                                        sessionStorage.setItem(
                                                                                            "sp_editing_row_idx",
                                                                                            i
                                                                                        );
                                                                                        navigate("/fiscal-year/new", {
                                                                                            state: { returnUrl: location.pathname },
                                                                                        });
                                                                                    } else {
                                                                                        handleTableChange(
                                                                                            "targets",
                                                                                            i,
                                                                                            "fiscal_year",
                                                                                            e.target.value
                                                                                        );
                                                                                    }
                                                                                }}
                                                                            >
                                                                                <option value="">Select Fiscal Year</option>
                                                                                {fiscalYears.map((o) => (
                                                                                    <option key={o} value={o}>
                                                                                        {o}
                                                                                    </option>
                                                                                ))}
                                                                                <option
                                                                                    value="__create_new__"
                                                                                    style={{
                                                                                        fontWeight: "bold",
                                                                                        color: "var(--clp-primary, #2563eb)",
                                                                                    }}
                                                                                >
                                                                                    + Create New {getDoctypeAlias("Fiscal Year")}
                                                                                </option>
                                                                            </select>
                                                                        </td>
                                                                        <td style={{ padding: "6px 8px" }}>
                                                                            <input
                                                                                type="number"
                                                                                step="any"
                                                                                className="clp-input"
                                                                                style={{
                                                                                    height: "32px",
                                                                                    fontSize: "12px",
                                                                                    textAlign: "right",
                                                                                }}
                                                                                value={row.target_qty}
                                                                                onChange={(e) =>
                                                                                    handleTableChange(
                                                                                        "targets",
                                                                                        i,
                                                                                        "target_qty",
                                                                                        e.target.value
                                                                                    )
                                                                                }
                                                                            />
                                                                        </td>
                                                                        <td style={{ padding: "6px 8px" }}>
                                                                            <input
                                                                                type="number"
                                                                                step="any"
                                                                                className="clp-input"
                                                                                style={{
                                                                                    height: "32px",
                                                                                    fontSize: "12px",
                                                                                    textAlign: "right",
                                                                                }}
                                                                                value={row.target_amount}
                                                                                onChange={(e) =>
                                                                                    handleTableChange(
                                                                                        "targets",
                                                                                        i,
                                                                                        "target_amount",
                                                                                        e.target.value
                                                                                    )
                                                                                }
                                                                            />
                                                                        </td>
                                                                        <td style={{ padding: "6px 8px" }}>
                                                                            <select
                                                                                className="clp-input"
                                                                                style={{ height: "32px", fontSize: "12px" }}
                                                                                value={row.target_distribution}
                                                                                onChange={(e) =>
                                                                                    handleTableChange(
                                                                                        "targets",
                                                                                        i,
                                                                                        "target_distribution",
                                                                                        e.target.value
                                                                                    )
                                                                                }
                                                                            >
                                                                                <option value="Monthly">Monthly</option>
                                                                                <option value="Quarterly">Quarterly</option>
                                                                                <option value="Yearly">Yearly</option>
                                                                            </select>
                                                                        </td>
                                                                        <td
                                                                            style={{
                                                                                padding: "6px 8px",
                                                                                textAlign: "center",
                                                                            }}
                                                                        >
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => removeRow("targets", i)}
                                                                                title="Remove target"
                                                                                style={{
                                                                                    background: "none",
                                                                                    border: "none",
                                                                                    cursor: "pointer",
                                                                                    color: "var(--clp-text-muted, #94a3b8)",
                                                                                    padding: "4px",
                                                                                    borderRadius: "4px",
                                                                                    display: "inline-flex",
                                                                                    alignItems: "center",
                                                                                    justifyContent: "center",
                                                                                    transition: "color 0.15s ease",
                                                                                }}
                                                                                onMouseEnter={(e) =>
                                                                                    (e.currentTarget.style.color = "#ef4444")
                                                                                }
                                                                                onMouseLeave={(e) =>
                                                                                (e.currentTarget.style.color =
                                                                                    "var(--clp-text-muted, #94a3b8)")
                                                                                }
                                                                            >
                                                                                <Trash2 size={14} />
                                                                            </button>
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>

                                                        <div
                                                            style={{
                                                                padding: "10px 14px",
                                                                borderTop: "1px solid var(--clp-border, #e2e8f0)",
                                                                display: "flex",
                                                                justifyContent: "flex-start",
                                                            }}
                                                        >
                                                            <button
                                                                type="button"
                                                                className="clp-btn clp-btn-ghost"
                                                                style={{
                                                                    display: "inline-flex",
                                                                    alignItems: "center",
                                                                    gap: "6px",
                                                                    fontSize: "12px",
                                                                    padding: "5px 12px",
                                                                }}
                                                                onClick={() =>
                                                                    addRow("targets", {
                                                                        item_group: "",
                                                                        fiscal_year: "",
                                                                        target_qty: 0,
                                                                        target_amount: 0,
                                                                        target_distribution: "Monthly",
                                                                    })
                                                                }
                                                            >
                                                                <Plus size={13} />
                                                                <span>Add Row</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Dynamic custom fields for section 02 */}
                                                {renderCustomFieldsForSection('sales_person_targets').length > 0 && (
                                                    <div style={{ padding: "16px 20px" }}>
                                                        <div className="clp-grid-2">
                                                            {renderCustomFieldsForSection('sales_person_targets')}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Dynamic Custom Sections */}
                                    {salesPersonCustom?.getCustomSections()?.map((sec, sIdx) => {
                                        if (salesPersonCustom.isSectionHidden(sec.key)) return null;
                                        const secCustomFields = salesPersonCustom.getSectionCustomFields(sec.key) || [];
                                        return (
                                            <div key={sec.key} className="clp-section-card" data-section={sec.key}>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">{String(3 + sIdx).padStart(2, '0')}</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">{sec.label}</h3>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        {secCustomFields.map((cf) => (
                                                            <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname}>
                                                                <DynamicCustomField
                                                                    field={cf}
                                                                    value={formData.custom_fields?.[cf.fieldname]}
                                                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                                    disabled={cf.read_only}
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </form>
                            </div>
                        </div>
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
                            setFormData((prev) => {
                                const newTargets = [...prev.targets];
                                if (newTargets[editingTargetIdx]) {
                                    newTargets[editingTargetIdx].item_group =
                                        newGroup.name || newGroup;
                                }
                                return { ...prev, targets: newTargets };
                            });
                            setEditingTargetIdx(null);
                        }
                    }}
                    navigate={navigate}
                />
            )}

            {/* Customization Modal */}
            {showCustomizeModal && (
                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    doctype="Sales Person"
                    discoveredSections={discoveredSections}
                    onSave={() => {
                        if (salesPersonCustom && typeof salesPersonCustom.refresh === 'function') {
                            salesPersonCustom.refresh();
                        }
                    }}
                />
            )}
        </>
    );
};

export default SalesPersonForm;