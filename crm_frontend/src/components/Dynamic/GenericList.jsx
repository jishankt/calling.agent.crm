import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { getDoctypeAlias } from '../../utils/doctypeAliases';
import PermissionGuard from '../PermissionGuard';
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const css = `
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
      background: #f4f5fa;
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
      padding: 16px 20px;
      font-size: 14px;
      color: #334155;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }
    
    .data-table td:first-child { font-weight: 600; color: #1e293b; }

    .data-table tbody tr {
      cursor: pointer;
    }

    .data-table tbody tr:hover { background: #f8fafc; }

    .empty-state {
      padding: 60px 20px;
      text-align: center;
      color: #64748b;
    }
`;

/**
 * GenericList automatically renders a data table based on the fields defined in the database
 * for a specific DocType. It fetches the schema via API to build the columns Dynamically.
 */
const GenericList = ({ moduleName, doctype }) => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const [fields, setFields] = useState([]);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
        // Fetch fields and records in parallel
        Promise.all([
            fetch(`${API_BASE_URL}/docfields/by_doctype_name/${doctype}`, { headers: authHeaders }).then(res => {
                if (!res.ok) throw new Error("Failed to fetch fields");
                return res.json();
            }),
            fetch(`${API_BASE_URL}/generic_docs/${doctype}`, { headers: authHeaders }).then(res => {
                if (!res.ok) return []; // If endpoint doesn't exist yet, return empty
                return res.json();
            })
        ])
            .then(([fieldData, recordData]) => {
                if (Array.isArray(fieldData)) {
                    // Filter out hidden fields and limit to 6 columns for list view
                    setFields(fieldData.filter(f => !f.hidden).slice(0, 6));
                }
                if (Array.isArray(recordData)) {
                    setRecords(recordData);
                }
                setLoading(false);
            })
            .catch(err => {
                setError(err.message || "Failed to load data");
                setLoading(false);
            });
    }, [doctype]);

    if (loading) return <div style={{ padding: '2rem', color: '#6b7280' }}>Loading list view for {getDoctypeAlias(doctype)}...</div>;
    if (error) return <div style={{ padding: '2rem', color: '#ef4444' }}>Error: {error}</div>;

    const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" width="16" height="16"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;

    return (
        <>
            <style>{css}</style>
            <div className="app-container">
                <div className="main-content">
                    <div className="list-container">
                        <div className="page-header">
                            <div>
                                <h1 className="page-title">{getDoctypeAlias(doctype)}</h1>
                                <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                                    Manage and view all your {getDoctypeAlias(doctype).toLowerCase()}s.
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <PermissionGuard doctype={doctype} action="create">
                                    <button
                                        className="btn-primary"
                                        onClick={() => navigate(`/app/${moduleName.toLowerCase()}/${doctype.toLowerCase()}/new`)}
                                    >
                                        + Add {getDoctypeAlias(doctype)}
                                    </button>
                                </PermissionGuard>
                            </div>
                        </div>

                        <div className="table-card">
                            {fields.length === 0 ? (
                                <div className="empty-state">
                                    No database fields configured for {doctype} yet.
                                </div>
                            ) : (
                                <>
<div style={{ overflowX: "auto" }}>
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                {fields.map((field) => (
                                                    <th key={field.id}>{field.label}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {records.length === 0 ? (
                                                <tr>
                                                    <td colSpan={fields.length} className="empty-state">
                                                        No records found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginateItems(records, __pgPage, __pgSize).map((record) => (
                                                    <tr key={record.id} onClick={() => navigate(`/app/${moduleName.toLowerCase()}/${doctype.toLowerCase()}/${record.id}`)}>
                                                        {fields.map((field) => (
                                                            <td key={field.id}>
                                                                {record.data && record.data[field.fieldname] ? String(record.data[field.fieldname]) : "-"}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
      <PaginationBar
        totalItems={(records || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default GenericList;

