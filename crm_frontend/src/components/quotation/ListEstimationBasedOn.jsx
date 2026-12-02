import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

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
  
  .data-table tr:hover { background: #f8fafc; }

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
`;

const ListEstimationBasedOn = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const [types, setTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchTypes();
    }, []);

    const fetchTypes = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimation-based-on/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTypes(data);
            }
        } catch (error) {
            console.error('Failed to fetch types:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this type?')) return;

        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimation-based-on/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setTypes(types.filter(t => t.id !== id));
            } else {
                alert('Failed to delete type');
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            <style>{listCss}</style>
            <div className="app-container">
                <div className="main-content">
                    <div className="list-container">
                        <div className="page-header">
                            <h2 className="page-title">{pluralize(getDoctypeAlias('Estimation Based On Type'))}</h2>
                            <button className="btn-primary" onClick={() => navigate('/estimation-based-on/new')}>
                                <span>+</span> Create New
                            </button>
                        </div>

                        <div className="table-card">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th style={{ width: 100, textAlign: 'center' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="3" style={{ textAlign: 'center' }}>Loading...</td></tr>
                                    ) : types.length === 0 ? (
                                        <tr><td colSpan="3" style={{ textAlign: 'center' }}>No types found</td></tr>
                                    ) : (
                                        paginateItems(types, __pgPage, __pgSize).map(t => (
                                            <tr key={t.id}>
                                                <td>{t.id}</td>
                                                <td style={{ fontWeight: 600 }}>{t.name}</td>
                                                <td style={{ textAlign: 'center' }}>
                                                    <button style={{ color: '#ef4444', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }} onClick={() => handleDelete(t.id)}>
                                                        <Trash2 size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
      <PaginationBar
        totalItems={(types || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
                    </div>
                </div>
            </div>
        </>
    );
};

export default ListEstimationBasedOn;
