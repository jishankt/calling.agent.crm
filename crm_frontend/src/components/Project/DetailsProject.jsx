import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const DetailProject = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);

  // Form State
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

  const [users, setUsers] = useState([]);
  const [notesContent, setNotesContent] = useState("");
  
  // Loading & Submitting States
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error("Failed to fetch project details");
        
        const data = await response.json();
        

        setFormData({
          series: data.series || "PROJ-.####",
          fromTemplate: data.fromTemplate || data.from_template || "",
          projectName: data.projectName || data.project_name || "",
          expectedStartDate: data.expectedStartDate || data.expected_start_date || "",
          status: data.status || "Open",
          expectedEndDate: data.expectedEndDate || data.expected_end_date || "",
          projectType: data.projectType || data.project_type || "",
          priority: data.priority || "Medium",
          isActive: data.isActive || data.is_active || "Yes",
          department: data.department || "",
          percentCompleteMethod: data.percentCompleteMethod || data.percent_complete_method || "Task Completion",
          customer: data.customer || "",
          salesOrder: data.salesOrder || data.sales_order || "",
          estimatedCost: data.estimatedCost || data.estimated_cost || "",
          defaultCostCenter: data.defaultCostCenter || data.default_cost_center || "",
          company: data.company || "",
          collectProgress: data.collectProgress || data.collect_progress || false,
          holidayList: data.holidayList || data.holiday_list || "",
          frequencyToCollectProgress: data.frequencyToCollectProgress || data.frequency_to_collect_progress || "Hourly",
          fromTime: data.fromTime || data.from_time || "",
          toTime: data.toTime || data.to_time || "",
          subject: data.subject || "",
          message: data.message || "",
        });

        const fetchedNotes = data.notes || "";
        setNotesContent(fetchedNotes);
        if (editorRef.current) {
          editorRef.current.innerHTML = fetchedNotes;
        }

        if (data.users && Array.isArray(data.users)) {
          const mappedUsers = data.users.map((u, index) => ({
            id: u.id || Date.now() + index, 
            user: u.user || "",
            fullName: u.fullName || u.full_name || "",
            viewAttachments: u.viewAttachments || u.view_attachments || false
          }));
          setUsers(mappedUsers);
        }

        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching project:", error);
        alert("Failed to load project details.");
        setIsLoading(false);
      }
    };

    if (id) {
      fetchProjectDetails();
    }
  }, [id]);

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
    setUsers([...users, { id: Date.now(), user: "", fullName: "", viewAttachments: false }]);
  };

  const handleUserChange = (id, field, value) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, [field]: value } : u)));
  };

  const handleRemoveUserRow = (id) => {
    setUsers(users.filter((u) => u.id !== id));
  };

  const execCommand = (cmd) => {
    document.execCommand(cmd, false, null);
    editorRef.current?.focus();
  };

  const handleUpdate = async (e) => {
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
      frequencyToCollectProgress: formData.collectProgress ? formData.frequencyToCollectProgress : "Hourly",
      fromTime: formData.collectProgress && formData.fromTime ? formData.fromTime : null,
      toTime: formData.collectProgress && formData.toTime ? formData.toTime : null,
      subject: formData.collectProgress && formData.subject ? formData.subject : null,
      message: formData.collectProgress && formData.message ? formData.message : null,
      users: cleanedUsers
    };

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Project updated successfully!");
        navigate("/projects");
      } else {
        console.error("Update Error Details:", data);
        alert(`Failed to update project: ${JSON.stringify(data.detail)}`);
      }
    } catch (error) {
      console.error("Network Error:", error);
      alert("Could not connect to backend server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    Body { background-color: #f3f7fa; font-family: 'Inter', sans-serif; }
    .prj-container { max-width: 1200px; margin: 20px auto; display: flex; flex-direction: column; height: calc(100vh - 40px); background: #f3f7fa; }
    .prj-topbar { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: #fff; border-bottom: 1px solid #e2e8f0; border-top-left-radius: 8px; border-top-right-radius: 8px; }
    .prj-title-area { display: flex; align-items: center; gap: 12px; }
    .prj-menu-icon { font-size: 20px; color: #64748b; cursor: pointer; }
    .prj-title { font-size: 18px; font-weight: 600; color: #1e293b; }
    .prj-badge-edit { background: #dbeafe; color: #1e40af; font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: 500; border: 1px solid #bfdbfe; }
    .prj-btn-save { background: #1e293b; color: #fff; border: none; padding: 8px 20px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: 0.2s; }
    .prj-btn-save:hover { background: #0f172a; }
    .prj-btn-save:disabled { background: #94a3b8; cursor: not-allowed; }
    .prj-form-area { flex: 1; overflow-y: auto; background: #fff; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .prj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 32px; margin-bottom: 24px; }
    .prj-inner-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 32px; }
    .prj-fg { display: flex; flex-direction: column; gap: 6px; }
    .prj-label { font-size: 12px; font-weight: 500; color: #64748b; }
    .prj-star { color: #ef4444; }
    .prj-input, .prj-select, .prj-textarea { width: 100%; height: 36px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-family: 'Inter', sans-serif; font-size: 13px; color: #1e293b; background: #fff; outline: none; transition: border-color 0.2s; }
    .prj-textarea { height: 80px; padding: 8px 12px; resize: vertical; }
    .prj-section { margin-bottom: 24px; border-top: 1px solid #f1f5f9; padding-top: 24px; }
    .prj-section-header { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 16px; cursor: pointer; user-select: none; }
    .prj-chevron { font-size: 12px; color: #94a3b8; transition: transform 0.2s; }
    .prj-chevron.collapsed { transform: rotate(-90deg); }
    .prj-section-desc { font-size: 12px; color: #64748b; margin-top: -10px; margin-bottom: 12px; }
    .prj-table-wrap { border: 1px solid #cbd5e1; border-radius: 6px; overflow-x: auto; margin-bottom: 12px; }
    .prj-table { width: 100%; border-collapse: collapse; min-width: 600px; }
    .prj-table th { background: #f8fafc; padding: 10px 12px; text-align: left; font-size: 12px; font-weight: 500; color: #64748b; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #cbd5e1; white-space: nowrap; }
    .prj-table td { padding: 8px 12px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; font-size: 13px; }
    .prj-table-input { width: 100%; border: none; outline: none; font-size: 13px; font-family: 'Inter', sans-serif; background: transparent; }
    .prj-nodata { text-align: center; padding: 32px; color: #94a3b8; font-size: 13px; }
    .prj-btn-ghost { background: #fff; border: 1px solid #cbd5e1; padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; color: #475569; }
    .prj-editor-wrap { border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden; background: #fff; }
    .prj-toolbar { background: #f8fafc; padding: 8px; border-bottom: 1px solid #cbd5e1; display: flex; gap: 4px; flex-wrap: wrap; }
    .prj-tool-btn { background: transparent; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 13px; color: #475569; }
    .prj-editor-content { min-height: 150px; padding: 12px; outline: none; font-size: 13px; color: #1e293b; }
    .prj-checkbox-wrap { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #1e293b; }
    .prj-hint { font-size: 11px; color: #64748b; }
    .prj-loading { display: flex; justify-content: center; align-items: center; height: 100%; font-size: 16px; color: #64748b; }
  `;

  if (isLoading) {
    return (
      <div className="prj-container">
        <style>{css}</style>
        <div className="prj-loading">Fetching {getDoctypeAlias('Project')} Details...</div>
      </div>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="prj-container">
        
        {/* Top Navigation */}
        <div className="prj-topbar">
          <div className="prj-title-area">
            <span className="prj-menu-icon" onClick={() => navigate("/projects")}>✕</span>
            <span className="prj-title">{formData.projectName}</span>
            <span className="prj-badge-edit">Editing</span>
          </div>
          <button 
            type="button" 
            className="prj-btn-save" 
            onClick={handleUpdate}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Updating..." : "Update Details"}
          </button>
        </div>

        {/* Form Body */}
        <div className="prj-form-area">
          <form onSubmit={handleUpdate}>
            {/* General Fields */}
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

            {/* {getDoctypeAlias('Customer')} Details */}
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
                  <div className="prj-table-wrap">
                    <table className="prj-table">
                      <thead>
                        <tr>
                          <th style={{ width: 40 }}>No.</th>
                          <th>User <span className="prj-star">*</span></th>
                          <th>Full Name</th>
                          <th style={{ width: 120 }}>View attachments</th>
                          <th style={{ width: 40, textAlign: 'center' }}>✕</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.length === 0 ? (
                          <tr><td colSpan="5" className="prj-nodata">No Data</td></tr>
                        ) : (
                          users.map((u, idx) => (
                            <tr key={u.id}>
                              <td style={{ color: "#64748b" }}>{idx + 1}</td>
                              <td><input type="text" className="prj-table-input" value={u.user} onChange={(e) => handleUserChange(u.id, "user", e.target.value)} /></td>
                              <td><input type="text" className="prj-table-input" value={u.fullName} onChange={(e) => handleUserChange(u.id, "fullName", e.target.value)} /></td>
                              <td style={{ textAlign: 'center' }}><input type="checkbox" checked={u.viewAttachments} onChange={(e) => handleUserChange(u.id, "viewAttachments", e.target.checked)} /></td>
                              <td style={{ textAlign: 'center' }}><button type="button" onClick={() => handleRemoveUserRow(u.id)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}>✕</button></td>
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
                    <button type="button" className="prj-tool-btn" onClick={() => execCommand("bold")}><b>B</b></button>
                    <button type="button" className="prj-tool-btn" onClick={() => execCommand("italic")}><i>I</i></button>
                    <button type="button" className="prj-tool-btn" onClick={() => execCommand("underline")}><u>U</u></button>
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

                  {formData.collectProgress && (
                    <div className="prj-inner-grid" style={{ marginTop: '20px' }}>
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
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="prj-fg">
                          <label className="prj-label">Subject <span className="prj-star">*</span></label>
                          <input type="text" className="prj-input" name="subject" value={formData.subject} onChange={handleChange} required={formData.collectProgress} />
                        </div>
                        <div className="prj-fg">
                          <label className="prj-label">Message <span className="prj-star">*</span></label>
                          <textarea className="prj-textarea" name="message" value={formData.message} onChange={handleChange} required={formData.collectProgress} />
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

export default DetailProject;




