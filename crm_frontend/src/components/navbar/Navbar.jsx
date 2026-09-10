import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const navbarCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  .navbar {
    position: sticky;
    top: 0;
    z-index: 100;
    background: #0b0f19;
    border-bottom: 1px solid #1f2937;
    box-shadow: 0 1px 4px 0 rgba(0, 0, 0, 0.4);
    padding: 0 24px;
    height: 64px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    transition: background 0.3s, border-color 0.3s;
  }

  .navbar-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
    gap: 40px;
    width: 100%;
  }

  /* Left: Logo + Path */
  .navbar-left {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-shrink: 0;
  }

  .navbar-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .navbar-logo:hover {
    transform: translateY(-1px);
    opacity: 0.95;
  }

  .logo-text {
    font-family: 'Sora', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: #ffffff;
  }

  .page-path {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-left: 16px;
    height: 32px;
  }

  .path-arrow {
    color: #6b7280;
    display: flex;
    align-items: center;
  }

  .path-arrow svg {
    stroke-width: 2.5;
  }

  .path-item {
    font-size: 13.5px;
    font-weight: 500;
    color: #9ca3af;
    cursor: pointer;
    padding: 6px 14px;
    border-radius: 10px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .path-item:hover {
    color: #ffffff;
    background: rgba(255, 255, 255, 0.08);
  }

  .path-item.active {
    color: #ffffff;
    font-weight: 700;
    background: transparent;
    cursor: default;
  }

  .path-item.active:hover {
    color: #ffffff;
    background: transparent;
  }

  .nav-divider {
    width: 1px;
    height: 24px;
    background-color: #1f2937;
    margin: 0 12px;
  }

  /* Right Section */
  .navbar-right {
    display: flex;
    align-items: center;
    gap: 28px;
    flex: 1;
    justify-content: flex-end;
  }

  /* Search Section */
  .nav-search-container {
    position: relative;
    width: 100%;
    max-width: 380px;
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
    left: 0;
    right: 0;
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
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    padding: 6px;
    padding-left: 12px;
    border-radius: 16px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    background: transparent;
    border: 1.5px solid transparent;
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

  .navbar-trial-compact-text {
    display: none;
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
      gap: 36px;
    }
    .navbar-brand-logo-img {
      height: 34px !important;
    }
    .logo-text {
      font-size: 20px;
    }
    .path-item {
      font-size: 15px;
      padding: 6px 14px;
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
      padding: 6px 14px 6px 8px;
      height: 48px;
      gap: 12px;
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
      padding: 0 28px;
    }
    .navbar-container {
      gap: 28px;
    }
    .navbar-brand-logo-img {
      height: 32px !important;
    }
    .logo-text {
      font-size: 19px;
    }
    .path-item {
      font-size: 14px;
      padding: 5px 12px;
    }
    .navbar-trial-badge {
      font-size: 12px;
      padding: 5px 12px;
    }
    .nav-search-container {
      max-width: 360px;
    }
    .nav-search-wrapper {
      height: 42px;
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
      padding: 0 22px;
    }
    .navbar-container {
      gap: 20px;
    }
    .navbar-right {
      gap: 18px;
    }
    .navbar-brand-logo-img {
      height: 30px !important;
    }
    .logo-text {
      font-size: 18px;
    }
    .path-item {
      font-size: 13.5px;
      padding: 4px 10px;
    }
    .navbar-trial-badge {
      font-size: 11.5px;
      padding: 4px 10px;
    }
    .nav-search-container {
      max-width: 280px;
    }
    .nav-search-wrapper {
      height: 40px;
    }
    .user-profile {
      padding: 4px 10px 4px 6px;
      gap: 10px;
      height: 42px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     4. 1024px – 1279px — LAPTOP
  ───────────────────────────────────────────────────────────── */
  @media (min-width: 1024px) and (max-width: 1279px) {
    .navbar {
      height: 62px;
      padding: 0 18px;
    }
    .navbar-container {
      gap: 14px;
    }
    .navbar-left {
      gap: 12px;
    }
    .navbar-right {
      gap: 12px;
    }
    .navbar-brand-logo-img {
      height: 28px !important;
    }
    .logo-text {
      font-size: 17.5px;
    }
    .page-path {
      padding-left: 10px;
    }
    .path-item {
      font-size: 13px;
      padding: 4px 8px;
    }
    .navbar-trial-badge {
      font-size: 11px;
      padding: 3px 9px;
    }
    .nav-search-container {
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
      gap: 8px;
    }
    .nav-divider {
      display: none;
    }
    /* Switch search to icon trigger */
    .nav-mobile-search-btn {
      display: inline-flex;
      width: 36px;
      height: 36px;
    }
    .nav-search-container {
      display: none;
      position: absolute;
      top: calc(100% + 4px);
      left: 12px;
      right: 12px;
      width: calc(100% - 24px);
      max-width: none;
      z-index: 1200;
    }
    .nav-search-container.mobile-expanded {
      display: block;
      animation: slideUp 0.18s ease-out;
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
      font-size: 10.5px;
      padding: 2px 7px;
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
      padding: 0;
      border: none;
      background: transparent !important;
    }
    .user-info-text, .dropdown-arrow {
      display: none;
    }
    .user-avatar {
      width: 34px;
      height: 34px;
      font-size: 13px;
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
      padding: 5px 10px;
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
      gap: 6px;
    }
    .nav-divider {
      display: none;
    }
    .nav-mobile-search-btn {
      display: inline-flex;
      width: 36px;
      height: 36px;
    }
    .nav-search-container {
      display: none;
      position: absolute;
      top: calc(100% + 4px);
      left: 10px;
      right: 10px;
      width: calc(100% - 20px);
      max-width: none;
      z-index: 1200;
    }
    .nav-search-container.mobile-expanded {
      display: block;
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
      font-size: 10px;
      padding: 2px 6px;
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
      padding: 0;
      border: none;
      background: transparent !important;
    }
    .user-info-text, .dropdown-arrow {
      display: none;
    }
    .user-avatar {
      width: 34px;
      height: 34px;
      font-size: 13px;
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
      padding: 4px 8px;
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
      gap: 5px;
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
      font-size: 9.5px;
      padding: 2px 5px;
    }
    .nav-mobile-search-btn {
      display: inline-flex;
      width: 36px;
      height: 36px;
    }
    .nav-search-container {
      display: none;
      position: absolute;
      top: calc(100% + 4px);
      left: 8px;
      right: 8px;
      width: calc(100% - 16px);
      max-width: none;
      z-index: 1200;
    }
    .nav-search-container.mobile-expanded {
      display: block;
    }
    .nav-search-wrapper {
      height: 38px;
      background: #0f172a;
      border: 1px solid #3b82f6;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
      padding: 0 8px;
    }
    .toggle {
      width: 36px;
      height: 36px;
    }
    .toggle .button {
      width: 28px;
      height: 28px;
      margin-left: -14px;
      margin-top: -14px;
    }
    .toggle .label {
      line-height: 36px;
      font-size: 13px;
    }
    .user-profile {
      padding: 0;
      border: none;
      background: transparent !important;
    }
    .user-info-text, .dropdown-arrow {
      display: none;
    }
    .user-avatar {
      width: 34px;
      height: 34px;
      font-size: 12px;
    }
    .path-item {
      font-size: 11px;
      padding: 2px 5px;
    }
  }
`;

export const PAGES = [
  { title: "Dashboard", path: "/dashboard", icon: "D", keywords: ["home", "main"] },
  { title: "Custom Dashboards", path: "/custom-dashboards", icon: "CD", keywords: ["custom", "dashboard", "custom dashboard"] },
  { title: "Dashboard Charts", path: "/dashboard-charts", icon: "DC", keywords: ["dashboard chart", "charts", "graph"] },
  { title: "Dashboard Cards", path: "/number-cards", icon: "DC", keywords: ["dashboard card", "cards", "number card"] },
  { title: "Leads", path: "/leadlist", icon: "L", keywords: ["lead", "customer", "client"] },
  { title: "Opportunities", path: "/opportunity", icon: "O", keywords: ["deal", "sales", "opp"] },
  { title: "Users", path: "/users", icon: "U", keywords: ["team", "staff", "employee"] },
  { title: "Companies", path: "/companies", icon: "C", keywords: ["company", "organization", "business", "group"] },
  { title: "Genders", path: "/genders", icon: "G", keywords: ["gender", "master", "gender list", "all genders"] },
  { title: "Salutations", path: "/salutations", icon: "S", keywords: ["title", "master", "salutation list", "all salutations"] },
  { title: "Sources", path: "/sources/new", icon: "S", keywords: ["lead source", "master"] },
  { title: "Countries", path: "/countries", icon: "C", keywords: ["country", "nation", "master"] },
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
  { title: "Mode of Payment", path: "/mode-of-payment", icon: "MP", keywords: ["mode of payment", "payment method", "payment term"] },
  { title: "Payment Terms", path: "/payment-terms", icon: "PT", keywords: ["payment term", "payment terms", "due date", "credit period"] },
  { title: "Payment Terms Templates", path: "/payment-terms-templates", icon: "PTT", keywords: ["payment terms template", "payment terms templates", "template", "templates"] },
  { title: "Addresses", path: "/addresses", icon: "A", keywords: ["address", "addresses", "location", "geo"] },
  { title: "Accounts", path: "/accounts", icon: "A", keywords: ["account", "accounts", "customer account", "client account"] },
  { title: "Chart of Accounts", path: "/chart-of-accounts", icon: "COA", keywords: ["chart of accounts", "coa", "accounting tree", "ledgers"] },
  { title: "Warehouses", path: "/warehouses", icon: "W", keywords: ["warehouse", "warehouses", "storage", "inventory"] },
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
  { title: "Project Template", path: "/project-templates", icon: "PT", keywords: ["project", "template", "tem", "pt", "projecttemplate"] },
  { title: "Terms", path: "/terms", icon: "TR", keywords: ["terms", "trm", "term", "tm", "terms and conditions"] },
  { title: "Sales Taxes and Charges Template", path: "/sales-taxes-templates", icon: "S", keywords: ["tax template", "sales tax", "charges template", "accounting taxes"] },
  { title: "Purchase Taxes and Charges Template", path: "/purchase-taxes-templates", icon: "P", keywords: ["tax template", "purchase tax", "charges template", "accounting taxes"] },
  { title: "Print Format", path: "/print-format-list", icon: "P", keywords: ["print", "print format"] },
  { title: "Project Type", path: "/project-types", icon: "PT", keywords: ["project", "type", "pt", "projecttype"] },
  { title: "Departments", path: "/departments", icon: "DP", keywords: ["department", "departments", "dept", "dp"] },
  { title: "Leave Block List", path: "/leave-block-lists", icon: "LBL", keywords: ["leave", "block", "list", "lbl", "leaveblocklist"] },
  { title: "Sales Person List", path: "/salesperson", icon: "SP", keywords: ["salesperson", "salesperson list"] },
  { title: "System Settings", path: "/system-settings", icon: "SS", keywords: ["system", "settings", "email server", "email servers", "server", "servers"] },
  { title: "Email Server", path: "/system-settings", icon: "ES", keywords: ["email server", "email servers", "server", "servers"] },
  { title: "Sales Invoices", path: "/sales-invoices", icon: "SI", keywords: ["sales invoice", "sales invoices", "invoice", "invoices"] },
  { title: "Delivery Notes", path: "/delivery-notes", icon: "DN", keywords: ["delivery note", "delivery notes", "note", "notes"] },
  { title: "Fiscal Year List", path: "/fiscal-year", icon: "FY", keywords: ["fiscal", "year", "fiscal year", "financial"] },

  { title: "Payment Entries", path: "/payment-entries", icon: "PE", keywords: ["payment", "payment entry", "payment entries"] },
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
  { title: "Admin Settings", path: "app/admin/settings", icon: "AS", keywords: ["admin", "settings", "admin settings"] },
  { title: "Doctypes", path: "/doctypes", icon: "DT", keywords: ["doctype", "doctypes", "customization", "configuration"] },
  { title: "Currency Exchange", path: "/exchange-rates", icon: "CE", keywords: ["currency", "exchange", "rate", "currency exchange", "exchange rates"] },
  { title: "Modules", path: "/modules", icon: "M", keywords: ["module", "modules", "list", "system modules"] },
];

const STORAGE_KEY = "search_history";
const MAX_HISTORY = 5;

const getPageTitle = (pathname) => {
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/leadlist") return "Leads";
  if (pathname === "/opportunity") return "Opportunities";
  if (pathname === "/users") return "Users";
  if (pathname === "/companies") return "Companies";
  if (pathname === "/salutations") return "Salutations";
  if (pathname === "/salutations/new") return "Create Salutation";
  if (pathname === "/genders/new") return "Genders";
  if (pathname === "/sources") return "Source List";
  if (pathname === "/sources/new") return "Sources";
  if (pathname === "/lead/new") return "Create Lead";
  if (pathname === "/opportunity/new") return "Create Opportunity";
  if (pathname === "/countries") return "Countries";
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
  if (pathname === "/opportunity-types") return "Opportunity Types";
  if (pathname === "/sales-stages") return "Sales Stages";
  if (pathname === "/customer-groups") return "Customer Groups";
  if (pathname === "/mode-of-payment") return "Mode of Payment";
  if (pathname === "/payment-terms") return "Payment Terms";
  if (pathname === "/payment-terms-templates") return "Payment Terms Templates";
  if (pathname === "/addresses") return "Addresses";
  if (pathname === "/accounts") return "Accounts";
  if (pathname === "/warehouses") return "Warehouses";
  if (pathname === "/create-contact") return "Contact";
  if (pathname === "/items/groups") return "Item Groups";
  if (pathname === "/items") return "Items";
  if (pathname === "/quotations") return "Quotations";
  if (pathname === "/uom") return "UOM List";
  if (pathname === "/uom/conversions") return "UOM Conversion List";
  if (pathname === "/supplier-list" || pathname.toLowerCase().includes("/supplier list") || pathname.toLowerCase().includes("/supplier-list")) return "Supplier Master Directory";
  if (pathname === "/create-supplier" || pathname.toLowerCase().includes("/create-supplier")) return "Create Supplier";
  if (pathname === "/create-supplier-group" || pathname.toLowerCase().includes("/create-supplier-group")) return "Create Supplier Group";
  if (pathname === "/supplier-group-list" || pathname.toLowerCase().includes("/supplier-group-list")) return "Supplier Group List";
  if (pathname === "/supplier-quotations") return "Supplier Quotations";
  if (pathname === "/supplier-quotations/new") return "Create Supplier Quotation";
  if (pathname === "/naming-series") return "Naming Series";
  if (pathname === "/opportunity") return "Opportunities";
  if (pathname === "/opportunity/new") return "Create Opportunity";
  if (pathname === "/estimations") return "Estimations";
  if (pathname === "/estimations/new") return "Create Estimation";
  if (pathname === "/estimation-based-on") return "Estimation Based On";

  if (pathname === "/item-attributes") return "Item Attributes";
  if (pathname === "/cost-centers") return "Cost Centers";
  if (pathname === "/delivery-notes") return "Delivery Notes";
  if (pathname === "/delivery-notes/new") return "Create Delivery Note";
  if (pathname === "/sales-orders") return "Sales Orders";
  if (pathname === "/sales-orders/new") return "Create Sales Order";
  if (pathname === "/sales-invoices") return "Sales Invoices";
  if (pathname === "/sales-invoices/new") return "Create Sales Invoice";
  if (pathname === "/purchase-orders") return "Purchase Orders";
  if (pathname === "/purchase-orders/new") return "Create Purchase Order";
  if (pathname === "/purchase-receipts") return "Purchase Receipts";
  if (pathname === "/purchase-receipts/new") return "Create Purchase Receipt";
  if (pathname === "/journal-entries") return "Journal Entries";
  if (pathname === "/journal-entries/new") return "Create Journal Entry";
  if (pathname === "/chart-of-accounts") return "Chart of Accounts";
  if (pathname === "/journal-entry-templates") return "Journal Entry Templates";
  if (pathname === "/journal-entry-templates/new") return "Create Journal Entry Template";
  if (pathname === "/purchase-invoices") return "Purchase Invoices";
  if (pathname === "/purchase-invoices/new") return "Create Purchase Invoice";
  if (pathname === "/payment-entries") return "Payment Entries";
  if (pathname === "/payment-entries/new") return "Create Payment Entry";
  if (pathname === "/sales-taxes-templates") return "Sales Taxes and Charges Template";
  if (pathname === "/purchase-taxes-templates") return "Purchase Taxes and Charges Template";
  if (pathname === "/print-format-list") return "Print Format";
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
  if (pathname === "/customers") return "Customers";
  if (pathname === "/customers/new" || pathname === "/create-customer") return "Create Customer";
  if (pathname === "/items/new" || pathname === "/create-item") return "Create Item";
  if (pathname === "/create-project") return "Create Project";
  if (pathname === "/create-payment-terms-template") return "Create Payment Terms Template";
  if (pathname === "/system-settings") return "System Settings";
  if (pathname === "/admin/settings") return "Admin Settings";
  if (pathname === "/lead-settings") return "Lead Settings";
  if (pathname === "/employee-list") return "Employee List";
  if (pathname === "/employee-create") return "Create Employee";
  if (pathname === "/reports") return "Reports";
  if (pathname === "/reports/new") return "Create Report";
  if (pathname === "/modules") return "Modules";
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

  if (pathname.includes("/lead/") && pathname !== "/leadlist" && pathname !== "/lead/new") return "Lead Details";
  if (pathname.includes("/opportunity/") && pathname !== "/opportunity" && pathname !== "/opportunity/new") return "Opportunity Details";
  if (pathname.includes("/users/") && pathname !== "/users") return "User Details";
  if (pathname.includes("/company/") && pathname !== "/companies") return "Company Details";
  if (pathname.includes("/customers/") && pathname !== "/customers" && pathname !== "/customers/new") return "Customer Details";
  if (pathname.includes("/salutations/") && pathname !== "/salutations" && pathname !== "/salutations/new") return "Salutation Details";
  if (pathname.includes("/sources/") && pathname !== "/sources" && pathname !== "/sources") return "Source Details";
  if (pathname.includes("/currencies/") && pathname !== "/currencies" && pathname !== "/currencies/new") return "Currency Details";
  if (pathname.includes("/opportunity-types/") && pathname !== "/opportunity-types") return "Opportunity Type Details";
  if (pathname.includes("/sales-stages/") && pathname !== "/sales-stages") return "Sales Stage Details";
  if (pathname.includes("/customer-groups/") && pathname !== "/customer-groups") return "Customer Group Details";
  if (pathname.includes("/mode-of-payment/") && pathname !== "/mode-of-payment") return "Mode of Payment Details";
  if (pathname.includes("/payment-terms/") && pathname !== "/payment-terms") return "Payment Term Details";
  if (pathname.includes("/payment-terms-templates/") && pathname !== "/payment-terms-templates") return "Payment Terms Template Details";
  if (pathname.includes("/addresses/") && pathname !== "/addresses") return "Address Details";
  if (pathname.includes("/accounts/") && pathname !== "/accounts") return "Account Details";
  if (pathname.includes("/warehouses/") && pathname !== "/warehouses") return "Warehouse Details";
  if (pathname.includes("/items/groups/") && pathname !== "/items/groups") return "Item Group Details";
  if (pathname.includes("/items/") && pathname !== "/items") return "Item Details";
  if (pathname.includes("/quotations/") && pathname !== "/quotations" && pathname !== "/quotations/new") return "Quotation Details";
  if (pathname.includes("/estimations/") && pathname !== "/estimations" && pathname !== "/estimations/new") return "Estimation Details";
  if (pathname.includes("/uom/") && pathname !== "/uom") return "Unit of Measure Details";
  if (pathname.includes("/uom/conversions/") && pathname !== "/uom/conversions") return "UOM Conversion Details";
  if (pathname.includes("/opportunity/") && pathname !== "/opportunity" && pathname !== "/opportunity/new") return "Opportunity Details";
  if (pathname.includes("/item-attributes/") && pathname !== "/item-attributes") return "Item Attribute Details";
  if (pathname.includes("/cost-centers/") && pathname !== "/cost-centers") return "Cost Center Details";
  if (pathname.includes("/sales-orders/") && pathname !== "/sales-orders" && pathname !== "/sales-orders/new") return "Sales Order Details";
  if (pathname.includes("/salesperson/") && pathname !== "/salesperson" && pathname !== "/salesperson/new") return "Sales Person Details";
  if (pathname.includes("/journal-entries/") && pathname !== "/journal-entries" && pathname !== "/journal-entries/new") return "Journal Entry Details";
  if (pathname.includes("/journal-entry-templates/") && pathname !== "/journal-entry-templates" && pathname !== "/journal-entry-templates/new") return "Journal Entry Template Details";
  if (pathname.includes("/sales-invoices/") && pathname !== "/sales-invoices" && pathname !== "/sales-invoices/new") return "Sales Invoice Details";
  if (pathname.includes("/delivery-notes/") && pathname !== "/delivery-notes" && pathname !== "/delivery-notes/new") return "Delivery Note Details";
  if (pathname.includes("/purchase-orders/") && pathname !== "/purchase-orders" && pathname !== "/purchase-orders/new") return "Purchase Order Details";
  if (pathname.includes("/purchase-receipts/") && pathname !== "/purchase-receipts" && pathname !== "/purchase-receipts/new") return "Purchase Receipt Details";
  if (pathname.includes("/purchase-invoices/") && pathname !== "/purchase-invoices" && pathname !== "/purchase-invoices/new") return "Purchase Invoice Details";
  if (pathname.includes("/payment-entries/") && pathname !== "/payment-entries" && pathname !== "/payment-entries/new") return "Payment Entry Details";
  if (pathname.includes("/supplier-details/") || pathname.includes("/suppliers/edit/")) return "Supplier Details";
  if (pathname.includes("/supplier-group-list/") && pathname !== "/supplier-group-list") return "Supplier Group Details";
  if (pathname.includes("/supplier-quotations/") && pathname !== "/supplier-quotations" && pathname !== "/supplier-quotations/new") return "Supplier Quotation Details";
  if (pathname.includes("/projects/") && pathname !== "/projects" && pathname !== "/projects/new") return "Project Details";
  if (pathname.includes("/project-templates/") && pathname !== "/project-templates" && pathname !== "/project-templates/new") return "Project Template Details";
  if (pathname.includes("/employee-details/") && pathname !== "/employee-details" && pathname !== "/employee-details/new") return "Employee Details";
  if (pathname.includes("/banks/") && pathname !== "/banks" && pathname !== "/banks/new") return "Bank Details";
  if (pathname.includes("/bank-accounts/") && pathname !== "/bank-accounts" && pathname !== "/bank-accounts/new") return "Bank Account Details";
  if (pathname.includes("/bank-account-types/") && pathname !== "/bank-account-types" && pathname !== "/bank-account-types/new") return "Bank Account Type Details";
  if (pathname.includes("/bank-account-subtypes/") && pathname !== "/bank-account-subtypes" && pathname !== "/bank-account-subtypes/new") return "Bank Account Subtype Details";
  if (pathname.includes("/fiscal-year/") && pathname !== "/fiscal-year" && pathname !== "/fiscal-year/new") return "Fiscal Year Details";
  if (pathname.includes("/sales-taxes-templates/") && pathname !== "/sales-taxes-templates" && pathname !== "/sales-taxes-templates/new") return "Sales Taxes Template Details";
  if (pathname.includes("/purchase-taxes-templates/") && pathname !== "/purchase-taxes-templates" && pathname !== "/purchase-taxes-templates/new") return "Purchase Taxes Template Details";
  if (pathname.includes("/departments/") && pathname !== "/departments" && pathname !== "/departments/new") return "Department Details";
  if (pathname.includes("/terms/") && pathname !== "/terms" && pathname !== "/terms/new") return "Terms Details";
  if (pathname.includes("/delivery-trips/") && pathname !== "/delivery-trips" && pathname !== "/delivery-trips/new") return "Delivery Trip Details";
  if (pathname.includes("/drivers/") && pathname !== "/drivers" && pathname !== "/drivers/new") return "Driver Details";
  if (pathname.includes("/vehicles/") && pathname !== "/vehicles" && pathname !== "/vehicles/new") return "Vehicle Details";
  if (pathname.includes("/leave-block-lists/") && pathname !== "/leave-block-lists" && pathname !== "/leave-block-lists/new") return "Leave Block List Details";
  if (pathname.includes("/project-types/") && pathname !== "/project-types" && pathname !== "/project-types/new") return "Project Type Details";
  if (pathname.includes("/user-groups/") && pathname !== "/user-groups" && pathname !== "/user-groups/new") return "User Group Details";
  if (pathname.includes("/reports/") && pathname !== "/reports" && pathname !== "/reports/new") return "Report Details";


  return "";
};


const getParentBreadcrumb = (pageTitle) => {
  const map = {
    "Lead Details": { title: "Leads", path: "/leadlist" },
    "Opportunity Details": { title: "Opportunities", path: "/opportunity" },
    "User Details": { title: "Users", path: "/users" },
    "Company Details": { title: "Companies", path: "/companies" },
    "Salutation Details": { title: "Salutations", path: "/salutations" },
    "Source Details": { title: "Sources", path: "/sources" },
    "Currency Details": { title: "Currencies", path: "/currencies" },
    "Opportunity Type Details": { title: "Opportunity Types", path: "/opportunity-types" },
    "Sales Stage Details": { title: "Sales Stages", path: "/sales-stages" },
    "Customer Group Details": { title: "Customer Groups", path: "/customer-groups" },
    "Mode of Payment Details": { title: "Mode of Payment", path: "/mode-of-payment" },
    "Payment Term Details": { title: "Payment Terms", path: "/payment-terms" },
    "Payment Terms Template Details": { title: "Payment Terms Templates", path: "/payment-terms-templates" },
    "Address Details": { title: "Addresses", path: "/addresses" },
    "Account Details": { title: "Accounts", path: "/accounts" },
    "Warehouse Details": { title: "Warehouses", path: "/warehouses" },
    "Item Group Details": { title: "Item Groups", path: "/items/groups" },
    "Item Details": { title: "Items", path: "/items" },
    "Quotation Details": { title: "Quotations", path: "/quotations" },
    "Estimation Details": { title: "Estimations", path: "/estimations" },
    "Unit of Measure Details": { title: "UOM List", path: "/uom" },
    "UOM Conversion Details": { title: "UOM Conversion List", path: "/uom/conversions" },
    "Item Attribute Details": { title: "Item Attributes", path: "/item-attributes" },
    "Cost Center Details": { title: "Cost Centers", path: "/cost-centers" },
    "Sales Order Details": { title: "Sales Orders", path: "/sales-orders" },
    "Sales Invoice Details": { title: "Sales Invoices", path: "/sales-invoices" },
    "Create Sales Invoice": { title: "Sales Invoices", path: "/sales-invoices" },
    "Delivery Note Details": { title: "Delivery Notes", path: "/delivery-notes" },
    "Create Delivery Note": { title: "Delivery Notes", path: "/delivery-notes" },
    "Purchase Order Details": { title: "Purchase Orders", path: "/purchase-orders" },
    "Purchase Receipt Details": { title: "Purchase Receipts", path: "/purchase-receipts" },
    "Purchase Invoice Details": { title: "Purchase Invoices", path: "/purchase-invoices" },
    "Sales Person Details": { title: "Sales Person", path: "/salesperson" },
    "Journal Entry Details": { title: "Journal Entries", path: "/journal-entries" },
    "Journal Entry Template Details": { title: "Journal Entry Templates", path: "/journal-entry-templates" },
    "Payment Entry Details": { title: "Payment Entries", path: "/payment-entries" },
    "Create Payment Entry": { title: "Payment Entries", path: "/payment-entries" },
    "Project Details": { title: "Projects", path: "/projects" },
    "Project Template Details": { title: "Project Templates", path: "/project-templates" },
    "Employee Details": { title: "Employees", path: "/employee-list" },
    "Bank Details": { title: "Banks", path: "/banks" },
    "Bank Account Details": { title: "Bank Accounts", path: "/bank-accounts" },
    "Bank Account Type Details": { title: "Bank Account Types", path: "/bank-account-types" },
    "Bank Account Subtype Details": { title: "Bank Account Subtypes", path: "/bank-account-subtypes" },
    "Fiscal Year Details": { title: "Fiscal Years", path: "/fiscal-year" },
    "Sales Taxes Template Details": { title: "Sales Taxes Templates", path: "/sales-taxes-templates" },
    "Purchase Taxes Template Details": { title: "Purchase Taxes Templates", path: "/purchase-taxes-templates" },
    "Department Details": { title: "Departments", path: "/departments" },
    "Terms Details": { title: "Terms", path: "/terms" },
    "Create Supplier": { title: "Supplier Master Directory", path: "/supplier-list" },
    "Supplier Details": { title: "Supplier Master Directory", path: "/supplier-list" },
    "Create Supplier Group": { title: "Supplier Group List", path: "/supplier-group-list" },
    "Supplier Group Details": { title: "Supplier Group List", path: "/supplier-group-list" },
    "Create Supplier Quotation": { title: "Supplier Quotations", path: "/supplier-quotations" },
    "Supplier Quotation Details": { title: "Supplier Quotations", path: "/supplier-quotations" },
    "Delivery Trip Details": { title: "Delivery Trips", path: "/delivery-trips" },
    "Create Delivery Trip": { title: "Delivery Trips", path: "/delivery-trips" },
    "Driver Details": { title: "Drivers", path: "/drivers" },
    "Create Driver": { title: "Drivers", path: "/drivers" },
    "Vehicle Details": { title: "Vehicles", path: "/vehicles" },
    "Create Vehicle": { title: "Vehicles", path: "/vehicles" },
    "Leave Block List Details": { title: "Leave Block Lists", path: "/leave-block-lists" },
    "Create Leave Block List": { title: "Leave Block Lists", path: "/leave-block-lists" },
    "Project Type Details": { title: "Project Types", path: "/project-types" },
    "Create Project Type": { title: "Project Types", path: "/project-types" },
    "User Group Details": { title: "User Groups", path: "/user-groups" },
    "Create User Group": { title: "User Groups", path: "/user-groups" },
    "Project Templates": { title: "Projects", path: "/projects" },
    "Customer Details": { title: "Customers", path: "/customers" },
    "Create Customer": { title: "Customers", path: "/customers" },
    "Create Item": { title: "Items", path: "/items" },
    "Create Project": { title: "Projects", path: "/projects" },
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
  };
  return map[pageTitle] || null;
};

export default function Navbar() {
  const [theme, setTheme] = useState(() => localStorage.getItem("crm_theme") || "dark");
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

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("crm_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark");
  };



  useEffect(() => {
    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));

        console.log("Decoded Token Data:", decoded);

        if (decoded.trial_ends_at) {
          const trialEndsAt = new Date(decoded.trial_ends_at);
          const today = new Date();
          const diffTime = trialEndsAt - today;
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          setDaysLeft(diffDays > 0 ? diffDays : 0);
        } else {
          console.log("Trial date is missing in token!");
        }
      } catch (err) {
        console.error("Error decoding token:", err);
      }
    }
  }, []);


  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        let history = JSON.parse(saved);
        // Filter out buggy D B suffixes that may have been cached
        history = history.filter(h => !h.title.includes(" D B"));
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

  const allPages = [...PAGES, ...DynamicPages];
  const filteredPages = allPages.filter(page => {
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
            <div className="navbar-logo" onClick={() => navigate("/dashboard")}>
              <img src="/kylecrm.svg" alt="KyleCRM" className="navbar-brand-logo-img" />
              <span className="logo-text">KyleCRM</span>
            </div>

            {showPath && (
              <div className="page-path">
                <span className="path-item" onClick={() => navigate("/dashboard")} style={{ color: currentPageTitle === "Dashboard" ? '#ffffff' : '#9ca3af', fontWeight: currentPageTitle === "Dashboard" ? '600' : '500' }}>
                  <svg className="path-home-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                  <span className="path-text">Dashboard</span>
                </span>

                {currentPageTitle !== "Dashboard" && (
                  <>
                    <span className="path-arrow">/</span>
                    <span className="path-item active" style={{ color: '#ffffff', fontWeight: '600' }}>
                      <span className="path-text">{currentPageTitle}</span>
                    </span>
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
                title={daysLeft > 0 ? `${daysLeft} days trial left` : 'Trial expired'}
              >
                <span className="navbar-trial-dot-container">
                  <span className="navbar-trial-dot" />
                </span>
                <span className="navbar-trial-text">
                  {daysLeft > 0 ? `${daysLeft} days trial left` : 'Trial expired'}
                </span>
                <span className="navbar-trial-compact-text">
                  {daysLeft > 0 ? `${daysLeft}d` : 'Exp'}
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
                {searchTerm ? (
                  <button className="nav-clear-search" onClick={() => setSearchTerm("")}>✕</button>
                ) : (
                  <div className="nav-search-shortcut">
                    <kbd>✕</kbd>
                    <kbd>G</kbd>
                  </div>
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
            <div className="neumorphic-toggle-wrapper">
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
              <span className="path-item" onClick={() => navigate("/dashboard")}>
                <svg className="path-home-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
                <span className="path-text">Dashboard</span>
              </span>

              {currentPageTitle !== "Dashboard" && (
                <>
                  <span className="path-arrow">/</span>
                  <span className="path-item active">
                    <span className="path-text">{currentPageTitle}</span>
                  </span>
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
          zIndex: 999,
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


