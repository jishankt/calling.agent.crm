import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const navbarCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

  .navbar {
    position: sticky;
    top: 0;
    z-index: 100;
    background: white;
    border-bottom: 1px solid #e9ecef;
    padding: 0 32px;
    height: 70px;
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  }

  .navbar-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
    gap: 40px;
  }

  /* Left: Logo + Path */
  .navbar-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .navbar-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    text-decoration: none;
  }

  .logo-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: linear-gradient(135deg, #6355dc, #4f3fc0);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Sora', sans-serif;
    font-size: 20px;
    font-weight: 600;
    color: white;
    letter-spacing: -1px;
  }

  .logo-text {
    font-family: 'Sora', sans-serif;
    font-size: 20px;
    font-weight: 600;
    color: #1a1830;
    letter-spacing: -0.3px;
  }

  /* Page Path / Breadcrumb with Arrow */
  .page-path {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .path-arrow {
    color: #cbd5e1;
    font-size: 16px;
    margin: 0 4px;
  }

  .path-item {
    font-size: 14px;
    color: #6c7680;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 6px;
    transition: all 0.15s;
  }

  .path-item:hover {
    color: #1a1830;
    background: #f1f3f5;
  }

  .path-item.active {
    color: #1a1830;
    font-weight: 600;
  }

  /* Right Section */
  .navbar-right {
    display: flex;
    align-items: center;
    gap: 24px;
    flex: 1;
    justify-content: flex-end;
  }

  /* Search Section - Spacious */
  .navbar-search {
    position: relative;
    width: 380px;
  }

  .search-input-wrapper {
    display: flex;
    align-items: center;
    background: #f8f9fa;
    border: 1.5px solid #e2e6ea;
    border-radius: 12px;
    padding: 0 18px;
    height: 48px;
    gap: 12px;
    transition: all 0.2s;
  }

  .search-input-wrapper:focus-within {
    border-color: #6355dc;
    box-shadow: 0 0 0 4px rgba(99, 85, 220, 0.1);
    background: white;
  }

  .search-icon {
    color: #9ca3af;
    font-size: 18px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
  }

  .search-input {
    flex: 1;
    border: none;
    background: transparent;
    font-size: 15px;
    font-family: 'DM Sans', sans-serif;
    outline: none;
    color: #1a1830;
  }

  .search-input::placeholder {
    color: #adb5bd;
    font-size: 14px;
  }

  .search-shortcut {
    font-size: 12px;
    color: #9ca3af;
    background: #f1f3f5;
    border: 1px solid #e2e6ea;
    border-radius: 6px;
    padding: 4px 10px;
    white-space: nowrap;
    font-family: 'DM Sans', sans-serif;
    font-weight: 500;
  }

  .clear-search {
    background: none;
    border: none;
    cursor: pointer;
    color: #9ca3af;
    padding: 4px;
    display: flex;
    align-items: center;
    border-radius: 6px;
    font-size: 14px;
    flex-shrink: 0;
  }

  .clear-search:hover { color: #374151; }

  /* Search Dropdown */
  .search-dropdown {
    position: absolute;
    top: calc(100% + 10px);
    left: 0;
    right: 0;
    background: white;
    border: 1px solid #e2e6ea;
    border-radius: 14px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
    max-height: 420px;
    overflow-y: auto;
    z-index: 200;
  }

  .search-section { padding: 8px 0; }

  .search-section-title {
    padding: 10px 18px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #8ba0b5;
  }

  .search-item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 18px;
    cursor: pointer;
    transition: background 0.15s;
  }

  .search-item:hover { background: #f8f9fa; }

  .search-item-icon {
    width: 36px;
    height: 36px;
    background: #f1f3f5;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #6355dc;
    font-size: 15px;
    font-weight: 600;
    font-family: 'Sora', sans-serif;
    flex-shrink: 0;
  }

  .search-item-info {
    flex: 1;
  }

  .search-item-title {
    font-size: 14px;
    font-weight: 500;
    color: #1a1830;
    font-family: 'DM Sans', sans-serif;
  }

  .search-item-path {
    font-size: 12px;
    color: #8ba0b5;
    margin-top: 2px;
  }

  /* User Profile */
  .user-profile {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    padding: 6px 12px;
    border-radius: 12px;
    transition: background 0.15s;
    position: relative;
  }

  .user-profile:hover { background: #f8f9fa; }

  .user-avatar {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, #6355dc, #4f3fc0);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
    font-size: 15px;
    font-family: 'Sora', sans-serif;
    flex-shrink: 0;
  }

  .user-info {
    text-align: left;
  }

  .user-name {
    font-size: 14px;
    font-weight: 600;
    color: #1a1830;
    font-family: 'DM Sans', sans-serif;
  }

  .user-role {
    font-size: 11px;
    color: #8ba0b5;
    margin-top: 2px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .dropdown-arrow {
    color: #9ca3af;
    font-size: 12px;
    transition: transform 0.2s;
  }

  .dropdown-arrow.open {
    transform: rotate(180deg);
  }

  /* User Dropdown */
  .user-dropdown {
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    background: white;
    border: 1px solid #e2e6ea;
    border-radius: 14px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
    min-width: 260px;
    overflow: hidden;
    z-index: 200;
  }

  .user-dropdown-header {
    padding: 16px 18px;
    border-bottom: 1px solid #f1f3f5;
  }

  .user-dropdown-name {
    font-size: 14px;
    font-weight: 600;
    color: #1a1830;
    font-family: 'DM Sans', sans-serif;
  }

  .user-dropdown-email {
    font-size: 12px;
    color: #8ba0b5;
    margin-top: 4px;
  }

  .user-dropdown-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 18px;
    cursor: pointer;
    transition: background 0.15s;
    color: #4a5568;
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
  }

  .user-dropdown-item:hover { background: #f8f9fa; }

  .user-dropdown-divider {
    height: 1px;
    background: #f1f3f5;
    margin: 6px 0;
  }

  .logout-item { color: #dc2626; }

  @media (max-width: 900px) {
    .navbar { padding: 0 20px; }
    .navbar-search { width: 300px; }
    .user-role { display: none; }
  }

  @media (max-width: 768px) {
    .navbar-search { width: 240px; }
    .search-shortcut { display: none; }
    .user-name { display: none; }
  }

  @media (max-width: 640px) {
    .navbar-search { width: 180px; }
    .logo-text { display: none; }
    .page-path { display: none; }
  }
`;

// PAGES ARRAY - Only Salutations list, no Create Salutation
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
  { title: "Campaigns", path: "/campaigns", icon: "C", keywords: ["campaign", "marketing", "promotion"] }
];

const STORAGE_KEY = "search_history";
const MAX_HISTORY = 5;

// FIXED: Updated getPageTitle to avoid duplicate Dashboard
const getPageTitle = (pathname) => {
  // Exact matches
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
  // Dynamic routes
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

  // All hooks are called before any conditional return
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setSearchHistory(JSON.parse(saved)); } catch {}
    }
  }, []);

  // Fetch user info - same logic as Dashboard
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/");
          return;
        }
        // Fetch all users
        const usersRes = await axios.get(`${API_BASE_URL}/api/users/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Decode token to get current user email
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

  // Now it's safe to return null for login page (after all hooks)
  if (location.pathname === "/") return null;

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

          {/* Left: Logo + Page Path with Arrows - FIXED: Only show Dashboard once */}
          <div className="navbar-left">
            <div className="navbar-logo" onClick={() => navigate("/dashboard")}>
              <div className="logo-icon">K</div>
              <span className="logo-text">KyleCRM</span>
            </div>
            
            {showPath && currentPageTitle !== "Dashboard" && (
              <div className="page-path">
                <span className="path-arrow">›</span>
                <span 
                  className="path-item" 
                  onClick={() => navigate("/dashboard")}
                >
                  Dashboard
                </span>
                <span className="path-arrow">›</span>
                <span className="path-item active">{currentPageTitle}</span>
              </div>
            )}
          </div>

          {/* Right: Search + User Profile */}
          <div className="navbar-right">
            {/* Search Bar */}
            <div className="navbar-search" ref={searchRef}>
              <div className="search-input-wrapper">
                <span className="search-icon">
                  <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" width="18" height="18">
                    <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16z" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M19 19l-4.35-4.35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </span>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search pages..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setShowResults(true); }}
                  onFocus={() => setShowResults(true)}
                  onKeyDown={(e) => { if (e.key === "Escape") setShowResults(false); }}
                />
                {searchTerm ? (
                  <button className="clear-search" onClick={() => setSearchTerm("")}>✕</button>
                ) : (
                  <kbd className="search-shortcut">Ctrl + G</kbd>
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
                      <div className="search-item" style={{ justifyContent: "center", color: "#9ca3af" }}>
                        No pages found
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
                <div className="user-info">
                  <div className="user-name">
                    {user.first_name} {user.last_name || ""}
                  </div>
                  <div className="user-role">{user.role || "User"}</div>
                </div>
                <span className={`dropdown-arrow ${showUserMenu ? "open" : ""}`}>▼</span>

                {showUserMenu && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-header">
                      <div className="user-dropdown-name">
                        {user.first_name} {user.last_name || ""}
                      </div>
                      <div className="user-dropdown-email">{user.email || ""}</div>
                    </div>
                    <div className="user-dropdown-item" onClick={() => { 
                      navigate(`/users/${user.id}`);
                      setShowUserMenu(false);
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <circle cx="12" cy="8" r="4"/>
                        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                      </svg>
                      My Profile
                    </div>
                    <div className="user-dropdown-divider" />
                    <div className="user-dropdown-item logout-item" onClick={handleLogout}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                        <polyline points="16 17 21 12 16 7"/>
                        <line x1="21" y1="12" x2="9" y2="12"/>
                      </svg>
                      Logout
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