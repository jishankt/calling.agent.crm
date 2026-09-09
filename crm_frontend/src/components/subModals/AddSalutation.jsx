import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState } from "react";
import {
  Type,
  X,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Tag,
  Info
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function AddSalutation({ isOpen, onClose, onSuccess }) {
  const [salutation, setSalutation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!salutation.trim()) {
      setError("Salutation label required");
      return;
    }

    setLoading(true);
    setError("");

    let res;
    try {
      const token = localStorage.getItem("access_token");
      res = await fetch(`${API_BASE_URL}/salutations/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: salutation.trim(), is_active: true }),
      });
    } catch (networkError) {
      // fetch() itself threw — usually means the request never got a response,
      // but the server MAY have already processed it. Don't show a hard error.
      setError(
        "Network issue — the record may have been saved. Please refresh to check before retrying."
      );
      setLoading(false);
      return;
    }

    // At this point we have a real HTTP response
    if (!res.ok) {
      let detail = "Failed to create salutation";
      try {
        const errorData = await res.json();
        detail = errorData.detail || detail;
      } catch {
        // response Body wasn't JSON — use the status text
        detail = res.statusText || detail;
      }
      setError(detail);
      setLoading(false);
      return;
    }

    // Success
    if (onSuccess) onSuccess(salutation.trim());
    setLoading(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .salutation-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .salutation-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: salutationSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes salutationSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .salutation-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .salutation-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .salutation-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .salutation-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .salutation-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .salutation-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .salutation-close {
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

        .salutation-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body - Centered content */
        .salutation-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 32px;
          scroll-behavior: smooth;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .salutation-body::-webkit-scrollbar {
          width: 6px;
        }
        .salutation-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .salutation-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Container */
        .salutation-container {
          max-width: 700px;
          width: 100%;
          margin: 40px auto;
        }

        /* Cards */
        .salutation-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .salutation-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 22px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .salutation-card-number {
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

        .salutation-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .salutation-card-body {
          padding: 32px 28px;
        }

        /* Form elements */
        .salutation-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .salutation-label {
          font-size: 12px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .salutation-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .salutation-input {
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

        .salutation-input:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 4px rgba(14, 138, 102, 0.1);
        }

        .salutation-input::placeholder {
          color: #b5b3c8;
          font-size: 15px;
        }

        .salutation-hint {
          font-size: 12px;
          color: #9b98b8;
          margin-top: 6px;
        }

        /* Error banner */
        .salutation-error {
          background: #fdecea;
          border-left: 4px solid #e74c3c;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .salutation-error-icon {
          color: #e74c3c;
          flex-shrink: 0;
        }

        .salutation-error-text {
          font-size: 13px;
          color: #b02020;
          font-weight: 500;
        }

        /* Info card */
        .salutation-info-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
        }

        .salutation-info-body {
          padding: 24px 28px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: linear-gradient(135deg, #faf9fd 0%, #fff 100%);
        }

        .salutation-info-icon {
          color: #0e8a66;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .salutation-info-text {
          font-size: 14px;
          color: #6b6884;
          line-height: 1.6;
        }

        .salutation-info-text strong {
          color: #1c1b2e;
          font-weight: 600;
        }

        /* Footer */
        .salutation-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .salutation-btn {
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

        .salutation-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .salutation-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .salutation-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .salutation-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .salutation-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .salutation-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .salutation-header {
            padding: 0 20px;
          }
          .salutation-body {
            padding: 0 20px;
          }
          .salutation-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .salutation-btn {
            width: 100%;
            justify-content: center;
          }
          .salutation-container {
            margin: 20px auto;
          }
          .salutation-card-body {
            padding: 24px 20px;
          }
          .salutation-info-body {
            padding: 20px;
          }
        }
      `}</style>

      <div className="salutation-overlay" onClick={onClose}>
        <div className="salutation-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="salutation-header">
            <div className="salutation-header-left">
              <div className="salutation-header-icon">
                <Type size={18} />
              </div>
              <h2 className="salutation-title">
                Add Honorific Title
                <span className="salutation-subtitle">— Configure official salutations</span>
              </h2>
            </div>
            <button className="salutation-close" onClick={onClose}>—</button>
          </div>

          {/* body - Vertically centered */}
          <div className="salutation-body">
            <div className="salutation-container">
              {/* Error Banner */}
              {error && (
                <div className="salutation-error">
                  <div className="salutation-error-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="salutation-error-text">{error}</div>
                </div>
              )}

              {/* Card 1: Salutation Details */}
              <div className="salutation-card">
                <div className="salutation-card-header">
                  <div className="salutation-card-number">1</div>
                  <div className="salutation-card-title"> {getDoctypeAlias('Salutation')} Details </div>
                </div>
                <div className="salutation-card-body">
                  <div className="salutation-group">
                    <label className="salutation-label salutation-label-required">Salutation Label</label>
                    <input
                      type="text"
                      className="salutation-input"
                      value={salutation}
                      onChange={(e) => setSalutation(e.target.value)}
                      placeholder="e.g., Mr., Ms., Dr., Prof."
                      autoFocus
                    />
                    <div className="salutation-hint">Official honorific titles and professional forms of address</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Information */}
              <div className="salutation-info-card">
                <div className="salutation-info-body">
                  <div className="salutation-info-icon">
                    <Zap size={20} />
                  </div>
                  <div className="salutation-info-text">
                    <strong>Etiquette Tip</strong><br />
                    Proper salutations are critical for high-conversion outreach and maintaining corporate integrity. These titles will be available across all communication templates.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="salutation-footer">
            <button
              type="button"
              className="salutation-btn salutation-btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="salutation-btn salutation-btn-primary"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="salutation-spinner"></div>
                  Creating...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Create Salutation
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}


