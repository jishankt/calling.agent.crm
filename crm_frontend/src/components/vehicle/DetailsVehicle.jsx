import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { confirmAction } from "../../utils/crmConfirm";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { MoreVertical, Save, Settings, Trash2 } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import SearchableSelect from "../common/SearchableSelect";
import UOMModal from "../uom/UOMModal";
import PermissionGuard from "../PermissionGuard";

const DetailsVehicle = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const moreMenuRef = useRef(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const vehicleCustom = useDocTypeCustomization("Vehicle");
    const [formData, setFormData] = useState(() => {
        const empty = {
            license_plate: "",
            make: "",
            model: "",
            owner_email: "",
            odometer_value: "",
            chassis_no: "",
            acquisition_date: "",
            vehicle_value: "",
            location: "",
            employee: "",
            insurance_company: "",
            insurance_start_date: "",
            policy_no: "",
            insurance_end_date: "",
            registration_number: "",
            registration_start_date: "",
            registration_end_date: "",
            authority: "",
            bank: "",
            loan_start_date: "",
            loan_amount: "",
            loan_end_date: "",
            fuel_type: "Petrol",
            color: "",
            fuel_uom: "",
            wheels: "",
            last_carbon_check: "",
            doors: ""
        };
        const draftStr = sessionStorage.getItem("vehicleDraft");
        if (draftStr) {
            sessionStorage.removeItem("vehicleDraft");
            try {
                return { ...empty, ...JSON.parse(draftStr) };
            } catch (err) {
                console.warn("Failed to parse vehicle draft:", err);
            }
        }
        return empty;
    });

    const [employees, setEmployees] = useState([]);
    const [uoms, setUoms] = useState([]);
    const [showUOMModal, setShowUOMModal] = useState(false);

    const fetchDropdowns = useCallback(async () => {
        try {
            const token = localStorage.getItem("access_token");
            const headers = { Authorization: `Bearer ${token}` };

            const empRes = await fetch(`${API_BASE_URL}/employees?limit=500`, { headers });
            if (empRes.ok) {
                const empData = await empRes.json();
                const empList = empData.data || empData;
                setEmployees(empList);

                const awaiting = sessionStorage.getItem("awaitingNewEntity");
                const oldIdsStr = sessionStorage.getItem("oldEntityIds");
                if (awaiting === "employee" && oldIdsStr && Array.isArray(empList) && empList.length > 0) {
                    const oldIds = JSON.parse(oldIdsStr);
                    const newItem = empList.find(item => !oldIds.includes(item.first_name || item.name || item.id));
                    if (newItem) {
                        const val = newItem.first_name || newItem.name || newItem.id;
                        setFormData(prev => ({ ...prev, employee: val }));
                    }
                    sessionStorage.removeItem("awaitingNewEntity");
                    sessionStorage.removeItem("oldEntityIds");
                }
            }

            const uomRes = await fetch(`${API_BASE_URL}/uom/?is_active=true`, { headers });
            if (uomRes.ok) {
                const uomData = await uomRes.json();
                setUoms(uomData.data || uomData);
            }
        } catch (err) {
            console.error("Error fetching dropdowns:", err);
        }
    }, []);

    const fetchVehicleDetails = useCallback(async () => {
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/vehicles/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setFormData({
                    license_plate: data.license_plate || "",
                    make: data.make || "",
                    model: data.model || "",
                    owner_email: data.owner_email || "",
                    odometer_value: data.odometer_value || "",
                    chassis_no: data.chassis_no || "",
                    acquisition_date: data.acquisition_date || "",
                    vehicle_value: data.vehicle_value || "",
                    location: data.location || "",
                    employee: data.employee || "",
                    insurance_company: data.insurance_company || "",
                    insurance_start_date: data.insurance_start_date || "",
                    policy_no: data.policy_no || "",
                    insurance_end_date: data.insurance_end_date || "",
                    registration_number: data.registration_number || "",
                    registration_start_date: data.registration_start_date || "",
                    registration_end_date: data.registration_end_date || "",
                    authority: data.authority || "",
                    bank: data.bank || "",
                    loan_start_date: data.loan_start_date || "",
                    loan_amount: data.loan_amount || "",
                    loan_end_date: data.loan_end_date || "",
                    fuel_type: data.fuel_type || "Petrol",
                    color: data.color || "",
                    fuel_uom: data.fuel_uom || "",
                    wheels: data.wheels || "",
                    last_carbon_check: data.last_carbon_check || "",
                    doors: data.doors || ""
                });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchVehicleDetails();
        fetchDropdowns();
    }, [fetchVehicleDetails, fetchDropdowns]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        setError("");
        setSuccess("");
        if (!formData.license_plate || !formData.make || !formData.model || !formData.owner_email || !formData.odometer_value || !formData.fuel_type || !formData.fuel_uom) {
            setError("Please fill all required fields.");
            window.alert("Please fill all required fields.", "Vehicle");
            return;
        }

        setSaving(true);
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/vehicles/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                const updatedData = await res.json().catch(() => null);
                if (updatedData) {
                    setFormData((prev) => ({
                        ...prev,
                        license_plate: updatedData.license_plate || prev.license_plate,
                        make: updatedData.make || prev.make,
                        model: updatedData.model || prev.model,
                        owner_email: updatedData.owner_email || prev.owner_email,
                        odometer_value: updatedData.odometer_value || prev.odometer_value,
                        fuel_type: updatedData.fuel_type || prev.fuel_type,
                        fuel_uom: updatedData.fuel_uom || prev.fuel_uom,
                    }));
                }

                setSuccess("Vehicle saved successfully!");
                window.alert("Vehicle Saved Successfully!", "Vehicle");
                setTimeout(() => setSuccess(""), 3000);
            } else {
                const errorData = await res.json().catch(() => ({}));
                const errMsg = `Failed to update vehicle: ${errorData.detail || "Unknown error"}`;
                setError(errMsg);
                window.alert(errMsg, "Vehicle");
            }
        } catch (err) {
            console.error(err);
            setError("An error occurred while updating vehicle.");
            window.alert("An error occurred while updating vehicle.", "Vehicle");
        } finally {
            setSaving(false);
        }
    };

    const handleNavigateForCreation = (path, entityType, currentList) => {
        sessionStorage.setItem("vehicleDraft", JSON.stringify(formData));
        sessionStorage.setItem("awaitingNewEntity", entityType);
        sessionStorage.setItem("oldEntityIds", JSON.stringify(currentList.map(item => item.name || item.first_name || item.id)));
        navigate(path, { state: { returnTo: location.pathname } });
    };

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const handleOpenCustomize = () => {
        setShowMoreMenu(false);
        try {
            const formEl = document.querySelector(".vh-main") || document.body;
            const discovered = discoverFormLayoutFromDOM(formEl, "Vehicle");
            if (discovered?.sections?.length) {
                setDiscoveredSections(discovered.sections);
            }
        } catch {
            // ignore DOM discovery fallback errors
        }
        setShowCustomizeModal(true);
    };

    const handleDelete = async () => {
        setShowMoreMenu(false);
        const confirmed = await confirmAction(
            "Are you sure you want to delete this vehicle?",
            { title: "Confirm Deletion", doctype: "Vehicle", isDestructive: true }
        );
        if (!confirmed) return;
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/vehicles/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                window.alert("Vehicle Deleted Successfully!", "Vehicle");
                navigate("/vehicles");
            } else {
                window.alert("Failed to delete vehicle.", "Vehicle");
            }
        } catch (err) {
            console.error(err);
            window.alert("Error deleting vehicle.", "Vehicle");
        }
    };

    const fuelTypes = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG"];

    const css = `
    .vh-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }

    .vh-shell .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
    }
    .vh-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .vh-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }

    /* Red Cancel Button matching Journal Entry & Project Template */
    .vh-shell .clp-btn-action {
      height: 32px;
      padding: 0 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: all 0.18s ease;
      text-decoration: none;
      user-select: none;
      font-family: var(--clp-font-family);
    }
    .vh-shell .clp-btn-action:hover:not(:disabled) {
      transform: translateY(-1px);
    }
    .vh-shell .clp-btn-action:active:not(:disabled) {
      transform: translateY(0);
    }
    .vh-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #b91c1c;
      box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
    }
    .vh-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #b91c1c;
      color: #ffffff;
      border-color: #991b1b;
      box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
    }
    [data-theme="dark"] .vh-shell .clp-btn-cancel,
    html[data-theme="dark"] .vh-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #ef4444;
    }
    [data-theme="dark"] .vh-shell .clp-btn-cancel:hover:not(:disabled),
    html[data-theme="dark"] .vh-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #ef4444;
      color: #ffffff;
    }

    .vh-del-btn {
      cursor: pointer;
      color: var(--clp-text-muted);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
      background: transparent;
      border: 1px solid transparent;
      width: 32px;
      height: 32px;
      border-radius: 8px;
    }
    .vh-del-btn:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.1);
      border-color: rgba(239, 68, 68, 0.25);
    }

    .vh-body {
      flex: 1;
      min-height: 0;
      display: flex;
      overflow: hidden;
    }
    .vh-main {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 32px;
      background: var(--clp-bg);
      min-width: 0;
    }
    .vh-main::-webkit-scrollbar { width: 6px; }
    .vh-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }

    .vh-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      padding: 18px 20px;
      box-shadow: var(--clp-card-shadow);
    }
    .vh-card-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--clp-border-subtle);
    }
    .vh-card-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
    }

    .vh-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 18px;
    }
    .vh-fg {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .vh-shell .clp-input,
    .vh-shell select.clp-input {
      height: 38px !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      font-size: 13px !important;
    }
    .vh-shell input[type="date"].clp-input,
    .vh-shell input[type="datetime-local"].clp-input {
      position: relative;
      cursor: pointer;
    }
    [data-theme="dark"] .vh-shell input[type="date"].clp-input,
    html[data-theme="dark"] .vh-shell input[type="date"].clp-input {
      color-scheme: dark;
    }

    @media (max-width: 1023px) {
      .vh-shell .clp-header { padding: 0 16px !important; gap: 12px; }
      .vh-main { padding: 14px 16px 24px; }
    }
    @media (max-width: 767px) {
      .vh-shell .clp-header {
        height: auto !important;
        min-height: 52px !important;
        padding: 10px 14px !important;
        flex-wrap: wrap;
        gap: 10px;
      }
      .vh-shell .clp-header-left {
        width: 100%;
        justify-content: space-between;
        gap: 10px;
      }
      .vh-shell .clp-header-actions {
        width: 100%;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
      }
      .vh-main { padding: 12px; }
      .vh-card { padding: 14px; }
      .vh-two-col { grid-template-columns: 1fr; }
    }
  `;

    if (loading) return (
        <div className="clp-page vh-shell" style={{ alignItems: 'center', justifyContent: 'center', color: 'var(--clp-text-muted)', fontSize: '14px' }}>
            Loading...
        </div>
    );

    const vehicleInitials = formData.license_plate
        ? formData.license_plate.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "VH"
        : "VH";

    return (
        <>
            <style>{css}</style>
            <div className="clp-page clp-page--detail vh-shell" data-native-customize-form="true" data-doctype="Vehicle">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate(-1)}
                            title="Go Back"
                        >
                            <div className="green-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>
                        <div className="clp-header-avatar">{vehicleInitials}</div>
                        <div className="clp-lead-name-col">
                            <div className="clp-lead-name-row">
                                <h1 className="clp-lead-name" title={formData.license_plate || `${getDoctypeAlias('Vehicle')} Details`}>
                                    {formData.license_plate || `${getDoctypeAlias('Vehicle')} #${id}`}
                                </h1>
                            </div>
                        </div>
                    </div>
                    <div className="clp-header-actions">
                        <div style={{ position: "relative" }} ref={moreMenuRef}>
                            <button
                                type="button"
                                className="clp-more-menu-btn"
                                onClick={() => setShowMoreMenu((prev) => !prev)}
                                title="More Options"
                                aria-label="More options"
                            >
                                <MoreVertical size={14} />
                            </button>
                            {showMoreMenu && (
                                <div className="clp-more-dropdown-menu">
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        className="clp-more-dropdown-item"
                                        onClick={handleOpenCustomize}
                                    >
                                        <Settings size={14} />
                                        <span>Customize Form</span>
                                    </div>
                                    <PermissionGuard doctype="Vehicle" action="delete">
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            className="clp-more-dropdown-item"
                                            style={{ color: "#ef4444" }}
                                            onClick={handleDelete}
                                        >
                                            <Trash2 size={14} />
                                            <span>Delete Vehicle</span>
                                        </div>
                                    </PermissionGuard>
                                </div>
                            )}
                        </div>

                        <PermissionGuard doctype="Vehicle" action="write">
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSave}
                                disabled={saving}
                                title="Save Vehicle"
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <Save size={13} strokeWidth={2.5} />
                                            {saving ? "Saving..." : "Save"}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        </PermissionGuard>
                    </div>
                </header>

                <div className="vh-body">
                    <main className="vh-main">
                        {(error || success) && (
                            <div
                                className={error ? "clp-alert clp-alert-error" : "clp-alert clp-alert-success"}
                                style={{ marginBottom: "14px" }}
                            >
                                {error || success}
                            </div>
                        )}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* General Section */}
                            <div className="vh-card">
                                <div className="vh-card-header">
                                    <span className="clp-section-number-badge">01</span>
                                    <span className="vh-card-title">General Information</span>
                                </div>
                                <div className="vh-two-col">
                                    <div className="vh-fg">
                                        <label className="clp-label">License Plate <span className="clp-required-star">*</span></label>
                                        <input className="clp-input" type="text" name="license_plate" value={formData.license_plate} onChange={handleChange} disabled={false} required />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Model <span className="clp-required-star">*</span></label>
                                        <input className="clp-input" type="text" name="model" value={formData.model} onChange={handleChange} disabled={false} required />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Make <span className="clp-required-star">*</span></label>
                                        <input className="clp-input" type="text" name="make" value={formData.make} onChange={handleChange} disabled={false} required />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Owner Email <span className="clp-required-star">*</span></label>
                                        <input className="clp-input" type="email" name="owner_email" value={formData.owner_email} onChange={handleChange} disabled={false} required />
                                    </div>
                                </div>
                            </div>

                            {/* Details Section */}
                            <div className="vh-card">
                                <div className="vh-card-header">
                                    <span className="clp-section-number-badge">02</span>
                                    <span className="vh-card-title">Details</span>
                                </div>
                                <div className="vh-two-col">
                                    <div className="vh-fg">
                                        <label className="clp-label">Odometer Value (Last) <span className="clp-required-star">*</span></label>
                                        <input className="clp-input" type="text" name="odometer_value" value={formData.odometer_value} onChange={handleChange} disabled={false} required />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Chassis No</label>
                                        <input className="clp-input" type="text" name="chassis_no" value={formData.chassis_no} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Acquisition Date</label>
                                        <input className="clp-input" type="date" name="acquisition_date" value={formData.acquisition_date} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Vehicle Value</label>
                                        <input className="clp-input" type="text" name="vehicle_value" value={formData.vehicle_value} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Location</label>
                                        <input className="clp-input" type="text" name="location" value={formData.location} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Employee</label>
                                        <SearchableSelect
                                            value={formData.employee}
                                            onChange={(val) => handleChange({ target: { name: "employee", value: val } })}
                                            options={Array.isArray(employees) ? employees.map(e => ({ value: e.first_name || e.name || e.id, label: `${e.first_name || ''} ${e.last_name || ''}`.trim() || e.name })) : []}
                                            placeholder="Select Employee..."
                                            disabled={false}
                                            onCreateNew={() => handleNavigateForCreation("/employee-create", "employee", employees)}
                                            createNewText="+ Create a new Employee"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Insurance Details */}
                            <div className="vh-card">
                                <div className="vh-card-header">
                                    <span className="clp-section-number-badge">03</span>
                                    <span className="vh-card-title"> {getDoctypeAlias('Insurance')} Details </span>
                                </div>
                                <div className="vh-two-col">
                                    <div className="vh-fg">
                                        <label className="clp-label">Insurance Company</label>
                                        <input className="clp-input" type="text" name="insurance_company" value={formData.insurance_company} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Start Date</label>
                                        <input className="clp-input" type="date" name="insurance_start_date" value={formData.insurance_start_date} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Policy No</label>
                                        <input className="clp-input" type="text" name="policy_no" value={formData.policy_no} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">End Date</label>
                                        <input className="clp-input" type="date" name="insurance_end_date" value={formData.insurance_end_date} onChange={handleChange} disabled={false} />
                                    </div>
                                </div>
                            </div>

                            {/* Registration */}
                            <div className="vh-card">
                                <div className="vh-card-header">
                                    <span className="clp-section-number-badge">04</span>
                                    <span className="vh-card-title">Registration</span>
                                </div>
                                <div className="vh-two-col">
                                    <div className="vh-fg">
                                        <label className="clp-label">Registration Number</label>
                                        <input className="clp-input" type="text" name="registration_number" value={formData.registration_number} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Registration Start Date</label>
                                        <input className="clp-input" type="date" name="registration_start_date" value={formData.registration_start_date} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Registration End Date</label>
                                        <input className="clp-input" type="date" name="registration_end_date" value={formData.registration_end_date} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Authority</label>
                                        <input className="clp-input" type="text" name="authority" value={formData.authority} onChange={handleChange} disabled={false} />
                                    </div>
                                </div>
                            </div>

                            {/* Loan Details */}
                            <div className="vh-card">
                                <div className="vh-card-header">
                                    <span className="clp-section-number-badge">05</span>
                                    <span className="vh-card-title"> {getDoctypeAlias('Loan')} Details </span>
                                </div>
                                <div className="vh-two-col">
                                    <div className="vh-fg">
                                        <label className="clp-label">Bank</label>
                                        <input className="clp-input" type="text" name="bank" value={formData.bank} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Loan Start date</label>
                                        <input className="clp-input" type="date" name="loan_start_date" value={formData.loan_start_date} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Loan Amount</label>
                                        <input className="clp-input" type="text" name="loan_amount" value={formData.loan_amount} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Loan End Date</label>
                                        <input className="clp-input" type="date" name="loan_end_date" value={formData.loan_end_date} onChange={handleChange} disabled={false} />
                                    </div>
                                </div>
                            </div>

                            {/* Additional Details */}
                            <div className="vh-card">
                                <div className="vh-card-header">
                                    <span className="clp-section-number-badge">06</span>
                                    <span className="vh-card-title"> {getDoctypeAlias('Additional')} Details </span>
                                </div>
                                <div className="vh-two-col">
                                    <div className="vh-fg">
                                        <label className="clp-label">Fuel Type <span className="clp-required-star">*</span></label>
                                        <select className="clp-input" name="fuel_type" value={formData.fuel_type} onChange={handleChange} disabled={false} required>
                                            {fuelTypes.map(ft => (
                                                <option key={ft} value={ft}>{ft}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Color</label>
                                        <input className="clp-input" type="text" name="color" value={formData.color} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Fuel UOM <span className="clp-required-star">*</span></label>
                                        <SearchableSelect
                                            value={formData.fuel_uom}
                                            onChange={(val) => handleChange({ target: { name: "fuel_uom", value: val } })}
                                            options={Array.isArray(uoms) ? uoms.map(u => ({ value: u.uom_name || u.name || u.id, label: u.uom_name || u.name })) : []}
                                            placeholder="Select UOM..."
                                            disabled={false}
                                            onCreateNew={() => setShowUOMModal(true)}
                                            createNewText="+ Create a new UOM"
                                        />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Wheels</label>
                                        <input className="clp-input" type="text" name="wheels" value={formData.wheels} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Last Carbon Check</label>
                                        <input className="clp-input" type="date" name="last_carbon_check" value={formData.last_carbon_check} onChange={handleChange} disabled={false} />
                                    </div>
                                    <div className="vh-fg">
                                        <label className="clp-label">Doors</label>
                                        <input className="clp-input" type="text" name="doors" value={formData.doors} onChange={handleChange} disabled={false} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
            <UOMModal
                isOpen={showUOMModal}
                onClose={() => setShowUOMModal(false)}
                onSuccess={async (data) => {
                    const uName = data.uom_name || data.name || data.id;
                    setFormData(prev => ({ ...prev, fuel_uom: uName }));
                    const token = localStorage.getItem("access_token");
                    const headers = { Authorization: `Bearer ${token}` };
                    try {
                        const uomRes = await fetch(`${API_BASE_URL}/uom/?is_active=true`, { headers });
                        if (uomRes.ok) {
                            const uomData = await uomRes.json();
                            setUoms(uomData.data || uomData);
                        }
                    } catch (err) {
                        console.error("Error refreshing UOMs:", err);
                    }
                }}
            />

            {showCustomizeModal && (
                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    doctype="Vehicle"
                    docType="Vehicle"
                    discoveredSections={discoveredSections}
                    onSave={() => vehicleCustom?.refresh?.()}
                    onSaveCustomization={() => vehicleCustom?.refresh?.()}
                />
            )}
        </>
    );
};

export default DetailsVehicle;


