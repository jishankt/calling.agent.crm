import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const TrialBlocker = ({ children }) => {
  const [isExpired, setIsExpired] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        if (decoded.trial_ends_at) {
          const trialEndsAt = new Date(decoded.trial_ends_at);
          const today = new Date();
          const diffTime = trialEndsAt - today;
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays <= 0) {
            setIsExpired(true);
          }
        }
      } catch (err) {
        console.error("Error checking trial status:", err);
      }
    }
  }, []);

  if (isExpired) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          
          .trial-blocker-bg {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: #f8f9fc;
            z-index: 99999;
            display: flex;
            justify-content: center;
            align-items: center;
            font-family: 'Inter', sans-serif;
            padding: 20px;
          }

          .trial-card {
            background: #ffffff;
            padding: 48px 40px;
            border-radius: 16px;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
            text-align: center;
            max-width: 500px;
            width: 100%;
            border: 1px solid #e2e8f0;
            animation: trialFadeIn 0.3s ease-out;
          }

          .trial-icon-wrapper {
            width: 72px;
            height: 72px;
            background: #fef2f2;
            border-radius: 50%;
            display: flex;
            justify-content: center;
            align-items: center;
            margin: 0 auto 24px;
            color: #ef4444;
          }

          .trial-title {
            font-size: 22px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 12px;
            letter-spacing: -0.01em;
          }

          .trial-desc {
            color: #64748b;
            font-size: 14px;
            line-height: 1.6;
            margin-bottom: 32px;
          }

          .trial-btn-group {
            display: flex;
            gap: 12px;
            justify-content: center;
          }

          .trial-btn {
            padding: 10px 20px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            border: none;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            font-family: 'Inter', sans-serif;
          }

          .btn-logout {
            background: #f1f5f9;
            color: #475569;
            border: 1px solid #e2e8f0;
          }

          .btn-logout:hover {
            background: #e2e8f0;
          }

          .btn-upgrade {
            background: #099268;
            color: white;
          }

          .btn-upgrade:hover {
            background: #087f5b;
          }

          @keyframes trialFadeIn {
            0% { opacity: 0; transform: translateY(10px); }
            100% { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        <div className="trial-blocker-bg">
          <div className="trial-card">
            <div className="trial-icon-wrapper">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
            
            <h2 className="trial-title">
              Free Trial Expired
            </h2>
            
            <p className="trial-desc">
              Your 14-day free trial of the CRM has come to an end. 
              To continue accessing your dashboard and data, please upgrade your plan.
            </p>
            
            <div className="trial-btn-group">
              <button 
                className="trial-btn btn-logout"
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.removeItem("access_token");
                  window.location.href = "/login";
                }}>
                Log Out
              </button>
              
              <button 
                className="trial-btn btn-upgrade"
                onClick={() => {
                   alert("Billing page coming soon!");
                }}>
                Upgrade Now
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return children;
};

export default TrialBlocker;
