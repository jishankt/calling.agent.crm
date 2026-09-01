import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  X,
  Save,
  Briefcase,
  Plus,
  Info,
  CheckCircle2,
  AlertCircle,
  Layout,
  Globe
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function IndustryModal({ isOpen, onClose, onSuccess }) {
  const navigate = useNavigate();
  const [industryName, setIndustryName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!industryName.trim()) return alert("Please enter Industry Name");

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/industries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ industry_name: industryName }),
      });

      if (response.ok) {
        const data = await response.json();
        
        sessionStorage.setItem('newlyCreatedIndustry', data.industry_name || industryName);
        
        if (onSuccess) {
          onSuccess(data.industry_name || industryName);
        }
        
        if (onClose) {
          onClose();
        } else {
          navigate(-1);
        }
      } else {
        alert("Failed to save industry");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred");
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

        .industry-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .industry-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: industrySlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes industrySlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .industry-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .industry-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .industry-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .industry-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .industry-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .industry-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .industry-close {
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

        .industry-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body - Centered content */
        .industry-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 32px;
          scroll-behavior: smooth;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .industry-body::-webkit-scrollbar {
          width: 6px;
        }
        .industry-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .industry-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Container - Wider and centered */
        .industry-container {
          max-width: 700px;
          width: 100%;
          margin: 40px auto;
        }

        /* Cards - Larger spacing */
        .industry-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .industry-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 22px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .industry-card-number {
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

        .industry-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .industry-card-body {
          padding: 32px 28px;
        }

        /* Form elements - Larger inputs */
        .industry-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .industry-label {
          font-size: 12px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .industry-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .industry-input {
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

        .industry-input:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 4px rgba(14, 138, 102, 0.1);
        }

        .industry-input::placeholder {
          color: #b5b3c8;
          font-size: 15px;
        }

        .industry-hint {
          font-size: 12px;
          color: #9b98b8;
          margin-top: 6px;
        }

        /* Info card - Larger */
        .industry-info-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 28px;
        }

        .industry-info-body {
          padding: 24px 28px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: linear-gradient(135deg, #faf9fd 0%, #fff 100%);
        }

        .industry-info-icon {
          color: #0e8a66;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .industry-info-text {
          font-size: 14px;
          color: #6b6884;
          line-height: 1.6;
        }

        .industry-info-text strong {
          color: #1c1b2e;
          font-weight: 600;
        }

        /* Footer */
        .industry-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .industry-btn {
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

        .industry-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .industry-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .industry-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .industry-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .industry-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .industry-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .industry-header {
            padding: 0 20px;
          }
          .industry-body {
            padding: 0 20px;
          }
          .industry-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .industry-btn {
            width: 100%;
            justify-content: center;
          }
          .industry-container {
            margin: 20px auto;
          }
          .industry-card-body {
            padding: 24px 20px;
          }
          .industry-info-body {
            padding: 20px;
          }
        }
      `}</style>

      <div className="industry-overlay" onClick={onClose}>
        <div className="industry-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="industry-header">
            <div className="industry-header-left">
              <div className="industry-header-icon">
                <Building2 size={18} />
              </div>
              <h2 className="industry-title">
                Add Industry Vertical
                <span className="industry-subtitle">— Register new business category</span>
              </h2>
            </div>
            <button className="industry-close" onClick={onClose}>—</button>
          </div>

          {/* body - Vertically centered */}
          <div className="industry-body">
            <div className="industry-container">
              {/* Card 1: Vertical Specifications */}
              <div className="industry-card">
                <div className="industry-card-header">
                  <div className="industry-card-number">1</div>
                  <div className="industry-card-title">Vertical Specifications</div>
                </div>
                <div className="industry-card-body">
                  <div className="industry-group">
                    <label className="industry-label industry-label-required">Official Industry Name</label>
                    <input
                      type="text"
                      className="industry-input"
                      value={industryName}
                      onChange={(e) => setIndustryName(e.target.value)}
                      placeholder="e.g., Artificial Intelligence, Renewable Energy"
                      autoFocus
                    />
                    <div className="industry-hint">Use clear, high-level categories for accurate market segmentation</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Information */}
              <div className="industry-info-card">
                <div className="industry-info-body">
                  <div className="industry-info-icon">
                    <Info size={20} />
                  </div>
                  <div className="industry-info-text">
                    <strong>Classification Tip</strong><br />
                    Industries help you categorize leads and companies by business vertical, enabling better market segmentation and reporting throughout your pipeline. Choose descriptive names that clearly represent the business sector.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="industry-footer">
            <button
              type="button"
              className="industry-btn industry-btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="industry-btn industry-btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="industry-spinner"></div>
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Create Industry
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}


