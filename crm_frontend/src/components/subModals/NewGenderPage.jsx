import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState } from "react";
import {
  Users,
  X,
  CheckCircle2,
  ShieldCheck,
  Zap,
  UserCircle2,
  Info
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function NewGenderPage({ isOpen, onClose, onSuccess }) {
  const [gender, setGender] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!gender.trim()) {
      setError("Identity specification required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/genders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: gender.trim(), is_active: true }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Database synchronization failed");
      }

      if (onSuccess) onSuccess(gender.trim());
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .gender-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .gender-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: genderSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes genderSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .gender-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .gender-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .gender-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .gender-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .gender-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .gender-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .gender-close {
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

        .gender-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body - Centered content */
        .gender-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 32px;
          scroll-behavior: smooth;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .gender-body::-webkit-scrollbar {
          width: 6px;
        }
        .gender-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .gender-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Container */
        .gender-container {
          max-width: 700px;
          width: 100%;
          margin: 40px auto;
        }

        /* Cards */
        .gender-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .gender-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 22px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .gender-card-number {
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

        .gender-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .gender-card-body {
          padding: 32px 28px;
        }

        /* Form elements */
        .gender-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .gender-label {
          font-size: 12px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .gender-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .gender-input {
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

        .gender-input:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 4px rgba(14, 138, 102, 0.1);
        }

        .gender-input::placeholder {
          color: #b5b3c8;
          font-size: 15px;
        }

        .gender-hint {
          font-size: 12px;
          color: #9b98b8;
          margin-top: 6px;
        }

        /* Error banner */
        .gender-error {
          background: #fdecea;
          border-left: 4px solid #e74c3c;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .gender-error-icon {
          color: #e74c3c;
          flex-shrink: 0;
        }

        .gender-error-text {
          font-size: 13px;
          color: #b02020;
          font-weight: 500;
        }

        /* Info card */
        .gender-info-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
        }

        .gender-info-body {
          padding: 24px 28px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: linear-gradient(135deg, #faf9fd 0%, #fff 100%);
        }

        .gender-info-icon {
          color: #0e8a66;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .gender-info-text {
          font-size: 14px;
          color: #6b6884;
          line-height: 1.6;
        }

        .gender-info-text strong {
          color: #1c1b2e;
          font-weight: 600;
        }

        /* Footer */
        .gender-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .gender-btn {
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

        .gender-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .gender-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .gender-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .gender-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .gender-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .gender-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .gender-header {
            padding: 0 20px;
          }
          .gender-body {
            padding: 0 20px;
          }
          .gender-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .gender-btn {
            width: 100%;
            justify-content: center;
          }
          .gender-container {
            margin: 20px auto;
          }
          .gender-card-body {
            padding: 24px 20px;
          }
          .gender-info-body {
            padding: 20px;
          }
        }
      `}</style>

      <div className="gender-overlay" onClick={onClose}>
        <div className="gender-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="gender-header">
            <div className="gender-header-left">
              <div className="gender-header-icon">
                <Users size={18} />
              </div>
              <h2 className="gender-title">
                Add Identity Classification
                <span className="gender-subtitle">— Define gender attributes</span>
              </h2>
            </div>
            <button className="gender-close" onClick={onClose}>—</button>
          </div>

          {/* body - Vertically centered */}
          <div className="gender-body">
            <div className="gender-container">
              {/* Error Banner */}
              {error && (
                <div className="gender-error">
                  <div className="gender-error-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="gender-error-text">{error}</div>
                </div>
              )}

              {/* Card 1: Identity Details */}
              <div className="gender-card">
                <div className="gender-card-header">
                  <div className="gender-card-number">1</div>
                  <div className="gender-card-title"> {getDoctypeAlias('Identity')} Details </div>
                </div>
                <div className="gender-card-body">
                  <div className="gender-group">
                    <label className="gender-label gender-label-required">Classification Label</label>
                    <input
                      type="text"
                      className="gender-input"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      placeholder="e.g., Male, Female, Non-binary"
                      autoFocus
                    />
                    <div className="gender-hint">Define gender attributes for inclusive demographic management</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Information */}
              <div className="gender-info-card">
                <div className="gender-info-body">
                  <div className="gender-info-icon">
                    <Zap size={20} />
                  </div>
                  <div className="gender-info-text">
                    <strong>Data Governance</strong><br />
                    Consistent classification labels improve demographic reporting and targeted campaign performance. These attributes will be available across all contact and lead profiles.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="gender-footer">
            <button
              type="button"
              className="gender-btn gender-btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="gender-btn gender-btn-primary"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="gender-spinner"></div>
                  Creating...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Create Identity
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}


