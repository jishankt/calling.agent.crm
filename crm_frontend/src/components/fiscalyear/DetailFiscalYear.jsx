import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';

const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .fy-page {
    width: 100%;
    height: calc(100vh - 64px);
    background: #f4f5fa;
    font-family: 'Inter', sans-serif;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    line-height: 1.5;
  }

  .fy-action-bar {
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    padding: 10px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .fy-action-bar-left {
    display: flex;
    align-items: center;
    gap: 15px;
  }
  .fy-action-bar h2 {
    font-size: 20px;
    font-weight: 600;
    color: #1e293b;
    letter-spacing: -0.3px;
  }
  
  .fy-btn-back {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: none;
    background: transparent;
    border-radius: 6px;
    cursor: pointer;
    color: #64748b;
  }
  .fy-btn-back:hover {
    background: #f1f5f9;
    color: #334155;
  }

  .fy-badge-enabled {
    background: #dcfce7;
    color: #166534;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
  }
  .fy-badge-disabled {
    background: #f1f5f9;
    color: #475569;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
  }

  .fy-body {
    flex: 1;
    overflow-y: auto;
    padding: 16px 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .fy-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 20px;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  }
  .fy-card-title {
    font-size: 18px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 5px;
  }
  .fy-card-subtitle {
    font-size: 14px;
    color: #64748b;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid #f1f5f9;
  }

  .fy-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 25px 20px;
  }
  .fy-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .fy-label {
    font-size: 13px;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .fy-value {
    font-size: 15px;
    color: #1e293b;
    font-weight: 500;
  }

  .fy-companies-list {
    margin-top: 25px;
    border-top: 1px solid #f1f5f9;
    padding-top: 20px;
  }
  .fy-companies-title {
    font-size: 15px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 10px;
  }
  .fy-company-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    margin-bottom: 8px;
    font-size: 14px;
    color: #334155;
    font-weight: 500;
  }
  
  .fy-loading, .fy-error {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 15px;
    color: #64748b;
  }
`;

const DetailFiscalYear = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [fiscalYear, setFiscalYear] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchFiscalYear = async () => {
            try {
                const token = localStorage.getItem('token') || localStorage.getItem('access_token');
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const response = await axios.get(`${API_BASE_URL}/fiscal-years/${id}`, config);
                setFiscalYear(response.data);
            } catch (err) {
                console.error('Error fetching fiscal year details:', err);
                setError('Failed to fetch fiscal year details.');
            } finally {
                setLoading(false);
            }
        };
        fetchFiscalYear();
    }, [id]);

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    if (loading) {
        return (
            <div style={{ display: 'flex' }}>
                <div style={{ flex: 1, padding: 40, textAlign: 'center', color: '#64748b' }}>Loading...</div>
            </div>
        );
    }

    if (error || !fiscalYear) {
        return (
            <div style={{ display: 'flex' }}>
                <div style={{ flex: 1, padding: 40, textAlign: 'center', color: '#ef4444' }}>{error || 'Fiscal Year not found.'}</div>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex' }}>
            <style>{css}</style>
            
            <div className="fy-page">
                <div className="fy-action-bar">
                    <div className="fy-action-bar-left">
                        <button className="fy-btn-back" onClick={() => navigate('/fiscal-year')} title="Back">
                            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path d="M15 18l-6-6 6-6" />
                            </svg>
                        </button>
                        <h2>{fiscalYear.year_name}</h2>
                        <span className={fiscalYear.disabled ? "fy-badge-disabled" : "fy-badge-enabled"}>
                            {fiscalYear.disabled ? 'Disabled' : 'Enabled'}
                        </span>
                    </div>
                </div>

                <div className="fy-body">
                    <div className="fy-card">
                        <h3 className="fy-card-title">Fiscal Year Information</h3>
                        <p className="fy-card-subtitle">Details and configuration for this fiscal year.</p>

                        <div className="fy-grid">
                            <div className="fy-field">
                                <span className="fy-label">Year Name</span>
                                <span className="fy-value">{fiscalYear.year_name}</span>
                            </div>
                            <div className="fy-field">
                                <span className="fy-label">Is Short/Long Year</span>
                                <span className="fy-value">{fiscalYear.is_short_long_year ? 'Yes' : 'No'}</span>
                            </div>
                            <div className="fy-field">
                                <span className="fy-label">Start Date</span>
                                <span className="fy-value">{formatDate(fiscalYear.year_start_date)}</span>
                            </div>
                            <div className="fy-field">
                                <span className="fy-label">End Date</span>
                                <span className="fy-value">{formatDate(fiscalYear.year_end_date)}</span>
                            </div>
                        </div>

                        {fiscalYear.companies && fiscalYear.companies.length > 0 && (
                            <div className="fy-companies-list">
                                <h4 className="fy-companies-title">Associated Companies</h4>
                                <div>
                                    {fiscalYear.companies.map((comp, idx) => (
                                        <div key={idx} className="fy-company-item">
                                            <svg width="16" height="16" fill="none" stroke="#64748b" strokeWidth="2" viewBox="0 0 24 24">
                                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                            </svg>
                                            {comp.company}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DetailFiscalYear;

