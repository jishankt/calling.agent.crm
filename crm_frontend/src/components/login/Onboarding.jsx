import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiArrowRight, FiArrowLeft, FiCheck, FiBriefcase, FiUsers,
    FiPhone, FiGlobe, FiUser, FiTarget, FiSkipForward,
    FiCheckCircle, FiMail, FiLock, FiBell, FiSmile
} from 'react-icons/fi';
import { API_BASE_URL } from '../../config';

/* ─── Animated background orbs ─── */
const BG_ORBS = [
    { size: 520, top: '-12%', left: '-10%', color: 'radial-gradient(circle, rgba(139,92,246,0.55) 0%, transparent 70%)', dur: 18 },
    { size: 420, top: '55%', left: '-8%', color: 'radial-gradient(circle, rgba(236,72,153,0.45) 0%, transparent 70%)', dur: 22 },
    { size: 480, top: '-8%', left: '60%', color: 'radial-gradient(circle, rgba(59,130,246,0.45) 0%, transparent 70%)', dur: 20 },
    { size: 360, top: '60%', left: '65%', color: 'radial-gradient(circle, rgba(16,185,129,0.4) 0%, transparent 70%)', dur: 25 },
    { size: 280, top: '30%', left: '40%', color: 'radial-gradient(circle, rgba(251,191,36,0.3) 0%, transparent 70%)', dur: 15 },
];

const SETUP_NODES = [
    { label: 'Customer', icon: <FiUsers size={22} /> },
    { label: 'Opportunity', icon: <FiBriefcase size={22} /> },
    { label: 'Lead', icon: <FiTarget size={22} /> },
];
const SETUP_MSGS = ['Connecting your data…', 'Building your pipeline…', 'Almost there…'];

const SetupLoader = () => {
    const [active, setActive] = React.useState(0);

    React.useEffect(() => {
        const id = setInterval(() => setActive(a => (a + 1) % 3), 800);
        return () => clearInterval(id);
    }, []);

    const positions = [
        { top: '14%', left: '50%' },
        { top: '77%', left: '78%' },
        { top: '77%', left: '22%' },
    ];

    return (
        <div style={{ textAlign: 'center' }}>
            <h2 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, marginBottom: 6 }}>
                Setting up your workspace
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', marginBottom: 40 }}>
                Just a moment while we get things ready…
            </p>

            {/* Cycle ring */}
            <div style={{ position: 'relative', width: 220, height: 220, margin: '0 auto 32px' }}>
                {/* Static dashed ring */}
                <div style={{
                    position: 'absolute', inset: 0, borderRadius: '50%',
                    border: '2px dashed rgba(255,255,255,0.12)'
                }} />
                {/* Spinning arc */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
                    style={{
                        position: 'absolute', inset: 0, borderRadius: '50%',
                        border: '2px solid transparent',
                        borderTopColor: 'rgba(102,126,234,0.8)',
                        borderRightColor: 'rgba(118,75,162,0.4)',
                    }}
                />
                {/* Nodes */}
                {SETUP_NODES.map((n, i) => (
                    <motion.div
                        key={i}
                        animate={active === i
                            ? { scale: [1, 1.15, 1], boxShadow: ['0 0 0 0px rgba(102,126,234,0.4)', '0 0 0 10px rgba(102,126,234,0)', '0 0 0 0px rgba(102,126,234,0)'] }
                            : { scale: 1 }
                        }
                        transition={{ duration: 0.6 }}
                        style={{
                            position: 'absolute',
                            top: positions[i].top, left: positions[i].left,
                            transform: 'translate(-50%, -50%)',
                            width: 64, height: 64, borderRadius: '50%',
                            background: active === i
                                ? 'linear-gradient(135deg, rgba(102,126,234,0.5), rgba(118,75,162,0.5))'
                                : 'rgba(255,255,255,0.08)',
                            border: `1.5px solid ${active === i ? 'rgba(102,126,234,0.8)' : 'rgba(255,255,255,0.15)'}`,
                            display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontSize: 11, fontWeight: 600,
                            gap: 3, transition: 'background 0.3s, border 0.3s',
                        }}
                    >
                        {n.icon}
                        {n.label}
                    </motion.div>
                ))}
            </div>

            {/* Dots */}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                {[0, 1, 2].map(i => (
                    <motion.div key={i}
                        animate={{ scale: active === i ? [1, 1.4, 1] : 1 }}
                        transition={{ duration: 0.5 }}
                        style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: active === i ? '#667eea' : 'rgba(255,255,255,0.25)',
                            transition: 'background 0.3s'
                        }}
                    />
                ))}
            </div>
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.75rem', marginTop: 14 }}>
                {SETUP_MSGS[active]}
            </p>
        </div>
    );
};

