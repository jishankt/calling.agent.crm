import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Megaphone,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Check,
  MoreVertical,
  Settings,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  :root,
  html[data-theme="light"],
  [data-theme="light"] {
    --lp-bg-main: #f8fafc;
    --lp-bg-header: #ffffff;
    --lp-bg-card: #ffffff;
    --lp-bg-card-hover: #f8fafc;
    --lp-bg-card-secondary: #f8fafc;
    --lp-bg-input: #ffffff;
    --lp-bg-input-hover: #f1f5f9;
    --lp-border: #E8ECF2;
    --lp-border-subtle: #EEF1F6;
    --lp-border-input: #cbd5e1;
    --lp-text-primary: #0f172a;
    --lp-text-secondary: #475569;
    --lp-text-muted: #94a3b8;
    --lp-accent-primary: #2563eb;
    --lp-accent-hover: #1d4ed8;
    --lp-accent-soft: #eff6ff;
    --lp-accent-soft-text: #2563eb;
    --lp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
  }

  [data-theme="dark"],
  html[data-theme="dark"] {
    --lp-bg-main: #0B1118;
    --lp-bg-header: #080D13;
    --lp-bg-card: #151D27;
    --lp-bg-card-hover: #1A2430;
    --lp-bg-card-secondary: #1B2634;
    --lp-bg-input: #1B2634;
    --lp-bg-input-hover: #202C39;
    --lp-border: #293646;
    --lp-border-subtle: #202C39;
    --lp-border-input: #293646;
    --lp-text-primary: #F1F5F9;
    --lp-text-secondary: #94A3B8;
    --lp-text-muted: #718096;
    --lp-accent-primary: #00A878;
    --lp-accent-hover: #10B981;
    --lp-accent-soft: rgba(0, 168, 120, 0.12);
    --lp-accent-soft-text: #34d399;
    --lp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  }

  .camp-detail-page {
    width: 100%;
    height: 100vh;
    max-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--lp-bg-main);
    color: var(--lp-text-primary);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    overflow: hidden;
  }

  /* ── 1. COMPACT 48px TOP HEADER ── */
  .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--lp-bg-header);
    border-bottom: 1px solid var(--lp-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  /* UIVERSE BACK BUTTON */
  .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 12px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25);
  }
  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 24px;
    width: 24px;
    background: #2563eb;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 5px;
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
  }
  .uiverse-back-btn:hover .green-box {
    width: calc(100% - 6px);
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 13px;
    height: 13px;
    fill: #ffffff;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11.5px;
    font-weight: 600;
    color: #0f172a;
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  [data-theme="dark"] .uiverse-back-btn,
  html[data-theme="dark"] .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  [data-theme="dark"] .uiverse-back-btn .btn-label,
  html[data-theme="dark"] .uiverse-back-btn .btn-label {
    color: #CBD5E1;
  }
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .green-box {
    background: #00A878;
  }
  [data-theme="dark"] .uiverse-back-btn:hover,
  html[data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 3px 10px rgba(0, 168, 120, 0.25);
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .clp-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 9px;
    border-radius: 9999px;
    background: var(--lp-bg-card-secondary);
    color: var(--lp-text-secondary);
    border: 1px solid var(--lp-border);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .clp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .clp-btn-ghost {
    height: 32px;
    padding: 0 12px;
    border-radius: 8px;
    background: transparent;
    border: 1px solid var(--lp-border);
    color: var(--lp-text-secondary);
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .clp-btn-ghost:hover {
    background: var(--lp-bg-card-hover);
    color: var(--lp-text-primary);
  }

  /* 3D Primary Button */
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

  .primary-btn-3d::after {
    content: "";
    position: absolute;
    z-index: 0;
    width: calc(100% + 0.3em);
    height: calc(100% + 0.3em);
    top: -0.15em;
    left: -0.15em;
    border-radius: inherit;
    background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
    filter: blur(0.0125em);
    opacity: 0.25;
    mix-blend-mode: multiply;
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
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }

  .primary-btn-3d .button-inner {
    --inset: 0.035em;
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 14px !important;
    height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #2563eb, #1d4ed8);
    border: 1px solid rgba(255, 255, 255, 0.25);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 100em);
  }

  .primary-btn-3d:hover .button-inner {
    background-image: linear-gradient(135deg, #3b82f6, #2563eb);
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em);
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 11.5px !important;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px !important;
    white-space: nowrap !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
    user-select: none;
  }

  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

  /* ── 2. MAIN WORKSPACE ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 24px 32px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    background: var(--lp-bg-main);
  }

  .clp-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
    min-width: 0;
  }

  .clp-alert-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
  }

  .clp-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }

  .clp-alert-success {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #047857;
  }

  [data-theme="dark"] .clp-alert-error {
    background: rgba(239, 68, 68, 0.12);
    border-color: rgba(239, 68, 68, 0.3);
    color: #f87171;
  }

  [data-theme="dark"] .clp-alert-success {
    background: rgba(16, 185, 129, 0.12);
    border-color: rgba(16, 185, 129, 0.3);
    color: #34d399;
  }

  /* ── 3. SECTION CARD ── */
  .clp-section-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: var(--lp-card-shadow);
  }

  .clp-section-header {
    padding: 16px 20px;
    background: var(--lp-bg-card);
    border-bottom: 1px solid var(--lp-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--lp-accent-soft);
    color: var(--lp-accent-soft-text);
    font-size: 11.5px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .clp-section-title {
    font-family: 'Sora', sans-serif;
    font-size: 14px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
  }

  .clp-section-desc {
    font-size: 12px;
    color: var(--lp-text-muted);
    margin: 0;
  }

  .clp-section-body {
    padding: 20px;
  }

  .details-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 18px 24px;
  }

  @media (max-width: 768px) {
    .details-grid {
      grid-template-columns: 1fr;
    }
  }

  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .clp-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--lp-text-secondary);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .clp-required-star {
    color: #ef4444;
    margin-left: 2px;
  }

  .clp-input {
    height: 38px;
    padding: 0 12px;
    background: var(--lp-bg-input);
    border: 1px solid var(--lp-border-input);
    border-radius: 8px;
    font-size: 13px;
    color: var(--lp-text-primary);
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
    font-family: 'Inter', sans-serif;
  }

  .clp-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .camp-hint-subtle {
    font-size: 12px;
    color: var(--lp-text-muted);
    margin-top: 4px;
    display: block;
    font-weight: 400;
    line-height: 1.4;
  }

  /* Schedule Table */
  .camp-stages-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  .camp-stages-table th {
    padding: 8px 12px;
    font-size: 11px;
    font-weight: 700;
    color: var(--lp-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid var(--lp-border);
  }

  .camp-stages-table td {
    padding: 6px 12px;
    font-size: 12px;
    border-bottom: 1px solid var(--lp-border-subtle);
    vertical-align: middle;
  }

  .camp-empty-state {
    text-align: center;
    padding: 16px 12px !important;
    color: var(--lp-text-muted);
    font-size: 12px !important;
    font-weight: 500;
    line-height: 1.4;
  }

  .camp-add-stage-btn {
    height: 32px;
    background: var(--lp-bg-card-secondary);
    border: 1px solid var(--lp-border);
    border-radius: 8px;
    padding: 0 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--lp-accent-primary);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: all 0.2s;
    margin-top: 14px;
  }

  .camp-add-stage-btn:hover {
    background: var(--lp-accent-soft);
    border-color: var(--lp-accent-primary);
  }

  .camp-del-btn {
    background: transparent;
    border: none;
    color: var(--lp-text-muted);
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .camp-del-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.15);
  }

  .sal-spinner-mini {
    width: 12px;
    height: 12px;
    border: 2px solid rgba(255, 255, 255, 0.35);
    border-radius: 50%;
    border-top-color: #ffffff;
    animation: spin 0.75s linear infinite;
  }

  .page-spinner {
    width: 36px;
    height: 36px;
    border: 3px solid rgba(37, 99, 235, 0.2);
    border-top-color: #2563eb;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

export default function CampaignDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState({
    campaign_name: "",
    schedules: [],
    description: "",
    status: "Active",
    custom_fields: {},
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  // Customization
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const campaignCustom = useDocTypeCustomization("Campaign", {
    entityType: "Campaign",
    entityId: id,
    form: campaign,
    setForm: setCampaign,
    custom_fields: campaign.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setCampaign((prev) => ({
        ...prev,
        custom_fields: typeof nextCustom === "function" ? nextCustom(prev.custom_fields || {}) : nextCustom,
      }));
    },
  });

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const formEl = document.querySelector(".camp-detail-page") || document.querySelector(".clp-workspace") || document.querySelector("form");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Campaign");
        const sections = Array.isArray(layout) ? layout : (layout?.sections || []);
        if (sections.length) {
          setDiscoveredSections(sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setCampaign((prev) => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value,
      },
    }));
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = campaignCustom?.getSectionCustomFields?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map((cf) => (
      <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
        <label className={`clp-label ${cf.required ? "clp-label-required" : ""}`}>
          {cf.label || cf.fieldname} {cf.required && <span className="clp-required-star">*</span>}
        </label>
        <DynamicCustomField
          field={cf}
          value={campaign?.custom_fields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={Boolean(cf.read_only) || (permissionsLoaded && !canWrite)}
        />
      </div>
    ));
  };

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden) return null;
    const customFieldsList = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
    if (customFieldsList.length === 0) return null;

    return (
      <div key={sec.key || sec._uid} className="clp-section-card" data-section={sec.key || sec._uid} data-custom-section="true">
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-title-wrap">
              <h2 className="clp-section-title">{sec.label || "Custom Section"}</h2>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div className="details-grid">
            {customFieldsList.map((cf) => (
              <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                <label className={`clp-label ${cf.required ? "clp-label-required" : ""}`}>
                  {cf.label || cf.fieldname} {cf.required && <span className="clp-required-star">*</span>}
                </label>
                <DynamicCustomField
                  field={cf}
                  value={campaign?.custom_fields?.[cf.fieldname]}
                  onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                  disabled={Boolean(cf.read_only) || (permissionsLoaded && !canWrite)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    fetchCampaign();
    checkPermissions();
  }, [id]);

  const fetchCampaign = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/campaigns/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Campaign record not found");
      const data = await response.json();
      setCampaign({
        ...data,
        schedules: data.schedules || [],
        status: data.status || "Active",
        custom_fields: data.custom_fields || {},
      });
    } catch (err) {
      console.error("Error fetching campaign:", err);
      setError(err.message || "Failed to load campaign details");
    } finally {
      setLoading(false);
    }
  };

  const checkPermissions = async () => {
    const token = localStorage.getItem("access_token");
    if (!token) return;
    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const perm = data.permissions?.find((p) => p.doctype === "Campaign");
      setCanWrite(perm?.can_write ?? true);
      setCanDelete(perm?.can_delete ?? true);
      setPermissionsLoaded(true);
    } catch (err) {
      console.error("Permission check failed:", err);
      setCanWrite(true);
      setCanDelete(true);
      setPermissionsLoaded(true);
    }
  };

  const addRow = () => {
    const newRow = {
      id: Date.now(),
      email_template: "",
      send_after_days: "",
    };
    setCampaign((prev) => ({
      ...prev,
      schedules: [...(prev.schedules || []), newRow],
    }));
  };

  const updateRow = (rowId, field, value) => {
    setCampaign((prev) => ({
      ...prev,
      schedules: (prev.schedules || []).map((row) =>
        row.id === rowId ? { ...row, [field]: value } : row
      ),
    }));
  };

  const deleteRow = (rowId) => {
    setCampaign((prev) => ({
      ...prev,
      schedules: (prev.schedules || []).filter((row) => row.id !== rowId),
    }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (campaignCustom?.isFieldRequired?.("campaign_name", true) && !campaign.campaign_name?.trim()) {
      setError(`${campaignCustom?.getFieldLabel?.("campaign_name", "Campaign Name")} is required.`);
      return;
    }

    const missingCustom = campaignCustom?.validateRequiredCustomFields?.(campaign.custom_fields);
    if (missingCustom && missingCustom.length > 0) {
      setError(`Please fill in required fields: ${missingCustom.join(", ")}`);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("access_token");
      const payload = {
        campaign_name: campaign.campaign_name.trim(),
        description: campaign.description?.trim() || "",
        status: campaign.status || "Active",
        custom_fields: campaign.custom_fields || {},
        schedules: (campaign.schedules || []).map((s) => ({
          email_template: s.email_template || "",
          send_after_days: Number(s.send_after_days) || 0,
        })),
      };

      const response = await fetch(`${API_BASE_URL}/campaigns/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let detail = "Failed to update campaign";
        try {
          const errData = await response.json();
          detail = errData.detail || errData.message || detail;
        } catch {
          detail = response.statusText || detail;
        }
        throw new Error(detail);
      }

      const updated = await response.json();
      setCampaign({
        ...updated,
        schedules: updated.schedules || [],
        status: updated.status || "Active",
        custom_fields: updated.custom_fields || {},
      });
      setSuccess("Campaign updated successfully!");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      console.error("Save Error:", err);
      setError(err.message || "Failed to update campaign");
    } finally {
      setSaving(false);
    }
  };

  const getStatusDotColor = (st) => {
    if (st === "Active") return "#10B981";
    if (st === "Completed") return "#0EA5E9";
    return "#F59E0B";
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div
          style={{
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--lp-bg-main)",
            gap: "12px",
          }}
        >
          <div className="page-spinner" />
          <span
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "var(--lp-text-muted)",
            }}
          >
            Loading campaign details...
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="camp-detail-page">
        {/* ── 1. COMPACT 48px TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/campaigns")}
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
                {campaign.campaign_name || "Campaign"}
              </h1>
              <span className="clp-status-pill">
                <span
                  className="clp-status-dot"
                  style={{
                    background: getStatusDotColor(campaign.status),
                    boxShadow:
                      campaign.status === "Active"
                        ? "0 0 8px #10B981"
                        : "none",
                  }}
                />
                {campaign.status || "Active"}
              </span>
              <span
                className="clp-status-pill"
                style={{ color: "var(--lp-accent-primary)" }}
              >
                <Megaphone size={12} style={{ marginRight: 3 }} />{" "}
                {getDoctypeAlias("Campaign") || "Marketing Campaign"}
              </span>
            </div>
          </div>

          <div className="clp-header-actions" style={{ position: "relative" }} ref={moreMenuRef}>
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              style={{
                height: "32px",
                width: "32px",
                padding: 0,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: "var(--lp-bg-input)",
                border: "1px solid var(--lp-border)",
                borderRadius: "8px",
                cursor: "pointer",
                color: "var(--lp-text-primary)"
              }}
              onClick={() => setIsMoreMenuOpen(prev => !prev)}
              title="More Options"
            >
              <MoreVertical size={16} />
            </button>
            {isMoreMenuOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "100%",
                  marginTop: "4px",
                  background: "var(--lp-bg-card, #ffffff)",
                  border: "1px solid var(--lp-border, #cbd5e1)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                  zIndex: 100,
                  minWidth: "160px",
                  padding: "4px"
                }}
              >
                <button
                  type="button"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    width: "100%",
                    padding: "8px 12px",
                    border: "none",
                    background: "none",
                    color: "var(--lp-text-primary)",
                    fontSize: "13px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    textAlign: "left"
                  }}
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    handleOpenCustomize();
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--lp-accent-soft, #eff6ff)"}
                  onMouseLeave={e => e.currentTarget.style.background = "none"}
                >
                  <Settings size={14} />
                  <span>Customize Form</span>
                </button>
              </div>
            )}
            {(!permissionsLoaded || canWrite) && (
              <button
                type="button"
                className="primary-btn-3d"
                onClick={handleSave}
                disabled={saving}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      {saving ? (
                        <>
                          <div className="sal-spinner-mini" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Check size={13} strokeWidth={2.5} />
                          <span>Save {getDoctypeAlias("Campaign") || "Campaign"}</span>
                        </>
                      )}
                    </span>
                  </span>
                </span>
              </button>
            )}
          </div>
        </header>

        {/* ── 2. MAIN WORKSPACE ── */}
        <div className="clp-workspace">
          <div className="clp-container">
            {/* Feedback alerts */}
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

            {/* SECTION 01: Basic Information */}
            {!campaignCustom?.isSectionHidden?.("basic_information") && (
              <div className="clp-section-card" data-section="basic_information">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">
                        {campaignCustom?.getSectionLabel?.("basic_information", "Basic Information")}
                      </h2>
                      <p className="clp-section-desc">
                        Campaign title, operational status, and descriptive notes
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div className="details-grid">
                      {!campaignCustom?.isFieldHidden?.("campaign_name") && (
                        <div className="clp-form-group" data-fieldname="campaign_name" data-original-label="Campaign Name">
                          <label className="clp-label">
                            <span>
                              {campaignCustom?.getFieldLabel?.("campaign_name", "Campaign Name")}
                              {campaignCustom?.isFieldRequired?.("campaign_name", true) && <span className="clp-required-star">*</span>}
                            </span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            name="campaign_name"
                            value={campaign.campaign_name}
                            onChange={(e) =>
                              setCampaign({
                                ...campaign,
                                campaign_name: e.target.value,
                              })
                            }
                            placeholder="e.g. Summer Outreach 2026, Q3 Launch"
                            disabled={(permissionsLoaded && !canWrite) || campaignCustom?.isFieldReadOnly?.("campaign_name", false)}
                            required={campaignCustom?.isFieldRequired?.("campaign_name", true)}
                          />
                          <span className="camp-hint-subtle">
                            Official title used for lead attribution and campaign tracking.
                          </span>
                        </div>
                      )}

                      {!campaignCustom?.isFieldHidden?.("status") && (
                        <div className="clp-form-group" data-fieldname="status" data-original-label="Status">
                          <label className="clp-label">
                            <span>
                              {campaignCustom?.getFieldLabel?.("status", "Status")}
                              {campaignCustom?.isFieldRequired?.("status", false) && <span className="clp-required-star">*</span>}
                            </span>
                          </label>
                          <select
                            className="clp-input"
                            value={campaign.status}
                            onChange={(e) =>
                              setCampaign({
                                ...campaign,
                                status: e.target.value,
                              })
                            }
                            disabled={(permissionsLoaded && !canWrite) || campaignCustom?.isFieldReadOnly?.("status", false)}
                          >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                            <option value="Completed">Completed</option>
                          </select>
                          <span className="camp-hint-subtle">
                            Current operational lifecycle state of the campaign.
                          </span>
                        </div>
                      )}
                    </div>

                    {!campaignCustom?.isFieldHidden?.("description") && (
                      <div className="clp-form-group" data-fieldname="description" data-original-label="Description">
                        <label className="clp-label">
                          <span>
                            {campaignCustom?.getFieldLabel?.("description", "Description")}{" "}
                            {campaignCustom?.isFieldRequired?.("description", false) ? (
                              <span className="clp-required-star">*</span>
                            ) : (
                              <span
                                style={{
                                  color: "var(--lp-text-muted)",
                                  fontWeight: 400,
                                  textTransform: "none",
                                }}
                              >
                                (Optional)
                              </span>
                            )}
                          </span>
                        </label>
                        <textarea
                          className="clp-input"
                          style={{
                            minHeight: "90px",
                            padding: "10px 12px",
                            resize: "vertical",
                            height: "auto",
                          }}
                          value={campaign.description || ""}
                          onChange={(e) =>
                            setCampaign({
                              ...campaign,
                              description: e.target.value,
                            })
                          }
                          placeholder="Add strategic notes, campaign objectives, or target audience details..."
                          rows={3}
                          disabled={(permissionsLoaded && !canWrite) || campaignCustom?.isFieldReadOnly?.("description", false)}
                        />
                      </div>
                    )}

                    {/* Custom fields in Basic Information */}
                    <div className="details-grid">
                      {renderCustomFieldsForSection("basic_information")}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 02: Campaign Schedules */}
            {!campaignCustom?.isSectionHidden?.("campaign_schedules") && (
              <div className="clp-section-card" data-section="campaign_schedules">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">02</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">
                        {campaignCustom?.getSectionLabel?.("campaign_schedules", "Campaign Schedules")}
                      </h2>
                      <p className="clp-section-desc">
                        Automated outreach stages, email templates, and delay intervals
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div style={{ width: "100%", overflowX: "auto" }}>
                    <table className="camp-stages-table">
                      <thead>
                        <tr>
                          <th style={{ width: "60px" }}>No.</th>
                          <th>Email Template</th>
                          <th style={{ width: "180px" }}>Wait (Days)</th>
                          {(!permissionsLoaded || canWrite) && (
                            <th style={{ width: "60px", textAlign: "center" }}>
                              Action
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {(!campaign.schedules ||
                          campaign.schedules.length === 0) ? (
                          <tr>
                            <td
                              colSpan={(!permissionsLoaded || canWrite) ? 4 : 3}
                              className="camp-empty-state"
                            >
                              No outreach stages added yet. Click below to add the first sequence stage.
                            </td>
                          </tr>
                        ) : (
                          campaign.schedules.map((row, idx) => (
                            <tr key={row.id || idx}>
                              <td
                                style={{
                                  fontWeight: "700",
                                  color: "var(--lp-text-muted)",
                                }}
                              >
                                #{idx + 1}
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="clp-input"
                                  placeholder="Template name or ID (e.g., Intro Sequence, Followup 1)..."
                                  value={row.email_template || ""}
                                  onChange={(e) =>
                                    updateRow(
                                      row.id,
                                      "email_template",
                                      e.target.value
                                    )
                                  }
                                  disabled={permissionsLoaded && !canWrite}
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  min="0"
                                  className="clp-input"
                                  placeholder="Days (e.g., 3)"
                                  value={row.send_after_days ?? ""}
                                  onChange={(e) =>
                                    updateRow(
                                      row.id,
                                      "send_after_days",
                                      e.target.value
                                    )
                                  }
                                  disabled={permissionsLoaded && !canWrite}
                                />
                              </td>
                              {(!permissionsLoaded || canWrite) && (
                                <td style={{ textAlign: "center" }}>
                                  <button
                                    type="button"
                                    className="camp-del-btn"
                                    onClick={() => deleteRow(row.id)}
                                    title="Remove Stage"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {(!permissionsLoaded || canWrite) && (
                    <button
                      type="button"
                      className="camp-add-stage-btn"
                      onClick={addRow}
                    >
                      <Plus size={14} /> Add Stage
                    </button>
                  )}

                  {/* Custom fields in Campaign Schedules */}
                  <div className="details-grid" style={{ marginTop: "16px" }}>
                    {renderCustomFieldsForSection("campaign_schedules")}
                  </div>
                </div>
              </div>
            )}

            {/* Custom Sections */}
            {campaignCustom?.customSections?.map((sec) => renderCustomSection(sec))}
          </div>
        </div>

        {/* Customize Form Modal */}
        {showCustomizeModal && (
          <CustomizeFormModal
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
            doctype="Campaign"
            defaultSections={discoveredSections}
            onSaveSuccess={() => {
              campaignCustom?.refetchCustomizations?.();
            }}
          />
        )}
      </div>
    </>
  );
}
