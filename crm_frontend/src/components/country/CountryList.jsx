import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const listCss = `
  .page-container { padding: 30px 40px; background: #ffffff; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
  
  .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #f3f4f6; padding-bottom: 16px; }
  .page-title { font-size: 20px; font-weight: 700; color: #111827; margin: 0; display: flex; align-items: center; gap: 12px;}
  .hamburger-icon { color: #6b7280; font-size: 20px; cursor: pointer; background: none; border: none; padding: 0; }
  
  .btn-primary { background: #111827; color: #ffffff; padding: 6px 16px; border-radius: 6px; font-weight: 500; cursor: pointer; border: none; font-size: 13px; }
  
  .table-container { background: #fff; border-radius: 8px; border: 1px solid #e5e7eb; overflow-x: auto; }
  .data-table { width: 100%; border-collapse: collapse; white-space: nowrap; }
  .data-table th, .data-table td { padding: 12px 16px; text-align: left; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #374151;}
  .data-table th { color: #6b7280; font-weight: 500; background: #f9fafb; font-size: 12px;}
  .data-table td { cursor: pointer; }
  .data-table tbody tr:hover { background-color: #f3f4f6; }
  
  .tz-badge { background: #f3f4f6; padding: 4px 8px; border-radius: 6px; font-size: 12px; color: #4b5563; display: inline-block; margin-right: 4px;}
  .checkbox-cell input { width: 14px; height: 14px; accent-color: #4b5563; pointer-events: none; }
  
  .action-btn { background: none; border: none; font-size: 13px; font-weight: 500; cursor: pointer; padding: 4px 8px; border-radius: 4px; transition: 0.2s;}
  .action-btn.delete { color: #ef4444; }
  .action-btn.delete:hover { background: #fef2f2; }
`;

export default function CountryList() {
  const navigate = useNavigate();
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCountries();
  }, []);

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

  const handleDelete = async (e, id, name) => {
    e.stopPropagation(); 
    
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
        const error = await response.json();
        alert(error.detail || "Failed to delete country");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred while deleting.");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="page-container">
        <div className="page-header">
          <div className="page-title">
            <button className="hamburger-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            Countries
          </div>
          <button className="btn-primary" onClick={() => navigate('/countries/new')}>
            + Add Country
          </button>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{width: 40}}><input type="checkbox" disabled /></th>
                <th>Name</th>
                <th>Code</th>
                <th>PhoneCode</th>
                <th>Date Format</th>
                <th>Time Format</th>
                <th>Time Zones</th>
                <th style={{textAlign: 'right'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={{textAlign: "center", padding: 30}}>Loading...</td></tr>
              ) : countries.length === 0 ? (
                <tr><td colSpan="7" style={{textAlign: "center", padding: 30}}>No countries found</td></tr>
              ) : (
                countries.map(country => (
                  <tr key={country.id} onClick={() => navigate(`/countries/${country.id}`)}>
                    <td onClick={e => e.stopPropagation()} className="checkbox-cell"><input type="checkbox" /></td>
                    <td style={{fontWeight: 500, color: '#111827'}}>{country.country_name}</td>
                    <td style={{color: '#6b7280'}}>{country.code || '-'}</td>
                    <td>{country.phone_code || '-'}</td>
                    <td>{country.date_format}</td>
                    <td>{country.time_format}</td>
                    <td>
                      {country.time_zones ? (
                        <div>
                           {country.time_zones.split('\n').slice(0, 2).map((tz, i) => tz.trim() && <span key={i} className="tz-badge">{tz}</span>)}
                           {country.time_zones.split('\n').length > 2 && <span className="tz-badge">...</span>}
                        </div>
                      ) : '-'}
                    </td>
                    <td style={{textAlign: 'right'}}>
                      <button 
                        className="action-btn delete" 
                        onClick={(e) => handleDelete(e, country.id, country.country_name)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}