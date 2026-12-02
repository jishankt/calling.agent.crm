import React, { useState } from "react";
import { Link as LinkIcon, ChevronDown, ChevronRight, Plus } from "lucide-react";

/**
 * Reusable collapsible Connections accordion matching the Lead detail page UI.
 * Each item in `connections`:
 * {
 *   key: string,
 *   label: string,
 *   count: number,
 *   unitSingular?: string,
 *   unitPlural?: string,
 *   color: string,        // e.g. "#2563eb"
 *   bgColor?: string,     // e.g. "rgba(37, 99, 235, 0.12)"
 *   icon: React.ReactNode,
 *   onClick?: () => void,
 *   onCreate?: () => void,
 *   createTitle?: string,
 *   viewTitle?: string,
 * }
 */
export default function ConnectionsSection({
    connections = [],
    defaultExpanded = false,
    title = "Connections",
    description,
    style = {},
}) {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);

    const summaryText =
        description ||
        (connections.length > 0
            ? `Linked ${connections
                  .map((c) => `${c.label.toLowerCase()} (${c.count ?? 0})`)
                  .join(", ")} records`
            : "Linked records");

    return (
        <div
            className={`clp-section-card ${!isExpanded ? "is-collapsed" : ""}`}
            style={{ marginTop: "4px", ...style }}
        >
            <div
                className="clp-section-header"
                onClick={() => setIsExpanded((prev) => !prev)}
                style={{ cursor: "pointer" }}
            >
                <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">
                        <LinkIcon size={13} />
                    </div>
                    <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title" style={{ fontSize: "14px" }}>
                            {title}
                        </h2>
                        <p className="clp-section-desc">{summaryText}</p>
                    </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    {isExpanded ? (
                        <ChevronDown size={18} color="var(--clp-text-secondary, #64748b)" />
                    ) : (
                        <ChevronRight size={18} color="var(--clp-text-secondary, #64748b)" />
                    )}
                </div>
            </div>

            {isExpanded && (
                <div className="clp-section-body" style={{ padding: "16px 20px" }}>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                            gap: "12px",
                        }}
                    >
                        {connections.map((conn) => {
                            const count = conn.count ?? 0;
                            const singular = conn.unitSingular || "record";
                            const plural = conn.unitPlural || "records";
                            const color = conn.color || "#2563eb";
                            const bgColor = conn.bgColor || "rgba(37, 99, 235, 0.12)";

                            return (
                                <div
                                    key={conn.key || conn.label}
                                    style={{
                                        background: "var(--clp-card-subtle, var(--lp-bg-card-secondary, #f8fafc))",
                                        border: "1px solid var(--clp-border, var(--lp-border, #e2e8f0))",
                                        borderRadius: "10px",
                                        padding: "12px 14px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        transition: "all 0.15s ease",
                                        boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px",
                                            cursor: conn.onClick ? "pointer" : "default",
                                            flex: 1,
                                            minWidth: 0,
                                        }}
                                        onClick={conn.onClick}
                                        title={conn.viewTitle || `View linked ${conn.label.toLowerCase()}`}
                                    >
                                        <div
                                            style={{
                                                width: "34px",
                                                height: "34px",
                                                borderRadius: "8px",
                                                background: bgColor,
                                                color: color,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {conn.icon}
                                        </div>
                                        <div style={{ minWidth: 0 }}>
                                            <div
                                                style={{
                                                    fontSize: "13px",
                                                    fontWeight: 600,
                                                    color: "var(--clp-text-primary, var(--lp-text-primary, #0f172a))",
                                                }}
                                            >
                                                {conn.label}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: "11px",
                                                    color: "var(--clp-text-muted, var(--lp-text-muted, #64748b))",
                                                    marginTop: "2px",
                                                }}
                                            >
                                                {count} {count === 1 ? singular : plural}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                        <span
                                            style={{
                                                fontSize: "11px",
                                                fontWeight: 700,
                                                color: "#ffffff",
                                                background: color,
                                                padding: "2px 8px",
                                                borderRadius: "10px",
                                                minWidth: "20px",
                                                textAlign: "center",
                                            }}
                                        >
                                            {count}
                                        </span>
                                        {conn.onCreate && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    conn.onCreate();
                                                }}
                                                style={{
                                                    background: "var(--clp-card-bg, var(--lp-btn-secondary-bg, #ffffff))",
                                                    border: "1px solid var(--clp-border, var(--lp-btn-secondary-border, #e2e8f0))",
                                                    borderRadius: "6px",
                                                    width: "28px",
                                                    height: "28px",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    cursor: "pointer",
                                                    color: "var(--clp-text-secondary, var(--lp-text-secondary, #475569))",
                                                    transition: "all 0.15s",
                                                }}
                                                title={conn.createTitle || `Create ${conn.label}`}
                                            >
                                                <Plus size={14} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
