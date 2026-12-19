import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import { PermissionGuard } from '../PermissionGuard';

const BasedOn = () => {
    const [newName, setNewName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const location = useLocation();
    const navigate = useNavigate();

    const handleGoBack = () => {
        const searchParams = new URLSearchParams(location.search);
        const returnTo = searchParams.get('returnTo');
        if (returnTo) {
            navigate(returnTo);
        } else {
            navigate('/estimation-based-on');
        }
    };

    const handleCreate = async (e) => {
        if (e) e.preventDefault();
        if (!newName.trim()) {
            setError('Type Name is required.');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimation-based-on/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: newName.trim() })
            });

            if (res.ok) {
                const created = await res.json();
                const searchParams = new URLSearchParams(location.search);
                const returnTo = searchParams.get('returnTo');

                if (returnTo) {
                    navigate(`${returnTo}?based_on=${encodeURIComponent(created.name)}`);
                } else {
                    navigate('/estimation-based-on');
                }
            } else {
                let detail = 'Failed to create type. It might already exist.';
                try {
                    const errData = await res.json();
                    detail = errData.detail || detail;
                } catch { }
                setError(detail);
            }
        } catch (err) {
            console.error(err);
            setError('Network error while creating type.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <style>{`
                .wh-modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 99999;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    background: var(--clp-bg, #0b0e17);
                }
                .wh-modal-overlay .clp-page {
                    height: 100vh;
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    background: var(--clp-bg, #0b0e17);
                    font-family: var(--clp-font-family, 'Inter', sans-serif);
                    overflow: hidden;
                }
                .wh-modal-overlay .clp-container {
                    width: 100% !important;
                    max-width: 100% !important;
                }
                .wh-modal-overlay .clp-main-content-layout {
                    display: flex !important;
                    flex-direction: column !important;
                    width: 100% !important;
                    grid-template-columns: none !important;
                }
                .wh-modal-overlay .clp-form-column {
                    width: 100% !important;
                    max-width: 100% !important;
                }
                .wh-modal-overlay .clp-section-card {
                    width: 100% !important;
                }
                .wh-alert-error {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 14px;
                    border-radius: 8px;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #b91c1c;
                    font-size: 12.5px;
                    font-weight: 500;
                    margin-bottom: 14px;
                }
                .wh-spinner {
                    width: 13px;
                    height: 13px;
                    border: 2px solid rgba(255, 255, 255, 0.35);
                    border-top-color: #ffffff;
                    border-radius: 50%;
                    animation: spin 0.7s linear infinite;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                .primary-btn-3d {
                    all: unset;
                    cursor: pointer;
                    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
                    position: relative;
                    border-radius: 100em;
                    background-color: rgba(0, 0, 0, 0.75);
                    box-shadow:
                        -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25),
                        0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
                    display: inline-block;
                    flex-shrink: 0 !important;
                    white-space: nowrap !important;
                }
                .primary-btn-3d .button-outer {
                    position: relative;
                    z-index: 1;
                    border-radius: inherit;
                    transition: box-shadow 300ms ease;
                    will-change: box-shadow;
                    box-shadow:
                        0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1),
                        0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5),
                        0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
                }
                .primary-btn-3d:hover .button-outer {
                    box-shadow:
                        0 0 0 0 rgba(5, 5, 5, 1),
                        0 0 0 0 rgba(5, 5, 5, 0.5),
                        0 0 0 0 rgba(5, 5, 5, 0.25);
                }
                .primary-btn-3d .button-inner {
                    --inset: 0.035em;
                    position: relative;
                    z-index: 1;
                    border-radius: inherit;
                    padding: 0 13px !important;
                    height: 30px !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    background-image: linear-gradient(
                        -135deg,
                        #2563eb 0%,
                        #1d4ed8 50%,
                        #1e40af 100%
                    );
                    box-shadow:
                        inset var(--inset) var(--inset) calc(var(--inset) * 2) 0 rgba(255, 255, 255, 0.4),
                        inset calc(var(--inset) * -1) calc(var(--inset) * -1) calc(var(--inset) * 2) 0 rgba(0, 0, 0, 0.7);
                    transition: transform 300ms ease, background-image 300ms ease;
                    will-change: transform, background-image;
                }
                .primary-btn-3d:hover .button-inner {
                    transform: translateY(-0.04em);
                    background-image: linear-gradient(
                        -135deg,
                        #3b82f6 0%,
                        #2563eb 50%,
                        #1d4ed8 100%
                    );
                }
                .primary-btn-3d:active .button-inner {
                    transform: translateY(0.04em);
                    background-image: linear-gradient(
                        -135deg,
                        #1d4ed8 0%,
                        #1e40af 50%,
                        #172554 100%
                    );
                }
                .primary-btn-3d .button-inner span {
                    position: relative;
                    z-index: 2;
                    display: inline-flex !important;
                    align-items: center !important;
                    gap: 6px !important;
                    color: #ffffff !important;
                    font-size: 12px !important;
                    font-weight: 700 !important;
                    letter-spacing: 0.02em !important;
                    white-space: nowrap !important;
                    transition: transform 250ms ease;
                    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
                    user-select: none;
                }
                .gender-hint-subtle {
                    font-size: 12px;
                    color: #64748b;
                    margin-top: 6px;
                    display: block;
                    font-weight: 400;
                    line-height: 1.4;
                }
                html[data-theme="light"] .wh-modal-overlay .clp-page,
                [data-theme="light"] .wh-modal-overlay .clp-page {
                    background: #f8fafc !important;
                }
            `}</style>

            <div className="wh-modal-overlay">
                <div className="clp-page">
                    <header className="clp-header">
                        <div className="clp-header-left">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={handleGoBack}
                                title="Go Back"
                            >
                                <div className="green-box">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 1024 1024"
                                        className="back-arrow-icon"
                                    >
                                        <path
                                            d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                                            fill="#ffffff"
                                        />
                                        <path
                                            d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                                            fill="#ffffff"
                                        />
                                    </svg>
                                </div>
                                <span className="btn-label">Go Back</span>
                            </button>

                            <div className="clp-title-row">
                                <h1 className="clp-title">
                                    New "Based On" Type
                                </h1>
                                <span className="clp-status-pill">
                                    <span className="clp-status-dot" />
                                    Not Saved
                                </span>
                            </div>
                        </div>

                        <div className="clp-header-actions">
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={handleGoBack}
                            >
                                Cancel
                            </button>
                            <PermissionGuard doctype="EstimationBasedOn" action="create">
                                <button
                                    type="button"
                                    className="primary-btn-3d clp-save-btn-compact"
                                    onClick={handleCreate}
                                    disabled={loading}
                                >
                                    <span className="button-outer">
                                        <span className="button-inner">
                                            <span>
                                                {loading ? (
                                                    <>
                                                        <div className="wh-spinner" />
                                                        <span>Saving...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle2 size={13} strokeWidth={2.5} />
                                                        <span>Save</span>
                                                    </>
                                                )}
                                            </span>
                                        </span>
                                    </span>
                                </button>
                            </PermissionGuard>
                        </div>
                    </header>

                    <div className="clp-workspace">
                        <div className="clp-container">
                            <div className="clp-main-content-layout">
                                <div className="clp-form-column">
                                    {error && (
                                        <div className="wh-alert-error">
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                            >
                                                <circle cx="12" cy="12" r="10" />
                                                <line x1="12" y1="8" x2="12" y2="12" />
                                                <line x1="12" y1="16" x2="12.01" y2="16" />
                                            </svg>
                                            <span>{error}</span>
                                        </div>
                                    )}

                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">01</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">
                                                        {getDoctypeAlias('Type')} Details
                                                    </h3>
                                                    <p className="clp-section-desc">
                                                        Create a new estimation basis type
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="clp-section-body">
                                            <div style={{ width: "100%" }}>
                                                <div className="clp-form-group">
                                                    <label className="clp-label" style={{ justifyContent: "flex-start", gap: "4px" }}>
                                                        <span>Type Name <span className="clp-required-star">*</span></span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        value={newName}
                                                        onChange={(e) => setNewName(e.target.value)}
                                                        placeholder="Enter type name..."
                                                        autoFocus
                                                        required
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                e.preventDefault();
                                                                handleCreate();
                                                            }
                                                        }}
                                                    />
                                                    <span className="gender-hint-subtle">
                                                        Create a new estimation basis type.
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default BasedOn;
