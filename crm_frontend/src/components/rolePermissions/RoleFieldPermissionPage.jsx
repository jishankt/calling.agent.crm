import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { ArrowLeft, Check } from "lucide-react";

export default function RoleFieldPermissionPage({ 
  doctype: propDoctype, 
  fields: propFields, 
  isModal, 
  onClose 
}) {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const doctype = propDoctype || params.doctype;

  const locationFields = location.state?.fields || [];
  const storedFieldsStr = localStorage.getItem('lead_permission_fields');
  const storedFields = storedFieldsStr ? JSON.parse(storedFieldsStr) : [];
  const initialFields = propFields || (locationFields.length > 0 ? locationFields : storedFields);

  const [fields, setFields] = useState(initialFields);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(() => {
    // Read from sessionStorage once on mount, then clear it
    const stored = sessionStorage.getItem('perm_page_initial_user') || "";
    if (stored) sessionStorage.removeItem('perm_page_initial_user');
    return location.state?.initialUser || location.state?.initialRole || stored;
  });
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (fields.length === 0 && doctype) {
      fetchDocTypeFields();
    }
  }, [doctype]);

  const fetchDocTypeFields = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/customisation/resolve/${encodeURIComponent(doctype)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const resolved = (data.fields || [])
          .map(f => ({
            name: f.fieldname || f.field_name || f.name,
            label: f.label || f.fieldname || f.field_name || f.name
          }))
          .filter(f => f.name && !['id', 'created_at', 'updated_at'].includes(f.name.toLowerCase()));
        if (resolved.length > 0) {
          setFields(resolved);
        }
      }
    } catch (err) {
      console.error("Failed to fetch fields for doctype", doctype, err);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.users) {
          setUsers(data.users);
        }
      }
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  useEffect(() => {
    if (selectedUser && fields.length > 0) {
      fetchFieldPermissions(selectedUser, fields);
    }
  }, [selectedUser, fields]);

  const fetchFieldPermissions = async (userId, currentFields = fields) => {
    const numericId = parseInt(userId);
    if (isNaN(numericId)) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await fetch(
        `${API_BASE_URL}/users/${numericId}/field-permissions?doctype=${doctype}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        const permsObj = {};
        const fieldList = currentFields.length > 0 ? currentFields : fields;

        // Initialize with defaults
        fieldList.forEach(f => {
          permsObj[f.name] = { field_name: f.name, is_hidden: false };
        });

        // Override with fetched data
        data.forEach(p => {
          if (permsObj[p.field_name]) {
            permsObj[p.field_name] = { ...permsObj[p.field_name], ...p };
          }
        });

        setPermissions(permsObj);
      }
    } catch (err) {
      console.error("Failed to fetch field permissions", err);
    } finally {
      setLoading(false);
    }
  };

  const togglePermission = (fieldName, type) => {
    setPermissions(prev => {
      const current = prev[fieldName] || { field_name: fieldName, is_hidden: false };
      let newValue = !current[type];

      return {
        ...prev,
        [fieldName]: {
          ...current,
          [type]: newValue
        }
      };
    });
  };

  const savePermissions = async () => {
    if (!selectedUser) {
      alert("Please select a user before saving.");
      return;
    }
    // Validate selectedUser is a valid numeric ID
    const userId = parseInt(selectedUser);
    if (isNaN(userId)) {
      alert("Invalid user selected. Please choose a user from the list.");
      return;
    }
    setSaving(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const payload = {
        doctype: doctype,
        permissions: Object.values(permissions).map(p => ({
          doctype: doctype,
          field_name: p.field_name,
          is_hidden: p.is_hidden
        }))
      };

      const res = await fetch(
        `${API_BASE_URL}/users/${userId}/field-permissions`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (res.ok) {
        alert("Permissions saved successfully!");
        if (isModal && onClose) {
          onClose();
        } else {
          navigate(-1);
        }
      } else {
        alert(`Failed to save permissions: ${res.status} ${res.statusText}`);
      }
    } catch (err) {
      console.error("Failed to save field permissions", err);
      alert("An error occurred while saving permissions.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "32px", fontFamily: "Inter, sans-serif" }}>

      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <button
          onClick={() => isModal && onClose ? onClose() : navigate(-1)}
          style={{
            background: "white", border: "1px solid #e2e8f0", borderRadius: "8px", cursor: "pointer",
            padding: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b"
          }}
          onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
          onMouseLeave={e => e.currentTarget.style.background = "white"}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: "#1e293b" }}>Field Permissions: {doctype}</h1>
          <p style={{ margin: "4px 0 0 0", fontSize: "14px", color: "#64748b" }}>Configure which fields are visible and editable based on users.</p>
        </div>
      </div>

      <div style={{
        backgroundColor: "white", borderRadius: "12px",
        boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)",
        display: "flex", flexDirection: "column", flex: 1,
        overflow: "hidden"
      }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #e2e8f0", backgroundColor: "#f8fafc", display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{ fontSize: "14px", fontWeight: 500, color: "#334155" }}>Select User:</span>
          <select
            style={{ border: "1px solid #cbd5e1", borderRadius: "8px", padding: "10px 16px", fontSize: "14px", backgroundColor: "white", minWidth: "250px", outline: "none", cursor: "pointer" }}
            value={selectedUser}
            onChange={e => setSelectedUser(e.target.value)}
          >
            <option value="">-- Choose User --</option>
            {users.map((u, i) => (
              <option key={i} value={u.id}>{u.first_name} {u.last_name || ""} ({u.email})</option>
            ))}
          </select>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "0" }}>
          {!selectedUser ? (
            <div style={{ textAlign: "center", color: "#64748b", padding: "64px 0", fontSize: "15px" }}>Select a user above to configure their permissions</div>
          ) : loading ? (
            <div style={{ textAlign: "center", color: "#64748b", padding: "64px 0", fontSize: "15px" }}>Loading field permissions...</div>
          ) : fields.length === 0 ? (
            <div style={{ textAlign: "center", color: "#64748b", padding: "64px 0", fontSize: "15px" }}>No fields provided to configure.</div>
          ) : (
            <table style={{ width: "100%", textAlign: "left", fontSize: "14px", color: "#475569", borderCollapse: "collapse" }}>
              <thead style={{ fontSize: "12px", textTransform: "uppercase", backgroundColor: "white", color: "#64748b", borderBottom: "1px solid #e2e8f0" }}>
                <tr>
                  <th style={{ padding: "16px 24px", fontWeight: 600 }}>Field Name</th>
                  <th style={{ padding: "16px 24px", fontWeight: 600, textAlign: "center", width: "120px" }}>Hide</th>
                </tr>
              </thead>
              <tbody>
                {fields.map(f => {
                  const p = permissions[f.name] || { is_hidden: false };
                  return (
                    <tr key={f.name} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "16px 24px", fontWeight: 500, color: "#1e293b" }}>{f.label}</td>
                      <td style={{ padding: "16px 24px", textAlign: "center" }}>
                        <input
                          type="checkbox"
                          checked={p.is_hidden}
                          onChange={() => togglePermission(f.name, 'is_hidden')}
                          style={{ width: "18px", height: "18px", cursor: "pointer", accentColor: "#099268" }}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        <div style={{ padding: "20px 24px", borderTop: "1px solid #e2e8f0", backgroundColor: "#f8fafc", display: "flex", justifyContent: "flex-end", gap: "12px" }}>
          <button
            onClick={() => isModal && onClose ? onClose() : navigate(-1)}
            style={{ padding: "10px 20px", border: "1px solid #cbd5e1", borderRadius: "8px", backgroundColor: "white", fontSize: "14px", fontWeight: 600, cursor: "pointer", color: "#475569" }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = "#f1f5f9"}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = "white"}
          >
            Cancel
          </button>
          <button
            onClick={savePermissions}
            disabled={!selectedUser || saving}
            style={{
              padding: "10px 24px", backgroundColor: "#099268", color: "white", border: "none", borderRadius: "8px",
              fontSize: "14px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px",
              cursor: (!selectedUser || saving) ? "not-allowed" : "pointer", opacity: (!selectedUser || saving) ? 0.6 : 1,
              transition: "background 0.2s"
            }}
            onMouseEnter={e => { if (selectedUser && !saving) e.currentTarget.style.backgroundColor = "#087f5b" }}
            onMouseLeave={e => { if (selectedUser && !saving) e.currentTarget.style.backgroundColor = "#099268" }}
          >
            {saving ? "Saving..." : <><Check size={18} /> Save Permissions</>}
          </button>
        </div>
      </div>
    </div>
  );
}
