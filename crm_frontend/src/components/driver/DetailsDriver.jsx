import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Menu, Trash2 } from "lucide-react";
import DriverLicenseCategoriesTable from "./DriverLicenseCategoriesTable";
import SearchableSelect from "../common/SearchableSelect";
import AddressModal from "../addressList/AddressModal";

const DetailsDriver = () => {
    const navigate = useNavigate();
    const { id } = useParams();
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
    const location = useLocation();

    useEffect(() => {
        fetchData();
        fetchDriverDetails();
    }, [id]);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const headers = { Authorization: `Bearer ${token}` };

            const seriesRes = await fetch(`${API_BASE_URL}/naming-series-setup/Driver?t=${new Date().getTime()}`, { headers });
            if (seriesRes.ok) {
                const seriesData = await seriesRes.json();
                if (seriesData && seriesData.series_list) {
                    setSeriesOptions(seriesData.series_list.split('\n'));
                }
            }

            const empRes = await fetch(`${API_BASE_URL}/employees`, { headers });
            if (empRes.ok) {
                const empData = await empRes.json();
                setEmployees(empData.data || empData);
            }

            const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers });
            if (addrRes.ok) {
                const addrData = await addrRes.json();
                setAddresses(addrData.data || addrData);
            }

            const suppRes = await fetch(`${API_BASE_URL}/suppliers?limit=500`, { headers });
            if (suppRes.ok) {
                const suppData = await suppRes.json();
                setSuppliers(suppData.data || suppData);
            }
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    };

    const handleNavigateForCreation = (path, entityType, currentList) => {
        sessionStorage.setItem("driverDraft", JSON.stringify(formData));
        sessionStorage.setItem("driverCategories", JSON.stringify(categories));
        sessionStorage.setItem("awaitingNewEntity", entityType);
        sessionStorage.setItem("oldEntityIds", JSON.stringify(currentList.map(item => item.first_name || item.name || item.id)));
        navigate(path, { state: { returnTo: location.pathname } });
    };

    useEffect(() => {
        const draft = sessionStorage.getItem("driverDraft");
        if (draft) {
            setFormData(JSON.parse(draft));
            sessionStorage.removeItem("driverDraft");
        }
        const draftCats = sessionStorage.getItem("driverCategories");
        if (draftCats) {
            setCategories(JSON.parse(draftCats));
            sessionStorage.removeItem("driverCategories");
        }
    }, []);

    useEffect(() => {
        const awaiting = sessionStorage.getItem("awaitingNewEntity");
        if (!awaiting) return;

        const oldIdsStr = sessionStorage.getItem("oldEntityIds");
        if (!oldIdsStr) return;
        const oldIds = JSON.parse(oldIdsStr);

        if (awaiting === "employee" && employees.length > 0) {
            const newItem = employees.find(item => !oldIds.includes(item.first_name || item.name || item.id));
            if (newItem) {
                const val = newItem.first_name || newItem.name || newItem.id;
                setFormData(prev => ({ ...prev, employee: val }));
            }
            sessionStorage.removeItem("awaitingNewEntity");
            sessionStorage.removeItem("oldEntityIds");
        }
    }, [employees]);

    useEffect(() => {
        const awaiting = sessionStorage.getItem("awaitingNewEntity");
        if (awaiting !== "supplier") return;

        const oldIdsStr = sessionStorage.getItem("oldEntityIds");
        if (!oldIdsStr) return;
        const oldIds = JSON.parse(oldIdsStr);

        if (suppliers.length > 0) {
            const newItem = suppliers.find(item => !oldIds.includes(item.supplier_name || item.name || item.id));
            if (newItem) {
                const val = newItem.supplier_name || newItem.name || newItem.id;
                setFormData(prev => ({ ...prev, transporter: val }));
            }
            sessionStorage.removeItem("awaitingNewEntity");
            sessionStorage.removeItem("oldEntityIds");
        }
    }, [suppliers]);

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
        fetchData();
    };

    const fetchDriverDetails = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const headers = { Authorization: `Bearer ${token}` };

            const response = await fetch(`${API_BASE_URL}/drivers/${id}`, { headers });
            if (response.ok) {
                const data = await response.json();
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
            } else {
                alert("Error fetching driver details.");
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!formData.full_name) {
            alert("Please fill required fields (Full Name).");
            return;
        }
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
                alert("Driver updated successfully!");
                navigate("/drivers");
            } else {
                const errorData = await response.json();
                alert(`Error updating driver: ${errorData.detail || "Unknown error"}`);
            }
        } catch (error) {
            console.error("Error updating driver:", error);
            alert("Error updating driver");
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this driver?")) return;
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/drivers/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                navigate("/drivers");
            } else {
                alert("Failed to delete driver");
            }
        } catch (err) {
            console.error(err);
            alert("Error deleting driver");
        }
    };

    if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 600; color: #1c1b2e; display: flex; align-items: center; gap: 8px;}
    
    .so-btn-primary { background: #0f172a; color: #ffffff; height: 32px; padding: 0 16px; border-radius: 6px; font-size: 13px; font-weight: 600; border: none; cursor: pointer; }
    .so-btn-primary:hover { background: #1e293b; }
    
    .so-body { flex: 1; display: flex; overflow: hidden; }
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 8px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); margin-bottom: 20px; }
    .so-card-header { margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 24px; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
    .so-label { font-size: 12px; font-weight: 600; color: #64748b; }
    .so-star { color: #ef4444; }
    
    .so-input, .so-select { height: 36px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #0f172a; }
    .so-input[type="date"], .so-input[type="datetime-local"], .so-ti[type="date"] { position: relative; cursor: pointer; }
    .so-input[type="date"]::-webkit-calendar-picker-indicator, .so-input[type="datetime-local"]::-webkit-calendar-picker-indicator, .so-ti[type="date"]::-webkit-calendar-picker-indicator { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
    
    .so-help-text { font-size: 11.5px; color: #94a3b8; margin-top: -10px; margin-bottom: 16px; }
    
    .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 6px; overflow-x: auto; }
    .so-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 10px 12px; text-align: left; font-size: 12px; font-weight: 600; color: #64748b; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; }
    .so-table th:last-child { border-right: none; }
    .so-table td { padding: 8px 12px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; vertical-align: middle; }
    .so-table td:last-child { border-right: none; }
    .so-table tbody tr:last-child td { border-bottom: none; }
    
    .so-ti { width: 100%; height: 32px; border: 1px solid transparent; background: transparent; outline: none; font-size: 13px; font-family: 'DM Sans', sans-serif; color: #1e293b; padding: 0 8px; border-radius: 4px; transition: all 0.15s; }
    .so-ti:hover, .so-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    
    .del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .del-btn:hover { color: #ef4444; background: #fef2f2; }
    .so-btn-ghost { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; padding: 6px 14px; border-radius: 4px; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.15s; }
    .so-btn-ghost:hover { background: #f1f5f9; }
    .clp-section-stack { display: flex; flex-direction: column; gap: 16px; }
    .clp-section-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); overflow: visible; }
    .clp-section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid #f1f5f9; }
    .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
    .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; background: #eff6ff; color: #2563eb; font-family: 'Sora', sans-serif; font-size: 12px; font-weight: 700; flex-shrink: 0; border: 1px solid #dbeafe; }
    .clp-section-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .clp-section-body { padding: 20px 24px; }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <Menu size={20} color="#64748b" style={{ marginRight: '8px', cursor: 'pointer' }} onClick={() => navigate(-1)} />
                        <span className="so-topbar-title">
                            {formData.full_name || `${getDoctypeAlias('Driver')} Details`}
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        <button className="del-btn" style={{ marginRight: '10px' }} onClick={handleDelete} title="Delete">
                            <Trash2 size={20} />
                        </button>
                        <button className="so-btn-primary" onClick={handleSave}>Save</button>
                    </div>
                </div>

                <div className="so-body">
                    <main className="so-main">
                        <div className="clp-section-stack">
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <span className="clp-section-number-badge">01</span>
                                    <span className="clp-section-title">Driver Details</span>
                                </div>
                            </div>
                            <div className="clp-section-body">
                            <div className="so-two-col" style={{ marginBottom: '16px' }}>
                                <div className="so-fg">
                                    <label className="so-label">Series</label>
                                    <SearchableSelect
                                        value={formData.series}
                                        onChange={(val) => handleChange({ target: { name: "series", value: val } })}
                                        options={seriesOptions.map(s => ({ value: s, label: s }))}
                                        placeholder="Select Series..."
                                        onCreateNew={() => navigate("/naming-series")}
                                        createNewText="+ Create a new Series"
                                    />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Employee</label>
                                    <SearchableSelect
                                        value={formData.employee}
                                        onChange={(val) => handleChange({ target: { name: "employee", value: val } })}
                                        options={Array.isArray(employees) ? employees.map(e => ({ value: e.first_name || e.name || e.id, label: e.first_name || e.name })) : []}
                                        placeholder="Select Employee..."
                                        onCreateNew={() => handleNavigateForCreation("/employee-create", "employee", employees)}
                                        createNewText="+ Create a new Employee"
                                    />
                                </div>
                            </div>

                            <div className="so-two-col" style={{ marginBottom: '16px' }}>
                                <div className="so-fg">
                                    <label className="so-label">Full Name <span className="so-star">*</span></label>
                                    <input className="so-input" type="text" name="full_name" value={formData.full_name} onChange={handleChange} required />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Cellphone Number</label>
                                    <input className="so-input" type="text" name="cellphone_number" value={formData.cellphone_number} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="so-two-col" style={{ marginBottom: '16px' }}>
                                <div className="so-fg">
                                    <label className="so-label">Status <span className="so-star">*</span></label>
                                    <select className="so-select" name="status" value={formData.status} onChange={handleChange}>
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                        <option value="Suspended">Suspended</option>
                                    </select>
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Address</label>
                                    {formData.address ? (
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '6px', background: '#fff' }}>
                                          <span 
                                            style={{ color: '#334155', cursor: 'pointer', fontWeight: '400', fontSize: '13px' }}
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
                                            style={{ cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }} 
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
                                        />
                                      )}
                                </div>
                            </div>

                            <div className="so-two-col" style={{ marginBottom: '0' }}>
                                <div className="so-fg" style={{ marginBottom: '0' }}>
                                    <label className="so-label">Transporter</label>
                                    <SearchableSelect
                                        value={formData.transporter}
                                        onChange={(val) => handleChange({ target: { name: "transporter", value: val } })}
                                        options={Array.isArray(suppliers) ? suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name })) : []}
                                        placeholder="Select Transporter..."
                                        onCreateNew={() => handleNavigateForCreation("/create-supplier", "supplier", suppliers)}
                                        createNewText="+ Create a new Supplier"
                                    />
                                </div>
                            </div>
                            <div className="so-help-text" style={{ marginTop: '4px', marginBottom: 0 }}>Applicable for external driver</div>
                            </div>
                        </div>

                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <span className="clp-section-number-badge">02</span>
                                    <span className="clp-section-title">{getDoctypeAlias('License')} Details</span>
                                </div>
                            </div>
                            <div className="clp-section-body">
                            <div className="so-two-col" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                                <div className="so-fg">
                                    <label className="so-label">License Number</label>
                                    <input className="so-input" type="text" name="license_number" value={formData.license_number} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Issuing Date</label>
                                    <input className="so-input" type="date" name="issuing_date" value={formData.issuing_date} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Expiry Date</label>
                                    <input className="so-input" type="date" name="expiry_date" value={formData.expiry_date} onChange={handleChange} />
                                </div>
                            </div>
                            </div>
                        </div>

                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <span className="clp-section-number-badge">03</span>
                                    <span className="clp-section-title">License Categories</span>
                                </div>
                            </div>
                            <div className="clp-section-body">
                            <DriverLicenseCategoriesTable
                                categories={categories}
                                setCategories={setCategories}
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
        </>
    );
};

export default DetailsDriver;


