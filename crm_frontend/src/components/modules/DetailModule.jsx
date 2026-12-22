import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { WANTED_DOCTYPES } from "../../utils/constants";
import { IconMap, COMMON_ICONS } from "../../utils/IconMap";
import ToggleSwitch from "../common/ToggleSwitch";
import "../../styles/clp-theme.css";

const DetailModule = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    label: "",
    icon: "",
    sequence: 0,
    is_system: false,
  });

  const [systemDoctypes, setSystemDoctypes] = useState([]);
  const [registeredDoctypes, setRegisteredDoctypes] = useState([]);
  const [selectedDoctypes, setSelectedDoctypes] = useState([]);
  const [initialSelectedDoctypes, setInitialSelectedDoctypes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [doctypeSearch, setDoctypeSearch] = useState("");
  const [existingModules, setExistingModules] = useState([]);

  useEffect(() => {
    const fetchDetails = async () => {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      try {
        const [modRes, sysRes, regRes, allModsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/modules/${id}`, { headers }),
          fetch(`${API_BASE_URL}/system/doctypes`, { headers }),
          fetch(`${API_BASE_URL}/doctypes/`, { headers }),
          fetch(`${API_BASE_URL}/modules/`, { headers }),
        ]);

        if (modRes.ok && sysRes.ok && regRes.ok && allModsRes.ok) {
          const mod = await modRes.json();
          const sysData = await sysRes.json();
          const regData = await regRes.json();
          const allMods = await allModsRes.json();

          setFormData({
            name: mod.name,
            label: mod.label,
            icon: mod.icon || "",
            sequence: mod.sequence,
            is_system: mod.is_system,
          });

          setSystemDoctypes(sysData.doctypes || []);
          setRegisteredDoctypes(regData || []);
          setExistingModules(allMods || []);

          const currentDoctypes = (mod.doctypes || []).map((dt) => dt.name);
          setInitialSelectedDoctypes(currentDoctypes);
          setSelectedDoctypes(currentDoctypes);
        } else {
          throw new Error("Failed to load module details");
        }
      } catch (err) {
        console.error(err);
        alert(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleToggleDoctype = (doctypeName) => {
    setSelectedDoctypes((prev) =>
      prev.includes(doctypeName)
        ? prev.filter((name) => name !== doctypeName)
        : [...prev, doctypeName]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nameExists = existingModules.some((m) => String(m.id) !== String(id) && m.name.toLowerCase() === formData.name.toLowerCase());
    const labelExists = existingModules.some((m) => String(m.id) !== String(id) && m.label.toLowerCase() === formData.label.toLowerCase());

    if (nameExists || labelExists) {
      alert(`A module with this ${nameExists ? "name" : "label"} already exists!`);
      return;
    }

    setSaving(true);

    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    try {
      const moduleRes = await fetch(`${API_BASE_URL}/modules/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(formData),
      });

      if (!moduleRes.ok) {
        const errorData = await moduleRes.json().catch(() => ({}));
        const errorMessage = typeof errorData.detail === "object" ? JSON.stringify(errorData.detail) : errorData.detail;
        throw new Error(errorMessage || "Failed to update module");
      }

      const tenantDoctypeRes = await fetch(`${API_BASE_URL}/modules/${id}/tenant-doctypes`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          selected_doctypes: selectedDoctypes,
        }),
      });

      if (!tenantDoctypeRes.ok) {
        const errorData = await tenantDoctypeRes.json().catch(() => ({}));
        console.warn("Failed to update tenant doctype visibility:", errorData);
      }
      alert("Module updated successfully!");
      navigate("/modules");
    } catch (err) {
      console.error(err);
      alert(err.message || "Error updating module");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="clp-page clp-page--detail" style={{ padding: "32px", color: "var(--clp-text-muted)" }}>
        Loading module details...
      </div>
    );
  }

  const allDoctypes = [...new Set([...systemDoctypes, ...registeredDoctypes.map((r) => r.name)])]
    .filter((dt) => !dt.includes(" D B"))
    .filter((dt) => WANTED_DOCTYPES.includes(dt));
  const filteredDoctypes = allDoctypes.filter((dt) => dt.toLowerCase().includes(doctypeSearch.toLowerCase()));

  const css = `
    .mod-icon-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 6px;
    }
    .mod-icon-tile {
      width: 42px;
      height: 42px;
      border-radius: 8px;
      border: 1px solid var(--clp-border, #e2e8f0);
      background: var(--clp-input-bg, #ffffff);
      color: var(--clp-text-secondary, #475569);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.15s;
    }
    .mod-icon-tile:hover {
      border-color: #3b82f6;
      color: #2563eb;
    }
    .mod-icon-tile.selected {
      border: 2px solid #2563eb;
      background: rgba(37, 99, 235, 0.1);
      color: #2563eb;
    }
    .mod-doctype-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 10px;
    }
    .mod-doctype-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 14px;
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 8px;
      background: var(--clp-input-bg, #ffffff);
      cursor: pointer;
      transition: all 0.15s;
    }
    .mod-doctype-card:hover {
      border-color: #93c5fd;
    }
    .mod-doctype-card.selected {
      border-color: #2563eb;
      background: rgba(37, 99, 235, 0.06);
    }
    .mod-doctype-name {
      font-size: 13px;
      font-weight: 600;
      color: var(--clp-text-primary, #1e293b);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .mod-doctype-assigned {
      font-size: 11px;
      color: #16a34a;
      font-weight: 600;
      margin-top: 2px;
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/modules")}
            >
              <div className="green-box">
                <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                  <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <h1 className="clp-title">
              Module
              <span className="clp-lead-subtitle" style={{ fontSize: "12px", fontWeight: 400, color: "var(--clp-text-muted)", marginLeft: "8px" }}>
                · {formData.label}
              </span>
            </h1>

            <div className="clp-status-pill" style={{ borderRadius: "6px" }}>
              <div className="clp-status-dot" />
              {formData.is_system ? "System" : "Custom"}
            </div>
          </div>

          <div className="clp-header-actions">
            <button
              type="button"
              className="clp-btn-action clp-btn-secondary"
              onClick={() => navigate("/modules")}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-module-form"
              className="primary-btn-3d clp-save-btn-compact"
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        <div className="clp-workspace" style={{ width: "100%", padding: "16px 24px 32px", boxSizing: "border-box" }}>
          <form id="edit-module-form" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <span className="clp-section-number-badge">01</span>
                  <div>
                    <div className="clp-section-title">Module Settings</div>
                    <div className="clp-section-desc">Configure display label and system identifier</div>
                  </div>
                </div>
              </div>

              <div className="clp-section-body">
                <div className="clp-grid-2">
                  <div className="clp-form-group">
                    <label className="clp-label">
                      Module Label (Display Name) <span className="clp-required-star">*</span>
                    </label>
                    <input
                      type="text"
                      className="clp-input"
                      required
                      placeholder="e.g. Sales, HR, Logistics"
                      value={formData.label}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          label: e.target.value,
                          name: e.target.value.trim().toLowerCase().replace(/\s+/g, "_"),
                        })
                      }
                    />
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">
                      Module Name (System Name) <span className="clp-required-star">*</span>
                    </label>
                    <input
                      type="text"
                      className="clp-input"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <span className="clp-section-number-badge">02</span>
                  <div>
                    <div className="clp-section-title">Module Icon</div>
                    <div className="clp-section-desc">Select an icon to represent this module in the sidebar</div>
                  </div>
                </div>
              </div>

              <div className="clp-section-body">
                <div className="mod-icon-grid">
                  {COMMON_ICONS.map((iconName) => {
                    const IconComponent = IconMap[iconName];
                    const isSelected = formData.icon === iconName || (!formData.icon && iconName === "Grid");
                    return (
                      <button
                        type="button"
                        key={iconName}
                        onClick={() => setFormData({ ...formData, icon: iconName })}
                        className={`mod-icon-tile ${isSelected ? "selected" : ""}`}
                        title={iconName}
                      >
                        <IconComponent size={20} strokeWidth={2} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="clp-section-card">
              <div className="clp-section-header" style={{ flexWrap: "wrap", gap: "12px" }}>
                <div className="clp-section-header-left">
                  <span className="clp-section-number-badge">03</span>
                  <div>
                    <div className="clp-section-title">
                      Manage DocTypes ({selectedDoctypes.length} Selected)
                    </div>
                    <div className="clp-section-desc">
                      Toggle DocTypes to include in this module (turning off hides from sidebar navigation)
                    </div>
                  </div>
                </div>
                <input
                  type="text"
                  className="clp-input"
                  placeholder="Search doctypes..."
                  value={doctypeSearch}
                  onChange={(e) => setDoctypeSearch(e.target.value)}
                  style={{ width: "260px", height: "34px" }}
                />
              </div>

              <div className="clp-section-body">
                <div className="mod-doctype-grid">
                  {filteredDoctypes.map((dtName) => {
                    const isSelected = selectedDoctypes.includes(dtName);
                    const isOriginal = initialSelectedDoctypes.includes(dtName);

                    return (
                      <div
                        key={dtName}
                        className={`mod-doctype-card ${isSelected ? "selected" : ""}`}
                        onClick={() => handleToggleDoctype(dtName)}
                      >
                        <div style={{ flex: 1, overflow: "hidden" }}>
                          <div className="mod-doctype-name">
                            {dtName === "Item Master" ? "Item" : dtName}
                          </div>
                          {isOriginal && <div className="mod-doctype-assigned">Currently Assigned</div>}
                        </div>
                        <div onClick={(e) => e.stopPropagation()}>
                          <ToggleSwitch
                            id={`edit-mod-dt-${dtName}`}
                            checked={isSelected}
                            onChange={() => handleToggleDoctype(dtName)}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default DetailModule;
