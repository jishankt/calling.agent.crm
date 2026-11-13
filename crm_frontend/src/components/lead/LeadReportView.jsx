import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';

const css = `
  .report-view-container {
    display: flex;
    flex: 1;
    height: calc(100vh - 120px);
    overflow: hidden;
    background: #f8f9fa;
  }
  
  .report-sidebar {
    width: 250px;
    background: white;
    border-right: 1px solid var(--gray-200);
    display: flex;
    flex-direction: column;
    padding: 16px;
    overflow-y: auto;
  }
  
  .sidebar-section {
    margin-bottom: 24px;
  }
  
  .sidebar-title {
    font-size: 12px;
    font-weight: 600;
    color: var(--gray-500);
    text-transform: uppercase;
    margin-bottom: 8px;
    letter-spacing: 0.5px;
  }
  
  .report-select {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid var(--gray-300);
    border-radius: 6px;
    font-size: 13px;
    color: var(--gray-800);
    background-color: white;
    outline: none;
  }
  
  .sidebar-btn {
    width: 100%;
    padding: 8px;
    background: var(--gray-100);
    border: 1px solid var(--gray-200);
    border-radius: 6px;
    font-size: 13px;
    color: var(--gray-700);
    cursor: pointer;
    text-align: left;
    margin-top: 8px;
  }
  
  .report-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: white;
    border-radius: 8px;
    margin: 16px;
    border: 1px solid var(--gray-200);
    box-shadow: var(--shadow-sm);
  }
  
  .report-top-bar {
    padding: 12px 16px;
    border-bottom: 1px solid var(--gray-200);
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    background: #fafafa;
  }
  
  .report-filter-input {
    padding: 6px 10px;
    border: 1px solid var(--gray-300);
    border-radius: 4px;
    font-size: 12px;
    width: 130px;
    outline: none;
  }
  
  .report-action-btn {
    padding: 6px 12px;
    background: white;
    border: 1px solid var(--gray-300);
    border-radius: 4px;
    font-size: 12px;
    color: var(--gray-700);
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  
  .report-action-btn:hover {
    background: var(--gray-50);
  }
  
  .report-table-wrapper {
    flex: 1;
    overflow: auto;
  }
  
  .report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  
  .report-table th, .report-table td {
    padding: 10px 12px;
    border: 1px solid var(--gray-200);
    text-align: left;
    white-space: nowrap;
  }
  
  .report-table th {
    background: #f1f5f9;
    font-weight: 600;
    color: var(--gray-700);
    position: sticky;
    top: 0;
    z-index: 10;
  }
  
  .report-table tbody tr:hover {
    background: var(--gray-50);
  }
`;

