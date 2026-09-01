import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Edit3,
  Trash2,
  MoreVertical,
  Printer,
  Tag,
  List,
  FileText
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ItemAttributeModal from "./ItemAttributeModal";

export default function ItemAttributeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [attribute, setAttribute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchAttribute = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/item-attributes/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAttribute(data);
      } else {
        navigate('/item-attributes'); // Redirect if not found
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        setPermissionsLoaded(true);
        return;
      }
      
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        
        // For super_admin and Administrator, always show edit and delete buttons
        if (decoded.role === "super_admin" || decoded.role === "Administrator" || decoded.email === "admin@example.com") {
          setCanWrite(true);
          setCanDelete(true);
          setPermissionsLoaded(true);
          return;
        }
        
        // For other roles, check permissions from API
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          const perm = data.permissions?.find(p => p.doctype === "ItemAttribute");
          setCanWrite(perm?.can_write || false);
          setCanDelete(perm?.can_delete || false);
        } else {
          setCanWrite(false);
          setCanDelete(false);
        }
      } catch (err) {
        console.error("Permission check failed:", err);
        setCanWrite(false);
        setCanDelete(false);
      } finally {
        setPermissionsLoaded(true);
      }
    };
    
    checkPermissions();
  }, []);

  useEffect(() => {
    if (id) fetchAttribute();
  }, [id]);

  const handleUpdate = () => {
    fetchAttribute();
    setIsModalOpen(false);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${attribute?.attribute_name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/item-attributes/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/item-attributes');
      } else {
        const err = await res.json();
        alert(err.detail || "Cannot delete this attribute");
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
    </div>
  );
  
  if (!attribute) return null;

  return (
    <div className="itemgroup-detail-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .itemgroup-detail-page {
          display: flex;
          height: 100vh;
          background: #f8f9fc;
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }

        .sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          z-index: 10;
        }

        .sidebar-header {
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #f1f5f9;
        }

        .itemgroup-avatar {
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 10px 25px rgba(14, 138, 102, 0.2);
        }

        .itemgroup-avatar svg {
          width: 42px;
          height: 42px;
          stroke-width: 1.5;
        }

        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .topbar {
          height: 72px;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          flex-shrink: 0;
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .page-title {
          font-size: 18px;
          font-weight: 700;
          color: #1e293b;
        }

        .type-badge {
          background: #f1f5f9;
          color: #64748b;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
        }

        .status-badge {
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
        }

        .status-active {
          background: #f0fdf4;
          color: #16a34a;
        }

        .status-inactive {
          background: #fef2f2;
          color: #dc2626;
        }

        .topbar-right {
          display: flex;
          gap: 8px;
        }

        .icon-btn {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.2s;
        }

        .icon-btn:hover {
          border-color: #0e8a66;
          color: #0e8a66;
        }

        .edit-btn {
          padding: 0 24px;
          background: #0e8a66;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(14, 138, 102, 0.2);
        }

        .edit-btn:hover {
          background: #0a6b50;
        }

        .delete-btn {
          padding: 0 24px;
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .delete-btn:hover {
          background: #dc2626;
        }

        .scroll-area {
          flex: 1;
          overflow-y: auto;
          padding: 32px 40px;
          background: #f8fafc;
        }

        .info-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }

        .card-header {
          padding: 20px 24px;
          background: #fcfcfd;
          border-bottom: 1px solid #f1f5f9;
          font-size: 15px;
          font-weight: 700;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .card-body {
          padding: 24px;
        }

        .data-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        .data-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .data-item-full {
          grid-column: span 3;
        }

        .item-label {
          font-size: 11px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .item-value {
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
        }

        .table-container {
          overflow-x: auto;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .data-table th {
          text-align: left;
          padding: 12px 16px;
          background: #f8fafc;
          font-size: 11px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #e2e8f0;
        }

        .data-table td {
          padding: 12px 16px;
          border-bottom: 1px solid #f1f5f9;
          color: #1e293b;
        }

        .data-table tr:last-child td {
          border-bottom: none;
        }

        .empty-state {
          padding: 60px;
          text-align: center;
          color: #94a3b8;
          border: 1px dashed #e2e8f0;
          border-radius: 12px;
          background: #fafbfc;
        }

        .empty-state svg {
          margin: 0 auto 12px;
          display: block;
          opacity: 0.5;
        }

        .loading-screen {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
          background: #f8fafc;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f1f5f9;
          border-top-color: #0e8a66;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1024px) {
          .data-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .data-item-full {
            grid-column: span 2;
          }
        }

        @media (max-width: 768px) {
          .data-grid {
            grid-template-columns: 1fr;
          }
          .data-item-full {
            grid-column: span 1;
          }
          .topbar {
            padding: 0 16px;
            flex-direction: column;
            height: auto;
            gap: 12px;
            padding: 16px;
          }
          .scroll-area {
            padding: 16px;
          }
          .sidebar {
            display: none;
          }
        }
      `}</style>

      <div className="sidebar">
        <div className="sidebar-header">
          <div className="itemgroup-avatar">
            <Tag size={42} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{attribute.attribute_name}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: 4 }}>ID: {id}</div>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => navigate('/item-attributes')}>
              <ChevronLeft size={18} />
            </button>
            <span className="page-title">{attribute.attribute_name}</span>
            <span className={`type-badge ${attribute.is_numeric ? 'status-active' : ''}`}>
              {attribute.is_numeric ? 'Numeric' : 'Text'}
            </span>
            <span className={`status-badge ${attribute.is_active ? 'status-active' : 'status-inactive'}`}>
              {attribute.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <div className="topbar-right">
            <button className="icon-btn"><Printer size={18} /></button>
            <button className="icon-btn"><MoreVertical size={18} /></button>

            {permissionsLoaded && canDelete && (
              <button className="delete-btn" onClick={handleDelete}>
                <Trash2 size={18} /> Delete
              </button>
            )}

            {permissionsLoaded && canWrite && (
              <button className="edit-btn" onClick={() => setIsModalOpen(true)}>
                <Edit3 size={18} /> Edit
              </button>
            )}
          </div>
        </div>

        <div className="scroll-area">
          {/* Basic Information - 3 columns like ItemGroup */}
          <div className="info-card">
            <div className="card-header">
              <Tag size={18} color="#0e8a66" />
              General Information
            </div>
            <div className="card-body">
              <div className="data-grid">
                <div className="data-item">
                  <div className="item-label">Attribute Name</div>
                  <div className="item-value">{attribute.attribute_name}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Data Type</div>
                  <div className="item-value">
                    <span className={`status-badge ${attribute.is_numeric ? 'status-active' : ''}`}>
                      {attribute.is_numeric ? 'Numeric' : 'Text'}
                    </span>
                  </div>
                </div>
                <div className="data-item">
                  <div className="item-label">Status</div>
                  <div className="item-value">
                    <span className={`status-badge ${attribute.is_active ? 'status-active' : 'status-inactive'}`}>
                      {attribute.is_active ? 'Enabled (Active)' : 'Disabled (Inactive)'}
                    </span>
                  </div>
                </div>
                <div className="data-item-full">
                  <div className="item-label">Description</div>
                  <div className="item-value">{attribute.description || 'No description provided.'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Attribute Values Table - matching ItemGroup table structure */}
          <div className="info-card">
            <div className="card-header">
              <List size={18} color="#0e8a66" />
              Item Attribute Values
            </div>
            <div className="card-body">
              {attribute.values?.length > 0 ? (
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Attribute Value</th>
                        <th>Abbreviation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attribute.values.map((valueRow, index) => (
                        <tr key={index}>
                          <td style={{ width: '40px', color: '#9b98b8' }}>{index + 1}</td>
                          <td>{valueRow.value || valueRow.attribute_value || '—'}</td>
                          <td>{valueRow.abbreviation || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <List size={40} />
                  No attribute values configured
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isModalOpen && permissionsLoaded && canWrite && (
        <ItemAttributeModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleUpdate}
          initialData={attribute}
          isEditing={true}
        />
      )}
    </div>
  );
}


