import React from "react";
import { PAGE_SIZE_OPTIONS } from "../../hooks/useGlobalPageSize";

export default function PageSizeSelector({ value, onChange, onPageReset }) {
  const handleChange = (e) => {
    const next = Number(e.target.value);
    if (onChange) {
      onChange(next);
    }
    if (onPageReset) {
      onPageReset();
    }
  };

  return (
    <div
      className="global-page-size-selector"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "12px",
        color: "#64748b",
      }}
    >
      <span>Rows per page:</span>
      <select
        aria-label="Records per page"
        value={value}
        onChange={handleChange}
        style={{
          height: "28px",
          padding: "0 8px",
          borderRadius: "6px",
          border: "1px solid #cbd5e1",
          backgroundColor: "#ffffff",
          color: "#1e293b",
          fontSize: "12px",
          fontWeight: 500,
          cursor: "pointer",
          outline: "none",
        }}
      >
        {PAGE_SIZE_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
