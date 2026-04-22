import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "./CompanyCreateModal";

const listCss = `
  .page-container { padding: 24px 32px; background: #f5f7fa; min-height: 100vh; font-family: 'Inter', sans-serif; }
  .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .page-title { font-size: 24px; font-weight: 700; color: #1a1f2e; }
  .btn-primary { background: #4263eb; color: #fff; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; border: none; }
  .table-container { background: #fff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); overflow: hidden; border: 1px solid #e9ecef; }
  .data-table { width: 100%; border-collapse: collapse; }
  .data-table th, .data-table td { padding: 16px 24px; text-align: left; border-bottom: 1px solid #e9ecef; }
  .data-table th { background: #f8f9fa; font-weight: 600; color: #495057; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; }
  .data-table td { font-size: 14px; color: #1a1f2e; }
  .action-btn { background: none; border: none; cursor: pointer; color: #4263eb; font-weight: 500; margin-right: 12px; }
  .action-btn.delete { color: #e03131; }
`;

export default function CompanyCreationList() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCompanies(data);
      }
    } catch (error) {
      console.error("Error fetching companies:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/companies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchCompanies();
      } else {
        alert("Failed to delete company");
      }
    } catch (error) {
      console.error("Error deleting:", error);
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Companies</h1>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            + New Company
          </button>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Abbreviation</th>
                <th>Currency</th>
                <th>Country</th>
                <th>Group</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{textAlign: "center"}}>Loading...</td></tr>
              ) : companies.length === 0 ? (
                <tr><td colSpan="6" style={{textAlign: "center"}}>No companies found</td></tr>
              ) : (
                companies.map(company => (
                  <tr key={company.id}>
                    <td style={{fontWeight: 500}}>{company.company_name}</td>
                    <td>{company.abbr}</td>
                    <td>{company.default_currency}</td>
                    <td>{company.country}</td>
                    <td>{company.is_group ? "Yes" : "No"}</td>
                    <td>
                      <button className="action-btn" onClick={() => navigate(`/company/${company.id}`)}>View</button>
                      <button className="action-btn delete" onClick={() => handleDelete(company.id, company.company_name)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CompanyCreateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={() => {
          setIsModalOpen(false);
          fetchCompanies();
        }}
        isEditing={false}
      />
    </>
  );
}