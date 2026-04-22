import { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";

const modalCss = `
  .modal-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
  .modal-container { background: #ffffff; width: 600px; max-width: 90vw; display: flex; flex-direction: column; border-radius: 16px; overflow: hidden; font-family: 'Inter', sans-serif; }
  .modal-header { padding: 20px 24px; border-bottom: 1px solid #e9ecef; display: flex; justify-content: space-between; align-items: center; background: #fff; }
  .modal-header h2 { font-size: 20px; font-weight: 700; color: #1a1f2e; margin: 0; }
  .close-btn { background: none; border: none; font-size: 28px; cursor: pointer; color: #868e96; line-height: 1; }
  .modal-body { padding: 24px; background: #f8f9fa; display: flex; flex-direction: column; gap: 20px; max-height: 70vh; overflow-y: auto;}
  .form-group { display: flex; flex-direction: column; gap: 8px; }
  .form-group label { font-size: 14px; font-weight: 600; color: #495057; }
  .form-group input, .form-group textarea { padding: 12px 16px; border: 1.5px solid #dee2e6; border-radius: 8px; font-size: 15px; font-family: inherit;}
  .form-group input:focus, .form-group textarea:focus { border-color: #4263eb; outline: none; box-shadow: 0 0 0 3px rgba(66, 99, 235, 0.1); }
  .modal-footer { padding: 16px 24px; border-top: 1px solid #e9ecef; display: flex; justify-content: flex-end; gap: 12px; background: #fff; }
  .btn { padding: 10px 20px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; border: none; }
  .btn-secondary { background: #f1f3f5; color: #495057; }
  .btn-primary { background: #4263eb; color: #fff; }
`;

const INITIAL_FORM = { country_name: "", date_format: "dd-mm-yyyy", time_format: "HH:mm:ss", time_zones: "", code: "" };

export default function CountryModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData || INITIAL_FORM);
    }
  }, [isOpen, initialData]);

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.country_name) return alert("Country Name is required");
    
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const url = isEditing ? `${API_BASE_URL}/api/countries/${initialData.id}` : `${API_BASE_URL}/api/countries`;
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onSubmit();
        if (!isEditing) setFormData(INITIAL_FORM);
      } else {
        const err = await response.json();
        alert(err.detail || "Error saving country");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{modalCss}</style>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>{isEditing ? "Edit Country" : "New Country"}</h2>
            <button className="close-btn" onClick={onClose}>&times;</button>
          </div>
          <form onSubmit={handleSubmit} className="modal-body">
            <div className="form-group">
              <label>Country Name *</label>
              <input type="text" required value={formData.country_name} onChange={e => handleChange("country_name", e.target.value)} placeholder="e.g., Afghanistan"/>
            </div>
            
            <div className="form-group">
              <label>Date Format</label>
              <input type="text" value={formData.date_format} onChange={e => handleChange("date_format", e.target.value)} placeholder="dd-mm-yyyy" />
            </div>
            
            <div className="form-group">
              <label>Time format</label>
              <input type="text" value={formData.time_format} onChange={e => handleChange("time_format", e.target.value)} placeholder="HH:mm:ss" />
            </div>

            <div className="form-group">
              <label>Time Zones</label>
              <textarea 
                rows="4" 
                value={formData.time_zones || ""} 
                onChange={e => handleChange("time_zones", e.target.value)} 
                placeholder="e.g., Asia/Kabul&#10;Asia/Kolkata"
              />
            </div>

            <div className="form-group">
              <label>Code</label>
              <input type="text" value={formData.code || ""} onChange={e => handleChange("code", e.target.value)} placeholder="e.g., af"/>
            </div>
          </form>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}