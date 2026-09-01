import React from "react";
import { Plus, Trash2, Settings } from "lucide-react";

const DriverLicenseCategoriesTable = ({ categories, setCategories }) => {
    const handleCategoryChange = (id, field, value) => {
        setCategories(categories.map(cat => cat.id === id ? { ...cat, [field]: value } : cat));
    };

    const addCategory = () => {
        setCategories([...categories, { id: Date.now(), driver_licence_class: "", description: "", issuing_date: "", expiry_date: "" }]);
    };

    const removeCategory = (id) => {
        setCategories(categories.filter(cat => cat.id !== id));
    };

    return (
        <div className="so-card">
            <div className="so-card-header" style={{ borderBottom: 'none', marginBottom: '10px', paddingBottom: '0' }}>
                <span className="so-card-title" style={{ fontSize: '15px' }}>Driving License Categories</span>
            </div>

            <div style={{ marginBottom: '12px' }}>
                <label className="so-label">Driving License Category</label>
            </div>

            <div className="so-table-wrap">
                <table className="so-table">
                    <thead>
                        <tr>
                            <th style={{ width: '40px' }}><input type="checkbox" /></th>
                            <th style={{ width: '40px' }}>No.</th>
                            <th>Driver licence class</th>
                            <th>Description</th>
                            <th>Issuing Date</th>
                            <th>Expiry Date</th>
                            <th style={{ width: '50px', textAlign: 'center' }}><Settings size={14} color="#64748b" /></th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: 'center', padding: '30px 0', color: '#64748b' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
                                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                                <line x1="3" y1="9" x2="21" y2="9"></line>
                                                <line x1="9" y1="21" x2="9" y2="9"></line>
                                            </svg>
                                        </div>
                                        <span>No Data</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            categories.map((cat, index) => (
                                <tr key={cat.id}>
                                    <td><input type="checkbox" /></td>
                                    <td>{index + 1}</td>
                                    <td><input className="so-ti" value={cat.driver_licence_class} onChange={(e) => handleCategoryChange(cat.id, 'driver_licence_class', e.target.value)} placeholder="Class..." /></td>
                                    <td><input className="so-ti" value={cat.description} onChange={(e) => handleCategoryChange(cat.id, 'description', e.target.value)} placeholder="Description..." /></td>
                                    <td><input className="so-ti" type="date" value={cat.issuing_date} onChange={(e) => handleCategoryChange(cat.id, 'issuing_date', e.target.value)} /></td>
                                    <td><input className="so-ti" type="date" value={cat.expiry_date} onChange={(e) => handleCategoryChange(cat.id, 'expiry_date', e.target.value)} /></td>
                                    <td style={{ textAlign: 'center' }}>
                                        <button type="button" className="del-btn" onClick={() => removeCategory(cat.id)}><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <div style={{ marginTop: '14px' }}>
                <button type="button" className="so-btn-ghost" onClick={addCategory}>
                    Add Row
                </button>
            </div>
        </div>
    );
};

export default DriverLicenseCategoriesTable;
