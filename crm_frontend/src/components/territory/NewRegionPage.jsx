import "../../styles/clp-theme.css";
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Plus, Trash2 } from "lucide-react";
import {
  createRegion,
  isCentralAdminUser,
  listCountries,
  listRegions,
} from "../../services/territoryService";
import ToggleSwitch from "../common/ToggleSwitch";
import { MASTER_FORM_DETAIL_CSS } from "./territoryMasterStyles";

export default function NewRegionPage({
  isOpen = true,
  onClose,
  close,
  onSuccess,
  defaultParentRegionId = "",
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const canManage = useMemo(() => isCentralAdminUser(), []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [regionName, setRegionName] = useState("");
  const [regionCode, setRegionCode] = useState("");
  const [parentRegionId, setParentRegionId] = useState(
    defaultParentRegionId ? String(defaultParentRegionId) : ""
  );
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [selectedCountries, setSelectedCountries] = useState([]);

  const [allRegions, setAllRegions] = useState([]);
  const [countriesList, setCountriesList] = useState([]);

  const handleClose = () => {
    if (onClose) onClose();
    else if (close) close();
    else if (location.state?.returnUrl) navigate(location.state.returnUrl);
    else if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate("/regions");
  };

  useEffect(() => {
    if (!isOpen) return;
    Promise.all([listRegions(), listCountries()])
      .then(([regs, cnts]) => {
        setAllRegions(Array.isArray(regs) ? regs : []);
        setCountriesList(Array.isArray(cnts) ? cnts : []);
      })
      .catch((err) => setError(err.message || "Failed to load master data"));
  }, [isOpen]);

  const selectedCountryIds = useMemo(
    () => new Set(selectedCountries.map((c) => Number(c.country_id)).filter((id) => id > 0)),
    [selectedCountries]
  );

  const countryById = useMemo(() => {
    const map = new Map();
    countriesList.forEach((c) => map.set(Number(c.id), c));
    return map;
  }, [countriesList]);

  const handleAddCountryRow = () => {
    setSelectedCountries((prev) => [
      ...prev,
      { country_id: "", country_name: "", country_code: "", is_active: true, remarks: "" },
    ]);
  };

  const handleRemoveCountryRow = (idx) => {
    setSelectedCountries((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCountryRowChange = (idx, field, val) => {
    setSelectedCountries((prev) =>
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

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!canManage) {
      setError("Only central administrators can create Regions.");
      return;
    }
    if (!regionName.trim()) {
      setError("Region Name is required.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const saved = await createRegion({
        region_name: regionName.trim(),
        region_code: regionCode.trim() || null,
        parent_region_id: parentRegionId ? Number(parentRegionId) : null,
        description: description.trim() || null,
        is_active: Boolean(isActive),
        countries: selectedCountries
          .filter((c) => Number(c.country_id) > 0)
          .map((c) => ({
            country_id: Number(c.country_id),
            is_active: true,
            remarks: c.remarks?.trim() || null,
          })),
      });
      setSuccess("Region created successfully.");
      if (location.state?.returnUrl && saved?.id) {
        sessionStorage.setItem("newlyCreatedRegionId", String(saved.id));
        if (saved?.region_name) {
          sessionStorage.setItem("newlyCreatedRegionName", saved.region_name);
        }
      }
      if (onSuccess) onSuccess(saved);
      setTimeout(() => {
        setLoading(false);
        handleClose();
      }, 350);
    } catch (err) {
      setError(err.message || "Failed to create region");
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      <style>{MASTER_FORM_DETAIL_CSS}</style>
      <div className="wh-modal-overlay">
        <div className="clp-page">
          <header className="clp-header">
            <div className="clp-header-left">
              <button type="button" className="uiverse-back-btn" onClick={handleClose} title="Go Back">
                <div className="green-box">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>
              <div className="clp-title-row">
                <h1 className="clp-title">New Region</h1>
              </div>
            </div>

            <div className="clp-header-actions" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <button type="button" className="terr-cancel-btn" onClick={handleClose}>
                Cancel
              </button>
              {canManage && (
                <button type="button" className="primary-btn-3d" onClick={handleSave} disabled={loading}>
                  <span className="button-outer">
                    <span className="button-inner">
                      <span>{loading ? "Saving..." : "Save Region"}</span>
                    </span>
                  </span>
                </button>
              )}
            </div>
          </header>

          <div className="clp-workspace">
            <div className="clp-container" style={{ maxWidth: "100%" }}>
              {error && (
                <div className="wh-alert-error">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="wh-alert-success">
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
                      <h3 className="clp-section-title">Primary Information</h3>
                      <p className="clp-section-desc">
                        Region identifier, hierarchy configuration, and status
                      </p>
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
                        value={regionName}
                        onChange={(e) => setRegionName(e.target.value)}
                        placeholder="e.g. Middle East, GCC, Western Europe"
                        disabled={!canManage}
                        required
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Region Code</label>
                      <input
                        type="text"
                        className="clp-input"
                        value={regionCode}
                        onChange={(e) => setRegionCode(e.target.value)}
                        placeholder="e.g. MEA, GCC"
                        disabled={!canManage}
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Parent Region (Optional)</label>
                      <select
                        className="clp-input clp-select"
                        value={parentRegionId}
                        onChange={(e) => setParentRegionId(e.target.value)}
                        disabled={!canManage}
                      >
                        <option value="">None (Top Level)</option>
                        {allRegions.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.region_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="clp-form-group" style={{ justifyContent: "center" }}>
                      <ToggleSwitch
                        id="new-region-active"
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
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Optional region notes..."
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
                      <h3 className="clp-section-title">
                        Assigned Countries ({selectedCountries.length})
                      </h3>
                      <p className="clp-section-desc">
                        Select countries from CountryMaster (overlapping memberships across regions are supported)
                      </p>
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
                          <th style={{ width: "60px", textAlign: "center" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedCountries.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="terr-empty-state">
                              No countries assigned yet. Click below to add the first country row.
                            </td>
                          </tr>
                        ) : (
                          selectedCountries.map((row, idx) => (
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
                              <td style={{ textAlign: "center" }}>
                                <button
                                  type="button"
                                  className="terr-btn-remove"
                                  onClick={() => handleRemoveCountryRow(idx)}
                                  disabled={!canManage}
                                  title="Remove Row"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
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
      </div>
    </>,
    document.body
  );
}
