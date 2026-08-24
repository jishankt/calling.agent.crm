import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Building2,
  ChevronLeft,
  Edit3,
  Trash2,
  Globe,
  MapPin,
  Briefcase,
  Calendar,
  ShieldCheck,
  FileText,
  Printer,
  MoreVertical,
  Tag,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PriceListModal from "./PriceListModal";

export default function PriceListDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [priceList, setPriceList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [countries, setCountries] = useState([]);
  const [parentName, setParentName] = useState("—");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchPriceList = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPriceList(data);
        
        // Fetch parent name
        if (data.parent_price_list_id) {
          const parentRes = await fetch(`${API_BASE_URL}/price-lists/${data.parent_price_list_id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (parentRes.ok) {
            const parentData = await parentRes.json();
            setParentName(parentData.price_list_name);
          }
        }

        // Fetch countries
        const countriesRes = await fetch(`${API_BASE_URL}/countries`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (countriesRes.ok) {
          const countriesData = await countriesRes.json();
          setCountries(countriesData);
        }
      }
    } catch (error) {
      console.error("Error fetching price list:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "PriceList");
        setCanWrite(perm?.can_write || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);

  useEffect(() => {
    fetchPriceList();
  }, [id]);

  const handleUpdate = () => {
    fetchPriceList();
    setIsEditModalOpen(false);
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this price list?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/price-lists');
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
  
  if (!priceList) return null;

  return (
    <div className="price-list-detail-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .price-list-detail-page {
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

        .price-list-avatar {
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

        .price-list-avatar svg {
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

        .abbr-badge {
          background: #f1f5f9;
          color: #64748b;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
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
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        .data-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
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

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .status-active {
          background: #f0fdf4;
          color: #16a34a;
        }

        .status-inactive {
          background: #fef2f2;
          color: #dc2626;
        }

        .country-tag {
          display: inline-flex;
          align-items: center;
          padding: 4px 12px;
          background: #f1f5f9;
          border-radius: 6px;
          font-size: 13px;
          color: #1e293b;
          border: 1px solid #e2e8f0;
          margin: 4px;
        }

        .country-tags-container {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
        }

        .loading-screen {
          padding: 40px;
          text-align: center;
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

        @media (max-width: 768px) {
          .data-grid {
            grid-template-columns: 1fr;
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
          <div className="price-list-avatar">
            <Tag size={42} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{priceList.price_list_name}</div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {id}</div>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => navigate('/price-lists')}>
              <ChevronLeft size={18} />
            </button>
            <span className="page-title">{priceList.price_list_name}</span>
            <span className="abbr-badge">{priceList.currency}</span>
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
              <button className="edit-btn" onClick={() => setIsEditModalOpen(true)}>
                <Edit3 size={18} /> Edit
              </button>
            )}
          </div>
        </div>

        <div className="scroll-area">
          {/* Basic Information */}
          <div className="info-card">
            <div className="card-header">
              <Building2 size={18} color="#0e8a66" />
              Basic Information
            </div>
            <div className="card-body">
              <div className="data-grid">
                <div className="data-item">
                  <div className="item-label">Price List Name</div>
                  <div className="item-value">{priceList.price_list_name}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Parent Price List</div>
                  <div className="item-value">{parentName || 'None (Root Level)'}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Currency</div>
                  <div className="item-value">{priceList.currency}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Description</div>
                  <div className="item-value">{priceList.description || 'No description'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="info-card">
            <div className="card-header">
              <ShieldCheck size={18} color="#0e8a66" />
              Settings
            </div>
            <div className="card-body">
              <div className="data-grid">
                <div className="data-item">
                  <div className="item-label">Status</div>
                  <div className="item-value">
                    <span className={`status-badge ${priceList.enabled ? 'status-active' : 'status-inactive'}`}>
                      {priceList.enabled ? (
                        <><CheckCircle2 size={14} /> Active</>
                      ) : (
                        <><XCircle size={14} /> Inactive</>
                      )}
                    </span>
                  </div>
                </div>
                <div className="data-item">
                  <div className="item-label">Default</div>
                  <div className="item-value">{priceList.is_default ? 'Yes' : 'No'}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Buying</div>
                  <div className="item-value">{priceList.buying ? 'Yes' : 'No'}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Selling</div>
                  <div className="item-value">{priceList.selling ? 'Yes' : 'No'}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Price Not UOM Dependent</div>
                  <div className="item-value">{priceList.price_not_uom_dependent ? 'Yes' : 'No'}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Created</div>
                  <div className="item-value">{new Date(priceList.created_at).toLocaleDateString()}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Applicable for Countries */}
          <div className="info-card">
            <div className="card-header">
              <Globe size={18} color="#0e8a66" />
              Applicable for Countries
            </div>
            <div className="card-body">
              <div style={{ marginBottom: '12px', fontSize: '13px', color: '#64748b' }}>
                Countries where this price list is applicable.
              </div>
              {priceList.applicable_for_countries?.length === 0 ? (
                <div style={{ 
                  padding: '40px', 
                  textAlign: 'center', 
                  color: '#94a3b8',
                  border: '1px dashed #e2e8f0',
                  borderRadius: '12px'
                }}>
                  <Globe size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                  No countries selected
                </div>
              ) : (
                <div className="country-tags-container">
                  {priceList.applicable_for_countries?.map(countryId => {
                    const country = countries.find(c => c.id === countryId);
                    return (
                      <span key={countryId} className="country-tag">
                        {country?.country_name || countryId}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="info-card">
            <div className="card-header">
              <Tag size={18} color="#0e8a66" />
              Price List Items
            </div>
            <div className="card-body" style={{ padding: '24px', overflowX: 'auto' }}>
              <style>{`
                .pl-input {
                    width: 100%;
                    height: 34px !important;
                    padding: 0 12px !important;
                    border: 1px solid #cbd5e1 !important;
                    border-radius: 6px;
                    font-size: 13px;
                    color: #334155;
                    background-color: #ffffff;
                    outline: none;
                    box-sizing: border-box;
                    transition: border-color 0.2s, box-shadow 0.2s;
                }
                .pl-input[readonly] {
                    background-color: #f8fafc !important;
                    color: #64748b !important;
                    cursor: not-allowed;
                    border: 1px solid #e2e8f0 !important;
                }
                .pl-items-table {
                    border-collapse: separate;
                    border-spacing: 12px 8px;
                }
                .pl-items-table th {
                    background: #f8fafc;
                    padding: 12px 16px;
                    text-align: left;
                    font-size: 11px;
                    font-weight: 700;
                    color: #475569;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    border-radius: 6px;
                }
              `}</style>
              {priceList.items && priceList.items.length > 0 ? (
                <table className="pl-items-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Price</th>
                      <th>Proposed %</th>
                      <th>Actual Price</th>
                      <th>Suggested Price</th>
                      <th>Margin %</th>
                      <th>Price History</th>
                    </tr>
                  </thead>
                  <tbody>
                    {priceList.items.map((item, index) => (
                      <tr key={index}>
                        <td>
                          <input type="text" className="pl-input" value={item.item || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.price || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.proposed_percentage || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.actual_price || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.suggested_price || ""} readOnly />
                        </td>
                        <td>
                          <input type="text" className="pl-input" value={item.margin || ""} readOnly />
                        </td>
                        <td>
                          <textarea 
                            className="pl-input" 
                            value={item.price_history || ""} 
                            readOnly 
                            style={{ height: '34px', padding: '4px 12px', resize: 'vertical', fontSize: '12px' }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ 
                  padding: '40px', 
                  textAlign: 'center', 
                  color: '#94a3b8',
                  border: '1px dashed #e2e8f0',
                  borderRadius: '12px'
                }}>
                  <Tag size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                  No items in this price list
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && permissionsLoaded && canWrite && (
        <PriceListModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdate}
          initialData={priceList}
          isEditing={true}
        />
      )}
    </div>
  );
}
