import { useState } from "react";
import { API_BASE_URL } from "../../config";

const modalCss = `
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .modal-fullscreen {
    background: white;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    animation: fadeIn 0.2s ease;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .modal-header {
    padding: 24px 40px;
    border-bottom: 1px solid #e9ecef;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: white;
    position: sticky;
    top: 0;
    z-index: 10;
    flex-shrink: 0;
  }

  .modal-header h2 {
    font-size: 24px;
    font-weight: 600;
    color: #1e293b;
    margin: 0;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 28px;
    cursor: pointer;
    color: #94a3b8;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    transition: all 0.2s;
  }

  .close-btn:hover {
    background: #f1f5f9;
    color: #1e293b;
  }

  .modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 32px 48px;
  }

  .modal-body::-webkit-scrollbar {
    width: 8px;
  }

  .modal-body::-webkit-scrollbar-track {
    background: #f1f3f5;
  }

  .modal-body::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }

  .form-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px;
    align-items: start;
  }

  .form-section {
    margin-bottom: 40px;
  }

  .form-section-title {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 24px;
    color: #1e293b;
    padding-bottom: 12px;
    border-bottom: 2px solid #e2e8f0;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-group.full-width {
    grid-column: span 2;
  }

  .form-label {
    font-size: 14px;
    font-weight: 500;
    color: #334155;
  }

  .form-label.required::after {
    content: '*';
    color: #dc3545;
    margin-left: 4px;
  }

  .form-input, .form-select, .form-textarea {
    padding: 12px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 15px;
    font-family: inherit;
    transition: all 0.2s;
    background: white;
  }

  .form-input:focus, .form-select:focus, .form-textarea:focus {
    outline: none;
    border-color: #2490ef;
    box-shadow: 0 0 0 3px rgba(36, 144, 239, 0.1);
  }

  .form-input::placeholder {
    color: #94a3b8;
    font-size: 14px;
  }

  .form-input.error, .form-select.error {
    border-color: #dc3545;
    background-color: #fff8f8;
  }

  .field-error {
    font-size: 12px;
    color: #dc3545;
    margin-top: 4px;
  }

  .password-field {
    position: relative;
    display: flex;
    gap: 10px;
  }

  .password-field .form-input {
    flex: 1;
  }

  .password-toggle {
    padding: 0 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    color: #64748b;
    transition: all 0.2s;
  }

  .password-toggle:hover {
    background: #f1f5f9;
    border-color: #cbd5e1;
  }

  .generate-btn {
    padding: 0 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    color: #64748b;
    transition: all 0.2s;
  }

  .generate-btn:hover {
    background: #f1f5f9;
    border-color: #cbd5e1;
  }

  .modal-footer {
    padding: 20px 40px;
    border-top: 1px solid #e9ecef;
    display: flex;
    justify-content: flex-end;
    gap: 16px;
    background: white;
    position: sticky;
    bottom: 0;
    z-index: 10;
    flex-shrink: 0;
  }

  .btn {
    padding: 12px 28px;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    font-family: inherit;
  }

  .btn-primary {
    background: #2490ef;
    color: white;
  }

  .btn-primary:hover {
    background: #1a6db8;
  }

  .btn-primary:disabled {
    background: #cbd5e1;
    cursor: not-allowed;
  }

  .btn-secondary {
    background: white;
    border: 1px solid #e2e8f0;
    color: #475569;
  }

  .btn-secondary:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
  }

  .error-message {
    background: #fef2f2;
    color: #c5221f;
    padding: 14px 18px;
    border-radius: 8px;
    font-size: 14px;
    margin-bottom: 24px;
    border: 1px solid #fecaca;
  }

  .error-message strong {
    font-weight: 600;
  }

  @media (max-width: 900px) {
    .form-layout {
      grid-template-columns: 1fr;
      gap: 24px;
    }
    
    .modal-body {
      padding: 24px;
    }
    
    .modal-header {
      padding: 20px 24px;
    }
    
    .modal-header h2 {
      font-size: 20px;
    }
    
    .modal-footer {
      padding: 16px 24px;
    }
  }

  @media (max-width: 640px) {
    .form-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    
    .form-group.full-width {
      grid-column: span 1;
    }
    
    .modal-body {
      padding: 20px;
    }
    
    .form-section-title {
      font-size: 16px;
      margin-bottom: 16px;
    }
    
    .form-input, .form-select {
      font-size: 14px;
      padding: 10px 12px;
    }
    
    .btn {
      padding: 10px 20px;
      font-size: 14px;
    }
  }
`;

