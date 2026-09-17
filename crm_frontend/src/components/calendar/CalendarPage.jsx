import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  ExternalLink,
  Plus,
  Filter,
  RefreshCw,
  Search,
  User as UserIcon,
  MessageSquare,
  Video,
  Sparkles
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';

const styles = `
  .calendar-page {
    display: flex;
    min-height: calc(100vh - 72px);
    background: #0b0e17;
    color: #f8fafc;
    font-family: 'Inter', sans-serif;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .calendar-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 24px 28px;
    overflow-y: auto;
    overflow-x: hidden;
    min-width: 0;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }

  .calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 20px;
    min-width: 0;
  }

  .current-month {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    min-width: 200px;
  }

  .nav-btns {
    display: flex;
    align-items: center;
    gap: 4px;
    background: #131827;
    padding: 4px 6px;
    border-radius: 12px;
    border: 1px solid #263044;
  }

  .icon-btn {
    padding: 6px 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: #cbd5e1;
    font-weight: 600;
    font-size: 13.5px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .icon-btn svg {
    color: #cbd5e1;
    stroke: currentColor;
    stroke-width: 2.2;
    width: 16px;
    height: 16px;
  }

  .icon-btn:hover {
    background: #1e293b;
    color: #ffffff;
  }

  .icon-btn:hover svg {
    color: #ffffff;
    stroke: #ffffff;
  }

  .header-right {
    display: flex;
    gap: 14px;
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
    padding: 0 13px !important;
    height: 30px !important;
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
    box-shadow:
      0.1em 0.15em 0.05em 0 inset rgba(5, 5, 5, 0.75),
      -0.025em -0.03em 0.05em 0.025em inset rgba(5, 5, 5, 0.5),
      0.25em 0.25em 0.2em 0 inset rgba(5, 5, 5, 0.5),
      0 0 0.05em 0.5em inset rgba(255, 255, 255, 0.15),
      0 0 0 0 inset rgba(255, 255, 255, 1),
      0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.25),
      -0.075em -0.12em 0.2em 0.1em inset rgba(5, 5, 5, 0.25);
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 12px !important;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px !important;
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

  .calendar-container {
    background: transparent;
    border: none;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    flex: 1;
    width: 100%;
    max-width: 100%;
  }

  .days-header {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    background: transparent;
    border-bottom: none;
    margin-bottom: 6px;
  }

  .day-label {
    padding: 4px 6px;
    text-align: center;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .calendar-grid {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    grid-template-rows: repeat(6, 1fr);
    gap: 8px;
    flex: 1;
    width: 100%;
    box-sizing: border-box;
  }

  .calendar-day {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 8px 10px;
    min-height: 88px;
    min-width: 0;
    box-sizing: border-box;
    overflow: hidden;
    transition: all 0.2s ease;
    position: relative;
    cursor: pointer;
    display: flex;
    flex-direction: column;
  }

  .calendar-day:hover { 
    background: #171e30; 
    border-color: #2b3854; 
  }

  .calendar-day.selected { 
    background: #1b1428; 
    border: 1px solid #d946ef; 
    box-shadow: 0 0 12px rgba(217, 70, 239, 0.3); 
    z-index: 5; 
  }

  .calendar-day.other-month { 
    background: #0d111c; 
    opacity: 0.35; 
    border-color: #161d2d;
  }

  .calendar-day.today .day-number { 
    background: #ec4899; 
    color: #ffffff; 
    border-radius: 50%; 
    box-shadow: 0 2px 8px rgba(236, 72, 153, 0.4); 
    font-weight: 800;
  }

  .day-number {
    font-size: 13px;
    font-weight: 700;
    color: #cbd5e1;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    margin-bottom: 6px;
    flex-shrink: 0;
  }

  .event-list { 
    display: flex; 
    flex-direction: column; 
    gap: 5px; 
    width: 100%; 
    max-width: 100%; 
    min-width: 0; 
    box-sizing: border-box; 
    overflow: hidden; 
  }

  .calendar-event {
    font-size: 11px;
    padding: 4px 8px;
    border-radius: 8px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
    transition: all 0.2s ease;
  }

  .event-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .event-title-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
    flex: 1;
  }

  .event-crm { 
    background: rgba(217, 70, 239, 0.15); 
    color: #f472b6; 
    border: 1px solid rgba(217, 70, 239, 0.3); 
  }
  .event-crm .event-dot {
    background: #d946ef;
    box-shadow: 0 0 6px rgba(217, 70, 239, 0.6);
  }

  .event-gcal { 
    background: rgba(56, 189, 248, 0.15); 
    color: #38bdf8; 
    border: 1px solid rgba(56, 189, 248, 0.3); 
  }
  .event-gcal .event-dot {
    background: #38bdf8;
    box-shadow: 0 0 6px rgba(56, 189, 248, 0.6);
  }

  .calendar-event:hover {
    transform: scale(1.02);
    filter: brightness(1.2);
  }

  .more-indicator {
    font-size: 10px;
    color: #d946ef;
    font-weight: 700;
    padding: 3px 6px;
    text-align: center;
    background: rgba(217, 70, 239, 0.1);
    border-radius: 9999px;
    margin-top: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    width: 100%;
    box-sizing: border-box;
  }

  .calendar-sidebar {
    width: 360px;
    background: #0b0e17;
    border-left: 1px solid #1e2638;
    display: flex;
    flex-direction: column;
    padding: 28px;
    gap: 24px;
    overflow-y: auto;
    flex-shrink: 0;
  }

  .sidebar-section h3 { 
    font-family: 'Sora', sans-serif; 
    font-size: 20px; 
    font-weight: 800; 
    color: #ffffff; 
    margin-bottom: 6px; 
  }

  .agenda-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .agenda-empty-state {
    padding: 36px 20px;
    text-align: center;
    background: #131827;
    border-radius: 20px;
    border: 1px solid #263044;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .empty-calendar-icon {
    color: #64748b;
    margin-bottom: 12px;
  }

  .empty-title {
    color: #ffffff;
    font-size: 15px;
    font-weight: 700;
    margin: 0 0 6px 0;
  }

  .empty-subtitle {
    color: #64748b;
    font-size: 13px;
    margin: 0;
  }

  .agenda-item {
    padding: 18px;
    border-radius: 16px;
    background: #131827;
    border: 1px solid #263044;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;
  }

  .agenda-item:hover { 
    transform: translateY(-2px); 
    box-shadow: 0 8px 20px -4px rgba(0, 0, 0, 0.4); 
    border-color: #d946ef; 
  }

  .agenda-time { font-size: 12px; font-weight: 700; color: #94a3b8; margin-bottom: 6px; display: block; }
  .agenda-item h4 { font-size: 14px; font-weight: 700; color: #ffffff; margin-bottom: 10px; line-height: 1.4; word-break: break-word; }

  .agenda-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: 9999px;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .badge-crm { background: rgba(217, 70, 239, 0.2); color: #f472b6; }
  .badge-gcal { background: rgba(56, 189, 248, 0.2); color: #38bdf8; }

  .join-card {
    background-image: url('/quick-sync-dark-bg.webp') !important;
    background-size: cover !important;
    background-position: center !important;
    background-repeat: no-repeat !important;
    border-radius: 20px;
    padding: 24px;
    box-shadow: 0 15px 25px -5px rgba(0, 0, 0, 0.4);
    color: white;
  }

  .join-button-main {
    background: #0b0e17;
    color: #ffffff;
    padding: 10px 20px;
    border-radius: 9999px;
    font-weight: 700;
    text-decoration: none;
    display: inline-block;
    margin-top: 14px;
    transition: all 0.2s;
  }
  .join-button-main:hover {
    background: #151b2b;
    transform: translateY(-1px);
  }

  .event-filters-card {
    margin-top: 18px;
    background-image: url('/event-filters-light-bg.webp') !important;
    background-size: cover !important;
    background-position: center !important;
    background-repeat: no-repeat !important;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  }

  .filters-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
  }

  .filters-header h4 {
    font-size: 14px;
    font-weight: 800;
    color: #ffffff;
    margin: 0;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7);
  }

  .filter-sparkle {
    color: #ffffff;
  }

  .filter-items-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .filter-item {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    font-weight: 700;
    color: #ffffff;
    cursor: default;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7);
  }

  .legend-item { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; font-size: 13px; color: #94a3b8; font-weight: 600; }
  .legend-dot { width: 10px; height: 10px; border-radius: 50%; }

  .modal-overlay { 
    position: fixed; 
    top: 0; left: 0; right: 0; bottom: 0; 
    background: rgba(5, 7, 13, 0.75); 
    backdrop-filter: blur(10px); 
    display: flex; align-items: center; justify-content: center; 
    z-index: 9999 !important; 
    padding: 20px;
    box-sizing: border-box;
  }
  .event-modal { 
    background: #131827; 
    border: 1px solid #263044;
    width: 500px; max-width: 92vw; 
    max-height: 90vh;
    border-radius: 24px; 
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6); 
    overflow-y: auto; 
    display: flex;
    flex-direction: column;
    color: #f8fafc;
    margin: auto;
  }
  .modal-header { 
    padding: 20px 28px; 
    background: #0f1422; 
    border-bottom: 1px solid #263044; 
    display: flex; justify-content: space-between; align-items: center; 
    position: sticky;
    top: 0;
    z-index: 10;
  }
  .modal-body { padding: 28px; overflow-y: auto; }
  .form-group { margin-bottom: 20px; }
  .form-group label { display: block; font-size: 13px; font-weight: 600; color: #94a3b8; margin-bottom: 8px; }
  .form-input { 
    width: 100%; 
    padding: 12px 16px; 
    border-radius: 12px; 
    border: 1px solid #263044; 
    background: #0b0e17; 
    color: #ffffff;
    font-size: 14px; 
    font-family: inherit; 
    transition: all 0.2s; 
    box-sizing: border-box; 
  }
  .form-input:focus { 
    outline: none; 
    border-color: #d946ef; 
    background: #0f1422; 
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2); 
  }
  .form-input option {
    background-color: #0f1422 !important;
    color: #ffffff !important;
    padding: 8px 12px;
  }
  .primary-action { 
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%); 
    color: white; 
    border: none; 
    padding: 14px; 
    border-radius: 9999px; 
    font-weight: 700; 
    font-size: 15px; 
    cursor: pointer; 
    transition: all 0.2s; 
    width: 100%; 
  }
  .primary-action:hover { 
    filter: brightness(1.1); 
    transform: translateY(-1px); 
  }
  .close-btn { background: none; border: none; font-size: 24px; color: #94a3b8; cursor: pointer; }
  .close-btn:hover { color: white; }
  .event-title { font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 800; color: #ffffff; margin-bottom: 20px; word-break: break-word; }
  .detail-row { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; color: #cbd5e1; font-size: 14px; font-weight: 500; }
  .icon-circle { width: 38px; height: 38px; border-radius: 12px; background: #1e2638; display: flex; align-items: center; justify-content: center; color: #d946ef; }
  .type-badge { padding: 6px 14px; border-radius: 9999px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; }

  /* Responsive Media Queries */
  @media (max-width: 1280px) {
    .calendar-page {
      flex-direction: column;
      height: auto;
      min-height: calc(100vh - 72px);
      overflow-y: auto;
    }
    .calendar-sidebar {
      width: 100%;
      border-left: none;
      border-top: 1px solid #1e2638;
      box-sizing: border-box;
    }
    .calendar-main {
      padding: 24px;
    }
  }

  @media (max-width: 768px) {
    .calendar-main {
      padding: 14px 12px;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    .calendar-header {
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 10px;
      margin-bottom: 14px;
      flex-wrap: nowrap !important;
    }
    .header-left {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 10px;
      width: auto;
      flex-wrap: nowrap;
      min-width: 0;
      flex-shrink: 1;
    }
    .current-month {
      font-size: 16px;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .nav-btns {
      padding: 2px 4px;
      border-radius: 8px;
      gap: 2px;
      flex-shrink: 0;
    }
    .icon-btn {
      padding: 3px 7px;
      font-size: 11px;
      height: 25px;
    }
    .icon-btn svg {
      width: 14px;
      height: 14px;
    }
    .header-right {
      display: flex;
      gap: 6px;
      width: auto;
      justify-content: flex-end;
      align-items: center;
      flex-shrink: 0;
      flex-wrap: nowrap;
    }
    .primary-btn-3d {
      flex: 0 0 auto !important;
      width: auto !important;
    }
    .primary-btn-3d .button-inner {
      padding: 0 11px !important;
      height: 30px !important;
    }
    .primary-btn-3d .button-inner span {
      font-size: 11px !important;
      gap: 3px !important;
    }
    .primary-btn-3d .button-inner span svg {
      width: 12px !important;
      height: 12px !important;
    }
    .days-header {
      grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
      gap: 4px;
      margin-bottom: 6px;
    }
    .day-label {
      padding: 6px 2px;
      font-size: 10px;
      text-align: center;
    }
    .calendar-grid {
      grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
      gap: 4px;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    .calendar-day {
      padding: 6px 4px;
      min-height: 75px;
      min-width: 0;
      width: 100%;
      box-sizing: border-box;
    }
    .day-number {
      font-size: 11px;
      width: 20px;
      height: 20px;
      margin-bottom: 4px;
    }
    .calendar-event {
      font-size: 9.5px;
      padding: 2px 4px;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  @media (max-width: 480px) {
    .calendar-main {
      padding: 10px 10px 24px 10px;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    .calendar-header {
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 6px;
      margin-bottom: 10px;
      flex-wrap: nowrap !important;
    }
    .header-left {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 6px;
      width: auto;
      flex-wrap: nowrap;
      min-width: 0;
      flex-shrink: 1;
    }
    .current-month {
      font-size: 14px !important;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      letter-spacing: -0.01em;
    }
    .nav-btns {
      padding: 1px 3px !important;
      border-radius: 7px !important;
      gap: 1px !important;
      flex-shrink: 0;
    }
    .icon-btn {
      padding: 3px 6px !important;
      font-size: 10.5px !important;
      height: 24px !important;
    }
    .icon-btn svg {
      width: 13px !important;
      height: 13px !important;
    }
    .header-right {
      display: flex;
      gap: 5px;
      width: auto;
      justify-content: flex-end;
      align-items: center;
      flex-wrap: nowrap;
    }
    .primary-btn-3d {
      flex: 0 0 auto !important;
      width: auto !important;
      display: inline-block !important;
    }
    .primary-btn-3d .button-inner {
      padding: 0 9px !important;
      height: 30px !important;
      display: flex;
      justify-content: center;
      align-items: center;
      box-sizing: border-box !important;
    }
    .primary-btn-3d .button-inner span {
      font-size: 10.5px !important;
      gap: 3px !important;
      justify-content: center;
    }
    .primary-btn-3d .button-inner span svg {
      width: 11px !important;
      height: 11px !important;
    }

    /* 7 Calendar Columns shrink proportionally with ZERO overflow */
    .calendar-container {
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    .days-header {
      grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
      gap: 2px;
      margin-bottom: 4px;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    .day-label {
      padding: 3px 0;
      font-size: 8.5px;
      letter-spacing: 0;
      text-align: center;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: clip;
    }
    .calendar-grid {
      grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
      gap: 2px;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    .calendar-day {
      padding: 3px 2px;
      min-height: 52px;
      border-radius: 5px;
      min-width: 0;
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;
    }
    .day-number {
      font-size: 9.5px;
      width: 16px;
      height: 16px;
      margin-bottom: 2px;
    }
    .event-list {
      gap: 2px;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
      overflow: hidden;
    }
    .calendar-event {
      font-size: 7.5px;
      padding: 1px 2px;
      border-radius: 3px;
      gap: 2px;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .event-dot {
      width: 3px;
      height: 3px;
    }
    .event-title-text {
      font-size: 7.5px;
      line-height: 1.1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .more-indicator {
      font-size: 7px;
      padding: 1px 1px;
      margin-top: 1px;
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;
    }

    .calendar-sidebar {
      padding: 12px 10px;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
      gap: 14px;
    }

    .sidebar-section h3 {
      font-size: 16px;
      margin-bottom: 3px;
    }

    .sidebar-section p {
      font-size: 12px !important;
    }

    .agenda-list {
      gap: 8px;
    }

    .agenda-empty-state {
      padding: 20px 14px;
      border-radius: 14px;
    }

    .empty-calendar-icon {
      width: 24px;
      height: 24px;
      margin-bottom: 8px;
    }

    .empty-title {
      font-size: 13.5px;
      margin-bottom: 4px;
    }

    .empty-subtitle {
      font-size: 11.5px;
    }

    .agenda-item {
      padding: 12px 10px;
      border-radius: 12px;
    }

    .agenda-time {
      font-size: 11px;
      margin-bottom: 4px;
    }

    .agenda-item h4 {
      font-size: 12.5px;
      margin-bottom: 6px;
    }

    .agenda-badge {
      font-size: 9px;
      padding: 2px 7px;
    }

    .join-card {
      padding: 14px 12px;
      border-radius: 14px;
    }

    .join-card h4 {
      font-size: 14px !important;
      margin-bottom: 4px !important;
    }

    .join-card p {
      font-size: 11px !important;
      margin-bottom: 10px !important;
    }

    .join-button-main {
      padding: 8px 14px;
      font-size: 12px;
      margin-top: 6px;
    }

    .event-filters-card {
      margin-top: 10px;
      padding: 12px 10px;
      border-radius: 14px;
    }

    .filters-header {
      margin-bottom: 8px;
    }

    .filters-header h4 {
      font-size: 12.5px;
    }

    .filter-items-list {
      gap: 8px;
    }

    .filter-item {
      font-size: 11.5px;
      gap: 8px;
    }

    /* Header Action Buttons on Mobile */
    .header-right {
      gap: 5px;
      width: auto;
      justify-content: flex-end;
      align-items: center;
    }

    .primary-btn-3d {
      flex: 0 0 auto !important;
      width: auto !important;
    }

    .primary-btn-3d .button-inner {
      padding: 0 9px !important;
      height: 30px !important;
    }

    .primary-btn-3d .button-inner span {
      font-size: 10.5px !important;
      gap: 3px !important;
    }

    .primary-btn-3d .button-inner span svg {
      width: 11px !important;
      height: 11px !important;
    }

    /* Modal Popup on Mobile */
    .modal-overlay {
      padding: 10px;
    }

    .event-modal {
      width: 100% !important;
      max-width: 95vw !important;
      border-radius: 16px;
      max-height: 88vh;
    }

    .modal-header {
      padding: 12px 16px;
    }

    .modal-body {
      padding: 16px 14px;
    }

    .event-title {
      font-size: 17px;
      margin-bottom: 14px;
    }

    .event-modal .join-card {
      padding: 12px 10px;
      margin-bottom: 12px;
      border-radius: 12px;
    }

    .event-modal .join-button-main {
      padding: 6px 14px;
      font-size: 11.5px;
      margin-top: 8px;
    }

    .detail-row {
      gap: 10px;
      margin-bottom: 12px;
      font-size: 12px;
    }

    .icon-circle {
      width: 32px;
      height: 32px;
      border-radius: 8px;
    }

    .icon-circle svg {
      width: 15px;
      height: 15px;
    }

    .type-badge {
      padding: 4px 10px;
      font-size: 9.5px;
    }

    .close-btn {
      font-size: 20px;
    }

    .form-group {
      margin-bottom: 12px;
    }

    .form-group label {
      font-size: 11.5px;
      margin-bottom: 4px;
    }

    .form-input {
      padding: 8px 12px;
      font-size: 12px;
      border-radius: 8px;
    }

    .primary-action {
      padding: 10px;
      font-size: 13px;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     KYLECRM SELF-CONTAINED LIGHT THEME OVERRIDES FOR CALENDAR
     (Ensures Calendar looks stunning in Light Theme even if isolated)
  ───────────────────────────────────────────────────────────── */
  html[data-theme="light"] .calendar-page,
  [data-theme="light"] .calendar-page {
    background: #f8fafc !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .current-month,
  [data-theme="light"] .current-month {
    color: #0f172a !important;
  }

  html[data-theme="light"] .nav-btns,
  [data-theme="light"] .nav-btns {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
  }

  html[data-theme="light"] .icon-btn,
  [data-theme="light"] .icon-btn {
    color: #475569 !important;
  }

  html[data-theme="light"] .icon-btn svg,
  [data-theme="light"] .icon-btn svg {
    color: #475569 !important;
    stroke: currentColor !important;
  }

  html[data-theme="light"] .icon-btn:hover,
  [data-theme="light"] .icon-btn:hover {
    background: #f1f5f9 !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .icon-btn:hover svg,
  [data-theme="light"] .icon-btn:hover svg {
    color: #0f172a !important;
    stroke: #0f172a !important;
  }

  html[data-theme="light"] .day-label,
  [data-theme="light"] .day-label {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    color: #64748b !important;
  }

  html[data-theme="light"] .calendar-day,
  [data-theme="light"] .calendar-day {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.02) !important;
  }

  html[data-theme="light"] .calendar-day:hover,
  [data-theme="light"] .calendar-day:hover {
    background: #f8fafc !important;
    border-color: #cbd5e1 !important;
  }

  html[data-theme="light"] .calendar-day.empty,
  [data-theme="light"] .calendar-day.empty {
    background: #f1f5f9 !important;
    border-color: #e2e8f0 !important;
    opacity: 0.6 !important;
  }

  html[data-theme="light"] .calendar-day.today,
  [data-theme="light"] .calendar-day.today {
    background: #fdf2f8 !important;
    border-color: #f472b6 !important;
  }

  html[data-theme="light"] .calendar-day.selected,
  [data-theme="light"] .calendar-day.selected {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.25) !important;
  }

  html[data-theme="light"] .day-number,
  [data-theme="light"] .day-number {
    color: #1e293b !important;
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .calendar-day.today .day-number,
  [data-theme="light"] .calendar-day.today .day-number {
    background: #d946ef !important;
    color: #ffffff !important;
    border: none !important;
  }

  /* Event Badges in Light Mode */
  html[data-theme="light"] .event-crm,
  [data-theme="light"] .event-crm {
    background: #fdf2f8 !important;
    color: #c026d3 !important;
    border: 1px solid #fbcfe8 !important;
  }

  html[data-theme="light"] .event-gcal,
  [data-theme="light"] .event-gcal {
    background: #f0f9ff !important;
    color: #0284c7 !important;
    border: 1px solid #bae6fd !important;
  }

  html[data-theme="light"] .more-indicator,
  [data-theme="light"] .more-indicator {
    background: #fdf2f8 !important;
    color: #c026d3 !important;
  }

  /* Calendar Sidebar in Light Mode */
  html[data-theme="light"] .calendar-sidebar,
  [data-theme="light"] .calendar-sidebar {
    background: #f8fafc !important;
    border-left: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .sidebar-section h3,
  [data-theme="light"] .sidebar-section h3 {
    color: #0f172a !important;
  }

  html[data-theme="light"] .agenda-empty-state,
  [data-theme="light"] .agenda-empty-state {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .empty-title,
  [data-theme="light"] .empty-title {
    color: #0f172a !important;
  }

  html[data-theme="light"] .empty-subtitle,
  [data-theme="light"] .empty-subtitle {
    color: #64748b !important;
  }

  html[data-theme="light"] .agenda-item,
  [data-theme="light"] .agenda-item {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04) !important;
  }

  html[data-theme="light"] .agenda-item h4,
  [data-theme="light"] .agenda-item h4 {
    color: #0f172a !important;
  }

  html[data-theme="light"] .agenda-time,
  [data-theme="light"] .agenda-time {
    color: #64748b !important;
  }

  /* Modal in Light Mode */
  html[data-theme="light"] .event-modal,
  [data-theme="light"] .event-modal {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    color: #0f172a !important;
    box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.25) !important;
  }

  html[data-theme="light"] .modal-header,
  [data-theme="light"] .modal-header {
    background: #f8fafc !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .modal-header h3,
  [data-theme="light"] .modal-header h3,
  html[data-theme="light"] .event-title,
  [data-theme="light"] .event-title {
    color: #0f172a !important;
  }

  html[data-theme="light"] .form-group label,
  [data-theme="light"] .form-group label {
    color: #475569 !important;
  }

  html[data-theme="light"] .form-input,
  [data-theme="light"] .form-input {
    background: #ffffff !important;
    border: 1px solid #cbd5e1 !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .form-input:focus,
  [data-theme="light"] .form-input:focus {
    background: #ffffff !important;
    border-color: #d946ef !important;
  }

  html[data-theme="light"] .form-input option,
  [data-theme="light"] .form-input option {
    background: #ffffff !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .close-btn,
  [data-theme="light"] .close-btn {
    color: #64748b !important;
  }

  html[data-theme="light"] .close-btn:hover,
  [data-theme="light"] .close-btn:hover {
    color: #0f172a !important;
  }

  html[data-theme="light"] .detail-row,
  [data-theme="light"] .detail-row {
    color: #334155 !important;
  }

  html[data-theme="light"] .icon-circle,
  [data-theme="light"] .icon-circle {
    background: #f1f5f9 !important;
    color: #d946ef !important;
  }

  /* Vibrant 3D Blue Theme for Sync and New Event buttons in Light Mode (matches LeadListScreen & LeadScreen) */
  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.35) !important;
    box-shadow:
      -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
      0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15) !important;
  }

  html[data-theme="light"] .primary-btn-3d::after,
  [data-theme="light"] .primary-btn-3d::after {
    opacity: 0.15 !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer {
    box-shadow:
      0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
      0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2) !important;
  }

  html[data-theme="light"] .primary-btn-3d:hover .button-outer,
  [data-theme="light"] .primary-btn-3d:hover .button-outer {
    box-shadow:
      0 0 0 0 rgba(30, 58, 138, 0.6),
      0 0 0 0 rgba(30, 58, 138, 0.4),
      0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner {
    height: 30px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 1px 4px rgba(37, 99, 235, 0.3),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
    font-weight: 700 !important;
  }
`;

