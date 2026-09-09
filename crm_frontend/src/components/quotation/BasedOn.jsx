import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../../config';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
  
  .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
  .so-title-area h2 { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 700; color: #0f172a; margin: 0; }
  .so-subtitle { font-size: 13px; color: #64748b; margin-top: 2px; }
  
  .so-actions { display: flex; gap: 12px; align-items: center; }
  .so-btn { height: 36px; padding: 0 16px; border-radius: 6px; font-size: 13.5px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; border: none; }
  .so-btn-cancel { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
  .so-btn-cancel:hover { background: #f8fafc; color: #0f172a; }
  .so-btn-save { background: #099268; color: #ffffff; box-shadow: 0 1px 2px rgba(9,146,104,0.2); }
  .so-btn-save:hover { background: #087f5b; transform: translateY(-1px); }

  .so-main { flex: 1; overflow-y: auto; padding: 24px; }
  .so-content { max-width: 1080px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }
  
  .so-section { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 10px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.015); }
  .so-section-header { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
  .so-badge { width: 26px; height: 26px; border-radius: 50%; background: #099268; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; font-family: 'Sora', sans-serif; }
  .so-section-title { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 700; color: #0f172a; }

  .so-grid { display: grid; grid-template-columns: 1fr; gap: 20px; max-width: 600px; }
  
  .so-fg { display: flex; flex-direction: column; gap: 6px; }
  .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
  .so-input { height: 40px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 14px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
  .so-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
`;

const BasedOn = () => {
    const [newName, setNewName] = useState('');
    const location = useLocation();
    const navigate = useNavigate();

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newName.trim()) return;

        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimation-based-on/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: newName.trim() })
            });

            if (res.ok) {
                const created = await res.json();
                
                const searchParams = new URLSearchParams(location.search);
                const returnTo = searchParams.get('returnTo');
                
                if (returnTo) {
                    navigate(`${returnTo}?based_on=${encodeURIComponent(created.name)}`);
                } else {
                    navigate('/estimation-based-on');
                }
            } else {
                alert('Failed to create type. It might already exist.');
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                <header className="so-topbar">
                    <div className="so-title-area">
                        <h2>New "Based On" Type</h2>
                        <div className="so-subtitle">Create a new estimation basis type</div>
                    </div>
                    <div className="so-actions">
                        <button className="so-btn so-btn-cancel" onClick={() => navigate(-1)}>Cancel</button>
                        <button className="so-btn so-btn-save" onClick={handleCreate}>
                            ? Save
                        </button>
                    </div>
                </header>

                <main className="so-main">
                    <div className="so-content">
                        <div className="so-section">
                            <div className="so-section-header">
                                <div className="so-badge">1</div>
                                <h3 className="so-section-title"> {getDoctypeAlias('Type')} Details </h3>
                            </div>
                            
                            <form className="so-grid" onSubmit={handleCreate}>
                                <div className="so-fg">
                                    <label className="so-label">Type Name</label>
                                    <input
                                        type="text"
                                        className="so-input"
                                        placeholder=""
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                            </form>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
};

export default BasedOn;



