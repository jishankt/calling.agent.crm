import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { ArrowLeft, Check } from "lucide-react";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  .clp-page, .clp-page input, .clp-page button, .clp-page select, .clp-page textarea, .clp-page table {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.5;
  }

  /* ── ROOT SCOPE DESIGN TOKENS ── */
  .clp-page {
    /* Default: Light Theme (Modern Blue SaaS Aesthetic) */
    --clp-bg: #F8FAFC;
    --clp-header-bg: #FFFFFF;
    --clp-card-bg: #FFFFFF;
    --clp-card-header-bg: #FFFFFF;
    --clp-card-hover: #FFFFFF;
    --clp-card-subtle: #F8FAFC;
    --clp-border: #E2E8F0;
    --clp-border-subtle: #F1F5F9;
    --clp-border-focus: #2563EB;
    --clp-input-bg: #FFFFFF;
    --clp-input-border: #CBD5E1;
    --clp-input-hover: #94A3B8;
    --clp-input-focus-ring: rgba(37, 99, 235, 0.18);
    --clp-text-primary: #0F172A;
    --clp-text-secondary: #475569;
    --clp-text-muted: #94A3B8;
    --clp-primary: #2563EB;
    --clp-primary-hover: #1D4ED8;
    --clp-primary-tint: #EFF6FF;
    --clp-primary-tint-hover: #DBEAFE;
    --clp-primary-glow: rgba(37, 99, 235, 0.25);
    --clp-accent-blue: #3B82F6;
    --clp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
    --clp-card-elevated-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.06), 0 8px 10px -6px rgba(15, 23, 42, 0.04);
    --clp-stepper-bg: #FFFFFF;
    --clp-stepper-border: #E2E8F0;
    --clp-stepper-item-bg: #F8FAFC;
    --clp-stepper-item-active-bg: #EFF6FF;
    --clp-stepper-item-complete-bg: #EFF6FF;
    --clp-btn-ghost-bg: #F1F5F9;
    --clp-btn-ghost-text: #334155;
    --clp-btn-ghost-hover: #E2E8F0;
    --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    overflow: hidden;
  }

  /* ── DARK THEME OVERRIDES (Preserves emerald green strictly) ── */
  html[data-theme="dark"] .clp-page,
  [data-theme="dark"] .clp-page {
    --clp-bg: #0B1118;
    --clp-header-bg: #0D141D;
    --clp-card-bg: #111A24;
    --clp-card-header-bg: #111A24;
    --clp-card-hover: #151F2B;
    --clp-card-subtle: #151F2B;
    --clp-border: #263445;
    --clp-border-subtle: #1E293B;
    --clp-border-focus: #00A878;
    --clp-input-bg: #182330;
    --clp-input-border: #263445;
    --clp-input-hover: #3E4F63;
    --clp-input-focus-ring: rgba(0, 168, 120, 0.25);
    --clp-text-primary: #F1F5F9;
    --clp-text-secondary: #94A3B8;
    --clp-text-muted: #64748B;
    --clp-primary: #00A878;
    --clp-primary-hover: #087F5B;
    --clp-primary-tint: rgba(0, 168, 120, 0.14);
    --clp-primary-tint-hover: rgba(0, 168, 120, 0.22);
    --clp-primary-glow: rgba(0, 168, 120, 0.35);
    --clp-accent-blue: #60A5FA;
    --clp-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    --clp-card-elevated-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    --clp-stepper-bg: #111A24;
    --clp-stepper-border: #263445;
    --clp-stepper-item-bg: #151F2B;
    --clp-stepper-item-active-bg: rgba(0, 168, 120, 0.15);
    --clp-stepper-item-complete-bg: rgba(0, 168, 120, 0.10);
    --clp-btn-ghost-bg: #182330;
    --clp-btn-ghost-text: #CBD5E1;
    --clp-btn-ghost-hover: #223042;
  }

  /* ── STICKY PAGE TOP HEADER ── */
  /* ── STICKY PAGE TOP HEADER ── */
  .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--clp-header-bg);
    border-bottom: 1px solid var(--clp-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
    transition: height 0.2s ease, padding 0.2s ease;
  }

  @media (max-width: 1439px) and (min-width: 1024px) {
    .clp-header {
      padding: 0 20px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-header {
      padding: 0 16px;
      gap: 12px;
    }
  }

  @media (max-width: 767px) {
    .clp-header {
      height: auto;
      min-height: 52px;
      padding: 10px 14px;
      flex-wrap: wrap;
      gap: 10px;
    }
  }

  @media (max-width: 429px) {
    .clp-header {
      padding: 8px 12px;
      gap: 8px;
    }
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  @media (max-width: 767px) {
    .clp-header-left {
      gap: 10px;
      width: 100%;
      justify-content: space-between;
    }
  }

  @media (max-width: 429px) {
    .clp-header-left {
      gap: 8px;
    }
  }

  /* Proportional Uiverse Go Back Button */
  .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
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
  }

  .uiverse-back-btn:hover {
    border-color: var(--clp-primary);
    box-shadow: 0 3px 10px var(--clp-primary-glow);
  }

  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 24px;
    width: 24px;
    background: var(--clp-primary);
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
    background: var(--clp-primary);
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
    color: var(--clp-text-primary);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }

  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .clp-breadcrumb-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    color: var(--clp-text-muted);
  }

  .clp-breadcrumb-link {
    color: var(--clp-text-muted);
    text-decoration: none;
    cursor: pointer;
    transition: color 0.15s ease;
  }
  .clp-breadcrumb-link:hover {
    color: var(--clp-primary);
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  @media (max-width: 429px) {
    .clp-title-row {
      gap: 6px;
    }
    .clp-status-pill {
      font-size: 10px;
      padding: 1px 7px;
    }
  }

  .clp-title {
    font-family: var(--clp-font-family, 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
    font-size: 16px;
    font-weight: 700;
    color: var(--clp-text-primary);
    letter-spacing: -0.02em;
    margin: 0;
    white-space: nowrap;
  }

  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 9px;
    border-radius: 9999px;
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-text-secondary);
    border: 1px solid var(--clp-border);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }

  .clp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #F59E0B;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  @media (max-width: 767px) {
    .clp-header-actions {
      width: 100%;
      justify-content: flex-end;
      gap: 8px;
    }
  }

  @media (max-width: 429px) {
    .clp-header-actions {
      justify-content: space-between;
      gap: 8px;
    }
    .clp-header-actions .clp-btn-ghost {
      flex: 1 1 auto;
    }
    .clp-header-actions .primary-btn-3d {
      flex: 1 1 auto;
      text-align: center;
    }
  }

  .clp-btn {
    height: 30px;
    min-height: 30px;
    padding: 0 14px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid transparent;
    outline: none;
    white-space: nowrap;
    font-family: inherit;
    user-select: none;
    box-sizing: border-box;
  }

  @media (max-width: 429px) {
    .clp-btn {
      min-height: 40px;
      height: 40px;
    }
    .clp-save-btn-compact .button-inner {
      height: 40px !important;
    }
  }

  .clp-btn-ghost {
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-btn-ghost-text);
    border: 1px solid var(--clp-border);
  }
  .clp-btn-ghost:hover:not(:disabled) {
    background: var(--clp-btn-ghost-hover);
    color: var(--clp-text-primary);
    border-color: var(--clp-input-hover);
  }
  .clp-btn-ghost:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .clp-btn-primary {
    background: var(--clp-primary);
    color: #FFFFFF;
    border: 1px solid transparent;
    box-shadow: 0 2px 6px var(--clp-primary-glow);
  }
  .clp-btn-primary:hover:not(:disabled) {
    background: var(--clp-primary-hover);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px var(--clp-primary-glow);
  }
  .clp-btn-primary:active:not(:disabled) {
    transform: translateY(0);
  }
  .clp-btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  /* 3D Primary Button (Same as Add Lead button) */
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
    background: linear-gradient(
      -135deg,
      rgba(5, 5, 5, 0.5),
      transparent 20%,
      transparent 100%
    );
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
    padding: 0 16px !important;
    height: 34px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(
      135deg,
      #1e293b,
      #0f172a
    );
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition:
      box-shadow 300ms ease,
      clip-path 250ms ease,
      background-image 250ms ease,
      transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 100em);
    box-shadow:
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
      0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
      0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1),
      -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5);
  }

  .primary-btn-3d:hover .button-inner {
    clip-path: inset(
      clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
        clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em
    );
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 13.5px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap !important;
    word-break: keep-all !important;
    flex-shrink: 0 !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
    user-select: none;
  }

  .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }

  .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }

  /* Compact header Save button variant */
  .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 13px !important;
  }
  .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 5px !important;
  }

  /* Vibrant 3D Blue Theme ONLY in Light Mode */
  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.45) !important;
    box-shadow:
      -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35),
      0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important;
  }

  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer {
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4),
      0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important;
  }

  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-save-btn-compact:hover .button-outer {
    box-shadow:
      0 0 0 0 rgba(30, 58, 138, 0.6),
      0 0 0 0 rgba(30, 58, 138, 0.4),
      0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }

  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 14px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 2px 8px rgba(37, 99, 235, 0.35),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important;
  }

  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 6px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 700 !important;
  }

  /* ── MAIN SCROLLABLE WORKSPACE ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 20px 24px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }

  .clp-container {
    width: 100%;
    max-width: 100%;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
    min-width: 0;
  }

  .clp-main-content-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 16px;
    align-items: flex-start;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  @media (max-width: 1023px) {
    .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .clp-form-column {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
  }

  /* ── LIVE SUMMARY SIDEBAR STYLES ── */
  .clp-live-summary-sidebar {
    position: sticky;
    top: 16px;
    margin-top: 48px;
    height: fit-content;
    max-height: calc(100vh - 110px);
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 14px;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: all 0.2s ease;
    box-sizing: border-box;
  }

  @media (max-width: 1100px) {
    .clp-live-summary-sidebar {
      margin-top: 0;
      max-height: none;
      height: auto;
    }
  }

  .clp-summary-header {
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    flex-shrink: 0;
  }

  .clp-summary-header-left {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }

  .clp-summary-sparkle-icon {
    color: #2563eb;
  }
  [data-theme="dark"] .clp-summary-sparkle-icon,
  html[data-theme="dark"] .clp-summary-sparkle-icon {
    color: #00A878;
  }

  .clp-summary-doctype-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 9999px;
    background: #eff6ff;
    color: #2563eb;
    border: 1px solid #bfdbfe;
    letter-spacing: 0.01em;
  }
  [data-theme="dark"] .clp-summary-doctype-badge,
  html[data-theme="dark"] .clp-summary-doctype-badge {
    background: rgba(0, 168, 120, 0.12);
    color: #34d399;
    border-color: rgba(0, 168, 120, 0.3);
  }

  /* Summary quick action buttons */
  .clp-summary-actions-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-subtle);
    flex-shrink: 0;
  }

  .clp-summary-action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 7px 4px;
    border-radius: 9px;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    cursor: pointer;
    transition: all 0.15s ease;
    text-decoration: none;
    color: var(--clp-text-secondary);
  }
  .clp-summary-action-btn:hover:not(:disabled) {
    border-color: #93c5fd;
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
  }
  .clp-summary-action-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  [data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled),
  html[data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled) {
    border-color: #00A878;
  }

  .clp-summary-action-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease;
  }
  .clp-summary-action-icon.call { color: #10b981; }
  .clp-summary-action-icon.email { color: #3b82f6; }
  .clp-summary-action-icon.edit { color: #8b5cf6; }
  .clp-summary-action-icon.delete { color: #ef4444; }

  .clp-summary-action-label {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
  }

  /* Summary accordion sections - internal scroll ONLY */
  .clp-summary-accordion-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px 14px;
    flex: 1 1 auto;
    min-height: 0;
    max-height: calc(100vh - 225px);
    overflow-y: auto !important;
    overflow-x: hidden;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: rgba(148, 163, 184, 0.5) transparent;
  }

  .clp-summary-accordion-list::-webkit-scrollbar {
    width: 5px;
  }
  .clp-summary-accordion-list::-webkit-scrollbar-track {
    background: transparent;
  }
  .clp-summary-accordion-list::-webkit-scrollbar-thumb {
    background-color: rgba(148, 163, 184, 0.4);
    border-radius: 4px;
  }
  .clp-summary-accordion-list::-webkit-scrollbar-thumb:hover {
    background-color: rgba(148, 163, 184, 0.7);
  }
  [data-theme="dark"] .clp-summary-accordion-list::-webkit-scrollbar-thumb,
  html[data-theme="dark"] .clp-summary-accordion-list::-webkit-scrollbar-thumb {
    background-color: rgba(255, 255, 255, 0.15);
  }

  .clp-summary-section-box {
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    background: var(--clp-card-bg);
    overflow: hidden;
    transition: border-color 0.18s ease;
  }
  .clp-summary-section-box.is-active-step {
    border-color: #93c5fd;
    box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.15);
  }
  [data-theme="dark"] .clp-summary-section-box.is-active-step,
  html[data-theme="dark"] .clp-summary-section-box.is-active-step {
    border-color: #00A878;
    box-shadow: 0 0 0 1px rgba(0, 168, 120, 0.2);
  }

  .clp-summary-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 12px;
    cursor: pointer;
    user-select: none;
    background: var(--clp-card-subtle);
    transition: background 0.15s ease;
  }
  .clp-summary-section-header:hover {
    background: var(--clp-card-hover);
  }

  .clp-summary-section-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }

  .clp-summary-count-badge {
    width: 19px;
    height: 19px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .clp-summary-count-badge.has-filled {
    background: #dbeafe;
    color: #1d4ed8;
  }
  [data-theme="dark"] .clp-summary-count-badge,
  html[data-theme="dark"] .clp-summary-count-badge {
    background: #1e293b;
    color: #94a3b8;
  }
  [data-theme="dark"] .clp-summary-count-badge.has-filled,
  html[data-theme="dark"] .clp-summary-count-badge.has-filled {
    background: rgba(0, 168, 120, 0.18);
    color: #34d399;
  }

  .clp-summary-section-body {
    padding: 8px 12px 10px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    border-top: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-bg);
  }

  .clp-summary-field-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    gap: 8px;
  }

  .clp-summary-field-label {
    color: var(--clp-text-muted);
    font-weight: 500;
    white-space: nowrap;
  }

  .clp-summary-field-val {
    font-weight: 600;
    color: var(--clp-text-primary);
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 140px;
  }
  .clp-summary-field-val.empty-val {
    color: var(--clp-text-muted);
    font-weight: 400;
  }

  .clp-summary-add-field-btn {
    margin-top: 4px;
    width: 100%;
    padding: 5px 8px;
    border-radius: 7px;
    background: transparent;
    border: 1px dashed var(--clp-border);
    color: var(--clp-text-secondary);
    font-size: 11px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .clp-summary-add-field-btn:hover {
    border-color: #93c5fd;
    color: #2563eb;
    background: #eff6ff;
  }
  [data-theme="dark"] .clp-summary-add-field-btn:hover,
  html[data-theme="dark"] .clp-summary-add-field-btn:hover {
    border-color: #00A878;
    color: #34d399;
    background: rgba(0, 168, 120, 0.1);
  }

  /* ── RESPONSIVE HORIZONTAL STEPPER (Reference 2 & 3 style - Full Width Expand) ── */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 0 0 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    position: relative;
    box-sizing: border-box;
    overflow-x: visible;
  }

  @media (min-width: 1280px) {
    .clp-stepper-bar {
      overflow-x: visible;
    }
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-stepper-bar {
      gap: 8px;
    }
    .clp-step-item {
      padding: 7px 10px;
    }
  }

  @media (max-width: 1279px) {
    .clp-stepper-bar {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none; /* Hide scrollbar for Chrome, Safari and Opera / Firefox */
      gap: 8px;
      padding-bottom: 8px;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none;
    }
    .clp-step-item {
      flex: 0 0 auto;
      min-width: 135px;
    }
  }

  @media (max-width: 767px) {
    .clp-stepper-bar {
      gap: 8px;
      padding-bottom: 6px;
    }
    .clp-step-item {
      flex: 0 0 auto;
      min-width: 130px;
      padding: 8px 12px;
      min-height: 40px;
    }
  }

  @media (max-width: 429px) {
    .clp-step-item {
      min-width: 125px;
      padding: 8px 10px;
      min-height: 44px;
    }
  }

  .clp-step-item {
    flex: 1 1 0;
    min-width: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 10px;
    background: #FFFFFF;
    border: 1px solid var(--clp-border);
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    position: relative;
    z-index: 1;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box;
    flex-shrink: 0;
  }

  [data-theme="dark"] .clp-step-item,
  html[data-theme="dark"] .clp-step-item {
    background: var(--clp-card-bg);
  }

  .clp-step-item:hover {
    border-color: #cbd5e1;
    transform: translateY(-1px);
    box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06);
  }

  /* Active step: soft highlighted background and border */
  .clp-step-item.active {
    background: #eff6ff;
    border-color: #93c5fd;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15);
  }
  [data-theme="dark"] .clp-step-item.active,
  html[data-theme="dark"] .clp-step-item.active {
    background: linear-gradient(rgba(0, 168, 120, 0.18), rgba(0, 168, 120, 0.18)), var(--clp-card-bg);
    border-color: #00A878;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.2);
  }

  /* Completed step: clean white or soft tint with blue/primary circle check */
  .clp-step-item.completed {
    background: #ffffff;
    border-color: #e2e8f0;
  }
  .clp-step-item.completed.active {
    background: #eff6ff;
    border-color: #93c5fd;
  }
  [data-theme="dark"] .clp-step-item.completed,
  html[data-theme="dark"] .clp-step-item.completed {
    background: var(--clp-card-bg);
    border-color: #263445;
  }
  [data-theme="dark"] .clp-step-item.completed.active,
  html[data-theme="dark"] .clp-step-item.completed.active {
    background: linear-gradient(rgba(0, 168, 120, 0.14), rgba(0, 168, 120, 0.14)), var(--clp-card-bg);
    border-color: #00A878;
  }

  /* Circular Badge */
  .clp-step-badge {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #64748b;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.2s ease;
  }

  [data-theme="dark"] .clp-step-badge,
  html[data-theme="dark"] .clp-step-badge {
    background: #1e293b;
    color: #94a3b8;
  }

  /* Active badge without complete */
  .clp-step-item.active .clp-step-badge {
    background: #2563eb;
    color: #FFFFFF;
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-badge,
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge {
    background: #00A878;
    color: #FFFFFF;
  }

  /* Completed badge: solid blue circular check in light mode, emerald green in dark mode */
  .clp-step-item.completed .clp-step-badge {
    background: #2563eb;
    color: #FFFFFF;
  }
  [data-theme="dark"] .clp-step-item.completed .clp-step-badge,
  html[data-theme="dark"] .clp-step-item.completed .clp-step-badge {
    background: #00A878;
    color: #FFFFFF;
  }

  .clp-step-info {
    min-width: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .clp-step-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clp-step-item.active .clp-step-title {
    color: #1d4ed8;
    font-weight: 700;
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-title,
  html[data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34d399;
  }

  .clp-step-desc {
    display: none;
  }

  /* ── SECTION CARD CONTAINER ── */
  .clp-section-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    transition: all 0.2s ease;
    overflow: visible;
  }

  .clp-section-card.is-collapsed {
    overflow: hidden;
    border-radius: 10px;
  }

  .clp-section-card:hover {
    border-color: var(--clp-input-hover);
  }

  .clp-section-header {
    padding: 12px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    user-select: none;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    border-radius: 9px 9px 0 0;
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-section-header {
      padding: 10px 16px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-section-header {
      padding: 10px 16px;
    }
  }

  @media (max-width: 767px) {
    .clp-section-header {
      padding: 10px 14px;
    }
  }

  @media (max-width: 429px) {
    .clp-section-header {
      padding: 8px 12px;
    }
    .clp-section-title {
      font-size: 12.5px;
    }
    .clp-section-desc {
      font-size: 11px;
    }
  }

  .clp-section-card.is-collapsed .clp-section-header {
    border-bottom: none !important;
    border-radius: 9px !important;
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25);
    flex-shrink: 0;
  }
  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge {
    border: 1px solid rgba(0, 168, 120, 0.25);
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    letter-spacing: -0.01em;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    word-break: break-word;
  }

  .clp-section-desc {
    font-size: 11.5px;
    color: var(--clp-text-secondary);
    margin: 0;
    word-break: break-word;
  }

  .clp-section-toggle-btn {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-text-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--clp-border);
    transition: all 0.15s ease;
    flex-shrink: 0;
  }
  .clp-section-toggle-btn:hover {
    color: var(--clp-text-primary);
    background: var(--clp-btn-ghost-hover);
  }

  .clp-section-body {
    padding: 20px 22px 22px;
    box-sizing: border-box;
    width: 100%;
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-section-body {
      padding: 18px 18px 20px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-section-body {
      padding: 16px 18px 18px;
    }
  }

  @media (max-width: 767px) {
    .clp-section-body {
      padding: 16px;
    }
  }

  @media (max-width: 429px) {
    .clp-section-body {
      padding: 12px;
    }
  }

  /* ── SECTION FOOTER & WIZARD NAVIGATION ── */
  .clp-section-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 14px;
    margin-top: 16px;
    border-top: 1px solid var(--clp-border-subtle);
    background: transparent;
    box-sizing: border-box;
    gap: 12px;
    width: 100%;
  }

  @media (max-width: 429px) {
    .clp-section-footer {
      flex-wrap: wrap;
      gap: 10px;
    }
    .clp-section-footer .clp-btn {
      flex: 1 1 120px;
      min-height: 44px;
      font-size: 13px;
    }
  }

  /* ── RESPONSIVE 3-COLUMN FIELD GRID ── */
  .clp-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px 18px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  @media (max-width: 1279px) {
    .clp-grid-3 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px 16px;
    }
  }

  @media (max-width: 767px) {
    .clp-grid-3 {
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
    }
  }

  /* ── FORM GROUPS & CONTROLS ── */
  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .clp-form-group.col-span-2 {
    grid-column: span 2;
  }

  .clp-form-group.col-span-3 {
    grid-column: span 3;
  }

  @media (max-width: 1279px) {
    .clp-form-group.col-span-3 {
      grid-column: span 2;
    }
  }

  @media (max-width: 767px) {
    .clp-form-group.col-span-2,
    .clp-form-group.col-span-3 {
      grid-column: span 1;
    }
  }

  .clp-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    letter-spacing: 0.01em;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0;
  }

  .clp-required-star {
    color: #EF4444;
    font-weight: 700;
    margin-left: 2px;
  }

  .clp-input,
  .clp-select,
  .searchable-input {
    height: 38px;
    padding: 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 7px;
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 13px;
    font-family: inherit;
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
  }
  
  div.clp-input {
    display: flex;
    align-items: center;
  }


  .clp-input:hover,
  .clp-select:hover,
  .searchable-input:hover {
    border-color: var(--clp-input-hover);
  }

  .clp-input:focus,
  .clp-select:focus,
  .searchable-input:focus {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
  }

  .clp-input::placeholder,
  .searchable-input::placeholder {
    color: var(--clp-text-muted);
  }

  .clp-input[disabled],
  .clp-select[disabled],
  .searchable-input[disabled] {
    opacity: 0.65;
    cursor: not-allowed;
    background: var(--clp-card-subtle);
  }

  /* ── PREFIX / SUFFIX INPUT WRAPPER ── */
  .clp-input-prefix-wrapper {
    display: flex;
    align-items: center;
    position: relative;
    width: 100%;
  }

  .clp-input-prefix {
    position: absolute;
    left: 10px;
    color: var(--clp-text-muted);
    font-size: 12.5px;
    font-weight: 600;
    pointer-events: none;
    display: flex;
    align-items: center;
  }

  .clp-input-with-prefix {
    padding-left: 30px !important;
  }

  .clp-input-suffix {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--clp-text-muted);
    font-size: 12.5px;
    pointer-events: none;
    display: flex;
    align-items: center;
  }

  .clp-input-with-suffix {
    padding-right: 32px !important;
  }

  /* ── SAAS SWITCH TOGGLE ── */
  .clp-toggle-box {
    height: 38px;
    padding: 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 7px;
    background: var(--clp-input-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    transition: all 0.15s ease;
    box-sizing: border-box;
    width: 100%;
  }
  .clp-toggle-box:hover {
    border-color: var(--clp-input-hover);
  }

  .clp-toggle-desc {
    font-size: 11.5px;
    color: var(--clp-text-muted);
    user-select: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clp-switch {
    width: 36px;
    height: 20px;
    border-radius: 9999px;
    background: var(--clp-border);
    position: relative;
    transition: background 0.2s ease;
    flex-shrink: 0;
  }

  .clp-switch.checked {
    background: var(--clp-primary);
  }

  .clp-switch-handle {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #FFFFFF;
    position: absolute;
    top: 2px;
    left: 2px;
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  }

  .clp-switch.checked .clp-switch-handle {
    transform: translateX(16px);
  }

  /* ── CUSTOM FIELDS BUILDER CARD ── */
  .clp-custom-fields-empty {
    border: 2px dashed var(--clp-border);
    border-radius: 10px;
    padding: 28px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    background: var(--clp-card-subtle);
    text-align: center;
  }

  /* ── REVIEW & SAVE SUMMARY CARDS ── */
  .clp-review-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  @media (max-width: 767px) {
    .clp-review-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }
  }

  .clp-review-card {
    background: var(--clp-card-subtle);
    border: 1px solid var(--clp-border);
    border-radius: 9px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .clp-review-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--clp-border);
    padding-bottom: 6px;
  }

  .clp-review-card-title {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .clp-review-edit-btn {
    background: none;
    border: none;
    color: var(--clp-primary);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    border-radius: 4px;
  }
  .clp-review-edit-btn:hover {
    background: var(--clp-primary-tint);
  }

  .clp-review-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
  }

  .clp-review-label {
    color: var(--clp-text-muted);
  }

  .clp-review-value {
    color: var(--clp-text-primary);
    font-weight: 600;
    max-width: 60%;
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* ── DROPDOWNS & AUTOCOMPLETE ── */
  .searchable-wrapper {
    position: relative;
    width: 100%;
    z-index: 20;
  }
  .searchable-wrapper:focus-within {
    z-index: 100;
  }

  .dropdown-list {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--clp-header-bg);
    border: 1px solid var(--clp-border);
    border-radius: 7px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    max-height: 250px;
    overflow-y: auto;
    padding: 4px 0;
  }

  .dropdown-item {
    padding: 8px 12px;
    cursor: pointer;
    font-size: 12.5px;
    color: var(--clp-text-primary);
    border-bottom: 1px solid var(--clp-border-subtle);
    transition: background 0.12s ease;
    min-height: 36px;
    display: flex;
    align-items: center;
    box-sizing: border-box;
  }
  .dropdown-item:last-child {
    border-bottom: none;
  }
  .dropdown-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* ── COUNTRY CODE SELECTOR ── */
  .country-code-trigger {
    width: 80px;
    height: 38px;
    border: 1px solid var(--clp-input-border);
    border-right: none;
    border-radius: 7px 0 0 7px;
    background: var(--clp-card-subtle);
    color: var(--clp-text-primary);
    font-size: 12.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
  }

  .country-code-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: 140px;
    background: var(--clp-header-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 100;
    box-shadow: var(--clp-card-elevated-shadow);
  }

  .country-code-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 12px;
    outline: none;
  }

  .country-code-item {
    padding: 7px 10px;
    font-size: 12px;
    color: var(--clp-text-primary);
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .country-code-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* DatePicker Full Width & Elevated Popper */
  .react-datepicker-wrapper,
  .react-datepicker__input-container {
    display: block;
    width: 100%;
  }

  .react-datepicker-popper {
    z-index: 99999 !important;
  }

  .react-datepicker {
    font-family: inherit !important;
    background-color: var(--clp-header-bg) !important;
    border: 1px solid var(--clp-border) !important;
    border-radius: 12px !important;
    box-shadow: 0 16px 36px -4px rgba(0, 0, 0, 0.2), 0 8px 16px -6px rgba(0, 0, 0, 0.1) !important;
    overflow: hidden !important;
  }

  .react-datepicker__header {
    background-color: var(--clp-card-subtle) !important;
    border-bottom: 1px solid var(--clp-border) !important;
    padding-top: 10px !important;
  }

  .react-datepicker__current-month,
  .react-datepicker-time__header {
    color: var(--clp-text-primary) !important;
    font-weight: 700 !important;
    font-size: 13.5px !important;
  }

  .react-datepicker__day-name {
    color: var(--clp-text-muted) !important;
    font-weight: 600 !important;
    font-size: 11px !important;
    width: 32px !important;
    line-height: 32px !important;
    margin: 2px !important;
  }

  .react-datepicker__day {
    color: var(--clp-text-primary) !important;
    font-size: 12.5px !important;
    width: 32px !important;
    line-height: 32px !important;
    margin: 2px !important;
    border-radius: 8px !important;
    transition: all 0.15s ease !important;
  }

  .react-datepicker__day:hover {
    background-color: var(--clp-primary-tint) !important;
    color: var(--clp-primary) !important;
  }

  .react-datepicker__day--selected,
  .react-datepicker__day--keyboard-selected {
    background-color: var(--clp-primary) !important;
    color: #FFFFFF !important;
    font-weight: 700 !important;
  }

  .react-datepicker__day--today {
    font-weight: 700 !important;
    border: 1px solid var(--clp-primary) !important;
  }

  .react-datepicker__day--outside-month {
    color: var(--clp-text-muted) !important;
    opacity: 0.4 !important;
  }

  .react-datepicker__navigation {
    top: 8px !important;
  }

  .react-datepicker__navigation-icon::before {
    border-color: var(--clp-text-secondary) !important;
  }

  .react-datepicker__triangle {
    display: none !important;
  }

  /* ── SUB-MODALS OVERLAY ── */
  .sub-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .adv-search-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
  }

  .adv-search-modal {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 14px;
    width: 540px;
    max-width: 90vw;
    box-shadow: var(--clp-card-elevated-shadow);
    overflow: hidden;
  }

  @media (max-width: 600px) {
    .adv-search-modal {
      width: calc(100vw - 24px);
      max-width: calc(100vw - 24px);
      margin: 12px;
    }
    .adv-search-body {
      padding: 14px;
    }
    .adv-search-header {
      padding: 12px 16px;
    }
  }

  .adv-search-header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--clp-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .adv-search-header h4 {
    font-size: 15px;
    font-weight: 700;
    color: var(--clp-text-primary);
    margin: 0;
  }

  .adv-search-close {
    background: none;
    border: none;
    color: var(--clp-text-muted);
    font-size: 20px;
    cursor: pointer;
  }

  .adv-search-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .adv-search-input {
    height: 40px;
    padding: 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 8px;
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 13.5px;
    width: 100%;
    outline: none;
  }

  .adv-search-results {
    max-height: 200px;
    overflow-y: auto;
    border: 1px solid var(--clp-border);
    border-radius: 8px;
  }

  .adv-search-result-item {
    padding: 10px 14px;
    font-size: 13px;
    color: var(--clp-text-primary);
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
  }
  .adv-search-result-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* ------ CUSTOM OVERRIDES REMOVED TO USE LEAD PAGE DESIGN ------ */
  
  /* Items table spacing */
  .items-table th, .items-table td {
    padding: 12px !important;
  }
  .items-table {
    margin-top: -12px;
  }