const CalendarPage = () => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [gcalEvents, setGcalEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [newEventData, setNewEventData] = useState({
    title: '',
    leadId: '',
    category: 'Meeting',
    assignedTo: '',
    date: new Date().toISOString().slice(0, 16),
    description: ''
  });

  useEffect(() => {
    fetchEvents();
    fetchLeads();
    fetchUsers();
  }, [currentDate]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const res = await axios.get(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data.users || (Array.isArray(res.data) ? res.data : []));
    } catch (err) { console.error("Error fetching users:", err); }
  };

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const res = await axios.get(`${API_BASE_URL}/leads`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data.data || res.data.leads || res.data;
      setLeads(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching leads:", err);
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');

      const crmRes = await axios.get(`${API_BASE_URL}/events/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      try {
        const gcalRes = await fetch(`${API_BASE_URL}/gcal/events`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (gcalRes.ok) {
          const data = await gcalRes.json();
          setGcalEvents(data.events || []);
        }
      } catch (e) {
        console.error("GCal fetch error:", e);
      }
      setEvents(crmRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!newEventData.leadId) return alert("Please select a lead");

    try {
      const token = localStorage.getItem('access_token');

      await axios.post(`${API_BASE_URL}/leads/${newEventData.leadId}/events`, {
        summary: newEventData.title,
        description: newEventData.description,
        category: newEventData.category,
        date: newEventData.date,
        assigned_to: newEventData.assignedTo,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      try {
        console.log("=== GCAL SYNC RUNTIME TRACE (CalendarPage) ===");
        console.log("1. Raw newEventData:", newEventData);
        console.log("2. newEventData.date:", newEventData.date);

        const parsed = new Date(newEventData.date);
        console.log("3. Parsed Date object:", parsed);
        console.log("4. parsed.toString():", parsed.toString());

        const isInvalid = Number.isNaN(parsed.getTime());
        console.log("5. Number.isNaN(parsed.getTime()):", isInvalid);

        if (!isInvalid) {
          console.log("6. ISO String:", parsed.toISOString());
        } else {
          console.error("CRITICAL: Date parsing failed in CalendarPage. ISO conversion aborted.");
        }

        const requestbody = {
          summary: newEventData.title,
          description: `CRM ${newEventData.category}: ${newEventData.description || ''}\nLead ID: ${newEventData.leadId}`,
          start_time: !isInvalid ? parsed.toISOString() : newEventData.date,
          end_time: !isInvalid ? new Date(parsed.getTime() + 3600000).toISOString() : newEventData.date,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        };

        console.log("7. Calling Google Calendar API. Request body:", requestbody);

        const gcalRes = await fetch(`${API_BASE_URL}/gcal/events`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestbody)
        });

        console.log("8. Response Status:", gcalRes.status);
        const gcalData = await gcalRes.json();
        console.log("8. Response body:", gcalData);
      } catch (e) {
        console.error("=== GCAL SYNC ERROR & STACK TRACE (CalendarPage) ===");
        console.error("Error Message:", e.message);
        console.error("Full Error Object:", e);
        console.error("Stack Trace:", e.stack);
      }

      setIsCreateModalOpen(false);
      setNewEventData({ title: '', leadId: '', category: 'Meeting', assignedTo: '', date: new Date().toISOString().slice(0, 16), description: '' });
      fetchEvents();
      alert("Event created and synced! Invitations sent.");
    } catch (err) {
      alert("Error creating event: " + (err.response?.data?.detail || err.message));
    }
  };

  const nextMonth = () => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)));
  const prevMonth = () => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)));

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: prevMonthDays - i, month: 'prev', date: new Date(year, month - 1, prevMonthDays - i) });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, month: 'current', date: new Date(year, month, i) });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ day: i, month: 'next', date: new Date(year, month + 1, i) });
    }
    return days;
  };

  const getEventsForDay = (date) => {
    const dayEvents = [];
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const crmDayEvents = [];
    events.forEach(ev => {
      if (ev.date) {
        const evDate = new Date(ev.date);
        if (evDate.toDateString() === targetDate.toDateString()) {
          crmDayEvents.push({ ...ev, type: 'crm' });
        }
      }
    });

    gcalEvents.forEach(ev => {
      const start = ev.start?.dateTime || ev.start?.date;
      if (start) {
        const evDate = new Date(start);
        if (evDate.toDateString() === targetDate.toDateString()) {
          const crmMatch = crmDayEvents.find(crmEv =>
            (crmEv.summary === ev.summary || crmEv.title === ev.summary) &&
            Math.abs(new Date(crmEv.date).getTime() - new Date(start).getTime()) < 60000
          );

          if (crmMatch) {
            if (ev.hangoutLink) crmMatch.hangoutLink = ev.hangoutLink;
            if (ev.htmlLink) crmMatch.htmlLink = ev.htmlLink;
          } else {
            dayEvents.push({ ...ev, type: 'gcal' });
          }
        }
      }
    });

    dayEvents.push(...crmDayEvents);
    return dayEvents;
  };

  const days = getDaysInMonth();
  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const yearNum = currentDate.getFullYear();
  const selectedDayEvents = getEventsForDay(selectedDate);

  return (
    <div className="calendar-page">
      <style>{styles}</style>

      <div className="calendar-main">
        <div className="calendar-header">
          <div className="header-left">
            <h2 className="current-month">{monthName} {yearNum}</h2>
            <div className="nav-btns">
              <button className="icon-btn" onClick={prevMonth}><ChevronLeft className="nav-chevron" /></button>
              <button className="icon-btn" onClick={() => {
                setCurrentDate(new Date());
                setSelectedDate(new Date());
              }}>Today</button>
              <button className="icon-btn" onClick={nextMonth}><ChevronRight className="nav-chevron" /></button>
            </div>
          </div>
          <div className="header-right">
            <button className="primary-btn-3d" onClick={fetchEvents}>
              <div className="button-outer">
                <div className="button-inner">
                  <span><RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Sync</span>
                </div>
              </div>
            </button>
            <button className="primary-btn-3d" onClick={() => setIsCreateModalOpen(true)}>
              <div className="button-outer">
                <div className="button-inner">
                  <span><Plus size={14} /> New Event</span>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="calendar-container">
          <div className="days-header">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="day-label">{day}</div>
            ))}
          </div>
          <div className="calendar-grid">
            {days.map((d, i) => {
              const dayEvents = getEventsForDay(d.date);
              const isSelected = d.date.toDateString() === selectedDate.toDateString();
              const isToday = d.date.toDateString() === new Date().toDateString();

              return (
                <div
                  key={i}
                  className={`calendar-day ${d.month} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                  onClick={() => setSelectedDate(d.date)}
                >
                  <div className="day-number">{d.day}</div>
                  <div className="event-list">
                    {dayEvents.slice(0, 2).map((ev, idx) => (
                      <div key={idx} className={`calendar-event event-${ev.type}`} title={ev.summary || ev.title}>
                        <span className="event-dot"></span>
                        <span className="event-title-text">{ev.summary || ev.title}</span>
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="more-indicator">+{dayEvents.length - 2} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="calendar-sidebar">
        <div className="sidebar-section">
          <h3>Daily Agenda</h3>
          <p style={{ fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
            {selectedDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="agenda-list">
          {selectedDayEvents.length === 0 ? (
            <div className="agenda-empty-state">
              <CalendarIcon size={32} className="empty-calendar-icon" />
              <p className="empty-title">No events scheduled</p>
              <p className="empty-subtitle">Enjoy your free time!</p>
            </div>
          ) : (
            selectedDayEvents.map((ev, idx) => (
              <div key={idx} className="agenda-item" onClick={() => setSelectedEvent(ev)}>
                <span className="agenda-time">
                  {ev.date ? new Date(ev.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'All Day'}
                </span>
                <h4>{ev.summary || ev.title}</h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`agenda-badge badge-${ev.type}`}>{ev.type}</span>
                  {ev.hangoutLink && <Video size={16} style={{ color: '#d946ef' }} />}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-section" style={{ marginTop: 'auto' }}>
          <div className="join-card">
            <h4 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '8px' }}>Quick Sync</h4>
            <p style={{ fontSize: '12px', opacity: 0.9, marginBottom: '16px' }}>Sync your CRM with Google Calendar to keep everyone updated.</p>
            <button className="join-button-main" onClick={fetchEvents} style={{ border: 'none', cursor: 'pointer', width: '100%' }}>
              Refresh Sync
            </button>
          </div>

          <div className="event-filters-card">
            <div className="filters-header">
              <h4>Event Filters</h4>
              <Sparkles size={16} className="filter-sparkle" />
            </div>

            <div className="filter-items-list">
              <div className="filter-item">
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#d946ef', boxShadow: '0 0 6px rgba(217,70,239,0.6)', display: 'inline-block' }}></span>
                CRM Events
              </div>

              <div className="filter-item">
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 6px rgba(56,189,248,0.6)', display: 'inline-block' }}></span>
                Google Calendar
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Event Modal */}
      {isCreateModalOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
          <div className="event-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontFamily: 'Sora', fontWeight: 800, margin: 0 }}>Quick Schedule</h3>
              <button className="close-btn" onClick={() => setIsCreateModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateEvent} className="modal-body">
              <div className="form-group">
                <label>Event Title</label>
                <input
                  type="text" className="form-input" placeholder="Discovery Call..." required
                  value={newEventData.title}
                  onChange={e => setNewEventData({ ...newEventData, title: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Link to Lead</label>
                  <select
                    className="form-input" required
                    value={newEventData.leadId}
                    onChange={e => setNewEventData({ ...newEventData, leadId: e.target.value })}
                  >
                    <option value="">Select Lead</option>
                    {leads.map(l => {
                      const leadName = [l.first_name, l.last_name].filter(Boolean).join(" ") || l.full_name || l.organization_name || l.company || l.email || `Lead #${l.id.slice(0, 8)}`;
                      return <option key={l.id} value={l.id}>{leadName}</option>;
                    })}
                  </select>
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    className="form-input"
                    value={newEventData.category}
                    onChange={e => setNewEventData({ ...newEventData, category: e.target.value })}
                  >
                    <option value="Meeting">Meeting (G-Meet)</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Reminder">Reminder</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Assign To (Email Invite)</label>
                <select
                  className="form-input"
                  value={newEventData.assignedTo}
                  onChange={e => setNewEventData({ ...newEventData, assignedTo: e.target.value })}
                >
                  <option value="">Select User</option>
                  {users.map(u => {
                    const userName = [u.first_name, u.last_name].filter(Boolean).join(" ") || u.email || u.username || `User #${u.id}`;
                    return <option key={u.id} value={u.email}>{userName} ({u.email})</option>;
                  })}
                </select>
              </div>
              <div className="form-group">
                <label>Date & Time</label>
                <input
                  type="datetime-local" className="form-input" required
                  value={newEventData.date}
                  onChange={e => setNewEventData({ ...newEventData, date: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-input" rows="3" placeholder="Notes for the team..."
                  value={newEventData.description}
                  onChange={e => setNewEventData({ ...newEventData, description: e.target.value })}
                ></textarea>
              </div>
              <button type="submit" className="primary-action">Create & Send Invites</button>
            </form>
          </div>
        </div>
      )}

      {/* View Event Detail Modal */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
          <div className="event-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className={`type-badge badge-${selectedEvent.type}`}>{selectedEvent.type}</span>
              <button className="close-btn" onClick={() => setSelectedEvent(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <h2 className="event-title">{selectedEvent.summary || selectedEvent.title}</h2>

              {selectedEvent.hangoutLink && (
                <div className="join-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div className="icon-circle" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
                      <Video size={20} />
                    </div>
                    <div>
                      <p style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 800, margin: 0, opacity: 0.8 }}>Google Meet</p>
                      <p style={{ margin: 0, fontWeight: 700 }}>Online Meeting</p>
                    </div>
                  </div>
                  <a href={selectedEvent.hangoutLink} target="_blank" rel="noreferrer" className="join-button-main">Join Now</a>
                </div>
              )}

              <div className="detail-row">
                <div className="icon-circle"><Clock size={18} /></div>
                <div>
                  <p style={{ margin: 0, fontWeight: 700 }}>{new Date(selectedEvent.date || selectedEvent.start?.dateTime).toLocaleDateString()}</p>
                  <p style={{ margin: 0, fontSize: '12px' }}>{new Date(selectedEvent.date || selectedEvent.start?.dateTime).toLocaleTimeString()}</p>
                </div>
              </div>

              {selectedEvent.description && (
                <div className="detail-row" style={{ alignItems: 'flex-start' }}>
                  <div className="icon-circle"><MessageSquare size={18} /></div>
                  <p style={{ margin: 0, lineHeight: 1.6 }}>{selectedEvent.description}</p>
                </div>
              )}

              {selectedEvent.htmlLink && (
                <a href={selectedEvent.htmlLink} target="_blank" rel="noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6366f1', textDecoration: 'none', fontWeight: 700, fontSize: '14px', marginTop: '24px' }}>
                  <ExternalLink size={16} /> View in Google Calendar
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;



