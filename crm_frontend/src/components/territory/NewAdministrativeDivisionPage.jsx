import "../../styles/clp-theme.css";
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  createAdministrativeDivision,
  getAdministrativeDivisionsByCountry,
  isCentralAdminUser,
  listCountries,
} from "../../services/territoryService";
import ToggleSwitch from "../common/ToggleSwitch";
import { MASTER_FORM_DETAIL_CSS } from "./territoryMasterStyles";

export default function NewAdministrativeDivisionPage({
  isOpen = true,
  onClose,
  close,
  onSuccess,
  defaultCountryId = "",
  defaultParentDivisionId = "",
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const canManage = useMemo(() => isCentralAdminUser(), []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initialCountryId = defaultCountryId || location.state?.defaultCountryId || "";
  const [countryId, setCountryId] = useState(initialCountryId ? String(initialCountryId) : "");
  const [parentDivisionId, setParentDivisionId] = useState(
    defaultParentDivisionId ? String(defaultParentDivisionId) : ""
  );
  const [officialName, setOfficialName] = useState("");
  const [officialCode, setOfficialCode] = useState("");
  const [administrativeLevel, setAdministrativeLevel] = useState(1);
  const [levelLabel, setLevelLabel] = useState("");
  const [dataSource, setDataSource] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [countriesList, setCountriesList] = useState([]);
  const [countryDivisions, setCountryDivisions] = useState([]);

  const handleClose = () => {
    if (onClose) onClose();
    else if (close) close();
    else if (location.state?.returnUrl) navigate(location.state.returnUrl);
    else if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate("/administrative-divisions");
  };

  useEffect(() => {
    if (!isOpen) return;
    listCountries()
      .then((data) => setCountriesList(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || "Failed to load countries"));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !countryId) {
      setCountryDivisions([]);
      return;
    }
    let cancelled = false;
    getAdministrativeDivisionsByCountry(countryId, { is_active: true })
      .then((data) => {
        if (!cancelled) setCountryDivisions(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setCountryDivisions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, countryId]);

  const handleCountryChange = (val) => {
    setCountryId(val);
    setParentDivisionId("");
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!canManage) {
      setError("Only central administrators can create Administrative Divisions.");
      return;
    }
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

    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const saved = await createAdministrativeDivision({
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
      setSuccess("Administrative Division created successfully.");
      if (location.state?.returnUrl && saved?.id) {
        sessionStorage.setItem("newlyCreatedDivisionId", String(saved.id));
        if (saved.country_id) {
          sessionStorage.setItem("newlyCreatedDivisionCountryId", String(saved.country_id));
        }
      }
      if (onSuccess) onSuccess(saved);
      setTimeout(() => {
        setLoading(false);
        handleClose();
      }, 350);
    } catch (err) {
      setError(err.message || "Failed to create administrative division");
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
                <h1 className="clp-title">New Administrative Division</h1>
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
                      <span>{loading ? "Saving..." : "Save Division"}</span>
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

              <div className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h3 className="clp-section-title">Primary Information</h3>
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
                        required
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
                        <option value="">
                          {!countryId ? "Select Country first..." : "None (Root Division)"}
                        </option>
                        {countryDivisions.map((d) => (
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
                        placeholder="e.g. Kerala, Dubai, Bavaria"
                        disabled={!canManage}
                        required
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Official Code</label>
                      <input
                        type="text"
                        className="clp-input"
                        value={officialCode}
                        onChange={(e) => setOfficialCode(e.target.value)}
                        placeholder="e.g. IN-KL, AE-DU"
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
                        required
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">Level Label (Optional)</label>
                      <input
                        type="text"
                        className="clp-input"
                        value={levelLabel}
                        onChange={(e) => setLevelLabel(e.target.value)}
                        placeholder="e.g. State, Emirate, Province, District"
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
                        placeholder="e.g. ISO 3166-2, Official Gazette"
                        disabled={!canManage}
                      />
                    </div>

                    <div className="clp-form-group" style={{ justifyContent: "center" }}>
                      <ToggleSwitch
                        id="new-div-active"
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
      </div>
    </>,
    document.body
  );
}
