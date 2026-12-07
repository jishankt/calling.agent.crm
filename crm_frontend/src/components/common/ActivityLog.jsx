import React, { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "../../config";

export default function ActivityLog({ doctype, docId, title = "Activity Log", refreshKey = 0 }) {
    const [items, setItems] = useState([]);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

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
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginTop: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>{title}</span>
                <span style={{ fontSize: "11px", color: "#64748b", background: "#f1f5f9", padding: "2px 8px", borderRadius: "999px" }}>
                    {items.length}
                </span>
            </div>



            {loading ? (
                <div style={{ fontSize: "12.5px", color: "#94a3b8", padding: "8px 0" }}>Loading activity...</div>
            ) : items.length === 0 ? (
                <div style={{ fontSize: "12.5px", color: "#94a3b8", padding: "8px 0" }}>No activity yet.</div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "260px", overflowY: "auto" }}>
                    {items.map((item) => (
                        <div key={item.id} style={{ borderLeft: "2px solid #bfdbfe", paddingLeft: "10px", fontSize: "12.5px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", color: "#0f172a", fontWeight: 600 }}>
                                <span>{item.created_by || "User"} · {item.action}</span>
                                <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 400 }}>
                                    {item.created_at
                                        ? new Date(item.created_at).toLocaleString("en-GB", {
                                            day: "2-digit",
                                            month: "2-digit",
                                            year: "2-digit",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            second: "2-digit",
                                            hour12: true,
                                        })
                                        : ""}
                                </span>
                            </div>
                            {item.details && <div style={{ color: "#475569", marginTop: "2px" }}>{item.details}</div>}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}