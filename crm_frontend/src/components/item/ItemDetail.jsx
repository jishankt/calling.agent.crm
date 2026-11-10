import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import {
    ChevronLeft, Save, Package, User, Tag, Share2,
    Heart, MessageCircle, Paperclip, Plus, MoreVertical,
    Box, Scale, Barcode, Truck, DollarSign,
    Upload, Trash2, Building2, Layers, Calendar, Settings,
    ShoppingCart, Shield, Bold, Italic, Underline,
    Strikethrough, AlignLeft, AlignCenter, AlignRight,
    Link as LinkIcon, Image as ImageIcon, Code, Palette,
    Quote, Clock, Globe, CheckCircle2, AlertCircle, UserPlus,
    Paperclip as PaperclipIcon
} from "lucide-react";
import { createPortal } from "react-dom";

// Import all the modals
import ItemGroupCreate from "../item/ItemGroupCreate";
import UOMModal from "../uom/UOMModal";
import WarehouseModal from "../warehouse/WarehouseModal";
import AccountModal from "../accounts/AccountModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import AddToDoModal from "../lead/AddToDoModal";
import PriceListModal from "../priceList/PriceListModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import CustomerModal from "../customer/CustomerModal";
import CustomerGroupModal from "../customer/CustomerGroupModal";
import ItemAttributeModal from "../item/ItemAttributeModal";
import BarcodePreview from "./BarcodePreview";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const DEFAULT_BARCODE_TYPES = [
    { type: "CODE128", name: "Code 128", can_generate: true, is_numeric_only: false, description: "Standard high-density alphanumeric symbology for internal inventory tracking (Default)" },
    { type: "EAN13", name: "EAN-13", can_generate: false, is_numeric_only: true, description: "13-digit standard retail barcode (Manufacturer packaging, manual entry)" },
    { type: "UPCA", name: "UPC-A", can_generate: false, is_numeric_only: true, description: "12-digit standard retail barcode (Manufacturer packaging, manual entry)" },
    { type: "EAN8", name: "EAN-8", can_generate: false, is_numeric_only: true, description: "8-digit compact retail barcode (Manufacturer packaging, manual entry)" },
    { type: "CODE39", name: "Code 39", can_generate: false, is_numeric_only: false, description: "Industrial alphanumeric barcode (Manual entry)" },
    { type: "ISBN", name: "ISBN", can_generate: false, is_numeric_only: true, description: "International Standard Book Number (Manual entry)" },
    { type: "QR", name: "QR Code", can_generate: false, is_numeric_only: false, description: "2D matrix barcode for URLs or serialized payloads (Manual entry)" },
];

const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  *, *::before, *::after { 
    box-sizing: border-box; 
    margin: 0; 
    padding: 0; 
  }

  .item-detail-page {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    display: flex;
    height: 100vh;
    background: #f8fafc;
    overflow: hidden;
  }

  /* -- Sidebar (Tabs) -- */
.sidebar {
  width: 280px;
  min-width: 280px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  flex-shrink: 0;
  padding: 20px 16px;
}

.sidebar::-webkit-scrollbar {
  width: 4px;
}
.sidebar::-webkit-scrollbar-track {
  background: transparent;
}
.sidebar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}
.sidebar-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 16px;
}
  .item-image-container {
  width: 120px;
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;
}
  .item-image-container:hover {
  transform: scale(1.02);
  box-shadow: 0 6px 20px rgba(0,0,0,0.1);
}

.item-image-container:hover .image-overlay {
  opacity: 1;
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0,0,0,0.7);
  color: white;
  padding: 6px;
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  border-bottom-left-radius: 12px;
  border-bottom-right-radius: 12px;
  opacity: 0;
  transition: opacity 0.2s;
  pointer-events: none;
}

.item-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-name-display {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  text-align: center;
  word-break: break-word;
}

.item-code-display {
  font-size: 13px;
  color: #64748b;
  text-align: center;
  font-weight: 500;
}

.sidebar-actions {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 16px;
}

