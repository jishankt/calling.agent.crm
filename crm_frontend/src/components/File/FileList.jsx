import "../../styles/clp-theme.css";
import React, { useState, useEffect } from "react";
import { RefreshCw, Search, Trash2, Copy, Check, FileImage } from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";

export default function FileList() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [doctypeFilter, setDoctypeFilter] = useState("All");
  const [copiedId, setCopiedId] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  const formatDateDDMMYY = (val) => {
    if (!val) return "—";
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return "—";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yy = String(d.getFullYear()).slice(-2);
    return `${dd}/${mm}/${yy}`;
  };

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/files`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setFiles(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch files:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete file "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/files/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        setFiles((prev) => prev.filter((f) => f.id !== id));
      } else {
        alert("Failed to delete file");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting file");
    }
  };

  const handleCopy = (id, url) => {
    navigator.clipboard?.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const formatSize = (bytes) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const doctypes = ["All", ...Array.from(new Set(files.map((f) => f.attached_to_doctype).filter(Boolean)))];

  const filtered = files.filter((f) => {
    const matchesDoctype = doctypeFilter === "All" || f.attached_to_doctype === doctypeFilter;
    const matchesSearch =
      !search ||
      (f.file_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (f.attached_to_doctype || "").toLowerCase().includes(search.toLowerCase()) ||
      (f.file_url || "").toLowerCase().includes(search.toLowerCase());
    return matchesDoctype && matchesSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <style>{`
        .fl-container {
          min-height: calc(100vh - 56px);
          background: var(--clp-bg, #f8fafc);
          padding: 20px 24px;
          font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .fl-action-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
          gap: 12px;
        }
        .fl-title {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.02em;
        }
        .fl-subtitle {
          font-size: 12.5px;
          color: #64748b;
          font-weight: 500;
        }
        .fl-icon-btn {
          height: 34px;
          width: 34px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #475569;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .fl-icon-btn:hover {
          background: #f1f5f9;
          color: #0f172a;
        }
        .fl-filter-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 12px 16px;
          margin-bottom: 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
        }
        .fl-search-box {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 300px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 7px 12px;
          background: #f8fafc;
        }
        .fl-search-box input {
          border: none;
          outline: none;
          background: transparent;
          width: 100%;
          font-size: 13px;
          color: #0f172a;
        }
        .fl-table-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        }
        .fl-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .fl-table thead tr {
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        .fl-table th {
          padding: 12px 16px;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .fl-table tbody tr {
          border-bottom: 1px solid #f1f5f9;
          transition: background 0.15s ease;
        }
        .fl-table tbody tr:hover {
          background: #f8fafc;
        }
        .fl-table td {
          padding: 12px 16px;
          vertical-align: middle;
        }
        .fl-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: #ffffff;
          border-top: 1px solid #e2e8f0;
          font-size: 12.5px;
          color: #64748b;
        }
      `}</style>

      <div className="fl-container">
        <div className="fl-action-bar">
          <div>
            <h1 className="fl-title">Files</h1>
            <span className="fl-subtitle">Manage and inspect uploaded images &amp; attachments across doctypes</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button type="button" className="fl-icon-btn" onClick={fetchFiles} title="Refresh">
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        <div className="fl-filter-card">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <div className="fl-search-box">
              <Search size={14} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search file name, URL, or doctype..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <select
              value={doctypeFilter}
              onChange={(e) => {
                setDoctypeFilter(e.target.value);
                setPage(1);
              }}
              style={{
                height: "34px",
                padding: "0 10px",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                background: "#ffffff",
                fontSize: "12.5px",
                fontWeight: 500,
                color: "#334155",
                cursor: "pointer",
              }}
            >
              {doctypes.map((dt) => (
                <option key={dt} value={dt}>
                  {dt === "All" ? "All Doctypes" : dt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="fl-table-card">
          <table className="fl-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Preview</th>
                <th>File Name</th>
                <th>File URL</th>
                <th>Attached To</th>
                <th>Size</th>
                <th>Created</th>
                <th style={{ textAlign: "center" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ padding: "36px", textAlign: "center", color: "#64748b" }}>
                    Loading files...
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: "36px", textAlign: "center", color: "#64748b" }}>
                    No files found.
                  </td>
                </tr>
              ) : (
                paged.map((f) => {
                  const previewSrc = f.file_url?.startsWith("/uploads/") ? `/api${f.file_url}` : f.file_url;
                  return (
                    <tr
                      key={f.id}
                      onClick={() => setPreviewFile({ ...f, previewSrc })}
                      style={{ cursor: "pointer" }}
                    >
                      <td>
                        <span style={{
                          display: "inline-block",
                          padding: "3px 10px",
                          borderRadius: "6px",
                          background: "#f1f5f9",
                          color: "#2563eb",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}>
                          {f.id}
                        </span>
                      </td>
                      <td>
                        {f.mime_type?.startsWith("image/") ? (
                          <div style={{
                            width: "76px",
                            height: "36px",
                            borderRadius: "6px",
                            border: "1px solid #e2e8f0",
                            background: "#f8fafc",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "4px",
                            overflow: "hidden",
                          }}>
                            <img
                              src={previewSrc}
                              alt={f.file_name}
                              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                            />
                          </div>
                        ) : (
                          <FileImage size={20} color="#64748b" />
                        )}
                      </td>
                      <td style={{ fontWeight: 600, color: "#0f172a" }}>{f.file_name}</td>
                      <td style={{ fontFamily: "monospace", fontSize: "12px", color: "#2563eb" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }} onClick={(e) => e.stopPropagation()}>
                          <a href={previewSrc} target="_blank" rel="noreferrer" style={{ color: "#2563eb", textDecoration: "none" }}>
                            {f.file_url}
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(f.id, f.file_url)}
                            style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b", padding: "2px" }}
                            title="Copy URL"
                          >
                            {copiedId === f.id ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                          </button>
                        </div>
                      </td>
                      <td>
                        {f.attached_to_doctype ? (
                          <span style={{
                            display: "inline-block",
                            padding: "3px 10px",
                            borderRadius: "6px",
                            background: "#eff6ff",
                            color: "#2563eb",
                            fontSize: "12px",
                            fontWeight: 600,
                          }}>
                            {f.attached_to_doctype}
                          </span>
                        ) : "—"}
                      </td>
                      <td style={{ color: "#64748b" }}>{formatSize(f.file_size)}</td>
                      <td style={{ color: "#64748b" }}>
                        {formatDateDDMMYY(f.created_at)}
                      </td>
                      <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                        <PermissionGuard doctype="File" action="delete">
                          <button
                            type="button"
                            onClick={() => handleDelete(f.id, f.file_name)}
                            style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444", padding: "4px" }}
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </PermissionGuard>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div className="fl-footer">
            <span>
              Showing {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                style={{ padding: "3px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", fontSize: "12px" }}
              >
                {[15, 25, 50, 100].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                style={{ padding: "4px 10px", borderRadius: "6px", border: "1px solid #e2e8f0", background: "#fff", cursor: page <= 1 ? "not-allowed" : "pointer", opacity: page <= 1 ? 0.5 : 1 }}
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                style={{ padding: "4px 10px", borderRadius: "6px", border: "1px solid #e2e8f0", background: "#fff", cursor: page >= totalPages ? "not-allowed" : "pointer", opacity: page >= totalPages ? 0.5 : 1 }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {previewFile && (
        <div
          onClick={() => setPreviewFile(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              maxWidth: "720px",
              width: "100%",
              padding: "16px 20px",
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a" }}>{previewFile.file_name}</div>
                <div style={{ fontSize: "12px", color: "#64748b", fontFamily: "monospace" }}>{previewFile.file_url}</div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                style={{
                  border: "1px solid #e2e8f0",
                  background: "#f8fafc",
                  borderRadius: "6px",
                  padding: "4px 10px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  color: "#334155",
                }}
              >
                Close
              </button>
            </div>
            <div style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              maxHeight: "70vh",
              overflow: "auto",
            }}>
              <img
                src={previewFile.previewSrc}
                alt={previewFile.file_name}
                style={{ maxWidth: "100%", maxHeight: "65vh", objectFit: "contain" }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
