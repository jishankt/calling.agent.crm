import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Layers, CreditCard, Calendar, ShieldCheck, Loader2, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from "../../config";
import "./SupplierGroupDetailsPage.css";


function SupplierGroupDetailsPage({ groupId: propGroupId, onBack: propOnBack }) {
    const { id: routeGroupId } = useParams();
    const navigate = useNavigate();

    const groupId = propGroupId || routeGroupId;
    const onBack = propOnBack || (() => navigate('/supplier-group-list'));

    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const token = localStorage.getItem('access_token') || localStorage.getItem('token');
                const response = await fetch(`${API_BASE_URL}/supplier-groups/${groupId}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    if (response.status === 404) throw new Error("The requested supplier group details record could not be found.");
                    if (response.status === 403) throw new Error("Access Denied: Insufficient authorization scope.");
                    throw new Error("Failed to extract details database properties.");
                }

                const data = await response.json();
                setGroup(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (groupId) {
            fetchDetails();
        } else {
            setError("No Supplier Group ID was specified in the route parameters or component properties.");
            setLoading(false);
        }
    }, [groupId]);

    // Format utility for standard audit date markers
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', 
            month: 'long', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit'
        });
    };

    // ? Render View 1: Loading State
    if (loading) {
        return (
            <div className="supplier-details-viewport">
                <div className="supplier-details-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
                    <div style={{ textAlign: 'center', color: '#64748b' }}>
                        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-3" style={{ animation: 'spin 1s linear infinite' }} />
                        <p style={{ fontSize: '14px', fontWeight: '500' }}>Extracting group schema payload...</p>
                    </div>
                </div>
            </div>
        );
    }

    // ? Render View 2: Error State
    if (error) {
        return (
            <div className="supplier-details-viewport">
                <div className="supplier-details-container">
                    <button onClick={onBack} className="supplier-details-back-btn">
                        <ArrowLeft size={16} /> Back to Directory List
                    </button>
                    <div className="supplier-details-card" style={{ padding: '24px' }}>
                        <div style={{ padding: '16px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '8px', display: 'flex', alignItems: 'start', gap: '12px', color: '#991b1b' }}>
                            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                            <div>
                                <h3 style={{ fontWeight: '600', fontSize: '14px', margin: 0 }}>Record Resolution Failure</h3>
                                <p style={{ fontSize: '13px', color: '#b91c1c', margin: '4px 0 0 0' }}>{error}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ? Render View 3: Primary Data Panel
    return (
        <div className="supplier-details-viewport">
            <div className="supplier-details-container">
                
                {/* Back Button Action Link */}
                <button onClick={onBack} className="supplier-details-back-btn">
                    <ArrowLeft size={16} /> Back to Supplier Groups
                </button>

                {/* Primary Panel Wrapper */}
                <div className="supplier-details-card">
                    
                    {/* Masthead Profile Frame */}
                    <div className="supplier-details-header">
                        <div>
                            <span className="supplier-details-id">RECORD ID: #{group?.id}</span>
                            <h1 className="supplier-details-title">{group?.supplier_group_name}</h1>
                        </div>
                        <div>
                            {group?.is_group ? (
                                <span className="supplier-details-badge group">
                                    <Layers size={14} /> Tree Anchor Node
                                </span>
                            ) : (
                                <span className="supplier-details-badge leaf">
                                    Standard Leaf Node
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Data Panel Grid Splits */}
                    <div className="supplier-details-grid">
                        
                        {/* Section Left: Hierarchical Parameters */}
                        <div className="supplier-details-section">
                            <h3 className="supplier-details-section-title">
                                Structural Hierarchy
                            </h3>
                            
                            <div className="supplier-details-field-group">
                                <label className="supplier-details-label">Parent Group Designation</label>
                                {group?.parent_supplier_group ? (
                                    <div className="supplier-details-value">
                                        {group.parent_supplier_group}
                                    </div>
                                ) : (
                                    <div className="supplier-details-value italic">
                                        None (Root Level Component)
                                    </div>
                                )}
                            </div>

                            <div className="supplier-details-field-group">
                                <label className="supplier-details-label">Node Permissions Model</label>
                                <div className="supplier-details-value">
                                    <ShieldCheck size={16} color="#16a34a" style={{ flexShrink: 0 }} />
                                    <span>
                                        {group?.is_group 
                                            ? "Allows structural creation of nested subgroups. Ledger assignments restricted." 
                                            : "Standard operational node. Can be Dynamically linked directly to explicit vendor accounts."}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Section Right: Financial Integrations */}
                        <div className="supplier-details-section">
                            <h3 className="supplier-details-section-title">
                                Financial Default Rules
                            </h3>

                            <div className="supplier-details-field-group">
                                <label className="supplier-details-label">Default Payment Terms Template</label>
                                <div className="supplier-details-info-box">
                                    <CreditCard size={20} color="#0284c7" style={{ marginTop: '2px', flexShrink: 0 }} />
                                    <div className="supplier-details-info-content">
                                        <span className="supplier-details-info-title">
                                            {group?.default_payment_terms || "Unconfigured Fallback"}
                                        </span>
                                        <p className="supplier-details-info-desc">
                                            {group?.default_payment_terms 
                                                ? "This structural pattern will be automatically populated on new purchase invoices for associated vendors."
                                                : "No default terms linked. Invoices will depend on specific supplier-level configs or global company system terms."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer System Audit Logs Strip */}
                    <div className="supplier-details-footer">
                        <div className="supplier-details-footer-item">
                            <Calendar size={14} />
                            <span>Indexed System Registration: <strong>{formatDate(group?.created_at)}</strong></span>
                        </div>
                        <div className="supplier-details-footer-item">
                            <span>Last Schema Update Context: <strong>{formatDate(group?.updated_at)}</strong></span>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default SupplierGroupDetailsPage;

