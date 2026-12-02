import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";

const ReportBuilderModal = ({ isOpen, onClose, onSave, refDocType, initialColumns = [], initialFilters = [] }) => {
    const [allFields, setAllFields] = useState([]);
    const [selectedColumns, setSelectedColumns] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        if (isOpen && refDocType) {
            setSelectedColumns(initialColumns);
            fetchFields();
        }
    }, [isOpen, refDocType]);

    const fetchFields = async () => {
        if (!refDocType) {
            // For reports without a refDocType (like standard Stock Ledger), use initial columns as available fields
            setAllFields(initialColumns);
            // Default select all if none are selected yet, otherwise use initial
            setSelectedColumns(initialColumns.length > 0 ? initialColumns : initialColumns);
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/available_fields/${refDocType}`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (res.ok) {
                const data = await res.json();
                const mergedFields = [
                    ...(initialColumns || []),
                    ...data.filter(d => !(initialColumns || []).some(ic => ic.fieldname === d.fieldname)),
                ];
                setAllFields(mergedFields);

                // If the report already has saved columns, use them. 
                // Otherwise, check all fields by default.
                if (refDocType === "Stock Ledger Entry") {
                    const excludedFields = ["batch_no", "serial_no", "serial_and_batch_bundle"];
                    // If the user has saved a custom configuration, use it!
                    if (initialColumns && initialColumns.length > 0 && initialColumns.length !== data.length) {
                        const selected = data.filter(d => initialColumns.some(c => c.fieldname === d.fieldname));
                        setSelectedColumns(selected.length > 0 ? selected : initialColumns);
                    } else {
                        // Otherwise, it's the very first time, so check all EXCEPT the excluded ones
                        setSelectedColumns(data.filter(f => !excludedFields.includes(f.fieldname)));
                    }
                } else if (initialColumns && initialColumns.length > 0) {
                    if ((refDocType === "Purchase Invoice" || refDocType === "Sales Invoice") && initialColumns.length === data.length) {
                        setSelectedColumns([]); // Default to unchecked for Purchase/Sales Register if all are passed
                    } else {
                        setSelectedColumns(initialColumns);
                    }
                } else {
                    setSelectedColumns([]); // Default to unchecked for others
                }
            } else {
                setAllFields(initialColumns);
            }
        } catch (error) {
            console.error("Error fetching fields:", error);
            setAllFields(initialColumns);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const handleCheckboxChange = (field) => {
        setSelectedColumns(prev => {
            const isSelected = prev.some(c => c.fieldname === field.fieldname);
            if (isSelected) {
                return prev.filter(c => c.fieldname !== field.fieldname);
            } else {
                return [...prev, field];
            }
        });
    };

    const handleSave = () => {
        // Keep default/initial columns first, then append newly added columns after them
        const defaultCols = initialColumns.filter(ic =>
            selectedColumns.some(sc => sc.fieldname === ic.fieldname)
        );
        const addedCols = selectedColumns.filter(sc =>
            !initialColumns.some(ic => ic.fieldname === sc.fieldname)
        );

        onSave({ columns: [...defaultCols, ...addedCols], filters: initialFilters });
    };

    // Styling
    const overlayStyle = {
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(15, 23, 42, 0.6)", zIndex: 9999,
        display: "flex", justifyContent: "center", alignItems: "center",
        fontFamily: "'DM Sans', sans-serif"
    };

    const modalStyle = {
        background: "#ffffff", width: "800px", maxWidth: "95vw", height: "80vh",
        borderRadius: "12px", display: "flex", flexDirection: "column",
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)", overflow: "hidden"
    };

    const headerStyle = {
        padding: "20px 24px", borderBottom: "1px solid #e2e8f0",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        background: "#f8fafc"
    };

    const boStyle = {
        display: "flex", flex: 1, overflow: "hidden", background: "#f4f5fa"
    };

    const mainAreaStyle = {
        flex: 1, padding: "24px", display: "flex", flexDirection: "column",
        overflow: "hidden", position: "relative"
    };

    const fieldItemStyle = (isSelected) => ({
        padding: "12px 16px", background: isSelected ? "#ebf5ff" : "#ffffff",
        border: isSelected ? "1px solid #bfdbfe" : "1px solid #cbd5e1",
        borderRadius: "8px", marginBottom: "8px",
        cursor: "pointer", fontSize: "14px", fontWeight: "500",
        color: isSelected ? "#1e3a8a" : "#334155",
        display: "flex", alignItems: "center", gap: "12px", transition: "all 0.2s"
    });

    const checkboxStyle = {
        width: "18px", height: "18px", cursor: "pointer", accentColor: "#3b82f6"
    };

    const filteredFields = allFields.filter(f =>
        f.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.fieldname.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={overlayStyle} onClick={onClose}>
            <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
                <div style={headerStyle}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: "18px", color: "#0f172a", fontWeight: "700" }}>Report Builder: {refDocType}</h2>
                        <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#64748b" }}>Select the fields you want to include as report columns.</p>
                    </div>
                    <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer", color: "#64748b" }}>&times;</button>
                </div>

                <div style={boStyle}>
                    <div style={mainAreaStyle}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                <h3 style={{ fontSize: "15px", margin: 0, color: "#0f172a" }}>Report Columns</h3>
                                <button type="button" onClick={() => setSelectedColumns(allFields)} style={{ fontSize: "12px", background: "#e2e8f0", border: "none", padding: "4px 8px", borderRadius: "4px", cursor: "pointer", color: "#334155" }}>Select All</button>
                                <button type="button" onClick={() => setSelectedColumns([])} style={{ fontSize: "12px", background: "#e2e8f0", border: "none", padding: "4px 8px", borderRadius: "4px", cursor: "pointer", color: "#334155" }}>Deselect All</button>
                            </div>
                            <input
                                type="text"
                                placeholder="Search fields..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: "250px", padding: "8px 12px",
                                    border: "1px solid #cbd5e1", borderRadius: "6px",
                                    fontSize: "13px", outline: "none"
                                }}
                            />
                        </div>

                        <div style={{ flex: 1, overflowY: "auto", paddingRight: "8px" }}>
                            {loading ? (
                                <div style={{ fontSize: "14px", color: "#64748b", textAlign: "center", padding: "20px" }}>Loading fields...</div>
                            ) : filteredFields.length === 0 ? (
                                <div style={{ fontSize: "14px", color: "#64748b", textAlign: "center", padding: "20px" }}>No fields found.</div>
                            ) : (
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                    {filteredFields.map(field => {
                                        const isSelected = selectedColumns.some(c => c.fieldname === field.fieldname);
                                        return (
                                            <div
                                                key={field.fieldname}
                                                onClick={() => handleCheckboxChange(field)}
                                                style={{ ...fieldItemStyle(isSelected), cursor: "pointer" }}
                                            >
                                                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                                                    <div
                                                        style={{
                                                            width: "46px",
                                                            height: "24px",
                                                            borderRadius: "8px",
                                                            background: isSelected ? "#059669" : "#e2e8f0",
                                                            border: isSelected ? "1px solid #059669" : "1px solid #cbd5e1",
                                                            position: "relative",
                                                            transition: "all 0.2s",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "space-between",
                                                            padding: "0 6px",
                                                        }}
                                                    >
                                                        <span style={{ fontSize: "11px", color: "#fff", fontWeight: 700, opacity: isSelected ? 1 : 0 }}>✓</span>
                                                        <span style={{ fontSize: "11px", color: "#64748b", fontWeight: 700, opacity: isSelected ? 0 : 1 }}>×</span>
                                                        <div
                                                            style={{
                                                                position: "absolute",
                                                                top: "2px",
                                                                left: isSelected ? "24px" : "2px",
                                                                width: "18px",
                                                                height: "18px",
                                                                borderRadius: "5px",
                                                                background: "#ffffff",
                                                                boxShadow: "0 1px 2px rgba(0,0,0,0.18)",
                                                                transition: "left 0.2s",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                fontSize: "9px",
                                                                color: "#94a3b8",
                                                                letterSpacing: "1px",
                                                                fontWeight: 600,
                                                            }}
                                                        >
                                                            |||
                                                        </div>
                                                    </div>
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                        <span>{field.label}</span>
                                                        <span style={{ fontSize: "12px", color: isSelected ? "#3b82f6" : "#94a3b8" }}>({field.fieldtype})</span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div style={{ padding: "16px 24px", borderTop: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                    <button
                        onClick={onClose}
                        style={{ padding: "8px 16px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", color: "#334155", fontWeight: "600", cursor: "pointer" }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        style={{ padding: "8px 24px", background: "#3b82f6", border: "none", borderRadius: "6px", color: "#ffffff", fontWeight: "600", cursor: "pointer" }}
                    >
                        Update Report
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReportBuilderModal;

