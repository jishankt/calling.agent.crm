import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from '../config';
import { PAGES } from './navbar/Navbar';
import { IconMap } from '../utils/IconMap';
import { getDoctypeAlias } from '../utils/doctypeAliases';
import { applyDefaultSidebarOrder } from './sidebar/defaultSidebar';
import { ChevronRight, ChevronLeft } from 'lucide-react';

const sidebarStyles = `
  .sidebar {
    width: 76px;
    height: 100%;
    background: #111827;
    color: #9ca3af;
    display: flex;
    flex-direction: column;
    border-right: 1px solid #1f2937;
    transition: width 0.3s ease;
    flex-shrink: 0;
    z-index: 100;
    position: relative;
  }
  
  .sidebar.expanded {
    width: 260px;
  }

  .toggle-btn {
    position: absolute;
    right: -12px;
    top: 24px;
    width: 24px;
    height: 24px;
    background: #1f2937;
    border: 1px solid #374151;
    border-radius: 50%;
    color: #9ca3af;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 1000 !important;
    transition: color 0.15s, background-color 0.15s;
  }
  
  .toggle-btn:hover {
    color: #ffffff;
    background: #374151;
  }

  .sidebar-header {
    padding: 32px 24px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    border-bottom: 1px solid #1f2937;
    align-items: center;
  }
  
  .sidebar.expanded .sidebar-header {
    align-items: flex-start;
  }

  .sidebar-header h1 {
    font-family: 'Sora', sans-serif;
    font-size: 20px;
    font-weight: 700;
    color: #f9fafb;
    letter-spacing: -0.5px;
    margin: 0;
    display: none;
  }
  
  .sidebar.expanded .sidebar-header h1 {
    display: block;
  }

  .sidebar-header p {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #6b7280;
    margin: 0;
    display: none;
  }
  
  .sidebar.expanded .sidebar-header p {
    display: block;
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
    display: none;
  }

  .nav-item-box {
    position: relative;
    width: 100%;
  }

  .nav-item {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 12px;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 14px;
    font-weight: 500;
    position: relative;
    border: 1px solid transparent;
  }
  
  .sidebar.expanded .nav-item {
    justify-content: flex-start;
    padding: 12px 16px;
  }

  .nav-item:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #f9fafb;
  }

  .nav-item.active {
    background: #6355dc;
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(99, 85, 220, 0.3);
  }

  .nav-item svg {
    width: 20px;
    height: 20px;
    stroke-width: 2;
    transition: all 0.2s;
    min-width: 20px;
  }

  .nav-item.active svg {
    color: #ffffff;
  }

  .nav-item-label {
    display: none;
    white-space: nowrap;
  }
  
  .sidebar.expanded .nav-item-label {
    display: block;
  }
  
  .tooltip {
    position: absolute;
    left: calc(100% + 12px);
    top: 50%;
    transform: translateY(-50%);
    background: #1f2937;
    color: #ffffff;
    font-size: 12px;
    font-weight: 600;
    padding: 6px 12px;
    border-radius: 6px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
    border: 1px solid #374151;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.15s ease, visibility 0.15s ease;
    z-index: 1000;
  }

  .tooltip::before {
    content: '';
    position: absolute;
    right: 100%;
    top: 50%;
    transform: translateY(-50%);
    border-width: 5px;
    border-style: solid;
    border-color: transparent #1f2937 transparent transparent;
  }

  .nav-item-box:hover .tooltip {
    opacity: 1;
    visibility: visible;
  }

  .module-group {
    margin-top: 16px;
    margin-bottom: 8px;
  }
  
  .module-label {
    padding: 8px 0px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #6b7280;
    letter-spacing: 0.5px;
    cursor: pointer;
    display: flex;
    justify-content: center;
    align-items: center;
    transition: color 0.2s;
  }
  
  .sidebar.expanded .module-label {
    padding: 8px 16px;
    justify-content: space-between;
  }
  
  .module-label-text {
    display: none;
  }
  
  .sidebar.expanded .module-label-text {
    display: block;
  }
  
  .module-label-icon {
    display: none;
  }
  
  .sidebar.expanded .module-label-icon {
    display: block;
  }
  
  .module-label:hover {
    color: #f9fafb;
  }

  .module-label svg {
    transition: transform 0.2s ease;
  }

  .sidebar-footer {
    padding: 24px;
    border-top: 1px solid #1f2937;
    font-size: 12px;
    color: #4b5563;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  
  .sidebar.expanded .sidebar-footer {
    justify-content: space-between;
  }
  
  .sidebar-footer-text {
    display: none;
  }
  
  .sidebar.expanded .sidebar-footer-text {
    display: block;
  }

  .sidebar-footer .edit-icon {
    cursor: pointer;
    transition: color 0.2s;
  }
  .sidebar-footer .edit-icon:hover {
    color: #f9fafb;
  }
`;

