import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
    flex-shrink: 0;
  }

  .top-bar-left { display: flex; align-items: center; gap: 12px; }
  .doc-title { font-size: 18px; font-weight: 600; color: #111827; }

  .icon-btn {
    background: none;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #374151;
    font-size: 16px;
    transition: background 0.15s;
  }
  .icon-btn:hover { background: #f3f4f6; }

  .save-btn {
    background: #111827;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 0 20px;
    height: 34px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
  }
  .save-btn:hover { background: #1f2937; }

  /* Layout */
  .body-layout { display: flex; flex: 1; overflow: hidden; }

  /* Sidebar */
  .meta-panel {
    width: 240px;
    border-right: 1px solid #e5e7eb;
    padding: 20px 0;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
  }

  .meta-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 20px;
    color: #374151;
    font-size: 14px;
    cursor: pointer;
    transition: background 0.1s;
  }
  .meta-item:hover { background: #f9fafb; }

  .meta-item-value {
    font-size: 13px;
    color: #6b7280;
    max-width: 110px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: right;
  }

  .meta-divider { height: 1px; background: #e5e7eb; margin: 12px 20px; }

  .meta-footer {
    margin-top: auto;
    padding: 20px;
    border-top: 1px solid #e5e7eb;
  }

  .follow-btn {
    border: 1px solid #e5e7eb;
    background: #fff;
    padding: 5px 15px;
    border-radius: 5px;
    font-size: 12px;
    font-weight: bold;
    cursor: pointer;
    transition: background 0.15s;
  }
  .follow-btn:hover { background: #f3f4f6; }

  /* Content Area */
  .doc-area { flex: 1; overflow-y: auto; padding: 40px 60px; }
  .section-title { font-size: 17px; font-weight: 600; margin-bottom: 20px; color: #111827; }

  /* State Info Block */
  .state-info-block {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 40px;
    padding: 24px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
  }

  .state-field { display: flex; flex-direction: column; gap: 4px; }
  .state-field-label { font-size: 11px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; }
  .state-field-value { font-size: 14px; color: #111827; font-weight: 500; }
  .state-field-value.mono { font-family: monospace; font-size: 12px; color: #6b7280; }

  /* Status Badge */
  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #dcfce7;
    color: #166534;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
  }
  .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #16a34a; }

  /* Comments */
  .comment-input-row { display: flex; gap: 15px; margin-bottom: 40px; }
  .avatar {
    width: 36px;
    height: 36px;
    background: #dcfce7;
    color: #166534;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 14px;
    flex-shrink: 0;
  }

  .comment-input {
    flex: 1;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 10px 15px;
    background: #f9fafb;
    outline: none;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    transition: border-color 0.15s;
  }
  .comment-input:focus { border-color: #6b7280; background: #fff; }

  /* Activity */
  .activity-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
  .activity-list { list-style: disc; padding-left: 20px; color: #374151; font-size: 14px; line-height: 1.8; }
  .activity-item span { color: #9ca3af; margin-left: 8px; font-size: 12px; }

  /* Delete Confirm */
  .delete-btn {
    background: none;
    border: 1px solid #fecaca;
    color: #dc2626;
    border-radius: 6px;
    padding: 5px 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
  }
  .delete-btn:hover { background: #fee2e2; }
`;

const MenuIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

export default function StateDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [stateData, setStateData] = useState(null);
  const [countryName, setCountryName] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStateDetails();
  }, [id]);

  const fetchStateDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");

      const stateRes = await fetch(`${API_BASE_URL}/api/states/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!stateRes.ok) throw new Error("Failed to fetch state details");

      const data = await stateRes.json();
      setStateData(data);

      if (data.country_id) {
        const countryRes = await fetch(`${API_BASE_URL}/api/countries`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (countryRes.ok) {
          const countries = await countryRes.json();
          const country = countries.find((c) => c.id === data.country_id);
          setCountryName(country ? country.country_name : "Unknown Country");
        }
      }
    } catch (err) {
      console.error(err);
      setError("State not found or error loading data.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this state?")) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/states/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) navigate("/states");
      else alert("Failed to delete state");
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  if (loading) return <div style={{ padding: "20px", fontFamily: "Inter" }}>Loading...</div>;

  if (error || !stateData) {
    return (
      <div style={{ padding: "40px", textAlign: "center", fontFamily: "Inter", color: "red" }}>
        <h3>{error}</h3>
        <button onClick={() => navigate("/states")} style={{ padding: "8px 16px", marginTop: "10px", cursor: "pointer" }}>
          Back to States
        </button>
      </div>
    );
  }

  const createdDate = stateData.created_at
    ? new Date(stateData.created_at).toLocaleDateString()
    : "Just now";

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <div className="main-content">

          {/* Top Bar */}
          <div className="top-bar">
            <div className="top-bar-left">
              <button className="icon-btn" onClick={() => navigate("/states")}>
                <MenuIcon />
              </button>
              <span className="doc-title">{stateData.state_name || `State #${id}`}</span>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <button className="icon-btn">‹</button>
              <button className="icon-btn">›</button>
              <button className="icon-btn">⎙</button>
              <button className="save-btn">Save</button>
            </div>
          </div>

          <div className="body-layout">

            {/* Sidebar */}
            <aside className="meta-panel">
              <div className="meta-item">
                Assigned To <PlusIcon />
              </div>
              <div className="meta-item">
                Attachments <PlusIcon />
              </div>
              <div className="meta-item">
                Tags <PlusIcon />
              </div>

              <div className="meta-divider" />

              <div className="meta-item">
                Country
                <span className="meta-item-value">{countryName}</span>
              </div>
              <div className="meta-item">
                State ID
                <span className="meta-item-value" style={{ fontFamily: "monospace", fontSize: "11px" }}>
                  {stateData.id}
                </span>
              </div>

              <div className="meta-divider" />

              <div className="meta-item">
                Share <PlusIcon />
              </div>

              <div className="meta-footer">
                <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px" }}>
                  <span style={{ fontSize: "12px", color: "#666" }}>0 ♡ 0 💬</span>
                  <button className="follow-btn">FOLLOW</button>
                </div>
                <div style={{ fontSize: "11px", color: "#9ca3af" }}>
                  Created · {createdDate}
                </div>
              </div>
            </aside>

            {/* Main Area */}
            <main className="doc-area">

              {/* State Info Summary */}
              <h3 className="section-title">State Details</h3>
              <div className="state-info-block">
                <div className="state-field">
                  <span className="state-field-label">State Name</span>
                  <span className="state-field-value">{stateData.state_name}</span>
                </div>
                <div className="state-field">
                  <span className="state-field-label">Country</span>
                  <span className="state-field-value">{countryName}</span>
                </div>
                <div className="state-field">
                  <span className="state-field-label">Status</span>
                  <span className="state-field-value">
                    <span className="status-badge">
                      <span className="status-dot" />
                      Active
                    </span>
                  </span>
                </div>
                <div className="state-field">
                  <span className="state-field-label">State ID</span>
                  <span className="state-field-value mono">{stateData.id}</span>
                </div>
              </div>

              {/* Comments */}
              <h3 className="section-title">Comments</h3>
              <div className="comment-input-row">
                <div className="avatar">U</div>
                <input className="comment-input" placeholder="Type a reply / comment" />
              </div>

              {/* Activity */}
              <div className="activity-header">
                <h3 className="section-title" style={{ marginBottom: 0 }}>Activity</h3>
                <button className="delete-btn" onClick={handleDelete}>
                  Delete State
                </button>
              </div>

              <ul className="activity-list">
                <li className="activity-item">
                  System created this state
                  <span>· {stateData.created_at ? "recently" : "Just now"}</span>
                </li>
              </ul>

            </main>
          </div>
        </div>
      </div>
    </>
  );
}