import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';
import AccountNode from './AccountNode';
import AccountModal from '../accounts/AccountModal';
import { Settings, Plus } from 'lucide-react';

const ChartOfAccountsTreeView = () => {
    const [companies, setCompanies] = useState([]);
    const [selectedCompany, setSelectedCompany] = useState('');
    const [treeData, setTreeData] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add', 'edit'
    const [selectedParent, setSelectedParent] = useState(null);
    const [selectedAccount, setSelectedAccount] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    useEffect(() => {
        fetchCompanies();
    }, []);

    useEffect(() => {
        if (selectedCompany) {
            fetchTreeData(selectedCompany);
        }
    }, [selectedCompany]);

    const fetchCompanies = async () => {
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/companies/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const comps = Array.isArray(data) ? data : data.data || [];
                setCompanies(comps);
                if (comps.length > 0) {
                    setSelectedCompany(comps[0].id);
                }
            }
        } catch (error) {
            console.error("Failed to fetch companies", error);
        }
    };

    const fetchTreeData = async (companyId) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/accounts/tree?company=${companyId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTreeData(data);
            }
        } catch (error) {
            console.error("Failed to fetch COA tree", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddChild = (parentAccount) => {
        setModalMode('add');
        setSelectedParent(parentAccount);
        setSelectedAccount(null);
        setIsModalOpen(true);
    };

    const handleEditAccount = (account) => {
        setModalMode('edit');
        setSelectedParent(null);
        setSelectedAccount(account);
        setIsModalOpen(true);
    };

    const handleDeleteAccount = async (account) => {
        if (!window.confirm(`Are you sure you want to delete the account "${account.account_name}"?`)) {
            return;
        }
        
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/accounts/${account.id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                fetchTreeData(selectedCompany);
            } else {
                const data = await res.json();
                alert(`Error: ${data.detail || 'Could not delete account'}`);
            }
        } catch (error) {
            console.error("Failed to delete account", error);
            alert("Network error occurred while deleting account.");
        }
    };

    const handleRenameAccount = async (node, newName) => {
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/accounts/${node.id}`, {
                method: 'PUT',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ account_name: newName })
            });
            if (res.ok) {
                fetchTreeData(selectedCompany);
            } else {
                const data = await res.json();
                alert(`Error: ${data.detail || 'Could not rename account'}`);
            }
        } catch (error) {
            console.error("Failed to rename account", error);
            alert("Network error occurred while renaming account.");
        }
    };

    const handleModalSuccess = () => {
        setIsModalOpen(false);
        fetchTreeData(selectedCompany);
    };

    const handleResetAccounts = async () => {
        if (!window.confirm("Are you sure you want to reset accounts? This will delete all current accounts and re-load the default country-based accounts.")) {
            return;
        }
        
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/accounts/reset?company=${selectedCompany}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                alert("Accounts reset successfully!");
                fetchTreeData(selectedCompany);
            } else {
                const data = await res.json();
                alert(`Error: ${data.detail || 'Could not reset accounts'}`);
            }
        } catch (error) {
            console.error("Failed to reset accounts", error);
            alert("Network error occurred while resetting accounts.");
        }
    };

    return (
        <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: '600', color: '#1e293b', margin: 0 }}>Chart of Accounts</h1>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <div style={{ position: 'relative' }} onMouseLeave={() => setIsDropdownOpen(false)}>
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            style={{ height: '36px', padding: '0 16px', background: '#fff', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                        >
                            <Settings size={16} /> Financial Statements
                        </button>
                        {isDropdownOpen && (
                            <div style={{
                                position: 'absolute', top: '100%', right: 0, marginTop: '8px', background: '#fff',
                                border: '1px solid #e2e8f0', borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                minWidth: '220px', zIndex: 50, padding: '8px 0'
                            }}>
                                {['Trial Balance', 'General Ledger', 'Balance Sheet', 'Profit and Loss Statement', 'Cash Flow', 'Accounts Payable', 'Accounts Receivable'].map(item => (
                                    <div key={item}
                                        style={{ padding: '10px 16px', fontSize: '14px', color: '#334155', cursor: 'pointer', transition: 'background 0.2s' }}
                                        onMouseEnter={(e) => e.target.style.background = '#f1f5f9'}
                                        onMouseLeave={(e) => e.target.style.background = 'transparent'}
                                    >
                                        {item}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <button 
                        onClick={handleResetAccounts} 
                        style={{ height: '36px', padding: '0 16px', background: '#fff', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }} 
                        title="Reset to country defaults"
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.borderColor = '#f87171'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#fca5a5'; }}
                    >
                        Reset Accounts
                    </button>
                    <button 
                        onClick={() => { setModalMode('add'); setSelectedParent(null); setSelectedAccount(null); setIsModalOpen(true); }} 
                        style={{ height: '36px', padding: '0 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#059669'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = '#10b981'; }}
                    >
                        <Plus size={16} /> New Account
                    </button>
                </div>
            </div>

            <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', padding: '20px' }}>

                <div style={{ marginBottom: '20px' }}>
                    <select
                        value={selectedCompany}
                        onChange={e => setSelectedCompany(e.target.value)}
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', minWidth: '250px' }}
                    >
                        {companies.map(c => (
                            <option key={c.id} value={c.id}>{c.company_name}</option>
                        ))}
                    </select>
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                    {loading ? (
                        <div style={{ padding: '20px', color: '#64748b' }}>Loading tree...</div>
                    ) : treeData.length > 0 ? (
                        <div className="coa-tree-container">
                            {treeData.map(node => (
                                <AccountNode
                                    key={node.id}
                                    node={node}
                                    onAddChild={handleAddChild}
                                    onEdit={handleEditAccount}
                                    onDelete={handleDeleteAccount}
                                    onRename={handleRenameAccount}
                                    level={0}
                                />
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '20px', color: '#64748b' }}>No accounts found for this company.</div>
                    )}
                </div>
            </div>

            {isModalOpen && (
                <AccountModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    isEditing={modalMode === 'edit'}
                    initialData={
                        modalMode === 'edit'
                            ? selectedAccount
                            : { parent_account: selectedParent?.id, company: selectedCompany }
                    }
                    onSuccess={handleModalSuccess}
                />
            )}
        </div>
    );
};

export default ChartOfAccountsTreeView;
