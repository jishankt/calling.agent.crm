import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDoctypes } from './Doctypes';

const DoctypeList = () => {
    const navigate = useNavigate();
    const { doctypes, loading, error } = useDoctypes();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredDoctypes = doctypes.filter(dt => 
        dt.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    .list-container {
      background: #f4f5fa;
      min-height: 100vh;
      font-family: 'DM Sans', sans-serif;
      padding: 32px 40px;
    }
    .page-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;
    }
    .page-title {
      font-family: 'Sora', sans-serif; font-size: 20px; font-weight: 700; color: #0f172a;
    }
    .btn-primary {
      background: #099268; color: #ffffff; height: 40px; padding: 0 20px; border-radius: 7px;
      font-size: 14px; font-weight: 600; cursor: pointer; border: none; display: flex;
      align-items: center; gap: 8px; transition: all 0.2s; font-family: 'DM Sans', sans-serif;
    }
    .btn-primary:hover { background: #087f5b; }

    .action-bar {
      background: #ffffff; border-radius: 12px 12px 0 0; padding: 16px 24px;
      display: flex; justify-content: space-between; align-items: center; border: 1px solid #e9ecf2; border-bottom: none;
    }
    .search-input {
      height: 38px; width: 300px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 7px;
      font-size: 13.5px; outline: none; font-family: 'DM Sans', sans-serif; transition: border-color 0.15s;
    }
    .search-input:focus { border-color: #099268; }

    .table-card {
      background: #ffffff; border: 1px solid #e9ecf2; border-radius: 0 0 12px 12px;
      box-shadow: 0 2px 8px rgba(15,14,30,0.03); overflow: hidden;
    }
    .data-table { width: 100%; border-collapse: collapse; text-align: left; }
    .data-table th {
      background: #f8fafc; padding: 12px 16px; font-size: 12px; font-weight: 600;
      color: #475569; border-bottom: 1px solid #e2e8f0; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .data-table td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; color: #1e293b; vertical-align: middle; }
    .data-table tr:hover { background: #f8fafc; }
    
    .empty-state { padding: 48px; text-align: center; color: #64748b; font-size: 14px; }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="list-container">
                <div className="page-header">
                    <h1 className="page-title">System DocTypes</h1>
                    <button className="btn-primary" onClick={() => navigate("/admin/settings")}>
                        + Create DocType
                    </button>
                </div>

                <div className="action-bar">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search DocTypes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <span style={{ fontSize: 13, color: "#64748b" }}>
                        Total: {filteredDoctypes.length} doctypes
                    </span>
                </div>

                <div className="table-card">
                    {loading ? (
                        <div className="empty-state">Loading doctypes...</div>
                    ) : error ? (
                        <div className="empty-state" style={{ color: "#ef4444" }}>
                            {error}
                        </div>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: "60px", textAlign: "center" }}>#</th>
                                        <th>DocType Name</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDoctypes.length === 0 ? (
                                        <tr>
                                            <td colSpan="2" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                                                No doctypes found matching "{searchTerm}"
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredDoctypes.map((dt, index) => (
                                            <tr key={dt}>
                                                <td style={{ textAlign: "center", color: "#64748b" }}>
                                                    {index + 1}
                                                </td>
                                                <td style={{ fontWeight: 600, color: "#0f172a" }}>
                                                    {dt}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default DoctypeList;
