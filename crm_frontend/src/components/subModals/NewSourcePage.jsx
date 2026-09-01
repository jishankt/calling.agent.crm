import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  Magnet,
  Zap,
  Target,
  ArrowLeft,
  Info
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function NewSourcePage({ isOpen = true, onClose, onSuccess }) {
  const navigate = useNavigate();
  const [sourceName, setSourceName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleClose = () => {
    if (onClose) {
      onClose(); 
    } else {
   
      if (window.history.state && window.history.state.idx > 0) {
        navigate(-1);
      } else {
        navigate("/"); 
      }
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!sourceName.trim()) {
      setError("Origin identification required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/sources`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          name: sourceName.trim(), 
          description: description.trim(),
          is_active: true 
        }),
      });

      if (res.ok) {
        if (onSuccess) onSuccess(sourceName.trim());
        handleClose();
      } else {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Source creation failed");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .source-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .source-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: sourceSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes sourceSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .source-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .source-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .source-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .source-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .source-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .source-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .source-close {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f5f4fb;
          border: 1px solid #e4e2f0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 20px;
          color: #7a788e;
          transition: all 0.15s;
        }

        .source-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body - Centered content */
        .source-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 32px;
          scroll-behavior: smooth;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .source-body::-webkit-scrollbar {
          width: 6px;
        }
        .source-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .source-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Container */
        .source-container {
          max-width: 700px;
          width: 100%;
          margin: 40px auto;
        }

        /* Cards */
        .source-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .source-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 22px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .source-card-number {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .source-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .source-card-body {
          padding: 32px 28px;
        }

        /* Form elements */
        .source-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .source-label {
          font-size: 12px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .source-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .source-input {
          height: 56px;
          padding: 0 18px;
          border: 1.5px solid #e4e2f0;
          border-radius: 12px;
          font-size: 16px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .source-textarea {
          height: auto;
          padding: 16px 18px;
          border: 1.5px solid #e4e2f0;
          border-radius: 12px;
          font-size: 16px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
          resize: vertical;
          min-height: 100px;
        }

        .source-input:focus,
        .source-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 4px rgba(14, 138, 102, 0.1);
        }

        .source-input::placeholder,
        .source-textarea::placeholder {
          color: #b5b3c8;
          font-size: 15px;
        }

        .source-hint {
          font-size: 12px;
          color: #9b98b8;
          margin-top: 6px;
        }

        /* Error banner */
        .source-error {
          background: #fdecea;
          border-left: 4px solid #e74c3c;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .source-error-icon {
          color: #e74c3c;
          flex-shrink: 0;
        }

        .source-error-text {
          font-size: 13px;
          color: #b02020;
          font-weight: 500;
        }

        /* Info card */
        .source-info-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
        }

        .source-info-body {
          padding: 24px 28px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: linear-gradient(135deg, #faf9fd 0%, #fff 100%);
        }

        .source-info-icon {
          color: #0e8a66;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .source-info-text {
          font-size: 14px;
          color: #6b6884;
          line-height: 1.6;
        }

        .source-info-text strong {
          color: #1c1b2e;
          font-weight: 600;
        }

        /* Footer */
        .source-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .source-btn {
          height: 48px;
          padding: 0 32px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .source-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .source-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .source-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .source-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .source-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .source-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .source-header {
            padding: 0 20px;
          }
          .source-body {
            padding: 0 20px;
          }
          .source-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .source-btn {
            width: 100%;
            justify-content: center;
          }
          .source-container {
            margin: 20px auto;
          }
          .source-card-body {
            padding: 24px 20px;
          }
          .source-info-body {
            padding: 20px;
          }
        }
      `}</style>

      <div className="source-overlay" onClick={handleClose}>
        <div className="source-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="source-header">
            <div className="source-header-left">
              <div className="source-header-icon">
                <Magnet size={18} />
              </div>
              <h2 className="source-title">
                Configure Acquisition Channel
                <span className="source-subtitle">— Define new lead origins</span>
              </h2>
            </div>
            <button className="source-close" onClick={handleClose}>—</button>
          </div>

          {/* body - Vertically centered */}
          <div className="source-body">
            <div className="source-container">
              {/* Error Banner */}
              {error && (
                <div className="source-error">
                  <div className="source-error-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="source-error-text">{error}</div>
                </div>
              )}

              {/* Card 1: Channel Identity */}
              <div className="source-card">
                <div className="source-card-header">
                  <div className="source-card-number">1</div>
                  <div className="source-card-title">Channel Identity</div>
                </div>
                <div className="source-card-body">
                  <div className="source-group" style={{ marginBottom: '24px' }}>
                    <label className="source-label source-label-required">Channel Name (Origin)</label>
                    <input
                      type="text"
                      className="source-input"
                      value={sourceName}
                      onChange={(e) => setSourceName(e.target.value)}
                      placeholder="e.g., Google Search, LinkedIn Ads, Direct Mail"
                      autoFocus
                    />
                    <div className="source-hint">Unique identifier for lead acquisition tracking</div>
                  </div>

                  <div className="source-group">
                    <label className="source-label">Internal Description (Optional)</label>
                    <textarea
                      className="source-textarea"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Briefly describe how this channel is managed and its purpose..."
                      rows={3}
                    />
                    <div className="source-hint">Add context for team members using this channel</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Information */}
              <div className="source-info-card">
                <div className="source-info-body">
                  <div className="source-info-icon">
                    <Target size={20} />
                  </div>
                  <div className="source-info-text">
                    <strong>Attribution Logic</strong><br />
                    Precise channel naming ensures that lead conversion rates and ROI can be tracked accurately across your entire pipeline. These origins will be available for lead source attribution.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="source-footer">
            <button 
              type="button" 
              className="source-btn source-btn-secondary" 
              onClick={handleClose}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="source-btn source-btn-primary" 
              onClick={handleSave} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="source-spinner"></div>
                  Creating...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Create Channel
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}



