import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=DM+Sans:wght@0,300;0,400;0,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .crm-root { min-height: 100vh; display: flex; background: #f0f2f8; font-family: 'DM Sans', sans-serif; color: #1c1b2e; }

  .main { flex: 1; display: flex; flex-direction: column; min-height: 100vh; }

  .topbar { height: 58px; background: #fff; border-bottom: 1px solid #e4e2f0; display: flex; align-items: center; justify-content: space-between; padding: 0 28px; gap: 16px; position: sticky; top: 0; z-index: 50; }
  .topbar-title { font-family: 'Sora', sans-serif; font-size: 17px; font-weight: 600; color: #1c1b2e; flex: 1; }
  .topbar-search { display: flex; align-items: center; gap: 8px; background: #f5f4fb; border: 1px solid #e4e2f0; border-radius: 8px; padding: 0 12px; height: 36px; width: 220px; }
  .topbar-search svg { width: 14px; height: 14px; stroke: #9b98b8; fill: none; stroke-width: 2; stroke-linecap: round; flex-shrink: 0; }
  .topbar-search input { border: none; background: none; outline: none; font-size: 13.5px; color: #1c1b2e; font-family: 'DM Sans', sans-serif; width: 100%; }
  .topbar-search input::placeholder { color: #9b98b8; }

  .user-info { display: flex; align-items: center; gap: 12px; background: #f5f4fb; padding: 6px 16px; border-radius: 40px; cursor: pointer; transition: background 0.15s; }
  .user-info:hover { background: #e8e6f2; }
  .user-avatar { width: 32px; height: 32px; background: #6355dc; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; }
  .user-details { display: flex; flex-direction: column; }
  .user-name { font-size: 13px; font-weight: 500; color: #1c1b2e; }
  .user-role { font-size: 10px; color: #7a788e; text-transform: uppercase; letter-spacing: 0.5px; }

  .content { padding: 24px 28px; flex: 1; }

  .stat-grid { display: grid; grid-template-columns: repeat(5,1fr); gap: 14px; }
  .stat-card { background: #fff; border-radius: 12px; border: 1px solid #e4e2f0; padding: 18px 18px 14px; cursor: pointer; transition: border-color 0.15s, box-shadow 0.15s; position: relative; overflow: hidden; }
  .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; border-radius: 12px 12px 0 0; background: var(--accent); opacity: 0; transition: opacity 0.15s; }
  .stat-card:hover::before { opacity: 1; }
  .stat-card:hover { border-color: var(--accent); box-shadow: 0 2px 12px rgba(99,85,220,0.08); }
  .stat-label { font-size: 11.5px; font-weight: 500; color: #7a788e; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 10px; display: flex; align-items: center; gap: 6px; }
  .stat-label svg { width: 13px; height: 13px; stroke: var(--accent); fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .stat-value { font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #1c1b2e; margin-bottom: 4px; }
  .stat-sub { font-size: 12px; color: #7a788e; display: flex; align-items: center; gap: 4px; }
  .stat-sub .up { color: #20c997; }
  .stat-sub .down { color: #e74c3c; }

  .logout-btn { background: none; border: none; color: #e74c3c; cursor: pointer; font-size: 12px; padding: 4px 8px; border-radius: 6px; transition: background 0.15s; }
  .logout-btn:hover { background: #fce8e6; }
`;

const TAB_COLORS = {
  Leads: { accent: "#6355dc" },
  Opportunity: { accent: "#0e8a66" },
  Quotation: { accent: "#b06f12" },
  "Sales Order": { accent: "#1565c0" },
  Invoice: { accent: "#b02020" },
};

const STAT_ICONS = {
  Leads: <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  Opportunity: <svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  Quotation: <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>,
  "Sales Order": <svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>,
  Invoice: <svg viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
};

const TAB_ROUTES = {
  Leads: "/leadlist",
  Opportunity: "/opportunity",
  Quotation: "/quotations",
  "Sales Order": "/sales-orders",
  Invoice: "/invoices",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/");
          return;
        }

        // Fetch dashboard stats
        const statsRes = await axios.get(`${API_BASE_URL}/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setStats(statsRes.data);

        // Fetch all users and find current user
        const usersRes = await axios.get(`${API_BASE_URL}/api/users/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const decodedToken = JSON.parse(atob(token.split('.')[1]));
        const currentUserEmail = decodedToken.sub;

        let currentUser;

        // Check if it's the hardcoded admin
        if (currentUserEmail === "admin") {
          currentUser = {
            id: 0,
            email: "admin@example.com",
            first_name: "Admin",
            last_name: "User",
            role: "super_admin",
            full_name: "Admin User"
          };
        } else {
          // Find user in the list
          currentUser = usersRes.data.users?.find(u => u.email === currentUserEmail);

          // If not found, check if admin is in the list (for regular users)
          if (!currentUser) {
            const adminFromList = usersRes.data.users?.find(u => u.email === "admin@example.com");
            if (adminFromList) {
              // This is the admin user from database
              currentUser = adminFromList;
            }
          }
        }

        setUser(currentUser);

      } catch (err) {
        console.error(err);
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/");
        }
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user) return "U";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <>
      <style>{styles}</style>
      <div className="crm-root">
        <div className="main">
          <div className="topbar">
            <div className="topbar-title">Dashboard</div>
            <div className="topbar-search">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <input placeholder="Search leads, orders..." />
            </div>

            {/* User Info Section */}
            {user && (
              <div className="user-info" onClick={() => navigate(`/users/${user.id}`)}>
                <div className="user-avatar">{getUserInitials()}</div>
                <div className="user-details">
                  <div className="user-name">{user.first_name} {user.last_name}</div>
                  <div className="user-role">{user.role || user.user_type || "User"}</div>
                </div>
                <button
                  className="logout-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLogout();
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          <div className="content">
            <div className="stat-grid">
              {stats && [
                {
                  tab: "Leads",
                  value: stats.leads,
                  sub: "Total Leads",
                },
                {
                  tab: "Opportunity",
                  value: stats.opportunities,
                  sub: "Total Opportunities",
                },
                {
                  tab: "Quotation",
                  value: "0",
                  sub: "Coming soon",
                },
                {
                  tab: "Sales Order",
                  value: "0",
                  sub: "Coming soon",
                },
                {
                  tab: "Invoice",
                  value: `₹${stats.revenue}`,
                  sub: "Total Revenue",
                },
              ].map(s => (
                <div
                  key={s.tab}
                  className="stat-card"
                  style={{ "--accent": TAB_COLORS[s.tab].accent }}
                  onClick={() => navigate(TAB_ROUTES[s.tab])}
                >
                  <div className="stat-label">{STAT_ICONS[s.tab]}{s.tab}</div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-sub">
                    {s.up === true && <span className="up">▲</span>}
                    {s.up === false && <span className="down">▼</span>}
                    {s.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}