const Sidebar = ({ currentModule }) => {
  const navigate = useNavigate();
  const [sidebarData, setSidebarData] = useState([]);
  const [expandedModules, setExpandedModules] = useState({});
  const [isExpanded, setIsExpanded] = useState(false);
  const [dragItem, setDragItem] = useState(null);
  const [dragOverItem, setDragOverItem] = useState(null);

  const handleDragStart = (e, type, item, parentId = null) => {
    setDragItem({ type, id: item.id, parentId });
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnter = (e, type, item, parentId = null) => {
    if (!dragItem) return;
    if (dragItem.type !== type) return;
    if (type === 'doctype' && dragItem.parentId !== parentId) return;

    setDragOverItem({ type, id: item.id, parentId });
  };

  const handleDragEnd = async () => {
    if (!dragItem || !dragOverItem) {
      setDragItem(null);
      setDragOverItem(null);
      return;
    }

    if (dragItem.id === dragOverItem.id) {
      setDragItem(null);
      setDragOverItem(null);
      return;
    }

    const newSidebarData = [...sidebarData];

    if (dragItem.type === 'module') {
      const draggedIndex = newSidebarData.findIndex(m => m.id === dragItem.id);
      const overIndex = newSidebarData.findIndex(m => m.id === dragOverItem.id);
      if (draggedIndex > -1 && overIndex > -1) {
        const [movedItem] = newSidebarData.splice(draggedIndex, 1);
        newSidebarData.splice(overIndex, 0, movedItem);
        setSidebarData(newSidebarData);

        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        const headers = { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) };
        fetch(`${API_BASE_URL}/modules/reorder`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ module_ids: newSidebarData.map(m => m.id) })
        }).catch(err => console.error("Reorder modules failed", err));
      }
    } else if (dragItem.type === 'doctype') {
      const moduleIndex = newSidebarData.findIndex(m => m.id === dragItem.parentId);
      if (moduleIndex > -1) {
        const mod = { ...newSidebarData[moduleIndex] };
        const newDoctypes = [...mod.doctypes];
        const draggedIndex = newDoctypes.findIndex(d => d.id === dragItem.id);
        const overIndex = newDoctypes.findIndex(d => d.id === dragOverItem.id);
        if (draggedIndex > -1 && overIndex > -1) {
          const [movedItem] = newDoctypes.splice(draggedIndex, 1);
          newDoctypes.splice(overIndex, 0, movedItem);
          mod.doctypes = newDoctypes;
          newSidebarData[moduleIndex] = mod;
          setSidebarData(newSidebarData);

          const token = localStorage.getItem('token') || localStorage.getItem('access_token');
          const headers = { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) };
          fetch(`${API_BASE_URL}/modules/reorder-doctypes`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ doctype_ids: newDoctypes.map(d => d.id) })
          }).catch(err => console.error("Reorder doctypes failed", err));
        }
      }
    }

    setDragItem(null);
    setDragOverItem(null);
  };

  useEffect(() => {
    const fetchSidebar = async () => {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      try {
        const res = await fetch(`${API_BASE_URL}/modules/sidebar`, { headers });
        if (res.ok) {
          const response = await res.json();
          const isCustomized = response.is_customized;
          const rawData = response.data || [];

          const finalData = isCustomized ? rawData : applyDefaultSidebarOrder(rawData);

          setSidebarData(finalData);

          // Expand all by default initially
          const initialExpanded = {};
          finalData.forEach(mod => {
            initialExpanded[mod.id] = true;
          });
          setExpandedModules(initialExpanded);
        }
      } catch (err) {
        console.error("Failed to fetch sidebar", err);
      }
    };
    fetchSidebar();
  }, []);

  const toggleModule = (id) => {
    if (isExpanded) {
      setExpandedModules(prev => ({
        ...prev,
        [id]: !prev[id]
      }));
    } else {
      setIsExpanded(true);
      setExpandedModules(prev => ({
        ...prev,
        [id]: true
      }));
    }
  };

  const resolveRoute = (modName, dt) => {
    if (dt.route) return dt.route;

    const match = PAGES.find(p => {
      const pTitle = p.title.toLowerCase();
      const dtName = dt.name.toLowerCase();
      return pTitle === dtName || pTitle === dtName + 's' || pTitle === dtName + ' list';
    });

    if (match) return match.path;
    return `/app/${modName}/${dt.name}`;
  };

  return (
    <>
      <style>{sidebarStyles}</style>
      <div className={`sidebar ${isExpanded ? 'expanded' : ''}`}>
        <button className="toggle-btn" onClick={() => setIsExpanded(!isExpanded)} title={isExpanded ? "Collapse Sidebar" : "Expand Sidebar"}>
          {isExpanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>

        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src="/kylecrm.svg" alt="KyleCRM" style={{ height: '24px' }} />
            <h1>KyleCRM</h1>
          </div>
          <p>Sales Management Hub</p>
        </div>
        <div className="nav-items">

          {/* Static Dashboard Item */}
          <div className="nav-item-box">
            <div
              className={`nav-item ${currentModule === 'dashboard' ? 'active' : ''}`}
              onClick={() => navigate('/dashboard')}
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="nav-item-label">Dashboard</span>
            </div>
            {!isExpanded && <div className="tooltip">Dashboard</div>}
          </div>

          <div className="nav-item-box">
            <div
              className={`nav-item ${currentModule === 'calendar' ? 'active' : ''}`}
              onClick={() => navigate('/calendar')}
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="nav-item-label">Calendar</span>
            </div>
            {!isExpanded && <div className="tooltip">Calendar</div>}
          </div>

          {/* Dynamic Module Groups */}
          {sidebarData.map((mod) => (
            <div key={mod.id} className="module-group">
              <div
                className="module-label"
                onClick={() => toggleModule(mod.id)}
                draggable={isExpanded}
                onDragStart={(e) => handleDragStart(e, 'module', mod)}
                onDragEnter={(e) => handleDragEnter(e, 'module', mod)}
                onDragOver={(e) => e.preventDefault()}
                onDragEnd={handleDragEnd}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {(() => {
                    // Default to Grid if no icon is specified or if the specified icon doesn't exist
                    let IconComponent = IconMap.Grid;

                    if (mod.icon && IconMap[mod.icon]) {
                      IconComponent = IconMap[mod.icon];
                    } else if (mod.name.toLowerCase() === 'crm') {
                      IconComponent = IconMap.Briefcase;
                    } else if (mod.name.toLowerCase() === 'sales') {
                      IconComponent = IconMap.TrendingUp;
                    } else if (mod.name.toLowerCase() === 'purchase') {
                      IconComponent = IconMap.ShoppingCart;
                    } else if (mod.name.toLowerCase() === 'team') {
                      IconComponent = IconMap.Users;
                    }

                    return <IconComponent size={16} strokeWidth={2} />;
                  })()}
                  <span className="module-label-text">{mod.label}</span>
                </div>
                <svg
                  className="module-label-icon"
                  width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  style={{ transform: expandedModules[mod.id] ? 'rotate(180deg)' : 'rotate(0deg)' }}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>

              {expandedModules[mod.id] && (
                <div className="module-doctypes">
                  {mod.doctypes.map(dt => (
                    <div key={dt.id} className="nav-item-box">
                      <div
                        className={`nav-item ${currentModule === dt.id ? 'active' : ''}`}
                        onClick={() => navigate(resolveRoute(mod.name, dt))}
                        style={{ paddingLeft: isExpanded ? '40px' : '12px' }}
                        draggable={isExpanded}
                        onDragStart={(e) => { e.stopPropagation(); handleDragStart(e, 'doctype', dt, mod.id); }}
                        onDragEnter={(e) => { e.stopPropagation(); handleDragEnter(e, 'doctype', dt, mod.id); }}
                        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                        onDragEnd={(e) => { e.stopPropagation(); handleDragEnd(); }}
                      >
                        {!isExpanded && (
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '16px', height: '16px', minWidth: '16px' }}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        )}
                        <span className="nav-item-label">{getDoctypeAlias(dt.name)}</span>
                      </div>
                      {!isExpanded && <div className="tooltip">{getDoctypeAlias(dt.name)}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

        </div>
        <div className="sidebar-footer">
          <span className="sidebar-footer-text">v1.2.0</span>
          <svg
            onClick={() => navigate('/modules')}
            className="edit-icon"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
            style={{ width: '16px', height: '16px' }}
            title="Manage Modules"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
