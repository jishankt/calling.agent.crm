import { useState, useEffect } from "react";
import CreateLeadModal from "./CreateLeadModal";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import Sidebar from "../Sidebar";
import CustomizeFormModal from "../CustomizeFormModal";
import { usePermissions, canViewLead } from "../../hooks/usePermissions";

const css = `
  /* Modern Design System - Frappe Inspired */
:root {
    --primary: #099268;
    --primary-dark: #087f5b;
    --primary-light: #ebfbee;
    --secondary: #6c757d;
    --success: #34a853;
    --warning: #fbbc04;
    --danger: #ea4335;
    --info: #099268;
    
    --gray-50: #f8f9fa;
    --gray-100: #f1f3f5;
    --gray-200: #e9ecef;
    --gray-300: #dee2e6;
    --gray-400: #ced4da;
    --gray-500: #adb5bd;
    --gray-600: #6c757d;
    --gray-700: #495057;
    --gray-800: #343a40;
    --gray-900: #212529;
    
    --border-radius: 8px;
    --border-radius-sm: 4px;
    --spacing-xs: 4px;
    --spacing-sm: 8px;
    --spacing-md: 16px;
    --spacing-lg: 24px;
    --spacing-xl: 32px;
    
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
    --shadow-md: 0 4px 6px rgba(0,0,0,0.07);
    --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
    
    --font-sans: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
    
    /* Increased font size variables */
    --font-size-xs: 12px;
    --font-size-sm: 14px;
    --font-size-base: 15px;
    --font-size-md: 16px;
    --font-size-lg: 18px;
    --font-size-xl: 22px;
    --font-size-2xl: 26px;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: var(--font-sans);
    font-size: var(--font-size-base);
    line-height: 1.5;
    color: var(--gray-800);
    background: var(--gray-50);
  }

  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    overflow: hidden;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .top-bar {
    background: white;
    border-bottom: 1px solid var(--gray-200);
    padding: 16px var(--spacing-xl);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .page-title {
    font-size: var(--font-size-xl);
    font-weight: 600;
    color: var(--gray-900);
  }

  .top-bar-actions {
    display: flex;
    gap: var(--spacing-sm);
    align-items: center;
  }

  .btn {
    padding: 8px 18px;
    border-radius: var(--border-radius-sm);
    font-size: var(--font-size-sm);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    font-family: var(--font-sans);
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .btn-primary {
    background: var(--primary);
    color: white;
  }

  .btn-primary:hover {
    background: var(--primary-dark);
  }

  .btn-secondary {
    background: white;
    border: 1px solid var(--gray-300);
    color: var(--gray-700);
  }

  .btn-secondary:hover {
    background: var(--gray-50);
    border-color: var(--gray-400);
  }

  .filter-bar {
    background: white;
    border-bottom: 1px solid var(--gray-200);
    padding: 16px var(--spacing-xl);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
    flex-shrink: 0;
  }
  
  .filter-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--spacing-md);
  }
  
  .filter-inputs {
    display: flex;
    gap: var(--spacing-md);
    flex-wrap: wrap;
    align-items: center;
  }
  
  .filter-input-field {
    padding: 10px 14px;
    border: 1px solid var(--gray-300);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    width: 150px;
    background: white;
  }
  
  .filter-input-field:focus {
    outline: none;
    border-color: var(--primary);
  }
  
  .status-select {
    padding: 10px 14px;
    border: 1px solid var(--gray-300);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    background: white;
    cursor: pointer;
  }
  
  .active-filter {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    background: var(--primary-light);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    color: var(--primary);
    cursor: pointer;
  }
  
  .active-filter:hover {
    background: var(--primary);
    color: white;
  }
  
  .sort-button {
    padding: 10px 18px;
    border: 1px solid var(--gray-300);
    border-radius: 24px;
    background: white;
    font-size: var(--font-size-sm);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  
  /* Table Styles */
  .table-container {
    flex: 1;
    overflow: auto;
    padding: var(--spacing-lg) var(--spacing-xl);
  }
  
  .data-table {
    width: 100%;
    background: white;
    border-radius: var(--border-radius);
    border: 1px solid var(--gray-200);
    border-collapse: collapse;
  }
  
  .data-table th {
    text-align: left;
    padding: 16px 16px;
    font-size: var(--font-size-xs);
    font-weight: 600;
    color: var(--gray-600);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid var(--gray-200);
    background: var(--gray-50);
    cursor: pointer;
    user-select: none;
  }
  
  .data-table td {
    padding: 16px 16px;
    border-bottom: 1px solid var(--gray-200);
    font-size: var(--font-size-sm);
  }
  
  .data-table td:first-child {
    font-weight: 500;
  }
  
  .data-table tr:hover {
    background: var(--gray-50);
  }
  
  .checkbox-cell {
    width: 40px;
    text-align: center;
  }
  
  .checkbox-cell input {
    width: 16px;
    height: 16px;
    cursor: pointer;
  }
  
  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 6px 14px;
    border-radius: 24px;
    font-size: var(--font-size-xs);
    font-weight: 500;
  }
  
  /* New Status Badge Colors */
  .status-lead {
    background: #e3f2fd;
    color: #1565c0;
  }
  
  .status-open {
    background: #fff3e0;
    color: #e65100;
  }
  
  .status-replied {
    background: #e8f5e9;
    color: #2e7d32;
  }
  
  .status-opportunity {
    background: #e8f0fe;
    color: #1967d2;
  }
  
  .status-quotation {
    background: #f3e5f5;
    color: #6a1b9a;
  }
  
  .status-lost {
    background: #fce8e6;
    color: #c5221f;
  }
  
  .status-interested {
    background: #fff9c4;
    color: #f57f17;
  }
  
  .status-converted {
    background: #e8f5e9;
    color: #1b5e20;
  }
  
  .status-do-not-contact {
    background: #efebe9;
    color: #5d4037;
  }
  
  .table-meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .time-elapsed {
    font-size: var(--font-size-xs);
    color: var(--gray-500);
  }
  
  .comment-count {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--font-size-xs);
    color: var(--gray-600);
  }
  
  .favorite-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--gray-400);
    padding: 4px;
    display: inline-flex;
    align-items: center;
  }
  
  .favorite-btn:hover {
    color: #ea4335;
  }
  
  .favorite-btn.active {
    color: #ea4335;
  }
  
  .delete-btn-small {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    color: #dc3545;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  
  .delete-btn-small:hover {
    background: #fce8e6;
    color: #c5221f;
  }
  
  .view-dropdown {
    padding: 8px 18px;
    border: 1px solid var(--gray-300);
    border-radius: var(--border-radius-sm);
    background: white;
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  
  .action-icons {
    display: flex;
    gap: var(--spacing-sm);
    align-items: center;
  }
  
  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 8px;
    border-radius: var(--border-radius-sm);
    display: inline-flex;
    align-items: center;
    color: var(--gray-600);
  }
  
  .icon-btn svg {
    width: 20px;
    height: 20px;
  }
  
  .icon-btn:hover {
    background: var(--gray-100);
    color: var(--primary);
  }
  
  .bulk-actions-bar {
    background: var(--primary-light);
    padding: 12px var(--spacing-xl);
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--gray-200);
  }
  
  .selected-count {
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--primary);
  }
  
  .bulk-action-buttons {
    display: flex;
    gap: var(--spacing-md);
  }
  
  /* Card View Styles */
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-y: auto;
  }
  
  .lead-card {
    background: white;
    border: 1px solid var(--gray-200);
    border-radius: var(--border-radius);
    padding: var(--spacing-lg);
    transition: all 0.2s;
    cursor: pointer;
  }
  
  .lead-card:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }
  
  .card-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: var(--spacing-md);
  }
  
  .card-avatar {
    width: 52px;
    height: 52px;
    background: var(--primary-light);
    color: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: var(--font-size-lg);
  }
  
  .card-title h3 {
    font-size: var(--font-size-md);
    font-weight: 600;
    margin-bottom: 6px;
    color: var(--gray-900);
  }
  
  .card-title p {
    font-size: var(--font-size-sm);
    color: var(--gray-600);
  }
  
  .card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-md);
  }
  
  .detail-item {
    font-size: var(--font-size-sm);
  }
  
  .detail-label {
    color: var(--gray-500);
    margin-bottom: 6px;
    font-size: var(--font-size-xs);
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
  
  .detail-value {
    font-weight: 500;
    color: var(--gray-800);
    font-size: var(--font-size-sm);
  }
  
  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: var(--spacing-md);
    border-top: 1px solid var(--gray-200);
  }
  
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  
  .tag {
    padding: 4px 10px;
    background: var(--gray-100);
    border-radius: 6px;
    font-size: var(--font-size-xs);
    color: var(--gray-600);
  }
  
  /* Kanban View Styles */
  .kanban-board {
    display: flex;
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-x: auto;
    flex: 1;
    align-items: flex-start;
  }
  
  .kanban-column {
    min-width: 320px;
    background: var(--gray-100);
    border-radius: var(--border-radius);
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  
  .column-header {
    padding: var(--spacing-md);
    background: white;
    border-radius: var(--border-radius) var(--border-radius) 0 0;
    border-bottom: 1px solid var(--gray-200);
    font-weight: 600;
    font-size: var(--font-size-sm);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .column-count {
    background: var(--gray-200);
    padding: 4px 10px;
    border-radius: 20px;
    font-size: var(--font-size-xs);
    font-weight: 500;
  }
  
  .column-cards {
    flex: 1;
    padding: var(--spacing-md);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    overflow-y: auto;
    min-height: 200px;
  }
  
  .kanban-card {
    background: white;
    border-radius: var(--border-radius-sm);
    padding: var(--spacing-md);
    border: 1px solid var(--gray-200);
    transition: all 0.2s;
  }
  
  .kanban-card:hover {
    box-shadow: var(--shadow-sm);
    border-color: var(--gray-300);
  }
  
  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  
  .kanban-card-content {
    flex: 1;
    cursor: pointer;
  }
  
  .kanban-card-title {
    font-weight: 600;
    font-size: var(--font-size-sm);
    margin-bottom: 6px;
  }
  
  .kanban-card-company {
    font-size: var(--font-size-xs);
    color: var(--gray-600);
    margin-bottom: 10px;
  }
  
  .kanban-card-value {
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--gray-800);
  }
  
  /* Loading and Error States */
  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
  }
  
  .spinner {
    border: 3px solid var(--gray-200);
    border-top: 3px solid var(--primary);
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .error-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
  }
  
  .error-message {
    background: #fce8e6;
    color: #c5221f;
    padding: var(--spacing-lg);
    border-radius: var(--border-radius);
    text-align: center;
    font-size: var(--font-size-sm);
  }
  
  .retry-btn {
    margin-top: var(--spacing-md);
    padding: 10px 20px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: var(--border-radius-sm);
    cursor: pointer;
    font-size: var(--font-size-sm);
  }
  
  /* Pagination */
  .pagination {
    display: flex;
    justify-content: flex-end;
    gap: var(--spacing-sm);
    padding: var(--spacing-md) var(--spacing-xl);
    background: white;
    border-top: 1px solid var(--gray-200);
    flex-shrink: 0;
  }
  
  .page-btn {
    padding: 8px 14px;
    border: 1px solid var(--gray-300);
    background: white;
    border-radius: var(--border-radius-sm);
    cursor: pointer;
    font-size: var(--font-size-sm);
    transition: all 0.2s;
  }
  
  .page-btn:hover {
    background: var(--gray-50);
  }
  
  .page-btn.active {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
  }
  
  .page-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  @media (max-width: 768px) {
    .filter-bar {
      padding: var(--spacing-md);
    }
    
    .filter-inputs {
      flex-direction: column;
      align-items: stretch;
    }
    
    .filter-input-field {
      width: 100%;
    }
    
    .card-grid {
      grid-template-columns: 1fr;
      padding: var(--spacing-md);
    }
    
    .kanban-column {
      min-width: 280px;
    }
    
    .table-container {
      padding: var(--spacing-md);
    }
    
    .page-title {
      font-size: var(--font-size-lg);
    }
  }

  .top-bar-actions {
    display: flex;
    gap: var(--spacing-sm);
    align-items: center;
  }

  .btn {
    padding: 8px 16px;
    border-radius: var(--border-radius-sm);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    font-family: var(--font-sans);
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .btn-primary {
    background: var(--primary);
    color: white;
  }

  .btn-primary:hover {
    background: var(--primary-dark);
  }

  .btn-secondary {
    background: white;
    border: 1px solid var(--gray-300);
    color: var(--gray-700);
  }

  .btn-secondary:hover {
    background: var(--gray-50);
    border-color: var(--gray-400);
  }

  .filter-bar {
    background: white;
    border-bottom: 1px solid var(--gray-200);
    padding: 16px var(--spacing-xl);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
    flex-shrink: 0;
  }
  
  .filter-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--spacing-md);
  }
  
  .filter-inputs {
    display: flex;
    gap: var(--spacing-md);
    flex-wrap: wrap;
    align-items: center;
  }
  
  .filter-input-field {
    padding: 8px 12px;
    border: 1px solid var(--gray-300);
    border-radius: 20px;
    font-size: 13px;
    width: 140px;
    background: white;
  }
  
  .filter-input-field:focus {
    outline: none;
    border-color: var(--primary);
  }
  
  .status-select {
    padding: 8px 12px;
    border: 1px solid var(--gray-300);
    border-radius: 20px;
    font-size: 13px;
    background: white;
    cursor: pointer;
  }
  
  .active-filter {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    background: var(--primary-light);
    border-radius: 20px;
    font-size: 12px;
    color: var(--primary);
    cursor: pointer;
  }
  
  .active-filter:hover {
    background: var(--primary);
    color: white;
  }
  
  .sort-button {
    padding: 8px 16px;
    border: 1px solid var(--gray-300);
    border-radius: 20px;
    background: white;
    font-size: 13px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  
  /* Table Styles */
  .table-container {
    flex: 1;
    overflow: auto;
    padding: var(--spacing-lg) var(--spacing-xl);
  }
  
  .data-table {
    width: 100%;
    background: white;
    border-radius: var(--border-radius);
    border: 1px solid var(--gray-200);
    border-collapse: collapse;
  }
  
  .data-table th {
    text-align: left;
    padding: 14px 16px;
    font-size: 12px;
    font-weight: 600;
    color: var(--gray-600);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid var(--gray-200);
    background: var(--gray-50);
    cursor: pointer;
    user-select: none;
  }
  
  .data-table td {
    padding: 14px 16px;
    border-bottom: 1px solid var(--gray-200);
    font-size: 13px;
  }
  
  .data-table tr:hover {
    background: var(--gray-50);
  }
  
  .checkbox-cell {
    width: 40px;
    text-align: center;
  }
  
  .checkbox-cell input {
    width: 16px;
    height: 16px;
    cursor: pointer;
  }
  
  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
  }
  
  /* New Status Badge Colors */
  .status-lead {
    background: #e3f2fd;
    color: #1565c0;
  }
  
  .status-open {
    background: #fff3e0;
    color: #e65100;
  }
  
  .status-replied {
    background: #e8f5e9;
    color: #2e7d32;
  }
  
  .status-opportunity {
    background: #e8f0fe;
    color: #1967d2;
  }
  
  .status-quotation {
    background: #f3e5f5;
    color: #6a1b9a;
  }
  
  .status-lost {
    background: #fce8e6;
    color: #c5221f;
  }
  
  .status-interested {
    background: #fff9c4;
    color: #f57f17;
  }
  
  .status-converted {
    background: #e8f5e9;
    color: #1b5e20;
  }
  
  .status-do-not-contact {
    background: #efebe9;
    color: #5d4037;
  }
  
  .table-meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .time-elapsed {
    font-size: 12px;
    color: var(--gray-500);
  }
  
  .comment-count {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: var(--gray-600);
  }
  
  .favorite-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--gray-400);
    padding: 4px;
    display: inline-flex;
    align-items: center;
  }
  
  .favorite-btn:hover {
    color: #ea4335;
  }
  
  .favorite-btn.active {
    color: #ea4335;
  }
  
  .delete-btn-small {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    color: #dc3545;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  
  .delete-btn-small:hover {
    background: #fce8e6;
    color: #c5221f;
  }
  
  .view-dropdown {
    padding: 8px 16px;
    border: 1px solid var(--gray-300);
    border-radius: var(--border-radius-sm);
    background: white;
    font-size: 13px;
    cursor: pointer;
  }
  
  .action-icons {
    display: flex;
    gap: var(--spacing-sm);
    align-items: center;
  }
  
  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 8px;
    border-radius: var(--border-radius-sm);
    display: inline-flex;
    align-items: center;
    color: var(--gray-600);
  }
  
  .icon-btn:hover {
    background: var(--gray-100);
    color: var(--primary);
  }
  
  .bulk-actions-bar {
    background: var(--primary-light);
    padding: 12px var(--spacing-xl);
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--gray-200);
  }
  
  .selected-count {
    font-size: 13px;
    font-weight: 500;
    color: var(--primary);
  }
  
  .bulk-action-buttons {
    display: flex;
    gap: var(--spacing-md);
  }
  
  /* Card View Styles */
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-y: auto;
  }
  
  .lead-card {
    background: white;
    border: 1px solid var(--gray-200);
    border-radius: var(--border-radius);
    padding: var(--spacing-lg);
    transition: all 0.2s;
    cursor: pointer;
  }
  
  .lead-card:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }
  
  .card-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: var(--spacing-md);
  }
  
  .card-avatar {
    width: 48px;
    height: 48px;
    background: var(--primary-light);
    color: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 16px;
  }
  
  .card-title h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 4px;
    color: var(--gray-900);
  }
  
  .card-title p {
    font-size: 12px;
    color: var(--gray-600);
  }
  
  .card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-md);
  }
  
  .detail-item {
    font-size: 12px;
  }
  
  .detail-label {
    color: var(--gray-500);
    margin-bottom: 4px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
  
  .detail-value {
    font-weight: 500;
    color: var(--gray-800);
    font-size: 13px;
  }
  
  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: var(--spacing-md);
    border-top: 1px solid var(--gray-200);
  }
  
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  
  .tag {
    padding: 2px 8px;
    background: var(--gray-100);
    border-radius: 4px;
    font-size: 10px;
    color: var(--gray-600);
  }
  
  /* Kanban View Styles */
  .kanban-board {
    display: flex;
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-x: auto;
    flex: 1;
    align-items: flex-start;
  }
  
  .kanban-column {
    min-width: 320px;
    background: var(--gray-100);
    border-radius: var(--border-radius);
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  
  .column-header {
    padding: var(--spacing-md);
    background: white;
    border-radius: var(--border-radius) var(--border-radius) 0 0;
    border-bottom: 1px solid var(--gray-200);
    font-weight: 600;
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .column-count {
    background: var(--gray-200);
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
  }
  
  .column-cards {
    flex: 1;
    padding: var(--spacing-md);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    overflow-y: auto;
    min-height: 200px;
  }
  
  .kanban-card {
    background: white;
    border-radius: var(--border-radius-sm);
    padding: var(--spacing-md);
    border: 1px solid var(--gray-200);
    transition: all 0.2s;
  }
  
  .kanban-card:hover {
    box-shadow: var(--shadow-sm);
    border-color: var(--gray-300);
  }
  
  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  
  .kanban-card-content {
    flex: 1;
    cursor: pointer;
  }
  
  .kanban-card-title {
    font-weight: 600;
    font-size: 14px;
    margin-bottom: 4px;
  }
  
  .kanban-card-company {
    font-size: 12px;
    color: var(--gray-600);
    margin-bottom: 8px;
  }
  
  .kanban-card-value {
    font-size: 13px;
    font-weight: 500;
    color: var(--gray-800);
  }
  
  /* Loading and Error States */
  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
  }
  
  .spinner {
    border: 3px solid var(--gray-200);
    border-top: 3px solid var(--primary);
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .error-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
  }
  
  .error-message {
    background: #fce8e6;
    color: #c5221f;
    padding: var(--spacing-lg);
    border-radius: var(--border-radius);
    text-align: center;
  }
  
  .retry-btn {
    margin-top: var(--spacing-md);
    padding: 8px 16px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: var(--border-radius-sm);
    cursor: pointer;
  }
  
  /* Pagination */
  .pagination {
    display: flex;
    justify-content: flex-end;
    gap: var(--spacing-sm);
    padding: var(--spacing-md) var(--spacing-xl);
    background: white;
    border-top: 1px solid var(--gray-200);
    flex-shrink: 0;
  }
  
  .page-btn {
    padding: 6px 12px;
    border: 1px solid var(--gray-300);
    background: white;
    border-radius: var(--border-radius-sm);
    cursor: pointer;
    font-size: 13px;
    transition: all 0.2s;
  }
  
  .page-btn:hover {
    background: var(--gray-50);
  }
  
  .page-btn.active {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
  }
  
  .page-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  @media (max-width: 768px) {
    .filter-bar {
      padding: var(--spacing-md);
    }
    
    .filter-inputs {
      flex-direction: column;
      align-items: stretch;
    }
    
    .filter-input-field {
      width: 100%;
    }
    
    .card-grid {
      grid-template-columns: 1fr;
      padding: var(--spacing-md);
    }
    
    .kanban-column {
      min-width: 280px;
    }
    
    .table-container {
      padding: var(--spacing-md);
    }
  }
`;

