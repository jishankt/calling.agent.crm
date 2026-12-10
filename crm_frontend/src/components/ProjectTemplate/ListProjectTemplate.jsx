import "../../styles/clp-theme.css";
import React, { useEffect, useState, useRef } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import { MoreVertical, Plus, Search, Settings } from "lucide-react";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import CustomizeFormModal from "../CustomizeFormModal";
import RecordSidebar from "../common/RecordSidebar";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";

const css = `
  .lpt-shell {
    height: 100%;
    min-height: 0;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    display: flex;
    flex-direction: column;
    font-family: var(--clp-font-family);
    overflow: hidden;
    --lp-bg-card: var(--clp-card-bg);
    --lp-bg-subtle: var(--clp-card-subtle);
    --lp-border: var(--clp-border);
    --lp-border-subtle: var(--clp-border-subtle);
    --lp-text-primary: var(--clp-text-primary);
    --lp-text-secondary: var(--clp-text-secondary);
    --lp-text-muted: var(--clp-text-muted);
    --lp-primary: var(--clp-primary);
    --lp-primary-soft: var(--clp-primary-tint);
  }

  /* Sticky Top Header matching Journal / Lead clp-header */
  .lpt-topbar {
    height: 48px;
    min-height: 48px;
    padding: 0 24px;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-header-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 20;
    gap: 12px;
  }
  .lpt-topbar-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .lpt-topbar-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: linear-gradient(135deg, var(--clp-primary) 0%, var(--clp-primary-hover) 100%);
    box-shadow: 0 2px 6px var(--clp-primary-glow);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: #ffffff;
  }
  .lpt-topbar-title {
    font-family: 'Sora', var(--clp-font-family);
    font-size: 15px;
    font-weight: 700;
    color: var(--clp-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lpt-topbar-sub {
    font-family: var(--clp-font-family);
    font-size: 12px;
    color: var(--clp-text-muted);
    font-weight: 500;
    margin-left: 6px;
  }
  .lpt-topbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .lpt-shell .clp-save-btn-compact .button-inner {
    height: 32px !important;
    padding: 0 13px !important;
  }
  .lpt-shell .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
  }

  .lpt-body {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }

  /* Right Sidebar importing shared RecordSidebar with clp-theme tokens */
  .lpt-sidebar {
    width: 280px;
    flex-shrink: 0;
    background: var(--clp-card-bg);
    border-left: 1px solid var(--clp-border);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    padding-bottom: 24px;
  }
  .lpt-sidebar::-webkit-scrollbar { width: 4px; }
  .lpt-sidebar::-webkit-scrollbar-thumb { background: var(--clp-border); border-radius: 4px; }
  .lpt-avatar-block {
    padding: 24px 20px 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .lpt-avatar {
    width: 72px;
    height: 72px;
    border-radius: 14px;
    background: var(--clp-primary-tint);
    border: 1px solid var(--clp-primary-tint-hover);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Sora', var(--clp-font-family);
    font-size: 20px;
    font-weight: 700;
    color: var(--clp-primary);
    letter-spacing: 0.5px;
    flex-shrink: 0;
  }
  .lpt-avatar-name {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    text-align: center;
    word-break: break-word;
  }
  .lpt-nav { padding: 14px 10px 0; }
  .lpt-nav-link {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 9px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    color: var(--clp-text-secondary);
    cursor: pointer;
    transition: all 0.15s;
    border: none;
    background: transparent;
    width: 100%;
    text-align: left;
    position: relative;
  }
  .lpt-nav-link:hover {
    background: var(--clp-card-subtle);
    color: var(--clp-text-primary);
  }
  .lpt-nav-link.active {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
    font-weight: 600;
  }
  .lpt-nav-link.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    bottom: 6px;
    width: 3px;
    background: var(--clp-primary);
    border-radius: 0 3px 3px 0;
  }
  .lpt-nav-link-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    flex-shrink: 0;
    opacity: 0.5;
  }
  .lpt-nav-link.active .lpt-nav-link-dot { opacity: 1; }
  .lpt-meta-divider {
    height: 1px;
    background: var(--clp-border-subtle);
    margin: 14px 16px 4px;
  }
  .lpt-record-sidebar-wrap {
    padding: 0 16px;
  }
  .lpt-shell .record-sidebar-tag-input:focus {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 2px var(--clp-primary-tint);
  }

  /* Main Area */
  .lpt-main {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 32px;
    background: var(--clp-bg);
    min-width: 0;
  }
  .lpt-main::-webkit-scrollbar { width: 6px; }
  .lpt-main::-webkit-scrollbar-thumb { background: var(--clp-border); border-radius: 10px; }

  .lpt-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    padding: 18px 20px;
    box-shadow: var(--clp-card-shadow);
    margin-bottom: 16px;
  }
  .lpt-card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .lpt-section-badge {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
    border: 1px solid var(--clp-primary-tint-hover);
    width: 24px;
    height: 24px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .lpt-card-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }

  .lpt-search-box {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
  }
  .lpt-search-wrap {
    position: relative;
    flex: 1;
    min-width: 0;
  }
  .lpt-search-input {
    height: 38px;
    padding: 0 38px 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 7px;
    font-size: 13px;
    font-family: var(--clp-font-family);
    color: var(--clp-text-primary);
    background: var(--clp-input-bg);
    outline: none;
    width: 100%;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .lpt-search-input:hover { border-color: var(--clp-input-hover); }
  .lpt-search-input:focus {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
  }
  .lpt-search-input::placeholder { color: var(--clp-text-muted); }
  .lpt-search-icon-svg {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--clp-text-muted);
    pointer-events: none;
    display: inline-flex;
  }

  .lpt-table-wrap {
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    overflow-x: auto;
    background: var(--clp-card-bg);
  }
  .lpt-table {
    min-width: 560px;
    width: 100%;
    border-collapse: collapse;
  }
  .lpt-table th {
    background: var(--clp-card-subtle);
    padding: 10px 14px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    border-bottom: 1px solid var(--clp-border);
    white-space: nowrap;
    text-align: left;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .lpt-table td {
    padding: 12px 14px;
    border-bottom: 1px solid var(--clp-border-subtle);
    vertical-align: middle;
    font-size: 13px;
    color: var(--clp-text-primary);
  }
  .lpt-table tbody tr:last-child td { border-bottom: none; }
  .lpt-table tbody tr {
    cursor: pointer;
    transition: background 0.15s;
  }
  .lpt-table tbody tr:hover { background: var(--clp-card-subtle); }

  .lpt-id {
    color: var(--clp-text-secondary);
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    font-weight: 600;
  }
  .lpt-name {
    font-weight: 600;
    color: var(--clp-text-primary);
  }
  .lpt-type {
    color: var(--clp-text-secondary);
  }
  .lpt-tasks-count {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--clp-primary-tint);
    border: 1px solid var(--clp-primary-tint-hover);
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-secondary);
  }
  .lpt-tasks-count span {
    color: var(--clp-primary);
    font-size: 13px;
    font-weight: 700;
  }

  .lpt-empty-state {
    padding: 52px 20px;
    text-align: center;
  }
  .lpt-empty-icon {
    font-size: 42px;
    margin-bottom: 12px;
    opacity: 0.45;
  }
  .lpt-empty-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--clp-text-primary);
    margin-bottom: 6px;
  }
  .lpt-empty-desc {
    font-size: 13px;
    color: var(--clp-text-muted);
    margin-bottom: 18px;
  }

  /* Footer */
  .lpt-footer {
    height: 48px;
    padding: 0 24px;
    border-top: 1px solid var(--clp-border);
    background: var(--clp-header-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .lpt-footer-hint {
    font-size: 12px;
    color: var(--clp-text-muted);
    font-weight: 500;
  }
  .lpt-footer-count {
    font-size: 12px;
    color: var(--clp-text-secondary);
    font-weight: 500;
  }
  .lpt-footer-count strong { color: var(--clp-text-primary); }

  @media (max-width: 1023px) {
    .lpt-topbar { padding: 0 16px; }
    .lpt-main { padding: 14px 16px 24px; overflow-y: visible; }
    .lpt-body { flex-direction: column; overflow-y: auto; }
    .lpt-sidebar {
      width: 100%;
      padding: 14px 16px 20px;
      border-left: none;
      border-top: 1px solid var(--clp-border);
      overflow-y: visible;
      flex-shrink: 0;
    }
    .lpt-avatar-block {
      flex-direction: row;
      padding: 0 0 12px;
      gap: 10px;
    }
    .lpt-avatar { width: 36px; height: 36px; border-radius: 9px; font-size: 12px; }
    .lpt-nav { padding: 10px 0 0; }
    .lpt-nav-link { width: auto; padding: 6px 10px; }
    .lpt-nav-link.active::before { display: none; }
    .lpt-meta-divider { margin: 12px 0 4px; }
    .lpt-record-sidebar-wrap { padding: 0; }
  }

  @media (max-width: 767px) {
    .lpt-main { padding: 12px; }
    .lpt-card { padding: 14px; }
    .lpt-search-box { flex-direction: column; align-items: stretch; }
    .lpt-topbar-title { font-size: 13.5px; }
    .lpt-topbar-sub { display: none; }
    .lpt-footer { padding: 0 14px; }
  }
`;

