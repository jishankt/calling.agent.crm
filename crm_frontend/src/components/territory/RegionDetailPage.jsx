import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Check, CheckCircle2, Globe, Plus, Trash2 } from "lucide-react";
import {
  getRegion,
  isCentralAdminUser,
  listCountries,
  listRegions,
  updateRegion,
} from "../../services/territoryService";
import ToggleSwitch from "../common/ToggleSwitch";
import { MASTER_FORM_DETAIL_CSS } from "./territoryMasterStyles";
import "../../styles/clp-theme.css";

export default function RegionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const canManage = useMemo(() => isCentralAdminUser(), []);

  const [regionData, setRegionData] = useState(null);
  const [allRegions, setAllRegions] = useState([]);
  const [countriesList, setCountriesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editName, setEditName] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editParentId, setEditParentId] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [editCountries, setEditCountries] = useState([]);

  const applyRegion = (data) => {
    setRegionData(data);
    setEditName(data.region_name || "");
    setEditCode(data.region_code || "");
    setEditParentId(data.parent_region_id ? String(data.parent_region_id) : "");
    setEditDescription(data.description || "");
    setIsActive(data.is_active !== false);
    setEditCountries(
      Array.isArray(data.countries)
        ? data.countries.map((c) => ({
            country_id: c.country_id,
            country_name: c.country_name,
            country_code: c.country_code || "",
            is_active: c.is_active !== false,
            remarks: c.remarks || "",
          }))
        : []
    );
  };

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [reg, regs, cnts] = await Promise.all([
        getRegion(id),
        listRegions(),
        listCountries(),
      ]);
      applyRegion(reg);
      setAllRegions(Array.isArray(regs) ? regs : []);
      setCountriesList(Array.isArray(cnts) ? cnts : []);
    } catch (err) {
      setError(err.message || "Failed to load region details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const selectedCountryIds = useMemo(
    () => new Set(editCountries.map((c) => Number(c.country_id)).filter((cid) => cid > 0)),
    [editCountries]
  );

  const countryById = useMemo(() => {
    const map = new Map();
    countriesList.forEach((c) => map.set(Number(c.id), c));
    return map;
  }, [countriesList]);

  const handleAddCountryRow = () => {
    if (!canManage) return;
    setEditCountries((prev) => [
      ...prev,
      { country_id: "", country_name: "", country_code: "", is_active: true, remarks: "" },
    ]);
  };

  const handleRemoveCountryRow = (idx) => {
    if (!canManage) return;
    setEditCountries((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCountryRowChange = (idx, field, val) => {
    setEditCountries((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (field === "country_id") {
          const cid = val ? Number(val) : "";
          const cm = cid ? countryById.get(cid) : null;
          return {
            ...row,
            country_id: cid,
            country_name: cm?.country_name || "",
            country_code: cm?.code || "",
          };
        }
        return { ...row, [field]: val };
      })
    );
  };

  const handleUpdate = async (e) => {
    if (e) e.preventDefault();
    if (!editName.trim()) {
      setError("Region Name is required.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await updateRegion(id, {
        region_name: editName.trim(),
        region_code: editCode.trim() || null,
        parent_region_id: editParentId ? Number(editParentId) : null,
        description: editDescription.trim() || null,
        is_active: Boolean(isActive),
        countries: editCountries
          .filter((c) => Number(c.country_id) > 0)
          .map((c) => ({
            country_id: Number(c.country_id),
            is_active: c.is_active !== false,
            remarks: c.remarks?.trim() || null,
          })),
      });
      applyRegion(updated);
      setSuccess("Region updated successfully!");
      setTimeout(() => setSuccess(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to update region");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b" }}>
        Loading region details...
      </div>
    );
  }

  return (
    <>
      <style>{MASTER_FORM_DETAIL_CSS}</style>
      <div className="terr-detail-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button type="button" className="uiverse-back-btn" onClick={() => navigate("/regions")} title="Go Back">
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row">
              <h1 className="clp-title">{regionData?.region_name || "Region"}</h1>
              <span className="clp-status-pill">
                <span
                  className="clp-status-dot"
                  style={{ background: isActive ? "#10B981" : "#94a3b8", boxShadow: isActive ? "0 0 8px #10B981" : "none" }}
                />
                {isActive ? "Active" : "Inactive"}
              </span>
              <span className="clp-status-pill" style={{ color: "var(--lp-accent-primary, #2563eb)" }}>
                <Globe size={12} style={{ marginRight: 3 }} />
                {editCountries.length} Countries
              </span>
            </div>
          </div>

          {canManage && (
            <div className="clp-header-actions" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <button type="button" className="primary-btn-3d" onClick={handleUpdate} disabled={saving}>
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      <Check size={13} strokeWidth={2.5} />
                      <span>{saving ? "Saving..." : "Save Region"}</span>
                    </span>
                  </span>
                </span>
              </button>
            </div>
          )}
        </header>

        <div className="clp-workspace">
          <div className="clp-container" style={{ maxWidth: "100%" }}>
            {error && (
              <div className="clp-alert-box clp-alert-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="clp-alert-box clp-alert-success">
                <CheckCircle2 size={16} />
                <span>{success}</span>
              </div>
            )}

            {/* Section 01: Primary Information */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <div className="clp-section-title-wrap">
                    <h2 className="clp-section-title">Primary Information</h2>
                    <p className="clp-section-desc">Region metadata, parent grouping, and status</p>
                  </div>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="clp-grid-2" style={{ width: "100%" }}>
                  <div className="clp-form-group">
                    <label className="clp-label">
                      Region Name <span className="clp-required-star">*</span>
                    </label>
                    <input
                      type="text"
                      className="clp-input"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>
                  <div className="clp-form-group">
                    <label className="clp-label">Region Code</label>
                    <input
                      type="text"
                      className="clp-input"
                      value={editCode}
                      onChange={(e) => setEditCode(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>
                  <div className="clp-form-group">
                    <label className="clp-label">Parent Region</label>
                    <select
                      className="clp-input clp-select"
                      value={editParentId}
                      onChange={(e) => setEditParentId(e.target.value)}
                      disabled={!canManage}
                    >
                      <option value="">None (Top Level)</option>
                      {allRegions
                        .filter((r) => String(r.id) !== String(id))
                        .map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.region_name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div className="clp-form-group" style={{ justifyContent: "center" }}>
                    <ToggleSwitch
                      id="region-detail-active"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      disabled={!canManage}
                      label="Active Region"
                    />
                  </div>
                  <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                    <label className="clp-label">Description</label>
                    <textarea
                      className="clp-input"
                      rows={2}
                      style={{ height: "auto", padding: "8px 12px" }}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 02: Assigned Countries */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">02</div>
                  <div className="clp-section-title-wrap">
                    <h2 className="clp-section-title">Assigned Countries ({editCountries.length})</h2>
                    <p className="clp-section-desc">Manage CountryMaster memberships for this region</p>
                  </div>
                </div>
              </div>
              <div className="clp-section-body" style={{ flexDirection: "column", gap: "8px" }}>
                <div style={{ width: "100%", overflowX: "auto" }}>
                  <table className="terr-stages-table" style={{ width: "100%" }}>
                    <thead>
                      <tr>
                        <th style={{ width: "50px" }}>No.</th>
                        <th>Country</th>
                        <th style={{ width: "120px" }}>Code</th>
                        <th>Remarks</th>
                        {canManage && <th style={{ width: "60px", textAlign: "center" }}>Action</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {editCountries.length === 0 ? (
                        <tr>
                          <td colSpan={canManage ? 5 : 4} className="terr-empty-state">
                            No countries assigned to this region. Click below to add the first country row.
                          </td>
                        </tr>
                      ) : (
                        editCountries.map((row, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 700, color: "#64748b" }}>#{idx + 1}</td>
                            <td>
                              <select
                                className="clp-input clp-select"
                                style={{ height: "36px", fontSize: "13px" }}
                                value={row.country_id || ""}
                                onChange={(e) => handleCountryRowChange(idx, "country_id", e.target.value)}
                                disabled={!canManage}
                              >
                                <option value="">Select Country...</option>
                                {countriesList.map((c) => {
                                  const taken =
                                    selectedCountryIds.has(Number(c.id)) &&
                                    Number(row.country_id) !== Number(c.id);
                                  return (
                                    <option key={c.id} value={c.id} disabled={taken}>
                                      {c.country_name}
                                      {taken ? " (Already added)" : ""}
                                    </option>
                                  );
                                })}
                              </select>
                            </td>
                            <td>
                              <input
                                type="text"
                                className="clp-input"
                                style={{ height: "36px", fontSize: "13px" }}
                                value={row.country_code || ""}
                                placeholder="-"
                                readOnly
                                disabled
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="clp-input"
                                style={{ height: "36px", fontSize: "13px" }}
                                value={row.remarks || ""}
                                onChange={(e) => handleCountryRowChange(idx, "remarks", e.target.value)}
                                placeholder="Optional remarks..."
                                disabled={!canManage}
                              />
                            </td>
                            {canManage && (
                              <td style={{ textAlign: "center" }}>
                                <button
                                  type="button"
                                  className="terr-btn-remove"
                                  onClick={() => handleRemoveCountryRow(idx)}
                                  title="Remove Row"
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
                {canManage && (
                  <button type="button" className="terr-add-btn" onClick={handleAddCountryRow}>
                    <Plus size={14} /> Add Country Row
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
