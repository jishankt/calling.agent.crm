import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";

const CouponModal = ({ isOpen, onClose }) => {
    if (isOpen === false) return null;

    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [formData, setFormData] = useState({
        coupon_name: '',
        coupon_code: '',
        discount_type: 'Percentage',
        discount_value: '0.00',
        max_discount_amount: '0.00',
        min_order_amount: '0.00',
        valid_from: '',
        valid_upto: '',
        maximum_use: 0,
        is_active: true
    });

    useEffect(() => {
        if (id) {
            setIsEdit(true);
            const existingCoupon = location.state?.coupon;
            if (existingCoupon) {
                setFormData({
                    coupon_name: existingCoupon.coupon_name || '',
                    coupon_code: existingCoupon.coupon_code || '',
                    discount_type: existingCoupon.discount_type || 'Percentage',
                    discount_value: existingCoupon.discount_value != null && existingCoupon.discount_value !== '' ? Number(existingCoupon.discount_value).toFixed(2) : '0.00',
                    max_discount_amount: existingCoupon.max_discount_amount != null && existingCoupon.max_discount_amount !== '' ? Number(existingCoupon.max_discount_amount).toFixed(2) : '0.00',
                    min_order_amount: existingCoupon.min_order_amount != null && existingCoupon.min_order_amount !== '' ? Number(existingCoupon.min_order_amount).toFixed(2) : '0.00',
                    valid_from: existingCoupon.valid_from ? existingCoupon.valid_from.split('T')[0] : '',
                    valid_upto: existingCoupon.valid_upto ? existingCoupon.valid_upto.split('T')[0] : '',
                    maximum_use: existingCoupon.maximum_use || 0,
                    is_active: existingCoupon.is_active !== undefined ? existingCoupon.is_active : true
                });
            } else {
                const fetchCoupon = async () => {
                    try {
                        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
                        const response = await fetch(`${API_BASE_URL}/coupons`, {
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                        if (response.ok) {
                            const data = await response.json();
                            const found = data.find(c => c.id === id);
                            if (found) {
                                setFormData({
                                    coupon_name: found.coupon_name || '',
                                    coupon_code: found.coupon_code || '',
                                    discount_type: found.discount_type || 'Percentage',
                                    discount_value: found.discount_value != null && found.discount_value !== '' ? Number(found.discount_value).toFixed(2) : '0.00',
                                    max_discount_amount: found.max_discount_amount != null && found.max_discount_amount !== '' ? Number(found.max_discount_amount).toFixed(2) : '0.00',
                                    min_order_amount: found.min_order_amount != null && found.min_order_amount !== '' ? Number(found.min_order_amount).toFixed(2) : '0.00',
                                    valid_from: found.valid_from ? found.valid_from.split('T')[0] : '',
                                    valid_upto: found.valid_upto ? found.valid_upto.split('T')[0] : '',
                                    maximum_use: found.maximum_use || 0,
                                    is_active: found.is_active !== undefined ? found.is_active : true
                                });
                            }
                        }
                    } catch (error) {
                        console.error("Error fetching coupon:", error);
                    }
                };
                fetchCoupon();
            }
        }
    }, [id, location.state]);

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
        // HTML5 validation will handle the required fields

        const payload = {
            ...formData,
            coupon_type: 'Promotional',
            coupon_code: formData.coupon_code.trim().toUpperCase(),
            discount_value: parseFloat(formData.discount_value) || 0,
            min_order_amount: parseFloat(formData.min_order_amount) || 0,
            max_discount_amount: formData.max_discount_amount && parseFloat(formData.max_discount_amount) > 0 ? parseFloat(formData.max_discount_amount) : null,
            maximum_use: parseInt(formData.maximum_use) || 0,
            valid_from: formData.valid_from || null,
            valid_upto: formData.valid_upto || null
        };

        setLoading(true);
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/coupons${isEdit ? `/${id}` : ''}`, {
                method: isEdit ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                alert(isEdit ? "Coupon Updated Successfully!" : "Coupon Created Successfully!");
                if (onClose) onClose();
                else if (location.state?.returnUrl) navigate(location.state.returnUrl, { state: { newlyCreatedCoupon: payload.coupon_code } });
                else navigate('/coupons');
            } else {
                const errorData = await response.json();
                alert(`Error: ${errorData.detail || errorData.message || "Failed to create"}`);
            }
        } catch (error) {
            console.error("Submission Error:", error);
            alert("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    .modal-backdrop-if-needed {
      position: fixed;
      inset: 0;
      background: rgba(15, 14, 30, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      backdrop-filter: blur(5px);
    }

    .modal-content-if-needed {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      background: #f4f5fa;
      overflow: hidden;
    }
    
    .so-shell { background: var(--pl-bg, #f4f5fa); min-height: 100vh; display: flex; flex-direction: column; font-family: 'Inter', 'DM Sans', sans-serif; width: 100%; }
    
    .clp-header { min-height: 48px; background: var(--pl-header-bg, #ffffff); border-bottom: 1px solid var(--pl-header-border, #e2e8f0); padding: 0 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; flex-shrink: 0; z-index: 40; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02); width: 100%; box-sizing: border-box; }
    .clp-header-left { display: flex; align-items: center; gap: 16px; min-width: 0; flex: 1 1 auto; flex-wrap: wrap; }
    
    .uiverse-back-btn { position: relative; height: 32px; width: 104px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 24px; width: 24px; background: #2563eb; border-radius: 6px; display: flex; align-items: center; justify-content: flex-start; padding-left: 5px; transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease; z-index: 10; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); background: #2563eb; }
    .uiverse-back-btn .back-arrow-icon { width: 13px; height: 13px; fill: #ffffff; flex-shrink: 0; }
    .uiverse-back-btn .btn-label { font-size: 11.5px; font-weight: 600; color: #0f172a; z-index: 11; transition: color 0.3s ease; user-select: none; pointer-events: none; padding-left: 24px; }
    .uiverse-back-btn:hover .btn-label { color: #ffffff; }

    .clp-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .clp-title { font-family: 'DM Sans', sans-serif !important; font-size: 14.5px !important; font-weight: 700 !important; color: var(--pl-title-color, #0f172a); letter-spacing: -0.02em; margin: 0; white-space: nowrap; }
    .clp-status-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 600; padding: 2px 9px; border-radius: 6px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; letter-spacing: 0.02em; white-space: nowrap; }
    .clp-status-dot { width: 6px; height: 6px; border-radius: 50%; background: #f59e0b; }

    .clp-header-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    
    .primary-btn-3d { all: unset; cursor: pointer; position: relative; border-radius: 6px; background-color: rgba(0, 0, 0, 0.35); box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(5, 5, 5, 0.12), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.06); display: inline-block; flex-shrink: 0 !important; white-space: nowrap !important; }
    .primary-btn-3d::after { content: ""; position: absolute; z-index: 0; width: calc(100% + 0.3em); height: calc(100% + 0.3em); top: -0.15em; left: -0.15em; border-radius: inherit; background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%); filter: blur(0.0125em); opacity: 0.15; mix-blend-mode: multiply; }
    .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; transition: box-shadow 300ms ease; box-shadow: 0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0.01em 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12); }
    .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25); }
    .primary-btn-3d .button-inner { --inset: 0.035em; position: relative; z-index: 1; border-radius: inherit; padding: 0 11px !important; height: 27px !important; min-height: 27px !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; white-space: nowrap !important; background-image: linear-gradient(135deg, #1e293b, #0f172a); border: 1px solid rgba(255, 255, 255, 0.15); transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease; overflow: clip; clip-path: inset(0 0 0 0 round 6px); }
    .primary-btn-3d:hover .button-inner { clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px); }
    .primary-btn-3d .button-inner span { position: relative; z-index: 4; font-family: "Inter", sans-serif; letter-spacing: -0.01em; font-weight: 600; font-size: 11px; color: #ffffff; display: flex; align-items: center; gap: 5px; white-space: nowrap !important; word-break: keep-all !important; flex-shrink: 0 !important; transition: transform 250ms ease; text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px; user-select: none; }
    .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
    .primary-btn-3d:active .button-inner { transform: scale(0.975); }

    .clp-save-btn-compact .button-inner { height: 27px !important; min-height: 27px !important; padding: 0 11px !important; }
    .clp-save-btn-compact .button-inner span { font-size: 11px !important; gap: 5px !important; }

    html[data-theme="light"] .clp-save-btn-compact, [data-theme="light"] .clp-save-btn-compact, :root:not([data-theme="dark"]) .clp-save-btn-compact { background-color: rgba(37, 99, 235, 0.15) !important; box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18), 0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-outer, [data-theme="light"] .clp-save-btn-compact .button-outer, :root:not([data-theme="dark"]) .clp-save-btn-compact .button-outer { box-shadow: 0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important; }
    html[data-theme="light"] .clp-save-btn-compact:hover .button-outer, [data-theme="light"] .clp-save-btn-compact:hover .button-outer, :root:not([data-theme="dark"]) .clp-save-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner, [data-theme="light"] .clp-save-btn-compact .button-inner, :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner { height: 27px !important; min-height: 27px !important; padding: 0 11px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(15, 23, 42, 0.12) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner span, [data-theme="light"] .clp-save-btn-compact .button-inner span, :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner span { font-size: 11px !important; gap: 5px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 600 !important; }

    
    .so-main { flex: 1; overflow-y: auto; padding: 20px 24px 40px; background: var(--pl-bg, #f4f5fa); }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
    .clp-section-stack { display: flex; flex-direction: column; gap: 16px; }
    .clp-section-card { background: var(--pl-card-bg, #ffffff); border: 1px solid var(--pl-card-border, #e2e8f0); border-radius: 12px; box-shadow: var(--pl-card-shadow, 0 1px 2px rgba(15, 23, 42, 0.03)); overflow: visible; }
    .clp-section-header { padding: 12px 22px; border-bottom: 1px solid var(--pl-card-border, #e2e8f0); display: flex; align-items: center; justify-content: space-between; gap: 12px; background: var(--pl-card-bg, #ffffff); border-radius: 11px 11px 0 0; }
    .clp-section-header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .clp-section-number-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff !important; color: #2563eb !important; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25) !important; flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    [data-theme="dark"] .clp-section-number-badge, html[data-theme="dark"] .clp-section-number-badge { background: rgba(0, 168, 120, 0.15) !important; color: #34d399 !important; border: 1px solid rgba(0, 168, 120, 0.3) !important; }
    .clp-section-title-wrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .clp-section-title { font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 700; color: var(--pl-card-title-color, #0f172a); margin: 0; }
    .clp-section-desc { font-family: 'DM Sans', sans-serif; font-size: 11.5px; color: var(--pl-field-desc, #64748b); margin: 0; }
    .clp-section-body { padding: 20px 24px; }
    .pl-grid-2 { display: grid; grid-template-columns: 1fr 1fr; column-gap: 36px; row-gap: 16px; }
    .pl-field-group { display: flex; flex-direction: column; gap: 4px; }
    .pl-field-label { font-size: 11.5px !important; font-weight: 600 !important; color: var(--pl-field-label, #334155) !important; display: flex; align-items: center; gap: 3px; font-family: 'Inter', sans-serif !important; text-transform: none !important; letter-spacing: normal !important; }
    .pl-field-label .req { color: #ef4444; font-weight: 700; }
    .pl-input, .pl-select { height: 32px !important; padding: 0 10px !important; border: 1px solid var(--pl-input-border, #cbd5e1) !important; border-radius: 6px !important; font-size: 12px !important; font-family: 'Inter', sans-serif !important; color: var(--pl-input-text, #1e293b) !important; background: var(--pl-input-bg, #ffffff) !important; outline: none !important; width: 100% !important; box-sizing: border-box !important; transition: border-color 0.2s, box-shadow 0.2s !important; }
    .pl-input:focus, .pl-select:focus { border-color: #2563eb !important; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.18) !important; }
    .pl-input[type="date"] { position: relative; cursor: pointer; }
    
    /* Dark Theme */
    html[data-theme="dark"] .so-shell, [data-theme="dark"] .so-shell, html[data-theme="dark"] .modal-content-if-needed, [data-theme="dark"] .modal-content-if-needed { background: #0B1118; color: #F1F5F9; }
    html[data-theme="dark"] .clp-header, [data-theme="dark"] .clp-header { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .clp-title, [data-theme="dark"] .clp-title { color: #F1F5F9; }
    html[data-theme="dark"] .uiverse-back-btn, [data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn:hover, [data-theme="dark"] .uiverse-back-btn:hover { border-color: #099268; box-shadow: 0 3px 10px rgba(9, 146, 104, 0.25); }
    html[data-theme="dark"] .uiverse-back-btn .btn-label, [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
    html[data-theme="dark"] .uiverse-back-btn .green-box, [data-theme="dark"] .uiverse-back-btn .green-box { background: #099268; }
    html[data-theme="dark"] .uiverse-back-btn:hover .green-box, [data-theme="dark"] .uiverse-back-btn:hover .green-box { background: #099268; }
    html[data-theme="dark"] .clp-status-pill, [data-theme="dark"] .clp-status-pill { background: #182330; border-color: #263445; color: #94A3B8; }
    
    html[data-theme="dark"] .so-main, [data-theme="dark"] .so-main { background: #0B1118; }
    html[data-theme="dark"] .clp-section-card, [data-theme="dark"] .clp-section-card { background: #111A24 !important; border-color: #263445 !important; box-shadow: 0 4px 20px rgba(0,0,0,0.4) !important; }
    html[data-theme="dark"] .clp-section-header, [data-theme="dark"] .clp-section-header { background: #111A24 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .clp-section-title, [data-theme="dark"] .clp-section-title { color: #F1F5F9 !important; }
    html[data-theme="dark"] .clp-section-desc, [data-theme="dark"] .clp-section-desc { color: #94A3B8 !important; }
    html[data-theme="dark"] .pl-field-label, [data-theme="dark"] .pl-field-label { color: #CBD5E1 !important; }
    html[data-theme="dark"] .pl-input, html[data-theme="dark"] .pl-select, [data-theme="dark"] .pl-input, [data-theme="dark"] .pl-select { background: #182330 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .pl-input:focus, html[data-theme="dark"] .pl-select:focus, [data-theme="dark"] .pl-input:focus, [data-theme="dark"] .pl-select:focus { border-color: #00A878 !important; box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important; }
    html[data-theme="dark"] input[type="checkbox"], [data-theme="dark"] input[type="checkbox"] { accent-color: #00A878; }
    
    @media (max-width: 768px) { .pl-grid-2 { grid-template-columns: 1fr !important; column-gap: 0 !important; } .so-main { padding: 14px; } .clp-header { padding: 0 16px; } .clp-section-header { padding: 10px 14px; } .clp-section-body { padding: 14px; } }
  `;


    const content = (
        <div className="so-shell">
            <div className="clp-header">
                <div className="clp-header-left">
                    <button type="button" className="uiverse-back-btn" onClick={() => onClose ? onClose() : navigate(-1)}>
                        <div className="green-box">
                            <svg viewBox="0 0 24 24" className="back-arrow-icon" xmlns="http://www.w3.org/2000/svg">
                                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                            </svg>
                        </div>
                        <span className="btn-label">Go Back</span>
                    </button>
                    <div className="clp-title-row">
                        <h1 className="clp-title">
                            {isEdit ? 'Edit Coupon Code' : 'Create Coupon Code'}
                        </h1>
                        <div className="clp-status-pill">
                            <div className="clp-status-dot" />
                            Draft / Not Saved
                        </div>
                    </div>
                </div>

                <div className="clp-header-actions">
                    <PermissionGuard doctype="CouponCode" action={isEdit ? "write" : "create"}>
                        <button type="submit" form="coupon-form" className="primary-btn-3d clp-save-btn-compact" disabled={loading}>
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12" /></svg>
                                        {loading ? 'Saving...' : 'Save'}
                                    </span>
                                </div>
                            </div>
                        </button>
                    </PermissionGuard>
                </div>
            </div>

            <main className="so-main">
                <form id="coupon-form" onSubmit={handleSave} className="clp-section-stack">

                    <div className="clp-section-card">
                        <div className="clp-section-header">
                            <div className="clp-section-header-left">
                                <div className="clp-section-number-badge">01</div>
                                <div className="clp-section-title-wrap">
                                    <h3 className="clp-section-title">General Details</h3>
                                    <p className="clp-section-desc">Basic coupon identity</p>
                                </div>
                            </div>
                        </div>
                        <div className="clp-section-body">
                            <div className="pl-grid-2">
                                <div className="pl-field-group">
                                    <label className="pl-field-label">Coupon Name <span className="req">*</span></label>
                                    <input
                                        type="text"
                                        className="pl-input"
                                        name="coupon_name"
                                        value={formData.coupon_name}
                                        onChange={handleChange}
                                        placeholder="e.g. Summer Sale"
                                        required
                                    />
                                </div>

                                <div className="pl-field-group">
                                    <label className="pl-field-label">Coupon Code <span className="req">*</span></label>
                                    <input
                                        type="text"
                                        className="pl-input"
                                        name="coupon_code"
                                        value={formData.coupon_code}
                                        onChange={handleChange}
                                        placeholder="e.g. SUMMER20 (Auto-capitalized)"
                                        style={{ textTransform: 'uppercase' }}
                                        required
                                    />
                                </div>

                                <div className="pl-field-group" style={{ paddingTop: '4px' }}>
                                    <ToggleSwitch
                                        id="is_active_chk"
                                        name="is_active"
                                        checked={Boolean(formData.is_active)}
                                        onChange={handleChange}
                                        label="Is Active"
                                        labelClassName="pl-field-label"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="clp-section-card">
                        <div className="clp-section-header">
                            <div className="clp-section-header-left">
                                <div className="clp-section-number-badge">02</div>
                                <div className="clp-section-title-wrap">
                                    <h3 className="clp-section-title">Discount Details</h3>
                                    <p className="clp-section-desc">Discount type and rules</p>
                                </div>
                            </div>
                        </div>
                        <div className="clp-section-body">
                            <div className="pl-grid-2">
                                <div className="pl-field-group">
                                    <label className="pl-field-label">Discount Type</label>
                                    <select className="pl-select" name="discount_type" value={formData.discount_type} onChange={handleChange}>
                                        <option value="Percentage">Percentage</option>
                                        <option value="Fixed Amount">Fixed Amount</option>
                                    </select>
                                </div>

                                <div className="pl-field-group">
                                    <label className="pl-field-label">Discount Value (Percentage/Amount) <span className="req">*</span></label>
                                    <input
                                        type="number"
                                        className="pl-input"
                                        name="discount_value"
                                        value={formData.discount_value}
                                        onChange={handleChange}
                                        onFocus={handleNumericFocus}
                                        onBlur={handleDecimalBlur}
                                        placeholder="0.00"
                                        min="0"
                                        step="0.01"
                                        style={{ textAlign: 'right' }}
                                        required
                                    />
                                </div>

                                <div className="pl-field-group">
                                    <label className="pl-field-label">Max Discount Amount (For %)</label>
                                    <input
                                        type="number"
                                        className="pl-input"
                                        name="max_discount_amount"
                                        value={formData.max_discount_amount}
                                        onChange={handleChange}
                                        onFocus={handleNumericFocus}
                                        onBlur={handleDecimalBlur}
                                        placeholder="0.00"
                                        min="0"
                                        step="0.01"
                                        style={{ textAlign: 'right' }}
                                    />
                                </div>

                                <div className="pl-field-group">
                                    <label className="pl-field-label">Minimum Order Amount</label>
                                    <input
                                        type="number"
                                        className="pl-input"
                                        name="min_order_amount"
                                        value={formData.min_order_amount}
                                        onChange={handleChange}
                                        onFocus={handleNumericFocus}
                                        onBlur={handleDecimalBlur}
                                        placeholder="0.00"
                                        min="0"
                                        step="0.01"
                                        style={{ textAlign: 'right' }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="clp-section-card">
                        <div className="clp-section-header">
                            <div className="clp-section-header-left">
                                <div className="clp-section-number-badge">03</div>
                                <div className="clp-section-title-wrap">
                                    <h3 className="clp-section-title">Usage &amp; Validity</h3>
                                    <p className="clp-section-desc">Validity dates and limits</p>
                                </div>
                            </div>
                        </div>
                        <div className="clp-section-body">
                            <div className="pl-grid-2">
                                <div className="pl-field-group">
                                    <label className="pl-field-label">Valid From</label>
                                    <input
                                        type="date"
                                        className="pl-input"
                                        name="valid_from"
                                        value={formData.valid_from}
                                        onChange={handleChange}
                                        onClick={(e) => {
                                            try { e.target.showPicker(); } catch (err) { }
                                        }}
                                    />
                                </div>

                                <div className="pl-field-group">
                                    <label className="pl-field-label">Valid Upto</label>
                                    <input
                                        type="date"
                                        className="pl-input"
                                        name="valid_upto"
                                        value={formData.valid_upto}
                                        onChange={handleChange}
                                        onClick={(e) => {
                                            try { e.target.showPicker(); } catch (err) { }
                                        }}
                                    />
                                </div>

                                <div className="pl-field-group">
                                    <label className="pl-field-label">Maximum Use (0 for unlimited)</label>
                                    <input
                                        type="number"
                                        className="pl-input"
                                        name="maximum_use"
                                        value={formData.maximum_use}
                                        onChange={handleChange}
                                        onFocus={handleNumericFocus}
                                        onBlur={handleIntegerBlur}
                                        min="0"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                </form>
            </main>
        </div>
    );

    return (
        <>
            <style>{css}</style>
            {content}
        </>
    );
};

export default CouponModal;