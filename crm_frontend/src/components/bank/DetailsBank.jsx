import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const DetailsBank = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [isDataImportOpen, setIsDataImportOpen] = useState(true);
    
    const [formData, setFormData] = useState({
        bank_name: "",
        website: "",
        swift_number: "",
        transaction_mapping: []
    });

    useEffect(() => {
        fetchBankDetails();
    }, [id]);

    const fetchBankDetails = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                ...(token && { "Authorization": `Bearer ${token}` })
            };
            const response = await fetch(`${API_BASE_URL}/banks/${id}`, { headers });
            
            if (response.ok) {
                const data = await response.json();
                setFormData({
                    bank_name: data.bank_name || "",
                    website: data.website || "",
                    swift_number: data.swift_number || "",
                    transaction_mapping: data.transaction_mappings?.map(m => ({
                        ...m,
                        selected: false,
                        id: m.id || Date.now() + Math.random()
                    })) || []
                });
            } else {
                alert("Failed to fetch Bank details.");
                navigate("/banks");
            }
        } catch (error) {
            console.error("Error fetching bank:", error);
            alert("Network error fetching bank.");
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleMappingChange = (index, field, value) => {
        const newMapping = [...formData.transaction_mapping];
        newMapping[index][field] = value;
        setFormData({ ...formData, transaction_mapping: newMapping });
    };

    const addRow = () => {
        setFormData(prev => ({
            ...prev,
            transaction_mapping: [
                ...prev.transaction_mapping,
                { id: Date.now(), selected: false, field_in_bank_transaction: "", column_in_bank_file: "" }
            ]
        }));
    };

    const handleSave = async () => {
        if (!formData.bank_name) {
            alert("Please fill in the required field: Bank Name.");
            return;
        }

        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        const payload = { ...formData };

        try {
            const res = await fetch(`${API_BASE_URL}/banks/${id}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                alert("Bank Updated Successfully!");
                navigate('/banks');
            } else {
                const err = await res.json();
                alert(`Failed to save: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error saving bank:", error);
            alert("Network error while saving Bank.");
        } finally {
            setLoading(false);
        }
    };

    // --- CSS Styles ---
    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .so-topbar-right { display: flex; align-items: center; gap: 10px; }
    
    .so-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; justify-content: center; outline: none; }
    .so-btn-primary { background: #111827; color: #ffffff; }
    .so-btn-primary:hover { background: #1f2937; }
    
    .so-btn-outline { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-outline:hover { background: #f8fafc; color: #0f172a; border-color: #94a3b8; }

    .so-body { flex: 1; display: flex; overflow: hidden; }
    
    .so-main { flex: 1; overflow-y: auto; padding: 24px; background: #f4f5fa; }
    .so-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
    .so-card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 24px; cursor: pointer; }
    .so-card-title { font-family: 'DM Sans', sans-serif; font-size: 16px; font-weight: 600; color: #1e293b; }
    
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 13px; font-weight: 500; color: #64748b; }
    .so-star { color: #ef4444; }
    
    .so-input { height: 38px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s; }
    .so-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59,130,246,0.1); }
    
    /* Table Styles */
    .so-table-wrapper { border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; margin-top: 12px; }
    .so-table { width: 100%; border-collapse: collapse; text-align: left; }
    .so-table th { background: #f8fafc; font-size: 12px; font-weight: 500; color: #64748b; padding: 12px; border-bottom: 1px solid #cbd5e1; }
    .so-table td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #1e293b; vertical-align: middle; }
    .so-table th:not(:last-child), .so-table td:not(:last-child) { border-right: 1px solid #e2e8f0; }
    .so-table tr:last-child td { border-bottom: none; }
    
    .table-checkbox { width: 16px; height: 16px; cursor: pointer; accent-color: #3b82f6; }
    .table-input { border: none; outline: none; font-size: 14px; font-family: 'DM Sans', sans-serif; width: 100%; background: transparent; }
    
    .icon-btn { background: none; border: none; cursor: pointer; color: #94a3b8; display: flex; align-items: center; justify-content: center; }
    .icon-btn:hover { color: #475569; }
    `;

    if (fetching) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f4f5fa' }}>
                Loading {getDoctypeAlias('Bank')} Details...
            </div>
        );
    }

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                {/* TOP BAR */}
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <div className="so-topbar-icon" style={{ background: 'none' }}>
                            <svg viewBox="0 0 24 24" style={{ width: 20, height: 20, stroke: "#64748b", fill: "none", strokeWidth: 2 }}>
                                <line x1="3" y1="12" x2="21" y2="12"></line>
                                <line x1="3" y1="6" x2="21" y2="6"></line>
                                <line x1="3" y1="18" x2="21" y2="18"></line>
                            </svg>
                        </div>
                        <span className="so-topbar-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <span onClick={() => navigate('/banks')} style={{ cursor: 'pointer', color: '#64748b', fontSize: '13px', fontWeight: 500, textDecoration: 'underline' }}>Banks</span> <span style={{ color: '#cbd5e1' }}>/</span>
                            <span>{formData.bank_name}</span>
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        <button type="button" className="so-btn so-btn-primary" onClick={handleSave} disabled={loading}>
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>
                </div>

                {/* body */}
                <div className="so-body">
                    <main className="so-main">
                        <form>
                            {/* {getDoctypeAlias('Bank')} Details */}
                            <div className="so-card">
                                <div className="so-card-header" style={{ cursor: 'default' }}>
                                    <span className="so-card-title"> {getDoctypeAlias('Bank')} Details </span>
                                </div>
                                <div className="so-two-col">
                                    <div className="so-fg">
                                        <label className="so-label">Bank Name <span className="so-star">*</span></label>
                                        <input type="text" className="so-input" name="bank_name" value={formData.bank_name} onChange={handleChange} required />
                                    </div>
                                    <div className="so-fg">
                                        <label className="so-label">Website</label>
                                        <input type="text" className="so-input" name="website" value={formData.website} onChange={handleChange} />
                                    </div>
                                    <div className="so-fg">
                                        <label className="so-label">SWIFT number</label>
                                        <input type="text" className="so-input" name="swift_number" value={formData.swift_number} onChange={handleChange} />
                                    </div>
                                </div>
                            </div>

                            {/* Data Import Configuration */}
                            <div className="so-card">
                                <div className="so-card-header" onClick={() => setIsDataImportOpen(!isDataImportOpen)}>
                                    <span className="so-card-title">Data Import Configuration</span>
                                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="2" style={{ transform: isDataImportOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                                        <polyline points="6 9 12 15 18 9"></polyline>
                                    </svg>
                                </div>
                                
                                {isDataImportOpen && (
                                    <div>
                                        <div className="so-label" style={{ marginBottom: "8px" }}>Bank Transaction Mapping</div>
                                        <div className="so-table-wrapper">
                                            <table className="so-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "40px", textAlign: "center" }}>
                                                            <input type="checkbox" className="table-checkbox" />
                                                        </th>
                                                        <th style={{ width: "60px", textAlign: "center" }}>No.</th>
                                                        <th>Field in Bank Transaction <span className="so-star">*</span></th>
                                                        <th>Column in Bank File <span className="so-star">*</span></th>
                                                        <th style={{ width: "50px", textAlign: "center" }}>
                                                            <button type="button" className="icon-btn">
                                                                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                                                            </button>
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {formData.transaction_mapping.map((row, idx) => (
                                                        <tr key={row.id}>
                                                            <td style={{ textAlign: "center" }}>
                                                                <input 
                                                                    type="checkbox" 
                                                                    className="table-checkbox"
                                                                    checked={row.selected}
                                                                    onChange={(e) => handleMappingChange(idx, 'selected', e.target.checked)}
                                                                />
                                                            </td>
                                                            <td style={{ textAlign: "center", color: "#64748b" }}>{idx + 1}</td>
                                                            <td>
                                                                <input 
                                                                    type="text" 
                                                                    className="table-input" 
                                                                    value={row.field_in_bank_transaction} 
                                                                    onChange={(e) => handleMappingChange(idx, 'field_in_bank_transaction', e.target.value)}
                                                                    placeholder="unallocated_amount"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input 
                                                                    type="text" 
                                                                    className="table-input" 
                                                                    value={row.column_in_bank_file}
                                                                    onChange={(e) => handleMappingChange(idx, 'column_in_bank_file', e.target.value)}
                                                                    placeholder="Column in Bank File"
                                                                />
                                                            </td>
                                                            <td style={{ textAlign: "center" }}>
                                                                <button type="button" className="icon-btn">
                                                                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" strokeWidth="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                        <button 
                                            type="button" 
                                            className="so-btn so-btn-outline" 
                                            style={{ marginTop: "16px" }}
                                            onClick={addRow}
                                        >
                                            Add Row
                                        </button>
                                    </div>
                                )}
                            </div>
                        </form>
                    </main>
                </div>
            </div>
        </>
    );
};

export default DetailsBank;


