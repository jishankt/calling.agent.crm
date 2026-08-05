import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from "react-router-dom";

const sidebarStyles = `
  .sidebar {
    width: 260px;
    height: 100%;
    background: #ffffff;
    color: #4b5563;
    display: flex;
    flex-direction: column;
    border-right: 1px solid #e5e7eb;
    transition: all 0.3s ease;
    flex-shrink: 0;
    z-index: 100;
  }

  .sidebar-header {
    padding: 32px 24px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    border-bottom: 1px solid #e5e7eb;
  }

  .sidebar-header h1 {
    font-family: 'Sora', sans-serif;
    font-size: 20px;
    font-weight: 700;
    color: #111827;
    letter-spacing: -0.5px;
    margin: 0;
  }

  .sidebar-header p {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #6b7280;
    margin: 0;
  }

  .nav-items {
    flex: 1;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    overflow-y: auto;
  }

  .nav-items::-webkit-scrollbar {
    width: 4px;
  }

  .nav-items::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 10px;
  }

  .nav-item {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #6b7280;
    margin: 2px 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 0;
    transition: all 0.2s;
  }

  .nav-item:hover, .nav-item.active {
    color: #111827;
  }

  .nav-item svg {
    width: 16px;
    height: 16px;
    transition: all 0.2s;
  }

  .nav-item.active svg {
    color: #111827;
  }

  .sidebar-footer {
    padding: 24px;
    border-top: 1px solid #e5e7eb;
    font-size: 12px;
    color: #6b7280;
    text-align: center;
  }
  
  .module-group {
    margin-bottom: 0px;
  }
  
  .module-title {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #6b7280;
    margin: 2px 16px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
  }
  .module-title:hover {
    color: #111827;
  }
  .module-title svg {
    width: 16px;
    height: 16px;
  }
  .module-title svg.chevron {
    width: 14px;
    height: 14px;
    transition: transform 0.2s;
  }
  .module-title.expanded svg.chevron {
    transform: rotate(180deg);
  }
  .doctype-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 16px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13px;
    color: #4b5563;
    transition: all 0.2s;
  }
  .doctype-item:hover, .doctype-item.active {
    background: #f3f4f6;
    color: #111827;
  }
`;

const Sidebar = ({ currentModule }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [dynamicModules, setDynamicModules] = useState([]);
  const [expandedModules, setExpandedModules] = useState({});

  const toggleModule = (modName) => {
    setExpandedModules(prev => ({
      ...prev,
      [modName]: !prev[modName]
    }));
  };

  const getModuleIcon = (moduleName) => {
    const name = (moduleName || '').toLowerCase();
    
    if (name.includes('hr') || name.includes('human')) {
      return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      );
    }
    if (name.includes('sales')) {
      return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      );
    }
    if (name.includes('crm') || name.includes('customer')) {
      return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      );
    }
    if (name.includes('admin') || name.includes('setting')) {
      return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    }
    if (name.includes('inventory') || name.includes('stock')) {
      return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      );
    }
    // Default Icon
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    );
  };

  useEffect(() => {
    // Fetch dynamic modules and doctypes from our new API
    fetch('http://localhost:8000/api/modules/sidebar')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setDynamicModules(data);
      })
      .catch(err => console.error("Error fetching dynamic sidebar:", err));
  }, []);

  const menuItems = [
    // The following hardcoded menus are hidden so the sidebar is built 
    // 100% dynamically from the Metadata architecture (database).
    // { id: 'leads', name: 'Leads', path: '/leadlist' ... },
    // { id: 'opportunities', name: 'Opportunities', path: '/opportunity' ... },
    // { id: 'users', name: 'Users', path: '/users' ... },
    // ---------------------------------------
    {
      id: 'admin_settings',
      name: 'Admin Settings',
      path: '/app/admin/settings',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    },
  ];

  return (
    <>
      <style>{sidebarStyles}</style>
      <div className="sidebar">
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src="/kylecrm.svg" alt="KyleCRM" style={{ height: '24px' }} />
            <h1>KyleCRM</h1>
          </div>
          <p>Sales Management Hub</p>
        </div>
        <div className="nav-items">

          {/* 0. Dashboard at the very top */}
          <div
            className={`nav-item ${currentModule === 'dashboard' ? 'active' : ''}`}
            onClick={() => navigate('/dashboard')}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span>Dashboard</span>
          </div>

          {/* 1. Dynamic Modules from Database */}
          {dynamicModules.length > 0 && dynamicModules.map((mod) => (
            <div key={mod.id} className="module-group">
              <div
                className={`module-title ${expandedModules[mod.name] ? 'expanded' : ''}`}
                onClick={() => toggleModule(mod.name)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {getModuleIcon(mod.name)}
                  <span>{mod.label}</span>
                </div>
                <svg className="chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
              </div>
              {expandedModules[mod.name] && mod.doctypes && mod.doctypes.map((doc) => {
                const isActive = location.pathname.includes(`/app/${mod.name.toLowerCase()}/${doc.name.toLowerCase()}`);
                return (
                  <div
                    key={doc.id}
                    className={`doctype-item ${isActive ? 'active' : ''}`}
                    onClick={() => navigate(`/app/${mod.name.toLowerCase()}/${doc.name.toLowerCase()}`)}
                  >
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="12"><circle cx="12" cy="12" r="5" strokeWidth="2" /></svg>
                    <span>{doc.label}</span>
                  </div>
                );
              })}
            </div>
          ))}

          {/* 2. Old Hardcoded Navigation */}
          {menuItems.map((item) => (
            <div
              key={item.id}
              className={`nav-item ${currentModule === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              {item.icon}
              <span>{item.name}</span>
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          v2.0.0 (Dynamic)
        </div>
      </div>
    </>
  );
};

export default Sidebar;
