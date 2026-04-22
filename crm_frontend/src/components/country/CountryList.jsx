import { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import CountryModal from "./CountryModal";

const listCss = `
  .page-container { padding: 24px 32px; background: #f5f7fa; min-height: 100vh; font-family: 'Inter', sans-serif; }
  .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .page-title { font-size: 24px; font-weight: 700; color: #1a1f2e; margin: 0; }
  .btn-primary { background: #1a1f2e; color: #fff; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; border: none; }
  .table-container { background: #fff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); overflow: hidden; border: 1px solid #e9ecef; }
  .data-table { width: 100%; border-collapse: collapse; }
  .data-table th, .data-table td { padding: 16px 24px; text-align: left; border-bottom: 1px solid #e9ecef; }
  .data-table th { background: #f8f9fa; font-weight: 600; color: #495057; font-size: 13px; text-transform: uppercase; }
  .data-table td { font-size: 14px; color: #1a1f2e; }
  .action-btn { background: none; border: none; cursor: pointer; color: #4263eb; font-weight: 600; margin-right: 16px; font-size: 13px;}
  .action-btn.delete { color: #e03131; }
  .tz-badge { background: #f1f3f5; padding: 4px 8px; border-radius: 6px; font-size: 12px; color: #495057; display: inline-block;}
`;

export default function CountryList() {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setCountries(await response.json());
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const handleEdit = (country) => {
    setEditingCountry(country);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingCountry(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/countries/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchCountries();
      } else {
        alert("Failed to delete country");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Countries</h1>
          <button className="btn-primary" onClick={handleAddNew}>+ New Country</button>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Code</th>
                <th>Date Format</th>
                <th>Time Format</th>
                <th>Time Zones</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{textAlign: "center"}}>Loading...</td></tr>
              ) : countries.length === 0 ? (
                <tr><td colSpan="6" style={{textAlign: "center"}}>No countries found</td></tr>
              ) : (
                countries.map(c => (
                  <tr key={c.id}>
                    <td style={{fontWeight: 600}}>{c.country_name}</td>
                    <td>{c.code || '-'}</td>
                    <td>{c.date_format}</td>
                    <td>{c.time_format}</td>
                    <td>
                      {c.time_zones ? (
                        <div style={{display: 'flex', gap: '4px', flexWrap: 'wrap'}}>
                           {c.time_zones.split('\n').map((tz, i) => tz.trim() && <span key={i} className="tz-badge">{tz}</span>)}
                        </div>
                      ) : '-'}
                    </td>
                    <td>
                      <button className="action-btn" onClick={() => handleEdit(c)}>Edit</button>
                      <button className="action-btn delete" onClick={() => handleDelete(c.id, c.country_name)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CountryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={() => {
          setIsModalOpen(false);
          fetchCountries();
        }}
        initialData={editingCountry}
        isEditing={!!editingCountry}
      />
    </>
  );
}