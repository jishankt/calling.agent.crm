import React, { useState, useEffect, useRef } from 'react';
import { 
    Folder, 
    FileText, 
    ChevronRight, 
    ChevronDown, 
    MoreVertical, 
    Plus, 
    Edit2, 
    Edit3, 
    Trash2 
} from 'lucide-react';

const AccountNode = ({ 
    node, 
    onAddChild, 
    onEdit, 
    onDelete, 
    onRename, 
    level = 0,
    searchTerm = "",
    expandAll = null
}) => {
    const isRoot = !node.parent_account;
    const hasChildren = Boolean(node.children && node.children.length > 0);
    
    // Check if this node or any child matches search term
    const matchesSearch = Boolean(
        searchTerm && 
        node.account_name && 
        node.account_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const hasMatchingDescendant = (n, term) => {
        if (!term || !n) return false;
        if (n.account_name && n.account_name.toLowerCase().includes(term.toLowerCase())) return true;
        if (n.children && n.children.length > 0) {
            return n.children.some(child => hasMatchingDescendant(child, term));
        }
        return false;
    };

    const hasChildMatch = Boolean(searchTerm && hasMatchingDescendant(node, searchTerm));

    const [isExpanded, setIsExpanded] = useState(level === 0 || hasChildMatch);
    const [isHovered, setIsHovered] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [isRenaming, setIsRenaming] = useState(false);
    const [newName, setNewName] = useState(node.account_name || "");
    const menuRef = useRef(null);

    // Sync with external expandAll trigger
    useEffect(() => {
        if (expandAll !== null) {
            setIsExpanded(expandAll);
        }
    }, [expandAll]);

    // Auto-expand if search term matches children
    useEffect(() => {
        if (searchTerm && hasChildMatch) {
            setIsExpanded(true);
        }
    }, [searchTerm, hasChildMatch]);

    // Close menu on click outside
    useEffect(() => {
        if (!menuOpen) return;
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [menuOpen]);

    const toggleExpand = (e) => {
        if (isRenaming) return;
        e.stopPropagation();
        setIsExpanded(!isExpanded);
    };

    const handleRenameSubmit = (e) => {
        if (e.key === 'Enter') {
            submitRename();
        } else if (e.key === 'Escape') {
            setIsRenaming(false);
            setNewName(node.account_name);
        }
    };
    
    const submitRename = () => {
        if (newName.trim() !== "" && newName !== node.account_name) {
            onRename(node, newName.trim());
        }
        setIsRenaming(false);
    };

    // Highlight search match
    const renderAccountName = () => {
        if (isRenaming) {
            return (
                <input 
                    type="text" 
                    value={newName} 
                    onChange={(e) => setNewName(e.target.value)} 
                    onKeyDown={handleRenameSubmit}
                    onBlur={submitRename}
                    autoFocus
                    className="coa-node-input"
                    onClick={(e) => e.stopPropagation()}
                />
            );
        }

        if (!searchTerm || !matchesSearch) {
            return node.account_name;
        }

        const term = searchTerm.toLowerCase();
        const name = node.account_name || "";
        const idx = name.toLowerCase().indexOf(term);
        if (idx === -1) return name;

        return (
            <span>
                {name.substring(0, idx)}
                <mark style={{ backgroundColor: 'rgba(217, 70, 239, 0.35)', color: 'inherit', padding: '1px 3px', borderRadius: '3px' }}>
                    {name.substring(idx, idx + term.length)}
                </mark>
                {name.substring(idx + term.length)}
            </span>
        );
    };

    return (
        <div className={`coa-node-wrapper ${level > 0 ? 'coa-node-level-nested' : ''}`}>
            <div 
                className={`coa-node-row ${isRoot ? 'active-root' : ''}`}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => { setIsHovered(false); if (!menuOpen) setMenuOpen(false); }}
                onClick={toggleExpand}
            >
                {/* Left side: Chevron, Icon, Account Name */}
                <div className="coa-node-left">
                    {/* Expand/Collapse Chevron */}
                    <div className="coa-node-chevron">
                        {hasChildren || node.is_group ? (
                            isExpanded ? (
                                <ChevronDown size={15} style={{ color: '#94a3b8' }} />
                            ) : (
                                <ChevronRight size={15} style={{ color: '#94a3b8' }} />
                            )
                        ) : null}
                    </div>

                    {/* Folder / File Icon */}
                    <div className="coa-node-icon">
                        {node.is_group ? (
                            <Folder 
                                size={17} 
                                color={isRoot ? '#38bdf8' : '#f59e0b'} 
                                fill={isRoot ? 'rgba(56, 189, 248, 0.2)' : 'rgba(245, 158, 11, 0.2)'}
                                strokeWidth={isRoot ? 2.2 : 2} 
                            />
                        ) : (
                            <FileText 
                                size={15} 
                                color="#94a3b8" 
                                strokeWidth={1.8} 
                            />
                        )}
                    </div>

                    {/* Account Title */}
                    <div className={`coa-node-title ${isRoot ? 'is-root' : node.is_group ? 'is-group' : 'is-ledger'} ${node.disabled ? 'is-disabled' : ''}`}>
                        {renderAccountName()}
                    </div>
                </div>

                {/* Right side: Currency, Group Badges, Actions */}
                <div className="coa-node-right" onClick={(e) => e.stopPropagation()}>
                    {/* Currency Badge */}
                    {!node.is_group && node.account_currency && !isRenaming && (
                        <span className="coa-currency-badge">
                            {node.account_currency}
                        </span>
                    )}

                    {/* Group vs Ledger indicator */}
                    {node.is_group && !isRoot && (
                        <span className="coa-type-badge">
                            Group
                        </span>
                    )}

                    {/* Three-dots Action Menu */}
                    {(isHovered || menuOpen) && (
                        <div style={{ position: 'relative' }} ref={menuRef}>
                            <button 
                                type="button"
                                className="coa-menu-btn"
                                onClick={(e) => { 
                                    e.stopPropagation(); 
                                    setMenuOpen(!menuOpen); 
                                }}
                                title="Actions"
                            >
                                <MoreVertical size={14} />
                            </button>

                            {menuOpen && (
                                <div className="coa-dropdown-menu" style={{ minWidth: '150px' }}>
                                    {node.is_group && (
                                        <div 
                                            className="coa-dropdown-item"
                                            onClick={() => { 
                                                setMenuOpen(false); 
                                                onAddChild(node); 
                                            }}
                                        >
                                            <Plus size={14} style={{ color: '#38bdf8' }} />
                                            <span>Add Child</span>
                                        </div>
                                    )}
                                    <div 
                                        className="coa-dropdown-item"
                                        onClick={() => { 
                                            setMenuOpen(false); 
                                            onEdit(node); 
                                        }}
                                    >
                                        <Edit2 size={13} style={{ color: '#94a3b8' }} />
                                        <span>{node.is_group ? 'Edit Group' : 'Edit Ledger'}</span>
                                    </div>
                                    {!isRoot && (
                                        <div 
                                            className="coa-dropdown-item"
                                            onClick={() => { 
                                                setMenuOpen(false); 
                                                setIsRenaming(true); 
                                            }}
                                        >
                                            <Edit3 size={13} style={{ color: '#94a3b8' }} />
                                            <span>Rename</span>
                                        </div>
                                    )}
                                    {!isRoot && (
                                        <div 
                                            className="coa-dropdown-item"
                                            style={{ color: '#ef4444' }}
                                            onClick={() => { 
                                                setMenuOpen(false); 
                                                onDelete(node); 
                                            }}
                                        >
                                            <Trash2 size={13} style={{ color: '#ef4444' }} />
                                            <span>Remove</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Nested Child Nodes */}
            {isExpanded && hasChildren && (
                <div>
                    {node.children.map(child => (
                        <AccountNode 
                            key={child.id} 
                            node={child} 
                            onAddChild={onAddChild}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onRename={onRename}
                            level={level + 1} 
                            searchTerm={searchTerm}
                            expandAll={expandAll}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default AccountNode;
