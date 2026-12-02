import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListTerms = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [termsList, setTermsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();


  useEffect(() => {
    const token = localStorage.getItem('access_token');
    fetch(`${API_BASE_URL}/terms/`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setTermsList(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Strips HTML and truncates plain text string cleanly
  const renderCleanSnippet = (htmlString) => {
    const cleanText = htmlString.replace(/<\/?[^>]+(>|$)/g, " ");
    return cleanText.length > 90 ? `${cleanText.substring(0, 90)}...` : cleanText;
  };

  // Filter terms based on search term
  const filteredTerms = termsList.filter(term =>
    term.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    renderCleanSnippet(term.terms_and_conditions).toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get initials for avatar
  const getInitials = () => {
    return "TC";
  };

  const navLinks = [
    { key: "terms", label: "All Terms" }
  ];

  const metaItems = [
    { key: "assignedTo", label: "Assigned To" },
    { key: "attachments", label: "Attachments" },
    { key: "tags", label: "Tags" },
    { key: "share", label: "Share" },
  ];

  const [activeSection, setActiveSection] = useState("terms");
  const [expandedSidebarItems, setExpandedSidebarItems] = useState({ 
    assignedTo: false, 
    attachments: false, 
    tags: false, 
    share: false 
  });

  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .lt-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .lt-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .lt-topbar-left { display: flex; align-items: center; gap: 12px; }
    .lt-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .lt-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .lt-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .lt-topbar-right { display: flex; align-items: center; gap: 10px; }
    .lt-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .lt-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .lt-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .lt-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .lt-btn-primary:hover { background: #087f5b; }
    .lt-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .lt-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .lt-body { flex: 1; display: flex; overflow: hidden; }
    .lt-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .lt-sidebar::-webkit-scrollbar { width: 4px; }
    .lt-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .lt-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .lt-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .lt-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .lt-nav { padding: 14px 10px 0; }
    .lt-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .lt-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .lt-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .lt-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .lt-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .lt-nav-link.active .lt-nav-link-dot { opacity: 1; }
    .lt-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .lt-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .lt-meta-item:hover { background: #f8fafc; }
    .lt-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .lt-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .lt-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .lt-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .lt-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .lt-main::-webkit-scrollbar { width: 6px; }
    .lt-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .lt-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .lt-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .lt-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .lt-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .lt-search-box { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
    .lt-search-input { height: 38px; padding: 0 38px 0 14px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 300px; transition: border-color 0.15s, box-shadow 0.15s; }
    .lt-search-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .lt-search-input::placeholder { color: #94a3b8; }
    .lt-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .lt-table { min-width: 700px; width: 100%; border-collapse: collapse; }
    .lt-table th { background: #f8fafc; padding: 12px 16px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; text-transform: uppercase; letter-spacing: 0.5px; }
    .lt-table td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; font-size: 13.5px; color: #1e293b; }
    .lt-table tr:last-child td { border-bottom: none; }
    .lt-table tbody tr { cursor: pointer; transition: background 0.15s; }
    .lt-table tbody tr:hover { background: #f8fafc; }
    .lt-table tbody tr:active { background: #f1f5f9; }
    .lt-id { color: #94a3b8; font-size: 12px; font-weight: 500; font-family: 'Sora', sans-serif; }
    .lt-title { font-weight: 600; color: #0f172a; }
    .lt-snippet { color: #64748b; font-size: 13px; max-width: 400px; display: inline-block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lt-view-btn { color: #099268; font-weight: 600; font-size: 12px; padding: 4px 12px; border: 1px solid #a7f3d0; border-radius: 6px; background: #ecfdf5; transition: all 0.15s; cursor: pointer; }
    .lt-view-btn:hover { background: #099268; color: #ffffff; border-color: #099268; }
    .lt-empty-state { padding: 60px 20px; text-align: center; }
    .lt-empty-icon { font-size: 48px; margin-bottom: 16px; opacity: 0.3; }
    .lt-empty-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 600; color: #1e293b; margin-bottom: 8px; }
    .lt-empty-desc { font-size: 14px; color: #94a3b8; margin-bottom: 20px; }
    .lt-loading { display: flex; align-items: center; justify-content: center; min-height: 200px; }
    .lt-spinner { width: 32px; height: 32px; border: 3px solid #e2e8f0; border-top-color: #099268; border-radius: 50%; animation: spin 0.8s linear infinite; }
    .lt-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .lt-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .lt-footer-count { font-size: 12px; color: #64748b; font-weight: 500; }
    .lt-footer-count strong { color: #0f172a; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .lt-sidebar { display: none; } 
      .lt-main { padding: 16px; }
      .lt-search-input { width: 100%; }
      .lt-search-box { flex-direction: column; align-items: stretch; }
      .lt-topbar-title { font-size: 13px; }
      .lt-topbar-sub { display: none; }
      .lt-table-wrap { overflow-x: auto; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="lt-shell">

        {/* TOP BAR */}
        <div className="lt-topbar">
          <div className="lt-topbar-left">
            <div className="lt-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="lt-topbar-title">
              Terms &amp; Conditions
              <span className="lt-topbar-sub">— {termsList.length} term{termsList.length > 1 ? 's' : ''}</span>
            </span>
          </div>

          <div className="lt-topbar-right">
            <button 
              type="button" 
              className="lt-btn lt-btn-primary" 
              onClick={() => navigate("/terms/new")}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Create New
            </button>
            <button type="button" className="lt-btn-icon">✕</button>
            <button type="button" className="lt-btn-icon" onClick={() => navigate(-1)}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="lt-body">

          {/* SIDEBAR */}
          <aside className="lt-sidebar">
            <div className="lt-avatar-block">
              <div className="lt-avatar">{getInitials()}</div>
              <div className="lt-avatar-name">Terms Registry</div>
            </div>
            <div className="lt-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`lt-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="lt-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="lt-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="lt-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="lt-meta-item-left">{item.label}</div>
                  <button className="lt-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "-" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="lt-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="lt-main">
            <div className="lt-card">
              <div className="lt-card-header">
                <div className="lt-section-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" />
                  </svg>
                </div>
                <span className="lt-card-title">All Terms</span>
              </div>

              {/* Search Box */}
              <div className="lt-search-box">
                <div style={{ position: "relative", flex: 1 }}>
                  <input
                    type="text"
                    className="lt-search-input"
                    placeholder="Search terms by title or content..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: "100%" }}
                  />
                  <span style={{ 
                    position: "absolute", 
                    right: 12, 
                    top: "50%", 
                    transform: "translateY(-50%)",
                    color: "#94a3b8",
                    fontSize: 14
                  }}>🔍</span>
                </div>
                {searchTerm && (
                  <button 
                    className="lt-btn lt-btn-secondary"
                    onClick={() => setSearchTerm("")}
                    style={{ padding: "0 14px", height: 38 }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Table */}
              <div className="lt-table-wrap">
                {loading ? (
                  <div className="lt-loading">
                    <div className="lt-spinner"></div>
                  </div>
                ) : (
                  <>
<table className="lt-table">
                    <thead>
                      <tr>
                        <th style={{ width: "12%" }}>ID</th>
                        <th style={{ width: "25%" }}>Title</th>
                        <th style={{ width: "48%" }}>Content Preview</th>
                        <th style={{ width: "15%", textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginateItems(filteredTerms, __pgPage, __pgSize).map((term) => (
                        <tr 
                          key={term.id} 
                          onClick={() => navigate(`/terms/${term.id}`)}
                        >
                          <td>
                            <span className="lt-id">{term.id}</span>
                          </td>
                          <td>
                            <span className="lt-title">{term.title}</span>
                          </td>
                          <td>
                            <span className="lt-snippet" title={renderCleanSnippet(term.terms_and_conditions)}>
                              {renderCleanSnippet(term.terms_and_conditions)}
                            </span>
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <button 
                              className="lt-view-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/terms/${term.id}`);
                              }}
                            > {getDoctypeAlias('View')} Details </button>
                          </td>
                        </tr>
                      ))}
                      {filteredTerms.length === 0 && (
                        <tr>
                          <td colSpan="4">
                            <div className="lt-empty-state">
                              <div className="lt-empty-icon">📦</div>
                              <div className="lt-empty-title">
                                {searchTerm ? "No matching terms found" : "No terms created yet"}
                              </div>
                              <div className="lt-empty-desc">
                                {searchTerm 
                                  ? `Try adjusting your search for "${searchTerm}"`
                                  : "Create your first terms and conditions to get started"
                                }
                              </div>
                              {!searchTerm && (
                                <button 
                                  className="lt-btn lt-btn-primary"
                                  onClick={() => navigate("/terms/new")}
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                  </svg>
                                  Create Terms
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
      <PaginationBar
        totalItems={(filteredTerms || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
                )}
              </div>
            </div>
          </main>
        </div>

        {/* FOOTER */}
        <div className="lt-footer">
          <span className="lt-footer-hint">Click any row to view details</span>
          <span className="lt-footer-count">
            Showing <strong>{filteredTerms.length}</strong> of <strong>{termsList.length}</strong> terms
          </span>
        </div>

      </div>
    </>
  );
};

export default ListTerms;


