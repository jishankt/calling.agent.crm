import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import SearchableSelect from '../common/SearchableSelect';
import { getDoctypeEndpoint, getDoctypeLabel, getDoctypeRoute, getDoctypeFromFieldname, formatDoctypeName } from '../../utils/doctypeHelper';

const DetailDataImport = () => {
  const [doctypes, setDoctypes] = useState([]);
  const { id } = useParams(); // E.g., '123' or document name
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = React.useRef(null);

  const [formData, setFormData] = useState({
    document_type: '',
    import_type: '',
    dont_send_emails: true,
    google_sheets_url: '',
    status: '',
    file_path: ''
  });

  const [excelHeaders, setExcelHeaders] = useState([]);
  const [doctypeFields, setDoctypeFields] = useState([]);
  const [fieldMapping, setFieldMapping] = useState({});

  // Export Modal State
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportFileType, setExportFileType] = useState('CSV');
  const [exportType, setExportType] = useState('Blank Template');
  const [selectedFields, setSelectedFields] = useState([]);
  const [activeSelection, setActiveSelection] = useState('mandatory');
  const [exportFilters, setExportFilters] = useState([]);
  const [fieldOptions, setFieldOptions] = useState({});
  const [recordCount, setRecordCount] = useState(null);

  // Restore state if returning from a creation page
  useEffect(() => {
    const savedStateStr = sessionStorage.getItem('dataImportModalState');
    if (savedStateStr) {
      try {
        const savedState = JSON.parse(savedStateStr);
        setIsExportModalOpen(savedState.isExportModalOpen || false);
        if (savedState.exportFileType) setExportFileType(savedState.exportFileType);
        if (savedState.exportType) setExportType(savedState.exportType);
        if (savedState.selectedFields) setSelectedFields(savedState.selectedFields);
        if (savedState.activeSelection) setActiveSelection(savedState.activeSelection);
        if (savedState.exportFilters) setExportFilters(savedState.exportFilters);
      } catch (e) {
        console.error("Error restoring modal state", e);
      }
      sessionStorage.removeItem('dataImportModalState');
    }
  }, []);

  useEffect(() => {
    const fetchCount = async () => {
      if (!isExportModalOpen || !formData.document_type || exportType === 'Blank Template') {
        setRecordCount(null);
        return;
      }
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const payload = {
          document_type: formData.document_type,
          file_type: exportFileType,
          export_type: exportType,
          fields: selectedFields,
          ...(exportType === 'Filtered Records' ? { filters: exportFilters.filter(f => f.value !== '').map(f => ({ ...f, value: String(f.value) })) } : {})
        };
        const res = await axios.post(`${API_BASE_URL}/data-imports/count-records`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRecordCount(res.data.count);
      } catch (err) {
        if (err.response && err.response.data) {
          if (err.response.data instanceof Blob) {
            err.response.data.text().then(text => console.error("Count Validation Error:", text));
          } else {
            console.error("Count Validation Error:", err.response.data);
          }
        }
        console.error("Failed to fetch record count:", err);
      }
    };
    
    // Add debounce to avoid spamming the API while typing
    const timeoutId = setTimeout(() => {
      fetchCount();
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [exportFilters, formData.document_type, exportType, isExportModalOpen, selectedFields, exportFileType]);

  const handleAddFilter = () => {
    setExportFilters([...exportFilters, { field: doctypeFields[0]?.fieldname || '', operator: 'Equals', value: '' }]);
  };

  const handleRemoveFilter = (index) => {
    const newFilters = [...exportFilters];
    newFilters.splice(index, 1);
    setExportFilters(newFilters);
  };

  const fetchOptionsForDocType = async (doctype, fieldname) => {
    if (fieldOptions[fieldname]) return; // already fetched
    
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");

      if (fieldname === 'series') {
        const res = await axios.get(`${API_BASE_URL}/naming-series-setup/${doctype}`, { headers: { Authorization: `Bearer ${token}` } });
        const seriesStr = res.data.series_list || "";
        const seriesArray = seriesStr.split('\n').map(s => s.trim()).filter(s => s !== "");
        const options = seriesArray.map(s => ({ value: s, label: s }));
        setFieldOptions(prev => ({ ...prev, [fieldname]: options }));
        return;
      }

      const path = getDoctypeEndpoint(doctype);
      if (!path) return;

      const res = await axios.get(`${API_BASE_URL}/${path}`, { headers: { Authorization: `Bearer ${token}` } });
      let data = res.data;
      if (data && data.items) data = data.items;
      else if (data && data.data) data = data.data;
      else if (data && data[path]) data = data[path];
      else if (data && Array.isArray(data)) data = data;
      else data = [];

      const options = data.map(item => {
        let lbl = getDoctypeLabel(item, doctype);
        if (doctype === 'Address') {
          lbl = item.address_title ? `${item.address_title} - ${item.address_type || ''}\n${item.country || ''}`.trim() : lbl;
        }
        
        // If the user is specifically filtering a code field (like item_code), show the actual code!
        if (fieldname && fieldname.endsWith('_code') && item[fieldname]) {
            lbl = item[fieldname];
        }
        
        let val = item.id || item.item_code || item.customer_code || item.supplier_code || item.name || item.series || lbl;
        if (fieldname && (fieldname.endsWith('_name') || fieldname.endsWith('Name'))) {
            val = item[fieldname] || lbl;
        }

        return {
          value: val,
          label: lbl || item.id
        };
      });
      setFieldOptions(prev => ({ ...prev, [fieldname]: options }));
    } catch (e) {
      console.warn("Could not fetch options for " + doctype, e);
    }
  };

  const handleFilterChange = (index, key, value) => {
    const newFilters = [...exportFilters];
    newFilters[index][key] = value;

    if (key === 'field') {
      const fieldMeta = doctypeFields.find(f => f.fieldname === value);
      
      let forcedLink = null;
      if (fieldMeta && fieldMeta.fieldtype === 'Link' && fieldMeta.options) {
        forcedLink = fieldMeta.options;
      } else {
        forcedLink = getDoctypeFromFieldname(value);
      }
      
      if (value === 'id' || value === 'name' || value === 'series') {
        fetchOptionsForDocType(formData.document_type, value);
      } else if (forcedLink) {
        fetchOptionsForDocType(forcedLink, value);
      }
    }

    setExportFilters(newFilters);
  };

  const handleClearFilters = () => {
    setExportFilters([]);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  useEffect(() => {
    const fetchDoctypes = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const res = await axios.get(`${API_BASE_URL}/system/doctypes`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data && res.data.doctypes) {
          const options = res.data.doctypes.map(dt => ({ value: dt, label: dt }));
          setDoctypes(options);
        }
      } catch (error) {
        console.error("Error fetching doctypes:", error);
      }
    };

    const fetchImportDetails = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const res = await axios.get(`${API_BASE_URL}/data-imports/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data) {
          setFormData(res.data);
          if (res.data.excel_headers) setExcelHeaders(res.data.excel_headers);

          if (res.data.document_type) {
            try {
              const schemaRes = await axios.get(`${API_BASE_URL}/system/schema/${res.data.document_type}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (schemaRes.data && schemaRes.data.fields) {
                const fetchedFields = schemaRes.data.fields;
                const fieldsWithId = [
                  { fieldname: 'id', label: 'ID', fieldtype: 'Link', options: res.data.document_type || formData.document_type, required: true },
                  ...fetchedFields
                ];
                setDoctypeFields(fieldsWithId);

                if (res.data.field_mapping) {
                  setFieldMapping(res.data.field_mapping);
                } else if (res.data.excel_headers) {
                  const initialMapping = {};
                  res.data.excel_headers.forEach(header => {
                    const matchedField = schemaRes.data.fields.find(f =>
                      f.label.toLowerCase() === header.toLowerCase() ||
                      f.fieldname.toLowerCase() === header.toLowerCase()
                    );
                    initialMapping[header] = matchedField ? matchedField.fieldname : "";
                  });
                  setFieldMapping(initialMapping);
                }
              }
            } catch (err) {
              console.error("Error fetching schema:", err);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching import details:", error);
      }
    };

    fetchDoctypes();
    if (id) fetchImportDetails();
  }, [id]);

  useEffect(() => {
    let interval;
    if (formData && formData.status === "In Progress") {
      interval = setInterval(async () => {
        try {
          const token = localStorage.getItem("token") || localStorage.getItem("access_token");
          const res = await axios.get(`${API_BASE_URL}/data-imports/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.data.status !== "In Progress") {
            setFormData(res.data);
            clearInterval(interval);
            
            const timeTakenStr = res.data.time_taken || "";
            const timeTakenLower = timeTakenStr.toLowerCase();
            
            if (timeTakenLower.includes('failed') || timeTakenLower.includes('error')) {
              const nullMatch = timeTakenStr.match(/null value in column "(.*?)"/i);
              if (timeTakenLower.includes('not-null constraint') || nullMatch) {
                let colName = nullMatch ? nullMatch[1] : "";
                if (colName) {
                  for (const targetField of Object.values(fieldMapping)) {
                    if (targetField.includes(`(${colName})`)) {
                      colName = targetField.split('(')[0].trim();
                      break;
                    }
                  }
                }
                alert(`Missing some required field${colName ? `: ${colName}` : ''}`);
                return;
              }
              if (
                timeTakenLower.includes('invalid input syntax for type uuid') || 
                timeTakenLower.includes('foreign key constraint')
              ) {
                let failedDetail = "A mapped related record";
                const uuidMatch = timeTakenStr.match(/type uuid: "(.*?)"/i) || timeTakenStr.match(/type uuid: '(.*?)'/i);
                const fkMatch = timeTakenStr.match(/Key \((.*?)\)=/i) || timeTakenStr.match(/foreign key constraint "(.*?)"/i);
                if (uuidMatch && uuidMatch[1]) {
                  failedDetail = `Record with name '${uuidMatch[1]}'`;
                } else if (fkMatch && fkMatch[1]) {
                  let col = fkMatch[1].replace(/_fkey$/, '');
                  for (const targetField of Object.values(fieldMapping)) {
                    if (targetField.includes(`(${col})`) || targetField.includes(col)) {
                      failedDetail = targetField.split('(')[0].trim();
                      break;
                    }
                  }
                  if (failedDetail === "A mapped related record") failedDetail = col;
                }
                alert(`${failedDetail} is not existing with that name`);
                return;
              }
            }
            
            let statusMsg = '';
            if (res.data.status === 'Failed') {
              statusMsg = `\nError: ${timeTakenStr}`;
            } else if (timeTakenStr.includes('skipped - duplicate')) {
              statusMsg = `\nNotice: Data already existing. ${timeTakenStr}`;
            } else if (timeTakenStr) {
              statusMsg = `\nTime Taken: ${timeTakenStr}`;
            }
            alert(`Import Processed! Status: ${res.data.status}${statusMsg}`);
          }
        } catch (err) {
          console.error("Error polling import status", err);
        }
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [formData, id, fieldMapping]);

  // Automatically fetch dropdown options for restored filters when returning from creation pages
  useEffect(() => {
    if (exportFilters.length > 0 && doctypeFields.length > 0 && formData.document_type) {
      exportFilters.forEach(filter => {
        const value = filter.field;
        if (!value) return;
        
        const fieldMeta = doctypeFields.find(f => f.fieldname === value);
        let forcedLink = null;
        if (fieldMeta && fieldMeta.fieldtype === 'Link' && fieldMeta.options) {
          forcedLink = fieldMeta.options;
        } else {
          forcedLink = getDoctypeFromFieldname(value);
        }
        
        if (value === 'id' || value === 'name' || value === 'series') {
          fetchOptionsForDocType(formData.document_type, value);
        } else if (forcedLink) {
          fetchOptionsForDocType(forcedLink, value);
        }
      });
    }
  }, [exportFilters, doctypeFields, formData.document_type]);

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.put(`${API_BASE_URL}/data-imports/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData(res.data);
      alert("Saved successfully!");
    } catch (error) {
      console.error("Error updating data import:", error);
      alert("Failed to save. Please try again.");
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append("file", file);

    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.post(`${API_BASE_URL}/data-imports/${id}/upload`, uploadFormData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      const dataImport = res.data.data_import;
      const headers = res.data.excel_headers || [];

      setFormData(dataImport);
      setExcelHeaders(headers);

      try {
        const schemaRes = await axios.get(`${API_BASE_URL}/system/schema/${formData.document_type || dataImport.document_type}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (schemaRes.data && schemaRes.data.fields) {
          setDoctypeFields(schemaRes.data.fields);
          const initialMapping = {};
          headers.forEach(header => {
            const matchedField = schemaRes.data.fields.find(f =>
              f.label.toLowerCase() === header.toLowerCase() ||
              f.fieldname.toLowerCase() === header.toLowerCase()
            );
            initialMapping[header] = matchedField ? matchedField.fieldname : "";
          });
          setFieldMapping(initialMapping);
        }
      } catch (err) {
        console.error("Error fetching schema:", err);
      }

      alert("File uploaded and processed! Status: " + dataImport.status);
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("File upload failed.");
    }
  };

  const handleProcessImport = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const payload = { field_mapping: fieldMapping };
      const res = await axios.post(`${API_BASE_URL}/data-imports/${id}/process`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData(res.data);

      if (res.data.status === "In Progress") {
        return;
      }

      const timeTakenStr = res.data.time_taken || "";
      const timeTakenLower = timeTakenStr.toLowerCase();

      // Check for specific backend errors and show custom alerts
      if (timeTakenLower.includes('failed') || timeTakenLower.includes('error')) {
        const nullMatch = timeTakenStr.match(/null value in column "(.*?)"/i);
        if (timeTakenLower.includes('not-null constraint') || nullMatch) {
          let colName = nullMatch ? nullMatch[1] : "";
          // Try to find a friendly name from mapping
          if (colName) {
            for (const targetField of Object.values(fieldMapping)) {
              if (targetField.includes(`(${colName})`)) {
                colName = targetField.split('(')[0].trim();
                break;
              }
            }
          }
          alert(`Missing some required field${colName ? `: ${colName}` : ''}`);
          return;
        }
        
        // When UUID parsing fails because the name wasn't resolved to an ID
        if (
          timeTakenLower.includes('invalid input syntax for type uuid') || 
          timeTakenLower.includes('foreign key constraint')
        ) {
          let failedDetail = "A mapped related record";
          
          const uuidMatch = timeTakenStr.match(/type uuid: "(.*?)"/i) || timeTakenStr.match(/type uuid: '(.*?)'/i);
          const fkMatch = timeTakenStr.match(/Key \((.*?)\)=/i) || timeTakenStr.match(/foreign key constraint "(.*?)"/i);
          
          if (uuidMatch && uuidMatch[1]) {
            failedDetail = `Record with name '${uuidMatch[1]}'`;
          } else if (fkMatch && fkMatch[1]) {
            let col = fkMatch[1].replace(/_fkey$/, '');
            for (const targetField of Object.values(fieldMapping)) {
              if (targetField.includes(`(${col})`) || targetField.includes(col)) {
                failedDetail = targetField.split('(')[0].trim();
                break;
              }
            }
            if (failedDetail === "A mapped related record") failedDetail = col;
          } else {
             // Fallback to searching mapping for any matches in the error string if it's very short
             for (const targetField of Object.values(fieldMapping)) {
                if (targetField !== "-- Ignore Column --") {
                   const dbFieldMatch = targetField.match(/\((.*?)\)/);
                   if (dbFieldMatch && timeTakenLower.includes(`"${dbFieldMatch[1].toLowerCase()}"`)) {
                      failedDetail = targetField.split('(')[0].trim();
                   }
                }
             }
          }
          
          alert(`${failedDetail} is not existing with that name`);
          return;
        }
      }

      let statusMsg = '';
      if (res.data.status === 'Failed') {
        statusMsg = `\nError: ${timeTakenStr}`;
      } else if (timeTakenStr.includes('skipped - duplicate')) {
        statusMsg = `\nNotice: Data already existing. ${timeTakenStr}`;
      } else if (timeTakenStr) {
        statusMsg = `\nTime Taken: ${timeTakenStr}`;
      }

      alert(`Import Processed! Status: ${res.data.status}${statusMsg}`);
    } catch (error) {
      console.error("Error processing import:", error);
      alert("Processing failed.");
    }
  };

  const handleOpenExportModal = async () => {
    if (!formData.document_type) {
      alert("Please select a Document Type first.");
      return;
    }

    // Fetch schema if doctypeFields is empty
    if (doctypeFields.length === 0) {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const schemaRes = await axios.get(`${API_BASE_URL}/system/schema/${formData.document_type}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (schemaRes.data && schemaRes.data.fields) {
          const fetchedFields = schemaRes.data.fields;
          const fieldsWithId = [
            { fieldname: 'id', label: 'ID', fieldtype: 'Link', options: formData.document_type, required: true },
            ...fetchedFields
          ];
          setDoctypeFields(fieldsWithId);
          // Auto select mandatory fields by default
          const mandatory = fieldsWithId.filter(f => f.required).map(f => f.fieldname);
          setSelectedFields(mandatory.length > 0 ? mandatory : fieldsWithId.map(f => f.fieldname));
          setActiveSelection(mandatory.length > 0 ? 'mandatory' : 'all');
        }
      } catch (err) {
        console.error("Error fetching schema:", err);
        alert("Failed to load schema for this document type.");
        return;
      }
    } else {
      // Auto select mandatory
      const mandatory = doctypeFields.filter(f => f.required).map(f => f.fieldname);
      setSelectedFields(mandatory.length > 0 ? mandatory : doctypeFields.map(f => f.fieldname));
      setActiveSelection(mandatory.length > 0 ? 'mandatory' : 'all');
    }

    setIsExportModalOpen(true);
  };

  const handleExportTemplate = async () => {
    if (selectedFields.length === 0) {
      alert("Please select at least one field to export.");
      return;
    }

    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const payload = {
        document_type: formData.document_type,
        file_type: exportFileType,
        export_type: exportType,
        fields: selectedFields,
        ...(exportType === 'Filtered Records' ? { filters: exportFilters.filter(f => f.value !== '').map(f => ({ ...f, value: String(f.value) })) } : {})
      };

      const response = await axios.post(`${API_BASE_URL}/data-imports/export-template`, payload, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob' // Important for downloading files
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const extension = exportFileType === 'Excel' ? 'xlsx' : 'csv';
      link.setAttribute('download', `${formData.document_type}_Template.${extension}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setIsExportModalOpen(false);
    } catch (error) {
      console.error("Error exporting template:", error);
      if (error.response && error.response.data) {
        if (error.response.data instanceof Blob) {
          error.response.data.text().then(text => {
            try {
              const errData = JSON.parse(text);
              console.error("Validation Error Details:", errData);
              alert("Failed to export template: " + JSON.stringify(errData.detail || errData));
            } catch (e) {
              alert("Failed to export template: " + text);
            }
          });
        } else {
          console.error("Validation Error Details:", JSON.stringify(error.response.data, null, 2));
          alert("Failed to export template: " + JSON.stringify(error.response.data.detail || error.response.data));
        }
      } else {
        alert("Failed to export template.");
      }
    }
  };

  const toggleFieldSelection = (fieldname) => {
    setActiveSelection('custom');
    if (selectedFields.includes(fieldname)) {
      setSelectedFields(selectedFields.filter(f => f !== fieldname));
    } else {
      setSelectedFields([...selectedFields, fieldname]);
    }
  };

  return (
    <div className="lead-page" style={{ backgroundColor: 'var(--clp-bg)', minHeight: '100vh' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        :root, [data-theme="light"], html[data-theme="light"] {
          --clp-bg: #F8FAFC;
          --clp-header-bg: #FFFFFF;
          --clp-card-bg: #FFFFFF;
          --clp-border: #E2E8F0;
          --clp-border-focus: #2563EB;
          --clp-input-bg: #FFFFFF;
          --clp-input-border: #E2E8F0;
          --clp-text-primary: #0F172A;
          --clp-text-secondary: #475569;
          --clp-text-muted: #94A3B8;
          --clp-primary: #2563EB;
          --clp-primary-tint: #EFF6FF;
          --clp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
          --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        [data-theme="dark"], html[data-theme="dark"] {
          --clp-bg: #0B1118;
          --clp-header-bg: #0D141D;
          --clp-card-bg: #111A24;
          --clp-border: #263445;
          --clp-border-focus: #00A878;
          --clp-input-bg: #182330;
          --clp-input-border: #263445;
          --clp-text-primary: #F1F5F9;
          --clp-text-secondary: #94A3B8;
          --clp-text-muted: #64748B;
          --clp-primary: #00A878;
          --clp-primary-tint: rgba(0, 168, 120, 0.14);
          --clp-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
          --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .lead-page {
          font-family: var(--clp-font-family);
        }

        .clp-header {
          min-height: 56px;
          background: var(--clp-header-bg);
          border-bottom: 1px solid var(--clp-border);
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          z-index: 40;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
        }

        .clp-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .clp-title {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--clp-text-primary);
          margin: 0;
        }

        .clp-page-content {
          padding: 24px;
          width: 100%;
        }

        .clp-card {
          background: var(--clp-card-bg);
          border-radius: 12px;
          border: 1px solid var(--clp-border);
          box-shadow: var(--clp-card-shadow);
          padding: 24px;
          margin-bottom: 24px;
        }

        .form-row {
          display: flex;
          gap: 24px;
          margin-bottom: 20px;
          align-items: flex-end;
        }

        .form-group {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          font-size: 10.5px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--clp-text-secondary);
          margin-bottom: 6px;
        }

        .clp-input {
          padding: 0 12px;
          height: 34px;
          border: 1px solid var(--clp-input-border);
          border-radius: 6px;
          font-size: 13.5px;
          font-family: var(--clp-font-family);
          color: var(--clp-text-primary);
          background-color: var(--clp-input-bg);
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .clp-input:focus {
          border-color: var(--clp-primary);
          box-shadow: 0 0 0 2px var(--clp-primary-tint);
        }

        .btn-ghost {
          background: transparent;
          border: 1px solid var(--clp-border);
          color: var(--clp-text-primary);
          padding: 0 14px;
          height: 30px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }
        
        .btn-ghost:hover {
          background: var(--clp-primary-tint);
        }

        .btn-ghost.active {
          background: var(--clp-primary-tint);
          border-color: var(--clp-primary);
          color: var(--clp-primary);
        }

        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          position: relative;
          border-radius: 100em;
          background-color: rgba(0, 0, 0, 0.75);
          box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
          display: inline-block;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }
        
        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
        }
        
        .primary-btn-3d .button-inner {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          padding: 0 16px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
          border: 1px solid rgba(255, 255, 255, 0.45);
          overflow: clip;
          clip-path: inset(0 0 0 0 round 100em);
        }
        
        .primary-btn-3d .button-inner span {
          position: relative;
          z-index: 4;
          font-family: "Inter", sans-serif;
          letter-spacing: -0.02em;
          font-weight: 700;
          font-size: 13.5px;
          color: #ffffff;
          display: flex;
          align-items: center;
          gap: 6px;
          text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
        }
      `}</style>

      <div className="clp-header">
        <div className="clp-header-left">
          <div style={{ color: 'var(--clp-text-muted)', fontSize: '13px' }}>Dashboard / Data Import</div>
          <div style={{ width: '1px', height: '16px', background: 'var(--clp-border)' }}></div>
          <h1 className="clp-title" title={`${formData.document_type || 'Data'} Import`}>
            {formData.document_type || 'Data Import'} {formData.id ? `#${formData.id}` : ''}
          </h1>
          <span style={{
            padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 500,
            background: formData.status === 'Success' ? 'var(--clp-primary-tint)' : formData.status === 'Failed' ? '#FEE2E2' : '#FEF3C7',
            color: formData.status === 'Success' ? 'var(--clp-primary)' : formData.status === 'Failed' ? '#991B1B' : '#92400E'
          }}>
            {formData.status || 'Pending'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-ghost">
            Support
          </button>
          <button className="primary-btn-3d" onClick={handleSave}>
            <div className="button-outer">
              <div className="button-inner">
                <span>Save Import</span>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className="clp-page-content">
        <div className="clp-card">
          <div className="form-row">
            <div className="form-group">
              <SearchableSelect
                label={<>Document Type <span style={{ color: '#ef4444' }}>*</span></>}
                value={formData.document_type}
                options={doctypes}
                onChange={(val) => setFormData(prev => ({ ...prev, document_type: val }))}
                placeholder="Select Document Type"
                className="clp-input"
              />
            </div>
            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', height: '38px', gap: '8px' }}>
              <input
                type="checkbox"
                name="dont_send_emails"
                checked={formData.dont_send_emails}
                onChange={handleChange}
                style={{ width: '16px', height: '16px' }}
              />
              <label style={{ margin: 0 }}>Don't Send Emails</label>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group" style={{ maxWidth: '50%' }}>
              <label>Import Type <span style={{ color: '#ef4444' }}>*</span></label>
              <input
                type="text"
                name="import_type"
                className="clp-input"
                value={formData.import_type}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <button type="button" className="btn-ghost" onClick={handleOpenExportModal}>Download Template</button>
          </div>

          <div className="form-group" style={{ marginBottom: '8px', maxWidth: '50%' }}>
            <label>Import File</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                onChange={handleFileChange}
              />
              <button type="button" className="btn-ghost" onClick={() => fileInputRef.current.click()}>
                {formData.file_path ? "Re-attach File" : "Attach File"}
              </button>
              {formData.file_path && <span style={{ fontSize: '13px', color: 'var(--clp-primary)' }}>✓ Attached</span>}
            </div>
          </div>

          <div style={{ fontSize: '13px', color: 'var(--clp-text-muted)', margin: '16px 0' }}>OR</div>

          <div className="form-group" style={{ maxWidth: '50%' }}>
            <label>Import from Google Sheets</label>
            <input
              type="text"
              name="google_sheets_url"
              className="clp-input"
              value={formData.google_sheets_url}
              onChange={handleChange}
            />
            <span style={{ fontSize: '12px', color: 'var(--clp-text-muted)', marginTop: '4px' }}>Must be a publicly accessible Google Sheets URL</span>
          </div>
        </div>

        {excelHeaders.length > 0 && (
          <div className="clp-card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '24px', color: 'var(--clp-text-primary)' }}>Map Columns to Fields</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px', marginBottom: '32px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--clp-border)', fontWeight: '600', color: 'var(--clp-text-secondary)', fontSize: '14px' }}>
                <div>Excel Column Header</div>
                <div>Target Document Field</div>
              </div>
              {excelHeaders.map(header => (
                <div key={header} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'center' }}>
                  <div style={{ fontWeight: '500', fontSize: '14px', color: 'var(--clp-text-primary)' }}>{header}</div>
                  <div>
                    <select
                      className="clp-input"
                      value={fieldMapping[header] || ''}
                      onChange={(e) => setFieldMapping(prev => ({ ...prev, [header]: e.target.value }))}
                    >
                      <option value="">-- Ignore Column --</option>
                      {doctypeFields.map(field => (
                        <option key={field.fieldname} value={field.fieldname}>{field.label} ({field.fieldname})</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="primary-btn-3d" onClick={handleProcessImport}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>Process Import</span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>

      {isExportModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}
          onClick={() => setIsExportModalOpen(false)}>
          <div className="clp-card" style={{
            padding: '24px', width: '600px', maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', margin: 0
          }}
            onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: 'var(--clp-text-primary)' }}>Export Data</h2>
              <button onClick={() => setIsExportModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: 'var(--clp-text-muted)' }}>&times;</button>
            </div>

            <div className="form-group" style={{ marginBottom: '16px', maxWidth: '100%' }}>
              <label>File Type</label>
              <select className="clp-input" value={exportFileType} onChange={(e) => setExportFileType(e.target.value)}>
                <option value="CSV">CSV</option>
                <option value="Excel">Excel</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '24px', maxWidth: '100%' }}>
              <label>Export Type</label>
              <select className="clp-input" value={exportType} onChange={(e) => setExportType(e.target.value)}>
                <option value="All Records">All Records</option>
                <option value="Filtered Records">Filtered Records</option>
                <option value="5 Records">5 Records</option>
                <option value="Blank Template">Blank Template</option>
              </select>
            </div>

            {exportType === 'Filtered Records' && (
              <div style={{ marginBottom: '24px', border: '1px solid var(--clp-border)', padding: '16px', borderRadius: '8px', backgroundColor: 'var(--clp-bg)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--clp-text-muted)', textTransform: 'uppercase' }}>Filter Records</label>
                  {recordCount !== null && exportType === 'Filtered Records' && (
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--clp-text-secondary)' }}>
                      {recordCount} record{recordCount !== 1 ? 's' : ''} will be exported
                    </span>
                  )}
                </div>

                {exportFilters.map((filter, index) => (
                  <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '12px', alignItems: 'center', width: '100%' }}>
                    <div style={{ flex: '1 1 0%', minWidth: 0 }}>
                      <SearchableSelect
                        value={filter.field}
                        options={[{ value: '', label: 'Select Field' }, ...doctypeFields.map(f => ({ value: f.fieldname, label: f.label || f.fieldname }))]}
                        onChange={(val) => handleFilterChange(index, 'field', val)}
                        placeholder="Select Field"
                        className="clp-input"
                      />
                    </div>

                    <select
                      className="clp-input"
                      style={{ width: '110px', flexShrink: 0 }}
                      value={filter.operator}
                      onChange={(e) => handleFilterChange(index, 'operator', e.target.value)}
                    >
                      <option value="Equals">Equals</option>
                      <option value="Not Equals">Not Equals</option>
                      <option value="Like">Like</option>
                      <option value="Not Like">Not Like</option>
                      <option value="In">In</option>
                      <option value="Not In">Not In</option>
                      <option value="Is">Is</option>
                      <option value=">">&gt;</option>
                      <option value="<">&lt;</option>
                      <option value=">=">&gt;=</option>
                      <option value="<=">&lt;=</option>
                      <option value="Between">Between</option>
                    </select>

                    {(() => {
                      const fieldMeta = doctypeFields.find(f => f.fieldname === filter.field);
                      
                      let forcedLink = null;
                      if (fieldMeta && fieldMeta.fieldtype === 'Link' && fieldMeta.options) {
                        forcedLink = fieldMeta.options;
                      } else {
                        forcedLink = getDoctypeFromFieldname(filter.field);
                      }

                      const isSeriesField = filter.field === 'series';
                      const isSelfLinkField = filter.field === 'name';
                      const rawLinkOption = (isSelfLinkField || isSeriesField) ? formData.document_type : forcedLink;
                      const linkOptions = formatDoctypeName(rawLinkOption);

                      if (linkOptions) {
                        return (
                          <div style={{ flex: '1 1 0%', minWidth: 0 }}>
                            <SearchableSelect
                              value={filter.value}
                              options={fieldOptions[filter.field] || []}
                              onChange={(val) => handleFilterChange(index, 'value', val)}
                              placeholder={`Select ${isSeriesField ? 'Series' : linkOptions}`}
                              className="clp-input"
                              onCreateNew={(linkOptions === 'Currency' || filter.field === 'id') ? undefined : () => {
                                const targetRoute = isSeriesField ? '/naming-series' : getDoctypeRoute(linkOptions);
                                
                                // Preserve modal state before navigating
                                sessionStorage.setItem('dataImportModalState', JSON.stringify({
                                  isExportModalOpen: true,
                                  exportFileType,
                                  exportType,
                                  selectedFields,
                                  activeSelection,
                                  exportFilters
                                }));

                                navigate(targetRoute, { state: { returnUrl: location.pathname } });
                              }}
                              createNewText={linkOptions === 'Currency' ? undefined : `+ Create a new ${linkOptions}`}
                            />
                          </div>
                        );
                      }

                      let inputType = "text";
                      if (fieldMeta) {
                        if (fieldMeta.fieldtype === 'Date') inputType = "date";
                        else if (fieldMeta.fieldtype === 'Datetime') inputType = "datetime-local";
                        else if (['Int', 'Float', 'Currency'].includes(fieldMeta.fieldtype)) inputType = "number";
                      }

                      if (filter.operator === 'Between') {
                        const vals = (filter.value || '').split(',');
                        return (
                          <div style={{ flex: '1 1 0%', display: 'flex', gap: '8px' }}>
                            <input
                              type={inputType}
                              className="clp-input"
                              style={{ flex: '1 1 0%', minWidth: 0 }}
                              placeholder="From"
                              value={vals[0] || ''}
                              onChange={(e) => handleFilterChange(index, 'value', `${e.target.value},${vals[1] || ''}`)}
                              onClick={(e) => inputType === 'date' || inputType === 'datetime-local' ? e.target.showPicker && e.target.showPicker() : null}
                            />
                            <input
                              type={inputType}
                              className="clp-input"
                              style={{ flex: '1 1 0%', minWidth: 0 }}
                              placeholder="To"
                              value={vals[1] || ''}
                              onChange={(e) => handleFilterChange(index, 'value', `${vals[0] || ''},${e.target.value}`)}
                              onClick={(e) => inputType === 'date' || inputType === 'datetime-local' ? e.target.showPicker && e.target.showPicker() : null}
                            />
                          </div>
                        );
                      }

                      if (filter.field === 'doc_status' || filter.field === 'status') {
                        return (
                          <select
                            className="clp-input"
                            style={{ flex: '1 1 0%', minWidth: 0 }}
                            value={filter.value}
                            onChange={(e) => handleFilterChange(index, 'value', e.target.value)}
                          >
                            <option value="">Select Status</option>
                            <option value="Draft">Draft</option>
                            <option value="Submitted">Submitted</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        );
                      }

                      if (filter.field === 'docstatus') {
                        return (
                          <select
                            className="clp-input"
                            style={{ flex: '1 1 0%', minWidth: 0 }}
                            value={filter.value}
                            onChange={(e) => handleFilterChange(index, 'value', e.target.value)}
                          >
                            <option value="">Select Status</option>
                            <option value="0">Draft</option>
                            <option value="1">Submitted</option>
                            <option value="2">Cancelled</option>
                          </select>
                        );
                      }

                      if (fieldMeta && fieldMeta.fieldtype === 'Check') {
                        return (
                          <select
                            className="clp-input"
                            style={{ flex: '1 1 0%', minWidth: 0 }}
                            value={filter.value}
                            onChange={(e) => handleFilterChange(index, 'value', e.target.value)}
                          >
                            <option value="">Select Value</option>
                            <option value="true">Yes</option>
                            <option value="false">No</option>
                          </select>
                        );
                      }

                      if (fieldMeta && fieldMeta.fieldtype === 'Select' && fieldMeta.options) {
                        const options = fieldMeta.options.split('\n').filter(Boolean);
                        return (
                          <select
                            className="clp-input"
                            style={{ flex: '1 1 0%', minWidth: 0 }}
                            value={filter.value}
                            onChange={(e) => handleFilterChange(index, 'value', e.target.value)}
                          >
                            <option value="">Select Value</option>
                            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                          </select>
                        );
                      }

                      return (
                        <input
                          type={inputType}
                          className="clp-input"
                          style={{ flex: '1 1 0%', minWidth: 0 }}
                          placeholder="Value"
                          value={filter.value}
                          onChange={(e) => handleFilterChange(index, 'value', e.target.value)}
                          onClick={(e) => inputType === 'date' || inputType === 'datetime-local' ? e.target.showPicker && e.target.showPicker() : null}
                        />
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => handleRemoveFilter(index)}
                      title="Remove Filter"
                      style={{ flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '18px', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      &times;
                    </button>
                  </div>
                ))}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                  <button type="button" className="btn-ghost" onClick={() => {
                    handleAddFilter();
                    fetchOptionsForDocType(formData.document_type, 'id');
                  }} style={{ fontSize: '12px', padding: '4px 8px' }}>+ Add a Filter</button>
                  {exportFilters.length > 0 && (
                    <button type="button" className="btn-ghost" onClick={handleClearFilters} style={{ fontSize: '12px', padding: '4px 8px', color: 'var(--clp-text-secondary)' }}>Clear Filters</button>
                  )}
                </div>
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--clp-text-muted)', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>SELECT FIELDS TO INSERT</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <button type="button" className={`btn-ghost ${activeSelection === 'all' ? 'active' : ''}`} onClick={() => { setSelectedFields(doctypeFields.map(f => f.fieldname)); setActiveSelection('all'); }}>Select All</button>
                <button type="button" className={`btn-ghost ${activeSelection === 'mandatory' ? 'active' : ''}`} onClick={() => { setSelectedFields(doctypeFields.filter(f => f.required).map(f => f.fieldname)); setActiveSelection('mandatory'); }}>Select Mandatory</button>
                <button type="button" className={`btn-ghost ${activeSelection === 'none' ? 'active' : ''}`} onClick={() => { setSelectedFields([]); setActiveSelection('none'); }}>Unselect All</button>
              </div>

              <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '12px', color: 'var(--clp-text-primary)' }}>{formData.document_type}</div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', maxHeight: '300px', overflowY: 'auto' }}>
                {doctypeFields.map(field => (
                  <label key={field.fieldname} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedFields.includes(field.fieldname)}
                      onChange={() => toggleFieldSelection(field.fieldname)}
                      style={{ width: '16px', height: '16px' }}
                    />
                    <span style={{ color: field.required ? '#ef4444' : 'var(--clp-text-secondary)' }}>{field.label} {field.required && '*'}</span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button className="primary-btn-3d" type="button" onClick={handleExportTemplate}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>{recordCount !== null && exportType === 'Filtered Records' ? `Export ${recordCount} record${recordCount !== 1 ? 's' : ''}` : 'Export Data'}</span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetailDataImport;
