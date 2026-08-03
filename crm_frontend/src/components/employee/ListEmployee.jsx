import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from "../../config";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ListEmployee = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/employees/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/employees/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmployees(employees.filter(emp => emp.id !== id));
    } catch (error) {
      console.error('Error deleting employee:', error);
      alert('Failed to delete employee');
    }
  };

  return (
    <div style={{ padding: '24px', background: '#f4f5fa', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>Employees</h2>
          <p style={{ color: '#64748b', margin: '4px 0 0' }}>Manage your employees here.</p>
        </div>
        <button 
          onClick={() => navigate('/employee-create')}
          style={{ background: '#099268', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
        >
          + Add Employee
        </button>
      </div>

      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e9ecf2', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e9ecf2' }}>
            <tr>
              <th style={{ padding: '16px 20px', color: '#475569', fontWeight: 600, fontSize: '13px' }}>ID</th>
              <th style={{ padding: '16px 20px', color: '#475569', fontWeight: 600, fontSize: '13px' }}>Employee Name</th>
              <th style={{ padding: '16px 20px', color: '#475569', fontWeight: 600, fontSize: '13px' }}>Department</th>
              <th style={{ padding: '16px 20px', color: '#475569', fontWeight: 600, fontSize: '13px' }}>Designation</th>
              <th style={{ padding: '16px 20px', color: '#475569', fontWeight: 600, fontSize: '13px' }}>Status</th>
              <th style={{ padding: '16px 20px', color: '#475569', fontWeight: 600, fontSize: '13px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Loading employees...</td>
              </tr>
            ) : employees.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No employees found. Create one!</td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr 
                  key={emp.id} 
                  style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer', transition: 'background 0.2s' }}
                  onClick={() => navigate(`/employee-details/${emp.id}`)}
                  onMouseOver={(e) => e.currentTarget.style.background = '#f8fafc'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 20px', fontSize: '14px', color: '#0f172a', fontWeight: 500 }}>{emp.id}</td>
                  <td style={{ padding: '16px 20px', fontSize: '14px', color: '#0f172a' }}>{emp.first_name} {emp.last_name || ''}</td>
                  <td style={{ padding: '16px 20px', fontSize: '14px', color: '#475569' }}>{emp.department || '-'}</td>
                  <td style={{ padding: '16px 20px', fontSize: '14px', color: '#475569' }}>{emp.designation || '-'}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      padding: '4px 10px', 
                      background: emp.status === 'Active' ? '#dcfce7' : '#f1f5f9', 
                      color: emp.status === 'Active' ? '#166534' : '#475569', 
                      borderRadius: '20px', 
                      fontSize: '12px', 
                      fontWeight: 600 
                    }}>
                      {emp.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                    <button 
                      onClick={(e) => handleDelete(emp.id, e)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px 8px', fontSize: '13px', fontWeight: 600 }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListEmployee;
