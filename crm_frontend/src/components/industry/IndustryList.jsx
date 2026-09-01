import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Building2,
    Search,
    Plus,
    MoreVertical,
    Trash2,
    Eye,
    ArrowUpDown,
    Filter,
    CheckCircle2,
    TrendingUp,
    Globe,
    Briefcase
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import IndustryModal from "./IndustryModal";

export default function IndustryList() {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [industries, setIndustries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [canCreate, setCanCreate] = useState(false);
    const [canDelete, setCanDelete] = useState(false);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchIndustries();
    }, []);

    const fetchIndustries = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const response = await fetch(`${API_BASE_URL}/industries`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setIndustries(data);
            } else {
                setError("Failed to fetch industries");
            }
        } catch (err) {
            setError("Network error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!canDelete) return; // ← ADD THIS
        if (!window.confirm("Are you sure you want to delete this industry?")) return;

        try {
            const token = localStorage.getItem("access_token");
            const response = await fetch(`${API_BASE_URL}/industries/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                setIndustries(industries.filter((item) => item.id !== id));
            } else {
                alert("Failed to delete industry");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const filteredIndustries = industries.filter(item =>
        item.industry_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        const checkPermissions = async () => {
            const token = localStorage.getItem('access_token');
            if (!token) return;
            try {
                const decoded = JSON.parse(atob(token.split('.')[1]));
                const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await res.json();
                const perm = data.permissions?.find(p => p.doctype === "Industry");
                setCanCreate(perm?.can_create || false);
                setCanDelete(perm?.can_delete || false);
                setPermissionsLoaded(true);
            } catch (err) {
                console.error("Permission check failed:", err);
                setPermissionsLoaded(true);
            }
        };
        checkPermissions();
    }, []);

    return (
        <div className="industry-list-wrapper">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

                .industry-list-wrapper {
                    padding: 40px;
                    background: #f8fafc;
                    min-height: 100vh;
                    font-family: 'Inter', sans-serif;
                }

                .premium-header {
                    margin-bottom: 40px;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    gap: 24px;
                }

                .header-main-text h1 {
                    font-family: 'Outfit', sans-serif;
                    font-size: 36px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0;
                    letter-spacing: -1px;
                    background: linear-gradient(135deg, #0f172a 0%, #4361ee 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .header-main-text p {
                    color: #64748b;
                    font-size: 16px;
                    margin-top: 8px;
                    font-weight: 500;
                }

                .header-stats-row {
                    display: flex;
                    gap: 16px;
                }

                .stat-badge-premium {
                    background: white;
                    padding: 8px 16px;
                    border-radius: 12px;
                    border: 1px solid #e2e8f0;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 14px;
                    font-weight: 600;
                    color: #475569;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                }

                .stat-badge-premium .value-pill {
                    color: #4361ee;
                    background: #f0f3ff;
                    padding: 2px 8px;
                    border-radius: 6px;
                }

                .action-controls-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                    gap: 16px;
                }

                .search-input-container {
                    position: relative;
                    flex: 1;
                    max-width: 480px;
                }

                .search-input-container input {
                    width: 100%;
                    height: 52px;
                    padding: 0 20px 0 52px;
                    border-radius: 16px;
                    border: 1px solid #e2e8f0;
                    background: white;
                    font-size: 15px;
                    font-weight: 500;
                    color: #1e293b;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
                }

                .search-input-container input:focus {
                    border-color: #4361ee;
                    box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.1);
                    transform: translateY(-1px);
                }

                .search-icon-overlay {
                    position: absolute;
                    left: 18px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94a3b8;
                    transition: color 0.3s;
                }

                .search-input-container input:focus + .search-icon-overlay {
                    color: #4361ee;
                }

                .premium-create-btn {
                    height: 52px;
                    padding: 0 28px;
                    background: #4361ee;
                    color: white;
                    border: none;
                    border-radius: 16px;
                    font-weight: 700;
                    font-size: 15px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
                }

                .premium-create-btn:hover {
                    background: #3651d1;
                    transform: translateY(-2px);
                    box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
                }

                .glass-list-card {
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(12px);
                    border-radius: 24px;
                    border: 1px solid rgba(255, 255, 255, 0.5);
                    box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.05);
                    overflow: hidden;
                }

                .premium-data-table {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0;
                }

                .premium-data-table th {
                    background: rgba(248, 250, 252, 0.5);
                    padding: 20px 24px;
                    text-align: left;
                    font-size: 12px;
                    font-weight: 700;
                    color: #64748b;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                    border-bottom: 1px solid #f1f5f9;
                }

                .premium-data-table td {
                    padding: 20px 24px;
                    font-size: 14px;
                    color: #334155;
                    border-bottom: 1px solid #f1f5f9;
                    transition: all 0.2s;
                }

                .premium-data-table tr:last-child td {
                    border-bottom: none;
                }

                .premium-data-table tr:hover td {
                    background: rgba(241, 245, 249, 0.4);
                }

                .industry-identity-cell {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .industry-icon-box {
                    width: 44px;
                    height: 44px;
                    background: linear-gradient(135deg, #f0f4ff 0%, #e0e7ff 100%);
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #4361ee;
                    box-shadow: inset 0 2px 4px rgba(0,0,0,0.05);
                }

                .industry-text-group {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }

                .industry-primary-label {
                    font-family: 'Outfit', sans-serif;
                    font-weight: 700;
                    color: #0f172a;
                    font-size: 15px;
                }

                .row-actions-group {
                    display: flex;
                    justify-content: flex-end;
                    gap: 8px;
                }

                .icon-action-button {
                    width: 38px;
                    height: 38px;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid #e2e8f0;
                    background: white;
                    color: #64748b;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .icon-action-button:hover {
                    border-color: #4361ee;
                    color: #4361ee;
                    background: #f0f3ff;
                    transform: translateY(-1px);
                }

                .icon-action-button.delete-action:hover {
                    border-color: #ef4444;
                    color: #ef4444;
                    background: #fef2f2;
                }

                .loading-state-box {
                    padding: 100px 0;
                    text-align: center;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 20px;
                }

                .premium-spinner-ring {
                    width: 48px;
                    height: 48px;
                    border: 4px solid #f1f5f9;
                    border-top: 4px solid #4361ee;
                    border-radius: 50%;
                    animation: spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                }

                @keyframes spin { to { transform: rotate(360deg); } }

                .empty-state-illustration {
                    padding: 80px 40px;
                    text-align: center;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 20px;
                }
            `}</style>

            <div className="premium-header">
                <div className="header-main-text">
                    <h1>Industry Sectors</h1>
                    <p>Categorize your leads and companies by business vertical</p>
                </div>
                <div className="header-stats-row">
                    <div className="stat-badge-premium">
                        <Briefcase size={16} />
                        Active Sectors <span className="value-pill">{industries.length}</span>
                    </div>
                </div>
            </div>

            <div className="action-controls-row">
                <div className="search-input-container">
                    <input
                        type="text"
                        placeholder="Search by industry name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <div className="search-icon-overlay">
                        <Search size={20} />
                    </div>
                </div>
                {permissionsLoaded && canCreate && (
                    <button className="premium-create-btn" onClick={() => setShowCreateModal(true)}>
                        <Plus size={22} strokeWidth={2.5} />
                        <span>Add Industry</span>
                    </button>
                )}
            </div>

            {error && (
                <div style={{
                    padding: '16px 24px',
                    background: '#fef2f2',
                    color: '#dc2626',
                    borderRadius: '16px',
                    marginBottom: '24px',
                    fontWeight: 600,
                    fontSize: '14px',
                    border: '1px solid #fee2e2'
                }}>
                    {error}
                </div>
            )}

            <div className="glass-list-card">
                {loading ? (
                    <div className="loading-state-box">
                        <div className="premium-spinner-ring"></div>
                        <p style={{ color: '#64748b', fontWeight: 500 }}>Fetching vertical data...</p>
                    </div>
                ) : filteredIndustries.length > 0 ? (
                    <table className="premium-data-table">
                        <thead>
                            <tr>
                                <th><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>Vertical Identity <ArrowUpDown size={14} /></div></th>
                                <th>Global ID</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredIndustries.map((item) => (
                                <tr key={item.id} onClick={() => navigate(`/industries/${item.id}`)} style={{ cursor: 'pointer' }}>
                                    <td>
                                        <div className="industry-identity-cell">
                                            <div className="industry-icon-box">
                                                <Building2 size={20} strokeWidth={1.5} />
                                            </div>
                                            <div className="industry-text-group">
                                                <div className="industry-primary-label">{item.industry_name}</div>
                                                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Business Sector</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <code style={{
                                            background: '#f1f5f9',
                                            padding: '4px 8px',
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            color: '#475569',
                                            fontWeight: 600
                                        }}>
                                            #{item.id}
                                        </code>
                                    </td>
                                    <td>
                                        <div className="row-actions-group">
                                            <button
                                                className="icon-action-button"
                                                onClick={(e) => { e.stopPropagation(); navigate(`/industries/${item.id}`); }}
                                                title="View Profile"
                                            >
                                                <Eye size={18} />
                                            </button>
                                            {permissionsLoaded && canDelete && (
                                                <button
                                                    className="icon-action-button delete-action"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(item.id);
                                                    }}
                                                    title="Remove Sector"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="empty-state-illustration">
                        <Building2 size={64} strokeWidth={1} color="#cbd5e1" />
                        <h3 style={{ color: '#1e293b', margin: 0 }}>No sectors found</h3>
                        <p style={{ color: '#64748b', maxWidth: '300px', margin: '0 auto' }}>
                            We couldn't find any business verticals matching your search.
                        </p>
                    </div>
                )}
            </div>
            <IndustryModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={() => {
                    fetchIndustries(); // Refresh the list
                }}
            />
        </div>
    );
}
