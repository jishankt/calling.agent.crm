import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import {
    ChevronLeft, Save, Package, User, Tag, Share2,
    Heart, MessageCircle, Paperclip, Plus, MoreVertical,
    CheckCircle2, Box, Scale, Barcode, Truck, DollarSign,
    Image as ImageIcon, Upload, Trash2
} from "lucide-react";
import { createPortal } from "react-dom";

import ItemGroupCreate from "../item/ItemGroupCreate";
import UOMModal from "../uom/UOMModal";
import WarehouseModal from "../warehouse/WarehouseModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import AddToDoModal from "../lead/AddToDoModal";
import PriceListModal from "../priceList/PriceListModal";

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
    const wrapperRef = useRef(null);

    const updatePosition = () => {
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
        if (isOpen) {
            updatePosition();

            const handleScroll = () => {
                updatePosition();
            };

            window.addEventListener("scroll", handleScroll, true);
            window.addEventListener("resize", handleScroll);

            return () => {
                window.removeEventListener("scroll", handleScroll, true);
                window.removeEventListener("resize", handleScroll);
            };
        }
    }, [isOpen]);

    const displayValue = value || searchTerm;

    const filteredOptions = (options || []).filter(opt => {
        if (!opt) return false;
        return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
    });

    return (
        <div className="item-field" ref={wrapperRef}>
            {label && (
                <label className={`item-label ${required ? "item-label-required" : ""}`}>
                    {label}
                </label>
            )}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <div style={{ flex: 1, position: "relative" }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="item-input"
                        value={displayValue}
                        onClick={() => !loading && setIsOpen(true)}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            onChange(e.target.value);
                            setIsOpen(true);
                        }}
                        placeholder={loading ? `Loading ${entityName}...` : placeholder}
                        disabled={loading}
                    />

                    {isOpen && !loading && createPortal(
                        <div
                            ref={dropdownRef}
                            className="dropdown-list"
                            style={{
                                position: 'fixed',
                                top: dropdownPosition.top,
                                left: dropdownPosition.left,
                                width: dropdownPosition.width,
                                zIndex: 99999,
                                background: '#ffffff',
                                border: '1.5px solid #e2e8f0',
                                borderRadius: '12px',
                                boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                                maxHeight: '280px',
                                overflowY: 'auto',
                                minWidth: '200px'
                            }}
                        >
                            <input
                                type="text"
                                className="item-input"
                                style={{
                                    margin: "8px",
                                    width: "calc(100% - 16px)",
                                    height: "36px",
                                    fontSize: "13px",
                                }}
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                            />
                            {filteredOptions.length > 0 ? (
                                filteredOptions.slice(0, 20).map((opt) => (
                                    <div
                                        key={opt}
                                        className="dropdown-item"
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            onChange(opt);
                                            setIsOpen(false);
                                            setSearchTerm("");
                                        }}
                                    >
                                        {opt}
                                    </div>
                                ))
                            ) : (
                                <div
                                    className="dropdown-item"
                                    style={{ color: "#868e96", fontStyle: "italic" }}
                                >
                                    No results found
                                </div>
                            )}
                            <div style={{ borderTop: "1px solid #e2e8f0", margin: "4px 0" }} />
                            <div
                                className="dropdown-item"
                                style={{ color: "#099268", fontWeight: 600 }}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    onCreateNew?.();
                                    setIsOpen(false);
                                }}
                            >
                                + Create New {entityName}
                            </div>
                            <div
                                className="dropdown-item"
                                style={{ color: "#099268", fontWeight: 600 }}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    onAdvancedSearch?.();
                                    setIsOpen(false);
                                }}
                            >
                                🔍 Advanced Search
                            </div>
                        </div>,
                        document.body
                    )}
                </div>

                {canNavigate && onNavigateToDetail && value && (
                    <button
                        type="button"
                        onClick={onNavigateToDetail}
                        style={{
                            height: "42px",
                            width: "42px",
                            padding: "0",
                            border: "1.5px solid #e2e8f0",
                            borderRadius: "10px",
                            background: "#fff",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#099268"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
                        title={`View ${value} details`}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="16" x2="12" y2="12" />
                            <line x1="12" y1="8" x2="12.01" y2="8" />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
}

function RichTextEditor({ value, onChange, placeholder }) {
    const editorRef = useRef(null);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const isInitialized = useRef(false);

    useEffect(() => {
        if (editorRef.current && !isInitialized.current) {
            editorRef.current.innerHTML = value || '';
            isInitialized.current = true;
        }
    }, []);

    const execCommand = (command, valueParam = null) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        document.execCommand(command, false, valueParam);
        onChange(editorRef.current.innerHTML);
    };

    const insertLink = () => {
        const url = prompt("Enter URL:");
        if (url) execCommand('createLink', url);
    };

    const insertImage = () => {
        const url = prompt("Enter image URL:");
        if (url) execCommand('insertImage', url);
    };

    const insertColor = (color) => {
        execCommand('foreColor', color);
        setShowColorPicker(false);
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
                <button type="button" onMouseDown={(e) => { e.preventDefault(); insertLink(); }}><LinkIcon size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); insertImage(); }}><ImageIcon size={14} /></button>
                <div className="toolbar-divider" />
                <div className="color-picker-wrapper">
                    <button type="button" onMouseDown={(e) => { e.preventDefault(); setShowColorPicker(!showColorPicker); }}><Palette size={14} /></button>
                    {showColorPicker && (
                        <div className="color-picker-dropdown">
                            <div className="color-grid">
                                {['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000', '#FFC0CB', '#808080'].map(color => (
                                    <div key={color} className="color-option" style={{ backgroundColor: color }}
                                        onMouseDown={(e) => { e.preventDefault(); insertColor(color); }} />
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
                onInput={(e) => onChange(e.currentTarget.innerHTML)}
                data-placeholder={placeholder}
            />
        </div>
    );
}

// Advanced Search Modal
function AdvancedSearchModal({ title, options, onSelect, onClose }) {
    const [pattern, setPattern] = useState("");

    const filtered = (options || []).filter(opt => {
        if (!pattern.trim()) return true;
        const p = pattern.toLowerCase();
        const clean = p.replace(/%/g, "");
        const isStart = p.startsWith("%");
        const isEnd = p.endsWith("%");
        const s = opt.toString().toLowerCase();
        if (isStart && isEnd) return s.includes(clean);
        if (isStart) return s.endsWith(clean);
        if (isEnd) return s.startsWith(clean);
        return s.includes(clean);
    });

    return (
        <div className="sub-modal-overlay" onClick={onClose}>
            <div onClick={e => e.stopPropagation()} style={{
                background: "white", borderRadius: 20, width: 600,
                maxWidth: "90vw", maxHeight: "80vh", overflow: "hidden",
                display: "flex", flexDirection: "column",
                boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
            }}>
                <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "20px 24px", borderBottom: "1px solid #e2e8f0"
                }}>
                    <h4 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                        Advanced Search — {title}
                    </h4>
                    <button onClick={() => setActiveAdvSearch(null)} style={{
                        background: "none", border: "none",
                        fontSize: 24, cursor: "pointer", color: "#64748b"
                    }}>×</button>
                </div>
                <div style={{ padding: 24, flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <div style={{ marginBottom: 16 }}>
                        <label style={{
                            fontSize: 12, fontWeight: 600, color: "#475569",
                            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8
                        }}>
                            Search Pattern (use % for wildcard)
                        </label>
                        <input
                            autoFocus
                            type="text"
                            className="item-input"
                            value={pattern}
                            onChange={(e) => setPattern(e.target.value)}
                            placeholder="Examples: Tech%, %Corp, %Solutions%"
                        />
                    </div>
                    <div style={{
                        flex: 1, overflowY: "auto", border: "1px solid #e2e8f0",
                        borderRadius: 12, marginBottom: 16, padding: "4px"
                    }}>
                        {filtered.length > 0 ? filtered.map(opt => (
                            <div key={opt} onClick={() => { onSelect(opt); onClose(); }}
                                style={{
                                    padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                                    fontSize: 14
                                }}>
                                {opt}
                            </div>
                        )) : (
                            <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>
                                No results found
                            </div>
                        )}
                    </div>
                    <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                        <button onClick={onClose} className="btn-secondary">Cancel</button>
                        <button onClick={onClose} className="btn-primary">Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ActivityHeatmap({ activities = [] }) {
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    // Generate the last 52 weeks of data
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

            days.push({
                date: new Date(current),
                count,
                dayOfWeek: current.getDay(),
                week: Math.floor((current - oneYearAgo) / (7 * 24 * 60 * 60 * 1000))
            });

            current.setDate(current.getDate() + 1);
        }

        return days;
    };

    const heatmapData = generateHeatmapData();

    // Group by week
    const weeks = [];
    let currentWeek = [];
    let currentWeekIndex = 0;

    heatmapData.forEach((day, index) => {
        if (day.week !== currentWeekIndex) {
            if (currentWeek.length > 0) {
                weeks.push(currentWeek);
            }
            currentWeek = [];
            currentWeekIndex = day.week;
        }
        currentWeek.push(day);

        if (index === heatmapData.length - 1) {
            weeks.push(currentWeek);
        }
    });

    // Get month labels
    const getMonthLabels = () => {
        const labels = [];
        const today = new Date();
        const oneYearAgo = new Date(today);
        oneYearAgo.setFullYear(today.getFullYear() - 1);

        for (let i = 0; i < 12; i++) {
            const date = new Date(oneYearAgo);
            date.setMonth(oneYearAgo.getMonth() + i);
            labels.push(date);
        }
        return labels;
    };

    const monthLabels = getMonthLabels();

    // Get color based on activity count
    const getColor = (count) => {
        if (count === 0) return '#ebedf0';
        if (count === 1) return '#9be9a8';
        if (count === 2) return '#40c463';
        if (count === 3) return '#30a14e';
        return '#216e39';
    };

    // Get day name
    const getDayName = (dayOfWeek) => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return days[dayOfWeek];
    };

    return (
        <div className="activity-heatmap">
            <style>{`
        .activity-heatmap {
          padding: 20px;
          background: white;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
        }
        
        .heatmap-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        
        .heatmap-title {
          font-size: 16px;
          font-weight: 600;
          color: #1e293b;
        }
        
        .heatmap-container {
          display: flex;
          gap: 4px;
          overflow-x: auto;
          padding: 10px 0;
        }
        
        .heatmap-week {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        
        .heatmap-day {
          width: 12px;
          height: 12px;
          border-radius: 2px;
          cursor: pointer;
          transition: transform 0.1s;
        }
        
        .heatmap-day:hover {
          transform: scale(1.3);
        }
        
        .heatmap-day-label {
          font-size: 10px;
          color: #64748b;
          margin-right: 8px;
          text-align: right;
          padding-top: 8px;
        }
        
        .heatmap-month-label {
          font-size: 10px;
          color: #64748b;
          text-align: center;
          padding-top: 4px;
        }
        
        .heatmap-legend {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 16px;
          font-size: 12px;
          color: #64748b;
        }
        
        .heatmap-legend-colors {
          display: flex;
          gap: 2px;
        }
        
        .heatmap-legend-color {
          width: 12px;
          height: 12px;
          border-radius: 2px;
        }
        
        .heatmap-tooltip {
          position: fixed;
          background: #1e293b;
          color: white;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 12px;
          pointer-events: none;
          z-index: 1000;
          opacity: 0;
          transition: opacity 0.2s;
        }
     
        .heatmap-tooltip.visible {
          opacity: 1;
        }
        
        @media (max-width: 768px) {
          .heatmap-container {
            flex-wrap: nowrap;
            overflow-x: auto;
          }
        }
      `}</style>

            <div className="heatmap-header">
                <div className="heatmap-title">Activity</div>
                <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                        background: 'white'
                    }}
                >
                    {[2024, 2025, 2026].map(year => (
                        <option key={year} value={year}>{year}</option>
                    ))}
                </select>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', paddingTop: '16px' }}>
                    {['Mon', 'Wed', 'Fri'].map(day => (
                        <div key={day} className="heatmap-day-label">{day}</div>
                    ))}
                </div>
                <div style={{ flex: 1, overflow: 'auto' }}>
                    <div style={{ display: 'flex', gap: '4px', minWidth: '700px' }}>
                        {monthLabels.map((month, index) => (
                            <div key={index} className="heatmap-month-label" style={{ width: '50px' }}>
                                {month.toLocaleString('default', { month: 'short' }).toUpperCase()}
                            </div>
                        ))}
                    </div>
                    <div className="heatmap-container">
                        {weeks.map((week, weekIndex) => (
                            <div key={weekIndex} className="heatmap-week">
                                {week.map((day, dayIndex) => (
                                    <div
                                        key={dayIndex}
                                        className="heatmap-day"
                                        style={{ backgroundColor: getColor(day.count) }}
                                        onMouseEnter={(e) => {
                                            const tooltip = document.querySelector('.heatmap-tooltip');
                                            tooltip.textContent = `${day.count} activities on ${day.date.toLocaleDateString()}`;
                                            tooltip.style.left = e.clientX + 10 + 'px';
                                            tooltip.style.top = e.clientY + 10 + 'px';
                                            tooltip.classList.add('visible');
                                        }}
                                        onMouseLeave={() => {
                                            document.querySelector('.heatmap-tooltip').classList.remove('visible');
                                        }}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                    <div className="heatmap-legend">
                        <span>Less</span>
                        <div className="heatmap-legend-colors">
                            <div className="heatmap-legend-color" style={{ backgroundColor: '#ebedf0' }} />
                            <div className="heatmap-legend-color" style={{ backgroundColor: '#9be9a8' }} />
                            <div className="heatmap-legend-color" style={{ backgroundColor: '#40c463' }} />
                            <div className="heatmap-legend-color" style={{ backgroundColor: '#30a14e' }} />
                            <div className="heatmap-legend-color" style={{ backgroundColor: '#216e39' }} />
                        </div>
                        <span>More</span>
                    </div>
                </div>
            </div>

            <div className="heatmap-tooltip">Tooltip</div>
        </div>
    );
}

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
        } catch (e) {
            return '';
        }
    };

    const getUserDisplayName = (email) => {
        if (!email) return 'Unknown User';
        if (email === currentUserEmail) return 'You';
        // Extract name from email (e.g., "john.doe@company.com" -> "John Doe")
        const namePart = email.split('@')[0];
        const nameParts = namePart.split(/[._-]/);
        const formattedName = nameParts
            .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
            .join(' ');
        return formattedName || email;
    };

    if (!activities || activities.length === 0) {
        return (
            <div style={{
                padding: '24px',
                textAlign: 'center',
                color: '#94a3b8',
                fontStyle: 'italic'
            }}>
                No activity recorded for this item yet.
            </div>
        );
    }

    return (
        <div className="activity-feed">
            <style>{`
        .activity-feed {
          padding: 0;
        }
        .activity-item {
          display: flex;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .activity-item:last-child {
          border-bottom: none;
        }
        .activity-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          color: #64748b;
          flex-shrink: 0;
        }
        .activity-content {
          flex: 1;
        }
        .activity-user {
          font-weight: 500;
          color: #1e293b;
        }
        .activity-desc {
          color: #64748b;
        }
        .activity-time {
          font-size: 12px;
          color: #94a3b8;
          margin-left: 4px;
        }
      `}</style>

            <div className="activity-feed">
                {activities.map((activity, index) => {
                    const displayName = getUserDisplayName(activity.user_email);
                    const initials = displayName === 'You'
                        ? 'YOU'
                        : displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

                    // Format the activity description
                    let description = activity.description || activity.action || 'made a change';

                    return (
                        <div key={activity.id || index} className="activity-item">
                            <div className="activity-avatar">
                                {initials}
                            </div>
                            <div className="activity-content">
                                <div>
                                    <span className="activity-user">{displayName}</span>
                                    {' '}
                                    <span className="activity-desc">
                                        {description}
                                    </span>
                                    <span className="activity-time">
                                        · {timeAgo(activity.created_at)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function ItemDetail() {
    const { item_code } = useParams();
    const navigate = useNavigate();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [activeTab, setActiveTab] = useState("Basic");
    const fileInputRef = useRef(null);
    const [imagePreview, setImagePreview] = useState(null);

    // Reference data
    const [itemGroups, setItemGroups] = useState([]);
    const [itemGroupsData, setItemGroupsData] = useState([]);
    const [uoms, setUoms] = useState([]);
    const [uomsData, setUomsData] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [warehousesData, setWarehousesData] = useState([]);
    const [users, setUsers] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [companiesData, setCompaniesData] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [priceListsData, setPriceListsData] = useState([]);

    // Modal states for create new
    const [showCreateItemGroupModal, setShowCreateItemGroupModal] = useState(false);
    const [showCreateUomModal, setShowCreateUomModal] = useState(false);
    const [showCreateWarehouseModal, setShowCreateWarehouseModal] = useState(false);
    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreatePriceListModal, setShowCreatePriceListModal] = useState(false);

    // Track which field triggered the modal
    const [pendingUomField, setPendingUomField] = useState(null);
    const [pendingWarehouseField, setPendingWarehouseField] = useState(null);
    const [pendingCompanyField, setPendingCompanyField] = useState(null);
    const [pendingPriceListField, setPendingPriceListField] = useState(null);
    const [editingCompanyIndex, setEditingCompanyIndex] = useState(null);
    const [editingPriceListIndex, setEditingPriceListIndex] = useState(null);

    // Advanced search state
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);
    const [activities, setActivities] = useState([]);
    const [currentUserEmail, setCurrentUserEmail] = useState("");
    const [showAddToDoModal, setShowAddToDoModal] = useState(false);

    const [suppliers, setSuppliers] = useState([]);
    const [suppliersData, setSuppliersData] = useState([]);

    // Add with your other modal states
    const [showCreateSupplierModal, setShowCreateSupplierModal] = useState(false);
    const [pendingSupplierField, setPendingSupplierField] = useState(null);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');


    const fetchReferenceData = async () => {
        try {
            // Item Groups
            const groupRes = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (groupRes.ok) {
                const data = await groupRes.json();
                setItemGroupsData(data);
                setItemGroups(data.map(g => g.name));
            } else if (groupRes.status === 404) {
                console.warn("Item groups endpoint not found, using fallback data");
                setItemGroups(["Raw Materials", "Finished Goods", "Subcontracted Items", "Services", "Trading Goods"]);
            }

            // UOMs
            const uomRes = await fetch(`${API_BASE_URL}/uom?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (uomRes.ok) {
                const data = await uomRes.json();
                setUomsData(data);
                setUoms(data.map(u => u.uom_name));
            } else if (uomRes.status === 404) {
                console.warn("UOM endpoint not found, using fallback data");
                setUoms(["Nos", "Kg", "Gram", "Liter", "Meter", "Box", "Pallet"]);
            }

            // Warehouses
            const whRes = await fetch(`${API_BASE_URL}/warehouses?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (whRes.ok) {
                const data = await whRes.json();
                setWarehousesData(data);
                setWarehouses(data.map(w => w.warehouse_name));
            } else if (whRes.status === 404) {
                console.warn("Warehouses endpoint not found, using fallback data");
                setWarehouses(["Main Warehouse", "Store 1", "Store 2"]);
                setWarehousesData([]);
            }

            // Companies
            const compRes = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (compRes.ok) {
                const data = await compRes.json();
                setCompaniesData(data);
                setCompanies(data.map(c => c.company_name));
            } else if (compRes.status === 404) {
                console.warn("Companies endpoint not found, using fallback data");
                setCompanies(["Default Company"]);
                setCompaniesData([]);
            }

            // Price Lists
            const plRes = await fetch(`${API_BASE_URL}/price-lists?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (plRes.ok) {
                const data = await plRes.json();
                setPriceListsData(data);
                setPriceLists(data.map(pl => pl.price_list_name));
            } else if (plRes.status === 404) {
                console.warn("Price lists endpoint not found, using fallback data");
                setPriceLists(["Standard Price List"]);
                setPriceListsData([]);
            }

            // Users
            const userRes = await fetch(`${API_BASE_URL}/users`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (userRes.ok) {
                const data = await userRes.json();
                if (data.users) {
                    setUsers(data.users);
                }
            }

            // Suppliers - ADD THIS INSIDE THE TRY BLOCK
            const supplierRes = await fetch(`${API_BASE_URL}/suppliers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (supplierRes.ok) {
                const data = await supplierRes.json();
                setSuppliersData(data);
                setSuppliers(data.map(s => s.supplier_name));
            } else if (supplierRes.status === 404) {
                console.warn("Suppliers endpoint not found");
                setSuppliers([]);
                setSuppliersData([]);
            }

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
                setItem(data);
                setForm(data);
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
        // Check if we're returning from supplier creation
        const returningFromSupplier = sessionStorage.getItem('returningFromSupplier') === 'true';
        const newSupplierData = sessionStorage.getItem('newSupplierData');

        if (returningFromSupplier && newSupplierData) {
            try {
                const supplier = JSON.parse(newSupplierData);
                // Update the supplier field with the new supplier
                handleChange("supplier", supplier.id);
                // Refresh the suppliers list
                refreshSuppliers();
                // Clear session storage
                sessionStorage.removeItem('returningFromSupplier');
                sessionStorage.removeItem('newSupplierData');
            } catch (error) {
                console.error("Error restoring supplier data:", error);
            }
        }
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            // Build a diff — only send fields that genuinely changed
            const normalize = (v) => (v === null || v === undefined || v === '') ? null : v;

            const changes = {};
            for (const key of Object.keys(form)) {
                if (normalize(item[key]) !== normalize(form[key])) {
                    changes[key] = form[key];
                }
            }

            // Always send barcodes if present (they're managed separately)
            if (form.barcodes !== undefined) {
                changes.barcodes = form.barcodes;
            }

            // Nothing actually changed
            if (Object.keys(changes).length === 0) {
                setIsDirty(false);
                setSaving(false);
                return;
            }

            const res = await fetch(`${API_BASE_URL}/items/${item_code}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(changes)
            });

            if (res.ok) {
                const updated = await res.json();
                setItem(updated);
                setForm(updated);
                setImagePreview(updated.image);
                setIsDirty(false);
                fetchActivities();
            } else {
                const err = await res.json();
                alert(err.detail || "Failed to update");
            }
        } catch (error) {
            console.error(error);
            alert("Error updating item");
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field, value) => {
        setForm(prev => ({ ...prev, [field]: value }));
        setIsDirty(true);
    };

    const handleCheckboxChange = (field) => {
        setForm(prev => ({ ...prev, [field]: !prev[field] }));
        setIsDirty(true);
    };

    const handleNumberChange = (field, value) => {
        if (value === "" || value === null || value === undefined) {
            setForm(prev => ({ ...prev, [field]: "" }));
        } else {
            const numValue = parseFloat(value);
            setForm(prev => ({ ...prev, [field]: isNaN(numValue) ? 0 : numValue }));
        }
        setIsDirty(true);
    };

    const fetchActivities = async () => {
        console.log("Fetching activities for:", item_code);
        try {
            const token = localStorage.getItem('access_token');
            // Use the correct endpoint - items/{item_code}/activities
            const res = await fetch(`${API_BASE_URL}/items/${item_code}/activities`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log("Activities response:", res.status);
            if (res.ok) {
                const data = await res.json();
                setActivities(data);
            } else {
                console.error('Failed to fetch activities:', res.status);
                setActivities([]);
            }
        } catch (error) {
            console.error("Error fetching activities:", error);
            setActivities([]);
        }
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
        } catch (e) {
            return '';
        }
    };

    const handleNumberBlur = (field) => {
        if (form[field] === "" || form[field] === null || form[field] === undefined) {
            setForm(prev => ({ ...prev, [field]: 0 }));
        }
    };


    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB');
            e.target.value = '';
            return;
        }

        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            alert('Please upload a valid image file (JPG, PNG, GIF, WEBP)');
            e.target.value = '';
            return;
        }

        // Show base64 preview immediately while uploading
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result); // instant local preview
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
                // Build absolute URL if the server returns a relative path
                const imageUrl = data.url.startsWith('http')
                    ? data.url
                    : `${API_BASE_URL.replace('/api', '')}${data.url}`;
                setImagePreview(imageUrl);
                handleChange("image", imageUrl);
            } else {
                const error = await res.json();
                // Revert preview on failure
                setImagePreview(item?.image || null);
                alert(error.detail || 'Failed to upload image');
            }
        } catch (error) {
            console.error('Image upload failed:', error);
            setImagePreview(item?.image || null);
            alert('Error uploading image');
        } finally {
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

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
        const found = warehousesData.find(w => w.warehouse_name === name);
        return found?.id || name;
    };

    const getWarehouseName = (id) => {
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

    const getCreatorName = () => {
        const ownerId = item?.owner || item?.created_by;
        if (!ownerId || ownerId === "System" || ownerId === "system") {
            // Try to get from token
            const userEmail = localStorage.getItem('user_email');
            if (userEmail) {
                // Format email to name
                const namePart = userEmail.split('@')[0];
                const nameParts = namePart.split(/[._-]/);
                return nameParts
                    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
                    .join(' ');
            }
            return "Administrator";
        }
        const foundUser = users.find(u => u.email === ownerId || u.id === ownerId);
        if (foundUser) {
            return foundUser.first_name && foundUser.last_name
                ? `${foundUser.first_name} ${foundUser.last_name}`
                : foundUser.email.split('@')[0];
        }
        return ownerId;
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

    const refreshItemGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setItemGroupsData(data);
                setItemGroups(data.map(g => g.name));
            }
        } catch (e) { console.error("Error refreshing item groups:", e); }
    };

    const refreshSuppliers = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/suppliers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSuppliersData(data);
                setSuppliers(data.map(s => s.supplier_name));
            }
        } catch (e) {
            console.error("Error refreshing suppliers:", e);
        }
    };

    const refreshUOMs = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/uom?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setUomsData(data);
                setUoms(data.map(u => u.uom_name));
            }
        } catch (e) { console.error("Error refreshing UOMs:", e); }
    };

    const refreshWarehouses = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehousesData(data);
                setWarehouses(data.map(w => w.warehouse_name));
            }
        } catch (e) { console.error("Error refreshing warehouses:", e); }
    };

    const refreshCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCompaniesData(data);
                setCompanies(data.map(c => c.company_name));
            }
        } catch (e) { console.error("Error refreshing companies:", e); }
    };

    const refreshPriceLists = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setPriceListsData(data);
                setPriceLists(data.map(pl => pl.price_list_name));
            }
        } catch (e) { console.error("Error refreshing price lists:", e); }
    };

    const handleAdvancedSearch = (field, optionsList) => {
        setActiveAdvSearch(field);
        setAdvSearchOptions(optionsList);
    };

    const handleItemDefaultChange = (index, field, value) => {
        const updated = [...(form.item_defaults || [])];
        updated[index] = { ...updated[index], [field]: value };
        setForm(prev => ({ ...prev, item_defaults: updated }));
    };

    const addItemDefaultRow = () => {
        setForm(prev => ({
            ...prev,
            item_defaults: [...(prev.item_defaults || []), { company_id: "", default_warehouse: "", default_price_list: "" }]
        }));
    };

    const removeItemDefaultRow = (index) => {
        const updated = [...(form.item_defaults || [])];
        updated.splice(index, 1);
        setForm(prev => ({ ...prev, item_defaults: updated }));
    };

    const saveModalState = () => {
        sessionStorage.setItem('itemDetailFormData', JSON.stringify(form));
        sessionStorage.setItem('navigatingFromItemDetail', 'true');
    };

    if (loading) return (
        <div className="loading-screen">
            <div className="spinner"></div>
        </div>
    );
    if (!item) return null;

    const creatorName = getCreatorName();

    return (
        <div className="item-detail-page">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        .item-detail-page {
          display: flex;
          height: 100vh;
          background: #f8f9fc;
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }

        /* ── Sidebar ── */
        .sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          flex-shrink: 0;
        }

        .sidebar-header {
          padding: 32px 24px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #f1f5f9;
        }

.item-image-container {
  width: 140px;
  height: 140px;
  border-radius: 16px;
  overflow: hidden;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
  position: relative;  /* ← This is KEY */
  cursor: pointer;
}

.item-image-container:hover .image-overlay {
  opacity: 1;
}

.image-overlay {
  position: absolute;  /* ← This is KEY */
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0,0,0,0.6);
  color: white;
  padding: 6px;
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  border-bottom-left-radius: 16px;
  border-bottom-right-radius: 16px;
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
          font-size: 18px;
          font-weight: 700;
          color: #1e293b;
          text-align: center;
        }

        .item-code-display {
          font-size: 12px;
          color: #64748b;
          text-align: center;
        }

        .sidebar-actions {
          padding: 16px 24px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .sidebar-action-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #f1f5f9;
          font-size: 13px;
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
          padding: 16px 24px;
          border-top: 1px solid #f1f5f9;
          font-size: 12px;
          color: #94a3b8;
          margin-top: auto;
        }

        .sidebar-footer-stats {
          display: flex;
          gap: 16px;
          margin-bottom: 8px;
        }

        .sidebar-footer-stats span {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .sidebar-footer-creator {
          font-size: 12px;
          color: #64748b;
          margin-top: 4px;
        }

        .sidebar-footer-creator strong {
          color: #1e293b;
        }

        .follow-btn {
          width: 100%;
          padding: 8px;
          margin-top: 12px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          color: #1e293b;
          cursor: pointer;
          transition: all 0.2s;
        }
        .follow-btn:hover { border-color: #099268; color: #099268; }

        /* ── Main Content ── */
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        /* ── Topbar ── */
        .topbar {
          height: 64px;
          background: white;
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
          font-size: 18px;
          font-weight: 700;
          color: #1e293b;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 3px 12px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 600;
        }

        .status-badge.active { background: #f0fdf4; color: #16a34a; }
        .status-badge.inactive { background: #fef2f2; color: #dc2626; }

        .dirty-badge {
          font-size: 11px;
          color: #d97706;
          background: #fffbeb;
          border: 1px solid #fef3c7;
          border-radius: 12px;
          padding: 2px 10px;
          font-weight: 600;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .topbar-btn.save-btn {
          padding: 8px 20px;
          background: #099268;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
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

        /* ── Tabs ── */
        .tabs-bar {
          background: white;
          border-bottom: 1px solid #e2e8f0;
          padding: 0 24px;
          display: flex;
          gap: 4px;
          overflow-x: auto;
          flex-shrink: 0;
        }

        .tab {
          padding: 14px 20px;
          border: none;
          background: none;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          color: #64748b;
          border-bottom: 2px solid transparent;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .tab:hover { color: #1e293b; }
        .tab.active {
          color: #099268;
          border-bottom-color: #099268;
        }

        /* ── Content Area ── */
        .scroll-area {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: #f8fafc;
        }

        .form-section {
          background: white;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .section-header {
          padding: 16px 24px;
          background: #fcfcfd;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .section-title-icon {
          color: #099268;
        }

        .section-body {
          padding: 24px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px 32px;
        }

        .item-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          position: relative;
        }

        .item-label {
          font-size: 11px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .item-label-required::after {
          content: ' *';
          color: #ef4444;
        }

        .item-input, .item-select {
          height: 40px;
          padding: 0 14px;
          border: 1.5px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          color: #1e293b;
          background: white;
          transition: all 0.2s;
          outline: none;
          width: 100%;
          box-sizing: border-box;
        }
        .item-input:focus, .item-select:focus {
          border-color: #099268;
          box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
        }

        .checkbox-wrapper {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 4px 0;
        }

        .checkbox-wrapper input[type="checkbox"] {
          width: 16px;
          height: 16px;
          accent-color: #099268;
          cursor: pointer;
        }

        .checkbox-wrapper label {
          font-size: 14px;
          color: #1e293b;
          cursor: pointer;
        }

        .hint-text {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 2px;
        }

        /* ── Dropdown styles ── */
        .dropdown-list {
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          max-height: 280px;
          overflow-y: auto;
          min-width: 200px;
        }
        .dropdown-item {
          padding: 10px 16px;
          cursor: pointer;
          font-size: 13px;
          border-bottom: 1px solid #f1f5f9;
        }
        .dropdown-item:hover {
          background: #f8fafc;
          color: #099268;
        }

        /* ── UOM Table styles ── */
        .uom-table-container {
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          overflow: hidden;
        }
        .uom-table {
          width: 100%;
          border-collapse: collapse;
        }
        .uom-table th {
          background: #f8fafc;
          padding: 10px 12px;
          text-align: left;
          font-size: 11px;
          font-weight: 600;
          color: #475569;
          text-transform: uppercase;
          border-bottom: 1px solid #e2e8f0;
        }
        .uom-table td {
          padding: 10px 12px;
          border-bottom: 1px solid #f1f5f9;
        }

        .loading-screen {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
        }
          /* ── Add Row button styling ── */
.add-row-btn {
  margin-top: 12px;
  padding: 8px 16px;
  background: white;
  border: 1.5px dashed #099268;
  border-radius: 8px;
  color: #099268;
  font-size: 13px;
  font-weight: 500;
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

        .spinner {
          width: 36px;
          height: 36px;
          border: 3px solid #f1f5f9;
          border-top-color: #099268;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 768px) {
          .sidebar { display: none; }
          .form-grid { grid-template-columns: 1fr; }
          .topbar, .tabs-bar, .scroll-area { padding-left: 16px; padding-right: 16px; }
        }
      `}</style>

            {/* ── Sidebar ── */}
            <div className="sidebar">
                <div className="sidebar-header">
                    <div className="item-image-container" onClick={() => fileInputRef.current?.click()}>
                        {imagePreview ? (
                            <img
                                src={imagePreview}
                                alt={form.item_name}
                                className="item-image"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    setImagePreview(null); // fall back to Package icon
                                }}
                            />
                        ) : (
                            <Package size={48} color="#94a3b8" />
                        )}
                        <div className="image-overlay">Change</div>
                    </div>

                    <div className="item-name-display">{form.item_name}</div>
                    <div className="item-code-display">Code: {form.item_code}</div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleImageUpload}
                    />
                </div>

                <div className="sidebar-actions">
                    <div className="sidebar-action-item">
                        <div className="sidebar-action-item-left">
                            <User size={16} /> Assigned To
                        </div>
                        <button
                            className="sidebar-action-add"
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowAddToDoModal(true);
                            }}
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                    <div className="sidebar-action-item">
                        <div className="sidebar-action-item-left">
                            <Paperclip size={16} /> Attachments
                        </div>
                        <button className="sidebar-action-add"><Plus size={16} /></button>
                    </div>
                    <div className="sidebar-action-item">
                        <div className="sidebar-action-item-left">
                            <Tag size={16} /> Tags
                        </div>
                        <button className="sidebar-action-add"><Plus size={16} /></button>
                    </div>
                    <div className="sidebar-action-item">
                        <div className="sidebar-action-item-left">
                            <Share2 size={16} /> Share
                        </div>
                        <button className="sidebar-action-add"><Plus size={16} /></button>
                    </div>
                </div>

                <div className="sidebar-footer">
                    <div className="sidebar-footer-stats">
                        <span><Heart size={14} /> 0</span>
                        <span><MessageCircle size={14} /> 0</span>
                        <span style={{ color: '#099268', fontWeight: 600 }}>FOLLOW</span>
                    </div>

                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '8px', lineHeight: '1.6' }}>
                        <div>
                            <span style={{ color: '#1e293b', fontWeight: 600 }}>{currentUserEmail || 'System'}</span>
                            {' '}last edited this · {timeAgo(item?.updated_at)}
                        </div>
                        <div style={{ marginTop: '4px' }}>
                            <span style={{ color: '#1e293b', fontWeight: 600 }}>{item?.created_by || 'System'}</span>
                            {' '}created this · {timeAgo(item?.created_at)}
                        </div>
                    </div>

                    <button className="follow-btn">FOLLOW</button>
                </div>
            </div>

            {/* ── Main Content ── */}
            <div className="main-content">
                {/* ── Topbar ── */}
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="topbar-back-btn" onClick={() => navigate(-1)}>
                            <ChevronLeft size={18} />
                        </button>
                        <span className="topbar-title">{form.item_name}</span>
                        <span className={`status-badge ${!form.disabled ? 'active' : 'inactive'}`}>
                            {!form.disabled ? 'Active' : 'Disabled'}
                        </span>
                        {isDirty && <span className="dirty-badge">Not Saved</span>}
                    </div>
                    <div className="topbar-right">
                        <button className="topbar-btn save-btn" onClick={handleSave} disabled={saving}>
                            <Save size={16} /> {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button className="topbar-icon-btn" onClick={() => navigate(-1)}>
                            <ChevronLeft size={16} />
                        </button>
                        <button className="topbar-icon-btn">
                            <MoreVertical size={16} />
                        </button>
                    </div>
                </div>

                {/* ── Tabs ── */}
                <div className="tabs-bar">
                    <button className={`tab ${activeTab === 'Basic' ? 'active' : ''}`} onClick={() => setActiveTab('Basic')}>Basic</button>
                    <button className={`tab ${activeTab === 'Dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('Dashboard')}>Dashboard</button>
                    <button className={`tab ${activeTab === 'Inventory' ? 'active' : ''}`} onClick={() => setActiveTab('Inventory')}>Inventory</button>
                    <button className={`tab ${activeTab === 'Purchase' ? 'active' : ''}`} onClick={() => setActiveTab('Purchase')}>Purchase</button>
                    <button className={`tab ${activeTab === 'Accounting' ? 'active' : ''}`} onClick={() => setActiveTab('Accounting')}>Accounting</button>
                    <button className={`tab ${activeTab === 'UOM & Barcodes' ? 'active' : ''}`} onClick={() => setActiveTab('UOM & Barcodes')}>UOM & Barcodes</button>
                    <button className={`tab ${activeTab === 'Activity' ? 'active' : ''}`} onClick={() => setActiveTab('Activity')}>Activity</button>
                </div>

                {/* ── Content ── */}
                <div className="scroll-area">
                    {activeTab === 'Basic' && (
                        <div className="form-section">
                            <div className="section-header">
                                <div className="section-title">
                                    <Package size={16} className="section-title-icon" /> Basic Information
                                </div>
                            </div>
                            <div className="section-body">
                                <div className="form-grid">
                                    {/* Left Column */}
                                    <div>
                                        <div className="item-field">
                                            <label className="item-label">Item Name</label>
                                            <input
                                                className="item-input"
                                                type="text"
                                                value={form.item_name || ''}
                                                onChange={(e) => handleChange('item_name', e.target.value)}
                                            />
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <SearchableSelect
                                                options={itemGroups}
                                                value={getGroupName(form.item_group_id)}
                                                onChange={(val) => handleChange("item_group_id", getGroupId(val))}
                                                placeholder="Select item group..."
                                                entityName="Item Group"
                                                onCreateNew={() => {
                                                    saveModalState();
                                                    setShowCreateItemGroupModal(true);
                                                }}
                                                onAdvancedSearch={() => handleAdvancedSearch('item_group', itemGroups)}
                                                canNavigate={true}
                                                onNavigateToDetail={() => {
                                                    if (form.item_group_id) {
                                                        saveModalState();
                                                        navigate(`/items/groups/${form.item_group_id}`);
                                                    }
                                                }}
                                                label="Item Group"
                                                required={true}
                                            />
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <label className="item-label">Tax Code</label>
                                            <input
                                                className="item-input"
                                                type="text"
                                                value={form.tax_code || ''}
                                                onChange={(e) => handleChange('tax_code', e.target.value)}
                                            />
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <div className="checkbox-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={form.is_zero_rated || false}
                                                    onChange={() => handleCheckboxChange('is_zero_rated')}
                                                />
                                                <label>Is Zero Rated</label>
                                            </div>
                                        </div>

                                        <div className="item-field" style={{ marginTop: '8px' }}>
                                            <div className="checkbox-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={form.is_exempt || false}
                                                    onChange={() => handleCheckboxChange('is_exempt')}
                                                />
                                                <label>Is Exempt</label>
                                            </div>
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <SearchableSelect
                                                options={uoms}
                                                value={getUomName(form.stock_uom_id)}
                                                onChange={(val) => handleChange("stock_uom_id", getUomId(val))}
                                                placeholder="Select unit of measure..."
                                                entityName="UOM"
                                                onCreateNew={() => {
                                                    saveModalState();
                                                    setPendingUomField('stock_uom');
                                                    setShowCreateUomModal(true);
                                                }}
                                                onAdvancedSearch={() => {
                                                    setPendingUomField('stock_uom');
                                                    handleAdvancedSearch('uom', uoms);
                                                }}
                                                canNavigate={true}
                                                onNavigateToDetail={() => {
                                                    if (form.stock_uom_id) {
                                                        saveModalState();
                                                        navigate(`/uom/${form.stock_uom_id}`);
                                                    }
                                                }}
                                                label="Default Unit of Measure"
                                                required={true}
                                            />
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <label className="item-label">Opening Stock</label>
                                            <input
                                                className="item-input"
                                                type="number"
                                                value={form.opening_stock || ''}
                                                onChange={(e) => handleNumberChange('opening_stock', e.target.value)}
                                                onBlur={() => handleNumberBlur('opening_stock')}
                                            />
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <label className="item-label">Standard Selling Rate</label>
                                            <input
                                                className="item-input"
                                                type="number"
                                                value={form.standard_rate || ''}
                                                onChange={(e) => handleNumberChange('standard_rate', e.target.value)}
                                                onBlur={() => handleNumberBlur('standard_rate')}
                                            />
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <label className="item-label">Brand</label>
                                            <input
                                                className="item-input"
                                                type="text"
                                                value={form.brand || ''}
                                                onChange={(e) => handleChange('brand', e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* Right Column */}
                                    <div>
                                        <div className="item-field">
                                            <div className="checkbox-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={form.disabled || false}
                                                    onChange={() => handleCheckboxChange('disabled')}
                                                />
                                                <label>Disabled</label>
                                            </div>
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <div className="checkbox-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={form.allow_alternative_item || false}
                                                    onChange={() => handleCheckboxChange('allow_alternative_item')}
                                                />
                                                <label>Allow Alternative Item</label>
                                            </div>
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <div className="checkbox-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={form.is_stock_item || false}
                                                    onChange={() => handleCheckboxChange('is_stock_item')}
                                                />
                                                <label>Maintain Stock</label>
                                            </div>
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <div className="checkbox-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={form.has_variants || false}
                                                    onChange={() => handleCheckboxChange('has_variants')}
                                                />
                                                <label>Has Variants</label>
                                            </div>
                                            <div className="hint-text">
                                                If this item has variants, it cannot be selected in sales orders
                                            </div>
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <label className="item-label">Valuation Rate</label>
                                            <input
                                                className="item-input"
                                                type="number"
                                                value={form.valuation_rate || ''}
                                                onChange={(e) => handleNumberChange('valuation_rate', e.target.value)}
                                                onBlur={() => handleNumberBlur('valuation_rate')}
                                            />
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <div className="checkbox-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={form.is_fixed_asset || false}
                                                    onChange={() => handleCheckboxChange('is_fixed_asset')}
                                                />
                                                <label>Is Fixed Asset</label>
                                            </div>
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <label className="item-label">Over Delivery/Receipt Allowance (%)</label>
                                            <input
                                                className="item-input"
                                                type="number"
                                                value={form.over_delivery_receipt_allowance || ''}
                                                onChange={(e) => handleNumberChange('over_delivery_receipt_allowance', e.target.value)}
                                                onBlur={() => handleNumberBlur('over_delivery_receipt_allowance')}
                                            />
                                        </div>

                                        <div className="item-field" style={{ marginTop: '16px' }}>
                                            <label className="item-label">Over Billing Allowance (%)</label>
                                            <input
                                                className="item-input"
                                                type="number"
                                                value={form.over_billing_allowance || ''}
                                                onChange={(e) => handleNumberChange('over_billing_allowance', e.target.value)}
                                                onBlur={() => handleNumberBlur('over_billing_allowance')}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Inventory' && (
                        <div className="form-section">
                            <div className="section-header">
                                <div className="section-title">
                                    <Box size={16} className="section-title-icon" /> Inventory Settings
                                </div>
                            </div>
                            <div className="section-body">
                                <div className="form-grid">
                                    <div className="item-field">
                                        <div className="checkbox-wrapper">
                                            <input
                                                type="checkbox"
                                                checked={form.has_batch_no || false}
                                                onChange={() => handleCheckboxChange('has_batch_no')}
                                            />
                                            <label>Has Batch Number</label>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <div className="checkbox-wrapper">
                                            <input
                                                type="checkbox"
                                                checked={form.has_serial_no || false}
                                                onChange={() => handleCheckboxChange('has_serial_no')}
                                            />
                                            <label>Has Serial Number</label>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <div className="checkbox-wrapper">
                                            <input
                                                type="checkbox"
                                                checked={form.has_expiry_date || false}
                                                onChange={() => handleCheckboxChange('has_expiry_date')}
                                            />
                                            <label>Has Expiry Date</label>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Shelf Life (Days)</label>
                                        <input
                                            className="item-input"
                                            type="number"
                                            value={form.shelf_life_in_days || ''}
                                            onChange={(e) => handleNumberChange('shelf_life_in_days', e.target.value)}
                                            onBlur={() => handleNumberBlur('shelf_life_in_days')}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">End of Life</label>
                                        <input
                                            type="date"
                                            className="item-input"
                                            value={form.end_of_life || ''}
                                            onChange={(e) => handleChange('end_of_life', e.target.value)}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Default Material Request Type</label>
                                        <select
                                            className="item-select"
                                            value={form.default_material_request_type || 'Purchase'}
                                            onChange={(e) => handleChange('default_material_request_type', e.target.value)}
                                        >
                                            <option value="Purchase">Purchase</option>
                                            <option value="Material Transfer">Material Transfer</option>
                                            <option value="Material Issue">Material Issue</option>
                                            <option value="Manufacture">Manufacture</option>
                                            <option value="Customer Provided">Customer Provided</option>
                                        </select>
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Valuation Method</label>
                                        <select
                                            className="item-select"
                                            value={form.valuation_method || 'FIFO'}
                                            onChange={(e) => handleChange('valuation_method', e.target.value)}
                                        >
                                            <option value="FIFO">FIFO</option>
                                            <option value="Moving Average">Moving Average</option>
                                            <option value="LIFO">LIFO</option>
                                        </select>
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Warranty Period (Days)</label>
                                        <input
                                            className="item-input"
                                            type="number"
                                            value={form.warranty_period || ''}
                                            onChange={(e) => handleNumberChange('warranty_period', e.target.value)}
                                            onBlur={() => handleNumberBlur('warranty_period')}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Weight per Unit</label>
                                        <input
                                            className="item-input"
                                            type="number"
                                            value={form.weight_per_unit || ''}
                                            onChange={(e) => handleNumberChange('weight_per_unit', e.target.value)}
                                            onBlur={() => handleNumberBlur('weight_per_unit')}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <SearchableSelect
                                            options={uoms}
                                            value={getUomName(form.weight_uom_id)}
                                            onChange={(val) => handleChange("weight_uom_id", getUomId(val))}
                                            placeholder="Select weight UOM..."
                                            entityName="UOM"
                                            onCreateNew={() => {
                                                saveModalState();
                                                setPendingUomField('weight_uom');
                                                setShowCreateUomModal(true);
                                            }}
                                            onAdvancedSearch={() => handleAdvancedSearch('uom', uoms)}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (form.weight_uom_id) {
                                                    saveModalState();
                                                    navigate(`/uom/${form.weight_uom_id}`);
                                                }
                                            }}
                                            label="Weight UOM"
                                        />
                                    </div>
                                    <div className="item-field">
                                        <div className="checkbox-wrapper">
                                            <input
                                                type="checkbox"
                                                checked={form.allow_negative_stock || false}
                                                onChange={() => handleCheckboxChange('allow_negative_stock')}
                                            />
                                            <label>Allow Negative Stock</label>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <SearchableSelect
                                            options={warehouses}
                                            value={getWarehouseName(form.default_warehouse)}
                                            onChange={(val) => handleChange("default_warehouse", getWarehouseId(val))}
                                            placeholder="Select default warehouse..."
                                            entityName="Warehouse"
                                            onCreateNew={() => {
                                                saveModalState();
                                                setPendingWarehouseField('default_warehouse');
                                                setShowCreateWarehouseModal(true);
                                            }}
                                            onAdvancedSearch={() => handleAdvancedSearch('warehouse', warehouses)}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (form.default_warehouse) {
                                                    saveModalState();
                                                    navigate(`/warehouses/${form.default_warehouse}`);
                                                }
                                            }}
                                            label="Default Warehouse"
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Reorder Level</label>
                                        <input
                                            className="item-input"
                                            type="number"
                                            value={form.reorder_level || ''}
                                            onChange={(e) => handleNumberChange('reorder_level', e.target.value)}
                                            onBlur={() => handleNumberBlur('reorder_level')}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Dashboard' && (
                        <div className="form-section">
                            <div className="section-header">
                                <div className="section-title">
                                    Activity
                                </div>
                            </div>
                            <div className="section-body">
                                <ActivityHeatmap activities={activities || []} />

                                {/* Additional dashboard stats */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                    gap: '20px',
                                    marginTop: '24px'
                                }}>
                                    <div style={{
                                        background: 'white',
                                        padding: '20px',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ fontSize: '24px', fontWeight: 700, color: '#099268' }}>
                                            {(activities || []).length}
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#64748b' }}>Total Activities</div>
                                    </div>
                                    <div style={{
                                        background: 'white',
                                        padding: '20px',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ fontSize: '24px', fontWeight: 700, color: '#099268' }}>
                                            {new Set((activities || []).map(a => a.user_email)).size}
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#64748b' }}>Active Users</div>
                                    </div>
                                    <div style={{
                                        background: 'white',
                                        padding: '20px',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ fontSize: '24px', fontWeight: 700, color: '#099268' }}>
                                            {(activities || []).filter(a => {
                                                const today = new Date().toISOString().split('T')[0];
                                                const activityDate = new Date(a.created_at).toISOString().split('T')[0];
                                                return activityDate === today;
                                            }).length}
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#64748b' }}>Today's Activities</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Purchase' && (
                        <div className="form-section">
                            <div className="section-header">
                                <div className="section-title">
                                    <Truck size={16} className="section-title-icon" /> Purchase Information
                                </div>
                            </div>
                            <div className="section-body">
                                <div className="form-grid">
                                    <div className="item-field">
                                        <SearchableSelect
                                            options={uoms}
                                            value={getUomName(form.purchase_uom_id) || ""}
                                            onChange={(val) => handleChange("purchase_uom_id", getUomId(val))}
                                            placeholder="Select purchase UOM..."
                                            entityName="UOM"
                                            onCreateNew={() => {
                                                saveModalState();
                                                setPendingUomField('purchase_uom');
                                                setShowCreateUomModal(true);
                                            }}
                                            onAdvancedSearch={() => {
                                                setPendingUomField('purchase_uom');
                                                handleAdvancedSearch('uom', uoms);
                                            }}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (form.purchase_uom_id) {
                                                    saveModalState();
                                                    navigate(`/uom/${form.purchase_uom_id}`);
                                                }
                                            }}
                                            label="Default Purchase Unit of Measure"
                                        />
                                    </div>

                                    {/* Add Supplier field here */}
                                    <div className="item-field">
                                        <SearchableSelect
                                            options={suppliers}
                                            value={getSupplierName(form.supplier)}
                                            onChange={(val) => handleChange("supplier", getSupplierId(val))}
                                            placeholder="Select supplier..."
                                            entityName="Supplier"
                                            onCreateNew={() => {
                                                saveModalState();
                                                // Navigate to supplier creation page
                                                navigate('/create-supplier?returnTo=item');
                                            }}
                                            onAdvancedSearch={() => handleAdvancedSearch('supplier', suppliers)}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (form.supplier) {
                                                    saveModalState();
                                                    navigate(`/supplier/${form.supplier}`);
                                                }
                                            }}
                                            label="Preferred Supplier"
                                        />
                                    </div>

                                    <div className="item-field">
                                        <label className="item-label">Minimum Order Qty</label>
                                        <input
                                            className="item-input"
                                            type="number"
                                            value={form.min_order_qty || ''}
                                            onChange={(e) => handleNumberChange('min_order_qty', e.target.value)}
                                            onBlur={() => handleNumberBlur('min_order_qty')}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Safety Stock</label>
                                        <input
                                            className="item-input"
                                            type="number"
                                            value={form.safety_stock || ''}
                                            onChange={(e) => handleNumberChange('safety_stock', e.target.value)}
                                            onBlur={() => handleNumberBlur('safety_stock')}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Lead Time (Days)</label>
                                        <input
                                            className="item-input"
                                            type="number"
                                            value={form.lead_time_days || ''}
                                            onChange={(e) => handleNumberChange('lead_time_days', e.target.value)}
                                            onBlur={() => handleNumberBlur('lead_time_days')}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <div className="checkbox-wrapper">
                                            <input
                                                type="checkbox"
                                                checked={form.is_purchase_item !== false}
                                                onChange={() => handleCheckboxChange('is_purchase_item')}
                                            />
                                            <label>Allow Purchase</label>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <div className="checkbox-wrapper">
                                            <input
                                                type="checkbox"
                                                checked={form.is_customer_provided_item || false}
                                                onChange={() => handleCheckboxChange('is_customer_provided_item')}
                                            />
                                            <label>Is Customer Provided Item</label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Accounting' && (
                        <div className="form-section">
                            <div className="section-header">
                                <div className="section-title">
                                    <DollarSign size={16} className="section-title-icon" /> Accounting Settings
                                </div>
                            </div>
                            <div className="section-body">
                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: '#1c1b2e',
                                        marginBottom: '16px',
                                        paddingBottom: '8px',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>
                                        Deferred Accounting
                                    </div>
                                    <div className="form-grid">
                                        <div className="item-field">
                                            <div className="checkbox-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={form.enable_deferred_expense || false}
                                                    onChange={() => handleCheckboxChange('enable_deferred_expense')}
                                                />
                                                <label>Enable Deferred Expense</label>
                                            </div>
                                        </div>
                                        <div className="item-field">
                                            <div className="checkbox-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={form.enable_deferred_revenue || false}
                                                    onChange={() => handleCheckboxChange('enable_deferred_revenue')}
                                                />
                                                <label>Enable Deferred Revenue</label>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Item Defaults Sub-section */}
                                <div>
                                    <div style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: '#1c1b2e',
                                        marginBottom: '16px',
                                        paddingBottom: '8px',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>
                                        Item Defaults
                                    </div>
                                    <div style={{ overflow: 'visible' }}>
                                        <div className="uom-table-container" style={{ overflow: 'visible' }}>
                                            <div style={{ overflowX: 'auto', overflowY: 'visible' }}>
                                                <table className="uom-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: '35%' }}>Company <span style={{ color: '#ef4444' }}>*</span></th>
                                                            <th style={{ width: '30%' }}>Default Warehouse</th>
                                                            <th style={{ width: '30%' }}>Default Price List</th>
                                                            <th style={{ width: '5%' }}></th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {(form.item_defaults || []).length > 0 ? (
                                                            (form.item_defaults || []).map((defaultItem, index) => (
                                                                <tr key={index}>
                                                                    <td>
                                                                        <div style={{ position: 'relative', width: '100%' }}>
                                                                            <SearchableSelect
                                                                                options={companies}
                                                                                value={getCompanyName(defaultItem.company_id)}
                                                                                onChange={(val) => handleItemDefaultChange(index, "company_id", getCompanyId(val))}
                                                                                placeholder="Select company..."
                                                                                entityName="Company"
                                                                                onCreateNew={() => {
                                                                                    saveModalState();
                                                                                    setEditingCompanyIndex(index);
                                                                                    setShowCreateCompanyModal(true);
                                                                                }}
                                                                                onAdvancedSearch={() => {
                                                                                    setEditingCompanyIndex(index);
                                                                                    handleAdvancedSearch('company', companies);
                                                                                }}
                                                                                canNavigate={true}
                                                                                onNavigateToDetail={() => {
                                                                                    if (defaultItem.company_id) {
                                                                                        saveModalState();
                                                                                        navigate(`/company/${defaultItem.company_id}`);
                                                                                    }
                                                                                }}
                                                                                label=""
                                                                                required={true}
                                                                            />
                                                                        </div>
                                                                    </td>
                                                                    <td>
                                                                        <div style={{ position: 'relative', width: '100%' }}>
                                                                            <SearchableSelect
                                                                                options={warehouses}
                                                                                value={getWarehouseName(defaultItem.default_warehouse)}
                                                                                onChange={(val) => handleItemDefaultChange(index, "default_warehouse", getWarehouseId(val))}
                                                                                placeholder="Select default warehouse..."
                                                                                entityName="Warehouse"
                                                                                onCreateNew={() => {
                                                                                    saveModalState();
                                                                                    setPendingWarehouseField(`item_default_${index}`);
                                                                                    setShowCreateWarehouseModal(true);
                                                                                }}
                                                                                onAdvancedSearch={() => {
                                                                                    setPendingWarehouseField(`item_default_${index}`);
                                                                                    handleAdvancedSearch('warehouse', warehouses);
                                                                                }}
                                                                                canNavigate={true}
                                                                                onNavigateToDetail={() => {
                                                                                    if (defaultItem.default_warehouse) {
                                                                                        saveModalState();
                                                                                        navigate(`/warehouses/${defaultItem.default_warehouse}`);
                                                                                    }
                                                                                }}
                                                                                label=""
                                                                            />
                                                                        </div>
                                                                    </td>
                                                                    <td>
                                                                        <div style={{ position: 'relative', width: '100%' }}>
                                                                            <SearchableSelect
                                                                                options={priceLists}
                                                                                value={defaultItem.default_price_list}
                                                                                onChange={(val) => handleItemDefaultChange(index, "default_price_list", val)}
                                                                                placeholder="Select price list..."
                                                                                entityName="Price List"
                                                                                onCreateNew={() => {
                                                                                    saveModalState();
                                                                                    setEditingPriceListIndex(index);
                                                                                    setShowCreatePriceListModal(true);
                                                                                }}
                                                                                onAdvancedSearch={() => {
                                                                                    setEditingPriceListIndex(index);
                                                                                    handleAdvancedSearch('price_list', priceLists);
                                                                                }}
                                                                                canNavigate={true}
                                                                                onNavigateToDetail={() => {
                                                                                    if (defaultItem.default_price_list) {
                                                                                        const found = priceListsData.find(pl => pl.price_list_name === defaultItem.default_price_list);
                                                                                        if (found?.id) {
                                                                                            saveModalState();
                                                                                            navigate(`/price-lists/${found.id}`);
                                                                                        }
                                                                                    }
                                                                                }}
                                                                                label=""
                                                                            />
                                                                        </div>
                                                                    </td>
                                                                    <td>
                                                                        <button type="button" className="delete-row-btn" onClick={() => removeItemDefaultRow(index)}>
                                                                            <Trash2 size={14} />
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            ))
                                                        ) : (
                                                            <tr>
                                                                <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                                                                    No item defaults defined. Click "Add Row" to add one.
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                        <button type="button" className="add-row-btn" onClick={addItemDefaultRow}>
                                            <Plus size={14} /> Add Row
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'UOM & Barcodes' && (
                        <div className="form-section">
                            <div className="section-header">
                                <div className="section-title">
                                    <Scale size={16} className="section-title-icon" /> UOM & Barcodes
                                </div>
                            </div>
                            <div className="section-body">
                                <div style={{ marginBottom: '24px' }}>
                                    <div className="item-label" style={{ marginBottom: '12px' }}>UOM Conversions</div>
                                    {(form.uom_conversions || []).length > 0 ? (
                                        <div className="uom-table-container">
                                            <table className="uom-table">
                                                <thead>
                                                    <tr>
                                                        <th>UOM</th>
                                                        <th>Conversion Factor</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(form.uom_conversions || []).map((uom, idx) => (
                                                        <tr key={idx}>
                                                            <td>{getUomName(uom.uom_id)}</td>
                                                            <td>{uom.conversion_factor || 1}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div style={{ color: '#94a3b8', fontSize: '13px', padding: '12px 0' }}>
                                            No UOM conversions defined
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <div className="item-label" style={{ marginBottom: '12px' }}>Barcodes</div>
                                    {(form.barcodes || []).length > 0 ? (
                                        <div className="uom-table-container">
                                            <table className="uom-table">
                                                <thead>
                                                    <tr>
                                                        <th>Barcode</th>
                                                        <th>Type</th>
                                                        <th>UOM</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(form.barcodes || []).map((barcode, idx) => (
                                                        <tr key={idx}>
                                                            <td>{barcode.barcode}</td>
                                                            <td>{barcode.barcode_type || '—'}</td>
                                                            <td>{getUomName(barcode.uom_id) || '—'}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div style={{ color: '#94a3b8', fontSize: '13px', padding: '12px 0' }}>
                                            No barcodes defined
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Activity' && (
                        <div className="form-section">
                            <div className="section-header">
                                <div className="section-title">
                                    Activity
                                </div>
                            </div>
                            <div className="section-body">
                                {/* Comments Section */}
                                <div style={{ marginBottom: '32px' }}>
                                    <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', color: '#1e293b' }}>Comments</h4>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <div style={{
                                            width: '36px',
                                            height: '36px',
                                            borderRadius: '50%',
                                            background: '#e0f2fe',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '12px',
                                            fontWeight: 700,
                                            color: '#0284c7',
                                            flexShrink: 0
                                        }}>
                                            MN
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Type a reply / comment"
                                            style={{
                                                flex: 1,
                                                padding: '10px 14px',
                                                border: '1.5px solid #e2e8f0',
                                                borderRadius: '10px',
                                                fontSize: '14px',
                                                outline: 'none',
                                                transition: 'all 0.2s'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#099268'}
                                            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                        />
                                    </div>
                                </div>

                                {/* Activity Feed */}
                                <div>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '16px'
                                    }}>
                                        <h4 style={{ fontSize: '14px', fontWeight: 600, margin: 0, color: '#1e293b' }}>Activity</h4>
                                        <button style={{
                                            padding: '6px 16px',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '6px',
                                            background: 'white',
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}>
                                            + New Email
                                        </button>
                                    </div>
                                    <ActivityFeed activities={activities || []} currentUserEmail={currentUserEmail} />
                                </div>
                            </div>
                        </div>
                    )}
                </div>


            </div>

            {/* Create Item Group Modal */}
            {showCreateItemGroupModal && (
                <div className="sub-modal-overlay" onClick={() => setShowCreateItemGroupModal(false)}>
                    <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
                        <ItemGroupCreate
                            isOpen={showCreateItemGroupModal}
                            onClose={() => setShowCreateItemGroupModal(false)}
                            onSuccess={async (newGroup) => {
                                await refreshItemGroups();
                                if (newGroup?.name) {
                                    handleChange("item_group_id", getGroupId(newGroup.name));
                                }
                                setShowCreateItemGroupModal(false);
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Create UOM Modal */}
            {showCreateUomModal && (
                <div className="sub-modal-overlay" onClick={() => setShowCreateUomModal(false)}>
                    <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
                        <UOMModal
                            isOpen={showCreateUomModal}
                            onClose={() => {
                                setShowCreateUomModal(false);
                                setPendingUomField(null);
                            }}
                            onSuccess={async (newUom) => {
                                await refreshUOMs();
                                if (newUom?.uom_name && pendingUomField) {
                                    const newUomId = getUomId(newUom.uom_name);
                                    if (pendingUomField === 'stock_uom') {
                                        handleChange("stock_uom_id", newUomId);
                                    } else if (pendingUomField === 'weight_uom') {
                                        handleChange("weight_uom_id", newUomId);
                                    } else if (pendingUomField === 'purchase_uom') {
                                        handleChange("purchase_uom_id", newUomId);
                                    }
                                    setPendingUomField(null);
                                }
                                setShowCreateUomModal(false);
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Create Warehouse Modal */}
            {showCreateWarehouseModal && (
                <div className="sub-modal-overlay" onClick={() => setShowCreateWarehouseModal(false)}>
                    <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
                        <WarehouseModal
                            isOpen={showCreateWarehouseModal}
                            onClose={() => {
                                setShowCreateWarehouseModal(false);
                                setPendingWarehouseField(null);
                            }}
                            onSuccess={async (newWarehouse) => {
                                await refreshWarehouses();
                                if (newWarehouse?.warehouse_name && pendingWarehouseField) {
                                    const newWarehouseId = getWarehouseId(newWarehouse.warehouse_name);
                                    if (pendingWarehouseField === 'default_warehouse') {
                                        handleChange("default_warehouse", newWarehouseId);
                                    } else if (pendingWarehouseField?.startsWith('item_default_')) {
                                        const index = parseInt(pendingWarehouseField.split('_')[2]);
                                        if (!isNaN(index)) {
                                            handleItemDefaultChange(index, "default_warehouse", newWarehouseId);
                                        }
                                    }
                                    setPendingWarehouseField(null);
                                }
                                setShowCreateWarehouseModal(false);
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Create Company Modal */}
            {showCreateCompanyModal && (
                <div className="sub-modal-overlay" onClick={() => setShowCreateCompanyModal(false)}>
                    <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
                        <CompanyCreateModal
                            isOpen={showCreateCompanyModal}
                            onClose={() => setShowCreateCompanyModal(false)}
                            onSuccess={async (newCompany) => {
                                await refreshCompanies();
                                if (newCompany?.company_name && editingCompanyIndex !== null) {
                                    const found = companiesData.find(c => c.company_name === newCompany.company_name);
                                    if (found) {
                                        handleItemDefaultChange(editingCompanyIndex, "company_id", found.id);
                                        setEditingCompanyIndex(null);
                                    }
                                }
                                setShowCreateCompanyModal(false);
                            }}
                            isEditing={false}
                        />
                    </div>
                </div>
            )}

            {/* Create Price List Modal */}
            {showCreatePriceListModal && (
                <div className="sub-modal-overlay" onClick={() => setShowCreatePriceListModal(false)}>
                    <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
                        <PriceListModal
                            isOpen={showCreatePriceListModal}
                            onClose={() => setShowCreatePriceListModal(false)}
                            onSubmit={async (newPriceList) => {
                                await refreshPriceLists();
                                if (newPriceList?.price_list_name && editingPriceListIndex !== null) {
                                    handleItemDefaultChange(editingPriceListIndex, "default_price_list", newPriceList.price_list_name);
                                    setEditingPriceListIndex(null);
                                }
                                setShowCreatePriceListModal(false);
                            }}
                            initialData={null}
                            isEditing={false}
                        />
                    </div>
                </div>
            )}
            {/* Add To Do Modal */}
            {showAddToDoModal && (
                <AddToDoModal
                    onClose={() => setShowAddToDoModal(false)}
                    onSubmit={async (todoData) => {
                        try {
                            const token = localStorage.getItem('access_token');
                            const response = await fetch(`${API_BASE_URL}/items/${item_code}/todos`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({
                                    assigned_to: todoData.assignedTo,
                                    assigned_group: todoData.assignToGroup,
                                    due_date: todoData.completeBy,
                                    priority: todoData.priority,
                                    comment: todoData.comment,
                                    item_id: item_code
                                })
                            });

                            if (response.ok) {
                                setShowAddToDoModal(false);
                                alert('ToDo added successfully!');
                            } else {
                                const error = await response.json();
                                alert(error.detail || "Failed to create todo");
                            }
                        } catch (error) {
                            console.error("Error creating todo:", error);
                            alert("Network error. Please try again.");
                        }
                    }}
                    leadId={item_code} // Using item_code as the ID
                />
            )}

            {/* Advanced Search Modal */}
            {activeAdvSearch && (
                <div className="sub-modal-overlay" onClick={() => setActiveAdvSearch(null)}>
                    <div onClick={e => e.stopPropagation()} style={{
                        background: "white", borderRadius: 20, width: 600,
                        maxWidth: "90vw", maxHeight: "80vh", overflow: "hidden",
                        display: "flex", flexDirection: "column",
                        boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
                    }}>
                        <div style={{
                            display: "flex", justifyContent: "space-between", alignItems: "center",
                            padding: "20px 24px", borderBottom: "1px solid #e2e8f0"
                        }}>
                            <h4 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                                Advanced Search — {activeAdvSearch.replace(/_/g, " ")}
                            </h4>
                            <button onClick={() => setActiveAdvSearch(null)} style={{
                                background: "none", border: "none",
                                fontSize: 24, cursor: "pointer", color: "#64748b"
                            }}>×</button>
                        </div>
                        <div style={{ padding: 24, flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                            <div style={{ marginBottom: 16 }}>
                                <label style={{
                                    fontSize: 12, fontWeight: 600, color: "#475569",
                                    textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8
                                }}>
                                    Search Pattern (use % for wildcard)
                                </label>
                                <input
                                    autoFocus
                                    type="text"
                                    className="item-input"
                                    value=""
                                    onChange={(e) => { }}
                                    placeholder="Examples: Tech%, %Corp, %Solutions%"
                                />
                            </div>
                            <div style={{
                                flex: 1, overflowY: "auto", border: "1px solid #e2e8f0",
                                borderRadius: 12, marginBottom: 16, padding: "4px"
                            }}>
                                {(advSearchOptions || []).map((opt, idx) => (
                                    <div key={idx} onClick={() => {
                                        if (activeAdvSearch === 'item_group') {
                                            handleChange("item_group_id", getGroupId(opt));
                                        } else if (activeAdvSearch === 'uom') {
                                            if (pendingUomField === 'stock_uom') {
                                                handleChange("stock_uom_id", getUomId(opt));
                                            } else if (pendingUomField === 'weight_uom') {
                                                handleChange("weight_uom_id", getUomId(opt));
                                            } else if (pendingUomField === 'purchase_uom') {
                                                handleChange("purchase_uom_id", getUomId(opt));
                                            }
                                        } else if (activeAdvSearch === 'warehouse') {
                                            if (pendingWarehouseField === 'default_warehouse') {
                                                handleChange("default_warehouse", getWarehouseId(opt));
                                            } else if (pendingWarehouseField?.startsWith('item_default_')) {
                                                const index = parseInt(pendingWarehouseField.split('_')[2]);
                                                if (!isNaN(index)) {
                                                    handleItemDefaultChange(index, "default_warehouse", getWarehouseId(opt));
                                                }
                                            }
                                            setPendingWarehouseField(null);
                                        } else if (activeAdvSearch === 'company') {
                                            if (editingCompanyIndex !== null) {
                                                const found = companiesData.find(c => c.company_name === opt);
                                                if (found) {
                                                    handleItemDefaultChange(editingCompanyIndex, "company_id", found.id);
                                                }
                                                setEditingCompanyIndex(null);
                                            }
                                        } else if (activeAdvSearch === 'price_list') {
                                            if (editingPriceListIndex !== null) {
                                                handleItemDefaultChange(editingPriceListIndex, "default_price_list", opt);
                                                setEditingPriceListIndex(null);
                                            }
                                        } else if (activeAdvSearch === 'supplier') {
                                            // Add supplier case here
                                            handleChange("supplier", getSupplierId(opt));
                                        }
                                        setActiveAdvSearch(null);
                                    }}
                                        style={{
                                            padding: "12px 16px",
                                            cursor: "pointer",
                                            borderBottom: "1px solid #f1f5f9",
                                            fontSize: 14
                                        }}>
                                        {opt}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}