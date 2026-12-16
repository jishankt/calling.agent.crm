import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  HelpCircle,
  MoreVertical,
  Save,
  Settings,
  X
} from 'lucide-react';
import { API_BASE_URL } from '../../config';
import SearchableSelect from '../common/SearchableSelect';
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { getDoctypeEndpoint, getDoctypeLabel, getDoctypeRoute, getDoctypeFromFieldname, formatDoctypeName } from '../../utils/doctypeHelper';

const getInitialExportModalState = () => {
  try {
    const savedStateStr = sessionStorage.getItem('dataImportModalState');
    if (savedStateStr) {
      sessionStorage.removeItem('dataImportModalState');
      return JSON.parse(savedStateStr) || {};
    }
  } catch (e) {
    console.error("Error restoring modal state", e);
  }
  return {};
};

const DetailDataImport = () => {
  const [initialModalState] = useState(getInitialExportModalState);
  const [doctypes, setDoctypes] = useState([]);
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const moreMenuRef = useRef(null);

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

  // Header Menus
  const isEditing = true;
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);

  const dataImportCustom = useDocTypeCustomization("Data Import");

  // Export Modal State
  const [isExportModalOpen, setIsExportModalOpen] = useState(Boolean(initialModalState.isExportModalOpen));
  const [exportFileType, setExportFileType] = useState(initialModalState.exportFileType || 'CSV');
  const [exportType, setExportType] = useState(initialModalState.exportType || 'Blank Template');
  const [selectedFields, setSelectedFields] = useState(initialModalState.selectedFields || []);
  const [activeSelection, setActiveSelection] = useState(initialModalState.activeSelection || 'mandatory');
  const [exportFilters, setExportFilters] = useState(initialModalState.exportFilters || []);
  const [fieldOptions, setFieldOptions] = useState({});
  const [recordCount, setRecordCount] = useState(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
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

  const fetchOptionsForDocType = useCallback(async (doctype, fieldname) => {
    if (fieldOptions[fieldname]) return;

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
      else if (!Array.isArray(data)) data = [];

      const options = data.map(item => {
        let lbl = getDoctypeLabel(item, doctype);
        if (doctype === 'Address') {
          lbl = item.address_title ? `${item.address_title} - ${item.address_type || ''}\n${item.country || ''}`.trim() : lbl;
        }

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
  }, [fieldOptions]);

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
    let active = true;

    const loadInitial = async () => {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      try {
        const res = await axios.get(`${API_BASE_URL}/system/doctypes`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (active && res.data && res.data.doctypes) {
          setDoctypes(res.data.doctypes.map(dt => ({ value: dt, label: dt })));
        }
      } catch (error) {
        console.error("Error fetching doctypes:", error);
      }

      if (!id) return;

      try {
        const res = await axios.get(`${API_BASE_URL}/data-imports/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!active || !res.data) return;

        setFormData(res.data);
        if (res.data.excel_headers) setExcelHeaders(res.data.excel_headers);

        if (res.data.document_type) {
          try {
            const schemaRes = await axios.get(`${API_BASE_URL}/system/schema/${res.data.document_type}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (!active) return;
            if (schemaRes.data && schemaRes.data.fields) {
              const fetchedFields = schemaRes.data.fields;
              const fieldsWithId = [
                { fieldname: 'id', label: 'ID', fieldtype: 'Link', options: res.data.document_type, required: true },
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
      } catch (error) {
        console.error("Error fetching import details:", error);
      }
    };

    loadInitial();
    return () => {
      active = false;
    };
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
                window.alert(`Missing some required field${colName ? `: ${colName}` : ''}`, "DataImport");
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
                window.alert(`${failedDetail} is not existing with that name`, "DataImport");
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
            window.alert(`Import Processed Successfully! Status: ${res.data.status}${statusMsg}`, "DataImport");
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
  }, [exportFilters, doctypeFields, formData.document_type, fetchOptionsForDocType]);

  const handleOpenCustomize = () => {
    setShowMoreMenu(false);
    try {
      const formEl = document.querySelector(".di-detail-main") || document.body;
      const discovered = discoverFormLayoutFromDOM(formEl, "Data Import");
      if (discovered?.sections?.length) {
        setDiscoveredSections(discovered.sections);
      }
    } catch {
      // ignore DOM discovery fallback errors
    }
    setShowCustomizeModal(true);
  };

  const handleSave = async () => {
    setActionError('');
    setSuccess('');
    setSaving(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.put(`${API_BASE_URL}/data-imports/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData(res.data);

      setSuccess('Changes saved successfully!');
      window.alert('Data Import Saved Successfully!', 'DataImport');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error("Error updating data import:", error);
      const errMsg = error.response?.data?.detail || "Failed to save. Please try again.";
      setActionError(errMsg);
      window.alert(errMsg, "DataImport");
    } finally {
      setSaving(false);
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

      window.alert("File uploaded and processed successfully! Status: " + dataImport.status, "DataImport");
    } catch (error) {
      console.error("Error uploading file:", error);
      window.alert("File upload failed.", "DataImport");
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
          window.alert(`Missing some required field${colName ? `: ${colName}` : ''}`, "DataImport");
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
          } else {
            for (const targetField of Object.values(fieldMapping)) {
              if (targetField !== "-- Ignore Column --") {
                const dbFieldMatch = targetField.match(/\((.*?)\)/);
                if (dbFieldMatch && timeTakenLower.includes(`"${dbFieldMatch[1].toLowerCase()}"`)) {
                  failedDetail = targetField.split('(')[0].trim();
                }
              }
            }
          }

          window.alert(`${failedDetail} is not existing with that name`, "DataImport");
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

      window.alert(`Import Processed Successfully! Status: ${res.data.status}${statusMsg}`, "DataImport");
    } catch (error) {
      console.error("Error processing import:", error);
      window.alert("Processing failed.", "DataImport");
    }
  };

  const handleOpenExportModal = async () => {
    if (!formData.document_type) {
      window.alert("Please select a Document Type first.", "DataImport");
      return;
    }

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
          const mandatory = fieldsWithId.filter(f => f.required).map(f => f.fieldname);
          setSelectedFields(mandatory.length > 0 ? mandatory : fieldsWithId.map(f => f.fieldname));
          setActiveSelection(mandatory.length > 0 ? 'mandatory' : 'all');
        }
      } catch (err) {
        console.error("Error fetching schema:", err);
        window.alert("Failed to load schema for this document type.", "DataImport");
        return;
      }
    } else {
      const mandatory = doctypeFields.filter(f => f.required).map(f => f.fieldname);
      setSelectedFields(mandatory.length > 0 ? mandatory : doctypeFields.map(f => f.fieldname));
      setActiveSelection(mandatory.length > 0 ? 'mandatory' : 'all');
    }

    setIsExportModalOpen(true);
  };

  const handleExportTemplate = async () => {
    if (selectedFields.length === 0) {
      window.alert("Please select at least one field to export.", "DataImport");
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
        responseType: 'blob'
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
              window.alert("Failed to export template: " + JSON.stringify(errData.detail || errData), "DataImport");
            } catch {
              window.alert("Failed to export template: " + text, "DataImport");
            }
          });
        } else {
          console.error("Validation Error Details:", JSON.stringify(error.response.data, null, 2));
          window.alert("Failed to export template: " + JSON.stringify(error.response.data.detail || error.response.data), "DataImport");
        }
      } else {
        window.alert("Failed to export template.", "DataImport");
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

  const statusTone =
    formData.status === 'Success'
      ? 'is-success'
      : formData.status === 'Failed'
        ? 'is-failed'
        : 'is-pending';

  const css = `
    .di-detail-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }

    .di-detail-shell .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
    }
    .di-detail-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .di-detail-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }

    .di-detail-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      font-weight: 600;
      padding: 2px 9px;
      border-radius: 6px;
      border: 1px solid var(--clp-border);
      white-space: nowrap;
    }
    .di-detail-status-pill.is-pending {
      background: #FEF3C7;
      color: #92400E;
      border-color: #FDE68A;
    }
    .di-detail-status-pill.is-success {
      background: var(--clp-primary-tint);
      color: var(--clp-primary);
      border-color: var(--clp-border);
    }
    .di-detail-status-pill.is-failed {
      background: #FEE2E2;
      color: #991B1B;
      border-color: #FECACA;
    }
    [data-theme="dark"] .di-detail-status-pill.is-pending,
    html[data-theme="dark"] .di-detail-status-pill.is-pending {
      background: rgba(245, 158, 11, 0.16);
      color: #fbbf24;
      border-color: rgba(245, 158, 11, 0.3);
    }
    [data-theme="dark"] .di-detail-status-pill.is-failed,
    html[data-theme="dark"] .di-detail-status-pill.is-failed {
      background: rgba(239, 68, 68, 0.16);
      color: #f87171;
      border-color: rgba(239, 68, 68, 0.3);
    }

    /* Red Cancel Button matching Journal Entry & Opportunity Type */
    .di-detail-shell .clp-btn-action {
      height: 32px;
      padding: 0 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: all 0.18s ease;
      text-decoration: none;
      user-select: none;
      font-family: var(--clp-font-family);
    }
    .di-detail-shell .clp-btn-action:hover:not(:disabled) {
      transform: translateY(-1px);
    }
    .di-detail-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #b91c1c;
      box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
    }
    .di-detail-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #b91c1c;
      color: #ffffff;
      border-color: #991b1b;
      box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
    }
    [data-theme="dark"] .di-detail-shell .clp-btn-cancel,
    html[data-theme="dark"] .di-detail-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #ef4444;
    }
    [data-theme="dark"] .di-detail-shell .clp-btn-cancel:hover:not(:disabled),
    html[data-theme="dark"] .di-detail-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #ef4444;
      color: #ffffff;
    }

    .di-detail-main {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 32px;
      background: var(--clp-bg);
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .di-detail-main::-webkit-scrollbar { width: 6px; }
    .di-detail-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }

    .di-section-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-shadow);
      overflow: visible;
    }
    .di-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 20px;
      border-bottom: 1px solid var(--clp-border-subtle);
    }
    .di-section-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .di-section-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
      margin: 0;
    }
    .di-section-body {
      padding: 18px 20px;
    }

    .di-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 18px;
      align-items: end;
    }
    .di-fg {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .di-check-row {
      display: flex;
      align-items: center;
      height: 38px;
      gap: 8px;
    }
    .di-checkbox-input {
      width: 16px;
      height: 16px;
      accent-color: var(--clp-primary);
      cursor: pointer;
    }
    .di-checkbox-input:disabled {
      cursor: not-allowed;
      opacity: 0.7;
    }

    .di-detail-shell .clp-label {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--clp-text-secondary) !important;
      letter-spacing: 0.01em !important;
      text-transform: none !important;
    }
    .di-detail-shell .clp-input,
    .di-detail-shell .searchable-input,
    .di-detail-shell select.clp-input,
    .di-modal-card .clp-input,
    .di-modal-card .searchable-input,
    .di-modal-card select.clp-input {
      height: 38px !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      font-size: 13px !important;
      border: 1px solid var(--clp-input-border) !important;
      background: var(--clp-input-bg) !important;
      color: var(--clp-text-primary) !important;
      box-sizing: border-box;
      width: 100%;
    }
    .di-detail-shell .clp-input:hover:not(:disabled),
    .di-detail-shell .searchable-input:hover:not(:disabled) {
      border-color: var(--clp-input-hover) !important;
    }
    .di-detail-shell .clp-input:focus,
    .di-detail-shell .searchable-input:focus {
      outline: none;
      border-color: var(--clp-primary) !important;
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
    }
    .di-detail-shell .clp-input:disabled,
    .di-detail-shell .searchable-input:disabled {
      opacity: 0.78;
      cursor: not-allowed;
      background: var(--clp-card-subtle) !important;
    }

    .di-sub-divider {
      border-top: 1px solid var(--clp-border-subtle);
      margin: 18px 0;
    }
    .di-or-divider {
      font-size: 12px;
      font-weight: 600;
      color: var(--clp-text-muted);
      margin: 14px 0;
    }
    .di-hint {
      font-size: 12px;
      color: var(--clp-text-muted);
      margin-top: 2px;
    }

    .di-error-banner {
      background: rgba(239, 68, 68, 0.1);
      color: #dc2626;
      border: 1px solid rgba(239, 68, 68, 0.25);
      padding: 10px 14px;
      border-radius: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 500;
    }
    .di-success-banner {
      background: rgba(16, 185, 129, 0.1);
      color: #059669;
      border: 1px solid rgba(16, 185, 129, 0.28);
      padding: 10px 14px;
      border-radius: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 500;
    }
    [data-theme="dark"] .di-error-banner,
    html[data-theme="dark"] .di-error-banner {
      color: #f87171;
    }
    [data-theme="dark"] .di-success-banner,
    html[data-theme="dark"] .di-success-banner {
      color: #34d399;
    }

    .di-mapping-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 20px;
    }
    .di-mapping-head {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      padding: 10px 12px;
      border-radius: 8px;
      background: var(--clp-card-subtle);
      border: 1px solid var(--clp-border);
      font-weight: 700;
      color: var(--clp-text-secondary);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .di-mapping-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      align-items: center;
      padding: 4px 12px;
    }

    /* Export Modal */
    .di-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.55);
      backdrop-filter: blur(2px);
      z-index: 1000;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 16px;
    }
    .di-modal-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 14px;
      padding: 22px 24px;
      width: 620px;
      max-width: 95vw;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: var(--clp-card-elevated-shadow);
      color: var(--clp-text-primary);
    }

    @media (max-width: 1023px) {
      .di-detail-shell .clp-header { padding: 0 16px !important; gap: 12px; }
      .di-detail-main { padding: 14px 16px 24px; }
    }
    @media (max-width: 767px) {
      .di-detail-shell .clp-header {
        height: auto !important;
        min-height: 52px !important;
        padding: 10px 14px !important;
        flex-wrap: wrap;
        gap: 10px;
      }
      .di-detail-shell .clp-header-left {
        width: 100%;
        justify-content: space-between;
        gap: 10px;
      }
      .di-detail-shell .clp-header-actions {
        width: 100%;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
      }
      .di-detail-main { padding: 12px; }
      .di-section-body { padding: 14px; }
      .di-two-col,
      .di-mapping-head,
      .di-mapping-row { grid-template-columns: 1fr; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail di-detail-shell" data-native-customize-form="true" data-doctype="DataImport">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate('/data-import')}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-header-avatar">DI</div>

            <div className="clp-lead-name-col">
              <div className="clp-lead-name-row">
                <h1 className="clp-lead-name" title={`${formData.document_type || 'Data'} Import`}>
                  {formData.document_type || 'Data Import'} {formData.id ? `#${formData.id}` : ''}
                </h1>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                title="More Options"
                aria-label="More options"
              >
                <MoreVertical size={14} />
              </button>
              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={handleOpenCustomize}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={() => setShowMoreMenu(false)}
                  >
                    <HelpCircle size={14} />
                    <span>Support</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={saving}
              title="Save Data Import"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Save size={13} strokeWidth={2.5} />
                    {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        <div className="di-detail-main">
          {actionError && (
            <div className="di-error-banner">
              <span>{actionError}</span>
              <button
                type="button"
                onClick={() => setActionError('')}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '15px' }}
              >
                <X size={14} />
              </button>
            </div>
          )}

          {success && (
            <div className="di-success-banner">
              <span>{success}</span>
              <button
                type="button"
                onClick={() => setSuccess('')}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '15px' }}
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="di-section-card">
            <div className="di-section-header">
              <div className="di-section-header-left">
                <span className="clp-section-number-badge">01</span>
                <h3 className="di-section-title">{getDoctypeAlias('Data Import')} Details</h3>
              </div>
              <span className={`di-detail-status-pill ${statusTone}`}>
                {formData.status || 'Pending'}
              </span>
            </div>

            <div className="di-section-body">
              <div className="di-two-col">
                <div className="di-fg" style={{ position: 'relative' }}>
                  <label className="clp-label">
                    Document Type <span className="clp-required-star">*</span>
                  </label>
                  <SearchableSelect
                    value={formData.document_type}
                    options={doctypes}
                    onChange={(val) => setFormData(prev => ({ ...prev, document_type: val }))}
                    placeholder="Select Document Type"
                    className="clp-input"
                    disabled={!isEditing}
                  />
                </div>

                <div className="di-check-row">
                  <input
                    id="detail-di-dont-send-emails"
                    type="checkbox"
                    name="dont_send_emails"
                    className="di-checkbox-input"
                    checked={formData.dont_send_emails}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <label htmlFor="detail-di-dont-send-emails" className="clp-label" style={{ margin: 0, cursor: isEditing ? 'pointer' : 'not-allowed' }}>
                    Don&apos;t Send Emails
                  </label>
                </div>

                <div className="di-fg">
                  <label className="clp-label">
                    Import Type <span className="clp-required-star">*</span>
                  </label>
                  <input
                    type="text"
                    name="import_type"
                    className="clp-input"
                    value={formData.import_type}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              <div className="di-sub-divider" />

              <div style={{ marginBottom: '20px' }}>
                <button type="button" className="clp-btn clp-btn-ghost" onClick={handleOpenExportModal}>
                  Download Template
                </button>
              </div>

              <div className="di-two-col">
                <div className="di-fg">
                  <label className="clp-label">Import File</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '38px' }}>
                    <input
                      type="file"
                      ref={fileInputRef}
                      style={{ display: 'none' }}
                      accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                      onChange={handleFileChange}
                    />
                    <button type="button" className="clp-btn clp-btn-ghost" onClick={() => fileInputRef.current.click()}>
                      {formData.file_path ? "Re-attach File" : "Attach File"}
                    </button>
                    {formData.file_path && (
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--clp-primary)' }}>
                        ✓ Attached
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="di-or-divider">OR</div>

              <div className="di-two-col">
                <div className="di-fg">
                  <label className="clp-label">Import from Google Sheets</label>
                  <input
                    type="text"
                    name="google_sheets_url"
                    className="clp-input"
                    value={formData.google_sheets_url || ''}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <span className="di-hint">Must be a publicly accessible Google Sheets URL</span>
                </div>
              </div>
            </div>
          </div>

          {excelHeaders.length > 0 && (
            <div className="di-section-card">
              <div className="di-section-header">
                <div className="di-section-header-left">
                  <span className="clp-section-number-badge">02</span>
                  <h3 className="di-section-title">Map Columns to Fields</h3>
                </div>
              </div>

              <div className="di-section-body">
                <div className="di-mapping-grid">
                  <div className="di-mapping-head">
                    <div>Excel Column Header</div>
                    <div>Target Document Field</div>
                  </div>
                  {excelHeaders.map(header => (
                    <div key={header} className="di-mapping-row">
                      <div style={{ fontWeight: 500, fontSize: '13.5px', color: 'var(--clp-text-primary)' }}>
                        {header}
                      </div>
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
                  <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleProcessImport}>
                    <div className="button-outer">
                      <div className="button-inner">
                        <span>Process Import</span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {isExportModalOpen && (
        <div className="di-modal-backdrop" onClick={() => setIsExportModalOpen(false)}>
          <div className="di-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: 'var(--clp-text-primary)' }}>Export Data</h2>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: 'var(--clp-text-muted)' }}
              >
                &times;
              </button>
            </div>

            <div className="di-fg" style={{ marginBottom: '16px' }}>
              <label className="clp-label">File Type</label>
              <select className="clp-input" value={exportFileType} onChange={(e) => setExportFileType(e.target.value)}>
                <option value="CSV">CSV</option>
                <option value="Excel">Excel</option>
              </select>
            </div>

            <div className="di-fg" style={{ marginBottom: '20px' }}>
              <label className="clp-label">Export Type</label>
              <select className="clp-input" value={exportType} onChange={(e) => setExportType(e.target.value)}>
                <option value="All Records">All Records</option>
                <option value="Filtered Records">Filtered Records</option>
                <option value="5 Records">5 Records</option>
                <option value="Blank Template">Blank Template</option>
              </select>
            </div>

            {exportType === 'Filtered Records' && (
              <div style={{ marginBottom: '20px', border: '1px solid var(--clp-border)', padding: '16px', borderRadius: '10px', backgroundColor: 'var(--clp-bg)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <label className="clp-label" style={{ margin: 0, textTransform: 'uppercase' }}>Filter Records</label>
                  {recordCount !== null && exportType === 'Filtered Records' && (
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--clp-text-secondary)' }}>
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
                      style={{ width: '115px', flexShrink: 0 }}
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

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    onClick={() => {
                      handleAddFilter();
                      fetchOptionsForDocType(formData.document_type, 'id');
                    }}
                  >
                    + Add a Filter
                  </button>
                  {exportFilters.length > 0 && (
                    <button type="button" className="clp-btn clp-btn-ghost" onClick={handleClearFilters}>
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label className="clp-label" style={{ textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>
                SELECT FIELDS TO INSERT
              </label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  style={activeSelection === 'all' ? { borderColor: 'var(--clp-primary)', color: 'var(--clp-primary)', background: 'var(--clp-primary-tint)' } : undefined}
                  onClick={() => { setSelectedFields(doctypeFields.map(f => f.fieldname)); setActiveSelection('all'); }}
                >
                  Select All
                </button>
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  style={activeSelection === 'mandatory' ? { borderColor: 'var(--clp-primary)', color: 'var(--clp-primary)', background: 'var(--clp-primary-tint)' } : undefined}
                  onClick={() => { setSelectedFields(doctypeFields.filter(f => f.required).map(f => f.fieldname)); setActiveSelection('mandatory'); }}
                >
                  Select Mandatory
                </button>
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  style={activeSelection === 'none' ? { borderColor: 'var(--clp-primary)', color: 'var(--clp-primary)', background: 'var(--clp-primary-tint)' } : undefined}
                  onClick={() => { setSelectedFields([]); setActiveSelection('none'); }}
                >
                  Unselect All
                </button>
              </div>

              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', color: 'var(--clp-text-primary)' }}>
                {formData.document_type}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', maxHeight: '280px', overflowY: 'auto' }}>
                {doctypeFields.map(field => (
                  <label key={field.fieldname} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      className="di-checkbox-input"
                      checked={selectedFields.includes(field.fieldname)}
                      onChange={() => toggleFieldSelection(field.fieldname)}
                    />
                    <span style={{ color: field.required ? '#ef4444' : 'var(--clp-text-secondary)' }}>
                      {field.label} {field.required && '*'}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button className="primary-btn-3d clp-save-btn-compact" type="button" onClick={handleExportTemplate}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      {recordCount !== null && exportType === 'Filtered Records' ? `Export ${recordCount} record${recordCount !== 1 ? 's' : ''}` : 'Export Data'}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Data Import"
          docType="Data Import"
          discoveredSections={discoveredSections}
          onSave={() => dataImportCustom?.refresh?.()}
          onSaveCustomization={() => dataImportCustom?.refresh?.()}
        />
      )}
    </>
  );
};

export default DetailDataImport;
