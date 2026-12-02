import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListLeaveBlockList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();


  useEffect(() => {
    fetch(`${API_BASE_URL}/leave-block-lists/`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch leave block lists");
        return res.json();
      })
      .then(data => {
        setLists(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
        console.error(err);
      });
  }, []);

  // Filter lists based on search term
  const filteredLists = lists.filter(item =>
    item.leave_block_list_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.leave_type && item.leave_type.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (item.company && item.company.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Get initials for avatar
  const getInitials = () => {
    return "LB";
  };

  const navLinks = [
    { key: "lists", label: "All Block Lists" }
  ];

  const metaItems = [
    { key: "assignedTo", label: "Assigned To" },
    { key: "attachments", label: "Attachments" },
    { key: "tags", label: "Tags" },
    { key: "share", label: "Share" },
  ];

  const [activeSection, setActiveSection] = useState("lists");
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
    .ll-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .ll-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .ll-topbar-left { display: flex; align-items: center; gap: 12px; }
    .ll-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .ll-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .ll-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .ll-topbar-right { display: flex; align-items: center; gap: 10px; }
    .ll-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .ll-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .ll-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .ll-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .ll-btn-primary:hover { background: #087f5b; }
    .ll-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .ll-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .ll-body { flex: 1; display: flex; overflow: hidden; }
    .ll-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .ll-sidebar::-webkit-scrollbar { width: 4px; }
    .ll-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .ll-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .ll-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .ll-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .ll-nav { padding: 14px 10px 0; }
    .ll-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .ll-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .ll-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .ll-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .ll-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .ll-nav-link.active .ll-nav-link-dot { opacity: 1; }
    .ll-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .ll-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .ll-meta-item:hover { background: #f8fafc; }
    .ll-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .ll-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .ll-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .ll-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .ll-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .ll-main::-webkit-scrollbar { width: 6px; }
    .ll-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .ll-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .ll-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .ll-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .ll-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .ll-search-box { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
    .ll-search-input { height: 38px; padding: 0 38px 0 14px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 300px; transition: border-color 0.15s, box-shadow 0.15s; }
    .ll-search-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .ll-search-input::placeholder { color: #94a3b8; }
    .ll-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .ll-table { min-width: 600px; width: 100%; border-collapse: collapse; }
    .ll-table th { background: #f8fafc; padding: 12px 16px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; text-transform: uppercase; letter-spacing: 0.5px; }
    .ll-table td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; font-size: 13.5px; color: #1e293b; }
    .ll-table tr:last-child td { border-bottom: none; }
    .ll-table tbody tr { cursor: pointer; transition: background 0.15s; }
    .ll-table tbody tr:hover { background: #f8fafc; }
    .ll-table tbody tr:active { background: #f1f5f9; }
    .ll-name { font-weight: 600; color: #0f172a; }
    .ll-name-link { color: #099268; font-weight: 600; text-decoration: none; }
    .ll-name-link:hover { text-decoration: underline; }
    .ll-type { color: #475569; }
    .ll-type-empty { color: #94a3b8; font-style: italic; }
    .ll-company { color: #475569; }
    .ll-status { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
    .ll-status.yes { background: #ecfdf5; color: #065f46; }
    .ll-status.no { background: #fef2f2; color: #991b1b; }
    .ll-status-dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
    .ll-status-dot.yes { background: #22c55e; }
    .ll-status-dot.no { background: #ef4444; }
    .ll-empty-state { padding: 60px 20px; text-align: center; }
    .ll-empty-icon { font-size: 48px; margin-bottom: 16px; opacity: 0.3; }
    .ll-empty-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 600; color: #1e293b; margin-bottom: 8px; }
    .ll-empty-desc { font-size: 14px; color: #94a3b8; margin-bottom: 20px; }
    .ll-loading { display: flex; align-items: center; justify-content: center; min-height: 200px; }
    .ll-spinner { width: 32px; height: 32px; border: 3px solid #e2e8f0; border-top-color: #099268; border-radius: 50%; animation: spin 0.8s linear infinite; }
    .ll-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .ll-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .ll-footer-count { font-size: 12px; color: #64748b; font-weight: 500; }
    .ll-footer-count strong { color: #0f172a; }
    .ll-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .ll-sidebar { display: none; } 
      .ll-main { padding: 16px; }
      .ll-search-input { width: 100%; }
      .ll-search-box { flex-direction: column; align-items: stretch; }
      .ll-topbar-title { font-size: 13px; }
      .ll-topbar-sub { display: none; }
      .ll-table-wrap { overflow-x: auto; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="ll-shell">

        {/* TOP BAR */}
        <div className="ll-topbar">
          <div className="ll-topbar-left">
            <div className="ll-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="ll-topbar-title">
              Leave Block Lists
              <span className="ll-topbar-sub">— {lists.length} list{lists.length > 1 ? 's' : ''}</span>
            </span>
          </div>

          <div className="ll-topbar-right">
            <button 
              type="button" 
              className="ll-btn ll-btn-primary" 
              onClick={() => navigate("/leave-block-lists/new")}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Create New
            </button>
            <button type="button" className="ll-btn-icon">✕</button>
            <button type="button" className="ll-btn-icon" onClick={() => navigate(-1)}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="ll-body">

          {/* SIDEBAR */}
          <aside className="ll-sidebar">
            <div className="ll-avatar-block">
              <div className="ll-avatar">{getInitials()}</div>
              <div className="ll-avatar-name">Block Lists</div>
            </div>
            <div className="ll-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`ll-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="ll-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="ll-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="ll-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="ll-meta-item-left">{item.label}</div>
                  <button className="ll-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "-" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="ll-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="ll-main">
            <div className="ll-card">
              <div className="ll-card-header">
                <div className="ll-section-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" />
                  </svg>
                </div>
                <span className="ll-card-title">All Block Lists</span>
              </div>

              {error && (
                <div className="ll-error">
                  {error}
                </div>
              )}

              {/* Search Box */}
              <div className="ll-search-box">
                <div style={{ position: "relative", flex: 1 }}>
                  <input
                    type="text"
                    className="ll-search-input"
                    placeholder="Search by name, type or company..."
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
                    className="ll-btn ll-btn-secondary"
                    onClick={() => setSearchTerm("")}
                    style={{ padding: "0 14px", height: 38 }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Table */}
              <div className="ll-table-wrap">
                {loading ? (
                  <div className="ll-loading">
                    <div className="ll-spinner"></div>
                  </div>
                ) : (
                  <>
<table className="ll-table">
                    <thead>
                      <tr>
                        <th style={{ width: "30%" }}>List Name</th>
                        <th style={{ width: "20%" }}>Leave Type</th>
                        <th style={{ width: "25%" }}>Company</th>
                        <th style={{ width: "25%", textAlign: "center" }}>Applies To Company</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginateItems(filteredLists, __pgPage, __pgSize).map((item) => (
                        <tr 
                          key={item.id} 
                          onClick={() => navigate(`/leave-block-lists/${item.id}`)}
                        >
                          <td>
                            <span className="ll-name-link">{item.leave_block_list_name}</span>
                          </td>
                          <td>
                            {item.leave_type ? (
                              <span className="ll-type">{item.leave_type}</span>
                            ) : (
                              <span className="ll-type-empty">—</span>
                            )}
                          </td>
                          <td>
                            <span className="ll-company">{item.company}</span>
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <span className={`ll-status ${item.applies_to_company ? 'yes' : 'no'}`}>
                              <span className={`ll-status-dot ${item.applies_to_company ? 'yes' : 'no'}`}></span>
                              {item.applies_to_company ? 'Yes' : 'No'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {filteredLists.length === 0 && (
                        <tr>
                          <td colSpan="4">
                            <div className="ll-empty-state">
                              <div className="ll-empty-icon">📦</div>
                              <div className="ll-empty-title">
                                {searchTerm ? "No matching lists found" : "No leave block lists created yet"}
                              </div>
                              <div className="ll-empty-desc">
                                {searchTerm 
                                  ? `Try adjusting your search for "${searchTerm}"`
                                  : "Create your first leave block list to get started"
                                }
                              </div>
                              {!searchTerm && (
                                <button 
                                  className="ll-btn ll-btn-primary"
                                  onClick={() => navigate("/leave-block-lists/new")}
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                  </svg>
                                  Create List
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
      <PaginationBar
        totalItems={(filteredLists || []).length}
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
        <div className="ll-footer">
          <span className="ll-footer-hint">Click any row to view details</span>
          <span className="ll-footer-count">
            Showing <strong>{filteredLists.length}</strong> of <strong>{lists.length}</strong> lists
          </span>
        </div>

      </div>
    </>
  );
};

export default ListLeaveBlockList;


