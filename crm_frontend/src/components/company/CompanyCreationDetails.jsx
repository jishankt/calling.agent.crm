import { getDoctypeAlias } from "../../utils/doctypeAliases";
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
  Plus
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "./CompanyCreateModal";

export default function CompanyCreationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddChildModalOpen, setIsAddChildModalOpen] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const fetchCompanyDetails = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/companies/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setCompany(await response.json());
      } else {
        navigate('/companies');
      }
    } catch (error) {
      console.error(error);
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
        const perm = data.permissions?.find(p => p.doctype === "Company");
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
    fetchCompanyDetails();
  }, [id]);

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!company) return null;

  return (
    <div className="company-details-page">
      <style>{`
        .company-details-page {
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
        .company-avatar {
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, #4361ee, #4cc9f0);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 10px 25px rgba(67, 97, 238, 0.2);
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
        .topbar-left { display: flex; align-items: center; gap: 16px; }
        .page-title { font-size: 18px; font-weight: 700; color: #1e293b; }
        .abbr-badge {
          background: #f1f5f9;
          color: #64748b;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
        }
        .topbar-right { display: flex; gap: 8px; }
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
        .icon-btn:hover { border-color: #4361ee; color: #4361ee; }
        .edit-btn {
          padding: 0 24px;
          background: #4361ee;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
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
        .card-body { padding: 24px; }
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
        .registration-details {
          background: #f8fafc;
          padding: 16px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          font-size: 14px;
          color: #475569;
          line-height: 1.6;
          white-space: pre-wrap;
        }
        .loading-screen { padding: 40px; text-align: center; }
        .spinner { width: 40px; height: 40px; border: 3px solid #f1f5f9; border-top-color: #4361ee; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="sidebar">
        <div className="sidebar-header">
          <div className="company-avatar">
            <Building2 size={42} strokeWidth={1.5} />
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => navigate('/companies')}><ChevronLeft size={18} /></button>
            <span className="page-title">{company.company_name}</span>
            <span className="abbr-badge">{company.abbr}</span>
          </div>
          <div className="topbar-right">
            <button className="icon-btn"><Printer size={18} /></button>
            <button className="icon-btn"><MoreVertical size={18} /></button>

            {permissionsLoaded && canWrite && (
              <button 
                className="edit-btn" 
                style={{ background: "#099268", marginLeft: "8px" }} 
                onClick={() => setIsAddChildModalOpen(true)}
              >
                <Plus size={18} /> Add Child
              </button>
            )}

            {permissionsLoaded && canWrite && (
              <button className="edit-btn" onClick={() => setIsEditModalOpen(true)}>
                <Edit3 size={18} /> {getDoctypeAlias('Edit')} Details </button>
            )}

          </div>
        </div>

        <div className="scroll-area">
          <div className="info-card">
            <div className="card-header"><Building2 size={18} color="#4361ee" /> Core Information</div>
            <div className="card-body">
              <div className="data-grid">
                <div className="data-item">
                  <div className="item-label">Legal Name</div>
                  <div className="item-value">{company.company_name}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Abbreviation</div>
                  <div className="item-value">{company.abbr}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Location</div>
                  <div className="item-value">{company.country}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Default Currency</div>
                  <div className="item-value">{company.default_currency}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Type</div>
                  <div className="item-value">{company.is_group ? "Group Holding" : "Individual Unit"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Domain</div>
                  <div className="item-value">{company.domain || "Not specified"}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="card-header"><ShieldCheck size={18} color="#4361ee" /> Compliance & Registration</div>
            <div className="card-body">
              <div className="data-grid" style={{ marginBottom: '24px' }}>
                <div className="data-item">
                  <div className="item-label">Tax ID / GSTIN</div>
                  <div className="item-value">{company.tax_id || "None"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Established On</div>
                  <div className="item-value">{company.date_of_establishment || "Not recorded"}</div>
                </div>
              </div>
              <div className="data-item">
                <div className="item-label"> {getDoctypeAlias('Registration')} Details </div>
                <div className="registration-details">
                  {company.registration_details || "No additional registration details provided."}
                </div>
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="card-header"><FileText size={18} color="#4361ee" /> Defaults & Preferences</div>
            <div className="card-body">
              <div className="data-grid">
                <div className="data-item">
                  <div className="item-label">Letter Head</div>
                  <div className="item-value">{company.default_letter_head || "Default"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Holiday List</div>
                  <div className="item-value">{company.default_holiday_list || "Standard"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Created At</div>
                  <div className="item-value">{new Date(company.created_at).toLocaleDateString()}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Internal ID</div>
                  <div className="item-value" style={{ fontSize: '11px', color: '#94a3b8' }}>{company.id}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isEditModalOpen && permissionsLoaded && canWrite && (
        <CompanyCreateModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={(updatedData) => {
            setCompany(updatedData);
            if (updatedData?.default_currency) {
              localStorage.setItem("company_currency", updatedData.default_currency);
              window.dispatchEvent(new CustomEvent('companyCurrencyChanged', { detail: { currency: updatedData.default_currency } }));
            }
            setIsEditModalOpen(false);
          }}
          initialData={company}
          isEditing={true}
        />
      )}

      {isAddChildModalOpen && permissionsLoaded && canWrite && (
        <CompanyCreateModal
          isOpen={isAddChildModalOpen}
          onClose={() => setIsAddChildModalOpen(false)}
          onSubmit={(newData) => {
            setIsAddChildModalOpen(false);
          }}
          initialData={{
            company_name: "", abbr: "", default_currency: company.default_currency || "", country: company.country || "",
            is_group: false, default_holiday_list: "", default_letter_head: "",
            tax_id: "", domain: "", date_of_establishment: "", parent_company_id: company.id,
            registration_details: "", allow_lead_distribution: false, lead_distribution_type: ""
          }}
          isEditing={false}
        />
      )}
    </div>
  );
}