const Onboarding = () => {
    const locationHook = useLocation();
    const navigate = useNavigate();
    const { user_id, email } = locationHook.state || {};
    const hasFetchedOtp = useRef(false);
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // 🌟 NEW OTP STATES 🌟
    const [otp, setOtp] = useState('');
    const [verifyingOtp, setVerifyingOtp] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [showSetup, setShowSetup] = useState(false);

    const [formData, setFormData] = useState({
        companyName: '',
        location: '',
        businessModel: '',
        companySize: '',
        mobile: '',
        industry: '',
        position: '',
        primaryGoal: ''
    });

    const businessModels = ['B2B', 'B2C', 'Both', 'Marketplace'];
    const companySizes = ['Just me', '2-5', '6-20', '21-50', '51-200', '200+'];
    const industries = ['SaaS', 'E-commerce', 'Healthcare', 'Finance', 'Education', 'Manufacturing', 'Retail', 'Other'];
    const positions = ['Founder', 'CEO', 'CTO', 'Product Manager', 'Marketing Lead', 'Sales Lead', 'Developer', 'Other'];
    const goals = ['Grow Revenue', 'Save Time', 'Scale Operations', 'Improve Team', 'Launch Product', 'Enter Market'];

    const [countries, setCountries] = useState([]);
    const [selectedPhoneCode, setSelectedPhoneCode] = useState('+91');


    useEffect(() => {
        const sendInitialOtp = async () => {
            if (!email || hasFetchedOtp.current) return;

            hasFetchedOtp.current = true;

            try {
                await axios.post(`${API_BASE_URL}/auth/send-otp`, { email: email });
                console.log("OTP requested successfully");
            } catch (error) {
                console.error("Failed to send initial OTP", error);
                // hasFetchedOtp.current = false; 
            }
        };

        sendInitialOtp();
    }, [email]);

    useEffect(() => {
        const fetchCountries = async () => {
            const fallbackCountries = [
                { id: 1, country_name: "India", phone_code: "+91" },
                { id: 2, country_name: "United States", phone_code: "+1" },
                { id: 3, country_name: "United Arab Emirates", phone_code: "+971" },
                { id: 4, country_name: "United Kingdom", phone_code: "+44" },
                { id: 5, country_name: "Australia", phone_code: "+61" },
                { id: 6, country_name: "Canada", phone_code: "+1" }
            ];

            try {
                const token = localStorage.getItem('access_token');
                const headers = token ? { Authorization: `Bearer ${token}` } : {};

                const response = await axios.get(`${API_BASE_URL}/countries`, { headers });

                if (Array.isArray(response.data) && response.data.length > 0) {
                    setCountries(response.data);
                } else {
                    console.warn("Countries list is empty in database. Using fallback data.");
                    setCountries(fallbackCountries);
                }
            } catch (error) {
                console.error("Error fetching countries API:", error);
                setCountries(fallbackCountries);
            }
        };
        fetchCountries();
    }, []);





    // 🌟 SHIFTED STEP VALIDATION (+1) 🌟
    const isStepValid = () => {
        if (step === 1) return otp.length >= 4; // OTP Validation
        if (step === 2) return formData.companyName && formData.businessModel;
        if (step === 3) return formData.companySize;
        if (step === 4) return formData.mobile;
        if (step === 5) return formData.industry;
        if (step === 6) return formData.position;
        if (step === 7) return formData.primaryGoal;
        return true;
    };
    // ELEVEN   

    // 🌟 SHIFTED MAX STEPS TO 7 🌟
    const handleNext = () => step < 7 && setStep(step + 1);
    const handleBack = () => step > 1 && setStep(step - 1);
    const handleSkip = () => step < 7 && setStep(step + 1);

    // 🌟 NEW OTP VERIFICATION FUNCTION 🌟
    const handleVerifyOTP = async () => {
        if (!otp || otp.length !== 6) {
            alert("Please enter a valid 6-digit OTP");
            return;
        }

        setVerifyingOtp(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/auth/verify-otp`, {
                email: email,
                otp: otp
            });

            if (response.data.status === 'success') {
                setIsEmailVerified(true);
                setVerifyingOtp(false);
                handleNext();
            }
        } catch (error) {
            alert("Invalid OTP. Please try again.");
            setVerifyingOtp(false);
            setOtp('');
        }
    };

    const handleResendOTP = async () => {
        try {
            await axios.post(`${API_BASE_URL}/auth/send-otp`, { email: email });
            alert("A new OTP has been sent to your email!");
        } catch (error) {
            alert("Failed to resend OTP. Try again later.");
        }
    };


    const handleSubmit = async () => {
        setShowSetup(true);
        setLoading(true);
        try {
            const payload = {
                user_id: user_id,
                company_name: formData.companyName || "",
                location: formData.location || "",
                business_model: formData.businessModel || "",
                company_size: formData.companySize || "",
                mobile: formData.mobile || "",
                industry: formData.industry || "",
                position: formData.position || "",
                primary_goal: formData.primaryGoal || "Not Specified",
                company_website: "",
                current_workflow: "",
                team_structure: "",
                first_name: "User",
                last_name: "",
                password: "defaultPassword123",
                employee_type: "Full-time",
                role: "admin"
            };

            const response = await axios.put(`${API_BASE_URL}/auth/complete-onboarding`, payload);

            if (response.data.status === 'success') {
                localStorage.setItem('token', response.data.access_token);
                localStorage.setItem('access_token', response.data.access_token);
                const userIdVal = user_id || "0";
                const decoded = JSON.parse(atob(response.data.access_token.split('.')[1]));
                setTimeout(() => navigate(`/users/${userIdVal}`, { state: { showPasswordPrompt: !decoded.has_password } }), 2000);
            }
        } catch (error) {
            setShowSetup(false);
            alert("Submission failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f0c29 0%, #1a1040 40%, #0d1b4b 70%, #0f0c29 100%)',
            fontFamily: "'Inter', -apple-system, sans-serif",
            position: 'relative',
            overflow: 'hidden'
        }}>

            {/* ── Animated aurora orbs ── */}
            {BG_ORBS.map((orb, i) => (
                <motion.div
                    key={i}
                    animate={{
                        x: [0, 30, -20, 15, 0],
                        y: [0, -25, 20, -10, 0],
                        scale: [1, 1.08, 0.95, 1.04, 1],
                    }}
                    transition={{
                        duration: orb.dur,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: i * 1.2,
                    }}
                    style={{
                        position: 'absolute',
                        width: orb.size,
                        height: orb.size,
                        top: orb.top,
                        left: orb.left,
                        background: orb.color,
                        borderRadius: '50%',
                        filter: 'blur(60px)',
                        pointerEvents: 'none',
                        zIndex: 0,
                    }}
                />
            ))}

            {/* ── Fine dot-grid overlay ── */}
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
                pointerEvents: 'none',
                zIndex: 1,
            }} />

            {/* ── Grain noise texture (SVG filter) ── */}
            <svg style={{ position: 'absolute', width: 0, height: 0 }}>
                <filter id="grain">
                    <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="4" stitchTiles="stitch" />
                    <feColorMatrix type="saturate" values="0" />
                    <feBlend in="SourceGraphic" mode="multiply" />
                </filter>
            </svg>
            <div style={{
                position: 'absolute',
                inset: 0,
                filter: 'url(#grain)',
                opacity: 0.04,
                pointerEvents: 'none',
                zIndex: 2,
            }} />

            {/* ── Diagonal light sweep ── */}
            <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear', repeatDelay: 6 }}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '35%',
                    height: '100%',
                    background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.035) 50%, transparent 60%)',
                    pointerEvents: 'none',
                    zIndex: 3,
                    transform: 'skewX(-15deg)',
                }}
            />

            {/* ── Floating glassy particles ── */}
            {[...Array(12)].map((_, i) => (
                <motion.div
                    key={`p-${i}`}
                    animate={{
                        y: [0, -80 - i * 10, 0],
                        x: [0, (i % 2 === 0 ? 1 : -1) * (15 + i * 4), 0],
                        opacity: [0.15, 0.55, 0.15],
                    }}
                    transition={{
                        duration: 6 + i * 0.8,
                        repeat: Infinity,
                        delay: i * 0.5,
                        ease: 'easeInOut',
                    }}
                    style={{
                        position: 'absolute',
                        width: 4 + (i % 3) * 3,
                        height: 4 + (i % 3) * 3,
                        borderRadius: '50%',
                        background: ['#a78bfa', '#f472b6', '#60a5fa', '#34d399', '#fbbf24'][i % 5],
                        top: `${8 + (i * 7.5) % 85}%`,
                        left: `${5 + (i * 8.3) % 90}%`,
                        boxShadow: `0 0 8px 2px ${['#a78bfa', '#f472b6', '#60a5fa', '#34d399', '#fbbf24'][i % 5]}`,
                        pointerEvents: 'none',
                        zIndex: 4,
                    }}
                />
            ))}

            <div style={{
                maxWidth: '1200px',
                margin: '0 auto',
                padding: '40px 24px',
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 10,
            }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{ width: '100%', maxWidth: '420px' }}
                >
                    {/* 🌟 PROGRESS CIRCLES (UPDATED TO 7 STEPS) 🌟 */}
                    <div style={{ marginBottom: '48px' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '12px',
                            marginBottom: '16px'
                        }}>
                            {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                                <motion.div
                                    key={s}
                                    animate={{
                                        scale: s === step ? 1.2 : 1,
                                        background: s === step ? '#ffffff' : s < step ? '#ffffff' : 'rgba(255,255,255,0.3)'
                                    }}
                                    style={{
                                        width: s === step ? '12px' : '8px',
                                        height: s === step ? '12px' : '8px',
                                        borderRadius: '50%',
                                        background: s <= step ? '#ffffff' : 'rgba(255,255,255,0.3)',
                                        transition: 'all 0.3s'
                                    }}
                                />
                            ))}
                        </div>
                        <p style={{
                            textAlign: 'center',
                            color: 'rgba(255,255,255,0.8)',
                            fontSize: '0.72rem',
                            letterSpacing: '1px',
                            textTransform: 'uppercase'
                        }}>
                            {step === 1 && "Verify your email"}
                            {step === 2 && "Let's start with basics"}
                            {step === 3 && "Tell us about your team"}
                            {step === 4 && "How to reach you"}
                            {step === 5 && "Your industry"}
                            {step === 6 && "Your role"}
                            {step === 7 && "Almost done!"}
                        </p>
                    </div>

                    {/* Main Card */}
                    <motion.div
                        style={{
                            background: 'rgba(255, 255, 255, 0.97)',
                            borderRadius: '32px',
                            padding: '32px',
                            minHeight: '520px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            boxShadow: '0 24px 64px -12px rgba(0,0,0,0.45)',
                            backdropFilter: 'blur(20px)',
                        }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={step}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                                style={{ display: 'flex', flexDirection: 'column', flex: 1 }}
                            >
                                {/* 🌟 NEW STEP 1: OTP VERIFICATION 🌟 */}
                                {step === 1 && (
                                    <div>
                                        <div style={{ marginBottom: '32px' }}>
                                            <div style={{
                                                width: '48px', height: '48px',
                                                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                                borderRadius: '16px', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
                                            }}>
                                                <FiMail size={24} color="white" />
                                            </div>
                                            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
                                                Check your email
                                            </h2>
                                            <p style={{ color: '#64748b', fontSize: '0.8rem' }}>
                                                We've sent a 6-digit verification code to your email address.
                                            </p>
                                        </div>

                                        <div>
                                            <label style={{ fontWeight: 500, marginBottom: '8px', display: 'block', color: '#475569', fontSize: '0.85rem' }}>
                                                Verification Code <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="0 0 0 0 0 0"
                                                value={otp}
                                                maxLength={6}
                                                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                                                style={{
                                                    width: '100%',
                                                    padding: '16px',
                                                    border: '1px solid #e2e8f0',
                                                    borderRadius: '12px',
                                                    fontSize: '1.4rem',
                                                    letterSpacing: '8px',
                                                    textAlign: 'center',
                                                    fontWeight: 600,
                                                    transition: 'all 0.3s',
                                                    outline: 'none',
                                                    background: 'white',
                                                    boxSizing: 'border-box'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                            />
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Didn't receive the code?</span>
                                                <button onClick={handleResendOTP} style={{ background: 'none', border: 'none', color: '#667eea', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                                                    Resend OTP
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* 🌟 SHIFTED STEP 2: COMPANY DETAILS 🌟 */}
                                {step === 2 && (
                                    <div>
                                        <div style={{ marginBottom: '32px' }}>
                                            <div style={{
                                                width: '48px', height: '48px',
                                                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                                borderRadius: '16px', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
                                            }}>
                                                <FiBriefcase size={24} color="white" />
                                            </div>
                                            <h2 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
                                                Company details
                                            </h2>
                                            <p style={{ color: '#64748b', fontSize: '0.75rem' }}>
                                                Tell us about your organization
                                            </p>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                            <div>
                                                <label style={{ fontWeight: 500, marginBottom: '8px', display: 'block', color: '#475569' }}>
                                                    Company name <span style={{ color: '#ef4444' }}>*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Acme Inc."
                                                    value={formData.companyName}
                                                    onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                                                    style={{
                                                        width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0',
                                                        borderRadius: '12px', fontSize: '0.82rem', transition: 'all 0.3s',
                                                        outline: 'none', boxSizing: 'border-box',
                                                    }}
                                                    onFocus={(e) => e.target.style.borderColor = '#667eea'}
                                                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                                />
                                            </div>



                                            <div>
                                                <label style={{ fontWeight: 500, marginBottom: '8px', display: 'block', color: '#475569' }}>
                                                    Location
                                                </label>
                                                <select
                                                    value={formData.location}
                                                    onChange={e => {
                                                        const selectedCountry = countries.find(c => c.country_name === e.target.value);
                                                        setFormData({ ...formData, location: e.target.value });
                                                        if (selectedCountry) setSelectedPhoneCode(selectedCountry.phone_code);
                                                    }}
                                                    style={{
                                                        width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0',
                                                        borderRadius: '12px', fontSize: '0.82rem', background: 'white',
                                                        cursor: 'pointer', outline: 'none', boxSizing: 'border-box',
                                                    }}
                                                >
                                                    <option value="">Select your country</option>
                                                    {countries.map((c) => (
                                                        <option key={c.id} value={c.country_name}>{c.country_name}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label style={{ fontWeight: 500, marginBottom: '8px', display: 'block', color: '#475569' }}>
                                                    Business model <span style={{ color: '#ef4444' }}>*</span>
                                                </label>
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                                                    {businessModels.map((model, idx) => (
                                                        <motion.div
                                                            key={idx}
                                                            whileHover={{ scale: 1.02 }}
                                                            whileTap={{ scale: 0.98 }}
                                                            onClick={() => setFormData({ ...formData, businessModel: model })}
                                                            style={{
                                                                padding: '12px', textAlign: 'center', borderRadius: '12px',
                                                                border: formData.businessModel === model ? '2px solid #667eea' : '1px solid #e2e8f0',
                                                                background: formData.businessModel === model ? '#f0f4ff' : 'white',
                                                                cursor: 'pointer', fontWeight: formData.businessModel === model ? 600 : 500,
                                                                color: formData.businessModel === model ? '#667eea' : '#475569',
                                                                transition: 'all 0.2s'
                                                            }}
                                                        >
                                                            {model}
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* 🌟 SHIFTED STEP 3: TEAM SIZE 🌟 */}
                                {step === 3 && (
                                    <div>
                                        <div style={{ marginBottom: '32px' }}>
                                            <div style={{
                                                width: '48px', height: '48px',
                                                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                                borderRadius: '16px', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
                                            }}>
                                                <FiUsers size={24} color="white" />
                                            </div>
                                            <h2 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>Team size</h2>
                                            <p style={{ color: '#64748b', fontSize: '0.75rem' }}>How many people are in your company?</p>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                                            {companySizes.map((size, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => setFormData({ ...formData, companySize: size })}
                                                    style={{
                                                        padding: '14px', textAlign: 'center', borderRadius: '12px',
                                                        border: formData.companySize === size ? '2px solid #667eea' : '1px solid #e2e8f0',
                                                        background: formData.companySize === size ? '#f0f4ff' : 'white',
                                                        cursor: 'pointer', fontWeight: formData.companySize === size ? 600 : 500,
                                                        color: formData.companySize === size ? '#667eea' : '#475569'
                                                    }}
                                                >
                                                    {size}
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* 🌟 SHIFTED STEP 4: CONTACT INFO 🌟 */}
                                {step === 4 && (
                                    <div>
                                        <div style={{ marginBottom: '32px' }}>
                                            <div style={{
                                                width: '48px', height: '48px',
                                                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                                borderRadius: '16px', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
                                            }}>
                                                <FiPhone size={24} color="white" />
                                            </div>
                                            <h2 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>Contact information</h2>
                                            <p style={{ color: '#64748b', fontSize: '0.75rem' }}>We'll send important updates here</p>
                                        </div>
                                        <div>
                                            <label style={{ fontWeight: 500, marginBottom: '8px', display: 'block', color: '#475569' }}>Mobile number</label>
                                            <div style={{ display: 'flex', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                                                <span style={{ padding: '12px 16px', background: '#f8fafc', borderRight: '1px solid #e2e8f0', color: '#475569' }}>
                                                    {selectedPhoneCode}
                                                </span>
                                                <input
                                                    type="tel"
                                                    placeholder="Enter your mobile number"
                                                    value={formData.mobile}
                                                    onChange={e => setFormData({ ...formData, mobile: e.target.value })}
                                                    style={{ flex: 1, padding: '12px 16px', border: 'none', outline: 'none', fontSize: '1rem' }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* 🌟 SHIFTED STEP 5: INDUSTRY 🌟 */}
                                {step === 5 && (
                                    <div>
                                        <div style={{ marginBottom: '32px' }}>
                                            <div style={{
                                                width: '48px', height: '48px',
                                                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                                borderRadius: '16px', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
                                            }}>
                                                <FiGlobe size={24} color="white" />
                                            </div>
                                            <h2 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>Industry</h2>
                                            <p style={{ color: '#64748b', fontSize: '0.75rem' }}>Which industry do you work in?</p>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                                            {industries.map((ind, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => setFormData({ ...formData, industry: ind })}
                                                    style={{
                                                        padding: '12px', textAlign: 'center', borderRadius: '12px',
                                                        border: formData.industry === ind ? '2px solid #667eea' : '1px solid #e2e8f0',
                                                        background: formData.industry === ind ? '#f0f4ff' : 'white',
                                                        cursor: 'pointer', fontWeight: formData.industry === ind ? 600 : 500,
                                                        color: formData.industry === ind ? '#667eea' : '#475569'
                                                    }}
                                                >
                                                    {ind}
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* 🌟 SHIFTED STEP 6: ROLE 🌟 */}
                                {/* 🌟 SHIFTED STEP 6: ROLE (Cleaned Up) 🌟 */}
                                {step === 6 && (
                                    <div>
                                        <div style={{ marginBottom: '32px' }}>
                                            <div style={{
                                                width: '48px', height: '48px',
                                                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                                borderRadius: '16px', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
                                            }}>
                                                <FiUser size={24} color="white" />
                                            </div>
                                            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>Your role</h2>
                                            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '24px' }}>What's your position in the company?</p>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                                            {positions.map((pos, idx) => (
                                                <motion.button
                                                    key={idx}
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => setFormData({ ...formData, position: pos, designation: pos })}
                                                    style={{
                                                        padding: '12px', textAlign: 'center', borderRadius: '8px',
                                                        border: formData.position === pos ? '2px solid #764ba2' : '1px solid #e2e8f0',
                                                        background: formData.position === pos ? '#f3e8ff' : 'white',
                                                        cursor: 'pointer', fontWeight: 600,
                                                        color: formData.position === pos ? '#764ba2' : '#475569',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    {pos}
                                                </motion.button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* 🌟 SHIFTED STEP 7: GOAL 🌟 */}
                                {step === 7 && (
                                    <div>
                                        <div style={{ marginBottom: '32px' }}>
                                            <div style={{
                                                width: '48px', height: '48px',
                                                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                                borderRadius: '16px', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
                                            }}>
                                                <FiTarget size={24} color="white" />
                                            </div>
                                            <h2 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>Your goal</h2>
                                            <p style={{ color: '#64748b', fontSize: '0.75rem' }}>What would you like to achieve?</p>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                                            {goals.map((goal, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => setFormData({ ...formData, primaryGoal: goal })}
                                                    style={{
                                                        padding: '14px', textAlign: 'center', borderRadius: '12px',
                                                        border: formData.primaryGoal === goal ? '2px solid #667eea' : '1px solid #e2e8f0',
                                                        background: formData.primaryGoal === goal ? '#f0f4ff' : 'white',
                                                        cursor: 'pointer', fontWeight: formData.primaryGoal === goal ? 600 : 500,
                                                        color: formData.primaryGoal === goal ? '#667eea' : '#475569'
                                                    }}
                                                >
                                                    {goal}
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Navigation Buttons */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginTop: 'auto',
                                    paddingTop: '32px',
                                    gap: '12px'
                                }}>
                                    {/* 🌟 USER CANNOT GO BACK TO OTP PAGE ONCE VERIFIED 🌟 */}
                                    {step > 2 && (
                                        <motion.button
                                            whileHover={{ x: -2 }}
                                            onClick={handleBack}
                                            style={{
                                                padding: '10px 20px',
                                                background: 'transparent',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '40px',
                                                color: '#64748b',
                                                cursor: 'pointer',
                                                fontSize: '0.75rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }}
                                        >
                                            <FiArrowLeft size={16} /> Back
                                        </motion.button>
                                    )}

                                    <div style={{ marginLeft: step <= 2 ? 'auto' : '0', display: 'flex', gap: '12px' }}>
                                        {/* 🌟 OTP (STEP 1) CANNOT BE SKIPPED 🌟 */}
                                        {step > 1 && step < 7 && (
                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                onClick={handleSkip}
                                                style={{
                                                    padding: '10px 24px',
                                                    background: 'transparent',
                                                    border: '1px solid #e2e8f0',
                                                    borderRadius: '40px',
                                                    color: '#64748b',
                                                    cursor: 'pointer',
                                                    fontSize: '0.75rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px'
                                                }}
                                            >
                                                <FiSkipForward size={16} /> Skip
                                            </motion.button>
                                        )}

                                        {step < 7 ? (
                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                // 🌟 DYNAMIC ONCLICK: VERIFY OTP OR GO NEXT 🌟
                                                onClick={() => {
                                                    if (step === 1) {
                                                        handleVerifyOTP();
                                                    } else {
                                                        handleNext();
                                                    }
                                                }}
                                                disabled={!isStepValid() || verifyingOtp}
                                                style={{
                                                    padding: '10px 32px',
                                                    background: (!isStepValid() || verifyingOtp) ? '#cbd5e1' : 'linear-gradient(135deg, #667eea, #764ba2)',
                                                    border: 'none',
                                                    borderRadius: '40px',
                                                    color: 'white',
                                                    cursor: (!isStepValid() || verifyingOtp) ? 'not-allowed' : 'pointer',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px'
                                                }}
                                            >
                                                {verifyingOtp ? "Verifying..." : "Continue"} <FiArrowRight size={16} />
                                            </motion.button>
                                        ) : (
                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={handleSubmit}
                                                disabled={loading}
                                                style={{
                                                    padding: '10px 32px',
                                                    background: loading ? '#cbd5e1' : 'linear-gradient(135deg, #10b981, #059669)',
                                                    border: 'none',
                                                    borderRadius: '40px',
                                                    color: 'white',
                                                    cursor: loading ? 'not-allowed' : 'pointer',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px'
                                                }}
                                            >
                                                {loading ? (
                                                    <>
                                                        <motion.div
                                                            animate={{ rotate: 360 }}
                                                            transition={{ duration: 1, repeat: Infinity }}
                                                            style={{ width: '16px', height: '16px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%' }}
                                                        />
                                                        Setting up...
                                                    </>
                                                ) : (
                                                    <>
                                                        <FiCheckCircle size={16} /> Get Started
                                                    </>
                                                )}
                                            </motion.button>
                                        )}
                                    </div>
                                </div>

                                {/* Optional hint */}
                                {step > 1 && step !== 7 && (
                                    <p style={{
                                        textAlign: 'center',
                                        marginTop: '24px',
                                        fontSize: '0.65rem',
                                        color: '#94a3b8',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '4px'
                                    }}>
                                        <FiSmile size={12} /> This step is optional - feel free to skip
                                    </p>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                </motion.div>
            </div>
            {showSetup && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{
                        position: 'fixed', inset: 0, zIndex: 999,
                        background: 'linear-gradient(135deg, #0f0c29 0%, #1a1040 40%, #0d1b4b 70%, #0f0c29 100%)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: "'Inter', sans-serif"
                    }}
                >
                    <SetupLoader />
                </motion.div>
            )}
        </div>
    );
};

export default Onboarding;