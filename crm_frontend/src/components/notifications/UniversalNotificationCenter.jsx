import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import ReactDOM from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import {
    Bell,
    Clock,
    Calendar,
    Check,
    CheckCheck,
    X,
    AlertCircle,
    AlertTriangle,
    Info,
    CheckCircle2,
    Settings,
    Filter,
    Trash2,
    Archive,
    Volume2,
    VolumeX,
    RefreshCw,
    ExternalLink,
    ChevronRight,
    Plus,
    Minus,
    Maximize2,
    Minimize2,
    Repeat,
    Sliders,
    Sparkles,
    Save
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import UniversalReminderModal from "./UniversalReminderModal";

// Synthesized Web Audio chime for preview & notifications
export const playNotificationChime = (type = "info") => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();

        const now = ctx.currentTime;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = "sine";
        osc2.type = "triangle";

        // Frequency based on notification type
        let baseFreq = 587.33; // D5 (pleasant neutral)
        if (type === "success") baseFreq = 659.25; // E5
        if (type === "warning") baseFreq = 493.88; // B4
        if (type === "error") baseFreq = 392.00; // G4

        osc1.frequency.setValueAtTime(baseFreq, now);
        osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.12);

        osc2.frequency.setValueAtTime(baseFreq * 1.25, now);
        osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2, now + 0.18);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.38);
        osc2.stop(now + 0.38);
    } catch (err) {
        console.debug("AudioContext error:", err);
    }
};

