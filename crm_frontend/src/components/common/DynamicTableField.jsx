import React, { useState, useEffect, useMemo, useRef } from "react";
import { Plus, Trash2, Download, Upload, Table as TableIcon, Layers } from "lucide-react";
import { API_BASE_URL } from "../../config";

const INTERNAL_AUDIT_COLUMNS = new Set([
  "id",
  "created_at",
  "updated_at",
  "created_by",
  "updated_by",
  "company_id",
  "parent",
  "parent_id",
  "parenttype",
  "parentfield",
  "idx",
  "row_order",
  "docstatus"
]);

const NUMERIC_TYPES = new Set(["Int", "Float", "Currency", "Percent"]);
const TOTAL_HINT_KEYWORDS = ["qty", "quantity", "amount", "total", "tax", "discount", "weight", "hours", "cost"];

function normalizeRows(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function parseCsvLine(line) {
  const result = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result.map((v) => v.trim());
}

function defaultCellValue(col) {
  if (col.default_value !== undefined && col.default_value !== null) {
    return col.default_value;
  }
  const ft = col.fieldtype || "Data";
  if (ft === "Check" || ft === "Checkbox") return false;
  if (NUMERIC_TYPES.has(ft)) return 0;
  return "";
}

/**
 * DynamicTableField
 *
 * Universal child-table / grid renderer for any DocType field with `fieldtype === "Table"`.
 * Dynamically resolves child DocType columns from `/api/customisation/resolve/{childDoctype}`
 * (or inline `field.columns` / `field.fields`) and provides Add Row, Add Multiple, Delete Row,
 * Download CSV, Upload CSV, and live numeric/currency Totals.
 */
export default function DynamicTableField({
  field,
  value,
  onChange,
  disabled = false,
  className = "",
  style = {},
  hideLabel = false
}) {
  const fn = field?.fieldname || "table_field";
  const label = field?.label || fn;
  const required = Boolean(field?.required || field?.reqd);
  const isReadOnly = disabled || Boolean(field?.read_only);

  const childDoctype = useMemo(() => {
    const raw = field?.options || field?.target_doctype || field?.child_doctype || "";
    const trimmed = String(raw).trim();
    if (trimmed && !trimmed.includes("\n")) return trimmed;
    return fn;
  }, [field, fn]);

  const inlineColumns = useMemo(() => {
    const list = Array.isArray(field?.columns)
      ? field.columns
      : Array.isArray(field?.fields)
        ? field.fields
        : null;
    return list && list.length > 0 ? list : null;
  }, [field]);

  const [resolvedColumns, setResolvedColumns] = useState(() => inlineColumns || []);
  const [loadingCols, setLoadingCols] = useState(!inlineColumns);
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [showAddMulti, setShowAddMulti] = useState(false);
  const [multiCount, setMultiCount] = useState(5);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (inlineColumns) {
      setResolvedColumns(inlineColumns);
      setLoadingCols(false);
      return;
    }

    let cancelled = false;
    const fetchChildSchema = async () => {
      setLoadingCols(true);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("access_token") || localStorage.getItem("token")
            : null;
        const res = await fetch(
          `${API_BASE_URL}/customisation/resolve/${encodeURIComponent(childDoctype)}`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          }
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        if (cancelled) return;

        // Collect fields in section order if sections exist, else flattened fields
        let rawFields = [];
        if (Array.isArray(data?.sections) && data.sections.length > 0) {
          data.sections.forEach((sec) => {
            if (sec && !sec.hidden && Array.isArray(sec.fields)) {
              rawFields.push(...sec.fields);
            }
          });
        }
        if (rawFields.length === 0 && Array.isArray(data?.fields)) {
          rawFields = data.fields;
        }

        const seen = new Set();
        const filtered = rawFields.filter((col) => {
          if (!col || !col.fieldname) return false;
          const colFn = String(col.fieldname).toLowerCase();
          if (seen.has(colFn)) return false;
          seen.add(colFn);
          if (col.hidden) return false;
          if (INTERNAL_AUDIT_COLUMNS.has(colFn)) return false;
          if (col.primary_key) return false;
          // Exclude parent back-reference foreign key columns (e.g. quotation_id, bom_id)
          if (colFn.endsWith("_id") && col.fieldtype === "Link" && !col.required) return false;
          return true;
        });

        setResolvedColumns(filtered);
      } catch {
        if (!cancelled) {
          setResolvedColumns([]);
        }
      } finally {
        if (!cancelled) setLoadingCols(false);
      }
    };

    if (childDoctype) {
      fetchChildSchema();
    } else {
      setLoadingCols(false);
    }
    return () => {
      cancelled = true;
    };
  }, [childDoctype, inlineColumns]);

  const rows = useMemo(() => normalizeRows(value), [value]);

  const visibleColumns = useMemo(() => {
    if (resolvedColumns.length > 0) return resolvedColumns;
    // Infer columns dynamically from existing row keys if schema is unavailable
    const inferredKeys = new Set();
    rows.forEach((r) => {
      if (r && typeof r === "object") {
        Object.keys(r).forEach((k) => {
          if (!INTERNAL_AUDIT_COLUMNS.has(k.toLowerCase())) {
            inferredKeys.add(k);
          }
        });
      }
    });
    if (inferredKeys.size > 0) {
      return Array.from(inferredKeys).map((k) => ({
        fieldname: k,
        label: k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        fieldtype: typeof rows[0]?.[k] === "number" ? "Float" : typeof rows[0]?.[k] === "boolean" ? "Check" : "Data"
      }));
    }
    return [
      { fieldname: "name", label: "Name", fieldtype: "Data" },
      { fieldname: "description", label: "Description", fieldtype: "Data" }
    ];
  }, [resolvedColumns, rows]);

  const createEmptyRow = () => {
    const row = {};
    visibleColumns.forEach((col) => {
      row[col.fieldname] = defaultCellValue(col);
    });
    return row;
  };

  const emitRows = (nextRows) => {
    if (typeof onChange === "function") {
      onChange(nextRows);
    }
  };

  const handleAddRow = () => {
    if (isReadOnly) return;
    emitRows([...rows, createEmptyRow()]);
  };

  const handleAddMultipleRows = () => {
    if (isReadOnly) return;
    const count = Math.max(1, Math.min(50, parseInt(multiCount, 10) || 1));
    const added = Array.from({ length: count }, () => createEmptyRow());
    emitRows([...rows, ...added]);
    setShowAddMulti(false);
  };

  const handleCellChange = (rowIdx, colFn, nextVal) => {
    if (isReadOnly) return;
    const updated = rows.map((r, idx) => (idx === rowIdx ? { ...(r || {}), [colFn]: nextVal } : r));
    emitRows(updated);
  };

  const handleDeleteRow = (rowIdx) => {
    if (isReadOnly) return;
    emitRows(rows.filter((_, idx) => idx !== rowIdx));
    setSelectedIndices((prev) => prev.filter((i) => i !== rowIdx).map((i) => (i > rowIdx ? i - 1 : i)));
  };

  const handleDeleteSelected = () => {
    if (isReadOnly || selectedIndices.length === 0) return;
    const selSet = new Set(selectedIndices);
    emitRows(rows.filter((_, idx) => !selSet.has(idx)));
    setSelectedIndices([]);
  };

  const toggleSelectAll = (checked) => {
    if (checked) {
      setSelectedIndices(rows.map((_, idx) => idx));
    } else {
      setSelectedIndices([]);
    }
  };

  const toggleSelectRow = (rowIdx, checked) => {
    setSelectedIndices((prev) =>
      checked ? (prev.includes(rowIdx) ? prev : [...prev, rowIdx]) : prev.filter((i) => i !== rowIdx)
    );
  };

  const handleDownloadCsv = () => {
    const headers = visibleColumns.map((c) => `"${String(c.label || c.fieldname).replace(/"/g, '""')}"`).join(",");
    const lines = rows.map((row) =>
      visibleColumns
        .map((col) => {
          const val = row?.[col.fieldname] ?? "";
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(",")
    );
    const csv = [headers, ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fn}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadCsv = (e) => {
    const file = e.target.files?.[0];
    if (!file || isReadOnly) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || "");
      const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
      if (lines.length < 2) return;
      const csvHeaders = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      const colByHeaderIdx = csvHeaders.map((h) =>
        visibleColumns.find(
          (c) =>
            String(c.fieldname).toLowerCase() === h ||
            String(c.label || "").toLowerCase() === h
        )
      );
      const imported = lines.slice(1).map((line) => {
        const vals = parseCsvLine(line);
        const newRow = createEmptyRow();
        vals.forEach((rawVal, idx) => {
          const col = colByHeaderIdx[idx];
          if (!col) return;
          if (col.fieldtype === "Check" || col.fieldtype === "Checkbox") {
            newRow[col.fieldname] = rawVal === "true" || rawVal === "1" || rawVal.toLowerCase() === "yes";
          } else if (NUMERIC_TYPES.has(col.fieldtype)) {
            const num = parseFloat(rawVal);
            newRow[col.fieldname] = Number.isNaN(num) ? 0 : num;
          } else {
            newRow[col.fieldname] = rawVal;
          }
        });
        return newRow;
      });
      if (imported.length > 0) {
        emitRows([...rows, ...imported]);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Compute automatic totals for numeric/currency total/qty columns
  const columnTotals = useMemo(() => {
    if (rows.length === 0) return [];
    return visibleColumns
      .filter((col) => {
        if (!NUMERIC_TYPES.has(col.fieldtype)) return false;
        const low = String(col.fieldname).toLowerCase();
        return col.fieldtype === "Currency" || TOTAL_HINT_KEYWORDS.some((kw) => low.includes(kw));
      })
      .map((col) => {
        const sum = rows.reduce((acc, r) => {
          const n = parseFloat(r?.[col.fieldname]);
          return acc + (Number.isNaN(n) ? 0 : n);
        }, 0);
        return {
          fieldname: col.fieldname,
          label: col.label || col.fieldname,
          sum: col.fieldtype === "Int" ? Math.round(sum) : Number(sum.toFixed(2))
        };
      });
  }, [rows, visibleColumns]);

  const renderCellInput = (col, row, rowIdx) => {
    const colFn = col.fieldname;
    const ft = col.fieldtype || "Data";
    const cellReadOnly = isReadOnly || Boolean(col.read_only);
    const val = row?.[colFn];

    const cellInputStyle = {
      width: "100%",
      minWidth: ft === "Check" || ft === "Checkbox" ? "auto" : "110px",
      padding: "5px 8px",
      fontSize: "12.5px",
      borderRadius: "6px",
      border: "1px solid var(--clp-border, #cbd5e1)",
      background: cellReadOnly ? "var(--clp-surface-muted, #f1f5f9)" : "var(--clp-input-bg, #ffffff)",
      color: "var(--clp-text-primary, #0f172a)",
      boxSizing: "border-box"
    };

    if (ft === "Check" || ft === "Checkbox") {
      const checked = val === true || val === "true" || val === 1 || val === "1";
      return (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <input
            type="checkbox"
            checked={checked}
            disabled={cellReadOnly}
            onChange={(e) => handleCellChange(rowIdx, colFn, e.target.checked)}
            style={{ width: 15, height: 15, accentColor: "#00A878", cursor: cellReadOnly ? "not-allowed" : "pointer" }}
          />
        </div>
      );
    }

    if (ft === "Select") {
      const opts = Array.isArray(col.options)
        ? col.options
        : typeof col.options === "string"
          ? col.options.split("\n").map((s) => s.trim()).filter(Boolean)
          : [];
      return (
        <select
          value={val ?? ""}
          disabled={cellReadOnly}
          onChange={(e) => handleCellChange(rowIdx, colFn, e.target.value)}
          style={cellInputStyle}
        >
          <option value="">Select...</option>
          {opts.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      );
    }

    if (ft === "Date") {
      return (
        <input
          type="date"
          value={val ?? ""}
          readOnly={cellReadOnly}
          disabled={cellReadOnly}
          onChange={(e) => handleCellChange(rowIdx, colFn, e.target.value)}
          style={cellInputStyle}
        />
      );
    }

    if (ft === "Datetime" || ft === "DateTime") {
      let dtVal = val ?? "";
      if (typeof dtVal === "string" && dtVal.includes(" ") && !dtVal.includes("T")) {
        dtVal = dtVal.replace(" ", "T").slice(0, 16);
      }
      return (
        <input
          type="datetime-local"
          value={dtVal}
          readOnly={cellReadOnly}
          disabled={cellReadOnly}
          onChange={(e) => handleCellChange(rowIdx, colFn, e.target.value)}
          style={cellInputStyle}
        />
      );
    }

    if (NUMERIC_TYPES.has(ft)) {
      return (
        <input
          type="number"
          step={ft === "Int" ? "1" : "any"}
          value={val ?? ""}
          readOnly={cellReadOnly}
          disabled={cellReadOnly}
          onChange={(e) => handleCellChange(rowIdx, colFn, e.target.value === "" ? "" : Number(e.target.value))}
          style={{ ...cellInputStyle, textAlign: "right" }}
        />
      );
    }

    if (ft === "Text" || ft === "Small Text" || ft === "Long Text") {
      return (
        <textarea
          rows={1}
          value={val ?? ""}
          readOnly={cellReadOnly}
          disabled={cellReadOnly}
          placeholder={col.placeholder || col.label || colFn}
          onChange={(e) => handleCellChange(rowIdx, colFn, e.target.value)}
          style={{ ...cellInputStyle, resize: "vertical", minHeight: "30px" }}
        />
      );
    }

    return (
      <input
        type="text"
        value={val ?? ""}
        readOnly={cellReadOnly}
        disabled={cellReadOnly}
        placeholder={col.placeholder || (ft === "Link" ? `${col.options || col.label || colFn}` : col.label || colFn)}
        onChange={(e) => handleCellChange(rowIdx, colFn, e.target.value)}
        style={cellInputStyle}
      />
    );
  };

  return (
    <div
      className={`clp-form-group dynamic-table-field ${className}`.trim()}
      style={{
        gridColumn: "1 / -1",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        ...style
      }}
      data-fieldname={fn}
      data-fieldtype="Table"
      data-options={field?.options || ""}
      data-required={required ? "true" : "false"}
      data-readonly={isReadOnly ? "true" : "false"}
    >
      {!hideLabel && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px", gap: "8px", flexWrap: "wrap" }}>
          <label className="clp-label" style={{ display: "inline-flex", alignItems: "center", gap: "6px", margin: 0 }}>
            <TableIcon size={14} style={{ opacity: 0.75 }} />
            <span>
              {label}
              {required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}
            </span>
          </label>
          <span style={{ fontSize: "11px", color: "var(--clp-text-muted, #64748b)", fontWeight: 600 }}>
            {rows.length} {rows.length === 1 ? "row" : "rows"}
          </span>
        </div>
      )}

      <div
        className="table-scroll-container"
        style={{
          width: "100%",
          overflowX: "auto",
          border: "1px solid var(--clp-border, #e2e8f0)",
          borderRadius: "8px",
          background: "var(--clp-card-bg, #ffffff)"
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px", minWidth: "560px" }}>
          <thead>
            <tr style={{ background: "var(--clp-surface-muted, #f8fafc)", borderBottom: "1px solid var(--clp-border, #e2e8f0)" }}>
              {!isReadOnly && (
                <th style={{ width: "36px", padding: "9px 8px", textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={rows.length > 0 && selectedIndices.length === rows.length}
                    onChange={(e) => toggleSelectAll(e.target.checked)}
                    style={{ width: 14, height: 14, accentColor: "#00A878", cursor: "pointer" }}
                  />
                </th>
              )}
              <th style={{ width: "44px", padding: "9px 8px", textAlign: "center", fontWeight: 600, color: "var(--clp-text-muted, #64748b)" }}>
                #
              </th>
              {visibleColumns.map((col) => (
                <th
                  key={col.fieldname}
                  style={{
                    padding: "9px 10px",
                    textAlign: NUMERIC_TYPES.has(col.fieldtype) ? "right" : "left",
                    fontWeight: 600,
                    color: "var(--clp-text-secondary, #334155)",
                    whiteSpace: "nowrap"
                  }}
                >
                  {col.label || col.fieldname}
                  {col.required && <span style={{ color: "#ef4444", marginLeft: "3px" }}>*</span>}
                </th>
              ))}
              {!isReadOnly && (
                <th style={{ width: "44px", padding: "9px 8px", textAlign: "center" }} />
              )}
            </tr>
          </thead>
          <tbody>
            {loadingCols ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + (isReadOnly ? 1 : 3)}
                  style={{ padding: "20px", textAlign: "center", color: "var(--clp-text-muted, #64748b)" }}
                >
                  Loading table columns...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + (isReadOnly ? 1 : 3)}
                  style={{ padding: "22px", textAlign: "center", color: "var(--clp-text-muted, #64748b)" }}
                >
                  No rows yet. Click &quot;Add Row&quot; below to add an entry.
                </td>
              </tr>
            ) : (
              rows.map((row, rowIdx) => (
                <tr
                  key={row?.id || `row_${rowIdx}`}
                  style={{ borderBottom: "1px solid var(--clp-border, #f1f5f9)" }}
                >
                  {!isReadOnly && (
                    <td style={{ padding: "6px 8px", textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={selectedIndices.includes(rowIdx)}
                        onChange={(e) => toggleSelectRow(rowIdx, e.target.checked)}
                        style={{ width: 14, height: 14, accentColor: "#00A878", cursor: "pointer" }}
                      />
                    </td>
                  )}
                  <td style={{ padding: "6px 8px", textAlign: "center", color: "var(--clp-text-muted, #64748b)", fontWeight: 600 }}>
                    {rowIdx + 1}
                  </td>
                  {visibleColumns.map((col) => (
                    <td key={col.fieldname} style={{ padding: "6px 8px", verticalAlign: "middle" }}>
                      {renderCellInput(col, row, rowIdx)}
                    </td>
                  ))}
                  {!isReadOnly && (
                    <td style={{ padding: "6px 8px", textAlign: "center" }}>
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(rowIdx)}
                        title="Delete Row"
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "#ef4444",
                          cursor: "pointer",
                          padding: "4px",
                          display: "inline-flex",
                          alignItems: "center"
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer: Actions + Totals */}
      <div
        style={{
          marginTop: "10px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "8px"
        }}
      >
        {!isReadOnly ? (
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", position: "relative" }}>
            <button
              type="button"
              className="pl-btn-secondary"
              onClick={handleAddRow}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                height: "30px",
                padding: "0 12px",
                fontSize: "12px",
                fontWeight: 600,
                borderRadius: "6px",
                border: "1px solid var(--clp-border, #cbd5e1)",
                background: "var(--clp-card-bg, #ffffff)",
                color: "var(--clp-text-primary, #1e293b)",
                cursor: "pointer"
              }}
            >
              <Plus size={13} /> Add Row
            </button>

            <button
              type="button"
              className="pl-btn-secondary"
              onClick={() => setShowAddMulti((p) => !p)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                height: "30px",
                padding: "0 12px",
                fontSize: "12px",
                fontWeight: 600,
                borderRadius: "6px",
                border: "1px solid var(--clp-border, #cbd5e1)",
                background: "var(--clp-card-bg, #ffffff)",
                color: "var(--clp-text-primary, #1e293b)",
                cursor: "pointer"
              }}
            >
              <Layers size={13} /> Add Multiple
            </button>

            {showAddMulti && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "3px 8px",
                  borderRadius: "6px",
                  border: "1px solid var(--clp-border, #cbd5e1)",
                  background: "var(--clp-surface-muted, #f8fafc)"
                }}
              >
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={multiCount}
                  onChange={(e) => setMultiCount(e.target.value)}
                  style={{
                    width: "52px",
                    height: "24px",
                    padding: "0 6px",
                    fontSize: "12px",
                    borderRadius: "4px",
                    border: "1px solid var(--clp-border, #cbd5e1)"
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddMultipleRows}
                  style={{
                    height: "24px",
                    padding: "0 10px",
                    fontSize: "11.5px",
                    fontWeight: 600,
                    borderRadius: "4px",
                    border: "none",
                    background: "#099268",
                    color: "#ffffff",
                    cursor: "pointer"
                  }}
                >
                  Add
                </button>
              </div>
            )}

            {selectedIndices.length > 0 && (
              <button
                type="button"
                onClick={handleDeleteSelected}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  height: "30px",
                  padding: "0 12px",
                  fontSize: "12px",
                  fontWeight: 600,
                  borderRadius: "6px",
                  border: "1px solid rgba(239, 68, 68, 0.4)",
                  background: "transparent",
                  color: "#ef4444",
                  cursor: "pointer"
                }}
              >
                <Trash2 size={13} /> Delete Selected ({selectedIndices.length})
              </button>
            )}
          </div>
        ) : (
          <div />
        )}

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {columnTotals.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "12px", fontWeight: 600, color: "var(--clp-text-secondary, #334155)" }}>
              {columnTotals.map((t) => (
                <span key={t.fieldname}>
                  Total {t.label}: <strong>{t.sum.toLocaleString()}</strong>
                </span>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleDownloadCsv}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              height: "30px",
              padding: "0 10px",
              fontSize: "12px",
              fontWeight: 600,
              borderRadius: "6px",
              border: "1px solid var(--clp-border, #cbd5e1)",
              background: "var(--clp-card-bg, #ffffff)",
              color: "var(--clp-text-primary, #1e293b)",
              cursor: "pointer"
            }}
          >
            <Download size={13} /> Download
          </button>

          {!isReadOnly && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                style={{ display: "none" }}
                onChange={handleUploadCsv}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  height: "30px",
                  padding: "0 10px",
                  fontSize: "12px",
                  fontWeight: 600,
                  borderRadius: "6px",
                  border: "1px solid var(--clp-border, #cbd5e1)",
                  background: "var(--clp-card-bg, #ffffff)",
                  color: "var(--clp-text-primary, #1e293b)",
                  cursor: "pointer"
                }}
              >
                <Upload size={13} /> Upload
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
