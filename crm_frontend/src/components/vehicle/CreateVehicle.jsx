import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";
import UOMModal from "../uom/UOMModal";

const CreateVehicle = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({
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
    });

    const [employees, setEmployees] = useState([]);
    const [uoms, setUoms] = useState([]);
    const [showUOMModal, setShowUOMModal] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!formData.license_plate || !formData.make || !formData.model || !formData.owner_email || !formData.odometer_value || !formData.fuel_type || !formData.fuel_uom) {
            alert("Please fill all required fields");
            return;
        }

        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/vehicles`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                alert("Vehicle saved successfully");
                if (location.state?.returnTo) {
                    navigate(location.state.returnTo);
                } else {
                    navigate("/vehicles");
                }
            } else {
                const errorData = await res.json();
                alert(`Failed to save vehicle: ${errorData.detail || "Unknown error"}`);
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred");
        }
    };

    const handleNavigateForCreation = (path, entityType, currentList) => {
        sessionStorage.setItem("vehicleDraft", JSON.stringify(formData));
        sessionStorage.setItem("awaitingNewEntity", entityType);
        sessionStorage.setItem("oldEntityIds", JSON.stringify(currentList.map(item => item.first_name || item.name || item.id)));
        navigate(path, { state: { returnTo: location.pathname } });
    };

    useEffect(() => {
        const draftStr = sessionStorage.getItem("vehicleDraft");
        if (draftStr) {
            try {
                setFormData(JSON.parse(draftStr));
            } catch (err) { }
            sessionStorage.removeItem("vehicleDraft");
        }

        const fetchData = async () => {
            try {
                const token = localStorage.getItem("access_token");
                const headers = { Authorization: `Bearer ${token}` };

                const empRes = await fetch(`${API_BASE_URL}/employees?limit=500`, { headers });
                if (empRes.ok) {
                    const empData = await empRes.json();
                    setEmployees(empData.data || empData);
                }

                const uomRes = await fetch(`${API_BASE_URL}/uom/?is_active=true`, { headers });
                if (uomRes.ok) {
                    const uomData = await uomRes.json();
                    setUoms(uomData.data || uomData);
                }
            } catch (err) {
                console.error("Error fetching data:", err);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        const awaiting = sessionStorage.getItem("awaitingNewEntity");
        if (awaiting !== "employee") return;

        const oldIdsStr = sessionStorage.getItem("oldEntityIds");
        if (!oldIdsStr) return;
        const oldIds = JSON.parse(oldIdsStr);

        if (employees.length > 0) {
            const newItem = employees.find(item => !oldIds.includes(item.first_name || item.name || item.id));
            if (newItem) {
                const val = newItem.first_name || newItem.name || newItem.id;
                setFormData(prev => ({ ...prev, employee: val }));
            }
            sessionStorage.removeItem("awaitingNewEntity");
            sessionStorage.removeItem("oldEntityIds");
        }
    }, [employees]);

    const fuelTypes = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG"];

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 600; color: #1c1b2e; display: flex; align-items: center; gap: 8px;}
    .so-badge { background: #fff5f5; color: #e11d48; border: 1px solid #ffe4e6; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; }
    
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
    .so-input[type="date"], .so-input[type="datetime-local"] { position: relative; cursor: pointer; }
    .so-input[type="date"]::-webkit-calendar-picker-indicator, .so-input[type="datetime-local"]::-webkit-calendar-picker-indicator { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <Menu size={20} color="#64748b" style={{ marginRight: '8px', cursor: 'pointer' }} onClick={() => navigate(-1)} />
                        <span className="so-topbar-title">
                            New Vehicle <span className="so-badge">Not Saved</span>
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        <button className="so-btn-primary" onClick={handleSave}>Save</button>
                    </div>
                </div>

                <div className="so-body">
                    <main className="so-main">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {/* General Section */}
                        <div className="so-card" style={{ marginBottom: 0, borderRadius: '12px' }}>
                            <div className="so-card-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 7, background: '#eff6ff', color: '#2563eb', fontSize: 11.5, fontWeight: 700, border: '1px solid #dbeafe' }}>01</span>
                                <span className="so-card-title">General Information</span>
                            </div>
                            <div className="so-two-col">
                                <div className="so-fg">
                                    <label className="so-label">License Plate <span className="so-star">*</span></label>
                                    <input className="so-input so-input-req" type="text" name="license_plate" value={formData.license_plate} onChange={handleChange} required />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Model <span className="so-star">*</span></label>
                                    <input className="so-input so-input-req" type="text" name="model" value={formData.model} onChange={handleChange} required />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Make <span className="so-star">*</span></label>
                                    <input className="so-input so-input-req" type="text" name="make" value={formData.make} onChange={handleChange} required />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Owner Email <span className="so-star">*</span></label>
                                    <input className="so-input so-input-req" type="email" name="owner_email" value={formData.owner_email} onChange={handleChange} required />
                                </div>
                            </div>
                        </div>

                            {/* Details Section */}
                        <div className="so-card" style={{ marginBottom: 0, borderRadius: '12px' }}>
                            <div className="so-card-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 7, background: '#eff6ff', color: '#2563eb', fontSize: 11.5, fontWeight: 700, border: '1px solid #dbeafe' }}>02</span>
                                <span className="so-card-title">Details</span>
                            </div>
                            <div className="so-two-col">
                                <div className="so-fg">
                                    <label className="so-label">Odometer Value (Last) <span className="so-star">*</span></label>
                                    <input className="so-input so-input-req" type="text" name="odometer_value" value={formData.odometer_value} onChange={handleChange} required />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Chassis No</label>
                                    <input className="so-input" type="text" name="chassis_no" value={formData.chassis_no} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Acquisition Date</label>
                                    <input className="so-input" type="date" name="acquisition_date" value={formData.acquisition_date} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Vehicle Value</label>
                                    <input className="so-input" type="text" name="vehicle_value" value={formData.vehicle_value} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Location</label>
                                    <input className="so-input" type="text" name="location" value={formData.location} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Employee</label>
                                    <SearchableSelect
                                        value={formData.employee}
                                        onChange={(val) => handleChange({ target: { name: "employee", value: val } })}
                                        options={Array.isArray(employees) ? employees.map(e => ({ value: e.first_name || e.name || e.id, label: `${e.first_name || ''} ${e.last_name || ''}`.trim() || e.name })) : []}
                                        placeholder="Select Employee..."
                                        onCreateNew={() => handleNavigateForCreation("/employee-create", "employee", employees)}
                                        createNewText="+ Create a new Employee"
                                    />
                                </div>
                            </div>
                        </div>

                            {/* Insurance Details */}
                        <div className="so-card" style={{ marginBottom: 0, borderRadius: '12px' }}>
                            <div className="so-card-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 7, background: '#eff6ff', color: '#2563eb', fontSize: 11.5, fontWeight: 700, border: '1px solid #dbeafe' }}>03</span>
                                <span className="so-card-title"> {getDoctypeAlias('Insurance')} Details </span>
                            </div>
                            <div className="so-two-col">
                                <div className="so-fg">
                                    <label className="so-label">Insurance Company</label>
                                    <input className="so-input" type="text" name="insurance_company" value={formData.insurance_company} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Start Date</label>
                                    <input className="so-input" type="date" name="insurance_start_date" value={formData.insurance_start_date} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Policy No</label>
                                    <input className="so-input" type="text" name="policy_no" value={formData.policy_no} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">End Date</label>
                                    <input className="so-input" type="date" name="insurance_end_date" value={formData.insurance_end_date} onChange={handleChange} />
                                </div>
                            </div>
                        </div>

                            {/* Registration */}
                        <div className="so-card" style={{ marginBottom: 0, borderRadius: '12px' }}>
                            <div className="so-card-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 7, background: '#eff6ff', color: '#2563eb', fontSize: 11.5, fontWeight: 700, border: '1px solid #dbeafe' }}>04</span>
                                <span className="so-card-title">Registration</span>
                            </div>
                            <div className="so-two-col">
                                <div className="so-fg">
                                    <label className="so-label">Registration Number</label>
                                    <input className="so-input" type="text" name="registration_number" value={formData.registration_number} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Registration Start Date</label>
                                    <input className="so-input" type="date" name="registration_start_date" value={formData.registration_start_date} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Registration End Date</label>
                                    <input className="so-input" type="date" name="registration_end_date" value={formData.registration_end_date} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Authority</label>
                                    <input className="so-input" type="text" name="authority" value={formData.authority} onChange={handleChange} />
                                </div>
                            </div>
                        </div>

                            {/* Loan Details */}
                        <div className="so-card" style={{ marginBottom: 0, borderRadius: '12px' }}>
                            <div className="so-card-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 7, background: '#eff6ff', color: '#2563eb', fontSize: 11.5, fontWeight: 700, border: '1px solid #dbeafe' }}>05</span>
                                <span className="so-card-title"> {getDoctypeAlias('Loan')} Details </span>
                            </div>
                            <div className="so-two-col">
                                <div className="so-fg">
                                    <label className="so-label">Bank</label>
                                    <input className="so-input" type="text" name="bank" value={formData.bank} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Loan Start date</label>
                                    <input className="so-input" type="date" name="loan_start_date" value={formData.loan_start_date} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Loan Amount</label>
                                    <input className="so-input" type="text" name="loan_amount" value={formData.loan_amount} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Loan End Date</label>
                                    <input className="so-input" type="date" name="loan_end_date" value={formData.loan_end_date} onChange={handleChange} />
                                </div>
                            </div>
                        </div>

                            {/* Additional Details */}
                        <div className="so-card" style={{ marginBottom: 0, borderRadius: '12px' }}>
                            <div className="so-card-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 7, background: '#eff6ff', color: '#2563eb', fontSize: 11.5, fontWeight: 700, border: '1px solid #dbeafe' }}>06</span>
                                <span className="so-card-title"> {getDoctypeAlias('Additional')} Details </span>
                            </div>
                            <div className="so-two-col">
                                <div className="so-fg">
                                    <label className="so-label">Fuel Type <span className="so-star">*</span></label>
                                    <select className="so-select" name="fuel_type" value={formData.fuel_type} onChange={handleChange} required>
                                        {fuelTypes.map(ft => (
                                            <option key={ft} value={ft}>{ft}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Color</label>
                                    <input className="so-input" type="text" name="color" value={formData.color} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Fuel UOM <span className="so-star">*</span></label>
                                    <SearchableSelect
                                        value={formData.fuel_uom}
                                        onChange={(val) => handleChange({ target: { name: "fuel_uom", value: val } })}
                                        options={Array.isArray(uoms) ? uoms.map(u => ({ value: u.uom_name || u.name || u.id, label: u.uom_name || u.name })) : []}
                                        placeholder="Select UOM..."
                                        onCreateNew={() => setShowUOMModal(true)}
                                        createNewText="+ Create a new UOM"
                                    />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Wheels</label>
                                    <input className="so-input" type="text" name="wheels" value={formData.wheels} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Last Carbon Check</label>
                                    <input className="so-input" type="date" name="last_carbon_check" value={formData.last_carbon_check} onChange={handleChange} />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Doors</label>
                                    <input className="so-input" type="text" name="doors" value={formData.doors} onChange={handleChange} />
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
                    } catch (err) { }
                }}
            />
        </>
    );
};

export default CreateVehicle;



