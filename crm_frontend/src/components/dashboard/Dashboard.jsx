import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import {
  Users, Briefcase, DollarSign, Check, ChevronDown, ArrowRight, TrendingUp
} from 'lucide-react';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  :root {
    --primary: #d946ef;
    --primary-dark: #c026d3;
    --primary-light: rgba(217, 70, 239, 0.1);
    --bg: #f8fafc;
    --card-bg: #ffffff;
    --text-main: #0f172a;
    --text-sub: #64748b;
    --border-color: #e2e8f0;
    --success: #166534;
    --success-bg: #dcfce7;
    --cyan: #0284c7;
    --amber: #d97706;
    --card-shadow: 0 10px 30px -4px rgba(15, 23, 42, 0.05), 0 4px 8px -2px rgba(15, 23, 42, 0.02);
    --chart-grid: #e2e8f0;
    --chart-text: #64748b;
    --chart-line-color: #a855f7;
    --chart-dot-fill: #a855f7;
    --chart-dot-stroke: #ffffff;
  }

  [data-theme="dark"] {
    --primary: #a855f7;
    --primary-dark: #9333ea;
    --primary-light: rgba(168, 85, 247, 0.15);
    --bg: #0b0f19;
    --card-bg: #111827;
    --text-main: #f9fafb;
    --text-sub: #9ca3af;
    --border-color: #1f2937;
    --success: #10b981;
    --success-bg: rgba(16, 185, 129, 0.15);
    --cyan: #22d3ee;
    --amber: #f59e0b;
    --card-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.5);
    --chart-grid: #1f2937;
    --chart-text: #9ca3af;
    --chart-line-color: #a855f7;
    --chart-dot-fill: #a855f7;
    --chart-dot-stroke: #111827;
  }

  /* ─────────────────────────────────────────────────────────────
     BASE & DESKTOP (>= 1024px) — APPROVED DESIGN PRESERVED
  ───────────────────────────────────────────────────────────── */

  .app-container {
    display: flex;
    width: 100%;
    height: 100%;
    min-height: 100%;
    background: var(--bg);
    font-family: 'Inter', sans-serif;
    color: var(--text-main);
    box-sizing: border-box;
    overflow: hidden;
  }

  .crm-dashboard {
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 20px 24px 36px;
    background: var(--bg);
  }

  .dashboard-content-wrapper {
    width: 100%;
    max-width: 100%;
    margin: 0;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    min-width: 0;
  }

  /* Header Section */
  .dashboard-header {
    margin-bottom: 24px;
  }

  .dashboard-header h2 {
    font-family: 'Inter', sans-serif;
    font-size: clamp(16px, 1.8vw + 10px, 22px) !important;
    font-weight: 700 !important;
    color: var(--text-main);
    margin: 0 0 4px 0 !important;
    letter-spacing: -0.02em;
    line-height: 1.25;
  }

  .dashboard-subtitle {
    font-size: clamp(11.5px, 0.5vw + 10px, 13.5px) !important;
    color: var(--text-sub);
    margin: 0 !important;
    line-height: 1.4;
  }

  /* Stats Grid - 4 Columns on Desktop */
  .stat-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
    margin-bottom: 24px;
    width: 100%;
    box-sizing: border-box;
  }

  .stat-card {
    background: var(--card-bg);
    border-radius: 12px;
    padding: 20px;
    box-shadow: var(--card-shadow);
    border: 1px solid var(--border-color);
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    cursor: pointer;
    transition: all 0.2s ease;
    box-sizing: border-box;
    min-width: 0;
    position: relative;
    overflow: hidden;
  }

  .stat-card:hover {
    transform: translateY(-2px);
    border-color: #cbd5e1;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
  }

  .stat-card.stat-card-customers,
  .stat-card.stat-card-deals,
  .stat-card.stat-card-revenue,
  .stat-card.stat-card-tasks {
    background: url('/blue-card-bg.webp') center / cover no-repeat !important;
    background-image: url('/blue-card-bg.webp') !important;
    background-color: transparent !important;
    background-size: cover !important;
    background-position: center !important;
    background-repeat: no-repeat !important;
  }

  [data-theme="dark"] .deals-status-card {
    background: url('/deals-status-dark-bg.webp') center / cover no-repeat !important;
  }

  .stat-info {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    flex: 1;
    overflow: hidden;
  }

  .stat-info .label {
    font-size: 13px;
    font-weight: 500;
    color: #cbd5e1;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .stat-info .value {
    font-family: 'Inter', sans-serif;
    font-size: 24px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.02em;
    line-height: 1.2;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .stat-trend {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    font-weight: 600;
    color: var(--success);
    background: var(--success-bg);
    padding: 2px 8px;
    border-radius: 6px;
    border: 1px solid rgba(16, 185, 129, 0.2);
    width: fit-content;
    max-width: 100%;
    margin-top: 4px;
    white-space: nowrap;
  }

  .stat-icon-box {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-color);
    color: var(--icon-color);
    border: 1px solid rgba(255, 255, 255, 0.05);
    flex-shrink: 0;
    margin-left: 8px;
  }

  /* Charts Section - 2 Columns on Desktop */
  .charts-section {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    gap: 20px;
    margin-bottom: 24px;
    width: 100%;
    box-sizing: border-box;
  }

  .chart-card {
    background: var(--card-bg);
    border-radius: 12px;
    padding: 22px;
    box-shadow: var(--card-shadow);
    border: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    min-width: 0;
    box-sizing: border-box;
  }

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    gap: 8px;
  }

  .chart-header h4 {
    font-family: 'Inter', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: var(--text-main);
    margin: 0 0 2px 0;
  }

  .chart-subtitle {
    font-size: 12px;
    color: var(--text-sub);
    margin: 0;
  }

  .chart-select {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    font-size: 13px;
    color: #0f172a;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 8px;
    transition: all 0.2s;
    white-space: nowrap;
    flex-shrink: 0;
  }
  
  .chart-select:hover {
    background: #f1f5f9;
    border-color: var(--primary);
  }

  .chart-canvas-container {
    height: 220px;
    width: 100%;
    min-width: 0;
  }

  /* Donut Chart Container & Legend */
  .donut-container {
    height: 230px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    box-sizing: border-box;
  }

  .donut-chart-box {
    width: 55%;
    height: 100%;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .donut-legend-box {
    width: 45%;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-left: 12px;
    box-sizing: border-box;
    min-width: 0;
  }

  .donut-legend-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    gap: 8px;
  }

  .donut-legend-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    overflow: hidden;
  }

  .donut-legend-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .donut-legend-name {
    font-weight: 500;
    color: var(--text-sub);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .donut-legend-value {
    font-weight: 600;
    color: var(--text-main);
    flex-shrink: 0;
  }

  .donut-center-value {
    font-size: 28px;
    font-weight: 700;
    color: var(--text-main);
    line-height: 1.1;
  }

  .donut-center-label {
    font-size: 11px;
    color: var(--text-sub);
    font-weight: 500;
    margin-top: 2px;
  }

  /* Recent Deals Section */
  .deals-section {
    background: var(--card-bg);
    border-radius: 12px;
    padding: 22px;
    box-shadow: var(--card-shadow);
    border: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    width: 100%;
    box-sizing: border-box;
    min-width: 0;
  }

  .deals-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    gap: 12px;
  }

  .deals-header h4 {
    font-family: 'Inter', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: var(--text-main);
    margin: 0 0 2px 0;
  }

  .view-all {
    font-size: 13px;
    color: var(--primary);
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: opacity 0.2s;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .view-all:hover {
    opacity: 0.85;
    text-decoration: underline;
  }

  .deals-table-wrapper {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    box-sizing: border-box;
  }

  .deals-table {
    width: 100%;
    border-collapse: collapse;
    box-sizing: border-box;
  }

  .deals-table th {
    text-align: left;
    font-size: 11px;
    font-weight: 600;
    color: var(--text-sub);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 10px 12px;
    background: #f8fafc;
    border-bottom: 1px solid var(--border-color);
    white-space: nowrap;
  }

  .deals-table th:first-child {
    border-top-left-radius: 6px;
    border-bottom-left-radius: 6px;
  }
  
  .deals-table th:last-child {
    border-top-right-radius: 6px;
    border-bottom-right-radius: 6px;
  }

  .deals-table td {
    padding: 14px 12px;
    font-size: 13.5px;
    color: var(--text-main);
    border-bottom: 1px solid var(--border-color);
    white-space: nowrap;
  }
  
  .deal-row {
    transition: background-color 0.15s ease;
  }

  .deal-row:hover {
    background-color: #f8fafc;
  }

  .deal-badge {
    width: 210px;
    box-sizing: border-box;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    line-height: 1.2;
  }

  /* Custom Recharts Tooltip */
  .custom-tooltip {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    padding: 8px 12px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  }
  .custom-tooltip .label {
    font-size: 11px;
    color: #64748b;
    font-weight: 500;
    margin-bottom: 2px;
  }
  .custom-tooltip .value {
    font-size: 14px;
    color: #0f172a;
    font-weight: 700;
  }

  /* Dark Theme Overrides for Dashboard internals */
  [data-theme="dark"] .dashboard-header h2,
  [data-theme="dark"] .chart-header h4,
  [data-theme="dark"] .donut-legend-value,
  [data-theme="dark"] .donut-center-value,
  [data-theme="dark"] .deals-header h4 {
    color: #ffffff;
  }

  [data-theme="dark"] .chart-select {
    background: #1f2937;
    border-color: #374151;
    color: #f9fafb;
  }
  [data-theme="dark"] .chart-select:hover {
    background: #374151;
  }

  [data-theme="dark"] .deals-table th {
    background: #191c1e;
    color: #9ca3af;
  }
  [data-theme="dark"] .deals-table td {
    color: #f9fafb;
    border-bottom-color: #1f2937;
  }
  [data-theme="dark"] .deal-row:hover {
    background-color: rgba(255, 255, 255, 0.03);
  }

  [data-theme="dark"] .custom-tooltip {
    background: #1f2937;
    border-color: #374151;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  }
  [data-theme="dark"] .custom-tooltip .label {
    color: #9ca3af;
  }
  [data-theme="dark"] .custom-tooltip .value {
    color: #ffffff;
  }

  /* Modal Styles */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(4px); display: flex; align-items: center;
    justify-content: center; z-index: 9999; padding: 16px;
  }
  .password-modal {
    background: #111827; padding: 28px; border-radius: 16px;
    width: 100%; max-width: 400px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
    border: 1px solid #1f2937; box-sizing: border-box;
  }
  .password-modal h2 { font-family: 'Inter', sans-serif; font-size: 20px; font-weight: 700; margin-bottom: 6px; color: #ffffff; }
  .password-modal p { color: var(--text-sub); font-size: 13.5px; margin-bottom: 20px; }
  .form-group { margin-bottom: 14px; }
  .form-group label { display: block; font-size: 12.5px; font-weight: 600; margin-bottom: 6px; color: #d1d5db; }
  .form-group input { width: 100%; padding: 10px 14px; background: #1f2937; border: 1px solid #374151; border-radius: 8px; font-size: 14px; outline: none; color: #ffffff; box-sizing: border-box; transition: border-color 0.2s; }
  .form-group input:focus { border-color: var(--primary); }
  .modal-btn { width: 100%; padding: 12px; background: var(--primary); color: white; border: none; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; margin-top: 8px; transition: 0.2s; }
  .modal-btn:hover { background: var(--primary-dark); }
  .modal-btn:disabled { background: #4b5563; cursor: not-allowed; }
  .error-text { color: #ef4444; font-size: 12.5px; margin-top: 4px; font-weight: 500; }

  /* ─────────────────────────────────────────────────────────────
     RESPONSIVE BREAKPOINT SYSTEM
     1. Large Desktop (1440px+) & Desktop/Laptop (1024px-1439px): 4 cols
     2. Tablet / Medium (768px-1023px): 2 cols
     3. Small Tablet (600px-767px): 2 cols (Compact)
     4. Mobile (Below 600px): 1 col
  ───────────────────────────────────────────────────────────── */

  /* Desktop (min-width: 1023px) */
  @media (min-width: 1023px) {
    .crm-dashboard {
      padding: 20px 24px 36px;
    }
    .stat-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 20px;
    }
    .charts-section {
      grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
      gap: 20px;
    }
  }

  /* Large Desktop (min-width: 1600px) — consistent proportion matching Lead Details workspace */
  @media (min-width: 1600px) {
    .crm-dashboard {
      padding: 20px 28px 40px;
    }
  }

  /* Compact Desktop / Small Laptop — 1023px to 1250px: Prevent KPI card text truncation */
  @media (min-width: 1023px) and (max-width: 1250px) {
    .crm-dashboard {
      padding: 16px 14px 28px !important;
    }
    .stat-grid {
      gap: 8px !important;
    }
    .stat-card {
      padding: 10px 8px !important;
      gap: 2px !important;
    }
    .stat-info {
      gap: 2px !important;
      overflow: visible !important;
    }
    .stat-info .label {
      font-size: 11.5px !important;
      white-space: nowrap !important;
      overflow: visible !important;
      text-overflow: clip !important;
    }
    .stat-info .value {
      font-size: 16.5px !important;
      font-weight: 700 !important;
      white-space: nowrap !important;
      overflow: visible !important;
      text-overflow: clip !important;
    }
    .stat-trend {
      font-size: 9px !important;
      padding: 1.5px 4px !important;
      gap: 2px !important;
      margin-top: 2px !important;
    }
    .stat-trend svg {
      width: 10px !important;
      height: 10px !important;
    }
    .stat-icon-box {
      width: 32px !important;
      height: 32px !important;
      border-radius: 8px !important;
      margin-left: 2px !important;
      flex-shrink: 0 !important;
    }
    .stat-icon-box svg {
      width: 15px !important;
      height: 15px !important;
    }
  }

  /* Medium / Tablet — 768px to 1022px (2 COLUMNS) */
  @media (min-width: 768px) and (max-width: 1022px) {
    .crm-dashboard {
      padding: 20px 24px 32px;
    }

    .dashboard-header {
      margin-bottom: 18px;
    }

    .dashboard-header h2 {
      font-size: 20px !important;
    }

    .dashboard-subtitle {
      font-size: 13px !important;
    }

    /* 2-Column KPI Cards Grid */
    .stat-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 16px;
      margin-bottom: 20px;
    }

    .stat-card {
      padding: 18px 16px;
      border-radius: 12px;
    }

    .stat-info .label {
      font-size: 12.5px;
    }

    .stat-info .value {
      font-size: 22px;
    }

    .stat-trend {
      font-size: 11.5px;
      padding: 2px 7px;
    }

    .stat-icon-box {
      width: 44px;
      height: 44px;
      border-radius: 10px;
    }

    /* Stack Charts Vertically: Sales Overview first, Deals Status below */
    .charts-section {
      grid-template-columns: 1fr;
      gap: 18px;
      margin-bottom: 20px;
    }

    .chart-card {
      padding: 20px;
    }

    .chart-canvas-container {
      height: 210px;
    }

    .donut-container {
      height: 220px;
      justify-content: center;
      gap: 28px;
    }

    .donut-chart-box {
      width: 45%;
      max-width: 220px;
      height: 220px;
    }

    .donut-legend-box {
      width: 55%;
      gap: 10px;
      padding-left: 12px;
    }

    .deals-section {
      padding: 20px;
    }

    .deals-table {
      min-width: 520px;
    }
  }

  /* Small Tablet — 600px to 767px (MUST REMAIN 2 COLUMNS AT 765px) */
  @media (min-width: 600px) and (max-width: 767px) {
    .crm-dashboard {
      padding: 16px 18px 28px;
    }

    .dashboard-header {
      margin-bottom: 16px;
    }

    .dashboard-header h2 {
      font-size: 18.5px !important;
    }

    .dashboard-subtitle {
      font-size: 12px !important;
    }

    /* MUST BE 2 Columns for Stat Cards at 600px-767px (e.g., 765px, 720px, 680px) */
    .stat-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 12px;
      margin-bottom: 16px;
    }

    .stat-card {
      padding: 14px 12px;
      border-radius: 10px;
    }

    .stat-info .label {
      font-size: 11.5px;
    }

    .stat-info .value {
      font-size: 19px;
    }

    .stat-trend {
      font-size: 10.5px;
      padding: 2px 5px;
      gap: 3px;
    }

    .stat-icon-box {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      margin-left: 4px;
    }

    /* Stack Charts Vertically */
    .charts-section {
      grid-template-columns: 1fr;
      gap: 16px;
      margin-bottom: 16px;
    }

    .chart-card {
      padding: 16px;
    }

    .chart-canvas-container {
      height: 200px;
    }

    .donut-container {
      height: 210px;
      justify-content: center;
      gap: 16px;
    }

    .donut-chart-box {
      width: 45%;
      max-width: 180px;
      height: 200px;
    }

    .donut-legend-box {
      width: 55%;
      gap: 8px;
      padding-left: 6px;
    }

    .deals-section {
      padding: 16px;
    }

    .deals-table {
      min-width: 500px;
    }
  }

  /* Mobile — Below 600px: 2 Cards per Row with Compact Hierarchy */
  @media (max-width: 599px) {
    .crm-dashboard {
      padding: 12px 10px 20px;
    }

    .dashboard-header {
      margin-bottom: 12px;
    }

    .dashboard-header h2 {
      font-size: 16px !important;
      letter-spacing: -0.01em;
    }

    .dashboard-subtitle {
      font-size: 11.5px !important;
      line-height: 1.35;
    }

    /* 2 Cards per Row on Mobile / Small Screens */
    .stat-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 8px !important;
      margin-bottom: 12px !important;
    }

    .stat-card {
      padding: 10px 10px !important;
      border-radius: 10px !important;
      min-height: 86px !important;
      gap: 6px !important;
    }

    .stat-info {
      gap: 2px !important;
    }

    .stat-info .label {
      font-size: 11px !important;
      font-weight: 500 !important;
      line-height: 1.2 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }

    .stat-info .value,
    .stat-card-customers .stat-info .value,
    .stat-card-deals .stat-info .value,
    .stat-card-revenue .stat-info .value,
    .stat-card-tasks .stat-info .value {
      font-size: 13px !important;
      font-weight: 700 !important;
      line-height: 1.2 !important;
      letter-spacing: -0.01em !important;
      white-space: nowrap !important;
      overflow: visible !important;
      text-overflow: clip !important;
    }

    .stat-trend {
      font-size: 9px !important;
      padding: 1.5px 4px !important;
      gap: 2px !important;
      margin-top: 2px !important;
      white-space: nowrap !important;
    }

    .stat-icon-box {
      width: 28px !important;
      height: 28px !important;
      border-radius: 7px !important;
      margin-left: 2px !important;
      flex-shrink: 0 !important;
    }

    .stat-icon-box svg {
      width: 14px !important;
      height: 14px !important;
    }

    .charts-section {
      grid-template-columns: 1fr;
      gap: 12px;
      margin-bottom: 12px;
    }

    .chart-card {
      padding: 12px 10px;
      border-radius: 10px;
    }

    .chart-header {
      margin-bottom: 10px;
    }

    .chart-header h4 {
      font-size: 14px;
    }

    .chart-subtitle {
      font-size: 11px;
    }

    .chart-select {
      font-size: 11px;
      padding: 4px 8px;
      gap: 4px;
      border-radius: 6px;
    }

    .chart-canvas-container {
      height: 165px;
    }

    /* Donut Chart & Legend Stack in Mobile */
    .deals-status-card .donut-container {
      flex-direction: column;
      height: auto;
      gap: 10px;
      align-items: center;
      justify-content: center;
      padding: 4px 0;
    }

    .deals-status-card .donut-chart-box {
      width: 100%;
      height: 155px;
    }

    .deals-status-card .donut-center-value {
      font-size: 22px;
    }

    .deals-status-card .donut-center-label {
      font-size: 10px;
    }

    .deals-status-card .donut-legend-box {
      width: 100%;
      padding-left: 0;
      gap: 6px;
    }

    .deals-status-card .donut-legend-item {
      font-size: 11.5px;
    }

    .deals-status-card .donut-legend-name {
      font-size: 11.5px;
    }

    .deals-status-card .donut-legend-value {
      font-size: 11.5px;
    }

    .deals-section {
      padding: 12px 10px;
      border-radius: 10px;
    }

    .deals-header {
      margin-bottom: 10px;
    }

    .deals-header h4 {
      font-size: 14px;
    }

    .deals-header .chart-subtitle {
      font-size: 11px;
    }

    .deals-table-wrapper {
      margin: 0 -4px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }

    .deals-table {
      min-width: 360px;
      width: 100%;
    }

    .deals-table th {
      padding: 6px 8px !important;
      font-size: 9.5px !important;
      letter-spacing: 0.03em;
    }

    .deals-table td {
      padding: 7px 8px !important;
      font-size: 11px !important;
      line-height: 1.3;
    }

    .deals-table td strong {
      font-size: 11px !important;
    }

    .deal-badge {
      padding: 2px 6px !important;
      font-size: 9.5px !important;
      border-radius: 5px !important;
    }
  }

  @media (max-width: 420px) {
    .dashboard-header h2 {
      font-size: 15px !important;
    }

    .dashboard-subtitle {
      font-size: 11px !important;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     KYLECRM SELF-CONTAINED LIGHT THEME OVERRIDES FOR DASHBOARD
     (Ensures Dashboard looks stunning in Light Theme even if isolated)
  ───────────────────────────────────────────────────────────── */
  html[data-theme="light"] .app-container,
  [data-theme="light"] .app-container,
  html[data-theme="light"] .crm-dashboard,
  [data-theme="light"] .crm-dashboard {
    background-color: #f8fafc !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .dashboard-header h2,
  [data-theme="light"] .dashboard-header h2 {
    color: #0f172a !important;
  }

  html[data-theme="light"] .dashboard-subtitle,
  [data-theme="light"] .dashboard-subtitle {
    color: #64748b !important;
  }

  html[data-theme="light"] .stat-card,
  [data-theme="light"] .stat-card {
    background-color: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 4px 14px -2px rgba(15, 23, 42, 0.05) !important;
  }

  html[data-theme="light"] .stat-card.stat-card-customers,
  html[data-theme="light"] .stat-card.stat-card-deals,
  html[data-theme="light"] .stat-card.stat-card-revenue,
  html[data-theme="light"] .stat-card.stat-card-tasks,
  [data-theme="light"] .stat-card.stat-card-customers,
  [data-theme="light"] .stat-card.stat-card-deals,
  [data-theme="light"] .stat-card.stat-card-revenue,
  [data-theme="light"] .stat-card.stat-card-tasks {
    background: url('/blue-card-bg.webp') center / cover no-repeat !important;
    background-image: url('/blue-card-bg.webp') !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
  }

  html[data-theme="light"] .stat-card .stat-info .value,
  [data-theme="light"] .stat-card .stat-info .value {
    color: #ffffff !important;
  }

  html[data-theme="light"] .stat-card .stat-info .label,
  [data-theme="light"] .stat-card .stat-info .label {
    color: #e2e8f0 !important;
  }

  html[data-theme="light"] .chart-card,
  [data-theme="light"] .chart-card,
  html[data-theme="light"] .deals-section,
  [data-theme="light"] .deals-section {
    background-color: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.05) !important;
  }

  html[data-theme="light"] .deals-status-card,
  [data-theme="light"] .deals-status-card {
    background: url('/deals-status-light-new.webp') center / cover no-repeat !important;
    background-image: url('/deals-status-light-new.webp') !important;
  }

  html[data-theme="light"] .chart-header h4,
  [data-theme="light"] .chart-header h4,
  html[data-theme="light"] .deals-header h4,
  [data-theme="light"] .deals-header h4 {
    color: #0f172a !important;
  }

  html[data-theme="light"] .chart-subtitle,
  [data-theme="light"] .chart-subtitle {
    color: #64748b !important;
  }

  html[data-theme="light"] .chart-select,
  [data-theme="light"] .chart-select {
    background: #f8fafc !important;
    border: 1px solid #cbd5e1 !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .chart-select:hover,
  [data-theme="light"] .chart-select:hover {
    background: #f1f5f9 !important;
    border-color: #d946ef !important;
  }

  html[data-theme="light"] .donut-legend-name,
  [data-theme="light"] .donut-legend-name {
    color: #64748b !important;
  }

  html[data-theme="light"] .donut-legend-value,
  [data-theme="light"] .donut-legend-value {
    color: #0f172a !important;
  }

  html[data-theme="light"] .donut-center-value,
  [data-theme="light"] .donut-center-value {
    color: #0f172a !important;
  }

  html[data-theme="light"] .donut-center-label,
  [data-theme="light"] .donut-center-label {
    color: #64748b !important;
  }

  html[data-theme="light"] .deals-table th,
  [data-theme="light"] .deals-table th {
    background: #f8fafc !important;
    color: #475569 !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .deals-table td,
  [data-theme="light"] .deals-table td {
    color: #1e293b !important;
    border-bottom: 1px solid #f1f5f9 !important;
  }

  html[data-theme="light"] .deal-row:hover,
  [data-theme="light"] .deal-row:hover {
    background-color: #f8fafc !important;
  }

  html[data-theme="light"] .custom-tooltip,
  [data-theme="light"] .custom-tooltip {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08) !important;
  }

  html[data-theme="light"] .custom-tooltip .label,
  [data-theme="light"] .custom-tooltip .label {
    color: #64748b !important;
  }

  html[data-theme="light"] .custom-tooltip .value,
  [data-theme="light"] .custom-tooltip .value {
    color: #0f172a !important;
  }
`;

const STAT_CONFIG = [
  {
    key: "customers",
    label: "Total Customers",
    route: "/customers",
    color: "#7A9E7E",
    bgColor: "rgba(122, 158, 126, 0.14)",
    icon: <Users size={20} strokeWidth={1.75} />,
  },
  {
    key: "deals",
    label: "Active Deals",
    route: "/opportunity",
    color: "#2563EB",
    bgColor: "rgba(37, 99, 235, 0.14)",
    icon: <Briefcase size={20} strokeWidth={1.75} />,
  },
  {
    key: "revenue",
    label: "Revenue",
    route: "/opportunity",
    color: "#2D9C9C",
    bgColor: "rgba(45, 156, 156, 0.14)",
    icon: <DollarSign size={20} strokeWidth={1.75} />,
  },
  {
    key: "tasks",
    label: "Tasks Completed",
    route: "/calendar",
    color: "#C9953B",
    bgColor: "rgba(201, 149, 59, 0.14)",
    icon: <Check size={20} strokeWidth={1.75} />,
  }
];

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const companyCurrency = useCompanyCurrency();
  const [stats, setStats] = useState(null);
  const [salesRange, setSalesRange] = useState("6m");
  const [user, setUser] = useState(null);
  const [themeMode, setThemeMode] = useState(() => document.documentElement.getAttribute("data-theme") || "light");

  useEffect(() => {
    const updateTheme = () => {
      setThemeMode(document.documentElement.getAttribute("data-theme") || "light");
    };
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passError, setPassError] = useState("");
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);

  useEffect(() => {
    if (location.state?.showPasswordPrompt) {
      setShowPasswordModal(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        if (!token) { navigate("/"); return; }

        const statsRes = await axios.get(`${API_BASE_URL}/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStats(statsRes.data);

        const usersRes = await axios.get(`${API_BASE_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const decodedToken = JSON.parse(atob(token.split(".")[1]));
        const currentUserEmail = decodedToken.sub;

        let currentUser = usersRes.data.users?.find((u) => u.email === currentUserEmail);
        if (!currentUser) currentUser = usersRes.data.users?.find((u) => u.email === "admin@example.com");
        setUser(currentUser);
      } catch (err) {
        console.error(err);
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/");
        }
      }
    };
    fetchData();
  }, [navigate]);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) { setPassError("Password must be at least 6 characters long."); return; }
    if (newPassword !== confirmPassword) { setPassError("Passwords do not match."); return; }
    setIsUpdatingPass(true);
    setPassError("");
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const decodedToken = JSON.parse(atob(token.split(".")[1]));
      const realUserId = decodedToken.user_id;
      await axios.post(
        `${API_BASE_URL}/users/${realUserId}/change-password`,
        { current_password: "defaultPassword123", new_password: newPassword, logout_all_devices: false },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowPasswordModal(false);
    } catch (err) {
      setPassError(err.response?.data?.detail || "Failed to update password.");
    } finally {
      setIsUpdatingPass(false);
    }
  };

  const activeDeals = stats?.opportunities ?? 0;

  // Line Chart Data (real monthly opportunity counts from backend)
  const rawMonthlySales = Array.isArray(stats?.monthly_sales) && stats.monthly_sales.length > 0
    ? stats.monthly_sales
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((name) => ({ name, value: 0 }));

  const salesData = salesRange === "1m"
    ? rawMonthlySales.slice(-1)
    : rawMonthlySales;

  // Pie Chart Data (real pipeline stage breakdown from backend)
  const pieData = (() => {
    const isLight = themeMode === "light";
    const stageColors = {
      New: isLight ? '#3b82f6' : '#3b82f6',
      Qualified: isLight ? '#0284c7' : '#22d3ee',
      Proposal: isLight ? '#d946ef' : '#a855f7',
      Won: '#10b981',
      Lost: '#ef4444',
      Other: '#64748b',
    };
    const breakdown = Array.isArray(stats?.pipeline_breakdown) && stats.pipeline_breakdown.length > 0
      ? stats.pipeline_breakdown
      : [
          { name: 'New', value: 0 },
          { name: 'Qualified', value: 0 },
          { name: 'Proposal', value: 0 },
          { name: 'Won', value: 0 },
          { name: 'Lost', value: 0 },
        ];
    return breakdown.map((item) => ({
      name: item.name,
      value: Number(item.value || 0),
      color: stageColors[item.name] || '#64748b',
    }));
  })();

  const hasPipelineData = pieData.some((d) => d.value > 0);
  const donutChartData = hasPipelineData
    ? pieData
    : [{ name: 'No Deals', value: 1, color: themeMode === "light" ? '#e2e8f0' : '#1e293b' }];

  const displayDeals = stats?.recent_deals || [];

  const getStageBadgeStyle = (stage) => {
    const s = stage?.toLowerCase() || "";
    if (s.includes("won") || s.includes("ordered")) {
      return { background: "rgba(16, 185, 129, 0.15)", color: "#10b981", border: "1px solid rgba(16, 185, 129, 0.3)" };
    } else if (s.includes("proposal")) {
      return { background: "rgba(168, 85, 247, 0.15)", color: "#a855f7", border: "1px solid rgba(168, 85, 247, 0.3)" };
    } else if (s.includes("qualification") || s.includes("qualified")) {
      return { background: "rgba(56, 189, 248, 0.15)", color: "#0284c7", border: "1px solid rgba(56, 189, 248, 0.35)" };
    } else if (s.includes("lead") || s.includes("new")) {
      return { background: "rgba(59, 130, 246, 0.15)", color: "#2563eb", border: "1px solid rgba(59, 130, 246, 0.3)" };
    } else {
      return { background: "rgba(156, 163, 175, 0.15)", color: "#64748b", border: "1px solid rgba(156, 163, 175, 0.3)" };
    }
  };

  const CustomChartTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <div className="label">{label}</div>
          <div className="value">Deals: {payload[0].value}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="app-container">
      <style>{styles}</style>

      <div className="crm-dashboard">
        <div className="dashboard-content-wrapper">
          {/* Header Section */}
          <div className="dashboard-header">
            <h2>Dashboard</h2>
            <p className="dashboard-subtitle">Welcome back — here's what's happening with your sales today.</p>
          </div>

          {/* Stat Cards Grid (4 cols on desktop >= 1024px, 2 cols on tablet & small tablet 600px-1023px, 1 col < 600px) */}
          <div className="stat-grid">
            {STAT_CONFIG.map((conf) => {
              const currCode = companyCurrency || "INR";
              let val = "0";
              if (stats) {
                if (conf.key === "customers") val = Number(stats.customers ?? 0).toLocaleString();
                else if (conf.key === "deals") val = Number(stats.opportunities ?? 0).toLocaleString();
                else if (conf.key === "revenue") val = `${currCode} ${Number(stats.revenue ?? 0).toLocaleString()}`;
                else if (conf.key === "tasks") val = Number(stats.tasks_completed ?? 0).toLocaleString();
              } else if (conf.key === "revenue") {
                val = `${currCode} 0`;
              }
              const trendText = stats?.trends?.[conf.key] || "0% vs last month";

              const isFirst = conf.key === "customers";
              const isSecond = conf.key === "deals";
              const isThird = conf.key === "revenue";
              const isFourth = conf.key === "tasks";

              return (
                <div
                  key={conf.key}
                  className={`stat-card ${isFirst ? "stat-card-customers" : ""} ${isSecond ? "stat-card-deals" : ""} ${isThird ? "stat-card-revenue" : ""} ${isFourth ? "stat-card-tasks" : ""}`}
                  onClick={() => navigate(conf.route)}
                >
                  <div className="stat-info">
                    <div className="label">{conf.label}</div>
                    <div className="value">{val}</div>
                    <div className="stat-trend">
                      <TrendingUp size={13} /> {trendText}
                    </div>
                  </div>
                  <div className="stat-icon-box" style={{ "--icon-color": conf.color, "--bg-color": conf.bgColor }}>
                    {conf.icon}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts Section */}
          <div className="charts-section">
            {/* Sales Overview Chart */}
            <div className="chart-card">
              <div className="chart-header">
                <div>
                  <h4>Sales Overview</h4>
                  <p className="chart-subtitle">Deals closed over time</p>
                </div>
                <select
                  className="chart-select"
                  value={salesRange}
                  onChange={(e) => setSalesRange(e.target.value)}
                  style={{ cursor: "pointer" }}
                >
                  <option value="6m">Last 6 Months</option>
                  <option value="1m">This Month</option>
                </select>
              </div>
              <div className="chart-canvas-container">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--chart-line-color)" stopOpacity={0.12} />
                        <stop offset="95%" stopColor="var(--chart-line-color)" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke={themeMode === "light" ? "#e2e8f0" : "#1f2937"} strokeDasharray="4 4" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--chart-text)', fontWeight: 500 }} axisLine={false} tickLine={false} dy={8} />
                    <YAxis tick={{ fontSize: 12, fill: 'var(--chart-text)', fontWeight: 500 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Area type="monotone" dataKey="value" stroke="var(--chart-line-color)" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" dot={{ fill: 'var(--chart-dot-fill)', r: 3.5, strokeWidth: 2, stroke: 'var(--chart-dot-stroke)' }} activeDot={{ r: 5.5, strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Deals Status Chart */}
            <div className="chart-card deals-status-card">
              <div className="chart-header">
                <div>
                  <h4>Deals Status</h4>
                  <p className="chart-subtitle">Pipeline breakdown</p>
                </div>
              </div>
              <div className="donut-container">
                <div className="donut-chart-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={hasPipelineData ? 4 : 0}
                        dataKey="value"
                      >
                        {donutChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center text */}
                  <div style={{ position: 'absolute', textAlign: 'center', pointerEvents: 'none' }}>
                    <div className="donut-center-value">{activeDeals}</div>
                    <div className="donut-center-label">Total Deals</div>
                  </div>
                </div>

                <div className="donut-legend-box">
                  {pieData.map((entry, index) => (
                    <div key={index} className="donut-legend-item">
                      <div className="donut-legend-left">
                        <div className="donut-legend-dot" style={{ background: entry.color }}></div>
                        <span className="donut-legend-name">{entry.name}</span>
                      </div>
                      <span className="donut-legend-value">
                        {entry.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Deals Table */}
          <div className="deals-section">
            <div className="deals-header">
              <div>
                <h4>Recent Deals</h4>
                <p className="chart-subtitle">Latest pipeline activity</p>
              </div>
              <span className="view-all" onClick={() => navigate("/opportunity")}>
                View All <ArrowRight size={14} />
              </span>
            </div>
            <div className="deals-table-wrapper">
              <table className="deals-table">
                <thead>
                  <tr>
                    <th>Deal Name</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Value</th>
                    <th>Close Date</th>
                  </tr>
                </thead>
                <tbody>
                  {displayDeals.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", padding: "32px 16px", color: "#94a3b8", fontSize: "14px" }}>
                        No recent deals found in pipeline.
                      </td>
                    </tr>
                  ) : (
                    displayDeals.map((deal, idx) => {
                      const badgeStyle = getStageBadgeStyle(deal.stage);
                      const numericDealVal = Number(deal.deal_value ?? 0);
                      const formattedValue = !isNaN(numericDealVal)
                        ? `${companyCurrency || "INR"} ${numericDealVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : deal.deal_value || `${companyCurrency || "INR"} 0.00`;

                      let formattedDate = "—";
                      if (deal.closing_date) {
                        try {
                          const dateObj = new Date(deal.closing_date);
                          if (!isNaN(dateObj.getTime())) {
                            formattedDate = dateObj.toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            });
                          } else {
                            formattedDate = deal.closing_date;
                          }
                        } catch (e) {
                          formattedDate = deal.closing_date;
                        }
                      }

                      return (
                        <tr key={deal.id || idx} className="deal-row">
                          <td><strong>{deal.title}</strong></td>
                          <td>{deal.company || deal.contact_person || "—"}</td>
                          <td>
                            <span className="deal-badge" style={badgeStyle}>
                              {deal.stage}
                            </span>
                          </td>
                          <td style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}><strong>{formattedValue}</strong></td>
                          <td>{formattedDate}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {showPasswordModal && (
        <div className="modal-overlay">
          <div className="password-modal">
            <h2>Secure your account</h2>
            <p>You are using a default password. Please create a new secure password.</p>
            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" placeholder="Enter new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input type="password" placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
              </div>
              {passError && <div className="error-text">{passError}</div>}
              <button type="submit" className="modal-btn" disabled={isUpdatingPass}>
                {isUpdatingPass ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}




