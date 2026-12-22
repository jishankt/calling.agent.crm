import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias as getRawAlias, pluralize } from "../../utils/doctypeAliases";
import UniversalNotificationCenter from "../notifications/UniversalNotificationCenter";
import UniversalNotificationToasts from "../notifications/UniversalNotificationToasts";
import OctopusEyeTracker from "../common/OctopusEyeTracker";
import octopusWordmark from "../../assets/octopus_suites_wordmark.png";

const getDoctypeAlias = (name) => {
  const alias = getRawAlias(name) || name;
  return alias.charAt(0).toUpperCase() + alias.slice(1);
};

const navbarCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  .navbar {
    position: sticky;
    top: 0;
    z-index: 100000;
    background: #0b0f19;
    border-bottom: 1px solid #1f2937;
    box-shadow: 0 1px 4px 0 rgba(0, 0, 0, 0.4);
    padding: 0 24px;
    height: 64px;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    font-family: 'Plus Jakarta Sans', sans-serif;
    transition: background 0.3s, border-color 0.3s;
  }

  .navbar-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
    gap: 18px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  /* Left: Logo + Path */
  .navbar-left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 0 1 auto;
    min-width: 0;
  }

  .navbar-logo {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
    cursor: pointer;
    text-decoration: none !important;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .navbar-logo:hover {
    transform: translateY(-1px);
    opacity: 0.95;
  }

  .navbar-brand-logo-img {
    height: 30px;
    width: auto;
    max-height: 32px;
    object-fit: contain;
    display: block;
    flex-shrink: 0;
  }

  .logo-text {
    font-family: 'Sora', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.01em;
  }

  .navbar-wordmark-img {
    height: 23px;
    width: auto;
    max-width: 145px;
    object-fit: contain;
    display: block;
    flex-shrink: 0;
    filter: brightness(0) invert(1);
    user-select: none;
    pointer-events: none;
  }

  .page-path {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
  }

  .path-arrow {
    color: rgba(255, 255, 255, 0.4);
    display: flex;
    align-items: center;
    font-size: 13px;
    user-select: none;
    padding: 0 2px;
    flex-shrink: 0;
  }

  .path-item {
    font-size: 13.5px;
    font-weight: 500;
    color: #9ca3af;
    cursor: pointer;
    padding: 5px 8px;
    border-radius: 10px;
    text-decoration: none !important;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    white-space: nowrap;
    flex-shrink: 1;
    overflow: hidden;
  }

  .path-home-icon {
    flex-shrink: 0;
  }

  .path-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }

  .path-item:hover {
    color: #ffffff !important;
    background: rgba(255, 255, 255, 0.08);
  }

  .path-item.active {
    color: #ffffff !important;
    font-weight: 700;
    background: transparent;
    cursor: default;
  }

  .path-item.active:hover {
    color: #ffffff !important;
    background: transparent;
  }

  .nav-divider {
    width: 1px;
    height: 24px;
    background-color: #1f2937;
    margin: 0 4px;
    flex-shrink: 0;
  }

  /* Right Section */
  .navbar-right {
    display: flex;
    align-items: center;
    gap: 14px;
    flex: 1 1 auto;
    min-width: 0;
    justify-content: flex-end;
  }

  /* Search Section */
  .nav-search-container {
    position: relative;
    flex: 0 1 320px;
    width: 100%;
    min-width: 140px;
    max-width: 360px;
  }

  .nav-search-wrapper {
    display: flex;
    align-items: center;
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 8px;
    padding: 0 12px;
    height: 36px;
    gap: 8px;
    min-width: 0;
    width: 100%;
    max-width: 320px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-sizing: border-box;
  }

  .nav-search-wrapper:focus-within {
    background: #111827;
    border-color: #a855f7;
    box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.2);
  }

  .nav-search-icon {
    color: #9ca3af;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    flex-shrink: 0;
  }

  .nav-search-wrapper:focus-within .nav-search-icon {
    color: #a855f7;
  }

  .nav-search-input {
    flex: 1;
    border: none !important;
    border-width: 0 !important;
    background: transparent !important;
    background-color: transparent !important;
    font-size: 13.5px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-weight: 500;
    outline: none !important;
    box-shadow: none !important;
    color: #ffffff;
    height: 100% !important;
    padding: 0 !important;
    margin: 0 !important;
    width: 100%;
    -webkit-appearance: none;
    appearance: none;
  }

  .nav-search-input::placeholder {
    color: #6b7280;
  }

  .nav-search-shortcut {
    display: flex;
    align-items: center;
    gap: 2px;
    background: #1f2937;
    border-radius: 4px;
    padding: 2px 6px;
  }
  .nav-search-shortcut kbd {
    font-size: 10px;
    color: #9ca3af;
    font-family: inherit;
    font-weight: 500;
  }

  .nav-clear-search {
    background: #1f2937;
    border: none;
    cursor: pointer;
    color: #9ca3af;
    width: 22px;
    height: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    font-size: 9px;
    font-weight: 800;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .nav-clear-search:hover {
    background: #374151;
    color: #ffffff;
    transform: scale(1.05);
  }

  /* Search Dropdown */
  .nav-search-dropdown {
    position: absolute;
    top: calc(100% + 12px);
    right: 0;
    width: 360px;
    max-width: 90vw;
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 16px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
    max-height: 480px;
    overflow-y: auto;
    z-index: 1100;
    padding: 8px;
    animation: slideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes slideUp {
    from { transform: translateY(12px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  .nav-search-section { padding: 8px 0; }

  .nav-search-section-title {
    padding: 8px 16px;
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #9ca3af;
  }

  .nav-search-item {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 10px 16px;
    cursor: pointer;
    border-radius: 12px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    margin: 2px 4px;
  }

  .nav-search-item:hover {
    background: rgba(168, 85, 247, 0.1);
  }

  .nav-search-item-icon {
    width: 36px;
    height: 36px;
    background: #1f2937;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #a855f7;
    font-size: 15px;
    font-weight: 700;
    flex-shrink: 0;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .nav-search-item:hover .nav-search-item-icon {
    background: #a855f7;
    color: white;
    transform: scale(1.05);
  }

  .nav-search-item-info {
    flex: 1;
  }

  .nav-search-item-title {
    font-size: 13.5px;
    font-weight: 600;
    color: #ffffff;
  }

  .nav-search-item-path {
    font-size: 11.5px;
    color: #9ca3af;
    margin-top: 1px;
  }

  /* User Profile */
  .user-profile {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    padding: 5px 8px;
    border-radius: 16px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    background: transparent;
    border: 1.5px solid transparent;
    flex-shrink: 0;
    white-space: nowrap;
  }

  .user-profile:hover {
    background: #111827;
    border-color: #1f2937;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
  }

  .user-avatar {
    width: 36px;
    height: 36px;
    background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 700;
    font-size: 15px;
    font-family: 'Sora', sans-serif;
    flex-shrink: 0;
    box-shadow: 0 4px 10px rgba(168, 85, 247, 0.3);
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .user-profile:hover .user-avatar {
    transform: translateY(-0.5px);
    box-shadow: 0 6px 12px rgba(168, 85, 247, 0.4);
  }

  .user-info-text {
    text-align: left;
  }

  .user-name {
    font-size: 12.5px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.1px;
  }

  .user-role {
    font-size: 9px;
    color: #9ca3af;
    margin-top: 1px;
    text-transform: uppercase;
    font-weight: 700;
    display: block;
    letter-spacing: 0.5px;
  }

  .dropdown-arrow {
    color: #9ca3af;
    font-size: 10px;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    margin-right: 8px;
    display: flex;
    align-items: center;
  }

  .dropdown-arrow.open {
    transform: rotate(180deg);
    color: #a855f7;
  }

  /* User Dropdown */
  .user-dropdown {
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    background: #111827;
    border: 1px solid #263044;
    border-radius: 16px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
    width: 280px;
    overflow: hidden;
    z-index: 1100;
    padding: 6px;
    animation: slideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .user-dropdown-header {
    padding: 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid #263044;
  }

  .user-dropdown-avatar {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 700;
    font-size: 16px;
    font-family: 'Inter', sans-serif;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(168, 85, 247, 0.3);
  }

  .user-dropdown-info {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    text-align: left;
  }

  .user-dropdown-name {
    font-size: 14px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-dropdown-email {
    font-size: 12px;
    color: #9ca3af;
    margin-top: 1px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-dropdown-menu {
    padding: 6px 0;
  }

  .user-dropdown-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    cursor: pointer;
    transition: all 0.15s ease;
    color: #ffffff;
    font-size: 13.5px;
    font-weight: 500;
    border-radius: 8px;
  }

  .user-dropdown-item:hover {
    background: #1f2937;
    color: #ffffff;
  }

  .user-dropdown-item svg {
    color: #9ca3af;
    transition: color 0.15s ease;
    flex-shrink: 0;
  }

  .user-dropdown-item:hover svg {
    color: #ffffff;
  }

  .user-dropdown-divider {
    height: 1px;
    background: #263044;
    margin: 4px 6px;
  }

  .logout-item {
    color: #ef4444;
  }

  .logout-item:hover {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
  }

  .logout-item svg {
    color: #ef4444;
  }

  .logout-item:hover svg {
    color: #f87171;
  }

  /* ── RESPONSIVE MOBILE SEARCH BUTTON & ROW 2 ── */
  .nav-mobile-search-btn {
    display: none;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: 10px;
    background: #111827;
    border: 1px solid #1f2937;
    color: #9ca3af;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    padding: 0;
    flex-shrink: 0;
  }
  .nav-mobile-search-btn:hover {
    background: #1f2937;
    color: #ffffff;
    border-color: #374151;
  }

  /* ── GLOBAL THEME TOGGLE (ORIGINAL NEUMORPHIC 3D BUTTON) ── */
  .neumorphic-toggle-wrapper {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .toggle {
    display: inline-block;
    position: relative;
    height: 40px;
    width: 40px;
  }

  .toggle:before {
    box-shadow: 0;
    border-radius: 84.5px;
    background: #fff;
    position: absolute;
    margin-left: -18px;
    margin-top: -18px;
    opacity: 0.15;
    height: 36px;
    width: 36px;
    left: 50%;
    top: 50%;
    content: '';
  }

  /* Light Theme Toggle Button Styling */
  [data-theme="light"] .toggle .button {
    background: #eaeaea;
    box-shadow: 0 6px 12px -2px rgba(0, 0, 0, 0.3), inset 0 -2px 3px -1px rgba(0, 0, 0, 0.2), 0 -4px 8px -1px rgba(255, 255, 255, 0.6), inset 0 2px 3px -1px rgba(255, 255, 255, 0.2), inset 0 0 4px 1px rgba(255, 255, 255, 0.8), inset 0 10px 15px 0 rgba(255, 255, 255, 0.2);
  }

  [data-theme="light"] .toggle .label {
    color: rgba(217, 70, 239, 0.9);
  }

  /* Dark Theme Toggle Button Styling */
  .toggle .button {
    transition: all 300ms cubic-bezier(0.23, 1, 0.32, 1);
    box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.8), inset 0 1px 2px rgba(255, 255, 255, 0.15), inset 0 -3px 6px rgba(0, 0, 0, 0.5);
    border-radius: 68.8px;
    position: absolute;
    background: #1e293b;
    margin-left: -17px;
    margin-top: -17px;
    display: block;
    height: 34px;
    width: 34px;
    left: 50%;
    top: 50%;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .toggle .label {
    transition: color 300ms ease-out, transform 300ms ease-out;
    line-height: 40px;
    text-align: center;
    position: absolute;
    font-weight: 700;
    font-size: 16px;
    display: block;
    opacity: 0.9;
    height: 100%;
    width: 100%;
    color: #ffffff;
    pointer-events: none;
    user-select: none;
    left: 0;
    top: 0;
  }

  .toggle input {
    opacity: 0;
    position: absolute;
    cursor: pointer;
    z-index: 5;
    height: 100%;
    width: 100%;
    left: 0;
    top: 0;
    margin: 0;
  }

  .toggle input:active ~ .button {
    filter: blur(0.5px);
    box-shadow: 0 4px 10px -2px rgba(0, 0, 0, 0.6), inset 0 2px 8px rgba(0, 0, 0, 0.8);
  }

  .toggle input:active ~ .label {
    font-size: 15px;
    opacity: 0.7;
  }

  .navbar-row2 {
    display: none;
    width: 100%;
    padding: 6px 0 8px;
    border-top: 1px solid rgba(31, 41, 55, 0.6);
  }

  .page-path-row2 {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .page-path-row2::-webkit-scrollbar {
    display: none;
  }

  .navbar-trial-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap !important;
    flex-shrink: 0 !important;
    border-radius: 9999px;
    font-weight: 600;
    line-height: 1.2;
    cursor: default;
    user-select: none;
    background: rgba(37, 99, 235, 0.12);
    border: 1px solid rgba(59, 130, 246, 0.3);
    color: #60a5fa;
    padding: 5px 12px;
    font-size: 12px;
  }

  .navbar-trial-dot-container {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .navbar-trial-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: #3b82f6;
    display: inline-block;
  }

  .navbar-trial-text {
    white-space: nowrap !important;
    display: inline-block;
  }

  .navbar-trial-compact-text {
    display: none;
    white-space: nowrap !important;
  }

  /* ─────────────────────────────────────────────────────────────
     1. ≥1600px — LARGE DESKTOP
  ───────────────────────────────────────────────────────────── */
  @media (min-width: 1600px) {
    .navbar {
      height: 70px;
      padding: 0 32px;
    }
    .navbar-container {
      gap: 24px;
    }
    .navbar-brand-logo-img {
      height: 34px !important;
    }
    .logo-text {
      font-size: 20px;
    }
    .path-item {
      font-size: 15px;
      padding: 6px 10px;
    }
    .path-home-icon {
      width: 16px;
      height: 16px;
    }
    .navbar-trial-badge {
      font-size: 13px;
      padding: 6px 14px;
      border-radius: 20px;
    }
    .nav-search-container {
      max-width: 420px;
    }
    .nav-search-wrapper {
      height: 44px;
      padding: 0 14px;
    }
    .nav-search-input {
      font-size: 14.5px;
    }
    .nav-search-icon svg {
      width: 20px;
      height: 20px;
    }
    .toggle {
      width: 44px;
      height: 44px;
    }
    .toggle .button {
      width: 38px;
      height: 38px;
      margin-left: -19px;
      margin-top: -19px;
    }
    .toggle:before {
      width: 40px;
      height: 40px;
      margin-left: -20px;
      margin-top: -20px;
    }
    .toggle .label {
      line-height: 44px;
      font-size: 18px;
    }
    .user-profile {
      padding: 6px 12px 6px 8px;
      height: 48px;
      gap: 10px;
      border-radius: 16px;
    }
    .user-avatar {
      width: 38px;
      height: 38px;
      font-size: 16px;
    }
    .user-name {
      font-size: 13.5px;
    }
    .user-role {
      font-size: 9.5px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     2. 1440px – 1599px — DESKTOP
  ───────────────────────────────────────────────────────────── */
  @media (min-width: 1440px) and (max-width: 1599px) {
    .navbar {
      height: 66px;
      padding: 0 24px;
    }
    .navbar-container {
      gap: 18px;
    }
    .navbar-right {
      gap: 14px;
    }
    .navbar-brand-logo-img {
      height: 32px !important;
    }
    .logo-text {
      font-size: 19px;
    }
    .path-item {
      font-size: 13.5px;
      padding: 5px 9px;
    }
    .navbar-trial-badge {
      font-size: 12px;
      padding: 5px 11px;
    }
    .nav-search-container {
      max-width: 340px;
    }
    .nav-search-wrapper {
      height: 40px;
    }
    .nav-search-input {
      font-size: 13.5px;
    }
    .toggle {
      width: 42px;
      height: 42px;
    }
    .user-profile {
      height: 44px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     3. 1280px – 1439px — SMALL DESKTOP
  ───────────────────────────────────────────────────────────── */
  @media (min-width: 1280px) and (max-width: 1439px) {
    .navbar {
      height: 64px;
      padding: 0 18px;
    }
    .navbar-container {
      gap: 14px;
    }
    .navbar-left {
      gap: 10px;
    }
    .navbar-right {
      gap: 12px;
    }
    .navbar-brand-logo-img {
      height: 30px !important;
    }
    .logo-text {
      font-size: 18px;
    }
    .path-item {
      font-size: 13px;
      padding: 4px 8px;
    }
    .navbar-trial-badge {
      font-size: 11.5px;
      padding: 4px 10px;
    }
    .nav-search-container {
      max-width: 260px;
    }
    .nav-search-wrapper {
      height: 38px;
    }
    .user-profile {
      padding: 4px 8px 4px 6px;
      gap: 8px;
      height: 42px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     4. 1024px – 1279px — LAPTOP
  ───────────────────────────────────────────────────────────── */
  @media (min-width: 1024px) and (max-width: 1279px) {
    .navbar {
      height: 62px;
      padding: 0 14px;
    }
    .navbar-container {
      gap: 10px;
    }
    .navbar-left {
      gap: 8px;
    }
    .navbar-right {
      gap: 8px;
    }
    .navbar-brand-logo-img {
      height: 28px !important;
    }
    .logo-text {
      font-size: 17.5px;
    }
    .page-path {
      padding-left: 4px;
    }
    .path-item {
      font-size: 12.5px;
      padding: 4px 6px;
    }
    .navbar-trial-badge {
      font-size: 11px;
      padding: 3px 9px;
    }
    .nav-search-container {
      min-width: 110px;
      max-width: 220px;
    }
    .nav-search-wrapper {
      height: 38px;
      padding: 0 10px;
    }
    .nav-search-input {
      font-size: 13px;
    }
    .nav-search-icon svg {
      width: 16px;
      height: 16px;
    }
    .toggle {
      width: 38px;
      height: 38px;
    }
    .toggle .button {
      width: 32px;
      height: 32px;
      margin-left: -16px;
      margin-top: -16px;
    }
    .toggle .label {
      line-height: 38px;
      font-size: 15px;
    }
    .user-profile {
      padding: 3px 8px 3px 5px;
      gap: 8px;
      height: 40px;
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      font-size: 13px;
    }
    .user-name {
      font-size: 12px;
    }
    .user-role {
      font-size: 8.5px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     5. 768px – 1023px — TABLET (TWO-ROW NAVBAR)
  ───────────────────────────────────────────────────────────── */
  @media (min-width: 768px) and (max-width: 1023px) {
    .navbar {
      height: auto;
      min-height: 60px;
      padding: 8px 18px;
    }
    .navbar-container {
      height: 52px;
      gap: 14px;
    }
    .navbar-left {
      gap: 10px;
    }
    /* Hide row-1 breadcrumb, show row-2 breadcrumb */
    .navbar-left .page-path {
      display: none !important;
    }
    .navbar-row2 {
      display: flex;
    }
    .navbar-brand-logo-img {
      height: 28px !important;
    }
    .logo-text {
      font-size: 17px;
    }
    .navbar-right {
      gap: 12px;
    }
    .nav-search-container {
      max-width: 200px;
    }
    .nav-search-wrapper {
      height: 38px;
      padding: 0 10px;
    }
    .nav-search-input {
      font-size: 13px;
    }
    .navbar-trial-badge {
      font-size: 11px;
      padding: 4px 10px;
    }
    .toggle {
      width: 38px;
      height: 38px;
    }
    .toggle .button {
      width: 32px;
      height: 32px;
      margin-left: -16px;
      margin-top: -16px;
    }
    .toggle .label {
      line-height: 38px;
      font-size: 15px;
    }
    .user-profile {
      padding: 4px 8px;
      gap: 8px;
      height: 38px;
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      font-size: 13px;
    }
    .user-role {
      display: none;
    }
    .user-name {
      font-size: 12px;
    }
    .path-item {
      font-size: 13px;
      padding: 4px 10px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     6. 600px – 767px — LARGE MOBILE (TWO-ROW WITH COMPACT SEARCH)
  ───────────────────────────────────────────────────────────── */
  @media (min-width: 600px) and (max-width: 767px) {
    .navbar {
      height: auto;
      min-height: 56px;
      padding: 6px 16px;
    }
    .navbar-container {
      height: 48px;
      gap: 10px;
    }
    .navbar-left .page-path {
      display: none !important;
    }
    .navbar-row2 {
      display: flex;
    }
    .navbar-brand-logo-img {
      height: 26px !important;
    }
    .logo-text {
      font-size: 16.5px;
    }
    .navbar-right {
      gap: 10px;
    }
    .nav-divider {
      display: none;
    }
    /* Compact Search Input */
    .nav-search-container {
      max-width: 170px;
    }
    .nav-search-wrapper {
      height: 36px;
      padding: 0 8px;
      gap: 6px;
    }
    .nav-search-shortcut {
      display: none;
    }
    .nav-search-input {
      font-size: 12.5px;
    }
    .navbar-trial-badge {
      font-size: 11px;
      padding: 3px 8px;
    }
    .toggle {
      width: 36px;
      height: 36px;
    }
    .toggle .button {
      width: 30px;
      height: 30px;
      margin-left: -15px;
      margin-top: -15px;
    }
    .toggle .label {
      line-height: 36px;
      font-size: 14px;
    }
    .user-profile {
      padding: 2px 6px;
      gap: 6px;
      height: 36px;
    }
    .user-avatar {
      width: 30px;
      height: 30px;
      font-size: 12px;
    }
    .user-name {
      font-size: 11.5px;
    }
    .user-role {
      display: none;
    }
    .dropdown-arrow {
      display: none;
    }
    .path-item {
      font-size: 12.5px;
      padding: 3px 8px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     7. 430px – 599px — MOBILE
  ───────────────────────────────────────────────────────────── */
  @media (min-width: 430px) and (max-width: 599px) {
    .navbar {
      height: auto;
      min-height: 52px;
      padding: 6px 12px;
    }
    .navbar-container {
      height: 46px;
      gap: 8px;
    }
    .navbar-left .page-path {
      display: none !important;
    }
    .navbar-row2 {
      display: flex;
    }
    .navbar-brand-logo-img {
      height: 25px !important;
    }
    .logo-text {
      font-size: 16px;
    }
    .navbar-right {
      gap: 6px;
      flex-shrink: 0;
    }
    .nav-divider {
      display: none;
    }
    /* Switch search to icon trigger */
    .nav-mobile-search-btn {
      display: inline-flex;
      width: 34px;
      height: 34px;
      flex-shrink: 0;
    }
    .nav-search-container {
      display: none;
      position: absolute;
      top: calc(100% + 4px);
      left: 12px;
      right: 12px;
      width: calc(100% - 24px);
      max-width: none;
      z-index: 100000;
    }
    .nav-search-container.mobile-expanded {
      display: block;
      animation: slideUp 0.18s ease-out;
    }
    .nav-search-container.mobile-expanded .nav-search-dropdown {
      width: 100% !important;
      max-width: 100% !important;
      left: 0 !important;
      right: 0 !important;
      box-sizing: border-box !important;
    }
    .nav-search-wrapper {
      height: 42px;
      background: #0f172a;
      border: 1px solid #3b82f6;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
      padding: 0 12px;
    }
    .nav-search-input {
      font-size: 13.5px;
    }
    .navbar-trial-badge {
      font-size: 10px;
      padding: 2px 6px;
      flex-shrink: 0;
    }
    .toggle {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
    }
    .toggle .button {
      width: 28px;
      height: 28px;
      margin-left: -14px;
      margin-top: -14px;
    }
    .toggle .label {
      line-height: 34px;
      font-size: 13px;
    }
    .user-profile {
      padding: 2px !important;
      border: none !important;
      background: transparent !important;
      flex-shrink: 0 !important;
      margin-right: 4px;
    }
    .user-info-text, .dropdown-arrow {
      display: none !important;
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      font-size: 12.5px;
      flex-shrink: 0 !important;
    }
    .path-item {
      font-size: 12px;
      padding: 3px 7px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     8. 390px – 429px — SMALL MOBILE
  ───────────────────────────────────────────────────────────── */
  @media (min-width: 390px) and (max-width: 429px) {
    .navbar {
      height: auto;
      min-height: 50px;
      padding: 5px 12px 5px 10px;
    }
    .navbar-container {
      height: 44px;
      gap: 6px;
    }
    .navbar-left {
      gap: 6px;
    }
    .navbar-left .page-path {
      display: none !important;
    }
    .navbar-row2 {
      display: flex;
    }
    .navbar-brand-logo-img {
      height: 24px !important;
    }
    .logo-text {
      font-size: 15px;
    }
    .navbar-right {
      gap: 5px;
      flex-shrink: 0;
    }
    .nav-divider {
      display: none;
    }
    .nav-mobile-search-btn {
      display: inline-flex;
      width: 34px;
      height: 34px;
      flex-shrink: 0;
    }
    .nav-search-container {
      display: none;
      position: absolute;
      top: calc(100% + 4px);
      left: 10px;
      right: 10px;
      width: calc(100% - 20px);
      max-width: none;
      z-index: 100000;
    }
    .nav-search-container.mobile-expanded {
      display: block;
    }
    .nav-search-container.mobile-expanded .nav-search-dropdown {
      width: 100% !important;
      max-width: 100% !important;
      left: 0 !important;
      right: 0 !important;
      box-sizing: border-box !important;
    }
    .nav-search-wrapper {
      height: 40px;
      background: #0f172a;
      border: 1px solid #3b82f6;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
      padding: 0 10px;
    }
    .navbar-trial-text {
      display: none;
    }
    .navbar-trial-compact-text {
      display: inline;
    }
    .navbar-trial-badge {
      font-size: 9.5px;
      padding: 2px 5px;
      flex-shrink: 0;
    }
    .toggle {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
    }
    .toggle .button {
      width: 28px;
      height: 28px;
      margin-left: -14px;
      margin-top: -14px;
    }
    .toggle .label {
      line-height: 34px;
      font-size: 13px;
    }
    .user-profile {
      padding: 2px !important;
      border: none !important;
      background: transparent !important;
      flex-shrink: 0 !important;
      margin-right: 4px;
    }
    .user-info-text, .dropdown-arrow {
      display: none !important;
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      font-size: 12.5px;
      flex-shrink: 0 !important;
    }
    .path-item {
      font-size: 11.5px;
      padding: 2px 6px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     9. ≤ 389px — EXTRA SMALL MOBILE
  ───────────────────────────────────────────────────────────── */
  @media (max-width: 389px) {
    .navbar {
      height: auto;
      min-height: 48px;
      padding: 4px 10px 4px 8px;
    }
    .navbar-container {
      height: 42px;
      gap: 5px;
    }
    .navbar-left {
      gap: 5px;
    }
    .navbar-left .page-path {
      display: none !important;
    }
    .navbar-row2 {
      display: flex;
    }
    .navbar-brand-logo-img {
      height: 22px !important;
    }
    .logo-text {
      font-size: 14.5px;
    }
    .navbar-right {
      gap: 4px;
      flex-shrink: 0;
    }
    .nav-divider {
      display: none;
    }
    .navbar-trial-text {
      display: none;
    }
    .navbar-trial-compact-text {
      display: inline;
    }
    .navbar-trial-badge {
      font-size: 9px;
      padding: 2px 4px;
      flex-shrink: 0;
    }
    .nav-mobile-search-btn {
      display: inline-flex;
      width: 32px;
      height: 32px;
      flex-shrink: 0;
    }
    .nav-search-container {
      display: none;
      position: absolute;
      top: calc(100% + 4px);
      left: 8px;
      right: 8px;
      width: calc(100% - 16px);
      max-width: none;
      z-index: 100000;
    }
    .nav-search-container.mobile-expanded {
      display: block;
    }
    .nav-search-container.mobile-expanded .nav-search-dropdown {
      width: 100% !important;
      max-width: 100% !important;
      left: 0 !important;
      right: 0 !important;
      box-sizing: border-box !important;
    }
    .nav-search-wrapper {
      height: 38px;
      background: #0f172a;
      border: 1px solid #3b82f6;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
      padding: 0 8px;
    }
    .toggle {
      width: 32px;
      height: 32px;
      flex-shrink: 0;
    }
    .toggle .button {
      width: 26px;
      height: 26px;
      margin-left: -13px;
      margin-top: -13px;
    }
    .toggle .label {
      line-height: 32px;
      font-size: 12px;
    }
    .user-profile {
      padding: 2px !important;
      border: none !important;
      background: transparent !important;
      flex-shrink: 0 !important;
      margin-right: 2px;
    }
    .user-info-text, .dropdown-arrow {
      display: none !important;
    }
    .user-avatar {
      width: 30px;
      height: 30px;
      font-size: 12px;
      flex-shrink: 0 !important;
    }
    .path-item {
      font-size: 11px;
      padding: 2px 5px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     COMPACT PREMIUM SEARCH DROPDOWN FOR MOBILE & SMALL TABLET (≤ 599px)
  ───────────────────────────────────────────────────────────── */
  @media (max-width: 599px) {
    .nav-search-dropdown {
      padding: 4px 6px !important;
      border-radius: 14px !important;
      max-height: 60vh !important;
    }

    .nav-search-section {
      padding: 4px 0 !important;
    }

    .nav-search-section-title {
      padding: 4px 10px 4px !important;
      font-size: 9.5px !important;
      letter-spacing: 0.5px !important;
    }

    .nav-search-item {
      gap: 10px !important;
      padding: 6px 8px !important;
      margin: 1px 2px !important;
      border-radius: 8px !important;
    }

    .nav-search-item-icon {
      width: 28px !important;
      height: 28px !important;
      border-radius: 7px !important;
      font-size: 12px !important;
      font-weight: 600 !important;
    }

    .nav-search-item-title {
      font-size: 12px !important;
      font-weight: 600 !important;
      line-height: 1.25 !important;
    }

    .nav-search-item-path {
      font-size: 10px !important;
      margin-top: 1px !important;
      line-height: 1.2 !important;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     KYLECRM SELF-CONTAINED LIGHT THEME OVERRIDES FOR NAVBAR
     (Ensures Navbar looks stunning in Light Theme even if isolated)
  ───────────────────────────────────────────────────────────── */
  html[data-theme="light"] .navbar,
  [data-theme="light"] .navbar {
    background: linear-gradient(135deg, #1e40af 0%, #1d4ed8 50%, #2563eb 100%) !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.15) !important;
    box-shadow: 0 4px 20px -2px rgba(30, 64, 175, 0.25), 0 2px 6px -1px rgba(0, 0, 0, 0.1) !important;
  }

  html[data-theme="light"] .navbar .logo-text,
  [data-theme="light"] .navbar .logo-text,
  html[data-theme="light"] .navbar .page-path .path-item.active,
  [data-theme="light"] .navbar .page-path .path-item.active,
  html[data-theme="light"] .navbar .page-path .path-item.active .path-text,
  [data-theme="light"] .navbar .page-path .path-item.active .path-text {
    color: #ffffff !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .navbar .page-path .path-item,
  [data-theme="light"] .navbar .page-path .path-item,
  html[data-theme="light"] .navbar .page-path .path-item .path-text,
  [data-theme="light"] .navbar .page-path .path-item .path-text,
  html[data-theme="light"] .navbar .page-path .path-item svg,
  [data-theme="light"] .navbar .page-path .path-item svg {
    color: rgba(255, 255, 255, 0.85) !important;
  }

  html[data-theme="light"] .navbar .page-path .path-item:hover,
  [data-theme="light"] .navbar .page-path .path-item:hover {
    color: #ffffff !important;
    background-color: rgba(255, 255, 255, 0.15) !important;
  }

  html[data-theme="light"] .navbar .page-path .path-arrow,
  [data-theme="light"] .navbar .page-path .path-arrow {
    color: rgba(255, 255, 255, 0.5) !important;
  }

  html[data-theme="light"] .navbar .nav-divider,
  [data-theme="light"] .navbar .nav-divider {
    background-color: rgba(255, 255, 255, 0.2) !important;
  }

  /* Light Search Box - Translucent Glassmorphism on Blue Navbar */
  html[data-theme="light"] .nav-search-wrapper,
  [data-theme="light"] .nav-search-wrapper {
    background-color: rgba(255, 255, 255, 0.16) !important;
    border: 1px solid rgba(255, 255, 255, 0.28) !important;
    border-radius: 10px !important;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.08) !important;
    backdrop-filter: blur(8px) !important;
    -webkit-backdrop-filter: blur(8px) !important;
  }

  html[data-theme="light"] .nav-search-wrapper:focus-within,
  [data-theme="light"] .nav-search-wrapper:focus-within {
    background-color: #ffffff !important;
    border-color: #ffffff !important;
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.35), 0 4px 12px rgba(0, 0, 0, 0.1) !important;
  }

  html[data-theme="light"] .nav-search-icon,
  [data-theme="light"] .nav-search-icon {
    color: rgba(255, 255, 255, 0.85) !important;
  }

  html[data-theme="light"] .nav-search-wrapper:focus-within .nav-search-icon,
  [data-theme="light"] .nav-search-wrapper:focus-within .nav-search-icon {
    color: #2563eb !important;
  }

  html[data-theme="light"] .nav-search-input,
  [data-theme="light"] .nav-search-input {
    color: #ffffff !important;
    background: transparent !important;
  }

  html[data-theme="light"] .nav-search-wrapper:focus-within .nav-search-input,
  [data-theme="light"] .nav-search-wrapper:focus-within .nav-search-input {
    color: #0f172a !important;
  }

  html[data-theme="light"] .nav-search-input::placeholder,
  [data-theme="light"] .nav-search-input::placeholder {
    color: rgba(255, 255, 255, 0.75) !important;
  }

  html[data-theme="light"] .nav-search-wrapper:focus-within .nav-search-input::placeholder,
  [data-theme="light"] .nav-search-wrapper:focus-within .nav-search-input::placeholder {
    color: #94a3b8 !important;
  }

  html[data-theme="light"] .nav-search-shortcut,
  [data-theme="light"] .nav-search-shortcut {
    background-color: rgba(255, 255, 255, 0.22) !important;
    border: 1px solid rgba(255, 255, 255, 0.35) !important;
    border-radius: 6px !important;
  }

  html[data-theme="light"] .nav-search-wrapper:focus-within .nav-search-shortcut,
  [data-theme="light"] .nav-search-wrapper:focus-within .nav-search-shortcut {
    background-color: #f1f5f9 !important;
    border-color: #e2e8f0 !important;
  }

  html[data-theme="light"] .nav-search-shortcut kbd,
  [data-theme="light"] .nav-search-shortcut kbd {
    color: #ffffff !important;
  }

  html[data-theme="light"] .nav-search-wrapper:focus-within .nav-search-shortcut kbd,
  [data-theme="light"] .nav-search-wrapper:focus-within .nav-search-shortcut kbd {
    color: #64748b !important;
  }

  html[data-theme="light"] .nav-clear-search,
  [data-theme="light"] .nav-clear-search {
    background-color: rgba(255, 255, 255, 0.25) !important;
    color: #ffffff !important;
  }

  html[data-theme="light"] .nav-clear-search:hover,
  [data-theme="light"] .nav-clear-search:hover {
    background-color: rgba(255, 255, 255, 0.4) !important;
    color: #ffffff !important;
  }

  html[data-theme="light"] .nav-search-dropdown,
  [data-theme="light"] .nav-search-dropdown {
    background-color: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    border-radius: 16px !important;
    box-shadow: 0 14px 35px -5px rgba(15, 23, 42, 0.18), 0 8px 12px -6px rgba(15, 23, 42, 0.08) !important;
  }

  html[data-theme="light"] .nav-search-section-title,
  [data-theme="light"] .nav-search-section-title {
    color: #64748b !important;
  }

  html[data-theme="light"] .nav-search-item,
  [data-theme="light"] .nav-search-item {
    color: #0f172a !important;
  }

  html[data-theme="light"] .nav-search-item:hover,
  [data-theme="light"] .nav-search-item:hover {
    background-color: #eff6ff !important;
  }

  html[data-theme="light"] .nav-search-item-title,
  [data-theme="light"] .nav-search-item-title {
    color: #0f172a !important;
  }

  html[data-theme="light"] .nav-search-item-path,
  [data-theme="light"] .nav-search-item-path {
    color: #64748b !important;
  }

  html[data-theme="light"] .nav-search-item-icon,
  [data-theme="light"] .nav-search-item-icon {
    background-color: #eff6ff !important;
    color: #2563eb !important;
  }

  html[data-theme="light"] .nav-search-item:hover .nav-search-item-icon,
  [data-theme="light"] .nav-search-item:hover .nav-search-item-icon {
    background-color: #2563eb !important;
    color: #ffffff !important;
  }

  /* Light Mobile Search Button & Row 2 */
  html[data-theme="light"] .nav-mobile-search-btn,
  [data-theme="light"] .nav-mobile-search-btn {
    background: rgba(255, 255, 255, 0.18) !important;
    border: 1px solid rgba(255, 255, 255, 0.35) !important;
    color: #ffffff !important;
    border-radius: 10px !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08) !important;
  }

  html[data-theme="light"] .nav-mobile-search-btn:hover,
  [data-theme="light"] .nav-mobile-search-btn:hover {
    background: rgba(255, 255, 255, 0.28) !important;
    color: #ffffff !important;
    border-color: rgba(255, 255, 255, 0.55) !important;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12) !important;
  }

  html[data-theme="light"] .navbar-row2,
  [data-theme="light"] .navbar-row2 {
    background: linear-gradient(135deg, #1e40af 0%, #1d4ed8 50%, #2563eb 100%) !important;
    border-top: 1px solid rgba(255, 255, 255, 0.18) !important;
  }

  /* Light Navbar Brand Logo - inherit height according to responsive media queries */
  html[data-theme="light"] .navbar-brand-logo-img,
  [data-theme="light"] .navbar-brand-logo-img {
    width: auto !important;
    object-fit: contain !important;
  }

  /* Light Navbar Trial Badge on Blue Navbar */
  html[data-theme="light"] .navbar-trial-badge,
  [data-theme="light"] .navbar-trial-badge {
    background: rgba(255, 255, 255, 0.18) !important;
    color: #ffffff !important;
    border: 1px solid rgba(255, 255, 255, 0.35) !important;
    backdrop-filter: blur(4px) !important;
  }

  html[data-theme="light"] .navbar-trial-text,
  [data-theme="light"] .navbar-trial-text {
    color: #ffffff !important;
    font-weight: 600 !important;
  }

  html[data-theme="light"] .navbar-trial-compact-text,
  [data-theme="light"] .navbar-trial-compact-text {
    color: #ffffff !important;
    font-weight: 600 !important;
  }

  html[data-theme="light"] .navbar-trial-dot,
  [data-theme="light"] .navbar-trial-dot {
    background-color: #60a5fa !important;
    box-shadow: 0 0 8px rgba(96, 165, 250, 0.8) !important;
  }

  /* Theme Switcher in Blue Navbar */
  html[data-theme="light"] .navbar .toggle:before,
  [data-theme="light"] .navbar .toggle:before {
    background: rgba(255, 255, 255, 0.2) !important;
  }

  html[data-theme="light"] .navbar .toggle .button,
  [data-theme="light"] .navbar .toggle .button {
    background: #ffffff !important;
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.18), inset 0 1px 2px rgba(255, 255, 255, 0.95), inset 0 -1.5px 3px rgba(0, 0, 0, 0.08) !important;
    border: 1px solid rgba(255, 255, 255, 0.6) !important;
  }

  html[data-theme="light"] .navbar .toggle .label,
  [data-theme="light"] .navbar .toggle .label {
    color: #2563eb !important;
  }

  /* Light User Profile Button on Blue Navbar */
  html[data-theme="light"] .navbar .user-profile,
  [data-theme="light"] .navbar .user-profile {
    background: transparent !important;
    border-color: transparent !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    transition: all 0.2s ease !important;
  }

  html[data-theme="light"] .navbar .user-profile:hover,
  [data-theme="light"] .navbar .user-profile:hover {
    background: rgba(255, 255, 255, 0.15) !important;
    border-color: rgba(255, 255, 255, 0.3) !important;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1) !important;
  }

  html[data-theme="light"] .navbar .user-avatar,
  [data-theme="light"] .navbar .user-avatar {
    background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%) !important;
    color: #ffffff !important;
    border: none !important;
    box-shadow: 0 4px 12px rgba(168, 85, 247, 0.38) !important;
  }

  html[data-theme="light"] .navbar .user-name,
  [data-theme="light"] .navbar .user-name {
    color: #ffffff !important;
    font-weight: 600 !important;
  }

  html[data-theme="light"] .navbar .user-role,
  [data-theme="light"] .navbar .user-role {
    color: rgba(255, 255, 255, 0.8) !important;
  }

  html[data-theme="light"] .navbar .dropdown-arrow,
  [data-theme="light"] .navbar .dropdown-arrow {
    color: #ffffff !important;
  }

  /* Light Floating User Profile Dropdown Card */
  html[data-theme="light"] .user-dropdown,
  [data-theme="light"] .user-dropdown {
    background-color: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    border-radius: 16px !important;
    box-shadow: 0 12px 30px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04) !important;
    padding: 6px !important;
  }

  html[data-theme="light"] .user-dropdown-header,
  [data-theme="light"] .user-dropdown-header {
    border-bottom: 1px solid #e2e8f0 !important;
    background-color: transparent !important;
    padding: 12px 14px !important;
  }

  html[data-theme="light"] .user-dropdown-avatar,
  [data-theme="light"] .user-dropdown-avatar {
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%) !important;
    color: #ffffff !important;
    box-shadow: 0 4px 10px rgba(217, 70, 239, 0.3) !important;
  }

  html[data-theme="light"] .user-dropdown-name,
  [data-theme="light"] .user-dropdown-name {
    color: #0f172a !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .user-dropdown-email,
  [data-theme="light"] .user-dropdown-email {
    color: #64748b !important;
  }

  html[data-theme="light"] .user-dropdown-item,
  [data-theme="light"] .user-dropdown-item {
    color: #0f172a !important;
    border-radius: 8px !important;
    font-weight: 500 !important;
  }

  html[data-theme="light"] .user-dropdown-item:hover,
  [data-theme="light"] .user-dropdown-item:hover {
    background-color: #f8fafc !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .user-dropdown-item svg,
  [data-theme="light"] .user-dropdown-item svg {
    color: #64748b !important;
  }

  html[data-theme="light"] .user-dropdown-item:hover svg,
  [data-theme="light"] .user-dropdown-item:hover svg {
    color: #d946ef !important;
  }

  html[data-theme="light"] .user-dropdown-divider,
  [data-theme="light"] .user-dropdown-divider {
    background-color: #e2e8f0 !important;
    margin: 4px 6px !important;
    height: 1px !important;
  }

  /* Logout Item in Light Mode */
  html[data-theme="light"] .logout-item,
  [data-theme="light"] .logout-item {
    color: #0f172a !important;
  }

  html[data-theme="light"] .logout-item:hover,
  [data-theme="light"] .logout-item:hover {
    background-color: #fef2f2 !important;
    color: #0f172a !important;
  }
`;

export const PAGES = [
  { title: "Dashboard", path: "/dashboard", icon: "D", keywords: ["home", "main"] },
  { title: "Leads", path: "/leadlist", icon: "L", keywords: ["lead", "customer", "client"] },
  { title: "AI Voice Call", path: "/ai-calls", icon: "AI", keywords: ["call", "voice", "ai call", "phone", "exotel"] },
  { title: "Opportunities", path: "/opportunity", icon: "O", keywords: ["deal", "sales", "opp"] },
  { title: "Users", path: "/users", icon: "U", keywords: ["team", "staff", "employee"] },
  { title: "Role List", path: "/roles", icon: "R", keywords: ["role", "roles", "role list", "permission", "security"] },
  { title: "Role Permission Manager", path: "/settings/role-permissions", icon: "RPM", keywords: ["role permission manager", "role permissions", "permission manager", "access control", "permissions", "security", "roles", "erpnext"] },
  { title: "User Permission", path: "/settings/user-permissions", icon: "UP", keywords: ["user permission", "user permissions", "record permission", "access control", "permissions", "erpnext", "frappe"] },
  { title: "Employee Footprint", path: "/employee-footprints", icon: "EF", keywords: ["employee footprint", "activity log", "audit log", "user activity", "login", "logout"] },
  { title: "Companies", path: "/companies", icon: "C", keywords: ["company", "organization", "business", "group"] },
  { title: "Genders", path: "/genders", icon: "G", keywords: ["gender", "master", "gender list", "all genders"] },
  { title: "Salutations", path: "/salutations", icon: "S", keywords: ["title", "master", "salutation list", "all salutations"] },
  { title: "Sources", path: "/sources/new", icon: "S", keywords: ["lead source", "master"] },
  { title: "Countries", path: "/countries", icon: "C", keywords: ["country", "nation", "master"] },
  { title: "Region Master", path: "/regions", icon: "R", keywords: ["region", "geography", "area", "zone", "master"] },
  { title: "Administrative Divisions", path: "/administrative-divisions", icon: "AD", keywords: ["administrative division", "state", "province", "emirate", "district", "geography"] },
  { title: "Sources", path: "/sources", icon: "S", keywords: ["source", "sources", "lead source", "list"] },
  { title: "Currencies", path: "/currencies", icon: "C", keywords: ["currency", "money", "master"] },
  { title: "Territories", path: "/territories", icon: "T", keywords: ["territory", "area", "region", "sales territory"] },
  { title: "Market Segments", path: "/market-segments", icon: "M", keywords: ["market", "segment", "income", "lower income", "middle income", "upper income"] },
  { title: "Industries", path: "/industries", icon: "I", keywords: ["industry", "sectors", "business", "master"] },
  { title: "Campaigns", path: "/campaigns", icon: "C", keywords: ["campaign", "marketing", "promotion"] },
  { title: "States", path: "/states", icon: "S", keywords: ["state", "province", "master"] },
  { title: "Opportunity Types", path: "/opportunity-types", icon: "OT", keywords: ["opportunity type", "opportunity types", "opp type", "opp types", "deal type", "sales type", "classification", "category"] },
  { title: "Sales Stages", path: "/sales-stages", icon: "SS", keywords: ["sales stage", "sales stages", "pipeline stage", "deal stage", "sales pipeline", "prospecting", "qualification", "negotiation", "closing"] },
  { title: "Customer List", path: "/customers", icon: "C", keywords: ["customer", "customers", "client", "clients", "buyer", "consumer", "accounts"] },
  { title: "Customer Groups", path: "/customer-groups", icon: "CG", keywords: ["customer group", "customer groups", "group", "segment", "category", "classification", "hierarchy", "folder", "leaf"] },
  { title: "Price Lists", path: "/price-lists", icon: "P", keywords: ["price", "pricing", "list", "price list"] },
  { title: "Tax Categories", path: "/tax-categories", icon: "TC", keywords: ["tax", "category", "tax category", "gst", "vat"] },
  { title: "Create Tax Template", path: "/tax-templates/new", icon: "TT", keywords: ["tax template", "item tax template", "create tax template", "tax", "gst"] },
  { title: "Mode of Payment", path: "/mode-of-payment", icon: "MP", keywords: ["mode of payment", "payment method", "payment term"] },
  { title: "Payment Terms", path: "/payment-terms", icon: "PT", keywords: ["payment term", "payment terms", "due date", "credit period"] },
  { title: "Payment Terms Templates", path: "/payment-terms-templates", icon: "PTT", keywords: ["payment terms template", "payment terms templates", "template", "templates"] },
  { title: "Addresses", path: "/addresses", icon: "A", keywords: ["address", "addresses", "location", "geo"] },
  { title: "Accounts", path: "/accounts", icon: "A", keywords: ["account", "accounts", "customer account", "client account"] },
  { title: "Chart of Accounts", path: "/chart-of-accounts", icon: "COA", keywords: ["chart of accounts", "coa", "accounting tree", "ledgers"] },
  { title: "GL Entries", path: "/accounting/gl-entry", icon: "GL", keywords: ["gl entry", "general ledger", "gl", "ledger"] },
  { title: "Warehouses", path: "/warehouses", icon: "W", keywords: ["warehouse", "warehouses", "storage", "inventory"] },
  { title: "PDC Entries", path: "/pdc", icon: "PDC", keywords: ["pdc", "post dated cheque", "cheque", "cheques"] },
  { title: "PDC Dashboard", path: "/pdc/dashboard", icon: "PD", keywords: ["pdc dashboard", "cheque dashboard", "overdue cheques"] },
  { title: "Warehouse Types", path: "/warehouse-types", icon: "WT", keywords: ["warehouse type", "warehouse types", "storage type"] },
  { title: "Contact", path: "/contact-list", icon: "C", keywords: ["contacts", "contacts"] },
  { title: "Item Groups", path: "/items/groups", icon: "IG", keywords: ["item group", "item groups", "group", "category"] },
  { title: "Items", path: "/items", icon: "I", keywords: ["item", "products", "inventory"] },
  { title: "Quotations", path: "/quotations", icon: "Q", keywords: ["quotation list", "quotes", "sales offers", "all quotations"] },
  { title: "UOM List", path: "/uom", icon: "U", keywords: ["unit", "units", "measure", "uom"] },
  { title: "UOM Conversion List", path: "/uom/conversions", icon: "UC", keywords: ["conversion", "uom conversion", "unit conversion"] },
  { title: "Supplier", path: "/Supplier-list", icon: "S", keywords: ["supplier", "suppliers"] },
  { title: "Naming Series", path: "/naming-series", icon: "N", keywords: ["naming series"] },
  { title: "Item Attributes", path: "/item-attributes", icon: "IA", keywords: ["item attribute", "attributes", "variants", "properties"] },
  { title: "Cost Centers", path: "/cost-centers", icon: "CC", keywords: ["cost center", "cost centers", "accounting", "finance", "budget", "department"] },
  { title: "Sales Orders", path: "/sales-orders", icon: "SO", keywords: ["sales order", "sales orders", "order list", "so"] },
  { title: "Purchase Orders", path: "/purchase-orders", icon: "PO", keywords: ["purchase order", "purchase orders", "order list", "po"] },
  { title: "Journal Entries", path: "/journal-entries", icon: "JE", keywords: ["journal entry", "journal entries", "accounting", "je"] },
  { title: "Journal Entry Templates", path: "/journal-entry-templates", icon: "JET", keywords: ["journal entry template", "templates", "accounting", "jet"] },
  { title: "Purchase Receipts", path: "/purchase-receipts", icon: "PRE", keywords: ["purchase receipt", "purchase receipts", "receipt list", "pre", "pr"] },
  { title: "Purchase Invoices", path: "/purchase-invoices", icon: "PI", keywords: ["purchase invoice", "purchase invoices", "invoice list", "pi"] },
  { title: "Project List", path: "/projects", icon: "PR", keywords: ["project", "projects", "project list", "pr", "proj"] },
  { title: "Project Dashboard", path: "/projects/dashboard", icon: "PD", keywords: ["project dashboard", "projects dashboard", "dashboard"] },
  { title: "Tasks", path: "/tasks", icon: "TK", keywords: ["task", "tasks", "project task"] },
  { title: "Employee Activity Log", path: "/activity-logs", icon: "AL", keywords: ["activity log", "employee activity log", "logs", "audit", "activity"] },
  { title: "Project Template", path: "/project-templates", icon: "PT", keywords: ["project", "template", "tem", "pt", "projecttemplate"] },
  { title: "Terms", path: "/terms", icon: "TR", keywords: ["terms", "trm", "term", "tm", "terms and conditions"] },
  { title: "Sales Taxes and Charges Template", path: "/sales-taxes-templates", icon: "S", keywords: ["tax template", "sales tax", "charges template", "accounting taxes"] },
  { title: "Purchase Taxes and Charges Template", path: "/purchase-taxes-templates", icon: "P", keywords: ["tax template", "purchase tax", "charges template", "accounting taxes"] },
  { title: "Print Format", path: "/print-format-list", icon: "P", keywords: ["print", "print format"] },
  { title: "Letter Head", path: "/letter-head", icon: "LH", keywords: ["letter head", "letterhead", "header", "footer", "print"] },
  { title: "Files", path: "/files", icon: "FL", keywords: ["file", "files", "uploads", "images", "attachments"] },
  { title: "Project Type", path: "/project-types", icon: "PT", keywords: ["project", "type", "pt", "projecttype"] },
  { title: "Departments", path: "/departments", icon: "DP", keywords: ["department", "departments", "dept", "dp"] },
  { title: "Leave Block List", path: "/leave-block-lists", icon: "LBL", keywords: ["leave", "block", "list", "lbl", "leaveblocklist"] },
  { title: "Sales Person List", path: "/salesperson", icon: "SP", keywords: ["salesperson", "salesperson list"] },
  { title: "System Settings", path: "/system-settings", icon: "SS", keywords: ["system", "settings", "email server", "email servers", "server", "servers"] },
  { title: "Email Accounts", path: "/email-accounts", icon: "EA", keywords: ["email", "accounts", "inbox", "mail"] },
  { title: "Email Account", path: "/email-accounts", icon: "EA", keywords: ["email", "account", "inbox", "mail"] },
  { title: "Email Server", path: "/system-settings", icon: "ES", keywords: ["email server", "email servers", "server", "servers"] },
  { title: "Sales Invoices", path: "/sales-invoices", icon: "SI", keywords: ["sales invoice", "sales invoices", "invoice", "invoices"] },
  { title: "Delivery Notes", path: "/delivery-notes", icon: "DN", keywords: ["delivery note", "delivery notes", "note", "notes"] },
  { title: "Fiscal Year List", path: "/fiscal-year", icon: "FY", keywords: ["fiscal", "year", "fiscal year", "financial"] },

  { title: "Payment Entries", path: "/payment-entries", icon: "PE", keywords: ["payment", "payment entry", "payment entries"] },
  { title: "Payment Reconciliation", path: "/accounting/payment-reconciliation", icon: "PR", keywords: ["payment reconciliation", "reconcile", "reconcilation", "allocation"] },
  { title: "Files", path: "/files", icon: "FL", keywords: ["file", "files", "uploads", "images", "attachments"] },
  { title: "Bank Accounts List", path: "/bank-accounts", icon: "BA", keywords: ["bank account", "bank accounts", "account", "accounts"] },
  { title: "Banks List", path: "/banks", icon: "B", keywords: ["bank", "bank list", "list"] },
  { title: "Bank Account Types List", path: "/bank-account-types", icon: "BAT", keywords: ["bank account type", "bank account types", "account type", "account types"] },
  { title: "Bank Account Subtypes List", path: "/bank-account-subtypes", icon: "BAST", keywords: ["bank account subtype", "bank account subtypes", "account subtype", "account subtypes"] },
  { title: "Employees List", path: "/employee-list", icon: "E", keywords: ["employee", "employees", "staff", "team"] },
  { title: "Lead Settings", path: "/lead-settings", icon: "LS", keywords: ["lead", "leads", "settings", "lead settings"] },
  { title: "Delivery Trips", path: "/delivery-trips", icon: "DT", keywords: ["delivery trip", "delivery trips", "trip", "trips"] },
  { title: "Drivers List", path: "/drivers", icon: "D", keywords: ["driver", "drivers", "driver list", "dr", "drv"] },
  { title: "Vehicles List", path: "/vehicles", icon: "V", keywords: ["vehicle", "vehicles", "vehicle list", "vh"] },
  { title: "Supplier Quotations", path: "/supplier-quotations", icon: "SQ", keywords: ["supplier quotation", "supplier quotations", "sq"] },
  { title: "User Group", path: "/user-groups", icon: "UG", keywords: ["user", "group", "user group"] },
  { title: "Estimations", path: "/estimations", icon: "E", keywords: ["estimation", "estimations", "quotes", "estimates"] },
  { title: "Estimation Based On", path: "/estimation-based-on", icon: "EB", keywords: ["estimation based on", "based on", "estimation types"] },
  { title: "Reports", path: "/reports", icon: "RP", keywords: ["report", "reports", "report builder", "analytics"] },
  { title: "Purchase Register", path: "/reports/view/Purchase%20Register", icon: "PR", keywords: ["purchase register", "report", "purchase report"] },
  { title: "Sales Register", path: "/reports/view/Sales%20Register", icon: "SR", keywords: ["sales register", "report", "sales report"] },
  { title: "Admin Settings", path: "app/admin/settings", icon: "AS", keywords: ["admin", "settings", "admin settings"] },
  { title: "Doctypes", path: "/doctypes", icon: "DT", keywords: ["doctype", "doctypes", "customization", "configuration"] },
  { title: "Currency Exchange", path: "/exchange-rates", icon: "CE", keywords: ["currency", "exchange", "rate", "currency exchange", "exchange rates"] },
  { title: "Modules", path: "/modules", icon: "M", keywords: ["module", "modules", "list", "system modules"] },
  { title: "Custom Dashboards", path: "/custom-dashboards", icon: "CD", keywords: ["custom", "dashboard", "custom dashboard"] },
  { title: "Dashboard Charts", path: "/dashboard-charts", icon: "DC", keywords: ["dashboard", "chart", "dashboard chart"] },
  { title: "Number Cards", path: "/number-cards", icon: "NC", keywords: ["number", "card", "number card", "kpi"] },
  { title: "Data Import", path: "/data-import", icon: "DI", keywords: ["data", "import", "data import"] },
  { title: "Stock Balance", path: "/reports/view/Stock%20Balance", icon: "SB", keywords: ["stock balance", "report", "stock", "inventory"] },
  { title: "Stock Entries", path: "/stock-entries", icon: "SE", keywords: ["stock entry", "stock", "entry"] },
  { title: "Work Orders", path: "/work-orders", icon: "WO", keywords: ["work order", "manufacturing", "production"] },
  { title: "Subcontracting Orders", path: "/subcontracting-orders", icon: "SCO", keywords: ["subcontracting", "order"] },
  { title: "Stock Entry Types", path: "/stock-entry-types", icon: "SET", keywords: ["stock entry type"] },
  { title: "Batches", path: "/batches", icon: "BA", keywords: ["batch", "batches", "lot", "expiry", "stock"] },
  { title: "Stock Ledger", path: "/stock-ledger", icon: "SL", keywords: ["stock ledger", "stock", "ledger", "inventory history"] },
  { title: "Material Requests", path: "/material-requests", icon: "MR", keywords: ["material request", "material", "request", "mr"] },
  { title: "Stock Reconciliation", path: "/stock-reconciliation", icon: "SR", keywords: ["stock reconciliation", "stock", "reconcile", "sr"] },
  { title: "Incoterms", path: "/incoterms", icon: "IC", keywords: ["incoterm", "incoterms", "delivery terms", "exw", "fob", "cif"] },
  { title: "New Incoterm", path: "/incoterms/new", icon: "IC", keywords: ["create incoterm", "new incoterm"] },
  { title: "Shipping Rules", path: "/shipping-rules", icon: "SR", keywords: ["shipping rule", "shipping rules", "shipping", "freight"] },
  { title: "Create Shipping Rule", path: "/shipping-rules/new", icon: "SR", keywords: ["create shipping rule", "new shipping rule"] },
  { title: "Client Scripts", path: "/client-scripts", icon: "CS", keywords: ["client script", "client scripts", "custom script", "javascript", "automation", "erpnext"] },
];

// getPages() is called at render time so getDoctypeAlias() values reflect the loaded aliases
const getPages = () => [
  { title: "Dashboard", path: "/dashboard", icon: "D", keywords: ["home", "main"] },
  { title: pluralize(getDoctypeAlias('Lead')), path: "/leadlist", icon: "L", keywords: ["lead", "customer", "client"] },
  { title: "AI Voice Call", path: "/ai-calls", icon: "AI", keywords: ["call", "voice", "ai call", "phone", "exotel"] },
  { title: pluralize(getDoctypeAlias('Opportunity')), path: "/opportunity", icon: "O", keywords: ["deal", "sales", "opp"] },
  { title: "Users", path: "/users", icon: "U", keywords: ["team", "staff", "employee"] },
  { title: "Role List", path: "/roles", icon: "R", keywords: ["role", "roles", "role list", "permission", "security"] },
  { title: "Role Permission Manager", path: "/settings/role-permissions", icon: "RPM", keywords: ["role permission manager", "role permissions", "permission manager", "access control", "permissions", "security", "roles", "erpnext"] },
  { title: "User Permission", path: "/settings/user-permissions", icon: "UP", keywords: ["user permission", "user permissions", "record permission", "access control", "permissions", "erpnext", "frappe"] },
  { title: "Employee Footprint", path: "/employee-footprints", icon: "EF", keywords: ["employee footprint", "activity log", "audit log", "user activity", "login", "logout"] },
  { title: "Companies", path: "/companies", icon: "C", keywords: ["company", "organization"] },
  { title: "Genders", path: "/genders", icon: "G", keywords: ["gender", "master"] },
  { title: "Salutations", path: "/salutations", icon: "S", keywords: ["title", "master"] },
  { title: "Sources", path: "/sources", icon: "S", keywords: ["lead source", "master"] },
  { title: "Countries", path: "/countries", icon: "C", keywords: ["country", "nation"] },
  { title: "Region Master", path: "/regions", icon: "R", keywords: ["region", "geography", "zone"] },
  { title: "Administrative Divisions", path: "/administrative-divisions", icon: "AD", keywords: ["administrative division", "state", "province", "emirate"] },
  { title: "Currencies", path: "/currencies", icon: "C", keywords: ["currency", "money"] },
  { title: "Territories", path: "/territories", icon: "T", keywords: ["territory", "area"] },
  { title: "Market Segments", path: "/market-segments", icon: "M", keywords: ["market", "segment"] },
  { title: "Industries", path: "/industries", icon: "I", keywords: ["industry", "sectors"] },
  { title: "Campaigns", path: "/campaigns", icon: "C", keywords: ["campaign", "marketing"] },
  { title: "States", path: "/states", icon: "S", keywords: ["state", "province"] },
  { title: getDoctypeAlias('Opportunity') + " Types", path: "/opportunity-types", icon: "OT", keywords: ["opportunity type"] },
  { title: "Sales Stages", path: "/sales-stages", icon: "SS", keywords: ["sales stage", "pipeline"] },
  { title: getDoctypeAlias('Customer') + " List", path: "/customers", icon: "C", keywords: ["customer", "client"] },
  { title: getDoctypeAlias('Customer') + " Groups", path: "/customer-groups", icon: "CG", keywords: ["customer group"] },
  { title: "Price Lists", path: "/price-lists", icon: "P", keywords: ["price", "pricing"] },
  { title: "Tax Categories", path: "/tax-categories", icon: "TC", keywords: ["tax", "category"] },
  { title: "Create Tax Template", path: "/tax-templates/new", icon: "TT", keywords: ["tax template", "item tax template", "create tax template", "tax"] },
  { title: "Mode of Payment", path: "/mode-of-payment", icon: "MP", keywords: ["payment method"] },
  { title: "Payment Terms", path: "/payment-terms", icon: "PT", keywords: ["payment term"] },
  { title: "Payment Terms Templates", path: "/payment-terms-templates", icon: "PTT", keywords: ["payment terms template"] },
  { title: "Addresses", path: "/addresses", icon: "A", keywords: ["address", "location"] },
  { title: "Accounts", path: "/accounts", icon: "A", keywords: ["account"] },
  { title: "Chart of Accounts", path: "/chart-of-accounts", icon: "COA", keywords: ["chart of accounts", "ledgers"] },
  { title: "GL Entries", path: "/accounting/gl-entry", icon: "GL", keywords: ["gl entry", "general ledger", "gl", "ledger"] },
  { title: "Warehouses", path: "/warehouses", icon: "W", keywords: ["warehouse", "storage"] },
  { title: "Warehouse Types", path: "/warehouse-types", icon: "WT", keywords: ["warehouse type", "warehouse types", "storage type"] },
  { title: pluralize(getDoctypeAlias('Contact')), path: "/contact-list", icon: "C", keywords: ["contacts"] },
  { title: "PDC Entries", path: "/pdc", icon: "PDC", keywords: ["pdc", "post dated cheque", "cheque", "cheques"] },
  { title: "PDC Dashboard", path: "/pdc/dashboard", icon: "PD", keywords: ["pdc dashboard", "cheque dashboard", "overdue cheques"] },

  { title: getDoctypeAlias('Item') + " Groups", path: "/items/groups", icon: "IG", keywords: ["item group"] },
  { title: pluralize(getDoctypeAlias('Item')), path: "/items", icon: "I", keywords: ["item", "products", "inventory"] },
  { title: pluralize(getDoctypeAlias('Quotation')), path: "/quotations", icon: "Q", keywords: ["quotation", "quotes"] },
  { title: "UOM List", path: "/uom", icon: "U", keywords: ["unit", "measure", "uom"] },
  { title: "UOM Conversion List", path: "/uom/conversions", icon: "UC", keywords: ["uom conversion"] },
  { title: pluralize(getDoctypeAlias('Supplier')), path: "/Supplier-list", icon: "S", keywords: ["supplier"] },
  { title: "Naming Series", path: "/naming-series", icon: "N", keywords: ["naming series"] },
  { title: getDoctypeAlias('Item') + " Attributes", path: "/item-attributes", icon: "IA", keywords: ["item attribute"] },
  { title: "Cost Centers", path: "/cost-centers", icon: "CC", keywords: ["cost center"] },
  { title: pluralize(getDoctypeAlias('Sales Order')), path: "/sales-orders", icon: "SO", keywords: ["sales order", "so"] },
  { title: pluralize(getDoctypeAlias('Purchase Order')), path: "/purchase-orders", icon: "PO", keywords: ["purchase order", "po"] },
  { title: pluralize(getDoctypeAlias('Journal Entry')), path: "/journal-entries", icon: "JE", keywords: ["journal entry", "je"] },
  { title: getDoctypeAlias('Journal Entry') + " Templates", path: "/journal-entry-templates", icon: "JET", keywords: ["journal entry template"] },
  { title: pluralize(getDoctypeAlias('Purchase Receipt')), path: "/purchase-receipts", icon: "PRE", keywords: ["purchase receipt"] },
  { title: pluralize(getDoctypeAlias('Purchase Invoice')), path: "/purchase-invoices", icon: "PI", keywords: ["purchase invoice"] },
  { title: "Purchase Register", path: "/reports/view/Purchase%20Register", icon: "PR", keywords: ["purchase register", "report"] },
  { title: "Project List", path: "/projects", icon: "PR", keywords: ["project", "projects"] },
  { title: "Project Dashboard", path: "/projects/dashboard", icon: "PD", keywords: ["project dashboard", "dashboard"] },
  { title: "Tasks", path: "/tasks", icon: "TK", keywords: ["task", "tasks", "project task"] },
  { title: "Employee Activity Log", path: "/activity-logs", icon: "AL", keywords: ["activity log", "employee activity log", "logs"] },
  { title: "Project Template", path: "/project-templates", icon: "PT", keywords: ["project template"] },
  { title: "Terms", path: "/terms", icon: "TR", keywords: ["terms"] },
  { title: "Sales Taxes and Charges Template", path: "/sales-taxes-templates", icon: "S", keywords: ["tax template", "sales tax"] },
  { title: "Purchase Taxes and Charges Template", path: "/purchase-taxes-templates", icon: "P", keywords: ["tax template", "purchase tax"] },
  { title: "Print Format", path: "/print-format-list", icon: "P", keywords: ["print", "print format"] },
  { title: "Letter Head", path: "/letter-head", icon: "LH", keywords: ["letter head", "letterhead", "header", "footer", "print"] },
  { title: "Files", path: "/files", icon: "FL", keywords: ["file", "files", "uploads", "images", "attachments"] },
  { title: "Project Type", path: "/project-types", icon: "PT", keywords: ["project type"] },
  { title: "Departments", path: "/departments", icon: "DP", keywords: ["department"] },
  { title: "Leave Block List", path: "/leave-block-lists", icon: "LBL", keywords: ["leave block"] },
  { title: "Sales Person List", path: "/salesperson", icon: "SP", keywords: ["salesperson"] },
  { title: "System Settings", path: "/system-settings", icon: "SS", keywords: ["system", "settings"] },
  { title: "Email Accounts", path: "/email-accounts", icon: "EA", keywords: ["email", "accounts", "inbox", "mail"] },
  { title: "Email Account", path: "/email-accounts", icon: "EA", keywords: ["email", "account", "inbox", "mail"] },
  { title: "Email Server", path: "/system-settings", icon: "ES", keywords: ["email server"] },
  { title: pluralize(getDoctypeAlias('Sales Invoice')), path: "/sales-invoices", icon: "SI", keywords: ["sales invoice", "invoice"] },
  { title: "Sales Register", path: "/reports/view/Sales%20Register", icon: "SR", keywords: ["sales register", "report"] },
  { title: pluralize(getDoctypeAlias('Delivery Note')), path: "/delivery-notes", icon: "DN", keywords: ["delivery note"] },
  { title: "Fiscal Year List", path: "/fiscal-year", icon: "FY", keywords: ["fiscal year"] },
  { title: pluralize(getDoctypeAlias('Payment Entry')), path: "/payment-entries", icon: "PE", keywords: ["payment entry"] },
  { title: "Bank Accounts List", path: "/bank-accounts", icon: "BA", keywords: ["bank account"] },
  { title: "Banks List", path: "/banks", icon: "B", keywords: ["bank"] },
  { title: "Bank Account Types List", path: "/bank-account-types", icon: "BAT", keywords: ["bank account type"] },
  { title: "Bank Account Subtypes List", path: "/bank-account-subtypes", icon: "BAST", keywords: ["bank account subtype"] },
  { title: "Employees List", path: "/employee-list", icon: "E", keywords: ["employee", "staff"] },
  { title: "Lead Settings", path: "/lead-settings", icon: "LS", keywords: ["lead settings"] },
  { title: pluralize(getDoctypeAlias('Delivery Trip')), path: "/delivery-trips", icon: "DT", keywords: ["delivery trip"] },
  { title: "Drivers List", path: "/drivers", icon: "D", keywords: ["driver"] },
  { title: "Vehicles List", path: "/vehicles", icon: "V", keywords: ["vehicle"] },
  { title: pluralize(getDoctypeAlias('Supplier Quotation')), path: "/supplier-quotations", icon: "SQ", keywords: ["supplier quotation"] },
  { title: "User Group", path: "/user-groups", icon: "UG", keywords: ["user group"] },
  { title: "Estimations", path: "/estimations", icon: "E", keywords: ["estimation", "estimates"] },
  { title: "Estimation Based On", path: "/estimation-based-on", icon: "EB", keywords: ["estimation based on"] },
  { title: "Reports", path: "/reports", icon: "RP", keywords: ["report", "analytics"] },
  { title: "Admin Settings", path: "app/admin/settings", icon: "AS", keywords: ["admin", "settings"] },
  { title: "Doctypes", path: "/doctypes", icon: "DT", keywords: ["doctype", "doctypes", "customization"] },
  { title: "Data Import", path: "/data-import", icon: "DI", keywords: ["data", "import", "data import"] },
  { title: "Currency Exchange", path: "/exchange-rates", icon: "CE", keywords: ["currency exchange"] },
  { title: "Modules", path: "/modules", icon: "M", keywords: ["module", "modules"] },
  { title: "Custom Dashboards", path: "/custom-dashboards", icon: "CD", keywords: ["custom", "dashboard"] },
  { title: "Dashboard Charts", path: "/dashboard-charts", icon: "DC", keywords: ["dashboard", "chart"] },
  { title: "Number Cards", path: "/number-cards", icon: "NC", keywords: ["number", "card"] },
  { title: "Work Orders", path: "/work-orders", icon: "WO", keywords: ["work order", "manufacturing", "production"] },
  { title: "Subcontracting Orders", path: "/subcontracting-orders", icon: "SCO", keywords: ["subcontracting", "order"] },
  { title: "Stock Entry Types", path: "/stock-entry-types", icon: "SET", keywords: ["stock entry type"] },
  { title: "Batches", path: "/batches", icon: "BA", keywords: ["batch", "batches", "lot", "expiry", "stock"] },
  { title: "Stock Ledger", path: "/stock-ledger", icon: "SL", keywords: ["stock ledger", "stock", "ledger", "inventory history"] },
  { title: "Integrations", path: "/integrations", icon: "I", keywords: ["integration", "integrations", "api"] },
  { title: "Material Requests", path: "/material-requests", icon: "MR", keywords: ["material request", "material", "request", "mr"] },
  { title: "Stock Reconciliation", path: "/stock-reconciliation", icon: "SR", keywords: ["stock reconciliation", "stock", "reconcile", "sr"] },
  { title: "Notification Settings", path: "/notifications?tab=preferences", icon: "NS", keywords: ["notification", "notifications", "notification settings", "popup position", "preferences", "alert settings", "reminders", "messages", "alerts"] },
  { title: "Coupon List", path: "/coupons", icon: "C", keywords: ["coupon list", "coupons"] },
  { title: "Create Coupon", path: "/coupons/new", icon: "C", keywords: ["create coupon", "new coupon"] },
  { title: "Notification Settings", path: "/notifications?tab=preferences", icon: "NS", keywords: ["notification", "notifications", "notification settings", "preferences", "popup", "alerts", "reminders", "messages"] },
  { title: "Incoterms", path: "/incoterms", icon: "IC", keywords: ["incoterm", "incoterms", "delivery terms", "exw", "fob", "cif"] },
  { title: "New Incoterm", path: "/incoterms/new", icon: "IC", keywords: ["create incoterm", "new incoterm"] },
  { title: "Shipping Rules", path: "/shipping-rules", icon: "SR", keywords: ["shipping rule", "shipping rules", "shipping", "freight"] },
  { title: "Create Shipping Rule", path: "/shipping-rules/new", icon: "SR", keywords: ["create shipping rule", "new shipping rule"] },
  { title: "Client Scripts", path: "/client-scripts", icon: "CS", keywords: ["client script", "client scripts", "custom script", "javascript", "automation", "erpnext"] },
];

const STORAGE_KEY = "search_history";
const MAX_HISTORY = 5;

const getPageTitle = (pathname) => {
  if (pathname === "/notifications") return "Notifications & Reminders";
  if (pathname === "/shipping-rules" || pathname === "/shipping_rules") return "Shipping Rules";
  if (pathname === "/shipping-rules/new" || pathname === "/shipping_rules/new") return "Create Shipping Rule";
  if (pathname.startsWith("/shipping-rules/edit/") || pathname.startsWith("/shipping_rules/edit/")) return "Edit Shipping Rule";
  if ((pathname.includes("/shipping-rules/") || pathname.includes("/shipping_rules/")) && !pathname.endsWith("/new")) return "Shipping Rule Details";
  if (pathname === "/incoterms") return "Incoterms";
  if (pathname === "/incoterms/new") return "New Incoterm";
  if (pathname.startsWith("/incoterms/edit/")) return "Edit Incoterm";
  if (pathname.includes("/incoterms/") && !pathname.endsWith("/new")) return "Incoterm Details";
  if (pathname === "/client-scripts" || pathname === "/client_scripts") return "Client Scripts";
  if (pathname === "/client-scripts/new" || pathname === "/client_scripts/new") return "New Client Script";
  if (pathname.startsWith("/client-scripts/edit/") || pathname.startsWith("/client_scripts/edit/")) return "Edit Client Script";
  if ((pathname.includes("/client-scripts/") || pathname.includes("/client_scripts/")) && !pathname.endsWith("/new")) return "Client Script Details";
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/integrations") return "Integrations";
  if (pathname === "/leadlist") return pluralize(getDoctypeAlias('Lead'));
  if (pathname === "/ai-calls") return "AI Voice Call";
  if (pathname === "/opportunity") return pluralize(getDoctypeAlias('Opportunity'));
  if (pathname === "/users") return "Users";
  if (pathname === "/roles") return "Role List";
  if (pathname === "/settings/role-permissions" || pathname === "/roles/permissions") return "Role Permission Manager";
  if (pathname === "/settings/user-permissions" || pathname === "/user-permissions") return "User Permissions";
  if (pathname === "/settings/user-permissions/new" || pathname === "/user-permissions/new") return "New User Permission";
  if (pathname.startsWith("/settings/user-permissions/") || pathname.startsWith("/user-permissions/")) return "User Permission";
  if (pathname === "/employee-footprints" || pathname === "/settings/employee-footprints") return "Employee Footprint";
  if (pathname === "/roles/new") return "New Role";
  if (pathname.startsWith("/roles/")) return "Role Details";
  if (pathname === "/companies") return "Companies";
  if (pathname === "/salutations") return "Salutations";
  if (pathname === "/salutations/new") return "Create Salutation";
  if (pathname === "/genders/new") return "Genders";
  if (pathname === "/sources") return "Source List";
  if (pathname === "/sources/new") return "Sources";
  if (pathname === "/lead/new") return "Create " + getDoctypeAlias('Lead');
  if (pathname === "/opportunity/new") return "Create " + getDoctypeAlias('Opportunity');
  if (pathname === "/countries") return "Countries";
  if (pathname === "/regions") return "Region Master";
  if (pathname === "/regions/new") return "New Region";
  if (pathname.startsWith("/regions/")) return "Region Details";
  if (pathname === "/administrative-divisions") return "Administrative Divisions";
  if (pathname === "/administrative-divisions/new") return "New Administrative Division";
  if (pathname.startsWith("/administrative-divisions/")) return "Administrative Division Details";
  if (pathname === "/genders") return "Genders";
  if (pathname === "/currencies") return "Currencies";
  if (pathname === "/currencies/new") return "New Currency";
  if (pathname === "/territories") return "Territories";
  if (pathname === "/territories/new") return "New Territory";
  if (pathname === "/market-segments") return "Market Segments";
  if (pathname === "/industries") return "Industries";
  if (pathname === "/campaigns") return "Campaigns";
  if (pathname === "/campaigns/new") return "New Campaign";
  if (pathname.includes("/campaigns/") && pathname !== "/campaigns" && pathname !== "/campaigns/new") return "Campaign Details";
  if (pathname === "/opportunity-types") return getDoctypeAlias('Opportunity') + " Types";
  if (pathname === "/opportunity-types/new") return "Create " + getDoctypeAlias('Opportunity Type');
  if (pathname === "/sales-stages") return "Sales Stages";
  if (pathname === "/customer-groups") return getDoctypeAlias('Customer') + " Groups";
  if (pathname === "/mode-of-payment") return "Mode of Payment";
  if (pathname === "/payment-terms") return "Payment Terms";
  if (pathname === "/payment-terms-templates") return "Payment Terms Templates";
  if (pathname === "/addresses") return "Addresses";
  if (pathname === "/accounts") return "Accounts";
  if (pathname === "/accounting/gl-entry" || pathname === "/app/Dynamic/glentry" || pathname === "/app/Dynamic/gl-entry") return "GL Entries";
  if (pathname === "/activity-logs" || pathname === "/app/Dynamic/activitylog" || pathname === "/app/Dynamic/activity-log") return "Activity Logs";
  if (pathname === "/tasks" || pathname === "/app/Dynamic/task" || pathname === "/app/Dynamic/tasks") return "Tasks";
  if (pathname === "/warehouses") return "Warehouses";
  if (pathname === "/warehouse-types" || pathname === "/app/Dynamic/warehousetype") return "Warehouse Types";
  if (pathname === "/files" || pathname === "/app/Dynamic/file") return "Files";
  if (pathname === "/integration/new") return "Create Integration";
  if (pathname.startsWith("/integration/") && pathname !== "/integration/new") return "Integration Details";
  if (pathname === "/create-contact") return "Create " + getDoctypeAlias('Contact');
  if (pathname === "/contact-list") return pluralize(getDoctypeAlias('Contact'));
  if (pathname.startsWith("/contact-list/") && pathname !== "/contact-list") return `${getDoctypeAlias('Contact')} Details`;
  if (pathname === "/items/groups") return getDoctypeAlias('Item') + " Groups";
  if (pathname === "/items") return pluralize(getDoctypeAlias('Item'));
  if (pathname === "/quotations") return pluralize(getDoctypeAlias('Quotation'));
  if (pathname === "/uom") return "UOM List";
  if (pathname === "/uom/conversions") return "UOM Conversion List";
  if (pathname === "/supplier-list" || pathname.toLowerCase().includes("/supplier list") || pathname.toLowerCase().includes("/supplier-list")) return getDoctypeAlias('Supplier') + " Master Directory";
  if (pathname === "/create-supplier" || pathname.toLowerCase().includes("/create-supplier")) return "Create " + getDoctypeAlias('Supplier');
  if (pathname === "/create-supplier-group" || pathname.toLowerCase().includes("/create-supplier-group")) return "Create " + getDoctypeAlias('Supplier') + " Group";
  if (pathname === "/supplier-group-list" || pathname.toLowerCase().includes("/supplier-group-list")) return getDoctypeAlias('Supplier Group') + " List";
  if (pathname === "/supplier-quotations") return pluralize(getDoctypeAlias('Supplier Quotation'));
  if (pathname === "/supplier-quotations/new") return "Create " + getDoctypeAlias('Supplier Quotation');
  if (pathname === "/naming-series") return "Naming Series";
  if (pathname === "/estimations") return "Estimations";
  if (pathname === "/estimations/new") return "Create Estimation";
  if (pathname === "/estimation-based-on") return "Estimation Based On";
  if (pathname === "/item-attributes") return getDoctypeAlias('Item') + " Attributes";
  if (pathname === "/cost-centers") return "Cost Centers";
  if (pathname === "/cost-centers/new") return "Create " + getDoctypeAlias('Cost Center');
  if (pathname.includes("/cost-centers/") && pathname !== "/cost-centers" && pathname !== "/cost-centers/new") return `${getDoctypeAlias('Cost Center')} Details`;
  if (pathname === "/delivery-notes") return pluralize(getDoctypeAlias('Delivery Note'));
  if (pathname === "/delivery-notes/new") return "Create " + getDoctypeAlias('Delivery Note');
  if (pathname === "/sales-orders") return pluralize(getDoctypeAlias('Sales Order'));
  if (pathname === "/sales-orders/new") return "Create " + getDoctypeAlias('Sales Order');
  if (pathname === "/sales-invoices") return pluralize(getDoctypeAlias('Sales Invoice'));
  if (pathname === "/sales-invoices/new") return "Create " + getDoctypeAlias('Sales Invoice');
  if (pathname === "/purchase-orders") return pluralize(getDoctypeAlias('Purchase Order'));
  if (pathname === "/purchase-orders/new") return "Create " + getDoctypeAlias('Purchase Order');
  if (pathname === "/purchase-receipts") return pluralize(getDoctypeAlias('Purchase Receipt'));
  if (pathname === "/purchase-receipts/new") return "Create " + getDoctypeAlias('Purchase Receipt');
  if (pathname === "/journal-entries") return pluralize(getDoctypeAlias('Journal Entry'));
  if (pathname === "/journal-entries/new") return "Create " + getDoctypeAlias('Journal Entry');
  if (pathname === "/chart-of-accounts") return "Chart of Accounts";
  if (pathname === "/journal-entry-templates") return getDoctypeAlias('Journal Entry') + " Templates";
  if (pathname === "/journal-entry-templates/new") return "Create " + getDoctypeAlias('Journal Entry') + " Template";
  if (pathname === "/purchase-invoices") return pluralize(getDoctypeAlias('Purchase Invoice'));
  if (pathname === "/purchase-invoices/new") return "Create " + getDoctypeAlias('Purchase Invoice');
  if (pathname === "/payment-entries") return pluralize(getDoctypeAlias('Payment Entry'));
  if (pathname === "/payment-entries/new") return "Create " + getDoctypeAlias('Payment Entry');
  if (pathname === "/sales-taxes-templates") return "Sales Taxes and Charges Template";
  if (pathname === "/tax-templates/new") return "Create Tax Template";
  if (pathname === "/purchase-taxes-templates") return "Purchase Taxes and Charges Template";
  if (pathname === "/purchase-taxes-templates/new") return "Create Purchase Taxes Template";
  if (pathname === "/print-format-list") return "Print Format";
  if (pathname === "/print-format") return "Print Format Gallery";
  if (pathname.startsWith("/print-format/edit/")) return "Edit Print Format";
  if (pathname.startsWith("/print/")) return "Print Preview";
  if (pathname === "/letter-head" || pathname === "/app/Dynamic/letterhead") return "Letter Head";
  if (pathname === "/letter-head/new") return "Create Letter Head";
  if (pathname.startsWith("/letter-head/edit/")) return "Edit Letter Head";
  if (pathname === "/delivery-trips") return "Delivery Trips";
  if (pathname === "/delivery-trips/new") return "Create Delivery Trip";
  if (pathname === "/drivers") return "Drivers";
  if (pathname === "/drivers/new") return "Create Driver";
  if (pathname === "/vehicles") return "Vehicles";
  if (pathname === "/vehicles/new") return "Create Vehicle";
  if (pathname === "/leave-block-lists") return "Leave Block Lists";
  if (pathname === "/leave-block-lists/new") return "Create Leave Block List";
  if (pathname === "/project-types") return "Project Types";
  if (pathname === "/project-types/new") return "Create Project Type";
  if (pathname === "/user-groups") return "User Groups";
  if (pathname === "/user-groups/new") return "Create User Group";
  if (pathname === "/project-templates") return "Project Templates";
  if (pathname === "/project-templates/new") return "Create " + getDoctypeAlias('Project Template');
  if (pathname === "/email-accounts") return pluralize(getDoctypeAlias('Email Account'));
  if (pathname === "/email-accounts/new") return "Create " + getDoctypeAlias('Email Account');
  if (pathname === "/email-domain") return pluralize(getDoctypeAlias('Email Domain'));
  if (pathname === "/email-domain/new") return "Create " + getDoctypeAlias('Email Domain');
  if (pathname === "/customers") return "Customers";
  if (pathname === "/customers/new" || pathname === "/create-customer") return "Create Customer";
  if (pathname === "/items/new" || pathname === "/create-item") return "Create Item";
  if (pathname === "/create-project") return "Create Project";
  if (pathname === "/tasks/new") return "Create Task";
  if (pathname === "/create-payment-terms-template") return "Create Payment Terms Template";
  if (pathname === "/system-settings") return "System Settings";
  if (pathname === "/admin/settings") return "Admin Settings";
  if (pathname === "/lead-settings") return "Lead Settings";
  if (pathname === "/employee-list") return "Employee List";
  if (pathname === "/employee-create") return "Create Employee";
  if (pathname === "/reports") return "Reports";
  if (pathname === "/reports/new") return "Create Report";
  if (pathname === "/modules") return "Modules";
  if (pathname === "/data-import") return "Data Import";
  if (pathname === "/data-import/new") return "Create Data Import";
  if (pathname.includes("/data-import/") && pathname !== "/data-import" && pathname !== "/data-import/new") return "Data Import Details";
  if (pathname === "/custom-dashboards") return "Custom Dashboards";
  if (pathname === "/custom-dashboards/new") return "Create Custom Dashboard";
  if (pathname.includes("/custom-dashboards/") && pathname !== "/custom-dashboards" && pathname !== "/custom-dashboards/new") return "Custom Dashboard Details";
  if (pathname === "/dashboard-charts") return "Dashboard Charts";
  if (pathname === "/dashboard-charts/new") return "Create Dashboard Chart";
  if (pathname.includes("/dashboard-charts/") && pathname !== "/dashboard-charts" && pathname !== "/dashboard-charts/new") return "Dashboard Chart Details";
  if (pathname === "/number-cards") return "Number Cards";
  if (pathname === "/number-cards/new") return "Create Number Card";
  if (pathname.includes("/number-cards/") && pathname !== "/number-cards" && pathname !== "/number-cards/new") return "Number Card Details";
  if (pathname.includes("/modules/") && pathname !== "/modules") return "Edit Module";
  if (pathname === "/exchange-rates") return "Currency Exchange";
  if (pathname === "/create-exchange-rate") return "Create Currency Exchange";
  if (pathname.includes("/exchange-rates/") && pathname !== "/exchange-rates") return "Currency Exchange Details";
  if (pathname === "/price-lists") return "Price Lists";
  if (pathname === "/price-lists/new") return "Create Price List";
  if (pathname.includes("/price-lists/") && pathname !== "/price-lists" && pathname !== "/price-lists/new") return "Price List Details";
  if (pathname === "/tax-categories") return "Tax Categories";
  if (pathname === "/tax-categories/new") return "Create Tax Category";
  if (pathname.includes("/tax-categories/") && pathname !== "/tax-categories" && pathname !== "/tax-categories/new") return "Tax Category Details";
  if (pathname === "/salesperson") return "Sales Person";
  if (pathname === "/salesperson/new") return "Create Sales Person";

  if (pathname.includes("/lead/") && pathname !== "/leadlist" && pathname !== "/lead/new") return `${getDoctypeAlias('Lead')} Details`;
  if (pathname.includes("/opportunity/") && pathname !== "/opportunity" && pathname !== "/opportunity/new") return `${getDoctypeAlias('Opportunity')} Details`;
  if (pathname.includes("/users/") && pathname !== "/users") return `${getDoctypeAlias('User')} Details`;
  if (pathname.includes("/company/") && pathname !== "/companies") return `${getDoctypeAlias('Company')} Details`;
  if (pathname.includes("/customers/") && pathname !== "/customers" && pathname !== "/customers/new") return `${getDoctypeAlias('Customer')} Details`;
  if (pathname.includes("/salutations/") && pathname !== "/salutations" && pathname !== "/salutations/new") return "Salutation Details";
  if (pathname.includes("/sources/") && pathname !== "/sources" && pathname !== "/sources") return "Source Details";
  if (pathname.includes("/currencies/") && pathname !== "/currencies" && pathname !== "/currencies/new") return "Currency Details";
  if (pathname.includes("/opportunity-types/") && pathname !== "/opportunity-types") return `${getDoctypeAlias('Opportunity Type')} Details`;
  if (pathname.includes("/sales-stages/") && pathname !== "/sales-stages") return `${getDoctypeAlias('Sales Stage')} Details`;
  if (pathname.includes("/customer-groups/") && pathname !== "/customer-groups") return `${getDoctypeAlias('Customer Group')} Details`;
  if (pathname === "/mode-of-payment/new") return "New Mode of Payment";
  if (pathname.includes("/mode-of-payment/") && pathname !== "/mode-of-payment") return "Mode of Payment Details";
  if (pathname.includes("/payment-terms/") && pathname !== "/payment-terms") return "Payment Term Details";
  if (pathname.includes("/payment-terms-templates/") && pathname !== "/payment-terms-templates") return `${getDoctypeAlias('Payment Terms Template')} Details`;
  if (pathname.includes("/addresses/") && pathname !== "/addresses") return "Address Details";
  if (pathname.includes("/accounts/") && pathname !== "/accounts") return "Account Details";
  if (pathname.startsWith("/accounting/gl-entry/")) return `${getDoctypeAlias('GL Entry')} Details`;
  if (pathname.includes("/warehouses/") && pathname !== "/warehouses") return `${getDoctypeAlias('Warehouse')} Details`;
  if (pathname.includes("/items/groups/") && pathname !== "/items/groups") return `${getDoctypeAlias('Item Group')} Details`;
  if (pathname.includes("/items/") && pathname !== "/items") return `${getDoctypeAlias('Item')} Details`;
  if (pathname.includes("/quotations/") && pathname !== "/quotations" && pathname !== "/quotations/new") return `${getDoctypeAlias('Quotation')} Details`;
  if (pathname === "/pdc") return "PDC Entries";
  if (pathname === "/pdc/dashboard") return "PDC Dashboard";
  if (pathname === "/pdc/new") return "Create PDC Entry";
  if (pathname.startsWith("/pdc/")) return "PDC Details";
  if (pathname.includes("/estimations/") && pathname !== "/estimations" && pathname !== "/estimations/new") return "Estimation Details";
  if (pathname.includes("/uom/") && pathname !== "/uom") return "Unit of Measure Details";
  if (pathname.includes("/uom/conversions/") && pathname !== "/uom/conversions") return "UOM Conversion Details";
  if (pathname.includes("/item-attributes/") && pathname !== "/item-attributes") return `${getDoctypeAlias('Item Attribute')} Details`;
  if (pathname.includes("/cost-centers/") && pathname !== "/cost-centers" && pathname !== "/cost-centers/new") return `${getDoctypeAlias('Cost Center')} Details`;
  if (pathname.includes("/sales-orders/") && pathname !== "/sales-orders" && pathname !== "/sales-orders/new") return `${getDoctypeAlias('Sales Order')} Details`;
  if (pathname.includes("/salesperson/") && pathname !== "/salesperson" && pathname !== "/salesperson/new") return `${getDoctypeAlias('Sales Person')} Details`;
  if (pathname.includes("/journal-entries/") && pathname !== "/journal-entries" && pathname !== "/journal-entries/new") return `${getDoctypeAlias('Journal Entry')} Details`;
  if (pathname.includes("/journal-entry-templates/") && pathname !== "/journal-entry-templates" && pathname !== "/journal-entry-templates/new") return "Journal Entry Template Details";
  if (pathname.includes("/sales-invoices/") && pathname !== "/sales-invoices" && pathname !== "/sales-invoices/new") return `${getDoctypeAlias('Sales Invoice')} Details`;
  if (pathname.includes("/delivery-notes/") && pathname !== "/delivery-notes" && pathname !== "/delivery-notes/new") return `${getDoctypeAlias('Delivery Note')} Details`;
  if (pathname.includes("/purchase-orders/") && pathname !== "/purchase-orders" && pathname !== "/purchase-orders/new") return `${getDoctypeAlias('Purchase Order')} Details`;
  if (pathname.includes("/purchase-receipts/") && pathname !== "/purchase-receipts" && pathname !== "/purchase-receipts/new") return `${getDoctypeAlias('Purchase Receipt')} Details`;
  if (pathname.includes("/purchase-invoices/") && pathname !== "/purchase-invoices" && pathname !== "/purchase-invoices/new") return `${getDoctypeAlias('Purchase Invoice')} Details`;
  if (pathname.includes("/payment-entries/") && pathname !== "/payment-entries" && pathname !== "/payment-entries/new") return `${getDoctypeAlias('Payment Entry')} Details`;
  if (pathname.includes("/supplier-details/") || pathname.includes("/suppliers/edit/")) return `${getDoctypeAlias('Supplier')} Details`;
  if (pathname.includes("/supplier-group-list/") && pathname !== "/supplier-group-list") return `${getDoctypeAlias('Supplier Group')} Details`;
  if (pathname.includes("/supplier-quotations/") && pathname !== "/supplier-quotations" && pathname !== "/supplier-quotations/new") return `${getDoctypeAlias('Supplier Quotation')} Details`;
  if (pathname === "/projects") return "Projects";
  if (pathname === "/projects/new") return "Create Project";
  if (pathname.includes("/projects/") && pathname !== "/projects" && pathname !== "/projects/new") return `${getDoctypeAlias('Project')} Details`;
  if (pathname.includes("/tasks/") && pathname !== "/tasks" && pathname !== "/tasks/new") return "Task Details";
  if (pathname.includes("/project-templates/") && pathname !== "/project-templates" && pathname !== "/project-templates/new") return `${getDoctypeAlias('Project Template')} Details`;
  if (pathname.includes("/email-accounts/") && pathname !== "/email-accounts" && pathname !== "/email-accounts/new") return `${getDoctypeAlias('Email Account')} Details`;
  if (pathname.includes("/email-domain/") && pathname !== "/email-domain" && pathname !== "/email-domain/new") return `${getDoctypeAlias('Email Domain')} Details`;
  if (pathname.includes("/employee-details/") && pathname !== "/employee-details" && pathname !== "/employee-details/new") return `${getDoctypeAlias('Employee')} Details`;
  if (pathname.includes("/banks/") && pathname !== "/banks" && pathname !== "/banks/new") return `${getDoctypeAlias('Bank')} Details`;
  if (pathname.includes("/bank-accounts/") && pathname !== "/bank-accounts" && pathname !== "/bank-accounts/new") return `${getDoctypeAlias('Bank Account')} Details`;
  if (pathname.includes("/bank-account-types/") && pathname !== "/bank-account-types" && pathname !== "/bank-account-types/new") return "Bank Account Type Details";
  if (pathname.includes("/bank-account-subtypes/") && pathname !== "/bank-account-subtypes" && pathname !== "/bank-account-subtypes/new") return "Bank Account Subtype Details";
  if (pathname.includes("/fiscal-year/") && pathname !== "/fiscal-year" && pathname !== "/fiscal-year/new") return "Fiscal Year Details";
  if (pathname.includes("/sales-taxes-templates/") && pathname !== "/sales-taxes-templates" && pathname !== "/sales-taxes-templates/new") return "Sales Taxes Template Details";
  if (pathname.includes("/purchase-taxes-templates/") && pathname !== "/purchase-taxes-templates" && pathname !== "/purchase-taxes-templates/new") return "Purchase Taxes Template Details";
  if (pathname.includes("/departments/") && pathname !== "/departments" && pathname !== "/departments/new") return `${getDoctypeAlias('Department')} Details`;
  if (pathname.includes("/market-segments/") && pathname !== "/market-segments" && pathname !== "/market-segments/new") return "Market Segment Details";
  if (pathname.includes("/terms/") && pathname !== "/terms" && pathname !== "/terms/new") return "Terms Details";
  if (pathname.includes("/delivery-trips/") && pathname !== "/delivery-trips" && pathname !== "/delivery-trips/new") return `${getDoctypeAlias('Delivery Trip')} Details`;
  if (pathname.includes("/drivers/") && pathname !== "/drivers" && pathname !== "/drivers/new") return `${getDoctypeAlias('Driver')} Details`;
  if (pathname.includes("/vehicles/") && pathname !== "/vehicles" && pathname !== "/vehicles/new") return `${getDoctypeAlias('Vehicle')} Details`;
  if (pathname.includes("/leave-block-lists/") && pathname !== "/leave-block-lists" && pathname !== "/leave-block-lists/new") return "Leave Block List Details";
  if (pathname.includes("/project-types/") && pathname !== "/project-types" && pathname !== "/project-types/new") return "Project Type Details";
  if (pathname.includes("/user-groups/") && pathname !== "/user-groups" && pathname !== "/user-groups/new") return "User Group Details";
  if (pathname.includes("/reports/") && pathname !== "/reports" && pathname !== "/reports/new" && !pathname.includes("/reports/view/")) return "Report Details";
  if (pathname.includes("/warehouse-types/") && pathname !== "/warehouse-types") return `${getDoctypeAlias('Warehouse Type')} Details`;
  if (pathname.startsWith("/reports/view/")) {
    return decodeURIComponent(pathname.replace("/reports/view/", ""));
  }

  if (pathname === "/work-orders") return "Work Orders";
  if (pathname === "/work-orders/new") return "Create Work Order";
  if (pathname.includes("/work-orders/") && pathname !== "/work-orders" && pathname !== "/work-orders/new") return "Work Order Details";
  if (pathname === "/subcontracting-orders") return "Subcontracting Orders";
  if (pathname === "/subcontracting-orders/new") return "Create Subcontracting Order";
  if (pathname.includes("/subcontracting-orders/") && pathname !== "/subcontracting-orders" && pathname !== "/subcontracting-orders/new") return "Subcontracting Order Details";
  if (pathname === "/stock-entry-types") return "Stock Entry Types";
  if (pathname === "/stock-entry-types/new") return "Create Stock Entry Type";
  if (pathname.includes("/stock-entry-types/") && pathname !== "/stock-entry-types" && pathname !== "/stock-entry-types/new") return "Stock Entry Type Details";
  if (pathname === "/batches") return "Batches";
  if (pathname === "/batches/new") return "Create Batch";
  if (pathname.includes("/batches/") && pathname !== "/batches" && pathname !== "/batches/new") return "Batch Details";
  if (pathname === "/stock-entries") return pluralize(getDoctypeAlias('Stock Entry'));
  if (pathname === "/stock-entries/new") return "Create " + getDoctypeAlias('Stock Entry');
  if (pathname.includes("/stock-entries/") && pathname !== "/stock-entries" && pathname !== "/stock-entries/new") return `${getDoctypeAlias('Stock Entry')} Details`;

  if (pathname === "/stock-ledger") return "Stock Ledger";
  if (pathname.includes("/stock-ledger/") && pathname !== "/stock-ledger") return "Stock Ledger Details";

  if (pathname.toLowerCase() === "/app/dynamic/stockentry") return "Stock Entries";
  if (pathname.toLowerCase().startsWith("/app/dynamic/stockentry/")) return "Stock Entry Details";
  if (pathname.toLowerCase() === "/app/dynamic/stockledger") return "Stock Ledger";
  if (pathname.toLowerCase().startsWith("/app/dynamic/stockledger/")) return "Stock Ledger Details";

  if (pathname === "/material-requests") return "Material Requests";
  if (pathname === "/material-requests/new") return "Create Material Request";
  if (pathname.includes("/material-requests/") && pathname !== "/material-requests" && pathname !== "/material-requests/new") return "Material Request Details";

  if (pathname === "/stock-reconciliation") return "Stock Reconciliation";
  if (pathname === "/stock-reconciliation/new") return "Create Stock Reconciliation";
  if (pathname.includes("/stock-reconciliation/") && pathname !== "/stock-reconciliation" && pathname !== "/stock-reconciliation/new") return "Stock Reconciliation Details";

  if (pathname === "/coupons") return "Coupons";
  if (pathname === "/coupons/new") return "Create Coupon";
  if (pathname.includes("/coupons/") && pathname !== "/coupons" && pathname !== "/coupons/new") return "Coupon Details";

  return "";
};


const getParentBreadcrumb = (pageTitle) => {
  const a = getDoctypeAlias;
  const map = {
    "Integration Details": { title: "Integrations", path: "/integrations" },
    "Create Integration": { title: "Integrations", path: "/integrations" },
    [`${a('Contact')} Details`]: { title: pluralize(a('Contact')), path: "/contact-list" },
    ["Create " + a('Contact')]: { title: pluralize(a('Contact')), path: "/contact-list" },
    [`${a('Lead')} Details`]: { title: a('Lead') + "s", path: "/leadlist" },
    ["Create " + a('Lead')]: { title: a('Lead') + "s", path: "/leadlist" },
    [`${a('Opportunity')} Details`]: { title: pluralize(a('Opportunity')), path: "/opportunity" },
    ["Create " + a('Opportunity')]: { title: pluralize(a('Opportunity')), path: "/opportunity" },
    [`${a('User')} Details`]: { title: "Users", path: "/users" },
    "Role Details": { title: "Role List", path: "/roles" },
    "New Role": { title: "Role List", path: "/roles" },
    "Role Permission Manager": { title: "Role List", path: "/roles" },
    [`${a('Company')} Details`]: { title: "Companies", path: "/companies" },
    "Salutation Details": { title: "Salutations", path: "/salutations" },
    "Source Details": { title: "Sources", path: "/sources" },
    "Currency Details": { title: "Currencies", path: "/currencies" },
    [`${a('Opportunity Type')} Details`]: { title: a('Opportunity') + " Types", path: "/opportunity-types" },
    ["Create " + a('Opportunity Type')]: { title: a('Opportunity') + " Types", path: "/opportunity-types" },
    [`${a('Sales Stage')} Details`]: { title: "Sales Stages", path: "/sales-stages" },
    [`${a('Customer Group')} Details`]: { title: a('Customer') + " Groups", path: "/customer-groups" },
    "New Mode of Payment": { title: "Mode of Payment", path: "/mode-of-payment" },
    "Mode of Payment Details": { title: "Mode of Payment", path: "/mode-of-payment" },
    "Payment Term Details": { title: "Payment Terms", path: "/payment-terms" },
    [`${a('Payment Terms Template')} Details`]: { title: "Payment Terms Templates", path: "/payment-terms-templates" },
    "Address Details": { title: "Addresses", path: "/addresses" },
    "Account Details": { title: "Accounts", path: "/accounts" },
    [`${a('GL Entry')} Details`]: { title: "GL Entries", path: "/accounting/gl-entry" },
    [`${a('Warehouse')} Details`]: { title: "Warehouses", path: "/warehouses" },
    [`${a('Warehouse Type')} Details`]: { title: "Warehouse Types", path: "/warehouse-types" },
    [`${a('Item Group')} Details`]: { title: a('Item') + " Groups", path: "/items/groups" },

    [`${a('Item')} Details`]: { title: a('Item') + "s", path: "/items" },
    ["Create " + a('Item')]: { title: a('Item') + "s", path: "/items" },
    [`${a('Quotation')} Details`]: { title: a('Quotation') + "s", path: "/quotations" },
    "Estimation Details": { title: "Estimations", path: "/estimations" },
    "PDC Dashboard": { title: "PDC Entries", path: "/pdc" },
    "Create PDC Entry": { title: "PDC Entries", path: "/pdc" },
    "PDC Details": { title: "PDC Entries", path: "/pdc" },
    "Unit of Measure Details": { title: "UOM List", path: "/uom" },
    "UOM Conversion Details": { title: "UOM Conversion List", path: "/uom/conversions" },
    [`${a('Item Attribute')} Details`]: { title: a('Item') + " Attributes", path: "/item-attributes" },
    [`${a('Cost Center')} Details`]: { title: "Cost Centers", path: "/cost-centers" },
    ["Create " + a('Cost Center')]: { title: "Cost Centers", path: "/cost-centers" },
    [`${a('Sales Order')} Details`]: { title: a('Sales Order') + "s", path: "/sales-orders" },
    ["Create " + a('Sales Order')]: { title: a('Sales Order') + "s", path: "/sales-orders" },
    [`${a('Sales Invoice')} Details`]: { title: a('Sales Invoice') + "s", path: "/sales-invoices" },
    ["Create " + a('Sales Invoice')]: { title: a('Sales Invoice') + "s", path: "/sales-invoices" },
    [`${a('Delivery Note')} Details`]: { title: a('Delivery Note') + "s", path: "/delivery-notes" },
    ["Create " + a('Delivery Note')]: { title: a('Delivery Note') + "s", path: "/delivery-notes" },
    [`${a('Purchase Order')} Details`]: { title: a('Purchase Order') + "s", path: "/purchase-orders" },
    ["Create " + a('Purchase Order')]: { title: a('Purchase Order') + "s", path: "/purchase-orders" },
    [`${a('Purchase Receipt')} Details`]: { title: a('Purchase Receipt') + "s", path: "/purchase-receipts" },
    ["Create " + a('Purchase Receipt')]: { title: a('Purchase Receipt') + "s", path: "/purchase-receipts" },
    [`${a('Purchase Invoice')} Details`]: { title: a('Purchase Invoice') + "s", path: "/purchase-invoices" },
    ["Create " + a('Purchase Invoice')]: { title: a('Purchase Invoice') + "s", path: "/purchase-invoices" },
    [`${a('Sales Person')} Details`]: { title: "Sales Person", path: "/salesperson" },
    [`${a('Journal Entry')} Details`]: { title: pluralize(a('Journal Entry')), path: "/journal-entries" },
    ["Create " + a('Journal Entry')]: { title: pluralize(a('Journal Entry')), path: "/journal-entries" },
    "Journal Entry Template Details": { title: pluralize(a('Journal Entry')) + " Templates", path: "/journal-entry-templates" },
    [`${a('Payment Entry')} Details`]: { title: pluralize(a('Payment Entry')), path: "/payment-entries" },
    ["Create " + a('Payment Entry')]: { title: pluralize(a('Payment Entry')), path: "/payment-entries" },
    [`${a('Project')} Details`]: { title: "Projects", path: "/projects" },
    [`${a('Project Template')} Details`]: { title: "Project Templates", path: "/project-templates" },
    ["Create " + a('Project Template')]: { title: "Project Templates", path: "/project-templates" },
    [`${a('Email Account')} Details`]: { title: pluralize(a('Email Account')), path: "/email-accounts" },
    ["Create " + a('Email Account')]: { title: pluralize(a('Email Account')), path: "/email-accounts" },
    [`${a('Email Domain')} Details`]: { title: pluralize(a('Email Domain')), path: "/email-domain" },
    ["Create " + a('Email Domain')]: { title: pluralize(a('Email Domain')), path: "/email-domain" },
    [`${a('Employee')} Details`]: { title: "Employees", path: "/employee-list" },
    [`${a('Bank')} Details`]: { title: "Banks", path: "/banks" },
    [`${a('Bank Account')} Details`]: { title: "Bank Accounts", path: "/bank-accounts" },
    "Bank Account Type Details": { title: "Bank Account Types", path: "/bank-account-types" },
    "Bank Account Subtype Details": { title: "Bank Account Subtypes", path: "/bank-account-subtypes" },
    "Fiscal Year Details": { title: "Fiscal Years", path: "/fiscal-year" },
    "Sales Taxes Template Details": { title: "Sales Taxes Templates", path: "/sales-taxes-templates" },
    "Purchase Taxes Template Details": { title: "Purchase Taxes Templates", path: "/purchase-taxes-templates" },
    "Create Purchase Taxes Template": { title: "Purchase Taxes Templates", path: "/purchase-taxes-templates" },
    [`${a('Department')} Details`]: { title: "Departments", path: "/departments" },
    "Market Segment Details": { title: "Market Segments", path: "/market-segments" },
    "Terms Details": { title: "Terms", path: "/terms" },
    ["Create " + a('Supplier')]: { title: a('Supplier') + " Master Directory", path: "/supplier-list" },
    [a('Supplier') + " Details"]: { title: a('Supplier') + " Master Directory", path: "/supplier-list" },
    ["Create " + a('Supplier') + " Group"]: { title: a('Supplier') + " Group List", path: "/supplier-group-list" },
    [a('Supplier') + " Group Details"]: { title: a('Supplier') + " Group List", path: "/supplier-group-list" },
    ["Create " + a('Supplier Quotation')]: { title: pluralize(a('Supplier Quotation')), path: "/supplier-quotations" },
    [`${a('Supplier Quotation')} Details`]: { title: pluralize(a('Supplier Quotation')), path: "/supplier-quotations" },
    [`${a('Delivery Trip')} Details`]: { title: a('Delivery Trip') + "s", path: "/delivery-trips" },
    ["Create " + a('Delivery Trip')]: { title: a('Delivery Trip') + "s", path: "/delivery-trips" },
    [`${a('Driver')} Details`]: { title: "Drivers", path: "/drivers" },
    "Create Driver": { title: "Drivers", path: "/drivers" },
    [`${a('Vehicle')} Details`]: { title: "Vehicles", path: "/vehicles" },
    "Create Vehicle": { title: "Vehicles", path: "/vehicles" },
    "Leave Block List Details": { title: "Leave Block Lists", path: "/leave-block-lists" },
    "Create Leave Block List": { title: "Leave Block Lists", path: "/leave-block-lists" },
    "Project Type Details": { title: "Project Types", path: "/project-types" },
    "Create Project Type": { title: "Project Types", path: "/project-types" },
    "User Group Details": { title: "User Groups", path: "/user-groups" },
    "Create User Group": { title: "User Groups", path: "/user-groups" },
    "Project Templates": { title: "Projects", path: "/projects" },
    [a('Customer') + " Details"]: { title: a('Customer') + "s", path: "/customers" },
    ["Create " + a('Customer')]: { title: a('Customer') + "s", path: "/customers" },
    "Create Project": { title: "Projects", path: "/projects" },
    "Task Details": { title: "Tasks", path: "/tasks" },
    "Create Task": { title: "Tasks", path: "/tasks" },
    "Create Payment Terms Template": { title: "Payment Terms Templates", path: "/payment-terms-templates" },
    "Create Employee": { title: "Employees", path: "/employee-list" },
    "Reports": { title: "Reports", path: "/reports" },
    "Create Report": { title: "Reports", path: "/reports" },
    "Edit Module": { title: "Modules", path: "/modules" },
    "Report Details": { title: "Reports", path: "/reports" },
    "Create Currency Exchange": { title: "Currency Exchange", path: "/exchange-rates" },
    "Currency Exchange Details": { title: "Currency Exchange", path: "/exchange-rates" },
    "Create Price List": { title: "Price Lists", path: "/price-lists" },
    "Price List Details": { title: "Price Lists", path: "/price-lists" },
    "Create Tax Category": { title: "Tax Categories", path: "/tax-categories" },
    "Tax Category Details": { title: "Tax Categories", path: "/tax-categories" },
    "New Campaign": { title: "Campaigns", path: "/campaigns" },
    "Campaign Details": { title: "Campaigns", path: "/campaigns" },
    "Custom Dashboard Details": { title: "Custom Dashboards", path: "/custom-dashboards" },
    "Create Custom Dashboard": { title: "Custom Dashboards", path: "/custom-dashboards" },
    "Dashboard Chart Details": { title: "Dashboard Charts", path: "/dashboard-charts" },
    "Create Dashboard Chart": { title: "Dashboard Charts", path: "/dashboard-charts" },
    "Number Card Details": { title: "Number Cards", path: "/number-cards" },
    "Create Number Card": { title: "Number Cards", path: "/number-cards" },
    "Data Import Details": { title: "Data Import", path: "/data-import" },
    "Create Data Import": { title: "Data Import", path: "/data-import" },
    [`${a('Stock Entry')} Details`]: { title: pluralize(a('Stock Entry')), path: "/stock-entries" },
    ["Create " + a('Stock Entry')]: { title: pluralize(a('Stock Entry')), path: "/stock-entries" },
    "Stock Ledger Details": { title: "Stock Ledger", path: "/stock-ledger" },
    "Work Order Details": { title: "Work Orders", path: "/work-orders" },
    "Create Work Order": { title: "Work Orders", path: "/work-orders" },
    "Subcontracting Order Details": { title: "Subcontracting Orders", path: "/subcontracting-orders" },
    "Create Subcontracting Order": { title: "Subcontracting Orders", path: "/subcontracting-orders" },
    "Stock Entry Type Details": { title: "Stock Entry Types", path: "/stock-entry-types" },
    "Create Stock Entry Type": { title: "Stock Entry Types", path: "/stock-entry-types" },
    "Batch Details": { title: "Batches", path: "/batches" },
    "Create Batch": { title: "Batches", path: "/batches" },
    "Material Request Details": { title: "Material Requests", path: "/material-requests" },
    "Create Material Request": { title: "Material Requests", path: "/material-requests" },
    "Stock Reconciliation Details": { title: "Stock Reconciliation", path: "/stock-reconciliation" },
    "Create Stock Reconciliation": { title: "Stock Reconciliation", path: "/stock-reconciliation" },
    "Coupon Details": { title: "Coupons", path: "/coupons" },
    "Create Coupon": { title: "Coupons", path: "/coupons" },
    "New Client Script": { title: "Client Scripts", path: "/client-scripts" },
    "Edit Client Script": { title: "Client Scripts", path: "/client-scripts" },
    "Client Script Details": { title: "Client Scripts", path: "/client-scripts" },
    "Notifications & Reminders": { title: "Dashboard", path: "/dashboard" },
    "Reminders": { title: "Notifications & Reminders", path: "/notifications" },
  };
  return map[pageTitle] || null;
};

export default function Navbar() {
  const [theme, setTheme] = useState(() => localStorage.getItem("crm_theme") || "light");
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [user, setUser] = useState(null);
  const [DynamicPages, setDynamicPages] = useState([]);
  const searchRef = useRef(null);
  const userRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isLeadDetailsPage =
    (location.pathname.startsWith('/lead/') && location.pathname !== '/lead/new' && location.pathname !== '/leadlist') ||
    location.pathname.startsWith('/lead-details/');
  const isOpportunityDetailsPage =
    (location.pathname.startsWith('/opportunity/') && location.pathname !== '/opportunity/new' && location.pathname !== '/opportunity') ||
    (location.pathname.startsWith('/opportunities/') && location.pathname !== '/opportunities/new' && location.pathname !== '/opportunities') ||
    location.pathname.startsWith('/opportunity-details/');
  const [daysLeft, setDaysLeft] = useState(null)
  const [showWarning, setShowWarning] = useState(true);
  const [subscribedApps, setSubscribedApps] = useState({ mail: false, whatsapp: false });

  useEffect(() => {
    const userEmail = localStorage.getItem("user_email") || user?.email;
    if (!userEmail) return;
    fetch(`https://app.octopussuites.com/api/sso/user-apps?email=${encodeURIComponent(userEmail)}`)
      .then(res => res.json())
      .then(data => {
        if (data?.success && data?.hasAppAccess) {
          setSubscribedApps({
            mail: !!data.hasAppAccess.mail,
            whatsapp: !!data.hasAppAccess.whatsapp
          });
        }
      })
      .catch(() => { });
  }, [user]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("crm_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark");
  };



  useEffect(() => {
    let trialEndMs = null;

    const computeDaysFromMs = (endMs) => {
      if (!endMs || Number.isNaN(endMs)) return 0;
      const remainingMs = endMs - Date.now();
      return remainingMs > 0 ? Math.ceil(remainingMs / (1000 * 60 * 60 * 24)) : 0;
    };

    const syncFromToken = () => {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      if (!token) return null;
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        if (decoded.trial_ends_at) {
          const endMs = new Date(decoded.trial_ends_at).getTime();
          if (!Number.isNaN(endMs)) {
            trialEndMs = endMs;
            setDaysLeft(computeDaysFromMs(endMs));
          }
        }
        return token;
      } catch (err) {
        console.error("Error decoding token:", err);
        return token;
      }
    };

    const fetchBackendTrialStatus = async () => {
      const token = syncFromToken();
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE_URL}/auth/trial-status`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.trial_ends_at) {
            const endMs = new Date(data.trial_ends_at).getTime();
            if (!Number.isNaN(endMs)) {
              trialEndMs = endMs;
            }
          }
          if (typeof data.remaining_days === "number") {
            setDaysLeft(Math.max(0, data.remaining_days));
          } else if (trialEndMs !== null) {
            setDaysLeft(computeDaysFromMs(trialEndMs));
          }
        }
      } catch {
        if (trialEndMs !== null) {
          setDaysLeft(computeDaysFromMs(trialEndMs));
        }
      }
    };

    fetchBackendTrialStatus();

    const tickInterval = setInterval(() => {
      if (trialEndMs !== null) {
        setDaysLeft(computeDaysFromMs(trialEndMs));
      }
    }, 60000);

    const handleFocus = () => fetchBackendTrialStatus();
    window.addEventListener("focus", handleFocus);
    window.addEventListener("storage", handleFocus);

    return () => {
      clearInterval(tickInterval);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("storage", handleFocus);
    };
  }, []);


  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        let history = JSON.parse(saved);
        // Filter out buggy D B suffixes and obsolete notification duplicates
        history = history.filter(h =>
          !h.title.includes(" D B") &&
          h.title !== "Notifications & Messages" &&
          h.title !== "Notifications" &&
          h.title !== "Reminders" &&
          !h.path.toLowerCase().includes("/app/dynamic/universalnotification")
        );
        setSearchHistory(history);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      } catch { }
    }
  }, []);


  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        if (!token) return;

        let decodedToken;
        try {
          decodedToken = JSON.parse(atob(token.split('.')[1]));
        } catch (e) {
          console.error("Invalid token format:", e);
          return;
        }

        const currentUserEmail = decodedToken.sub;
        let currentUser;

        if (currentUserEmail === "admin") {
          currentUser = { first_name: "Super", role: "super_admin", id: "0" };
        } else {
          const usersRes = await axios.get(`${API_BASE_URL}/users`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          currentUser = usersRes.data.users?.find(u => u.email === currentUserEmail);
        }

        if (!currentUser) {
          currentUser = {
            first_name: "User",
            role: decodedToken.role || "admin",
            email: currentUserEmail,
            id: decodedToken.user_id
          };
        } else {
          currentUser.id = currentUser.id || decodedToken.user_id;
        }

        setUser(currentUser);

      } catch (err) {
        console.error("User fetch error:", err);
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('access_token');
          window.location.href = '/login';
          return;
        }

        // Safe fallback for UI resilience if /users is temporarily unavailable or non-401
        try {
          const token = localStorage.getItem("token") || localStorage.getItem("access_token");
          if (token) {
            const decodedToken = JSON.parse(atob(token.split('.')[1]));
            setUser(prevUser => prevUser || {
              first_name: decodedToken.sub === "admin" ? "Super" : "User",
              role: decodedToken.role || "admin",
              email: decodedToken.sub,
              id: decodedToken.user_id
            });
          }
        } catch (fallbackErr) {
          console.error("Navbar user fallback error:", fallbackErr);
        }
      }
    };
    fetchUser();
  }, [navigate]);


  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchDynamicDoctypes = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        if (!token) return;
        const res = await axios.get(`${API_BASE_URL}/system/doctypes?fetch_type=Dynamic`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data && res.data.doctypes) {
          const newPages = res.data.doctypes
            .filter(dt => !dt.includes(" D B"))
            .filter(dt => dt.toLowerCase() !== "activity log")
            .filter(dt => !PAGES.some(p => p.title.toLowerCase() === dt.toLowerCase() || p.title.toLowerCase() === dt.toLowerCase() + "s" || p.title.toLowerCase() === dt.toLowerCase() + " list"))
            .map(dt => ({
              title: dt,
              path: `/app/Dynamic/${dt.replace(/\s+/g, '').toLowerCase()}`,
              icon: dt.charAt(0).toUpperCase(),
              keywords: [dt.toLowerCase(), "custom", "doctype", "list", dt]
            }));
          setDynamicPages(newPages);
        }
      } catch (err) {
        console.error("Error fetching doctypes for search:", err);
      }
    };
    fetchDynamicDoctypes();
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "g") {
        e.preventDefault();
        searchRef.current?.querySelector("input")?.focus();
        setShowResults(true);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  const isAuthPage = ["/", "/onboarding", "/login", "/forgot-password", "/reset-password"].includes(location.pathname);
  if (isAuthPage) return null;

  const allPages = [...getPages(), ...DynamicPages];
  const filteredPages = allPages.filter((page) => {
    // Only show "Notification Settings" for notification related searches in navbar
    if (
      page.path.toLowerCase().includes("/app/dynamic/universalnotification") ||
      (page.path.toLowerCase().includes("/notifications") && page.title !== "Notification Settings")
    ) {
      return false;
    }

    const term = searchTerm.toLowerCase();
    return (
      page.title.toLowerCase().includes(term) ||
      page.path.toLowerCase().includes(term) ||
      page.keywords.some(k => k.toLowerCase().includes(term))
    );
  });

  const saveToHistory = (page) => {
    const newHistory = [page, ...searchHistory.filter(h => h.path !== page.path)].slice(0, MAX_HISTORY);
    setSearchHistory(newHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  };

  const handleNavigate = (page) => {
    saveToHistory(page);
    setSearchTerm("");
    setShowResults(false);
    // Ensure the path is absolute to prevent relative navigation errors from old cached history
    const targetPath = page.path.startsWith('/') ? page.path : '/' + page.path;
    navigate(targetPath);
  };

  const handleLogout = () => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    if (token) {
      fetch(`${API_BASE_URL}/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_email");
    localStorage.removeItem("login_provider");
    navigate("/login");
  };

  const getUserInitials = () => {
    if (!user) return "U";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    if (firstName && lastName) return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    if (firstName) return firstName.charAt(0).toUpperCase();
    return "U";
  };

  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Close mobile search on Escape or navigation
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setMobileSearchOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const currentPageTitle = getPageTitle(location.pathname);
  const showPath = currentPageTitle !== "Login" && currentPageTitle !== "";
  const parentPath = getParentBreadcrumb(currentPageTitle);

  return (
    <>
      <style>{navbarCss}</style>
      <nav className="navbar">
        <div className="navbar-container">

          {/* Left: Logo + Path */}
          <div className="navbar-left">
            <a
              href="https://app.octopussuites.com"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 11px',
                background: 'rgba(99, 102, 241, 0.15)',
                border: '1px solid rgba(99, 102, 241, 0.35)',
                borderRadius: '8px',
                color: '#a5b4fc',
                fontSize: '12px',
                fontWeight: '600',
                textDecoration: 'none',
                marginRight: '4px',
                flexShrink: 0,
                whiteSpace: 'nowrap'
              }}
              title="Return to Octopus Suites Hub"
            >
              <span>←</span>
              <span>Octopus Hub</span>
            </a>

            {/* Quick Switch Subscribed Apps */}
            {(subscribedApps.mail || subscribedApps.whatsapp) && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginRight: '10px' }}>
                {subscribedApps.mail && (
                  <a
                    href="https://mail.octopussuites.com"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '5px 9px',
                      background: 'rgba(14, 165, 233, 0.12)',
                      border: '1px solid rgba(14, 165, 233, 0.3)',
                      borderRadius: '6px',
                      color: '#38bdf8',
                      fontSize: '11px',
                      fontWeight: '600',
                      textDecoration: 'none'
                    }}
                    title="Switch to Octopus Mail"
                  >
                    <span>✉️ Mail</span>
                  </a>
                )}
                {subscribedApps.whatsapp && (
                  <a
                    href="https://wcrm.octopussuites.com"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '5px 9px',
                      background: 'rgba(16, 185, 129, 0.12)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      borderRadius: '6px',
                      color: '#34d399',
                      fontSize: '11px',
                      fontWeight: '600',
                      textDecoration: 'none'
                    }}
                    title="Switch to Octopus WhatsApp CRM"
                  >
                    <span>💬 WhatsApp</span>
                  </a>
                )}
              </div>
            )}

            <Link to="/dashboard" className="navbar-logo">
              <OctopusEyeTracker variant="icon-only" size="sm" maxWidth="36px" />
              <img src={octopusWordmark} alt="Octopus Suites" className="navbar-wordmark-img" />
            </Link>

            {showPath && (
              <div className="page-path">
                <Link to="/dashboard" className="path-item" style={{ color: currentPageTitle === "Dashboard" ? '#ffffff' : '#9ca3af', fontWeight: currentPageTitle === "Dashboard" ? '600' : '500' }}>
                  <svg className="path-home-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                  <span className="path-text">Dashboard</span>
                </Link>

                {currentPageTitle !== "Dashboard" && (
                  <>
                    <span className="path-arrow">/</span>
                    {parentPath && (
                      <>
                        <Link to={parentPath.path} className="path-item">
                          <span className="path-text">{parentPath.title}</span>
                        </Link>
                        <span className="path-arrow">/</span>
                      </>
                    )}
                    <Link to={location.pathname} className="path-item active">
                      <span className="path-text">{currentPageTitle}</span>
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right Section */}
          <div className="navbar-right">

            {daysLeft !== null && (
              <div
                className="navbar-trial-badge"
                title={daysLeft > 0 ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} trial left` : '0 days trial left'}
              >
                <span className="navbar-trial-dot-container">
                  <span className="navbar-trial-dot" />
                </span>
                <span className="navbar-trial-text">
                  {daysLeft > 0 ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} trial left` : '0 days trial left'}
                </span>
                <span className="navbar-trial-compact-text">
                  {`${daysLeft}d`}
                </span>
              </div>
            )}

            {/* Mobile Search Trigger Icon Button (≤ 767px) */}
            <button
              type="button"
              className="nav-mobile-search-btn"
              onClick={() => {
                setMobileSearchOpen(prev => !prev);
                setTimeout(() => {
                  if (!mobileSearchOpen) {
                    searchRef.current?.querySelector("input")?.focus();
                  }
                }, 100);
              }}
              title="Search"
              aria-label="Search"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>

            {/* Desktop / Tablet Search Bar */}
            <div className={`nav-search-container ${mobileSearchOpen ? 'mobile-expanded' : ''}`} ref={searchRef}>
              <div className="nav-search-wrapper">
                <span className="nav-search-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </span>
                <input
                  type="text"
                  className="nav-search-input"
                  placeholder="Quick search... (Ctrl + G)"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setShowResults(true); }}
                  onFocus={() => setShowResults(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setShowResults(false);
                      setMobileSearchOpen(false);
                    }
                  }}
                />
                {searchTerm && (
                  <button className="nav-clear-search" onClick={() => setSearchTerm("")}>✕</button>
                )}
              </div>

              {showResults && (searchTerm || searchHistory.length > 0) && (
                <div className="nav-search-dropdown">
                  {searchTerm && filteredPages.length > 0 && (
                    <div className="nav-search-section">
                      <div className="nav-search-section-title">Search Results</div>
                      {filteredPages.map(page => (
                        <div key={page.path} className="nav-search-item" onClick={() => { handleNavigate(page); setMobileSearchOpen(false); }}>
                          <div className="nav-search-item-icon">{page.icon}</div>
                          <div className="nav-search-item-info">
                            <div className="nav-search-item-title">{page.title}</div>
                            <div className="nav-search-item-path">{page.path}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {searchTerm && filteredPages.length === 0 && (
                    <div className="nav-search-section">
                      <div className="nav-search-item" style={{ justifyContent: "center", color: "#94a3b8", fontSize: "13px" }}>
                        No matches found
                      </div>
                    </div>
                  )}
                  {!searchTerm && searchHistory.length > 0 && (
                    <div className="nav-search-section">
                      <div className="nav-search-section-title">Recent Pages</div>
                      {searchHistory.map(page => (
                        <div key={page.path} className="nav-search-item" onClick={() => { handleNavigate(page); setMobileSearchOpen(false); }}>
                          <div className="nav-search-item-icon">{page.icon}</div>
                          <div className="nav-search-item-info">
                            <div className="nav-search-item-title">{page.title}</div>
                            <div className="nav-search-item-path">{page.path}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Global Dark/Light Theme Switcher (3D Neumorphic Button) */}
            <div className="neumorphic-toggle-wrapper" style={{ flexShrink: 0 }}>
              <div className="toggle">
                <input
                  type="checkbox"
                  checked={theme === "light"}
                  onChange={toggleTheme}
                  title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
                />
                <span className="button"></span>
                <span className="label">{theme === "light" ? "☼" : "🌙"}</span>
              </div>
            </div>

            <div className="nav-divider"></div>

            {/* Universal Notification & Reminder Center */}
            <div style={{ marginRight: '2px', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <UniversalNotificationCenter theme={theme} />
              <UniversalNotificationToasts theme={theme} />
            </div>

            {/* User Profile */}
            {user && (
              <div className="user-profile" ref={userRef} onClick={() => setShowUserMenu(!showUserMenu)}>
                <div className="user-avatar">{getUserInitials()}</div>
                <div className="user-info-text">
                  <div className="user-name">{user.first_name}</div>
                  <div className="user-role">
                    {user.role === "super_admin" ? "ADMINISTRATOR" :
                      user.role === "admin" ? "ADMINISTRATOR" :
                        (user.role ? user.role.toUpperCase() : "USER")}
                  </div>
                </div>
                <span className={`dropdown-arrow ${showUserMenu ? "open" : ""}`}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>

                {showUserMenu && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-header">
                      <div className="user-dropdown-avatar">{getUserInitials()}</div>
                      <div className="user-dropdown-info">
                        <div className="user-dropdown-name">{user.first_name} {user.last_name || ""}</div>
                        <div className="user-dropdown-email">{user.email}</div>
                      </div>
                    </div>
                    <div className="user-dropdown-menu">
                      <div className="user-dropdown-item" onClick={() => { navigate(`/users/${user.id}`); setShowUserMenu(false); }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="3"></circle>
                          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                        </svg>
                        Account Settings
                      </div>
                      <div className="user-dropdown-divider" />
                      <div className="user-dropdown-item logout-item" onClick={handleLogout}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                          <polyline points="16 17 21 12 16 7"></polyline>
                          <line x1="21" y1="12" x2="9" y2="12"></line>
                        </svg>
                        Sign Out
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Row 2: Breadcrumbs row for Tablet & Mobile (≤ 1023px) */}
        {showPath && (
          <div className="navbar-row2">
            <div className="page-path-row2">
              <Link to="/dashboard" className="path-item">
                <svg className="path-home-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
                <span className="path-text">Dashboard</span>
              </Link>

              {currentPageTitle !== "Dashboard" && (
                <>
                  <span className="path-arrow">/</span>
                  {parentPath && (
                    <>
                      <Link to={parentPath.path} className="path-item">
                        <span className="path-text">{parentPath.title}</span>
                      </Link>
                      <span className="path-arrow">/</span>
                    </>
                  )}
                  <Link to={location.pathname} className="path-item active">
                    <span className="path-text">{currentPageTitle}</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* 🌟 3 ദിവസമോ അതിൽ താഴെയോ ആണെങ്കിൽ ഈ Warning Banner വരും 🌟 */}
      {daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && showWarning && !isLeadDetailsPage && !isOpportunityDetailsPage && (
        <div style={{
          backgroundColor: '#fffbeb',
          borderBottom: '1px solid #fde68a',
          color: '#92400e',
          padding: '10px 24px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '12px',
          fontSize: '13px',
          fontWeight: '600',
          position: 'relative',
          zIndex: 50,
          animation: 'slideDown 0.3s ease-out'
        }}>
          <span style={{ fontSize: '16px' }}>⚠️</span>
          <span>
            Your trial expires in <strong>{daysLeft} days</strong>. To avoid interruption in your sales workflow, please upgrade your plan.
          </span>
          <button
            onClick={() => {/*  */ }}
            style={{
              backgroundColor: '#d97706',
              color: 'white',
              border: 'none',
              padding: '4px 12px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              marginLeft: '10px',
              transition: 'all 0.2s'
            }}
          >
            Upgrade Now
          </button>

          {/* Close Button */}
          <button
            onClick={() => setShowWarning(false)}
            style={{
              position: 'absolute',
              right: '20px',
              background: 'transparent',
              border: 'none',
              color: '#b45309',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold'
            }}
          >
            ✕
          </button>
        </div>
      )}


    </>
  );
}

