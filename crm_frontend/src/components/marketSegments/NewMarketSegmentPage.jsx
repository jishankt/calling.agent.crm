import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Target, 
  X, 
  Save, 
  Layers, 
  Plus, 
  Info,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Zap
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function NewMarketSegmentPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      setError("Market segment designation is required");
      return;
    }
    
    setSaving(true);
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
        navigate(-1);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to establish market segment");
      }
    } catch (err) {
      setError("System connectivity interrupted");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="market-segment-registration-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .market-segment-registration-page {
          min-height: 100vh;
          background: #f8fafc;
          padding: 48px 40px;
          font-family: 'Inter', sans-serif;
          display: flex;
          align-items: flex-start;
          justify-content: center;
        }

        .form-container-max {
          width: 100%;
          max-width: 600px;
        }

        .header-dismiss-link {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #64748b;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          margin-bottom: 32px;
          transition: all 0.2s;
          width: fit-content;
        }

        .header-dismiss-link:hover {
          color: #e11d48;
          transform: translateX(-4px);
        }

        .premium-form-header {
          margin-bottom: 40px;
        }

        .premium-form-header h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1px;
        }

        .premium-form-header p {
          color: #64748b;
          font-size: 16px;
          margin-top: 8px;
          font-weight: 500;
        }

        .registration-glass-card {
          background: white;
          border-radius: 28px;
          border: 1px solid #e2e8f0;
          padding: 40px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
          transition: all 0.3s;
        }

        .registration-section-title {
          font-family: 'Outfit', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          gap: 12px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .input-form-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 32px;
        }

        .input-form-group label {
          font-size: 13px;
          font-weight: 700;
          color: #475569;
          letter-spacing: 0.02em;
        }

        .premium-form-input {
          height: 56px;
          padding: 0 20px;
          border-radius: 16px;
          border: 1.5px solid #e2e8f0;
          font-size: 15px;
          font-weight: 500;
          color: #1e293b;
          outline: none;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          background: #fcfcfd;
        }

        .premium-form-input:focus {
          border-color: #4361ee;
          background: white;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }

        .error-banner-p {
          background: #fff1f2;
          color: #e11d48;
          padding: 16px;
          border-radius: 16px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
          border: 1px solid #fecdd3;
        }

        .form-info-tip {
          display: flex;
          gap: 16px;
          padding: 20px;
          background: #f0f9ff;
          border-radius: 18px;
          border: 1px solid #e0f2fe;
          margin-bottom: 32px;
        }

        .tip-content h4 {
          margin: 0 0 4px 0;
          font-size: 14px;
          font-weight: 700;
          color: #0369a1;
        }

        .tip-content p {
          margin: 0;
          font-size: 13px;
          color: #0c4a6e;
          line-height: 1.5;
        }

        .form-footer-buttons {
          display: flex;
          gap: 16px;
        }

        .registration-btn-base {
          height: 56px;
          padding: 0 32px;
          border-radius: 18px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          flex: 1;
        }

        .registration-cancel-btn {
          background: white;
          border: 1.5px solid #e2e8f0;
          color: #64748b;
        }

        .registration-cancel-btn:hover {
          background: #f1f5f9;
          color: #1e293b;
          border-color: #cbd5e1;
        }

        .registration-save-btn {
          background: #4361ee;
          color: white;
          border: none;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .registration-save-btn:hover:not(:disabled) {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .registration-save-btn:disabled {
          background: #94a3b8;
          box-shadow: none;
          cursor: not-allowed;
        }

        .spinner-icon-small {
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin-reg 0.8s linear infinite;
        }

        @keyframes spin-reg { to { transform: rotate(360deg); } }
      `}</style>

      <div className="form-container-max">
        <div className="header-dismiss-link" onClick={() => navigate(-1)}>
          <X size={20} />
          <span>Discard & Close</span>
        </div>

        <div className="premium-form-header">
          <h1>Add Market Segment</h1>
          <p>Establish a target audience classification for sales intelligence</p>
        </div>

        <div className="registration-glass-card">
          <div className="registration-section-title">
            <Target size={20} color="#4361ee" />
            <span>Segment Specifications</span>
          </div>

          <form onSubmit={handleSave}>
            {error && (
              <div className="error-banner-p">
                <ShieldCheck size={20} />
                {error}
              </div>
            )}

            <div className="input-form-group">
              <label>Official Segment Name *</label>
              <input
                type="text"
                className="premium-form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. High-Yield Enterprise, SMB Growth"
                autoFocus
                required
              />
            </div>

            <div className="form-info-tip">
              <Zap size={24} color="#0ea5e9" style={{ flexShrink: 0 }} />
              <div className="tip-content">
                <h4>Strategic Insight</h4>
                <p>
                  Precise market segmentation allows for higher conversion rates by tailoring outreach strategies to specific audience needs.
                </p>
              </div>
            </div>

            <div className="form-footer-buttons">
              <button
                type="button"
                className="registration-btn-base registration-cancel-btn"
                onClick={() => navigate(-1)}
              >
                Discard
              </button>
              <button 
                type="submit" 
                className="registration-btn-base registration-save-btn" 
                disabled={saving}
              >
                {saving ? (
                  <>
                    <div className="spinner-icon-small"></div>
                    Establishing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={20} />
                    Confirm & Save
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}