import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";

const CreateBankAccount = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [loading, setLoading] = useState(false);
    const isSavingRef = React.useRef(false);

    useEffect(() => {
        const ret = location.state?.returnTo || location.state?.returnUrl;
        if (ret && ret !== location.pathname) {
            sessionStorage.setItem('bankAccountReturnState', JSON.stringify({
                returnTo: ret,
                targetField: location.state?.targetField
            }));
        }
    }, [location.state, location.pathname]);

    const [accounts, setAccounts] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [banksList, setBanksList] = useState([]);
    const [bankAccountTypes, setBankAccountTypes] = useState([]);
    const [bankAccountSubtypes, setBankAccountSubtypes] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            ...(token && { "Authorization": `Bearer ${token}` })
        };
        fetch(`${API_BASE_URL}/accounts`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setAccounts(Array.isArray(data) ? data : data.data || []))
            .catch(err => console.error("Error fetching accounts:", err));

        fetch(`${API_BASE_URL}/companies`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setCompanies(Array.isArray(data) ? data : data.data || []))
            .catch(err => console.error("Error fetching companies:", err));

        fetch(`${API_BASE_URL}/banks/`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setBanksList(Array.isArray(data) ? data : []))
            .catch(err => console.error("Error fetching banks:", err));

        fetch(`${API_BASE_URL}/bank-account-types/`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setBankAccountTypes(Array.isArray(data) ? data : []))
            .catch(err => console.error("Error fetching bank account types:", err));

        fetch(`${API_BASE_URL}/bank-account-subtypes/`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setBankAccountSubtypes(Array.isArray(data) ? data : []))
            .catch(err => console.error("Error fetching bank account subtypes:", err));
    }, []);

    const [formData, setFormData] = useState(() => {
        let initial = {
            account_name: "",
            company_account: "",
            company: "",
            bank: "",
            account_type: "",
            account_subtype: "",
            disabled: false,
            is_default_account: false,
            is_company_account: false,
            iban: "",
            branch_code: "",
            bank_account_no: "",
            last_integration_date: ""
        };
        const saved = sessionStorage.getItem('bankAccountFormDraft');
        if (saved) {
            try { initial = { ...initial, ...JSON.parse(saved) }; } catch (e) { }
            sessionStorage.removeItem('bankAccountFormDraft');
        }
        if (location.state && location.state.newBank) {
            initial.bank = location.state.newBank;
        }
        if (location.state && location.state.newAccount) {
            initial.company_account = location.state.newAccount;
        }
        if (location.state && location.state.newAccountType) {
            initial.account_type = location.state.newAccountType;
        }
        if (location.state && location.state.newAccountSubtype) {
            initial.account_subtype = location.state.newAccountSubtype;
        }
        return initial;
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (name === "company_account" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            navigate("/accounts/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        if (name === "company" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            navigate("/companies/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        if (name === "bank" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            sessionStorage.setItem('bankReturnUrl', location.pathname);
            navigate("/banks/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        if (name === "account_type" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            navigate("/bank-account-types/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        if (name === "account_subtype" && value === "CREATE_NEW") {
            sessionStorage.setItem('bankAccountFormDraft', JSON.stringify({ ...formData, [name]: "" }));
            navigate("/bank-account-subtypes/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSave = async () => {
        if (isSavingRef.current || loading) return;
        if (!formData.account_name || !formData.company_account || !formData.bank) {
            alert("Please fill in all required fields (Account Name, Company Account, Bank).");
            return;
        }

        isSavingRef.current = true;
        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        const payload = { ...formData };
        if (payload.last_integration_date === "") {
            payload.last_integration_date = null;
        }
        if (payload.company === "") {
            payload.company = null;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/bank-accounts/`, {
                method: "POST",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const responseData = await res.json();
                alert("Bank Account Created Successfully!");
                let savedReturn = null;
                try {
                    const raw = sessionStorage.getItem('bankAccountReturnState');
                    if (raw) savedReturn = JSON.parse(raw);
                } catch (e) { }
                sessionStorage.removeItem('bankAccountReturnState');
                const stateReturn = location.state?.returnTo || location.state?.returnUrl;
                const returnTarget = (stateReturn && stateReturn !== location.pathname) ? stateReturn : savedReturn?.returnTo;
                const targetField = location.state?.targetField || savedReturn?.targetField;
                if (returnTarget) {
                    navigate(returnTarget, {
                        state: {
                            newBankAccount: responseData.account_name || responseData.name,
                            targetField
                        }
                    });
                } else {
                    navigate('/bank-accounts');
                }
            } else {
                const err = await res.json();
                alert(`Failed to save: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error saving bank account:", error);
            alert("Network error while saving Bank Account.");
        } finally {
            isSavingRef.current = false;
            setLoading(false);
        }
    };

    // Scoped CSS exactly matching CreateShippingRule fonts and sizes
    const shippingRuleStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

    .bank-account-create-shell {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
        font-size: 13.5px !important;
    }

    /* Header matching CreateShippingRule (height 48px, padding 0 24px) */
    .bank-account-create-shell .clp-header,
    .bank-account-create-shell .cba-top-header {
        height: 48px !important;
        min-height: 48px !important;
        max-height: 48px !important;
        padding: 0 24px !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        flex-wrap: nowrap !important;
        gap: 12px !important;
        position: sticky !important;
        top: 0 !important;
        z-index: 100 !important;
        box-sizing: border-box !important;
        width: 100% !important;
    }

    .bank-account-create-shell .clp-header-left,
    .bank-account-create-shell .cba-header-left {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 12px !important;
        min-width: 0 !important;
        width: auto !important;
        max-width: none !important;
        flex: 1 1 auto !important;
        overflow: hidden !important;
        flex-wrap: nowrap !important;
    }

    .bank-account-create-shell .clp-title-row,
    .bank-account-create-shell .cba-title-row {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        gap: 10px !important;
        min-width: 0 !important;
        width: auto !important;
        flex: 1 1 auto !important;
        overflow: hidden !important;
        flex-wrap: nowrap !important;
    }

    .bank-account-create-shell .clp-header-actions,
    .bank-account-create-shell .cba-header-actions {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-end !important;
        gap: 8px !important;
        width: auto !important;
        max-width: none !important;
        flex: 0 0 auto !important;
        flex-shrink: 0 !important;
        flex-wrap: nowrap !important;
        margin-left: auto !important;
    }

    .bank-account-create-shell .save-text-desktop {
        display: inline !important;
    }
    .bank-account-create-shell .save-text-mobile {
        display: none !important;
    }

    @media (max-width: 768px) {
        .bank-account-create-shell .clp-header,
        .bank-account-create-shell .cba-top-header {
            height: 48px !important;
            min-height: 48px !important;
            max-height: 48px !important;
            padding: 0 12px !important;
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
            width: 100% !important;
        }
        .bank-account-create-shell .clp-header-left,
        .bank-account-create-shell .cba-header-left {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-start !important;
            flex-wrap: nowrap !important;
            width: auto !important;
            max-width: none !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            gap: 8px !important;
            overflow: hidden !important;
        }
        .bank-account-create-shell .clp-title-row,
        .bank-account-create-shell .cba-title-row {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            flex-wrap: nowrap !important;
            gap: 6px !important;
            min-width: 0 !important;
            width: auto !important;
            flex: 1 1 auto !important;
            overflow: hidden !important;
        }
        .bank-account-create-shell .clp-title,
        .bank-account-create-shell .cba-header-title {
            font-size: 13.5px !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            min-width: 0 !important;
            flex-shrink: 1 !important;
        }
        .bank-account-create-shell .clp-status-pill,
        .bank-account-create-shell .cba-status-pill {
            flex-shrink: 0 !important;
            white-space: nowrap !important;
            font-size: 9px !important;
            padding: 2px 6px !important;
            display: inline-flex !important;
            align-items: center !important;
        }
        .bank-account-create-shell .clp-header-actions,
        .bank-account-create-shell .cba-header-actions {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: flex-end !important;
            width: auto !important;
            max-width: none !important;
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
            gap: 6px !important;
            margin-left: auto !important;
        }
        .bank-account-create-shell .primary-btn-3d,
        .bank-account-create-shell .clp-save-btn-compact,
        .bank-account-create-shell .cba-save-btn {
            width: auto !important;
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
        }
        .bank-account-create-shell .save-text-desktop {
            display: none !important;
        }
        .bank-account-create-shell .save-text-mobile {
            display: inline !important;
        }
        .bank-account-create-shell .clp-save-btn-compact .button-inner {
            height: 25px !important;
            min-height: 25px !important;
            padding: 0 9px !important;
        }
        .bank-account-create-shell .clp-save-btn-compact .button-inner span {
            font-size: 10.5px !important;
            gap: 4px !important;
        }
    }

    @media (max-width: 480px) {
        .bank-account-create-shell .clp-header,
        .bank-account-create-shell .cba-top-header {
            height: 44px !important;
            min-height: 44px !important;
            max-height: 44px !important;
            padding: 0 8px !important;
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 6px !important;
            width: 100% !important;
        }
        .bank-account-create-shell .clp-header-left,
        .bank-account-create-shell .cba-header-left {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-start !important;
            flex-wrap: nowrap !important;
            width: auto !important;
            max-width: none !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            gap: 6px !important;
            overflow: hidden !important;
        }
        .bank-account-create-shell .uiverse-back-btn,
        .bank-account-create-shell .cba-back-btn {
            width: 78px !important;
            min-width: 78px !important;
            max-width: 78px !important;
            height: 26px !important;
            min-height: 26px !important;
            padding-right: 6px !important;
            flex-shrink: 0 !important;
            display: inline-flex !important;
        }
        .bank-account-create-shell .uiverse-back-btn .btn-label,
        .bank-account-create-shell .cba-back-btn .btn-label {
            font-size: 10px !important;
            line-height: 1 !important;
        }
        .bank-account-create-shell .uiverse-back-btn .green-box,
        .bank-account-create-shell .cba-back-btn .green-box {
            height: 20px !important;
            width: 20px !important;
            left: 2.5px !important;
            top: 2.5px !important;
            border-radius: 4px !important;
            padding-left: 4px !important;
        }
        .bank-account-create-shell .uiverse-back-btn .back-arrow-icon,
        .bank-account-create-shell .cba-back-btn .back-arrow-icon {
            width: 10px !important;
            height: 10px !important;
        }
        .bank-account-create-shell .clp-title-row,
        .bank-account-create-shell .cba-title-row {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            flex-wrap: nowrap !important;
            gap: 5px !important;
            min-width: 0 !important;
            width: auto !important;
            flex: 1 1 auto !important;
            overflow: hidden !important;
        }
        .bank-account-create-shell .clp-title,
        .bank-account-create-shell .cba-header-title {
            font-size: 12px !important;
            font-weight: 700 !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            min-width: 0 !important;
            flex-shrink: 1 !important;
        }
        .bank-account-create-shell .clp-status-pill,
        .bank-account-create-shell .cba-status-pill {
            font-size: 8.5px !important;
            padding: 1.5px 5.5px !important;
            flex-shrink: 0 !important;
            white-space: nowrap !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 4px !important;
        }
        .bank-account-create-shell .clp-status-dot {
            width: 4.5px !important;
            height: 4.5px !important;
            flex-shrink: 0 !important;
        }
        .bank-account-create-shell .clp-header-actions,
        .bank-account-create-shell .cba-header-actions {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: flex-end !important;
            width: auto !important;
            max-width: none !important;
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
            gap: 4px !important;
            margin-left: auto !important;
        }
        .bank-account-create-shell .primary-btn-3d,
        .bank-account-create-shell .clp-save-btn-compact,
        .bank-account-create-shell .cba-save-btn {
            width: auto !important;
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
            border-radius: 5px !important;
        }
        .bank-account-create-shell .clp-save-btn-compact .button-inner {
            height: 25px !important;
            min-height: 25px !important;
            padding: 0 8px !important;
            border-radius: 5px !important;
        }
        .bank-account-create-shell .clp-save-btn-compact .button-inner span {
            font-size: 10.5px !important;
            font-weight: 600 !important;
            gap: 3.5px !important;
        }
        .bank-account-create-shell .clp-save-btn-compact .button-inner span svg {
            width: 10px !important;
            height: 10px !important;
            flex-shrink: 0 !important;
        }
        .bank-account-create-shell .save-text-desktop {
            display: none !important;
        }
        .bank-account-create-shell .save-text-mobile {
            display: inline !important;
        }
    }

    /* Back Button: exact CreateShippingRule size (28px height, 94px width, 11px font) */
    .bank-account-create-shell .uiverse-back-btn {
        height: 28px !important;
        min-height: 28px !important;
        width: 94px !important;
        min-width: 94px !important;
        border-radius: 7px !important;
        padding-right: 10px !important;
        box-sizing: border-box !important;
    }
    .bank-account-create-shell .uiverse-back-btn .green-box {
        left: 2.5px !important;
        top: 2.5px !important;
        height: 21px !important;
        width: 21px !important;
        border-radius: 5px !important;
        padding-left: 4.5px !important;
    }
    .bank-account-create-shell .uiverse-back-btn:hover .green-box {
        width: calc(100% - 5px) !important;
    }
    .bank-account-create-shell .uiverse-back-btn .back-arrow-icon {
        width: 11px !important;
        height: 11px !important;
    }
    .bank-account-create-shell .uiverse-back-btn .btn-label {
        font-size: 11px !important;
        font-weight: 600 !important;
        font-family: 'DM Sans', sans-serif !important;
        line-height: 1 !important;
    }

    /* Page Title: exact CreateShippingRule size (14.5px 700 DM Sans) */
    .bank-account-create-shell .clp-title {
        font-size: 14.5px !important;
        font-weight: 700 !important;
        font-family: 'DM Sans', sans-serif !important;
        letter-spacing: -0.01em !important;
    }

    /* Status Pill: exact CreateShippingRule size (9.5px 700 uppercase, 2px 7px padding) */
    .bank-account-create-shell .clp-status-pill {
        padding: 2px 7px !important;
        font-size: 9.5px !important;
        font-weight: 700 !important;
        letter-spacing: 0.03em !important;
        text-transform: uppercase !important;
    }
    .bank-account-create-shell .clp-status-dot {
        width: 5px !important;
        height: 5px !important;
    }

    /* 3D Save Button: exact CreateShippingRule size (27px height, 0 11px padding, 11px 600 font) */
    .bank-account-create-shell .primary-btn-3d {
        border-radius: 6px !important;
    }
    .bank-account-create-shell .primary-btn-3d .button-inner,
    .bank-account-create-shell .clp-save-btn-compact .button-inner {
        height: 27px !important;
        min-height: 27px !important;
        padding: 0 11px !important;
        border-radius: 6px !important;
    }
    .bank-account-create-shell .primary-btn-3d .button-inner span,
    .bank-account-create-shell .clp-save-btn-compact .button-inner span {
        font-size: 11px !important;
        font-weight: 600 !important;
        gap: 5px !important;
        font-family: 'Inter', sans-serif !important;
        letter-spacing: -0.01em !important;
    }
    .bank-account-create-shell .primary-btn-3d .button-inner span svg,
    .bank-account-create-shell .clp-save-btn-compact .button-inner span svg {
        width: 12px !important;
        height: 12px !important;
    }

    /* Light Mode 3D Save Button Gradient (matching CreateShippingRule) */
    html[data-theme="light"] .bank-account-create-shell .clp-save-btn-compact .button-inner,
    [data-theme="light"] .bank-account-create-shell .clp-save-btn-compact .button-inner,
    :root:not([data-theme="dark"]) .bank-account-create-shell .clp-save-btn-compact .button-inner {
        background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.45) !important;
    }

    /* Section Card Header (matching CreateShippingRule: 13px title, 20px badge, 11px desc) */
    .bank-account-create-shell .clp-section-header {
        padding: 8px 18px !important;
    }
    .bank-account-create-shell .clp-section-number-badge {
        width: 20px !important;
        height: 20px !important;
        font-size: 10px !important;
        font-weight: 700 !important;
        border-radius: 5px !important;
        font-family: 'Inter', sans-serif !important;
    }
    .bank-account-create-shell .clp-section-title {
        font-size: 13px !important;
        font-weight: 700 !important;
        font-family: 'DM Sans', sans-serif !important;
    }
    .bank-account-create-shell .clp-section-desc {
        font-size: 11px !important;
        font-family: 'Inter', sans-serif !important;
    }

    /* Field Labels (matching CreateShippingRule: 11.5px 600) */
    .bank-account-create-shell .clp-label {
        font-size: 11.5px !important;
        font-weight: 600 !important;
        font-family: 'Inter', sans-serif !important;
        letter-spacing: 0.01em !important;
    }
    .bank-account-create-shell .clp-required-star {
        font-size: 11.5px !important;
        margin-left: 2px !important;
        color: #ef4444 !important;
    }

    /* Input Boxes & Dropdowns: exact CreateShippingRule size (32px height, 12px font, 7px radius, 0 10px padding) */
    .bank-account-create-shell .clp-input,
    .bank-account-create-shell .clp-select {
        height: 32px !important;
        padding: 0 10px !important;
        border-radius: 7px !important;
        font-size: 12px !important;
        font-family: 'Inter', sans-serif !important;
    }
    .bank-account-create-shell .clp-input:focus,
    .bank-account-create-shell .clp-select:focus {
        border-color: #3b82f6 !important;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
    }

    /* Checkbox & Helper Text sizes (matching CreateShippingRule: 15px box, 12px 600 label, 11px helper) */
    .bank-account-create-shell input[type="checkbox"] {
        width: 15px !important;
        height: 15px !important;
        accent-color: #2563eb !important;
        border-radius: 4px !important;
    }
    html[data-theme="dark"] .bank-account-create-shell input[type="checkbox"],
    [data-theme="dark"] .bank-account-create-shell input[type="checkbox"] {
        accent-color: #00A878 !important;
    }
    .bank-account-create-shell .bank-checkbox-label {
        font-size: 12px !important;
        font-weight: 600 !important;
        font-family: 'Inter', sans-serif !important;
    }
    .bank-account-create-shell .bank-helper-text {
        font-size: 11px !important;
        font-family: 'Inter', sans-serif !important;
        color: var(--clp-text-muted, #64748b) !important;
    }
    `;

    return (
        <>
            <style>{shippingRuleStyles}</style>
            <div className="clp-page bank-account-create-shell">
                {/* TOP HEADER */}
                <header className="clp-header cba-top-header" style={{ flexWrap: 'nowrap' }}>
                    <div className="clp-header-left cba-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn cba-back-btn"
                            onClick={() => {
                                let savedReturn = null;
                                try {
                                    const raw = sessionStorage.getItem('bankAccountReturnState');
                                    if (raw) savedReturn = JSON.parse(raw);
                                } catch (e) { }
                                sessionStorage.removeItem('bankAccountReturnState');
                                const stateReturn = location.state?.returnTo || location.state?.returnUrl;
                                const returnTarget = (stateReturn && stateReturn !== location.pathname) ? stateReturn : savedReturn?.returnTo;
                                navigate(returnTarget || '/bank-accounts');
                            }}
                            title="Go Back"
                        >
                            <div className="green-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div className="clp-title-row cba-title-row">
                            <h1 className="clp-title cba-header-title">
                                New {getDoctypeAlias('Bank Account')}
                            </h1>
                            <span className="clp-status-pill cba-status-pill">
                                <span className="clp-status-dot" />
                                Not Saved
                            </span>
                        </div>
                    </div>

                    <div className="clp-header-actions cba-header-actions" style={{ width: 'auto', flexShrink: 0 }}>
                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact cba-save-btn"
                            onClick={handleSave}
                            disabled={loading}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11, flexShrink: 0 }}>
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        <span className="save-text-desktop">{loading ? "Saving..." : "Save"}</span>
                                        <span className="save-text-mobile">{loading ? "Saving..." : "Save"}</span>
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </header>

                {/* WORKSPACE */}
                <div className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-main-content-layout">
                            <div className="clp-form-column">
                                <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} style={{ margin: 0, padding: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}>

                                    {/* 01: BASIC DETAILS */}
                                    <div className="clp-section-card" data-section-key="details" data-section-label="Details">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">01</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Details</h3>
                                                    <p className="clp-section-desc">Primary bank and linked account identification</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {/* Account Name */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        Account Name <span className="clp-required-star">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        name="account_name"
                                                        value={formData.account_name}
                                                        onChange={handleChange}
                                                        placeholder="Enter Account Name"
                                                        required
                                                    />
                                                </div>

                                                {/* Company Account */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        Company Account <span className="clp-required-star">*</span>
                                                    </label>
                                                    <select
                                                        className="clp-select"
                                                        name="company_account"
                                                        value={formData.company_account}
                                                        onChange={handleChange}
                                                        required
                                                    >
                                                        <option value="">Select Company Account...</option>
                                                        {formData.company_account && formData.company_account !== "CREATE_NEW" && !accounts.some(acc => (acc.name || acc.account_name || acc.id) === formData.company_account) && (
                                                            <option value={formData.company_account}>{formData.company_account}</option>
                                                        )}
                                                        {(Array.isArray(accounts) ? accounts : []).map((acc, aIdx) => (
                                                            <option key={acc.id || aIdx} value={acc.name || acc.account_name || acc.id}>
                                                                {acc.name || acc.account_name || acc.id}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "600", color: "var(--clp-primary)" }}>
                                                            + Create a new Account
                                                        </option>
                                                    </select>
                                                </div>

                                                {/* Bank */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        Bank <span className="clp-required-star">*</span>
                                                    </label>
                                                    <select
                                                        className="clp-select"
                                                        name="bank"
                                                        value={formData.bank}
                                                        onChange={handleChange}
                                                        required
                                                    >
                                                        <option value="">Select Bank...</option>
                                                        {formData.bank && formData.bank !== "CREATE_NEW" && !banksList.some(b => (b.bank_name || b.id) === formData.bank) && (
                                                            <option value={formData.bank}>{formData.bank}</option>
                                                        )}
                                                        {(Array.isArray(banksList) ? banksList : []).map((b, bIdx) => (
                                                            <option key={b.id || bIdx} value={b.bank_name || b.id}>
                                                                {b.bank_name || b.id}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "600", color: "var(--clp-primary)" }}>
                                                            + Create a new Bank
                                                        </option>
                                                    </select>
                                                </div>

                                                {/* Account Type */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Account Type</label>
                                                    <select
                                                        className="clp-select"
                                                        name="account_type"
                                                        value={formData.account_type}
                                                        onChange={handleChange}
                                                    >
                                                        <option value="">Select Account Type...</option>
                                                        {formData.account_type && formData.account_type !== "CREATE_NEW" && !bankAccountTypes.some(t => (t.account_type || t.id) === formData.account_type) && (
                                                            <option value={formData.account_type}>{formData.account_type}</option>
                                                        )}
                                                        {(Array.isArray(bankAccountTypes) ? bankAccountTypes : []).map((t, tIdx) => (
                                                            <option key={t.id || tIdx} value={t.account_type || t.id}>
                                                                {t.account_type || t.id}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "600", color: "var(--clp-primary)" }}>
                                                            + Create a new Account Type
                                                        </option>
                                                    </select>
                                                </div>

                                                {/* Account Subtype */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Account Subtype</label>
                                                    <select
                                                        className="clp-select"
                                                        name="account_subtype"
                                                        value={formData.account_subtype}
                                                        onChange={handleChange}
                                                    >
                                                        <option value="">Select Account Subtype...</option>
                                                        {formData.account_subtype && formData.account_subtype !== "CREATE_NEW" && !bankAccountSubtypes.some(s => (s.account_subtype || s.id) === formData.account_subtype) && (
                                                            <option value={formData.account_subtype}>{formData.account_subtype}</option>
                                                        )}
                                                        {(Array.isArray(bankAccountSubtypes) ? bankAccountSubtypes : []).map((s, sIdx) => (
                                                            <option key={s.id || sIdx} value={s.account_subtype || s.id}>
                                                                {s.account_subtype || s.id}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "600", color: "var(--clp-primary)" }}>
                                                            + Create a new Account Subtype
                                                        </option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 02: ACCOUNT DETAILS */}
                                    <div className="clp-section-card" data-section-key="account_details" data-section-label="Account Details">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">02</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">{getDoctypeAlias('Account')} Details</h3>
                                                    <p className="clp-section-desc">IBAN, branch code, and bank account number</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {/* IBAN */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">IBAN</label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        name="iban"
                                                        value={formData.iban}
                                                        onChange={handleChange}
                                                        placeholder="Enter IBAN"
                                                    />
                                                </div>

                                                {/* Branch Code */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Branch Code</label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        name="branch_code"
                                                        value={formData.branch_code}
                                                        onChange={handleChange}
                                                        placeholder="Enter Branch Code"
                                                    />
                                                </div>

                                                {/* Bank Account No */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Bank Account No</label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        name="bank_account_no"
                                                        value={formData.bank_account_no}
                                                        onChange={handleChange}
                                                        placeholder="Enter Bank Account No"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 03: SETTINGS & COMPANY LINK */}
                                    <div className="clp-section-card" data-section-key="settings" data-section-label="Settings">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">03</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Settings &amp; Company Link</h3>
                                                    <p className="clp-section-desc">Account status, reconciliation settings, and company association</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {/* Checkboxes Group */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label" style={{ marginBottom: '4px' }}>Account Status &amp; Type</label>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                                        <ToggleSwitch
                                                            id="bank_account_disabled"
                                                            name="disabled"
                                                            checked={formData.disabled}
                                                            onChange={handleChange}
                                                            label="Disabled"
                                                            labelClassName="bank-checkbox-label"
                                                        />

                                                        <ToggleSwitch
                                                            id="bank_account_default"
                                                            name="is_default_account"
                                                            checked={formData.is_default_account}
                                                            onChange={handleChange}
                                                            label="Is Default Account"
                                                            labelClassName="bank-checkbox-label"
                                                        />

                                                        <div>
                                                            <ToggleSwitch
                                                                id="bank_account_is_company"
                                                                name="is_company_account"
                                                                checked={formData.is_company_account}
                                                                onChange={handleChange}
                                                                label="Is Company Account"
                                                                labelClassName="bank-checkbox-label"
                                                            />
                                                            <div className="bank-helper-text" style={{ marginLeft: '42px', marginTop: '3px' }}>
                                                                Setting the account as a Company Account is necessary for Bank Reconciliation
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Company (if is_company_account) */}
                                                {formData.is_company_account && (
                                                    <div className="clp-form-group">
                                                        <label className="clp-label">Company</label>
                                                        <select
                                                            className="clp-select"
                                                            name="company"
                                                            value={formData.company || ""}
                                                            onChange={handleChange}
                                                        >
                                                            <option value="">Select Company...</option>
                                                            {formData.company && formData.company !== "CREATE_NEW" && !companies.some(comp => (comp.company_name || comp.id) === formData.company) && (
                                                                <option value={formData.company}>{formData.company}</option>
                                                            )}
                                                            {(Array.isArray(companies) ? companies : []).map(comp => (
                                                                <option key={comp.id} value={comp.company_name || comp.id}>
                                                                    {comp.company_name || comp.id}
                                                                </option>
                                                            ))}
                                                            <option value="CREATE_NEW" style={{ fontWeight: "600", color: "var(--clp-primary)" }}>
                                                                + Create a new Company
                                                            </option>
                                                        </select>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* 04: INTEGRATION DETAILS */}
                                    <div className="clp-section-card" data-section-key="integration_details" data-section-label="Integration Details">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">04</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">{getDoctypeAlias('Integration')} Details</h3>
                                                    <p className="clp-section-desc">External synchronization and integration scheduling</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Last Integration Date</label>
                                                    <input
                                                        type="date"
                                                        className="clp-input"
                                                        name="last_integration_date"
                                                        value={formData.last_integration_date || ""}
                                                        onChange={handleChange}
                                                    />
                                                    <div className="bank-helper-text" style={{ marginTop: '4px' }}>
                                                        Change this date manually to setup the next synchronization start date
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>



                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CreateBankAccount;