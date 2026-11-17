import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';

const TrialBlocker = ({ children }) => {
  const [isExpired, setIsExpired] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [requestedDays, setRequestedDays] = useState(7);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [isFuture, setIsFuture] = useState(false);
  const [futureStartDate, setFutureStartDate] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        // If user is whitelisted for unlimited trial or super_admin, never expire
        if (decoded.is_unlimited_trial || decoded.role === 'super_admin' || decoded.role === 'superadmin') {
          setIsExpired(false);
          setIsFuture(false);
          return;
        }

        if (decoded.trial_ends_at) {
          const trialEndsAt = new Date(decoded.trial_ends_at);
          const today = new Date();
          const diffTime = trialEndsAt - today;
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          // If the user's trial is active and has days left, grant access immediately!
          // Only show 'Trial Starting Soon' if they are expired AND a future start date was explicitly approved.
          if (diffDays > 0) {
            setIsFuture(false);
            setIsExpired(false);
            return;
          }

          if (decoded.trial_starts_at) {
            const trialStartsAt = new Date(decoded.trial_starts_at);
            trialStartsAt.setHours(0, 0, 0, 0);
            const todayDate = new Date();
            todayDate.setHours(0, 0, 0, 0);
            if (todayDate < trialStartsAt) {
              setIsFuture(true);
              setFutureStartDate(trialStartsAt.toLocaleDateString());
              return;
            }
          }

          if (diffDays <= 0) {
            setIsExpired(true);
            const email = decoded.email || decoded.sub;
            setUserEmail(email);

            // Check if there is already a pending request
            if (email) {
              fetch(`${API_BASE_URL}/trial-extension-status?email=${encodeURIComponent(email)}`)
                .then(res => res.json())
                .then(data => {
                  if (data.status === 'pending') {
                    setIsPending(true);
                  }
                })
                .catch(err => console.error("Error checking pending status", err));
            }
          }
        }
      } catch (err) {
        console.error("Error checking trial status:", err);
      }
    }
  }, []);

  useEffect(() => {
    let interval;
    if (isPending && userEmail) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/trial-extension-status?email=${encodeURIComponent(userEmail)}`);
          const data = await res.json();
          if (data.status === 'none') {
            clearInterval(interval);
            // It has been approved (or rejected, but typically means handled). Get fresh token.
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const refreshRes = await fetch(`${API_BASE_URL}/refresh-trial-token`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (refreshRes.ok) {
              const refreshData = await refreshRes.json();
              if (refreshData.access_token) {
                localStorage.setItem("token", refreshData.access_token);
                localStorage.setItem("access_token", refreshData.access_token);
                window.location.href = "/dashboard";
              }
            } else {
              // If token refresh fails, just force reload and let standard check happen
              window.location.reload();
            }
          }
        } catch (err) {
          console.error("Polling error", err);
        }
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPending, userEmail]);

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

          .btn-extension {
            background: #e0e7ff;
            color: #4338ca;
            border: 1px solid #c7d2fe;
          }

          .btn-extension:hover {
            background: #c7d2fe;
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

            <div style={{ marginBottom: "24px", textAlign: "left" }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#475569", marginBottom: "6px" }}>
                Request Extension (Days)
              </label>
              <input
                type="number"
                value={requestedDays}
                onChange={(e) => setRequestedDays(e.target.value)}
                min="1"
                max="30"
                disabled={isPending || isSubmitting}
                style={{
                  width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1",
                  fontSize: "14px", outline: "none", boxSizing: "border-box",
                  background: (isPending || isSubmitting) ? "#f8fafc" : "#ffffff",
                  color: (isPending || isSubmitting) ? "#94a3b8" : "#1e293b"
                }}
              />
            </div>

            <div className="trial-btn-group">
              <button
                className="trial-btn btn-logout"
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.removeItem("access_token");
                  window.location.href = "/login";
                }}>
                Go to Login Page
              </button>

              <button
                className="trial-btn btn-extension"
                disabled={isSubmitting || isPending}
                style={{
                  background: isPending ? "#f59e0b" : "",
                  color: isPending ? "white" : "",
                  cursor: isPending ? "not-allowed" : "pointer",
                }}
                onClick={async () => {
                  if (!userEmail) {
                    alert("User email not found in session. Please log in again.");
                    return;
                  }
                  setIsSubmitting(true);
                  try {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 10000);

                    const response = await fetch(`${API_BASE_URL}/request-trial-extension`, {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json"
                      },
                      body: JSON.stringify({ email: userEmail, requested_days: parseInt(requestedDays) || 7 }),
                      signal: controller.signal
                    });
                    clearTimeout(timeoutId);

                    if (response.ok) {
                      setIsPending(true);
                    } else {
                      const data = await response.json().catch(() => ({}));
                      if (data.detail && data.detail.toLowerCase().includes("pending")) {
                        setIsPending(true);
                      } else {
                        alert(data.detail || "Failed to send request. Please try again later.");
                      }
                    }
                  } catch (err) {
                    console.error("Trial request error:", err);
                    alert(err.name === 'AbortError' ? "Request timed out. Please check your backend connection." : "An error occurred. Please try again.");
                  } finally {
                    setIsSubmitting(false);
                  }
                }}>
                {isSubmitting ? "Sending..." : isPending ? "Waiting for Approval" : "Request Extension"}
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

  if (isFuture) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          .trial-blocker-bg {
            position: fixed; top: 0; left: 0; right: 0; bottom: 0;
            background: #f8f9fc; z-index: 99999; display: flex; justify-content: center; align-items: center; font-family: 'Inter', sans-serif;
          }
          .trial-blocker-card {
            background: white; border-radius: 16px; padding: 48px; width: 100%; max-width: 520px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.08); text-align: center; border: 1px solid #e2e8f0;
          }
          .tb-icon-wrapper {
            width: 80px; height: 80px; background: #eff6ff; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px;
          }
          .tb-title { font-size: 24px; font-weight: 700; color: #1e293b; margin-bottom: 12px; }
          .tb-text { font-size: 15px; color: #64748b; line-height: 1.6; margin-bottom: 32px; }
        `}</style>
        <div className="trial-blocker-bg">
          <div className="trial-blocker-card">
            <div className="tb-icon-wrapper">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </div>
            <h2 className="tb-title">Trial Starting Soon</h2>
            <p className="tb-text">
              Your trial extension has been approved and is scheduled to begin on <strong>{futureStartDate}</strong>.
              <br /><br />
              Please check back on that date to continue using KyleCRM.
            </p>
            <button
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("access_token");
                window.location.href = "/login";
              }}
              style={{
                width: '100%', padding: '14px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </>
    );
  }

  return children;
};

export default TrialBlocker;
