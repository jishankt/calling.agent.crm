import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { ArrowLeft, Edit, FileText, Calendar, Hash, Tag, Activity } from 'lucide-react';

const detailCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=Inter:wght@400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  .detail-wrapper {
    min-height: 100vh;
    background: #f4f7fe;
    font-family: 'Inter', sans-serif;
    padding: 40px;
    color: #1b2559;
  }

  .header-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;
  }

  .back-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    background: transparent;
    border: none;
    color: #1b2559;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }
  .back-btn:hover {
    transform: translateX(-4px);
    color: #0f172a;
  }

  .edit-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #099268;
    color: #fff;
    border: none;
    padding: 10px 24px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0px 4px 12px rgba(9, 146, 104, 0.25);
    transition: all 0.2s ease;
  }
  .edit-btn:hover {
    background: #087f5b;
    transform: translateY(-2px);
    box-shadow: 0px 6px 16px rgba(9, 146, 104, 0.35);
  }

  .main-card {
    background: #ffffff;
    border-radius: 20px;
    padding: 40px;
    box-shadow: 0 10px 30px rgba(112, 144, 176, 0.08);
  }

  .card-title {
    font-family: 'Sora', sans-serif;
    font-size: 28px;
    font-weight: 700;
    margin-bottom: 30px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: #1b2559;
  }

  .info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 24px;
    margin-bottom: 40px;
  }

  .info-box {
    background: #f4f7fe;
    padding: 20px;
    border-radius: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    transition: all 0.3s ease;
  }
  .info-box:hover {
    background: #e9edf7;
    transform: translateY(-2px);
  }

  .info-label {
    font-size: 13px;
    color: #a3aed0;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 6px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .info-value {
    font-size: 16px;
    font-weight: 700;
    color: #1b2559;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 6px 14px;
    border-radius: 30px;
    font-size: 13px;
    font-weight: 700;
    background: #e2e8f0;
    color: #475569;
  }
  .status-draft { background: #e2e8f0; color: #475569; }
  .status-completed { background: #def7ec; color: #03543f; }
  .status-submitted { background: #e1effe; color: #1e429f; }
  .status-cancelled { background: #fde8e8; color: #9b1c1c; }

  .items-section {
    margin-top: 40px;
  }

  .section-title {
    font-family: 'Sora', sans-serif;
    font-size: 20px;
    font-weight: 700;
    margin-bottom: 20px;
    color: #1b2559;
  }

  .items-table {
    width: 100%;
    border-collapse: collapse;
    background: #ffffff;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #e9edf7;
  }

  .items-table th {
    background: #f4f7fe;
    padding: 16px 24px;
    font-size: 13px;
    font-weight: 600;
    color: #a3aed0;
    text-transform: uppercase;
    text-align: left;
    letter-spacing: 0.5px;
  }

  .items-table td {
    padding: 20px 24px;
    font-size: 15px;
    font-weight: 500;
    color: #1b2559;
    border-top: 1px solid #e9edf7;
  }
  
  .items-table tr:hover td {
    background: #fcfdff;
  }

  .empty-items {
    text-align: center;
    padding: 40px;
    color: #a3aed0;
    font-weight: 500;
  }
  .clp-section-stack { display: flex; flex-direction: column; gap: 16px; }
  .clp-section-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); overflow: visible; }
  .clp-section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid #f1f5f9; }
  .clp-section-header-left { display: flex; align-items: center; gap: 12px; }
  .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; background: #eff6ff; color: #2563eb; font-family: 'Sora', sans-serif; font-size: 12px; font-weight: 700; flex-shrink: 0; border: 1px solid #dbeafe; }
  .clp-section-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 700; color: #0f172a; margin: 0; }
  .clp-section-body { padding: 20px 24px; }
`;

const EstimationDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [estimation, setEstimation] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEstimation();
    }, [id]);

    const fetchEstimation = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimations/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setEstimation(data);
            }
        } catch (error) {
            console.error('Failed to fetch estimation:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div style={{ padding: '40px', fontFamily: 'Inter', color: '#1b2559' }}>Loading...</div>;
    }

    if (!estimation) {
        return <div style={{ padding: '40px', fontFamily: 'Inter', color: '#d9534f' }}>Estimation not found.</div>;
    }

    return (
        <>
            <style>{detailCss}</style>
            <div className="detail-wrapper">
                <div className="header-actions">
                    <button className="back-btn" onClick={() => navigate('/estimations')}>
                        <ArrowLeft size={20} /> Back to List
                    </button>
                    <button className="edit-btn" onClick={() => navigate(`/estimations/${id}`)}>
                        <Edit size={18} /> Edit Estimation
                    </button>
                </div>

                <div className="clp-section-stack">
                    <div className="clp-section-card">
                        <div className="clp-section-header">
                            <div className="clp-section-header-left">
                                <span className="clp-section-number-badge">01</span>
                                <h2 className="clp-section-title">{getDoctypeAlias('Estimation')} Details</h2>
                            </div>
                        </div>
                        <div className="clp-section-body">
                            <div className="info-grid" style={{ marginBottom: 0 }}>
                        <div className="info-box">
                            <span className="info-label"><Hash size={14} /> ID</span>
                            <span className="info-value">{estimation.estimation_id}</span>
                        </div>
                        <div className="info-box">
                            <span className="info-label"><Tag size={14} /> Based On</span>
                            <span className="info-value" style={{ textTransform: 'capitalize' }}>
                                {estimation.based_on || 'N/A'}
                            </span>
                        </div>
                        <div className="info-box">
                            <span className="info-label"><FileText size={14} /> Quotation ID</span>
                            <span className="info-value">{estimation.quotation_id || 'None'}</span>
                        </div>
                        <div className="info-box">
                            <span className="info-label"><Calendar size={14} /> Date</span>
                            <span className="info-value">{estimation.date}</span>
                        </div>
                        <div className="info-box">
                            <span className="info-label"><Activity size={14} /> Status</span>
                            <span className={`status-badge status-${estimation.status.toLowerCase()}`}>
                                {estimation.status}
                            </span>
                        </div>
                            </div>
                        </div>
                    </div>

                    <div className="clp-section-card">
                        <div className="clp-section-header">
                            <div className="clp-section-header-left">
                                <span className="clp-section-number-badge">02</span>
                                <h3 className="clp-section-title">Estimation Items</h3>
                            </div>
                        </div>
                        <div className="clp-section-body">
                        <table className="items-table">
                            <thead>
                                <tr>
                                    <th>Item Code</th>
                                    <th>Description</th>
                                    <th>Qty</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {estimation.quotation_details && estimation.quotation_details.length > 0 ? (
                                    estimation.quotation_details.map((detail, idx) => (
                                        <tr key={idx}>
                                            <td style={{ fontWeight: 600 }}>{detail.item || '-'}</td>
                                            <td style={{ color: '#707eae' }}>{detail.description || '-'}</td>
                                            <td>{detail.qty}</td>
                                            <td style={{ fontWeight: 700, color: '#1b2559' }}>${parseFloat(detail.amount).toFixed(2)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="empty-items">No items found for this estimation</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default EstimationDetail;
