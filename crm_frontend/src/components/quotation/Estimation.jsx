import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import SearchableSelect from '../common/SearchableSelect';
import ItemModal from '../item/ItemModal';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
  
  .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
  .so-topbar-left { display: flex; align-items: center; gap: 12px; }
  .so-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
  .so-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
  .so-topbar-right { display: flex; align-items: center; gap: 10px; }
  
  .so-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
  .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
  .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
  .so-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
  .so-btn-primary:hover { background: #087f5b; }
  .so-btn-info { background: #3b82f6; color: #ffffff; border: 1px solid transparent; }
  .so-btn-info:hover { background: #2563eb; }
  
  .so-body { flex: 1; display: flex; overflow: hidden; }
  .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
  
  .so-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(15,23,42,0.04); margin-bottom: 16px; overflow: visible; }
  .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; justify-content: space-between; }
  .so-card-header-left { display: flex; align-items: center; gap: 12px; }
  .so-section-badge { background: #eff6ff; color: #2563eb; border: 1px solid #dbeafe; width: 28px; height: 28px; border-radius: 8px; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .so-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
  
  .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
  .so-fg { display: flex; flex-direction: column; gap: 6px; }
  .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
  .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
  .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
  
  .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow: visible; margin-top: 10px;}
  .so-table { min-width: 600px; width: 100%; border-collapse: collapse; }
  .so-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
  .so-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
  .so-table tr:last-child td { border-bottom: none; }
  
  .del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
  .del-btn:hover { color: #ef4444; background: #fef2f2; }
`;

const Estimation = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const isEditMode = Boolean(id);

    const [form, setForm] = useState({
        estimation_id: '',
        based_on: '',
        quotation_id: '',
        date: new Date().toISOString().split('T')[0],
        status: 'Draft',
        quotation_details: []
    });
    
    const [basedOnTypes, setBasedOnTypes] = useState([]);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [itemsList, setItemsList] = useState([]);

    const [showItemModal, setShowItemModal] = useState(() => {
        return sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('estimation') || sessionStorage.getItem('itemReturnUrl')?.includes('estimation'));
    });
    const [pendingItemRowIndex, setPendingItemRowIndex] = useState(() => {
        const savedIdx = sessionStorage.getItem('itemModalPendingIndex');
        return savedIdx !== null && savedIdx !== undefined ? parseInt(savedIdx, 10) : null;
    });

    useEffect(() => {
        if (sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('estimation') || sessionStorage.getItem('itemReturnUrl')?.includes('estimation'))) {
            setShowItemModal(true);
        }
    }, [location]);

    useEffect(() => {
        fetchBasedOnTypes();
        fetchItems();
        if (!isEditMode) {
            fetchSeries();
        }
        if (isEditMode) {
            fetchEstimation();
        } else {
            const searchParams = new URLSearchParams(location.search);
            const basedOnParam = searchParams.get('based_on');
            const quotationIdParam = searchParams.get('quotation_id');
            
            let draftForm = null;
            const savedDraft = sessionStorage.getItem('estimationFormDraft');
            if (savedDraft) {
                try { draftForm = JSON.parse(savedDraft); } catch(e) {}
                sessionStorage.removeItem('estimationFormDraft');
            }

            let prefillDetails = [];
            const savedPrefill = sessionStorage.getItem('estPrefillData');
            if (savedPrefill) {
                try {
                    const parsed = JSON.parse(savedPrefill);
                    if (parsed.items && Array.isArray(parsed.items)) {
                        prefillDetails = parsed.items.map(item => ({
                            item: item.item_name || item.item_code || '',
                            description: item.description || item.item_name || '',
                            qty: item.qty || 1,
                            rate: item.rate || item.standard_rate || 0,
                            amount: item.amount || 0,
                            id: Date.now() + Math.random()
                        }));
                    }
                } catch(e) {}
                sessionStorage.removeItem('estPrefillData');
            }

            setForm(prev => ({ 
                ...prev, 
                ...(draftForm || {}),
                based_on: basedOnParam || (draftForm ? draftForm.based_on : prev.based_on),
                quotation_id: quotationIdParam || (draftForm ? draftForm.quotation_id : prev.quotation_id),
                quotation_details: prefillDetails.length > 0 ? prefillDetails : (draftForm ? draftForm.quotation_details : prev.quotation_details)
            }));
        }
    }, [id, location.search]);

    const fetchBasedOnTypes = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimation-based-on/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setBasedOnTypes(data);
            }
        } catch (error) {
            console.error('Failed to fetch based on types:', error);
        }
    };

    const fetchSeries = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/naming-series-setup/Estimation`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                if (data && data.series_list) {
                    const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
                    setSeriesOptions(seriesArray);
                    setForm(prev => ({ ...prev, estimation_id: prev.estimation_id || seriesArray[0] || '' }));
                }
            }
        } catch (error) {
            console.error('Failed to fetch naming series:', error);
        }
    };

    const fetchItems = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/items/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setItemsList(data);
            }
        } catch (error) {
            console.error('Failed to fetch items:', error);
        }
    };

    const fetchEstimation = async () => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/estimations/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setForm(data);
            }
        } catch (error) {
            console.error('Failed to fetch estimation:', error);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        
        if (!form.estimation_id) {
            alert('Please select an Estimation ID series.');
            return;
        }

        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const url = isEditMode ? `${API_BASE_URL}/estimations/${id}` : `${API_BASE_URL}/estimations/`;
            const method = isEditMode ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(form)
            });

            if (res.ok) {
                const savedData = await res.json();
                if (!isEditMode) {
                    navigate(location.state?.returnTo || `/estimations/${savedData.id}`);
                } else {
                    alert('Saved successfully!');
                    setForm(savedData);
                }
            } else {
                const errData = await res.json().catch(() => ({}));
                let errMsg = errData.detail || 'Failed to save estimation';
                if (typeof errMsg === 'object') {
                    errMsg = JSON.stringify(errMsg);
                }
                alert(`Error: ${errMsg}`);
                console.error('Failed to save:', errMsg);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!form.estimation_id) {
            alert('Please select an Estimation ID series.');
            return;
        }

        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const url = `${API_BASE_URL}/estimations/${id}`;
            const method = 'PUT';
            
            const payload = { ...form, status: 'Submitted' };

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const savedData = await res.json();
                alert('Estimation Submitted successfully!');
                setForm(savedData);
            } else {
                const errData = await res.json().catch(() => ({}));
                let errMsg = errData.detail || 'Failed to submit estimation';
                if (typeof errMsg === 'object') {
                    errMsg = JSON.stringify(errMsg);
                }
                alert(`Error: ${errMsg}`);
                console.error('Failed to submit:', errMsg);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const addDetailRow = () => {
        setForm(prev => ({
            ...prev,
            quotation_details: [
                ...prev.quotation_details,
                { item: '', description: '', qty: 1, rate: 0, amount: 0, id: Date.now() + Math.random() }
            ]
        }));
    };

    const updateDetailRow = (index, field, value) => {
        setForm(prev => {
            const newDetails = [...prev.quotation_details];
            const row = { ...newDetails[index], [field]: value };
            
            if (field === 'qty' || field === 'rate') {
                const qty = parseFloat(row.qty) || 0;
                const rate = parseFloat(row.rate) || 0;
                row.amount = qty * rate;
            }
            
            newDetails[index] = row;
            return { ...prev, quotation_details: newDetails };
        });
    };

    const removeDetailRow = (index) => {
        const newDetails = form.quotation_details.filter((_, i) => i !== index);
        setForm(prev => ({ ...prev, quotation_details: newDetails }));
    };

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <div className="so-topbar-icon">
                            <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                            </svg>
                        </div>
                        <span className="so-topbar-title">
                            {isEditMode ? 'Edit Estimation' : 'New Estimation'}
                            <span className="so-topbar-sub">— Fill all required fields</span>
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        <button type="button" className="so-btn so-btn-secondary" onClick={() => navigate('/estimations')}>Cancel</button>
                        {isEditMode && form.status === 'Draft' ? (
                            <button type="button" className="so-btn so-btn-primary" onClick={handleSubmit}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Submit
                            </button>
                        ) : form.status !== 'Cancelled' ? (
                            <button type="button" className="so-btn so-btn-primary" onClick={handleSave}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Save
                            </button>
                        ) : null}
                    </div>
                </div>

                <div className="so-body">
                    <main className="so-main">
                        <div className="so-card">
                            <div className="so-card-header">
                                <div className="so-card-header-left">
                                    <div className="so-section-badge">01</div>
                                    <span className="so-card-title"> {getDoctypeAlias('Estimation')} Details </span>
                                </div>
                            </div>
                            <div className="so-two-col">
                                <div className="so-fg">
                                    <label className="so-label">Estimation ID</label>
                                    {isEditMode ? (
                                        <input
                                            type="text"
                                            className="so-input"
                                            value={form.estimation_id}
                                            disabled
                                        />
                                    ) : (
                                        <select
                                            className="so-input so-select"
                                            value={form.estimation_id}
                                            onChange={e => setForm({ ...form, estimation_id: e.target.value })}
                                        >
                                            <option value="">-- Select Series --</option>
                                            {seriesOptions.map((opt, i) => (
                                                <option key={i} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Based On</label>
                                    <SearchableSelect
                                        value={form.based_on}
                                        onChange={(val) => setForm({ ...form, based_on: val })}
                                        options={basedOnTypes.map(t => ({ value: t.name, label: t.name }))}
                                        placeholder="-- Select Type --"
                                        onCreateNew={() => {
                                            sessionStorage.setItem('estimationFormDraft', JSON.stringify(form));
                                            navigate(`/estimation-based-on/new?returnTo=${encodeURIComponent(location.pathname)}`);
                                        }}
                                        createNewText="+ Create New {getDoctypeAlias('Type')}"
                                        className="so-input so-select"
                                    />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Date</label>
                                    <input
                                        type="date"
                                        className="so-input"
                                        value={form.date}
                                        onChange={e => setForm({ ...form, date: e.target.value })}
                                    />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Quotation ID</label>
                                    <input
                                        type="text"
                                        className="so-input"
                                        value={form.quotation_id || ''}
                                        onChange={e => setForm({ ...form, quotation_id: e.target.value })}
                                    />
                                </div>
                                <div className="so-fg">
                                    <label className="so-label">Status</label>
                                    <select
                                        className="so-input so-select"
                                        value={form.status}
                                        onChange={e => setForm({ ...form, status: e.target.value })}
                                    >
                                        <option value="Draft">Draft</option>
                                        <option value="Submitted">Submitted</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="so-card">
                            <div className="so-card-header">
                                <div className="so-card-header-left">
                                    <div className="so-section-badge">02</div>
                                    <span className="so-card-title"> {getDoctypeAlias('Quotation')} Details </span>
                                </div>
                                <button type="button" className="so-btn so-btn-secondary" onClick={addDetailRow}>Add Row</button>
                            </div>
                            
                            <div className="so-table-wrap">
                                <table className="so-table">
                                    <thead>
                                        <tr>
                                            <th>Item Code</th>
                                            <th>Description</th>
                                            <th>Qty</th>
                                            <th>Rate</th>
                                            <th>Amount</th>
                                            <th style={{ width: 40, textAlign: 'center' }}>✕</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {form.quotation_details.map((row, index) => (
                                            <tr key={row.id || index}>
                                                <td>
                                                    <SearchableSelect
                                                        value={row.item || ''}
                                                        onChange={val => {
                                                            const matchedItem = itemsList.find(i => i.item_code === val || i.item_name === val || i.name === val);
                                                            setForm(prev => {
                                                                const newDetails = [...prev.quotation_details];
                                                                const currentQty = parseFloat(newDetails[index].qty) || 1;
                                                                const itemRate = matchedItem ? (parseFloat(matchedItem.selling_price || matchedItem.standard_rate || matchedItem.rate) || 0) : 0;
                                                                newDetails[index] = {
                                                                    ...newDetails[index],
                                                                    item: val,
                                                                    description: matchedItem ? (matchedItem.description || matchedItem.item_name || matchedItem.name || '') : '',
                                                                    rate: itemRate,
                                                                    amount: currentQty * itemRate
                                                                };
                                                                return { ...prev, quotation_details: newDetails };
                                                            });
                                                        }}
                                                        options={itemsList.map(item => ({ value: item.item_code || item.item_name || item.name, label: item.item_code || item.item_name || item.name }))}
                                                        placeholder="Search/Type Item..."
                                                        onCreateNew={() => {
                                                            setPendingItemRowIndex(index);
                                                            sessionStorage.setItem('itemModalPendingIndex', String(index));
                                                            setShowItemModal(true);
                                                        }}
                                                        createNewText="+ Create a new Item"
                                                        className="so-input so-select"
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="text"
                                                        className="so-input"
                                                        value={row.description || ''}
                                                        onChange={e => updateDetailRow(index, 'description', e.target.value)}
                                                    />
                                                </td>
                                                <td style={{ width: 80 }}>
                                                    <input
                                                        type="number"
                                                        className="so-input"
                                                        value={row.qty === undefined ? 1 : row.qty}
                                                        onChange={e => updateDetailRow(index, 'qty', e.target.value)}
                                                    />
                                                </td>
                                                <td style={{ width: 100 }}>
                                                    <input
                                                        type="number"
                                                        className="so-input"
                                                        value={row.rate || 0}
                                                        onChange={e => updateDetailRow(index, 'rate', e.target.value)}
                                                    />
                                                </td>
                                                <td style={{ width: 120 }}>
                                                    <input
                                                        type="number"
                                                        className="so-input"
                                                        value={row.amount}
                                                        onChange={e => updateDetailRow(index, 'amount', parseFloat(e.target.value) || 0)}
                                                    />
                                                </td>
                                                <td style={{ textAlign: 'center' }}>
                                                    <button type="button" className="del-btn" onClick={() => removeDetailRow(index)}>✕</button>
                                                </td>
                                            </tr>
                                        ))}
                                        {form.quotation_details.length === 0 && (
                                            <tr>
                                                <td colSpan="4" style={{ textAlign: 'center', padding: '30px 20px', color: '#94a3b8', fontSize: '13.5px' }}>
                                                    No quotation details added. Click "Add Row" to start.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </main>
                </div>
            </div>

            {showItemModal && (
                <div style={{ position: "fixed", inset: 0, zIndex: 99999 }}>
                    <ItemModal
                        isOpen={showItemModal}
                        onClose={() => {
                            setShowItemModal(false);
                            sessionStorage.removeItem('navigatingFromItemModal');
                            sessionStorage.removeItem('itemModalOpen');
                            sessionStorage.removeItem('itemModalFormData');
                            sessionStorage.removeItem('itemModalActiveTab');
                            sessionStorage.removeItem('itemModalReturnPath');
                            sessionStorage.removeItem('itemReturnUrl');
                            sessionStorage.removeItem('itemModalPendingIndex');
                            setPendingItemRowIndex(null);
                        }}
                        onSubmit={(newItem) => {
                            sessionStorage.removeItem('navigatingFromItemModal');
                            sessionStorage.removeItem('itemModalOpen');
                            sessionStorage.removeItem('itemModalFormData');
                            sessionStorage.removeItem('itemModalActiveTab');
                            sessionStorage.removeItem('itemModalReturnPath');
                            sessionStorage.removeItem('itemReturnUrl');
                            sessionStorage.removeItem('itemModalPendingIndex');
                            fetchItems().then(() => {
                                const itemVal = newItem?.item_code || newItem?.name || newItem?.item_name;
                                if (itemVal && pendingItemRowIndex !== null) {
                                    setForm(prev => {
                                        const newDetails = [...prev.quotation_details];
                                        const currentQty = parseFloat(newDetails[pendingItemRowIndex]?.qty) || 1;
                                        const itemRate = parseFloat(newItem?.selling_price || newItem?.standard_rate || newItem?.rate) || 0;
                                        if (newDetails[pendingItemRowIndex]) {
                                            newDetails[pendingItemRowIndex] = {
                                                ...newDetails[pendingItemRowIndex],
                                                item: itemVal,
                                                description: newItem?.description || newItem?.item_name || newItem?.name || '',
                                                rate: itemRate,
                                                amount: currentQty * itemRate
                                            };
                                        }
                                        return { ...prev, quotation_details: newDetails };
                                    });
                                }
                                setShowItemModal(false);
                                setPendingItemRowIndex(null);
                            });
                        }}
                        onSave={(newItem) => {
                            sessionStorage.removeItem('navigatingFromItemModal');
                            sessionStorage.removeItem('itemModalOpen');
                            sessionStorage.removeItem('itemModalFormData');
                            sessionStorage.removeItem('itemModalActiveTab');
                            sessionStorage.removeItem('itemModalReturnPath');
                            sessionStorage.removeItem('itemReturnUrl');
                            sessionStorage.removeItem('itemModalPendingIndex');
                            fetchItems().then(() => {
                                const itemVal = newItem?.item_code || newItem?.name || newItem?.item_name;
                                if (itemVal && pendingItemRowIndex !== null) {
                                    setForm(prev => {
                                        const newDetails = [...prev.quotation_details];
                                        const currentQty = parseFloat(newDetails[pendingItemRowIndex]?.qty) || 1;
                                        const itemRate = parseFloat(newItem?.selling_price || newItem?.standard_rate || newItem?.rate) || 0;
                                        if (newDetails[pendingItemRowIndex]) {
                                            newDetails[pendingItemRowIndex] = {
                                                ...newDetails[pendingItemRowIndex],
                                                item: itemVal,
                                                description: newItem?.description || newItem?.item_name || newItem?.name || '',
                                                rate: itemRate,
                                                amount: currentQty * itemRate
                                            };
                                        }
                                        return { ...prev, quotation_details: newDetails };
                                    });
                                }
                                setShowItemModal(false);
                                setPendingItemRowIndex(null);
                            });
                        }}
                    />
                </div>
            )}
        </>
    );
};

export default Estimation;