const UniversalNotificationCenter = ({ theme = "dark" }) => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [activeTab, setActiveTab] = useState("all"); // 'all', 'unread', 'reminders', 'archived'
    const [notifications, setNotifications] = useState([]);
    const [counts, setCounts] = useState({ unread: 0, due_reminders: 0, total_active: 0 });
    const [loading, setLoading] = useState(false);
    const [typeFilter, setTypeFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    // Views inside center
    const [showPreferences, setShowPreferences] = useState(false);
    const [showReminderModal, setShowReminderModal] = useState(false);
    const [editingReminder, setEditingReminder] = useState(null);

    // User Preferences State
    const [preferences, setPreferences] = useState({
        popup_position: "top-right",
        popup_duration: 6,
        auto_dismiss: true,
        sound_enabled: true,
        desktop_notifications_enabled: false,
        notify_on_assignment: true,
        notify_on_status_change: true,
        notify_on_mentions: true,
    });
    const [isSavingPref, setIsSavingPref] = useState(false);
    const [prefSavedMsg, setPrefSavedMsg] = useState("");

    const containerRef = useRef(null);
    const flyoutRef = useRef(null);

    const isDark = theme === "dark";

    const getAuthHeader = () => {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        return token ? { Authorization: `Bearer ${token}` } : {};
    };

    // 1. Fetch badge counts
    const fetchCounts = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/universal-notifications/counts`, {
                headers: getAuthHeader(),
            });
            if (res.data) {
                setCounts(res.data);
            }
        } catch (err) {
            // quiet fallback
        }
    }, []);

    // 2. Fetch list items
    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page: 1,
                page_size: 50,
            };

            if (activeTab === "unread") {
                params.status = "unread";
            } else if (activeTab === "archived") {
                params.status = "archived";
            } else if (activeTab === "reminders") {
                params.is_reminder = true;
            } else {
                // 'all': exclude archived
                params.status = "all";
            }

            if (typeFilter !== "all") {
                params.type = typeFilter;
            }

            if (searchQuery.trim()) {
                params.search = searchQuery.trim();
            }

            const res = await axios.get(`${API_BASE_URL}/universal-notifications`, {
                headers: getAuthHeader(),
                params,
            });

            if (res.data && res.data.items) {
                let items = res.data.items;
                if (activeTab === "all") {
                    items = items.filter((n) => n.status !== "archived");
                }
                if (activeTab === "all" || activeTab === "unread") {
                    const now = new Date();
                    items = items.filter((n) => {
                        if (!n.is_reminder) return true;
                        if (n.is_completed) return false;
                        const dueAt = n.snooze_until ? new Date(n.snooze_until) : (n.reminder_at ? new Date(n.reminder_at) : null);
                        return dueAt && dueAt <= now;
                    });
                }
                setNotifications(items);
                setCounts((prev) => ({
                    ...prev,
                    unread: res.data.unread_count ?? prev.unread,
                    due_reminders: res.data.due_reminders_count ?? prev.due_reminders,
                }));
            }
        } catch (err) {
            console.error("Error fetching notifications:", err);
        } finally {
            setLoading(false);
        }
    }, [activeTab, typeFilter, searchQuery]);

    // 3. Fetch Preferences
    const fetchPreferences = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/universal-notifications/preferences`, {
                headers: getAuthHeader(),
            });
            if (res.data) {
                setPreferences(res.data);
            }
        } catch (err) {
            // quiet fallback
        }
    }, []);

    // Save Preferences
    const savePreferences = async (updated) => {
        setIsSavingPref(true);
        setPrefSavedMsg("");
        try {
            const current = updated || preferences;
            const toSave = {
                ...current,
                popup_duration: Math.max(1, Math.min(60, parseInt(current.popup_duration, 10) || 6)),
            };
            const res = await axios.put(`${API_BASE_URL}/universal-notifications/preferences`, toSave, {
                headers: getAuthHeader(),
            });
            if (res.data) {
                setPreferences(res.data);
                setPrefSavedMsg("Settings saved!");
                setTimeout(() => setPrefSavedMsg(""), 3000);
                // notify toast engine
                window.dispatchEvent(new CustomEvent("universal-notification-prefs-updated", { detail: res.data }));
                window.dispatchEvent(
                    new CustomEvent("universal-toast-show", {
                        detail: {
                            title: "Settings Saved",
                            message: "Popup and alert preferences have been saved successfully.",
                            type: "success",
                        },
                    })
                );
            }
        } catch (err) {
            console.error("Error saving preferences:", err);
        } finally {
            setIsSavingPref(false);
        }
    };

    useEffect(() => {
        fetchCounts();
        fetchPreferences();
        // Relaxed fallback poll to 60s because real-time SSE stream handles live events
        const interval = setInterval(fetchCounts, 60000);
        return () => clearInterval(interval);
    }, [fetchCounts, fetchPreferences]);

    // Real-time synchronization when any notification is received via SSE
    useEffect(() => {
        const handleLiveNotification = () => {
            fetchCounts();
            if (isOpen || isExpanded) {
                fetchNotifications();
            }
        };
        window.addEventListener("universal-notification-received", handleLiveNotification);
        return () => window.removeEventListener("universal-notification-received", handleLiveNotification);
    }, [fetchCounts, fetchNotifications, isOpen, isExpanded]);

    useEffect(() => {
        if (isOpen || isExpanded) {
            fetchNotifications();
        }
    }, [isOpen, isExpanded, fetchNotifications]);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            const inContainer = containerRef.current && containerRef.current.contains(event.target);
            const inFlyout = flyoutRef.current && flyoutRef.current.contains(event.target);
            if (!inContainer && !inFlyout) {
                if (!isExpanded) {
                    setIsOpen(false);
                }
            }
        };
        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, isExpanded]);

    // Handle click on record navigation
    const handleItemClick = async (item) => {
        // Mark as read automatically
        if (item.status === "unread") {
            try {
                await axios.post(`${API_BASE_URL}/universal-notifications/${item.id}/read`, {}, {
                    headers: getAuthHeader(),
                });
                setNotifications((prev) =>
                    prev.map((n) => (n.id === item.id ? { ...n, status: "read" } : n))
                );
                fetchCounts();
            } catch (e) { }
        }

        // Route to link
        if (item.link) {
            setIsOpen(false);
            navigate(item.link);
        } else if (item.doctype && item.record_id) {
            const slug = item.doctype.toLowerCase().replace(/\s+/g, "-");
            setIsOpen(false);
            navigate(`/${slug}/${item.record_id}`);
        }
    };

    // Action: Mark Read / Unread
    const toggleReadStatus = async (item, e) => {
        e.stopPropagation();
        const nextStatus = item.status === "unread" ? "read" : "unread";
        try {
            await axios.post(`${API_BASE_URL}/universal-notifications/${item.id}/${nextStatus}`, {}, {
                headers: getAuthHeader(),
            });
            setNotifications((prev) =>
                prev.map((n) => (n.id === item.id ? { ...n, status: nextStatus } : n))
            );
            fetchCounts();
        } catch (err) {
            console.error("Error toggling status:", err);
        }
    };

    // Action: Archive
    const handleArchive = async (id, e) => {
        e.stopPropagation();
        try {
            await axios.post(`${API_BASE_URL}/universal-notifications/${id}/archive`, {}, {
                headers: getAuthHeader(),
            });
            setNotifications((prev) => prev.filter((n) => n.id !== id));
            fetchCounts();
        } catch (err) {
            console.error("Error archiving notification:", err);
        }
    };

    // Action: Delete
    const handleDelete = async (id, e) => {
        e.stopPropagation();
        try {
            await axios.delete(`${API_BASE_URL}/universal-notifications/${id}`, {
                headers: getAuthHeader(),
            });
            setNotifications((prev) => prev.filter((n) => n.id !== id));
            fetchCounts();
        } catch (err) {
            console.error("Error deleting notification:", err);
        }
    };

    // Reminder Action: Done / Complete
    const handleCompleteReminder = async (item, e) => {
        e.stopPropagation();
        try {
            await axios.post(
                `${API_BASE_URL}/universal-notifications/${item.id}/reminder-action`,
                { action: "complete" },
                { headers: getAuthHeader() }
            );
            playNotificationChime("success");
            setNotifications((prev) =>
                prev.map((n) =>
                    n.id === item.id ? { ...n, is_completed: true, status: "read" } : n
                )
            );
            fetchCounts();
        } catch (err) {
            console.error("Error completing reminder:", err);
        }
    };

    // Reminder Action: Snooze
    const handleSnoozeReminder = async (item, minutes = 10, e) => {
        e.stopPropagation();
        try {
            await axios.post(
                `${API_BASE_URL}/universal-notifications/${item.id}/reminder-action`,
                { action: "snooze", snooze_minutes: minutes },
                { headers: getAuthHeader() }
            );
            setNotifications((prev) =>
                prev.map((n) =>
                    n.id === item.id
                        ? {
                            ...n,
                            snooze_until: new Date(Date.now() + minutes * 60000).toISOString(),
                            snooze_count: (n.snooze_count || 0) + 1,
                        }
                        : n
                )
            );
            fetchCounts();
        } catch (err) {
            console.error("Error snoozing reminder:", err);
        }
    };

    // Batch: Mark all read
    const handleBatchMarkAllRead = async () => {
        try {
            await axios.post(
                `${API_BASE_URL}/universal-notifications/batch`,
                { action: "mark_read" },
                { headers: getAuthHeader() }
            );
            setNotifications((prev) => prev.map((n) => ({ ...n, status: "read" })));
            fetchCounts();
        } catch (err) {
            console.error("Error marking all read:", err);
        }
    };

    // Helper: Request desktop notification permission
    const requestDesktopPermission = async () => {
        if (!("Notification" in window)) {
            alert("This browser does not support desktop notifications.");
            return;
        }
        const perm = await Notification.requestPermission();
        if (perm === "granted") {
            const nextPref = { ...preferences, desktop_notifications_enabled: true };
            setPreferences(nextPref);
            savePreferences(nextPref);
            new Notification("KyleCRM Alerts", {
                body: "Desktop notifications are now enabled!",
                icon: "/favicon.ico",
            });
        } else {
            const nextPref = { ...preferences, desktop_notifications_enabled: false };
            setPreferences(nextPref);
            savePreferences(nextPref);
        }
    };

    const totalBadge = (counts.unread || 0) + (counts.due_reminders || 0);

    // Colors & Themes
    const bgMain = isDark ? "#111827" : "#ffffff";
    const bgCard = isDark ? "#1f2937" : "#f9fafb";
    const bgHover = isDark ? "#283548" : "#f3f4f6";
    const borderCol = isDark ? "#374151" : "#e5e7eb";
    const textPrimary = isDark ? "#f9fafb" : "#111827";
    const textSecondary = isDark ? "#9ca3af" : "#6b7280";
    const accentGreen = "#10b981";
    const accentBlue = "#3b82f6";
    const accentAmber = "#f59e0b";
    const accentRose = "#ef4444";

    // Type styling
    const getTypeBadge = (type) => {
        switch (type) {
            case "success":
                return {
                    icon: <CheckCircle2 size={11} className="text-emerald-400" />,
                    color: accentGreen,
                    bg: isDark ? "rgba(16, 185, 129, 0.15)" : "#ecfdf5",
                    label: "Success",
                };
            case "warning":
                return {
                    icon: <AlertTriangle size={11} className="text-amber-400" />,
                    color: accentAmber,
                    bg: isDark ? "rgba(245, 158, 11, 0.15)" : "#fffbeb",
                    label: "Warning",
                };
            case "error":
                return {
                    icon: <AlertCircle size={11} className="text-rose-400" />,
                    color: accentRose,
                    bg: isDark ? "rgba(239, 68, 68, 0.15)" : "#fef2f2",
                    label: "Alert",
                };
            default:
                return {
                    icon: <Info size={11} className="text-blue-400" />,
                    color: accentBlue,
                    bg: isDark ? "rgba(59, 130, 246, 0.15)" : "#eff6ff",
                    label: "Info",
                };
        }
    };

    // Format relative or date string
    const formatTime = (isoStr) => {
        if (!isoStr) return "";
        const date = new Date(isoStr);
        const now = new Date();
        const diffMs = now - date;
        const diffSec = Math.floor(diffMs / 1000);
        const diffMin = Math.floor(diffSec / 60);
        const diffHours = Math.floor(diffMin / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffSec < 60) return "Just now";
        if (diffMin < 60) return `${diffMin}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return "Yesterday";
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString([], { month: "short", day: "numeric" });
    };

    return (
        <div
            ref={containerRef}
            style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
            }}
        >
            {/* 1. BELL TRIGGER BUTTON */}
            <style>{`
        @keyframes universalBellJiggle {
          0% { transform: rotate(0deg); }
          20% { transform: rotate(14deg); }
          40% { transform: rotate(-12deg); }
          60% { transform: rotate(7deg); }
          80% { transform: rotate(-4deg); }
          100% { transform: rotate(0deg); }
        }
        .universal-bell-btn:hover .universal-bell-icon {
          animation: universalBellJiggle 0.5s ease-in-out;
        }
      `}</style>
            <button
                className="universal-bell-btn"
                onClick={() => {
                    setIsOpen(!isOpen);
                    setShowPreferences(false);
                }}
                title="Notifications & Reminders"
                style={{
                    position: "relative",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    borderRadius: "8px",
                    padding: "6px 8px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "transform 0.2s ease, opacity 0.2s ease",
                    color: isDark ? "#94a3b8" : "#ffffff",
                }}
            >
                <Bell
                    size={21}
                    strokeWidth={2}
                    className="universal-bell-icon"
                    style={{
                        transformOrigin: "top center",
                        display: "block",
                        color: isDark ? "#94a3b8" : "#ffffff",
                    }}
                />
                {totalBadge > 0 && (
                    <span
                        style={{
                            position: "absolute",
                            top: "-2px",
                            right: "-2px",
                            background: counts.due_reminders > 0 ? accentAmber : accentRose,
                            color: "#ffffff",
                            fontSize: "10px",
                            fontWeight: "700",
                            borderRadius: "9999px",
                            padding: "1px 4px",
                            minWidth: "16px",
                            height: "16px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 2px 5px rgba(0,0,0,0.3)",
                            pointerEvents: "none",
                            animation: counts.due_reminders > 0 ? "pulse 2s infinite" : "none",
                        }}
                    >
                        {totalBadge > 99 ? "99+" : totalBadge}
                    </span>
                )}
            </button>

            {/* 2. DROPDOWN FLYOUT OR EXPANDED MODAL */}
            {isOpen && ReactDOM.createPortal(
                <div
                    ref={flyoutRef}
                    style={
                        isExpanded
                            ? {
                                position: "fixed",
                                top: "50%",
                                left: "50%",
                                transform: "translate(-50%, -50%)",
                                width: "90vw",
                                maxWidth: "960px",
                                height: "85vh",
                                background: bgMain,
                                border: `1px solid ${borderCol}`,
                                borderRadius: "14px",
                                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.45)",
                                zIndex: 2147483000,
                                display: "flex",
                                flexDirection: "column",
                                overflow: "hidden",
                            }
                            : (() => {
                                const rect = containerRef.current?.getBoundingClientRect();
                                return {
                                    position: "fixed",
                                    top: rect ? `${rect.bottom + 10}px` : "68px",
                                    right: rect ? `${Math.max(12, window.innerWidth - rect.right - 10)}px` : "20px",
                                    width: "440px",
                                    maxHeight: "360px",
                                    background: bgMain,
                                    border: `1px solid ${borderCol}`,
                                    borderRadius: "12px",
                                    boxShadow: "0 20px 35px -8px rgba(0, 0, 0, 0.35)",
                                    zIndex: 2147483000,
                                    display: "flex",
                                    flexDirection: "column",
                                    overflow: "hidden",
                                };
                            })()
                    }
                >
                    {/* HEADER BAR */}
                    <div
                        style={{
                            padding: "10px 14px",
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
                                    width: "28px",
                                    height: "28px",
                                    borderRadius: "7px",
                                    background: isDark ? "rgba(59, 130, 246, 0.2)" : "#dbeafe",
                                    color: accentBlue,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <Bell size={15} />
                            </div>
                            <div>
                                <h4
                                    style={{
                                        margin: 0,
                                        fontSize: "14px",
                                        fontWeight: "600",
                                        color: textPrimary,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                    }}
                                >
                                    Notifications
                                    {totalBadge > 0 && (
                                        <span
                                            style={{
                                                fontSize: "11px",
                                                background: isDark ? "#374151" : "#e2e8f0",
                                                color: textSecondary,
                                                borderRadius: "12px",
                                                padding: "1px 7px",
                                                fontWeight: "600",
                                            }}
                                        >
                                            {totalBadge} new
                                        </span>
                                    )}
                                </h4>
                            </div>
                        </div>

                        {/* Quick Action Icons */}
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                    navigate("/notifications");
                                }}
                                title="Open Notification & Reminder Settings Page"
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    borderRadius: "6px",
                                    color: textSecondary,
                                    padding: "6px",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                }}
                            >
                                <Settings size={16} />
                            </button>

                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                }}
                                title="Close"
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    borderRadius: "6px",
                                    color: textSecondary,
                                    padding: "6px",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                }}
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* PREFERENCES PANEL (SLIDE-OVER / INLINE VIEW) */}
                    {showPreferences ? (
                        <div
                            style={{
                                flex: 1,
                                padding: "20px",
                                overflowY: "auto",
                                background: isDark ? "#131b26" : "#ffffff",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    marginBottom: "16px",
                                }}
                            >
                                <h5
                                    style={{
                                        margin: 0,
                                        fontSize: "14px",
                                        fontWeight: "600",
                                        color: textPrimary,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                    }}
                                >
                                    <Sliders size={16} className="text-emerald-500" />
                                    Popup & Alert Preferences
                                </h5>
                                <button
                                    onClick={() => setShowPreferences(false)}
                                    style={{
                                        fontSize: "12px",
                                        background: "transparent",
                                        border: "none",
                                        color: accentBlue,
                                        cursor: "pointer",
                                    }}
                                >
                                    Back to Notifications
                                </button>
                            </div>

                            {/* 1. Popup Position Selector (6 Options Grid) */}
                            <div
                                style={{
                                    background: bgCard,
                                    padding: "16px",
                                    borderRadius: "10px",
                                    border: `1px solid ${borderCol}`,
                                    marginBottom: "16px",
                                }}
                            >
                                <label
                                    style={{
                                        display: "block",
                                        fontSize: "13px",
                                        fontWeight: "600",
                                        color: textPrimary,
                                        marginBottom: "6px",
                                    }}
                                >
                                    Popup Toast Screen Position
                                </label>
                                <p style={{ margin: "0 0 12px", fontSize: "12px", color: textSecondary }}>
                                    Choose which corner or edge toast popups and reminder alarms appear on your screen.
                                </p>

                                {/* 3x2 Position Grid */}
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "repeat(3, 1fr)",
                                        gap: "10px",
                                        maxWidth: "420px",
                                    }}
                                >
                                    {[
                                        { id: "top-left", label: "Top Left" },
                                        { id: "top-center", label: "Top Center" },
                                        { id: "top-right", label: "Top Right" },
                                        { id: "bottom-left", label: "Bottom Left" },
                                        { id: "bottom-center", label: "Bottom Center" },
                                        { id: "bottom-right", label: "Bottom Right" },
                                    ].map((pos) => {
                                        const isSelected = preferences.popup_position === pos.id;
                                        return (
                                            <button
                                                key={pos.id}
                                                type="button"
                                                onClick={() => {
                                                    const updated = { ...preferences, popup_position: pos.id };
                                                    setPreferences(updated);
                                                    savePreferences(updated);
                                                }}
                                                style={{
                                                    padding: "10px 8px",
                                                    borderRadius: "8px",
                                                    border: `1.5px solid ${isSelected ? accentGreen : borderCol}`,
                                                    background: isSelected
                                                        ? isDark
                                                            ? "rgba(16, 185, 129, 0.15)"
                                                            : "#ecfdf5"
                                                        : isDark
                                                            ? "#1e293b"
                                                            : "#ffffff",
                                                    color: isSelected ? accentGreen : textPrimary,
                                                    fontSize: "12px",
                                                    fontWeight: isSelected ? "600" : "400",
                                                    cursor: "pointer",
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "center",
                                                    gap: "4px",
                                                    transition: "all 0.15s ease",
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        width: "8px",
                                                        height: "8px",
                                                        borderRadius: "50%",
                                                        background: isSelected ? accentGreen : textSecondary,
                                                    }}
                                                />
                                                {pos.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* 2. Auto-Dismiss & Duration */}
                            <div
                                style={{
                                    background: bgCard,
                                    padding: "16px",
                                    borderRadius: "10px",
                                    border: `1px solid ${borderCol}`,
                                    marginBottom: "16px",
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        marginBottom: "12px",
                                    }}
                                >
                                    <div>
                                        <label
                                            style={{
                                                display: "block",
                                                fontSize: "13px",
                                                fontWeight: "600",
                                                color: textPrimary,
                                            }}
                                        >
                                            Auto-Dismiss Popups
                                        </label>
                                        <span style={{ fontSize: "12px", color: textSecondary }}>
                                            Automatically hide toasts after countdown timer finishes
                                        </span>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={preferences.auto_dismiss}
                                        onChange={(e) => {
                                            const updated = { ...preferences, auto_dismiss: e.target.checked };
                                            setPreferences(updated);
                                            savePreferences(updated);
                                        }}
                                        style={{ width: "18px", height: "18px", accentColor: accentGreen, cursor: "pointer" }}
                                    />
                                </div>

                                {preferences.auto_dismiss && (
                                    <div>
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                fontSize: "12px",
                                                color: textSecondary,
                                                marginBottom: "8px",
                                            }}
                                        >
                                            <span>Display Duration (seconds)</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    max="60"
                                                    value={preferences.popup_duration ?? 6}
                                                    onChange={(e) => {
                                                        const raw = e.target.value;
                                                        if (raw === "") {
                                                            setPreferences((prev) => ({ ...prev, popup_duration: "" }));
                                                            return;
                                                        }
                                                        const val = parseInt(raw, 10);
                                                        if (!isNaN(val)) {
                                                            setPreferences((prev) => ({
                                                                ...prev,
                                                                popup_duration: Math.max(1, Math.min(60, val)),
                                                            }));
                                                        }
                                                    }}
                                                    onBlur={() => {
                                                        const val = parseInt(preferences.popup_duration, 10);
                                                        const finalVal = isNaN(val) || val < 1 ? 6 : Math.min(60, val);
                                                        setPreferences((prev) => ({ ...prev, popup_duration: finalVal }));
                                                    }}
                                                    style={{
                                                        width: "55px",
                                                        height: "26px",
                                                        padding: "0 6px",
                                                        textAlign: "center",
                                                        fontSize: "12.5px",
                                                        fontWeight: "700",
                                                        borderRadius: "5px",
                                                        border: `1px solid ${borderCol}`,
                                                        background: isDark ? "#1e293b" : "#ffffff",
                                                        color: textPrimary,
                                                        outline: "none",
                                                    }}
                                                />
                                                <span style={{ fontSize: "11px", color: textSecondary }}>sec</span>
                                            </div>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="60"
                                            step="1"
                                            value={parseInt(preferences.popup_duration, 10) || 6}
                                            onChange={(e) => {
                                                const updated = { ...preferences, popup_duration: parseInt(e.target.value, 10) };
                                                setPreferences(updated);
                                            }}
                                            style={{ width: "100%", accentColor: accentGreen }}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* 3. Audio & Desktop Notifications */}
                            <div
                                style={{
                                    background: bgCard,
                                    padding: "16px",
                                    borderRadius: "10px",
                                    border: `1px solid ${borderCol}`,
                                    marginBottom: "16px",
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        marginBottom: "14px",
                                    }}
                                >
                                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                        {preferences.sound_enabled ? (
                                            <Volume2 size={18} className="text-emerald-400" />
                                        ) : (
                                            <VolumeX size={18} className="text-gray-400" />
                                        )}
                                        <div>
                                            <span
                                                style={{
                                                    display: "block",
                                                    fontSize: "13px",
                                                    fontWeight: "600",
                                                    color: textPrimary,
                                                }}
                                            >
                                                Sound Alerts
                                            </span>
                                            <span style={{ fontSize: "12px", color: textSecondary }}>
                                                Play subtle chime when notifications or alarms fire
                                            </span>
                                        </div>
                                    </div>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                        <button
                                            type="button"
                                            onClick={() => playNotificationChime("info")}
                                            style={{
                                                padding: "3px 8px",
                                                fontSize: "11px",
                                                borderRadius: "4px",
                                                background: isDark ? "#374151" : "#e5e7eb",
                                                color: textPrimary,
                                                border: "none",
                                                cursor: "pointer",
                                            }}
                                        >
                                            Test
                                        </button>
                                        <input
                                            type="checkbox"
                                            checked={preferences.sound_enabled}
                                            onChange={(e) => {
                                                const updated = { ...preferences, sound_enabled: e.target.checked };
                                                setPreferences(updated);
                                                savePreferences(updated);
                                            }}
                                            style={{ width: "18px", height: "18px", accentColor: accentGreen, cursor: "pointer" }}
                                        />
                                    </div>
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        paddingTop: "12px",
                                        borderTop: `1px solid ${borderCol}`,
                                    }}
                                >
                                    <div>
                                        <span
                                            style={{
                                                display: "block",
                                                fontSize: "13px",
                                                fontWeight: "600",
                                                color: textPrimary,
                                            }}
                                        >
                                            Browser Desktop Notifications
                                        </span>
                                        <span style={{ fontSize: "12px", color: textSecondary }}>
                                            Deliver alerts even when KyleCRM tab is minimized
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={requestDesktopPermission}
                                        style={{
                                            padding: "5px 12px",
                                            borderRadius: "6px",
                                            fontSize: "12px",
                                            background: preferences.desktop_notifications_enabled ? accentGreen : (isDark ? "#374151" : "#e2e8f0"),
                                            color: preferences.desktop_notifications_enabled ? "#ffffff" : textPrimary,
                                            border: "none",
                                            cursor: "pointer",
                                            fontWeight: "500",
                                        }}
                                    >
                                        {preferences.desktop_notifications_enabled ? "Enabled" : "Enable"}
                                    </button>
                                </div>
                            </div>

                            {/* Action Footer: Save Button */}
                            <div
                                style={{
                                    marginTop: "16px",
                                    paddingTop: "14px",
                                    borderTop: `1px solid ${borderCol}`,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: "10px",
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => savePreferences(preferences)}
                                    disabled={isSavingPref}
                                    style={{
                                        background: isDark
                                            ? "linear-gradient(135deg, #10B981 0%, #00A878 100%)"
                                            : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                                        color: "#ffffff",
                                        border: "none",
                                        borderRadius: "6px",
                                        padding: "0 18px",
                                        height: "34px",
                                        fontSize: "12.5px",
                                        fontWeight: "700",
                                        cursor: isSavingPref ? "not-allowed" : "pointer",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        boxShadow: isDark
                                            ? "0 2px 6px rgba(0, 168, 120, 0.35)"
                                            : "0 1px 4px rgba(37, 99, 235, 0.3)",
                                        transition: "all 0.15s ease",
                                    }}
                                >
                                    {isSavingPref ? (
                                        <>
                                            <RefreshCw size={13} style={{ animation: "spin 1s linear infinite" }} />
                                            <span>Saving...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Save size={13} />
                                            <span>Save Settings</span>
                                        </>
                                    )}
                                </button>

                                {prefSavedMsg && (
                                    <div
                                        style={{
                                            padding: "5px 10px",
                                            background: "rgba(16, 185, 129, 0.15)",
                                            color: accentGreen,
                                            borderRadius: "6px",
                                            fontSize: "11.5px",
                                            fontWeight: "600",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "5px",
                                        }}
                                    >
                                        <Check size={13} />
                                        <span>{prefSavedMsg}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* TABS & BATCH ACTION BAR (WITH ALL TYPES BESIDE ARCHIVED) */}
                            <div
                                style={{
                                    padding: "6px 12px",
                                    borderBottom: `1px solid ${borderCol}`,
                                    background: isDark ? "#17202e" : "#f1f5f9",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: "6px",
                                }}
                            >
                                {/* Tab buttons */}
                                <div style={{ display: "flex", gap: "3px", alignItems: "center" }}>
                                    {[
                                        { id: "all", label: "All" },
                                        { id: "unread", label: "Unread", count: counts.unread },
                                        { id: "reminders", label: "Reminders", count: counts.due_reminders },
                                        { id: "archived", label: "Archived" },
                                    ].map((tab) => {
                                        const isActive = activeTab === tab.id;
                                        return (
                                            <button
                                                key={tab.id}
                                                onClick={() => setActiveTab(tab.id)}
                                                style={{
                                                    padding: "3px 8px",
                                                    borderRadius: "5px",
                                                    fontSize: "11px",
                                                    fontWeight: isActive ? "600" : "500",
                                                    border: "none",
                                                    background: isActive
                                                        ? isDark
                                                            ? "#1e293b"
                                                            : "#ffffff"
                                                        : "transparent",
                                                    color: isActive ? (isDark ? "#ffffff" : "#0f172a") : textSecondary,
                                                    boxShadow: isActive ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
                                                    cursor: "pointer",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "4px",
                                                }}
                                            >
                                                {tab.label}
                                                {tab.count > 0 && (
                                                    <span
                                                        style={{
                                                            fontSize: "9px",
                                                            padding: "0 4px",
                                                            borderRadius: "999px",
                                                            background: tab.id === "reminders" ? accentAmber : accentRose,
                                                            color: "#ffffff",
                                                            fontWeight: "700",
                                                        }}
                                                    >
                                                        {tab.count}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}

                                    {/* All Types Select beside Archived */}
                                    <select
                                        value={typeFilter}
                                        onChange={(e) => setTypeFilter(e.target.value)}
                                        style={{
                                            fontSize: "11px",
                                            background: isDark ? "#1f2937" : "#ffffff",
                                            color: textPrimary,
                                            border: `1px solid ${borderCol}`,
                                            borderRadius: "5px",
                                            padding: "2px 6px",
                                            cursor: "pointer",
                                            outline: "none",
                                            marginLeft: "3px",
                                        }}
                                    >
                                        <option value="all">All Types</option>
                                        <option value="info">Info</option>
                                        <option value="success">Success</option>
                                        <option value="warning">Warning</option>
                                        <option value="error">Alerts</option>
                                    </select>
                                </div>

                                {/* Mark all as read button */}
                                <button
                                    onClick={handleBatchMarkAllRead}
                                    style={{
                                        background: "none",
                                        border: "none",
                                        fontSize: "11px",
                                        color: accentBlue,
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "3px",
                                        fontWeight: "500",
                                    }}
                                >
                                    <CheckCheck size={12} /> Mark all read
                                </button>
                            </div>

                            {/* NOTIFICATION & REMINDER LIST (COMPACT HALF HEIGHT) */}
                            <div
                                style={{
                                    flex: 1,
                                    overflowY: "auto",
                                    padding: "5px 6px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "3px",
                                    maxHeight: "220px",
                                    minHeight: "120px",
                                }}
                            >
                                {loading ? (
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            padding: "30px",
                                            color: textSecondary,
                                            fontSize: "12px",
                                            gap: "6px",
                                        }}
                                    >
                                        <RefreshCw size={14} className="animate-spin" /> Loading notifications...
                                    </div>
                                ) : notifications.length === 0 ? (
                                    <div
                                        style={{
                                            textAlign: "center",
                                            padding: "25px 15px",
                                            color: textSecondary,
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            gap: "6px",
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: "34px",
                                                height: "34px",
                                                borderRadius: "50%",
                                                background: isDark ? "#1e293b" : "#f1f5f9",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                color: textSecondary,
                                            }}
                                        >
                                            {activeTab === "reminders" ? <Clock size={16} /> : <CheckCircle2 size={16} />}
                                        </div>
                                        <div>
                                            <div style={{ fontSize: "13px", fontWeight: "500", color: textPrimary }}>
                                                {activeTab === "reminders"
                                                    ? "No reminders scheduled"
                                                    : activeTab === "unread"
                                                        ? "No unread notifications"
                                                        : activeTab === "archived"
                                                            ? "No archived items"
                                                            : "You're all caught up!"}
                                            </div>
                                            <div style={{ fontSize: "11px", marginTop: "2px" }}>
                                                {activeTab === "reminders"
                                                    ? "Click '+ Reminder' to create a new reminder."
                                                    : "New notifications and reminder alarms will appear here."}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    notifications.map((item) => {
                                        const badge = getTypeBadge(item.type);
                                        const isUnread = item.status === "unread";
                                        const isDue =
                                            item.is_reminder &&
                                            !item.is_completed &&
                                            item.reminder_at &&
                                            new Date(item.reminder_at) <= new Date();

                                        return (
                                            <div
                                                key={item.id}
                                                onClick={() => handleItemClick(item)}
                                                style={{
                                                    background: isUnread
                                                        ? isDark
                                                            ? "rgba(59, 130, 246, 0.08)"
                                                            : "#f0f7ff"
                                                        : bgCard,
                                                    border: `1px solid ${isDue ? accentAmber : isUnread ? (isDark ? "#2563eb" : "#bfdbfe") : borderCol}`,
                                                    borderLeftWidth: "2.5px",
                                                    borderLeftColor: isDue ? accentAmber : badge.color,
                                                    borderRadius: "4px",
                                                    padding: "4px 8px",
                                                    cursor: "pointer",
                                                    transition: "all 0.15s ease",
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    gap: "1.5px",
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.background = isDark ? bgHover : "#f3f4f6";
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.background = isUnread
                                                        ? isDark
                                                            ? "rgba(59, 130, 246, 0.08)"
                                                            : "#f0f7ff"
                                                        : bgCard;
                                                }}
                                            >
                                                {/* Top Meta Line: Type, Priority, DocType, Time */}
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "space-between",
                                                        fontSize: "9.5px",
                                                    }}
                                                >
                                                    <div style={{ display: "flex", alignItems: "center", gap: "4px", flexWrap: "wrap" }}>
                                                        {/* Type icon */}
                                                        <span
                                                            style={{
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                gap: "2px",
                                                                background: badge.bg,
                                                                color: badge.color,
                                                                padding: "0.5px 4px",
                                                                borderRadius: "3px",
                                                                fontWeight: "600",
                                                                fontSize: "9.5px",
                                                            }}
                                                        >
                                                            {badge.icon}
                                                            {badge.label}
                                                        </span>

                                                        {/* Reminder indicator */}
                                                        {item.is_reminder && (
                                                            <span
                                                                style={{
                                                                    display: "inline-flex",
                                                                    alignItems: "center",
                                                                    gap: "2px",
                                                                    background: isDue
                                                                        ? "rgba(245, 158, 11, 0.2)"
                                                                        : isDark
                                                                            ? "#374151"
                                                                            : "#e2e8f0",
                                                                    color: isDue ? accentAmber : textSecondary,
                                                                    padding: "0.5px 4px",
                                                                    borderRadius: "3px",
                                                                    fontWeight: "600",
                                                                    fontSize: "9px",
                                                                }}
                                                            >
                                                                <Clock size={9} />
                                                                {item.is_completed ? "Completed" : isDue ? "DUE NOW" : "Reminder"}
                                                            </span>
                                                        )}

                                                        {/* Repeat Interval */}
                                                        {item.repeat_interval && item.repeat_interval !== "none" && (
                                                            <span
                                                                style={{
                                                                    display: "inline-flex",
                                                                    alignItems: "center",
                                                                    gap: "2px",
                                                                    color: textSecondary,
                                                                    fontSize: "9px",
                                                                }}
                                                                title={`Repeats: ${item.repeat_interval}`}
                                                            >
                                                                <Repeat size={9} /> {item.repeat_interval}
                                                            </span>
                                                        )}

                                                        {/* DocType record tag */}
                                                        {(item.doctype || item.record_title) && (
                                                            <span
                                                                style={{
                                                                    background: isDark ? "#1e293b" : "#e2e8f0",
                                                                    color: textPrimary,
                                                                    padding: "0.5px 4px",
                                                                    borderRadius: "3px",
                                                                    fontWeight: "500",
                                                                    fontSize: "9.5px",
                                                                    display: "inline-flex",
                                                                    alignItems: "center",
                                                                    gap: "2px",
                                                                }}
                                                            >
                                                                {item.doctype}: {item.record_title || item.record_id}
                                                                <ExternalLink size={8} />
                                                            </span>
                                                        )}
                                                    </div>

                                                    <span style={{ color: textSecondary, fontSize: "9.5px" }}>{formatTime(item.created_at)}</span>
                                                </div>

                                                {/* Title & Description */}
                                                <div>
                                                    <div
                                                        style={{
                                                            fontSize: "11px",
                                                            fontWeight: isUnread ? "600" : "500",
                                                            color: textPrimary,
                                                            lineHeight: "1.2",
                                                        }}
                                                    >
                                                        {item.title}
                                                    </div>
                                                    {item.description && (
                                                        <div
                                                            style={{
                                                                fontSize: "10px",
                                                                color: textSecondary,
                                                                marginTop: "0.5px",
                                                                lineHeight: "1.2",
                                                            }}
                                                        >
                                                            {item.description}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Reminder Due Date Info */}
                                                {item.is_reminder && item.reminder_at && !item.is_completed && (
                                                    <div
                                                        style={{
                                                            fontSize: "9.5px",
                                                            color: isDue ? accentAmber : textSecondary,
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "3px",
                                                            marginTop: "0.5px",
                                                        }}
                                                    >
                                                        <Calendar size={10} />
                                                        Due: {new Date(item.reminder_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                                                        {item.snooze_until && (
                                                            <span style={{ color: accentBlue, marginLeft: "3px" }}>
                                                                (Snoozed until {new Date(item.snooze_until).toLocaleTimeString([], { timeStyle: "short" })})
                                                            </span>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Card Inline Action Buttons */}
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "flex-end",
                                                        gap: "5px",
                                                        marginTop: "1px",
                                                        paddingTop: "2px",
                                                        borderTop: `1px dashed ${borderCol}`,
                                                    }}
                                                >
                                                    {/* If Reminder: Mark Complete & Snooze */}
                                                    {item.is_reminder && !item.is_completed && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => handleCompleteReminder(item, e)}
                                                                title="Accept Reminder"
                                                                style={{
                                                                    background: "rgba(16, 185, 129, 0.15)",
                                                                    border: `1px solid ${accentGreen}`,
                                                                    color: accentGreen,
                                                                    borderRadius: "3px",
                                                                    padding: "0 6px",
                                                                    fontSize: "9px",
                                                                    fontWeight: "600",
                                                                    cursor: "pointer",
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                    gap: "2px",
                                                                    height: "17px",
                                                                }}
                                                            >
                                                                <Check size={9} /> Accept
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={(e) => handleSnoozeReminder(item, 10, e)}
                                                                title="Snooze Reminder"
                                                                style={{
                                                                    background: "transparent",
                                                                    border: `1px solid ${borderCol}`,
                                                                    color: textSecondary,
                                                                    borderRadius: "3px",
                                                                    padding: "0 6px",
                                                                    fontSize: "9px",
                                                                    cursor: "pointer",
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                    gap: "2px",
                                                                    height: "17px",
                                                                }}
                                                            >
                                                                <Clock size={9} /> Snooze
                                                            </button>
                                                        </>
                                                    )}

                                                    {/* Toggle Read */}
                                                    <button
                                                        type="button"
                                                        onClick={(e) => toggleReadStatus(item, e)}
                                                        title={isUnread ? "Mark as Read" : "Mark as Unread"}
                                                        style={{
                                                            background: "transparent",
                                                            border: "none",
                                                            color: textSecondary,
                                                            fontSize: "9.5px",
                                                            cursor: "pointer",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "2px",
                                                            padding: "0 2px",
                                                        }}
                                                    >
                                                        <CheckCheck size={10} /> {isUnread ? "Read" : "Unread"}
                                                    </button>

                                                    {/* Archive */}
                                                    {item.status !== "archived" && (
                                                        <button
                                                            type="button"
                                                            onClick={(e) => handleArchive(item.id, e)}
                                                            title="Archive"
                                                            style={{
                                                                background: "none",
                                                                border: "none",
                                                                color: textSecondary,
                                                                cursor: "pointer",
                                                                padding: "0 2px",
                                                                display: "flex",
                                                                alignItems: "center",
                                                            }}
                                                        >
                                                            <Archive size={10} />
                                                        </button>
                                                    )}

                                                    {/* Delete */}
                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleDelete(item.id, e)}
                                                        title="Delete"
                                                        style={{
                                                            background: "none",
                                                            border: "none",
                                                            color: textSecondary,
                                                            cursor: "pointer",
                                                            padding: "0 2px",
                                                            display: "flex",
                                                            alignItems: "center",
                                                        }}
                                                        onMouseEnter={(e) => (e.currentTarget.style.color = accentRose)}
                                                        onMouseLeave={(e) => (e.currentTarget.style.color = textSecondary)}
                                                    >
                                                        <Trash2 size={10} />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </>
                    )}

                    {/* FOOTER BAR */}
                    <div
                        style={{
                            padding: "7px 12px",
                            borderTop: `1px solid ${borderCol}`,
                            background: isDark ? "#1a2332" : "#f8fafc",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            fontSize: "11px",
                            color: textSecondary,
                        }}
                    >
                        <button
                            onClick={() => {
                                setIsOpen(false);
                                navigate("/notifications");
                            }}
                            style={{
                                background: "transparent",
                                border: "none",
                                color: accentBlue,
                                fontSize: "12px",
                                fontWeight: "600",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "2px 0",
                            }}
                        >
                            <span>Notification Page & Reminders</span>
                            <ExternalLink size={13} />
                        </button>

                        <button
                            onClick={handleBatchMarkAllRead}
                            style={{
                                background: "transparent",
                                border: "none",
                                color: accentGreen,
                                fontSize: "12px",
                                fontWeight: "500",
                                cursor: "pointer",
                            }}
                        >
                            Mark all read
                        </button>
                    </div>
                </div>,
                document.body
            )}

            {/* 3. NEW / EDIT REMINDER MODAL */}
            {showReminderModal && (
                <UniversalReminderModal
                    isOpen={showReminderModal}
                    onClose={() => setShowReminderModal(false)}
                    initialData={editingReminder}
                    theme={theme}
                    onSaved={() => {
                        fetchNotifications();
                        fetchCounts();
                    }}
                />
            )}
        </div>
    );
};

// ==============================================================================
// 4. FULL STANDALONE UNIVERSAL NOTIFICATIONS & REMINDERS PAGE
// ==============================================================================

export const UniversalNotificationsPage = ({ defaultTab = "all" }) => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const urlTab = searchParams.get("tab");

    const [activeTab, setActiveTab] = useState(urlTab || defaultTab || "all");
    const [notifications, setNotifications] = useState([]);
    const [counts, setCounts] = useState({ unread: 0, due_reminders: 0, total_active: 0 });
    const [loading, setLoading] = useState(false);
    const [typeFilter, setTypeFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [reminderFilter, setReminderFilter] = useState("all"); // 'all', 'pending', 'completed'
    const [isRefreshing, setIsRefreshing] = useState(false);

    const [showReminderModal, setShowReminderModal] = useState(false);
    const [editingReminder, setEditingReminder] = useState(null);

    // Sync tab with URL
    useEffect(() => {
        if (urlTab && urlTab !== activeTab) {
            setActiveTab(urlTab);
        }
    }, [urlTab]);

    const handleTabChange = (newTab) => {
        setActiveTab(newTab);
        setSearchParams({ tab: newTab });
    };

    // User Preferences State
    const [preferences, setPreferences] = useState({
        popup_position: "top-right",
        popup_duration: 6,
        auto_dismiss: true,
        sound_enabled: true,
        desktop_notifications_enabled: false,
        notify_on_assignment: true,
        notify_on_status_change: true,
        notify_on_mentions: true,
    });
    const [isSavingPref, setIsSavingPref] = useState(false);
    const [prefSavedMsg, setPrefSavedMsg] = useState("");

    const [currentTheme, setCurrentTheme] = useState(() => {
        return document.documentElement.getAttribute("data-theme") || localStorage.getItem("crm_theme") || "light";
    });

    useEffect(() => {
        const observer = new MutationObserver(() => {
            const active = document.documentElement.getAttribute("data-theme") || localStorage.getItem("crm_theme") || "light";
            setCurrentTheme(active);
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        return () => observer.disconnect();
    }, []);

    const isDark = currentTheme === "dark";

    const getAuthHeader = () => {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        return token ? { Authorization: `Bearer ${token}` } : {};
    };

    const fetchCounts = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/universal-notifications/counts`, {
                headers: getAuthHeader(),
            });
            if (res.data) setCounts(res.data);
        } catch (err) { }
    }, []);

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page: 1, page_size: 100 };
            if (activeTab === "unread") params.status = "unread";
            else if (activeTab === "archived") params.status = "archived";
            else if (activeTab === "reminders") params.is_reminder = true;
            else params.status = "all";

            if (typeFilter !== "all") params.type = typeFilter;
            if (searchQuery.trim()) params.search = searchQuery.trim();

            const res = await axios.get(`${API_BASE_URL}/universal-notifications`, {
                headers: getAuthHeader(),
                params,
            });

            if (res.data && res.data.items) {
                let items = res.data.items;
                if (activeTab === "all") items = items.filter((n) => n.status !== "archived");
                if (activeTab === "all" || activeTab === "unread") {
                    const now = new Date();
                    items = items.filter((n) => {
                        if (!n.is_reminder) return true;
                        if (n.is_completed) return false;
                        const dueAt = n.snooze_until ? new Date(n.snooze_until) : (n.reminder_at ? new Date(n.reminder_at) : null);
                        return dueAt && dueAt <= now;
                    });
                }
                setNotifications(items);
                setCounts((prev) => ({
                    ...prev,
                    unread: res.data.unread_count ?? prev.unread,
                    due_reminders: res.data.due_reminders_count ?? prev.due_reminders,
                }));
            }
        } catch (err) {
            console.error("Error fetching notifications in page:", err);
        } finally {
            setLoading(false);
        }
    }, [activeTab, typeFilter, searchQuery]);

    const fetchPreferences = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/universal-notifications/preferences`, {
                headers: getAuthHeader(),
            });
            if (res.data) setPreferences(res.data);
        } catch (err) { }
    }, []);

    const handleRefreshContent = async (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        setIsRefreshing(true);
        try {
            await Promise.all([
                fetchNotifications(),
                fetchCounts(),
                fetchPreferences(),
            ]);
        } catch (err) {
            console.error("Error refreshing notification content:", err);
        } finally {
            setTimeout(() => setIsRefreshing(false), 500);
        }
    };

    const savePreferences = async (updated) => {
        setIsSavingPref(true);
        setPrefSavedMsg("");
        try {
            const current = updated || preferences;
            const toSave = {
                ...current,
                popup_duration: Math.max(1, Math.min(60, parseInt(current.popup_duration, 10) || 6)),
            };
            const res = await axios.put(`${API_BASE_URL}/universal-notifications/preferences`, toSave, {
                headers: getAuthHeader(),
            });
            if (res.data) {
                setPreferences(res.data);
                setPrefSavedMsg("Preferences saved successfully!");
                setTimeout(() => setPrefSavedMsg(""), 3500);
                window.dispatchEvent(new CustomEvent("universal-notification-prefs-updated", { detail: res.data }));
                window.dispatchEvent(
                    new CustomEvent("universal-toast-show", {
                        detail: {
                            title: "Settings Saved",
                            message: "Notification preferences and toast settings have been saved successfully.",
                            type: "success",
                        },
                    })
                );
            }
        } catch (err) {
            console.error("Error saving preferences:", err);
        } finally {
            setIsSavingPref(false);
        }
    };

    useEffect(() => {
        fetchCounts();
        fetchPreferences();
        fetchNotifications();
        const interval = setInterval(fetchCounts, 60000);
        return () => clearInterval(interval);
    }, [fetchCounts, fetchPreferences, fetchNotifications]);

    const handleItemClick = async (item) => {
        if (item.status === "unread") {
            try {
                await axios.put(
                    `${API_BASE_URL}/universal-notifications/${item.id}`,
                    { status: "read" },
                    { headers: getAuthHeader() }
                );
                setNotifications((prev) =>
                    prev.map((n) => (n.id === item.id ? { ...n, status: "read" } : n))
                );
                fetchCounts();
            } catch (err) { }
        }
        if (item.link) navigate(item.link);
    };

    const toggleReadStatus = async (item, e) => {
        e.stopPropagation();
        const nextStatus = item.status === "read" ? "unread" : "read";
        try {
            await axios.put(
                `${API_BASE_URL}/universal-notifications/${item.id}`,
                { status: nextStatus },
                { headers: getAuthHeader() }
            );
            setNotifications((prev) =>
                prev.map((n) => (n.id === item.id ? { ...n, status: nextStatus } : n))
            );
            fetchCounts();
        } catch (err) { }
    };

    const handleArchive = async (id, e) => {
        e.stopPropagation();
        try {
            await axios.put(
                `${API_BASE_URL}/universal-notifications/${id}`,
                { status: "archived" },
                { headers: getAuthHeader() }
            );
            setNotifications((prev) => prev.filter((n) => n.id !== id));
            fetchCounts();
        } catch (err) { }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        try {
            await axios.delete(`${API_BASE_URL}/universal-notifications/${id}`, {
                headers: getAuthHeader(),
            });
            setNotifications((prev) => prev.filter((n) => n.id !== id));
            fetchCounts();
        } catch (err) { }
    };

    const handleCompleteReminder = async (item, e) => {
        e?.stopPropagation();
        try {
            await axios.post(
                `${API_BASE_URL}/universal-notifications/${item.id}/action`,
                { action: "complete" },
                { headers: getAuthHeader() }
            );
            setNotifications((prev) =>
                prev.map((n) => (n.id === item.id ? { ...n, is_completed: true, status: "read" } : n))
            );
            fetchCounts();
        } catch (err) { }
    };

    const handleSnoozeReminder = async (item, minutes = 10, e) => {
        e?.stopPropagation();
        try {
            await axios.post(
                `${API_BASE_URL}/universal-notifications/${item.id}/action`,
                { action: "snooze", snooze_minutes: minutes },
                { headers: getAuthHeader() }
            );
            setNotifications((prev) =>
                prev.map((n) =>
                    n.id === item.id
                        ? {
                            ...n,
                            snooze_until: new Date(Date.now() + minutes * 60000).toISOString(),
                            snooze_count: (n.snooze_count || 0) + 1,
                        }
                        : n
                )
            );
            fetchCounts();
        } catch (err) { }
    };

    const handleBatchMarkAllRead = async () => {
        try {
            await axios.post(
                `${API_BASE_URL}/universal-notifications/batch`,
                { action: "mark_read" },
                { headers: getAuthHeader() }
            );
            setNotifications((prev) => prev.map((n) => ({ ...n, status: "read" })));
            fetchCounts();
        } catch (err) { }
    };

    const requestDesktopPermission = async () => {
        if (!("Notification" in window)) {
            alert("This browser does not support desktop notifications.");
            return;
        }
        const perm = await Notification.requestPermission();
        if (perm === "granted") {
            const nextPref = { ...preferences, desktop_notifications_enabled: true };
            setPreferences(nextPref);
            savePreferences(nextPref);
            new Notification("KyleCRM Alerts", {
                body: "Desktop notifications are enabled!",
                icon: "/favicon.ico",
            });
        }
    };

    // Existing CRM Design System Color Tokens
    const bgPage = isDark ? "#0b0e17" : "#f4f5fa";
    const bgCard = isDark ? "#151d27" : "#ffffff";
    const bgCardInner = isDark ? "#0b0e17" : "#f8fafc";
    const borderCol = isDark ? "#263044" : "#e2e8f0";
    const textPrimary = isDark ? "#f8fafc" : "#0f172a";
    const textSecondary = isDark ? "#94a3b8" : "#64748b";

    // Light theme = Blue buttons, Dark theme = Green buttons
    const primaryBtnBg = isDark
        ? "linear-gradient(135deg, #10B981 0%, #00A878 50%, #008F66 100%)"
        : "linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)";
    const primaryBtnBorder = isDark ? "1px solid rgba(255, 255, 255, 0.35)" : "1px solid rgba(255, 255, 255, 0.45)";
    const primaryBtnShadow = isDark ? "0 2px 6px rgba(0, 168, 120, 0.35)" : "0 1px 4px rgba(37, 99, 235, 0.3)";
    const activeAccent = isDark ? "#10b981" : "#2563eb";

    const accentGreen = "#10b981";
    const accentBlue = "#2563eb";
    const accentAmber = "#f59e0b";
    const accentRose = "#ef4444";

    // Filtered Reminders
    const displayedReminders = notifications.filter((item) => {
        if (!item.is_reminder) return false;
        if (reminderFilter === "pending") return !item.is_completed;
        if (reminderFilter === "completed") return item.is_completed;
        return true;
    });

    const getTypeBadge = (type) => {
        switch (type) {
            case "success":
                return {
                    icon: <CheckCircle2 size={14} className="text-emerald-400" />,
                    color: accentGreen,
                    bg: isDark ? "rgba(16, 185, 129, 0.15)" : "#ecfdf5",
                    label: "Success",
                };
            case "warning":
                return {
                    icon: <AlertTriangle size={14} className="text-amber-400" />,
                    color: accentAmber,
                    bg: isDark ? "rgba(245, 158, 11, 0.15)" : "#fffbeb",
                    label: "Warning",
                };
            case "error":
                return {
                    icon: <AlertCircle size={14} className="text-rose-400" />,
                    color: accentRose,
                    bg: isDark ? "rgba(239, 68, 68, 0.15)" : "#fef2f2",
                    label: "Alert",
                };
            default:
                return {
                    icon: <Info size={14} className="text-blue-400" />,
                    color: accentBlue,
                    bg: isDark ? "rgba(37, 99, 235, 0.15)" : "#eff6ff",
                    label: "Info",
                };
        }
    };

    const formatTime = (isoStr) => {
        if (!isoStr) return "";
        const date = new Date(isoStr);
        const now = new Date();
        const diffMs = now - date;
        const diffMin = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMin / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMin < 1) return "Just now";
        if (diffMin < 60) return `${diffMin}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return "Yesterday";
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString([], { month: "short", day: "numeric" });
    };

    return (
        <div
            style={{
                minHeight: "calc(100vh - 64px)",
                background: bgPage,
                padding: "20px 24px",
                color: textPrimary,
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            }}
        >
            {/* 1. TOP HEADER & ACTION BAR */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    flexWrap: "wrap",
                    gap: "14px",
                    marginBottom: "18px",
                    paddingBottom: "14px",
                    borderBottom: `1px solid ${borderCol}`,
                }}
            >
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <p style={{ margin: 0, fontSize: "12.5px", fontWeight: "500", color: textSecondary }}>
                        Overview / Notifications & Reminders
                    </p>
                    <h1
                        style={{
                            fontFamily: "'Sora', sans-serif",
                            fontSize: "24px",
                            fontWeight: "800",
                            margin: 0,
                            color: isDark ? "#ffffff" : "#0f172a",
                            letterSpacing: "-0.02em",
                            lineHeight: "1.2",
                        }}
                    >
                        Notifications & Reminders
                    </h1>
                </div>

                {/* Action Buttons */}
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <button
                        type="button"
                        onClick={() => {
                            setEditingReminder(null);
                            setShowReminderModal(true);
                        }}
                        style={{
                            background: primaryBtnBg,
                            color: "#ffffff",
                            border: primaryBtnBorder,
                            borderRadius: "6px",
                            padding: "0 14px",
                            height: "32px",
                            fontSize: "12px",
                            fontWeight: "700",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            boxShadow: primaryBtnShadow,
                            transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-1.5px)";
                            e.currentTarget.style.boxShadow = isDark
                                ? "0 4px 14px rgba(0, 168, 120, 0.45)"
                                : "0 4px 12px rgba(37, 99, 235, 0.4)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = primaryBtnShadow;
                        }}
                        onMouseDown={(e) => {
                            e.currentTarget.style.transform = "translateY(0.5px)";
                        }}
                    >
                        <Plus size={14} />
                        <span>Set Reminder</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleBatchMarkAllRead}
                        style={{
                            background: isDark ? "#151b2b" : "#ffffff",
                            color: isDark ? "#cbd5e1" : "#475569",
                            border: isDark ? "1px solid #263044" : "1px solid #cbd5e1",
                            borderRadius: "6px",
                            padding: "0 13px",
                            height: "32px",
                            fontSize: "12px",
                            fontWeight: "600",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                            transition: "all 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-1.5px)";
                            e.currentTarget.style.background = isDark ? "#1e293b" : "#f8fafc";
                            e.currentTarget.style.borderColor = activeAccent;
                            e.currentTarget.style.color = activeAccent;
                            e.currentTarget.style.boxShadow = isDark
                                ? "0 3px 10px rgba(0,0,0,0.3)"
                                : "0 3px 10px rgba(37, 99, 235, 0.12)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.background = isDark ? "#151b2b" : "#ffffff";
                            e.currentTarget.style.borderColor = isDark ? "#263044" : "#cbd5e1";
                            e.currentTarget.style.color = isDark ? "#cbd5e1" : "#475569";
                            e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.04)";
                        }}
                        onMouseDown={(e) => {
                            e.currentTarget.style.transform = "translateY(0.5px)";
                        }}
                    >
                        <CheckCheck size={14} style={{ color: activeAccent }} />
                        <span>Mark All Read</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleRefreshContent}
                        disabled={isRefreshing || loading}
                        title="Refresh Content"
                        style={{
                            width: "32px",
                            height: "32px",
                            background: isDark ? "#151b2b" : "#ffffff",
                            color: isDark ? "#94a3b8" : "#64748b",
                            border: isDark ? "1px solid #263044" : "1px solid #cbd5e1",
                            borderRadius: "6px",
                            padding: 0,
                            cursor: isRefreshing || loading ? "not-allowed" : "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                            transition: "all 0.2s ease",
                            opacity: isRefreshing || loading ? 0.7 : 1,
                        }}
                        onMouseEnter={(e) => {
                            if (!isRefreshing && !loading) {
                                e.currentTarget.style.transform = "translateY(-1.5px)";
                                e.currentTarget.style.background = isDark ? "#1e293b" : "#f8fafc";
                                e.currentTarget.style.borderColor = activeAccent;
                                e.currentTarget.style.color = activeAccent;
                                e.currentTarget.style.boxShadow = isDark
                                    ? "0 3px 10px rgba(0,0,0,0.3)"
                                    : "0 3px 10px rgba(37, 99, 235, 0.12)";
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.background = isDark ? "#151b2b" : "#ffffff";
                            e.currentTarget.style.borderColor = isDark ? "#263044" : "#cbd5e1";
                            e.currentTarget.style.color = isDark ? "#94a3b8" : "#64748b";
                            e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.04)";
                        }}
                        onMouseDown={(e) => {
                            if (!isRefreshing && !loading) {
                                e.currentTarget.style.transform = "translateY(0.5px)";
                            }
                        }}
                    >
                        <RefreshCw size={13} className={isRefreshing || loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {/* 2. STOCK SETTINGS STYLE TABS */}
            <div
                style={{
                    display: "flex",
                    gap: "10px",
                    marginBottom: "20px",
                    paddingBottom: "4px",
                    paddingTop: "2px",
                    overflowX: "auto",
                    whiteSpace: "nowrap",
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                }}
            >
                {[
                    { num: "01", id: "all", label: "All Notifications" },
                    { num: "02", id: "unread", label: "Unread", count: counts.unread },
                    { num: "03", id: "reminders", label: "Reminders & Alarms", count: counts.due_reminders },
                    { num: "04", id: "archived", label: "Archived" },
                    { num: "05", id: "preferences", label: "Popup & Alert Settings", icon: <Settings size={12} /> },
                ].map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <div
                            key={tab.id}
                            onClick={() => handleTabChange(tab.id)}
                            style={{
                                flex: "1 0 auto",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "7px",
                                padding: "8px 14px",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                                whiteSpace: "nowrap",
                                borderRadius: "8px",
                                border: isActive
                                    ? `1px solid ${isDark ? "#00A878" : "#bfdbfe"}`
                                    : `1px solid ${isDark ? "#1E293B" : "#e2e8f0"}`,
                                background: isActive
                                    ? isDark
                                        ? "#0A1F18"
                                        : "#eff6ff"
                                    : isDark
                                        ? "#111A24"
                                        : "#ffffff",
                                boxShadow: isActive
                                    ? isDark
                                        ? "0 0 0 1px rgba(0,168,120,0.2), 0 2px 8px rgba(0,168,120,0.15)"
                                        : "0 1px 3px rgba(37,99,235,0.12)"
                                    : "0 1px 2px rgba(15,23,42,0.03)",
                                fontFamily: "'DM Sans', 'Inter', sans-serif",
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive) {
                                    e.currentTarget.style.background = isDark ? "#182330" : "#f8fafc";
                                    e.currentTarget.style.borderColor = isDark ? "#263445" : "#cbd5e1";
                                    e.currentTarget.style.boxShadow = "0 2px 4px rgba(15,23,42,0.05)";
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) {
                                    e.currentTarget.style.background = isDark ? "#111A24" : "#ffffff";
                                    e.currentTarget.style.borderColor = isDark ? "#1E293B" : "#e2e8f0";
                                    e.currentTarget.style.boxShadow = "0 1px 2px rgba(15,23,42,0.03)";
                                }
                            }}
                        >
                            {/* Tab Badge Number/Icon */}
                            <div
                                style={{
                                    width: "20px",
                                    height: "20px",
                                    borderRadius: "50%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "10px",
                                    fontWeight: "700",
                                    flexShrink: 0,
                                    background: isActive
                                        ? isDark
                                            ? "rgba(0,168,120,0.2)"
                                            : "rgba(37,99,235,0.1)"
                                        : isDark
                                            ? "#1E293B"
                                            : "#f1f5f9",
                                    color: isActive
                                        ? isDark
                                            ? "#00A878"
                                            : "#2563eb"
                                        : isDark
                                            ? "#64748B"
                                            : "#64748b",
                                }}
                            >
                                {tab.icon || tab.num}
                            </div>

                            {/* Tab Title */}
                            <span
                                style={{
                                    fontSize: "11.5px",
                                    fontWeight: "600",
                                    color: isActive
                                        ? isDark
                                            ? "#00A878"
                                            : "#2563eb"
                                        : isDark
                                            ? "#94A3B8"
                                            : "#475569",
                                }}
                            >
                                {tab.label}
                            </span>

                            {/* Optional Count badge */}
                            {tab.count > 0 && (
                                <span
                                    style={{
                                        fontSize: "9.5px",
                                        fontWeight: "700",
                                        padding: "1px 5px",
                                        borderRadius: "999px",
                                        background: tab.id === "reminders"
                                            ? accentAmber
                                            : (isDark ? "#00A878" : "#2563eb"),
                                        color: "#ffffff",
                                        marginLeft: "2px",
                                    }}
                                >
                                    {tab.count}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* 4. TAB CONTENTS */}

            {/* TAB: PREFERENCES */}
            {activeTab === "preferences" && (
                <div
                    style={{
                        background: bgCard,
                        border: `1px solid ${borderCol}`,
                        borderRadius: "8px",
                        padding: "24px 28px",
                        width: "100%",
                        boxSizing: "border-box",
                        boxShadow: isDark ? "0 1px 3px rgba(0,0,0,0.2)" : "0 1px 3px rgba(0,0,0,0.04)",
                    }}
                >
                    <div style={{ marginBottom: "20px" }}>
                        <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: "16px", fontWeight: "700", margin: 0, color: textPrimary }}>
                            Popup Toast & Real-Time Alert Settings
                        </h3>
                        <p style={{ fontSize: "12.5px", color: textSecondary, margin: "3px 0 0 0" }}>
                            Configure on-screen popup alert position, duration, and notification chime.
                        </p>
                    </div>

                    {/* Position Selector (6 Standard Screen Positions) */}
                    <div style={{ marginBottom: "24px", width: "100%" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px", width: "100%" }}>
                            <label style={{ fontSize: "12.5px", fontWeight: "600", color: textPrimary, margin: 0 }}>
                                Popup Notification Position on Screen:
                            </label>
                            <span style={{ fontSize: "11.5px", color: activeAccent, fontWeight: "600" }}>
                                Active: {preferences.popup_position || "top-right"}
                            </span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", width: "100%" }}>
                            {[
                                { id: "top-left", label: "Top Left", icon: "↖" },
                                { id: "top-center", label: "Top Center", icon: "↑" },
                                { id: "top-right", label: "Top Right (Default)", icon: "↗" },
                                { id: "bottom-left", label: "Bottom Left", icon: "↙" },
                                { id: "bottom-center", label: "Bottom Center", icon: "↓" },
                                { id: "bottom-right", label: "Bottom Right", icon: "↘" },
                            ].map((pos) => {
                                const isSelected = (preferences.popup_position || "top-right") === pos.id;
                                return (
                                    <button
                                        key={pos.id}
                                        type="button"
                                        onClick={() => {
                                            const next = { ...preferences, popup_position: pos.id };
                                            setPreferences(next);
                                            savePreferences(next);
                                            // Trigger real-time preview toast at the selected position
                                            window.dispatchEvent(
                                                new CustomEvent("universal-toast-show", {
                                                    detail: {
                                                        title: `${pos.label.replace(" (Default)", "")} Selected`,
                                                        message: `All CRM popups and alerts are now standardized to appear at ${pos.label.toLowerCase()}.`,
                                                        type: "success",
                                                    },
                                                })
                                            );
                                        }}
                                        style={{
                                            padding: "12px 14px",
                                            borderRadius: "6px",
                                            fontSize: "12px",
                                            fontWeight: isSelected ? "700" : "500",
                                            background: isSelected ? primaryBtnBg : (isDark ? "#151b2b" : "#f8fafc"),
                                            border: isSelected ? primaryBtnBorder : (isDark ? "1px solid #263044" : "1px solid #cbd5e1"),
                                            color: isSelected ? "#ffffff" : textPrimary,
                                            cursor: "pointer",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            gap: "7px",
                                            transition: "all 0.15s ease",
                                            boxShadow: isSelected ? primaryBtnShadow : "none",
                                        }}
                                    >
                                        <span style={{ fontSize: "13px", fontWeight: "700" }}>{pos.icon}</span>
                                        <span>{pos.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Test Alert Buttons Row */}
                        <div style={{ marginTop: "14px", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", width: "100%" }}>
                            <span style={{ fontSize: "11.5px", color: textSecondary, fontWeight: "500" }}>Test Alert:</span>
                            {[
                                { label: "Success Alert", type: "success", title: "Operation Completed", msg: "Record created successfully." },
                                { label: "Warning Alert", type: "warning", title: "Action Required", msg: "Please fill in all required fields." },
                                { label: "Error Alert", type: "error", title: "Request Failed", msg: "Could not connect to the remote service." },
                                { label: "Info Notice", type: "info", title: "Information Notice", msg: "Sync process is running in the background." },
                            ].map((btn) => (
                                <button
                                    key={btn.type}
                                    type="button"
                                    onClick={() => {
                                        window.dispatchEvent(
                                            new CustomEvent("universal-toast-show", {
                                                detail: {
                                                    title: btn.title,
                                                    message: btn.msg,
                                                    type: btn.type,
                                                },
                                            })
                                        );
                                    }}
                                    style={{
                                        fontSize: "11.5px",
                                        fontWeight: "600",
                                        padding: "4px 10px",
                                        borderRadius: "5px",
                                        border: isDark ? "1px solid #263044" : "1px solid #cbd5e1",
                                        background: isDark ? "#151b2b" : "#ffffff",
                                        color: isDark ? "#94a3b8" : "#475569",
                                        cursor: "pointer",
                                        transition: "all 0.15s ease",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = activeAccent;
                                        e.currentTarget.style.color = textPrimary;
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = isDark ? "#263044" : "#cbd5e1";
                                        e.currentTarget.style.color = isDark ? "#94a3b8" : "#475569";
                                    }}
                                >
                                    {btn.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Enhanced Popup Duration Selector (Modern Cards & Stepper) */}
                    <div
                        style={{
                            background: bgCardInner,
                            border: `1px solid ${borderCol}`,
                            borderRadius: "8px",
                            padding: "16px 20px",
                            marginBottom: "22px",
                            width: "100%",
                            boxSizing: "border-box",
                        }}
                    >
                        {/* Direct Manual Duration Setting */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                flexWrap: "wrap",
                                gap: "16px",
                                marginBottom: "14px",
                            }}
                        >
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <Clock size={16} style={{ color: activeAccent }} />
                                    <span style={{ fontSize: "13.5px", fontWeight: "700", color: textPrimary }}>
                                        Popup Auto-Dismiss Duration
                                    </span>
                                    <span
                                        style={{
                                            fontSize: "11px",
                                            fontWeight: "700",
                                            padding: "2px 8px",
                                            borderRadius: "999px",
                                            background: isDark ? "rgba(0, 168, 120, 0.15)" : "rgba(37, 99, 235, 0.1)",
                                            color: activeAccent,
                                        }}
                                    >
                                        {preferences.popup_duration || 6}s
                                    </span>
                                </div>
                                <p style={{ fontSize: "12px", color: textSecondary, margin: "4px 0 0 24px" }}>
                                    Enter manually how many seconds notification toasts and popups remain on screen before closing.
                                </p>
                            </div>

                            {/* Direct Manual Number Input + Stepper */}
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span style={{ fontSize: "12.5px", fontWeight: "600", color: textSecondary }}>
                                    Duration:
                                </span>
                                <div
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        background: isDark ? "#0f172a" : "#ffffff",
                                        border: `1.5px solid ${borderCol}`,
                                        borderRadius: "7px",
                                        padding: "3px 4px",
                                        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                                        transition: "border-color 0.15s ease",
                                    }}
                                >
                                    <button
                                        type="button"
                                        title="Decrease 1s"
                                        disabled={(parseInt(preferences.popup_duration, 10) || 6) <= 1}
                                        onClick={() => {
                                            const current = parseInt(preferences.popup_duration, 10) || 6;
                                            const nextVal = Math.max(1, current - 1);
                                            setPreferences((prev) => ({ ...prev, popup_duration: nextVal }));
                                        }}
                                        style={{
                                            width: "30px",
                                            height: "30px",
                                            borderRadius: "5px",
                                            border: "none",
                                            background: isDark ? "#1e293b" : "#f1f5f9",
                                            color: (parseInt(preferences.popup_duration, 10) || 6) <= 1 ? (isDark ? "#475569" : "#cbd5e1") : textPrimary,
                                            cursor: (parseInt(preferences.popup_duration, 10) || 6) <= 1 ? "not-allowed" : "pointer",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontWeight: "700",
                                            fontSize: "14px",
                                            transition: "all 0.15s ease",
                                        }}
                                    >
                                        <Minus size={13} />
                                    </button>

                                    <input
                                        type="number"
                                        min="1"
                                        max="60"
                                        step="1"
                                        value={preferences.popup_duration ?? 6}
                                        onChange={(e) => {
                                            const raw = e.target.value;
                                            if (raw === "") {
                                                setPreferences((prev) => ({ ...prev, popup_duration: "" }));
                                                return;
                                            }
                                            const num = parseInt(raw, 10);
                                            if (!isNaN(num)) {
                                                setPreferences((prev) => ({ ...prev, popup_duration: Math.min(60, Math.max(1, num)) }));
                                            }
                                        }}
                                        onBlur={() => {
                                            const val = parseInt(preferences.popup_duration, 10);
                                            const finalVal = isNaN(val) || val < 1 ? 6 : Math.min(60, val);
                                            setPreferences((prev) => ({ ...prev, popup_duration: finalVal }));
                                        }}
                                        style={{
                                            width: "60px",
                                            height: "30px",
                                            border: "none",
                                            outline: "none",
                                            background: "transparent",
                                            textAlign: "center",
                                            fontSize: "14px",
                                            fontWeight: "800",
                                            color: activeAccent,
                                            fontFamily: "'JetBrains Mono', monospace",
                                        }}
                                    />

                                    <button
                                        type="button"
                                        title="Increase 1s"
                                        disabled={(parseInt(preferences.popup_duration, 10) || 6) >= 60}
                                        onClick={() => {
                                            const current = parseInt(preferences.popup_duration, 10) || 6;
                                            const nextVal = Math.min(60, current + 1);
                                            setPreferences((prev) => ({ ...prev, popup_duration: nextVal }));
                                        }}
                                        style={{
                                            width: "30px",
                                            height: "30px",
                                            borderRadius: "5px",
                                            border: "none",
                                            background: isDark ? "#1e293b" : "#f1f5f9",
                                            color: (parseInt(preferences.popup_duration, 10) || 6) >= 60 ? (isDark ? "#475569" : "#cbd5e1") : textPrimary,
                                            cursor: (parseInt(preferences.popup_duration, 10) || 6) >= 60 ? "not-allowed" : "pointer",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontWeight: "700",
                                            fontSize: "14px",
                                            transition: "all 0.15s ease",
                                        }}
                                    >
                                        <Plus size={13} />
                                    </button>
                                </div>
                                <span style={{ fontSize: "12.5px", fontWeight: "600", color: textSecondary }}>
                                    Seconds
                                </span>
                            </div>
                        </div>

                        {/* Range Slider for Manual Dragging */}
                        <div style={{ marginTop: "10px", width: "100%" }}>
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    fontSize: "11.5px",
                                    color: textSecondary,
                                    marginBottom: "6px",
                                    fontWeight: "500",
                                }}
                            >
                                <span>1 Second (Fast)</span>
                                <span style={{ color: activeAccent, fontWeight: "700" }}>
                                    {preferences.popup_duration || 6} Seconds
                                </span>
                                <span>60 Seconds (Extended)</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="60"
                                step="1"
                                value={parseInt(preferences.popup_duration, 10) || 6}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    setPreferences((prev) => ({ ...prev, popup_duration: val }));
                                }}
                                style={{
                                    width: "100%",
                                    height: "6px",
                                    borderRadius: "4px",
                                    accentColor: activeAccent,
                                    cursor: "pointer",
                                }}
                            />
                        </div>
                    </div>

                    {/* Sound & Toggles */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "12px", marginBottom: "22px", width: "100%" }}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "12px 16px",
                                background: bgCardInner,
                                border: `1px solid ${borderCol}`,
                                borderRadius: "6px",
                            }}
                        >
                            <div>
                                <div style={{ fontSize: "12.5px", fontWeight: "600", color: textPrimary }}>Audio Chime Alert</div>
                                <div style={{ fontSize: "11.5px", color: textSecondary }}>Play a synthesized chime when an alert arrives</div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <button
                                    type="button"
                                    onClick={() => playNotificationChime("info")}
                                    style={{
                                        fontSize: "11px",
                                        fontWeight: "600",
                                        padding: "3px 8px",
                                        background: "transparent",
                                        border: `1px solid ${borderCol}`,
                                        borderRadius: "5px",
                                        color: activeAccent,
                                        cursor: "pointer",
                                    }}
                                >
                                    Test Sound
                                </button>
                                <input
                                    type="checkbox"
                                    checked={preferences.sound_enabled}
                                    onChange={(e) => {
                                        const next = { ...preferences, sound_enabled: e.target.checked };
                                        setPreferences(next);
                                        savePreferences(next);
                                    }}
                                    style={{ width: "16px", height: "16px", accentColor: activeAccent, cursor: "pointer" }}
                                />
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "12px 16px",
                                background: bgCardInner,
                                border: `1px solid ${borderCol}`,
                                borderRadius: "6px",
                            }}
                        >
                            <div>
                                <div style={{ fontSize: "12.5px", fontWeight: "600", color: textPrimary }}>Browser Desktop Notifications</div>
                                <div style={{ fontSize: "11.5px", color: textSecondary }}>Deliver OS alerts even when KyleCRM is in the background</div>
                            </div>
                            <button
                                type="button"
                                onClick={requestDesktopPermission}
                                style={{
                                    fontSize: "11px",
                                    fontWeight: "600",
                                    padding: "4px 9px",
                                    borderRadius: "5px",
                                    background: preferences.desktop_notifications_enabled ? (isDark ? "rgba(16, 185, 129, 0.15)" : "rgba(37, 99, 235, 0.1)") : (isDark ? "#151b2b" : "#ffffff"),
                                    border: `1px solid ${preferences.desktop_notifications_enabled ? activeAccent : borderCol}`,
                                    color: preferences.desktop_notifications_enabled ? activeAccent : textPrimary,
                                    cursor: "pointer",
                                }}
                            >
                                {preferences.desktop_notifications_enabled ? "Enabled" : "Enable"}
                            </button>
                        </div>
                    </div>

                    {/* Action Footer: Save Button & Status Feedback */}
                    <div
                        style={{
                            marginTop: "26px",
                            paddingTop: "20px",
                            borderTop: `1px solid ${borderCol}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "14px",
                            width: "100%",
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <button
                                type="button"
                                onClick={() => savePreferences(preferences)}
                                disabled={isSavingPref}
                                style={{
                                    background: primaryBtnBg,
                                    color: "#ffffff",
                                    border: primaryBtnBorder,
                                    borderRadius: "6px",
                                    padding: "0 22px",
                                    height: "36px",
                                    fontSize: "13px",
                                    fontWeight: "700",
                                    cursor: isSavingPref ? "not-allowed" : "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "7px",
                                    boxShadow: primaryBtnShadow,
                                    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                                    opacity: isSavingPref ? 0.75 : 1,
                                }}
                                onMouseEnter={(e) => {
                                    if (!isSavingPref) {
                                        e.currentTarget.style.transform = "translateY(-1.5px)";
                                        e.currentTarget.style.boxShadow = isDark
                                            ? "0 4px 14px rgba(0, 168, 120, 0.45)"
                                            : "0 4px 12px rgba(37, 99, 235, 0.4)";
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = "translateY(0)";
                                    e.currentTarget.style.boxShadow = primaryBtnShadow;
                                }}
                            >
                                {isSavingPref ? (
                                    <>
                                        <RefreshCw size={14} style={{ animation: "spin 1s linear infinite" }} />
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <>
                                        <Save size={14} />
                                        <span>Save Settings</span>
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    const defaultPrefs = {
                                        ...preferences,
                                        popup_position: "top-right",
                                        popup_duration: 6,
                                        sound_enabled: true,
                                        auto_dismiss: true,
                                    };
                                    setPreferences(defaultPrefs);
                                    savePreferences(defaultPrefs);
                                }}
                                style={{
                                    background: isDark ? "#151b2b" : "#ffffff",
                                    color: isDark ? "#cbd5e1" : "#475569",
                                    border: isDark ? "1px solid #263044" : "1px solid #cbd5e1",
                                    borderRadius: "6px",
                                    padding: "0 15px",
                                    height: "36px",
                                    fontSize: "12.5px",
                                    fontWeight: "600",
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    transition: "all 0.15s ease",
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = isDark ? "#1e293b" : "#f8fafc";
                                    e.currentTarget.style.borderColor = activeAccent;
                                    e.currentTarget.style.color = activeAccent;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = isDark ? "#151b2b" : "#ffffff";
                                    e.currentTarget.style.borderColor = isDark ? "#263044" : "#cbd5e1";
                                    e.currentTarget.style.color = isDark ? "#cbd5e1" : "#475569";
                                }}
                            >
                                <span>Reset Defaults</span>
                            </button>
                        </div>

                        {prefSavedMsg && (
                            <div
                                style={{
                                    padding: "6px 14px",
                                    background: isDark ? "rgba(16, 185, 129, 0.15)" : "#ecfdf5",
                                    border: `1px solid ${accentGreen}`,
                                    borderRadius: "6px",
                                    color: accentGreen,
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                }}
                            >
                                <Check size={14} />
                                <span>{prefSavedMsg}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB: REMINDERS & ALARMS */}
            {activeTab === "reminders" && (
                <div>
                    {/* Subheader with create button and filter */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "10px",
                            marginBottom: "14px",
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            {["all", "pending", "completed"].map((filter) => (
                                <button
                                    key={filter}
                                    onClick={() => setReminderFilter(filter)}
                                    style={{
                                        height: "28px",
                                        padding: "0 10px",
                                        borderRadius: "5px",
                                        fontSize: "11.5px",
                                        fontWeight: reminderFilter === filter ? "700" : "500",
                                        background: reminderFilter === filter ? activeAccent : "transparent",
                                        border: `1px solid ${reminderFilter === filter ? activeAccent : borderCol}`,
                                        color: reminderFilter === filter ? "#ffffff" : textSecondary,
                                        cursor: "pointer",
                                        textTransform: "capitalize",
                                        transition: "all 0.15s ease",
                                    }}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => {
                                setEditingReminder(null);
                                setShowReminderModal(true);
                            }}
                            style={{
                                background: primaryBtnBg,
                                color: "#ffffff",
                                border: primaryBtnBorder,
                                borderRadius: "6px",
                                padding: "0 12px",
                                height: "30px",
                                fontSize: "12px",
                                fontWeight: "700",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "5px",
                                boxShadow: primaryBtnShadow,
                                transition: "all 0.15s ease",
                            }}
                        >
                            <Plus size={14} />
                            <span>New Reminder</span>
                        </button>
                    </div>

                    {/* Reminders List */}
                    {displayedReminders.length === 0 ? (
                        <div
                            style={{
                                background: bgCard,
                                border: `1px solid ${borderCol}`,
                                borderRadius: "8px",
                                padding: "40px 20px",
                                textAlign: "center",
                                boxShadow: isDark ? "none" : "0 1px 3px rgba(0,0,0,0.02)",
                            }}
                        >
                            <Clock size={32} style={{ color: textSecondary, margin: "0 auto 10px auto", opacity: 0.5 }} />
                            <h4 style={{ margin: "0 0 4px 0", fontFamily: "'Sora', sans-serif", fontSize: "15px", fontWeight: "700", color: textPrimary }}>
                                No Reminders Found
                            </h4>
                            <p style={{ margin: "0 0 14px 0", fontSize: "12.5px", color: textSecondary }}>
                                You don't have any {reminderFilter !== "all" ? reminderFilter : ""} reminders scheduled.
                            </p>
                            <button
                                onClick={() => {
                                    setEditingReminder(null);
                                    setShowReminderModal(true);
                                }}
                                style={{
                                    background: primaryBtnBg,
                                    color: "#ffffff",
                                    border: primaryBtnBorder,
                                    borderRadius: "6px",
                                    padding: "0 14px",
                                    height: "30px",
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "5px",
                                    boxShadow: primaryBtnShadow,
                                }}
                            >
                                <Plus size={14} /> Set Your First Reminder
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "12px" }}>
                            {displayedReminders.map((item) => {
                                const isDue = item.reminder_at && new Date(item.reminder_at) <= new Date();
                                return (
                                    <div
                                        key={item.id}
                                        style={{
                                            background: bgCard,
                                            border: `1px solid ${borderCol}`,
                                            borderRadius: "8px",
                                            padding: "14px",
                                            display: "flex",
                                            flexDirection: "column",
                                            justifyContent: "space-between",
                                            gap: "10px",
                                            boxShadow: isDark ? "0 1px 3px rgba(0,0,0,0.2)" : "0 1px 3px rgba(0,0,0,0.04)",
                                        }}
                                    >
                                        <div>
                                            {/* Top Badges */}
                                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                                                <span
                                                    style={{
                                                        fontSize: "10.5px",
                                                        fontWeight: "700",
                                                        padding: "2px 7px",
                                                        borderRadius: "4px",
                                                        background: item.is_completed
                                                            ? (isDark ? "rgba(100, 116, 139, 0.2)" : "#f1f5f9")
                                                            : isDue
                                                                ? "rgba(239, 68, 68, 0.15)"
                                                                : (isDark ? "rgba(16, 185, 129, 0.15)" : "#ecfdf5"),
                                                        color: item.is_completed ? textSecondary : isDue ? accentRose : accentGreen,
                                                    }}
                                                >
                                                    {item.is_completed ? "Completed" : isDue ? "Due Now" : "Scheduled"}
                                                </span>

                                                {item.repeat_interval && item.repeat_interval !== "none" && (
                                                    <span style={{ fontSize: "11px", color: activeAccent, display: "flex", alignItems: "center", gap: "4px", fontWeight: "600" }}>
                                                        <Repeat size={11} /> {item.repeat_interval}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Title */}
                                            <h4
                                                style={{
                                                    margin: "0 0 4px 0",
                                                    fontSize: "13.5px",
                                                    fontWeight: "700",
                                                    color: textPrimary,
                                                    textDecoration: item.is_completed ? "line-through" : "none",
                                                }}
                                            >
                                                {item.title}
                                            </h4>

                                            {item.description && (
                                                <p style={{ margin: "0 0 8px 0", fontSize: "12px", color: textSecondary, lineHeight: "1.35" }}>
                                                    {item.description}
                                                </p>
                                            )}

                                            {/* Due Date & Record Link */}
                                            <div style={{ display: "flex", flexDirection: "column", gap: "3px", fontSize: "11.5px", color: textSecondary }}>
                                                {item.reminder_at && (
                                                    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                                        <Calendar size={12} />
                                                        <span>Due: {new Date(item.reminder_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</span>
                                                    </div>
                                                )}

                                                {item.doctype && item.record_id && (
                                                    <div
                                                        onClick={() => handleItemClick(item)}
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "4px",
                                                            color: activeAccent,
                                                            cursor: "pointer",
                                                            marginTop: "2px",
                                                            fontWeight: "600",
                                                        }}
                                                    >
                                                        <ExternalLink size={11} />
                                                        <span>{item.doctype}: {item.record_title || item.record_id}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "flex-end",
                                                gap: "6px",
                                                paddingTop: "8px",
                                                borderTop: `1px solid ${borderCol}`,
                                            }}
                                        >
                                            {!item.is_completed && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCompleteReminder(item)}
                                                        title="Accept (Mark completed)"
                                                        style={{
                                                            background: isDark ? "rgba(16, 185, 129, 0.12)" : "rgba(37, 99, 235, 0.08)",
                                                            border: `1px solid ${activeAccent}`,
                                                            color: activeAccent,
                                                            borderRadius: "5px",
                                                            padding: "0 10px",
                                                            height: "26px",
                                                            fontSize: "11px",
                                                            fontWeight: "600",
                                                            cursor: "pointer",
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: "4px",
                                                        }}
                                                    >
                                                        <Check size={12} /> Accept
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleSnoozeReminder(item, 10)}
                                                        title="Snooze"
                                                        style={{
                                                            background: "transparent",
                                                            border: `1px solid ${borderCol}`,
                                                            color: textSecondary,
                                                            borderRadius: "5px",
                                                            padding: "0 10px",
                                                            height: "26px",
                                                            fontSize: "11px",
                                                            cursor: "pointer",
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: "4px",
                                                        }}
                                                    >
                                                        <Clock size={11} /> Snooze
                                                    </button>
                                                </>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingReminder(item);
                                                    setShowReminderModal(true);
                                                }}
                                                style={{
                                                    background: "transparent",
                                                    border: `1px solid ${borderCol}`,
                                                    color: textSecondary,
                                                    borderRadius: "5px",
                                                    padding: "0 8px",
                                                    height: "26px",
                                                    fontSize: "11px",
                                                    cursor: "pointer",
                                                }}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={(e) => handleDelete(item.id, e)}
                                                style={{
                                                    background: "transparent",
                                                    border: "none",
                                                    color: textSecondary,
                                                    cursor: "pointer",
                                                    padding: "4px",
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                                onMouseEnter={(e) => (e.currentTarget.style.color = accentRose)}
                                                onMouseLeave={(e) => (e.currentTarget.style.color = textSecondary)}
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* TABS: ALL NOTIFICATIONS, UNREAD, ARCHIVED */}
            {["all", "unread", "archived"].includes(activeTab) && (
                <div>
                    {/* Search & Filter Bar */}
                    <div
                        style={{
                            background: bgCard,
                            border: `1px solid ${borderCol}`,
                            borderRadius: "8px",
                            padding: "8px 12px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "10px",
                            marginBottom: "14px",
                            boxShadow: isDark ? "none" : "0 1px 3px rgba(0,0,0,0.03)",
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1, maxWidth: "380px" }}>
                            <input
                                type="text"
                                placeholder="Search notifications or records..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{
                                    width: "100%",
                                    height: "32px",
                                    padding: "0 12px",
                                    borderRadius: "6px",
                                    border: isDark ? "1px solid #263044" : "1px solid #cbd5e1",
                                    background: isDark ? "#0b0e17" : "#ffffff",
                                    color: textPrimary,
                                    fontSize: "12px",
                                    outline: "none",
                                    fontFamily: "'Inter', sans-serif",
                                }}
                            />
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <select
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value)}
                                style={{
                                    height: "32px",
                                    padding: "0 10px",
                                    borderRadius: "6px",
                                    border: isDark ? "1px solid #263044" : "1px solid #cbd5e1",
                                    background: isDark ? "#0b0e17" : "#ffffff",
                                    color: isDark ? "#f8fafc" : "#334155",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    outline: "none",
                                    cursor: "pointer",
                                    fontFamily: "'Inter', sans-serif",
                                }}
                            >
                                <option value="all">All Notification Types</option>
                                <option value="info">Info</option>
                                <option value="success">Success</option>
                                <option value="warning">Warning</option>
                                <option value="error">Alerts / Errors</option>
                            </select>
                        </div>
                    </div>

                    {/* List items */}
                    {notifications.length === 0 ? (
                        <div
                            style={{
                                background: bgCard,
                                border: `1px solid ${borderCol}`,
                                borderRadius: "8px",
                                padding: "36px 20px",
                                textAlign: "center",
                                boxShadow: isDark ? "none" : "0 1px 3px rgba(0,0,0,0.02)",
                            }}
                        >
                            <Bell size={32} style={{ color: textSecondary, margin: "0 auto 10px auto", opacity: 0.5 }} />
                            <h4 style={{ margin: "0 0 4px 0", fontFamily: "'Sora', sans-serif", fontSize: "15px", fontWeight: "700", color: textPrimary }}>
                                No Notifications Found
                            </h4>
                            <p style={{ margin: 0, fontSize: "12.5px", color: textSecondary }}>
                                Everything is up to date! System and module updates will show here.
                            </p>
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {notifications.map((item) => {
                                const badge = getTypeBadge(item.type);
                                const isUnread = item.status === "unread";
                                return (
                                    <div
                                        key={item.id}
                                        onClick={() => handleItemClick(item)}
                                        style={{
                                            background: isUnread ? (isDark ? "#1a2333" : "#f8fafc") : bgCard,
                                            border: `1px solid ${borderCol}`,
                                            borderLeft: `3px solid ${badge.color}`,
                                            borderRadius: "8px",
                                            padding: "10px 14px",
                                            display: "flex",
                                            alignItems: "flex-start",
                                            justifyContent: "space-between",
                                            gap: "12px",
                                            cursor: item.link ? "pointer" : "default",
                                            transition: "all 0.15s ease",
                                            boxShadow: isUnread ? (isDark ? "0 2px 6px rgba(0,0,0,0.25)" : "0 1px 3px rgba(0,0,0,0.06)") : "none",
                                        }}
                                    >
                                        <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", flex: 1 }}>
                                            <div
                                                style={{
                                                    width: "28px",
                                                    height: "28px",
                                                    borderRadius: "6px",
                                                    background: badge.bg,
                                                    color: badge.color,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    flexShrink: 0,
                                                    marginTop: "2px",
                                                }}
                                            >
                                                {badge.icon}
                                            </div>

                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", marginBottom: "3px" }}>
                                                    <span
                                                        style={{
                                                            fontSize: "10.5px",
                                                            fontWeight: "700",
                                                            padding: "1px 5px",
                                                            borderRadius: "4px",
                                                            background: badge.bg,
                                                            color: badge.color,
                                                        }}
                                                    >
                                                        {badge.label}
                                                    </span>
                                                    <span style={{ fontSize: "11.5px", color: textSecondary }}>
                                                        {formatTime(item.created_at)}
                                                    </span>
                                                    {item.doctype && item.record_id && (
                                                        <span
                                                            style={{
                                                                fontSize: "11px",
                                                                fontWeight: "600",
                                                                color: activeAccent,
                                                                background: isDark ? "rgba(255, 255, 255, 0.05)" : (isDark ? "rgba(16, 185, 129, 0.1)" : "#eff6ff"),
                                                                padding: "1px 5px",
                                                                borderRadius: "4px",
                                                            }}
                                                        >
                                                            {item.doctype}
                                                        </span>
                                                    )}
                                                </div>

                                                <div style={{ fontSize: "13px", fontWeight: isUnread ? "700" : "500", color: textPrimary, lineHeight: "1.3" }}>
                                                    {item.title}
                                                </div>

                                                {item.description && (
                                                    <div style={{ fontSize: "12px", color: textSecondary, marginTop: "2px", lineHeight: "1.35" }}>
                                                        {item.description}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Quick action buttons */}
                                        <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                            <button
                                                type="button"
                                                onClick={(e) => toggleReadStatus(item, e)}
                                                title={isUnread ? "Mark Read" : "Mark Unread"}
                                                style={{
                                                    background: isUnread ? (isDark ? "rgba(16, 185, 129, 0.12)" : "rgba(37, 99, 235, 0.08)") : "transparent",
                                                    border: isUnread ? `1px solid ${activeAccent}` : `1px solid ${isDark ? "#263044" : "#cbd5e1"}`,
                                                    color: isUnread ? activeAccent : textSecondary,
                                                    borderRadius: "5px",
                                                    padding: "0 8px",
                                                    height: "26px",
                                                    fontSize: "11px",
                                                    fontWeight: "600",
                                                    cursor: "pointer",
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: "4px",
                                                    transition: "all 0.15s ease",
                                                }}
                                            >
                                                <CheckCheck size={12} /> {isUnread ? "Read" : "Unread"}
                                            </button>

                                            {item.status !== "archived" && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleArchive(item.id, e)}
                                                    title="Archive"
                                                    style={{
                                                        background: "transparent",
                                                        border: `1px solid ${isDark ? "#263044" : "#cbd5e1"}`,
                                                        color: textSecondary,
                                                        borderRadius: "5px",
                                                        padding: "0 7px",
                                                        height: "26px",
                                                        fontSize: "11px",
                                                        cursor: "pointer",
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                    }}
                                                >
                                                    <Archive size={12} />
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={(e) => handleDelete(item.id, e)}
                                                title="Delete"
                                                style={{
                                                    background: "transparent",
                                                    border: "none",
                                                    color: textSecondary,
                                                    cursor: "pointer",
                                                    padding: "4px",
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                                onMouseEnter={(e) => (e.currentTarget.style.color = accentRose)}
                                                onMouseLeave={(e) => (e.currentTarget.style.color = textSecondary)}
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* 5. REMINDER MODAL */}
            {showReminderModal && (
                <UniversalReminderModal
                    isOpen={showReminderModal}
                    onClose={() => setShowReminderModal(false)}
                    initialData={editingReminder}
                    theme={currentTheme}
                    onSaved={() => {
                        fetchNotifications();
                        fetchCounts();
                    }}
                />
            )}
        </div>
    );
};

export default UniversalNotificationCenter;
