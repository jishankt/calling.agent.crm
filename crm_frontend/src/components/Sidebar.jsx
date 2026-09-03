import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from '../config';
import { PAGES } from './navbar/Navbar';

const sidebarStyles = `
  .sidebar {
    width: 260px;
    height: 100%;
    background: #111827;
    color: #9ca3af;
    display: flex;
    flex-direction: column;
    border-right: 1px solid #1f2937;
    transition: all 0.3s ease;
    flex-shrink: 0;
    z-index: 100;
  }

  .sidebar-header {
    padding: 32px 24px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    border-bottom: 1px solid #1f2937;
  }

  .sidebar-header h1 {
    font-family: 'Sora', sans-serif;
    font-size: 20px;
    font-weight: 700;
    color: #f9fafb;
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
    background: #374151;
    border-radius: 10px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 14px;
    font-weight: 500;
    position: relative;
    border: 1px solid transparent;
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
  }

  .nav-item.active svg {
    color: #ffffff;
  }

  .module-group {
    margin-top: 16px;
    margin-bottom: 8px;
  }
  
  .module-label {
    padding: 8px 16px 8px 16px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #6b7280;
    letter-spacing: 0.5px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: color 0.2s;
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
    justify-content: space-between;
    align-items: center;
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
          const data = await res.json();
          setSidebarData(data || []);

          // Expand all by default initially
          const initialExpanded = {};
          (data || []).forEach(mod => {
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
    setExpandedModules(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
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
      <div className="sidebar">
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src="/kylecrm.svg" alt="KyleCRM" style={{ height: '24px' }} />
            <h1>KyleCRM</h1>
          </div>
          <p>Sales Management Hub</p>
        </div>
        <div className="nav-items">

          {/* Static Dashboard Item */}
          <div
            className={`nav-item ${currentModule === 'dashboard' ? 'active' : ''}`}
            onClick={() => navigate('/dashboard')}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span>Dashboard</span>
          </div>

          <div
            className={`nav-item ${currentModule === 'calendar' ? 'active' : ''}`}
            onClick={() => navigate('/calendar')}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Calendar</span>
          </div>

          {/* Dynamic Module Groups */}
          {sidebarData.map((mod) => (
            <div key={mod.id} className="module-group">
              <div
                className="module-label"
                onClick={() => toggleModule(mod.id)}
                draggable
                onDragStart={(e) => handleDragStart(e, 'module', mod)}
                onDragEnter={(e) => handleDragEnter(e, 'module', mod)}
                onDragOver={(e) => e.preventDefault()}
                onDragEnd={handleDragEnd}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {mod.name.toLowerCase() === 'crm' ? (
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                  ) : mod.name.toLowerCase() === 'sales' ? (
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                  ) : mod.name.toLowerCase() === 'purchase' ? (
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                  ) : mod.name.toLowerCase() === 'team' ? (
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                  ) : (
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /></svg>
                  )}
                  <span>{mod.label}</span>
                </div>
                <svg
                  width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  style={{ transform: expandedModules[mod.id] ? 'rotate(180deg)' : 'rotate(0deg)' }}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>

              {expandedModules[mod.id] && (
                <div className="module-doctypes">
                  {mod.doctypes.map(dt => (
                    <div
                      key={dt.id}
                      className={`nav-item ${currentModule === dt.id ? 'active' : ''}`}
                      onClick={() => navigate(resolveRoute(mod.name, dt))}
                      style={{ paddingLeft: '40px' }}
                      draggable
                      onDragStart={(e) => { e.stopPropagation(); handleDragStart(e, 'doctype', dt, mod.id); }}
                      onDragEnter={(e) => { e.stopPropagation(); handleDragEnter(e, 'doctype', dt, mod.id); }}
                      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                      onDragEnd={(e) => { e.stopPropagation(); handleDragEnd(); }}
                    >
                      <span>{dt.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

        </div>
        <div className="sidebar-footer">
          <span>v1.2.0</span>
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
