SourceDetailsPage.jsx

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
    font-family: 'Inter', sans-serif;
    background: #fff;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* Top Bar */
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    height: 60px;
    border-bottom: 1px solid #e5e7eb;
    background: #fff;
  }

  .top-bar-left { display: flex; align-items: center; gap: 12px; }
  .doc-title { font-size: 18px; font-weight: 600; color: #111827; }
  
  .icon-btn {
    background: none; border: 1px solid #e5e7eb; border-radius: 6px;
    width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: #374151;
  }

  .save-btn {
    background: #111827; color: white; border: none; border-radius: 6px;
    padding: 0 20px; height: 34px; font-size: 14px; font-weight: 600; cursor: pointer;
  }

  /* Layout */
  .body-layout { display: flex; flex: 1; overflow: hidden; }

  /* Sidebar */
  .meta-panel {
    width: 240px; border-right: 1px solid #e5e7eb; padding: 20px 0;
    display: flex; flex-direction: column;
  }

  .meta-item {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 20px; color: #374151; font-size: 14px; cursor: pointer;
  }
  .meta-item:hover { background: #f9fafb; }

  .meta-divider { height: 1px; background: #e5e7eb; margin: 12px 20px; }

  /* Content Area */
  .doc-area { flex: 1; overflow-y: auto; padding: 40px 60px; }
  .section-title { font-size: 17px; font-weight: 600; margin-bottom: 20px; }

  /* Comments */
  .comment-input-row { display: flex; gap: 15px; margin-bottom: 40px; }
  .avatar {
    width: 36px; height: 36px; background: #dcfce7; color: #166534;
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-weight: 600; font-size: 14px;
  }

  .comment-input {
    flex: 1; border: 1px solid #e5e7eb; border-radius: 8px;
    padding: 10px 15px; background: #f9fafb; outline: none;
  }

  /* Activity */
  .activity-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
  .activity-list { list-style: disc; padding-left: 20px; color: #374151; font-size: 14px; }
  .activity-item span { color: #9ca3af; margin-left: 8px; }

  .meta-footer { margin-top: auto; padding: 20px; border-top: 1px solid #e5e7eb; }
  .follow-btn { border: 1px solid #e5e7eb; background: #fff; padding: 5px 15px; border-radius: 5px; font-size: 12px; font-weight: bold; cursor: pointer; }
`;

// Icons
const MenuIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const PlusIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;

export default function SourceDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [source, setSource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`${API_BASE_URL}/api/sources/${id}/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setSource(await res.json());
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchDetails();
  }, [id]);

  if (loading) return <div style={{padding: '20px'}}>Loading...</div>;

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <div className="main-content">
          {/* Top Bar */}
          <div className="top-bar">
            <div className="top-bar-left">
              <button className="icon-btn" onClick={() => navigate('/sources')}><MenuIcon /></button>
              <span className="doc-title">{source?.name || decodeURIComponent(id)}</span>
            </div>
            <div className="top-bar-right" style={{display: 'flex', gap: '8px'}}>
              <button className="icon-btn">‹</button>
              <button className="icon-btn">›</button>
              <button className="icon-btn">⎙</button>
              <button className="save-btn">Save</button>
            </div>
          </div>

          <div className="body-layout">
            {/* Sidebar */}
            <aside className="meta-panel">
              {['Assigned To', 'Attachments', 'Tags'].map(item => (
                <div className="meta-item" key={item}>
                  {item} <PlusIcon />
                </div>
              ))}
              <div className="meta-divider" />
              <div className="meta-item">Share <PlusIcon /></div>
              
              <div className="meta-footer">
                <div style={{display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px'}}>
                  <span style={{fontSize: '12px', color: '#666'}}>0 ♡ 0 💬</span>
                  <button className="follow-btn">FOLLOW</button>
                </div>
                <div style={{fontSize: '11px', color: '#9ca3af'}}>
                  Created · {source?.created_at ? new Date(source.created_at).toLocaleDateString() : 'Just now'}
                </div>
              </div>
            </aside>

            {/* Main Area */}
            <main className="doc-area">
              <h3 className="section-title">Comments</h3>
              <div className="comment-input-row">
                <div className="avatar">U</div>
                <input className="comment-input" placeholder="Type a reply / comment" />
              </div>

              <div className="activity-header">
                <h3 className="section-title">Activity</h3>
                <button className="follow-btn" style={{padding: '8px 15px'}}>+ New Email</button>
              </div>
              
              <ul className="activity-list">
                <li className="activity-item">
                  System created this source <span>· {source?.created_at ? 'recently' : 'Just now'}</span>
                </li>
              </ul>
            </main>
          </div>
        </div>
      </div>
    </>
  );
}