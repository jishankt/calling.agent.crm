import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListDepartment = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();


  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/departments/`);
        if (!res.ok) throw new Error("Failed to fetch departments");
        const data = await res.json();
        setDepartments(data);
      } catch (err) {
        setError(err.message);
        console.error("Failed to fetch departments", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDepartments();
  }, []);

  // Filter departments based on search term
  const filteredDepartments = departments.filter(dept =>
    dept.department_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (dept.company && dept.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (dept.parent_department && dept.parent_department.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Get initials for avatar
  const getInitials = () => {
    return "DP";
  };

  const navLinks = [
    { key: "departments", label: "All Departments" }
  ];

  const metaItems = [
    { key: "assignedTo", label: "Assigned To" },
    { key: "attachments", label: "Attachments" },
    { key: "tags", label: "Tags" },
    { key: "share", label: "Share" },
  ];

  const [activeSection, setActiveSection] = useState("departments");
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
    .ld-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .ld-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .ld-topbar-left { display: flex; align-items: center; gap: 12px; }
    .ld-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .ld-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .ld-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .ld-topbar-right { display: flex; align-items: center; gap: 10px; }
    .ld-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .ld-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .ld-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .ld-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .ld-btn-primary:hover { background: #087f5b; }
    .ld-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .ld-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .ld-body { flex: 1; display: flex; overflow: hidden; }
    .ld-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .ld-sidebar::-webkit-scrollbar { width: 4px; }
    .ld-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .ld-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .ld-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .ld-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .ld-nav { padding: 14px 10px 0; }
    .ld-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .ld-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .ld-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .ld-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .ld-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .ld-nav-link.active .ld-nav-link-dot { opacity: 1; }
    .ld-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .ld-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .ld-meta-item:hover { background: #f8fafc; }
    .ld-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .ld-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .ld-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .ld-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .ld-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .ld-main::-webkit-scrollbar { width: 6px; }
    .ld-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .ld-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .ld-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .ld-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .ld-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .ld-search-box { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
    .ld-search-input { height: 38px; padding: 0 38px 0 14px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 300px; transition: border-color 0.15s, box-shadow 0.15s; }
    .ld-search-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .ld-search-input::placeholder { color: #94a3b8; }
    .ld-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .ld-table { min-width: 600px; width: 100%; border-collapse: collapse; }
    .ld-table th { background: #f8fafc; padding: 12px 16px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; text-transform: uppercase; letter-spacing: 0.5px; }
    .ld-table td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; font-size: 13.5px; color: #1e293b; }
    .ld-table tr:last-child td { border-bottom: none; }
    .ld-table tbody tr { cursor: pointer; transition: background 0.15s; }
    .ld-table tbody tr:hover { background: #f8fafc; }
    .ld-table tbody tr:active { background: #f1f5f9; }
    .ld-name { font-weight: 600; color: #0f172a; }
    .ld-name-link { color: #099268; font-weight: 600; text-decoration: none; }
    .ld-name-link:hover { text-decoration: underline; }
    .ld-company { color: #475569; }
    .ld-parent { color: #64748b; }
    .ld-parent-empty { color: #94a3b8; font-style: italic; }
    .ld-status { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
    .ld-status.active { background: #ecfdf5; color: #065f46; }
    .ld-status.disabled { background: #fef2f2; color: #991b1b; }
    .ld-status-dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
    .ld-status-dot.active { background: #22c55e; }
    .ld-status-dot.disabled { background: #ef4444; }
    .ld-empty-state { padding: 60px 20px; text-align: center; }
    .ld-empty-icon { font-size: 48px; margin-bottom: 16px; opacity: 0.3; }
    .ld-empty-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 600; color: #1e293b; margin-bottom: 8px; }
    .ld-empty-desc { font-size: 14px; color: #94a3b8; margin-bottom: 20px; }
    .ld-loading { display: flex; align-items: center; justify-content: center; min-height: 200px; }
    .ld-spinner { width: 32px; height: 32px; border: 3px solid #e2e8f0; border-top-color: #099268; border-radius: 50%; animation: spin 0.8s linear infinite; }
    .ld-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .ld-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .ld-footer-count { font-size: 12px; color: #64748b; font-weight: 500; }
    .ld-footer-count strong { color: #0f172a; }
    .ld-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .ld-sidebar { display: none; } 
      .ld-main { padding: 16px; }
      .ld-search-input { width: 100%; }
      .ld-search-box { flex-direction: column; align-items: stretch; }
      .ld-topbar-title { font-size: 13px; }
      .ld-topbar-sub { display: none; }
      .ld-table-wrap { overflow-x: auto; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="ld-shell">

        {/* TOP BAR */}
        <div className="ld-topbar">
          <div className="ld-topbar-left">
            <div className="ld-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="ld-topbar-title">
              Departments
              <span className="ld-topbar-sub">— {departments.length} department{departments.length > 1 ? 's' : ''}</span>
            </span>
          </div>

          <div className="ld-topbar-right">
            <button 
              type="button" 
              className="ld-btn ld-btn-primary" 
              onClick={() => navigate("/departments/new")}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Create New
            </button>
            <button type="button" className="ld-btn-icon">✕</button>
            <button type="button" className="ld-btn-icon" onClick={() => navigate(-1)}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="ld-body">

          {/* SIDEBAR */}
          <aside className="ld-sidebar">
            <div className="ld-avatar-block">
              <div className="ld-avatar">{getInitials()}</div>
              <div className="ld-avatar-name">Departments</div>
            </div>
            <div className="ld-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`ld-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="ld-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="ld-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="ld-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="ld-meta-item-left">{item.label}</div>
                  <button className="ld-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "-" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="ld-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="ld-main">
            <div className="ld-card">
              <div className="ld-card-header">
                <div className="ld-section-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" />
                  </svg>
                </div>
                <span className="ld-card-title">All Departments</span>
              </div>

              {error && (
                <div className="ld-error">
                  {error}
                </div>
              )}

              {/* Search Box */}
              <div className="ld-search-box">
                <div style={{ position: "relative", flex: 1 }}>
                  <input
                    type="text"
                    className="ld-search-input"
                    placeholder="Search by name, company or parent department..."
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
                    className="ld-btn ld-btn-secondary"
                    onClick={() => setSearchTerm("")}
                    style={{ padding: "0 14px", height: 38 }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Table */}
              <div className="ld-table-wrap">
                {loading ? (
                  <div className="ld-loading">
                    <div className="ld-spinner"></div>
                  </div>
                ) : (
                  <>
<table className="ld-table">
                    <thead>
                      <tr>
                        <th style={{ width: "30%" }}>Department Name</th>
                        <th style={{ width: "25%" }}>Company</th>
                        <th style={{ width: "25%" }}>Parent Department</th>
                        <th style={{ width: "20%", textAlign: "center" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginateItems(filteredDepartments, __pgPage, __pgSize).map((dept) => (
                        <tr 
                          key={dept.id} 
                          onClick={() => navigate(`/departments/${dept.id}`)}
                        >
                          <td>
                            <span className="ld-name-link">{dept.department_name}</span>
                          </td>
                          <td>
                            <span className="ld-company">{dept.company}</span>
                          </td>
                          <td>
                            {dept.parent_department ? (
                              <span className="ld-parent">{dept.parent_department}</span>
                            ) : (
                              <span className="ld-parent-empty">—</span>
                            )}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <span className={`ld-status ${dept.disabled ? 'disabled' : 'active'}`}>
                              <span className={`ld-status-dot ${dept.disabled ? 'disabled' : 'active'}`}></span>
                              {dept.disabled ? 'Disabled' : 'Active'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {filteredDepartments.length === 0 && (
                        <tr>
                          <td colSpan="4">
                            <div className="ld-empty-state">
                              <div className="ld-empty-icon">📦</div>
                              <div className="ld-empty-title">
                                {searchTerm ? "No matching departments found" : "No departments created yet"}
                              </div>
                              <div className="ld-empty-desc">
                                {searchTerm 
                                  ? `Try adjusting your search for "${searchTerm}"`
                                  : "Create your first department to get started"
                                }
                              </div>
                              {!searchTerm && (
                                <button 
                                  className="ld-btn ld-btn-primary"
                                  onClick={() => navigate("/departments/new")}
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                  </svg>
                                  Create Department
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
      <PaginationBar
        totalItems={(filteredDepartments || []).length}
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
        <div className="ld-footer">
          <span className="ld-footer-hint">Click any row to view details</span>
          <span className="ld-footer-count">
            Showing <strong>{filteredDepartments.length}</strong> of <strong>{departments.length}</strong> departments
          </span>
        </div>

      </div>
    </>
  );
};

export default ListDepartment;


