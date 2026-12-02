import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { Trash2 } from 'lucide-react';

const listCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  .app-container {
    display: flex;
    height: 100vh;
    overflow: hidden;
    background: #f4f5fa;
  }

  .main-content {
    flex: 1;
    overflow-y: auto;
  }

  .list-container {
    font-family: 'DM Sans', sans-serif;
    padding: 32px 40px;
    min-height: 100%;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
  }

  .page-title {
    font-family: 'Sora', sans-serif;
    font-size: 20px;
    font-weight: 700;
    color: #0f172a;
  }

  .btn-primary {
    background: #099268;
    color: #ffffff;
    height: 40px;
    padding: 0 20px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s;
  }
  .btn-primary:hover { background: #087f5b; transform: translateY(-1px); }

  .btn-secondary {
    background: white;
    border: 1px solid #e2e8f0;
    color: #475569;
    height: 32px;
    padding: 0 16px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }
  .btn-secondary:hover { background: #f8fafc; border-color: #cbd5e1; }

  .btn-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 6px;
    border: 1px solid transparent;
    background: transparent;
    cursor: pointer;
    transition: all 0.2s;
  }
  .btn-icon-danger {
    color: #ef4444;
  }
  .btn-icon-danger:hover {
    background: #fef2f2;
    border-color: #fecaca;
  }

  .table-card {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(15, 14, 30, 0.02);
    overflow: hidden;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  .data-table th {
    background: #f8fafc;
    padding: 16px 24px;
    font-size: 12px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid #e2e8f0;
  }

  .data-table td {
    padding: 16px 24px;
    font-size: 14px;
    color: #334155;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
  }
  
  .data-table tr.clickable-row { cursor: pointer; transition: background 0.2s; }
  .data-table tr.clickable-row:hover { background: #f8fafc; }

  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    background: #e0f2fe;
    color: #0284c7;
  }
  .status-draft { background: #f1f5f9; color: #475569; }
  .status-completed { background: #dcfce7; color: #166534; }
  .status-submitted { background: #e3f2fd; color: #1565c0; }
  .status-cancelled { background: #fee2e2; color: #991b1b; }

  .empty-state {
    padding: 60px 20px;
    text-align: center;
    color: #64748b;
  }
  
  .checkbox-cell {
    width: 40px;
    text-align: center;
  }
  
  .checkbox-cell input {
    width: 16px;
    height: 16px;
    cursor: pointer;
  }
`;

const ListEstimation = () => {
    const [estimations, setEstimations] = useState([]);
    const [selectedEstimations, setSelectedEstimations] = useState([]);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const quotationIdParam = searchParams.get('quotation_id');
    const quotationPkParam = searchParams.get('quotation_pk');

    useEffect(() => {
        fetchEstimations();
    }, []);

    const fetchEstimations = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimations/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                let sortedData = Array.isArray(data) 
                    ? [...data].sort((a, b) => (b.estimation_id || '').localeCompare(a.estimation_id || ''))
                    : [];
                if (quotationIdParam || quotationPkParam) {
                    sortedData = sortedData.filter(e => {
                        const qid = String(e.quotation_id || '');
                        return (quotationIdParam && qid === String(quotationIdParam)) ||
                            (quotationPkParam && qid === String(quotationPkParam));
                    });
                }
                setEstimations(sortedData);
            }
        } catch (error) {
            console.error('Failed to fetch estimations:', error);
        }
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to delete this estimation?')) return;
        
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimations/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setEstimations(prev => prev.filter(est => est.id !== id));
            } else {
                alert('Failed to delete estimation');
            }
        } catch (error) {
            console.error('Failed to delete estimation:', error);
        }
    };

    const handleDeleteSelected = async () => {
        const selectedObjs = estimations.filter(e => selectedEstimations.includes(e.id));
        if (selectedObjs.some(o => o.status === "Submitted")) {
            alert("Cannot delete a submitted document. Please deselect any submitted estimations or cancel them first.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedEstimations.length} selected estimations?`)) return;

        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const deletePromises = selectedEstimations.map(id => 
                fetch(`${API_BASE_URL}/estimations/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            );

            const responses = await Promise.all(deletePromises);
            const failed = responses.filter(r => !r.ok);
            if (failed.length > 0) {
                alert(`Failed to delete ${failed.length} estimations.`);
            }
            
            setEstimations(prev => prev.filter(est => !selectedEstimations.includes(est.id)));
            setSelectedEstimations([]);
        } catch (error) {
            console.error('Failed to delete selected estimations:', error);
            alert("Network error while deleting.");
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedEstimations(estimations.map(est => est.id));
        } else {
            setSelectedEstimations([]);
        }
    };

    const handleSelectEstimation = (e, id) => {
        e.stopPropagation();
        setSelectedEstimations(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    return (
        <>
            <style>{listCss}</style>
            <div className="app-container">
                <div className="main-content">
                    <div className="list-container">
                        <div className="page-header">
                            <h2 className="page-title">{pluralize(getDoctypeAlias('Estimation'))}</h2>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {selectedEstimations.length > 0 && (
                                    <button 
                                        className="btn-primary" 
                                        style={{ background: '#ef4444' }} 
                                        onClick={handleDeleteSelected}
                                    >
                                        Delete Selected ({selectedEstimations.length})
                                    </button>
                                )}
                                <button className="btn-primary" onClick={() => navigate('/estimations/new')}>
                                    New Estimation
                                </button>
                            </div>
                        </div>
                        <div className="table-card">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th className="checkbox-cell">
                                            <input 
                                                type="checkbox" 
                                                checked={estimations.length > 0 && selectedEstimations.length === estimations.length}
                                                onChange={handleSelectAll}
                                            />
                                        </th>
                                        <th>Estimation ID</th>
                                        <th>Based On</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {estimations.map((est) => (
                                        <tr key={est.id} className="clickable-row" onClick={() => navigate(`/estimations/view/${est.id}`)}>
                                            <td className="checkbox-cell" onClick={e => e.stopPropagation()}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={selectedEstimations.includes(est.id)}
                                                    onChange={(e) => handleSelectEstimation(e, est.id)}
                                                />
                                            </td>
                                            <td style={{ fontWeight: 600 }}>{est.estimation_id}</td>
                                            <td>{est.based_on || '-'}</td>
                                            <td>{est.date}</td>
                                            <td><span className={`status-badge status-${est.status.toLowerCase()}`}>{est.status}</span></td>
                                            <td>
                                                <button 
                                                    className="btn-icon btn-icon-danger" 
                                                    title="Delete Estimation"
                                                    onClick={(e) => handleDelete(e, est.id)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {estimations.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="empty-state">No estimations found</td>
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

export default ListEstimation;