export default function CreateUserModal({ isOpen, onClose, onSubmit, isEditing, initialData }) {
  const [formData, setFormData] = useState(
    initialData || {
      email: '',
      firstName: '',
      middleName: '',
      lastName: '',
      language: 'English',
      timezone: 'Asia/Kolkata',
      gender: '',
      phone: '',
      mobile: '',
      birthDate: '',
      location: '',
      role: 'user',
      designation: '',
      employee_type: '',
      password: '',
      temp_password: '',
    }
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showTempPassword, setShowTempPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const generateTempPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, temp_password: password }));
    if (fieldErrors.temp_password) {
      setFieldErrors(prev => ({ ...prev, temp_password: '' }));
    }
  };

  const validateField = (name, value) => {
    switch (name) {
      case 'firstName':
        if (!value?.trim()) return 'First name is required';
        break;
      case 'lastName':
        if (!value?.trim()) return 'Last name is required';
        break;
      case 'email':
        if (!value?.trim()) return 'Email is required';
        if (!/\S+@\S+\.\S+/.test(value)) return 'Please enter a valid email address';
        break;
      case 'mobile':
        if (!value?.trim()) return 'Mobile number is required';
        if (value.trim().length < 10) return 'Please enter a valid mobile number';
        break;
      case 'employee_type':
        if (!value) return 'Employee type is required';
        break;
      case 'password':
        if (!isEditing && !value?.trim() && !formData.temp_password?.trim()) {
          return 'Password or temporary password is required';
        }
        break;
      default:
        return '';
    }
    return '';
  };

  const validateForm = () => {
    const errors = {};
    
    errors.firstName = validateField('firstName', formData.firstName);
    errors.lastName = validateField('lastName', formData.lastName);
    errors.email = validateField('email', formData.email);
    errors.mobile = validateField('mobile', formData.mobile);
    errors.employee_type = validateField('employee_type', formData.employee_type);
    
    if (!isEditing && !formData.password?.trim() && !formData.temp_password?.trim()) {
      errors.password = 'Password or temporary password is required';
    }
    
    setFieldErrors(errors);
    
    // Check if any errors exist
    return !Object.values(errors).some(error => error);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate all fields
    if (!validateForm()) {
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    if (!token) {
      setError('Not logged in. Please login again.');
      setLoading(false);
      return;
    }

    try {
      const userData = {
        email: formData.email,
        password: formData.password || null,
        firstName: formData.firstName,
        middleName: formData.middleName || null,
        lastName: formData.lastName,
        language: formData.language,
        timezone: formData.timezone,
        gender: formData.gender || null,
        phone: formData.phone || null,
        mobile: formData.mobile,
        birthDate: formData.birthDate || null,
        location: formData.location || null,
        temp_password: formData.temp_password,
        role: formData.role,
        designation: formData.designation || null,
        employee_type: formData.employee_type,
      };

      Object.keys(userData).forEach(key => {
        if (userData[key] === null || userData[key] === '' || userData[key] === undefined) {
          delete userData[key];
        }
      });

      let response;
      if (isEditing && initialData?.id) {
        response = await fetch(`${API_BASE_URL}/api/users/${initialData.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(userData),
        });
      } else {
        response = await fetch(`${API_BASE_URL}/api/create-user`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(userData),
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `Failed to ${isEditing ? 'update' : 'create'} user`);
      }

      const savedUser = await response.json();
      onSubmit(savedUser);
      onClose();

      if (!isEditing) {
        setFormData({
          email: '',
          firstName: '',
          middleName: '',
          lastName: '',
          language: 'English',
          timezone: 'Asia/Kolkata',
          gender: '',
          phone: '',
          mobile: '',
          birthDate: '',
          location: '',
          role: 'user',
          designation: '',
          employee_type: '',
          password: '',
          temp_password: '',
        });
        setFieldErrors({});
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{modalCss}</style>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-fullscreen" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>{isEditing ? 'Edit User' : 'Create New User'}</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>

          <form onSubmit={handleSubmit} className="modal-body">
            {error && (
              <div className="error-message">
                <strong>Error:</strong> {error}
              </div>
            )}

            <div className="form-layout">
              {/* Left Column */}
              <div>
                {/* Basic Information */}
                <div className="form-section">
                  <div className="form-section-title">Basic Information</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label required">First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        className={`form-input ${fieldErrors.firstName ? 'error' : ''}`}
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                        placeholder="Enter first name"
                      />
                      {fieldErrors.firstName && <div className="field-error">{fieldErrors.firstName}</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Middle Name</label>
                      <input
                        type="text"
                        name="middleName"
                        className="form-input"
                        value={formData.middleName}
                        onChange={handleChange}
                        placeholder="Enter middle name"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label required">Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        className={`form-input ${fieldErrors.lastName ? 'error' : ''}`}
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                        placeholder="Enter last name"
                      />
                      {fieldErrors.lastName && <div className="field-error">{fieldErrors.lastName}</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Gender</label>
                      <select name="gender" className="form-select" value={formData.gender} onChange={handleChange}>
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Birth Date</label>
                      <input
                        type="date"
                        name="birthDate"
                        className="form-input"
                        value={formData.birthDate}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Location</label>
                      <input
                        type="text"
                        name="location"
                        className="form-input"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="City, Country"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="form-section">
                  <div className="form-section-title">Contact Information</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label required">Email</label>
                      <input
                        type="email"
                        name="email"
                        className={`form-input ${fieldErrors.email ? 'error' : ''}`}
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="user@example.com"
                      />
                      {fieldErrors.email && <div className="field-error">{fieldErrors.email}</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        className="form-input"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 XXXXX XXXXX"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label required">Mobile</label>
                      <input
                        type="tel"
                        name="mobile"
                        className={`form-input ${fieldErrors.mobile ? 'error' : ''}`}
                        value={formData.mobile}
                        onChange={handleChange}
                        required
                        placeholder="+91 XXXXX XXXXX"
                      />
                      {fieldErrors.mobile && <div className="field-error">{fieldErrors.mobile}</div>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div>
                {/* Work Information */}
                <div className="form-section">
                  <div className="form-section-title">Work Information</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Role</label>
                      <select name="role" className="form-select" value={formData.role} onChange={handleChange}>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="manager">Manager</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Designation</label>
                      <input
                        type="text"
                        name="designation"
                        className="form-input"
                        value={formData.designation}
                        onChange={handleChange}
                        placeholder="e.g., Software Engineer"
                      />
                    </div>
                    <div className="form-group full-width">
                      <label className="form-label required">Employee Type</label>
                      <select 
                        name="employee_type" 
                        className={`form-select ${fieldErrors.employee_type ? 'error' : ''}`} 
                        value={formData.employee_type} 
                        onChange={handleChange} 
                        required
                      >
                        <option value="">Select type</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Intern">Intern</option>
                      </select>
                      {fieldErrors.employee_type && <div className="field-error">{fieldErrors.employee_type}</div>}
                    </div>
                  </div>
                </div>

                {/* Preferences */}
                <div className="form-section">
                  <div className="form-section-title">Preferences</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Language</label>
                      <select name="language" className="form-select" value={formData.language} onChange={handleChange}>
                        <option value="English">English</option>
                        <option value="Spanish">Spanish</option>
                        <option value="French">French</option>
                        <option value="German">German</option>
                        <option value="Hindi">Hindi</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Timezone</label>
                      <select name="timezone" className="form-select" value={formData.timezone} onChange={handleChange}>
                        <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                        <option value="America/New_York">America/New_York (EST)</option>
                        <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                        <option value="Europe/London">Europe/London (GMT)</option>
                        <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                        <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Security */}
                <div className="form-section">
                  <div className="form-section-title">Security</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Password</label>
                      <div className="password-field">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          className={`form-input ${fieldErrors.password ? 'error' : ''}`}
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Enter password"
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      {fieldErrors.password && <div className="field-error">{fieldErrors.password}</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Temporary Password</label>
                      <div className="password-field">
                        <input
                          type={showTempPassword ? "text" : "password"}
                          name="temp_password"
                          className="form-input"
                          value={formData.temp_password}
                          onChange={handleChange}
                          placeholder="Auto-generated"
                        />
                        <button
                          type="button"
                          className="generate-btn"
                          onClick={generateTempPassword}
                        >
                          Generate
                        </button>
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => setShowTempPassword(!showTempPassword)}
                        >
                          {showTempPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update User' : 'Create User')}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}