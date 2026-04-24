import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const css = `
  .details-container { display: flex; flex-direction: column; height: 100vh; background: #fff; font-family: 'Inter', sans-serif; }
  .details-top-bar { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; border-bottom: 1px solid #eee; background: #fff; }
  .top-left { display: flex; align-items: center; gap: 12px; }
  .top-right { display: flex; gap: 8px; }
  .btn-icon { padding: 6px; border: 1px solid #ddd; border-radius: 4px; background: #fff; cursor: pointer; color: #666; }
  .save-btn { background: #111; color: #fff; border: none; padding: 8px 24px; border-radius: 4px; font-weight: 600; cursor: pointer; }
  
  .details-main { display: flex; flex: 1; overflow: hidden; }
  .details-sidebar { width: 220px; border-right: 1px solid #eee; padding: 20px 0; display: flex; flex-direction: column; }
  .sidebar-item { padding: 10px 24px; display: flex; justify-content: space-between; align-items: center; color: #444; font-size: 14px; cursor: pointer; }
  .sidebar-item:hover { background: #f9f9f9; }
  
  .details-content { flex: 1; padding: 40px 60px; overflow-y: auto; background: #fff; }
  .section-title { font-size: 16px; font-weight: 700; color: #111; margin-bottom: 20px; }
  
  .comment-input-wrapper { display: flex; gap: 12px; align-items: center; margin-bottom: 40px; }
  .avatar-circle { width: 32px; height: 32px; border-radius: 50%; background: #e6fffa; color: #38b2ac; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; }
  .comment-input { flex: 1; height: 44px; padding: 0 16px; border: 1px solid #eee; border-radius: 4px; background: #fcfcfc; outline: none; font-size: 14px; }

  .activity-list { list-style: none; padding: 0; }
  .activity-item { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; color: #444; margin-bottom: 16px; }
  .activity-dot { width: 6px; height: 6px; border-radius: 50%; background: #ccc; margin-top: 7px; }
  .activity-time { color: #aaa; margin-left: 8px; font-size: 13px; }
  
  .email-btn { background: #fff; border: 1px solid #ddd; border-radius: 4px; padding: 6px 12px; font-size: 13px; font-weight: 600; cursor: pointer; }
`;

export default function IndustryDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [industry, setIndustry] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchIndustryDetails();
    }, [id]);

    const fetchIndustryDetails = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const response = await fetch(`${API_BASE_URL}/api/industries/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                setIndustry(await response.json());
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    if (loading) return <div style={{ padding: '20px' }}>Loading Details...</div>;

    return (
        <>
            <style>{css}</style>
            <div className="details-container">
                {/* Top Bar */}
                <div className="details-top-bar">
                    <div className="top-left">
                        <button className="btn-icon" onClick={() => navigate(-1)}>
                            {/* Sidebar toggle icon */}
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="3" y1="12" x2="21" y2="12"></line>
                                <line x1="3" y1="6" x2="21" y2="6"></line>
                                <line x1="3" y1="18" x2="21" y2="18"></line>
                            </svg>
                        </button>

                        <span style={{
                            fontWeight: '600',
                            fontSize: '18px',
                            color: '#111827',
                            marginLeft: '8px'
                        }}>
                            {industry?.industry_name || ""}
                        </span>
                    </div>
                    <div className="top-right">
                        <button className="btn-icon">{"<"}</button>
                        <button className="btn-icon">{">"}</button>
                        <button className="btn-icon">🔗</button>
                        <button className="save-btn">Save</button>
                    </div>
                </div>

                <div className="details-main">
                    {/* Left Sidebar */}
                    <div className="details-sidebar">
                        <div className="sidebar-item"><span>Assigned To</span><span>+</span></div>
                        <div className="sidebar-item"><span>Attachments</span><span>+</span></div>
                        <div className="sidebar-item"><span>Tags</span><span>+</span></div>
                        <div style={{ marginTop: 'auto' }} className="sidebar-item"><span>Share</span><span>+</span></div>
                    </div>

                    {/* Main Content */}
                    <div className="details-content">
                        <h3 className="section-title">Comments</h3>
                        <div className="comment-input-wrapper">
                            <div className="avatar-circle">U</div>
                            <input type="text" className="comment-input" placeholder="Type a reply / comment" />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 className="section-title" style={{ margin: 0 }}>Activity</h3>
                            <button className="email-btn">+ New Email</button>
                        </div>

                        <ul className="activity-list">
                            <li className="activity-item">
                                <div className="activity-dot"></div>
                                <div>
                                    System created this industry: <strong>{industry?.industry_name}</strong>
                                    <span className="activity-time"> · Just now</span>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
}