import React, { useState } from 'react';
import { Folder, FileText, ChevronRight, ChevronDown } from 'lucide-react';

const AccountNode = ({ node, onAddChild, onEdit, level }) => {
    const [isExpanded, setIsExpanded] = useState(level === 0);
    const [isHovered, setIsHovered] = useState(false);

    const hasChildren = node.children && node.children.length > 0;
    
    // Check if it's the root node by checking if it has no parent
    const isRoot = !node.parent_account;

    const toggleExpand = (e) => {
        e.stopPropagation();
        setIsExpanded(!isExpanded);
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
                onMouseLeave={() => setIsHovered(false)}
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
                    {node.account_name}
                    {!node.is_group && node.account_currency && (
                        <span style={{ fontSize: '11px', background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px', color: '#475569' }}>
                            {node.account_currency}
                        </span>
                    )}
                </div>

                {/* Hover Actions */}
                {isHovered && (
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }} onClick={e => e.stopPropagation()}>
                        {node.is_group && (
                            <button 
                                onClick={() => onAddChild(node)}
                                style={{ 
                                    padding: '4px 10px', 
                                    fontSize: '12px', 
                                    background: '#f1f5f9', 
                                    border: '1px solid #cbd5e1', 
                                    borderRadius: '4px',
                                    color: '#475569',
                                    cursor: 'pointer'
                                }}
                            >
                                Add Child
                            </button>
                        )}
                        <button 
                            onClick={() => onEdit(node)}
                            style={{ 
                                padding: '4px 10px', 
                                fontSize: '12px', 
                                background: '#f1f5f9', 
                                border: '1px solid #cbd5e1', 
                                borderRadius: '4px',
                                color: '#475569',
                                cursor: 'pointer'
                            }}
                        >
                            {node.is_group ? 'Edit Group' : 'Edit Ledger'}
                        </button>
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
                            level={level + 1} 
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default AccountNode;
