import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";


const css = `
  .list-container { padding: 32px 40px; font-family: 'Inter', sans-serif; background: #f8f9fa; min-height: 100vh; }
  .list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .list-title { font-size: 24px; font-weight: 700; color: #1a1f2e; }
  
  .add-btn { 
    background: #111827; color: white; border: none; padding: 10px 20px; 
    border-radius: 8px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 8px; 
  }

  .table-card { background: white; border-radius: 12px; border: 1px solid #e5e7eb; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
  .industry-table { width: 100%; border-collapse: collapse; text-align: left; }
  .industry-table th { background: #f9fafb; padding: 14px 20px; font-size: 13px; font-weight: 600; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
  .industry-table td { padding: 14px 20px; font-size: 14px; color: #1f2937; border-bottom: 1px solid #f1f3f5; }
  
  .action-btns { display: flex; gap: 12px; }
  .edit-link { color: #4f46e5; cursor: pointer; font-weight: 500; text-decoration: none; }
  .delete-link { color: #dc2626; cursor: pointer; font-weight: 500; }
  
  .empty-state { padding: 60px; text-align: center; color: #9ca3af; }
  .loading-box { padding: 40px; text-align: center; color: #6366f1; font-weight: 500; }
`;

export default function IndustryList() {
    const [industries, setIndustries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        fetchIndustries();
    }, []);

    const fetchIndustries = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const response = await fetch(`${API_BASE_URL}/api/industries`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setIndustries(data);
            } else {
                setError("Failed to fetch industries");
            }
        } catch (err) {
            setError("Network error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this industry?")) return;

        try {
            const token = localStorage.getItem("access_token");
            const response = await fetch(`${API_BASE_URL}/api/industries/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                setIndustries(industries.filter((item) => item.id !== id));
            } else {
                alert("Failed to delete industry");
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <>
            <style>{css}</style>
            <div className="list-container">
                <div className="list-header">
                    <h1 className="list-title">Industry Types</h1>
                    <button className="add-btn" onClick={() => navigate("/industries/new")}>
                        + Add Industry
                    </button>
                </div>

                {error && <div style={{ color: "red", marginBottom: "16px" }}>{error}</div>}

                <div className="table-card">
                    {loading ? (
                        <div className="loading-box">Loading industries...</div>
                    ) : industries.length > 0 ? (
                        <table className="industry-table">
                            <thead>
                                <tr>
                                    <th style={{ width: "80px" }}>ID</th>
                                    <th>Industry Name</th>
                                    <th style={{ width: "150px" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {industries.map((item) => (
                                    <tr key={item.id} style={{ cursor: "pointer" }}>
                                        <td onClick={() => navigate(`/industries/${item.id}`)}>#{item.id}</td>

                                        <td
                                            style={{ fontWeight: "500", color: "#111827" }}
                                            onClick={() => navigate(`/industries/${item.id}`)}
                                        >
                                            {item.industry_name}
                                        </td>

                                        <td>
                                            <div className="action-btns">
                                                <span
                                                    className="delete-link"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(item.id);
                                                    }}
                                                >
                                                    Delete
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="empty-state">No industries found. Add a new one to get started.</div>
                    )}
                </div>
            </div>
        </>
    );
}