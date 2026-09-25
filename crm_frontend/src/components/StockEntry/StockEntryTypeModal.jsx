import React, { useState } from 'react';
import { API_BASE_URL } from "../../config";

export default function StockEntryTypeModal({ isOpen, onClose, onSuccess }) {
    const [name, setName] = useState("");
    const [purpose, setPurpose] = useState("Material Issue");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/stock-entry-type/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ name, purpose })
            });

            const data = await res.json();
            if (res.ok) {
                onSuccess(data);
                setName("");
                setPurpose("Material Issue");
            } else {
                setError(data.detail || "Failed to create Stock Entry Type");
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)", display: "flex",
            alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
            <div style={{
                background: "white", padding: "24px", borderRadius: "8px",
                width: "400px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
            }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                    <h2 style={{ margin: 0, fontSize: "18px" }}>New Stock Entry Type</h2>
                    <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>×</button>
                </div>

                {error && <div style={{ color: "red", marginBottom: "15px", fontSize: "14px" }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: "15px" }}>
                        <label style={{ display: "block", marginBottom: "5px", fontSize: "14px", fontWeight: "bold" }}>
                            Stock Entry Type Name <span style={{ color: "red" }}>*</span>
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            style={{
                                width: "100%", padding: "8px",
                                border: "1px solid #e2e8f0", borderRadius: "4px"
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: "24px" }}>
                        <label style={{ display: "block", marginBottom: "5px", fontSize: "14px", fontWeight: "bold" }}>
                            Purpose <span style={{ color: "red" }}>*</span>
                        </label>
                        <select
                            required
                            value={purpose}
                            onChange={(e) => setPurpose(e.target.value)}
                            style={{
                                width: "100%", padding: "8px",
                                border: "1px solid #e2e8f0", borderRadius: "4px"
                            }}
                        >
                            <option value="Material Issue">Material Issue</option>
                            <option value="Material Receipt">Material Receipt</option>
                            <option value="Material Transfer">Material Transfer</option>
                            <option value="Material Transfer for Manufacture">Material Transfer for Manufacture</option>
                            <option value="Material Consumption for Manufacture">Material Consumption for Manufacture</option>
                            <option value="Manufacture">Manufacture</option>
                            <option value="Repack">Repack</option>
                            <option value="Send to Subcontractor">Send to Subcontractor</option>
                            <option value="Disassemble">Disassemble</option>
                            <option value="Material Request">Material Request</option>
                            <option value="Stock Bundling">Stock Bundling</option>
                            <option value="Stock Unbuilding">Stock Unbuilding</option>
                            <option value="Stock Reconciliation">Stock Reconciliation</option>
                            <option value="Stock Repacking">Stock Repacking</option>
                            <option value="Stock Hold">Stock Hold</option>
                        </select>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                background: "#0f172a", color: "white",
                                border: "none", padding: "8px 16px",
                                borderRadius: "4px", cursor: loading ? "not-allowed" : "pointer"
                            }}
                        >
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
