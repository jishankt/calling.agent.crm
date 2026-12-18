export const MASTER_LIST_CSS = `
  .app-container {
    display: flex;
    height: 100%;
    min-height: 100%;
    background: #0b0e17;
    color: #f8fafc;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }
  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #0b0e17;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
    height: 100%;
    box-sizing: border-box;
  }
  .page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    background: transparent;
    padding: 0;
    min-height: 48px;
  }
  .header-titles { display: flex; flex-direction: column; gap: 2px; }
  .page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    margin: 0;
  }
  .page-subtitle { font-size: 13px; color: #94a3b8; font-weight: 500; }
  .action-group { display: flex; gap: 8px; align-items: center; }
  .view-dropdown {
    height: 32px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 6px;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: #f8fafc;
    cursor: pointer;
    outline: none;
    box-sizing: border-box;
  }
  .icon-btn {
    width: 32px;
    height: 32px;
    background: #151b2b;
    border: 1px solid #263044;
    cursor: pointer;
    color: #94a3b8;
    padding: 0;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-sizing: border-box;
  }
  .icon-btn:hover { background: #1e293b; color: #ffffff; border-color: #3b4d6e; }
  .btn-primary-pill {
    height: 32px;
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: white;
    padding: 0 14px;
    border-radius: 6px;
    border: none;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    box-sizing: border-box;
  }
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.75);
    display: inline-block;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    height: 32px;
    box-sizing: border-box;
    border-radius: inherit;
    padding: 0 14px;
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: #ffffff;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  .filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .filter-group-left { display: flex; gap: 8px; align-items: center; flex: 1; flex-wrap: wrap; }
  .filter-group-right { display: flex; gap: 8px; align-items: center; }
  .filter-input-container { position: relative; display: flex; align-items: center; flex: 1; max-width: 340px; min-width: 220px; }
  .filter-input {
    width: 100%;
    height: 34px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 8px;
    padding: 0 12px;
    font-size: 12.5px;
    color: #f8fafc;
    outline: none;
  }
  .clear-filters-btn {
    position: absolute;
    right: 8px;
    background: transparent;
    border: none;
    color: #94a3b8;
    font-size: 11px;
    cursor: pointer;
  }
  .status-select, .sort-select {
    height: 34px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 8px;
    padding: 0 10px;
    font-size: 12.5px;
    color: #f8fafc;
    outline: none;
  }
  .table-wrapper { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .table-card {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    background: #111625;
    border: 1px solid #1e293b;
    border-radius: 12px;
    overflow: hidden;
  }
  .table-scroll-container { flex: 1; overflow: auto; }
  .data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .data-table thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: #151b2b;
    color: #94a3b8;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding: 10px 14px;
    text-align: left;
    border-bottom: 1px solid #1e293b;
    cursor: pointer;
  }
  .data-table tbody tr { border-bottom: 1px solid #1e293b; cursor: pointer; transition: background 0.15s; }
  .data-table tbody tr:hover { background: rgba(37, 99, 235, 0.06); }
  .data-table tbody tr.selected-row { background: rgba(37, 99, 235, 0.12); }
  .data-table td { padding: 10px 14px; vertical-align: middle; }
  .row-checkbox { width: 15px; height: 15px; cursor: pointer; accent-color: #2563eb; }
  .series-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    min-width: 36px;
    padding: 0 8px;
    border-radius: 5px;
    background: #1e293b;
    color: #93c5fd;
    font-size: 11.5px;
    font-weight: 700;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .terr-name-cell { display: flex; align-items: center; gap: 10px; }
  .terr-avatar {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: rgba(37, 99, 235, 0.15);
    color: #60a5fa;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 800;
    flex-shrink: 0;
  }
  .terr-info-text { display: flex; flex-direction: column; }
  .terr-name { font-weight: 700; color: #f8fafc; }
  .terr-sub { font-size: 11.5px; color: #94a3b8; }
  .group-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    min-width: 116px;
    padding: 0 10px;
    border-radius: 5px;
    font-size: 11.5px;
    font-weight: 600;
    background: rgba(124, 58, 237, 0.18);
    color: #c4b5fd;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .unit-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    min-width: 116px;
    padding: 0 10px;
    border-radius: 5px;
    font-size: 11.5px;
    font-weight: 600;
    background: rgba(148, 163, 184, 0.16);
    color: #cbd5e1;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    min-width: 82px;
    padding: 0 10px;
    border-radius: 5px;
    font-size: 11px;
    font-weight: 700;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .status-active { background: rgba(16, 185, 129, 0.15); color: #34d399; }
  .status-inactive { background: rgba(148, 163, 184, 0.18); color: #94a3b8; }
  .edit-btn, .trash-btn {
    background: transparent;
    border: none;
    color: #94a3b8;
    cursor: pointer;
    padding: 4px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
  }
  .edit-btn:hover { color: #3b82f6; background: rgba(37, 99, 235, 0.1); }
  .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
  .pagination {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    padding: 10px 16px;
    border-top: 1px solid #1e293b;
  }
  .page-btn {
    padding: 4px 10px;
    border-radius: 6px;
    border: 1px solid #263044;
    background: #151b2b;
    color: #cbd5e1;
    font-size: 12px;
    cursor: pointer;
  }
  .page-btn.active { background: #2563eb; border-color: #2563eb; color: #ffffff; font-weight: 700; }
  .page-btn:disabled { opacity: 0.45; cursor: not-allowed; }

  html[data-theme="light"] .app-container, [data-theme="light"] .app-container,
  html[data-theme="light"] .main-content, [data-theme="light"] .main-content {
    background: #f8fafc !important;
    color: #0f172a !important;
  }
  html[data-theme="light"] .page-title, [data-theme="light"] .page-title { color: #0f172a !important; }
  html[data-theme="light"] .view-dropdown, [data-theme="light"] .view-dropdown,
  html[data-theme="light"] .icon-btn, [data-theme="light"] .icon-btn,
  html[data-theme="light"] .filter-input, [data-theme="light"] .filter-input,
  html[data-theme="light"] .status-select, [data-theme="light"] .status-select,
  html[data-theme="light"] .sort-select, [data-theme="light"] .sort-select {
    background: #ffffff !important;
    border: 1px solid #cbd5e1 !important;
    color: #0f172a !important;
  }
  html[data-theme="light"] .table-card, [data-theme="light"] .table-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05) !important;
  }
  html[data-theme="light"] .data-table thead th, [data-theme="light"] .data-table thead th {
    background: #f1f5f9 !important;
    color: #475569 !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .data-table tbody tr, [data-theme="light"] .data-table tbody tr {
    background: #ffffff !important;
    border-bottom: 1px solid #f1f5f9 !important;
  }
  html[data-theme="light"] .data-table tbody tr:hover, [data-theme="light"] .data-table tbody tr:hover {
    background: #f8fafc !important;
  }
  html[data-theme="light"] .data-table td, [data-theme="light"] .data-table td { color: #1e293b !important; }
  html[data-theme="light"] .terr-name, [data-theme="light"] .terr-name { color: #0f172a !important; }
  html[data-theme="light"] .terr-avatar, [data-theme="light"] .terr-avatar {
    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%) !important;
    color: #2563eb !important;
    border: 1px solid #bfdbfe !important;
  }
  html[data-theme="light"] .series-badge, [data-theme="light"] .series-badge {
    background: #f1f5f9 !important;
    color: #0369a1 !important;
    border: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .group-badge, [data-theme="light"] .group-badge {
    background: #f5f3ff !important;
    color: #7c3aed !important;
    border: 1px solid #ddd6fe !important;
  }
  html[data-theme="light"] .unit-badge, [data-theme="light"] .unit-badge {
    background: #f1f5f9 !important;
    color: #475569 !important;
    border: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .status-active, [data-theme="light"] .status-active {
    background: #ecfdf5 !important;
    color: #047857 !important;
  }
  html[data-theme="light"] .status-inactive, [data-theme="light"] .status-inactive {
    background: #f1f5f9 !important;
    color: #64748b !important;
  }
  html[data-theme="light"] .pagination, [data-theme="light"] .pagination { border-top-color: #e2e8f0 !important; }
  html[data-theme="light"] .page-btn, [data-theme="light"] .page-btn {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    color: #334155 !important;
  }
  html[data-theme="light"] .page-btn.active, [data-theme="light"] .page-btn.active {
    background: #2563eb !important;
    border-color: #2563eb !important;
    color: #ffffff !important;
  }
`;

