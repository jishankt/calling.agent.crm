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
import DriverLicenseCategoriesTable from "./DriverLicenseCategoriesTable";
import SearchableSelect from "../common/SearchableSelect";
import PermissionGuard from "../PermissionGuard";
import AddressModal from "../addressList/AddressModal";

const DetailsDriver = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const moreMenuRef = useRef(null);
    const [formData, setFormData] = useState({
        series: "",
        full_name: "",
        status: "Active",
        transporter: "",
        employee: "",
        cellphone_number: "",
        address: "",
        license_number: "",
        issuing_date: "",
        expiry_date: ""
    });

    const [categories, setCategories] = useState([]);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [preModalAddresses, setPreModalAddresses] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const driverCustom = useDocTypeCustomization("Driver");
    const location = useLocation();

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
            const formEl = document.querySelector(".dr-main") || document.body;
            const discovered = discoverFormLayoutFromDOM(formEl, "Driver");
            if (discovered?.sections?.length) {
                setDiscoveredSections(discovered.sections);
            }
        } catch {
            // ignore DOM discovery fallback errors
        }
        setShowCustomizeModal(true);
    };

    const fetchLookupLists = useCallback(async () => {
        try {
            const token = localStorage.getItem("access_token");
            const headers = { Authorization: `Bearer ${token}` };

            const [seriesRes, empRes, addrRes, suppRes] = await Promise.all([
                fetch(`${API_BASE_URL}/naming-series-setup/Driver?t=${new Date().getTime()}`, { headers }),
                fetch(`${API_BASE_URL}/employees`, { headers }),
                fetch(`${API_BASE_URL}/addresses?limit=500`, { headers }),
                fetch(`${API_BASE_URL}/suppliers?limit=500`, { headers }),
            ]);

            const nextSeries = seriesRes.ok ? (await seriesRes.json())?.series_list?.split("\n") || [] : null;
            const nextEmployees = empRes.ok ? (await empRes.json()) : null;
            const nextAddresses = addrRes.ok ? (await addrRes.json()) : null;
            const nextSuppliers = suppRes.ok ? (await suppRes.json()) : null;

            return {
                seriesList: nextSeries,
                empList: nextEmployees ? (nextEmployees.data || nextEmployees) : null,
                addrList: nextAddresses ? (nextAddresses.data || nextAddresses) : null,
                suppList: nextSuppliers ? (nextSuppliers.data || nextSuppliers) : null,
            };
        } catch (err) {
            console.error("Error fetching data:", err);
            return null;
        }
    }, []);

    const applyLookupLists = useCallback((result) => {
        if (!result) return;
        const { seriesList, empList, addrList, suppList } = result;

        if (seriesList) {
            setSeriesOptions(seriesList);
        }

        if (empList) {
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

        if (addrList) {
            setAddresses(addrList);
        }

        if (suppList) {
            setSuppliers(suppList);
            const awaiting = sessionStorage.getItem("awaitingNewEntity");
            const oldIdsStr = sessionStorage.getItem("oldEntityIds");
            if (awaiting === "supplier" && oldIdsStr && Array.isArray(suppList) && suppList.length > 0) {
                const oldIds = JSON.parse(oldIdsStr);
                const newItem = suppList.find(item => !oldIds.includes(item.supplier_name || item.name || item.id));
                if (newItem) {
                    const val = newItem.supplier_name || newItem.name || newItem.id;
                    setFormData(prev => ({ ...prev, transporter: val }));
                }
                sessionStorage.removeItem("awaitingNewEntity");
                sessionStorage.removeItem("oldEntityIds");
            }
        }
    }, []);

    const loadDriverDetails = useCallback(async () => {
        try {
            const token = localStorage.getItem("access_token");
            const headers = { Authorization: `Bearer ${token}` };
            const response = await fetch(`${API_BASE_URL}/drivers/${id}`, { headers });
            if (!response.ok) {
                return { error: true };
            }
            return { data: await response.json() };
        } catch (err) {
            console.error(err);
            return { error: false };
        }
    }, [id]);

    useEffect(() => {
        let active = true;
        fetchLookupLists().then((result) => {
            if (active) applyLookupLists(result);
        });
        loadDriverDetails().then((res) => {
            if (!active) return;
            if (res?.data) {
                const data = res.data;
                setFormData({
                    series: data.series || "",
                    full_name: data.full_name || "",
                    status: data.status || "Active",
                    transporter: data.transporter || "",
                    employee: data.employee || "",
                    cellphone_number: data.cellphone_number || "",
                    address: data.address || "",
                    license_number: data.license_number || "",
                    issuing_date: data.issuing_date || "",
                    expiry_date: data.expiry_date || ""
                });

                const draft = sessionStorage.getItem(`detailsDriverDraft_${id}`);
                if (draft) {
                    setFormData(JSON.parse(draft));
                    sessionStorage.removeItem(`detailsDriverDraft_${id}`);
                }

                const draftCats = sessionStorage.getItem(`detailsDriverCategories_${id}`);
                if (draftCats) {
                    setCategories(JSON.parse(draftCats));
                    sessionStorage.removeItem(`detailsDriverCategories_${id}`);
                } else {
                    setCategories(data.categories || []);
                }
            } else if (res?.error) {
                alert("Error fetching driver details.");
            }
            setLoading(false);
        });
        return () => {
            active = false;
        };
    }, [id, fetchLookupLists, applyLookupLists, loadDriverDetails]);

    const handleNavigateForCreation = (path, entityType, currentList) => {
        sessionStorage.setItem(`detailsDriverDraft_${id}`, JSON.stringify(formData));
        sessionStorage.setItem(`detailsDriverCategories_${id}`, JSON.stringify(categories));
        sessionStorage.setItem("awaitingNewEntity", entityType);
        sessionStorage.setItem("oldEntityIds", JSON.stringify(currentList.map(item => item.first_name || item.name || item.id)));
        navigate(path, { state: { returnTo: location.pathname } });
    };

    const handleOpenAddressModal = () => {
        setPreModalAddresses(addresses.map(a => a.address_title || a.name || a.id));
        setShowAddressModal(true);
    };

    const handleCloseAddressModal = async () => {
        setShowAddressModal(false);
        try {
            const token = localStorage.getItem("access_token");
            const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (addrRes.ok) {
                const addrData = await addrRes.json();
                const newAddresses = addrData.data || addrData;
                setAddresses(newAddresses);

                if (preModalAddresses) {
                    const newItem = newAddresses.find(a => !preModalAddresses.includes(a.address_title || a.name || a.id));
                    if (newItem) {
                        const val = newItem.address_title || newItem.name || newItem.id;
                        setFormData(prev => ({ ...prev, address: val }));
                    }
                }
            }
        } catch (e) {
            console.error(e);
        }
        setPreModalAddresses(null);
        const result = await fetchLookupLists();
        applyLookupLists(result);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        setError("");
        setSuccess("");
        if (!formData.full_name) {
            const msg = "Please fill required fields (Full Name).";
            setError(msg);
            window.alert(msg, "Driver");
            return;
        }
        setSaving(true);
        try {
            const token = localStorage.getItem("access_token");
            const payload = {
                ...formData,
                categories: categories.map(c => ({
                    driver_licence_class: c.driver_licence_class,
                    description: c.description,
                    issuing_date: c.issuing_date,
                    expiry_date: c.expiry_date
                }))
            };

            const response = await fetch(`${API_BASE_URL}/drivers/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                const msg = "Driver Saved Successfully!";
                setSuccess(msg);
                window.alert(msg, "Driver");
                setTimeout(() => setSuccess(""), 3000);
            } else {
                const errorData = await response.json().catch(() => ({}));
                const errMsg = `Error updating driver: ${errorData.detail || "Unknown error"}`;
                setError(errMsg);
                window.alert(errMsg, "Driver");
            }
        } catch (err) {
            console.error("Error updating driver:", err);
            const errMsg = "Error updating driver.";
            setError(errMsg);
            window.alert(errMsg, "Driver");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setShowMoreMenu(false);
        const confirmed = await confirmAction(
            "Are you sure you want to delete this driver?",
            { title: "Confirm Deletion", doctype: "Driver", isDestructive: true }
        );
        if (!confirmed) return;
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/drivers/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                window.alert("Driver Deleted Successfully!", "Driver");
                navigate("/drivers");
            } else {
                window.alert("Failed to delete driver.", "Driver");
            }
        } catch (err) {
            console.error(err);
            window.alert("Error deleting driver.", "Driver");
        }
    };

    if (loading) return (
        <div className="clp-page dr-shell" style={{ alignItems: 'center', justifyContent: 'center', color: 'var(--clp-text-muted)', fontSize: '14px' }}>
            Loading...
        </div>
    );

    const css = `
    .dr-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }

    .dr-shell .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
    }
    .dr-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .dr-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }

    /* Red Cancel Button matching Journal Entry */
    .dr-shell .clp-btn-action {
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
    .dr-shell .clp-btn-action:hover:not(:disabled) {
      transform: translateY(-1px);
    }
    .dr-shell .clp-btn-action:active:not(:disabled) {
      transform: translateY(0);
    }
    .dr-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #b91c1c;
      box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
    }
    .dr-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #b91c1c;
      color: #ffffff;
      border-color: #991b1b;
      box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
    }
    [data-theme="dark"] .dr-shell .clp-btn-cancel,
    html[data-theme="dark"] .dr-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #ef4444;
    }
    [data-theme="dark"] .dr-shell .clp-btn-cancel:hover:not(:disabled),
    html[data-theme="dark"] .dr-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #ef4444;
      color: #ffffff;
    }

    .dr-del-header-btn {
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
    .dr-del-header-btn:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.1);
      border-color: rgba(239, 68, 68, 0.25);
    }

    .dr-body {
      flex: 1;
      min-height: 0;
      display: flex;
      overflow: hidden;
    }
    .dr-main {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 32px;
      background: var(--clp-bg);
      min-width: 0;
    }
    .dr-main::-webkit-scrollbar { width: 6px; }
    .dr-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }

    .dr-section-stack {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .dr-section-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-shadow);
      overflow: visible;
    }
    .dr-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 20px;
      border-bottom: 1px solid var(--clp-border-subtle);
    }
    .dr-section-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .dr-section-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
    }
    .dr-section-body {
      padding: 18px 20px;
    }

    .dr-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 18px;
    }
    .dr-three-col {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px 18px;
    }
    .dr-fg {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .dr-shell .clp-input,
    .dr-shell select.clp-input {
      height: 38px !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      font-size: 13px !important;
    }
    .dr-shell input[type="date"].clp-input,
    .dr-shell input[type="datetime-local"].clp-input,
    .dr-shell .dr-ti[type="date"] {
      position: relative;
      cursor: pointer;
    }
    [data-theme="dark"] .dr-shell input[type="date"],
    html[data-theme="dark"] .dr-shell input[type="date"] {
      color-scheme: dark;
    }

    .dr-help-text {
      font-size: 11.5px;
      color: var(--clp-text-muted);
      margin-top: 6px;
    }
    .dr-address-pill {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 38px;
      padding: 0 12px;
      border: 1px solid var(--clp-input-border);
      border-radius: 7px;
      background: var(--clp-input-bg);
    }

    /* License Categories Sub-table */
    .dr-table-wrap {
      border: 1px solid var(--clp-border);
      border-radius: 8px;
      overflow-x: auto;
      background: var(--clp-card-bg);
    }
    .dr-table {
      min-width: 780px;
      width: 100%;
      border-collapse: collapse;
    }
    .dr-table th {
      background: var(--clp-card-subtle);
      padding: 10px 12px;
      text-align: left;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--clp-text-secondary);
      border-bottom: 1px solid var(--clp-border);
      border-right: 1px solid var(--clp-border-subtle);
    }
    .dr-table th:last-child { border-right: none; }
    .dr-table td {
      padding: 8px 10px;
      border-bottom: 1px solid var(--clp-border-subtle);
      border-right: 1px solid var(--clp-border-subtle);
      vertical-align: middle;
    }
    .dr-table td:last-child { border-right: none; }
    .dr-table tbody tr:last-child td { border-bottom: none; }
    .dr-shell .dr-ti {
      height: 34px !important;
      font-size: 12.5px !important;
      padding: 0 10px !important;
    }
    .dr-checkbox {
      width: 15px;
      height: 15px;
      accent-color: var(--clp-primary);
      cursor: pointer;
    }
    .dr-del-btn {
      cursor: pointer;
      color: var(--clp-text-muted);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
      background: transparent;
      border: none;
      padding: 5px;
      border-radius: 6px;
    }
    .dr-del-btn:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.12);
    }

    @media (max-width: 1023px) {
      .dr-shell .clp-header { padding: 0 16px !important; gap: 12px; }
      .dr-main { padding: 14px 16px 24px; }
      .dr-three-col { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 767px) {
      .dr-shell .clp-header {
        height: auto !important;
        min-height: 52px !important;
        padding: 10px 14px !important;
        flex-wrap: wrap;
        gap: 10px;
      }
      .dr-shell .clp-header-left {
        width: 100%;
        justify-content: space-between;
        gap: 10px;
      }
      .dr-shell .clp-header-actions {
        width: 100%;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
      }
      .dr-main { padding: 12px; }
      .dr-section-body { padding: 14px; }
      .dr-two-col,
      .dr-three-col { grid-template-columns: 1fr; }
    }
  `;

    const driverInitials = formData.full_name
        ? formData.full_name.split(" ").filter(Boolean).map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "DR"
        : "DR";

    return (
        <>
            <style>{css}</style>
            <div className="clp-page clp-page--detail dr-shell" data-native-customize-form="true" data-doctype="Driver">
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
                        <div className="clp-header-avatar">{driverInitials}</div>
                        <div className="clp-lead-name-col">
                            <div className="clp-lead-name-row">
                                <h1 className="clp-lead-name" title={formData.full_name || `${getDoctypeAlias('Driver')} Details`}>
                                    {formData.full_name || `${getDoctypeAlias('Driver')} #${id}`}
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
                                    <PermissionGuard doctype="Driver" action="delete">
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            className="clp-more-dropdown-item"
                                            style={{ color: "#ef4444" }}
                                            onClick={handleDelete}
                                        >
                                            <Trash2 size={14} />
                                            <span>Delete Driver</span>
                                        </div>
                                    </PermissionGuard>
                                </div>
                            )}
                        </div>
                        <PermissionGuard doctype="Driver" action="write">
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSave}
                                disabled={saving}
                                title="Save Driver"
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

                <div className="dr-body">
                    <main className="dr-main">
                        {(error || success) && (
                            <div
                                className={error ? "clp-alert clp-alert-error" : "clp-alert clp-alert-success"}
                                style={{ marginBottom: "14px" }}
                            >
                                {error || success}
                            </div>
                        )}
                        <div className="dr-section-stack">
                            <div className="dr-section-card">
                                <div className="dr-section-header">
                                    <div className="dr-section-header-left">
                                        <span className="clp-section-number-badge">01</span>
                                        <span className="dr-section-title">Driver Details</span>
                                    </div>
                                </div>
                                <div className="dr-section-body">
                                    <div className="dr-two-col" style={{ marginBottom: '14px' }}>
                                        <div className="dr-fg">
                                            <label className="clp-label">Series</label>
                                            <SearchableSelect
                                                value={formData.series}
                                                onChange={(val) => handleChange({ target: { name: "series", value: val } })}
                                                options={seriesOptions.map(s => ({ value: s, label: s }))}
                                                placeholder="Select Series..."
                                                onCreateNew={() => navigate("/naming-series")}
                                                createNewText="+ Create a new Series"
                                                disabled={false}
                                            />
                                        </div>
                                        <div className="dr-fg">
                                            <label className="clp-label">Employee</label>
                                            <SearchableSelect
                                                value={formData.employee}
                                                onChange={(val) => handleChange({ target: { name: "employee", value: val } })}
                                                options={Array.isArray(employees) ? employees.map(e => ({ value: e.first_name || e.name || e.id, label: e.first_name || e.name })) : []}
                                                placeholder="Select Employee..."
                                                onCreateNew={() => handleNavigateForCreation("/employee-create", "employee", employees)}
                                                createNewText="+ Create a new Employee"
                                                disabled={false}
                                            />
                                        </div>
                                    </div>

                                    <div className="dr-two-col" style={{ marginBottom: '14px' }}>
                                        <div className="dr-fg">
                                            <label className="clp-label">Full Name <span className="clp-required-star">*</span></label>
                                            <input className="clp-input" type="text" name="full_name" value={formData.full_name} onChange={handleChange} disabled={false} required />
                                        </div>
                                        <div className="dr-fg">
                                            <label className="clp-label">Cellphone Number</label>
                                            <input className="clp-input" type="text" name="cellphone_number" value={formData.cellphone_number} onChange={handleChange} disabled={false} />
                                        </div>
                                    </div>

                                    <div className="dr-two-col" style={{ marginBottom: '14px' }}>
                                        <div className="dr-fg">
                                            <label className="clp-label">Status <span className="clp-required-star">*</span></label>
                                            <select className="clp-input" name="status" value={formData.status} onChange={handleChange} disabled={false}>
                                                <option value="Active">Active</option>
                                                <option value="Inactive">Inactive</option>
                                                <option value="Suspended">Suspended</option>
                                            </select>
                                        </div>
                                        <div className="dr-fg">
                                            <label className="clp-label">Address</label>
                                            {formData.address ? (
                                                <div className="dr-address-pill">
                                                    <span
                                                        style={{ color: 'var(--clp-text-primary)', cursor: 'pointer', fontWeight: '400', fontSize: '13px' }}
                                                        onClick={() => {
                                                            const obj = Array.isArray(addresses) ? addresses.find(a => (a.address_title || a.name || a.id) === formData.address) : null;
                                                            if (obj) {
                                                                sessionStorage.setItem(`detailsDriverDraft_${id}`, JSON.stringify(formData));
                                                                sessionStorage.setItem(`detailsDriverCategories_${id}`, JSON.stringify(categories));
                                                                navigate(`/addresses/${obj.id || obj.name}`);
                                                            }
                                                        }}
                                                    >
                                                        {formData.address}
                                                    </span>
                                                    <div
                                                        style={{ cursor: 'pointer', color: 'var(--clp-text-muted)', display: 'flex', alignItems: 'center' }}
                                                        onClick={() => handleChange({ target: { name: "address", value: "" } })}
                                                        title="Change Address"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                    </div>
                                                </div>
                                            ) : (
                                                <SearchableSelect
                                                    value={formData.address}
                                                    onChange={(val) => handleChange({ target: { name: "address", value: val } })}
                                                    options={Array.isArray(addresses) ? addresses.map(a => ({ value: a.address_title || a.name || a.id, label: a.address_title || a.name })) : []}
                                                    placeholder="Select Address..."
                                                    onCreateNew={handleOpenAddressModal}
                                                    createNewText="+ Create a new Address"
                                                    disabled={false}
                                                />
                                            )}
                                        </div>
                                    </div>

                                    <div className="dr-two-col">
                                        <div className="dr-fg">
                                            <label className="clp-label">Transporter</label>
                                            <SearchableSelect
                                                value={formData.transporter}
                                                onChange={(val) => handleChange({ target: { name: "transporter", value: val } })}
                                                options={Array.isArray(suppliers) ? suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name })) : []}
                                                placeholder="Select Transporter..."
                                                onCreateNew={() => handleNavigateForCreation("/create-supplier", "supplier", suppliers)}
                                                createNewText="+ Create a new Supplier"
                                                disabled={false}
                                            />
                                            <div className="dr-help-text">Applicable for external driver</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="dr-section-card">
                                <div className="dr-section-header">
                                    <div className="dr-section-header-left">
                                        <span className="clp-section-number-badge">02</span>
                                        <span className="dr-section-title">{getDoctypeAlias('License')} Details</span>
                                    </div>
                                </div>
                                <div className="dr-section-body">
                                    <div className="dr-three-col">
                                        <div className="dr-fg">
                                            <label className="clp-label">License Number</label>
                                            <input className="clp-input" type="text" name="license_number" value={formData.license_number} onChange={handleChange} disabled={false} />
                                        </div>
                                        <div className="dr-fg">
                                            <label className="clp-label">Issuing Date</label>
                                            <input className="clp-input" type="date" name="issuing_date" value={formData.issuing_date} onChange={handleChange} disabled={false} />
                                        </div>
                                        <div className="dr-fg">
                                            <label className="clp-label">Expiry Date</label>
                                            <input className="clp-input" type="date" name="expiry_date" value={formData.expiry_date} onChange={handleChange} disabled={false} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="dr-section-card">
                                <div className="dr-section-header">
                                    <div className="dr-section-header-left">
                                        <span className="clp-section-number-badge">03</span>
                                        <span className="dr-section-title">License Categories</span>
                                    </div>
                                </div>
                                <div className="dr-section-body">
                                    <DriverLicenseCategoriesTable
                                        categories={categories}
                                        setCategories={setCategories}
                                        disabled={false}
                                    />
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>

            {showAddressModal && (
                <AddressModal
                    isOpen={showAddressModal}
                    onClose={handleCloseAddressModal}
                />
            )}

            {showCustomizeModal && (
                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    doctype="Driver"
                    docType="Driver"
                    discoveredSections={discoveredSections}
                    onSave={() => driverCustom?.refresh?.()}
                    onSaveCustomization={() => driverCustom?.refresh?.()}
                />
            )}
        </>
    );
};

export default DetailsDriver;


