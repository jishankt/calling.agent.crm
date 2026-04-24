import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const css = `
  * { box-sizing: border-box; }

  .page-container {
    padding: 40px;
    font-family: 'Inter', sans-serif;
    background: #f8f9fa;
    min-height: 100vh;
    display: flex;
    align-items: flex-start;
    justify-content: center;
  }

  .form-card {
    background: white;
    padding: 32px;
    border-radius: 12px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    width: 100%;
    max-width: 500px;
  }

  .page-title {
    font-size: 20px;
    font-weight: 600;
    margin: 0 0 24px 0;
    color: #111827;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 20px;
  }

  .form-group label {
    font-size: 14px;
    font-weight: 600;
    color: #374151;
  }

  .form-input {
    width: 100%;
    height: 44px;
    padding: 0 16px;
    border: 1.5px solid #e5e7eb;
    border-radius: 8px;
    outline: none;
    font-size: 14px;
    color: #111827;
  }

  .form-input:focus { border-color: #6366f1; }

  .btn-group {
    display: flex;
    gap: 12px;
    margin-top: 24px;
  }

  .save-btn {
    background: #111827;
    color: white;
    border: none;
    padding: 10px 24px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    flex: 1;
  }

  .save-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  .cancel-btn {
    background: #f3f4f6;
    color: #374151;
    border: none;
    padding: 10px 24px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    flex: 1;
  }
`;

export default function IndustryModal() {
  const navigate = useNavigate();
  const [industryName, setIndustryName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!industryName.trim()) return alert("Please enter Industry Name");

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/api/industries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ industry_name: industryName }),
      });

      if (response.ok) {
        const data = await response.json();
        sessionStorage.setItem("newIndustryCreated", data.industry_name);
        navigate(-1);
      } else {
        alert("Failed to save industry");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="page-container">
        <div className="form-card">
          <h1 className="page-title">Add New Industry Type</h1>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>Industry Name</label>
              <input
                type="text"
                className="form-input"
                value={industryName}
                onChange={(e) => setIndustryName(e.target.value)}
                placeholder="e.g. Technology, Manufacturing"
                autoFocus
              />
            </div>
            <div className="btn-group">
              <button type="submit" className="save-btn" disabled={saving}>
                {saving ? "Saving..." : "Save Industry"}
              </button>
              <button
                type="button"
                className="cancel-btn"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}