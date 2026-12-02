import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { API_BASE_URL } from "../../config";
import OctopusEyeTracker from "../common/OctopusEyeTracker";
import octopusWordmark from "../../assets/octopus_suites_wordmark.png";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600&family=DM+Sans:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .login-root {
    min-height: 100vh;
    display: flex;
    font-family: 'DM Sans', sans-serif;
    background: #0d0d14;
    color: #e8e6f0;
  }

  .login-left {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 60px 48px;
    background: linear-gradient(135deg, #0d0d14 0%, #111127 100%);
    position: relative;
    overflow: hidden;
  }

  .login-left::before {
    content: '';
    position: absolute;
    width: 500px;
    height: 500px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(99,85,220,0.15) 0%, transparent 70%);
    top: -100px;
    left: -100px;
    pointer-events: none;
  }

  .login-left::after {
    content: '';
    position: absolute;
    width: 400px;
    height: 400px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(32,201,151,0.08) 0%, transparent 70%);
    bottom: -80px;
    right: -80px;
    pointer-events: none;
  }

  .brand-area {
    margin-bottom: 56px;
    text-align: center;
    position: relative;
    z-index: 1;
  }

  .brand-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    justify-content: center;
    margin-bottom: 12px;
  }

  .logo-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: linear-gradient(135deg, #6355dc, #4f3fc0);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    font-weight: 600;
    color: #fff;
    font-family: 'Sora', sans-serif;
    letter-spacing: -1px;
    flex-shrink: 0;
  }

  .brand-name {
    font-family: 'Sora', sans-serif;
    font-size: 22px;
    font-weight: 600;
    color: #fff;
    letter-spacing: -0.5px;
  }

  .brand-wordmark-img {
    height: 36px;
    width: auto;
    max-width: 220px;
    object-fit: contain;
    display: block;
    filter: brightness(0) invert(1);
    user-select: none;
    pointer-events: none;
  }

  .brand-tagline {
    font-size: 13px;
    color: #7a788e;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    font-weight: 400;
  }

  .features-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 20px;
    position: relative;
    z-index: 1;
    max-width: 340px;
    width: 100%;
  }

  .feature-item {
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .feature-dot {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: rgba(99,85,220,0.15);
    border: 1px solid rgba(99,85,220,0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }

  .feature-dot svg {
    width: 14px;
    height: 14px;
    stroke: #9b8eef;
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .feature-text h4 {
    font-size: 14px;
    font-weight: 500;
    color: #ccc9e0;
    margin-bottom: 2px;
    font-family: 'Sora', sans-serif;
  }

  .feature-text p {
    font-size: 12.5px;
    color: #5e5c72;
    line-height: 1.5;
  }

  .login-right {
    width: 480px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 60px 48px;
    background: #f5f4f9;
  }

  .form-header {
    margin-bottom: 36px;
  }

  .form-header h2 {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 600;
    color: #1a1830;
    margin-bottom: 6px;
    letter-spacing: -0.5px;
  }

  .form-header p {
    font-size: 14px;
    color: #7a788e;
  }

  .form-group {
    margin-bottom: 20px;
  }

  .form-label {
    display: block;
    font-size: 12.5px;
    font-weight: 500;
    color: #3e3c52;
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .input-wrapper {
    position: relative;
  }

  .input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    width: 16px;
    height: 16px;
    stroke: #a09db8;
    fill: none;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    pointer-events: none;
  }

  .form-input {
    width: 100%;
    height: 46px;
    border: 1.5px solid #dddae8;
    border-radius: 10px;
    background: #fff;
    font-family: 'DM Sans', sans-serif;
    font-size: 14.5px;
    color: #1a1830;
    padding: 0 44px 0 42px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .form-input::placeholder { color: #b5b3c8; }

  .form-input:focus {
    border-color: #6355dc;
    box-shadow: 0 0 0 3px rgba(99,85,220,0.12);
  }

  .password-toggle {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    color: #a09db8;
    display: flex;
    align-items: center;
  }

  .password-toggle svg {
    width: 16px;
    height: 16px;
    stroke: currentColor;
    fill: none;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .form-footer-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 28px;
  }

  .remember-me {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    font-size: 13.5px;
    color: #5e5c72;
    user-select: none;
  }

  .remember-me input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: #6355dc;
    cursor: pointer;
  }

  .forgot-link {
    font-size: 13.5px;
    color: #6355dc;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.15s;
  }

  .forgot-link:hover { color: #4f3fc0; }

  .btn-login {
    width: 100%;
    height: 48px;
    border: none;
    border-radius: 10px;
    background: linear-gradient(135deg, #6355dc, #4f3fc0);
    color: #fff;
    font-family: 'Sora', sans-serif;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    letter-spacing: 0.2px;
    transition: opacity 0.2s, transform 0.1s;
    position: relative;
    overflow: hidden;
  }

  .btn-login:hover { opacity: 0.92; }
  .btn-login:active { transform: scale(0.99); }

  .btn-login:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  .divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 24px 0;
  }

  .divider-line {
    flex: 1;
    height: 1px;
    background: #dddae8;
  }

  .divider-text {
    font-size: 12px;
    color: #a09db8;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .btn-sso {
    width: 100%;
    height: 46px;
    border: 1.5px solid #dddae8;
    border-radius: 10px;
    background: #fff;
    color: #3e3c52;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition: border-color 0.2s, background 0.2s;
  }

  .btn-sso:hover {
    border-color: #b5b3c8;
    background: #faf9fd;
  }

  .signup-row {
    margin-top: 28px;
    text-align: center;
    font-size: 13.5px;
    color: #7a788e;
  }

  .signup-row a {
    color: #6355dc;
    font-weight: 500;
    text-decoration: none;
  }

  .signup-row a:hover { text-decoration: underline; }

  .error-msg {
    margin-top: 8px;
    font-size: 12.5px;
    color: #c0392b;
  }

  .success-banner {
    padding: 12px 16px;
    background: #eaf7f0;
    border: 1px solid #a8e6c5;
    border-radius: 10px;
    color: #1a6b42;
    font-size: 13.5px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  @media (max-width: 768px) {
    .login-left { display: none; }
    .login-right { width: 100%; padding: 40px 28px; }
  }
`;

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate()

  const googleLogin = useGoogleLogin({
    flow: "auth-code",
    scope: "https://www.googleapis.com/auth/calendar.events",
    // select_account: true,
    onSuccess: async (codeResponse) => {
      setLoading(true);
      setError("");
      try {
        const authRes = await axios.post(`${API_BASE_URL}/auth/google`, { code: codeResponse.code });
        const data = authRes.data;

        if (data.status === "success") {
          localStorage.setItem("token", data.access_token);
          localStorage.setItem("access_token", data.access_token);
          localStorage.setItem("user_email", data.email);
          localStorage.setItem("login_provider", "google");
          window.dispatchEvent(new Event("auth-changed"));

          setSuccess(true);
          try {
            const decoded = JSON.parse(atob(data.access_token.split('.')[1]));
            navigate("/dashboard", { state: { showPasswordPrompt: !decoded.has_password } });
          } catch (err) {
            console.error("Token decoding error:", err);
            navigate("/dashboard");
          }
        } else if (data.status === "onboarding") {
          navigate("/onboarding", { state: { email: data.email, user_id: data.user_id, isGoogleAuth: true } });
        }
      } catch (err) {
        console.error("Google login error:", err);
        setError("Google authentication failed. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    onError: (error) => {
      console.error("Google Sign In Error:", error);
      setError("Google sign-in was canceled or failed.");
      setLoading(false);
    }
  });

  const handleForgotPassword = (e) => {
    e.preventDefault();
    navigate('/forgot-password');
  };


  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/login`,
        new URLSearchParams({
          username: email,   // backend expects username
          password: password,
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      const token = response.data.access_token;

      // Save token
      localStorage.setItem("token", token);


      localStorage.removeItem("user_email");
      localStorage.removeItem("access_token");

      // ✅ SET NEW DATA
      localStorage.setItem("access_token", token);
      localStorage.setItem("user_email", email);  // Use the email from the login form
      localStorage.setItem("login_provider", "password");
      window.dispatchEvent(new Event("auth-changed"));


      setSuccess(true);
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const userId = decoded.user_id !== undefined ? decoded.user_id : "0";
        navigate("/dashboard", { state: { showPasswordPrompt: !decoded.has_password } });
      } catch (err) {
        console.error("Token decoding error:", err);
        navigate("/dashboard");
      }


    } catch (err) {
      setError("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="login-root">
        {/* LEFT PANEL */}
        <div className="login-left">
          <div className="brand-area">
            <div className="brand-logo">
              <OctopusEyeTracker variant="icon-only" size="lg" maxWidth="72px" />
              <img src={octopusWordmark} alt="Octopus Suites" className="brand-wordmark-img" />
            </div>
            <div className="brand-tagline">Customer Relationship Platform</div>
          </div>

          <ul className="features-list">
            {[
              {
                icon: (
                  <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                ),
                title: "Contact Management",
                desc: "Centralize all your customer data and interactions in one place.",
              },
              {
                icon: (
                  <svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
                ),
                title: "Sales Pipeline",
                desc: "Track deals and forecast revenue with smart analytics.",
              },
              {
                icon: (
                  <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                ),
                title: "Task & Activity",
                desc: "Schedule follow-ups, meetings, and automate reminders.",
              },
              {
                icon: (
                  <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                ),
                title: "Real-time Reports",
                desc: "Get live insights on team performance and conversions.",
              },
            ].map((f, i) => (
              <li key={i} className="feature-item">
                <div className="feature-dot">{f.icon}</div>
                <div className="feature-text">
                  <h4>{f.title}</h4>
                  <p>{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* RIGHT PANEL */}
        <div className="login-right">
          <div className="form-header">
            <h2>Welcome back</h2>
            <p>Sign in to your Octopus Suites account</p>
          </div>

          {success && (
            <div className="success-banner">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1a6b42" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              Login successful! Redirecting to dashboard...
            </div>
          )}

          <form onSubmit={handleLogin} noValidate>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-wrapper">
                <svg className="input-icon" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                <input
                  className="form-input"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={loading || success}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <svg className="input-icon" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                <input
                  className="form-input"
                  type={showPw ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={loading || success}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPw(v => !v)}
                  tabIndex={-1}
                >
                  {showPw ? (
                    <svg viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  )}
                </button>
              </div>
              {error && <div className="error-msg">{error}</div>}
            </div>

            <div className="form-footer-row">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                  disabled={loading || success}
                />
                Remember me
              </label>
              <a
                href="#"
                className="forgot-link"
                onClick={handleForgotPassword}
              >
                Forgot password?
              </a>
            </div>

            <button className="btn-login" type="submit" disabled={loading || success}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="divider">
            <div className="divider-line" />
            <span className="divider-text">or</span>
            <div className="divider-line" />
          </div>

          <button className="btn-sso" type="button" onClick={() => googleLogin()} disabled={loading || success}>
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
              <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
              <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
              <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
            </svg>
            Sign in with Google
          </button>

          <div className="signup-row">
            Don't have an account? <a href="/signup" onClick={(e) => { e.preventDefault(); navigate('/signup'); }}>Register Now</a>
          </div>
        </div>
      </div>
    </>
  );
}


