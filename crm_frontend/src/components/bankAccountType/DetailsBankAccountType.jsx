import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { MoreVertical, Settings, Check } from "lucide-react";

const pageCss = `
  .clp-bat-page .clp-status-pill {
    border-radius: 6px !important;
  }
  .clp-bat-page .clp-save-btn-compact,
  .clp-bat-page .clp-save-btn-compact .button-outer,
  .clp-bat-page .clp-save-btn-compact .button-inner {
    border-radius: 6px !important;
  }
`;

const DetailsBankAccountType = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const moreMenuRef = useRef(null);

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [menuOpen, setMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);

    const [formData, setFormData] = useState({
        account_type: "",
    });

    useEffect(() => {
        fetchDetails();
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

    const fetchDetails = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                ...(token && { Authorization: `Bearer ${token}` }),
            };
            const response = await fetch(`${API_BASE_URL}/bank-account-types/${id}`, { headers });

            if (response.ok) {
                const data = await response.json();
                setFormData({
                    account_type: data.account_type || "",
                });
            } else {
                alert("Failed to fetch details.");
                navigate("/bank-account-types");
            }
        } catch (error) {
            console.error("Error fetching bank account type:", error);
            alert("Network error fetching details.");
        } finally {
            setFetching(false);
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
        if (!formData.account_type) {
            alert("Please fill in the required field: Account Type.");
            return;
        }

        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        };

        const payload = { ...formData };

        try {
            const res = await fetch(`${API_BASE_URL}/bank-account-types/${id}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                alert("Bank Account Type Updated Successfully!");
                navigate("/bank-account-types");
            } else {
                const err = await res.json();
                alert(`Failed to save: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error saving bank account type:", error);
            alert("Network error while saving.");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="clp-page clp-bat-page" style={{ alignItems: "center", justifyContent: "center" }}>
                <div style={{ color: "var(--clp-text-secondary)", fontSize: "14px" }}>Loading Details...</div>
            </div>
        );
    }

    return (
        <>
            <style>{pageCss}</style>
            <div className="clp-page clp-bat-page">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate("/bank-account-types")}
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
                                {formData.account_type || "Bank Account Type Details"}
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
                            onClick={() => navigate("/bank-account-types")}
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
                        <div className="clp-form-column">
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Bank Account Type Details</h2>
                                            <p className="clp-section-desc">Update details for Bank Account Type</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div className="clp-grid-2">
                                        <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                                            <label className="clp-label">
                                                Account Type <span style={{ color: "#ef4444" }}>*</span>
                                            </label>
                                            <input
                                                className="clp-input"
                                                name="account_type"
                                                value={formData.account_type}
                                                onChange={handleChange}
                                                type="text"
                                                placeholder="Enter Account Type"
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
                        doctype="Bank Account Type"
                        isOpen={showCustomizeModal}
                        onClose={() => setShowCustomizeModal(false)}
                        discoveredSections={[
                            {
                                key: "main",
                                label: "Bank Account Type Details",
                                order: 1,
                                columns: 2,
                                fields: [
                                    { fieldname: "account_type", label: "Account Type", fieldtype: "Data", reqd: 1, order: 1 },
                                ],
                            },
                        ]}
                    />
                )}
            </div>
        </>
    );
};

export default DetailsBankAccountType;
