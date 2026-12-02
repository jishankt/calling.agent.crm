import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListProjectType = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [projectTypes, setProjectTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjectTypes = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/project-types/`);
        if (!response.ok) throw new Error("Failed to fetch data");
        const data = await response.json();
        setProjectTypes(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProjectTypes();
  }, []);

  // Filter project types based on search term
  const filteredTypes = projectTypes.filter(type =>
    type.project_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (type.description && type.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Get initials for avatar
  const getInitials = () => {
    return "PT";
  };

  const navLinks = [
    { key: "types", label: "All Types" }
  ];

  const metaItems = [
    { key: "assignedTo", label: "Assigned To" },
    { key: "attachments", label: "Attachments" },
    { key: "tags", label: "Tags" },
    { key: "share", label: "Share" },
  ];

  const [activeSection, setActiveSection] = useState("types");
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
    .lpt-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .lpt-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .lpt-topbar-left { display: flex; align-items: center; gap: 12px; }
    .lpt-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .lpt-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .lpt-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .lpt-topbar-right { display: flex; align-items: center; gap: 10px; }
    .lpt-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .lpt-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .lpt-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .lpt-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .lpt-btn-primary:hover { background: #087f5b; }
    .lpt-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .lpt-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .lpt-body { flex: 1; display: flex; overflow: hidden; }
    .lpt-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .lpt-sidebar::-webkit-scrollbar { width: 4px; }
    .lpt-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .lpt-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .lpt-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .lpt-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .lpt-nav { padding: 14px 10px 0; }
    .lpt-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .lpt-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .lpt-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .lpt-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .lpt-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .lpt-nav-link.active .lpt-nav-link-dot { opacity: 1; }
    .lpt-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .lpt-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .lpt-meta-item:hover { background: #f8fafc; }
    .lpt-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .lpt-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .lpt-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .lpt-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .lpt-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .lpt-main::-webkit-scrollbar { width: 6px; }
    .lpt-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .lpt-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .lpt-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .lpt-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .lpt-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .lpt-search-box { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
    .lpt-search-input { height: 38px; padding: 0 38px 0 14px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 300px; transition: border-color 0.15s, box-shadow 0.15s; }
    .lpt-search-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .lpt-search-input::placeholder { color: #94a3b8; }
    .lpt-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .lpt-table { min-width: 600px; width: 100%; border-collapse: collapse; }
    .lpt-table th { background: #f8fafc; padding: 12px 16px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; text-transform: uppercase; letter-spacing: 0.5px; }
    .lpt-table td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; font-size: 13.5px; color: #1e293b; }
    .lpt-table tr:last-child td { border-bottom: none; }
    .lpt-table tbody tr { cursor: pointer; transition: background 0.15s; }
    .lpt-table tbody tr:hover { background: #f8fafc; }
    .lpt-table tbody tr:active { background: #f1f5f9; }
    .lpt-id { color: #94a3b8; font-size: 12px; font-weight: 500; font-family: 'Sora', sans-serif; }
    .lpt-name { font-weight: 600; color: #0f172a; }
    .lpt-desc { color: #64748b; font-size: 13px; max-width: 300px; display: inline-block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lpt-desc-empty { color: #94a3b8; font-style: italic; }
    .lpt-view-btn { color: #099268; font-weight: 600; font-size: 12px; padding: 4px 12px; border: 1px solid #a7f3d0; border-radius: 6px; background: #ecfdf5; transition: all 0.15s; cursor: pointer; }
    .lpt-view-btn:hover { background: #099268; color: #ffffff; border-color: #099268; }
    .lpt-empty-state { padding: 60px 20px; text-align: center; }
    .lpt-empty-icon { font-size: 48px; margin-bottom: 16px; opacity: 0.3; }
    .lpt-empty-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 600; color: #1e293b; margin-bottom: 8px; }
    .lpt-empty-desc { font-size: 14px; color: #94a3b8; margin-bottom: 20px; }
    .lpt-loading { display: flex; align-items: center; justify-content: center; min-height: 200px; }
    .lpt-spinner { width: 32px; height: 32px; border: 3px solid #e2e8f0; border-top-color: #099268; border-radius: 50%; animation: spin 0.8s linear infinite; }
    .lpt-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .lpt-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .lpt-footer-count { font-size: 12px; color: #64748b; font-weight: 500; }
    .lpt-footer-count strong { color: #0f172a; }
    .lpt-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .lpt-sidebar { display: none; } 
      .lpt-main { padding: 16px; }
      .lpt-search-input { width: 100%; }
      .lpt-search-box { flex-direction: column; align-items: stretch; }
      .lpt-topbar-title { font-size: 13px; }
      .lpt-topbar-sub { display: none; }
      .lpt-table-wrap { overflow-x: auto; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="lpt-shell">

        {/* TOP BAR */}
        <div className="lpt-topbar">
          <div className="lpt-topbar-left">
            <div className="lpt-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="lpt-topbar-title">
              Project Types
              <span className="lpt-topbar-sub">— {projectTypes.length} type{projectTypes.length > 1 ? 's' : ''}</span>
            </span>
          </div>

          <div className="lpt-topbar-right">
            <button 
              type="button" 
              className="lpt-btn lpt-btn-primary" 
              onClick={() => navigate("/project-types/new")}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Create New
            </button>
            <button type="button" className="lpt-btn-icon">✕</button>
            <button type="button" className="lpt-btn-icon" onClick={() => navigate(-1)}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="lpt-body">

          {/* SIDEBAR */}
          <aside className="lpt-sidebar">
            <div className="lpt-avatar-block">
              <div className="lpt-avatar">{getInitials()}</div>
              <div className="lpt-avatar-name">Project Types</div>
            </div>
            <div className="lpt-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`lpt-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="lpt-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="lpt-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="lpt-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="lpt-meta-item-left">{item.label}</div>
                  <button className="lpt-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "-" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="lpt-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="lpt-main">
            <div className="lpt-card">
              <div className="lpt-card-header">
                <div className="lpt-section-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" />
                  </svg>
                </div>
                <span className="lpt-card-title">All Types</span>
              </div>

              {error && (
                <div className="lpt-error">
                  {error}
                </div>
              )}

              {/* Search Box */}
              <div className="lpt-search-box">
                <div style={{ position: "relative", flex: 1 }}>
                  <input
                    type="text"
                    className="lpt-search-input"
                    placeholder="Search by type name or description..."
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
                    className="lpt-btn lpt-btn-secondary"
                    onClick={() => setSearchTerm("")}
                    style={{ padding: "0 14px", height: 38 }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Table */}
              <div className="lpt-table-wrap">
                {loading ? (
                  <div className="lpt-loading">
                    <div className="lpt-spinner"></div>
                  </div>
                ) : (
                  <>
<table className="lpt-table">
                    <thead>
                      <tr>
                        <th style={{ width: "10%" }}>ID</th>
                        <th style={{ width: "25%" }}>Project Type</th>
                        <th style={{ width: "50%" }}>Description</th>
                        <th style={{ width: "15%", textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginateItems(filteredTypes, __pgPage, __pgSize).map((type) => (
                        <tr 
                          key={type.id} 
                          onClick={() => navigate(`/project-types/${type.id}`)}
                        >
                          <td>
                            <span className="lpt-id">{type.id}</span>
                          </td>
                          <td>
                            <span className="lpt-name">{type.project_type}</span>
                          </td>
                          <td>
                            {type.description ? (
                              <span className="lpt-desc" title={type.description}>
                                {type.description}
                              </span>
                            ) : (
                              <span className="lpt-desc-empty">No description</span>
                            )}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <button 
                              className="lpt-view-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/project-types/${type.id}`);
                              }}
                            > {getDoctypeAlias('View')} Details </button>
                          </td>
                        </tr>
                      ))}
                      {filteredTypes.length === 0 && (
                        <tr>
                          <td colSpan="4">
                            <div className="lpt-empty-state">
                              <div className="lpt-empty-icon">📦</div>
                              <div className="lpt-empty-title">
                                {searchTerm ? "No matching types found" : "No project types created yet"}
                              </div>
                              <div className="lpt-empty-desc">
                                {searchTerm 
                                  ? `Try adjusting your search for "${searchTerm}"`
                                  : "Create your first project type to get started"
                                }
                              </div>
                              {!searchTerm && (
                                <button 
                                  className="lpt-btn lpt-btn-primary"
                                  onClick={() => navigate("/project-types/new")}
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                  </svg>
                                  Create Type
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
      <PaginationBar
        totalItems={(filteredTypes || []).length}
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
        <div className="lpt-footer">
          <span className="lpt-footer-hint">Click any row to view details</span>
          <span className="lpt-footer-count">
            Showing <strong>{filteredTypes.length}</strong> of <strong>{projectTypes.length}</strong> types
          </span>
        </div>

      </div>
    </>
  );
};

export default ListProjectType;


