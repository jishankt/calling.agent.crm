import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { MoreVertical, Settings, Check, Trash2, Loader2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";

const pageCss = `
  .clp-pt-page .clp-status-pill {
    border-radius: 6px !important;
  }
  .clp-pt-page .clp-save-btn-compact,
  .clp-pt-page .clp-save-btn-compact .button-outer,
  .clp-pt-page .clp-save-btn-compact .button-inner,
  .clp-pt-page .clp-btn,
  .clp-pt-page .clp-more-menu-btn {
    border-radius: 6px !important;
  }
`;

const DetailProjectType = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const returnUrl = location.state?.returnUrl || "/project-types";
  const moreMenuRef = useRef(null);

  const [formData, setFormData] = useState({
    project_type: "",
    description: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  useEffect(() => {
    const fetchProjectType = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/project-types/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("Failed to load Project Type");
        const data = await res.json();
        setFormData({
          project_type: data.project_type || "",
          description: data.description || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProjectType();
  }, [id]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!formData.project_type.trim()) {
      setError("Project Type is required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/project-types/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error(`Error: ${res.status} - Failed to update project type`);
      navigate(returnUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${formData.project_type}"?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/project-types/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to delete Project Type");
      navigate(returnUrl);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", gap: "10px", color: "#64748b" }}>
        <Loader2 className="animate-spin" size={20} color="#2563eb" /> Loading...
      </div>
    );
  }

  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page clp-pt-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate(returnUrl)}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row">
              <h1 className="clp-title">{formData.project_type || "Edit Project Type"}</h1>
              <span className="clp-status-pill saved">
                <span className="clp-status-dot" />
                Saved
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setMenuOpen((prev) => !prev)}
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>
              {menuOpen && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={() => {
                      setMenuOpen(false);
                      setShowCustomizeModal(true);
                    }}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    style={{ color: "#ef4444" }}
                    onClick={() => {
                      setMenuOpen(false);
                      handleDelete();
                    }}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate(returnUrl)}
            >
              Discard
            </button>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <Check size={14} strokeWidth={2.5} />
                    {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        <main className="clp-workspace">
          <div className="clp-container">
            {error && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="clp-form-column">
              <section className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">{getDoctypeAlias("General")} Details</h2>
                      <p className="clp-section-desc">Update the project type name and description</p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-form-group" style={{ marginBottom: "16px" }}>
                    <label htmlFor="project_type" className="clp-label">
                      Project Type <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <input
                      type="text"
                      id="project_type"
                      name="project_type"
                      value={formData.project_type}
                      onChange={(e) => setFormData((prev) => ({ ...prev, project_type: e.target.value }))}
                      placeholder="e.g., Internal Setup, Client Onboarding"
                      className="clp-input"
                      required
                    />
                  </div>

                  <div className="clp-form-group">
                    <label htmlFor="description" className="clp-label">
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      rows={5}
                      placeholder="Briefly describe this project type..."
                      className="clp-input"
                      style={{ height: "auto", padding: "10px 12px", resize: "vertical" }}
                    />
                  </div>
                </div>
              </section>
            </form>
          </div>
        </main>

        {showCustomizeModal && (
          <CustomizeFormModal
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
            doctypeName="Project Type"
            baseSections={[
              {
                key: "details",
                label: "Details",
                order: 1,
                columns: 2,
                fields: [
                  { fieldname: "project_type", label: "Project Type", fieldtype: "Data", reqd: 1, order: 1 },
                  { fieldname: "description", label: "Description", fieldtype: "Text", order: 2 },
                ],
              },
            ]}
          />
        )}
      </div>
    </>
  );
};

export default DetailProjectType;
