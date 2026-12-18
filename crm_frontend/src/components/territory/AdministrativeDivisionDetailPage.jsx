import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Check, CheckCircle2, Layers } from "lucide-react";
import {
  getAdministrativeDivision,
  getAdministrativeDivisionsByCountry,
  isCentralAdminUser,
  listCountries,
  updateAdministrativeDivision,
} from "../../services/territoryService";
import ToggleSwitch from "../common/ToggleSwitch";
import { MASTER_FORM_DETAIL_CSS } from "./territoryMasterStyles";
import "../../styles/clp-theme.css";

function collectDescendantIds(divisions, rootId) {
  const blocked = new Set([Number(rootId)]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const d of divisions) {
      if (d.parent_division_id && blocked.has(Number(d.parent_division_id)) && !blocked.has(Number(d.id))) {
        blocked.add(Number(d.id));
        changed = true;
      }
    }
  }
  return blocked;
}

export default function AdministrativeDivisionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const canManage = useMemo(() => isCentralAdminUser(), []);

  const [divData, setDivData] = useState(null);
  const [countriesList, setCountriesList] = useState([]);
  const [countryDivisions, setCountryDivisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [countryId, setCountryId] = useState("");
  const [parentDivisionId, setParentDivisionId] = useState("");
  const [officialName, setOfficialName] = useState("");
  const [officialCode, setOfficialCode] = useState("");
  const [administrativeLevel, setAdministrativeLevel] = useState(1);
  const [levelLabel, setLevelLabel] = useState("");
  const [dataSource, setDataSource] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [isActive, setIsActive] = useState(true);

  const applyDiv = (data) => {
    setDivData(data);
    setCountryId(data.country_id ? String(data.country_id) : "");
    setParentDivisionId(data.parent_division_id ? String(data.parent_division_id) : "");
    setOfficialName(data.official_name || "");
    setOfficialCode(data.official_code || "");
    setAdministrativeLevel(data.administrative_level || 1);
    setLevelLabel(data.level_label || "");
    setDataSource(data.data_source || "");
    setEffectiveFrom(data.effective_from || "");
    setEffectiveTo(data.effective_to || "");
    setIsActive(data.is_active !== false);
  };

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [div, cnts] = await Promise.all([
        getAdministrativeDivision(id),
        listCountries(),
      ]);
      applyDiv(div);
      setCountriesList(Array.isArray(cnts) ? cnts : []);
    } catch (err) {
      setError(err.message || "Failed to load administrative division");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    if (!countryId) {
      setCountryDivisions([]);
      return;
    }
    let cancelled = false;
    getAdministrativeDivisionsByCountry(countryId)
      .then((data) => {
        if (!cancelled) setCountryDivisions(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setCountryDivisions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [countryId]);

  const blockedParentIds = useMemo(
    () => collectDescendantIds(countryDivisions, id),
    [countryDivisions, id]
  );

  const handleCountryChange = (val) => {
    setCountryId(val);
    setParentDivisionId("");
  };

  const handleUpdate = async (e) => {
    if (e) e.preventDefault();
    if (!countryId) {
      setError("Country is required.");
      return;
    }
    if (!officialName.trim()) {
      setError("Official Division Name is required.");
      return;
    }
    if (!administrativeLevel || Number(administrativeLevel) < 1) {
      setError("Administrative Level must be 1 or greater.");
      return;
    }
    if (effectiveFrom && effectiveTo && effectiveTo < effectiveFrom) {
      setError("Effective To date must be on or after Effective From date.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await updateAdministrativeDivision(id, {
        country_id: Number(countryId),
        parent_division_id: parentDivisionId ? Number(parentDivisionId) : null,
        administrative_level: Number(administrativeLevel),
        level_label: levelLabel.trim() || null,
        official_name: officialName.trim(),
        official_code: officialCode.trim() || null,
        data_source: dataSource.trim() || null,
        effective_from: effectiveFrom || null,
        effective_to: effectiveTo || null,
        is_active: Boolean(isActive),
      });
      applyDiv(updated);
      setSuccess("Administrative Division updated successfully!");
      setTimeout(() => setSuccess(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to update administrative division");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b" }}>
        Loading administrative division details...
      </div>
    );
  }

  return (
    <>
      <style>{MASTER_FORM_DETAIL_CSS}</style>
      <div className="terr-detail-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button type="button" className="uiverse-back-btn" onClick={() => navigate("/administrative-divisions")} title="Go Back">
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row">
              <h1 className="clp-title">{divData?.official_name || "Administrative Division"}</h1>
              <span className="clp-status-pill">
                <span
                  className="clp-status-dot"
                  style={{ background: isActive ? "#10B981" : "#94a3b8", boxShadow: isActive ? "0 0 8px #10B981" : "none" }}
                />
                {isActive ? "Active" : "Inactive"}
              </span>
              <span className="clp-status-pill" style={{ color: "var(--lp-accent-primary, #2563eb)" }}>
                <Layers size={12} style={{ marginRight: 3 }} />
                Level {administrativeLevel}{levelLabel ? ` (${levelLabel})` : ""}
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
                      <span>{saving ? "Saving..." : "Save Division"}</span>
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

            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <div className="clp-section-title-wrap">
                    <h2 className="clp-section-title">Primary Information</h2>
                    <p className="clp-section-desc">
                      Official division hierarchy, code, source, and effective dates
                    </p>
                  </div>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="clp-grid-2" style={{ width: "100%" }}>
                  <div className="clp-form-group">
                    <label className="clp-label">
                      Country <span className="clp-required-star">*</span>
                    </label>
                    <select
                      className="clp-input clp-select"
                      value={countryId}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      disabled={!canManage}
                    >
                      <option value="">Select Country...</option>
                      {countriesList.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.country_name}
                          {c.code ? ` (${c.code})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">Parent Division (Optional)</label>
                    <select
                      className="clp-input clp-select"
                      value={parentDivisionId}
                      onChange={(e) => setParentDivisionId(e.target.value)}
                      disabled={!canManage || !countryId}
                    >
                      <option value="">None (Root Division)</option>
                      {countryDivisions
                        .filter((d) => !blockedParentIds.has(Number(d.id)))
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.official_name} (Level {d.administrative_level})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">
                      Official Division Name <span className="clp-required-star">*</span>
                    </label>
                    <input
                      type="text"
                      className="clp-input"
                      value={officialName}
                      onChange={(e) => setOfficialName(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">Official Code</label>
                    <input
                      type="text"
                      className="clp-input"
                      value={officialCode}
                      onChange={(e) => setOfficialCode(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">
                      Administrative Level <span className="clp-required-star">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      className="clp-input"
                      value={administrativeLevel}
                      onChange={(e) => setAdministrativeLevel(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">Level Label (Optional)</label>
                    <input
                      type="text"
                      className="clp-input"
                      value={levelLabel}
                      onChange={(e) => setLevelLabel(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">Source</label>
                    <input
                      type="text"
                      className="clp-input"
                      value={dataSource}
                      onChange={(e) => setDataSource(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>

                  <div className="clp-form-group" style={{ justifyContent: "center" }}>
                    <ToggleSwitch
                      id="div-detail-active"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      disabled={!canManage}
                      label="Active Division"
                    />
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">Effective From</label>
                    <input
                      type="date"
                      className="clp-input"
                      value={effectiveFrom}
                      onChange={(e) => setEffectiveFrom(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">Effective To</label>
                    <input
                      type="date"
                      className="clp-input"
                      value={effectiveTo}
                      onChange={(e) => setEffectiveTo(e.target.value)}
                      disabled={!canManage}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