export const MASTER_FORM_DETAIL_CSS = `
  .wh-modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 99999;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--clp-bg, #0b0e17);
  }
  .terr-detail-page, .wh-modal-overlay .clp-page {
    width: 100%;
    height: 100vh;
    max-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--lp-bg-main, var(--clp-bg, #f8fafc));
    color: var(--lp-text-primary, #0f172a);
    font-family: 'Inter', sans-serif;
    overflow: hidden;
  }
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
  .uiverse-back-btn .back-arrow-icon { width: 13px; height: 13px; fill: #ffffff; flex-shrink: 0; }
  .uiverse-back-btn .btn-label {
    font-size: 11.5px;
    font-weight: 600;
    color: #0f172a;
    position: relative;
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 100em;
    background-color: rgba(0, 0, 0, 0.75);
    display: inline-block;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 7px 16px;
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: #ffffff;
    font-size: 12.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .terr-cancel-btn {
    height: 32px;
    padding: 0 14px;
    border-radius: 8px;
    background: #dc2626 !important;
    color: #ffffff !important;
    border: 1px solid #b91c1c !important;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
  }
  .wh-alert-error, .clp-alert-box.clp-alert-error {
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
  .wh-alert-success, .clp-alert-box.clp-alert-success {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 8px;
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #047857;
    font-size: 12.5px;
    font-weight: 500;
    margin-bottom: 14px;
  }
  .terr-hint-subtle {
    font-size: 11.5px;
    color: #64748b;
    margin-top: 4px;
    display: block;
  }
  [data-theme="dark"] .terr-detail-page, html[data-theme="dark"] .terr-detail-page {
    background: #0B1118;
    color: #F1F5F9;
  }
  .terr-stages-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .terr-stages-table th {
    text-align: left;
    padding: 8px 12px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--lp-text-muted, #64748b);
    border-bottom: 1px solid var(--lp-border, #e2e8f0);
  }
  .terr-stages-table td {
    padding: 8px 12px;
    font-size: 13px;
    color: var(--lp-text-primary, #0f172a);
    border-bottom: 1px solid var(--lp-border-subtle, #f1f5f9);
    vertical-align: middle;
  }
  .terr-empty-state {
    text-align: center;
    padding: 20px 12px !important;
    font-size: 12.5px !important;
    color: var(--lp-text-muted, #64748b) !important;
  }
  .terr-btn-remove {
    background: transparent;
    border: none;
    color: #94a3b8;
    cursor: pointer;
    padding: 4px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .terr-btn-remove:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .terr-add-btn {
    margin-top: 10px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    color: #2563eb;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    align-self: flex-start;
  }
  .terr-add-btn:hover {
    background: #eff6ff;
    border-color: #2563eb;
  }
  [data-theme="dark"] .terr-add-btn, html[data-theme="dark"] .terr-add-btn {
    background: #1B2634;
    border-color: #293646;
    color: #60a5fa;
  }
  [data-theme="dark"] .terr-add-btn:hover, html[data-theme="dark"] .terr-add-btn:hover {
    background: #202C39;
    border-color: #60a5fa;
  }
  .terr-dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: 4px;
    border-radius: 8px;
    background: var(--lp-bg-card, #ffffff);
    border: 1px solid var(--lp-border, #e2e8f0);
    max-height: 220px;
    overflow-y: auto;
    z-index: 60;
    box-shadow: 0 10px 25px rgba(15, 23, 42, 0.14);
  }
  .terr-dropdown-item {
    padding: 9px 14px;
    font-size: 13px;
    font-weight: 500;
    color: var(--lp-text-primary, #0f172a);
    border-bottom: 1px solid var(--lp-border-subtle, #f1f5f9);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .terr-dropdown-item:hover:not(.disabled) {
    background: #f8fafc;
    color: #2563eb;
  }
  .terr-dropdown-item.disabled {
    opacity: 0.55;
    cursor: default;
    background: #f8fafc;
  }
  [data-theme="dark"] .terr-dropdown-menu, html[data-theme="dark"] .terr-dropdown-menu {
    background: #151D27;
    border-color: #293646;
  }
  [data-theme="dark"] .terr-dropdown-item, html[data-theme="dark"] .terr-dropdown-item {
    color: #F1F5F9;
    border-bottom-color: #202C39;
  }
  [data-theme="dark"] .terr-dropdown-item:hover:not(.disabled), html[data-theme="dark"] .terr-dropdown-item:hover:not(.disabled) {
    background: #1B2634;
    color: #60a5fa;
  }
  [data-theme="dark"] .terr-stages-table td, html[data-theme="dark"] .terr-stages-table td {
    color: #F1F5F9;
    border-bottom-color: #202C39;
  }
`;