`;

export default function StockEntryDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [entry, setEntry] = useState(null);
    const [warehouses, setWarehouses] = useState({});

    useEffect(() => {
        fetchWarehouses().then(() => fetchEntry());
    }, [id]);

    const fetchWarehouses = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses/`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                const data = await res.json();
                const map = {};
                data.forEach(w => map[w.id] = w.warehouse_name);
                setWarehouses(map);
            }
        } catch (e) { console.error(e); }
    };

    const fetchEntry = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/stock-entries/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                setEntry(await res.json());
            }
        } catch (e) { console.error(e); }
    };

    const handleSubmit = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/stock-entries/${id}/submit`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) fetchEntry();
            else {
                const err = await res.json();
                alert(JSON.stringify(err));
            }
        } catch (e) { console.error(e); }
    };

    const handleCancel = async () => {
        if (!window.confirm("Are you sure you want to cancel this entry? This will reverse the stock transaction.")) return;
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/stock-entries/${id}/cancel`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) fetchEntry();
            else {
                const err = await res.json();
                alert(JSON.stringify(err));
            }
        } catch (e) { console.error(e); }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "Draft": return "status-draft";
            case "Submitted": return "status-submitted";
            case "Cancelled": return "status-cancelled";
            default: return "status-draft";
        }
    };

    if (!entry) return <div style={{ padding: "20px" }}>Loading...</div>;

    const showSourceWarehouse = ["Material Issue", "Material Transfer"].includes(entry.entry_type);
    const showTargetWarehouse = ["Material Receipt", "Material Transfer"].includes(entry.entry_type);

    return (
        <>
            <style>{css}</style>
            <div className="clp-page">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button type="button" className="uiverse-back-btn" onClick={() => navigate("/stock-entries")}>
                            <div className="green-box">
                                <ArrowLeft className="back-arrow-icon" />
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            <div className="clp-title-row">
                                <h1 className="clp-title">{entry.id}</h1>
                                <span className="clp-status-pill">
                                    <span className="clp-status-dot" style={{ background: entry.status === 'Draft' ? '#F59E0B' : entry.status === 'Submitted' ? '#3B82F6' : '#EF4444' }} />
                                    {entry.status}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="clp-header-actions">
                        {entry.status === "Draft" && (
                            <>
                                <button type="button" className="clp-btn clp-btn-secondary" style={{ marginRight: '10px' }} onClick={() => navigate(`/stock-entries/edit/${id}`)}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
                                    Edit
                                </button>
                                <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmit}>
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <Check size={13} strokeWidth={2.5} />
                                                Submit
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </>
                        )}
                        {entry.status === "Submitted" && (
                            <button type="button" className="clp-btn clp-btn-ghost" style={{ color: 'var(--clp-danger, #ef4444)' }} onClick={handleCancel}>
                                Cancel Entry
                            </button>
                        )}
                    </div>
                </header>

                <main className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-form-column">

                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">General Details</h2>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div className="clp-grid-3">
                                        <div className="clp-form-group">
                                            <label className="clp-label">Series</label>
                                            <div className="clp-input" style={{ background: 'var(--clp-card-subtle)' }}>{entry.series || "Not Set"}</div>
                                        </div>
                                        <div className="clp-form-group">
                                            <label className="clp-label">Entry Type</label>
                                            <div className="clp-input" style={{ background: 'var(--clp-card-subtle)' }}>{entry.entry_type}</div>
                                        </div>
                                        <div className="clp-form-group">
                                            <label className="clp-label">Remarks</label>
                                            <div className="clp-input" style={{ background: 'var(--clp-card-subtle)' }}>{entry.remarks || "-"}</div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Posting Info</h2>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div className="clp-grid-3">
                                        <div className="clp-form-group">
                                            <label className="clp-label">Posting Date</label>
                                            <div className="clp-input" style={{ background: 'var(--clp-card-subtle)' }}>{entry.posting_date}</div>
                                        </div>
                                        <div className="clp-form-group">
                                            <label className="clp-label">Created By</label>
                                            <div className="clp-input" style={{ background: 'var(--clp-card-subtle)' }}>{entry.created_by || "-"}</div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Items</h2>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div style={{ overflowX: 'auto', width: '100%' }}>
                                        <table className="items-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                            <thead>
                                                <tr style={{ background: 'var(--clp-card-subtle)', borderBottom: '1px solid var(--clp-border)' }}>
                                                    <th style={{ padding: '12px', textAlign: 'center', color: 'var(--clp-text-muted)', width: '40px' }}>No.</th>
                                                    {showSourceWarehouse && <th style={{ padding: '12px', textAlign: 'left', color: 'var(--clp-text-muted)' }}>Source Warehouse</th>}
                                                    {showTargetWarehouse && <th style={{ padding: '12px', textAlign: 'left', color: 'var(--clp-text-muted)' }}>Target Warehouse</th>}
                                                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--clp-text-muted)' }}>Item Code</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--clp-text-muted)', width: '80px' }}>UOM</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--clp-text-muted)', width: '100px' }}>Qty</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--clp-text-muted)', width: '120px' }}>Basic Rate</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--clp-text-muted)', width: '120px' }}>Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {entry.items.map((item, idx) => (
                                                    <tr key={idx} style={{ borderBottom: '1px solid var(--clp-border)' }}>
                                                        <td style={{ padding: '12px', textAlign: 'center', color: 'var(--clp-text-muted)' }}>{idx + 1}</td>
                                                        {showSourceWarehouse && (
                                                            <td style={{ padding: '12px', color: 'var(--clp-text-primary)' }}>{warehouses[item.source_warehouse_id] || item.source_warehouse_id || "-"}</td>
                                                        )}
                                                        {showTargetWarehouse && (
                                                            <td style={{ padding: '12px', color: 'var(--clp-text-primary)' }}>{warehouses[item.target_warehouse_id] || item.target_warehouse_id || "-"}</td>
                                                        )}
                                                        <td style={{ padding: '12px', color: 'var(--clp-text-primary)', fontWeight: 500 }}>{item.item_code}</td>
                                                        <td style={{ padding: '12px', color: 'var(--clp-text-primary)' }}>{item.uom || "-"}</td>
                                                        <td style={{ padding: '12px', color: 'var(--clp-text-primary)' }}>{item.qty}</td>
                                                        <td style={{ padding: '12px', color: 'var(--clp-text-primary)' }}>{item.valuation_rate}</td>
                                                        <td style={{ padding: '12px', color: 'var(--clp-text-primary)' }}>{item.amount}</td>
                                                    </tr>
                                                ))}
                                                {entry.items.length === 0 && (
                                                    <tr>
                                                        <td colSpan="8" style={{ padding: '24px', textAlign: 'center', color: 'var(--clp-text-muted)' }}>No items found in this entry</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </section>

                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
