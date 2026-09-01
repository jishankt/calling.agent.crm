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

export default function NewMarketSegmentPage({ isOpen, onClose, onSuccess }) {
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
      const response = await fetch(`${API_BASE_URL}/market-segments`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ name: name.trim(), is_active: true }),
      });
      
      if (response.ok) {
        const data = await response.json();
        
        sessionStorage.setItem('newlyCreatedMarketSegment', data.name || name.trim());
        
        if (onSuccess) {
          onSuccess(data);
        }
        
        if (onClose) {
          onClose();
        } else {
          navigate(-1);
        }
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

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .segment-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .segment-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: segmentSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes segmentSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .segment-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .segment-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .segment-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .segment-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .segment-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .segment-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .segment-close {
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

        .segment-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body - Centered content */
        .segment-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 32px;
          scroll-behavior: smooth;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .segment-body::-webkit-scrollbar {
          width: 6px;
        }
        .segment-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .segment-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Container */
        .segment-container {
          max-width: 700px;
          width: 100%;
          margin: 40px auto;
        }

        /* Cards */
        .segment-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .segment-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 22px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .segment-card-number {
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

        .segment-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .segment-card-body {
          padding: 32px 28px;
        }

        /* Form elements */
        .segment-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .segment-label {
          font-size: 12px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .segment-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .segment-input {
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

        .segment-input:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 4px rgba(14, 138, 102, 0.1);
        }

        .segment-input::placeholder {
          color: #b5b3c8;
          font-size: 15px;
        }

        .segment-hint {
          font-size: 12px;
          color: #9b98b8;
          margin-top: 6px;
        }

        /* Error banner */
        .segment-error {
          background: #fdecea;
          border-left: 4px solid #e74c3c;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .segment-error-icon {
          color: #e74c3c;
          flex-shrink: 0;
        }

        .segment-error-text {
          font-size: 13px;
          color: #b02020;
          font-weight: 500;
        }

        /* Info card */
        .segment-info-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
        }

        .segment-info-body {
          padding: 24px 28px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: linear-gradient(135deg, #faf9fd 0%, #fff 100%);
        }

        .segment-info-icon {
          color: #0e8a66;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .segment-info-text {
          font-size: 14px;
          color: #6b6884;
          line-height: 1.6;
        }

        .segment-info-text strong {
          color: #1c1b2e;
          font-weight: 600;
        }

        /* Footer */
        .segment-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .segment-btn {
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

        .segment-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .segment-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .segment-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .segment-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .segment-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .segment-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .segment-header {
            padding: 0 20px;
          }
          .segment-body {
            padding: 0 20px;
          }
          .segment-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .segment-btn {
            width: 100%;
            justify-content: center;
          }
          .segment-container {
            margin: 20px auto;
          }
          .segment-card-body {
            padding: 24px 20px;
          }
          .segment-info-body {
            padding: 20px;
          }
        }
      `}</style>

      <div className="segment-overlay" onClick={onClose}>
        <div className="segment-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="segment-header">
            <div className="segment-header-left">
              <div className="segment-header-icon">
                <Target size={18} />
              </div>
              <h2 className="segment-title">
                Add Market Segment
                <span className="segment-subtitle">— Establish target audience classification</span>
              </h2>
            </div>
            <button className="segment-close" onClick={onClose}>—</button>
          </div>

          {/* body - Vertically centered */}
          <div className="segment-body">
            <div className="segment-container">
              {/* Error Banner */}
              {error && (
                <div className="segment-error">
                  <div className="segment-error-icon">
                    <AlertCircle size={18} />
                  </div>
                  <div className="segment-error-text">{error}</div>
                </div>
              )}

              {/* Card 1: Segment Specifications */}
              <div className="segment-card">
                <div className="segment-card-header">
                  <div className="segment-card-number">1</div>
                  <div className="segment-card-title">Segment Specifications</div>
                </div>
                <div className="segment-card-body">
                  <div className="segment-group">
                    <label className="segment-label segment-label-required">Official Segment Name</label>
                    <input
                      type="text"
                      className="segment-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., High-Yield Enterprise, SMB Growth"
                      autoFocus
                    />
                    <div className="segment-hint">Use clear, descriptive names for accurate audience targeting</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Information */}
              <div className="segment-info-card">
                <div className="segment-info-body">
                  <div className="segment-info-icon">
                    <Zap size={20} />
                  </div>
                  <div className="segment-info-text">
                    <strong>Strategic Insight</strong><br />
                    Precise market segmentation allows for higher conversion rates by tailoring outreach strategies to specific audience needs. Segments help categorize leads and opportunities for better targeting.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="segment-footer">
            <button 
              type="button" 
              className="segment-btn segment-btn-secondary" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="segment-btn segment-btn-primary" 
              onClick={handleSave} 
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="segment-spinner"></div>
                  Establishing...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Create Segment
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}


