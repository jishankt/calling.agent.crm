import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserCheck,
  Search,
  Plus,
  Trash2,
  Edit2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Star,
  Layers,
  GitBranch,
  Shield,
  Users
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const css = `
  .upm-container {
    padding: 32px;
    max-width: 1600px;
    margin: 0 auto;
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #f1f5f9;
    min-height: calc(100vh - 64px);
  }
  html[data-theme="light"] .upm-container {
    color: #0f172a;
  }
  .upm-header {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 16px;
    padding: 24px 28px;
    margin-bottom: 24px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
  }
  html[data-theme="light"] .upm-header {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
  }
  .upm-title-area {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .upm-title-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(59, 130, 246, 0.2));
    border: 1px solid rgba(16, 185, 129, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #34d399;
  }
  html[data-theme="light"] .upm-title-icon {
    background: #ecfdf5;
    border-color: #a7f3d0;
    color: #059669;
  }
  .upm-title {
    font-size: 24px;
    font-weight: 700;
    margin: 0;
    letter-spacing: -0.02em;
    color: #ffffff;
  }
  html[data-theme="light"] .upm-title {
    color: #0f172a;
  }
  .upm-subtitle {
    margin: 4px 0 0;
    font-size: 13px;
    color: #94a3b8;
  }
  html[data-theme="light"] .upm-subtitle {
    color: #64748b;
  }
  .upm-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  }
  .upm-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 16px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
    transition: all 0.15s ease;
  }
  .upm-btn-primary {
    background: #099268;
    color: #ffffff;
  }
  .upm-btn-primary:hover {
    background: #087f5b;
  }
  .upm-btn-secondary {
    background: #1e293b;
    color: #e2e8f0;
    border-color: #334155;
  }
  .upm-btn-secondary:hover {
    background: #334155;
  }
  html[data-theme="light"] .upm-btn-secondary {
    background: #f8fafc;
    color: #1e293b;
    border-color: #cbd5e1;
  }
  html[data-theme="light"] .upm-btn-secondary:hover {
    background: #f1f5f9;
  }
  .upm-toolbar {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 14px;
    padding: 16px 20px;
    margin-bottom: 20px;
    display: grid;
    grid-template-columns: 2fr 1fr 1fr 1fr auto;
    gap: 12px;
    align-items: center;
  }
  html[data-theme="light"] .upm-toolbar {
    background: #ffffff;
    border-color: #e2e8f0;
  }
  @media (max-width: 1024px) {
    .upm-toolbar {
      grid-template-columns: 1fr 1fr;
    }
  }
  .upm-input-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }
  .upm-input-icon {
    position: absolute;
    left: 12px;
    color: #64748b;
    pointer-events: none;
  }
  .upm-input, .upm-select {
    width: 100%;
    padding: 9px 12px;
    border-radius: 9px;
    border: 1px solid #334155;
    background: #0f172a;
    color: #f1f5f9;
    font-size: 13px;
    outline: none;
  }
  .upm-input.with-icon {
    padding-left: 36px;
  }
  html[data-theme="light"] .upm-input,
  html[data-theme="light"] .upm-select {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #0f172a;
  }
  .upm-input:focus, .upm-select:focus {
    border-color: #10b981;
  }
  .upm-card {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 16px;
    overflow: hidden;
  }
  html[data-theme="light"] .upm-card {
    background: #ffffff;
    border-color: #e2e8f0;
  }
  .upm-table-wrap {
    overflow-x: auto;
  }
  .upm-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .upm-table th {
    text-align: left;
    padding: 13px 16px;
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    border-bottom: 1px solid #1f2937;
    background: #0f172a;
  }
  html[data-theme="light"] .upm-table th {
    background: #f8fafc;
    color: #475569;
    border-bottom-color: #e2e8f0;
  }
  .upm-table td {
    padding: 13px 16px;
    border-bottom: 1px solid #1f2937;
    vertical-align: middle;
  }
  html[data-theme="light"] .upm-table td {
    border-bottom-color: #f1f5f9;
  }
  .upm-table tr:hover td {
    background: rgba(255, 255, 255, 0.02);
  }
  html[data-theme="light"] .upm-table tr:hover td {
    background: #f8fafc;
  }
  .upm-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
  }
  .upm-badge-blue {
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
    border: 1px solid rgba(59, 130, 246, 0.3);
  }
  html[data-theme="light"] .upm-badge-blue {
    background: #eff6ff;
    color: #2563eb;
    border-color: #bfdbfe;
  }
  .upm-badge-green {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border: 1px solid rgba(16, 185, 129, 0.3);
  }
  html[data-theme="light"] .upm-badge-green {
    background: #ecfdf5;
    color: #059669;
    border-color: #a7f3d0;
  }
  .upm-badge-amber {
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
    border: 1px solid rgba(245, 158, 11, 0.3);
  }
  html[data-theme="light"] .upm-badge-amber {
    background: #fffbeb;
    color: #d97706;
    border-color: #fde68a;
  }
  .upm-badge-slate {
    background: rgba(148, 163, 184, 0.15);
    color: #94a3b8;
    border: 1px solid rgba(148, 163, 184, 0.25);
  }
  html[data-theme="light"] .upm-badge-slate {
    background: #f1f5f9;
    color: #475569;
    border-color: #cbd5e1;
  }
  .upm-icon-btn {
    background: transparent;
    border: 1px solid #334155;
    color: #cbd5e1;
    border-radius: 8px;
    padding: 6px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .upm-icon-btn:hover {
    background: #1e293b;
  }
  .upm-icon-btn.danger:hover {
    border-color: #ef4444;
    color: #ef4444;
  }
  html[data-theme="light"] .upm-icon-btn {
    border-color: #cbd5e1;
    color: #475569;
  }
  html[data-theme="light"] .upm-icon-btn:hover {
    background: #f1f5f9;
  }
  .upm-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.65);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 16px;
  }
  .upm-modal {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 16px;
    width: 100%;
    max-width: 560px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  }
  html[data-theme="light"] .upm-modal {
    background: #ffffff;
    border-color: #e2e8f0;
  }
  .upm-modal-header {
    padding: 18px 22px;
    border-bottom: 1px solid #1f2937;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  html[data-theme="light"] .upm-modal-header {
    border-bottom-color: #e2e8f0;
  }
  .upm-modal-body {
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .upm-field label {
    display: block;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 6px;
    color: #cbd5e1;
  }
  html[data-theme="light"] .upm-field label {
    color: #334155;
  }
  .upm-checkbox-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid #1f2937;
    background: #0f172a;
    cursor: pointer;
  }
  html[data-theme="light"] .upm-checkbox-row {
    background: #f8fafc;
    border-color: #e2e8f0;
  }
  .upm-checkbox-row input {
    margin-top: 3px;
    accent-color: #099268;
  }
  .upm-checkbox-title {
    font-size: 13px;
    font-weight: 600;
  }
  .upm-checkbox-desc {
    font-size: 12px;
    color: #94a3b8;
    margin-top: 2px;
  }
  .upm-modal-footer {
    padding: 16px 22px;
    border-top: 1px solid #1f2937;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
  html[data-theme="light"] .upm-modal-footer {
    border-top-color: #e2e8f0;
  }
  .upm-alert {
    padding: 12px 16px;
    border-radius: 10px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
  }
  .upm-alert-error {
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid rgba(239, 68, 68, 0.35);
    color: #fca5a5;
  }
  html[data-theme="light"] .upm-alert-error {
    background: #fef2f2;
    border-color: #fecaca;
    color: #b91c1c;
  }
  .upm-alert-success {
    background: rgba(16, 185, 129, 0.15);
    border: 1px solid rgba(16, 185, 129, 0.35);
    color: #6ee7b7;
  }
  html[data-theme="light"] .upm-alert-success {
    background: #ecfdf5;
    border-color: #a7f3d0;
    color: #047857;
  }
`;

