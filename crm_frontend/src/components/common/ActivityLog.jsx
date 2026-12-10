import React, { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "../../config";

const formatDateTime = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    });
};

export default function ActivityLog({ doctype, docId, title = "Activity Log", refreshKey = 0, createdAt = null }) {
    const [items, setItems] = useState([]);
    const [docCreatedAt, setDocCreatedAt] = useState(null);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [isOpen, setIsOpen] = useState(true);

    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    const fetchLogs = useCallback(async () => {
        if (!doctype || !docId) return;
        setLoading(true);
        try {
            const qp = new URLSearchParams({ doctype, doc_id: String(docId) });
            const res = await fetch(`${API_BASE_URL}/activity-logs?${qp.toString()}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            if (res.ok) {
                const data = await res.json();
                setItems(data.items || []);
                setDocCreatedAt(data.doc_created_at || null);
            }
        } catch (err) {
            console.error("Failed to fetch activity logs:", err);
        } finally {
            setLoading(false);
        }
    }, [doctype, docId, token]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs, refreshKey]);

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!comment.trim() || !doctype || !docId) return;
        setSubmitting(true);
        try {
            const res = await fetch(`${API_BASE_URL}/activity-logs`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    doctype,
                    doc_id: String(docId),
                    action: "Commented",
                    details: comment.trim(),
                }),
            });
            if (res.ok) {
                setComment("");
                await fetchLogs();
            }
        } catch (err) {
            console.error("Failed to add activity log:", err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ background: "var(--clp-card-bg, #fff)", border: "1px solid var(--clp-border, #e2e8f0)", borderRadius: "12px", padding: "16px", marginTop: "16px" }}>
            <div
                onClick={() => setIsOpen((prev) => !prev)}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: isOpen ? "12px" : 0, cursor: "pointer", userSelect: "none" }}
            >
                <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--clp-text-primary, #0f172a)" }}>{title}</span>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontSize: "11px", color: "var(--clp-text-secondary, #64748b)", background: "var(--clp-card-subtle, #f1f5f9)", padding: "2px 8px", borderRadius: "999px" }}>
                        {items.length}
                    </span>
                    <span style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)" }}>{isOpen ? "▾" : "▸"}</span>
                </div>
            </div>

            {isOpen && (
                <>



                    {loading ? (
                        <div style={{ fontSize: "12.5px", color: "#94a3b8", padding: "8px 0" }}>Loading activity...</div>
                    ) : items.length === 0 ? (
                        <div style={{ fontSize: "12.5px", color: "#94a3b8", padding: "8px 0" }}>No activity yet.</div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "260px", overflowY: "auto" }}>
                            {items.map((item) => (
                                <div key={item.id} style={{ borderLeft: "2px solid #bfdbfe", paddingLeft: "10px", fontSize: "12.5px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", color: "var(--clp-text-primary, #0f172a)", fontWeight: 600 }}>
                                        <span>{item.created_by || "User"} · {item.action}</span>
                                        <span style={{ fontSize: "11px", color: "var(--clp-text-muted, #94a3b8)", fontWeight: 400 }}>
                                            {formatDateTime(item.created_at)}
                                        </span>
                                    </div>
                                    {item.details && <div style={{ color: "var(--clp-text-secondary, #475569)", marginTop: "2px", whiteSpace: "pre-line" }}>{item.details}</div>}
                                </div>
                            ))}
                        </div>
                    )}

                    {(createdAt || docCreatedAt) && (
                        <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px solid var(--clp-border, #f1f5f9)", fontSize: "11.5px", color: "var(--clp-text-secondary, #64748b)", display: "flex", justifyContent: "space-between", gap: "8px" }}>
                            <span>Created</span>
                            <span>{formatDateTime(createdAt || docCreatedAt)}</span>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}