.sidebar-action-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 4px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 14px;
  color: #475569;
  cursor: pointer;
  transition: color 0.2s;
}
.sidebar-action-item:last-child { border-bottom: none; }
.sidebar-action-item:hover { color: #099268; }

.sidebar-action-item-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sidebar-action-add {
  background: #f1f5f9;
  border: none;
  cursor: pointer;
  color: #64748b;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.2s;
}
.sidebar-action-add:hover { background: #099268; color: white; }

.sidebar-footer {
  padding: 16px 0 0 0;
  border-top: 1px solid #f1f5f9;
  margin-top: auto;
}

.follow-btn {
  width: 100%;
  padding: 10px;
  margin-top: 12px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  cursor: pointer;
  transition: all 0.2s;
}
.follow-btn:hover { border-color: #099268; color: #099268; }

  .sidebar-section {
    margin-bottom: 20px;
  }

  .sidebar-section-title {
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 0 12px 8px 12px;
  }

  .sidebar-tab-btn {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    border: none;
    background: transparent;
    border-radius: 8px;
    color: #64748b;
    font-weight: 500;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.2s ease;
    width: 100%;
    text-align: left;
  }

  .sidebar-tab-btn:hover {
    background: #f1f5f9;
    color: #1e293b;
  }

  .sidebar-tab-btn.active {
    background: #ebfbee;
    color: #099268;
    font-weight: 600;
  }

  .sidebar-tab-btn .tab-icon {
    font-size: 16px;
    width: 20px;
    text-align: center;
    flex-shrink: 0;
    color: currentColor;
  }

  .tab-badge {
    margin-left: auto;
    background: #e2e8f0;
    color: #64748b;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
  }

  .sidebar-tab-btn.active .tab-badge {
    background: #099268;
    color: white;
  }

  /* -- Main Content -- */
  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #f8fafc;
  }

  /* -- Topbar -- */
  .topbar {
    height: 64px;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    flex-shrink: 0;
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .topbar-back-btn {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    color: #64748b;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    transition: all 0.2s;
  }
  .topbar-back-btn:hover { background: #e2e8f0; color: #1e293b; }

  .topbar-title {
    font-size: 24px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.01em;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 14px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
  }

  .status-badge.active { background: #f0fdf4; color: #16a34a; }
  .status-badge.inactive { background: #fef2f2; color: #dc2626; }

  .dirty-badge {
    font-size: 12px;
    color: #d97706;
    background: #fffbeb;
    border: 1px solid #fef3c7;
    border-radius: 12px;
    padding: 4px 12px;
    font-weight: 600;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .topbar-btn.save-btn {
    padding: 10px 24px;
    background: #099268;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s;
  }
  .topbar-btn.save-btn:hover { background: #087f5b; }
  .topbar-btn.save-btn:disabled { background: #94a3b8; cursor: not-allowed; }

  .topbar-icon-btn {
    width: 36px;
    height: 36px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #64748b;
    transition: all 0.2s;
  }
  .topbar-icon-btn:hover { border-color: #099268; color: #099268; }

  /* -- Content area -- */
  .scroll-area {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    background: #f8fafc;
  }

  .scroll-area::-webkit-scrollbar {
    width: 6px;
  }
  .scroll-area::-webkit-scrollbar-track {
    background: transparent;
  }
  .scroll-area::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
  }
  .scroll-area::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }

  /* -- Form Cards -- */
  .form-section-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 24px 28px;
    margin-bottom: 24px;
    box-shadow: 0 1px 3px rgba(15, 14, 30, 0.04);
  }

  .section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid #f1f5f9;
  }

  .section-title-wrapper h3 {
    font-family: 'Inter', sans-serif;
    font-size: 18px;
    font-weight: 600;
    color: #0f172a;
    margin: 0;
    letter-spacing: -0.01em;
  }

  .section-number {
    background: #099268;
    color: #ffffff;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  /* -- Form Grids -- */
  .two-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px 28px;
  }

  .three-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 20px 28px;
  }

  .checkbox-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px 28px;
  }

  /* -- Form Fields -- */
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-group label {
    font-size: 14px;
    font-weight: 500;
    color: #334155;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .required-star {
    color: #ef4444;
    font-size: 16px;
    font-weight: 700;
  }

  .form-group input,
  .form-group select,
  .form-group .searchable-input {
    height: 42px;
    padding: 0 14px;
    border: 1.5px solid #e2e8f0;
    border-radius: 8px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    background: #ffffff;
    transition: all 0.2s ease;
    outline: none;
    width: 100%;
    font-variant-numeric: tabular-nums;
  }

  .form-group input:focus,
  .form-group select:focus,
  .form-group .searchable-input:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.12);
    background: #ffffff;
  }

  .form-group input::placeholder {
    color: #94a3b8;
  }

  .searchable-wrapper {
    position: relative;
  }

  .dropdown-list {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    right: 0;
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.08);
    z-index: 100;
    overflow-y: auto;
    max-height: 250px;
    animation: dropdownFade 0.2s ease;
  }

  @keyframes dropdownFade {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .dropdown-item {
    padding: 10px 14px;
    cursor: pointer;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    transition: background 0.15s;
    border-bottom: 1px solid #f1f5f9;
  }

  .dropdown-item:hover {
    background: #f8fafc;
    color: #099268;
  }

  /* -- Checkboxes -- */
  .checkbox-wrapper {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    padding: 2px 0;
    font-weight: 500;
    font-size: 14px;
    color: #1e293b;
    font-family: 'Inter', sans-serif;
  }

  .checkbox-wrapper input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: #099268;
    cursor: pointer;
    margin: 0;
    flex-shrink: 0;
  }

  /* -- Helper Text -- */
  .helper-text {
    font-size: 12px;
    color: #94a3b8;
    margin-top: 4px;
    font-weight: 400;
  }

  /* -- Rich Text Editor -- */
  .rich-editor-container {
    border: 1.5px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
  }

  .rich-editor-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 8px 12px;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
  }

  .rich-editor-toolbar button {
    padding: 4px 8px;
    border: 1px solid #e2e8f0;
    background: white;
    border-radius: 6px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    transition: all 0.15s;
    color: #475569;
  }

  .rich-editor-toolbar button:hover {
    background: #f1f5f9;
    border-color: #099268;
    color: #099268;
  }

  .rich-editor-content {
    min-height: 120px;
    padding: 12px;
    outline: none;
    font-size: 14px;
    line-height: 1.6;
    font-family: 'Inter', sans-serif;
  }

  .rich-editor-content:empty::before {
    content: attr(data-placeholder);
    color: #94a3b8;
    pointer-events: none;
  }

  /* -- Data Tables -- */
  .child-table-container {
    border: 1.5px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    margin-top: 8px;
  }

  .child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
    font-family: 'Inter', sans-serif;
  }

  .child-table th {
    background: #f8fafc;
    padding: 10px 14px;
    text-align: left;
    font-size: 14px;
    font-weight: 600;
    color: #475569;
    border-bottom: 1.5px solid #e2e8f0;
    font-variant-numeric: tabular-nums;
  }

  .child-table td {
    padding: 8px 14px;
    border-bottom: 1px solid #f1f5f9;
    font-size: 13px;
    font-weight: 400;
    color: #1e293b;
  }

  .child-table tr:last-child td {
    border-bottom: none;
  }

  .child-table td input,
  .child-table td select {
    width: 100%;
    height: 38px;
    padding: 0 10px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 400;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    background: #ffffff;
    outline: none;
    transition: all 0.2s ease;
  }

  .child-table td input:focus,
  .child-table td select:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  }

  .add-row-btn {
    margin-top: 12px;
    padding: 8px 16px;
    background: white;
    border: 1.5px dashed #099268;
    border-radius: 8px;
    color: #099268;
    font-size: 14px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: all 0.2s;
  }

  .add-row-btn:hover {
    background: #ecfdf5;
    border-color: #087f5b;
    color: #087f5b;
  }

  .delete-row-btn {
    padding: 4px;
    background: none;
    border: none;
    cursor: pointer;
    color: #ef4444;
    border-radius: 4px;
  }

  .delete-row-btn:hover {
    background: #fef2f2;
  }

  .child-table-empty {
    padding: 40px 20px;
    text-align: center;
    color: #94a3b8;
    font-size: 14px;
  }

  /* -- Date Input -- */
  .date-input-wrapper {
    position: relative;
    width: 100%;
  }

  .date-input-wrapper input[type="date"] {
    width: 100%;
    cursor: pointer;
    padding-right: 40px;
  }

  .date-input-wrapper input[type="date"]::-webkit-calendar-picker-indicator {
    opacity: 0;
    width: 100%;
    height: 100%;
    position: absolute;
    left: 0;
    top: 0;
    cursor: pointer;
  }

  /* -- Image Upload -- */
  .image-upload-container {
    border: 2px dashed #e2e8f0;
    border-radius: 10px;
    padding: 32px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .image-upload-container:hover {
    border-color: #099268;
    background: #f8fafc;
  }

  .image-preview {
    max-width: 200px;
    max-height: 200px;
    object-fit: contain;
    border-radius: 8px;
    margin: 0 auto;
  }

  /* -- Modals -- */
  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 14, 30, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    backdrop-filter: blur(4px);
  }

  /* -- Loading -- */
  .loading-screen {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
  }

  .spinner {
    width: 36px;
    height: 36px;
    border: 3px solid #f1f5f9;
    border-top-color: #099268;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  /* -- Responsive -- */
  @media (max-width: 1024px) {
    .two-col-grid, .three-col-grid { grid-template-columns: 1fr; }
    .checkbox-grid { grid-template-columns: 1fr; }
    .sidebar {
      width: 64px;
      min-width: 64px;
      padding: 12px 8px;
    }
    .sidebar-tab-btn {
      padding: 12px 8px;
      justify-content: center;
      font-size: 0;
    }
    .sidebar-tab-btn .tab-icon {
      font-size: 18px;
      margin: 0;
    }
    .sidebar-tab-btn .tab-label {
      display: none;
    }
    .sidebar-section-title {
      display: none;
    }
  }

  @media (max-width: 768px) {
    .sidebar { display: none; }
    .two-col-grid, .three-col-grid { grid-template-columns: 1fr; }
    .checkbox-grid { grid-template-columns: 1fr; }
    .topbar, .tabs-bar, .scroll-area { padding-left: 16px; padding-right: 16px; }
    .topbar-title { font-size: 20px; }
  }
`;

// SearchableSelect component
function SearchableSelect({
    options = [],
    value,
    onChange,
    placeholder,
    entityName,
    onCreateNew,
    onAdvancedSearch,
    onNavigateToDetail,
    canNavigate = false,
    loading = false,
    label = "",
    required = false
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

    const dropdownRef = useRef(null);
    const inputRef = useRef(null);

    const updateDropdownPosition = () => {
        if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 4,
                left: rect.left,
                width: rect.width
            });
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                inputRef.current &&
                !inputRef.current.contains(event.target)
            ) {
                setIsOpen(false);
                setSearchTerm("");
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (!isOpen || !inputRef.current) return;
        updateDropdownPosition();

        const handleScroll = () => updateDropdownPosition();
        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', handleScroll);

        return () => {
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleScroll);
        };
    }, [isOpen]);

    const safeOptions = Array.isArray(options) ? options : [];
    const filteredOptions = safeOptions.filter(opt => {
        if (!opt) return false;
        return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
    });

    return (
        <div className="form-group">
            {label && (
                <label>
                    {label}
                    {required && <span className="required-star"> *</span>}
                </label>
            )}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <div className="searchable-wrapper" style={{ flex: 1, position: 'relative' }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="searchable-input"
                        value={isOpen ? searchTerm : (value || searchTerm)}
                        onMouseDown={(e) => {
                            if (!loading) {
                                setSearchTerm('');
                                updateDropdownPosition();
                                setIsOpen(true);
                            }
                        }}
                        onChange={(e) => {
                            const newVal = e.target.value;
                            setSearchTerm(newVal);
                            if (!newVal) onChange(newVal);
                            setIsOpen(true);
                        }}
                        placeholder={loading ? `Loading ${entityName}...` : placeholder}
                        disabled={loading}
                        autoComplete="off"
                    />

                    {isOpen && !loading && createPortal(
                        <div
                            ref={dropdownRef}
                            style={{
                                position: 'fixed',
                                top: dropdownPosition.top + 'px',
                                left: dropdownPosition.left + 'px',
                                width: dropdownPosition.width + 'px',
                                zIndex: 999999,
                                background: '#ffffff',
                                border: '1.5px solid #e2e8f0',
                                borderRadius: '8px',
                                boxShadow: '0 10px 25px rgba(15, 14, 30, 0.08)',
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                maxHeight: '250px',
                                animation: 'dropdownFade 0.2s ease',
                                pointerEvents: 'auto'
                            }}
                        >
                            {/* -- SEARCH BAR REMOVED -- */}
                            <div style={{ flex: 1, overflowY: 'auto', maxHeight: '200px' }}>
                                {filteredOptions.length > 0 ? (
                                    filteredOptions.slice(0, 20).map(opt => (
                                        <div
                                            key={opt}
                                            className="dropdown-item"
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                onChange(opt);
                                                setSearchTerm("");
                                                setIsOpen(false);
                                            }}
                                        >
                                            {opt}
                                        </div>
                                    ))
                                ) : (
                                    <div className="dropdown-item" style={{ color: "#94a3b8", fontStyle: "italic" }}>
                                        {searchTerm.trim() ? "No results found" : "Type to search..."}
                                    </div>
                                )}
                            </div>
                            <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
                            {onCreateNew && (
                                <div
                                    className="dropdown-item"
                                    style={{ color: "#099268", fontWeight: 600 }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onCreateNew();
                                        setIsOpen(false);
                                    }}
                                >
                                    + Create {getDoctypeAlias('New')} {entityName}
                                </div>
                            )}
                            {onAdvancedSearch && (
                                <div
                                    className="dropdown-item"
                                    style={{ color: "#099268", fontWeight: 600 }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onAdvancedSearch();
                                        setIsOpen(false);
                                    }}
                                >
                                    🔍 Advanced Search
                                </div>
                            )}
                        </div>,
                        document.body
                    )}
                </div>
                {/* -- INFO BUTTON REMOVED -- */}
            </div>
        </div>
    );
}

// RichTextEditor component
function RichTextEditor({ value, onChange, placeholder }) {
    const editorRef = useRef(null);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        if (editorRef.current && !isTyping) {
            const currentContent = editorRef.current.innerHTML;
            if (currentContent !== value) {
                editorRef.current.innerHTML = value || '';
            }
        }
    }, [value, isTyping]);

    const handleInput = (e) => {
        const content = e.currentTarget.innerHTML;
        onChange(content);
    };

    const execCommand = (command, valueParam = null) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        document.execCommand(command, false, valueParam);
        onChange(editorRef.current.innerHTML);
    };

    return (
        <div className="rich-editor-container">
            <div className="rich-editor-toolbar">
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }}><Bold size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }}><Italic size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('underline'); }}><Underline size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('strikeThrough'); }}><Strikethrough size={14} /></button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyLeft'); }}><AlignLeft size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyCenter'); }}><AlignCenter size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyRight'); }}><AlignRight size={14} /></button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('formatBlock', '<blockquote>'); }}><Quote size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('formatBlock', '<pre>'); }}><Code size={14} /></button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); }}><LinkIcon size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); }}><ImageIcon size={14} /></button>
                <div className="toolbar-divider" />
                <div className="color-picker-wrapper">
                    <button type="button" onMouseDown={(e) => { e.preventDefault(); setShowColorPicker(!showColorPicker); }}><Palette size={14} /></button>
                    {showColorPicker && (
                        <div className="color-picker-dropdown">
                            <div className="color-grid">
                                {['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000', '#FFC0CB', '#808080'].map(color => (
                                    <div key={color} className="color-option" style={{ backgroundColor: color }}
                                        onMouseDown={(e) => { e.preventDefault(); execCommand('foreColor', color); setShowColorPicker(false); }} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('removeFormat'); }}>Clear</button>
            </div>
            <div
                ref={editorRef}
                className="rich-editor-content"
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                data-placeholder={placeholder}
            />
        </div>
    );
}

// DateInput component
function DateInput({ value, onChange, placeholder, className = "" }) {
    const inputRef = useRef(null);

    const handleWrapperClick = () => {
        if (inputRef.current) {
            inputRef.current.focus();
            inputRef.current.showPicker?.();
        }
    };

    return (
        <div className={`date-input-wrapper ${className}`} onClick={handleWrapperClick} style={{ position: 'relative', width: '100%', cursor: 'pointer' }}>
            <input ref={inputRef} type="date" className="searchable-input" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={{ width: '100%', cursor: 'pointer' }} />
            <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }}>
                <Calendar size={16} />
            </span>
        </div>
    );
}

// DataTable component
function DataTable({ columns, rows, onAdd, onDelete, onRowChange, emptyMessage = "No items added yet." }) {
    return (
        <div>
            <div className="child-table-container">
                <table className="child-table">
                    <thead>
                        <tr>
                            {columns.map((col, idx) => (
                                <th key={idx} style={{ width: col.width, textAlign: col.align || 'left' }}>
                                    {col.label}
                                    {col.required && <span className="required-star"> *</span>}
                                </th>
                            ))}
                            <th style={{ width: '40px', textAlign: 'center' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows && rows.length > 0 ? (
                            rows.map((row, index) => (
                                <tr key={index}>
                                    {columns.map((col, colIdx) => (
                                        <td key={colIdx}>
                                            {col.type === 'select' ? (
                                                <SearchableSelect
                                                    options={col.options || []}
                                                    value={col.getDisplayName ? col.getDisplayName(row[col.field]) : row[col.field] || ""}
                                                    onChange={(val) => {
                                                        const resolvedVal = col.getValueFromDisplay ? col.getValueFromDisplay(val) : val;
                                                        onRowChange(index, col.field, resolvedVal);
                                                    }}
                                                    placeholder={col.placeholder || "Select..."}
                                                    entityName={col.entityName || ""}
                                                    onCreateNew={col.onCreateNew}
                                                    onAdvancedSearch={col.onAdvancedSearch}
                                                    canNavigate={col.canNavigate}
                                                    onNavigateToDetail={col.onNavigateToDetail ? () => col.onNavigateToDetail(row) : undefined}
                                                />
                                            ) : col.type === 'checkbox' ? (
                                                <input type="checkbox" checked={row[col.field] || false} onChange={(e) => onRowChange(index, col.field, e.target.checked)} style={{ accentColor: '#099268', width: '16px', height: '16px' }} />
                                            ) : col.type === 'number' ? (
                                                <input type="number" className="searchable-input" value={row[col.field] || ""} onChange={(e) => onRowChange(index, col.field, e.target.value)} placeholder={col.placeholder || ""} step={col.step || "any"} />
                                            ) : col.type === 'date' ? (
                                                <DateInput value={row[col.field] || ""} onChange={(val) => onRowChange(index, col.field, val)} placeholder={col.placeholder || ""} />
                                            ) : (
                                                <input
                                                    type="text"
                                                    className="searchable-input"
                                                    value={row[col.field] || ""}
                                                    onChange={(e) => onRowChange(index, col.field, e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            e.target.blur();
                                                        }
                                                    }}
                                                    placeholder={col.placeholder || ""}
                                                />
                                            )}
                                        </td>
                                    ))}
                                    <td style={{ textAlign: 'center' }}>
                                        <button type="button" className="delete-row-btn" onClick={() => onDelete(index)}><Trash2 size={14} /></button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length + 1}>
                                    <div className="child-table-empty">{emptyMessage}</div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {onAdd && (
                <button type="button" className="add-row-btn" onClick={onAdd}>
                    <Plus size={14} /> Add Row
                </button>
            )}
        </div>
    );
}

// ActivityHeatmap component
function ActivityHeatmap({ activities = [] }) {
    const generateHeatmapData = () => {
        const today = new Date();
        const oneYearAgo = new Date(today);
        oneYearAgo.setFullYear(today.getFullYear() - 1);

        const days = [];
        const current = new Date(oneYearAgo);

        while (current <= today) {
            const dateStr = current.toISOString().split('T')[0];
            const count = activities.filter(a => {
                const activityDate = new Date(a.created_at).toISOString().split('T')[0];
                return activityDate === dateStr;
            }).length;

            days.push({ date: new Date(current), count, dayOfWeek: current.getDay(), week: Math.floor((current - oneYearAgo) / (7 * 24 * 60 * 60 * 1000)) });
            current.setDate(current.getDate() + 1);
        }
        return days;
    };

    const heatmapData = generateHeatmapData();
    const weeks = [];
    let currentWeek = [];
    let currentWeekIndex = 0;

    heatmapData.forEach((day, index) => {
        if (day.week !== currentWeekIndex) {
            if (currentWeek.length > 0) weeks.push(currentWeek);
            currentWeek = [];
            currentWeekIndex = day.week;
        }
        currentWeek.push(day);
        if (index === heatmapData.length - 1) weeks.push(currentWeek);
    });

    const getColor = (count) => {
        if (count === 0) return '#ebedf0';
        if (count === 1) return '#9be9a8';
        if (count === 2) return '#40c463';
        if (count === 3) return '#30a14e';
        return '#216e39';
    };

    return (
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Activity</div>
            </div>
            <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', padding: '10px 0' }}>
                {weeks.map((week, weekIndex) => (
                    <div key={weekIndex} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        {week.map((day, dayIndex) => (
                            <div key={dayIndex} style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: getColor(day.count) }} />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ActivityFeed component
function ActivityFeed({ activities = [], currentUserEmail = "" }) {
    const timeAgo = (dateString) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffMs = now - date;
            const diffMinutes = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMinutes / 60);
            const diffDays = Math.floor(diffHours / 24);

            if (diffMinutes < 1) return 'just now';
            if (diffMinutes === 1) return '1 minute ago';
            if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
            if (diffHours === 1) return '1 hour ago';
            if (diffHours < 24) return `${diffHours} hours ago`;
            if (diffDays === 1) return 'yesterday';
            if (diffDays < 30) return `${diffDays} days ago`;
            if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
            return `${Math.floor(diffDays / 365)} years ago`;
        } catch (e) { return ''; }
    };

    const getUserDisplayName = (email) => {
        if (!email) return 'Unknown User';
        if (email === currentUserEmail) return 'You';
        const namePart = email.split('@')[0];
        const nameParts = namePart.split(/[._-]/);
        return nameParts.map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(' ');
    };

    if (!activities || activities.length === 0) {
        return <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' }}>No activity recorded for this item yet.</div>;
    }

    return (
        <div>
            {activities.map((activity, index) => {
                const displayName = getUserDisplayName(activity.user_email);
                const initials = displayName === 'You' ? 'YOU' : displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                let description = activity.description || activity.action || 'made a change';

                return (
                    <div key={activity.id || index} style={{ display: 'flex', gap: '12px', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#64748b', flexShrink: 0 }}>
                            {initials}
                        </div>
                        <div style={{ flex: 1 }}>
                            <div>
                                <span style={{ fontWeight: 500, color: '#1e293b' }}>{displayName}</span>
                                {' '}
                                <span style={{ color: '#64748b' }}>{description}</span>
                                <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: '4px' }}>— {timeAgo(activity.created_at)}</span>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

const extractDataArray = (responseData) => {
    if (Array.isArray(responseData)) return responseData;
    if (responseData?.data && Array.isArray(responseData.data)) return responseData.data;
    if (responseData?.results && Array.isArray(responseData.results)) return responseData.results;
    if (responseData?.items && Array.isArray(responseData.items)) return responseData.items;
    return [];
};

const INITIAL_FORM = {
    item_code: "", item_name: "", alternate_name: "", description: "", image: "", brand: "",
    item_group_id: "", model_number: "", hsn_sac_code: "", barcode: "", barcode_type: "CODE128", sku: "", tags: "",
    qr_code: "", status: "Active", end_of_life: "", disabled_for_purchase: false,
    disabled_for_sales: false, disabled_for_manufacturing: false, is_stock_item: true,
    is_service_item: false, is_asset_item: false, is_manufactured_item: false,
    is_subcontracted_item: false, has_batch_no: false, has_serial_no: false,
    has_expiry_date: false, warranty_tracking: false, warranty_period: null,
    stock_uom_id: "", purchase_uom_id: "", sales_uom_id: "", manufacturing_uom_id: "",
    weight_uom_id: "", allow_fractional_qty: false, decimal_precision: 2,
    uom_conversions: [], disabled: false, maintain_stock: true, has_variants: false,
    allow_alternative_item: false, is_zero_rated: false, is_exempt: false,
    is_fixed_asset: false, opening_stock: 0, valuation_rate: 0, standard_selling_rate: 0,
    reorder_level: 0, reorder_qty: 0, safety_stock: 0, lead_time_days: 0,
    default_warehouse: "", default_purchase_warehouse: "", default_sales_warehouse: "",
    transit_warehouse: "", valuation_method: "FIFO", allow_negative_stock: false,
    shelf_life: null, warranty_days: null, barcodes: [], auto_reorder: [],
    preferred_supplier: "", min_order_qty: 0, max_order_qty: 0, purchase_lead_time: 0,
    last_purchase_rate: 0, allow_purchase: true, is_customer_provided_item: false,
    delivered_by_supplier: false, supplier_items: [], country_of_origin: "",
    selling_price: 0, min_selling_price: 0, max_discount: 0, grant_commission: false,
    allow_sales: true, customer_items: [], purchase_price: 0, wholesale_price: 0,
    retail_price: 0, distributor_price: 0, currency: localStorage.getItem("company_currency") || "INR", price_list_items: [],
    tax_category: "", gst_rate: 0, cgst: 0, sgst: 0, igst: 0, tax_mappings: [],
    default_bom: "", routing: "", production_uom_id: "", scrap_percentage: 0,
    yield_percentage: 0, make_to_stock: false, make_to_order: false,
    include_item_in_manufacturing: true, supply_raw_materials_for_purchase: false,
    quality_inspection_required: false, incoming_inspection: false, outgoing_inspection: false,
    length: null, width: null, height: null, volume: null, net_weight: null,
    gross_weight: null, weight_per_unit: null, pack_size: "", units_per_box: 0,
    units_per_carton: 0, pallet_quantity: 0, income_account: "", expense_account: "",
    inventory_account: "", cost_center: "", standard_cost: 0, enable_deferred_expense: false,
    enable_deferred_revenue: false, company_defaults: [], variant_based_on: "Item Attribute",
    manufacturer: "", variant_attributes: [], generated_variants: [], item_attributes: [],
    attachments: [],
};
const timeAgo = (dateString) => {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMinutes = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMinutes / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMinutes < 1) return 'just now';
        if (diffMinutes === 1) return '1 minute ago';
        if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
        if (diffHours === 1) return '1 hour ago';
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays === 1) return 'yesterday';
        if (diffDays < 30) return `${diffDays} days ago`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
        return `${Math.floor(diffDays / 365)} years ago`;
    } catch (e) { return ''; }
};

export default function ItemDetail() {
    const { item_code } = useParams();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeSubModal = searchParams.get('modal');
    const companyCurrency = useCompanyCurrency();

    const [form, setForm] = useState(INITIAL_FORM);
    const [originalItem, setOriginalItem] = useState(null);

    useEffect(() => {
        if (companyCurrency && (!form.currency || form.currency === "USD")) {
            setForm(prev => ({ ...prev, currency: companyCurrency }));
        }
    }, [companyCurrency]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [activeTab, setActiveTab] = useState("basic");
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);

    const [discoveredSections, setDiscoveredSections] = useState(null);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById("item-detail-form") || document.querySelector(".scroll-area") || document.querySelector(".item-detail-page");
        if (formEl) {
            setDiscoveredSections(discoverFormLayoutFromDOM(formEl));
        }
        setShowCustomizeModal(true);
    };

    // Central Global DocType Customisation Hook for ItemMaster
    const itemCustom = useDocTypeCustomization("ItemMaster");
    const {
        getFieldProperty,
        isFieldHidden,
        isFieldRequired,
        isFieldReadOnly,
        getFieldValue,
        setFieldValue,
        prepareCustomFieldsForSave,
        getSectionCustomFields,
        getCustomSections,
        capabilities,
        customFields
    } = itemCustom;
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // Reference data
    const [itemGroups, setItemGroups] = useState([]);
    const [itemGroupsData, setItemGroupsData] = useState([]);
    const [uoms, setUoms] = useState([]);
    const [uomsData, setUomsData] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [warehousesData, setWarehousesData] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [accountsData, setAccountsData] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [suppliersData, setSuppliersData] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [companiesData, setCompaniesData] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [priceListsData, setPriceListsData] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [taxCategoriesData, setTaxCategoriesData] = useState([]);
    const [itemAttributes, setItemAttributes] = useState([]);
    const [itemAttributesData, setItemAttributesData] = useState([]);
    const [customerItemGroups, setCustomerItemGroups] = useState([]);
    const [customerItemGroupsData, setCustomerItemGroupsData] = useState([]);
    const [customerNames, setCustomerNames] = useState([]);
    const [customerNamesData, setCustomerNamesData] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [costCentersData, setCostCentersData] = useState([]);
    const [countries, setCountries] = useState([]);
    const [countriesData, setCountriesData] = useState([]);
    const [masterCurrencies, setMasterCurrencies] = useState([]);
    const [barcodeTypes, setBarcodeTypes] = useState(DEFAULT_BARCODE_TYPES);
    const [isGeneratingBarcode, setIsGeneratingBarcode] = useState(false);
    const [barcodeGenError, setBarcodeGenError] = useState(null);

    const [users, setUsers] = useState([]);
    const [activities, setActivities] = useState([]);
    const [currentUserEmail, setCurrentUserEmail] = useState("");

    // Modal states
    const [showCreateItemGroupModal, setShowCreateItemGroupModal] = useState(false);
    const [showCreateUomModal, setShowCreateUomModal] = useState(false);
    const [showCreateWarehouseModal, setShowCreateWarehouseModal] = useState(false);
    const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreateTaxCategoryModal, setShowCreateTaxCategoryModal] = useState(false);
    const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);
    const [showCreateCustomerGroupModal, setShowCreateCustomerGroupModal] = useState(false);
    const [showCreateItemAttributeModal, setShowCreateItemAttributeModal] = useState(false);
    const [showAddToDoModal, setShowAddToDoModal] = useState(false);

    // Pending fields
    const [pendingUomField, setPendingUomField] = useState(null);
    const [pendingWarehouseField, setPendingWarehouseField] = useState(null);
    const [pendingCompanyField, setPendingCompanyField] = useState(null);
    const [pendingPriceListField, setPendingPriceListField] = useState(null);
    const [pendingTaxCategoryField, setPendingTaxCategoryField] = useState(null);
    const [pendingSupplierField, setPendingSupplierField] = useState(null);
    const [pendingAccountField, setPendingAccountField] = useState(null);
    const [editingCompanyIndex, setEditingCompanyIndex] = useState(null);
    const [editingPriceListIndex, setEditingPriceListIndex] = useState(null);
    const [editingVariantAttributeIndex, setEditingVariantAttributeIndex] = useState(null);
    const [editingCustomerItemIndex, setEditingCustomerItemIndex] = useState(null);

    // Variant creation states
    const [showCreateDropdown, setShowCreateDropdown] = useState(false);
    const createDropdownRef = useRef(null);
    const [showViewDropdown, setShowViewDropdown] = useState(false);
    const viewDropdownRef = useRef(null);
    const [showSingleVariantModal, setShowSingleVariantModal] = useState(false);
    const [showMultiVariantModal, setShowMultiVariantModal] = useState(false);
    const [singleVariantValues, setSingleVariantValues] = useState({});
    const [multiVariantValues, setMultiVariantValues] = useState({});
    const [attributeOptions, setAttributeOptions] = useState({});
    const [variantCreating, setVariantCreating] = useState(false);
    const [showPriceListModal, setShowPriceListModal] = useState(false);



    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    // Helper functions
    const getGroupId = (name) => {
        if (!name) return "";
        const found = itemGroupsData.find(g => g.name === name);
        return found?.id || name;
    };
    const getGroupName = (id) => {
        if (!id) return "";
        const found = itemGroupsData.find(g => g.id === id);
        return found?.name || id;
    };
    const getUomId = (name) => {
        if (!name) return null;
        const found = uomsData.find(u => u.uom_name === name);
        return found?.id || null;
    };
    const getUomName = (id) => {
        if (!id) return "";
        const found = uomsData.find(u => u.id === id);
        return found?.uom_name || id;
    };
    const getWarehouseId = (name) => {
        if (!name) return "";
        const found = warehousesData.find(w => w.warehouse_name === name);
        return found?.id || name;
    };
    const getWarehouseName = (id) => {
        if (!id) return "";
        const found = warehousesData.find(w => w.id === id);
        return found?.warehouse_name || id;
    };
    const getCompanyId = (name) => {
        if (!name) return "";
        const found = companiesData.find(c => c.company_name === name);
        return found?.id || name;
    };
    const getCompanyName = (id) => {
        if (!id) return "";
        const found = companiesData.find(c => c.id === id);
        return found?.company_name || id;
    };
    const getTaxCategoryId = (name) => {
        if (!name) return "";
        const found = taxCategoriesData.find(t => t.name === name);
        return found?.id || name;
    };
    const getTaxCategoryName = (id) => {
        if (!id) return "";
        const found = taxCategoriesData.find(t => t.id === id);
        return found?.name || id;
    };
    const getSupplierId = (name) => {
        if (!name) return "";
        const found = suppliersData.find(s => s.supplier_name === name);
        return found?.id || name;
    };
    const getSupplierName = (id) => {
        if (!id) return "";
        const found = suppliersData.find(s => s.id === id);
        return found?.supplier_name || id;
    };
    const getPriceListId = (name) => {
        if (!name) return "";
        const found = priceListsData.find(pl => pl.price_list_name === name);
        return found?.id || name;
    };
    const getPriceListName = (id) => {
        if (!id) return "";
        const found = priceListsData.find(pl => pl.id === id);
        return found?.price_list_name || id;
    };

    // Fetch functions
    const fetchReferenceData = async () => {
        try {
            const endpoints = [
                { url: `${API_BASE_URL}/items/groups/?limit=500`, setter: (data) => { setItemGroupsData(data); setItemGroups(data.map(g => g.name)); } },
                { url: `${API_BASE_URL}/uom?limit=500`, setter: (data) => { setUomsData(data); setUoms(data.map(u => u.uom_name)); } },
                { url: `${API_BASE_URL}/warehouses?limit=500`, setter: (data) => { setWarehousesData(data); setWarehouses(data.map(w => w.warehouse_name)); } },
                { url: `${API_BASE_URL}/accounts?limit=500&is_group=false`, setter: (data) => { setAccountsData(data); setAccounts(data.map(a => a.account_name)); } },
                { url: `${API_BASE_URL}/suppliers?limit=500`, setter: (data) => { setSuppliersData(data); setSuppliers(data.map(s => s.supplier_name)); } },
                { url: `${API_BASE_URL}/companies?limit=500`, setter: (data) => { setCompaniesData(data); setCompanies(data.map(c => c.company_name)); } },
                { url: `${API_BASE_URL}/price-lists?limit=500`, setter: (data) => { setPriceListsData(data); setPriceLists(data.map(pl => pl.price_list_name)); } },
                { url: `${API_BASE_URL}/tax-categories?limit=500`, setter: (data) => { setTaxCategoriesData(data); setTaxCategories(data.map(t => t.name)); } },
                { url: `${API_BASE_URL}/item-attributes?limit=500`, setter: (data) => { setItemAttributesData(data); setItemAttributes(data.map(a => a.attribute_name || a.name)); } },
                { url: `${API_BASE_URL}/customers?limit=500`, setter: (data) => { setCustomerNamesData(data); setCustomerNames(data.map(c => c.customer_name)); } },
                { url: `${API_BASE_URL}/customer-groups?limit=500`, setter: (data) => { setCustomerItemGroupsData(data); setCustomerItemGroups(data.map(g => g.group_name)); } },
                { url: `${API_BASE_URL}/cost-centers?limit=500`, setter: (data) => { setCostCentersData(data); setCostCenters(data.map(c => c.cost_center_name)); } },
                { url: `${API_BASE_URL}/countries`, setter: (data) => { setCountriesData(data); setCountries(data.map(c => c.country_name)); } },
                {
                    url: `${API_BASE_URL}/currencies`, setter: (data) => {
                        const apiCurrencies = Array.isArray(data) ? data : (data.data || data.currencies || []);
                        const currencyNames = apiCurrencies.map(c => c.currency_name || c.name);
                        const topCurrencies = [companyCurrency, "INR", "USD", "EUR", "GBP", "JPY", "AUD", "CAD", "AED", "SGD", "CNY"].filter(Boolean);
                        setMasterCurrencies([...new Set([...topCurrencies, ...currencyNames])]);
                    }
                },
                { url: `${API_BASE_URL}/users`, setter: (data) => { if (data.users) setUsers(data.users); } },
                { url: `${API_BASE_URL}/items/barcode-types`, setter: (data) => { if (Array.isArray(data) && data.length > 0) setBarcodeTypes(data); } },
            ];

            await Promise.all(endpoints.map(async ({ url, setter }) => {
                try {
                    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
                    if (res.ok) {
                        const data = await res.json();
                        const dataArray = extractDataArray(data);
                        setter(dataArray);
                    }
                } catch (e) { console.error(`Error fetching ${url}:`, e); }
            }));
        } catch (error) {
            console.error("Error fetching reference data:", error);
        }
    };

    const fetchItem = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/${item_code}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setOriginalItem(data);
                const enrichedBarcodes = (data.barcodes || []).map(b => ({
                    ...b,
                    uom: b.uom || b.uom_name || ""
                }));
                setForm({ ...INITIAL_FORM, ...data, barcodes: enrichedBarcodes });
                setImagePreview(data.image);
                await fetchReferenceData();
            } else if (res.status === 404) {
                navigate('/items');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchActivities = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/${item_code}/activities`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setActivities(data);
            } else {
                setActivities([]);
            }
        } catch (error) {
            console.error("Error fetching activities:", error);
            setActivities([]);
        }
    };

    const fetchAttributeValuesForVariant = async (attributeName) => {
        try {
            const res = await fetch(`${API_BASE_URL}/item-attributes?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = extractDataArray(data);
                const found = dataArray.find(a =>
                    (a.attribute_name || a.name) === attributeName
                );
                // Try common field names for values
                return found?.values || found?.attribute_values || found?.options || [];
            }
        } catch (e) { console.error("Error fetching attribute values:", e); }
        return [];
    };

    const openSingleVariant = async () => {
        setShowCreateDropdown(false);
        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
        if (attrs.length === 0) {
            alert('Please add variant attributes first in the Variants tab.');
            return;
        }
        const opts = {};
        for (const attr of attrs) {
            opts[attr.attribute] = await fetchAttributeValuesForVariant(attr.attribute);
        }
        setAttributeOptions(opts);
        const initVals = {};
        attrs.forEach(a => { initVals[a.attribute] = ''; });
        setSingleVariantValues(initVals);
        setShowSingleVariantModal(true);
    };

    const openMultiVariant = async () => {
        setShowCreateDropdown(false);
        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
        if (attrs.length === 0) {
            alert('Please add variant attributes first in the Variants tab.');
            return;
        }
        const opts = {};
        for (const attr of attrs) {
            opts[attr.attribute] = await fetchAttributeValuesForVariant(attr.attribute);
        }
        setAttributeOptions(opts);
        const initVals = {};
        attrs.forEach(a => { initVals[a.attribute] = []; });
        setMultiVariantValues(initVals);
        setShowMultiVariantModal(true);
    };

    const generateCartesian = (attrs, values) => {
        return attrs.reduce((acc, key) => {
            const vals = values[key] || [];
            if (acc.length === 0) return vals.map(v => ({ [key]: v }));
            return acc.flatMap(existing => vals.map(v => ({ ...existing, [key]: v })));
        }, []);
    };

    const getAbbreviationOrValue = (attributeName, value) => {
        const opts = attributeOptions[attributeName] || [];
        const found = opts.find(o => (typeof o === 'object' ? o.value === value : o === value));
        return (found && found.abbreviation) ? found.abbreviation : value;
    };

    const handleCreateSingleVariant = async () => {
        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
        const missing = attrs.filter(a => !singleVariantValues[a.attribute]?.trim());
        if (missing.length > 0) {
            alert(`Please select a value for: ${missing.map(a => a.attribute).join(', ')}`);
            return;
        }
        setVariantCreating(true);
        try {
            const suffix = attrs.map(a => getAbbreviationOrValue(a.attribute, singleVariantValues[a.attribute])).filter(v => v?.trim()).join('-');
            const variantCode = `${form.item_code}-${suffix}`;
            const variantAttrRows = attrs.map(a => ({
                attribute: a.attribute,
                value: singleVariantValues[a.attribute]
            }));
            const payload = {
                ...form,
                item_code: variantCode,
                item_name: `${form.item_name} - ${suffix}`,
                item_group_id: form.item_group_id,
                stock_uom_id: form.stock_uom_id,
                variant_of: form.item_code,
                has_variants: false,
                variant_attributes: variantAttrRows,
                id: undefined,
                created_at: undefined,
                updated_at: undefined
            };
            setShowSingleVariantModal(false);
            navigate('/items/new', { state: { initialData: payload } });
        } catch (e) {
            alert('Error preparing variant');
        } finally {
            setVariantCreating(false);
        }
    };

    const handleCreateMultiVariants = async () => {
        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
        const hasAll = attrs.every(a => (multiVariantValues[a.attribute] || []).length > 0);
        if (!hasAll) {
            alert('Please select at least one value for each attribute.');
            return;
        }
        setVariantCreating(true);
        const keys = attrs.map(a => a.attribute);
        const combos = generateCartesian(keys, multiVariantValues);
        let created = 0, failed = 0;
        for (const combody of combos) {
            try {
                const suffix = Object.entries(combody).map(([attr, val]) => getAbbreviationOrValue(attr, val)).filter(v => v?.trim()).join('-');
                const variantCode = `${form.item_code}-${suffix}`;
                const variantAttrRows = Object.entries(combody).map(([attr, val]) => ({
                    attribute: attr, value: val
                }));
                const payload = {
                    item_code: variantCode,
                    item_name: `${form.item_name} - ${suffix}`,
                    item_group_id: form.item_group_id,
                    stock_uom_id: form.stock_uom_id,
                    variant_of: form.item_code,
                    has_variants: false,
                    variant_attributes: variantAttrRows,
                };
                const res = await fetch(`${API_BASE_URL}/items/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify(payload)
                });
                if (res.ok) created++;
                else failed++;
            } catch { failed++; }
        }
        setVariantCreating(false);
        alert(`Done! ${created} variant(s) created${failed > 0 ? `, ${failed} failed (may already exist)` : ''}.`);
        setShowMultiVariantModal(false);
        fetchActivities();
    };

    const fetchCurrentUser = async () => {
        try {
            const token = localStorage.getItem('access_token');
            if (!token) return;
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const decoded = JSON.parse(atob(base64));
            const userEmail = decoded.sub;
            setCurrentUserEmail(userEmail);
        } catch (error) {
            console.error("Failed to get user from token:", error);
        }
    };

    useEffect(() => {
        fetchItem();
        fetchActivities();
        fetchCurrentUser();
    }, [item_code]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (createDropdownRef.current && !createDropdownRef.current.contains(e.target)) {
                setShowCreateDropdown(false);
            }
            if (viewDropdownRef.current && !viewDropdownRef.current.contains(e.target)) {
                setShowViewDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Handle change
    const handleChange = (field, value) => {
        const numericFields = ['opening_stock', 'valuation_rate', 'standard_selling_rate', 'reorder_level',
            'reorder_qty', 'safety_stock', 'lead_time_days', 'min_order_qty', 'max_order_qty',
            'purchase_lead_time', 'last_purchase_rate', 'selling_price', 'min_selling_price',
            'max_discount', 'purchase_price', 'wholesale_price', 'retail_price', 'distributor_price',
            'gst_rate', 'cgst', 'sgst', 'igst', 'scrap_percentage', 'yield_percentage',
            'units_per_box', 'units_per_carton', 'pallet_quantity', 'standard_cost',
            'length', 'width', 'height', 'volume', 'net_weight', 'gross_weight', 'weight_per_unit',
            'warranty_period', 'decimal_precision', 'shelf_life', 'warranty_days'];

        if (numericFields.includes(field)) {
            if (value === "" || value === null || value === undefined) {
                setForm(prev => ({ ...prev, [field]: "" }));
            } else {
                const numValue = parseFloat(value);
                setForm(prev => ({ ...prev, [field]: isNaN(numValue) ? 0 : numValue }));
            }
        } else {
            setForm(prev => ({ ...prev, [field]: value }));
        }
        setIsDirty(true);
    };

    const handleNumberBlur = (field) => {
        if (form[field] === "" || form[field] === null || form[field] === undefined) {
            setForm(prev => ({ ...prev, [field]: 0 }));
        }
    };

    const handleNavigateToCreateSupplier = () => {
        saveModalState();
        navigate('/create-supplier');
    };

    const handleCheckboxChange = (field) => {
        setForm(prev => ({ ...prev, [field]: !prev[field] }));
        setIsDirty(true);
    };

    // Image upload
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB');
            e.target.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
            handleChange("image", reader.result);
        };
        reader.readAsDataURL(file);

        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await fetch(`${API_BASE_URL}/items/${item_code}/image`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });
            if (res.ok) {
                const data = await res.json();
                const imageUrl = data.url.startsWith('http') ? data.url : `${API_BASE_URL.replace('/api', '')}${data.url}`;
                setImagePreview(imageUrl);
                handleChange("image", imageUrl);
            } else {
                const error = await res.json();
                setImagePreview(originalItem?.image || null);
                alert(error.detail || 'Failed to upload image');
            }
        } catch (error) {
            console.error('Image upload failed:', error);
            setImagePreview(originalItem?.image || null);
            alert('Error uploading image');
        } finally {
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    // Save
    const handleSave = async () => {
        setSaving(true);
        try {
            const { custom_fields, supports_persistence, warning } = prepareCustomFieldsForSave();
            if (Object.keys(custom_fields).length > 0 && !supports_persistence) {
                console.warn(warning);
                alert("Notice: Custom fields on ItemMaster cannot be saved to the database yet. Standard item fields will be saved.");
            }
            const emptyToNull = (value) => {
                if (value === "" || value === null || value === undefined) return null;
                return value;
            };
            const safeFloat = (val) => { const n = parseFloat(val); return isNaN(n) ? 0 : n; };
            const safeInt = (val) => { const n = parseInt(val); return isNaN(n) ? 0 : n; };

            // Build UOM conversions
            const rawUomConversions = (form.uom_conversions || [])
                .filter(u => u.uom_id)
                .map(u => ({
                    uom_id: u.uom_id,
                    conversion_factor: safeFloat(u.conversion_factor) || 1,
                    is_default_purchase: u.is_default_purchase || false,
                    is_default_sales: u.is_default_sales || false,
                }));

            const seenUoms = new Map();
            rawUomConversions.forEach(u => seenUoms.set(u.uom_id, u));
            if (form.stock_uom_id && !seenUoms.has(form.stock_uom_id)) {
                seenUoms.set(form.stock_uom_id, {
                    uom_id: form.stock_uom_id,
                    conversion_factor: 1,
                    is_default_purchase: false,
                    is_default_sales: false,
                });
            }
            const uom_conversions = Array.from(seenUoms.values());


            const payload = {
                // 1. Basic Information
                item_code: form.item_code.trim(),
                item_name: form.item_name || form.item_code,
                alternate_name: emptyToNull(form.alternate_name),
                description: emptyToNull(form.description),
                image: emptyToNull(form.image),
                brand: emptyToNull(form.brand),
                item_group_id: form.item_group_id,
                model_number: emptyToNull(form.model_number),
                hsn_sac_code: emptyToNull(form.hsn_sac_code),
                barcode: emptyToNull(form.barcode),
                barcode_type: emptyToNull(form.barcode_type),
                sku: emptyToNull(form.sku),
                tags: emptyToNull(form.tags),
                status: form.status || "Active",
                end_of_life: emptyToNull(form.end_of_life),

                // 2. Flags & Settings
                disabled: form.disabled || false,
                maintain_stock: form.maintain_stock ?? true,
                has_variants: form.has_variants || false,
                allow_alternative_item: form.allow_alternative_item || false,
                is_zero_rated: form.is_zero_rated || false,
                is_exempt: form.is_exempt || false,
                is_fixed_asset: form.is_fixed_asset || false,
                is_stock_item: form.is_stock_item ?? true,
                is_service_item: form.is_service_item || false,
                is_asset_item: form.is_asset_item || false,
                is_manufactured_item: form.is_manufactured_item || false,
                is_subcontracted_item: form.is_subcontracted_item || false,
                has_batch_no: form.has_batch_no || false,
                has_serial_no: form.has_serial_no || false,
                has_expiry_date: form.has_expiry_date || false,
                warranty_tracking: form.warranty_tracking || false,
                warranty_period: form.warranty_period ? safeInt(form.warranty_period) : null,

                // 3. Values
                opening_stock: safeFloat(form.opening_stock),
                valuation_rate: safeFloat(form.valuation_rate),
                standard_selling_rate: safeFloat(form.standard_selling_rate),

                // 4. UOM
                stock_uom_id: form.stock_uom_id,
                purchase_uom_id: emptyToNull(form.purchase_uom_id),
                sales_uom_id: emptyToNull(form.sales_uom_id),
                manufacturing_uom_id: emptyToNull(form.manufacturing_uom_id),
                weight_uom_id: emptyToNull(form.weight_uom_id),
                production_uom_id: emptyToNull(form.production_uom_id),
                allow_fractional_qty: form.allow_fractional_qty || false,
                decimal_precision: safeInt(form.decimal_precision) || 2,
                uom_conversions: uom_conversions,

                // 5. Inventory
                reorder_level: safeFloat(form.reorder_level),
                reorder_qty: safeFloat(form.reorder_qty),
                safety_stock: safeFloat(form.safety_stock),
                lead_time_days: safeInt(form.lead_time_days),
                default_warehouse: emptyToNull(form.default_warehouse),
                default_purchase_warehouse: emptyToNull(form.default_purchase_warehouse),
                default_sales_warehouse: emptyToNull(form.default_sales_warehouse),
                transit_warehouse: emptyToNull(form.transit_warehouse),
                valuation_method: form.valuation_method || "FIFO",
                allow_negative_stock: form.allow_negative_stock || false,
                shelf_life: form.shelf_life ? safeInt(form.shelf_life) : null,
                warranty_days: form.warranty_days ? safeInt(form.warranty_days) : null,

                // 6. Child Tables (The missing piece)
                barcodes: (form.barcodes || []).filter(b => b.barcode).map(b => ({
                    barcode: b.barcode,
                    barcode_type: emptyToNull(b.barcode_type),
                    uom: emptyToNull(b.uom)
                })),
                auto_reorder: (form.auto_reorder || []).filter(a => a.warehouse).map(a => ({
                    warehouse: a.warehouse,
                    request_for: emptyToNull(a.request_for),
                    reorder_level: safeFloat(a.reorder_level),
                    reorder_qty: safeFloat(a.reorder_qty),
                    material_request_type: a.material_request_type || "Purchase"
                })),
                supplier_items: (form.supplier_items || []).filter(s => s.supplier).map(s => ({
                    supplier: s.supplier,
                    supplier_item_code: emptyToNull(s.supplier_item_code),
                    lead_time: safeInt(s.lead_time),
                    purchase_uom: emptyToNull(s.purchase_uom),
                    rate: safeFloat(s.rate)
                })),
                customer_items: (form.customer_items || []).filter(c => c.ref_code).map(c => {
                    const found = customerNamesData.find(cust => cust.customer_name === c.customer);
                    return {
                        customer: found ? found.id : (c.customer || ""),
                        customer_group: emptyToNull(c.customer_group),
                        ref_code: c.ref_code
                    };
                }),
                price_list_items: (form.price_list_items || []).filter(p => p.price_list).map(p => ({
                    price_list: p.price_list,
                    currency: p.currency || form.currency || companyCurrency || "INR",
                    rate: safeFloat(p.rate),
                    valid_from: emptyToNull(p.valid_from),
                    valid_to: emptyToNull(p.valid_to)
                })),
                tax_mappings: (form.tax_mappings || []).filter(t => t.item_tax_template || t.tax_category).map(t => ({
                    item_tax_template: emptyToNull(t.item_tax_template),
                    tax_category: emptyToNull(t.tax_category),
                    valid_from: emptyToNull(t.valid_from),
                    valid_to: emptyToNull(t.valid_to),
                    min_net_rate: safeFloat(t.min_net_rate),
                    max_net_rate: safeFloat(t.max_net_rate)
                })),
                company_defaults: (form.company_defaults || []).filter(c => c.company).map(c => ({
                    company: c.company,
                    default_warehouse: emptyToNull(c.default_warehouse),
                    default_price_list: emptyToNull(c.default_price_list),
                    income_account: emptyToNull(c.income_account),
                    expense_account: emptyToNull(c.expense_account)
                })),
                variant_attributes: (form.variant_attributes || []).filter(a => a.attribute).map(a => ({
                    attribute: a.attribute,
                    value: emptyToNull(a.value)
                })),
                item_attributes: (form.item_attributes || []).filter(a => a.attribute).map(a => ({
                    attribute: a.attribute,
                    value: emptyToNull(a.value)
                })),

                // 7. Remaining Fields
                preferred_supplier: emptyToNull(form.preferred_supplier),
                min_order_qty: safeFloat(form.min_order_qty),
                max_order_qty: safeFloat(form.max_order_qty),
                purchase_lead_time: safeInt(form.purchase_lead_time),
                last_purchase_rate: safeFloat(form.last_purchase_rate),
                allow_purchase: form.allow_purchase ?? true,
                is_customer_provided_item: form.is_customer_provided_item || false,
                delivered_by_supplier: form.delivered_by_supplier || false,
                country_of_origin: emptyToNull(form.country_of_origin),
                selling_price: safeFloat(form.selling_price),
                min_selling_price: safeFloat(form.min_selling_price),
                max_discount: safeFloat(form.max_discount),
                grant_commission: form.grant_commission || false,
                allow_sales: form.allow_sales ?? true,
                purchase_price: safeFloat(form.purchase_price),
                wholesale_price: safeFloat(form.wholesale_price),
                retail_price: safeFloat(form.retail_price),
                distributor_price: safeFloat(form.distributor_price),
                currency: form.currency || companyCurrency || "INR",
                tax_category: emptyToNull(form.tax_category),
                gst_rate: safeFloat(form.gst_rate),
                cgst: safeFloat(form.cgst),
                sgst: safeFloat(form.sgst),
                igst: safeFloat(form.igst),
                default_bom: emptyToNull(form.default_bom),
                routing: emptyToNull(form.routing),
                scrap_percentage: safeFloat(form.scrap_percentage),
                yield_percentage: safeFloat(form.yield_percentage),
                make_to_stock: form.make_to_stock || false,
                make_to_order: form.make_to_order || false,
                include_item_in_manufacturing: form.include_item_in_manufacturing ?? true,
                supply_raw_materials_for_purchase: form.supply_raw_materials_for_purchase || false,
                quality_inspection_required: form.quality_inspection_required || false,
                incoming_inspection: form.incoming_inspection || false,
                outgoing_inspection: form.outgoing_inspection || false,
                length: form.length ? safeFloat(form.length) : null,
                width: form.width ? safeFloat(form.width) : null,
                height: form.height ? safeFloat(form.height) : null,
                volume: form.volume ? safeFloat(form.volume) : null,
                net_weight: form.net_weight ? safeFloat(form.net_weight) : null,
                gross_weight: form.gross_weight ? safeFloat(form.gross_weight) : null,
                weight_per_unit: form.weight_per_unit ? safeFloat(form.weight_per_unit) : null,
                pack_size: emptyToNull(form.pack_size),
                units_per_box: safeInt(form.units_per_box),
                units_per_carton: safeInt(form.units_per_carton),
                pallet_quantity: safeInt(form.pallet_quantity),
                income_account: emptyToNull(form.income_account),
                expense_account: emptyToNull(form.expense_account),
                inventory_account: emptyToNull(form.inventory_account),
                cost_center: emptyToNull(form.cost_center),
                standard_cost: safeFloat(form.standard_cost),
                enable_deferred_expense: form.enable_deferred_expense || false,
                enable_deferred_revenue: form.enable_deferred_revenue || false,
                variant_based_on: form.variant_based_on || getDoctypeAlias('Item Attribute'),
                manufacturer: emptyToNull(form.manufacturer)
            };

            const res = await fetch(`${API_BASE_URL}/items/${item_code}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const updated = await res.json();
                setOriginalItem(updated);
                setForm({ ...INITIAL_FORM, ...updated });
                setImagePreview(updated.image);
                setIsDirty(false);
                fetchActivities();
            } else {
                const err = await res.json();
                if (err.detail) {
                    if (Array.isArray(err.detail)) {
                        const errors = err.detail.map(e => `${e.loc?.join('.') || 'field'}: ${e.msg}`).join('\n');
                        alert(`Validation Error:\n${errors}`);
                    } else {
                        alert(String(err.detail));
                    }
                } else {
                    alert("Error saving item. Please try again.");
                }
            }
        } catch (error) {
            console.error("Submit error:", error);
            alert("Network error. Please check your connection and try again.");
        } finally {
            setSaving(false);
        }
    };

    // Table handlers
    const handleUomConversionChange = (index, field, value) => {
        const updated = [...(form.uom_conversions || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, uom_conversions: updated }));
        setIsDirty(true);
    };
    const addUomConversionRow = () => {
        setForm(prev => ({ ...prev, uom_conversions: [...(prev.uom_conversions || []), { uom_id: "", conversion_factor: 1, is_default_purchase: false, is_default_sales: false }] }));
        setIsDirty(true);
    };
    const removeUomConversionRow = (index) => {
        const updated = [...(form.uom_conversions || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, uom_conversions: updated }));
        setIsDirty(true);
    };

    const handleBarcodeChange = (index, field, value) => {
        const updated = [...(form.barcodes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, barcodes: updated }));
        setIsDirty(true);
    };
    const addBarcodeRow = () => {
        setForm(prev => ({ ...prev, barcodes: [...(prev.barcodes || []), { barcode: "", barcode_type: "", uom: "" }] }));
        setIsDirty(true);
    };
    const removeBarcodeRow = (index) => {
        const updated = [...(form.barcodes || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, barcodes: updated }));
        setIsDirty(true);
    };

    const handleGenerateBarcode = async () => {
        if (isGeneratingBarcode) return;

        const selectedType = form.barcode_type || "CODE128";
        const typeInfo = barcodeTypes.find(t => t.type === selectedType);
        if (typeInfo && !typeInfo.can_generate) {
            alert(`Selected format '${typeInfo.name || selectedType}' is manual-entry only. Only CODE128 can be generated internally.`);
            return;
        }

        if (form.barcode && form.barcode.trim()) {
            const confirmed = window.confirm(
                `Item already has primary barcode "${form.barcode}".\n\nGenerate and replace with a new Code 128 barcode?`
            );
            if (!confirmed) return;
        }

        setIsGeneratingBarcode(true);
        setBarcodeGenError(null);

        try {
            const curToken = localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/items/generate-barcode`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(curToken ? { Authorization: `Bearer ${curToken}` } : {})
                },
                body: JSON.stringify({ barcode_type: selectedType })
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                const msg = errData.detail || "Failed to generate barcode";
                setBarcodeGenError(msg);
                alert(`Barcode Generation Failed: ${msg}`);
                return;
            }

            const data = await res.json();
            setForm(prev => ({
                ...prev,
                barcode: data.barcode,
                barcode_type: data.barcode_type || selectedType
            }));
            setIsDirty(true);
        } catch (err) {
            console.error("Barcode generation error:", err);
            setBarcodeGenError(err.message || "Network error");
            alert("Network error while generating barcode.");
        } finally {
            setIsGeneratingBarcode(false);
        }
    };

    const handleAutoReorderChange = (index, field, value) => {
        const updated = [...(form.auto_reorder || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, auto_reorder: updated }));
        setIsDirty(true);
    };
    const addAutoReorderRow = () => {
        setForm(prev => ({ ...prev, auto_reorder: [...(prev.auto_reorder || []), { warehouse: "", request_for: "", reorder_level: 0, reorder_qty: 0, material_request_type: "Purchase" }] }));
        setIsDirty(true);
    };
    const removeAutoReorderRow = (index) => {
        const updated = [...(form.auto_reorder || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, auto_reorder: updated }));
        setIsDirty(true);
    };

    const handleSupplierItemChange = (index, field, value) => {
        const updated = [...(form.supplier_items || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, supplier_items: updated }));
        setIsDirty(true);
    };
    const addSupplierItemRow = () => {
        setForm(prev => ({ ...prev, supplier_items: [...(prev.supplier_items || []), { supplier: "", supplier_item_code: "", lead_time: 0, purchase_uom: "", rate: 0 }] }));
        setIsDirty(true);
    };
    const removeSupplierItemRow = (index) => {
        const updated = [...(form.supplier_items || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, supplier_items: updated }));
        setIsDirty(true);
    };

    const handleCustomerItemChange = (index, field, value) => {
        const updated = [...(form.customer_items || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, customer_items: updated }));
        setIsDirty(true);
    };
    const addCustomerItemRow = () => {
        setForm(prev => ({ ...prev, customer_items: [...(prev.customer_items || []), { customer: "", customer_group: "", ref_code: "" }] }));
        setIsDirty(true);
    };
    const removeCustomerItemRow = (index) => {
        const updated = [...(form.customer_items || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, customer_items: updated }));
        setIsDirty(true);
    };

    const handleCompanyDefaultChange = (index, field, value) => {
        const updated = [...(form.company_defaults || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, company_defaults: updated }));
        setIsDirty(true);
    };
    const addCompanyDefaultRow = () => {
        setForm(prev => ({ ...prev, company_defaults: [...(prev.company_defaults || []), { company: "", default_warehouse: "", default_price_list: "", income_account: "", expense_account: "" }] }));
        setIsDirty(true);
    };
    const removeCompanyDefaultRow = (index) => {
        const updated = [...(form.company_defaults || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, company_defaults: updated }));
        setIsDirty(true);
    };

    const handlePriceListItemChange = (index, field, value) => {
        const updated = [...(form.price_list_items || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, price_list_items: updated }));
        setIsDirty(true);
    };
    const addPriceListItemRow = () => {
        setForm(prev => ({ ...prev, price_list_items: [...(prev.price_list_items || []), { price_list: "", currency: form.currency || companyCurrency || "INR", rate: 0, valid_from: "", valid_to: "" }] }));
        setIsDirty(true);
    };
    const removePriceListItemRow = (index) => {
        const updated = [...(form.price_list_items || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, price_list_items: updated }));
        setIsDirty(true);
    };

    const handleTaxMappingChange = (index, field, value) => {
        const updated = [...(form.tax_mappings || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, tax_mappings: updated }));
        setIsDirty(true);
    };
    const addTaxMappingRow = () => {
        setForm(prev => ({ ...prev, tax_mappings: [...(prev.tax_mappings || []), { item_tax_template: "", tax_category: "", valid_from: "", valid_to: "", min_net_rate: 0, max_net_rate: 0 }] }));
        setIsDirty(true);
    };
    const removeTaxMappingRow = (index) => {
        const updated = [...(form.tax_mappings || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, tax_mappings: updated }));
        setIsDirty(true);
    };

    const handleVariantAttributeChange = (index, field, value) => {
        const updated = [...(form.variant_attributes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, variant_attributes: updated }));
        setIsDirty(true);
    };
    const addVariantAttributeRow = () => {
        setForm(prev => ({ ...prev, variant_attributes: [...(prev.variant_attributes || []), { attribute: "", value: "" }] }));
        setIsDirty(true);
    };
    const removeVariantAttributeRow = (index) => {
        const updated = [...(form.variant_attributes || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, variant_attributes: updated }));
        setIsDirty(true);
    };

    const handleItemAttributeChange = (index, field, value) => {
        const updated = [...(form.item_attributes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, item_attributes: updated }));
        setIsDirty(true);
    };
    const addItemAttributeRow = () => {
        setForm(prev => ({ ...prev, item_attributes: [...(prev.item_attributes || []), { attribute: "", value: "" }] }));
        setIsDirty(true);
    };
    const removeItemAttributeRow = (index) => {
        const updated = [...(form.item_attributes || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, item_attributes: updated }));
        setIsDirty(true);
    };

    // Refresh functions
    const refreshItemGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setItemGroupsData(dataArray); setItemGroups(dataArray.map(g => g.name)); }
        } catch (e) { console.error("Error refreshing item groups:", e); }
    };
    const refreshUOMs = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/uom?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setUomsData(dataArray); setUoms(dataArray.map(u => u.uom_name)); return dataArray; }
        } catch (e) { console.error("Error refreshing UOMs:", e); }
        return [];
    };
    const refreshWarehouses = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setWarehousesData(dataArray); setWarehouses(dataArray.map(w => w.warehouse_name)); }
        } catch (e) { console.error("Error refreshing warehouses:", e); }
    };
    const refreshSuppliers = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/suppliers?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setSuppliersData(dataArray); setSuppliers(dataArray.map(s => s.supplier_name)); }
        } catch (e) { console.error("Error refreshing suppliers:", e); }
    };
    const refreshCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setCompaniesData(dataArray); setCompanies(dataArray.map(c => c.company_name)); }
        } catch (e) { console.error("Error refreshing companies:", e); }
    };
    const refreshAccounts = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/accounts?limit=500&is_group=false`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                const data = await res.json();
                const dataArray = typeof extractDataArray === "function" ? extractDataArray(data) : (Array.isArray(data) ? data : (data.data || []));
                setAccountsData(dataArray);
                setAccounts(dataArray.map(a => a.account_name));
                return dataArray;
            }
        } catch (e) { console.error("Error refreshing accounts:", e); }
        return [];
    };
    const refreshPriceLists = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setPriceListsData(dataArray); setPriceLists(dataArray.map(pl => pl.price_list_name)); }
        } catch (e) { console.error("Error refreshing price lists:", e); }
    };
    const refreshTaxCategories = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/tax-categories?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setTaxCategoriesData(dataArray); setTaxCategories(dataArray.map(t => t.name)); }
        } catch (e) { console.error("Error refreshing tax categories:", e); }
    };
    const refreshItemAttributes = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/item-attributes?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setItemAttributesData(dataArray); setItemAttributes(dataArray.map(a => a.attribute_name || a.name)); return dataArray; }
        } catch (e) { console.error("Error refreshing item attributes:", e); }
        return [];
    };
    const refreshCustomers = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customers?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setCustomerNamesData(dataArray); setCustomerNames(dataArray.map(c => c.customer_name)); }
        } catch (e) { console.error("Error refreshing customers:", e); }
    };
    const refreshCustomerGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customer-groups?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) { const data = await res.json(); const dataArray = extractDataArray(data); setCustomerItemGroupsData(dataArray); setCustomerItemGroups(dataArray.map(g => g.group_name)); }
        } catch (e) { console.error("Error refreshing customer groups:", e); }
    };

    // Modal handlers
    const openSubModal = (modalName) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('modal', modalName);
        setSearchParams(newParams);
    };
    const closeSubModal = () => {
        setPendingUomField(null); setPendingWarehouseField(null); setPendingCompanyField(null);
        setPendingPriceListField(null); setPendingTaxCategoryField(null); setPendingSupplierField(null);
        setEditingCompanyIndex(null); setEditingPriceListIndex(null); setEditingVariantAttributeIndex(null);
        setEditingCustomerItemIndex(null);
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('modal');
        setSearchParams(newParams, { replace: true });
    };
    const saveModalState = () => {
        sessionStorage.setItem('itemDetailFormData', JSON.stringify(form));
        sessionStorage.setItem('navigatingFromItemDetail', 'true');
    };
    const navigateAway = (path) => {
        saveModalState();
        navigate(path, { replace: false });
    };

    // Tabs configuration
    const tabs = [
        { id: "basic", label: "Basic Info", icon: <Package size={16} /> },
        { id: "inventory", label: "Inventory", icon: <Box size={16} /> },
        { id: "purchasing", label: "Purchasing", icon: <Truck size={16} /> },
        { id: "sales", label: "Sales", icon: <ShoppingCart size={16} /> },
        { id: "pricing", label: "Pricing", icon: <DollarSign size={16} /> },
        { id: "tax", label: "Tax", icon: <Scale size={16} /> },
        ...(form.has_variants ? [{ id: "variants", label: "Variants", icon: <Layers size={16} /> }] : []),
        { id: "manufacturing", label: "Manufacturing", icon: <Settings size={16} /> },
        { id: "quality", label: "Quality", icon: <Shield size={16} /> },
        { id: "accounting", label: "Accounting", icon: <Building2 size={16} /> },
        { id: "activity", label: "Activity", icon: <Calendar size={16} /> },
    ];

    if (loading) return (
        <div className="loading-screen">
            <div className="spinner"></div>
        </div>
    );

    if (!originalItem) return null;

    return (
        <>
            <style>{modalCss}</style>
            <div className="item-detail-page">
                {/* -- Left Sidebar -- */}
                <div className="sidebar">
                    {/* -- Sidebar Header: Image & Item Info -- */}
                    <div className="sidebar-header">
                        <div className="item-image-container" onClick={() => fileInputRef.current?.click()}>
                            {imagePreview ? (
                                <img src={imagePreview} alt={form.item_name} className="item-image"
                                    onError={(e) => { e.target.style.display = 'none'; setImagePreview(null); }} />
                            ) : (
                                <Package size={48} color="#94a3b8" />
                            )}
                            <div className="image-overlay">Change</div>
                        </div>
                        <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />

                        <div className="item-name-display">{form.item_name || 'Untitled Item'}</div>
                        <div className="item-code-display">Code: {form.item_code || 'N/A'}</div>

                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                            <span className={`status-badge ${!form.disabled ? 'active' : 'inactive'}`} style={{ fontSize: '12px', padding: '4px 12px' }}>
                                {!form.disabled ? 'Active' : 'Disabled'}
                            </span>
                            {isDirty && (
                                <span className="dirty-badge" style={{ fontSize: '11px', padding: '3px 10px' }}>
                                    Unsaved
                                </span>
                            )}
                        </div>
                    </div>

                    {/* -- Sidebar Navigation (Tabs) - FIRST -- */}
                    <div className="sidebar-section" style={{ paddingBottom: '16px', borderBottom: '1px solid #f1f5f9', marginBottom: '16px' }}>
                        <div className="sidebar-section-title" style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#94a3b8',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            padding: '0 12px 8px 12px'
                        }}>
                            Navigation
                        </div>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                className={`sidebar-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '10px 14px',
                                    border: 'none',
                                    background: activeTab === tab.id ? '#ebfbee' : 'transparent',
                                    borderRadius: '8px',
                                    color: activeTab === tab.id ? '#099268' : '#64748b',
                                    fontWeight: activeTab === tab.id ? 600 : 500,
                                    fontSize: '14px',
                                    fontFamily: 'Inter, sans-serif',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    width: '100%',
                                    textAlign: 'left'
                                }}
                                onMouseEnter={(e) => {
                                    if (activeTab !== tab.id) {
                                        e.currentTarget.style.background = '#f1f5f9';
                                        e.currentTarget.style.color = '#1e293b';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (activeTab !== tab.id) {
                                        e.currentTarget.style.background = 'transparent';
                                        e.currentTarget.style.color = '#64748b';
                                    }
                                }}
                            >
                                <span className="tab-icon" style={{ fontSize: '16px', width: '20px', textAlign: 'center', flexShrink: 0 }}>
                                    {tab.icon}
                                </span>
                                <span className="tab-label">{tab.label}</span>
                            </button>
                        ))}
                    </div>



                    {/* -- Sidebar Footer -- */}
                    <div className="sidebar-footer" style={{
                        marginTop: 'auto',
                        padding: '16px 0 0 0',
                        borderTop: '1px solid #f1f5f9'
                    }}>
                        {(form.updated_at || form.created_at) && (
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '4px 0',
                                fontSize: '13px',
                                color: '#64748b'
                            }}>
                                <Clock size={14} />
                                <span>last edited {timeAgo(form.updated_at || form.created_at)}</span>
                            </div>
                        )}
                        {form.created_by && (
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '4px 0',
                                fontSize: '13px',
                                color: '#64748b'
                            }}>
                                <User size={14} />
                                <span>created by {form.created_by === currentUserEmail ? 'you' : form.created_by}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div className="main-content">
                    {/* Topbar */}
                    <div className="topbar">
                        <div className="topbar-left">
                            <button className="topbar-back-btn" onClick={() => navigate(-1)}>
                                <ChevronLeft size={18} />
                            </button>
                            <span className="topbar-title"></span>
                        </div>
                        <div className="topbar-right">
                            {/* VIEW BUTTON DROPDOWN */}
                            <div ref={viewDropdownRef} style={{ position: 'relative' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowViewDropdown(prev => !prev)}
                                    style={{
                                        height: '38px', padding: '0 16px', borderRadius: '8px',
                                        border: '1.5px solid #e2e8f0', background: '#ffffff',
                                        cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                                        fontFamily: 'Inter, sans-serif', color: '#1e293b',
                                        display: 'flex', alignItems: 'center', gap: '6px',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#099268'; e.currentTarget.style.color = '#099268'; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#1e293b'; }}
                                >
                                    View
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <polyline points="6 9 12 15 18 9" />
                                    </svg>
                                </button>
                                {showViewDropdown && (
                                    <div style={{
                                        position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                                        background: '#ffffff', border: '1.5px solid #e2e8f0',
                                        borderRadius: '12px', boxShadow: '0 12px 32px rgba(15,14,30,0.14)',
                                        zIndex: 9999, minWidth: '180px', overflow: 'hidden',
                                        padding: '8px 0'
                                    }}>
                                        <div
                                            onClick={() => { setShowViewDropdown(false); navigate(`/reports/view/Stock Balance?item=${form.item_code}`); }}
                                            style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '14px', color: '#1e293b', transition: 'background 0.15s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                        >
                                            Stock Balance
                                        </div>
                                        <div
                                            onClick={() => { setShowViewDropdown(false); navigate(`/reports/view/Stock Ledger?item_code=${form.item_code}`); }}
                                            style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '14px', color: '#1e293b', transition: 'background 0.15s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                        >
                                            Stock Ledger
                                        </div>
                                        {form.has_variants && (
                                            <div
                                                onClick={() => { setShowViewDropdown(false); navigate(`/items?variant_of=${form.item_code}`); }}
                                                style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '14px', color: '#1e293b', transition: 'background 0.15s' }}
                                                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                Show Variants
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* CREATE VARIANTS BUTTON */}
                            {form.has_variants && (form.variant_attributes || []).filter(a => a.attribute).length > 0 && (
                                <div ref={createDropdownRef} style={{ position: 'relative' }}>
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateDropdown(prev => !prev)}
                                        style={{
                                            height: '38px', padding: '0 16px', borderRadius: '8px',
                                            border: '1.5px solid #e2e8f0', background: '#ffffff',
                                            cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                                            fontFamily: 'Inter, sans-serif', color: '#1e293b',
                                            display: 'flex', alignItems: 'center', gap: '6px',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#099268'; e.currentTarget.style.color = '#099268'; }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#1e293b'; }}
                                    >
                                        Create
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <polyline points="6 9 12 15 18 9" />
                                        </svg>
                                    </button>
                                    {showCreateDropdown && (
                                        <div style={{
                                            position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                                            background: '#ffffff', border: '1.5px solid #e2e8f0',
                                            borderRadius: '12px', boxShadow: '0 12px 32px rgba(15,14,30,0.14)',
                                            zIndex: 9999, minWidth: '210px', overflow: 'hidden',
                                        }}>
                                            <div
                                                onClick={openSingleVariant}
                                                style={{
                                                    padding: '12px 16px', cursor: 'pointer',
                                                    display: 'flex', alignItems: 'center', gap: '12px',
                                                    borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s'
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <div style={{
                                                    width: '32px', height: '32px', borderRadius: '8px',
                                                    background: '#f0fdf4', display: 'flex', alignItems: 'center',
                                                    justifyContent: 'center', flexShrink: 0
                                                }}>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#099268" strokeWidth="2">
                                                        <rect x="3" y="3" width="8" height="8" rx="1" />
                                                        <rect x="13" y="3" width="8" height="8" rx="1" />
                                                        <rect x="3" y="13" width="8" height="8" rx="1" />
                                                        <rect x="13" y="13" width="8" height="8" rx="1" opacity="0.4" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>Single Variant</div>
                                                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '1px' }}>One specific combination</div>
                                                </div>
                                            </div>
                                            <div
                                                onClick={openMultiVariant}
                                                style={{
                                                    padding: '12px 16px', cursor: 'pointer',
                                                    display: 'flex', alignItems: 'center', gap: '12px',
                                                    transition: 'background 0.15s'
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <div style={{
                                                    width: '32px', height: '32px', borderRadius: '8px',
                                                    background: '#eff6ff', display: 'flex', alignItems: 'center',
                                                    justifyContent: 'center', flexShrink: 0
                                                }}>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                                                        <rect x="3" y="3" width="8" height="8" rx="1" />
                                                        <rect x="13" y="3" width="8" height="8" rx="1" />
                                                        <rect x="3" y="13" width="8" height="8" rx="1" />
                                                        <rect x="13" y="13" width="8" height="8" rx="1" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>Multiple Variants</div>
                                                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '1px' }}>Generate all combinations</div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            <button
                                className="topbar-btn"
                                onClick={handleOpenCustomize}
                                title="Customize Item Form"
                                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                            >
                                <Settings size={16} /> Customize
                            </button>
                            <button className="topbar-btn save-btn" onClick={handleSave} disabled={saving}>
                                <Save size={16} /> {saving ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </div>

                    {/* Content area */}
                    <div id="item-detail-form" className="scroll-area">
                        {/* BASIC INFO TAB */}
                        <div data-section="basic" data-section-label="Basic Info" data-section-columns="2" style={{ display: activeTab === "basic" ? "block" : "none" }}>
                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">1</div>
                                        <h3>Basic Information</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        {!isFieldHidden("item_code") && (
                                        <div className="form-group">
                                            <label>{getFieldProperty("item_code").label || "Item Code"} <span className="required-star">*</span></label>
                                            <input type="text" value={form.item_code || ''} onChange={e => handleChange("item_code", e.target.value)} placeholder={getFieldProperty("item_code").placeholder || "e.g., ITEM-001"} disabled={true} />
                                        </div>
                                        )}
                                        {!isFieldHidden("item_name") && (
                                        <div className="form-group">
                                            <label>{getFieldProperty("item_name").label || "Item Name"} <span className="required-star">*</span></label>
                                            <input type="text" value={form.item_name || ''} onChange={e => handleChange("item_name", e.target.value)} placeholder={getFieldProperty("item_name").placeholder || "Product name"} disabled={isFieldReadOnly("item_name")} />
                                        </div>
                                        )}
                                        {!isFieldHidden("alternate_name") && (
                                        <div className="form-group">
                                            <label>{getFieldProperty("alternate_name").label || "Alternate Name"}</label>
                                            <input type="text" value={form.alternate_name || ''} onChange={e => handleChange("alternate_name", e.target.value)} placeholder={getFieldProperty("alternate_name").placeholder || "Alternative name or alias"} disabled={isFieldReadOnly("alternate_name")} />
                                        </div>
                                        )}
                                        {form.variant_of && (
                                            <div className="form-group">
                                                <label>Variant Of (Template)</label>
                                                <input type="text" value={form.variant_of} disabled={true} style={{ backgroundColor: '#f8fafc' }} />
                                            </div>
                                        )}
                                        {!isFieldHidden("item_group") && (
                                        <div className="form-group">
                                            <label>{getFieldProperty("item_group").label || "Item Group"} <span className="required-star">*</span></label>
                                            <SearchableSelect
                                                options={itemGroups}
                                                value={getGroupName(form.item_group_id)}
                                                onChange={(val) => handleChange("item_group_id", getGroupId(val))}
                                                placeholder={getFieldProperty("item_group").placeholder || "Select item group..."}
                                                entityName="Item Group"
                                                onCreateNew={() => openSubModal('new-item-group')}
                                                canNavigate={true}
                                                onNavigateToDetail={() => { if (form.item_group_id) { saveModalState(); navigate(`/items/groups/${form.item_group_id}`); } }}
                                                required={true}
                                                disabled={isFieldReadOnly("item_group")}
                                            />
                                        </div>
                                        )}
                                        <div className="form-group">
                                            <label>{getFieldProperty("brand").label || "Brand"}</label>
                                            <input type="text" value={form.brand || ''} onChange={e => handleChange("brand", e.target.value)} placeholder="Brand name" />
                                        </div>
                                        {/* Custom Fields for ItemMaster */}
                                        {customFields.map(cf => (
                                            <DynamicCustomField
                                                key={cf.fieldname}
                                                field={cf}
                                                value={getFieldValue(cf.fieldname)}
                                                onChange={(val) => setFieldValue(cf.fieldname, val)}
                                                disabled={isFieldReadOnly(cf.fieldname)}
                                            />
                                        ))}
                                        <div className="form-group">
                                            <label>Model Number</label>
                                            <input type="text" value={form.model_number || ''} onChange={e => handleChange("model_number", e.target.value)} placeholder="Model number" />
                                        </div>
                                        <div className="form-group">
                                            <label>HSN/SAC Code</label>
                                            <input type="text" value={form.hsn_sac_code || ''} onChange={e => handleChange("hsn_sac_code", e.target.value)} placeholder="e.g., 84713000" />
                                        </div>
                                        <div className="form-group">
                                            <label>Primary Barcode Type</label>
                                            <select
                                                className="searchable-input"
                                                value={form.barcode_type || "CODE128"}
                                                onChange={e => handleChange("barcode_type", e.target.value)}
                                            >
                                                {barcodeTypes.map(t => (
                                                    <option key={t.type} value={t.type}>
                                                        {t.name} {t.can_generate ? "(Auto-Generatable)" : "(Manual Entry)"}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>Primary Barcode</label>
                                            <div style={{ display: "flex", gap: "8px", alignItems: "stretch", width: "100%" }}>
                                                <input
                                                    type="text"
                                                    value={form.barcode || ''}
                                                    onChange={e => handleChange("barcode", e.target.value)}
                                                    onKeyDown={e => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            e.target.blur();
                                                        }
                                                    }}
                                                    placeholder="Primary barcode (scan, enter, or generate)"
                                                    style={{ flex: 1, minWidth: 0, margin: 0 }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleGenerateBarcode}
                                                    disabled={isGeneratingBarcode || !(barcodeTypes.find(t => t.type === (form.barcode_type || "CODE128"))?.can_generate)}
                                                    title={
                                                        !(barcodeTypes.find(t => t.type === (form.barcode_type || "CODE128"))?.can_generate)
                                                            ? "Generation is only supported for Code 128 symbology"
                                                            : "Generate next sequential Code 128 barcode"
                                                    }
                                                    style={{
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        gap: "6px",
                                                        padding: "0 14px",
                                                        fontSize: "13px",
                                                        fontWeight: 600,
                                                        borderRadius: "6px",
                                                        border: "1px solid #10b981",
                                                        backgroundColor: isGeneratingBarcode ? "#f3f4f6" : "#ecfdf5",
                                                        color: isGeneratingBarcode ? "#9ca3af" : "#059669",
                                                        cursor: (isGeneratingBarcode || !(barcodeTypes.find(t => t.type === (form.barcode_type || "CODE128"))?.can_generate)) ? "not-allowed" : "pointer",
                                                        opacity: !(barcodeTypes.find(t => t.type === (form.barcode_type || "CODE128"))?.can_generate) ? 0.6 : 1,
                                                        whiteSpace: "nowrap",
                                                        flexShrink: 0,
                                                        transition: "all 0.15s ease",
                                                    }}
                                                >
                                                    <Barcode size={15} />
                                                    <span>{isGeneratingBarcode ? "Generating..." : "Generate Barcode"}</span>
                                                </button>
                                            </div>
                                            <BarcodePreview
                                                barcode={form.barcode}
                                                barcodeType={form.barcode_type || "CODE128"}
                                                itemName={form.item_name}
                                                itemCode={form.item_code}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>QR Code</label>
                                            <input type="text" value={form.qr_code || ''} onChange={e => handleChange("qr_code", e.target.value)} placeholder="QR Code value" />
                                        </div>
                                        <div className="form-group">
                                            <label>SKU</label>
                                            <input type="text" value={form.sku || ''} onChange={e => handleChange("sku", e.target.value)} placeholder="Stock Keeping Unit" />
                                        </div>
                                        <div className="form-group">
                                            <label>Tags / Keywords</label>
                                            <input type="text" value={form.tags || ''} onChange={e => handleChange("tags", e.target.value)} placeholder="Comma separated tags" />
                                        </div>
                                        <div className="form-group">
                                            <label>Status</label>
                                            <select className="searchable-input" value={form.status || "Active"} onChange={e => handleChange("status", e.target.value)}>
                                                <option value="Active">Active</option>
                                                <option value="Inactive">Inactive</option>
                                                <option value="Discontinued">Discontinued</option>
                                                <option value="Under Review">Under Review</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>End of Life</label>
                                            <DateInput value={form.end_of_life || ''} onChange={(val) => handleChange("end_of_life", val)} placeholder="Select end of life date" />
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">2</div>
                                        <h3>Item Type Settings</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.is_stock_item} onChange={e => handleChange("is_stock_item", e.target.checked)} />
                                                <span>Stock Item</span>
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.is_service_item} onChange={e => handleChange("is_service_item", e.target.checked)} />
                                                <span>Service Item</span>
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.is_asset_item} onChange={e => handleChange("is_asset_item", e.target.checked)} />
                                                <span>Asset Item</span>
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.is_manufactured_item} onChange={e => handleChange("is_manufactured_item", e.target.checked)} />
                                                <span>Manufactured Item</span>
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.is_subcontracted_item} onChange={e => handleChange("is_subcontracted_item", e.target.checked)} />
                                                <span>Subcontracted Item</span>
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.has_variants} onChange={e => handleChange("has_variants", e.target.checked)} />
                                                <span>Has Variants (Template)</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">3</div>
                                        <h3>Tracking & Lifespan</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.has_batch_no} onChange={e => handleChange("has_batch_no", e.target.checked)} />
                                                <span>Has Batch Number</span>
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.has_serial_no} onChange={e => handleChange("has_serial_no", e.target.checked)} />
                                                <span>Has Serial Number</span>
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.has_expiry_date} onChange={e => handleChange("has_expiry_date", e.target.checked)} />
                                                <span>Has Expiry Date</span>
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.warranty_tracking} onChange={e => handleChange("warranty_tracking", e.target.checked)} />
                                                <span>Enable Warranty Tracking</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">4</div>
                                        <h3>Item Options</h3>
                                    </div>
                                    <div className="checkbox-grid">
                                        <label className="checkbox-wrapper">
                                            <input type="checkbox" checked={form.disabled || false} onChange={e => handleChange("disabled", e.target.checked)} />
                                            <span>Disabled</span>
                                        </label>
                                        <label className="checkbox-wrapper">
                                            <input type="checkbox" checked={form.maintain_stock} onChange={e => handleChange("maintain_stock", e.target.checked)} />
                                            <span>Maintain Stock</span>
                                        </label>
                                        <label className="checkbox-wrapper">
                                            <input type="checkbox" checked={form.has_variants || false} onChange={e => handleChange("has_variants", e.target.checked)} />
                                            <span>Has Variants</span>
                                        </label>
                                        <label className="checkbox-wrapper">
                                            <input type="checkbox" checked={form.allow_alternative_item || false} onChange={e => handleChange("allow_alternative_item", e.target.checked)} />
                                            <span>Allow Alternative Item</span>
                                        </label>
                                        <label className="checkbox-wrapper">
                                            <input type="checkbox" checked={form.is_zero_rated || false} onChange={e => handleChange("is_zero_rated", e.target.checked)} />
                                            <span>Zero Rated</span>
                                        </label>
                                        <label className="checkbox-wrapper">
                                            <input type="checkbox" checked={form.is_exempt || false} onChange={e => handleChange("is_exempt", e.target.checked)} />
                                            <span>Exempt</span>
                                        </label>
                                        <label className="checkbox-wrapper">
                                            <input type="checkbox" checked={form.is_fixed_asset || false} onChange={e => handleChange("is_fixed_asset", e.target.checked)} />
                                            <span>Fixed Asset</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">5</div>
                                        <h3>Initial Values</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label>Opening Stock</label>
                                            <input type="number" className="searchable-input" value={form.opening_stock === 0 ? "" : form.opening_stock} onChange={(e) => handleChange("opening_stock", e.target.value)} onBlur={() => handleNumberBlur("opening_stock")} placeholder="0" step="any" />
                                        </div>
                                        <div className="form-group">
                                            <label>Valuation Rate</label>
                                            <input type="number" className="searchable-input" value={form.valuation_rate === 0 ? "" : form.valuation_rate} onChange={(e) => handleChange("valuation_rate", e.target.value)} onBlur={() => handleNumberBlur("valuation_rate")} placeholder="0.00" step="any" />
                                        </div>
                                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                            <label>Standard Selling Rate</label>
                                            <input type="number" className="searchable-input" value={form.standard_selling_rate === 0 ? "" : form.standard_selling_rate} onChange={(e) => handleChange("standard_selling_rate", e.target.value)} onBlur={() => handleNumberBlur("standard_selling_rate")} placeholder="0.00" step="any" />
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">6</div>
                                        <h3>Description</h3>
                                    </div>
                                    <RichTextEditor value={form.description} onChange={(val) => handleChange("description", val)} placeholder="Write a detailed description of the item..." />
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">7</div>
                                        <h3>Image</h3>
                                    </div>
                                    <div className="form-group">
                                        {imagePreview ? (
                                            <div style={{ position: 'relative', display: 'inline-block' }}>
                                                <img src={imagePreview} alt="Preview" className="image-preview" />
                                                <button type="button" onClick={() => { setImagePreview(null); handleChange("image", ""); if (fileInputRef.current) fileInputRef.current.value = ''; }} style={{ position: 'absolute', top: '-10px', right: '-10px', width: '28px', height: '28px', borderRadius: '50%', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>—</button>
                                            </div>
                                        ) : (
                                            <div className="image-upload-container" onClick={() => fileInputRef.current?.click()} style={{ padding: '40px' }}>
                                                <Upload size={32} color="#9ca3af" style={{ margin: '0 auto' }} />
                                                <div style={{ fontSize: '14px', color: '#9ca3af', marginTop: '12px' }}>Click to upload image</div>
                                                <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px' }}>JPG, PNG, GIF (Max 5MB)</div>
                                            </div>
                                        )}
                                        <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                                    </div>
                                </div>
                        </div>

                        {/* INVENTORY TAB */}
                        <div data-section="inventory" data-section-label="Inventory" data-section-columns="2" style={{ display: activeTab === "inventory" ? "block" : "none" }}>
                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">1</div>
                                        <h3>Stock Control</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label>Stock UOM <span className="required-star">*</span></label>
                                            <SearchableSelect
                                                options={uoms}
                                                value={getUomName(form.stock_uom_id)}
                                                onChange={(val) => handleChange("stock_uom_id", getUomId(val))}
                                                placeholder="Select stock UOM..."
                                                entityName="UOM"
                                                onCreateNew={() => { setPendingUomField('stock_uom'); openSubModal('new-uom'); }}
                                                canNavigate={true}
                                                onNavigateToDetail={() => { if (form.stock_uom_id) { saveModalState(); navigate(`/uom/${form.stock_uom_id}`); } }}
                                                required={true}
                                            />
                                            <div className="helper-text">Base unit for inventory valuation and stock management</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Valuation Method</label>
                                            <select className="searchable-input" value={form.valuation_method || "FIFO"} onChange={e => handleChange("valuation_method", e.target.value)}>
                                                <option value="FIFO">FIFO (First In, First Out)</option>
                                                <option value="Moving Average">Moving Average</option>
                                                <option value="LIFO">LIFO (Last In, First Out)</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.allow_negative_stock || false} onChange={e => handleChange("allow_negative_stock", e.target.checked)} />
                                                <span>Allow Negative Stock</span>
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-wrapper">
                                                <input type="checkbox" checked={form.allow_fractional_qty} onChange={e => handleChange("allow_fractional_qty", e.target.checked)} />
                                                <span>Allow Fractional Quantity</span>
                                            </label>
                                            <div className="helper-text">Enable decimal quantities for this item</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Decimal Precision</label>
                                            <input type="number" className="searchable-input" value={form.decimal_precision || 2} onChange={(e) => handleChange("decimal_precision", parseInt(e.target.value) || 2)} min="0" max="6" />
                                            <div className="helper-text">Number of decimal places for quantity</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">2</div>
                                        <h3>Reordering & Safety</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label>Reorder Level</label>
                                            <input type="number" className="searchable-input" value={form.reorder_level === 0 ? "" : form.reorder_level} onChange={e => handleChange("reorder_level", e.target.value)} onBlur={() => handleNumberBlur("reorder_level")} placeholder="0" step="any" />
                                            <div className="helper-text">Trigger reorder when stock falls below this level</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Reorder Quantity</label>
                                            <input type="number" className="searchable-input" value={form.reorder_qty === 0 ? "" : form.reorder_qty} onChange={e => handleChange("reorder_qty", e.target.value)} onBlur={() => handleNumberBlur("reorder_qty")} placeholder="0" step="any" />
                                            <div className="helper-text">Quantity to reorder when triggered</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Safety Stock</label>
                                            <input type="number" className="searchable-input" value={form.safety_stock === 0 ? "" : form.safety_stock} onChange={e => handleChange("safety_stock", e.target.value)} onBlur={() => handleNumberBlur("safety_stock")} placeholder="0" step="any" />
                                            <div className="helper-text">Minimum buffer stock to maintain</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Lead Time (Days)</label>
                                            <input type="number" className="searchable-input" value={form.lead_time_days === 0 ? "" : form.lead_time_days} onChange={e => handleChange("lead_time_days", e.target.value)} onBlur={() => handleNumberBlur("lead_time_days")} placeholder="0" />
                                            <div className="helper-text">Average time to replenish stock</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Shelf Life (Days)</label>
                                            <input type="number" className="searchable-input" value={form.shelf_life || ''} onChange={e => handleChange("shelf_life", e.target.value)} placeholder="Days" />
                                            <div className="helper-text">Number of days item remains usable</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Warranty Days</label>
                                            <input type="number" className="searchable-input" value={form.warranty_days || ''} onChange={e => handleChange("warranty_days", e.target.value)} placeholder="Days" />
                                            <div className="helper-text">Default warranty period in days</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">3</div>
                                        <h3>UOM Conversions</h3>
                                        <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '400', marginLeft: 'auto' }}>All conversions are relative to Stock UOM</span>
                                    </div>
                                    <DataTable
                                        columns={[
                                            {
                                                label: "UOM",
                                                field: "uom_id",
                                                type: "select",
                                                width: "30%",
                                                required: true,
                                                options: uoms,
                                                entityName: "UOM",
                                                getDisplayName: getUomName,
                                                getValueFromDisplay: getUomId,
                                                onCreateNew: () => { setPendingUomField('uom_conv'); openSubModal('new-uom'); },
                                                canNavigate: true,
                                                onNavigateToDetail: (row) => { if (row.uom_id) { saveModalState(); navigate(`/uom/${row.uom_id}`); } }
                                            },
                                            { label: "Conversion Factor", field: "conversion_factor", type: "number", width: "25%", required: true, placeholder: "1", step: "any" },
                                            { label: "Default Purchase", field: "is_default_purchase", type: "checkbox", width: "15%" },
                                            { label: "Default Sales", field: "is_default_sales", type: "checkbox", width: "15%" },
                                        ]}
                                        rows={form.uom_conversions}
                                        onAdd={addUomConversionRow}
                                        onDelete={removeUomConversionRow}
                                        onRowChange={handleUomConversionChange}
                                        emptyMessage="No UOM conversions added yet. Add conversions for purchase and sales UOMs."
                                    />
                                    <div className="helper-text" style={{ marginTop: '12px' }}>Example: If Stock UOM = PCS, then 1 BOX = 12 PCS, 1 CARTON = 144 PCS</div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">4</div>
                                        <h3>Warehouse Defaults</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <SearchableSelect options={warehouses} value={getWarehouseName(form.default_warehouse)} onChange={(val) => handleChange("default_warehouse", getWarehouseId(val))} placeholder="Select default warehouse..." entityName="Warehouse" onCreateNew={() => { setPendingWarehouseField('default_warehouse'); openSubModal('new-warehouse'); }} canNavigate={true} onNavigateToDetail={() => { if (form.default_warehouse) { saveModalState(); navigate(`/warehouses/${form.default_warehouse}`); } }} label="Default Warehouse" />
                                        <SearchableSelect options={warehouses} value={getWarehouseName(form.default_purchase_warehouse)} onChange={(val) => handleChange("default_purchase_warehouse", getWarehouseId(val))} placeholder="Select purchase warehouse..." entityName="Warehouse" onCreateNew={() => { setPendingWarehouseField('purchase_warehouse'); openSubModal('new-warehouse'); }} canNavigate={true} onNavigateToDetail={() => { if (form.default_purchase_warehouse) { saveModalState(); navigate(`/warehouses/${form.default_purchase_warehouse}`); } }} label="Default Purchase Warehouse" />
                                        <SearchableSelect options={warehouses} value={getWarehouseName(form.default_sales_warehouse)} onChange={(val) => handleChange("default_sales_warehouse", getWarehouseId(val))} placeholder="Select sales warehouse..." entityName="Warehouse" onCreateNew={() => { setPendingWarehouseField('sales_warehouse'); openSubModal('new-warehouse'); }} canNavigate={true} onNavigateToDetail={() => { if (form.default_sales_warehouse) { saveModalState(); navigate(`/warehouses/${form.default_sales_warehouse}`); } }} label="Default Sales Warehouse" />
                                        <SearchableSelect options={warehouses} value={getWarehouseName(form.transit_warehouse)} onChange={(val) => handleChange("transit_warehouse", getWarehouseId(val))} placeholder="Select transit warehouse..." entityName="Warehouse" onCreateNew={() => { setPendingWarehouseField('transit_warehouse'); openSubModal('new-warehouse'); }} canNavigate={true} onNavigateToDetail={() => { if (form.transit_warehouse) { saveModalState(); navigate(`/warehouses/${form.transit_warehouse}`); } }} label="Transit Warehouse" />
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">5</div>
                                        <h3>Barcodes</h3>
                                    </div>
                                    <DataTable columns={[
                                        { label: "Barcode", field: "barcode", width: "35%", required: true, placeholder: "Enter barcode" },
                                        { label: "Barcode Type", field: "barcode_type", width: "30%", type: "select", options: barcodeTypes.map(t => t.type), placeholder: "Select type..." },
                                        { label: "UOM", field: "uom", width: "25%", type: "select", options: uoms, entityName: "UOM", placeholder: "Search UOM..." },
                                    ]} rows={form.barcodes} onAdd={addBarcodeRow} onDelete={removeBarcodeRow} onRowChange={handleBarcodeChange} emptyMessage="No barcodes added yet." />
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">6</div>
                                        <h3>Auto Reorder</h3>
                                    </div>
                                    <DataTable columns={[
                                        { label: "Warehouse", field: "warehouse", type: "select", width: "20%", required: true, options: warehouses, entityName: "Warehouse", onCreateNew: () => { setPendingWarehouseField('auto_reorder'); openSubModal('new-warehouse'); }, canNavigate: true, onNavigateToDetail: (row) => { if (row.warehouse) { saveModalState(); navigate(`/warehouses/${row.warehouse}`); } } },
                                        { label: "Request For", field: "request_for", type: "select", width: "20%", options: warehouses, entityName: "Warehouse", onCreateNew: () => { setPendingWarehouseField('auto_reorder'); openSubModal('new-warehouse'); }, canNavigate: true, onNavigateToDetail: (row) => { if (row.request_for) { saveModalState(); navigate(`/warehouses/${row.request_for}`); } } },
                                        { label: "Reorder Level", field: "reorder_level", type: "number", width: "15%", placeholder: "0" },
                                        { label: "Reorder Qty", field: "reorder_qty", type: "number", width: "15%", placeholder: "0" },
                                        { label: "Material Request Type", field: "material_request_type", type: "select", width: "20%", options: ["Purchase", "Transfer", "Manufacture"], placeholder: "Select type..." },
                                    ]} rows={form.auto_reorder} onAdd={addAutoReorderRow} onDelete={removeAutoReorderRow} onRowChange={handleAutoReorderChange} emptyMessage="No auto reorder rules added yet." />
                                </div>
                        </div>

                        {/* VARIANTS TAB */}
                        <div data-section="variants" data-section-label="Variants" data-section-columns="2" style={{ display: activeTab === "variants" ? "block" : "none" }}>
                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">1</div>
                                        <h3>Variant Settings</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label>Variant Based On</label>
                                            <select className="searchable-input" value={form.variant_based_on || getDoctypeAlias('Item Attribute')} onChange={e => handleChange("variant_based_on", e.target.value)}>
                                                <option value="Item Attribute">Item Attribute</option>
                                                <option value="Manufacturer">Manufacturer</option>
                                            </select>
                                        </div>
                                        {form.variant_based_on === "Manufacturer" && (
                                            <div className="form-group">
                                                <label>Manufacturer</label>
                                                <input type="text" className="searchable-input" value={form.manufacturer || ''} onChange={e => handleChange("manufacturer", e.target.value)} placeholder="Enter manufacturer name" />
                                                <div className="helper-text">Variants will be generated based on this manufacturer.</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                {form.variant_based_on === "Item Attribute" && (
                                    <div className="form-section-card">
                                        <div className="section-title-wrapper">
                                            <div className="section-number">2</div>
                                            <h3>Variant Attributes</h3>
                                        </div>
                                        <DataTable columns={[
                                            { label: "No.", field: "no", width: "8%", type: "text", placeholder: "1" },
                                            { label: "Attribute", field: "attribute", type: "select", width: "40%", required: true, options: itemAttributes, entityName: "Item Attribute", onCreateNew: () => openSubModal('new-item-attribute') },
                                            { label: "Attribute Value", field: "value", width: "40%", placeholder: "Value" },
                                        ]} rows={form.variant_attributes} onAdd={addVariantAttributeRow} onDelete={removeVariantAttributeRow} onRowChange={handleVariantAttributeChange} emptyMessage="No variant attributes added yet. Add attributes to generate variants." />
                                        <div className="helper-text" style={{ marginTop: '12px' }}>Select an attribute (e.g. Color, Size) to automatically generate variants.</div>
                                    </div>
                                )}
                        </div>

                        {/* PURCHASING TAB */}
                        <div data-section="purchasing" data-section-label="Purchasing" data-section-columns="2" style={{ display: activeTab === "purchasing" ? "block" : "none" }}>
                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">1</div>
                                        <h3>Purchasing Settings</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label>Purchase UOM</label>
                                            <SearchableSelect options={uoms} value={getUomName(form.purchase_uom_id)} onChange={(val) => handleChange("purchase_uom_id", getUomId(val))} placeholder="Select purchase UOM..." entityName="UOM" onCreateNew={() => { setPendingUomField('purchase_uom'); openSubModal('new-uom'); }} canNavigate={true} onNavigateToDetail={() => { if (form.purchase_uom_id) { saveModalState(); navigate(`/uom/${form.purchase_uom_id}`); } }} />
                                            <div className="helper-text">Default UOM for purchasing this item</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Preferred Supplier</label>
                                            <SearchableSelect options={suppliers} value={form.preferred_supplier || ""} onChange={(val) => handleChange("preferred_supplier", val)} placeholder="Select preferred supplier..." entityName="Supplier" onCreateNew={handleNavigateToCreateSupplier} canNavigate={true} onNavigateToDetail={() => { const found = suppliersData.find(s => s.supplier_name === form.preferred_supplier); if (found?.id) navigateAway(`/suppliers/${found.id}`); }} />
                                        </div>
                                        <div className="form-group">
                                            <label>Minimum Order Qty</label>
                                            <input type="number" className="searchable-input" value={form.min_order_qty === 0 ? "" : form.min_order_qty} onChange={e => handleChange("min_order_qty", e.target.value)} onBlur={() => handleNumberBlur("min_order_qty")} placeholder="0" step="any" />
                                            <div className="helper-text">Minimum quantity that can be ordered</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Maximum Order Qty</label>
                                            <input type="number" className="searchable-input" value={form.max_order_qty === 0 ? "" : form.max_order_qty} onChange={e => handleChange("max_order_qty", e.target.value)} onBlur={() => handleNumberBlur("max_order_qty")} placeholder="0" step="any" />
                                            <div className="helper-text">Maximum quantity that can be ordered</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Purchase Lead Time (Days)</label>
                                            <input type="number" className="searchable-input" value={form.purchase_lead_time === 0 ? "" : form.purchase_lead_time} onChange={e => handleChange("purchase_lead_time", e.target.value)} onBlur={() => handleNumberBlur("purchase_lead_time")} placeholder="0" />
                                            <div className="helper-text">Average time to receive purchase orders</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Last Purchase Rate</label>
                                            <input type="number" className="searchable-input" value={form.last_purchase_rate === 0 ? "" : form.last_purchase_rate} onChange={e => handleChange("last_purchase_rate", e.target.value)} onBlur={() => handleNumberBlur("last_purchase_rate")} placeholder="0.00" step="any" />
                                            <div className="helper-text">Most recent purchase price</div>
                                        </div>
                                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                            <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                                                <label className="checkbox-wrapper"><input type="checkbox" checked={form.allow_purchase !== false} onChange={e => handleChange("allow_purchase", e.target.checked)} /><span>Allow Purchase</span></label>
                                                <label className="checkbox-wrapper"><input type="checkbox" checked={form.is_customer_provided_item || false} onChange={e => handleChange("is_customer_provided_item", e.target.checked)} /><span>Customer Provided Item</span></label>
                                                <label className="checkbox-wrapper"><input type="checkbox" checked={form.delivered_by_supplier || false} onChange={e => handleChange("delivered_by_supplier", e.target.checked)} /><span>Delivered by Supplier</span></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">2</div>
                                        <h3> {getDoctypeAlias('Supplier')} Details </h3>
                                    </div>
                                    <DataTable columns={[
                                        { label: "Supplier", field: "supplier", type: "select", width: "25%", required: true, options: suppliers, entityName: "Supplier", onCreateNew: handleNavigateToCreateSupplier, canNavigate: true, onNavigateToDetail: (row) => { const found = suppliersData.find(s => s.supplier_name === row.supplier); if (found?.id) navigateAway(`/suppliers/${found.id}`); } },
                                        { label: "Supplier Item Code", field: "supplier_item_code", width: "20%", placeholder: "Part #" },
                                        { label: "Lead Time", field: "lead_time", type: "number", width: "15%", placeholder: "Days" },
                                        { label: "Purchase UOM", field: "purchase_uom", type: "select", width: "20%", options: uoms, entityName: "UOM" },
                                        { label: "Rate", field: "rate", type: "number", width: "20%", placeholder: "0.00", step: "any" },
                                    ]} rows={form.supplier_items} onAdd={addSupplierItemRow} onDelete={removeSupplierItemRow} onRowChange={handleSupplierItemChange} emptyMessage="No supplier details added yet." />
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">3</div>
                                        <h3>Foreign Trade</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label>Country of Origin</label>
                                            <SearchableSelect options={countries} value={form.country_of_origin || ''} onChange={(val) => handleChange("country_of_origin", val)} placeholder="Search country..." entityName="Country" />
                                            <div className="helper-text">Country where the item is manufactured</div>
                                        </div>
                                    </div>
                                </div>
                        </div>

                        {/* SALES TAB */}
                        <div data-section="sales" data-section-label="Sales" data-section-columns="2" style={{ display: activeTab === "sales" ? "block" : "none" }}>
                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">1</div>
                                        <h3>Sales Settings</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label>Sales UOM</label>
                                            <SearchableSelect options={uoms} value={getUomName(form.sales_uom_id)} onChange={(val) => handleChange("sales_uom_id", getUomId(val))} placeholder="Select sales UOM..." entityName="UOM" onCreateNew={() => { setPendingUomField('sales_uom'); openSubModal('new-uom'); }} canNavigate={true} onNavigateToDetail={() => { if (form.sales_uom_id) { saveModalState(); navigate(`/uom/${form.sales_uom_id}`); } }} />
                                            <div className="helper-text">Default UOM for selling this item</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Selling Price</label>
                                            <input type="number" className="searchable-input" value={form.selling_price === 0 ? "" : form.selling_price} onChange={e => handleChange("selling_price", e.target.value)} onBlur={() => handleNumberBlur("selling_price")} placeholder="0.00" step="any" />
                                            <div className="helper-text">Default selling price</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Minimum Selling Price</label>
                                            <input type="number" className="searchable-input" value={form.min_selling_price === 0 ? "" : form.min_selling_price} onChange={e => handleChange("min_selling_price", e.target.value)} onBlur={() => handleNumberBlur("min_selling_price")} placeholder="0.00" step="any" />
                                            <div className="helper-text">Minimum allowed selling price</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Maximum Discount (%)</label>
                                            <input type="number" className="searchable-input" value={form.max_discount === 0 ? "" : form.max_discount} onChange={e => handleChange("max_discount", e.target.value)} onBlur={() => handleNumberBlur("max_discount")} placeholder="0" step="any" />
                                            <div className="helper-text">Maximum discount percentage allowed</div>
                                        </div>
                                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                            <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                                                <label className="checkbox-wrapper"><input type="checkbox" checked={form.allow_sales !== false} onChange={e => handleChange("allow_sales", e.target.checked)} /><span>Allow Sales</span></label>
                                                <label className="checkbox-wrapper"><input type="checkbox" checked={form.grant_commission || false} onChange={e => handleChange("grant_commission", e.target.checked)} /><span>Grant Commission</span></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">2</div>
                                        <h3>Customer Items</h3>
                                    </div>
                                    <DataTable columns={[
                                        { label: "Customer", field: "customer", type: "select", width: "30%", options: customerNames, entityName: "Customer", onCreateNew: () => setShowCreateCustomerModal(true), canNavigate: true, onNavigateToDetail: (row) => { const found = customerNamesData.find(c => c.customer_name === row.customer); if (found?.id) navigateAway(`/customers/${found.id}`); } },
                                        { label: "Customer Group", field: "customer_group", type: "select", width: "25%", options: customerItemGroups, entityName: "Customer Group", onCreateNew: () => setShowCreateCustomerGroupModal(true), canNavigate: true, onNavigateToDetail: (row) => { const found = customerItemGroupsData.find(g => g.group_name === row.customer_group); if (found?.id) navigateAway(`/customer-groups/${found.id}`); } },
                                        { label: "Reference Code", field: "ref_code", width: "25%", required: true, placeholder: "Ref code" },
                                    ]} rows={form.customer_items} onAdd={addCustomerItemRow} onDelete={removeCustomerItemRow} onRowChange={handleCustomerItemChange} emptyMessage="No customer items added yet." />
                                </div>
                        </div>

                        {/* PRICING TAB */}
                        <div data-section="pricing" data-section-label="Pricing" data-section-columns="2" style={{ display: activeTab === "pricing" ? "block" : "none" }}>
                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">1</div>
                                        <h3>Price Management</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <div className="form-group">
                                            <label>Purchase Price</label>
                                            <input type="number" className="searchable-input" value={form.purchase_price === 0 ? "" : form.purchase_price} onChange={e => handleChange("purchase_price", e.target.value)} onBlur={() => handleNumberBlur("purchase_price")} placeholder="0.00" step="any" />
                                            <div className="helper-text">Cost price for purchases</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Wholesale Price</label>
                                            <input type="number" className="searchable-input" value={form.wholesale_price === 0 ? "" : form.wholesale_price} onChange={e => handleChange("wholesale_price", e.target.value)} onBlur={() => handleNumberBlur("wholesale_price")} placeholder="0.00" step="any" />
                                            <div className="helper-text">Price for wholesale customers</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Retail Price</label>
                                            <input type="number" className="searchable-input" value={form.retail_price === 0 ? "" : form.retail_price} onChange={e => handleChange("retail_price", e.target.value)} onBlur={() => handleNumberBlur("retail_price")} placeholder="0.00" step="any" />
                                            <div className="helper-text">Recommended retail price</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Distributor Price</label>
                                            <input type="number" className="searchable-input" value={form.distributor_price === 0 ? "" : form.distributor_price} onChange={e => handleChange("distributor_price", e.target.value)} onBlur={() => handleNumberBlur("distributor_price")} placeholder="0.00" step="any" />
                                            <div className="helper-text">Price for distributors</div>
                                        </div>
                                        <div className="form-group">
                                            <label>Currency</label>
                                            <SearchableSelect options={masterCurrencies} value={form.currency || companyCurrency || "INR"} onChange={(val) => handleChange("currency", val)} placeholder="Search currencies..." entityName="Currency" required={false} />
                                            <div className="helper-text">Default currency for pricing</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">2</div>
                                        <h3>Price Lists</h3>
                                    </div>
                                    <DataTable columns={[
                                        { label: "Price List", field: "price_list", type: "select", width: "25%", required: true, options: priceLists, entityName: "Price List", onCreateNew: () => setShowPriceListModal(true) },
                                        { label: "Currency", field: "currency", type: "select", width: "15%", options: masterCurrencies, entityName: "Currency" },
                                        { label: "Rate", field: "rate", type: "number", width: "20%", placeholder: "0.00", step: "any" },
                                        { label: "Valid From", field: "valid_from", type: "date", width: "15%", placeholder: "From" },
                                        { label: "Valid To", field: "valid_to", type: "date", width: "15%", placeholder: "To" },
                                    ]} rows={form.price_list_items} onAdd={addPriceListItemRow} onDelete={removePriceListItemRow} onRowChange={handlePriceListItemChange} emptyMessage="No price lists added yet." />
                                </div>
                        </div>

                        {/* TAX TAB */}
                        <div data-section="tax" data-section-label="Tax" data-section-columns="2" style={{ display: activeTab === "tax" ? "block" : "none" }}>
                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">1</div>
                                        <h3>Tax Configuration</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <SearchableSelect options={taxCategories} value={getTaxCategoryName(form.tax_category)} onChange={(val) => handleChange("tax_category", getTaxCategoryId(val))} placeholder="Select tax category..." entityName="Tax Category" onCreateNew={() => { setPendingTaxCategoryField('tax_category'); openSubModal('new-tax-category'); }} canNavigate={true} onNavigateToDetail={() => { if (form.tax_category) { saveModalState(); navigate(`/tax-categories/${form.tax_category}`); } }} label="Tax Category" />
                                        <div className="form-group"><label>GST Rate (%)</label><input type="number" className="searchable-input" value={form.gst_rate === 0 ? "" : form.gst_rate} onChange={e => handleChange("gst_rate", e.target.value)} onBlur={() => handleNumberBlur("gst_rate")} placeholder="0" step="any" /></div>
                                        <div className="form-group"><label>CGST (%)</label><input type="number" className="searchable-input" value={form.cgst === 0 ? "" : form.cgst} onChange={e => handleChange("cgst", e.target.value)} onBlur={() => handleNumberBlur("cgst")} placeholder="0" step="any" /></div>
                                        <div className="form-group"><label>SGST (%)</label><input type="number" className="searchable-input" value={form.sgst === 0 ? "" : form.sgst} onChange={e => handleChange("sgst", e.target.value)} onBlur={() => handleNumberBlur("sgst")} placeholder="0" step="any" /></div>
                                        <div className="form-group"><label>IGST (%)</label><input type="number" className="searchable-input" value={form.igst === 0 ? "" : form.igst} onChange={e => handleChange("igst", e.target.value)} onBlur={() => handleNumberBlur("igst")} placeholder="0" step="any" /></div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">2</div>
                                        <h3>Tax Mappings</h3>
                                    </div>
                                    <DataTable columns={[
                                        { label: "Tax Category", field: "tax_category", type: "select", width: "18%", options: taxCategories, entityName: "Tax Category", onCreateNew: () => openSubModal('new-tax-category'), canNavigate: true, onNavigateToDetail: (row) => { if (row.tax_category) { saveModalState(); navigate(`/tax-categories/${row.tax_category}`); } } },
                                        { label: "Valid From", field: "valid_from", type: "date", width: "15%", placeholder: "From" },
                                        { label: "Valid To", field: "valid_to", type: "date", width: "15%", placeholder: "To" },
                                        { label: "Min Net Rate", field: "min_net_rate", type: "number", width: "12%", placeholder: "0", step: "any" },
                                        { label: "Max Net Rate", field: "max_net_rate", type: "number", width: "12%", placeholder: "0", step: "any" },
                                    ]} rows={form.tax_mappings} onAdd={addTaxMappingRow} onDelete={removeTaxMappingRow} onRowChange={handleTaxMappingChange} emptyMessage="No tax mappings added yet." />
                                </div>
                        </div>

                        {/* MANUFACTURING TAB */}
                        <div data-section="manufacturing" data-section-label="Manufacturing" data-section-columns="2" style={{ display: activeTab === "manufacturing" ? "block" : "none" }}>
                            <div className="form-section-card">
                                <div className="section-title-wrapper">
                                    <div className="section-number">1</div>
                                    <h3>Manufacturing Settings</h3>
                                </div>
                                <div className="two-col-grid">
                                    <div className="form-group"><label>Default BOM</label><input type="text" className="searchable-input" value={form.default_bom || ''} onChange={e => handleChange("default_bom", e.target.value)} placeholder="Select Bill of Materials" /><div className="helper-text">Default Bill of Materials for manufacturing</div></div>
                                    <div className="form-group"><label>Routing</label><input type="text" className="searchable-input" value={form.routing || ''} onChange={e => handleChange("routing", e.target.value)} placeholder="Production Routing" /><div className="helper-text">Production routing/process flow</div></div>
                                    <div className="form-group"><label>Production UOM</label><SearchableSelect options={uoms} value={getUomName(form.production_uom_id)} onChange={(val) => handleChange("production_uom_id", getUomId(val))} placeholder="Select production UOM..." entityName="UOM" onCreateNew={() => { setPendingUomField('production_uom'); openSubModal('new-uom'); }} canNavigate={true} onNavigateToDetail={() => { if (form.production_uom_id) { saveModalState(); navigate(`/uom/${form.production_uom_id}`); } }} /><div className="helper-text">UOM used in manufacturing processes</div></div>
                                    <div className="form-group"><label>Scrap Percentage (%)</label><input type="number" className="searchable-input" value={form.scrap_percentage === 0 ? "" : form.scrap_percentage} onChange={e => handleChange("scrap_percentage", e.target.value)} onBlur={() => handleNumberBlur("scrap_percentage")} placeholder="0" step="any" /><div className="helper-text">Expected scrap/waste during manufacturing</div></div>
                                    <div className="form-group"><label>Yield Percentage (%)</label><input type="number" className="searchable-input" value={form.yield_percentage === 0 ? "" : form.yield_percentage} onChange={e => handleChange("yield_percentage", e.target.value)} onBlur={() => handleNumberBlur("yield_percentage")} placeholder="0" step="any" /><div className="helper-text">Expected yield from manufacturing process</div></div>
                                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                                            <label className="checkbox-wrapper"><input type="checkbox" checked={form.make_to_stock} onChange={e => handleChange("make_to_stock", e.target.checked)} /><span>Make to Stock</span></label>
                                            <label className="checkbox-wrapper"><input type="checkbox" checked={form.make_to_order} onChange={e => handleChange("make_to_order", e.target.checked)} /><span>Make to Order</span></label>
                                            <label className="checkbox-wrapper"><input type="checkbox" checked={form.include_item_in_manufacturing !== false} onChange={e => handleChange("include_item_in_manufacturing", e.target.checked)} /><span>Include Item In Manufacturing</span></label>
                                            <label className="checkbox-wrapper"><input type="checkbox" checked={form.supply_raw_materials_for_purchase || false} onChange={e => handleChange("supply_raw_materials_for_purchase", e.target.checked)} /><span>Supply Raw Materials for Purchase</span></label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* QUALITY TAB */}
                        <div data-section="quality" data-section-label="Quality" data-section-columns="2" style={{ display: activeTab === "quality" ? "block" : "none" }}>
                            <div className="form-section-card">
                                <div className="section-title-wrapper">
                                    <div className="section-number">1</div>
                                    <h3>Quality Settings</h3>
                                </div>
                                <div className="two-col-grid">
                                    <div className="form-group"><label className="checkbox-wrapper"><input type="checkbox" checked={form.quality_inspection_required || false} onChange={e => handleChange("quality_inspection_required", e.target.checked)} /><span>Quality Inspection Required</span></label><div className="helper-text">Enable quality inspection for this item</div></div>
                                    <div className="form-group"><label className="checkbox-wrapper"><input type="checkbox" checked={form.incoming_inspection || false} onChange={e => handleChange("incoming_inspection", e.target.checked)} /><span>Incoming Inspection</span></label><div className="helper-text">Inspect items when received</div></div>
                                    <div className="form-group"><label className="checkbox-wrapper"><input type="checkbox" checked={form.outgoing_inspection || false} onChange={e => handleChange("outgoing_inspection", e.target.checked)} /><span>Outgoing Inspection</span></label><div className="helper-text">Inspect items before dispatch</div></div>
                                </div>
                            </div>
                        </div>

                        {/* ACCOUNTING TAB */}
                        <div data-section="accounting" data-section-label="Accounting" data-section-columns="2" style={{ display: activeTab === "accounting" ? "block" : "none" }}>
                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">1</div>
                                        <h3>Deferred Accounting</h3>
                                    </div>
                                    <div className="checkbox-grid">
                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.enable_deferred_expense || false} onChange={e => handleChange("enable_deferred_expense", e.target.checked)} /><span>Deferred Expense</span></label>
                                        <label className="checkbox-wrapper"><input type="checkbox" checked={form.enable_deferred_revenue || false} onChange={e => handleChange("enable_deferred_revenue", e.target.checked)} /><span>Deferred Revenue</span></label>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">2</div>
                                        <h3>Default Accounts</h3>
                                    </div>
                                    <div className="two-col-grid">
                                        <SearchableSelect options={accounts} value={form.income_account || ""} onChange={(val) => handleChange("income_account", val)} placeholder="Select income account..." entityName="Account" onCreateNew={() => { setPendingAccountField('income_account'); openSubModal('new-account'); }} label="Income Account" />
                                        <SearchableSelect options={accounts} value={form.expense_account || ""} onChange={(val) => handleChange("expense_account", val)} placeholder="Select expense account..." entityName="Account" onCreateNew={() => { setPendingAccountField('expense_account'); openSubModal('new-account'); }} label="Expense Account" />
                                        <SearchableSelect options={accounts} value={form.inventory_account || ""} onChange={(val) => handleChange("inventory_account", val)} placeholder="Select inventory account..." entityName="Account" onCreateNew={() => { setPendingAccountField('inventory_account'); openSubModal('new-account'); }} label="Inventory Account" />
                                        <SearchableSelect options={costCenters} value={form.cost_center || ''} onChange={(val) => handleChange("cost_center", val)} placeholder="Select cost center..." entityName="Cost Center" onCreateNew={() => { saveModalState(); navigate('/cost-centers/new'); }} label="Cost Center" />
                                        <div className="form-group"><label>Standard Cost</label><input type="number" className="searchable-input" value={form.standard_cost === 0 ? "" : form.standard_cost} onChange={e => handleChange("standard_cost", e.target.value)} onBlur={() => handleNumberBlur("standard_cost")} placeholder="0.00" step="any" /><div className="helper-text">Standard cost for inventory valuation</div></div>
                                    </div>
                                </div>

                                <div className="form-section-card">
                                    <div className="section-title-wrapper">
                                        <div className="section-number">3</div>
                                        <h3>Company Defaults</h3>
                                    </div>
                                    <DataTable columns={[
                                        { label: "Company", field: "company", type: "select", width: "18%", required: true, options: companies, entityName: "Company", onCreateNew: () => openSubModal('new-company'), canNavigate: true, onNavigateToDetail: (row) => { if (row.company) { const found = companiesData.find(c => c.company_name === row.company); if (found?.id) navigateAway(`/companies/${found.id}`); } } },
                                        { label: "Default Warehouse", field: "default_warehouse", type: "select", width: "18%", options: warehouses, entityName: "Warehouse", onCreateNew: () => { setPendingWarehouseField('company_default'); openSubModal('new-warehouse'); }, canNavigate: true, onNavigateToDetail: (row) => { if (row.default_warehouse) { saveModalState(); navigate(`/warehouses/${row.default_warehouse}`); } } },
                                        { label: "Default Price List", field: "default_price_list", type: "select", width: "18%", options: priceLists, entityName: "Price List", onCreateNew: () => setShowPriceListModal(true) },
                                        { label: "Income Account", field: "income_account", type: "select", width: "18%", options: accounts, entityName: "Account", onCreateNew: () => openSubModal('new-account') },
                                        { label: "Expense Account", field: "expense_account", type: "select", width: "18%", options: accounts, entityName: "Account", onCreateNew: () => openSubModal('new-account') },
                                    ]} rows={form.company_defaults} onAdd={addCompanyDefaultRow} onDelete={removeCompanyDefaultRow} onRowChange={handleCompanyDefaultChange} emptyMessage="No company defaults added yet." />
                                </div>
                        </div>

                        {/* ACTIVITY TAB */}
                        <div style={{ display: activeTab === "activity" ? "block" : "none" }}>
                            <div className="form-section-card">
                                <div className="section-title-wrapper">
                                    <div className="section-number">1</div>
                                    <h3>Activity</h3>
                                </div>
                                <div className="section-body" style={{ padding: '0' }}>
                                    <ActivityHeatmap activities={activities || []} />
                                    <div style={{ marginTop: '24px' }}>
                                        <ActivityFeed activities={activities || []} currentUserEmail={currentUserEmail} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Modals */}
                {activeSubModal === 'new-item-group' && createPortal(
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <ItemGroupCreate isOpen={true} onClose={closeSubModal} onSuccess={async (newGroup) => { await refreshItemGroups(); if (newGroup?.name) handleChange("item_group_id", newGroup.id); closeSubModal(); }} navigate={navigate} />
                        </div>
                    </div>,
                    document.body
                )}

                {activeSubModal === 'new-uom' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <UOMModal isOpen={true} onClose={closeSubModal} onSuccess={async (newUom) => { const freshData = await refreshUOMs(); const targetName = typeof newUom === "string" ? newUom : newUom?.uom_name; let foundUom = freshData?.find(u => u.uom_name === targetName); if (!foundUom && targetName) foundUom = freshData?.find(u => u.uom_name.toLowerCase() === targetName.toLowerCase()); const newUomId = foundUom?.id || newUom?.id || null; if (pendingUomField === 'stock_uom') handleChange("stock_uom_id", newUomId); else if (pendingUomField === 'purchase_uom') handleChange("purchase_uom_id", newUomId); else if (pendingUomField === 'sales_uom') handleChange("sales_uom_id", newUomId); else if (pendingUomField === 'manufacturing_uom') handleChange("manufacturing_uom_id", newUomId); else if (pendingUomField === 'weight_uom') handleChange("weight_uom_id", newUomId); else if (pendingUomField === 'uom_conv') { const newConversions = [...(form.uom_conversions || [])]; newConversions.push({ uom_id: newUomId, conversion_factor: 1, is_default_purchase: false, is_default_sales: false }); setForm(prev => ({ ...prev, uom_conversions: newConversions })); } setPendingUomField(null); closeSubModal(); }} />
                        </div>
                    </div>
                )}

                {activeSubModal === 'new-account' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <AccountModal isOpen={true} onClose={closeSubModal} onSuccess={async (newAccount) => {
                                const freshData = await refreshAccounts();
                                if (newAccount?.account_name && pendingAccountField) {
                                    handleChange(pendingAccountField, newAccount.account_name);
                                }
                                setPendingAccountField(null);
                                closeSubModal();
                            }} />
                        </div>
                    </div>
                )}


                {activeSubModal === 'new-company' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <CompanyCreateModal isOpen={true} onClose={closeSubModal} onSuccess={async (newCompany) => { await refreshCompanies(); if (newCompany?.company_name && editingCompanyIndex !== null) { const found = companiesData.find(c => c.company_name === newCompany.company_name); if (found) { handleCompanyDefaultChange(editingCompanyIndex, "company", found.company_name); setEditingCompanyIndex(null); } } closeSubModal(); }} isEditing={false} />
                        </div>
                    </div>
                )}

                {showPriceListModal && createPortal(
                    <PriceListModal isOpen={true} onClose={() => setShowPriceListModal(false)} onSubmit={async () => { await refreshPriceLists(); setShowPriceListModal(false); }} initialData={null} isEditing={false} />,
                    document.body
                )}

                {activeSubModal === 'new-tax-category' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <TaxCategoryModal isOpen={true} onClose={closeSubModal} onSuccess={async (newTaxCategory) => { await refreshTaxCategories(); if (newTaxCategory?.name && pendingTaxCategoryField === 'tax_category') { handleChange("tax_category", newTaxCategory.id); setPendingTaxCategoryField(null); } closeSubModal(); }} />
                        </div>
                    </div>
                )}

                {activeSubModal === 'new-item-attribute' && (
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSubModal(); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <ItemAttributeModal isOpen={true} onClose={closeSubModal} onSuccess={async (newAttribute) => { const freshData = await refreshItemAttributes(); if (newAttribute?.attribute_name && editingVariantAttributeIndex !== null) { const foundAttr = freshData?.find(a => (a.attribute_name || a.name) === newAttribute.attribute_name); if (foundAttr) { handleVariantAttributeChange(editingVariantAttributeIndex, "attribute", foundAttr.attribute_name || foundAttr.name); setEditingVariantAttributeIndex(null); } } closeSubModal(); }} initialData={null} isEditing={false} />
                        </div>
                    </div>
                )}

                {activeSubModal === 'new-warehouse' && (
                    <WarehouseModal isOpen={true} onClose={closeSubModal} onSuccess={async (newWarehouse) => { await refreshWarehouses(); if (newWarehouse?.warehouse_name && pendingWarehouseField) { const newWarehouseId = getWarehouseId(newWarehouse.warehouse_name); if (pendingWarehouseField === 'default_warehouse') handleChange("default_warehouse", newWarehouseId); else if (pendingWarehouseField === 'purchase_warehouse') handleChange("default_purchase_warehouse", newWarehouseId); else if (pendingWarehouseField === 'sales_warehouse') handleChange("default_sales_warehouse", newWarehouseId); else if (pendingWarehouseField === 'transit_warehouse') handleChange("transit_warehouse", newWarehouseId); else if (pendingWarehouseField === 'auto_reorder') { const newReorders = [...(form.auto_reorder || [])]; newReorders.push({ warehouse: newWarehouse.warehouse_name, request_for: "", reorder_level: 0, reorder_qty: 0, material_request_type: "Purchase" }); setForm(prev => ({ ...prev, auto_reorder: newReorders })); } setPendingWarehouseField(null); } closeSubModal(); }} />
                )}

                {showCreateCustomerModal && createPortal(
                    <div className="sub-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowCreateCustomerModal(false); }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
                            <CustomerModal isOpen={true} onClose={() => setShowCreateCustomerModal(false)} onSuccess={async (newCustomer) => { await refreshCustomers(); if (newCustomer?.customer_name && editingCustomerItemIndex !== null) { const found = customerNamesData.find(c => c.customer_name === newCustomer.customer_name); if (found) { handleCustomerItemChange(editingCustomerItemIndex, "customer", found.customer_name); setEditingCustomerItemIndex(null); } } setShowCreateCustomerModal(false); }} navigate={navigate} />
                        </div>
                    </div>,
                    document.body
                )}

                {showCreateCustomerGroupModal && (
                    <CustomerGroupModal isOpen={true} onClose={() => setShowCreateCustomerGroupModal(false)} onSuccess={async (newGroup) => { await refreshCustomerGroups(); if (newGroup?.group_name && editingCustomerItemIndex !== null) { const found = customerItemGroupsData.find(g => g.group_name === newGroup.group_name); if (found) { handleCustomerItemChange(editingCustomerItemIndex, "customer_group", found.group_name); setEditingCustomerItemIndex(null); } } setShowCreateCustomerGroupModal(false); }} />
                )}

                {showAddToDoModal && (
                    <AddToDoModal onClose={() => setShowAddToDoModal(false)} onSubmit={async (todoData) => { try { const token = localStorage.getItem('access_token'); const response = await fetch(`${API_BASE_URL}/items/${item_code}/todos`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ assigned_to: todoData.assignedTo, assigned_group: todoData.assignToGroup, due_date: todoData.completeBy, priority: todoData.priority, comment: todoData.comment, item_id: item_code }) }); if (response.ok) { setShowAddToDoModal(false); alert('ToDo added successfully!'); } else { const error = await response.json(); alert(error.detail || "Failed to create todo"); } } catch (error) { console.error("Error creating todo:", error); alert("Network error. Please try again."); } }} leadId={item_code} />
                )}

                {/* SINGLE VARIANT MODAL */}
                {showSingleVariantModal && createPortal(
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(15,14,30,0.55)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1200, backdropFilter: 'blur(6px)'
                    }} onClick={() => !variantCreating && setShowSingleVariantModal(false)}>
                        <div onClick={e => e.stopPropagation()} style={{
                            background: '#ffffff', borderRadius: '16px', width: '480px',
                            maxWidth: '90vw', boxShadow: '0 25px 60px rgba(0,0,0,0.2)', overflow: 'hidden',
                            fontFamily: 'Inter, sans-serif'
                        }}>
                            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Create Single Variant</div>
                                    <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>Select one value per attribute</div>
                                </div>
                                <button onClick={() => setShowSingleVariantModal(false)} disabled={variantCreating}
                                    style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', width: '32px', height: '32px', cursor: 'pointer', fontSize: '18px', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>—</button>
                            </div>
                            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px', maxHeight: '60vh', overflowY: 'auto' }}>
                                {(form.variant_attributes || []).filter(a => a.attribute).map((attr, idx) => {
                                    const opts = (attributeOptions[attr.attribute] || [])
                                        .map(v => typeof v === 'string' ? v : v.value || v.name).filter(Boolean);
                                    const suggestedVals = attr.value
                                        ? attr.value.split(',').map(s => s.trim()).filter(Boolean) : [];
                                    const allOpts = [...new Set([...opts, ...suggestedVals])];
                                    return (
                                        <div key={idx}>
                                            <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                                                {attr.attribute} <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            {allOpts.length > 0 ? (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                    {allOpts.map((opt, oi) => {
                                                        const isSelected = singleVariantValues[attr.attribute] === opt;
                                                        return (
                                                            <button key={oi} type="button"
                                                                onClick={() => setSingleVariantValues(prev => ({ ...prev, [attr.attribute]: opt }))}
                                                                style={{
                                                                    padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
                                                                    fontFamily: 'Inter, sans-serif', fontWeight: isSelected ? 600 : 500,
                                                                    border: `1.5px solid ${isSelected ? '#099268' : '#e2e8f0'}`,
                                                                    background: isSelected ? '#f0fdf4' : '#ffffff',
                                                                    color: isSelected ? '#099268' : '#475569',
                                                                    transition: 'all 0.15s'
                                                                }}>
                                                                {opt}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <input type="text"
                                                    value={singleVariantValues[attr.attribute] || ''}
                                                    onChange={e => setSingleVariantValues(prev => ({ ...prev, [attr.attribute]: e.target.value }))}
                                                    placeholder={`Enter ${attr.attribute} value...`}
                                                    style={{ width: '100%', height: '42px', padding: '0 14px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                                                    onFocus={e => e.target.style.borderColor = '#099268'}
                                                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                                {Object.values(singleVariantValues).some(v => v?.trim()) && (
                                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 14px', fontSize: '13px', color: '#166534' }}>
                                        <span style={{ fontWeight: 600 }}>Preview: </span>
                                        {form.item_code}-{Object.entries(singleVariantValues).filter(([, v]) => v?.trim()).map(([attr, v]) => getAbbreviationOrValue(attr, v)).join('-')}
                                    </div>
                                )}
                            </div>
                            <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px', background: '#f8fafc' }}>
                                <button onClick={() => setShowSingleVariantModal(false)} disabled={variantCreating}
                                    style={{ height: '38px', padding: '0 20px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: '#ffffff', cursor: 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'Inter, sans-serif', color: '#475569' }}>
                                    Cancel
                                </button>
                                <button onClick={handleCreateSingleVariant} disabled={variantCreating}
                                    style={{ height: '38px', padding: '0 20px', borderRadius: '8px', border: 'none', background: variantCreating ? '#94a3b8' : '#099268', cursor: variantCreating ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'Inter, sans-serif', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {variantCreating ? '? Creating...' : 'Create Variant'}
                                </button>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

                {/* MULTIPLE VARIANTS MODAL */}
                {showMultiVariantModal && createPortal(
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(15,14,30,0.55)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1200, backdropFilter: 'blur(6px)'
                    }} onClick={() => !variantCreating && setShowMultiVariantModal(false)}>
                        <div onClick={e => e.stopPropagation()} style={{
                            background: '#ffffff', borderRadius: '16px', width: '580px',
                            maxWidth: '92vw', maxHeight: '85vh', display: 'flex', flexDirection: 'column',
                            boxShadow: '0 25px 60px rgba(0,0,0,0.2)', fontFamily: 'Inter, sans-serif', overflow: 'hidden'
                        }}>
                            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Create Multiple Variants</div>
                                    <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>Select values — all combinations will be generated</div>
                                </div>
                                <button onClick={() => setShowMultiVariantModal(false)} disabled={variantCreating}
                                    style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', width: '32px', height: '32px', cursor: 'pointer', fontSize: '18px', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>—</button>
                            </div>
                            <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {(form.variant_attributes || []).filter(a => a.attribute).map((attr, idx) => {
                                    const opts = (attributeOptions[attr.attribute] || [])
                                        .map(v => typeof v === 'string' ? v : v.value || v.name).filter(Boolean);
                                    const suggestedVals = attr.value
                                        ? attr.value.split(',').map(s => s.trim()).filter(Boolean) : [];
                                    const allOpts = [...new Set([...opts, ...suggestedVals])];
                                    const selected = multiVariantValues[attr.attribute] || [];
                                    return (
                                        <div key={idx}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                                                    {attr.attribute}
                                                    <span style={{ fontSize: '12px', fontWeight: 400, color: '#94a3b8', marginLeft: '8px', textTransform: 'none' }}>
                                                        {selected.length} selected
                                                    </span>
                                                </div>
                                                {allOpts.length > 0 && (
                                                    <button type="button" onClick={() => {
                                                        const allSelected = selected.length === allOpts.length;
                                                        setMultiVariantValues(prev => ({ ...prev, [attr.attribute]: allSelected ? [] : [...allOpts] }));
                                                    }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', color: '#099268', fontWeight: 600, fontFamily: 'Inter, sans-serif' }}>
                                                        {selected.length === allOpts.length ? 'Deselect All' : 'Select All'}
                                                    </button>
                                                )}
                                            </div>
                                            {allOpts.length > 0 ? (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                    {allOpts.map((opt, oi) => {
                                                        const isChecked = selected.includes(opt);
                                                        return (
                                                            <label key={oi} style={{
                                                                display: 'flex', alignItems: 'center', gap: '8px',
                                                                padding: '8px 14px', borderRadius: '8px', cursor: 'pointer',
                                                                border: `1.5px solid ${isChecked ? '#099268' : '#e2e8f0'}`,
                                                                background: isChecked ? '#f0fdf4' : '#ffffff',
                                                                fontSize: '14px', fontFamily: 'Inter, sans-serif',
                                                                color: isChecked ? '#099268' : '#475569',
                                                                fontWeight: isChecked ? 600 : 400, transition: 'all 0.15s'
                                                            }}>
                                                                <input type="checkbox" checked={isChecked}
                                                                    onChange={e => setMultiVariantValues(prev => ({
                                                                        ...prev,
                                                                        [attr.attribute]: e.target.checked
                                                                            ? [...(prev[attr.attribute] || []), opt]
                                                                            : (prev[attr.attribute] || []).filter(v => v !== opt)
                                                                    }))}
                                                                    style={{ accentColor: '#099268', width: '15px', height: '15px', margin: 0 }} />
                                                                {opt}
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <div>
                                                    <input type="text"
                                                        placeholder={`Type values separated by commas (e.g. Red, Blue, Green)`}
                                                        defaultValue={(multiVariantValues[attr.attribute] || []).join(', ')}
                                                        onBlur={e => {
                                                            const vals = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                                                            setMultiVariantValues(prev => ({ ...prev, [attr.attribute]: vals }));
                                                        }}
                                                        style={{ width: '100%', height: '42px', padding: '0 14px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                                                        onFocus={e => e.target.style.borderColor = '#099268'}
                                                        onBlurCapture={e => e.target.style.borderColor = '#e2e8f0'}
                                                    />
                                                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Separate values with commas</div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                {(() => {
                                    const attrs = (form.variant_attributes || []).filter(a => a.attribute);
                                    const keys = attrs.map(a => a.attribute);
                                    const hasAny = attrs.some(a => (multiVariantValues[a.attribute] || []).length > 0);
                                    const hasAll = attrs.every(a => (multiVariantValues[a.attribute] || []).length > 0);
                                    if (!hasAny) return null;
                                    const combos = hasAll ? generateCartesian(keys, multiVariantValues) : [];
                                    return (
                                        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '16px' }}>
                                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#166534', marginBottom: hasAll && combos.length > 0 ? '10px' : '0' }}>
                                                {hasAll ? `${combos.length} variant${combos.length !== 1 ? 's' : ''} will be created` : 'Select values for all attributes to see preview'}
                                            </div>
                                            {hasAll && combos.length > 0 && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                    {combos.slice(0, 24).map((combody, ci) => (
                                                        <span key={ci} style={{ background: '#dcfce7', color: '#166534', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 500 }}>
                                                            {form.item_code}-{Object.entries(combody).map(([attr, val]) => getAbbreviationOrValue(attr, val)).filter(v => v?.trim()).join('-')}
                                                        </span>
                                                    ))}
                                                    {combos.length > 24 && (
                                                        <span style={{ fontSize: '12px', color: '#64748b', padding: '3px 8px' }}>+{combos.length - 24} more</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}
                            </div>
                            <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                                <div style={{ fontSize: '13px', color: '#64748b' }}>
                                    {(() => {
                                        const attrs = (form.variant_attributes || []).filter(a => a.attribute);
                                        const hasAll = attrs.every(a => (multiVariantValues[a.attribute] || []).length > 0);
                                        if (!hasAll) return 'Select values above';
                                        const combos = generateCartesian(attrs.map(a => a.attribute), multiVariantValues);
                                        return `${combos.length} combination${combos.length !== 1 ? 's' : ''}`;
                                    })()}
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => setShowMultiVariantModal(false)} disabled={variantCreating}
                                        style={{ height: '38px', padding: '0 20px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: '#ffffff', cursor: 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'Inter, sans-serif', color: '#475569' }}>
                                        Cancel
                                    </button>
                                    <button onClick={handleCreateMultiVariants} disabled={variantCreating}
                                        style={{ height: '38px', padding: '0 20px', borderRadius: '8px', border: 'none', background: variantCreating ? '#94a3b8' : '#099268', cursor: variantCreating ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'Inter, sans-serif', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {variantCreating ? '? Creating...' : 'Create Variants'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
            </div>

            {/* Customize Form Modal */}
            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                doctype="ItemMaster"
                defaultSections={discoveredSections}
                onSave={() => {
                    if (itemCustom && typeof itemCustom.refresh === 'function') {
                        itemCustom.refresh();
                    }
                }}
            />
        </>
    );
}




