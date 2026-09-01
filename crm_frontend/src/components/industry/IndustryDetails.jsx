import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Building2,
    ChevronLeft,
    Save,
    Trash2,
    Activity,
    ArrowLeft,
    MoreVertical,
    Layers,
    Settings,
    Briefcase,
    Globe,
    Clock,
    User,
    Paperclip,
    Tag,
    Share2,
    Mail,
    Plus,
    MessageSquare
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function IndustryDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [industry, setIndustry] = useState(null);
    const [loading, setLoading] = useState(true);
    const [canWrite, setCanWrite] = useState(false);
    const [canDelete, setCanDelete] = useState(false);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    useEffect(() => {
        fetchIndustryDetails();
    }, [id]);

    const fetchIndustryDetails = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const response = await fetch(`${API_BASE_URL}/industries/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                setIndustry(await response.json());
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => {
  const checkPermissions = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    try {
      const decoded = JSON.parse(atob(token.split('.')[1]));
      const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const perm = data.permissions?.find(p => p.doctype === "Industry");
      setCanWrite(perm?.can_write || false);
      setCanDelete(perm?.can_delete || false);
      setPermissionsLoaded(true);
    } catch (err) {
      console.error("Permission check failed:", err);
      setPermissionsLoaded(true);
    }
  };
  checkPermissions();
}, []);

    if (loading) {
        return (
            <div className="loading-container-premium">
                <style>{`
                    .loading-container-premium {
                        height: 100vh;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        background: #f8fafc;
                        gap: 20px;
                    }
                    .premium-loader-ring {
                        width: 56px;
                        height: 56px;
                        border: 4px solid #f1f5f9;
                        border-top: 4px solid #4361ee;
                        border-radius: 50%;
                        animation: spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                    }
                    @keyframes spin { to { transform: rotate(360deg); } }
                `}</style>
                <div className="premium-loader-ring"></div>
                <p style={{ color: '#64748b', fontWeight: 600, fontFamily: 'Inter' }}>Retrieving Sector Profiles...</p>
            </div>
        );
    }

    return (
        <div className="industry-details-layout">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

                .industry-details-layout {
                    display: flex;
                    height: 100vh;
                    background: #f8fafc;
                    font-family: 'Inter', sans-serif;
                    overflow: hidden;
                }

                .profile-sidebar-premium {
                    width: 320px;
                    background: white;
                    border-right: 1px solid #e2e8f0;
                    display: flex;
                    flex-direction: column;
                    z-index: 20;
                    box-shadow: 10px 0 30px -15px rgba(0,0,0,0.03);
                }

                .profile-branding-box {
                    padding: 48px 32px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    border-bottom: 1px solid #f1f5f9;
                    background: linear-gradient(to bottom, #ffffff 0%, #f8fafc 100%);
                }

                .sector-icon-avatar {
                    width: 110px;
                    height: 110px;
                    background: linear-gradient(135deg, #4361ee 0%, #4cc9f0 100%);
                    border-radius: 32px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    box-shadow: 0 20px 40px -10px rgba(67, 97, 238, 0.4);
                    margin-bottom: 24px;
                    position: relative;
                }

                .sector-primary-name {
                    font-family: 'Outfit', sans-serif;
                    font-size: 22px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0;
                    letter-spacing: -0.5px;
                    line-height: 1.2;
                }

                .sector-type-tag {
                    font-size: 13px;
                    color: #64748b;
                    font-weight: 600;
                    background: #f1f5f9;
                    padding: 4px 12px;
                    border-radius: 8px;
                    margin-top: 10px;
                    display: inline-block;
                }

                .sidebar-nav-premium {
                    padding: 24px 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    flex: 1;
                }

                .nav-item-pill {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 12px 16px;
                    border-radius: 12px;
                    color: #64748b;
                    font-weight: 600;
                    font-size: 14px;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .nav-item-pill:hover {
                    background: #f1f5f9;
                    color: #1e293b;
                }

                .nav-item-pill .plus-icon {
                    color: #cbd5e1;
                    transition: color 0.2s;
                }

                .nav-item-pill:hover .plus-icon {
                    color: #4361ee;
                }

                .nav-item-pill.active {
                    background: #f0f3ff;
                    color: #4361ee;
                }

                .main-viewport-panel {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    position: relative;
                }

                .viewport-topbar {
                    height: 80px;
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(12px);
                    border-bottom: 1px solid #e2e8f0;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 40px;
                    flex-shrink: 0;
                    z-index: 10;
                }

                .action-tool-btn {
                    width: 44px;
                    height: 44px;
                    border-radius: 14px;
                    border: 1.5px solid #e2e8f0;
                    background: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    color: #64748b;
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .action-tool-btn:hover {
                    border-color: #4361ee;
                    color: #4361ee;
                    background: #f0f3ff;
                    transform: translateY(-2px);
                }

                .primary-update-btn {
                    height: 44px;
                    padding: 0 24px;
                    background: #4361ee;
                    color: white;
                    border: none;
                    border-radius: 14px;
                    font-weight: 700;
                    font-size: 14px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .primary-update-btn:hover {
                    background: #3651d1;
                    transform: translateY(-2px);
                    box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
                }

                .viewport-content-scroller {
                    flex: 1;
                    overflow-y: auto;
                    padding: 40px;
                    background: #f8fafc;
                }

                .content-max-width {
                    max-width: 1000px;
                    margin: 0 auto;
                }

                .card-section-glass {
                    background: white;
                    border-radius: 28px;
                    border: 1px solid #e2e8f0;
                    padding: 32px;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
                    margin-bottom: 32px;
                    transition: all 0.3s;
                }

                .card-section-glass:hover {
                    box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.05);
                }

                .section-header-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                }

                .section-label-premium {
                    font-family: 'Outfit', sans-serif;
                    font-size: 18px;
                    font-weight: 700;
                    color: #1e293b;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .comment-compose-box {
                    display: flex;
                    gap: 16px;
                    align-items: flex-start;
                    background: #f8fafc;
                    padding: 20px;
                    border-radius: 20px;
                    border: 1.5px solid #e2e8f0;
                }

                .user-avatar-pill {
                    width: 40px;
                    height: 40px;
                    border-radius: 14px;
                    background: #f0f3ff;
                    color: #4361ee;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    font-weight: 700;
                    flex-shrink: 0;
                }

                .premium-text-input {
                    flex: 1;
                    border: none;
                    background: transparent;
                    outline: none;
                    font-size: 15px;
                    color: #1e293b;
                    padding: 8px 0;
                }

                .premium-text-input::placeholder {
                    color: #94a3b8;
                }

                .activity-timeline-list {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                    position: relative;
                }

                .activity-timeline-list::before {
                    content: '';
                    position: absolute;
                    left: 7px;
                    top: 10px;
                    bottom: 10px;
                    width: 2px;
                    background: #f1f5f9;
                }

                .timeline-entry {
                    display: flex;
                    gap: 20px;
                    padding: 16px 0;
                    position: relative;
                }

                .timeline-marker {
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: white;
                    border: 3px solid #4361ee;
                    flex-shrink: 0;
                    z-index: 1;
                }

                .timeline-body {
                    flex: 1;
                    font-size: 14px;
                    color: #475569;
                    line-height: 1.5;
                }

                .timeline-meta {
                    display: block;
                    font-size: 12px;
                    color: #94a3b8;
                    margin-top: 4px;
                }

                .utility-footer-btn {
                    padding: 32px;
                    margin-top: auto;
                }

                .btn-email-action {
                    height: 40px;
                    padding: 0 16px;
                    background: #f0f3ff;
                    color: #4361ee;
                    border: none;
                    border-radius: 10px;
                    font-weight: 700;
                    font-size: 13px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.2s;
                }

                .btn-email-action:hover {
                    background: #4361ee;
                    color: white;
                }
            `}</style>

            <div className="profile-sidebar-premium">
                <div className="profile-branding-box">
                    <div className="sector-icon-avatar">
                        <Building2 size={48} strokeWidth={1.5} />
                    </div>
                    <h2 className="sector-primary-name">{industry?.industry_name || "Business Sector"}</h2>
                    <span className="sector-type-tag">Vertical ID: #{id}</span>
                </div>

                <div className="sidebar-nav-premium">
                    <div className="nav-item-pill active">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Layers size={18} /> Configuration
                        </div>
                    </div>
                    <div className="nav-item-pill">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <User size={18} /> Assigned To
                        </div>
                        <Plus className="plus-icon" size={16} />
                    </div>
                    <div className="nav-item-pill">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Paperclip size={18} /> Attachments
                        </div>
                        <Plus className="plus-icon" size={16} />
                    </div>
                    <div className="nav-item-pill">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Tag size={18} /> Industry Tags
                        </div>
                        <Plus className="plus-icon" size={16} />
                    </div>
                    <div style={{ marginTop: 'auto' }} className="nav-item-pill">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Share2 size={18} /> Share Profile
                        </div>
                    </div>
                </div>

                <div className="utility-footer-btn">
                    <button
                        className="action-tool-btn"
                        style={{ width: '100%', gap: '10px' }}
                        onClick={() => navigate('/industries')}
                    >
                        <ArrowLeft size={18} /> All Industries
                    </button>
                </div>
            </div>

            <div className="main-viewport-panel">
                <div className="viewport-topbar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <button className="action-tool-btn" onClick={() => navigate('/industries')}>
                            <ChevronLeft size={20} strokeWidth={2.5} />
                        </button>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, fontFamily: 'Outfit' }}>Sector Profile</h3>
                    </div>

                    <div className="topbar-actions-group">
                        <button className="action-tool-btn" title="Navigation Back">{"<"}</button>
                        <button className="action-tool-btn" title="Navigation Forward">{">"}</button>
                        <button className="action-tool-btn" title="Direct Link"><Globe size={20} /></button>
                        <div style={{ width: '1px', height: '24px', background: '#e2e8f0', margin: '0 8px' }}></div>
{permissionsLoaded && canWrite && (
  <button className="primary-update-btn">
    <Save size={18} />
    Save Profile
  </button>
)}
                    </div>
                </div>

                <div className="viewport-content-scroller">
                    <div className="content-max-width">
                        <div className="card-section-glass">
                            <div className="section-header-row">
                                <h3 className="section-label-premium">
                                    <MessageSquare size={20} color="#4361ee" />
                                    Communication & Remarks
                                </h3>
                            </div>
                            <div className="comment-compose-box">
                                <div className="user-avatar-pill">US</div>
                                <input type="text" className="premium-text-input" placeholder="Type a reply or internal note..." />
                            </div>
                        </div>

                        <div className="card-section-glass">
                            <div className="section-header-row">
                                <h3 className="section-label-premium">
                                    <Activity size={20} color="#10b981" />
                                    Lifecycle Activity
                                </h3>
                                <button className="btn-email-action">
                                    <Mail size={16} /> New Correspondence
                                </button>
                            </div>

                            <div className="activity-timeline-list">
                                <div className="timeline-entry">
                                    <div className="timeline-marker"></div>
                                    <div className="timeline-body">
                                        System established the <strong>{industry?.industry_name}</strong> vertical parameters.
                                        <span className="timeline-meta"> <Clock size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Synchronized just now</span>
                                    </div>
                                </div>
                                <div className="timeline-entry" style={{ opacity: 0.6 }}>
                                    <div className="timeline-marker" style={{ borderColor: '#cbd5e1' }}></div>
                                    <div className="timeline-body">
                                        Data integrity verification completed for record #{id}.
                                        <span className="timeline-meta"> <Clock size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Automated task completed</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card-section-glass" style={{ borderStyle: 'dashed', background: '#fcfcfd' }}>
                            <div style={{ textAlign: 'center', padding: '20px' }}>
                                <Settings size={32} color="#94a3b8" strokeWidth={1} style={{ marginBottom: '12px' }} />
                                <h4 style={{ margin: 0, color: '#475569', fontSize: '15px' }}>Extended Metadata</h4>
                                <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '8px' }}>
                                    Additional categorization fields and system attributes can be configured in settings.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

