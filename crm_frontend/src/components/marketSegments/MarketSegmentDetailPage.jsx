import { useState, useEffect } from "react";
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from "../../config";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  .app-container {
    display: flex;
    height: 100vh;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #fff;
    color: #1a1a1a;
    font-size: 15px;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-width: 0;
  }

  /* ── Top bar ── */
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    height: 60px;
    border-bottom: 1px solid #e5e7eb;
    flex-shrink: 0;
    background: #fff;
  }

  .top-bar-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .menu-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #374151;
    padding: 8px;
    border-radius: 6px;
    display: flex;
    align-items: center;
  }
  .menu-btn:hover { background: #f3f4f6; }

  .doc-title {
    font-size: 20px;
    font-weight: 600;
    color: #111827;
  }

  .top-bar-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .icon-btn {
    background: none;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    cursor: pointer;
    color: #374151;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .icon-btn:hover { background: #f3f4f6; }

  .icon-btn.more {
    border: none;
  }

  .save-btn {
    background: #111827;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 0 24px;
    height: 36px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s;
  }
  .save-btn:hover { background: #1f2937; }

  /* ── Body layout ── */
  .body-layout {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  /* ── Left metadata panel ── */
  .meta-panel {
    width: 240px;
    flex-shrink: 0;
    border-right: 1px solid #e5e7eb;
    overflow-y: auto;
    padding: 24px 0;
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .meta-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 20px;
    cursor: pointer;
    border-radius: 0;
    transition: background 0.12s;
    color: #374151;
    font-size: 14px;
  }
  .meta-item:hover { background: #f9fafb; }

  .meta-item-left {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    color: #374151;
  }

  .meta-item-icon {
    color: #9ca3af;
    display: flex;
    align-items: center;
  }

  .meta-add-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #9ca3af;
    padding: 4px;
    display: flex;
    align-items: center;
    border-radius: 4px;
    transition: color 0.12s;
  }
  .meta-add-btn:hover { color: #374151; }

  .meta-divider {
    height: 1px;
    background: #e5e7eb;
    margin: 12px 20px;
  }

  /* Follow / likes row */
  .meta-footer {
    padding: 20px;
    border-top: 1px solid #e5e7eb;
    margin-top: auto;
  }

  .meta-footer-row {
    display: flex;
    align-items: center;
    gap: 16px;
    font-size: 13.5px;
    color: #6b7280;
    margin-bottom: 16px;
  }

  .meta-counter {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }
  .meta-counter:hover { color: #374151; }

  .follow-btn {
    background: none;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 6px 16px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    color: #374151;
    font-family: inherit;
    transition: background 0.12s;
  }
  .follow-btn:hover { background: #f3f4f6; }

  .meta-audit {
    font-size: 12px;
    color: #9ca3af;
    line-height: 1.6;
  }

  /* ── Main doc area ── */
  .doc-area {
    flex: 1;
    overflow-y: auto;
    padding: 40px 56px;
    min-width: 0;
  }

  /* Comments */
  .section-title {
    font-size: 18px;
    font-weight: 600;
    color: #111827;
    margin-bottom: 20px;
  }

  .comment-input-row {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 40px;
  }

  .comment-avatar {
    width: 40px;
    height: 40px;
    background: #d1fae5;
    color: #065f46;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 15px;
    flex-shrink: 0;
  }

  .comment-input {
    flex: 1;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 12px 18px;
    font-size: 14px;
    font-family: inherit;
    color: #111827;
    background: #f9fafb;
    outline: none;
    transition: all 0.2s;
  }
  .comment-input:focus {
    border-color: #6366f1;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(99,102,241,0.08);
  }
  .comment-input::placeholder { color: #9ca3af; }

  /* Activity */
  .activity-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .new-email-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 8px 16px;
    font-size: 13.5px;
    font-weight: 500;
    cursor: pointer;
    color: #374151;
    font-family: inherit;
    transition: background 0.12s;
  }
  .new-email-btn:hover { background: #f3f4f6; }

  .activity-list {
    list-style: disc;
    padding-left: 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .activity-item {
    font-size: 14px;
    color: #374151;
    line-height: 1.6;
  }

  .activity-item span {
    color: #6b7280;
  }

  /* Scroll to top btn */
  .scroll-top-btn {
    position: fixed;
    bottom: 32px;
    right: 32px;
    width: 42px;
    height: 42px;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    transition: background 0.15s;
    color: #374151;
  }
  .scroll-top-btn:hover { background: #f3f4f6; }

  /* Loading / Error */
  .center-screen {
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 1;
  }

  .spinner {
    border: 3px solid #e5e7eb;
    border-top: 3px solid #4263eb;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 0.9s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .error-box {
    background: #fef2f2;
    color: #dc2626;
    padding: 20px 28px;
    border-radius: 10px;
    text-align: center;
    font-size: 14px;
  }

  .retry-btn {
    margin-top: 16px;
    padding: 10px 24px;
    background: #dc2626;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-family: inherit;
    font-size: 14px;
  }
`;

const timeAgo = (dateString) => {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  return `${mins} min ago`;
};

// SVG icons
const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);
const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M15 18l-6-6 6-6"/>
  </svg>
);
const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 18l6-6-6-6"/>
  </svg>
);
const PrintIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>
  </svg>
);
const MoreIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const HeartIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
);
const CommentIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);
const AssignIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
  </svg>
);
const AttachIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
  </svg>
);
const TagIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
);
const ShareIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
);
const ChevronUpIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 15l-6-6-6 6"/>
  </svg>
);
const EmailIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
  </svg>
);

export default function MarketSegmentDetailPage({ currentModule = "marketSegments" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [segment, setSegment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comment, setComment] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchSegmentDetails(); }, [id]);

  const fetchSegmentDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/market-segments/details`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const segments = await res.json();
        const foundSegment = segments.find(s => s.id === parseInt(id));
        if (foundSegment) {
          setSegment(foundSegment);
        } else {
          setError("Market segment not found");
        }
      } else {
        throw new Error('Failed to fetch market segment details');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // For simple master data like market segment, just navigate back to list
      navigate('/market-segments');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${segment?.name}"?`)) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/market-segments/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/market-segments');
      } else {
        throw new Error('Failed to delete');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const scrollToTop = () => {
    document.querySelector('.doc-area')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Loading
  if (loading) return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <div className="main-content">
          <div className="center-screen"><div className="spinner" /></div>
        </div>
      </div>
    </>
  );

  // Error
  if (error) return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <div className="main-content">
          <div className="center-screen">
            <div className="error-box">
              <p>{error}</p>
              <button className="retry-btn" onClick={fetchSegmentDetails}>Retry</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const createdTime = segment?.created_at ? timeAgo(segment.created_at) : '';
  const updatedTime = segment?.updated_at ? timeAgo(segment.updated_at) : '';
  const userEmail = localStorage.getItem("user_email") || "user@company.com";
  const userInitial = userEmail[0]?.toUpperCase() || "U";

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <div className="main-content">
          {/* ── Top bar ── */}
          <div className="top-bar">
            <div className="top-bar-left">
              <button className="menu-btn" onClick={() => navigate('/market-segments')}>
                <MenuIcon />
              </button>
              <span className="doc-title">{segment?.name || "Market Segment"}</span>
            </div>
            <div className="top-bar-right">
              <button className="icon-btn" title="Previous" onClick={() => navigate(-1)}>
                <ChevronLeftIcon />
              </button>
              <button className="icon-btn" title="Next" onClick={() => navigate(1)}>
                <ChevronRightIcon />
              </button>
              <button className="icon-btn" title="Print" onClick={() => window.print()}>
                <PrintIcon />
              </button>
              <button className="icon-btn more" title="More options">
                <MoreIcon />
              </button>
              <button
                className="save-btn"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>

          {/* ── Body ── */}
          <div className="body-layout">
            {/* Left metadata panel */}
            <div className="meta-panel">
              <div className="meta-item">
                <div className="meta-item-left">
                  <span className="meta-item-icon"><AssignIcon /></span>
                  Assigned To
                </div>
                <button className="meta-add-btn"><PlusIcon /></button>
              </div>

              <div className="meta-item">
                <div className="meta-item-left">
                  <span className="meta-item-icon"><AttachIcon /></span>
                  Attachments
                </div>
                <button className="meta-add-btn"><PlusIcon /></button>
              </div>

              <div className="meta-item">
                <div className="meta-item-left">
                  <span className="meta-item-icon"><TagIcon /></span>
                  Tags
                </div>
                <button className="meta-add-btn"><PlusIcon /></button>
              </div>

              <div className="meta-divider" />

              <div className="meta-item">
                <div className="meta-item-left">
                  <span className="meta-item-icon"><ShareIcon /></span>
                  Share
                </div>
                <button className="meta-add-btn"><PlusIcon /></button>
              </div>

              {/* Footer */}
              <div className="meta-footer">
                <div className="meta-footer-row">
                  <span className="meta-counter">
                    <HeartIcon /> 0
                  </span>
                  <span style={{color:'#d1d5db'}}>·</span>
                  <span className="meta-counter">
                    <CommentIcon /> 0
                  </span>
                  <button className="follow-btn">FOLLOW</button>
                </div>
                <div className="meta-audit">
                  {updatedTime && <div>{userEmail} last edited this · {updatedTime}</div>}
                  {createdTime && <div>{userEmail} created this · {createdTime}</div>}
                </div>
              </div>
            </div>

            {/* Main doc area */}
            <div className="doc-area">
              {/* Comments */}
              <div className="section-title">Comments</div>
              <div className="comment-input-row">
                <div className="comment-avatar">{userInitial}</div>
                <input
                  className="comment-input"
                  placeholder="Type a reply / comment"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                />
              </div>

              {/* Activity */}
              <div className="activity-header">
                <div className="section-title" style={{marginBottom: 0}}>Activity</div>
                <button className="new-email-btn">
                  <EmailIcon /> + New Email
                </button>
              </div>

              <ul className="activity-list">
                {createdTime && (
                  <li className="activity-item">
                    {userEmail} created this <span>· {createdTime}</span>
                  </li>
                )}
                {updatedTime && updatedTime !== createdTime && (
                  <li className="activity-item">
                    {userEmail} last edited this <span>· {updatedTime}</span>
                  </li>
                )}
                {!createdTime && !updatedTime && (
                  <li className="activity-item" style={{color:'#9ca3af'}}>No activity yet</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Scroll to top */}
        <button className="scroll-top-btn" onClick={scrollToTop} title="Scroll to top">
          <ChevronUpIcon />
        </button>
      </div>
    </>
  );
}