import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const DetailsBankAccountType = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    
    const [formData, setFormData] = useState({
        account_type: ""
    });

    useEffect(() => {
        fetchDetails();
    }, [id]);

    const fetchDetails = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                ...(token && { "Authorization": `Bearer ${token}` })
            };
            const response = await fetch(`${API_BASE_URL}/bank-account-types/${id}`, { headers });
            
            if (response.ok) {
                const data = await response.json();
                setFormData({
                    account_type: data.account_type || ""
                });
            } else {
                alert("Failed to fetch details.");
                navigate("/bank-account-types");
            }
        } catch (error) {
            console.error("Error fetching bank account type:", error);
            alert("Network error fetching details.");
        } finally {
            setFetching(false);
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
        if (!formData.account_type) {
            alert("Please fill in the required field: Account Type.");
            return;
        }

        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        const payload = { ...formData };

        try {
            const res = await fetch(`${API_BASE_URL}/bank-account-types/${id}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                alert("Bank Account Type Updated Successfully!");
                navigate('/bank-account-types');
            } else {
                const err = await res.json();
                alert(`Failed to save: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error saving bank account type:", error);
            alert("Network error while saving.");
        } finally {
            setLoading(false);
        }
    };

    // --- CSS Styles ---
    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: none; display: flex; align-items: center; justify-content: center; flex-shrink: 0; cursor: pointer; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .so-topbar-right { display: flex; align-items: center; gap: 10px; }
    
    .so-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; justify-content: center; outline: none; }
    .so-btn-primary { background: #111827; color: #ffffff; }
    .so-btn-primary:hover { background: #1f2937; }
    
    .so-body { flex: 1; display: flex; overflow: hidden; }
    
    .so-main { flex: 1; overflow-y: auto; padding: 24px; background: #f4f5fa; }
    .so-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
    
    .so-fg { display: flex; flex-direction: column; gap: 6px; max-width: 500px; }
    .so-label { font-size: 13px; font-weight: 500; color: #64748b; }
    
    .so-input { height: 38px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s; }
    .so-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59,130,246,0.1); }
    `;

    if (fetching) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f4f5fa' }}>
                Loading Details...
            </div>
        );
    }

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                {/* TOP BAR */}
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <div className="so-topbar-icon" onClick={() => navigate('/bank-account-types')}>
                            <svg viewBox="0 0 24 24" style={{ width: 20, height: 20, stroke: "#64748b", fill: "none", strokeWidth: 2 }}>
                                <line x1="3" y1="12" x2="21" y2="12"></line>
                                <line x1="3" y1="6" x2="21" y2="6"></line>
                                <line x1="3" y1="18" x2="21" y2="18"></line>
                            </svg>
                        </div>
                        <span className="so-topbar-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <span onClick={() => navigate('/bank-account-types')} style={{ cursor: 'pointer', color: '#64748b', fontSize: '13px', fontWeight: 500, textDecoration: 'underline' }}>Bank Account Types</span> <span style={{ color: '#cbd5e1' }}>/</span>
                            <span>{formData.account_type}</span>
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        <button type="button" className="so-btn so-btn-primary" onClick={handleSave} disabled={loading}>
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>
                </div>

                {/* body */}
                <div className="so-body">
                    <main className="so-main">
                        <form>
                            <div className="so-card">
                                <div className="so-fg">
                                    <label className="so-label">Account Type</label>
                                    <input 
                                        type="text" 
                                        className="so-input" 
                                        name="account_type" 
                                        value={formData.account_type} 
                                        onChange={handleChange} 
                                    />
                                </div>
                            </div>
                        </form>
                    </main>
                </div>
            </div>
        </>
    );
};

export default DetailsBankAccountType;


