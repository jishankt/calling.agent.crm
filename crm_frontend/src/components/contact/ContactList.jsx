import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  RefreshCw,
  FileSpreadsheet,
  Building2,
  Phone,
  Mail,
  User,
  MoreHorizontal,
  SlidersHorizontal,
  ExternalLink,
  Eye,
  Trash2,
  CheckCircle2,
  XCircle,
  HelpCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

function FilterDropdown({ value, options, onChange, minWidth = "140px", align = "left", className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = options.find((o) => o.value === value) || options[0] || { label: value, value };

  return (
    <div ref={ref} className={`filter-dropdown-wrapper ${className}`} style={{ position: "relative", minWidth }}>
      <div
        onClick={() => setOpen((v) => !v)}
        className={`status-dropdown-trigger ${open ? "open" : ""}`}
      >
        <span className="status-dropdown-text">{selected.label}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {open && (
        <div
          className="status-dropdown-menu"
          style={align === "right" ? { right: 0, left: "auto" } : { left: 0, right: "auto" }}
        >
          {options.map((o) => (
            <div
              key={o.value}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              className={`status-dropdown-option ${o.value === value ? "selected" : ""}`}
            >
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ContactList({ currentModule = "contacts", onModuleChange }) {
  const navigate = useNavigate();
  
  // State Management
  const [contacts, setContacts] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nameFilter, setNameFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState('table');
  const [error, setError] = useState('');
  
  // Pagination State
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useGlobalPageSize();

  // 1. Fetch live database contacts rows on mount & page index shifting
  const fetchContactsRegistry = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const skip = (currentPage - 1) * recordsPerPage;
  
      const response = await fetch(`${API_BASE_URL}/contacts?skip=${skip}&limit=${recordsPerPage}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const result = await response.json();
        const sortedData = (result.data || []).sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        setContacts(sortedData);
        setTotalRecords(result.total_records || 0);
      } else {
        setError("Failed to query contacts from backend registry channel.");
        console.error("Failed to query contacts from backend registry channel.");
      }
    } catch (err) {
      setError("Network infrastructure connectivity exception.");
      console.error("Network infrastructure connectivity exception:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContactsRegistry();
  }, [currentPage, recordsPerPage]);

  // 2. Filter data arrays locally matching real-time search inputs strings
  const filteredContacts = contacts.filter(contact => {
    const fullName = `${contact.first_name} ${contact.middle_name || ''} ${contact.last_name}`.toLowerCase();
    const matchesName = !nameFilter.trim() || fullName.includes(nameFilter.trim().toLowerCase());
    const matchesEmail = !emailFilter.trim() || (contact.email_address || '').toLowerCase().includes(emailFilter.trim().toLowerCase());
    const matchesStatus = filterStatus === 'all' || contact.status === filterStatus;
    
    return matchesName && matchesEmail && matchesStatus;
  });

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  // 3. Export Contacts to CSV
  const handleExport = () => {
    const headers = ["Full Name", "Email Address", "Designation", "Company Name", "Phone Numbers", "Social Links", "Status"];
    const rows = filteredContacts.map(c => [
      `${c.first_name} ${c.middle_name || ''} ${c.last_name}`,
      c.email_address,
      c.designation || "",
      c.company_name || "",
      (c.phone_numbers || []).map(p => `${p.phone_type}: ${p.phone_number}`).join("; "),
      (c.social_links || []).map(s => `${s.platform}: ${s.profile_url}`).join("; "),
      c.status
    ]);

    const csvContent = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contacts_export_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const deleteContact = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this contact?")) return;
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to delete contact");
      setContacts(prev => prev.filter(c => c.id !== id));
      setSelectedContacts(prev => prev.filter(cId => cId !== id));
      setTotalRecords(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Error deleting contact:", err);
      alert("Failed to delete contact");
    }
  };

  const handleSelectContact = (e, id) => {
    e.stopPropagation();
    setSelectedContacts(prev =>
      prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const pageIds = filteredContacts.map(c => c.id);
      setSelectedContacts(prev => Array.from(new Set([...prev, ...pageIds])));
    } else {
      const pageIds = new Set(filteredContacts.map(c => c.id));
      setSelectedContacts(prev => prev.filter(id => !pageIds.has(id)));
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedContacts.length} selected contacts?`)) return;
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      await Promise.all(
        selectedContacts.map(id =>
          fetch(`${API_BASE_URL}/contacts/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          })
        )
      );
      setContacts(prev => prev.filter(c => !selectedContacts.includes(c.id)));
      setTotalRecords(prev => Math.max(0, prev - selectedContacts.length));
      setSelectedContacts([]);
    } catch (err) {
      console.error("Error deleting contacts:", err);
      alert("Failed to delete some contacts");
    }
  };

  const statusOptions = [
    { label: "All Status", value: "all" },
    { label: "Open", value: "Open" },
    { label: "Passive", value: "Passive" },
    { label: "Replied", value: "Replied" },
  ];

  const kanbanColumns = useMemo(() => ({
    Open: filteredContacts.filter(c => (c.status || 'Open') === 'Open'),
    Passive: filteredContacts.filter(c => c.status === 'Passive'),
    Replied: filteredContacts.filter(c => c.status === 'Replied'),
  }), [filteredContacts]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&display=swap');

        /* --- KyleCRM Dark Theme Default --- */
        .app-container {
          display: flex;
          height: calc(100vh - 72px);
          background: #0b0e17;
          color: #f8fafc;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
        }

        /* Main Layout */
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

        html[data-theme="light"] .app-container,
        [data-theme="light"] .app-container,
        html[data-theme="light"] .main-content,
        [data-theme="light"] .main-content {
          background: #f4f5fa;
          color: #0f172a;
        }

        /* Page Header */
        .page-action-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          background: transparent;
          padding: 0;
          min-height: 48px;
          flex-shrink: 0;
        }

        .header-titles {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .page-title {
          font-family: 'Sora', sans-serif;
          font-size: 26px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.02em;
          margin: 0;
        }

        .page-subtitle {
          font-size: 13px;
          color: #94a3b8;
          font-weight: 500;
        }

        html[data-theme="light"] .page-title,
        [data-theme="light"] .page-title {
          color: #0f172a;
        }

        html[data-theme="light"] .page-subtitle,
        [data-theme="light"] .page-subtitle {
          color: #64748b;
        }

        .action-group {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .icon-btn {
          width: 30px;
          height: 30px;
          background: #151b2b;
          border: 1px solid #263044;
          cursor: pointer;
          color: #94a3b8;
          padding: 0;
          border-radius: 8px;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          flex-shrink: 0;
        }
        .icon-btn:hover { background: #1e293b; color: #ffffff; border-color: #3b4d6e; }

        html[data-theme="light"] .icon-btn,
        [data-theme="light"] .icon-btn {
          background: #ffffff;
          border-color: #cbd5e1;
          color: #64748b;
        }
        html[data-theme="light"] .icon-btn:hover,
        [data-theme="light"] .icon-btn:hover {
          background: #f8fafc;
          color: #0f172a;
          border-color: #94a3b8;
        }

        /* 3D Primary Button */
        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
          position: relative;
          border-radius: 6px;
          background-color: rgba(0, 0, 0, 0.5);
          box-shadow:
            -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18),
            0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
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
          opacity: 0.15;
          mix-blend-mode: multiply;
        }

        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          transition: box-shadow 300ms ease;
          will-change: box-shadow;
          box-shadow:
            0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7),
            0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35),
            0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18);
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
          min-height: 30px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          box-sizing: border-box !important;
          white-space: nowrap !important;
          background-image: linear-gradient(
            135deg,
            #1e293b,
            #0f172a
          ) !important;
          border: 1px solid rgba(255, 255, 255, 0.15) !important;
          box-shadow:
            0 0 0 0 inset rgba(5, 5, 5, 0.1),
            -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
            0 0 0 0 inset rgba(5, 5, 5, 0.1),
            0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
            0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
            0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1),
            -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5) !important;
          transition:
            box-shadow 300ms ease,
            clip-path 250ms ease,
            background-image 250ms ease,
            transform 250ms ease;
          will-change: box-shadow, clip-path, background-image, transform;
          overflow: clip;
          clip-path: inset(0 0 0 0 round 6px);
        }

        .primary-btn-3d:hover .button-inner {
          clip-path: inset(
            clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
              clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px
          );
        }

        .primary-btn-3d .button-inner span {
          position: relative;
          z-index: 4;
          font-family: "Inter", sans-serif;
          letter-spacing: -0.01em;
          font-weight: 700;
          font-size: 11.5px !important;
          color: #ffffff !important;
          display: flex;
          align-items: center;
          gap: 5px !important;
          white-space: nowrap !important;
          word-break: keep-all !important;
          flex-shrink: 0 !important;
          transition: transform 250ms ease;
          will-change: transform;
          text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
          user-select: none;
        }

        .primary-btn-3d:hover .button-inner span {
          transform: scale(0.975);
        }

        .primary-btn-3d:active .button-inner {
          transform: scale(0.975);
        }

        html[data-theme="light"] .primary-btn-3d,
        [data-theme="light"] .primary-btn-3d {
          background-color: rgba(37, 99, 235, 0.25) !important;
          box-shadow:
            -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2),
            0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
        }

        html[data-theme="light"] .primary-btn-3d .button-outer,
        [data-theme="light"] .primary-btn-3d .button-outer {
          box-shadow:
            0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35),
            0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25),
            0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
        }

        html[data-theme="light"] .primary-btn-3d:hover .button-outer,
        [data-theme="light"] .primary-btn-3d:hover .button-outer {
          box-shadow:
            0 0 0 0 rgba(30, 58, 138, 0.35),
            0 0 0 0 rgba(30, 58, 138, 0.25),
            0 0 0 0 rgba(37, 99, 235, 0.15) !important;
        }

        html[data-theme="light"] .primary-btn-3d .button-inner,
        [data-theme="light"] .primary-btn-3d .button-inner {
          height: 30px !important;
          min-height: 30px !important;
          padding: 0 13px !important;
          background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
          border: 1px solid rgba(255, 255, 255, 0.45) !important;
          box-shadow:
            0 1px 4px rgba(37, 99, 235, 0.22),
            inset 0 1px 1px rgba(255, 255, 255, 0.5),
            inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
        }

        html[data-theme="light"] .primary-btn-3d .button-inner span,
        [data-theme="light"] .primary-btn-3d .button-inner span {
          font-size: 11.5px !important;
          gap: 5px !important;
          color: #ffffff !important;
          text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
          font-weight: 700 !important;
        }

        /* Bulk Delete Button */
        .bulk-delete-btn {
          background-color: #e3242b;
          color: white;
          border: none;
          border-radius: 6px;
          padding: 0 12px;
          height: 30px;
          font-weight: 600;
          font-size: 11.5px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          white-space: nowrap;
          box-sizing: border-box;
          gap: 5px;
        }

        .bulk-delete-btn:hover {
          background-color: rgba(227, 36, 43, 0.85);
          transform: scale(0.98);
        }

        /* Checkbox styles */
        .row-checkbox {
          appearance: none;
          -webkit-appearance: none;
          width: 16px;
          height: 16px;
          background-color: #151b28;
          border: 1.5px solid #2d3748;
          border-radius: 4px;
          cursor: pointer;
          vertical-align: middle;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          position: relative;
          transition: all 0.15s ease;
          margin: 0;
        }

        .row-checkbox:hover {
          border-color: #2563eb;
          background-color: #1e2638;
        }

        .row-checkbox:checked {
          background-color: #2563eb;
          border-color: #2563eb;
        }

        .row-checkbox:checked::after {
          content: '';
          display: block;
          width: 4px;
          height: 8px;
          border: solid #ffffff;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
          position: absolute;
          top: 1px;
          left: 4.5px;
        }

        .row-checkbox:focus {
          outline: none;
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.25);
        }

        html[data-theme="light"] .row-checkbox,
        [data-theme="light"] .row-checkbox {
          background-color: #ffffff;
          border-color: #cbd5e1;
        }

        html[data-theme="light"] .row-checkbox:hover,
        [data-theme="light"] .row-checkbox:hover {
          background-color: #f8fafc;
          border-color: #2563eb;
        }

        html[data-theme="light"] .row-checkbox:checked,
        [data-theme="light"] .row-checkbox:checked {
          background-color: #2563eb;
          border-color: #2563eb;
        }

        /* Stats Cards */
        .stat-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          flex-shrink: 0;
        }

        .stat-card {
          background: #131827;
          border: 1px solid #1e2638;
          border-radius: 12px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.2s ease;
        }

        .stat-card:hover {
          border-color: #263044;
        }

        html[data-theme="light"] .stat-card,
        [data-theme="light"] .stat-card {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        }

        .stat-info h4 {
          font-size: 11px;
          font-weight: 700;
          color: #94a3b8;
          margin: 0;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        html[data-theme="light"] .stat-info h4,
        [data-theme="light"] .stat-info h4 {
          color: #64748b;
        }

        .stat-number {
          font-family: 'Sora', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #ffffff;
          margin-top: 2px;
          line-height: 1.2;
        }

        .stat-number.stat-open { color: #38bdf8; }
        .stat-number.stat-passive { color: #94a3b8; }
        .stat-number.stat-replied { color: #34d399; }

        html[data-theme="light"] .stat-number,
        [data-theme="light"] .stat-number {
          color: #0f172a;
        }
        html[data-theme="light"] .stat-number.stat-open,
        [data-theme="light"] .stat-number.stat-open { color: #2563eb; }
        html[data-theme="light"] .stat-number.stat-passive,
        [data-theme="light"] .stat-number.stat-passive { color: #475569; }
        html[data-theme="light"] .stat-number.stat-replied,
        [data-theme="light"] .stat-number.stat-replied { color: #16a34a; }

        .stat-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .stat-icon.icon-total {
          background: rgba(217, 70, 239, 0.14);
          color: #e879f9;
        }
        .stat-icon.icon-open {
          background: rgba(56, 189, 248, 0.14);
          color: #38bdf8;
        }
        .stat-icon.icon-passive {
          background: rgba(148, 163, 184, 0.14);
          color: #94a3b8;
        }
        .stat-icon.icon-replied {
          background: rgba(16, 185, 129, 0.14);
          color: #34d399;
        }

        html[data-theme="light"] .stat-icon.icon-total,
        [data-theme="light"] .stat-icon.icon-total {
          background: #eef2ff;
          color: #4361ee;
        }
        html[data-theme="light"] .stat-icon.icon-open,
        [data-theme="light"] .stat-icon.icon-open {
          background: #eff6ff;
          color: #2563eb;
        }
        html[data-theme="light"] .stat-icon.icon-passive,
        [data-theme="light"] .stat-icon.icon-passive {
          background: #f1f5f9;
          color: #475569;
        }
        html[data-theme="light"] .stat-icon.icon-replied,
        [data-theme="light"] .stat-icon.icon-replied {
          background: #f0fdf4;
          color: #16a34a;
        }

        /* Filter Bar */
        .filter-bar {
          background: #151d27;
          border: 1px solid #1e2638;
          border-radius: 12px;
          padding: 8px 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: nowrap;
          gap: 10px;
          min-height: 52px;
          box-sizing: border-box;
          flex-shrink: 0;
        }

        [data-theme="light"] .filter-bar,
        html[data-theme="light"] .filter-bar,
        body[data-theme="light"] .filter-bar {
          background: #ffffff !important;
          border: 1px solid #e2e8f0 !important;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
        }

        .filter-group-left {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: nowrap;
          flex: 1;
          min-width: 0;
        }

        .filter-group-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
          margin-left: auto;
        }

        .filter-input {
          height: 36px;
          border: 1px solid #263044;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 500;
          background: #0b0e17;
          color: #f8fafc;
          outline: none;
          transition: all 0.2s;
          box-sizing: border-box;
          padding: 0 12px;
        }

        .filter-input.name {
          width: 190px;
          flex-shrink: 0;
        }

        .filter-input.email {
          width: 220px;
          flex-shrink: 0;
        }

        [data-theme="light"] .filter-input,
        html[data-theme="light"] .filter-input {
          background: #ffffff;
          color: #0f172a;
          border-color: #cbd5e1;
        }

        .filter-input::placeholder { color: #64748b; }

        .filter-input:focus, 
        .filter-input:focus-visible { 
          border-color: #d946ef !important; 
          box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important; 
          outline: none;
        }

        [data-theme="light"] .filter-input:focus,
        [data-theme="light"] .filter-input:focus-visible,
        html[data-theme="light"] .filter-input:focus,
        html[data-theme="light"] .filter-input:focus-visible {
          border-color: #d946ef !important; 
          box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important; 
          outline: none;
        }

        .export-btn {
          height: 36px;
          background: #0b0e17;
          border: 1px solid #263044;
          border-radius: 8px;
          padding: 0 12px;
          font-size: 12px;
          font-weight: 600;
          color: #f8fafc;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
          white-space: nowrap;
          box-sizing: border-box;
        }

        .export-btn:hover {
          border-color: #d946ef;
          background: #1a2236;
          color: #ffffff;
        }

        html[data-theme="light"] .export-btn,
        [data-theme="light"] .export-btn {
          background: #ffffff;
          border-color: #cbd5e1;
          color: #334155;
        }

        html[data-theme="light"] .export-btn:hover,
        [data-theme="light"] .export-btn:hover {
          background: #f8fafc;
          border-color: #d946ef;
          color: #0f172a;
        }

        /* Custom Floating Dropdown Styles */
        .status-dropdown-trigger { 
          width: 100%; 
          height: 36px; 
          padding: 0 12px; 
          border: 1px solid #263044; 
          border-radius: 8px; 
          font-size: 12.5px; 
          background: #0b0e17; 
          display: flex; 
          align-items: center; 
          justify-content: space-between; 
          cursor: pointer; 
          box-sizing: border-box; 
          transition: border-color 0.2s, box-shadow 0.2s; 
          user-select: none; 
        }
        .status-dropdown-trigger:hover {
          border-color: #3b4d6e;
        }
        .status-dropdown-trigger.open { 
          border-color: #d946ef !important; 
          box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
          background: #0b0e17 !important; 
          outline: none;
        }
        .status-dropdown-trigger svg { 
          color: #94a3b8; 
          flex-shrink: 0; 
          margin-left: 6px; 
          transition: transform 0.15s ease;
        }
        .status-dropdown-trigger.open svg { 
          transform: rotate(180deg);
        }
        .status-dropdown-text { 
          color: #f8fafc; 
          font-weight: 500; 
          white-space: nowrap; 
          overflow: hidden; 
          text-overflow: ellipsis; 
        }
        
        .status-dropdown-menu { 
          position: absolute; 
          top: 100%; 
          z-index: 9999; 
          background: #151b2b; 
          border: 1px solid #263044; 
          border-radius: 8px; 
          box-shadow: 0 4px 16px rgba(0,0,0,0.5); 
          margin-top: 4px; 
          overflow-y: auto; 
          max-height: 260px;
          display: flex; 
          flex-direction: column; 
          min-width: 100%; 
          width: max-content; 
        }
        .status-dropdown-menu::-webkit-scrollbar {
          width: 5px;
        }
        .status-dropdown-menu::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 4px;
        }
        .status-dropdown-option { 
          padding: 9px 14px; 
          font-size: 12.5px; 
          cursor: pointer; 
          color: #cbd5e1; 
          transition: background 0.15s; 
          background: transparent; 
          white-space: nowrap; 
          text-align: left;
        }
        .status-dropdown-option:hover { 
          background: #1e293b; 
          color: #ffffff;
        }
        .status-dropdown-option.selected { 
          background: #263445; 
          color: #ffffff;
          font-weight: 600;
        }

        html[data-theme="light"] .status-dropdown-trigger,
        [data-theme="light"] .status-dropdown-trigger { 
          background: #ffffff; 
          border-color: #cbd5e1; 
        }
        html[data-theme="light"] .status-dropdown-trigger:hover,
        [data-theme="light"] .status-dropdown-trigger:hover { 
          border-color: #94a3b8; 
        }
        html[data-theme="light"] .status-dropdown-trigger.open,
        [data-theme="light"] .status-dropdown-trigger.open { 
          border-color: #d946ef !important; 
          box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
          background: #ffffff !important; 
          outline: none;
        }
        html[data-theme="light"] .status-dropdown-text,
        [data-theme="light"] .status-dropdown-text { 
          color: #0f172a; 
        }
        html[data-theme="light"] .status-dropdown-trigger svg,
        [data-theme="light"] .status-dropdown-trigger svg { 
          color: #64748b; 
        }
        html[data-theme="light"] .status-dropdown-menu,
        [data-theme="light"] .status-dropdown-menu { 
          background: #ffffff; 
          border-color: #e2e8f0; 
          box-shadow: 0 4px 16px rgba(0,0,0,0.12); 
        }
        html[data-theme="light"] .status-dropdown-menu::-webkit-scrollbar-thumb,
        [data-theme="light"] .status-dropdown-menu::-webkit-scrollbar-thumb { 
          background: #cbd5e1; 
        }
        html[data-theme="light"] .status-dropdown-option,
        [data-theme="light"] .status-dropdown-option { 
          color: #334155; 
        }
        html[data-theme="light"] .status-dropdown-option:hover,
        [data-theme="light"] .status-dropdown-option:hover { 
          background: #f1f5f9; 
          color: #0f172a;
        }
        html[data-theme="light"] .status-dropdown-option.selected,
        [data-theme="light"] .status-dropdown-option.selected { 
          background: #e2e8f0; 
          color: #0f172a;
          font-weight: 600;
        }

        /* Error Banner */
        .error-banner {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 8px;
          padding: 10px 14px;
          color: #f87171;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 13px;
          flex-shrink: 0;
        }

        html[data-theme="light"] .error-banner,
        [data-theme="light"] .error-banner {
          background: #fef2f2;
          border-color: #fecaca;
          color: #dc2626;
        }

        /* Table Container */
        .table-wrapper {
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
        }

        .table-card {
          background: #131827;
          border: 1px solid #1e2638;
          border-radius: 14px;
          box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        [data-theme="light"] .table-card {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 4px 12px rgba(15, 14, 30, 0.03);
        }

        .table-scroll-container {
          overflow-y: auto;
          overflow-x: auto;
          flex: 1;
          min-height: 0;
          position: relative;
          display: flex;
          flex-direction: column;
        }
        .table-scroll-container::-webkit-scrollbar { width: 6px; height: 6px; }
        .table-scroll-container::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 3px; }

        /* Data Table */
        .data-table {
          width: 100%;
          min-width: 960px;
          border-collapse: collapse;
          text-align: left;
          white-space: nowrap;
          table-layout: fixed;
        }

        .data-table thead {
          background: #0f1422;
          border-bottom: 1px solid #1e2638;
          height: 44px;
          position: sticky;
          top: 0;
          z-index: 10;
        }

        [data-theme="light"] .data-table thead {
          background: #f8fafc;
          border-bottom-color: #e2e8f0;
        }

        .data-table th {
          position: sticky;
          top: 0;
          background: #0f1422;
          z-index: 10;
          padding: 10px 14px;
          font-size: 11px;
          font-weight: 800;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        [data-theme="light"] .data-table th {
          background: #f8fafc;
          color: #64748b;
        }

        .data-table th.col-checkbox,
        .data-table td.col-checkbox {
          width: 44px !important;
          min-width: 44px !important;
          max-width: 44px !important;
          padding: 0 !important;
          text-align: center !important;
          vertical-align: middle !important;
        }

        .data-table th.col-actions,
        .data-table td.col-actions {
          width: 92px !important;
          min-width: 92px !important;
          text-align: right !important;
          padding: 0 14px !important;
        }

        .data-table tbody tr {
          border-bottom: 1px solid #1a2234;
          transition: all 0.15s ease;
          cursor: pointer;
          background: #131827;
          height: 56px;
        }

        [data-theme="light"] .data-table tbody tr {
          background: #ffffff;
          border-bottom-color: #f1f5f9;
        }

        .data-table tbody tr:hover { background: #171e30; }
        [data-theme="light"] .data-table tbody tr:hover { background: #f8fafc; }

        .data-table td {
          padding: 10px 14px;
          font-size: 13px;
          color: #e2e8f0;
          vertical-align: middle;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        [data-theme="light"] .data-table td {
          color: #334155;
        }

        /* Contact Identity Cell */
        .contact-identity {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .contact-icon-box {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          background: rgba(56, 189, 248, 0.12);
          border: 1px solid rgba(56, 189, 248, 0.25);
          color: #38bdf8;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        html[data-theme="light"] .contact-icon-box,
        [data-theme="light"] .contact-icon-box {
          background: #eff6ff;
          border-color: #dbeafe;
          color: #2563eb;
        }

        .contact-info {
          min-width: 0;
          flex: 1;
        }

        .contact-name {
          font-weight: 700;
          font-size: 13px;
          color: #ffffff;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        html[data-theme="light"] .contact-name,
        [data-theme="light"] .contact-name {
          color: #0f172a;
        }

        .contact-designation {
          font-size: 11.5px;
          color: #94a3b8;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        html[data-theme="light"] .contact-designation,
        [data-theme="light"] .contact-designation {
          color: #64748b;
        }

        .contact-email-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #38bdf8;
          font-weight: 600;
          font-size: 12.5px;
          max-width: 100%;
          overflow: hidden;
        }

        .contact-email-link a {
          color: inherit;
          text-decoration: none;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .contact-email-link a:hover {
          text-decoration: underline;
        }

        html[data-theme="light"] .contact-email-link,
        [data-theme="light"] .contact-email-link {
          color: #2563eb;
        }

        .contact-company-cell {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #cbd5e1;
          font-weight: 500;
          max-width: 100%;
          overflow: hidden;
        }

        .contact-company-cell span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        html[data-theme="light"] .contact-company-cell,
        [data-theme="light"] .contact-company-cell {
          color: #475569;
        }

        /* Phone & Social Badges */
        .phone-badge-list,
        .social-badge-list {
          display: inline-flex;
          flex-wrap: wrap;
          gap: 6px;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
        }

        .phone-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 2px 7px;
          border-radius: 6px;
          font-size: 11px;
          font-family: 'JetBrains Mono', monospace;
          background: #0b0e17;
          border: 1px solid #1e2638;
          color: #cbd5e1;
        }

        .phone-type-tag {
          font-family: 'Inter', sans-serif;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          color: #94a3b8;
        }

        html[data-theme="light"] .phone-item,
        [data-theme="light"] .phone-item {
          background: #f1f5f9;
          border-color: #e2e8f0;
          color: #334155;
        }

        html[data-theme="light"] .phone-type-tag,
        [data-theme="light"] .phone-type-tag {
          color: #64748b;
        }

        .social-tag {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          width: 90px;
          height: 24px;
          padding: 0 9px;
          border-radius: 6px;
          font-size: 11.5px;
          font-weight: 600;
          box-sizing: border-box;
          background: rgba(56, 189, 248, 0.12);
          border: 1px solid rgba(56, 189, 248, 0.25);
          color: #38bdf8;
          text-decoration: none;
          box-shadow: none !important;
          transition: all 0.15s ease;
        }
        .social-tag span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .social-tag svg {
          flex-shrink: 0;
        }

        .social-tag:hover {
          background: rgba(56, 189, 248, 0.2);
          border-color: #38bdf8;
        }

        html[data-theme="light"] .social-tag,
        [data-theme="light"] .social-tag {
          background: #eff6ff !important;
          border: 1px solid #bfdbfe !important;
          color: #2563eb !important;
          box-shadow: none !important;
        }

        html[data-theme="light"] .social-tag:hover,
        [data-theme="light"] .social-tag:hover {
          background: #dbeafe !important;
          border-color: #93c5fd !important;
        }

        /* Status Badges */
        .status-badge {
          min-width: 82px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 24px;
          padding: 0 8px;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          white-space: nowrap;
          box-sizing: border-box;
          text-align: center;
        }

        .badge-open {
          background: rgba(56, 189, 248, 0.15);
          color: #38bdf8;
          border: 1px solid rgba(56, 189, 248, 0.3);
        }
        .badge-passive {
          background: rgba(100, 116, 139, 0.2);
          color: #94a3b8;
          border: 1px solid rgba(100, 116, 139, 0.3);
        }
        .badge-replied {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        [data-theme="light"] .badge-open {
          background: #e0f2fe;
          color: #0284c7;
          border: 1px solid #bae6fd;
        }
        [data-theme="light"] .badge-passive {
          background: #f1f5f9;
          color: #64748b;
          border: 1px solid #e2e8f0;
        }
        [data-theme="light"] .badge-replied {
          background: #dcfce7;
          color: #15803d;
          border: 1px solid #bbf7d0;
        }

        /* Action Buttons in Table */
        .action-cell {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 4px;
        }

        /* Trash Action Button */
        .trash-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          color: #94a3b8;
          padding: 6px;
          border-radius: 6px;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.15); }
        .trash-btn svg { width: 16px; height: 16px; }

        html[data-theme="light"] .trash-btn,
        [data-theme="light"] .trash-btn {
          color: #94a3b8;
        }
        html[data-theme="light"] .trash-btn:hover,
        [data-theme="light"] .trash-btn:hover {
          color: #ef4444;
          background: #fee2e2;
        }

        /* Loaders & Empty State */
        .loading-container {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          min-height: 250px;
          gap: 12px;
        }
        .spinner {
          border: 3px solid #1e2638;
          border-top: 3px solid #d946ef;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          animation: spin 1s linear infinite;
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

        [data-theme="light"] .spinner {
          border-color: #e2e8f0;
          border-top-color: #d946ef;
        }

        .empty-state {
          padding: 60px 20px;
          text-align: center;
          color: #64748b;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .empty-icon {
          width: 44px;
          height: 44px;
          color: #334155;
          margin-bottom: 4px;
        }

        [data-theme="light"] .empty-icon { color: #94a3b8; }

        .empty-title {
          font-size: 15px;
          font-weight: 700;
          color: #ffffff;
        }

        [data-theme="light"] .empty-title { color: #0f172a; }

        .empty-subtitle {
          font-size: 12.5px;
          color: #64748b;
        }

        /* Pagination */
        .pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 16px;
          border-top: 1px solid #1e2638;
          background: #0f1422;
          font-size: 12px;
          color: #94a3b8;
          flex-shrink: 0;
        }

        [data-theme="light"] .pagination {
          background: #ffffff;
          border-top-color: #e2e8f0;
          color: #64748b;
        }

        .page-btn {
          padding: 5px 12px;
          border: 1px solid #263044;
          background: #131827;
          border-radius: 6px;
          color: #94a3b8;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          transition: all 0.2s;
        }

        .page-btn:hover:not(:disabled) {
          background: #1e293b;
          color: #ffffff;
          border-color: #d946ef;
        }

        [data-theme="light"] .page-btn {
          background: #ffffff;
          border-color: #cbd5e1;
          color: #334155;
        }

        [data-theme="light"] .page-btn:hover:not(:disabled) {
          background: #f8fafc;
          color: #0f172a;
          border-color: #d946ef;
        }

        .page-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        /* Responsive Grid */
        @media (max-width: 1023px) {
          .stat-cards {
            grid-template-columns: repeat(2, 1fr);
          }
          .filter-bar {
            padding: 12px;
            gap: 10px;
            border-radius: 10px;
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            height: auto;
          }
          .filter-group-left,
          .filter-group-right {
            display: contents !important;
          }
          .filter-input.name,
          .filter-input.email,
          .filter-dropdown-wrapper,
          .export-btn {
            width: 100% !important;
            min-width: 0 !important;
            grid-column: span 1 !important;
            justify-content: center;
          }
          .status-dropdown-menu {
            width: 100% !important;
          }
        }

        /* View Selector Dropdown */
        .view-dropdown {
          height: 30px;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 8px;
          padding: 0 10px;
          font-size: 12px;
          font-weight: 600;
          color: #f8fafc;
          cursor: pointer;
          outline: none;
          transition: all 0.2s;
          box-sizing: border-box;
          display: inline-flex;
          align-items: center;
        }
        .view-dropdown:hover { border-color: #d946ef; background: #1a2236; }
        .view-dropdown option { background: #131827; color: #ffffff; }

        html[data-theme="light"] .view-dropdown,
        [data-theme="light"] .view-dropdown {
          background: #ffffff !important;
          border-color: #cbd5e1 !important;
          color: #334155 !important;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
        }
        html[data-theme="light"] .view-dropdown:hover,
        [data-theme="light"] .view-dropdown:hover {
          background: #f8fafc !important;
          border-color: #d946ef !important;
        }
        html[data-theme="light"] .view-dropdown option,
        [data-theme="light"] .view-dropdown option {
          background: #ffffff !important;
          color: #0f172a !important;
        }

        /* Kanban View Styles */
        .kanban-board {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          padding: 16px;
          flex: 1;
          min-height: 0;
        }
        .kanban-column {
          flex: 0 0 300px;
          background: #131827;
          border: 1px solid #1e2638;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          max-height: 100%;
          overflow: hidden;
        }
        html[data-theme="light"] .kanban-column,
        [data-theme="light"] .kanban-column {
          background: #ffffff !important;
          border: 1px solid #e2e8f0 !important;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
        }
        .column-header {
          padding: 12px 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 700;
          font-size: 13px;
          border-bottom: 1px solid #1e2638;
          color: #ffffff;
        }
        html[data-theme="light"] .column-header,
        [data-theme="light"] .column-header {
          border-bottom: 1px solid #e2e8f0 !important;
          color: #0f172a !important;
          background: #f8fafc !important;
        }
        .column-count {
          background: rgba(255, 255, 255, 0.1);
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 11px;
          color: #94a3b8;
        }
        html[data-theme="light"] .column-count,
        [data-theme="light"] .column-count {
          background: #e2e8f0 !important;
          color: #475569 !important;
        }
        .column-cards {
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          overflow-y: auto;
          flex: 1;
        }
        .kanban-card {
          background: #182032;
          border: 1px solid #232d42;
          border-radius: 10px;
          padding: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .kanban-card:hover {
          transform: translateY(-2px);
          border-color: #d946ef;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
        }
        html[data-theme="light"] .kanban-card,
        [data-theme="light"] .kanban-card {
          background: #f8fafc !important;
          border: 1px solid #e2e8f0 !important;
        }
        html[data-theme="light"] .kanban-card:hover,
        [data-theme="light"] .kanban-card:hover {
          background: #ffffff !important;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08) !important;
        }
        .kanban-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        .kanban-card-content {
          flex: 1;
          min-width: 0;
        }
        .kanban-card-title {
          font-size: 13.5px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 4px;
        }
        html[data-theme="light"] .kanban-card-title,
        [data-theme="light"] .kanban-card-title { color: #0f172a !important; }
        .kanban-card-subtitle {
          font-size: 12px;
          color: #94a3b8;
          margin-bottom: 4px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        html[data-theme="light"] .kanban-card-subtitle,
        [data-theme="light"] .kanban-card-subtitle { color: #64748b !important; }
        .kanban-card-value {
          font-size: 11px;
          color: #38bdf8;
          font-weight: 600;
        }
        html[data-theme="light"] .kanban-card-value,
        [data-theme="light"] .kanban-card-value { color: #0284c7 !important; }
        .delete-btn-small {
          background: transparent;
          border: none;
          cursor: pointer;
          color: #64748b;
          padding: 4px;
          border-radius: 4px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .delete-btn-small:hover {
          color: #ef4444;
          background: rgba(239, 68, 68, 0.15);
        }

        /* Card View Styles */
        .card-view-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
          padding: 16px;
          width: 100%;
          box-sizing: border-box;
        }
        .contact-card {
          background: #151b2b;
          border: 1px solid #1e2638;
          border-radius: 12px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .contact-card:hover {
          transform: translateY(-2px);
          border-color: #3b82f6;
          box-shadow: 0 8px 20px rgba(0,0,0,0.2);
        }
        html[data-theme="light"] .contact-card,
        [data-theme="light"] .contact-card {
          background: #ffffff !important;
          border: 1px solid #e2e8f0 !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05) !important;
        }
        html[data-theme="light"] .contact-card:hover,
        [data-theme="light"] .contact-card:hover {
          border-color: #3b82f6 !important;
          box-shadow: 0 6px 16px rgba(0,0,0,0.1) !important;
        }
        .contact-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
          gap: 8px;
        }
        .contact-card-title {
          font-size: 15px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 2px;
        }
        html[data-theme="light"] .contact-card-title,
        [data-theme="light"] .contact-card-title { color: #0f172a !important; }
        .contact-card-detail {
          font-size: 12px;
          color: #94a3b8;
          display: flex;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 6px;
        }
        html[data-theme="light"] .contact-card-detail,
        [data-theme="light"] .contact-card-detail { color: #64748b !important; }
        .contact-card-footer {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #1e2638;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        html[data-theme="light"] .contact-card-footer,
        [data-theme="light"] .contact-card-footer { border-top-color: #e2e8f0 !important; }

        /* Report View Styles */
        .report-view-container {
          background: #151b2b;
          border: 1px solid #1e2638;
          border-radius: 12px;
          padding: 16px;
          overflow-x: auto;
          width: 100%;
          box-sizing: border-box;
          flex: 1;
        }
        html[data-theme="light"] .report-view-container,
        [data-theme="light"] .report-view-container {
          background: #ffffff !important;
          border-color: #e2e8f0 !important;
        }
        .report-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
          white-space: nowrap;
        }
        .report-table th, .report-table td {
          padding: 10px 14px;
          text-align: left;
          border-bottom: 1px solid #1e2638;
          color: #94a3b8;
        }
        html[data-theme="light"] .report-table th,
        html[data-theme="light"] .report-table td,
        [data-theme="light"] .report-table th,
        [data-theme="light"] .report-table td {
          border-bottom-color: #e2e8f0 !important;
          color: #475569 !important;
        }
        .report-table th {
          font-weight: 700;
          color: #ffffff;
          text-transform: uppercase;
          font-size: 11px;
          letter-spacing: 0.05em;
        }
        html[data-theme="light"] .report-table th,
        [data-theme="light"] .report-table th { color: #0f172a !important; }
        .report-table tr:hover td {
          background: rgba(255,255,255,0.02);
        }
        html[data-theme="light"] .report-table tr:hover td,
        [data-theme="light"] .report-table tr:hover td { background: #f8fafc !important; }

        @media (max-width: 768px) {
          .desktop-only { display: none !important; }
          .main-content { padding: 14px; gap: 12px; }
          .page-action-bar { 
            flex-direction: row !important; 
            align-items: center !important; 
            justify-content: space-between !important; 
            gap: 10px; 
          }
          .page-title { font-size: 20px; }
          .page-subtitle { font-size: 12px; }
        }

        @media (max-width: 599px) {
          .main-content { padding: 10px 8px; gap: 10px; }
          .page-title { font-size: 17px; }
          .stat-cards {
            grid-template-columns: 1fr;
          }
          .primary-btn-3d .button-inner { height: 28px !important; padding: 0 10px !important; }
          .primary-btn-3d .button-inner span { font-size: 11px !important; gap: 4px !important; }
          .filter-bar { 
            grid-template-columns: 1fr !important;
            padding: 10px; 
            gap: 8px; 
          }
          .search-input-wrap {
            grid-column: span 1 !important;
          }
        }
      `}</style>

      <div className="app-container">
        <div className="main-content">
          {/* Header Section */}
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">Contacts</h1>
              <span className="page-subtitle">
                Manage customer profiles, relation mappings, and networks
              </span>
            </div>

            <div className="action-group">
              <button className="icon-btn" onClick={fetchContactsRegistry} title="Refresh">
                <RefreshCw size={15} />
              </button>

              <select
                className="view-dropdown desktop-only"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              {selectedContacts.length > 0 && (
                <button
                  title="Delete Selected"
                  onClick={handleDeleteSelected}
                  className="bulk-delete-btn"
                >
                  <Trash2 size={13} />
                  Delete ({selectedContacts.length})
                </button>
              )}

              <button className="primary-btn-3d" onClick={() => navigate('/create-contact')}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={12} strokeWidth={3} />
                      Add New Contact
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group-left">
              <input
                type="text"
                className="filter-input name"
                placeholder="Name..."
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
              />
              <input
                type="text"
                className="filter-input email"
                placeholder="Email..."
                value={emailFilter}
                onChange={(e) => setEmailFilter(e.target.value)}
              />
            </div>

            <div className="filter-group-right">
              <FilterDropdown
                value={filterStatus}
                options={statusOptions}
                onChange={(val) => setFilterStatus(val)}
                minWidth="145px"
                align="right"
              />
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="error-banner">
              <span>⚠️ {error}</span>
              <button onClick={() => setError('')} style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '18px', cursor: 'pointer', lineHeight: 1 }}>—</button>
            </div>
          )}

          {/* Table Card */}
          <div className="table-wrapper">
            <div className="table-card">
              <div className="table-scroll-container">
                {loading ? (
                  <div className="loading-container">
                    <div className="spinner" />
                    <span style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>Loading contacts...</span>
                  </div>
                ) : (
                  <>
                    {/* 1. TABLE VIEW */}
                    {viewMode === "table" && (
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th className="col-checkbox">
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                onChange={handleSelectAll}
                                checked={filteredContacts.length > 0 && filteredContacts.every((c) => selectedContacts.includes(c.id))}
                              />
                            </th>
                            <th style={{ width: '24%' }}>Name</th>
                            <th style={{ width: '22%' }}>Email</th>
                            <th style={{ width: '20%' }}>Number</th>
                            <th style={{ width: '16%' }}>Social Links</th>
                            <th style={{ width: '10%' }}>Status</th>
                            <th className="col-actions">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredContacts.length === 0 ? (
                            <tr>
                              <td colSpan="7">
                                <div className="empty-state">
                                  <HelpCircle className="empty-icon" strokeWidth={1.5} />
                                  <span className="empty-title">No contacts found</span>
                                  <span className="empty-subtitle">
                                    {nameFilter || emailFilter || filterStatus !== 'all'
                                      ? 'No matching contacts found for current filters.'
                                      : 'Click "Add New Contact" to create your first contact.'}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            filteredContacts.map((contact) => (
                              <tr key={contact.id} onClick={() => navigate(`/contact-list/${contact.id}`)}>
                                <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                  <input
                                    type="checkbox"
                                    className="row-checkbox"
                                    checked={selectedContacts.includes(contact.id)}
                                    onChange={(e) => handleSelectContact(e, contact.id)}
                                  />
                                </td>
                                <td>
                                  <div className="contact-identity">
                                    <div className="contact-icon-box">
                                      <User size={17} />
                                    </div>
                                    <div className="contact-info">
                                      <div className="contact-name">
                                        {contact.first_name} {contact.middle_name ? contact.middle_name + ' ' : ''}{contact.last_name}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <span>{contact.email_address || '—'}</span>
                                </td>
                                <td>
                                  {contact.phone_numbers && contact.phone_numbers.length > 0 ? (
                                    <span>
                                      {contact.phone_numbers.map(p => p.phone_number).filter(Boolean).join(', ') || '—'}
                                    </span>
                                  ) : (
                                    <span style={{ color: '#64748b' }}>—</span>
                                  )}
                                </td>
                                <td>
                                  {contact.social_links && contact.social_links.length > 0 ? (
                                    <div className="social-badge-list">
                                      {contact.social_links.map((s, sIdx) => (
                                        <a
                                          key={sIdx}
                                          href={s.profile_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="social-tag"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <span>{s.platform}</span>
                                          <ExternalLink size={10} />
                                        </a>
                                      ))}
                                    </div>
                                  ) : (
                                    <span style={{ color: '#64748b' }}>—</span>
                                  )}
                                </td>
                                <td>
                                  <span className={`status-badge ${
                                    contact.status === 'Open' ? 'badge-open' : 
                                    contact.status === 'Passive' ? 'badge-passive' : 'badge-replied'
                                  }`}>
                                    {contact.status}
                                  </span>
                                </td>
                                <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    className="trash-btn"
                                    onClick={(e) => deleteContact(e, contact.id)}
                                    title="Delete Contact"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    )}

                    {/* 2. CARD VIEW */}
                    {viewMode === "card" && (
                      filteredContacts.length === 0 ? (
                        <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                          <HelpCircle className="empty-icon" strokeWidth={1.5} />
                          <span className="empty-title">No contacts found</span>
                          <span className="empty-subtitle">
                            {nameFilter || emailFilter || filterStatus !== 'all'
                              ? 'No matching contacts found for current filters.'
                              : 'Click "Add New Contact" to create your first contact.'}
                          </span>
                        </div>
                      ) : (
                        <div className="card-view-grid">
                          {filteredContacts.map((contact) => (
                            <div
                              key={contact.id}
                              className="contact-card"
                              onClick={() => navigate(`/contact-list/${contact.id}`)}
                            >
                              <div className="contact-card-header">
                                <div className="contact-identity">
                                  <div className="contact-icon-box">
                                    <User size={17} />
                                  </div>
                                  <div className="contact-card-title">
                                    {contact.first_name} {contact.middle_name ? contact.middle_name + ' ' : ''}{contact.last_name}
                                  </div>
                                </div>
                                <span className={`status-badge ${
                                  contact.status === 'Open' ? 'badge-open' : 
                                  contact.status === 'Passive' ? 'badge-passive' : 'badge-replied'
                                }`}>
                                  {contact.status}
                                </span>
                              </div>
                              <div className="contact-card-detail">
                                <span>Email:</span>
                                <span style={{ fontWeight: 600 }}>{contact.email_address || '—'}</span>
                              </div>
                              <div className="contact-card-detail">
                                <span>Number:</span>
                                <span>
                                  {contact.phone_numbers && contact.phone_numbers.length > 0
                                    ? (contact.phone_numbers.map(p => p.phone_number).filter(Boolean).join(', ') || '—')
                                    : '—'}
                                </span>
                              </div>
                              <div className="contact-card-footer">
                                <div className="social-badge-list">
                                  {contact.social_links && contact.social_links.length > 0 ? (
                                    contact.social_links.map((s, sIdx) => (
                                      <a
                                        key={sIdx}
                                        href={s.profile_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="social-tag"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <span>{s.platform}</span>
                                        <ExternalLink size={10} />
                                      </a>
                                    ))
                                  ) : (
                                    <span style={{ fontSize: '12px', color: '#64748b' }}>No social links</span>
                                  )}
                                </div>
                                <button
                                  className="trash-btn"
                                  onClick={(e) => deleteContact(e, contact.id)}
                                  title="Delete Contact"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* 3. KANBAN VIEW */}
                    {viewMode === "kanban" && (
                      filteredContacts.length === 0 ? (
                        <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                          <HelpCircle className="empty-icon" strokeWidth={1.5} />
                          <span className="empty-title">No contacts found</span>
                          <span className="empty-subtitle">
                            {nameFilter || emailFilter || filterStatus !== 'all'
                              ? 'No matching contacts found for current filters.'
                              : 'Click "Add New Contact" to create your first contact.'}
                          </span>
                        </div>
                      ) : (
                        <div className="kanban-board">
                          {Object.entries(kanbanColumns).map(([statusName, statusContacts]) => (
                            <div key={statusName} className="kanban-column">
                              <div className="column-header">
                                <span>{statusName}</span>
                                <span className="column-count">{statusContacts.length}</span>
                              </div>
                              <div className="column-cards">
                                {statusContacts.length === 0 ? (
                                  <div style={{ padding: "24px 12px", textAlign: "center", color: "#64748b", fontSize: "12px" }}>
                                    No {statusName.toLowerCase()} contacts
                                  </div>
                                ) : (
                                  statusContacts.map((contact) => (
                                    <div
                                      key={contact.id}
                                      className="kanban-card"
                                      onClick={() => navigate(`/contact-list/${contact.id}`)}
                                    >
                                      <div className="kanban-card-header">
                                        <div className="kanban-card-content">
                                          <div className="kanban-card-title">
                                            {contact.first_name} {contact.middle_name ? contact.middle_name + ' ' : ''}{contact.last_name}
                                          </div>
                                          <div className="kanban-card-subtitle">{contact.email_address || '—'}</div>
                                          <div className="kanban-card-value">
                                            {contact.phone_numbers && contact.phone_numbers.length > 0
                                              ? (contact.phone_numbers.map(p => p.phone_number).filter(Boolean).join(', ') || '—')
                                              : '—'}
                                          </div>
                                        </div>
                                        <button
                                          className="delete-btn-small"
                                          title="Delete Contact"
                                          onClick={(e) => deleteContact(e, contact.id)}
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      </div>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* 4. REPORT VIEW */}
                    {viewMode === "report" && (
                      filteredContacts.length === 0 ? (
                        <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                          <HelpCircle className="empty-icon" strokeWidth={1.5} />
                          <span className="empty-title">No contacts found</span>
                          <span className="empty-subtitle">
                            {nameFilter || emailFilter || filterStatus !== 'all'
                              ? 'No matching contacts found for current filters.'
                              : 'Click "Add New Contact" to create your first contact.'}
                          </span>
                        </div>
                      ) : (
                        <div className="report-view-container">
                          <table className="report-table">
                            <thead>
                              <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Number</th>
                                <th>Social Links</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredContacts.map((contact) => (
                                <tr
                                  key={contact.id}
                                  onClick={() => navigate(`/contact-list/${contact.id}`)}
                                  style={{ cursor: "pointer" }}
                                >
                                  <td style={{ fontWeight: 600 }}>
                                    {contact.first_name} {contact.middle_name ? contact.middle_name + ' ' : ''}{contact.last_name}
                                  </td>
                                  <td>{contact.email_address || '—'}</td>
                                  <td>
                                    {contact.phone_numbers && contact.phone_numbers.length > 0
                                      ? (contact.phone_numbers.map(p => p.phone_number).filter(Boolean).join(', ') || '—')
                                      : '—'}
                                  </td>
                                  <td>
                                    {contact.social_links && contact.social_links.length > 0
                                      ? contact.social_links.map(s => s.platform).join(', ')
                                      : '—'}
                                  </td>
                                  <td>
                                    <span className={`status-badge ${
                                      contact.status === 'Open' ? 'badge-open' : 
                                      contact.status === 'Passive' ? 'badge-passive' : 'badge-replied'
                                    }`}>
                                      {contact.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )
                    )}
                  </>
                )}
              </div>

              {/* Pagination Bar (only in table view) */}
              {!loading && viewMode === "table" && (
                <div className="pagination">
                  <PageSizeSelector value={recordsPerPage} onChange={setRecordsPerPage} onPageReset={() => setCurrentPage(1)} />
                  {totalPages > 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button 
                        className="page-btn"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                      >
                        Previous
                      </button>
                      <span style={{ fontSize: '12px', fontWeight: 600 }}>
                        Page {currentPage} of {totalPages}
                      </span>
                      <button 
                        className="page-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
