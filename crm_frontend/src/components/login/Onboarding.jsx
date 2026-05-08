

import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiArrowRight,
    FiArrowLeft,
    FiCheck,
    FiFastForward
} from 'react-icons/fi';
import { API_BASE_URL } from '../../config';

const Onboarding = () => {
    const locationHook = useLocation();
    const navigate = useNavigate();
    const { user_id } = locationHook.state || {};

    const primaryColor = '#635BFF';
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        companyName: '',
        companyWebsite: '',
        location: '',
        businessModel: '',
        currentWorkflow: '',
        teamStructure: '',
        companySize: '',
        mobile: '',
        industry: '',
        position: '',
        primaryGoal: ''
    });

    const businessModels = ['B2B', 'B2C', 'Both', 'Marketplace'];
    const workflows = ['Excel / Sheets', 'Manual', 'Another CRM', 'None'];
    const teams = ['Sales', 'Marketing', 'Customer Support', 'Operations', 'Full Company'];
    const companySizes = ['Just me', '2-5', '6-50', '51-100', '101-250', '250+'];
    const industries = ['IT', 'Construction', 'Ecommerce', 'Finance', 'Healthcare', 'Retail'];
    const positions = ['Owner', 'C-level', 'Sales Manager', 'IT Specialist', 'HR', 'Other'];
    const goals = ['Increase Sales', 'Manage Projects', 'Build Websites', 'Automation', 'Improve Support', 'Market Expansion'];

    const isStepComplete = () => {
        switch (step) {
            case 1: return formData.companyName && formData.businessModel;
            case 2: return formData.companySize !== '';
            case 3: return formData.mobile.length >= 10;
            case 4: return formData.industry !== '';
            case 5: return formData.position !== '';
            default: return true;
        }
    };

    const handleNext = () => step < 6 && setStep(step + 1);
    const handleBack = () => step > 1 && setStep(step - 1);
    const handleSkip = () => step < 6 ? setStep(step + 1) : handleSubmit('Skipped');

    const handleSubmit = async (finalGoal) => {
        try {
            const payload = {
                user_id: user_id,
                company_name: formData.companyName || "",
                location: formData.location || "",
                business_model: formData.businessModel || "",
                current_workflow: formData.currentWorkflow || "",
                team_structure: formData.teamStructure || "",
                company_website: formData.companyWebsite || "",
                mobile: formData.mobile || "",
                company_size: formData.companySize || "",
                industry: formData.industry || "",
                position: formData.position || "",
                primary_goal: finalGoal || "Not Specified",
                first_name: "User",
                last_name: "",
                password: "defaultPassword123",
                employee_type: "Full-time"
            };

            const response = await axios.put(`${API_BASE_URL}/auth/complete-onboarding`, payload);

            if (response.data.status === 'success') {
                confetti({
                    particleCount: 150,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: [primaryColor, '#22c55e', '#ffffff']
                });

                localStorage.setItem('token', response.data.access_token);
                localStorage.setItem('access_token', response.data.access_token);
                if (response.data.company_name) {
                    localStorage.setItem('setup_company_name', response.data.company_name);
                }

                setTimeout(() => {
                    navigate('/dashboard');
                }, 2000);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Submission failed.");
        }
    };

    const SelectionCard = ({ title, selected, onClick }) => (
        <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={onClick}
            style={{
                border: selected ? `2px solid ${primaryColor}` : '1px solid #e5e7eb',
                background: selected ? '#f5f7ff' : '#fff',
                borderRadius: '16px',
                padding: '24px',
                cursor: 'pointer',
                transition: '0.2s',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: selected ? '0 8px 20px rgba(99,91,255,0.1)' : 'none'
            }}
        >
            <span style={{ fontWeight: 600, color: '#111827', fontSize: '1.1rem' }}>{title}</span>
            {selected && <FiCheck color={primaryColor} size={22} />}
        </motion.div>
    );

    return (
        <div className="vh-100 d-flex align-items-center justify-content-center" style={{
            background: 'linear-gradient(135deg, #f8faff 0%, #eef2ff 100%)',
            fontFamily: 'Inter, sans-serif',
            overflow: 'hidden'
        }}>
            <div className="container-fluid" style={{ maxWidth: '1100px' }}> {/* Increased Container Width */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{
                        background: '#fff',
                        borderRadius: '32px',
                        padding: '60px', /* Increased Padding */
                        boxShadow: '0 30px 60px rgba(0,0,0,0.08)',
                        border: '1px solid #f1f5f9'
                    }}
                >
                    {/* Progress Header */}
                    <div className="mb-5">
                        <div className="d-flex justify-content-between align-items-end mb-3">
                            <div>
                                <h6 className="text-uppercase tracking-wider text-muted mb-1" style={{ fontSize: '0.75rem', fontWeight: 800 }}>Onboarding Status</h6>
                                <span className="fw-bold h5 mb-0" style={{ color: primaryColor }}>Step {step} of 6</span>
                            </div>
                            <span className="fw-bold text-muted">{Math.round((step / 6) * 100)}% Complete</span>
                        </div>
                        <div className="progress" style={{ height: '10px', borderRadius: '20px', background: '#f1f5f9' }}>
                            <motion.div
                                className="progress-bar"
                                initial={{ width: 0 }}
                                animate={{ width: `${(step / 6) * 100}%` }}
                                style={{ background: primaryColor, borderRadius: '20px' }}
                            />
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            style={{ minHeight: '400px' }}
                        >
                            {/* Step Title Section */}
                            <div className="mb-5">
                                <h1 className="display-6 fw-bold" style={{ color: '#111827' }}>
                                    {step === 1 && "Tell us about your company"}
                                    {step === 2 && "How large is your team?"}
                                    {step === 3 && "Where can we reach you?"}
                                    {step === 4 && "What is your industry?"}
                                    {step === 5 && "What is your current role?"}
                                    {step === 6 && "What's your primary goal?"}
                                </h1>
                                <p className="text-muted fs-5">Please provide the details below to help us optimize your dashboard experience.</p>
                            </div>

                            {/* Dynamic Content Grid */}
                            <div className="row g-4">
                                {step === 1 && (
                                    <>
                                        <div className="col-md-6"><label className="form-label fw-semibold">Company Name</label><input className="form-control form-control-lg py-3" placeholder="Enter name" onChange={e => setFormData({ ...formData, companyName: e.target.value })} /></div>
                                        <div className="col-md-6"><label className="form-label fw-semibold">Headquarters</label><input className="form-control form-control-lg py-3" placeholder="City, Country" onChange={e => setFormData({ ...formData, location: e.target.value })} /></div>
                                        <div className="col-12"><label className="form-label fw-semibold">Business Model</label>
                                            <select className="form-select form-select-lg py-3" onChange={e => setFormData({ ...formData, businessModel: e.target.value })}>
                                                <option value="">Select Model</option>
                                                {businessModels.map(m => <option key={m} value={m}>{m}</option>)}
                                            </select>
                                        </div>
                                    </>
                                )}

                                {step === 2 && companySizes.map(size => (
                                    <div className="col-md-4" key={size}>
                                        <SelectionCard title={size} selected={formData.companySize === size} onClick={() => setFormData({ ...formData, companySize: size })} />
                                    </div>
                                ))}

                                {step === 3 && (
                                    <div className="col-12">
                                        <div className="input-group input-group-lg shadow-sm">
                                            <span className="input-group-text bg-light px-4">🇮🇳 +91</span>
                                            <input type="text" className="form-control py-4" placeholder="Enter 10-digit mobile number" value={formData.mobile} onChange={e => setFormData({ ...formData, mobile: e.target.value })} />
                                        </div>
                                    </div>
                                )}

                                {step === 4 && industries.map(i => (
                                    <div className="col-md-4" key={i}>
                                        <SelectionCard title={i} selected={formData.industry === i} onClick={() => setFormData({ ...formData, industry: i })} />
                                    </div>
                                ))}

                                {step === 5 && positions.map(p => (
                                    <div className="col-md-4" key={p}>
                                        <SelectionCard title={p} selected={formData.position === p} onClick={() => setFormData({ ...formData, position: p })} />
                                    </div>
                                ))}

                                {step === 6 && goals.map(g => (
                                    <div className="col-md-6" key={g}>
                                        <SelectionCard title={g} selected={formData.primaryGoal === g} onClick={() => setFormData({ ...formData, primaryGoal: g })} />
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Footer Controls */}
                    <div className="d-flex justify-content-between align-items-center mt-5 pt-4 border-top">
                        <div className="d-flex gap-4">
                            <button className="btn btn-link text-decoration-none text-muted fw-bold p-0 d-flex align-items-center" onClick={handleBack} disabled={step === 1}>
                                <FiArrowLeft className="me-2" /> Previous
                            </button>
                            <button className="btn btn-link text-decoration-none text-muted fw-bold p-0 d-flex align-items-center" onClick={handleSkip}>
                                <FiFastForward className="me-2" /> Skip for now
                            </button>
                        </div>

                        {step < 6 ? (
                            <button
                                className="btn text-white px-5 py-3 fw-bold shadow-lg"
                                style={{ background: primaryColor, borderRadius: '14px', fontSize: '1.1rem' }}
                                disabled={!isStepComplete()}
                                onClick={handleNext}
                            >
                                Continue <FiArrowRight className="ms-2" />
                            </button>
                        ) : (
                            <button
                                className="btn btn-success px-5 py-3 fw-bold shadow-lg"
                                style={{ borderRadius: '14px', fontSize: '1.1rem', background: '#22c55e', border: 'none' }}
                                disabled={loading || !formData.primaryGoal}
                                onClick={() => handleSubmit()}
                            >
                                {loading ? 'Setting up...' : 'Complete & Launch Dashboard'}
                            </button>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Onboarding;