import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MoreVertical, Settings, Check } from "lucide-react";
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

const CreateProjectType = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnUrl = location.state?.returnUrl || "/project-types";
  const moreMenuRef = useRef(null);

  const [formData, setFormData] = useState({
    project_type: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!formData.project_type.trim()) {
      setError("Project Type is required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const response = await fetch(`${API_BASE_URL}/project-types/`, {
        method: "POST",
        headers,
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status} - Failed to save project type`);
      }

      navigate(returnUrl, {
        state: {
          ...(location.state || {}),
          newProjectType: formData.project_type.trim(),
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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
              <h1 className="clp-title">New Project Type</h1>
              <span className="clp-status-pill not-saved">
                <span className="clp-status-dot" />
                Not Saved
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
              disabled={loading}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <Check size={14} strokeWidth={2.5} />
                    {loading ? "Saving..." : "Save"}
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
                      <p className="clp-section-desc">Define the project type name and description</p>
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
                      onChange={handleChange}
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
                      onChange={handleChange}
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

export default CreateProjectType;
