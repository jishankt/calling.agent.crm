import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Package, ChevronLeft, Edit3, Trash2, DollarSign, ShoppingCart, Truck, CheckCircle2, XCircle, Tag, Box, Scale, Barcode, Image as ImageIcon, Calendar, Building2, Layers } from "lucide-react";
import { API_BASE_URL } from "../../config";
import ItemModal from "./ItemModal";

export default function ItemDetail() {
    const { item_code } = useParams();
    const navigate = useNavigate();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("basic");

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    const fetchItem = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/${item_code}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setItem(data);
            } else if (res.status === 404) {
                navigate('/items');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItem();
    }, [item_code]);

    const handleUpdate = () => {
        fetchItem();
        setIsEditModalOpen(false);
    };

    const handleDelete = async () => {
        if (!window.confirm(`Delete item "${item?.item_name}"?`)) return;
        try {
            const res = await fetch(`${API_BASE_URL}/items/${item_code}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) navigate('/items');
            else alert((await res.json()).detail || "Failed to delete");
        } catch (error) {
            console.error(error);
            alert("Error deleting item");
        }
    };

    const formatDate = (dateString) => dateString ? new Date(dateString).toLocaleDateString() : '—';

    if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
    if (!item) return null;

    return (
        <div className="item-detail-page">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                .item-detail-page { display: flex; height: 100vh; background: #f8f9fc; font-family: 'Inter', sans-serif; overflow: hidden; }
                .sidebar { width: 280px; background: white; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; }
                .sidebar-header { padding: 32px 24px; display: flex; flex-direction: column; align-items: center; gap: 16px; border-bottom: 1px solid #f1f5f9; }
                .item-image { width: 150px; height: 150px; border-radius: 24px; object-fit: cover; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
                .item-avatar { width: 150px; height: 150px; background: linear-gradient(135deg, #099268, #087f5b); border-radius: 24px; display: flex; align-items: center; justify-content: center; color: white; }
                .item-avatar svg { width: 64px; height: 64px; }
                .main-content { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
                .topbar { height: 72px; background: white; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; }
                .topbar-left { display: flex; align-items: center; gap: 16px; }
                .page-title { font-size: 18px; font-weight: 700; color: #1e293b; }
                .status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
                .status-active { background: #f0fdf4; color: #16a34a; }
                .status-inactive { background: #fef2f2; color: #dc2626; }
                .topbar-right { display: flex; gap: 12px; }
                .icon-btn { width: 40px; height: 40px; border-radius: 10px; border: 1px solid #e2e8f0; background: white; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #64748b; }
                .edit-btn, .delete-btn { padding: 10px 28px; height: 44px; border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
                .edit-btn { background: #099268; color: white; border: none; }
                .delete-btn { background: #ef4444; color: white; border: none; }
                .detail-tabs { background: white; border-bottom: 1px solid #e2e8f0; padding: 0 32px; display: flex; gap: 4px; overflow-x: auto; }
                .detail-tab { padding: 14px 20px; border: none; background: none; cursor: pointer; font-size: 13px; font-weight: 600; color: #64748b; border-bottom: 2px solid transparent; white-space: nowrap; }
                .detail-tab.active { color: #099268; border-bottom-color: #099268; }
                .scroll-area { flex: 1; overflow-y: auto; padding: 24px 32px; background: #f8fafc; }
                .info-card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 20px; overflow: hidden; }
                .card-header { padding: 16px 20px; background: #fcfcfd; border-bottom: 1px solid #f1f5f9; font-size: 14px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
                .card-body { padding: 20px; }
                .data-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
                .data-item { display: flex; flex-direction: column; gap: 4px; }
                .item-label { font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
                .item-value { font-size: 14px; font-weight: 500; color: #1e293b; }
                .defaults-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
                .defaults-table th { text-align: left; padding: 10px; background: #f8fafc; font-size: 12px; color: #64748b; border-bottom: 1px solid #e2e8f0; }
                .defaults-table td { padding: 10px; border-bottom: 1px solid #f1f5f9; }
                .loading-screen { display: flex; justify-content: center; align-items: center; height: 100vh; }
                .spinner { width: 40px; height: 40px; border: 3px solid #f1f5f9; border-top-color: #099268; border-radius: 50%; animation: spin 1s linear infinite; }
                @keyframes spin { to { transform: rotate(360deg); } }
                @media (max-width: 768px) { .data-grid { grid-template-columns: 1fr; } .sidebar { display: none; } .topbar, .detail-tabs, .scroll-area { padding-left: 16px; padding-right: 16px; } }
            `}</style>

            <div className="sidebar">
                <div className="sidebar-header">
                    {item.image ? (
                        <img src={item.image} alt={item.item_name} className="item-image" />
                    ) : (
                        <div className="item-avatar"><Package size={42} /></div>
                    )}
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 700, fontSize: '18px' }}>{item.item_name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Code: {item.item_code}</div>
                    </div>
                </div>
            </div>

            <div className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="icon-btn" onClick={() => navigate('/items')}><ChevronLeft size={18} /></button>
                        <span className="page-title">{item.item_name}</span>
                        <span className={`status-badge ${!item.disabled ? 'status-active' : 'status-inactive'}`}>
                            {!item.disabled ? <><CheckCircle2 size={14} /> Active</> : <><XCircle size={14} /> Disabled</>}
                        </span>
                    </div>
                    <div className="topbar-right">
                        <button className="delete-btn" onClick={handleDelete}><Trash2 size={18} /> Delete</button>
                        <button className="edit-btn" onClick={() => setIsEditModalOpen(true)}><Edit3 size={18} /> Edit</button>
                    </div>
                </div>

                <div className="detail-tabs">
                    <button className={`detail-tab ${activeTab === 'basic' ? 'active' : ''}`} onClick={() => setActiveTab('basic')}>Basic</button>
                    <button className={`detail-tab ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}>Inventory</button>
                    <button className={`detail-tab ${activeTab === 'purchase' ? 'active' : ''}`} onClick={() => setActiveTab('purchase')}>Purchase</button>
                    <button className={`detail-tab ${activeTab === 'accounting' ? 'active' : ''}`} onClick={() => setActiveTab('accounting')}>Accounting</button>
                    <button className={`detail-tab ${activeTab === 'uom' ? 'active' : ''}`} onClick={() => setActiveTab('uom')}>UOM & Barcodes</button>
                </div>

                <div className="scroll-area">
                    {/* Basic Information Tab */}
                    {activeTab === 'basic' && (
                        <>
                            <div className="info-card">
                                <div className="card-header"><Package size={16} color="#099268" /> Basic Information</div>
                                <div className="card-body">
                                    <div className="data-grid">
                                        <div className="data-item"><div className="item-label">Item Code</div><div className="item-value">{item.item_code}</div></div>
                                        <div className="data-item"><div className="item-label">Item Name</div><div className="item-value">{item.item_name}</div></div>
                                        <div className="data-item"><div className="item-label">Item Group</div><div className="item-value">{item.item_group_name || item.item_group_id}</div></div>
                                        <div className="data-item"><div className="item-label">Tax Code</div><div className="item-value">{item.tax_code || '—'}</div></div>
                                        <div className="data-item"><div className="item-label">Is Zero Rated</div><div className="item-value">{item.is_zero_rated ? 'Yes' : 'No'}</div></div>
                                        <div className="data-item"><div className="item-label">Is Exempt</div><div className="item-value">{item.is_exempt ? 'Yes' : 'No'}</div></div>
                                        <div className="data-item"><div className="item-label">Stock UOM</div><div className="item-value">{item.stock_uom_name || item.stock_uom_id}</div></div>
                                        <div className="data-item"><div className="item-label">Disabled</div><div className="item-value">{item.disabled ? 'Yes' : 'No'}</div></div>
                                        <div className="data-item"><div className="item-label">Allow Alternative Item</div><div className="item-value">{item.allow_alternative_item ? 'Yes' : 'No'}</div></div>
                                        <div className="data-item"><div className="item-label">Maintain Stock</div><div className="item-value">{item.is_stock_item ? 'Yes' : 'No'}</div></div>
                                        <div className="data-item"><div className="item-label">Has Variants</div><div className="item-value">{item.has_variants ? 'Yes' : 'No'}</div></div>
                                        <div className="data-item"><div className="item-label">Is Fixed Asset</div><div className="item-value">{item.is_fixed_asset ? 'Yes' : 'No'}</div></div>
                                        <div className="data-item"><div className="item-label">Opening Stock</div><div className="item-value">{item.opening_stock || '0'}</div></div>
                                        <div className="data-item"><div className="item-label">Valuation Rate</div><div className="item-value">₹{item.valuation_rate?.toLocaleString() || '0'}</div></div>
                                        <div className="data-item"><div className="item-label">Standard Selling Rate</div><div className="item-value">₹{item.standard_rate?.toLocaleString() || '0'}</div></div>
                                        <div className="data-item"><div className="item-label">Brand</div><div className="item-value">{item.brand || '—'}</div></div>
                                        <div className="data-item full-width"><div className="item-label">Description</div><div className="item-value" dangerouslySetInnerHTML={{ __html: item.description || '—' }} /></div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Inventory Settings Tab */}
                    {activeTab === 'inventory' && (
                        <div className="info-card">
                            <div className="card-header"><Box size={16} color="#099268" /> Inventory Settings</div>
                            <div className="card-body">
                                <div className="data-grid">
                                    <div className="data-item"><div className="item-label">Has Batch Number</div><div className="item-value">{item.has_batch_no ? 'Yes' : 'No'}</div></div>
                                    <div className="data-item"><div className="item-label">Has Serial Number</div><div className="item-value">{item.has_serial_no ? 'Yes' : 'No'}</div></div>
                                    <div className="data-item"><div className="item-label">Has Expiry Date</div><div className="item-value">{item.has_expiry_date ? 'Yes' : 'No'}</div></div>
                                    <div className="data-item"><div className="item-label">Shelf Life (Days)</div><div className="item-value">{item.shelf_life_in_days || '—'}</div></div>
                                    <div className="data-item"><div className="item-label">End of Life</div><div className="item-value">{formatDate(item.end_of_life)}</div></div>
                                    <div className="data-item"><div className="item-label">Default Material Request Type</div><div className="item-value">{item.default_material_request_type || 'Purchase'}</div></div>
                                    <div className="data-item"><div className="item-label">Valuation Method</div><div className="item-value">{item.valuation_method || 'FIFO'}</div></div>
                                    <div className="data-item"><div className="item-label">Warranty Period (Days)</div><div className="item-value">{item.warranty_period || '—'}</div></div>
                                    <div className="data-item"><div className="item-label">Weight per Unit</div><div className="item-value">{item.weight_per_unit || '—'} {item.weight_uom_name || ''}</div></div>
                                    <div className="data-item"><div className="item-label">Allow Negative Stock</div><div className="item-value">{item.allow_negative_stock ? 'Yes' : 'No'}</div></div>
                                    <div className="data-item">
                                        <div className="item-label">Default Warehouse</div>
                                        <div className="item-value">{item.default_warehouse_name || item.default_warehouse || '—'}</div>
                                    </div>
                                    <div className="data-item"><div className="item-label">Reorder Level</div><div className="item-value">{item.reorder_level || '0'}</div></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Purchase Information Tab */}
                    {activeTab === 'purchase' && (
                        <div className="info-card">
                            <div className="card-header"><Truck size={16} color="#099268" /> Purchase Information</div>
                            <div className="card-body">
                                <div className="data-grid">
                                    <div className="data-item"><div className="item-label">Default Purchase UOM</div><div className="item-value">{item.purchase_uom_name || item.purchase_uom_id || '—'}</div></div>
                                    <div className="data-item"><div className="item-label">Minimum Order Qty</div><div className="item-value">{item.min_order_qty || '0'}</div></div>
                                    <div className="data-item"><div className="item-label">Safety Stock</div><div className="item-value">{item.safety_stock || '0'}</div></div>
                                    <div className="data-item"><div className="item-label">Standard Buying Rate</div><div className="item-value">₹{item.standard_buying_rate?.toLocaleString() || '0'}</div></div>
                                    <div className="data-item"><div className="item-label">Lead Time (Days)</div><div className="item-value">{item.lead_time_days || '0'}</div></div>
                                    <div className="data-item"><div className="item-label">Allow Purchase</div><div className="item-value">{item.is_purchase_item ? 'Yes' : 'No'}</div></div>
                                    <div className="data-item"><div className="item-label">Is Customer Provided Item</div><div className="item-value">{item.is_customer_provided_item ? 'Yes' : 'No'}</div></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Accounting Settings Tab */}
                    {activeTab === 'accounting' && (
                        <div className="info-card">
                            <div className="card-header"><DollarSign size={16} color="#099268" /> Accounting Settings</div>
                            <div className="card-body">
                                <div className="data-grid">
                                    <div className="data-item"><div className="item-label">Enable Deferred Expense</div><div className="item-value">{item.enable_deferred_expense ? 'Yes' : 'No'}</div></div>
                                    <div className="data-item"><div className="item-label">Enable Deferred Revenue</div><div className="item-value">{item.enable_deferred_revenue ? 'Yes' : 'No'}</div></div>
                                </div>

                                {/* Item Defaults Table */}
                                <div style={{ marginTop: '24px' }}>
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
                                    {item.item_defaults && item.item_defaults.length > 0 ? (
                                        <table className="defaults-table">
                                            <thead>
                                                <tr>
                                                    <th>Company</th>
                                                    <th>Default Warehouse</th>
                                                    <th>Default Price List</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {item.item_defaults.map((defaultItem, idx) => (
                                                    <tr key={idx}>
                                                        <td>{defaultItem.company_id || '—'}</td>
                                                        <td>{defaultItem.default_warehouse || '—'}</td>
                                                        <td>{defaultItem.default_price_list || '—'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <div style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>
                                            No item defaults defined
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* UOM Conversions & Barcodes Tab */}
                    {activeTab === 'uom' && (
                        <>
                            {item.uom_conversions && item.uom_conversions.length > 0 && (
                                <div className="info-card">
                                    <div className="card-header"><Scale size={16} color="#099268" /> UOM Conversions</div>
                                    <div className="card-body">
                                        <table className="defaults-table">
                                            <thead>
                                                <tr>
                                                    <th>UOM</th>
                                                    <th>Conversion Factor</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {item.uom_conversions.map((conv, idx) => (
                                                    <tr key={idx}>
                                                        <td>{conv.uom_id}</td>
                                                        <td>{conv.conversion_factor}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {item.barcodes && item.barcodes.length > 0 && (
                                <div className="info-card">
                                    <div className="card-header"><Barcode size={16} color="#099268" /> Barcodes</div>
                                    <div className="card-body">
                                        <table className="defaults-table">
                                            <thead>
                                                <tr>
                                                    <th>Barcode</th>
                                                    <th>Type</th>
                                                    <th>UOM</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {item.barcodes.map((barcode, idx) => (
                                                    <tr key={idx}>
                                                        <td>{barcode.barcode}</td>
                                                        <td>{barcode.barcode_type || '—'}</td>
                                                        <td>{barcode.uom_name || barcode.uom_id || '—'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {(!item.uom_conversions || item.uom_conversions.length === 0) &&
                                (!item.barcodes || item.barcodes.length === 0) && (
                                    <div className="info-card">
                                        <div className="card-body" style={{ textAlign: 'center', color: '#94a3b8' }}>
                                            No UOM conversions or barcodes defined
                                        </div>
                                    </div>
                                )}
                        </>
                    )}
                </div>
            </div>

            {isEditModalOpen && (
                <ItemModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onSubmit={handleUpdate}
                    initialData={item}
                    isEditing={true}
                />
            )}
        </div>
    );
}