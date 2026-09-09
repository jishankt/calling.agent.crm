import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { API_BASE_URL } from "../../config";
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Edit2, Building2, Globe, FileText, MapPin, Mail, Phone, ShieldCheck } from 'lucide-react';

function SupplierDeatails() {

     const { id } = useParams();
  const navigate = useNavigate();
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSupplierDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setSupplier(data);
        } else {
          if (response.status === 401) navigate('/login');
          if (response.status === 403) setError('Read privileges refused for current security role context.');
          if (response.status === 404) setError('Target Supplier entity could not be indexed.');
        }
      } catch (err) {
        setError('Network interface timeout. Verify backend connection parameters.');
      } finally {
        setLoading(false);
      }
    };

    fetchSupplierDetails();
  }, [id, navigate]);

  if (loading) return <div className="supplier-loading-skeleton-wrapper"><div className="skeleton-line-row header"></div><div className="skeleton-line-row"></div></div>;
  if (error) return <div className="supplier-error-alert-banner">{error}</div>;
  if (!supplier) return null;

  return (
    <div className="supplier-list-viewport-wrapper">
      
      {/* HEADER SECTION */}
      <div className="supplier-list-header-row">
        <div>
          <button onClick={() => navigate(-1)} className="supplier-breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            <ChevronLeft size={14} /> Back to Master Directory
          </button>
          <h1 className="supplier-main-title">{supplier.supplier_name}</h1>
          <div style={{ fontSize: '14px', color: '#667085' }}>{supplier.legal_name}</div>
        </div>
        <button 
          type="button" 
          className="supplier-btn-create-primary"
          style={{ backgroundColor: '#10b981' }} // Match your row actions green
          onClick={() => navigate(`/suppliers/edit/${supplier.id}`)}
        >
          <Edit2 size={18} /> Edit {getDoctypeAlias('Supplier')} Profile
        </button>
      </div>

      {/* CORE INFO MATRIX */}
      <div className="supplier-details-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginTop: '24px' }}>
        
        {/* LEFT COLUMN: PRIMARY DETAILS & RELATED ENTITIES */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Metadata Card */}
          <div className="supplier-table-card" style={{ padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}><Building2 size={20} /> Core Directory Properties</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#667085', fontWeight: '500' }}>SUPPLIER CODE</label>
                <div style={{ fontWeight: '600', marginTop: '4px' }} className="monospace-code-badge">{supplier.supplier_code}</div>
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#667085', fontWeight: '500' }}>WORKFLOW STATUS</label>
                <div style={{ marginTop: '4px' }}>
                  <span className={`status-badge-pill ${supplier.status?.toLowerCase().replace(' ', '-')}`}>{supplier.status}</span>
                </div>
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#667085', fontWeight: '500' }}>SUPPLIER TYPE</label>
                <div style={{ marginTop: '4px' }}>
                  <span className={`type-tag ${supplier.supplier_type?.toLowerCase()}`}>{supplier.supplier_type}</span>
                </div>
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#667085', fontWeight: '500' }}>GROUP MATRIX</label>
                <div style={{ fontWeight: '500', marginTop: '4px' }}>{supplier.supplier_group}</div>
              </div>
            </div>
          </div>

          {/* Relational Array Viewport: Addresses */}
          <div className="supplier-table-card" style={{ padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}><MapPin size={20} /> Indexed Address Profiles</h3>
            {supplier.addresses && supplier.addresses.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {supplier.addresses.map((addr) => (
                  <div key={addr.id} style={{ padding: '12px', border: '1px solid #eaecf0', borderRadius: '8px' }}>
                    <div style={{ fontWeight: '600', fontSize: '14px' }}>{addr.address_type || 'Primary Location'}</div>
                    <div style={{ color: '#475467', fontSize: '13px', marginTop: '4px' }}>
                      {addr.address_line1}, {addr.address_line2 && `${addr.address_line2}, `}{addr.city}, {addr.state} - {addr.postal_code}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#667085', fontSize: '14px' }}>No address configurations discovered.</p>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: STAKEHOLDERS & COMPLIANCE DOCUMENTS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Stakeholder Info Panel */}
          <div className="supplier-table-card" style={{ padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}><ShieldCheck size={20} /> Core Contacts</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#667085' }}>Primary Stakeholder</div>
                <div style={{ fontWeight: '600' }}>{supplier.primary_contact || 'N/A'}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <Mail size={14} color="#667085" /> {supplier.email || 'No email configuration'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <Phone size={14} color="#667085" /> {supplier.phone || 'No phone metric'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <Globe size={14} color="#667085" /> {supplier.territory_name || 'Global Matrix Zone'}
              </div>
            </div>
          </div>

          {/* Relational Array Viewport: Documents */}
          <div className="supplier-table-card" style={{ padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}><FileText size={20} /> Linked Document Records</h3>
            {supplier.documents && supplier.documents.length > 0 ? (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {supplier.documents.map((doc) => (
                  <li key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', padding: '6px 0', borderBottom: '1px dashed #eaecf0' }}>
                    <FileText size={14} color="#98a2b3" />
                    <span style={{ fontWeight: '500' }}>{doc.document_type}:</span>
                    <a href={doc.file_url} target="_blank" rel="noreferrer" style={{ color: '#175cd3', textDecoration: 'none' }}>{doc.document_number || 'View Registry File'}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#667085', fontSize: '14px' }}>No verification document rows present.</p>
            )}
          </div>

        </div>

      </div>
    </div>
  )
}

export default SupplierDeatails



