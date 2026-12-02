import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Edit, Trash2, Star, CheckCircle2, XCircle, Eye, Loader2 } from "lucide-react";
import {
  fetchLetterHeads,
  fetchCompanies,
  deleteLetterHead,
  setDefaultLetterHead,
  updateLetterHead,
} from "../../services/letterHeadService";
import LetterHeadPreview from "./LetterHeadPreview";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

export default function LetterHeadList() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [letterHeads, setLetterHeads] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | enabled | disabled
  const [previewItem, setPreviewItem] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [lhData, compData] = await Promise.all([fetchLetterHeads(), fetchCompanies()]);
      setLetterHeads(Array.isArray(lhData) ? lhData : []);
      setCompanies(Array.isArray(compData) ? compData : []);
    } catch (err) {
      setError(err.message || "Failed to load Letter Heads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const companyMap = useMemo(() => {
    const m = {};
    companies.forEach((c) => {
      m[c.id] = c.company_name || c.name || c.id;
    });
    return m;
  }, [companies]);

  const filtered = useMemo(() => {
    return letterHeads.filter((lh) => {
      const matchesSearch = (lh.letter_head_name || "").toLowerCase().includes(search.toLowerCase());
      const matchesCompany = !companyFilter || lh.company_id === companyFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "enabled" && !lh.is_disabled) ||
        (statusFilter === "disabled" && lh.is_disabled);
      return matchesSearch && matchesCompany && matchesStatus;
    });
  }, [letterHeads, search, companyFilter, statusFilter]);

  const handleSetDefault = async (lh) => {
    try {
      await setDefaultLetterHead(lh.id);
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to set default Letter Head");
    }
  };

  const handleToggleDisable = async (lh) => {
    try {
      await updateLetterHead(lh.id, {
        ...lh,
        is_disabled: !lh.is_disabled,
        is_default: !lh.is_disabled ? false : lh.is_default,
      });
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to update status");
    }
  };

  const handleDelete = async (lh) => {
    if (!window.confirm(`Are you sure you want to delete "${lh.letter_head_name}"?`)) return;
    try {
      await deleteLetterHead(lh.id);
      setLetterHeads((prev) => prev.filter((item) => item.id !== lh.id));
    } catch (err) {
      alert(err.message || "Failed to delete Letter Head");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", gap: "10px", color: "#64748b", fontFamily: "Inter, sans-serif" }}>
        <Loader2 className="animate-spin" size={20} color="#2563eb" />
        <span>Loading Letter Heads...</span>
      </div>
    );
  }

  return (
    <div style={{ padding: "24px 28px", width: "100%", boxSizing: "border-box", background: "#f8fafc", minHeight: "100vh", fontFamily: "Inter, sans-serif" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "20px", gap: "16px" }}>
        <div>
          <h1 style={{ fontFamily: "Sora, sans-serif", fontSize: "26px", fontWeight: 800, color: "#0f172a", margin: "0 0 4px 0", letterSpacing: "-0.02em" }}>
            Letter Heads
          </h1>
          <p style={{ margin: 0, fontSize: "13px", color: "#64748b", fontWeight: 500 }}>
            Manage reusable company headers and footers for Print Formats and PDFs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/letter-head/new")}
          style={{
            height: "32px",
            padding: "0 14px",
            borderRadius: "8px",
            border: "none",
            background: "#2563eb",
            color: "#ffffff",
            fontSize: "12px",
            fontWeight: 600,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <Plus size={15} /> Create Letter Head
        </button>
      </div>

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "13px" }}>
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: "300px" }}>
          <Search size={15} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
          <input
            type="text"
            placeholder="Search Letter Head Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: "100%", padding: "8px 12px 8px 34px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#fff", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#fff", fontSize: "12.5px", color: "#334155" }}
          >
            <option value="">All Companies</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.company_name || c.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#fff", fontSize: "12.5px", color: "#334155" }}
          >
            <option value="all">All Status</option>
            <option value="enabled">Enabled</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", overflow: "hidden", boxShadow: "0 1px 3px rgba(15,23,42,0.05)" }}>
        {filtered.length > 0 ? (
          <>
<table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: "11.5px", textTransform: "uppercase" }}>
                <th style={{ padding: "12px 16px" }}>Letter Head Name</th>
                <th style={{ padding: "12px 16px" }}>Company</th>
                <th style={{ padding: "12px 16px" }}>Header Type</th>
                <th style={{ padding: "12px 16px" }}>Footer Type</th>
                <th style={{ padding: "12px 16px" }}>Default</th>
                <th style={{ padding: "12px 16px" }}>Status</th>
                <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginateItems(filtered, __pgPage, __pgSize).map((lh) => (
                <tr key={lh.id} onClick={() => navigate(`/letter-head/edit/${lh.id}`)} style={{ borderBottom: "1px solid #f1f5f9", cursor: "pointer" }}>
                  <td style={{ padding: "14px 16px", fontWeight: 600, color: "#0f172a" }}>
                    {lh.letter_head_name}
                  </td>
                  <td style={{ padding: "14px 16px", color: "#475569" }}>
                    {lh.company_id ? companyMap[lh.company_id] || lh.company_id : "All Companies"}
                  </td>
                  <td style={{ padding: "14px 16px", textTransform: "capitalize" }}>{lh.header_type}</td>
                  <td style={{ padding: "14px 16px", textTransform: "capitalize" }}>{lh.footer_type}</td>
                  <td style={{ padding: "14px 16px" }}>
                    {lh.is_default ? (
                      <span style={{ color: "#2563eb", fontWeight: 600, fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <Star size={13} fill="#2563eb" /> Default
                      </span>
                    ) : (
                      <span style={{ color: "#94a3b8", fontSize: "12px" }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    {!lh.is_disabled ? (
                      <span style={{ color: "#16a34a", fontWeight: 600, fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <CheckCircle2 size={14} /> Enabled
                      </span>
                    ) : (
                      <span style={{ color: "#dc2626", fontWeight: 600, fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <XCircle size={14} /> Disabled
                      </span>
                    )}
                  </td>
                  <td style={{ padding: "14px 16px", textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
                      {!lh.is_default && !lh.is_disabled && (
                        <button type="button" onClick={() => handleSetDefault(lh)} style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid #bfdbfe", background: "#eff6ff", cursor: "pointer", fontSize: "12px", fontWeight: 600, color: "#2563eb" }}>
                          Set Default
                        </button>
                      )}
                      <button type="button" onClick={() => handleToggleDisable(lh)} style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", fontSize: "12px", fontWeight: 600, color: "#475569" }}>
                        {lh.is_disabled ? "Enable" : "Disable"}
                      </button>
                      <button type="button" onClick={() => handleDelete(lh)} title="Delete" style={{ padding: "5px 8px", borderRadius: "6px", border: "1px solid #fecaca", background: "#fff", cursor: "pointer", color: "#dc2626" }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
      <PaginationBar
        totalItems={(filtered || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
        ) : (
          <div style={{ padding: "48px", textAlign: "center", color: "#64748b" }}>
            No Letter Heads found. Click <strong>Create Letter Head</strong> to add one.
          </div>
        )}
      </div>

      {/* Quick Preview Modal */}
      {previewItem && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
          <div style={{ background: "#fff", borderRadius: "12px", width: "100%", maxWidth: "780px", maxHeight: "90vh", overflowY: "auto", padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>{previewItem.letter_head_name}</h3>
              <button type="button" onClick={() => setPreviewItem(null)} style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}>
                Close
              </button>
            </div>
            <LetterHeadPreview
              letterHeadName={previewItem.letter_head_name}
              headerType={previewItem.header_type}
              headerImage={previewItem.header_image}
              headerHtml={previewItem.header_html}
              imageHeight={previewItem.image_height}
              imageWidth={previewItem.image_width}
              imageAlignment={previewItem.image_alignment}
              footerType={previewItem.footer_type}
              footerImage={previewItem.footer_image}
              footerHtml={previewItem.footer_html}
              footerHeight={previewItem.footer_height}
              footerWidth={previewItem.footer_width}
              footerAlignment={previewItem.footer_alignment}
            />
          </div>
        </div>
      )}
    </div>
  );
}