const mapLead = (raw) => {
  const firstInitial = raw.first_name?.[0] || '';
  const lastInitial = raw.last_name?.[0] || '';
  const initials = (firstInitial + lastInitial).toUpperCase() || '?';

  const dealValue = raw.deal_value != null
    ? `₹${Number(raw.deal_value).toLocaleString('en-IN')}`
    : 'N/A';

  const tags = raw.tags
    ? raw.tags.split(',').map(t => t.trim()).filter(Boolean)
    : [];

  const location = [raw.city, raw.state].filter(Boolean).join(', ') || 'N/A';

  // Valid statuses for the sales funnel
  const validStatuses = ['Lead', 'Open', 'Replied', 'Opportunity', 'Quotation', 'Lost Quotation', 'Interested', 'Converted', 'Do Not Contact'];
  const status = raw.status && validStatuses.includes(raw.status) ? raw.status : 'Lead';

  return {
    ...raw,
    name: raw.full_name || `${raw.first_name || ''} ${raw.last_name || ''}`.trim() || 'Unknown',
    initials,
    score: raw.lead_score ?? 0,
    dealValue,
    expectedClose: raw.expected_close || null,
    assignedTo: raw.assigned_to_name || (typeof raw.assigned_to === 'string' ? raw.assigned_to : '') || 'Unassigned',
    createdAt: raw.created_at || null,
    lastActivity: raw.updated_at || raw.created_at || null,
    phone: raw.phone1 || raw.phone || '',
    location,
    tags,
    status: status,
    timeElapsed: calculateTimeElapsed(raw.created_at),
    commentCount: raw.comment_count || Math.floor(Math.random() * 10),
    isFavorite: raw.is_favorite || false,
    title: raw.job_title || '',
  };
};