const ListProjectTemplate = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [templates, setTemplates] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const moreMenuRef = useRef(null);
  const navigate = useNavigate();

  const templateCustom = useDocTypeCustomization("Project Template");

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const response = await fetch(`${API_BASE_URL}/project-templates/`, { headers });
        if (response.ok) {
          const data = await response.json();
          setTemplates(Array.isArray(data) ? data : data.items || []);
        }
      } catch (error) {
        console.error("Failed to fetch templates", error);
      }
    };
    fetchTemplates();
  }, []);

  const [assignedTo, setAssignedTo] = useState("");
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [tags, setTags] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/users`, {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => {
        const rawUsers = data.users || data.data || (Array.isArray(data) ? data : []);
        const usersList = rawUsers.map((user) => ({
          email: user.email || user.name || user.id || "No Email",
          name:
            user.full_name ||
            [user.first_name, user.last_name].filter(Boolean).join(" ") ||
            user.first_name ||
            user.username ||
            "",
        }));
        setOwnerOptions(usersList);
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Filter templates based on search term
  const filteredTemplates = templates.filter(
    (template) =>
      (template.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (template.project_type &&
        template.project_type.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getInitials = () => "PT";

  const navLinks = [{ key: "templates", label: "All Templates" }];

  const [activeSection, setActiveSection] = useState("templates");

  return (
    <>
      <style>{css}</style>
      <div className="clp-page lpt-shell" data-native-customize-form="true">
        {/* TOP BAR */}
        <div className="lpt-topbar">
          <div className="lpt-topbar-left">
            <div className="lpt-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="lpt-topbar-title">
              Project Templates
              <span className="lpt-topbar-sub">
                — {templates.length} template{templates.length !== 1 ? "s" : ""}
              </span>
            </span>
          </div>

          <div className="lpt-topbar-right">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                aria-label="More options"
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>

              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={() => {
                      setShowMoreMenu(false);
                      setShowCustomizeModal(true);
                    }}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={() => navigate("/project-templates/new")}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Plus size={13} strokeWidth={2.5} />
                    Create New
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="lpt-body">
          {/* MAIN */}
          <main className="lpt-main">
            <div className="lpt-card">
              <div className="lpt-card-header">
                <div className="lpt-section-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ width: 13, height: 13 }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                  </svg>
                </div>
                <span className="lpt-card-title">All Templates</span>
              </div>

              {/* Search Box */}
              <div className="lpt-search-box">
                <div className="lpt-search-wrap">
                  <input
                    type="text"
                    className="lpt-search-input"
                    placeholder="Search templates by name or type..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      __setPgPage(1);
                    }}
                  />
                  <span className="lpt-search-icon-svg">
                    <Search size={15} />
                  </span>
                </div>
                {searchTerm && (
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    onClick={() => setSearchTerm("")}
                    style={{ height: 38, padding: "0 14px" }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Table */}
              <div className="lpt-table-wrap">
                <table className="lpt-table">
                  <thead>
                    <tr>
                      <th style={{ width: "12%" }}>ID</th>
                      <th style={{ width: "35%" }}>Name</th>
                      <th style={{ width: "30%" }}>Project Type</th>
                      <th style={{ width: "23%", textAlign: "center" }}>Tasks Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginateItems(filteredTemplates, __pgPage, __pgSize).map((template) => (
                      <tr
                        key={template.id}
                        onClick={() => navigate(`/project-templates/${template.id}`)}
                      >
                        <td>
                          <span className="lpt-id">{template.id}</span>
                        </td>
                        <td>
                          <span className="lpt-name">{template.name}</span>
                        </td>
                        <td>
                          <span className="lpt-type">{template.project_type || "—"}</span>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <span className="lpt-tasks-count">
                            <span>{template.tasks?.length || 0}</span> task
                            {template.tasks?.length !== 1 ? "s" : ""}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {filteredTemplates.length === 0 && (
                      <tr>
                        <td colSpan="4">
                          <div className="lpt-empty-state">
                            <div className="lpt-empty-icon">📦</div>
                            <div className="lpt-empty-title">
                              {searchTerm ? "No matching templates found" : "No templates created yet"}
                            </div>
                            <div className="lpt-empty-desc">
                              {searchTerm
                                ? `Try adjusting your search for "${searchTerm}"`
                                : "Create your first project template to get started"}
                            </div>
                            {!searchTerm && (
                              <div style={{ display: "flex", justifyContent: "center" }}>
                                <button
                                  type="button"
                                  className="primary-btn-3d clp-save-btn-compact"
                                  onClick={() => navigate("/project-templates/new")}
                                >
                                  <div className="button-outer">
                                    <div className="button-inner">
                                      <span>
                                        <Plus size={13} strokeWidth={2.5} />
                                        Create Template
                                      </span>
                                    </div>
                                  </div>
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                totalItems={(filteredTemplates || []).length}
                currentPage={__pgPage}
                pageSize={__pgSize}
                onPageChange={__setPgPage}
                onPageSizeChange={__setPgSize}
              />
            </div>
          </main>

          {/* RIGHT SIDEBAR (Shared Global RecordSidebar) */}
          <aside className="lpt-sidebar">
            <div className="lpt-avatar-block">
              <div className="lpt-avatar">{getInitials()}</div>
              <div className="lpt-avatar-name">Project Templates</div>
            </div>
            <div className="lpt-nav">
              {navLinks.map((link) => (
                <button
                  type="button"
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
            <div className="lpt-record-sidebar-wrap">
              <RecordSidebar
                doctype="Project Template"
                docId="new"
                assignedTo={assignedTo}
                onAssignedTo={setAssignedTo}
                ownerOptions={ownerOptions}
                tags={tags}
                onTagsChange={setTags}
                pendingAttachments={pendingAttachments}
                onAddPendingAttachment={(file) =>
                  setPendingAttachments((prev) => [...prev, file])
                }
                onRemovePendingAttachment={(idx) =>
                  setPendingAttachments((prev) => prev.filter((_, i) => i !== idx))
                }
              />
            </div>
          </aside>
        </div>

        {/* FOOTER */}
        <div className="lpt-footer">
          <span className="lpt-footer-hint">Click any template to view details</span>
          <span className="lpt-footer-count">
            Showing <strong>{filteredTemplates.length}</strong> of{" "}
            <strong>{templates.length}</strong> templates
          </span>
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Project Template"
        docType="Project Template"
        onSave={() => templateCustom?.refresh?.()}
        onSaveCustomization={() => templateCustom?.refresh?.()}
      />
    </>
  );
};

export default ListProjectTemplate;