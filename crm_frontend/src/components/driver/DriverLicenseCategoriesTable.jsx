import "../../styles/clp-theme.css";
import React from "react";
import { Trash2, Settings } from "lucide-react";

const DriverLicenseCategoriesTable = ({ categories, setCategories, disabled = false }) => {
    const handleCategoryChange = (id, field, value) => {
        if (disabled) return;
        setCategories(categories.map(cat => cat.id === id ? { ...cat, [field]: value } : cat));
    };

    const addCategory = () => {
        if (disabled) return;
        setCategories([...categories, { id: Date.now(), driver_licence_class: "", description: "", issuing_date: "", expiry_date: "" }]);
    };

    const removeCategory = (id) => {
        if (disabled) return;
        setCategories(categories.filter(cat => cat.id !== id));
    };

    return (
        <div>
            <div style={{ marginBottom: "10px" }}>
                <div style={{ fontFamily: "'Sora', var(--clp-font-family)", fontSize: "14px", fontWeight: 700, color: "var(--clp-text-primary)", marginBottom: "4px" }}>
                    Driving License Categories
                </div>
                <label className="clp-label">Driving License Category</label>
            </div>

            <div className="dr-table-wrap">
                <table className="dr-table">
                    <thead>
                        <tr>
                            <th style={{ width: "44px" }}>
                                <input type="checkbox" className="dr-checkbox" disabled={disabled} />
                            </th>
                            <th style={{ width: "56px" }}>No.</th>
                            <th>Driver licence class</th>
                            <th>Description</th>
                            <th>Issuing Date</th>
                            <th>Expiry Date</th>
                            <th style={{ width: "56px", textAlign: "center" }}>
                                <Settings size={14} style={{ color: "var(--clp-text-muted)" }} />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: "center", padding: "32px 16px", color: "var(--clp-text-muted)" }}>
                                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                                        <div style={{ padding: "12px", border: "1px solid var(--clp-border)", borderRadius: "8px", background: "var(--clp-card-subtle)" }}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
                                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                                <line x1="3" y1="9" x2="21" y2="9"></line>
                                                <line x1="9" y1="21" x2="9" y2="9"></line>
                                            </svg>
                                        </div>
                                        <span style={{ fontSize: "13px", fontWeight: 500 }}>No Data</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            categories.map((cat, index) => (
                                <tr key={cat.id}>
                                    <td><input type="checkbox" className="dr-checkbox" disabled={disabled} /></td>
                                    <td style={{ color: "var(--clp-text-secondary)", fontWeight: 600 }}>{index + 1}</td>
                                    <td><input className="clp-input dr-ti" value={cat.driver_licence_class} onChange={(e) => handleCategoryChange(cat.id, "driver_licence_class", e.target.value)} placeholder="Class..." disabled={disabled} /></td>
                                    <td><input className="clp-input dr-ti" value={cat.description} onChange={(e) => handleCategoryChange(cat.id, "description", e.target.value)} placeholder="Description..." disabled={disabled} /></td>
                                    <td><input className="clp-input dr-ti" type="date" value={cat.issuing_date} onChange={(e) => handleCategoryChange(cat.id, "issuing_date", e.target.value)} disabled={disabled} /></td>
                                    <td><input className="clp-input dr-ti" type="date" value={cat.expiry_date} onChange={(e) => handleCategoryChange(cat.id, "expiry_date", e.target.value)} disabled={disabled} /></td>
                                    <td style={{ textAlign: "center" }}>
                                        <button type="button" className="dr-del-btn" onClick={() => removeCategory(cat.id)} title="Remove row" disabled={disabled} style={disabled ? { opacity: 0.4, cursor: "not-allowed" } : undefined}>
                                            <Trash2 size={15} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <div style={{ marginTop: "12px" }}>
                <button type="button" className="clp-btn clp-btn-ghost" onClick={addCategory} disabled={disabled}>
                    Add Row
                </button>
            </div>
        </div>
    );
};

export default DriverLicenseCategoriesTable;
