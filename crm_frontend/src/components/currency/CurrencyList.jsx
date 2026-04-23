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
  
  .status-text { font-weight: 500; }
  .status-enabled { color: #0ea5e9; }
  .status-disabled { color: #9ca3af; }
  
  .checkbox-cell input { width: 14px; height: 14px; accent-color: #4b5563; pointer-events: none; }
  
  .action-btn { background: none; border: none; font-size: 13px; font-weight: 500; cursor: pointer; padding: 4px 8px; border-radius: 4px; transition: 0.2s;}
  .action-btn.delete { color: #ef4444; }
  .action-btn.delete:hover { background: #fef2f2; }
`;

export default function CurrencyList() {
  const navigate = useNavigate();
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setCurrencies(await response.json());
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, id, name) => {
    e.stopPropagation(); // വരിയിൽ ക്ലിക്ക് ചെയ്യുമ്പോൾ ഡീറ്റെയിൽസ് പേജിലേക്ക് പോകാതിരിക്കാൻ
    
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/currencies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        // ഡിലീറ്റ് ആയാൽ ലിസ്റ്റ് വീണ്ടും ലോഡ് ചെയ്യുക
        fetchCurrencies();
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to delete currency");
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
            Currency
          </div>
          <button className="btn-primary" onClick={() => navigate('/currencies/new')}>
            + Add Currency
          </button>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{width: 40}}><input type="checkbox" disabled /></th>
                <th>ID</th>
                <th>Status</th>
                <th>Enabled</th>
                <th>Fraction</th>
                <th>Fraction Units</th>
                <th>Symbol</th>
                <th>Number Format</th>
                <th style={{textAlign: 'right'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="9" style={{textAlign: "center", padding: 30}}>Loading...</td></tr>
              ) : currencies.length === 0 ? (
                <tr><td colSpan="9" style={{textAlign: "center", padding: 30}}>No currencies found</td></tr>
              ) : (
                currencies.map((curr, index) => (
                  <tr key={curr.id} onClick={() => navigate(`/currencies/${curr.id}`)}>
                    <td onClick={e => e.stopPropagation()}><input type="checkbox" /></td>
                    <td style={{fontWeight: 500, color: '#111827'}}>{curr.currency_name}</td>
                    <td>
                      <span className={`status-text ${curr.enabled ? 'status-enabled' : 'status-disabled'}`}>
                        {curr.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </td>
                    <td className="checkbox-cell">
                      <input type="checkbox" checked={curr.enabled} readOnly />
                    </td>
                    <td>{curr.fraction || ''}</td>
                    <td style={{textAlign: 'right', paddingRight: '40px'}}>{curr.fraction_units || ''}</td>
                    <td>{curr.symbol || ''}</td>
                    <td style={{color: '#6b7280'}}>{curr.number_format || ''}</td>
                    <td style={{textAlign: 'right'}}>
                      <button 
                        className="action-btn delete" 
                        onClick={(e) => handleDelete(e, curr.id, curr.currency_name)}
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