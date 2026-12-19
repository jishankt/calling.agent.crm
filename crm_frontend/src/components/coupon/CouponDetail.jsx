import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";
import PermissionGuard from "../PermissionGuard";

const CouponDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { id } = useParams();
    const [coupon, setCoupon] = useState(location.state?.coupon || null);
    const [loading, setLoading] = useState(!coupon);
    const [saving, setSaving] = useState(false);

    const buildFormState = (c) => ({
        coupon_name: c?.coupon_name || '',
        coupon_code: c?.coupon_code || '',
        coupon_type: c?.coupon_type || 'Promotional',
        discount_type: c?.discount_type || 'Percentage',
        discount_value: c?.discount_value != null && c.discount_value !== '' ? Number(c.discount_value).toFixed(2) : '0.00',
        min_order_amount: c?.min_order_amount != null && c.min_order_amount !== '' ? Number(c.min_order_amount).toFixed(2) : '0.00',
        max_discount_amount: c?.max_discount_amount != null && c.max_discount_amount !== '' ? Number(c.max_discount_amount).toFixed(2) : '0.00',
        valid_from: c?.valid_from ? String(c.valid_from).split('T')[0] : '',
        valid_upto: c?.valid_upto ? String(c.valid_upto).split('T')[0] : '',
        maximum_use: c?.maximum_use ?? 0,
        used_count: c?.used_count ?? 0,
        is_active: c?.is_active !== undefined ? Boolean(c.is_active) : true
    });

    const [formData, setFormData] = useState(() => buildFormState(location.state?.coupon));

    const [ownerOptions, setOwnerOptions] = useState([]);

    // States for accordions matching SalesOrder pattern
    const [openMainAccordion, setOpenMainAccordion] = useState({ Details: true, Validity: true });
    const [openSection, setOpenSection] = useState('summary');

    const toggleMainAccordion = (section) => {
        setOpenMainAccordion(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const toggleSection = (section) => {
        setOpenSection(prev => prev === section ? '' : section);
    };

    useEffect(() => {
        if (!coupon) {
            const fetchCoupon = async () => {
                try {
                    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
                    const response = await fetch(`${API_BASE_URL}/coupons`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (response.ok) {
                        const data = await response.json();
                        const found = data.find(c => String(c.id) === String(id));
                        setCoupon(found || null);
                        if (found) setFormData(buildFormState(found));
                    }
                } catch (error) {
                    console.error("Error fetching coupon:", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchCoupon();
        }
    }, [id, coupon]);

    useEffect(() => {
        // Fetch users for the Assigned To dropdown
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('access_token') || localStorage.getItem('token');
                const response = await fetch(`${API_BASE_URL}/users`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    const rawUsers = data.users || data.data || (Array.isArray(data) ? data : []);
                    const usersList = rawUsers.map(user => ({
                        email: user.email || user.name || user.id || "No Email",
                        name: user.full_name || [user.first_name, user.last_name].filter(Boolean).join(" ") || user.first_name || user.username || ""
                    }));
                    setOwnerOptions(usersList);
                }
            } catch (err) {
                console.error("Error fetching users:", err);
            }
        };
        fetchUsers();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleNumericFocus = (e) => {
        const { name, value } = e.target;
        if (value === '' || Number(value) === 0) {
            setFormData(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleDecimalBlur = (e) => {
        const { name, value } = e.target;
        const num = parseFloat(value);
        setFormData(prev => ({
            ...prev,
            [name]: value === '' || isNaN(num) ? '0.00' : num.toFixed(2)
        }));
    };

    const handleIntegerBlur = (e) => {
        const { name, value } = e.target;
        const num = parseInt(value, 10);
        setFormData(prev => ({
            ...prev,
            [name]: value === '' || isNaN(num) ? 0 : num
        }));
    };

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        const payload = {
            coupon_name: formData.coupon_name,
            coupon_code: formData.coupon_code.trim().toUpperCase(),
            coupon_type: formData.coupon_type || 'Promotional',
            discount_type: formData.discount_type || 'Percentage',
            discount_value: parseFloat(formData.discount_value) || 0,
            min_order_amount: parseFloat(formData.min_order_amount) || 0,
            max_discount_amount: formData.max_discount_amount && parseFloat(formData.max_discount_amount) > 0 ? parseFloat(formData.max_discount_amount) : null,
            valid_from: formData.valid_from || null,
            valid_upto: formData.valid_upto || null,
            maximum_use: parseInt(formData.maximum_use, 10) || 0,
            is_active: Boolean(formData.is_active)
        };

        setSaving(true);
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/coupons/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const updated = await response.json();
                setCoupon(updated);
                setFormData(buildFormState(updated));
                alert("Coupon Updated Successfully!");
            } else {
                const errorData = await response.json().catch(() => ({}));
                alert(`Error: ${errorData.detail || errorData.message || "Failed to update coupon"}`);
            }
        } catch (error) {
            console.error("Update Error:", error);
            alert("Network error. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div style={{ padding: '40px', fontFamily: "'Inter', sans-serif" }}>Loading...</div>;
    }

    if (!coupon) {
        return <div style={{ padding: '40px', fontFamily: "'Inter', sans-serif" }}>Coupon not found.</div>;
    }

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'Inter', 'DM Sans', sans-serif; width: 100%; overflow: hidden; }
    
    .clp-header { min-height: 48px; background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; flex-shrink: 0; z-index: 40; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02); width: 100%; box-sizing: border-box; }
    .clp-header-left { display: flex; align-items: center; gap: 16px; min-width: 0; flex: 1 1 auto; flex-wrap: wrap; }
    
    .uiverse-back-btn { position: relative; height: 32px; width: 104px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 24px; width: 24px; background: #2563eb; border-radius: 6px; display: flex; align-items: center; justify-content: flex-start; padding-left: 5px; transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease; z-index: 10; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); background: #2563eb; }
    .uiverse-back-btn .back-arrow-icon { width: 13px; height: 13px; fill: #ffffff; flex-shrink: 0; }
    .uiverse-back-btn .btn-label { font-size: 11.5px; font-weight: 600; color: #0f172a; z-index: 11; transition: color 0.3s ease; user-select: none; pointer-events: none; padding-left: 24px; }
    .uiverse-back-btn:hover .btn-label { color: #ffffff; }

    .clp-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .clp-title { font-family: 'DM Sans', sans-serif !important; font-size: 14.5px !important; font-weight: 700 !important; color: #0f172a; letter-spacing: -0.02em; margin: 0; white-space: nowrap; }
    .clp-status-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 600; padding: 2px 9px; border-radius: 6px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; letter-spacing: 0.02em; white-space: nowrap; }
    .clp-status-dot { width: 6px; height: 6px; border-radius: 50%; background: #10b981; }
    .clp-status-dot.inactive { background: #ef4444; }

    .clp-header-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    
    .primary-btn-3d { all: unset; cursor: pointer; position: relative; border-radius: 6px; background-color: rgba(0, 0, 0, 0.35); box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(5, 5, 5, 0.12), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.06); display: inline-block; flex-shrink: 0 !important; white-space: nowrap !important; }
    .primary-btn-3d::after { content: ""; position: absolute; z-index: 0; width: calc(100% + 0.3em); height: calc(100% + 0.3em); top: -0.15em; left: -0.15em; border-radius: inherit; background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%); filter: blur(0.0125em); opacity: 0.15; mix-blend-mode: multiply; }
    .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; transition: box-shadow 300ms ease; box-shadow: 0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0.01em 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12); }
    .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25); }
    .primary-btn-3d .button-inner { --inset: 0.035em; position: relative; z-index: 1; border-radius: inherit; padding: 0 11px !important; height: 27px !important; min-height: 27px !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; white-space: nowrap !important; background-image: linear-gradient(135deg, #1e3a8a, #172554); border: 1px solid rgba(255, 255, 255, 0.15); transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease; overflow: clip; clip-path: inset(0 0 0 0 round 6px); }
    .primary-btn-3d:hover .button-inner { clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px); }
    .primary-btn-3d .button-inner span { position: relative; z-index: 4; font-family: "Inter", sans-serif; letter-spacing: -0.01em; font-weight: 600; font-size: 11px; color: #ffffff; display: flex; align-items: center; gap: 5px; white-space: nowrap !important; word-break: keep-all !important; flex-shrink: 0 !important; transition: transform 250ms ease; text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px; user-select: none; }
    .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
    
    .clp-edit-btn-compact .button-inner { height: 27px !important; min-height: 27px !important; padding: 0 11px !important; }
    .clp-edit-btn-compact .button-inner span { font-size: 11px !important; gap: 5px !important; }

    html[data-theme="light"] .clp-edit-btn-compact, :root:not([data-theme="dark"]) .clp-edit-btn-compact { background-color: rgba(37, 99, 235, 0.15) !important; box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18), 0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important; }
    html[data-theme="light"] .clp-edit-btn-compact .button-outer, :root:not([data-theme="dark"]) .clp-edit-btn-compact .button-outer { box-shadow: 0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important; }
    html[data-theme="light"] .clp-edit-btn-compact:hover .button-outer, :root:not([data-theme="dark"]) .clp-edit-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(30, 64, 175, 0.6), 0 0 0 0 rgba(30, 64, 175, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-edit-btn-compact .button-inner, :root:not([data-theme="dark"]) .clp-edit-btn-compact .button-inner { height: 27px !important; min-height: 27px !important; padding: 0 11px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(15, 23, 42, 0.12) !important; }
    html[data-theme="light"] .clp-edit-btn-compact .button-inner span, :root:not([data-theme="dark"]) .clp-edit-btn-compact .button-inner span { font-size: 11px !important; gap: 5px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 600 !important; }
    
    .ls-record-wrap { background: transparent; margin-top: 0; display: flex; flex-direction: column; gap: 8px; }
    .ls-record-head { display: flex; align-items: center; gap: 10px; padding: 20px 16px 4px; border-top: 1px solid #f1f5f9; }
    .ls-record-heading { font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; }
    .ls-record-body { padding: 0 16px 8px; }
    
    /* Overrides for RecordSidebar inline styles to blend into the main card */
    .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 !important; border-radius: 0 !important; }
    .ls-record-body > div > div:last-child { border-bottom: none !important; }
    
    html[data-theme="dark"] .ls-record-wrap .ls-record-head { border-color: #1E293B; }
    html[data-theme="dark"] .ls-record-heading { color: #F1F5F9; }
    html[data-theme="dark"] .ls-record-body > div > div { border-bottom-color: #1E293B !important; }
    html[data-theme="dark"] .record-sidebar-assigned-val { color: #CBD5E1 !important; }
    html[data-theme="dark"] .record-sidebar-row-left { color: #F1F5F9 !important; }
    html[data-theme="dark"] .record-sidebar-add-btn { background: #1E293B !important; color: #94A3B8 !important; }
    html[data-theme="dark"] .record-sidebar-add-btn:hover { background: #334155 !important; }
    
    .so-split-layout { display: flex; flex: 1; overflow: hidden; }
    .so-main-column { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    
    .so-main { flex: 1; overflow-y: auto; padding: 20px 24px 40px; background: #f4f5fa; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
    .clp-section-stack { display: flex; flex-direction: column; gap: 16px; }
    
    .clp-section-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03); overflow: visible; }
    .clp-section-header { padding: 12px 22px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #ffffff; border-radius: 11px 11px 0 0; cursor: pointer; user-select: none; }
    .clp-section-header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .clp-section-number-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff !important; color: #2563eb !important; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25) !important; flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    [data-theme="dark"] .clp-section-number-badge, html[data-theme="dark"] .clp-section-number-badge { background: rgba(0, 168, 120, 0.15) !important; color: #34d399 !important; border: 1px solid rgba(0, 168, 120, 0.3) !important; }
    .clp-section-title-wrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
    .clp-section-title { font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; }
    .clp-section-body { padding: 20px 24px; }
    .pl-grid-2 { display: grid; grid-template-columns: 1fr 1fr; column-gap: 36px; row-gap: 16px; }
    .pl-field-group { display: flex; flex-direction: column; gap: 4px; }
    .pl-field-label { font-size: 11.5px !important; font-weight: 600 !important; color: #334155 !important; display: flex; align-items: center; gap: 3px; font-family: 'Inter', sans-serif !important; text-transform: none !important; letter-spacing: normal !important; }
    
    /* Inputs & Selects */
    .pl-input, .pl-select { height: 32px !important; padding: 0 10px !important; border: 1px solid #cbd5e1 !important; border-radius: 6px !important; font-size: 12px !important; font-family: 'Inter', sans-serif !important; color: #1e293b !important; background: #ffffff !important; outline: none !important; width: 100% !important; box-sizing: border-box !important; transition: border-color 0.2s, box-shadow 0.2s !important; }
    .pl-input:focus, .pl-select:focus { border-color: #2563eb !important; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.18) !important; }
    .pl-input[type="date"] { position: relative; cursor: pointer; }
    .pl-input:disabled { background: #f8fafc !important; cursor: not-allowed !important; color: #475569 !important; border-color: #e2e8f0 !important; }

    /* Summary Column */
    .so-summary-column { width: 350px; background: #f4f5fa; display: flex; flex-direction: column; flex-shrink: 0; padding: 24px; }
    .ls-panel { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; display: flex; flex-direction: column; flex: 0 0 auto; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04); }
    .ls-panel::-webkit-scrollbar { width: 6px; }
    .ls-panel::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    
    .ls-panel-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid #f1f5f9; }
    .ls-panel-title-wrap { display: flex; align-items: center; gap: 10px; }
    .ls-panel-icon { width: 24px; height: 24px; border-radius: 6px; display: flex; align-items: center; justify-content: center; background: #eff6ff; color: #3b82f6; }
    .ls-panel-heading { font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; }
    .ls-panel-id { font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 600; color: #64748b; }
    
    .ls-section { background: transparent; }
    .ls-row { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid #f1f5f9; cursor: pointer; user-select: none; transition: background 0.2s; }
    .ls-row:hover { background: #f8fafc; }
    .ls-row-left { display: flex; align-items: center; gap: 10px; }
    .ls-row-icon { width: 24px; height: 24px; border-radius: 6px; display: flex; align-items: center; justify-content: center; background: #eff6ff; color: #3b82f6; }
    .ls-row-label { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; color: #1e293b; }
    .ls-row-right { display: flex; align-items: center; gap: 8px; }
    .ls-row-preview { font-family: 'DM Sans', sans-serif; font-size: 12.5px; font-weight: 500; color: #475569; }
    .ls-chevron { width: 16px; height: 16px; color: #94a3b8; transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
    .ls-chevron.open { transform: rotate(90deg); color: #3b82f6; }
    
    .ls-body { max-height: 0; overflow: hidden; transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1); background: #fafbfc; border-bottom: 1px solid transparent; }
    .ls-body.open { max-height: 500px; border-bottom-color: #f1f5f9; }
    .ls-body-inner { padding: 12px 16px; display: flex; flex-direction: column; gap: 10px; }
    
    .ls-kv { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
    .ls-k { font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 500; color: #64748b; }
    .ls-v { font-family: 'DM Sans', sans-serif; font-size: 12.5px; font-weight: 600; color: #1e293b; text-align: right; word-break: break-word; }
    
    /* Dark Theme */
    html[data-theme="dark"] .so-shell, html[data-theme="dark"] .so-split-layout { background: #0B1118; color: #F1F5F9; }
    html[data-theme="dark"] .clp-header { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .clp-title { color: #F1F5F9; }
    html[data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn:hover { border-color: #099268; box-shadow: 0 3px 10px rgba(9, 146, 104, 0.25); }
    html[data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
    html[data-theme="dark"] .uiverse-back-btn .green-box { background: #099268; }
    html[data-theme="dark"] .uiverse-back-btn:hover .green-box { background: #099268; }
    html[data-theme="dark"] .clp-status-pill { background: #182330; border-color: #263445; color: #94A3B8; }
    
    html[data-theme="dark"] .so-main, [data-theme="dark"] .so-main { background: #0B1118; }
    html[data-theme="dark"] .clp-section-card, [data-theme="dark"] .clp-section-card { background: #111A24 !important; border-color: #263445 !important; box-shadow: 0 4px 20px rgba(0,0,0,0.4) !important; }
    html[data-theme="dark"] .clp-section-header, [data-theme="dark"] .clp-section-header { background: #111A24 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .clp-section-title, [data-theme="dark"] .clp-section-title { color: #F1F5F9 !important; }
    html[data-theme="dark"] .pl-field-label, [data-theme="dark"] .pl-field-label { color: #CBD5E1 !important; }
    html[data-theme="dark"] .pl-input, html[data-theme="dark"] .pl-select, [data-theme="dark"] .pl-input, [data-theme="dark"] .pl-select { background: #182330 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .pl-input:focus, html[data-theme="dark"] .pl-select:focus, [data-theme="dark"] .pl-input:focus, [data-theme="dark"] .pl-select:focus { border-color: #00A878 !important; box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important; }
    html[data-theme="dark"] .pl-input:disabled, [data-theme="dark"] .pl-input:disabled { background: #0D141D !important; border-color: #1E293B !important; color: #94A3B8 !important; }
    
    html[data-theme="dark"] .so-summary-column { background: #0B1118; border-color: #1E293B; }
    html[data-theme="dark"] .ls-panel { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
    html[data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
    html[data-theme="dark"] .ls-panel-heading, html[data-theme="dark"] .ls-row-label, html[data-theme="dark"] .ls-v { color: #F1F5F9; }
    html[data-theme="dark"] .ls-panel-id { color: #94A3B8; background: transparent; }
    html[data-theme="dark"] .ls-section { background: transparent; }
    html[data-theme="dark"] .ls-row { border-color: #1E293B; }
    html[data-theme="dark"] .ls-row:hover { background: #182330; }
    html[data-theme="dark"] .ls-body { background: #0D141D; border-color: #1E293B; }
    html[data-theme="dark"] .ls-k { color: #94A3B8; }
    html[data-theme="dark"] .ls-panel-icon, html[data-theme="dark"] .ls-row-icon { background: rgba(0, 168, 120, 0.14); color: #00A878; }
    
    @media (max-width: 900px) {
      .so-split-layout { flex-direction: column; }
      .so-summary-column { width: 100%; border-left: none; border-top: 1px solid #e2e8f0; height: auto; padding: 24px 32px; }
      .so-main { overflow: visible; }
      .so-shell { overflow-y: auto; height: 100vh; }
      .ls-panel { overflow: visible; }
      .pl-grid-2 { grid-template-columns: 1fr !important; column-gap: 0 !important; } 
    }
    @media (max-width: 600px) {
      .so-main { padding: 14px; }
      .so-summary-column { padding: 14px; }
      .clp-header { padding: 0 16px; }
      .clp-section-header { padding: 10px 14px; }
      .clp-section-body { padding: 14px; }
    }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                <div className="clp-header">
                    <div className="clp-header-left">
                        <button type="button" className="uiverse-back-btn" onClick={() => navigate(-1)}>
                            <div className="green-box">
                                <svg viewBox="0 0 24 24" className="back-arrow-icon" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>
                        <div className="clp-title-row">
                            <h1 className="clp-title">{formData.coupon_name || coupon.coupon_name}</h1>
                            <div className="clp-status-pill">
                                <div className={`clp-status-dot ${!formData.is_active ? 'inactive' : ''}`} />
                                {formData.is_active ? 'Active' : 'Inactive'}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <PermissionGuard doctype="CouponCode" action="write">
                            <button type="submit" form="coupon-detail-form" className="primary-btn-3d clp-edit-btn-compact" disabled={saving}>
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12" /></svg>
                                            {saving ? 'Saving...' : 'Save'}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        </PermissionGuard>
                    </div>
                </div>

                <div className="so-split-layout">
                    <div className="so-main-column">
                        <main className="so-main">
                            <form id="coupon-detail-form" onSubmit={handleSave} className="clp-section-stack">
                                <div className="clp-section-card">
                                    <div
                                        className="clp-section-header"
                                        onClick={() => toggleMainAccordion('Details')}
                                        style={{ borderBottom: openMainAccordion.Details ? undefined : 'none', borderRadius: openMainAccordion.Details ? undefined : '11px' }}
                                    >
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Coupon Details</h3>
                                            </div>
                                        </div>
                                        <div style={{ marginLeft: 'auto', transform: openMainAccordion.Details ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                                        </div>
                                    </div>
                                    {openMainAccordion.Details && (
                                        <div className="clp-section-body">
                                            <div className="pl-grid-2">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Coupon Name <span style={{ color: '#ef4444', fontWeight: 700 }}>*</span></label>
                                                    <input type="text" className="pl-input" name="coupon_name" value={formData.coupon_name} onChange={handleChange} required />
                                                </div>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Coupon Code <span style={{ color: '#ef4444', fontWeight: 700 }}>*</span></label>
                                                    <input type="text" className="pl-input" name="coupon_code" value={formData.coupon_code} onChange={handleChange} style={{ textTransform: 'uppercase' }} required />
                                                </div>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Coupon Type</label>
                                                    <input type="text" className="pl-input" name="coupon_type" value={formData.coupon_type} onChange={handleChange} />
                                                </div>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Discount Type</label>
                                                    <select className="pl-select" name="discount_type" value={formData.discount_type} onChange={handleChange}>
                                                        <option value="Percentage">Percentage</option>
                                                        <option value="Fixed Amount">Fixed Amount</option>
                                                    </select>
                                                </div>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Discount Value <span style={{ color: '#ef4444', fontWeight: 700 }}>*</span></label>
                                                    <input type="number" className="pl-input" name="discount_value" value={formData.discount_value} onChange={handleChange} onFocus={handleNumericFocus} onBlur={handleDecimalBlur} min="0" step="0.01" style={{ textAlign: 'right' }} required />
                                                </div>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Min Order Amount</label>
                                                    <input type="number" className="pl-input" name="min_order_amount" value={formData.min_order_amount} onChange={handleChange} onFocus={handleNumericFocus} onBlur={handleDecimalBlur} min="0" step="0.01" style={{ textAlign: 'right' }} />
                                                </div>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Max Discount Amount</label>
                                                    <input type="number" className="pl-input" name="max_discount_amount" value={formData.max_discount_amount} onChange={handleChange} onFocus={handleNumericFocus} onBlur={handleDecimalBlur} min="0" step="0.01" style={{ textAlign: 'right' }} />
                                                </div>
                                                <div className="pl-field-group" style={{ justifyContent: 'flex-end', paddingTop: '4px' }}>
                                                    <ToggleSwitch
                                                        id="coupon_detail_is_active"
                                                        name="is_active"
                                                        checked={Boolean(formData.is_active)}
                                                        onChange={handleChange}
                                                        label="Is Active"
                                                        labelClassName="pl-field-label"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="clp-section-card">
                                    <div
                                        className="clp-section-header"
                                        onClick={() => toggleMainAccordion('Validity')}
                                        style={{ borderBottom: openMainAccordion.Validity ? undefined : 'none', borderRadius: openMainAccordion.Validity ? undefined : '11px' }}
                                    >
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Validity &amp; Limits</h3>
                                            </div>
                                        </div>
                                        <div style={{ marginLeft: 'auto', transform: openMainAccordion.Validity ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                                        </div>
                                    </div>
                                    {openMainAccordion.Validity && (
                                        <div className="clp-section-body">
                                            <div className="pl-grid-2">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Valid From</label>
                                                    <input type="date" className="pl-input" name="valid_from" value={formData.valid_from} onChange={handleChange} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                                                </div>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Valid Upto</label>
                                                    <input type="date" className="pl-input" name="valid_upto" value={formData.valid_upto} onChange={handleChange} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                                                </div>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Maximum Use (0 for unlimited)</label>
                                                    <input type="number" className="pl-input" name="maximum_use" value={formData.maximum_use} onChange={handleChange} onFocus={handleNumericFocus} onBlur={handleIntegerBlur} min="0" />
                                                </div>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Used Count</label>
                                                    <input type="text" className="pl-input" value={formData.used_count || '0'} disabled />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </form>
                        </main>
                    </div>

                    <aside className="so-summary-column">
                        <div className="ls-panel">
                            <div className="ls-panel-head">
                                <div className="ls-panel-title-wrap">
                                    <div className="ls-panel-icon" >
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 9h6M9 12h6M9 15h4" /></svg>
                                    </div>
                                    <span className="ls-panel-heading">Live Summary</span>
                                </div>
                                <span className="ls-panel-id">{coupon.coupon_code}</span>
                            </div>

                            <div className="ls-section">
                                <div className="ls-row" onClick={() => toggleSection('overview')}>
                                    <div className="ls-row-left">
                                        <div className="ls-row-icon" >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                                        </div>
                                        <span className="ls-row-label">Coupon Overview</span>
                                    </div>
                                    <div className="ls-row-right">
                                        <span className="ls-row-preview">{coupon.discount_value}{coupon.discount_type === 'Percentage' ? '%' : ''} off</span>
                                        <svg className={`ls-chevron ${openSection === 'overview' ? 'open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                                    </div>
                                </div>
                                <div className={`ls-body ${openSection === 'overview' ? 'open' : ''}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Code</span>
                                            <span className="ls-v">{coupon.coupon_code}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Name</span>
                                            <span className="ls-v">{coupon.coupon_name}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Discount Type</span>
                                            <span className="ls-v">{coupon.discount_type}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Discount Value</span>
                                            <span className="ls-v">{coupon.discount_value}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="ls-section">
                                <div className="ls-row" onClick={() => toggleSection('rules')}>
                                    <div className="ls-row-left">
                                        <div className="ls-row-icon" >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
                                        </div>
                                        <span className="ls-row-label">Rules & Usage</span>
                                    </div>
                                    <div className="ls-row-right">
                                        <span className="ls-row-preview">{coupon.used_count || '0'} uses</span>
                                        <svg className={`ls-chevron ${openSection === 'rules' ? 'open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                                    </div>
                                </div>
                                <div className={`ls-body ${openSection === 'rules' ? 'open' : ''}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Min Order</span>
                                            <span className="ls-v">{coupon.min_order_amount || '0'}</span>
                                        </div>
                                        {coupon.max_discount_amount > 0 && (
                                            <div className="ls-kv">
                                                <span className="ls-k">Max Discount</span>
                                                <span className="ls-v">{coupon.max_discount_amount}</span>
                                            </div>
                                        )}
                                        <div className="ls-kv">
                                            <span className="ls-k">Used Count</span>
                                            <span className="ls-v">{coupon.used_count || '0'} / {coupon.maximum_use === 0 ? 'Unlimited' : coupon.maximum_use}</span>
                                        </div>
                                        {coupon.valid_from && (
                                            <div className="ls-kv">
                                                <span className="ls-k">Valid From</span>
                                                <span className="ls-v">{new Date(coupon.valid_from).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                        {coupon.valid_upto && (
                                            <div className="ls-kv">
                                                <span className="ls-k">Valid Upto</span>
                                                <span className="ls-v">{new Date(coupon.valid_upto).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="ls-record-wrap">
                                <div className="ls-record-head">
                                    <div className="ls-panel-icon" >
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                                    </div>
                                    <span className="ls-record-heading">Record Actions</span>
                                </div>
                                <div className="ls-record-body">
                                    <RecordSidebar
                                        doctype="coupons"
                                        docId={id}
                                        assignedTo={coupon.assigned_to || ""}
                                        onAssignedTo={(email) => {
                                            alert("Backend API modification required: CouponCode model lacks 'assigned_to' field.");
                                        }}
                                        ownerOptions={ownerOptions}
                                        tags={coupon.tags || ""}
                                        onTagsChange={(newTags) => {
                                            alert("Backend API modification required: CouponCode model lacks 'tags' field.");
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
};

export default CouponDetail;
