import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap');
  
  .stock-ledger-detail-container {
    font-family: 'Inter', sans-serif;
    background: #f8fafc;
    min-height: 100vh;
    padding: 32px 40px;
  }
  
  .stock-ledger-detail-container .page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
  }
  
  .stock-ledger-detail-container .page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px !important;
    font-weight: 800 !important;
    letter-spacing: -0.02em;
    color: #0f172a;
    margin: 0;
  }
  
  .stock-ledger-detail-container .detail-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(15, 14, 30, 0.02);
    padding: 24px 32px;
  }
  
  .stock-ledger-detail-container .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px 32px;
  }
  
  .stock-ledger-detail-container .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  
  .stock-ledger-detail-container label {
    font-size: 12px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  .stock-ledger-detail-container input[type="text"] {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    color: #334155;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    width: 100%;
    outline: none;
    transition: all 0.2s;
  }
  
  .stock-ledger-detail-container input[type="text"]:focus {
    border-color: #94a3b8;
    background: #ffffff;
  }
  
  .stock-ledger-detail-container .checkbox-group {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 16px;
    margin-bottom: 8px;
  }
  
  .stock-ledger-detail-container input[type="checkbox"] {
    appearance: none;
    -webkit-appearance: none;
    width: 18px;
    height: 18px;
    border: 2px solid #cbd5e1;
    border-radius: 4px;
    cursor: pointer;
    vertical-align: middle;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    transition: all 0.15s ease;
    margin: 0;
  }
  
  .stock-ledger-detail-container input[type="checkbox"]:checked {
    background-color: #099268;
    border-color: #099268;
  }
  
  .stock-ledger-detail-container input[type="checkbox"]:checked::after {
    content: '';
    display: block;
    width: 5px;
    height: 10px;
    border: solid #ffffff;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
    position: absolute;
    top: 1px;
    left: 5px;
  }
  
  .stock-ledger-detail-container .checkbox-group label {
    text-transform: none;
    letter-spacing: normal;
    font-size: 14px;
    color: #334155;
  }
`;

const DetailStockLedger = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [entry, setEntry] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEntry = async () => {
            try {
                // Fetch ledger entries and filter by id (or we could add a get-by-id endpoint)
                const res = await axios.get(`${API_BASE_URL}/stock-ledger/ledger`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                const found = res.data.find(e => e.id === id);
                if (found) {
                    setEntry(found);
                }
            } catch (error) {
                console.error("Error fetching ledger entry:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchEntry();
    }, [id]);

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
    if (!entry) return <div style={{ padding: '40px', textAlign: 'center' }}>Ledger Entry not found.</div>;

    const InputField = ({ label, value, readOnly = true }) => (
        <div className="form-group">
            <label>{label}</label>
            <input 
                type="text" 
                value={value || ''} 
                readOnly={readOnly}
            />
        </div>
    );

    const CheckboxField = ({ label, checked }) => (
        <div className="checkbox-group">
            <input 
                type="checkbox" 
                checked={checked || false} 
                readOnly 
            />
            <label>{label}</label>
        </div>
    );

    return (
        <div className="app-container stock-ledger-detail-container">
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="main-content" style={{ padding: 0, background: 'transparent' }}>
                <div className="page-action-bar">
                    <h1 className="page-title">
                        {entry.id}
                    </h1>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button style={{
                            background: "linear-gradient(to bottom, #ffffff, #f1f5f9)", 
                            border: "1px solid #cbd5e1", 
                            color: "#334155", 
                            padding: "6px 12px", 
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "600",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            cursor: "pointer",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
                        }} onClick={() => navigate('/stock-ledger')}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                            Back
                        </button>
                    </div>
                </div>

                <div className="detail-card">
                    <div className="form-grid">
                        <InputField label="Item Code" value={entry.item_code} />
                        <InputField label="Warehouse" value={entry.warehouse} />
                        <InputField label="Posting Date" value={entry.posting_date} />
                        <InputField label="Posting Time" value={entry.posting_time} />
                        <InputField label="Posting Datetime" value={`${entry.posting_date} ${entry.posting_time || ''}`} />
                        <div className="form-group"><label>Time Zone</label><p style={{fontSize: "12px", color: "#94a3b8", marginTop: "10px"}}>Asia/Dubai</p></div>
                        
                        <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #e2e8f0', margin: '12px 0' }}></div>
                        
                        <CheckboxField label="Is Adjustment Entry" checked={entry.is_adjustment || false} />
                        <CheckboxField label="Recalculate Incoming/Outgoing Rate" checked={entry.recalculate_rate || false} />
                        
                        <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #e2e8f0', margin: '12px 0' }}></div>
                        
                        <InputField label="Qty Change" value={entry.actual_qty} />
                        <InputField label="Qty After Transaction" value={entry.qty_after_transaction} />
                        
                        <InputField label="Incoming Rate" value={`AED ${entry.incoming_rate || 0}`} />
                        <InputField label="Valuation Rate" value={`AED ${entry.valuation_rate || entry.incoming_rate || 0}`} />
                        
                        <InputField label="Stock Value" value={`AED ${entry.stock_value || 0}`} />
                        <InputField label="Change in Stock Value" value={`AED ${entry.stock_value_difference || 0}`} />
                        
                        <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #e2e8f0', margin: '12px 0' }}></div>
                        
                        <InputField label="Voucher Type" value={entry.voucher_type} />
                        <InputField label="Voucher No" value={entry.voucher_no} />
                        <InputField label="Voucher Detail No" value={entry.id.substring(0,10)} />
                        
                        <InputField label="Fiscal Year" value={entry.posting_date ? entry.posting_date.substring(0,4) : ""} />
                        
                        <InputField label="Company" value={entry.company || ""} />
                        <InputField label="Stock UOM" value={entry.uom || ""} />
                        
                        <div style={{ gridColumn: '1 / -1' }}>
                            <div className="mt-4 flex flex-col gap-2">
                                <CheckboxField label="Is Cancelled" checked={entry.is_cancelled || false} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DetailStockLedger;
