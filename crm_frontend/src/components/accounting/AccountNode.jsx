import React, { useState } from 'react';
import { Folder, FileText, ChevronRight, ChevronDown, MoreVertical } from 'lucide-react';

const AccountNode = ({ node, onAddChild, onEdit, onDelete, onRename, level }) => {
    const [isExpanded, setIsExpanded] = useState(level === 0);
    const [isHovered, setIsHovered] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    
    const [isRenaming, setIsRenaming] = useState(false);
    const [newName, setNewName] = useState(node.account_name || "");

    const hasChildren = node.children && node.children.length > 0;
    
    // Check if it's the root node by checking if it has no parent
    const isRoot = !node.parent_account;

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
            onRename(node, newName);
        }
        setIsRenaming(false);
    };

    return (
        <div style={{ marginLeft: level > 0 ? '24px' : '0px' }}>
            <div 
                style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: '8px 12px',
                    borderRadius: '6px',
                    backgroundColor: isHovered ? '#f8fafc' : 'transparent',
                    cursor: 'pointer',
                    position: 'relative'
                }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => { setIsHovered(false); setMenuOpen(false); }}
                onClick={toggleExpand}
            >
                {/* Expand/Collapse Icon */}
                <div style={{ width: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    {hasChildren ? (
                        isExpanded ? <ChevronDown size={16} color="#64748b" /> : <ChevronRight size={16} color="#64748b" />
                    ) : node.is_group ? (
                         isExpanded ? <ChevronDown size={16} color="#64748b" /> : <ChevronRight size={16} color="#64748b" />
                    ) : null}
                </div>

                {/* Folder/File Icon */}
                <div style={{ marginRight: '8px', display: 'flex', alignItems: 'center' }}>
                    {node.is_group ? (
                        <Folder size={18} color="#475569" strokeWidth={isRoot ? 2.5 : 2} />
                    ) : (
                        <FileText size={16} color="#94a3b8" />
                    )}
                </div>

                {/* Account Name */}
                <div style={{ 
                    fontSize: '14px', 
                    fontWeight: isRoot ? '600' : (node.is_group ? '500' : '400'),
                    color: node.disabled ? '#94a3b8' : '#334155',
                    textDecoration: node.disabled ? 'line-through' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }}>
                    {isRenaming ? (
                        <input 
                            type="text" 
                            value={newName} 
                            onChange={(e) => setNewName(e.target.value)} 
                            onKeyDown={handleRenameSubmit}
                            onBlur={submitRename}
                            autoFocus
                            style={{ padding: '2px 6px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '14px' }}
                            onClick={(e) => e.stopPropagation()}
                        />
                    ) : (
                        node.account_name
                    )}
                    {!node.is_group && node.account_currency && !isRenaming && (
                        <span style={{ fontSize: '11px', background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px', color: '#475569' }}>
                            {node.account_currency}
                        </span>
                    )}
                </div>

                {/* Hover Actions */}
                {(isHovered || menuOpen) && (
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', position: 'relative' }} onClick={e => e.stopPropagation()}>
                        <button 
                            onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
                            style={{ 
                                padding: '4px', 
                                background: menuOpen ? '#e2e8f0' : 'transparent', 
                                border: 'none', 
                                borderRadius: '4px',
                                color: '#475569',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <MoreVertical size={16} />
                        </button>

                        {menuOpen && (
                            <div 
                                style={{
                                    position: 'absolute',
                                    top: '100%',
                                    right: 0,
                                    marginTop: '4px',
                                    background: '#fff',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '6px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                    zIndex: 50,
                                    minWidth: '120px',
                                    padding: '4px 0'
                                }}
                                onMouseLeave={() => setMenuOpen(false)}
                            >
                                {node.is_group && (
                                    <div 
                                        onClick={() => { setMenuOpen(false); onAddChild(node); }}
                                        style={{ padding: '8px 16px', fontSize: '13px', cursor: 'pointer', color: '#334155' }}
                                        onMouseEnter={e => e.target.style.background = '#f1f5f9'}
                                        onMouseLeave={e => e.target.style.background = 'transparent'}
                                    >
                                        Add Child
                                    </div>
                                )}
                                <div 
                                    onClick={() => { setMenuOpen(false); onEdit(node); }}
                                    style={{ padding: '8px 16px', fontSize: '13px', cursor: 'pointer', color: '#334155' }}
                                    onMouseEnter={e => e.target.style.background = '#f1f5f9'}
                                    onMouseLeave={e => e.target.style.background = 'transparent'}
                                >
                                    {node.is_group ? 'Edit Group' : 'Edit Ledger'}
                                </div>
                                {!isRoot && (
                                    <div 
                                        onClick={() => { setMenuOpen(false); setIsRenaming(true); }}
                                        style={{ padding: '8px 16px', fontSize: '13px', cursor: 'pointer', color: '#334155' }}
                                        onMouseEnter={e => e.target.style.background = '#f1f5f9'}
                                        onMouseLeave={e => e.target.style.background = 'transparent'}
                                    >
                                        Rename
                                    </div>
                                )}
                                {!isRoot && (
                                    <div 
                                        onClick={() => { setMenuOpen(false); onDelete(node); }}
                                        style={{ padding: '8px 16px', fontSize: '13px', cursor: 'pointer', color: '#ef4444' }}
                                        onMouseEnter={e => e.target.style.background = '#fef2f2'}
                                        onMouseLeave={e => e.target.style.background = 'transparent'}
                                    >
                                        Remove
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Children */}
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
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default AccountNode;
