import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom";
import axios from "axios";
import {
    Clock,
    Calendar,
    X,
    Check,
    AlertCircle,
    Repeat,
    User,
    FileText,
    Bookmark,
    Sparkles
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const UniversalReminderModal = ({
    isOpen,
    onClose,
    initialData = null,
    doctype = null,
    recordId = null,
    recordTitle = null,
    link = null,
    theme = null,
    onSaved = () => { },
}) => {
    // Form State
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [type, setType] = useState("info");
    const [priority, setPriority] = useState("medium");
    const [isReminder, setIsReminder] = useState(true);
    const [reminderAt, setReminderAt] = useState("");
    const [repeatInterval, setRepeatInterval] = useState("none");
    const [userEmail, setUserEmail] = useState("");
    const [docTypeVal, setDocTypeVal] = useState(doctype || "");
    const [recordIdVal, setRecordIdVal] = useState(recordId || "");
    const [recordTitleVal, setRecordTitleVal] = useState(recordTitle || "");
    const [linkVal, setLinkVal] = useState(link || "");

    const [usersList, setUsersList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const getAuthHeader = () => {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        return token ? { Authorization: `Bearer ${token}` } : {};
    };

    // Convert date to local ISO format for datetime-local input
    const toLocalISOString = (date) => {
        const tzOffset = date.getTimezoneOffset() * 60000;
        const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
        return localISOTime;
    };

    // Preset time buttons
    const applyPreset = (preset) => {
        const now = new Date();
        let target = new Date();
        if (preset === "15m") {
            target = new Date(now.getTime() + 15 * 60000);
        } else if (preset === "1h") {
            target = new Date(now.getTime() + 60 * 60000);
        } else if (preset === "tomorrow") {
            target.setDate(now.getDate() + 1);
            target.setHours(9, 0, 0, 0);
        } else if (preset === "nextweek") {
            target.setDate(now.getDate() + 7);
            target.setHours(9, 0, 0, 0);
        }
        setReminderAt(toLocalISOString(target));
    };

    // Initialize data
    useEffect(() => {
        if (initialData) {
            setTitle(initialData.title || "");
            setDescription(initialData.description || "");
            setType(initialData.type || "info");
            setPriority(initialData.priority || "medium");
            setIsReminder(initialData.is_reminder !== undefined ? initialData.is_reminder : true);
            setRepeatInterval(initialData.repeat_interval || "none");
            setUserEmail(initialData.user_email || "");
            setDocTypeVal(initialData.doctype || doctype || "");
            setRecordIdVal(initialData.record_id || recordId || "");
            setRecordTitleVal(initialData.record_title || recordTitle || "");
            setLinkVal(initialData.link || link || "");

            if (initialData.reminder_at) {
                setReminderAt(toLocalISOString(new Date(initialData.reminder_at)));
            }
        } else {
            // Default: Reminder in 30 mins
            const defaultDate = new Date(Date.now() + 30 * 60000);
            setReminderAt(toLocalISOString(defaultDate));
            setDocTypeVal(doctype || "");
            setRecordIdVal(recordId || "");
            setRecordTitleVal(recordTitle || "");
            setLinkVal(link || "");
        }

        // Fetch team users for assignment
        const fetchUsers = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/users`, {
                    headers: getAuthHeader(),
                });
                if (res.data && Array.isArray(res.data)) {
                    setUsersList(res.data);
                }
            } catch (err) { }
        };
        fetchUsers();
    }, [initialData, doctype, recordId, recordTitle, link]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim()) {
            setErrorMsg("Title is required.");
            return;
        }

        setLoading(true);
        setErrorMsg("");

        try {
            const payload = {
                title: title.trim(),
                description: description.trim() || null,
                type,
                priority,
                is_reminder: isReminder,
                reminder_at: isReminder && reminderAt ? new Date(reminderAt).toISOString() : null,
                repeat_interval: repeatInterval,
                user_email: userEmail || undefined,
                doctype: docTypeVal || null,
                record_id: recordIdVal || null,
                record_title: recordTitleVal || null,
                link: linkVal || null,
            };

            if (initialData && initialData.id) {
                await axios.put(`${API_BASE_URL}/universal-notifications/${initialData.id}`, payload, {
                    headers: getAuthHeader(),
                });
            } else {
                await axios.post(`${API_BASE_URL}/universal-notifications`, payload, {
                    headers: getAuthHeader(),
                });
            }

            onSaved();
            onClose();
        } catch (err) {
            console.error("Error saving reminder:", err);
            setErrorMsg(err.response?.data?.detail || "Failed to save reminder.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    // Theme styling adhering to CRM standards
    const currentTheme = theme || document.documentElement.getAttribute("data-theme") || localStorage.getItem("crm_theme") || "light";
    const isDark = currentTheme === "dark";
    const bgModal = isDark ? "#151d27" : "#ffffff";
    const bgCard = isDark ? "#0b0e17" : "#f8fafc";
    const borderCol = isDark ? "#263044" : "#e2e8f0";
    const textPrimary = isDark ? "#f8fafc" : "#0f172a";
    const textSecondary = isDark ? "#94a3b8" : "#64748b";
    const accentGreen = "#10b981";
    const accentBlue = "#2563eb";
    const primaryBtnBg = isDark
        ? "linear-gradient(135deg, #10B981 0%, #00A878 50%, #008F66 100%)"
        : "linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)";
    const primaryBtnBorder = isDark ? "1px solid rgba(255, 255, 255, 0.35)" : "1px solid rgba(255, 255, 255, 0.45)";
    const primaryBtnShadow = isDark ? "0 2px 6px rgba(0, 168, 120, 0.35)" : "0 1px 4px rgba(37, 99, 235, 0.3)";

    return ReactDOM.createPortal(
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 100000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0, 0, 0, 0.65)",
                backdropFilter: "blur(4px)",
                padding: "16px",
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            }}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                style={{
                    background: bgModal,
                    border: `1px solid ${borderCol}`,
                    borderRadius: "8px",
                    width: "100%",
                    maxWidth: "540px",
                    maxHeight: "92vh",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: isDark ? "0 20px 40px rgba(0, 0, 0, 0.6)" : "0 20px 40px rgba(15, 23, 42, 0.15)",
                    overflow: "hidden",
                    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                }}
            >
                {/* Header */}
                <div
                    style={{
                        padding: "16px 20px",
                        borderBottom: `1px solid ${borderCol}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        background: isDark ? "#1a2332" : "#f8fafc",
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div
                            style={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "8px",
                                background: isDark ? "rgba(16, 185, 129, 0.2)" : "#d1fae5",
                                color: accentGreen,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Clock size={18} />
                        </div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: textPrimary }}>
                                {initialData ? "Edit Reminder / Notification" : "Schedule Reminder or Alert"}
                            </h3>
                            <p style={{ margin: "2px 0 0", fontSize: "12px", color: textSecondary }}>
                                Set timely reminders with popups, chime alarms, and repeat schedules.
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        style={{
                            background: "transparent",
                            border: "none",
                            color: textSecondary,
                            cursor: "pointer",
                            padding: "4px",
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} style={{ overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
                    {errorMsg && (
                        <div
                            style={{
                                padding: "10px 12px",
                                background: "rgba(239, 68, 68, 0.15)",
                                border: "1px solid #ef4444",
                                borderRadius: "8px",
                                color: "#ef4444",
                                fontSize: "13px",
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                            }}
                        >
                            <AlertCircle size={16} /> {errorMsg}
                        </div>
                    )}

                    {/* Title */}
                    <div>
                        <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: textPrimary, marginBottom: "6px" }}>
                            Title <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        <input
                            type="text"
                            placeholder="e.g., Follow up on quotation, Call client..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            style={{
                                width: "100%",
                                padding: "9px 12px",
                                borderRadius: "8px",
                                border: `1px solid ${borderCol}`,
                                background: bgCard,
                                color: textPrimary,
                                fontSize: "13.5px",
                                outline: "none",
                                boxSizing: "border-box",
                            }}
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: textPrimary, marginBottom: "6px" }}>
                            Notes / Description (Optional)
                        </label>
                        <textarea
                            rows={3}
                            placeholder="Add extra context or instructions..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            style={{
                                width: "100%",
                                padding: "9px 12px",
                                borderRadius: "8px",
                                border: `1px solid ${borderCol}`,
                                background: bgCard,
                                color: textPrimary,
                                fontSize: "13px",
                                outline: "none",
                                boxSizing: "border-box",
                                resize: "vertical",
                            }}
                        />
                    </div>

                    {/* Type & Priority Row */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                        <div>
                            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: textPrimary, marginBottom: "6px" }}>
                                Type
                            </label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                style={{
                                    width: "100%",
                                    padding: "9px 10px",
                                    borderRadius: "8px",
                                    border: `1px solid ${borderCol}`,
                                    background: bgCard,
                                    color: textPrimary,
                                    fontSize: "13px",
                                    outline: "none",
                                    cursor: "pointer",
                                }}
                            >
                                <option value="info">Info</option>
                                <option value="success">Success</option>
                                <option value="warning">Warning</option>
                                <option value="error">Alert / Error</option>
                            </select>
                        </div>

                        <div>
                            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: textPrimary, marginBottom: "6px" }}>
                                Priority
                            </label>
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                style={{
                                    width: "100%",
                                    padding: "9px 10px",
                                    borderRadius: "8px",
                                    border: `1px solid ${borderCol}`,
                                    background: bgCard,
                                    color: textPrimary,
                                    fontSize: "13px",
                                    outline: "none",
                                    cursor: "pointer",
                                }}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="urgent">Urgent</option>
                            </select>
                        </div>
                    </div>

                    {/* Reminder Due Date & Time Field (Direct Content Field) */}
                    <div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                            <label style={{ fontSize: "13px", fontWeight: "600", color: textPrimary, display: "flex", alignItems: "center", gap: "6px" }}>
                                <Clock size={15} className="text-emerald-500" />
                                <span>Reminder Due Date & Time</span>
                                {isReminder && <span style={{ color: "#ef4444" }}>*</span>}
                            </label>

                            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: textSecondary, cursor: "pointer" }}>
                                <input
                                    type="checkbox"
                                    checked={isReminder}
                                    onChange={(e) => setIsReminder(e.target.checked)}
                                    style={{ width: "15px", height: "15px", accentColor: accentGreen, cursor: "pointer" }}
                                />
                                <span>Set Alarm</span>
                            </label>
                        </div>

                        {isReminder && (
                            <>
                                <input
                                    type="datetime-local"
                                    value={reminderAt}
                                    onChange={(e) => setReminderAt(e.target.value)}
                                    required={isReminder}
                                    style={{
                                        width: "100%",
                                        padding: "9px 12px",
                                        borderRadius: "8px",
                                        border: `1px solid ${borderCol}`,
                                        background: bgCard,
                                        color: textPrimary,
                                        fontSize: "13.5px",
                                        outline: "none",
                                        boxSizing: "border-box",
                                    }}
                                />

                                {/* Quick Presets */}
                                <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", marginTop: "8px" }}>
                                    <span style={{ fontSize: "12px", color: textSecondary, fontWeight: "500" }}>Quick presets:</span>
                                    {[
                                        { id: "15m", label: "+15m" },
                                        { id: "1h", label: "+1h" },
                                        { id: "tomorrow", label: "Tomorrow 9 AM" },
                                        { id: "nextweek", label: "Next Week" },
                                    ].map((p) => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => applyPreset(p.id)}
                                            style={{
                                                padding: "4px 9px",
                                                borderRadius: "6px",
                                                background: isDark ? "#374151" : "#e2e8f0",
                                                color: textPrimary,
                                                fontSize: "11.5px",
                                                border: "none",
                                                cursor: "pointer",
                                                fontWeight: "500",
                                                transition: "background 0.15s ease",
                                            }}
                                            onMouseEnter={(e) => (e.currentTarget.style.background = isDark ? "#4b5563" : "#cbd5e1")}
                                            onMouseLeave={(e) => (e.currentTarget.style.background = isDark ? "#374151" : "#e2e8f0")}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Repeat Schedule Field (Direct Content Field) */}
                    {isReminder && (
                        <div>
                            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: textPrimary, marginBottom: "6px" }}>
                                Repeat Schedule
                            </label>
                            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                {[
                                    { id: "none", label: "Does not repeat" },
                                    { id: "daily", label: "Daily" },
                                    { id: "weekly", label: "Weekly" },
                                    { id: "monthly", label: "Monthly" },
                                ].map((freq) => (
                                    <button
                                        key={freq.id}
                                        type="button"
                                        onClick={() => setRepeatInterval(freq.id)}
                                        style={{
                                            padding: "6px 12px",
                                            borderRadius: "6px",
                                            fontSize: "12px",
                                            border: `1px solid ${repeatInterval === freq.id ? accentGreen : borderCol}`,
                                            background: repeatInterval === freq.id ? (isDark ? "rgba(16, 185, 129, 0.15)" : "#ecfdf5") : bgCard,
                                            color: repeatInterval === freq.id ? accentGreen : textSecondary,
                                            cursor: "pointer",
                                            fontWeight: repeatInterval === freq.id ? "600" : "500",
                                            transition: "all 0.15s ease",
                                        }}
                                    >
                                        {freq.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* DocType Link Association */}
                    {(docTypeVal || recordIdVal) && (
                        <div
                            style={{
                                padding: "10px 12px",
                                background: isDark ? "rgba(59, 130, 246, 0.1)" : "#eff6ff",
                                border: `1px solid ${isDark ? "rgba(59, 130, 246, 0.3)" : "#bfdbfe"}`,
                                borderRadius: "8px",
                                fontSize: "12px",
                                color: textPrimary,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <Bookmark size={14} className="text-blue-500" />
                                <span>
                                    Linked to <strong>{docTypeVal}</strong>: {recordTitleVal || recordIdVal}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setDocTypeVal("");
                                    setRecordIdVal("");
                                    setRecordTitleVal("");
                                    setLinkVal("");
                                }}
                                style={{
                                    background: "none",
                                    border: "none",
                                    color: textSecondary,
                                    fontSize: "11px",
                                    cursor: "pointer",
                                }}
                            >
                                Clear Link
                            </button>
                        </div>
                    )}

                    {/* Modal Footer */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            gap: "10px",
                            marginTop: "8px",
                            paddingTop: "14px",
                            borderTop: `1px solid ${borderCol}`,
                        }}
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                height: "30px",
                                padding: "0 14px",
                                borderRadius: "6px",
                                background: isDark ? "#151b2b" : "#ffffff",
                                border: isDark ? "1px solid #263044" : "1px solid #cbd5e1",
                                color: isDark ? "#94a3b8" : "#475569",
                                fontSize: "12px",
                                fontWeight: "600",
                                cursor: "pointer",
                                transition: "all 0.15s ease",
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                height: "30px",
                                padding: "0 16px",
                                borderRadius: "6px",
                                background: primaryBtnBg,
                                border: primaryBtnBorder,
                                boxShadow: primaryBtnShadow,
                                color: "#ffffff",
                                fontSize: "12px",
                                fontWeight: "700",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "5px",
                                transition: "all 0.15s ease",
                            }}
                        >
                            {loading ? (
                                "Saving..."
                            ) : (
                                <>
                                    <Check size={14} /> {initialData ? "Update Reminder" : "Create Reminder"}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
};

export default UniversalReminderModal;
