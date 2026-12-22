import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { WANTED_DOCTYPES } from "../../utils/constants";
import { IconMap, COMMON_ICONS } from "../../utils/IconMap";
import ToggleSwitch from "../common/ToggleSwitch";
import "../../styles/clp-theme.css";

const CreateModule = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    label: "",
    icon: "",
    sequence: 0,
  });

  const [systemDoctypes, setSystemDoctypes] = useState([]);
  const [registeredDoctypes, setRegisteredDoctypes] = useState([]);
  const [selectedDoctypes, setSelectedDoctypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [doctypeSearch, setDoctypeSearch] = useState("");
  const [existingModules, setExistingModules] = useState([]);

  useEffect(() => {
    const fetchDoctypes = async () => {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      try {
        const [sysRes, regRes, modRes] = await Promise.all([
          fetch(`${API_BASE_URL}/system/doctypes`, { headers }),
          fetch(`${API_BASE_URL}/doctypes/`, { headers }),
          fetch(`${API_BASE_URL}/modules/`, { headers }),
        ]);
        if (sysRes.ok && regRes.ok && modRes.ok) {
          const sysData = await sysRes.json();
          const regData = await regRes.json();
          const modData = await modRes.json();
          setSystemDoctypes(sysData.doctypes || []);
          setRegisteredDoctypes(regData || []);
          setExistingModules(modData || []);
        }
      } catch (err) {
        console.error("Failed to fetch doctypes", err);
      }
    };
    fetchDoctypes();
  }, []);

  const handleToggleDoctype = (doctypeName) => {
    setSelectedDoctypes((prev) =>
      prev.includes(doctypeName)
        ? prev.filter((name) => name !== doctypeName)
        : [...prev, doctypeName]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nameExists = existingModules.some((m) => m.name.toLowerCase() === formData.name.toLowerCase());
    const labelExists = existingModules.some((m) => m.label.toLowerCase() === formData.label.toLowerCase());

    if (nameExists || labelExists) {
      alert(`A module with this ${nameExists ? "name" : "label"} already exists!`);
      return;
    }

    setLoading(true);

    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    try {
      const moduleRes = await fetch(`${API_BASE_URL}/modules/`, {
        method: "POST",
        headers,
        body: JSON.stringify(formData),
      });

      if (!moduleRes.ok) {
        const errorData = await moduleRes.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to create module");
      }

      const newModule = await moduleRes.json();

      if (selectedDoctypes.length > 0) {
        const tenantDoctypeRes = await fetch(`${API_BASE_URL}/modules/${newModule.id}/tenant-doctypes`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            selected_doctypes: selectedDoctypes,
          }),
        });

        if (!tenantDoctypeRes.ok) {
          const errorData = await tenantDoctypeRes.json().catch(() => ({}));
          console.warn("Failed to set initial tenant doctype visibility:", errorData);
        }
      }

      alert("Module created successfully!");
      navigate("/modules");
    } catch (err) {
      console.error(err);
      alert(err.message || "Error creating module");
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctypes = systemDoctypes
    .filter((dtName) => WANTED_DOCTYPES.includes(dtName))
    .filter((dtName) => dtName.toLowerCase().includes(doctypeSearch.toLowerCase()));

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
      max-height: 360px;
      overflow-y: auto;
      padding: 4px 2px;
    }
    .mod-doctype-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 14px;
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
              New {getDoctypeAlias("Module")}
              <span className="clp-lead-subtitle" style={{ fontSize: "12px", fontWeight: 400, color: "var(--clp-text-muted)", marginLeft: "8px" }}>
                · {formData.label || "Draft"}
              </span>
            </h1>
          </div>

          <div className="clp-header-actions">
            <button
              type="button"
              className="clp-btn-action clp-btn-secondary"
              onClick={() => navigate("/modules")}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-module-form"
              className="primary-btn-3d clp-save-btn-compact"
              disabled={loading}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {loading ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        <div className="clp-workspace" style={{ width: "100%", padding: "16px 24px 32px", boxSizing: "border-box" }}>
          <form id="create-module-form" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <span className="clp-section-number-badge">01</span>
                  <div>
                    <div className="clp-section-title">Module Details</div>
                    <div className="clp-section-desc">Define a new module display label and system name</div>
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
                      Select DocTypes ({selectedDoctypes.length} Selected)
                    </div>
                    <div className="clp-section-desc">Group existing DocTypes under this module</div>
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
                    return (
                      <div
                        key={dtName}
                        className={`mod-doctype-card ${isSelected ? "selected" : ""}`}
                        onClick={() => handleToggleDoctype(dtName)}
                      >
                        <span className="mod-doctype-name">
                          {dtName === "Item Master" ? "Item" : dtName}
                        </span>
                        <div onClick={(e) => e.stopPropagation()}>
                          <ToggleSwitch
                            id={`create-mod-dt-${dtName}`}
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

export default CreateModule;