const calculateTimeElapsed = (createdAt) => {
  if (!createdAt) return 'N/A';
  const created = new Date(createdAt);
  const now = new Date();
  const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d`;
};

export default function LeadListScreen({ onLeadCreated, currentModule }) {
  const permissions = usePermissions();
  const [leads, setLeads] = useState([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(() => {
    let isReload = false;
    try {
      if (window.performance) {
        const navEntries = window.performance.getEntriesByType("navigation");
        if (navEntries.length > 0) {
          isReload = navEntries[0].type === "reload";
        } else if (window.performance.navigation) {
          isReload = window.performance.navigation.type === 1;
        }
      }
    } catch (e) {
      console.error("Error checking performance navigation:", e);
    }

    const leadModalOpen = sessionStorage.getItem('leadModalOpen') === 'true';
    const navigatingFromLeadModal = sessionStorage.getItem('navigatingFromLeadModal') === 'true';

    return (leadModalOpen && navigatingFromLeadModal) || (leadModalOpen && isReload);
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [filters, setFilters] = useState({
    id: '',
    jobTitle: '',
    territory: '',
    organization: '',
  });
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);


  const itemsPerPage = 10;
  const navigate = useNavigate();




  const handleLeadClick = (lead) => {
    if (lead.company_schema) {
      navigate(`/lead/${lead.id}?schema=${lead.company_schema}`);
    } else {
      navigate(`/lead/${lead.id}`);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedLeads(paginatedLeads.map(lead => lead.id));
      setShowBulkActions(true);
    } else {
      setSelectedLeads([]);
      setShowBulkActions(false);
    }
  };

  const handleSelectLead = (leadId, e) => {
    e.stopPropagation();
    setSelectedLeads(prev => {
      const newSelection = prev.includes(leadId)
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId];
      setShowBulkActions(newSelection.length > 0);
      return newSelection;
    });
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Delete ${selectedLeads.length} leads?`)) {
      setDeleteLoading(true);
      try {
        const token = localStorage.getItem('access_token');  // ← GET TOKEN
        for (const leadId of selectedLeads) {
          await fetch(`${API_BASE_URL}/leads/${leadId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`  // ← ADD THIS
            }
          });
        }
        setLeads(prev => prev.filter(lead => !selectedLeads.includes(lead.id)));
        setSelectedLeads([]);
        setShowBulkActions(false);
        setSuccessMessage(`${selectedLeads.length} leads deleted successfully`);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } catch (err) {
        console.error('Error bulk deleting leads:', err);
        setError(err.message);
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  const handleToggleFavorite = (leadId, e) => {
    e.stopPropagation();
    setLeads(prev => prev.map(lead =>
      lead.id === leadId ? { ...lead, isFavorite: !lead.isFavorite } : lead
    ));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setIsFilterActive(Object.values({ ...filters, [name]: value }).some(v => v !== ''));
  };

  const clearFilters = () => {
    setFilters({ id: '', jobTitle: '', territory: '', organization: '' });
    setStatusFilter('all');
    setSearchTerm('');
    setIsFilterActive(false);
  };

  const handleDeleteLead = async (leadId, event) => {
    if (event) event.stopPropagation();

    const leadToDelete = leads.find(l => l.id === leadId);
    if (!leadToDelete) return;

    if (window.confirm('Are you sure you want to delete this lead?')) {
      setDeleteLoading(true);
      try {
        const token = localStorage.getItem('access_token');
        const isSuperAdmin = permissions.role === 'super_admin';

        let url = `${API_BASE_URL}/leads/${leadId}`;
        if (isSuperAdmin && leadToDelete.company_schema) {
          url = `${API_BASE_URL}/admin/master/leads/${leadId}?company_schema=${leadToDelete.company_schema}`;
        }

        const response = await fetch(url, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }  // ← FIXED HERE
        });

        if (!response.ok) throw new Error("Failed to delete");

        setLeads(prev => prev.filter(l => l.id !== leadId));
        setSuccessMessage('Lead deleted successfully');
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } catch (err) {
        console.error('Delete error:', err);
        setError(err.message);
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  const fetchLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');

      if (!token) {
        console.error("Token is missing! User might need to login again.");
        return;
      }

      let adminCheck = false;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        adminCheck = payload.role === 'super_admin';
        setIsSuperAdmin(adminCheck);
      } catch (e) {
        console.error("Error decoding token", e);
      }

      const endpoint = adminCheck
        ? `${API_BASE_URL}/admin/all-leads`
        : `${API_BASE_URL}/leads`;

      const response = await fetch(endpoint, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('access_token');
        window.location.href = '/login';
        return;
      }
      if (response.status === 403) throw new Error('403');
      if (!response.ok) throw new Error(`Failed to fetch leads: ${response.status}`);

      const data = await response.json();
      const raw = data.data || data;
      setLeads(Array.isArray(raw) ? raw.map(mapLead) : [mapLead(raw)]);

    } catch (err) {
      console.error('Error fetching leads:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLead = async (newLead) => {
    try {
      const formattedLead = mapLead(newLead);
      setLeads(prevLeads => [formattedLead, ...prevLeads]);
      sessionStorage.removeItem('leadModalOpen');
      setIsCreateModalOpen(false);
      setSuccessMessage('Lead created successfully');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error('Error adding lead:', err);
      setError(err.message);
    }
  };

  useEffect(() => {
    sessionStorage.removeItem('navigatingFromModal');
    sessionStorage.removeItem('leadModalOpen');
    fetchLeads();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.action-icons')) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);



  const filteredLeads = leads.filter(lead => {
    const canView = canViewLead(permissions, lead.lead_owner, permissions.email);
    if (!canView) return false;  // User can't see this lead

    // THEN apply regular filters
    const matchesSearch = searchTerm === '' ||
      lead.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesId = filters.id === '' || lead.id?.toString().includes(filters.id);
    const matchesJobTitle = filters.jobTitle === '' || lead.title?.toLowerCase().includes(filters.jobTitle.toLowerCase());
    const matchesTerritory = filters.territory === '' || (lead.territory || '').toLowerCase().includes(filters.territory.toLowerCase());
    const matchesOrganization = filters.organization === '' || lead.company?.toLowerCase().includes(filters.organization.toLowerCase());

    return matchesSearch && matchesStatus && matchesId && matchesJobTitle && matchesTerritory && matchesOrganization;
  });

  const sortedLeads = [...filteredLeads].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (sortField === 'dealValue') {
      aVal = parseInt(String(aVal).replace(/[^0-9]/g, '')) || 0;
      bVal = parseInt(String(bVal).replace(/[^0-9]/g, '')) || 0;
    } else if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = (bVal || '').toLowerCase();
    }
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedLeads.length / itemsPerPage);
  const paginatedLeads = sortedLeads.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Lead': return 'status-lead';
      case 'Open': return 'status-open';
      case 'Replied': return 'status-replied';
      case 'Opportunity': return 'status-opportunity';
      case 'Quotation': return 'status-quotation';
      case 'Lost Quotation': return 'status-lost';
      case 'Interested': return 'status-interested';
      case 'Converted': return 'status-converted';
      case 'Do Not Contact': return 'status-do-not-contact';
      default: return 'status-lead';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date)) return 'N/A';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const DeleteIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );

  const RefreshIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 4v6h-6M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );

  const MoreIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );

  const HeartIcon = ({ filled }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "#ea4335" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );

  const CommentIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );



  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="app-container" style={{ visibility: 'visible' }}>
          <Sidebar currentModule={currentModule} navigate={navigate} />
          <div className="main-content">
            <div className="loading-container"><div className="spinner" /></div>
          </div>
        </div>
      </>
    );
  }


  if (error && leads.length === 0) {
    const isUnauthorized = error === '403';
    return (
      <>
        <style>{css}</style>
        <div className="app-container" style={{ visibility: 'visible' }}>
          <Sidebar currentModule={currentModule} navigate={navigate} />
          <div className="main-content">
            <div className="error-container">
              <div style={{
                textAlign: 'center',
                padding: '48px 32px',
                background: 'white',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                maxWidth: '420px',
                margin: 'auto',
              }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: isUnauthorized ? '#fef3e2' : '#fce8e6',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px', fontSize: 28,
                }}>
                  {isUnauthorized ? '🔒' : '⚠️'}
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0f172a', marginBottom: 10 }}>
                  {isUnauthorized ? 'Access Denied' : 'Something went wrong'}
                </h2>
                <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24, lineHeight: 1.6 }}>
                  {isUnauthorized
                    ? "You don't have permission to view leads. Please contact your administrator to request access."
                    : `Error: ${error}`}
                </p>
                {!isUnauthorized && (
                  <button
                    onClick={fetchLeads}
                    style={{
                      padding: '10px 24px', background: '#099268', color: 'white',
                      border: 'none', borderRadius: '6px', cursor: 'pointer',
                      fontSize: '14px', fontWeight: '500',
                    }}
                  >
                    Retry
                  </button>
                )}
                {isUnauthorized && (
                  <button
                    onClick={() => navigate('/dashboard')}
                    style={{
                      padding: '10px 24px', background: '#f1f5f9', color: '#475569',
                      border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer',
                      fontSize: '14px', fontWeight: '500',
                    }}
                  >
                    Go to Dashboard
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Kanban columns with new statuses
  const kanbanColumns = {
    'Lead': filteredLeads.filter(l => l.status === 'Lead'),
    'Open': filteredLeads.filter(l => l.status === 'Open'),
    'Replied': filteredLeads.filter(l => l.status === 'Replied'),
    'Interested': filteredLeads.filter(l => l.status === 'Interested'),
    'Opportunity': filteredLeads.filter(l => l.status === 'Opportunity'),
    'Quotation': filteredLeads.filter(l => l.status === 'Quotation'),
    'Converted': filteredLeads.filter(l => l.status === 'Converted'),
    'Lost Quotation': filteredLeads.filter(l => l.status === 'Lost Quotation'),
    'Do Not Contact': filteredLeads.filter(l => l.status === 'Do Not Contact'),
  };

  return (
    <>
      <style>{css}</style>
      <div className="app-container" style={{ visibility: 'visible' }}>
        <Sidebar currentModule={currentModule} navigate={navigate} />

        <div className="main-content">
          {/* Top Bar */}
          <div className="top-bar">
            <h2 className="page-title">Leads</h2>
            <div className="top-bar-actions">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
              </select>

              <div className="action-icons">
                <button className="icon-btn" onClick={fetchLeads} title="Refresh">
                  <RefreshIcon />
                </button>

                <div style={{ position: 'relative' }}>
                  <button
                    className="icon-btn"
                    title="More Actions"
                    onClick={() => setShowMoreMenu(prev => !prev)}
                  >
                    <MoreIcon />
                  </button>

                  {showMoreMenu && (
                    <div style={{
                      position: 'absolute', top: '100%', right: 0, marginTop: 4,
                      background: 'white', border: '1px solid var(--gray-200)',
                      borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      zIndex: 100, minWidth: 160,
                    }}>
                      <button
                        onClick={() => { setShowCustomizeModal(true); setShowMoreMenu(false); }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          width: '100%', padding: '10px 16px', background: 'none',
                          border: 'none', cursor: 'pointer', fontSize: 13,
                          color: 'var(--gray-700)', textAlign: 'left',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                      >
                        ⚙ Customize
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {permissions.canCreateLeads && (
                <button className="btn btn-primary" onClick={() => {
                  sessionStorage.setItem('leadModalOpen', 'true');
                  setIsCreateModalOpen(true);
                }}>
                  + Add Lead
                </button>
              )}
            </div>
          </div>

          {/* Bulk Actions Bar */}
          {showBulkActions && viewMode === 'table' && (
            <div className="bulk-actions-bar">
              <span className="selected-count">{selectedLeads.length} leads selected</span>
              <div className="bulk-action-buttons">
                <button className="btn btn-secondary" onClick={handleBulkDelete} disabled={deleteLoading}>
                  Delete Selected
                </button>
                <button className="btn btn-secondary" onClick={() => setSelectedLeads([])}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-row">
              <div className="filter-inputs">
                <input
                  type="text"
                  name="id"
                  className="filter-input-field"
                  placeholder="ID"
                  value={filters.id}
                  onChange={handleFilterChange}
                />
                <input
                  type="text"
                  name="jobTitle"
                  className="filter-input-field"
                  placeholder="Job Title"
                  value={filters.jobTitle}
                  onChange={handleFilterChange}
                />
                <input
                  type="text"
                  name="territory"
                  className="filter-input-field"
                  placeholder="Territory"
                  value={filters.territory}
                  onChange={handleFilterChange}
                />
                <input
                  type="text"
                  name="organization"
                  className="filter-input-field"
                  placeholder="Organization Name"
                  value={filters.organization}
                  onChange={handleFilterChange}
                />

                <select className="status-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="Lead">Lead</option>
                  <option value="Open">Open</option>
                  <option value="Replied">Replied</option>
                  <option value="Interested">Interested</option>
                  <option value="Opportunity">Opportunity</option>
                  <option value="Quotation">Quotation</option>
                  <option value="Converted">Converted</option>
                  <option value="Lost Quotation">Lost Quotation</option>
                  <option value="Do Not Contact">Do Not Contact</option>
                </select>
              </div>
            </div>

            <div className="filter-row">
              <div className="filter-inputs">
                <div className="search-wrapper" style={{ position: 'relative' }}>
                  <input
                    type="text"
                    className="filter-input-field"
                    placeholder="Search leads..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '200px' }}
                  />
                </div>

                {isFilterActive && (
                  <span className="active-filter" onClick={clearFilters}>
                    Clear Filters ✕
                  </span>
                )}

                <button className="sort-button" onClick={() => handleSort('createdAt')}>
                  Last Updated On
                  {sortField === 'createdAt' && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                </button>
              </div>
            </div>
          </div>


          {viewMode === 'table' && (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="checkbox-cell">
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={paginatedLeads.length > 0 && selectedLeads.length === paginatedLeads.length}
                      />
                    </th>
                    <th onClick={() => handleSort('name')}>Name / Company</th>
                    <th onClick={() => handleSort('status')}>Status</th>
                    <th onClick={() => handleSort('title')}>Job Title</th>
                    <th onClick={() => handleSort('series')}>ID</th>
                    {isSuperAdmin && (
                      <th onClick={() => handleSort('companySchema')}>Workspace</th>
                    )}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLeads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedLeads.includes(lead.id)}
                          onChange={(e) => handleSelectLead(lead.id, e)}
                        />
                      </td>
                      <td onClick={() => handleLeadClick(lead)} style={{ cursor: 'pointer' }}>
                        <div style={{ fontWeight: 500 }}>{lead.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{lead.company}</div>
                      </td>
                      <td onClick={() => handleLeadClick(lead)}>
                        <span className={`status-badge ${getStatusClass(lead.status)}`}>
                          {lead.status || 'Lead'}
                        </span>
                      </td>
                      <td onClick={() => handleLeadClick(lead)}>{lead.title || '—'}</td>
                      <td onClick={() => handleLeadClick(lead)}>{lead.series || lead.id}</td>
                      {isSuperAdmin && (
                        <td onClick={() => handleLeadClick(lead)} style={{ cursor: 'pointer' }}>
                          <span style={{
                            background: 'var(--primary-light)',
                            color: 'var(--primary)',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            {lead.companySchema || 'Main'}
                          </span>
                        </td>
                      )}
                      <td onClick={(e) => e.stopPropagation()}>
                        {(permissions.canDeleteAllLeads || lead.lead_owner === permissions.email) && (
                          <button
                            className="delete-btn-small"
                            onClick={(e) => handleDeleteLead(lead.id, e)}
                            disabled={deleteLoading}
                            title="Delete Lead"
                          >
                            <DeleteIcon />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {totalPages > 1 && (
                <div className="pagination">
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                    Previous
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>
                      {i + 1}
                    </button>
                  ))}
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
          {/* Card View */}
          {viewMode === 'card' && (
            <div className="card-grid">
              {paginatedLeads.map((lead) => (
                <div key={lead.id} className="lead-card" onClick={() => handleLeadClick(lead)}>
                  <div className="card-header">
                    <div className="card-avatar">{lead.initials}</div>
                    <div className="card-title">
                      <h3>{lead.name}</h3>
                      <p>{lead.title || 'No title'} · {lead.company}</p>
                    </div>
                  </div>
                  <div className="card-details">
                    <div className="detail-item">
                      <div className="detail-label">Deal Value</div>
                      <div className="detail-value">{lead.dealValue}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Status</div>
                      <div className="detail-value">{lead.status}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Score</div>
                      <div className="detail-value">{lead.score ?? 'N/A'}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Location</div>
                      <div className="detail-value">{lead.location}</div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Expected Close</div>
                      <div className="detail-value">{formatDate(lead.expectedClose)}</div>
                    </div>
                  </div>
                  <div className="card-footer">
                    <div className="tags">
                      {lead.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className="tag">{tag}</span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: 11, color: 'var(--gray-500)' }}>{lead.assignedTo}</span>
                      {(permissions.canDeleteAllLeads || lead.lead_owner === permissions.email) && (
                        <button
                          className="delete-btn-small"
                          onClick={(e) => handleDeleteLead(lead.id, e)}
                          disabled={deleteLoading}
                        >
                          <DeleteIcon />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {totalPages > 1 && (
                <div className="pagination" style={{ gridColumn: '1 / -1' }}>
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                    Previous
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>
                      {i + 1}
                    </button>
                  ))}
                  <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                    Next
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Kanban View */}
          {viewMode === 'kanban' && (
            <div className="kanban-board">
              {Object.entries(kanbanColumns).map(([status, statusLeads]) => (
                <div key={status} className="kanban-column">
                  <div className="column-header">
                    <span>{status}</span>
                    <span className="column-count">{statusLeads.length}</span>
                  </div>
                  <div className="column-cards">
                    {statusLeads.map(lead => (
                      <div key={lead.id} className="kanban-card">
                        <div className="kanban-card-header">
                          <div className="kanban-card-content" onClick={() => handleLeadClick(lead)}>
                            <div className="kanban-card-title">{lead.name}</div>
                            <div className="kanban-card-company">{lead.company}</div>
                            <div className="kanban-card-value">{lead.dealValue}</div>
                          </div>
                          {(permissions.canDeleteAllLeads || lead.lead_owner === permissions.email) && (
                            <button
                              className="delete-btn-small"
                              onClick={(e) => handleDeleteLead(lead.id, e)}
                              disabled={deleteLoading}
                            >
                              <DeleteIcon />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Lead Modal */}
      <CreateLeadModal
        isOpen={isCreateModalOpen}
        // In the CreateLeadModal onClose prop, replace the existing inline function:
        onClose={() => {
          sessionStorage.removeItem('leadModalOpen');
          sessionStorage.removeItem('leadModalFormData');
          setIsCreateModalOpen(false);
          // Clean up any sentinel entries left in history
          if (window.history.state?.modalOpen) {
            window.history.replaceState(null, '', window.location.pathname);
          }
        }}
        onSubmit={handleCreateLead}
      />

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Lead"
        onSave={() => {
          // Optional: show a success message
          setSuccessMessage("Form layout saved");
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
        }}
      />

      {/* Success Toast */}
      {showSuccess && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24,
          background: successMessage.toLowerCase().includes('not authorized') || successMessage.toLowerCase().includes('permission') ? '#fce8e6' : '#f8f9fa',
          color: successMessage.toLowerCase().includes('not authorized') || successMessage.toLowerCase().includes('permission') ? '#c5221f' : '#495057',
          padding: '10px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: '500',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #e9ecef',
          animation: 'fadeIn 0.3s ease', zIndex: 1000,
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34a853" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            {successMessage}
          </span>
        </div>
      )}
    </>
  );
}