const EMPTY_FORM = {
  user: "",
  allow: "Company",
  for_value: "",
  is_default: false,
  apply_to_all_doctypes: true,
  applicable_for: "",
  hide_descendants: false,
};

export default function UserPermissionManager() {
  const navigate = useNavigate();
  const [permissions, setPermissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [doctypes, setDoctypes] = useState([]);
  const [forValueOptions, setForValueOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [filterUser, setFilterUser] = useState("");
  const [filterAllow, setFilterAllow] = useState("");
  const [filterApplicable, setFilterApplicable] = useState("");

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Bulk Assign Modal
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkUsers, setBulkUsers] = useState([]);
  const [bulkAllow, setBulkAllow] = useState("Company");
  const [bulkValuesText, setBulkValuesText] = useState("");
  const [bulkDefault, setBulkDefault] = useState(false);
  const [bulkApplyAll, setBulkApplyAll] = useState(true);
  const [bulkApplicableFor, setBulkApplicableFor] = useState("");
  const [bulkHideDesc, setBulkHideDesc] = useState(false);

  const authHeaders = () => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const headers = authHeaders();
      const [permRes, dtRes, usrRes] = await Promise.all([
        fetch(`${API_BASE_URL}/user-permissions`, { headers }),
        fetch(`${API_BASE_URL}/user-permissions/doctypes`, { headers }),
        fetch(`${API_BASE_URL}/users`, { headers }),
      ]);

      if (permRes.ok) {
        const data = await permRes.json();
        setPermissions(Array.isArray(data) ? data : []);
      } else {
        const errData = await permRes.json().catch(() => ({}));
        setError(errData.detail || "Failed to load User Permissions.");
      }

      if (dtRes.ok) {
        const dtData = await dtRes.json();
        setDoctypes(Array.isArray(dtData?.doctypes) ? dtData.doctypes : []);
      }

      if (usrRes.ok) {
        const uData = await usrRes.json();
        const list = Array.isArray(uData) ? uData : uData?.users || uData?.data || [];
        setUsers(list);
      }
    } catch (e) {
      setError("Network error while loading User Permissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const loadForValueOptions = async (allowDt) => {
    if (!allowDt) {
      setForValueOptions([]);
      return;
    }
    try {
      const res = await fetch(
        `${API_BASE_URL}/user-permissions/for-values/${encodeURIComponent(allowDt)}`,
        { headers: authHeaders() }
      );
      if (res.ok) {
        const data = await res.json();
        setForValueOptions(Array.isArray(data?.options) ? data.options : []);
      } else {
        setForValueOptions([]);
      }
    } catch {
      setForValueOptions([]);
    }
  };

  useEffect(() => {
    if (modalOpen && form.allow) {
      loadForValueOptions(form.allow);
    }
  }, [modalOpen, form.allow]);

  const filteredPermissions = useMemo(() => {
    const s = search.trim().toLowerCase();
    return permissions.filter((p) => {
      if (filterUser && p.user.toLowerCase() !== filterUser.toLowerCase()) return false;
      if (filterAllow && p.allow.toLowerCase() !== filterAllow.toLowerCase()) return false;
      if (filterApplicable && (p.applicable_for || "").toLowerCase() !== filterApplicable.toLowerCase()) {
        return false;
      }
      if (s) {
        const hay = `${p.user} ${p.allow} ${p.for_value} ${p.applicable_for || ""}`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
  }, [permissions, search, filterUser, filterAllow, filterApplicable]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      user: users[0]?.email || "",
      allow: doctypes.includes("Company") ? "Company" : doctypes[0] || "Company",
    });
    setModalOpen(true);
  };

  const openEditModal = (perm) => {
    setEditingId(perm.id);
    setForm({
      user: perm.user || "",
      allow: perm.allow || "Company",
      for_value: perm.for_value || "",
      is_default: !!perm.is_default,
      apply_to_all_doctypes: perm.apply_to_all_doctypes !== false,
      applicable_for: perm.applicable_for || "",
      hide_descendants: !!perm.hide_descendants,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const payload = {
        ...form,
        applicable_for: form.apply_to_all_doctypes ? null : form.applicable_for || null,
      };
      const url = editingId
        ? `${API_BASE_URL}/user-permissions/${editingId}`
        : `${API_BASE_URL}/user-permissions`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.detail || "Failed to save User Permission.");
        return;
      }

      setModalOpen(false);
      setSuccess(editingId ? "User Permission updated." : "User Permission created.");
      fetchAll();
    } catch {
      setError("Network error while saving User Permission.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this User Permission rule?")) return;
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE_URL}/user-permissions/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Failed to delete User Permission.");
        return;
      }
      setSuccess("User Permission deleted.");
      setPermissions((prev) => prev.filter((p) => p.id !== id));
    } catch {
      setError("Network error while deleting User Permission.");
    }
  };

  const handleBulkSave = async (e) => {
    e.preventDefault();
    const values = bulkValuesText
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
    if (!bulkUsers.length || !values.length) {
      setError("Select at least one user and provide at least one For Value.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE_URL}/user-permissions/bulk`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          users: bulkUsers,
          allow: bulkAllow,
          for_values: values,
          is_default: bulkDefault,
          apply_to_all_doctypes: bulkApplyAll,
          applicable_for: bulkApplyAll ? null : bulkApplicableFor || null,
          hide_descendants: bulkHideDesc,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.detail || "Bulk assignment failed.");
        return;
      }
      setBulkOpen(false);
      setSuccess(`Bulk assignment complete: ${data.created || 0} created, ${data.skipped || 0} skipped.`);
      fetchAll();
    } catch {
      setError("Network error during bulk assignment.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="upm-container">
      <style>{css}</style>

      <div className="upm-header">
        <div className="upm-title-area">
          <div className="upm-title-icon">
            <UserCheck size={24} />
          </div>
          <div>
            <h1 className="upm-title">User Permission</h1>
            <p className="upm-subtitle">
              Record-level access control (ERPNext/Frappe): restrict users to specific Company, Territory, Customer, or Warehouse records.
            </p>
          </div>
        </div>

        <div className="upm-actions">
          <button
            type="button"
            className="upm-btn upm-btn-secondary"
            onClick={() => navigate("/settings/role-permissions")}
          >
            <Shield size={16} />
            Role Permissions
          </button>
          <button
            type="button"
            className="upm-btn upm-btn-secondary"
            onClick={() => {
              setBulkUsers([]);
              setBulkValuesText("");
              setBulkOpen(true);
            }}
          >
            <Users size={16} />
            Bulk Assign
          </button>
          <button type="button" className="upm-btn upm-btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            New User Permission
          </button>
        </div>
      </div>

      {error && (
        <div className="upm-alert upm-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="upm-alert upm-alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      <div className="upm-toolbar">
        <div className="upm-input-wrap">
          <Search size={16} className="upm-input-icon" />
          <input
            className="upm-input with-icon"
            placeholder="Search by user, allow DocType, or value..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="upm-select"
          value={filterUser}
          onChange={(e) => setFilterUser(e.target.value)}
        >
          <option value="">All Users</option>
          {users.map((u) => (
            <option key={u.id || u.email} value={u.email}>
              {u.email}
            </option>
          ))}
        </select>

        <select
          className="upm-select"
          value={filterAllow}
          onChange={(e) => setFilterAllow(e.target.value)}
        >
          <option value="">All Allow DocTypes</option>
          {doctypes.map((dt) => (
            <option key={dt} value={dt}>
              {dt}
            </option>
          ))}
        </select>

        <select
          className="upm-select"
          value={filterApplicable}
          onChange={(e) => setFilterApplicable(e.target.value)}
        >
          <option value="">All Target DocTypes</option>
          {doctypes.map((dt) => (
            <option key={dt} value={dt}>
              {dt}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="upm-btn upm-btn-secondary"
          onClick={fetchAll}
          title="Refresh"
        >
          <RefreshCw size={15} />
        </button>
      </div>

      <div className="upm-card">
        <div className="upm-table-wrap">
          <table className="upm-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Allow</th>
                <th>For Value</th>
                <th>Applicable Scope</th>
                <th>Is Default</th>
                <th>Hide Descendants</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "36px", color: "#94a3b8" }}>
                    Loading User Permissions...
                  </td>
                </tr>
              ) : filteredPermissions.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "36px", color: "#94a3b8" }}>
                    No User Permissions found. Click <strong>New User Permission</strong> to restrict record access.
                  </td>
                </tr>
              ) : (
                filteredPermissions.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.user}</td>
                    <td>
                      <span className="upm-badge upm-badge-blue">{p.allow}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{p.for_value}</td>
                    <td>
                      {p.apply_to_all_doctypes ? (
                        <span className="upm-badge upm-badge-green">
                          <Layers size={12} /> All DocTypes
                        </span>
                      ) : (
                        <span className="upm-badge upm-badge-amber">
                          Only: {p.applicable_for}
                        </span>
                      )}
                    </td>
                    <td>
                      {p.is_default ? (
                        <span className="upm-badge upm-badge-amber">
                          <Star size={12} /> Default
                        </span>
                      ) : (
                        <span className="upm-badge upm-badge-slate">No</span>
                      )}
                    </td>
                    <td>
                      {p.hide_descendants ? (
                        <span className="upm-badge upm-badge-slate">
                          <GitBranch size={12} /> Hidden
                        </span>
                      ) : (
                        <span className="upm-badge upm-badge-slate">Include Children</span>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "8px" }}>
                        <button
                          type="button"
                          className="upm-icon-btn"
                          onClick={() => openEditModal(p)}
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="upm-icon-btn danger"
                          onClick={() => handleDelete(p.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="upm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="upm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="upm-modal-header">
              <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700 }}>
                {editingId ? "Edit User Permission" : "New User Permission"}
              </h3>
              <button type="button" className="upm-icon-btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="upm-modal-body">
                <div className="upm-field">
                  <label>User *</label>
                  <input
                    className="upm-input"
                    list="upm-user-list"
                    required
                    placeholder="user@example.com"
                    value={form.user}
                    onChange={(e) => setForm({ ...form, user: e.target.value })}
                  />
                  <datalist id="upm-user-list">
                    {users.map((u) => (
                      <option key={u.id || u.email} value={u.email} />
                    ))}
                  </datalist>
                </div>

                <div className="upm-field">
                  <label>Allow (DocType to Restrict) *</label>
                  <select
                    className="upm-select"
                    required
                    value={form.allow}
                    onChange={(e) => setForm({ ...form, allow: e.target.value, for_value: "" })}
                  >
                    {doctypes.map((dt) => (
                      <option key={dt} value={dt}>
                        {dt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="upm-field">
                  <label>For Value (Allowed Record) *</label>
                  <input
                    className="upm-input"
                    list="upm-for-value-list"
                    required
                    placeholder={`Enter or select ${form.allow} value`}
                    value={form.for_value}
                    onChange={(e) => setForm({ ...form, for_value: e.target.value })}
                  />
                  <datalist id="upm-for-value-list">
                    {forValueOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </datalist>
                </div>

                <label className="upm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.is_default}
                    onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
                  />
                  <div>
                    <div className="upm-checkbox-title">Is Default</div>
                    <div className="upm-checkbox-desc">
                      Automatically pre-fill this value when this user creates new documents.
                    </div>
                  </div>
                </label>

                <label className="upm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.apply_to_all_doctypes}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        apply_to_all_doctypes: e.target.checked,
                        applicable_for: e.target.checked ? "" : form.applicable_for,
                      })
                    }
                  />
                  <div>
                    <div className="upm-checkbox-title">Apply To All DocTypes</div>
                    <div className="upm-checkbox-desc">
                      Applies to {form.allow} and every DocType that links to it. Uncheck to restrict a single DocType.
                    </div>
                  </div>
                </label>

                {!form.apply_to_all_doctypes && (
                  <div className="upm-field">
                    <label>Applicable For (Target DocType) *</label>
                    <select
                      className="upm-select"
                      required
                      value={form.applicable_for}
                      onChange={(e) => setForm({ ...form, applicable_for: e.target.value })}
                    >
                      <option value="">Select target DocType...</option>
                      {doctypes.map((dt) => (
                        <option key={dt} value={dt}>
                          {dt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <label className="upm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.hide_descendants}
                    onChange={(e) => setForm({ ...form, hide_descendants: e.target.checked })}
                  />
                  <div>
                    <div className="upm-checkbox-title">Hide Descendants</div>
                    <div className="upm-checkbox-desc">
                      For tree DocTypes (Territory, Cost Center, Department, Account, Warehouse), exclude child nodes.
                    </div>
                  </div>
                </label>
              </div>

              <div className="upm-modal-footer">
                <button
                  type="button"
                  className="upm-btn upm-btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="upm-btn upm-btn-primary" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Assign Modal */}
      {bulkOpen && (
        <div className="upm-modal-backdrop" onClick={() => setBulkOpen(false)}>
          <div className="upm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="upm-modal-header">
              <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700 }}>
                Bulk Assign User Permissions
              </h3>
              <button type="button" className="upm-icon-btn" onClick={() => setBulkOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleBulkSave}>
              <div className="upm-modal-body">
                <div className="upm-field">
                  <label>Users (Ctrl/Cmd+Click to select multiple) *</label>
                  <select
                    className="upm-select"
                    multiple
                    size={5}
                    value={bulkUsers}
                    onChange={(e) =>
                      setBulkUsers(Array.from(e.target.selectedOptions, (o) => o.value))
                    }
                  >
                    {users.map((u) => (
                      <option key={u.id || u.email} value={u.email}>
                        {u.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="upm-field">
                  <label>Allow DocType *</label>
                  <select
                    className="upm-select"
                    value={bulkAllow}
                    onChange={(e) => setBulkAllow(e.target.value)}
                  >
                    {doctypes.map((dt) => (
                      <option key={dt} value={dt}>
                        {dt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="upm-field">
                  <label>For Values (comma-separated) *</label>
                  <input
                    className="upm-input"
                    required
                    placeholder="e.g. North, South"
                    value={bulkValuesText}
                    onChange={(e) => setBulkValuesText(e.target.value)}
                  />
                </div>

                <label className="upm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={bulkApplyAll}
                    onChange={(e) => setBulkApplyAll(e.target.checked)}
                  />
                  <div>
                    <div className="upm-checkbox-title">Apply To All DocTypes</div>
                  </div>
                </label>

                {!bulkApplyAll && (
                  <div className="upm-field">
                    <label>Applicable For *</label>
                    <select
                      className="upm-select"
                      required
                      value={bulkApplicableFor}
                      onChange={(e) => setBulkApplicableFor(e.target.value)}
                    >
                      <option value="">Select target DocType...</option>
                      {doctypes.map((dt) => (
                        <option key={dt} value={dt}>
                          {dt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <label className="upm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={bulkDefault}
                    onChange={(e) => setBulkDefault(e.target.checked)}
                  />
                  <div>
                    <div className="upm-checkbox-title">Is Default</div>
                  </div>
                </label>

                <label className="upm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={bulkHideDesc}
                    onChange={(e) => setBulkHideDesc(e.target.checked)}
                  />
                  <div>
                    <div className="upm-checkbox-title">Hide Descendants</div>
                  </div>
                </label>
              </div>

              <div className="upm-modal-footer">
                <button
                  type="button"
                  className="upm-btn upm-btn-secondary"
                  onClick={() => setBulkOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="upm-btn upm-btn-primary" disabled={bulkSaving}>
                  {bulkSaving ? "Assigning..." : "Assign Permissions"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
