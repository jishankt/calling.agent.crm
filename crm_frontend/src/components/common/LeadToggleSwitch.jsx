import React from "react";
import "./LeadToggleSwitch.css";

/**
 * Reusable green grip-thumb toggle switch matching the Lead / Email / Tax templates UI.
 */
export default function LeadToggleSwitch({
    checked = false,
    onChange,
    activeText = "Active",
    inactiveText = "Inactive",
    disabled = false,
    name,
    id,
}) {
    const isChecked = Boolean(checked);
    return (
        <div
            className="lead-switch-control-wrap"
            style={{ opacity: disabled ? 0.6 : 1, pointerEvents: disabled ? "none" : "auto" }}
        >
            <span
                className={`lead-switch-state-label ${isChecked ? "is-active" : ""}`}
                onClick={() => !disabled && !isChecked && onChange?.(true)}
            >
                {activeText}
            </span>
            <label className="lead-switch-btn" title={isChecked ? activeText : inactiveText}>
                <input
                    id={id || name}
                    type="checkbox"
                    className="lead-switch-input"
                    name={name}
                    checked={isChecked}
                    onChange={(e) => onChange?.(e.target.checked)}
                    disabled={disabled}
                />
                <span className="lead-switch-track">
                    <span className="lead-switch-icon lead-switch-icon-check" aria-hidden="true">
                        <svg
                            width="8"
                            height="8"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#FFFFFF"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                    </span>
                    <span className="lead-switch-icon lead-switch-icon-cross" aria-hidden="true">
                        <svg
                            width="8"
                            height="8"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#64748B"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </span>
                    <span className="lead-switch-thumb">
                        <span className="lead-switch-grip">
                            <span />
                            <span />
                            <span />
                        </span>
                    </span>
                </span>
            </label>
            <span
                className={`lead-switch-state-label ${!isChecked ? "is-active" : ""}`}
                onClick={() => !disabled && isChecked && onChange?.(false)}
            >
                {inactiveText}
            </span>
        </div>
    );
}
