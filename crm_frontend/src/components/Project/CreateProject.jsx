import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const CreateProject = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    series: "PROJ-.####",
    fromTemplate: "",
    projectName: "",
    expectedStartDate: "",
    status: "Open",
    expectedEndDate: "",
    projectType: "",
    priority: "Medium",
    isActive: "Yes",
    department: "",
    percentCompleteMethod: "Task Completion",
    customer: "",
    salesOrder: "",
    estimatedCost: "",
    defaultCostCenter: "",
    company: "",
    collectProgress: false,
    holidayList: "",
    frequencyToCollectProgress: "Hourly",
    fromTime: "",
    toTime: "",
    subject: "",
    message: "",
  });

  const [sections, setSections] = useState({
    customerDetails: true,
    users: true,
    notes: true,
    costing: true,
    monitor: true,
  });

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        if (decoded.company) {
          setFormData((prev) => ({ ...prev, company: decoded.company }));
        }
      } catch (err) {
        console.error("Error decoding token:", err);
      }
    }
  }, []);

  const [users, setUsers] = useState([]);
  const [notesContent, setNotesContent] = useState("");
  const editorRef = useRef(null);

  // Loading & Error States
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleSection = (section) => {
    setSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleAddUserRow = () => {
    setUsers([
      ...users,
      { id: Date.now(), user: "", fullName: "", viewAttachments: false },
    ]);
  };

  const handleUserChange = (id, field, value) => {
    setUsers(
      users.map((u) => (u.id === id ? { ...u, [field]: value } : u))
    );
  };

  const handleRemoveUserRow = (id) => {
    setUsers(users.filter((u) => u.id !== id));
  };

  const execCommand = (cmd) => {
    document.execCommand(cmd, false, null);
    editorRef.current?.focus();
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!formData.projectName || !formData.projectName.trim()) {
      alert("Please enter a Project Name");
      return;
    }

    setIsSubmitting(true);

    const cleanedUsers = users.map(({ user, fullName, viewAttachments }) => ({
      user: user || "",
      fullName: fullName || "",
      viewAttachments: !!viewAttachments
    }));

    const payload = {
      series: formData.series,
      fromTemplate: formData.fromTemplate || null,
      projectName: formData.projectName,
      
      expectedStartDate: formData.expectedStartDate || null,
      expectedEndDate: formData.expectedEndDate || null,
      
      status: formData.status,
      projectType: formData.projectType || null,
      priority: formData.priority,
      isActive: formData.isActive,
      department: formData.department || null,
      percentCompleteMethod: formData.percentCompleteMethod,
      customer: formData.customer || null,
      salesOrder: formData.salesOrder || null,
      notes: notesContent || null,
      
      estimatedCost: formData.estimatedCost ? parseFloat(formData.estimatedCost) : 0.0,
      defaultCostCenter: formData.defaultCostCenter || null,
      company: formData.company,
      
      collectProgress: formData.collectProgress,
      
      holidayList: formData.collectProgress && formData.holidayList ? formData.holidayList : null,
      frequency_to_collect_progress: formData.collectProgress ? formData.frequencyToCollectProgress : "Hourly",
      fromTime: formData.collectProgress && formData.fromTime ? formData.fromTime : null,
      toTime: formData.collectProgress && formData.toTime ? formData.toTime : null,
      subject: formData.collectProgress && formData.subject ? formData.subject : null,
      message: formData.collectProgress && formData.message ? formData.message : null,
      
      users: cleanedUsers
    };

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/create-project`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Project saved successfully into Database!");
        sessionStorage.setItem('newlyCreatedProject', formData.projectName);
        if (location.state && location.state.returnTo) {
          navigate(location.state.returnTo, { state: { ...location.state, newProject: formData.projectName } });
        } else {
          window.location.href = "/projects"; 
        }
      } else {
        console.error("FastAPI Validation Error:", data);
        alert(`Failed to save project: ${JSON.stringify(data.detail)}`);
      }
    } catch (error) {
      console.error("Network Error:", error);
      alert("Could not connect to backend server. Please check if FastAPI is running.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { 
      height: 100%; 
      margin: 0; 
      padding: 0;
      background-color: #f3f7fa; 
      font-family: 'Inter', sans-serif; 
      overflow: hidden;
    }
    #root {
      height: 100%;
    }
    .prj-container { 
      width: 100%; 
      height: 100vh; 
      height: 100dvh; /* For mobile viewport height */
      display: flex; 
      flex-direction: column; 
      background: #f3f7fa; 
      overflow: hidden;
    }
    .prj-topbar { 
      display: flex; 
      justify-content: space-between; 
      align-items: center; 
      padding: 16px 32px; 
      background: #fff; 
      border-bottom: 1px solid #e2e8f0; 
      flex-shrink: 0;
      min-height: 72px;
    }
    .prj-title-area { 
      display: flex; 
      align-items: center; 
      gap: 16px; 
    }
    .prj-menu-icon { 
      font-size: 22px; 
      color: #64748b; 
      cursor: pointer; 
    }
    .prj-title { 
      font-size: 20px; 
      font-weight: 600; 
      color: #1e293b; 
    }
    .prj-badge { 
      background: #fff3cd; 
      color: #856404; 
      font-size: 12px; 
      padding: 4px 12px; 
      border-radius: 4px; 
      font-weight: 500; 
      border: 1px solid #ffeeba; 
    }
    .prj-btn-save { 
      background: #1e293b; 
      color: #fff; 
      border: none; 
      padding: 10px 28px; 
      border-radius: 6px; 
      font-size: 14px; 
      font-weight: 600; 
      cursor: pointer; 
      transition: 0.2s; 
    }
    .prj-btn-save:hover { 
      background: #0f172a; 
    }
    .prj-btn-save:disabled { 
      background: #94a3b8; 
      cursor: not-allowed; 
    }
    .prj-form-area { 
      flex: 1; 
      overflow-y: auto; 
      background: #fff; 
      padding: 32px 40px; 
      box-shadow: 0 1px 3px rgba(0,0,0,0.05); 
    }
    .prj-grid { 
      display: grid; 
      grid-template-columns: 1fr 1fr; 
      gap: 20px 40px; 
      margin-bottom: 28px; 
    }
    .prj-inner-grid { 
      display: grid; 
      grid-template-columns: 1fr 1fr; 
      gap: 20px 40px; 
    }
    .prj-fg { 
      display: flex; 
      flex-direction: column; 
      gap: 6px; 
    }
    .prj-label { 
      font-size: 13px; 
      font-weight: 500; 
      color: #64748b; 
    }
    .prj-star { 
      color: #ef4444; 
    }
    .prj-input, .prj-select, .prj-textarea { 
      width: 100%; 
      height: 40px; 
      padding: 0 12px; 
      border: 1px solid #cbd5e1; 
      border-radius: 6px; 
      font-family: 'Inter', sans-serif; 
      font-size: 14px; 
      color: #1e293b; 
      background: #fff; 
      outline: none; 
      transition: border-color 0.2s; 
    }
    .prj-textarea { 
      height: 80px; 
      padding: 8px 12px; 
      resize: vertical; 
    }
    .prj-input:focus, .prj-select:focus, .prj-textarea:focus { 
      border-color: #3b82f6; 
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1); 
    }
    .prj-section { 
      margin-bottom: 28px; 
      border-top: 1px solid #f1f5f9; 
      padding-top: 28px; 
    }
    .prj-section-header { 
      display: flex; 
      align-items: center; 
      gap: 10px; 
      font-size: 15px; 
      font-weight: 600; 
      color: #1e293b; 
      margin-bottom: 18px; 
      cursor: pointer; 
      user-select: none; 
    }
    .prj-chevron { 
      font-size: 14px; 
      color: #94a3b8; 
      transition: transform 0.2s; 
    }
    .prj-chevron.collapsed { 
      transform: rotate(-90deg); 
    }
    .prj-section-desc { 
      font-size: 13px; 
      color: #64748b; 
      margin-top: -10px; 
      margin-bottom: 14px; 
    }
    .prj-table-wrap { 
      border: 1px solid #cbd5e1; 
      border-radius: 6px; 
      overflow-x: auto; 
      margin-bottom: 14px; 
    }
    .prj-table { 
      width: 100%; 
      border-collapse: collapse; 
      min-width: 600px; 
    }
    .prj-table th { 
      background: #f8fafc; 
      padding: 12px 14px; 
      text-align: left; 
      font-size: 13px; 
      font-weight: 500; 
      color: #64748b; 
      border-bottom: 1px solid #cbd5e1; 
      border-right: 1px solid #cbd5e1; 
      white-space: nowrap; 
    }
    .prj-table th:last-child { 
      border-right: none; 
    }
    .prj-table td { 
      padding: 10px 14px; 
      border-bottom: 1px solid #e2e8f0; 
      border-right: 1px solid #e2e8f0; 
      font-size: 14px; 
    }
    .prj-table td:last-child { 
      border-right: none; 
    }
    .prj-table tr:last-child td { 
      border-bottom: none; 
    }
    .prj-table-input { 
      width: 100%; 
      border: none; 
      outline: none; 
      font-size: 14px; 
      font-family: 'Inter', sans-serif; 
      background: transparent; 
      padding: 4px 0;
    }
    .prj-nodata { 
      text-align: center; 
      padding: 40px; 
      color: #94a3b8; 
      font-size: 14px; 
    }
    .prj-btn-ghost { 
      background: #fff; 
      border: 1px solid #cbd5e1; 
      padding: 8px 16px; 
      border-radius: 4px; 
      font-size: 13px; 
      font-weight: 500; 
      cursor: pointer; 
      color: #475569; 
      transition: 0.2s;
    }
    .prj-btn-ghost:hover { 
      background: #f8fafc; 
      border-color: #94a3b8;
    }
    .prj-editor-wrap { 
      border: 1px solid #cbd5e1; 
      border-radius: 6px; 
      overflow: hidden; 
      background: #fff; 
    }
    .prj-toolbar { 
      background: #f8fafc; 
      padding: 10px 12px; 
      border-bottom: 1px solid #cbd5e1; 
      display: flex; 
      gap: 6px; 
      flex-wrap: wrap; 
    }
    .prj-tool-btn { 
      background: transparent; 
      border: none; 
      padding: 4px 10px; 
      border-radius: 4px; 
      cursor: pointer; 
      font-size: 14px; 
      color: #475569; 
      transition: 0.2s;
    }
    .prj-tool-btn:hover { 
      background: #e2e8f0; 
    }
    .prj-editor-content { 
      min-height: 180px; 
      padding: 14px; 
      outline: none; 
      font-size: 14px; 
      color: #1e293b; 
      line-height: 1.6;
    }
    .prj-checkbox-wrap { 
      display: flex; 
      align-items: center; 
      gap: 10px; 
      font-size: 14px; 
      color: #1e293b; 
    }
    .prj-hint { 
      font-size: 12px; 
      color: #64748b; 
      margin-top: 4px;
    }
    @media (max-width: 768px) { 
      .prj-grid, .prj-inner-grid { 
        grid-template-columns: 1fr; 
        gap: 16px; 
      }
      .prj-topbar { 
        padding: 12px 16px; 
        flex-wrap: wrap;
        gap: 12px;
        min-height: 64px;
      }
      .prj-form-area { 
        padding: 16px; 
      }
      .prj-title { 
        font-size: 17px; 
      }
      .prj-btn-save { 
        padding: 8px 20px; 
        font-size: 13px;
      }
    }
    @media (max-width: 480px) { 
      .prj-topbar { 
        padding: 10px 12px; 
        flex-direction: column;
        align-items: stretch;
        gap: 10px;
      }
      .prj-title-area { 
        justify-content: space-between;
      }
      .prj-form-area { 
        padding: 12px; 
      }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="prj-container">
        
        {/* Top Navigation / Header */}
        <div className="prj-topbar">
          <div className="prj-title-area">
            <span className="prj-menu-icon">=</span>
            <span className="prj-title">New Project</span>
            <span className="prj-badge">Not Saved</span>
          </div>
          <button 
            type="button" 
            className="prj-btn-save" 
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : "Save"}
          </button>
        </div>

        {/* Form Body */}
        <div className="prj-form-area">
          <form onSubmit={handleSubmit}>
            
            {/* General Fields (Top Level) */}
            <div className="prj-grid">
              <div className="prj-fg">
                <label className="prj-label">Series <span className="prj-star">*</span></label>
                <select className="prj-select" name="series" value={formData.series} onChange={handleChange}>
                  <option value="PROJ-.####">PROJ-.####</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>
              <div className="prj-fg">
                <label className="prj-label">From Template</label>
                <input type="text" className="prj-input" name="fromTemplate" value={formData.fromTemplate} onChange={handleChange} />
              </div>

              <div className="prj-fg">
                <label className="prj-label">Project Name <span className="prj-star">*</span></label>
                <input type="text" className="prj-input" name="projectName" value={formData.projectName} onChange={handleChange} required />
              </div>
              <div className="prj-fg">
                <label className="prj-label">Expected Start Date</label>
                <input type="date" className="prj-input" name="expectedStartDate" value={formData.expectedStartDate} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
              </div>

              <div className="prj-fg">
                <label className="prj-label">Status</label>
                <select className="prj-select" name="status" value={formData.status} onChange={handleChange}>
                  <option value="Open">Open</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div className="prj-fg">
                <label className="prj-label">Expected End Date</label>
                <input type="date" className="prj-input" name="expectedEndDate" value={formData.expectedEndDate} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
              </div>

              <div className="prj-fg">
                <label className="prj-label">Project Type</label>
                <input type="text" className="prj-input" name="projectType" value={formData.projectType} onChange={handleChange} />
              </div>
              <div className="prj-fg">
                <label className="prj-label">Priority</label>
                <select className="prj-select" name="priority" value={formData.priority} onChange={handleChange}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="prj-fg">
                <label className="prj-label">Is Active</label>
                <select className="prj-select" name="isActive" value={formData.isActive} onChange={handleChange}>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
              <div className="prj-fg">
                <label className="prj-label">Department</label>
                <input type="text" className="prj-input" name="department" value={formData.department} onChange={handleChange} />
              </div>

              <div className="prj-fg">
                <label className="prj-label">% Complete Method</label>
                <select className="prj-select" name="percentCompleteMethod" value={formData.percentCompleteMethod} onChange={handleChange}>
                  <option value="Task Completion">Task Completion</option>
                  <option value="Task Progress">Task Progress</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>
            </div>

            {/* {getDoctypeAlias('Customer')} Details Section */}
            <div className="prj-section">
              <div className="prj-section-header" onClick={() => toggleSection("customerDetails")}>
                <span> {getDoctypeAlias('Customer')} Details </span>
                <span className={`prj-chevron ${!sections.customerDetails ? "collapsed" : ""}`}>^</span>
              </div>
              {sections.customerDetails && (
                <div className="prj-grid">
                  <div className="prj-fg">
                    <label className="prj-label">Customer</label>
                    <input type="text" className="prj-input" name="customer" value={formData.customer} onChange={handleChange} />
                  </div>
                  <div className="prj-fg">
                    <label className="prj-label">Sales Order</label>
                    <input type="text" className="prj-input" name="salesOrder" value={formData.salesOrder} onChange={handleChange} />
                  </div>
                </div>
              )}
            </div>

            {/* Users Section */}
            <div className="prj-section">
              <div className="prj-section-header" onClick={() => toggleSection("users")}>
                <span>Users</span>
                <span className={`prj-chevron ${!sections.users ? "collapsed" : ""}`}>^</span>
              </div>
              {sections.users && (
                <>
                  <p className="prj-section-desc">Project will be accessible on the website to these users</p>
                  <div className="prj-table-wrap">
                    <table className="prj-table">
                      <thead>
                        <tr>
                          <th style={{ width: 40 }}><input type="checkbox" /></th>
                          <th style={{ width: 40 }}>No.</th>
                          <th>User <span className="prj-star">*</span></th>
                          <th>Full Name</th>
                          <th style={{ width: 120 }}>View attachments</th>
                          <th style={{ width: 40, textAlign: 'center' }}>✕</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="prj-nodata">
                              <div style={{ fontSize: 28, marginBottom: 8 }}>⚠️</div>
                              No Data
                            </td>
                          </tr>
                        ) : (
                          users.map((u, idx) => (
                            <tr key={u.id}>
                              <td><input type="checkbox" /></td>
                              <td style={{ color: "#64748b" }}>{idx + 1}</td>
                              <td><input type="text" className="prj-table-input" placeholder="Select User" value={u.user} onChange={(e) => handleUserChange(u.id, "user", e.target.value)} /></td>
                              <td><input type="text" className="prj-table-input" value={u.fullName} onChange={(e) => handleUserChange(u.id, "fullName", e.target.value)} /></td>
                              <td style={{ textAlign: 'center' }}><input type="checkbox" checked={u.viewAttachments} onChange={(e) => handleUserChange(u.id, "viewAttachments", e.target.checked)} /></td>
                              <td style={{ textAlign: 'center' }}><button type="button" onClick={() => handleRemoveUserRow(u.id)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '16px' }}>✕</button></td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  <button type="button" className="prj-btn-ghost" onClick={handleAddUserRow}>Add Row</button>
                </>
              )}
            </div>

            {/* Notes Section */}
            <div className="prj-section">
              <div className="prj-section-header" onClick={() => toggleSection("notes")}>
                <span>Notes</span>
                <span className={`prj-chevron ${!sections.notes ? "collapsed" : ""}`}>^</span>
              </div>
              {sections.notes && (
                <div className="prj-editor-wrap">
                  <div className="prj-toolbar">
                    <span className="prj-tool-btn" style={{ fontWeight: 600 }}>Normal ?</span>
                    <span style={{ borderRight: '1px solid #cbd5e1', margin: '0 4px' }}></span>
                    <button type="button" className="prj-tool-btn" onClick={() => execCommand("bold")}><b>B</b></button>
                    <button type="button" className="prj-tool-btn" onClick={() => execCommand("italic")}><i>I</i></button>
                    <button type="button" className="prj-tool-btn" onClick={() => execCommand("underline")}><u>U</u></button>
                    <button type="button" className="prj-tool-btn" onClick={() => execCommand("strikeThrough")}><s>S</s></button>
                    <span style={{ borderRight: '1px solid #cbd5e1', margin: '0 4px' }}></span>
                    <button type="button" className="prj-tool-btn" onClick={() => execCommand("insertUnorderedList")}>— List</button>
                    <button type="button" className="prj-tool-btn" onClick={() => execCommand("insertOrderedList")}>1. List</button>
                  </div>
                  <div
                    className="prj-editor-content"
                    contentEditable
                    ref={editorRef}
                    onInput={(e) => setNotesContent(e.currentTarget.innerHTML)}
                  ></div>
                </div>
              )}
            </div>

            {/* Costing and Billing Section */}
            <div className="prj-section">
              <div className="prj-section-header" onClick={() => toggleSection("costing")}>
                <span>Costing and Billing</span>
                <span className={`prj-chevron ${!sections.costing ? "collapsed" : ""}`}>^</span>
              </div>
              {sections.costing && (
                <div className="prj-grid">
                  <div className="prj-fg">
                    <label className="prj-label">Estimated Cost</label>
                    <input type="number" className="prj-input" name="estimatedCost" value={formData.estimatedCost} onChange={handleChange} />
                  </div>
                  <div className="prj-fg">
                    <label className="prj-label">Default Cost Center</label>
                    <input type="text" className="prj-input" name="defaultCostCenter" value={formData.defaultCostCenter} onChange={handleChange} />
                  </div>
                  <div className="prj-fg" style={{ gridColumn: "1 / -1" }}>
                    <label className="prj-label">Company <span className="prj-star">*</span></label>
                    <input type="text" className="prj-input" name="company" value={formData.company} onChange={handleChange} required />
                  </div>
                </div>
              )}
            </div>

            {/* Monitor Progress Section */}
            <div className="prj-section" style={{ borderBottom: 'none' }}>
              <div className="prj-section-header" onClick={() => toggleSection("monitor")}>
                <span>Monitor Progress</span>
                <span className={`prj-chevron ${!sections.monitor ? "collapsed" : ""}`}>^</span>
              </div>
              
              {sections.monitor && (
                <div>
                  <label className="prj-checkbox-wrap">
                    <input type="checkbox" name="collectProgress" checked={formData.collectProgress} onChange={handleChange} />
                    Collect Progress
                  </label>

                  {/* Conditional Fields shown when Collect Progress is ticked */}
                  {formData.collectProgress && (
                    <div className="prj-inner-grid" style={{ marginTop: '20px' }}>
                      
                      {/* Left Side Column */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="prj-fg">
                          <label className="prj-label">Holiday List</label>
                          <input type="text" className="prj-input" name="holidayList" value={formData.holidayList} onChange={handleChange} />
                        </div>
                        <div className="prj-fg">
                          <label className="prj-label">Frequency To Collect Progress</label>
                          <select className="prj-select" name="frequencyToCollectProgress" value={formData.frequencyToCollectProgress} onChange={handleChange}>
                            <option value="Hourly">Hourly</option>
                            <option value="Daily">Daily</option>
                            <option value="Weekly">Weekly</option>
                          </select>
                        </div>
                        <div className="prj-fg">
                          <label className="prj-label">From Time</label>
                          <input type="time" className="prj-input" name="fromTime" value={formData.fromTime} onChange={handleChange} />
                        </div>
                        <div className="prj-fg">
                          <label className="prj-label">To Time</label>
                          <input type="time" className="prj-input" name="toTime" value={formData.toTime} onChange={handleChange} />
                        </div>
                      </div>

                      {/* Right Side Column */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="prj-fg">
                          <label className="prj-label">Subject <span className="prj-star">*</span></label>
                          <input type="text" className="prj-input" name="subject" value={formData.subject} onChange={handleChange} required={formData.collectProgress} />
                        </div>
                        <div className="prj-fg">
                          <label className="prj-label">Message <span className="prj-star">*</span></label>
                          <textarea className="prj-textarea" name="message" value={formData.message} onChange={handleChange} required={formData.collectProgress} />
                          <span className="prj-hint">Message will be sent to the users to get their status on the Project</span>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreateProject;





