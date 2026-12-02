import React from "react";
import { PAGE_SIZE_OPTIONS } from "../../hooks/useGlobalPageSize";

const selectorCss = `
  .global-page-size-selector {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    color: #94a3b8;
  }
  .global-page-size-select {
    padding: 4px 8px;
    border-radius: 6px;
    border: 1px solid #263044;
    background: #131827;
    color: #e2e8f0;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    outline: none;
    transition: all 0.2s;
  }
  .global-page-size-select:hover {
    background: #1e293b;
    color: #ffffff;
  }
  html[data-theme="light"] .global-page-size-selector,
  [data-theme="light"] .global-page-size-selector {
    color: #64748b;
  }
  html[data-theme="light"] .global-page-size-select,
  [data-theme="light"] .global-page-size-select {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    color: #475569;
  }
  html[data-theme="light"] .global-page-size-select:hover,
  [data-theme="light"] .global-page-size-select:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
`;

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
    <>
      <style dangerouslySetInnerHTML={{ __html: selectorCss }} />
      <div className="global-page-size-selector">
        <span>Rows per page:</span>
        <select
          aria-label="Records per page"
          className="global-page-size-select"
          value={value}
          onChange={handleChange}
        >
          {PAGE_SIZE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
