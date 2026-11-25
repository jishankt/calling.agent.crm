import React, { useState, useEffect, useRef, useCallback } from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Bell,
    Clock,
    Check,
    X,
    AlertCircle,
    AlertTriangle,
    Info,
    CheckCircle2,
    ExternalLink,
    Volume2
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { playNotificationChime } from "./UniversalNotificationCenter";

// Draggable Toast Item with Swipe-to-Dismiss and Spring Physics
const DraggableToastItem = ({
    toast,
    config,
    durationSec,
    preferences,
    isDark,
    onMouseEnter,
    onMouseLeave,
    onToastClick,
    onRemove,
    onAccept,
    onDone,
    onSnooze,
    getAnimationName,
}) => {
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [isDismissing, setIsDismissing] = useState(false);
    const [dismissDirection, setDismissDirection] = useState("right");

    const startPos = useRef({ x: 0, y: 0 });
    const startTime = useRef(0);
    const hasMoved = useRef(false);

    const handlePointerDown = (e) => {
        // Don't drag if clicking buttons, links, or inputs
        if (e.target.closest("button") || e.target.closest("a") || e.target.closest("input")) {
            return;
        }

        startPos.current = { x: e.clientX, y: e.clientY };
        startTime.current = Date.now();
        hasMoved.current = false;
        setIsDragging(true);

        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch (_) { }

        onMouseEnter(toast.id);
    };

    const handlePointerMove = (e) => {
        if (!isDragging || isDismissing) return;

        const deltaX = e.clientX - startPos.current.x;
        const deltaY = e.clientY - startPos.current.y;

        if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
            hasMoved.current = true;
        }

        // Dampen vertical movement slightly, allow natural horizontal swipe
        setDragOffset({
            x: deltaX,
            y: deltaY * 0.35,
        });
    };

    const handlePointerUp = (e) => {
        if (!isDragging) return;
        setIsDragging(false);

        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch (_) { }

        const deltaX = dragOffset.x;
        const deltaY = dragOffset.y;
        const absX = Math.abs(deltaX);
        const absY = Math.abs(deltaY);
        const elapsed = Math.max(1, Date.now() - startTime.current);
        const velocityX = absX / elapsed;

        // Threshold: swipe > 70px or quick flick with > 25px
        const shouldDismiss = absX > 70 || absY > 90 || (velocityX > 0.4 && absX > 25);

        if (shouldDismiss) {
            const dir = deltaX >= 0 ? "right" : "left";
            setDismissDirection(dir);
            setIsDismissing(true);
            setTimeout(() => {
                onRemove(toast.id, true);
            }, 200);
        } else {
            setDragOffset({ x: 0, y: 0 });
            onMouseLeave(toast.id);
        }
    };

    const handleClick = (e) => {
        if (hasMoved.current) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        onToastClick(toast);
    };

    const absX = Math.abs(dragOffset.x);
    const opacity = isDismissing
        ? 0
        : isDragging
            ? Math.max(0.25, 1 - absX / 240)
            : 1;

    const rotation = isDragging ? dragOffset.x * 0.04 : 0;

    const transformStyle = isDismissing
        ? `translate3d(${dismissDirection === "right" ? "125%" : "-125%"}, ${dragOffset.y}px, 0)`
        : isDragging
            ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${rotation}deg)`
            : "translate3d(0, 0, 0)";

    const transitionStyle = isDismissing
        ? "transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s ease"
        : isDragging
            ? "none"
            : "transform 0.28s cubic-bezier(0.175, 0.885, 0.32, 1.25), opacity 0.2s ease";

    return (
        <div
            onMouseEnter={() => !isDragging && onMouseEnter(toast.id)}
            onMouseLeave={() => !isDragging && onMouseLeave(toast.id)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={handleClick}
            style={{
                pointerEvents: "auto",
                background: config.bg,
                border: `1.5px solid ${config.border}`,
                borderRadius: "12px",
                boxShadow: isDragging
                    ? isDark
                        ? "0 22px 42px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255,255,255,0.12)"
                        : "0 18px 34px rgba(0, 0, 0, 0.25)"
                    : isDark
                        ? "0 12px 28px rgba(0, 0, 0, 0.6)"
                        : "0 10px 25px rgba(0, 0, 0, 0.15)",
                padding: "12px 14px",
                width: "100%",
                position: "relative",
                overflow: "hidden",
                cursor: isDragging ? "grabbing" : "grab",
                userSelect: "none",
                touchAction: "none",
                transform: transformStyle,
                opacity: opacity,
                transition: transitionStyle,
                animation: !isDragging && !hasMoved.current && dragOffset.x === 0 ? getAnimationName(preferences.popup_position) : "none",
            }}
        >
            {/* Visual drag grip handle pill */}
            <div
                style={{
                    position: "absolute",
                    top: "4px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "28px",
                    height: "3px",
                    borderRadius: "999px",
                    background: isDark ? "rgba(255, 255, 255, 0.18)" : "rgba(0, 0, 0, 0.12)",
                    pointerEvents: "none",
                }}
            />

            {/* Countdown Progress Bar (Only for non-reminders) */}
            {preferences.auto_dismiss && !toast.is_reminder && (
                <div
                    style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        height: "3px",
                        background: config.accent,
                        width: "100%",
                        animation: `toastCountdown ${durationSec}s linear forwards`,
                        animationPlayState: toast.isPaused || isDragging ? "paused" : "running",
                    }}
                />
            )}

            {/* Pulsing Alarm indicator for Reminders */}
            {toast.is_reminder && (
                <div
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        height: "3.5px",
                        background: "linear-gradient(90deg, #f59e0b, #ef4444, #f59e0b)",
                        width: "100%",
                        animation: "alarmPulse 1.5s infinite ease-in-out",
                    }}
                />
            )}

            {/* Header: Icon, Badge, Dismiss */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "6px",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ display: "flex", alignItems: "center" }}>{config.icon}</div>
                    <span
                        style={{
                            fontSize: "11px",
                            fontWeight: "700",
                            background: config.badgeBg,
                            color: config.badgeColor,
                            borderRadius: "4px",
                            padding: "1px 6px",
                        }}
                    >
                        {config.badgeText}
                    </span>

                    {(toast.doctype || toast.record_title || toast.record_id) && (
                        <span
                            style={{
                                fontSize: "11px",
                                background: isDark ? "#374151" : "#f1f5f9",
                                color: isDark ? "#d1d5db" : "#475569",
                                padding: "1px 6px",
                                borderRadius: "4px",
                                display: "flex",
                                alignItems: "center",
                                gap: "3px",
                            }}
                        >
                            {toast.doctype ? toast.doctype : ""}
                            {toast.doctype && (toast.record_title || toast.record_id) ? ": " : ""}
                            {toast.record_title || toast.record_id || ""}
                            {toast.link && <ExternalLink size={10} />}
                        </span>
                    )}
                </div>

                {!toast.is_reminder && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onRemove(toast.id);
                        }}
                        title="Dismiss"
                        style={{
                            background: "transparent",
                            border: "none",
                            color: isDark ? "#9ca3af" : "#64748b",
                            cursor: "pointer",
                            padding: "2px",
                        }}
                    >
                        <X size={15} />
                    </button>
                )}
            </div>

            {/* Title & Description */}
            <div style={{ marginBottom: "6px" }}>
                <div
                    style={{
                        fontSize: "13.5px",
                        fontWeight: "600",
                        color: isDark ? "#f9fafb" : "#0f172a",
                        lineHeight: "1.35",
                    }}
                >
                    {toast.title}
                </div>
                {toast.description && (
                    <div
                        style={{
                            fontSize: "12px",
                            color: isDark ? "#9ca3af" : "#475569",
                            marginTop: "3px",
                            lineHeight: "1.35",
                        }}
                    >
                        {toast.description}
                    </div>
                )}
            </div>

            {/* Reminder Actions: Exactly two action buttons (Accept & Snooze) */}
            {toast.is_reminder && (
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginTop: "10px",
                        paddingTop: "8px",
                        borderTop: `1px solid ${isDark ? "#374151" : "#e2e8f0"}`,
                    }}
                >
                    <button
                        type="button"
                        onClick={(e) => (onAccept ? onAccept(toast, e) : onDone(toast, e))}
                        title="Accept Reminder (Mark completed)"
                        style={{
                            background: "#10b981",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "6px",
                            padding: "6px 16px",
                            fontSize: "12px",
                            fontWeight: "700",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            boxShadow: "0 2px 4px rgba(16, 185, 129, 0.3)",
                            transition: "all 0.15s ease",
                        }}
                    >
                        <Check size={14} /> Accept
                    </button>

                    <button
                        type="button"
                        onClick={(e) => onSnooze(toast, preferences.reminder_snooze_duration || 10, e)}
                        title="Snooze Reminder"
                        style={{
                            background: isDark ? "#374151" : "#f1f5f9",
                            color: isDark ? "#f3f4f6" : "#334155",
                            border: `1px solid ${isDark ? "#4b5563" : "#cbd5e1"}`,
                            borderRadius: "6px",
                            padding: "6px 16px",
                            fontSize: "12px",
                            fontWeight: "600",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            transition: "all 0.15s ease",
                        }}
                    >
                        <Clock size={14} /> Snooze
                    </button>
                </div>
            )}
        </div>
    );
};

// Toast Engine
const UniversalNotificationToasts = ({ theme = "dark" }) => {
    const navigate = useNavigate();
    const [toasts, setToasts] = useState([]);
    const [preferences, setPreferences] = useState({
        popup_position: "top-right",
        popup_duration: 6,
        auto_dismiss: true,
        sound_enabled: true,
        desktop_notifications_enabled: false,
    });

    const isDark = theme === "dark";
    const timersRef = useRef({});
    const sseRef = useRef(null);
    const displayedToastKeysRef = useRef(new Set());
    const localAlertToastIdsRef = useRef(new Set());
    const registeredDocTypesRef = useRef(new Set());
    const alarmIntervalRef = useRef(null);
    const alarmAudioCtxRef = useRef(null);
    const preferencesRef = useRef(preferences);
    const dragDismissedReminderIdsRef = useRef(new Set());

    // Interactive Confirmation Modal state & references (Centralized window.confirm replacement)
    const [confirmationModal, setConfirmationModal] = useState(null);
    const confirmationModalRef = useRef(null);
    const lastInteractionRef = useRef(null);
    const currentConfirmPromiseRef = useRef(null);
    const confirmedExecutionRef = useRef(null);

    useEffect(() => {
        confirmationModalRef.current = confirmationModal;
    }, [confirmationModal]);

    // Confirmation Modal Drag State (Allows freely moving confirmation popup on screen)
    const [modalOffset, setModalOffset] = useState({ x: 0, y: 0 });
    const [isModalDragging, setIsModalDragging] = useState(false);
    const modalStartPos = useRef({ x: 0, y: 0 });
    const modalBaseOffset = useRef({ x: 0, y: 0 });
    const modalHasMoved = useRef(false);

    useEffect(() => {
        if (!confirmationModal) {
            setModalOffset({ x: 0, y: 0 });
            modalBaseOffset.current = { x: 0, y: 0 };
            modalHasMoved.current = false;
        }
    }, [confirmationModal]);

    const handleModalPointerDown = (e) => {
        if (e.target.closest("button") || e.target.closest("a") || e.target.closest("input")) return;
        modalStartPos.current = { x: e.clientX, y: e.clientY };
        modalBaseOffset.current = modalOffset;
        modalHasMoved.current = false;
        setIsModalDragging(true);
        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch (_) { }
    };

    const handleModalPointerMove = (e) => {
        if (!isModalDragging) return;
        const deltaX = e.clientX - modalStartPos.current.x;
        const deltaY = e.clientY - modalStartPos.current.y;
        if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
            modalHasMoved.current = true;
        }
        setModalOffset({
            x: modalBaseOffset.current.x + deltaX,
            y: modalBaseOffset.current.y + deltaY,
        });
    };

    const handleModalPointerUp = (e) => {
        if (!isModalDragging) return;
        setIsModalDragging(false);
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch (_) { }
        modalBaseOffset.current = modalOffset;
    };

    // Track user click/interaction in capture phase for window.confirm
    useEffect(() => {
        const trackInteraction = (e) => {
            if (e.target?.closest?.(".crm-confirmation-dialog, .crm-confirmation-backdrop")) {
                return;
            }
            const clickable = e.target?.closest?.("button, a, [role='button'], input[type='button'], input[type='submit'], [data-action], tr, td, .btn, [class*='btn']") || e.target;
            lastInteractionRef.current = {
                target: e.target,
                element: clickable,
                timestamp: Date.now(),
            };
        };

        window.addEventListener("click", trackInteraction, true);
        window.addEventListener("mousedown", trackInteraction, true);
        window.addEventListener("pointerdown", trackInteraction, true);
        window.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                trackInteraction(e);
            }
        }, true);

        return () => {
            window.removeEventListener("click", trackInteraction, true);
            window.removeEventListener("mousedown", trackInteraction, true);
            window.removeEventListener("pointerdown", trackInteraction, true);
        };
    }, []);

    // Helper to retrieve React onClick handler even if element gets unmounted
    const getReactClickHandler = (domNode) => {
        if (!domNode) return null;
        let curr = domNode;
        while (curr && curr !== document.body && curr !== document.documentElement) {
            const keys = Object.keys(curr);
            const propsKey = keys.find((k) => k.startsWith("__reactProps$") || k.startsWith("__reactEventHandlers$"));
            if (propsKey && curr[propsKey]) {
                const p = curr[propsKey];
                if (typeof p.onClick === "function") return p.onClick;
                if (typeof p.onMouseDown === "function") return p.onMouseDown;
            }
            const fiberKey = keys.find((k) => k.startsWith("__reactFiber$"));
            if (fiberKey && curr[fiberKey]?.memoizedProps?.onClick) {
                return curr[fiberKey].memoizedProps.onClick;
            }
            curr = curr.parentElement || curr.parentNode;
        }
        return null;
    };

    const handleCancelConfirmation = useCallback(() => {
        if (currentConfirmPromiseRef.current?.resolve) {
            currentConfirmPromiseRef.current.resolve(false);
        }
        currentConfirmPromiseRef.current = null;
        confirmedExecutionRef.current = null;
        confirmationModalRef.current = null;
        setConfirmationModal(null);
    }, []);

    const handleConfirmAction = useCallback(() => {
        const pending = currentConfirmPromiseRef.current;
        confirmationModalRef.current = null;
        setConfirmationModal(null);

        if (pending?.resolve) {
            pending.resolve(true);
            currentConfirmPromiseRef.current = null;
            return;
        }

        if (!pending) return;

        // Set execution approval flag
        confirmedExecutionRef.current = {
            confirmed: true,
            timestamp: Date.now(),
            message: pending.message,
        };

        // Re-trigger original action
        const el = pending.element;
        const target = pending.target;
        const handler = pending.reactHandler;

        setTimeout(() => {
            let executed = false;
            try {
                if (el && el.isConnected) {
                    el.click();
                    executed = true;
                } else if (target && target.isConnected) {
                    target.click();
                    executed = true;
                }
            } catch (err) {
                console.debug("Error executing el.click():", err);
            }

            if (!executed && typeof handler === "function") {
                try {
                    handler({
                        preventDefault: () => { },
                        stopPropagation: () => { },
                        target: el || target,
                        currentTarget: el || target,
                        nativeEvent: new MouseEvent("click", { bubbles: true, cancelable: true, view: window }),
                    });
                } catch (err) {
                    console.debug("Error executing reactHandler fallback:", err);
                }
            }
            currentConfirmPromiseRef.current = null;
        }, 40);
    }, []);

    // Keyboard navigation for confirmation dialog: Esc to cancel, Enter to confirm
    useEffect(() => {
        if (!confirmationModal) return;
        const handleKey = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                handleCancelConfirmation();
            } else if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                handleConfirmAction();
            }
        };
        window.addEventListener("keydown", handleKey, true);
        return () => window.removeEventListener("keydown", handleKey, true);
    }, [confirmationModal, handleCancelConfirmation, handleConfirmAction]);

    useEffect(() => {
        preferencesRef.current = preferences;
    }, [preferences]);

    // Handle browser autoplay policy gracefully
    useEffect(() => {
        const unlockAudio = () => {
            if (alarmAudioCtxRef.current && alarmAudioCtxRef.current.state === "suspended") {
                alarmAudioCtxRef.current.resume().catch(() => { });
            }
        };
        window.addEventListener("click", unlockAudio);
        window.addEventListener("keydown", unlockAudio);
        return () => {
            window.removeEventListener("click", unlockAudio);
            window.removeEventListener("keydown", unlockAudio);
        };
    }, []);

    // Continuous alarm sound player (dual chime pulse)
    const playReminderAlarmSound = useCallback(() => {
        if (!preferencesRef.current?.sound_enabled) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            if (!alarmAudioCtxRef.current || alarmAudioCtxRef.current.state === "closed") {
                alarmAudioCtxRef.current = new AudioCtx();
            }
            const ctx = alarmAudioCtxRef.current;
            if (ctx.state === "suspended") {
                ctx.resume().catch(() => { });
            }

            const now = ctx.currentTime;
            // High-clarity dual chime alarm pattern
            const pulses = [
                { freq: 880, start: 0, dur: 0.16 },
                { freq: 1046.5, start: 0.20, dur: 0.26 },
            ];

            pulses.forEach(({ freq, start, dur }) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, now + start);
                osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + start + dur * 0.7);

                gain.gain.setValueAtTime(0.001, now + start);
                gain.gain.linearRampToValueAtTime(0.3, now + start + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now + start);
                osc.stop(now + start + dur);
            });
        } catch (err) {
            console.debug("Alarm audio error:", err);
        }
    }, []);

    const stopAlarmSoundLoop = useCallback(() => {
        if (alarmIntervalRef.current) {
            clearInterval(alarmIntervalRef.current);
            alarmIntervalRef.current = null;
        }
        if (alarmAudioCtxRef.current && alarmAudioCtxRef.current.state === "running") {
            try {
                alarmAudioCtxRef.current.suspend().catch(() => { });
            } catch (e) { }
        }
    }, []);

    const startAlarmSoundLoop = useCallback(() => {
        // Prevent overlapping loops
        if (alarmIntervalRef.current) return;

        // 1. Play first alarm sound immediately
        playReminderAlarmSound();

        // 2. Repeat continuously every 5 seconds until user clicks Done or Snooze
        alarmIntervalRef.current = setInterval(() => {
            playReminderAlarmSound();
        }, 5000);
    }, [playReminderAlarmSound]);

    // Load seen toast keys from sessionStorage so reloads/navigation don't repeat toasts
    useEffect(() => {
        try {
            const stored = sessionStorage.getItem("kylecrm_seen_toast_keys");
            if (stored) {
                const arr = JSON.parse(stored);
                if (Array.isArray(arr)) {
                    arr.forEach((k) => displayedToastKeysRef.current.add(k));
                }
            }
        } catch (e) { }
    }, []);

    const markToastKeySeen = (key) => {
        if (!key) return;
        displayedToastKeysRef.current.add(key);
        try {
            const arr = Array.from(displayedToastKeysRef.current).slice(-200);
            sessionStorage.setItem("kylecrm_seen_toast_keys", JSON.stringify(arr));
        } catch (e) { }
    };

    const getAuthToken = () => {
        return localStorage.getItem("token") || localStorage.getItem("access_token");
    };

    const getAuthHeader = () => {
        const token = getAuthToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    };

    // 1. Fetch user preferences
    const loadPreferences = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/universal-notifications/preferences`, {
                headers: getAuthHeader(),
            });
            if (res.data) {
                setPreferences(res.data);
            }
        } catch (e) { }
    }, []);

    // Listen for preference updates from center
    useEffect(() => {
        const handlePrefUpdate = (e) => {
            if (e.detail) {
                setPreferences((prev) => ({ ...prev, ...e.detail }));
            }
        };
        window.addEventListener("universal-notification-prefs-updated", handlePrefUpdate);
        return () => window.removeEventListener("universal-notification-prefs-updated", handlePrefUpdate);
    }, []);

    // 2. Add toast to display
    const addToast = useCallback(
        (item) => {
            if (!item) return;

            const isReminder = Boolean(item.is_reminder);

            // If it is a reminder, ONLY display notification popup if its scheduled or snoozed date and time have arrived!
            if (isReminder) {
                if (item.is_completed) return;
                const now = new Date();
                const dueAt = item.snooze_until ? new Date(item.snooze_until) : (item.reminder_at ? new Date(item.reminder_at) : null);
                if (!item.isDueNow && (!dueAt || dueAt > now)) {
                    return;
                }
            }

            const isAlertOrValidation = Boolean(
                item.is_alert ||
                item.type === "error" ||
                item.type === "warning" ||
                item.is_user_action ||
                !item.doctype
            );

            const toastId = item.id ? String(item.id) : null;
            const contentKey = (item.record_id && item.doctype)
                ? `${item.doctype}_${item.record_id}`
                : null;

            // Only deduplicate background SSE items, NEVER block user validation errors or due reminders!
            if (!isReminder && !isAlertOrValidation) {
                if (toastId && displayedToastKeysRef.current.has(toastId)) {
                    return;
                }
                if (contentKey && displayedToastKeysRef.current.has(contentKey)) {
                    return;
                }
                if (toastId) markToastKeySeen(toastId);
                if (contentKey) {
                    markToastKeySeen(contentKey);
                    setTimeout(() => {
                        displayedToastKeysRef.current.delete(contentKey);
                    }, 15000);
                }
            }

            const curPrefs = preferencesRef.current || {};

            let wasAdded = false;
            setToasts((prev) => {
                let nextList = prev;

                // If it's a reminder, keep it if already present so it stays solidly on screen without resetting or flickering
                if (isReminder) {
                    if (toastId && prev.some((t) => String(t.id) === String(toastId))) {
                        return prev;
                    }
                } else if (isAlertOrValidation) {
                    nextList = prev.filter((t) => t.description !== item.description);
                } else {
                    if (toastId && prev.some((t) => String(t.id) === toastId)) return prev;
                    if (contentKey && prev.some((t) => {
                        const tContentKey = (t.record_id && t.doctype) ? `${t.doctype}_${t.record_id}` : null;
                        return tContentKey === contentKey;
                    })) {
                        return prev;
                    }
                }

                wasAdded = true;
                const newId = item.id || `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
                if (timersRef.current[newId]) {
                    clearTimeout(timersRef.current[newId]);
                    delete timersRef.current[newId];
                }

                return [
                    ...nextList,
                    {
                        ...item,
                        id: newId,
                        addedAt: Date.now(),
                        isPaused: false,
                        remainingDuration: (curPrefs.popup_duration || 6) * 1000,
                    },
                ];
            });

            // Sound notification:
            // Standard toasts use one-shot chime.
            // Reminders are handled by the continuous 5-second alarm sound loop!
            if (wasAdded && !isReminder) {
                if (curPrefs.sound_enabled) {
                    playNotificationChime(item.type || "info");
                }

                if (curPrefs.desktop_notifications_enabled && "Notification" in window && Notification.permission === "granted") {
                    try {
                        new Notification(item.title || "KyleCRM Alert", {
                            body: item.description || "New notification",
                            icon: "/favicon.ico",
                        });
                    } catch (err) { }
                }
            } else if (wasAdded && isReminder) {
                if (curPrefs.desktop_notifications_enabled && "Notification" in window && Notification.permission === "granted") {
                    try {
                        new Notification(item.title || "Reminder Alarm", {
                            body: item.description || "Reminder Alarm Due Now",
                            icon: "/favicon.ico",
                        });
                    } catch (err) { }
                }
            }
        },
        []
    );

    // 1. Dynamic DocType Discovery from CRM metadata & backend
    const fetchRegisteredDocTypes = useCallback(async () => {
        // A. Sync from localStorage alias map
        try {
            const storedAliases = localStorage.getItem("doctypeAliases");
            if (storedAliases) {
                const parsed = JSON.parse(storedAliases);
                Object.keys(parsed).forEach((k) => registeredDocTypesRef.current.add(k));
                Object.values(parsed).forEach((v) => registeredDocTypesRef.current.add(v));
            }
        } catch (e) { }

        // B. Sync from cached sessionStorage
        try {
            const stored = sessionStorage.getItem("kylecrm_dynamic_doctypes");
            if (stored) {
                const arr = JSON.parse(stored);
                if (Array.isArray(arr)) arr.forEach((d) => registeredDocTypesRef.current.add(d));
            }
        } catch (e) { }

        // C. Fetch dynamic DocTypes from the system endpoint
        try {
            const token = getAuthToken();
            const res = await axios.get(`${API_BASE_URL}/system/doctypes`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            if (res.data) {
                if (Array.isArray(res.data.doctypes)) {
                    res.data.doctypes.forEach((dt) => registeredDocTypesRef.current.add(dt));
                    try {
                        sessionStorage.setItem("kylecrm_dynamic_doctypes", JSON.stringify(res.data.doctypes));
                    } catch (e) { }
                }
                if (res.data.aliases && typeof res.data.aliases === "object") {
                    Object.keys(res.data.aliases).forEach((k) => registeredDocTypesRef.current.add(k));
                    Object.values(res.data.aliases).forEach((v) => registeredDocTypesRef.current.add(v));
                }
            }
        } catch (err) { }
    }, []);

    useEffect(() => {
        fetchRegisteredDocTypes();
        const handleStorage = (e) => {
            if (e.key === "doctypeAliases" || e.key === "token" || e.key === "access_token") {
                fetchRegisteredDocTypes();
            }
        };
        window.addEventListener("storage", handleStorage);
        window.addEventListener("crm-doctypes-updated", fetchRegisteredDocTypes);
        return () => {
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener("crm-doctypes-updated", fetchRegisteredDocTypes);
        };
    }, [fetchRegisteredDocTypes]);

    // 2. Fully Dynamic DocType Detection Mechanism (Zero Hardcoding)
    const detectDocType = useCallback((explicitDocType, text, routePath) => {
        // 1. High Priority: Explicit DocType passed from source action context
        if (explicitDocType && typeof explicitDocType === "string" && explicitDocType.trim()) {
            return explicitDocType.trim();
        }

        // Contextual check: window.__currentCrmDocType or active DOM element [data-doctype]
        try {
            if (window.__currentCrmDocType && typeof window.__currentCrmDocType === "string" && window.__currentCrmDocType.trim()) {
                return window.__currentCrmDocType.trim();
            }
            if (typeof document !== "undefined") {
                const activeEl = document.activeElement;
                const domDoc = activeEl?.closest?.("[data-doctype]")?.getAttribute("data-doctype") ||
                    document.querySelector("[data-doctype]")?.getAttribute("data-doctype");
                if (domDoc && domDoc.trim()) return domDoc.trim();
            }
        } catch (e) { }

        // Gather all dynamically registered DocTypes from memory cache and storage
        const registered = new Set(registeredDocTypesRef.current);
        try {
            const storedAliases = localStorage.getItem("doctypeAliases");
            if (storedAliases) {
                const parsed = JSON.parse(storedAliases);
                Object.keys(parsed).forEach((k) => registered.add(k));
                Object.values(parsed).forEach((v) => registered.add(v));
            }
        } catch (e) { }
        try {
            const storedDocs = sessionStorage.getItem("kylecrm_dynamic_doctypes");
            if (storedDocs) {
                const parsed = JSON.parse(storedDocs);
                if (Array.isArray(parsed)) parsed.forEach((d) => registered.add(d));
            }
        } catch (e) { }

        if (registered.size === 0) {
            return null;
        }

        // Sort candidate DocTypes by length DESCENDING (e.g. "Supplier Quotation" must match before "Quotation")
        const candidates = Array.from(registered)
            .filter((d) => Boolean(d && typeof d === "string" && d.trim()))
            .sort((a, b) => b.length - a.length);

        // 2. Fallback: Match against Alert Text
        const strMsg = (text || "").trim();
        if (strMsg) {
            for (const dt of candidates) {
                const escaped = dt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                // Use word boundary to match clean words / phrases
                const regex = new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, "i");
                if (regex.test(strMsg)) {
                    return dt;
                }
            }
        }

        // 3. Fallback: Match against Current Route Path
        const path = routePath || (typeof window !== "undefined" ? window.location.pathname : "");
        if (path) {
            const segments = path.split("/").filter(Boolean);
            for (const rawSegment of segments) {
                // Strip common CRUD action prefixes and UI suffixes from segment
                // e.g. "supplier-list" -> "supplier", "create-contact" -> "contact"
                const cleaned = rawSegment
                    .toLowerCase()
                    .replace(/^(create|new|edit|view|list|add)[-_]/, "")
                    .replace(/[-_](list|details|detail|form|table|directory|master|page|screen)$/, "");

                const candidateSegmentKeys = new Set();
                [rawSegment, cleaned].forEach((seg) => {
                    const norm = (seg || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                    if (norm && norm.length >= 3) {
                        candidateSegmentKeys.add(norm);
                        // Singularize
                        if (norm.endsWith("ies") && norm.length > 4) {
                            candidateSegmentKeys.add(norm.slice(0, -3) + "y");
                        } else if (norm.endsWith("ses") && norm.length > 4) {
                            candidateSegmentKeys.add(norm.slice(0, -2));
                        } else if (norm.endsWith("s") && !norm.endsWith("ss") && norm.length > 3) {
                            candidateSegmentKeys.add(norm.slice(0, -1));
                        }
                    }
                });

                for (const dt of candidates) {
                    const normDt = dt.toLowerCase().replace(/[^a-z0-9]/g, "");
                    if (candidateSegmentKeys.has(normDt)) {
                        return dt;
                    }
                }
            }
        }

        // 4. Reliable Guard: If cannot be identified reliably, keep it null
        return null;
    }, []);

    // Backward compatibility alias for any existing internal calls
    const detectDocTypeFromTextOrPath = useCallback((text, routePath) => {
        return detectDocType(null, text, routePath);
    }, [detectDocType]);

    // 3. Central standardization for all CRM alerts & popups
    useEffect(() => {
        // Save native alert once
        if (!window._nativeAlert) {
            window._nativeAlert = window.alert;
        }
        // Save native confirm once
        if (!window._nativeConfirm) {
            window._nativeConfirm = window.confirm;
        }

        // Standardize window.confirm globally across all CRM DocTypes
        window.confirm = (message, actionDocType) => {
            if (message === undefined || message === null) return false;
            const strMsg = typeof message === "object" ? (message.message || JSON.stringify(message)) : String(message);

            // 1. If already approved by user in the CRM confirmation popup, consume approval and execute!
            if (
                confirmedExecutionRef.current &&
                confirmedExecutionRef.current.confirmed &&
                (Date.now() - confirmedExecutionRef.current.timestamp < 10000)
            ) {
                confirmedExecutionRef.current = null;
                return true;
            }

            // 2. Prevent duplicate confirmation popups
            if (confirmationModalRef.current) {
                return false;
            }

            const lower = strMsg.toLowerCase();
            const isDestructive = Boolean(
                lower.includes("delete") ||
                lower.includes("remove") ||
                lower.includes("dissolve") ||
                lower.includes("logout") ||
                lower.includes("cancel") ||
                lower.includes("revert") ||
                lower.includes("permanently") ||
                lower.includes("destroy")
            );

            let title = "Confirmation Required";
            if (lower.includes("logout")) {
                title = "Confirm Logout";
            } else if (lower.includes("delete") || lower.includes("dissolve") || lower.includes("remove") || lower.includes("permanently")) {
                title = "Confirm Deletion";
            } else if (lower.includes("save") || lower.includes("changes")) {
                title = "Save Changes";
            } else if (lower.includes("submit")) {
                title = "Confirm Submission";
            } else if (lower.includes("amend")) {
                title = "Confirm Amendment";
            } else if (lower.includes("cancel")) {
                title = "Confirm Cancellation";
            }

            const detectedDocType = actionDocType || detectDocType(null, strMsg);
            const lastEl = lastInteractionRef.current?.element ||
                (document.activeElement && document.activeElement !== document.body ? document.activeElement : null);
            const lastTarget = lastInteractionRef.current?.target || lastEl;
            const reactHandler = getReactClickHandler(lastEl) || getReactClickHandler(lastTarget);

            const modalData = {
                id: `confirm-${Date.now()}`,
                message: strMsg,
                title: title,
                doctype: detectedDocType,
                isDestructive: isDestructive,
            };

            currentConfirmPromiseRef.current = {
                message: strMsg,
                element: lastEl,
                target: lastTarget,
                reactHandler: reactHandler,
                resolve: null,
            };

            confirmationModalRef.current = modalData;
            setConfirmationModal(modalData);

            if (preferencesRef.current?.sound_enabled) {
                playNotificationChime(isDestructive ? "error" : "warning");
            }

            // Stop original synchronous execution until user confirms
            return false;
        };

        // Reusable Promise-based confirmation helper: const confirmed = await window.crmConfirm("Are you sure?");
        window.crmConfirm = (message, options = {}) => {
            return new Promise((resolve) => {
                const strMsg = typeof message === "object" ? (message.message || JSON.stringify(message)) : String(message);
                const lower = strMsg.toLowerCase();
                const isDestructive = options.isDestructive !== undefined ? options.isDestructive : Boolean(
                    lower.includes("delete") ||
                    lower.includes("remove") ||
                    lower.includes("dissolve") ||
                    lower.includes("logout") ||
                    lower.includes("cancel") ||
                    lower.includes("revert") ||
                    lower.includes("permanently")
                );

                currentConfirmPromiseRef.current = {
                    message: strMsg,
                    element: null,
                    reactHandler: null,
                    resolve: resolve,
                };

                setConfirmationModal({
                    id: `confirm-${Date.now()}`,
                    message: strMsg,
                    title: options.title || (isDestructive ? "Confirm Action" : "Confirmation Required"),
                    doctype: options.doctype || detectDocType(null, strMsg),
                    isDestructive: isDestructive,
                });

                if (preferencesRef.current?.sound_enabled) {
                    playNotificationChime(isDestructive ? "error" : "warning");
                }
            });
        };

        // Standardize window.alert globally across all modules
        window.alert = (message, actionDocType) => {
            if (message === undefined || message === null) return;
            let strMsg = "";
            let explicitDocType = actionDocType;

            if (typeof message === "object" && message !== null) {
                if (message.message || message.description) {
                    strMsg = String(message.message || message.description);
                    if (message.doctype) explicitDocType = message.doctype;
                } else {
                    strMsg = JSON.stringify(message);
                }
            } else {
                strMsg = String(message);
            }

            const lower = strMsg.toLowerCase();
            let alertType = "info";
            let title = "KyleCRM Alert";

            // 1. Errors & Failures (highest priority)
            if (
                lower.includes("error") ||
                lower.includes("failed") ||
                lower.includes("cannot") ||
                lower.includes("invalid") ||
                lower.includes("unable") ||
                lower.includes("danger") ||
                lower.includes("reject") ||
                lower.includes("not allowed")
            ) {
                alertType = "error";
                title = "Error";
            }
            // 2. Validation & Required Field messages (MUST precede success/saved checks!)
            else if (
                lower.includes("warning") ||
                lower.includes("required") ||
                lower.includes("please") ||
                lower.includes("fill") ||
                lower.includes("select") ||
                lower.includes("enter") ||
                lower.includes("specify") ||
                lower.includes("missing") ||
                lower.includes("attention") ||
                lower.includes("caution") ||
                lower.includes("no changes")
            ) {
                alertType = "warning";
                title = "Warning";
            }
            // 3. Deletion messages
            else if (
                lower.includes("delete") ||
                lower.includes("deleted") ||
                lower.includes("remove") ||
                lower.includes("removed")
            ) {
                alertType = "info";
                title = "Deleted";
            }
            // 4. Success & Saved messages
            else if (
                lower.includes("success") ||
                lower.includes("saved") ||
                lower.includes("created") ||
                lower.includes("submitted") ||
                lower.includes("updated") ||
                lower.includes("amended") ||
                lower.includes("approved")
            ) {
                alertType = "success";
                title = "Success";
            }

            const detectedDocType = detectDocType(explicitDocType, strMsg);
            const toastId = `alert-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
            localAlertToastIdsRef.current.add(toastId);

            addToast({
                id: toastId,
                title: title,
                description: strMsg,
                type: alertType,
                doctype: detectedDocType,
                is_alert: true,
                is_reminder: false,
                created_at: new Date().toISOString(),
            });
        };

        // Standardize custom event triggers: window.dispatchEvent(new CustomEvent("universal-toast-show", { detail: { title, message, type } }))
        const handleCustomToast = (e) => {
            if (e.detail) {
                const { title, message, description, type, priority, link, doctype, record_id } = e.detail;
                const msgText = description || message || "";
                const detectedDocType = detectDocType(doctype, msgText, link);
                const toastId = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
                localAlertToastIdsRef.current.add(toastId);

                addToast({
                    id: toastId,
                    title: title || (type === "success" ? "Success" : type === "error" ? "Error" : type === "warning" ? "Warning" : "KyleCRM Alert"),
                    description: msgText,
                    type: type || "info",
                    priority: priority || "medium",
                    link: link,
                    doctype: detectedDocType,
                    record_id: record_id,
                    is_alert: true,
                    is_reminder: false,
                    created_at: new Date().toISOString(),
                });
            }
        };
        window.addEventListener("universal-toast-show", handleCustomToast);
        window.addEventListener("crm-alert", handleCustomToast);

        // Global utility helpers accessible from any module or script
        window.showUniversalToast = (options = {}) => {
            const { title, message, description, type = "info", priority = "medium", link, doctype, record_id } = options;
            const msgText = description || message || "";
            const detectedDocType = detectDocType(doctype, msgText, link);
            const toastId = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
            localAlertToastIdsRef.current.add(toastId);

            addToast({
                id: toastId,
                title: title || (type === "success" ? "Success" : type === "error" ? "Error" : type === "warning" ? "Warning" : "KyleCRM Alert"),
                description: msgText,
                type: type,
                priority: priority,
                link: link,
                doctype: detectedDocType,
                record_id: record_id,
                is_alert: true,
                is_reminder: false,
                created_at: new Date().toISOString(),
            });
        };

        window.showCrmToast = (titleOrMsg, desc, type = "info", doctype = null) => {
            let t = "KyleCRM Alert";
            let d = "";
            let tp = type;
            if (desc === undefined) {
                d = titleOrMsg;
            } else {
                t = titleOrMsg;
                d = desc;
            }
            const detectedDocType = detectDocType(doctype, d);
            const toastId = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
            localAlertToastIdsRef.current.add(toastId);

            addToast({
                id: toastId,
                title: t,
                description: d,
                type: tp,
                doctype: detectedDocType,
                is_alert: true,
                created_at: new Date().toISOString(),
            });
        };

        const handleCustomConfirm = (e) => {
            if (e.detail?.message) {
                window.confirm(e.detail.message, e.detail.doctype);
            }
        };
        window.addEventListener("universal-toast-show", handleCustomToast);
        window.addEventListener("crm-alert", handleCustomToast);
        window.addEventListener("crm-confirm-request", handleCustomConfirm);

        return () => {
            window.removeEventListener("universal-toast-show", handleCustomToast);
            window.removeEventListener("crm-alert", handleCustomToast);
            window.removeEventListener("crm-confirm-request", handleCustomConfirm);
        };
    }, [addToast, detectDocType]);

    // 4. Remove single toast
    const removeToast = useCallback((id, isDrag = false) => {
        if (isDrag) {
            dragDismissedReminderIdsRef.current.add(String(id));
        }
        setToasts((prev) => {
            const next = prev.filter((t) => String(t.id) !== String(id));
            const stillHasReminders = next.some((t) => t.is_reminder && !t.is_completed);
            if (!stillHasReminders) {
                stopAlarmSoundLoop();
            }
            return next;
        });
        if (timersRef.current[id]) {
            clearTimeout(timersRef.current[id]);
            delete timersRef.current[id];
        }
    }, [stopAlarmSoundLoop]);

    // 5. Handle initial active popups on mount and reconnect (Only active due reminders)
    const checkActivePopups = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/universal-notifications/active-popups`, {
                headers: getAuthHeader(),
            });
            if (res.data && Array.isArray(res.data)) {
                res.data.forEach((item) => {
                    if (item && item.id && item.is_reminder && !item.is_completed) {
                        // If user explicitly swiped/dragged this reminder away, do not resurrect until snoozed or re-due
                        if (dragDismissedReminderIdsRef.current.has(String(item.id))) {
                            return;
                        }
                        // Always restore active due reminders as alarm popups
                        addToast({ ...item, isDueNow: true, is_reminder: true });
                    }
                });
            }
        } catch (e) { }
    }, [addToast]);

    // 5. Connect to Real-time SSE Stream & Periodic Check
    useEffect(() => {
        loadPreferences();
        checkActivePopups();

        // Fallback periodic check every 60s because real-time SSE stream handles live events
        const fallbackTimer = setInterval(() => {
            checkActivePopups();
        }, 60000);

        const token = getAuthToken();
        if (!token) {
            return () => clearInterval(fallbackTimer);
        }

        let es = null;
        let reconnectTimer = null;
        let isSubscribed = true;

        const setupSSE = () => {
            if (!isSubscribed) return;
            try {
                const streamUrl = `${API_BASE_URL}/universal-notifications/stream?token=${encodeURIComponent(token)}`;
                es = new EventSource(streamUrl);
                sseRef.current = es;

                es.addEventListener("new_notification", (e) => {
                    try {
                        const payload = JSON.parse(e.data);
                        if (payload && payload.data) {
                            // Silently refresh notification center/bell badge, NEVER pop up independent unsolicited toasts!
                            window.dispatchEvent(new CustomEvent("universal-notification-received", { detail: payload.data }));
                        }
                    } catch (err) { }
                });

                // Alarm-style reminder triggered when scheduled time arrives
                es.addEventListener("reminder_due", (e) => {
                    try {
                        const payload = JSON.parse(e.data);
                        if (payload && payload.data) {
                            if (payload.data.id) {
                                dragDismissedReminderIdsRef.current.delete(String(payload.data.id));
                            }
                            addToast({ ...payload.data, isDueNow: true });
                            window.dispatchEvent(new CustomEvent("universal-notification-received", { detail: payload.data }));
                        }
                    } catch (err) { }
                });

                // Scheduled reminder created/updated (silent, no immediate toast popup)
                es.addEventListener("reminder_scheduled", (e) => {
                    try {
                        const payload = JSON.parse(e.data);
                        if (payload && payload.data) {
                            window.dispatchEvent(new CustomEvent("universal-notification-received", { detail: payload.data }));
                        }
                    } catch (err) { }
                });

                // Remote action (e.g. completed or snoozed from another tab or Notification Center)
                es.addEventListener("reminder_action", (e) => {
                    try {
                        const payload = JSON.parse(e.data);
                        if (payload && payload.data) {
                            if (payload.data.is_completed || payload.data.snooze_until) {
                                removeToast(payload.data.id);
                            }
                            window.dispatchEvent(new CustomEvent("universal-notification-received", { detail: payload.data }));
                        }
                    } catch (err) { }
                });

                es.addEventListener("notification_status", (e) => {
                    try {
                        const payload = JSON.parse(e.data);
                        if (payload && payload.data && payload.data.status === "read") {
                            removeToast(payload.data.id);
                            window.dispatchEvent(new CustomEvent("universal-notification-received", { detail: payload.data }));
                        }
                    } catch (err) { }
                });

                es.onerror = () => {
                    if (es && es.readyState === EventSource.CLOSED && isSubscribed) {
                        try {
                            es.close();
                        } catch (_) { }
                        if (reconnectTimer) clearTimeout(reconnectTimer);
                        reconnectTimer = setTimeout(() => {
                            if (isSubscribed) setupSSE();
                        }, 5000);
                    }
                };
            } catch (err) {
                console.debug("SSE initialization error:", err);
            }
        };

        setupSSE();

        return () => {
            isSubscribed = false;
            clearInterval(fallbackTimer);
            if (reconnectTimer) clearTimeout(reconnectTimer);
            if (es) {
                es.close();
            }
        };
    }, [loadPreferences, checkActivePopups]);

    // Manage continuous 5-second Alarm Sound Loop while active due reminders exist
    useEffect(() => {
        const hasDueReminder = toasts.some((t) => t.is_reminder && !t.is_completed);

        if (hasDueReminder) {
            startAlarmSoundLoop();
        } else {
            stopAlarmSoundLoop();
        }

        return () => {
            stopAlarmSoundLoop();
        };
    }, [toasts, startAlarmSoundLoop, stopAlarmSoundLoop]);

    // 6. Handle Auto-Dismiss countdown timers (CRITICAL: NEVER auto-dismiss reminders!)
    useEffect(() => {
        if (!preferences.auto_dismiss) return;

        toasts.forEach((toast) => {
            // Reminders stay active permanently like an alarm clock until user clicks Accept, Snooze, or swipes away!
            if (toast.is_reminder) {
                if (timersRef.current[toast.id]) {
                    clearTimeout(timersRef.current[toast.id]);
                    delete timersRef.current[toast.id];
                }
                return;
            }
            if (toast.isPaused) return;
            if (!timersRef.current[toast.id]) {
                const duration = (preferences.popup_duration || 6) * 1000;
                timersRef.current[toast.id] = setTimeout(() => {
                    removeToast(toast.id);
                }, duration);
            }
        });

        return () => {
            // Don't clear on every render to keep active timers running
        };
    }, [toasts, preferences.auto_dismiss, preferences.popup_duration, removeToast]);

    // Pause / Resume timers on hover
    const handleMouseEnter = (id) => {
        if (timersRef.current[id]) {
            clearTimeout(timersRef.current[id]);
            delete timersRef.current[id];
        }
        setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, isPaused: true } : t)));
    };

    const handleMouseLeave = (id) => {
        setToasts((prev) => {
            const target = prev.find((t) => t.id === id);
            // Reminders MUST STAY on the screen permanently until Accept, Snooze, or Swipe-to-dismiss!
            if (target?.is_reminder) {
                return prev;
            }
            if (preferences.auto_dismiss) {
                timersRef.current[id] = setTimeout(() => {
                    removeToast(id);
                }, 3000); // give 3 more seconds after unhover
            }
            return prev.map((t) => (t.id === id ? { ...t, isPaused: false } : t));
        });
    };

    // Reminder Action from Toast: Accept (Mark as completed & close popup)
    const handleAccept = async (toast, e) => {
        e?.stopPropagation();
        // 1. Immediately remove toast and stop repeating alarm sound
        removeToast(toast.id);
        stopAlarmSoundLoop();

        // 2. Persist completion to backend
        try {
            await axios.post(
                `${API_BASE_URL}/universal-notifications/${toast.id}/reminder-action`,
                { action: "complete" },
                { headers: getAuthHeader() }
            );
            playNotificationChime("success");
            window.dispatchEvent(
                new CustomEvent("universal-notification-received", { detail: { id: toast.id, is_completed: true } })
            );
        } catch (err) {
            console.error("Error accepting reminder:", err);
        }
    };
    const handleDone = handleAccept;

    // Reminder Action from Toast: Snooze (Immediate sound stop & reschedule)
    const handleSnooze = async (toast, minutes, e) => {
        e?.stopPropagation();
        const snoozeMin = minutes || preferences.reminder_snooze_duration || 10;

        // 1. Immediately remove toast, stop repeating alarm sound, and clear suppression
        removeToast(toast.id);
        stopAlarmSoundLoop();
        if (toast.id) {
            dragDismissedReminderIdsRef.current.delete(String(toast.id));
        }

        // 2. Persist snooze to backend
        try {
            await axios.post(
                `${API_BASE_URL}/universal-notifications/${toast.id}/reminder-action`,
                { action: "snooze", snooze_minutes: snoozeMin },
                { headers: getAuthHeader() }
            );
            window.dispatchEvent(
                new CustomEvent("universal-notification-received", { detail: { id: toast.id, snooze_minutes: snoozeMin } })
            );
        } catch (err) {
            console.error("Error snoozing:", err);
        }
    };

    // Navigate on clicking toast
    const handleToastClick = async (toast) => {
        // If it's a reminder, do NOT remove from screen on click! It stays on screen until Accept, Snooze, or Drag dismiss!
        if (toast.is_reminder) {
            if (toast.link) {
                navigate(toast.link);
            } else if (toast.doctype && toast.record_id) {
                const slug = toast.doctype.toLowerCase().replace(/\s+/g, "-");
                navigate(`/${slug}/${toast.record_id}`);
            }
            return;
        }

        // Only mark persistent DB notifications as read in background
        if (!toast.is_alert && !String(toast.id).startsWith("alert-") && !String(toast.id).startsWith("toast-")) {
            try {
                await axios.post(`${API_BASE_URL}/universal-notifications/${toast.id}/read`, {}, {
                    headers: getAuthHeader(),
                });
            } catch (e) { }
        }

        removeToast(toast.id);

        if (toast.link) {
            navigate(toast.link);
        } else if (toast.doctype && toast.record_id) {
            const slug = toast.doctype.toLowerCase().replace(/\s+/g, "-");
            navigate(`/${slug}/${toast.record_id}`);
        }
    };


    // 6 Screen Positions CSS Styles
    const getPositionStyles = (pos) => {
        const base = {
            position: "fixed",
            zIndex: 9999999,
            display: "flex",
            gap: "10px",
            maxWidth: "400px",
            width: "calc(100vw - 32px)",
            pointerEvents: "none",
        };

        switch (pos) {
            case "top-left":
                return {
                    ...base,
                    top: "20px",
                    left: "20px",
                    alignItems: "flex-start",
                    flexDirection: "column",
                };
            case "top-center":
                return {
                    ...base,
                    top: "20px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    alignItems: "center",
                    flexDirection: "column",
                };
            case "bottom-left":
                return {
                    ...base,
                    bottom: "20px",
                    left: "20px",
                    alignItems: "flex-start",
                    flexDirection: "column-reverse",
                };
            case "bottom-center":
                return {
                    ...base,
                    bottom: "20px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    alignItems: "center",
                    flexDirection: "column-reverse",
                };
            case "bottom-right":
                return {
                    ...base,
                    bottom: "20px",
                    right: "20px",
                    alignItems: "flex-end",
                    flexDirection: "column-reverse",
                };
            case "top-right":
            default:
                return {
                    ...base,
                    top: "20px",
                    right: "20px",
                    alignItems: "flex-end",
                    flexDirection: "column",
                };
        }
    };

    const getAnimationName = (pos) => {
        switch (pos) {
            case "top-left":
                return "toastSlideInLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
            case "top-center":
                return "toastSlideInTop 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
            case "bottom-left":
                return "toastSlideInLeftBottom 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
            case "bottom-center":
                return "toastSlideInBottom 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
            case "bottom-right":
                return "toastSlideInRightBottom 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
            case "top-right":
            default:
                return "toastSlideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
        }
    };

    const posStyle = getPositionStyles(preferences.popup_position);

    // Type-specific colors
    const getTypeConfig = (type, isReminder) => {
        if (isReminder) {
            return {
                accent: "#f59e0b",
                bg: isDark ? "#1f2937" : "#ffffff",
                border: "#f59e0b",
                icon: <Clock size={18} className="text-amber-400" />,
                badgeText: "Reminder Alarm",
                badgeBg: isDark ? "rgba(245, 158, 11, 0.2)" : "#fef3c7",
                badgeColor: "#d97706",
            };
        }
        switch (type) {
            case "success":
                return {
                    accent: "#10b981",
                    bg: isDark ? "#1f2937" : "#ffffff",
                    border: "#10b981",
                    icon: <CheckCircle2 size={18} className="text-emerald-400" />,
                    badgeText: "Success",
                    badgeBg: isDark ? "rgba(16, 185, 129, 0.2)" : "#d1fae5",
                    badgeColor: "#059669",
                };
            case "warning":
                return {
                    accent: "#f59e0b",
                    bg: isDark ? "#1f2937" : "#ffffff",
                    border: "#f59e0b",
                    icon: <AlertTriangle size={18} className="text-amber-400" />,
                    badgeText: "Warning",
                    badgeBg: isDark ? "rgba(245, 158, 11, 0.2)" : "#fef3c7",
                    badgeColor: "#d97706",
                };
            case "error":
                return {
                    accent: "#ef4444",
                    bg: isDark ? "#1f2937" : "#ffffff",
                    border: "#ef4444",
                    icon: <AlertCircle size={18} className="text-rose-400" />,
                    badgeText: "Alert",
                    badgeBg: isDark ? "rgba(239, 68, 68, 0.2)" : "#fee2e2",
                    badgeColor: "#dc2626",
                };
            default:
                return {
                    accent: "#3b82f6",
                    bg: isDark ? "#1f2937" : "#ffffff",
                    border: "#3b82f6",
                    icon: <Info size={18} className="text-blue-400" />,
                    badgeText: "Notice",
                    badgeBg: isDark ? "rgba(59, 130, 246, 0.2)" : "#dbeafe",
                    badgeColor: "#2563eb",
                };
        }
    };

    if (toasts.length === 0 && !confirmationModal) return null;

    return ReactDOM.createPortal(
        <>
            {/* 1. Global Interactive CRM Confirmation Dialog */}
            {confirmationModal && (
                <>
                    <div
                        className="crm-confirmation-backdrop"
                        onClick={handleCancelConfirmation}
                        style={{
                            position: "fixed",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            zIndex: 9999998,
                            background: "rgba(0, 0, 0, 0.4)",
                            backdropFilter: "blur(2px)",
                            WebkitBackdropFilter: "blur(2px)",
                            animation: "fadeOverlayIn 0.2s ease-out",
                        }}
                    />

                    <div
                        className="crm-confirmation-dialog"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            ...getPositionStyles(preferences.popup_position),
                            position: "fixed",
                            zIndex: 9999999,
                            pointerEvents: "none",
                        }}
                    >
                        <div
                            onPointerDown={handleModalPointerDown}
                            onPointerMove={handleModalPointerMove}
                            onPointerUp={handleModalPointerUp}
                            onPointerCancel={handleModalPointerUp}
                            style={{
                                pointerEvents: "auto",
                                width: "100%",
                                maxWidth: "420px",
                                minWidth: "340px",
                                background: isDark ? "#1e293b" : "#ffffff",
                                border: `1.5px solid ${confirmationModal.isDestructive ? "#ef4444" : "#10b981"}`,
                                borderRadius: "12px",
                                boxShadow: isModalDragging
                                    ? isDark
                                        ? "0 24px 48px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255,255,255,0.15)"
                                        : "0 20px 40px rgba(0, 0, 0, 0.3)"
                                    : isDark
                                        ? confirmationModal.isDestructive
                                            ? "0 16px 36px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(239, 68, 68, 0.25)"
                                            : "0 16px 36px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(16, 185, 129, 0.25)"
                                        : confirmationModal.isDestructive
                                            ? "0 14px 30px rgba(0, 0, 0, 0.18), 0 0 0 1px rgba(239, 68, 68, 0.2)"
                                            : "0 14px 30px rgba(0, 0, 0, 0.18), 0 0 0 1px rgba(16, 185, 129, 0.2)",
                                padding: "16px 18px",
                                overflow: "hidden",
                                position: "relative",
                                cursor: isModalDragging ? "grabbing" : "grab",
                                userSelect: "none",
                                touchAction: "none",
                                transform: `translate3d(${modalOffset.x}px, ${modalOffset.y}px, 0)`,
                                transition: isModalDragging ? "none" : "box-shadow 0.2s ease",
                                animation: modalHasMoved.current || modalOffset.x !== 0 || modalOffset.y !== 0 ? "none" : getAnimationName(preferences.popup_position),
                                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                            }}
                        >
                            {/* Drag handle pill */}
                            <div
                                style={{
                                    position: "absolute",
                                    top: "5px",
                                    left: "50%",
                                    transform: "translateX(-50%)",
                                    width: "36px",
                                    height: "3.5px",
                                    borderRadius: "999px",
                                    background: isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.15)",
                                    pointerEvents: "none",
                                }}
                            />

                            {/* Top accent bar */}
                            <div
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    height: "3.5px",
                                    background: confirmationModal.isDestructive
                                        ? "linear-gradient(90deg, #ef4444, #f87171)"
                                        : "linear-gradient(90deg, #10b981, #34d399)",
                                }}
                            />

                            {/* Header: Icon, Title Badge, DocType, Close */}
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    marginBottom: "10px",
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    {confirmationModal.isDestructive ? (
                                        <AlertTriangle size={18} style={{ color: "#ef4444", flexShrink: 0 }} />
                                    ) : (
                                        <AlertCircle size={18} style={{ color: "#10b981", flexShrink: 0 }} />
                                    )}

                                    <span
                                        style={{
                                            fontSize: "11px",
                                            fontWeight: "700",
                                            background: isDark
                                                ? confirmationModal.isDestructive
                                                    ? "rgba(239, 68, 68, 0.2)"
                                                    : "rgba(16, 185, 129, 0.2)"
                                                : confirmationModal.isDestructive
                                                    ? "#fee2e2"
                                                    : "#d1fae5",
                                            color: confirmationModal.isDestructive ? "#dc2626" : "#059669",
                                            borderRadius: "4px",
                                            padding: "2px 7px",
                                            textTransform: "uppercase",
                                            letterSpacing: "0.3px",
                                        }}
                                    >
                                        {confirmationModal.title}
                                    </span>

                                    {confirmationModal.doctype && (
                                        <span
                                            style={{
                                                fontSize: "11px",
                                                fontWeight: "600",
                                                background: isDark ? "#374151" : "#f1f5f9",
                                                color: isDark ? "#d1d5db" : "#475569",
                                                padding: "2px 7px",
                                                borderRadius: "4px",
                                            }}
                                        >
                                            {confirmationModal.doctype}
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleCancelConfirmation}
                                    title="Cancel (Esc)"
                                    style={{
                                        background: "transparent",
                                        border: "none",
                                        color: isDark ? "#9ca3af" : "#64748b",
                                        cursor: "pointer",
                                        padding: "3px",
                                        borderRadius: "4px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        transition: "all 0.15s ease",
                                    }}
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Message Text (Full original message preserved, supporting multiline text) */}
                            <div
                                style={{
                                    fontSize: "13.5px",
                                    fontWeight: "500",
                                    color: isDark ? "#f3f4f6" : "#1e293b",
                                    lineHeight: "1.48",
                                    whiteSpace: "pre-line",
                                    margin: "8px 0 16px 0",
                                    wordBreak: "break-word",
                                }}
                            >
                                {confirmationModal.message}
                            </div>

                            {/* Action Buttons: Cancel & OK / Confirm */}
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "flex-end",
                                    gap: "9px",
                                    paddingTop: "12px",
                                    borderTop: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={handleCancelConfirmation}
                                    style={{
                                        background: isDark ? "#334155" : "#f1f5f9",
                                        color: isDark ? "#e2e8f0" : "#334155",
                                        border: `1px solid ${isDark ? "#475569" : "#cbd5e1"}`,
                                        borderRadius: "7px",
                                        padding: "6px 14px",
                                        fontSize: "12px",
                                        fontWeight: "600",
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "5px",
                                        transition: "all 0.15s ease",
                                    }}
                                >
                                    <X size={14} /> Cancel
                                </button>

                                <button
                                    type="button"
                                    autoFocus
                                    onClick={handleConfirmAction}
                                    style={{
                                        background: confirmationModal.isDestructive ? "#ef4444" : "#10b981",
                                        color: "#ffffff",
                                        border: "none",
                                        borderRadius: "7px",
                                        padding: "6px 16px",
                                        fontSize: "12px",
                                        fontWeight: "700",
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "5px",
                                        boxShadow: confirmationModal.isDestructive
                                            ? "0 2px 6px rgba(239, 68, 68, 0.4)"
                                            : "0 2px 6px rgba(16, 185, 129, 0.4)",
                                        transition: "all 0.15s ease",
                                    }}
                                >
                                    <Check size={14} /> {confirmationModal.isDestructive ? "Confirm" : "OK"}
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* 2. Standard and Reminder Toast Stack */}
            <div style={posStyle}>
                {toasts.map((toast) => {
                    const config = getTypeConfig(toast.type, toast.is_reminder);
                    const durationSec = preferences.popup_duration || 6;

                    return (
                        <DraggableToastItem
                            key={toast.id}
                            toast={toast}
                            config={config}
                            durationSec={durationSec}
                            preferences={preferences}
                            isDark={isDark}
                            onMouseEnter={handleMouseEnter}
                            onMouseLeave={handleMouseLeave}
                            onToastClick={handleToastClick}
                            onRemove={removeToast}
                            onAccept={handleAccept}
                            onDone={handleAccept}
                            onSnooze={handleSnooze}
                            getAnimationName={getAnimationName}
                        />
                    );
                })}

                <style>{`
        @keyframes alarmPulse {
          0% { opacity: 0.6; }
          50% { opacity: 1; filter: brightness(1.2); }
          100% { opacity: 0.6; }
        }
        @keyframes toastSlideInRight {
          from { opacity: 0; transform: translateX(24px) scale(0.96); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes toastSlideInLeft {
          from { opacity: 0; transform: translateX(-24px) scale(0.96); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes toastSlideInTop {
          from { opacity: 0; transform: translateY(-20px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes toastSlideInBottom {
          from { opacity: 0; transform: translateY(20px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes toastSlideInRightBottom {
          from { opacity: 0; transform: translate(24px, 16px) scale(0.96); }
          to { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes toastSlideInLeftBottom {
          from { opacity: 0; transform: translate(-24px, 16px) scale(0.96); }
          to { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes toastCountdown {
          from { width: 100%; }
          to { width: 0%; }
        }
        @keyframes fadeOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
            </div>
        </>,
        document.body
    );
};

export default UniversalNotificationToasts;