export default function LeadReportView() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) return;
        let adminCheck = false;
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          adminCheck = payload.role === 'super_admin';
        } catch (e) { /* ignore */ }

        const endpoint = adminCheck ? `${API_BASE_URL}/admin/all-leads` : `${API_BASE_URL}/leads`;
        const res = await fetch(endpoint, { headers: { 'Authorization': `Bearer ${token}` } });
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        const rawList = data.data || data;
        const leadsData = Array.isArray(rawList) ? rawList : [rawList];
        
        const formatted = leadsData.map(raw => {
          const firstInitial = raw.first_name?.[0] || '';
          const lastInitial = raw.last_name?.[0] || '';
          const initials = (firstInitial + lastInitial).toUpperCase() || '?';
          const validStatuses = ['Lead', 'Open', 'Replied', 'Opportunity', 'Quotation', 'Lost Quotation', 'Interested', 'Converted', 'Do Not Contact'];
          const status = raw.status && validStatuses.includes(raw.status) ? raw.status : 'Lead';
          const companyName = raw.organization_name || raw.organizationName || raw.company || '';
          return {
            ...raw,
            id: raw.series || raw.id || raw.name,
            name: raw.full_name || (raw.first_name + ' ' + (raw.last_name||'')).trim() || companyName || 'Unknown',
            initials,
            status,
            company: companyName || '—',
            organization_name: companyName || '—',
            title: raw.job_title || ''
          };
        });
        setLeads(formatted);
      } catch (error) {
        console.error('Error fetching leads:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeads();
  }, []);

  const navigate = useNavigate();
  const [filters, setFilters] = useState({ id: '', date: '', jobTitle: '', status: '', orgName: '', territory: '', title: '' });
  const [appliedFilters, setAppliedFilters] = useState({ id: '', date: '', jobTitle: '', status: '', orgName: '', territory: '', title: '' });
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });
  const [groupBy, setGroupBy] = useState('');

  const handleFilter = () => setFilters({ id: '', date: '', jobTitle: '', status: '', orgName: '', territory: '', title: '' });
  
  const handleAddGroup = () => {
    const groups = ['', 'status', 'company'];
    const nextIdx = (groups.indexOf(groupBy) + 1) % groups.length;
    setGroupBy(groups[nextIdx]);
  };
  
  const handleSort = () => {
    setSortConfig(prev => ({
      key: 'created_at',
      direction: prev.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  let processedLeads = [...leads];

  if (filters.id) processedLeads = processedLeads.filter(l => String(l.id||'').toLowerCase().includes(filters.id.toLowerCase()));
  if (filters.date) processedLeads = processedLeads.filter(l => String(l.created_at||'').includes(filters.date));
  if (filters.jobTitle) processedLeads = processedLeads.filter(l => String(l.title||'').toLowerCase().includes(filters.jobTitle.toLowerCase()));
  if (filters.status) processedLeads = processedLeads.filter(l => String(l.status||'').toLowerCase() === filters.status.toLowerCase());
  if (filters.orgName) processedLeads = processedLeads.filter(l => String(l.company||'').toLowerCase().includes(filters.orgName.toLowerCase()));
  if (filters.territory) processedLeads = processedLeads.filter(l => String(l.territory||'').toLowerCase().includes(filters.territory.toLowerCase()));
  if (filters.title) processedLeads = processedLeads.filter(l => String(l.name||'').toLowerCase().includes(filters.title.toLowerCase()));

  processedLeads.sort((a, b) => {
    let valA = a[sortConfig.key] || '';
    let valB = b[sortConfig.key] || '';
    if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
    if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  let groupedLeads = {};
  if (groupBy) {
    processedLeads.forEach(l => {
      let key = l[groupBy] || 'Unassigned';
      if (!groupedLeads[key]) groupedLeads[key] = [];
      groupedLeads[key].push(l);
    });
  } else {
    groupedLeads['All'] = processedLeads;
  }

  return (
    <>
      <style>{css}</style>
      <div className="report-view-container">
        
        {/* Main Content */}
        <div className="report-main">
          
          <div className="report-top-bar">
            <input className="report-filter-input" placeholder="ID" value={filters.id} onChange={e => setFilters({...filters, id: e.target.value})} />
            <input className="report-filter-input" placeholder="date" value={filters.date} onChange={e => setFilters({...filters, date: e.target.value})} />
            <input className="report-filter-input" placeholder="Job Title" value={filters.jobTitle} onChange={e => setFilters({...filters, jobTitle: e.target.value})} />
            <select className="report-filter-input" style={{ width: '130px' }} value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
              <option value="">Status</option>
              <option>Lead</option>
              <option>Opportunity</option>
              <option>Quotation</option>
              <option>Converted</option>
            </select>
            <input className="report-filter-input" placeholder="Organization Name" value={filters.orgName} onChange={e => setFilters({...filters, orgName: e.target.value})} />
            <input className="report-filter-input" placeholder="Territory" value={filters.territory} onChange={e => setFilters({...filters, territory: e.target.value})} />
            <input className="report-filter-input" placeholder="Title" value={filters.title} onChange={e => setFilters({...filters, title: e.target.value})} />
            
            <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
              <button className="report-action-btn" onClick={handleFilter}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
                Filter
              </button>
              <button className="report-action-btn" onClick={handleAddGroup}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M12 8v8M8 12h8"/></svg>
                {groupBy ? `Grouped by ${groupBy}` : 'Add Group'}
              </button>
              <button className="report-action-btn" onClick={handleSort}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/></svg>
                Last Updated On {sortConfig.direction === 'desc' ? '?' : '?'}
              </button>
            </div>
          </div>
          
          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}><input type="checkbox" /></th>
                  <th style={{ width: 40 }}>#</th>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Image</th>
                  <th>date</th>
                  <th>Job Title</th>
                  <th>Status</th>
                  <th>Organization Name</th>
                  <th>Territory</th>
                </tr>
              </thead>
              {Object.entries(groupedLeads).map(([groupKey, groupLeads]) => (
                <tbody key={groupKey}>
                  {groupBy && (
                    <tr>
                      <td colSpan="10" style={{ background: '#f1f5f9', fontWeight: 600, padding: '8px 12px' }}>
                        {groupKey} ({groupLeads.length})
                      </td>
                    </tr>
                  )}
                  {groupLeads.map((lead, index) => (
                    <tr key={lead.id} onClick={() => navigate(`/lead/${lead.id}`)} style={{ cursor: 'pointer' }}>
                      <td onClick={e => e.stopPropagation()}><input type="checkbox" /></td>
                      <td>{index + 1}</td>
                      <td style={{ color: 'var(--gray-600)' }}>{lead.id}</td>
                      <td style={{ fontWeight: 500, color: '#0f172a' }}>{lead.name}</td>
                      <td>
                        {lead.initials && (
                          <div style={{ width: 24, height: 24, background: '#e2e8f0', color: '#475569', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 'bold' }}>
                            {lead.initials}
                          </div>
                        )}
                      </td>
                      <td>{lead.created_at ? new Date(lead.created_at).toLocaleDateString('en-GB').replace(/\//g, '-') : ''}</td>
                      <td>{lead.title || ''}</td>
                      <td>
                        <span style={{ 
                          padding: '2px 8px', 
                          borderRadius: '12px', 
                          fontSize: '11px',
                          background: lead.status === 'Converted' ? '#dcfce7' : 
                                    lead.status === 'Opportunity' ? '#fef9c3' : 
                                    lead.status === 'Quotation' ? '#e0f2fe' : '#f1f5f9',
                          color: lead.status === 'Converted' ? '#166534' : 
                                 lead.status === 'Opportunity' ? '#854d0e' : 
                                 lead.status === 'Quotation' ? '#075985' : '#475569'
                        }}>
                          {lead.status}
                        </span>
                      </td>
                      <td>{lead.organization_name || lead.company || '—'}</td>
                      <td>{lead.territory || ''}</td>
                    </tr>
                  ))}
                  {groupLeads.length === 0 && !groupBy && (
                    <tr>
                      <td colSpan="10" style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-500)' }}>
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              ))}
              {Object.keys(groupedLeads).length === 0 && (
                <tbody>
                  <tr>
                    <td colSpan="10" style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-500)' }}>
                      No data found
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>

        </div>
      </div>
    </>
  );
}

