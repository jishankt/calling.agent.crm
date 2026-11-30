import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  RefreshCw,
  FileSpreadsheet,
  Building2,
  Phone,
  Mail,
  User,
  MoreHorizontal,
  SlidersHorizontal,
  ExternalLink,
  Eye,
  Trash2,
  CheckCircle2,
  XCircle,
  HelpCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

export default function ContactList({ currentModule = "contacts", onModuleChange }) {
  const navigate = useNavigate();
  
  // State Management
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [error, setError] = useState('');
  
  // Pagination State
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useGlobalPageSize();

  // 1. Fetch live database contacts rows on mount & page index shifting
  const fetchContactsRegistry = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const skip = (currentPage - 1) * recordsPerPage;
  
      const response = await fetch(`${API_BASE_URL}/contacts?skip=${skip}&limit=${recordsPerPage}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const result = await response.json();
        const sortedData = (result.data || []).sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        setContacts(sortedData);
        setTotalRecords(result.total_records || 0);
      } else {
        setError("Failed to query contacts from backend registry channel.");
        console.error("Failed to query contacts from backend registry channel.");
      }
    } catch (err) {
      setError("Network infrastructure connectivity exception.");
      console.error("Network infrastructure connectivity exception:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContactsRegistry();
  }, [currentPage, recordsPerPage]);

  // 2. Filter data arrays locally matching real-time search inputs strings
  const filteredContacts = contacts.filter(contact => {
    const fullName = `${contact.first_name} ${contact.middle_name || ''} ${contact.last_name}`.toLowerCase();
    const matchesSearch = (
      fullName.includes(searchTerm.toLowerCase()) ||
      contact.email_address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.designation?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const matchesStatus = filterStatus === 'all' || contact.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  // 3. Export Contacts to CSV
  const handleExport = () => {
    const headers = ["Full Name", "Email Address", "Designation", "Company Name", "Phone Numbers", "Social Links", "Status"];
    const rows = filteredContacts.map(c => [
      `${c.first_name} ${c.middle_name || ''} ${c.last_name}`,
      c.email_address,
      c.designation || "",
      c.company_name || "",
      (c.phone_numbers || []).map(p => `${p.phone_type}: ${p.phone_number}`).join("; "),
      (c.social_links || []).map(s => `${s.platform}: ${s.profile_url}`).join("; "),
      c.status
    ]);

    const csvContent = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contacts_export_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        /* App Container Layout */
        .app-container {
          display: flex;
          height: calc(100vh - 72px);
          overflow: hidden;
        }

        /* Main Content */
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: auto;
        }

        .contacts-page-root {
          padding: 32px 40px;
          background: #f8fafc;
          min-height: 100%;
          font-family: 'Inter', sans-serif;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .header-left h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1px;
        }

        .header-left p {
          color: #64748b;
          font-size: 16px;
          margin-top: 4px;
          font-weight: 500;
        }

        .actions {
          display: flex;
          gap: 12px;
        }

        .btn-premium {
          height: 48px;
          padding: 0 24px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          border: none;
        }

        .btn-primary {
          background: #4361ee;
          color: white;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .btn-primary:hover {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .btn-outline {
          background: white;
          color: #64748b;
          border: 1.5px solid #e2e8f0;
        }

        .btn-outline:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #1e293b;
        }

        .filter-bar {
          background: white;
          padding: 12px 24px;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 16px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          width: 100%;
          box-sizing: border-box;
          flex-wrap: wrap;
        }

        .search-area {
          position: relative;
          width: 320px;
          flex-shrink: 0;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          z-index: 5;
          pointer-events: none;
        }

        .search-input {
          display: block;
          width: 100%;
          height: 46px;
          padding: 0 16px 0 46px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .search-input:focus {
          background: white;
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
        }

        .filter-select {
          height: 46px;
          min-width: 140px;
          padding: 0 16px;
          border-radius: 14px;
          border: 1.5px solid #e2e8f0;
          background: #f8fafc;
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          outline: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-select:hover {
          border-color: #cbd5e1;
        }

        .glass-table-container {
          background: white;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .premium-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .premium-table th {
          padding: 18px 24px;
          background: #f8fafc;
          font-family: 'Outfit', sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #e2e8f0;
        }

        .premium-table td {
          padding: 18px 24px;
          font-size: 14px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          font-weight: 500;
        }

        .premium-table tr:hover { 
          background: #f8fafc; 
          cursor: pointer; 
        }

        .contact-identity {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .contact-icon-box {
          width: 44px;
          height: 44px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e0e7ff;
        }

        .contact-info {
          display: flex;
          flex-direction: column;
        }

        .contact-name { 
          font-weight: 700; 
          color: #0f172a;
          font-size: 14px;
        }

        .contact-designation {
          font-size: 12px;
          color: #64748b;
          margin-top: 2px;
        }

        .phone-badge-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .phone-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #475569;
        }

        .phone-type-tag {
          font-size: 10px;
          font-weight: 700;
          background: #f1f5f9;
          padding: 2px 6px;
          border-radius: 6px;
          color: #64748b;
          text-transform: uppercase;
        }

        .social-badge-list {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .social-tag {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 600;
          background: #f0fdf4;
          color: #16a34a;
          border: 1px solid #bbf7d0;
          padding: 4px 10px;
          border-radius: 8px;
          text-decoration: none;
          transition: all 0.15s;
        }

        .social-tag:hover {
          background: #dcfce7;
          transform: translateY(-1px);
        }

        .badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 700;
        }

        .badge-open {
          background: #eff6ff;
          color: #2563eb;
          border: 1px solid #bfdbfe;
        }

        .badge-passive {
          background: #f1f5f9;
          color: #475569;
          border: 1px solid #e2e8f0;
        }

        .badge-replied {
          background: #f0fdf4;
          color: #16a34a;
          border: 1px solid #bbf7d0;
        }

        .action-cell {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }

        .btn-icon {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          transition: 0.2s;
          border: none;
          background: transparent;
          cursor: pointer;
        }

        .btn-icon:hover { background: #f1f5f9; color: #1e293b; }

        .pagination {
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: white;
          border-top: 1px solid #e2e8f0;
        }

        .page-btn {
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          background: white;
          border: 1.5px solid #e2e8f0;
          cursor: pointer;
          transition: 0.2s;
        }

        .page-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }
        .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f1f5f9;
          border-top-color: #4361ee;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin { to { transform: rotate(360deg); } }

        .error-banner {
          background: #fef2f2;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 12px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .stat-cards {
          display: flex;
          gap: 20px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 16px 20px;
          flex: 1;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .stat-info h4 {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          margin: 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stat-number {
          font-size: 28px;
          font-weight: 800;
          color: #0f172a;
          margin-top: 4px;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          background: #eef2ff;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4361ee;
        }

        @media (max-width: 1024px) {
          .contacts-page-root {
            padding: 24px;
          }
          .filter-bar {
            flex-direction: column;
            align-items: stretch;
          }
          .search-area {
            width: 100%;
          }
          .filter-select {
            width: 100%;
          }
        }

        @media (max-width: 768px) {
          .premium-table th,
          .premium-table td {
            padding: 12px 16px;
          }
          .stat-cards {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="app-container">
                <div className="main-content">
          <div className="contacts-page-root">
            <div className="header">
              <div className="header-left">
                <h1>Contacts</h1>
                <p>Manage customer profiles, relation mappings, and networks</p>
              </div>
              <div className="actions">
                <button className="btn-premium btn-outline" onClick={fetchContactsRegistry}>
                  <RefreshCw size={18} />
                  Refresh
                </button>
                <button className="btn-premium btn-primary" onClick={() => navigate('/create-contact')}>
                  <Plus size={18} />
                  Add New Contact
                </button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="stat-cards">
              <div className="stat-card">
                <div className="stat-info">
                  <h4>Total Registry</h4>
                  <div className="stat-number">{totalRecords}</div>
                </div>
                <div className="stat-icon"><User size={24} /></div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <h4>Open Contacts</h4>
                  <div className="stat-number" style={{ color: '#2563eb' }}>
                    {contacts.filter(c => c.status === 'Open').length}
                  </div>
                </div>
                <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                  <HelpCircle size={24} />
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <h4>Passive Contacts</h4>
                  <div className="stat-number" style={{ color: '#475569' }}>
                    {contacts.filter(c => c.status === 'Passive').length}
                  </div>
                </div>
                <div className="stat-icon" style={{ background: '#f1f5f9', color: '#475569' }}>
                  <SlidersHorizontal size={24} />
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <h4>Replied</h4>
                  <div className="stat-number" style={{ color: '#16a34a' }}>
                    {contacts.filter(c => c.status === 'Replied').length}
                  </div>
                </div>
                <div className="stat-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
                  <CheckCircle2 size={24} />
                </div>
              </div>
            </div>

            <div className="filter-bar">
              <div className="search-area">
                <Search className="search-icon" size={18} />
                <input
                  className="search-input"
                  placeholder="Search by name, designation, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <select
                className="filter-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="Open">Open</option>
                <option value="Passive">Passive</option>
                <option value="Replied">Replied</option>
              </select>

              <button className="btn-premium btn-outline" onClick={handleExport} style={{ marginLeft: 'auto' }}>
                <FileSpreadsheet size={18} />
                Export
              </button>
            </div>

            {error && (
              <div className="error-banner">
                <span>⚠️ {error}</span>
                <button onClick={() => setError('')} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>—</button>
              </div>
            )}

            <div className="glass-table-container">
              {loading ? (
                <div style={{ padding: '80px', textAlign: 'center' }}>
                  <div className="spinner" style={{ margin: '0 auto 20px' }}></div>
                  <p style={{ color: '#64748b', fontWeight: 600 }}>Loading contacts...</p>
                </div>
              ) : filteredContacts.length === 0 ? (
                <div style={{ padding: '80px', textAlign: 'center' }}>
                  <HelpCircle size={40} strokeWidth={1} style={{ color: '#94a3b8', marginBottom: '12px' }} />
                  <p style={{ color: '#64748b', fontWeight: 600 }}>No contacts found.</p>
                </div>
              ) : (
                <>
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th>Personnel Name</th>
                        <th>Email Coordinate</th>
                        <th>Company Anchor</th>
                        <th>Phone Matrix</th>
                        <th>Social Networks</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredContacts.map((contact) => (
                        <tr key={contact.id} onClick={() => navigate(`/contact-list/${contact.id}`)}>
                          <td>
                            <div className="contact-identity">
                              <div className="contact-icon-box">
                                <User size={20} />
                              </div>
                              <div className="contact-info">
                                <div className="contact-name">
                                  {contact.first_name} {contact.middle_name ? contact.middle_name + ' ' : ''}{contact.last_name}
                                </div>
                                <div className="contact-designation">
                                  {contact.designation || '—'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#4361ee', fontWeight: 600 }}>
                              <Mail size={14} />
                              <a href={`mailto:${contact.email_address}`} onClick={(e) => e.stopPropagation()} style={{ color: 'inherit', textDecoration: 'none' }}>
                                {contact.email_address}
                              </a>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#475569' }}>
                              <Building2 size={14} />
                              <span>{contact.company_name || '—'}</span>
                            </div>
                          </td>
                          <td>
                            {contact.phone_numbers && contact.phone_numbers.length > 0 ? (
                              <div className="phone-badge-list">
                                {contact.phone_numbers.map((p, pIdx) => (
                                  <div key={pIdx} className="phone-item">
                                    <span className="phone-type-tag">{p.phone_type}</span>
                                    <span>{p.phone_number}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span style={{ color: '#94a3b8' }}>—</span>
                            )}
                          </td>
                          <td>
                            {contact.social_links && contact.social_links.length > 0 ? (
                              <div className="social-badge-list">
                                {contact.social_links.map((s, sIdx) => (
                                  <a
                                    key={sIdx}
                                    href={s.profile_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="social-tag"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span>{s.platform}</span>
                                    <ExternalLink size={10} />
                                  </a>
                                ))}
                              </div>
                            ) : (
                              <span style={{ color: '#94a3b8' }}>—</span>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${
                              contact.status === 'Open' ? 'badge-open' : 
                              contact.status === 'Passive' ? 'badge-passive' : 'badge-replied'
                            }`}>
                              {contact.status}
                            </span>
                          </td>
                          <td>
                            <div className="action-cell">
                              <button className="btn-icon" onClick={(e) => { e.stopPropagation(); navigate(`/contact-list/${contact.id}`); }} title="View Details">
                                <Eye size={16} />
                              </button>
                              <button className="btn-icon" onClick={(e) => e.stopPropagation()} title="More Options">
                                <MoreHorizontal size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Foot Pagination Bar */}
                  {totalPages > 1 && (
                    <div className="pagination">
                  <PageSizeSelector value={recordsPerPage} onChange={setRecordsPerPage} onPageReset={() => setCurrentPage(1)} />
                      <button 
                        className="page-btn"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                      >
                        Previous
                      </button>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>
                        Page {currentPage} of {totalPages}
                      </span>
                      <button 
                        className="page-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}



