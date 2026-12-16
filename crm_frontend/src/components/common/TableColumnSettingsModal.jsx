import React, { useState, useCallback } from "react";

/**
 * Reusable hook to manage visible column keys for a child table,
 * persisted in localStorage with a safe fallback to defaultKeys.
 */
export function useTableColumnSettings(storageKey, columns, defaultKeys) {
    const fallbackKeys = defaultKeys && defaultKeys.length > 0 ? defaultKeys : columns.map((c) => c.key);

    const [visibleColumns, setVisibleColumns] = useState(() => {
        try {
            const saved = localStorage.getItem(storageKey);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const validKeys = parsed.filter((k) => columns.some((c) => c.key === k));
                    if (validKeys.length > 0) return validKeys;
                }
            }
        } catch {
            // ignore invalid storage
        }
        return fallbackKeys;
    });

    const toggleColumn = useCallback(
        (colKey) => {
            setVisibleColumns((prev) => {
                const next = prev.includes(colKey)
                    ? prev.filter((k) => k !== colKey)
                    : [...prev, colKey];
                const finalCols = next.length > 0 ? next : fallbackKeys;
                try {
                    localStorage.setItem(storageKey, JSON.stringify(finalCols));
                } catch {
                    // ignore storage quota errors
                }
                return finalCols;
            });
        },
        [storageKey, fallbackKeys]
    );

    const resetToDefault = useCallback(() => {
        setVisibleColumns(fallbackKeys);
        try {
            localStorage.setItem(storageKey, JSON.stringify(fallbackKeys));
        } catch {
            // ignore storage quota errors
        }
    }, [storageKey, fallbackKeys]);

    const activeColumns = columns.filter((c) => visibleColumns.includes(c.key));

    return { visibleColumns, activeColumns, toggleColumn, resetToDefault };
}

/**
 * Reusable Table Column Settings Modal matching BrandForm's Configure Columns UI.
 */
export default function TableColumnSettingsModal({
    isOpen,
    onClose,
    title = "Configure Table Columns",
    columns = [],
    visibleColumns = [],
    onToggleColumn,
    onResetToDefault,
}) {
    if (!isOpen) return null;

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(15, 23, 42, 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1100,
                padding: "20px",
            }}
            onClick={onClose}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "520px",
                    maxHeight: "85vh",
                    background: "var(--clp-card-bg, #ffffff)",
                    color: "var(--clp-text-primary, #0f172a)",
                    border: "1px solid var(--clp-border, #e2e8f0)",
                    borderRadius: "8px",
                    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "14px 20px",
                        borderBottom: "1px solid var(--clp-border, #e2e8f0)",
                    }}
                >
                    <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700 }}>{title}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            background: "none",
                            border: "none",
                            fontSize: "16px",
                            cursor: "pointer",
                            color: "var(--clp-text-secondary, #64748b)",
                        }}
                    >
                        ✕
                    </button>
                </div>

                <div style={{ padding: "16px 20px", overflowY: "auto", flex: 1 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "10px" }}>
                        {columns.map((col) => {
                            const checked = visibleColumns.includes(col.key);
                            return (
                                <label
                                    key={col.key}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "10px",
                                        padding: "8px 12px",
                                        borderRadius: "6px",
                                        border: "1px solid var(--clp-border, #e2e8f0)",
                                        background: checked
                                            ? "var(--clp-primary-tint, #eff6ff)"
                                            : "var(--clp-card-subtle, #f8fafc)",
                                        cursor: "pointer",
                                        fontSize: "13px",
                                        fontWeight: 500,
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => onToggleColumn(col.key)}
                                        style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                    />
                                    <span>
                                        {col.label}
                                        {col.required && <span style={{ color: "#ef4444" }}> *</span>}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "12px 20px",
                        borderTop: "1px solid var(--clp-border, #e2e8f0)",
                    }}
                >
                    <button
                        type="button"
                        onClick={onResetToDefault}
                        style={{
                            height: "32px",
                            padding: "0 12px",
                            borderRadius: "6px",
                            border: "1px solid var(--clp-border, #e2e8f0)",
                            background: "var(--clp-card-subtle, #f8fafc)",
                            color: "var(--clp-text-primary, #334155)",
                            fontSize: "12.5px",
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        Reset to Default
                    </button>
                    <button
                        type="button"
                        className="clp-btn clp-btn-primary"
                        style={{ borderRadius: "6px", height: "32px", padding: "0 16px" }}
                        onClick={onClose}
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}
