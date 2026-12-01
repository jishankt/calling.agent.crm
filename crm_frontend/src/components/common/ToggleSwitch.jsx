import React from "react";

/**
 * Reusable pill toggle switch matching the .clp-toggle-switch theme style.
 */
const ToggleSwitch = ({
    id,
    name,
    checked = false,
    onChange,
    disabled = false,
    label,
    labelStyle = {},
    labelClassName = "clp-label",
    style = {},
    className = "",
}) => {
    return (
        <label
            htmlFor={id}
            className={`clp-toggle-switch ${className}`.trim()}
            style={{
                margin: 0,
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.6 : 1,
                ...style,
            }}
        >
            <input
                type="checkbox"
                id={id}
                name={name}
                checked={!!checked}
                onChange={onChange}
                disabled={disabled}
                style={{
                    position: "absolute",
                    opacity: 0,
                    width: 0,
                    height: 0,
                    pointerEvents: "none",
                }}
            />
            <span className={`clp-switch-track ${checked ? "is-on" : "is-off"}`}>
                <span className="clp-switch-icon clp-switch-icon-check" aria-hidden="true">
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                </span>
                <span className="clp-switch-icon clp-switch-icon-cross" aria-hidden="true">
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </span>
                <span className="clp-switch-thumb">
                    <span className="clp-switch-grip">
                        <span />
                        <span />
                        <span />
                    </span>
                </span>
            </span>
            {label && (
                <span
                    className={labelClassName}
                    style={{
                        margin: 0,
                        cursor: disabled ? "not-allowed" : "pointer",
                        ...labelStyle,
                    }}
                >
                    {label}
                </span>
            )}
        </label>
    );
};

export default ToggleSwitch;
