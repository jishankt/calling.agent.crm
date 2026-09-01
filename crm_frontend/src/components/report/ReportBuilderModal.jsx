import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";

const ReportBuilderModal = ({ isOpen, onClose, onSave, refDocType, initialColumns = [], initialFilters = [] }) => {
    const [availableFields, setAvailableFields] = useState([]);
    const [columns, setColumns] = useState(initialColumns);
    const [loading, setLoading] = useState(false);
    const [draggedItem, setDraggedItem] = useState(null);
    const [dragOverarea, setDragOverarea] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        if (isOpen && refDocType) {
            setColumns(initialColumns);
            fetchFields();
        }
    }, [isOpen, refDocType]);

    const fetchFields = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/available_fields/${refDocType}`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (res.ok) {
                const data = await res.json();
                // Filter out already selected columns
                const selectedNames = initialColumns.map(c => c.fieldname);
                const filtered = data.filter(f => !selectedNames.includes(f.fieldname));
                setAvailableFields(filtered);
            }
        } catch (error) {
            console.error("Error fetching fields:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const handleDragStart = (e, item, source) => {
        setDraggedItem({ item, source });
        e.dataTransfer.effectAllowed = "move";
        // Ghost image workaround
        const crt = e.target.cloneNode(true);
        crt.style.position = "absolute"; crt.style.top = "-1000px"; crt.style.right = "-1000px";
        document.body.appendChild(crt);
        e.dataTransfer.setDragImage(crt, 0, 0);
        setTimeout(() => document.body.removeChild(crt), 10);
    };

    const handleDragOver = (e, area) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setDragOverarea(area);
    };

    const handleDragLeave = () => {
        setDragOverarea(null);
    };

    const handleDrop = (e, targetarea) => {
        e.preventDefault();
        setDragOverarea(null);

        if (!draggedItem) return;

        const { item, source } = draggedItem;

        if (source === "available" && targetarea === "columns") {
            setAvailableFields(prev => prev.filter(f => f.fieldname !== item.fieldname));
            setColumns(prev => [...prev, item]);
        } else if (source === "columns" && targetarea === "available") {
            setColumns(prev => prev.filter(f => f.fieldname !== item.fieldname));
            setAvailableFields(prev => [...prev, item]);
        }

        setDraggedItem(null);
    };

    const handleRemoveColumn = (fieldname) => {
        const itemToRemove = columns.find(c => c.fieldname === fieldname);
        if (itemToRemove) {
            setColumns(prev => prev.filter(c => c.fieldname !== fieldname));
            setAvailableFields(prev => [...prev, itemToRemove]);
        }
    };

    const handleSave = () => {
        onSave({ columns, filters: initialFilters });
    };

    // Styling
    const overlayStyle = {
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(15, 23, 42, 0.6)", zIndex: 9999,
        display: "flex", justifyContent: "center", alignItems: "center",
        fontFamily: "'DM Sans', sans-serif"
    };

    const modalStyle = {
        background: "#ffffff", width: "900px", maxWidth: "95vw", height: "80vh",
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

    const sidebarStyle = {
        width: "300px", background: "#ffffff", borderRight: "1px solid #e2e8f0",
        display: "flex", flexDirection: "column", padding: "20px", overflowY: "auto"
    };

    const mainAreaStyle = {
        flex: 1, padding: "24px", display: "flex", flexDirection: "column",
        overflow: "hidden", position: "relative"
    };

    const fieldItemStyle = (isDragging) => ({
        padding: "10px 14px", background: isDragging ? "#e2e8f0" : "#f8fafc",
        border: "1px solid #cbd5e1", borderRadius: "6px", marginBottom: "8px",
        cursor: "grab", fontSize: "13px", fontWeight: "500", color: "#334155",
        display: "flex", alignItems: "center", gap: "8px", transition: "all 0.2s"
    });

    const dropzoneStyle = (isOver) => ({
        background: isOver ? "#f1f5f9" : "#ffffff",
        border: isOver ? "2px dashed #3b82f6" : "2px dashed #cbd5e1",
        borderRadius: "12px", flex: 1, padding: "24px",
        transition: "all 0.2s", display: "flex", flexDirection: "column", gap: "10px",
        overflowY: "auto"
    });

    const colBadgeStyle = {
        background: "#ebf5ff", color: "#1e3a8a", padding: "10px 14px",
        borderRadius: "6px", fontSize: "13px", fontWeight: "600",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        border: "1px solid #bfdbfe", cursor: "grab"
    };

    return (
        <div style={overlayStyle}>
            <div style={modalStyle}>
                <div style={headerStyle}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: "18px", color: "#0f172a", fontWeight: "700" }}>Report Builder: {refDocType}</h2>
                        <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#64748b" }}>Drag and drop fields to configure your report columns.</p>
                    </div>
                    <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer", color: "#64748b" }}>&times;</button>
                </div>

                <div style={boStyle}>
                    {/* LEFT SIDEBAR - AVAILABLE FIELDS */}
                    <div style={sidebarStyle}
                        onDragOver={(e) => handleDragOver(e, "available")}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, "available")}
                    >
                        <h3 style={{ fontSize: "14px", margin: "0 0 16px 0", color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px" }}>Available Fields</h3>

                        <input
                            type="text"
                            placeholder="Search fields..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: "100%", padding: "8px 12px", marginBottom: "16px",
                                border: "1px solid #cbd5e1", borderRadius: "6px",
                                fontSize: "13px", outline: "none", boxSizing: "border-box"
                            }}
                        />

                        {loading ? (
                            <div style={{ fontSize: "13px", color: "#64748b" }}>Loading fields...</div>
                        ) : availableFields.length === 0 ? (
                            <div style={{ fontSize: "13px", color: "#64748b" }}>No fields left.</div>
                        ) : (
                            availableFields
                                .filter(f => f.label.toLowerCase().includes(searchTerm.toLowerCase()) || f.fieldname.toLowerCase().includes(searchTerm.toLowerCase()))
                                .map(field => (
                                    <div
                                        key={field.fieldname}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, field, "available")}
                                        style={fieldItemStyle(draggedItem?.item?.fieldname === field.fieldname)}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><circle cx="9" cy="5" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="19" r="1" /><circle cx="15" cy="5" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="19" r="1" /></svg>
                                        {field.label} ({field.fieldtype})
                                    </div>
                                ))
                        )}
                    </div>

                    {/* RIGHT MAIN area - DROPZONE */}
                    <div style={mainAreaStyle}>
                        <h3 style={{ fontSize: "15px", margin: "0 0 12px 0", color: "#0f172a" }}>Report Columns</h3>

                        <div
                            style={dropzoneStyle(dragOverarea === "columns")}
                            onDragOver={(e) => handleDragOver(e, "columns")}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, "columns")}
                        >
                            {columns.length === 0 ? (
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#94a3b8", opacity: 0.7 }}>
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: "12px" }}>
                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line>
                                    </svg>
                                    <span style={{ fontSize: "14px", fontWeight: "500" }}>Drag fields here to add columns</span>
                                </div>
                            ) : (
                                columns.map(col => (
                                    <div
                                        key={col.fieldname}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, col, "columns")}
                                        style={colBadgeStyle}
                                    >
                                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2"><circle cx="9" cy="5" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="19" r="1" /><circle cx="15" cy="5" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="19" r="1" /></svg>
                                            {col.label}
                                        </div>
                                        <button
                                            onClick={() => handleRemoveColumn(col.fieldname)}
                                            style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "16px", padding: "0 4px" }}
                                        >&times;</button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div style={{ padding: "16px 24px", borderTop: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                    <button
                        onClick={onClose}
                        style={{ padding: "8px 16px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", color: "#334155", fontWeight: "600", cursor: "pointer" }}
                    >
                        Back
                    </button>
                    <button
                        onClick={handleSave}
                        style={{ padding: "8px 24px", background: "#3b82f6", border: "none", borderRadius: "6px", color: "#ffffff", fontWeight: "600", cursor: "pointer" }}
                    >
                        Save Report
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReportBuilderModal;

