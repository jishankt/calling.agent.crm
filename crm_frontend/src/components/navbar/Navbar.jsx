import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const navbarCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap');

  .navbar {
    position: sticky;
    top: 0;
    z-index: 1000;
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(12px) saturate(180%);
    -webkit-backdrop-filter: blur(12px) saturate(180%);
    border-bottom: 1px solid rgba(226, 232, 240, 0.8);
    padding: 0 40px;
    height: 72px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);
  }

  .navbar-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
    gap: 40px;
    max-width: 1600px;
    margin: 0 auto;
  }

  /* Left: Logo + Path */
  .navbar-left {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-shrink: 0;
  }

  .navbar-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    text-decoration: none;
    transition: transform 0.2s;
  }

  .navbar-logo:hover {
    transform: scale(1.02);
  }

  .logo-icon {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: linear-gradient(135deg, #6355dc 0%, #4f3fc0 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Sora', sans-serif;
    font-size: 22px;
    font-weight: 700;
    color: white;
    box-shadow: 0 8px 16px rgba(99, 85, 220, 0.25);
  }

  .logo-text {
    font-family: 'Sora', sans-serif;
    font-size: 20px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.5px;
  }

  /* Page Path / Breadcrumb */
  .page-path {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-left: 16px;
    border-left: 1px solid #e2e8f0;
    margin-left: 8px;
  }

  .path-arrow {
    color: #94a3b8;
    font-size: 14px;
    font-weight: 400;
  }

  .path-item {
    font-size: 14px;
    font-weight: 500;
    color: #64748b;
    cursor: pointer;
    padding: 6px 12px;
    border-radius: 8px;
    transition: all 0.2s;
  }

  .path-item:hover {
    color: #6355dc;
    background: rgba(99, 85, 220, 0.08);
  }

  .path-item.active {
    color: #0f172a;
    font-weight: 600;
    background: transparent;
  }

  /* Right Section */
  .navbar-right {
    display: flex;
    align-items: center;
    gap: 24px;
    flex: 1;
    justify-content: flex-end;
  }

  /* Search Section */
  .navbar-search {
    position: relative;
    width: 100%;
    max-width: 420px;
  }

  .search-input-wrapper {
    display: flex;
    align-items: center;
    background: rgba(241, 245, 249, 0.6);
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 0 16px;
    height: 44px;
    gap: 12px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .search-input-wrapper:focus-within {
    background: white;
    border-color: #6355dc;
    box-shadow: 0 0 0 4px rgba(99, 85, 220, 0.1);
    transform: translateY(-1px);
  }

  .search-icon {
    color: #94a3b8;
    display: flex;
    align-items: center;
    transition: color 0.2s;
  }

  .search-input-wrapper:focus-within .search-icon {
    color: #6355dc;
  }

  .search-input {
    flex: 1;
    border: none;
    background: transparent;
    font-size: 14px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-weight: 500;
    outline: none;
    color: #1e293b;
  }

  .search-input::placeholder {
    color: #94a3b8;
  }

  .search-shortcut {
    font-size: 11px;
    color: #64748b;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 2px 8px;
    white-space: nowrap;
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  }

  .clear-search {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    color: #64748b;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    font-size: 10px;
    transition: all 0.2s;
  }

  .clear-search:hover {
    background: #e2e8f0;
    color: #0f172a;
  }

  /* Search Dropdown */
  .search-dropdown {
    position: absolute;
    top: calc(100% + 12px);
    left: 0;
    right: 0;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    max-height: 480px;
    overflow-y: auto;
    z-index: 1100;
    animation: slideUp 0.2s ease-out;
  }

  @keyframes slideUp {
    from { transform: translateY(10px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  .search-section { padding: 12px 0; }

  .search-section-title {
    padding: 8px 20px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #94a3b8;
  }

  .search-item {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 12px 20px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .search-item:hover {
    background: #f8fafc;
  }

  .search-item-icon {
    width: 38px;
    height: 38px;
    background: #f1f5f9;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #6355dc;
    font-size: 16px;
    font-weight: 700;
    flex-shrink: 0;
  }

  .search-item:hover .search-item-icon {
    background: #6355dc;
    color: white;
  }

  .search-item-info {
    flex: 1;
  }

  .search-item-title {
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
  }

  .search-item-path {
    font-size: 12px;
    color: #64748b;
    margin-top: 2px;
  }

  /* User Profile */
  .user-profile {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    padding: 6px;
    padding-left: 12px;
    border-radius: 16px;
    transition: all 0.2s;
    background: transparent;
    border: 1px solid transparent;
  }

  .user-profile:hover {
    background: white;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(0,0,0,0.03);
  }

  .user-avatar {
    width: 42px;
    height: 42px;
    background: linear-gradient(135deg, #6355dc 0%, #4f3fc0 100%);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 700;
    font-size: 16px;
    font-family: 'Sora', sans-serif;
    flex-shrink: 0;
    box-shadow: 0 4px 8px rgba(99, 85, 220, 0.2);
  }

  .user-info-text {
    text-align: left;
  }

  .user-name {
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;
  }

  .user-role {
    font-size: 11px;
    color: #64748b;
    margin-top: 1px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    font-weight: 600;
  }

  .dropdown-arrow {
    color: #94a3b8;
    font-size: 10px;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    margin-right: 8px;
  }

  .dropdown-arrow.open {
    transform: rotate(180deg);
  }

  /* User Dropdown */
  .user-dropdown {
    position: absolute;
    top: calc(100% + 12px);
    right: 0;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 20px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
    min-width: 280px;
    overflow: hidden;
    z-index: 1100;
    animation: slideUp 0.2s ease-out;
  }

  .user-dropdown-header {
    padding: 24px;
    background: linear-gradient(to bottom, #f8fafc, white);
    border-bottom: 1px solid #f1f5f9;
    text-align: center;
  }

  .user-dropdown-avatar {
    width: 64px;
    height: 64px;
    background: linear-gradient(135deg, #6355dc 0%, #4f3fc0 100%);
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 700;
    font-size: 24px;
    font-family: 'Sora', sans-serif;
    margin: 0 auto 16px;
    box-shadow: 0 10px 20px rgba(99, 85, 220, 0.2);
  }

  .user-dropdown-name {
    font-size: 16px;
    font-weight: 700;
    color: #0f172a;
  }

  .user-dropdown-email {
    font-size: 13px;
    color: #64748b;
    margin-top: 4px;
  }

  .user-dropdown-item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 20px;
    cursor: pointer;
    transition: all 0.2s;
    color: #334155;
    font-size: 14px;
    font-weight: 600;
  }

  .user-dropdown-item:hover {
    background: #f8fafc;
    color: #6355dc;
  }

  .user-dropdown-item svg {
    color: #94a3b8;
    transition: color 0.2s;
  }

  .user-dropdown-item:hover svg {
    color: #6355dc;
  }

  .user-dropdown-divider {
    height: 1px;
    background: #f1f5f9;
    margin: 8px 0;
  }

  .logout-item {
    color: #ef4444;
  }

  .logout-item:hover {
    background: #fef2f2;
    color: #ef4444;
  }

  .logout-item:hover svg {
    color: #ef4444;
  }

  @media (max-width: 1024px) {
    .navbar { padding: 0 24px; }
    .navbar-search { max-width: 320px; }
    .logo-text { font-size: 18px; }
  }

  @media (max-width: 768px) {
    .navbar-search { max-width: 240px; }
    .search-shortcut { display: none; }
    .user-name, .user-role { display: none; }
    .page-path { display: none; }
  }

  @media (max-width: 640px) {
    .navbar-search { display: none; }
    .logo-text { display: none; }
  }
`;

const PAGES = [
  { title: "Dashboard", path: "/dashboard", icon: "D", keywords: ["home", "main"] },
  { title: "Leads", path: "/leadlist", icon: "L", keywords: ["lead", "customer", "client"] },
  { title: "Opportunities", path: "/opportunity", icon: "O", keywords: ["deal", "sales", "opp"] },
  { title: "Users", path: "/users", icon: "U", keywords: ["team", "staff", "employee"] },
  { title: "Companies", path: "/companies", icon: "C", keywords: ["company", "organization", "business", "group"] }, 
  { title: "Genders", path: "/genders", icon: "G", keywords: ["gender", "master", "gender list", "all genders"] },
  { title: "Salutations", path: "/salutations", icon: "S", keywords: ["title", "master", "salutation list", "all salutations"] },
  { title: "Sources", path: "/sources/new", icon: "S", keywords: ["lead source", "master"] },
  { title: "Countries", path: "/countries", icon: "C", keywords: ["country", "nation", "master"] },
  { title: "Sources", path: "/sources", icon: "S", keywords: ["source", "sources", "lead source", "list"] },
  { title: "Currencies", path: "/currencies", icon: "C", keywords: ["currency", "money", "master"] },
  { title: "Territories", path: "/territories", icon: "T", keywords: ["territory", "area", "region", "sales territory"] },
  { title: "Market Segments", path: "/market-segments", icon: "M", keywords: ["market", "segment", "income", "lower income", "middle income", "upper income"] },
  { title: "Industries", path: "/industries", icon: "I", keywords: ["industry", "sectors", "business", "master"] },
  { title: "Campaigns", path: "/campaigns", icon: "C", keywords: ["campaign", "marketing", "promotion"] },
  { title: "States", path: "/states", icon: "S", keywords: ["state", "province", "master"] }
];

const STORAGE_KEY = "search_history";
const MAX_HISTORY = 5;

const getPageTitle = (pathname) => {
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/leadlist") return "Leads";
  if (pathname === "/opportunity") return "Opportunities";
  if (pathname === "/users") return "Users";
  if (pathname === "/companies") return "Companies"; 
  if (pathname === "/salutations") return "Salutations";
  if (pathname === "/salutations/new") return "Create Salutation";
  if (pathname === "/genders/new") return "Genders";
  if (pathname === "/sources") return "Source List";
  if (pathname === "/sources/new") return "Sources";
  if (pathname === "/lead/new") return "Create Lead";
  if (pathname === "/opportunity/new") return "Create Opportunity";
  if (pathname === "/countries") return "Countries";
  if (pathname === "/genders") return "Genders";
  if (pathname === "/currencies") return "Currencies";
  if (pathname === "/currencies/new") return "New Currency";
  if (pathname === "/territories") return "Territories";
  if (pathname === "/territories/new") return "New Territory";
  if (pathname === "/market-segments") return "Market Segments";
  if (pathname === "/industries") return "Industries";
  if (pathname === "/campaigns/new") return "New Campaign";
  
  if (pathname.includes("/lead/") && pathname !== "/leadlist" && pathname !== "/lead/new") return "Lead Details";
  if (pathname.includes("/opportunity/") && pathname !== "/opportunity" && pathname !== "/opportunity/new") return "Opportunity Details";
  if (pathname.includes("/users/") && pathname !== "/users") return "User Details";
  if (pathname.includes("/company/") && pathname !== "/companies") return "Company Details";
  if (pathname.includes("/salutations/") && pathname !== "/salutations" && pathname !== "/salutations/new") return "Salutation Details";
  if (pathname.includes("/sources/") && pathname !== "/sources" && pathname !== "/sources") return "Source Details";
  if (pathname.includes("/currencies/") && pathname !== "/currencies" && pathname !== "/currencies/new") return "Currency Details";
  
  return "";
};

export default function Navbar() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [user, setUser] = useState(null);
  const searchRef = useRef(null);
  const userRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setSearchHistory(JSON.parse(saved)); } catch {}
    }
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const publicPaths = ["/", "/onboarding", "/login", "/forgot-password", "/reset-password"];
        if (publicPaths.includes(location.pathname)) return;

        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/");
          return;
        }
        const usersRes = await axios.get(`${API_BASE_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const decodedToken = JSON.parse(atob(token.split('.')[1]));
        const currentUserEmail = decodedToken.sub;

        let currentUser;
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
          currentUser = usersRes.data.users?.find(u => u.email === currentUserEmail);
          if (!currentUser) {
            const adminFromList = usersRes.data.users?.find(u => u.email === "admin@example.com");
            if (adminFromList) currentUser = adminFromList;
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
    fetchUser();
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "g") {
        e.preventDefault();
        searchRef.current?.querySelector("input")?.focus();
        setShowResults(true);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  const isAuthPage = ["/", "/onboarding", "/login", "/forgot-password", "/reset-password"].includes(location.pathname);
  if (isAuthPage) return null;

  const filteredPages = PAGES.filter(page => {
    const term = searchTerm.toLowerCase();
    return (
      page.title.toLowerCase().includes(term) ||
      page.path.toLowerCase().includes(term) ||
      page.keywords.some(k => k.toLowerCase().includes(term))
    );
  });

  const saveToHistory = (page) => {
    const newHistory = [page, ...searchHistory.filter(h => h.path !== page.path)].slice(0, MAX_HISTORY);
    setSearchHistory(newHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  };

  const handleNavigate = (page) => {
    saveToHistory(page);
    setSearchTerm("");
    setShowResults(false);
    navigate(page.path);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    navigate("/");
  };

  const getUserInitials = () => {
    if (!user) return "U";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    if (firstName && lastName) return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    if (firstName) return firstName.charAt(0).toUpperCase();
    return "U";
  };

  const currentPageTitle = getPageTitle(location.pathname);
  const showPath = currentPageTitle !== "Login" && currentPageTitle !== "";

  return (
    <>
      <style>{navbarCss}</style>
      <nav className="navbar">
        <div className="navbar-container">

          {/* Left: Logo + Path */}
          <div className="navbar-left">
            <div className="navbar-logo" onClick={() => navigate("/dashboard")}>
              <div className="logo-icon">K</div>
              <span className="logo-text">KyleCRM</span>
            </div>
            
            {showPath && currentPageTitle !== "Dashboard" && (
              <div className="page-path">
                <span className="path-arrow">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </span>
                <span className="path-item" onClick={() => navigate("/dashboard")}>Dashboard</span>
                <span className="path-arrow">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </span>
                <span className="path-item active">{currentPageTitle}</span>
              </div>
            )}
          </div>

          {/* Right Section */}
          <div className="navbar-right">
            {/* Search Bar */}
            <div className="navbar-search" ref={searchRef}>
              <div className="search-input-wrapper">
                <span className="search-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </span>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Quick search... (Ctrl + G)"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setShowResults(true); }}
                  onFocus={() => setShowResults(true)}
                  onKeyDown={(e) => { if (e.key === "Escape") setShowResults(false); }}
                />
                {searchTerm ? (
                  <button className="clear-search" onClick={() => setSearchTerm("")}>✕</button>
                ) : (
                  <kbd className="search-shortcut">⌘G</kbd>
                )}
              </div>

              {showResults && (searchTerm || searchHistory.length > 0) && (
                <div className="search-dropdown">
                  {searchTerm && filteredPages.length > 0 && (
                    <div className="search-section">
                      <div className="search-section-title">Search Results</div>
                      {filteredPages.map(page => (
                        <div key={page.path} className="search-item" onClick={() => handleNavigate(page)}>
                          <div className="search-item-icon">{page.icon}</div>
                          <div className="search-item-info">
                            <div className="search-item-title">{page.title}</div>
                            <div className="search-item-path">{page.path}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {searchTerm && filteredPages.length === 0 && (
                    <div className="search-section">
                      <div className="search-item" style={{ justifyContent: "center", color: "#94a3b8", fontSize: "13px" }}>
                        No matches found
                      </div>
                    </div>
                  )}
                  {!searchTerm && searchHistory.length > 0 && (
                    <div className="search-section">
                      <div className="search-section-title">Recent Pages</div>
                      {searchHistory.map(page => (
                        <div key={page.path} className="search-item" onClick={() => handleNavigate(page)}>
                          <div className="search-item-icon">{page.icon}</div>
                          <div className="search-item-info">
                            <div className="search-item-title">{page.title}</div>
                            <div className="search-item-path">{page.path}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Profile */}
            {user && (
              <div className="user-profile" ref={userRef} onClick={() => setShowUserMenu(!showUserMenu)}>
                <div className="user-avatar">{getUserInitials()}</div>
                <div className="user-info-text">
                  <div className="user-name">{user.first_name}</div>
                  <div className="user-role">{user.role || "User"}</div>
                </div>
                <span className={`dropdown-arrow ${showUserMenu ? "open" : ""}`}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>

                {showUserMenu && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-header">
                      <div className="user-dropdown-avatar">{getUserInitials()}</div>
                      <div className="user-dropdown-name">{user.first_name} {user.last_name || ""}</div>
                      <div className="user-dropdown-email">{user.email}</div>
                    </div>
                    <div className="user-dropdown-item" onClick={() => { navigate(`/users/${user.id}`); setShowUserMenu(false); }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      Account Settings
                    </div>
                    <div className="user-dropdown-divider" />
                    <div className="user-dropdown-item logout-item" onClick={handleLogout}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      Sign Out
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </nav>
    </>
  );
}