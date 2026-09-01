import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const DetailsBankAccountSubtype = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    const [formData, setFormData] = useState({
        account_subtype: ""
    });

    useEffect(() => {
        fetchSubtypeDetails();
    }, [id]);

    const fetchSubtypeDetails = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/bank-account-subtypes/${id}`, {
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { "Authorization": `Bearer ${token}` })
                }
            });

            if (res.ok) {
                const data = await res.json();
                setFormData({
                    account_subtype: data.account_subtype || ""
                });
            } else {
                alert("Failed to fetch bank account subtype details");
                navigate('/bank-account-subtypes');
            }
        } catch (error) {
            console.error("Error fetching subtype details:", error);
            alert("Network error.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        if (!formData.account_subtype) {
            alert("Please fill in the required field: Account Subtype.");
            return;
        }

        setSaving(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        const payload = { ...formData };

        try {
            const res = await fetch(`${API_BASE_URL}/bank-account-subtypes/${id}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                alert("Bank Account Subtype Updated Successfully!");
                navigate('/bank-account-subtypes');
            } else {
                const err = await res.json();
                alert(`Failed to update: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error updating bank account subtype:", error);
            alert("Network error while updating Bank Account Subtype.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;
    }

    // --- CSS Styles ---
    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .so-topbar-sub { font-size: 12px; color: #059669; background: #d1fae5; padding: 2px 8px; border-radius: 12px; font-weight: 500; margin-left: 6px; }
    .so-topbar-right { display: flex; align-items: center; gap: 10px; }
    
    .so-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; justify-content: center; outline: none; }
    .so-btn-primary { background: #111827; color: #ffffff; }
    .so-btn-primary:hover { background: #1f2937; }
    
    .so-main { flex: 1; display: flex; justify-content: center; padding: 30px; }
    .so-container { width: 100%; max-width: 1000px; }
    
    .so-section { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
    .so-section-body { padding: 24px; }
    
    .so-row { display: grid; grid-template-columns: 1fr; gap: 24px; margin-bottom: 20px; }
    
    .so-group { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 12px; font-weight: 600; color: #475569; text-transform: uppercase; letter-spacing: 0.3px; }
    
    .so-input { height: 38px; border: 1px solid #cbd5e1; border-radius: 6px; background: #ffffff; padding: 0 12px; font-size: 14px; color: #1e293b; font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s, box-shadow 0.2s; }
    .so-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
    `;

    return (
        <div className="so-shell">
            <style>{css}</style>
            
            <header className="so-topbar">
                <div className="so-topbar-left">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{cursor: 'pointer'}} onClick={() => navigate('/bank-account-subtypes')}>
                        <line x1="19" y1="12" x2="5" y2="12"></line>
                        <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                    <h1 className="so-topbar-title">{formData.account_subtype || "Bank Account Subtype Details"}</h1>
                    <span className="so-topbar-sub">Saved</span>
                </div>
                <div className="so-topbar-right">
                    <button className="so-btn so-btn-primary" onClick={handleSave} disabled={saving}>
                        {saving ? "Saving..." : "Save"}
                    </button>
                </div>
            </header>

            <main className="so-main">
                <div className="so-container">
                    
                    <div className="so-section">
                        <div className="so-section-body">
                            <div className="so-row">
                                <div className="so-group">
                                    <label className="so-label">Account Subtype</label>
                                    <input 
                                        className="so-input" 
                                        name="account_subtype"
                                        value={formData.account_subtype}
                                        onChange={handleChange}
                                        type="text" 
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    
                </div>
            </main>
        </div>
    );
};

export default DetailsBankAccountSubtype;


