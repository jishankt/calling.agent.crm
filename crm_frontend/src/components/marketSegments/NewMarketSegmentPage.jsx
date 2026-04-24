import { useState } from "react";
import { API_BASE_URL } from "../../config";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .fu-page {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    z-index: 1000;
    overflow-y: auto;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #f4f5f7;
    color: #1f272e;
    font-size: 14px;
  }

  .fu-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 28px;
    background: white;
    border-bottom: 1px solid #e2e6ea;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .fu-topbar-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .fu-menu-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #6c7680;
    font-size: 20px;
    padding: 6px;
    display: flex;
    align-items: center;
    border-radius: 6px;
  }

  .fu-menu-btn:hover { background: #f4f5f7; }

  .fu-title {
    font-size: 22px;
    font-weight: 700;
    color: #1f272e;
    margin: 0;
  }

  .fu-badge {
    background: #fff4e5;
    color: #c07500;
    font-size: 12px;
    font-weight: 500;
    padding: 4px 10px;
    border-radius: 4px;
    border: 1px solid #ffd580;
  }

  .fu-topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .fu-btn-ghost {
    background: white;
    border: 1px solid #e2e6ea;
    color: #4a5568;
    font-size: 14px;
    font-weight: 500;
    padding: 8px 18px;
    border-radius: 6px;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s;
  }

  .fu-btn-ghost:hover { background: #f4f5f7; }

  .fu-btn-save {
    background: #171717;
    color: white;
    border: none;
    font-size: 14px;
    font-weight: 600;
    padding: 8px 24px;
    border-radius: 6px;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s;
  }

  .fu-btn-save:hover { background: #333; }
  .fu-btn-save:disabled { background: #a0aec0; cursor: not-allowed; }

  .fu-body {
    padding: 24px 28px;
  }

  .fu-card {
    background: white;
    border: 1px solid #e2e6ea;
    border-radius: 10px;
    padding: 28px 32px;
  }

  .fu-section-title {
    font-size: 17px;
    font-weight: 700;
    color: #1f272e;
    margin: 0 0 24px 0;
    padding-bottom: 12px;
    border-bottom: 2px solid #eef2f4;
  }

  .fu-form-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    margin-bottom: 24px;
    max-width: 600px;
  }

  .fu-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .fu-label {
    font-size: 13px;
    font-weight: 600;
    color: #5a6a7a;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }

  .fu-label.req::after {
    content: ' *';
    color: #e53e3e;
    font-weight: 700;
  }

  .fu-input {
    width: 100%;
    height: 44px;
    padding: 0 14px;
    border: 1.5px solid #e2e6ea;
    border-radius: 8px;
    font-size: 15px;
    font-family: inherit;
    color: #1f272e;
    background: white;
    box-sizing: border-box;
    transition: all 0.2s;
  }

  .fu-input:focus {
    outline: none;
    border-color: #5b8cff;
    box-shadow: 0 0 0 3px rgba(91, 140, 255, 0.1);
  }

  .fu-input.err {
    border-color: #e53e3e;
    background: #fff5f5;
  }

  .fu-input::placeholder {
    color: #b0bec5;
    font-size: 14px;
  }

  .fu-err-msg {
    font-size: 12px;
    color: #e53e3e;
    margin-top: 4px;
    font-weight: 500;
  }

  .fu-error {
    background: #fff5f5;
    border: 1px solid #fed7d7;
    color: #c53030;
    padding: 14px 18px;
    border-radius: 8px;
    font-size: 14px;
    margin-bottom: 20px;
    font-weight: 500;
  }

  .fu-form-actions {
    display: flex;
    gap: 16px;
    justify-content: flex-end;
    margin-top: 32px;
    padding-top: 24px;
    border-top: 1px solid #eef2f4;
  }

  .fu-btn-secondary {
    background: white;
    border: 1.5px solid #e2e6ea;
    color: #4a5568;
    font-size: 14px;
    font-weight: 600;
    padding: 10px 24px;
    border-radius: 8px;
    cursor: pointer;
    font-family: inherit;
    transition: all 0.15s;
  }

  .fu-btn-secondary:hover {
    background: #f8f9fa;
    border-color: #cbd5e1;
  }

  @media (max-width: 640px) {
    .fu-body { padding: 16px; }
    .fu-card { padding: 20px; }
    .fu-form-actions { flex-direction: column-reverse; }
    .fu-btn-secondary, .fu-btn-save { width: 100%; text-align: center; }
  }
`;

export default function NewMarketSegmentPage({ onSuccess, onCancel }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Market segment name is required");
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/market-segments`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ name: name.trim(), is_active: true }),
      });
      
      if (response.ok) {
        const newSegment = await response.json();
        if (onSuccess) {
          onSuccess(newSegment.name);
        }
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to add market segment");
      }
    } catch (err) {
      console.error("Error saving market segment", err);
      setError("Error saving market segment");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="fu-page">
        <div className="fu-topbar">
          <div className="fu-topbar-left">
            <button className="fu-menu-btn" onClick={handleCancel}>☰</button>
            <h1 className="fu-title">New Market Segment</h1>
            <span className="fu-badge">Not Saved</span>
          </div>
          <div className="fu-topbar-right">
            <button className="fu-btn-save" onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        <div className="fu-body">
          {error && (
            <div className="fu-error">
              <strong>Error:</strong> {error}
            </div>
          )}

          <div className="fu-card">
            <div className="fu-section-title">Market Segment Information</div>

            <div className="fu-form-row">
              <div className="fu-field">
                <label className="fu-label req">Market Segment Name</label>
                <input
                  className={`fu-input ${error ? "err" : ""}`}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') handleSave();
                  }}
                  placeholder="Enter market segment name..."
                  autoFocus
                />
              </div>
            </div>

            <div className="fu-form-actions">
              <button className="fu-btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}