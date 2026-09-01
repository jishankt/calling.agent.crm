import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Globe,
  Clock,
  Calendar,
  Hash,
  ChevronLeft,
  Save,
  Info,
  X
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function CountryCreateForm({ isOpen, onClose, onSuccess }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    country_name: "",
    date_format: "dd-mm-yyyy",
    time_format: "HH:mm:ss",
    time_zones: "",
    phone_code: "",
    code: ""
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.country_name) {
      alert("Country Name is required");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/countries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      // AFTER
      if (response.ok) {
        const saved = await response.json();
        if (onSuccess) onSuccess(saved.country_name || formData.country_name);
        else navigate('/countries');
        onClose();
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to create country");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred");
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

        .country-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .country-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: countrySlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes countrySlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .country-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .country-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .country-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .country-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .country-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .country-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .country-close {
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

        .country-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body - Full width */
        .country-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .country-body::-webkit-scrollbar {
          width: 6px;
        }
        .country-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .country-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Cards - Full width */
        .country-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
          width: 100%;
        }

        .country-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .country-card-number {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .country-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .country-card-body {
          padding: 24px;
        }

        /* Form elements - Full width grid */
        .country-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        .country-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .country-group-full {
          grid-column: span 3;
        }

        .country-group-half {
          grid-column: span 2;
        }

        .country-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .country-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .country-input,
        .country-select,
        .country-textarea {
          height: 44px;
          padding: 0 14px;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .country-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 120px;
        }

        .country-input:focus,
        .country-select:focus,
        .country-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .country-input::placeholder,
        .country-textarea::placeholder {
          color: #b5b3c8;
        }

        .country-hint {
          font-size: 11px;
          color: #9b98b8;
          margin-top: 4px;
        }

        /* Info card */
        .country-info-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
          width: 100%;
        }

        .country-info-body {
          padding: 20px 24px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          background: #faf9fd;
        }

        .country-info-icon {
          color: #0e8a66;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .country-info-text {
          font-size: 13px;
          color: #6b6884;
          line-height: 1.5;
        }

        /* Footer */
        .country-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .country-btn {
          height: 44px;
          padding: 0 28px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .country-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .country-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .country-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .country-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .country-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .country-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .country-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
          }
          .country-group-full {
            grid-column: span 2;
          }
          .country-group-half {
            grid-column: span 2;
          }
        }

        @media (max-width: 768px) {
          .country-header {
            padding: 0 20px;
          }
          .country-body {
            padding: 20px;
          }
          .country-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .country-btn {
            width: 100%;
            justify-content: center;
          }
          .country-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .country-group-full,
          .country-group-half {
            grid-column: span 1;
          }
        }
      `}</style>

      <div className="country-overlay" onClick={onClose}>
        <div className="country-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="country-header">
            <div className="country-header-left">
              <div className="country-header-icon">
                <Globe size={18} />
              </div>
              <h2 className="country-title">
                New Country
                <span className="country-subtitle">— Establish international regional standards</span>
              </h2>
            </div>
            <button className="country-close" onClick={onClose}>—</button>
          </div>

          {/* body - Full width content */}
          <div className="country-body">
            {/* Card 1: Identity & Region */}
            <div className="country-card">
              <div className="country-card-header">
                <div className="country-card-number">1</div>
                <div className="country-card-title">Identity & Region</div>
              </div>
              <div className="country-card-body">
                <div className="country-grid">
                  <div className="country-group country-group-full">
                    <label className="country-label country-label-required">Country Name</label>
                    <input
                      type="text"
                      className="country-input"
                      value={formData.country_name}
                      onChange={e => handleChange("country_name", e.target.value)}
                      placeholder="e.g., United States"
                    />
                  </div>
                  <div className="country-group">
                    <label className="country-label">ISO Code</label>
                    <input
                      type="text"
                      className="country-input"
                      value={formData.code}
                      onChange={e => handleChange("code", e.target.value.toLowerCase())}
                      placeholder="e.g., us"
                    />
                    <div className="country-hint">Two-letter country code</div>
                  </div>
                  <div className="country-group">
                    <label className="country-label">Phone Code</label>
                    <input
                      type="text"
                      className="country-input"
                      value={formData.phone_code}
                      onChange={e => handleChange("phone_code", e.target.value)}
                      placeholder="e.g., +1"
                    />
                    <div className="country-hint">International dialing code</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Localization Settings */}
            <div className="country-card">
              <div className="country-card-header">
                <div className="country-card-number">2</div>
                <div className="country-card-title">Localization Settings</div>
              </div>
              <div className="country-card-body">
                <div className="country-grid">
                  <div className="country-group">
                    <label className="country-label">Date Format</label>
                    <input
                      type="text"
                      className="country-input"
                      value={formData.date_format}
                      onChange={e => handleChange("date_format", e.target.value)}
                      placeholder="dd-mm-yyyy"
                    />
                    <div className="country-hint">e.g., dd-mm-yyyy, mm/dd/yyyy</div>
                  </div>
                  <div className="country-group">
                    <label className="country-label">Time Format</label>
                    <input
                      type="text"
                      className="country-input"
                      value={formData.time_format}
                      onChange={e => handleChange("time_format", e.target.value)}
                      placeholder="HH:mm:ss"
                    />
                    <div className="country-hint">e.g., HH:mm:ss, hh:mm:ss AM/PM</div>
                  </div>
                  <div className="country-group country-group-full">
                    <label className="country-label">Time Zones</label>
                    <textarea
                      rows="4"
                      className="country-textarea"
                      value={formData.time_zones}
                      onChange={e => handleChange("time_zones", e.target.value)}
                      placeholder="America/New_York&#10;America/Los_Angeles&#10;America/Chicago"
                    />
                    <div className="country-hint">Add multiple time zones separated by new lines</div>
                  </div>
                </div>
              </div>
            </div>


          </div>

          {/* Footer */}
          <div className="country-footer">
            <button
              type="button"
              className="country-btn country-btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="country-btn country-btn-primary"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="country-spinner"></div>
                  Creating...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Create Country
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}



