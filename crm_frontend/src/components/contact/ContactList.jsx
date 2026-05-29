import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import "./contactList.css"; 

export default function ContactList() {
  const navigate = useNavigate();
  
  // State Management Matrix Row Lists
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination State Framework Indices
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // 1. Fetch live database contacts rows on mount & page index shifting
  useEffect(() => {
    const fetchContactsRegistry = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('access_token');
        const skip = (currentPage - 1) * recordsPerPage;
    
        const response = await fetch(`http://localhost:8000/api/contacts?skip=${skip}&limit=${recordsPerPage}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const result = await response.json();
          setContacts(result.data || []);
          setTotalRecords(result.total_records || 0);
        } else {
          console.error("Failed to query contacts from backend registry channel.");
        }
      } catch (err) {
        console.error("Network infrastructure connectivity exception:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchContactsRegistry();
  }, [currentPage]);

  // 2. Filter data arrays locally matching real-time search inputs strings
  const filteredContacts = contacts.filter(contact => {
    const fullName = `${contact.first_name} ${contact.middle_name || ''} ${contact.last_name}`.toLowerCase();
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      contact.email_address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  return (
    <div className="erp-workspace">
      
      {/* HEADER SECTION PANEL */}
      <div className="erp-header-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 className="erp-title">Contacts List</h1>
        </div>
        <button 
          onClick={() => navigate('/create-contact')} 
          className="btn-primary"
          style={{ height: '40px', padding: '0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          ➕ Create New Contact 
        </button>
      </div>

      {/* FILTER SEARCH OVERLAY BAR */}
      <div className="erp-card" style={{ padding: '16px', marginBottom: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <input 
            type="text"
            className="field-input"
            placeholder="🔍 Search contacts by personnel name, email matrix, or corporate parent fallback..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', height: '40px' }}
          />
        </div>
        <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: '500' }}>
          Total Records Mapped: <strong>{totalRecords}</strong>
        </div>
      </div>

      {/* CORE MATRIX GRID TABLE SHEET */}
      <div className="erp-card" style={{ padding: '0px', overflow: 'hidden' }}>
        {loading ? (
          <div className="crm-details-status-msg" style={{ padding: '40px', textAlign: 'center' }}>Syncing cloud registry rows...</div>
        ) : filteredContacts.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>No mapped personnel cards found in this workspace slot.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="erp-list-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: '#027A44', color: '#ffffff', height: '44px' }}>
                  <th style={{ padding: '0 16px' }}>Full Name</th>
                  {/* <th>Email Coordinates</th> */}
                  <th>Role Designation</th>
                  <th>Company Anchor</th>
                  <th>Phone Matrix</th>
                  <th>Status Context</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.map((contact, idx) => (
                  <tr 
                    key={contact.id} 
                    className="table-row-hover" 
                    style={{ 
                      height: '52px', 
                      borderBottom: '1px solid #e5e7eb',
                      backgroundColor: idx % 2 === 1 ? '#f9fafb' : '#ffffff'
                    }}
                  >
                    <td style={{ padding: '0 16px', fontWeight: '600', color: '#111827' }}>
                      {contact.first_name} {contact.middle_name} {contact.last_name}
                    </td>
                    <td style={{ color: '#2563eb', textDecoration: 'underline', fontSize: '13px' }}>
                      {contact.email_address}
                    </td>
                    <td style={{ color: '#4b5563', fontSize: '13px' }}>
                      {contact.designation || <span style={{ color: '#9ca3af' }}>--</span>}
                    </td>
                    <td style={{ fontWeight: '500', color: '#374151' }}>
                      {contact.company_name || <span style={{ color: '#9ca3af' }}>--</span>}
                    </td>
                    <td>
                      {/* Nested Array Child Tables display parsing rows */}
                      {contact.phone_numbers && contact.phone_numbers.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '4px 0' }}>
                          {contact.phone_numbers.map((p, pIdx) => (
                            <span key={pIdx} style={{ fontSize: '12px', color: '#111827' }}>
                              <small style={{ color: '#039855', fontWeight: 'bold' }}>{p.phone_type}:</small> {p.phone_number}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: '#9ca3af' }}>--</span>
                      )}
                    </td>
                    <td>
                      <span 
                        style={{ 
                          padding: '4px 10px', 
                          borderRadius: '12px', 
                          fontSize: '12px', 
                          fontWeight: '600',
                          backgroundColor: contact.status === 'Open' ? '#ecfdf5' : contact.status === 'Passive' ? '#f3f4f6' : '#eff6ff',
                          color: contact.status === 'Open' ? '#047857' : contact.status === 'Passive' ? '#4b5563' : '#1e40af'
                        }}
                      >
                        {contact.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* FOOTER PAGINATION STEPPER BUTTON BAR */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '20px' }}>
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="btn-secondary"
            style={{ padding: '8px 16px', height: 'auto', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', opacity: currentPage === 1 ? 0.5 : 1 }}
          >
            ◀ Previous Page
          </button>
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
          </span>
          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="btn-secondary"
            style={{ padding: '8px 16px', height: 'auto', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', opacity: currentPage === totalPages ? 0.5 : 1 }}
          >
            Next Page ▶
          </button>
        </div>
      )}

    </div>
  );
}