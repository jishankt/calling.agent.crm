import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "./CompanyCreateModal";

const detailCss = `
  .detail-container { padding: 24px 32px; background: #f5f7fa; min-height: 100vh; font-family: 'Inter', sans-serif; }
  .top-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .back-btn { background: none; border: none; color: #495057; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: 15px; }
  .back-btn:hover { color: #1a1f2e; }
  .title-area h1 { font-size: 28px; color: #1a1f2e; margin: 0; }
  .title-area p { color: #868e96; margin: 4px 0 0 0; font-size: 14px; }
  .btn-secondary { background: #fff; border: 1px solid #dee2e6; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; }
  .btn-secondary:hover { background: #f8f9fa; }
  
  .content-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }
  .info-card { background: #fff; border-radius: 12px; border: 1px solid #e9ecef; padding: 24px; margin-bottom: 24px; }
  .card-title { font-size: 16px; font-weight: 700; color: #1a1f2e; margin-bottom: 20px; padding-bottom: 12px; border-bottom: 1px solid #f1f3f5; }
  
  .info-row { display: flex; padding: 12px 0; border-bottom: 1px dashed #f1f3f5; }
  .info-row:last-child { border-bottom: none; }
  .info-label { width: 40%; color: #868e96; font-size: 14px; font-weight: 500; }
  .info-value { width: 60%; color: #1a1f2e; font-size: 14px; font-weight: 600; }
  .badge { background: #e7f5ff; color: #1971c2; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; }
  
  .registration-box { background: #f8f9fa; padding: 16px; border-radius: 8px; font-size: 14px; color: #495057; white-space: pre-wrap; border: 1px solid #e9ecef; }
`;

export default function CompanyCreationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchCompanyDetails = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/companies/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setCompany(await response.json());
      } else {
        navigate('/companies'); // fallback if not found
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanyDetails();
  }, [id]);

  if (loading) return <div style={{padding: 40, textAlign: 'center'}}>Loading...</div>;
  if (!company) return null;

  return (
    <>
      <style>{detailCss}</style>
      <div className="detail-container">
        <div className="top-bar">
          <div>
            <button className="back-btn" onClick={() => navigate('/companies')}>
              &larr; Back to Companies
            </button>
            <div className="title-area" style={{ marginTop: 16 }}>
              <h1>{company.company_name}</h1>
              <p>{company.abbr} &bull; {company.country}</p>
            </div>
          </div>
          <button className="btn-secondary" onClick={() => setIsEditModalOpen(true)}>
            Edit Details
          </button>
        </div>

        <div className="content-grid">
          {/* Left Column */}
          <div>
            <div className="info-card">
              <h3 className="card-title">Basic Information</h3>
              <div className="info-row">
                <div className="info-label">Company Name</div>
                <div className="info-value">{company.company_name}</div>
              </div>
              <div className="info-row">
                <div className="info-label">Abbreviation</div>
                <div className="info-value">{company.abbr}</div>
              </div>
              <div className="info-row">
                <div className="info-label">Default Currency</div>
                <div className="info-value">{company.default_currency}</div>
              </div>
              <div className="info-row">
                <div className="info-label">Country</div>
                <div className="info-value">{company.country}</div>
              </div>
              <div className="info-row">
                <div className="info-label">Is Group Company</div>
                <div className="info-value">
                  {company.is_group ? <span className="badge">Yes</span> : "No"}
                </div>
              </div>
              <div className="info-row">
                <div className="info-label">Domain</div>
                <div className="info-value">{company.domain || '-'}</div>
              </div>
              <div className="info-row">
                <div className="info-label">Established Date</div>
                <div className="info-value">{company.date_of_establishment || '-'}</div>
              </div>
            </div>

            <div className="info-card">
              <h3 className="card-title">Registration Details</h3>
              <div className="info-row">
                <div className="info-label">Tax ID</div>
                <div className="info-value">{company.tax_id || '-'}</div>
              </div>
              <div style={{ marginTop: 16 }}>
                <div className="info-label" style={{marginBottom: 8}}>Additional Registration Info</div>
                <div className="registration-box">
                  {company.registration_details || "No details provided."}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div>
            <div className="info-card">
              <h3 className="card-title">Defaults & Preferences</h3>
              <div className="info-row">
                <div className="info-label">Default Letter Head</div>
                <div className="info-value">{company.default_letter_head || '-'}</div>
              </div>
              <div className="info-row">
                <div className="info-label">Default Holiday List</div>
                <div className="info-value">{company.default_holiday_list || '-'}</div>
              </div>
              <div className="info-row">
                <div className="info-label">Parent Company ID</div>
                <div className="info-value">{company.parent_company_id || 'None'}</div>
              </div>
            </div>

            <div className="info-card">
              <h3 className="card-title">System Info</h3>
              <div className="info-row">
                <div className="info-label">Created At</div>
                <div className="info-value">{new Date(company.created_at).toLocaleDateString()}</div>
              </div>
              <div className="info-row">
                <div className="info-label">Company ID</div>
                <div className="info-value" style={{fontSize: 12, wordBreak: 'break-all'}}>{company.id}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CompanyCreateModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={(updatedData) => {
          setCompany(updatedData);
          setIsEditModalOpen(false);
        }}
        initialData={company}
        isEditing={true}
      />
    </>
  );
}