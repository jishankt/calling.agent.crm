import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Folder,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import Sidebar from "../Sidebar";
import ItemGroupCreate from "./ItemGroupCreate";

export default function ItemGroupList() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchGroups = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/items/groups/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setGroups(data);
      } else {
        setError("Failed to load item groups");
      }
    } catch (err) {
      console.error("Error fetching groups:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/items/groups/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchGroups();
      } else {
        const err = await res.json();
        alert(err.detail || "Cannot delete this group");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenCreate = () => {
    setEditingGroup(null);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (group) => {
    setEditingGroup(group);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingGroup(null);
    setIsEditing(false);
    fetchGroups();
  };

  const filteredGroups = groups.filter(g =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center' }}>
          <RefreshCw size={48} style={{ animation: 'spin 1s linear infinite', color: '#0e8a66' }} />
          <div style={{ marginTop: '16px', color: '#64748b', fontSize: '16px' }}>Loading item groups...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f8fafc' }}>
      <Sidebar currentModule="items" />

      <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px 0' }}>
              Item Groups
            </h1>
            <p style={{ fontSize: '15px', color: '#64748b', margin: 0 }}>
              Manage item categories and hierarchies
            </p>
          </div>
          <button
            onClick={handleOpenCreate}
            style={{
              padding: '10px 20px',
              background: '#0e8a66',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontWeight: '600',
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Plus size={18} /> New Group
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{
            background: '#fef2f2',
            color: '#991b1b',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '24px',
            border: '1px solid #fecaca',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* Search Bar */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ position: 'relative', maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Search groups..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 10px 10px 40px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Groups Table */}
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Name</th>
                  <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Description</th>
                  <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Parent</th>
                  <th style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '600', color: '#475569' }}>Type</th>
                  <th style={{ padding: '14px 20px', textAlign: 'right', fontWeight: '600', color: '#475569' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredGroups.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                      <Folder size={48} style={{ margin: '0 auto 16px', display: 'block', opacity: 0.3 }} />
                      <div style={{ fontSize: '16px', fontWeight: '500' }}>No item groups found</div>
                      <div style={{ fontSize: '14px', marginTop: '4px' }}>Create your first item group to get started.</div>
                    </td>
                  </tr>
                ) : (
                  filteredGroups.map(group => (
                    <tr
                      key={group.id}
                      style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
                      onClick={() => navigate(`/items/groups/${group.id}`)}
                    >
                      <td style={{ padding: '14px 20px', fontWeight: '500' }}>
                        <Folder size={16} style={{ display: 'inline', marginRight: '8px', color: '#64748b' }} />
                        {group.name}
                      </td>
                      <td style={{ padding: '14px 20px', color: '#64748b' }}>{group.description || '—'}</td>
                      <td style={{ padding: '14px 20px', color: '#64748b' }}>
                        {group.parent_group_id ? 'Has Parent' : 'Root Level'}
                      </td>
                      <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: '500',
                          background: group.is_group ? '#f1f5f9' : '#f0fdf4',
                          color: group.is_group ? '#64748b' : '#16a34a'
                        }}>
                          {group.is_group ? 'Folder' : 'Leaf'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(group);
                          }}
                          style={{ padding: '6px', border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
                        >
                          <Edit3 size={18} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(group.id, group.name);
                          }}
                          style={{ padding: '6px', border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      <ItemGroupCreate
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        initialData={editingGroup}
        isEditing={isEditing}
        onSuccess={fetchGroups}
      />
    </div>
  );
}