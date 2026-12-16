import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { MoreVertical, Settings, Check } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";

const pageCss = `
  .clp-bas-page {
    height: calc(100vh - 64px) !important;
  }
  .clp-bas-page .clp-status-pill,
  .clp-bas-page .clp-btn,
  .clp-bas-page .clp-more-menu-btn,
  .clp-bas-page .primary-btn-3d,
  .clp-bas-page .primary-btn-3d .button-outer,
  .clp-bas-page .primary-btn-3d .button-inner,
  .clp-bas-page .clp-input,
  .clp-bas-page .clp-section-card,
  .clp-bas-page .clp-section-number-badge,
  .clp-bas-page .uiverse-back-btn {
    border-radius: 6px !important;
  }
  .clp-bas-page .clp-status-dot {
    border-radius: 2px !important;
  }
`;

const DetailsBankAccountSubtype = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const moreMenuRef = useRef(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);

    const [formData, setFormData] = useState({
        account_subtype: "",
    });

    useEffect(() => {
        fetchSubtypeDetails();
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

    const fetchSubtypeDetails = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/bank-account-subtypes/${id}`, {
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
            });

            if (res.ok) {
                const data = await res.json();
                setFormData({
                    account_subtype: data.account_subtype || "",
                });
            } else {
                alert("Failed to fetch bank account subtype details");
                navigate("/bank-account-subtypes");
            }
        } catch (error) {
            console.error("Error fetching subtype details:", error);
            alert("Network error.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSave = async () => {
        if (!formData.account_subtype) {
            alert("Please fill in the required field: Account Subtype.");
            return;
        }

        setSaving(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        };

        const payload = { ...formData };

        try {
            const res = await fetch(`${API_BASE_URL}/bank-account-subtypes/${id}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                alert("Bank Account Subtype Updated Successfully!");
                navigate("/bank-account-subtypes");
            } else {
                const err = await res.json();
                alert(`Failed to update: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error updating bank account subtype:", error);
            alert("Network error while updating Bank Account Subtype.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="clp-page clp-bas-page" style={{ alignItems: "center", justifyContent: "center" }}>
                <div style={{ color: "var(--clp-text-secondary)", fontSize: "14px" }}>Loading...</div>
            </div>
        );
    }

    return (
        <>
            <style>{pageCss}</style>
            <div className="clp-page clp-bas-page">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate("/bank-account-subtypes")}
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
                            <h1 className="clp-title">
                                {formData.account_subtype || "Bank Account Subtype Details"}
                            </h1>
                            <span
                                className="clp-status-pill"
                                style={{ background: "rgba(16, 185, 129, 0.12)", color: "#059669", borderColor: "rgba(16, 185, 129, 0.35)" }}
                            >
                                <span className="clp-status-dot" style={{ background: "#059669" }} />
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
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={() => navigate("/bank-account-subtypes")}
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
                        <div className="clp-form-column">
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Bank Account Subtype Details</h2>
                                            <p className="clp-section-desc">Enter details for Bank Account Subtype</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body">
                                    <div className="clp-grid-2">
                                        <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                            <label className="clp-label">
                                                Account Subtype <span style={{ color: "#ef4444" }}>*</span>
                                            </label>
                                            <input
                                                className="clp-input"
                                                name="account_subtype"
                                                value={formData.account_subtype}
                                                onChange={handleChange}
                                                type="text"
                                                placeholder="Enter Account Subtype"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </div>
                </main>

                {showCustomizeModal && (
                    <CustomizeFormModal
                        doctype="Bank Account Subtype"
                        isOpen={showCustomizeModal}
                        onClose={() => setShowCustomizeModal(false)}
                        discoveredSections={[
                            {
                                key: "main",
                                label: "Bank Account Subtype Details",
                                order: 1,
                                columns: 2,
                                fields: [
                                    { fieldname: "account_subtype", label: "Account Subtype", fieldtype: "Data", reqd: 1, order: 1 },
                                ],
                            },
                        ]}
                    />
                )}
            </div>
        </>
    );
};

export default DetailsBankAccountSubtype;
