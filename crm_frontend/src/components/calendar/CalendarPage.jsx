import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../Sidebar';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Clock, 
  ExternalLink,
  Plus,
  Filter,
  RefreshCw,
  Search,
  User as UserIcon,
  MessageSquare,
  Video
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';

const styles = `
  .calendar-page {
    display: flex;
    height: calc(100vh - 72px);
    background: #fdfdfe;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }

  .calendar-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 32px;
    overflow-y: auto;
  }

  .calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 24px;
  }

  .current-month {
    font-family: 'Sora', sans-serif;
    font-size: 28px;
    font-weight: 800;
    color: #1e293b;
    letter-spacing: -0.02em;
    min-width: 240px;
  }

  .nav-btns {
    display: flex;
    gap: 12px;
    background: #f1f5f9;
    padding: 4px;
    border-radius: 14px;
  }

  .icon-btn {
    padding: 8px 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    border: none;
    background: transparent;
    color: #64748b;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .icon-btn:hover {
    background: white;
    color: #6366f1;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }

  .header-right {
    display: flex;
    gap: 16px;
  }

  .primary-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #6366f1;
    color: white;
    padding: 10px 22px;
    border-radius: 12px;
    font-weight: 600;
    font-size: 14px;
    border: none;
    cursor: pointer;
    box-shadow: 0 10px 15px -3px rgba(99, 102, 241, 0.3);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .primary-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 20px 25px -5px rgba(99, 102, 241, 0.4);
    background: #4f46e5;
  }

  .calendar-container {
    background: white;
    border-radius: 32px;
    border: 1px solid #f1f5f9;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05);
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 750px;
    overflow: hidden;
  }

  .days-header {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    background: #f8fafc;
    border-bottom: 1px solid #f1f5f9;
  }

  .day-label {
    padding: 20px;
    text-align: center;
    font-size: 12px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }

  .calendar-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    grid-template-rows: repeat(6, 1fr);
    flex: 1;
  }

  .calendar-day {
    border-right: 1px solid #f1f5f9;
    border-bottom: 1px solid #f1f5f9;
    padding: 16px;
    min-height: 120px;
    transition: all 0.3s ease;
    position: relative;
    cursor: pointer;
  }

  .calendar-day:hover { background: #fafafa; }
  .calendar-day.selected { background: #f5f3ff; box-shadow: inset 0 0 0 2px #6366f1; z-index: 5; }
  .calendar-day.other-month { background: #fcfcfc; opacity: 0.5; }
  .calendar-day.today .day-number { background: #6366f1; color: white; box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.4); }

  .day-number {
    font-size: 14px;
    font-weight: 700;
    color: #475569;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    margin-bottom: 12px;
  }

  .event-list { display: flex; flex-direction: column; gap: 6px; }

  .calendar-event {
    font-size: 11px;
    padding: 5px 10px;
    border-radius: 8px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    border: 1px solid transparent;
  }

  .event-crm { background: #eef2ff; color: #4338ca; border-color: #e0e7ff; }
  .event-gcal { background: #f0f9ff; color: #0369a1; border-color: #e0f2fe; }

  .more-indicator {
    font-size: 10px;
    color: #6366f1;
    font-weight: 700;
    padding: 4px;
    text-align: center;
    background: #f5f3ff;
    border-radius: 6px;
    margin-top: 4px;
  }

  .calendar-sidebar {
    width: 380px;
    background: #fff;
    border-left: 1px solid #f1f5f9;
    display: flex;
    flex-direction: column;
    padding: 32px;
    gap: 32px;
    overflow-y: auto;
  }

  .sidebar-section h3 { font-family: 'Sora', sans-serif; font-size: 20px; font-weight: 800; color: #1e293b; margin-bottom: 8px; }

  .agenda-item {
    padding: 20px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #f1f5f9;
    margin-bottom: 16px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
  }

  .agenda-item:hover { transform: translateY(-4px); box-shadow: 0 12px 20px -5px rgba(0, 0, 0, 0.08); border-color: #6366f1; }

  .agenda-time { font-size: 12px; font-weight: 700; color: #94a3b8; margin-bottom: 8px; display: block; }
  .agenda-item h4 { font-size: 15px; font-weight: 700; color: #1e293b; margin-bottom: 12px; line-height: 1.4; }

  .agenda-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: 8px;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .badge-crm { background: #eef2ff; color: #4338ca; }
  .badge-gcal { background: #f0f9ff; color: #0369a1; }

  .join-card {
    background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
    border-radius: 24px;
    padding: 24px;
    box-shadow: 0 20px 25px -5px rgba(99, 102, 241, 0.3);
    color: white;
  }

  .join-button-main {
    background: white;
    color: #6366f1;
    padding: 10px 20px;
    border-radius: 12px;
    font-weight: 700;
    text-decoration: none;
    display: inline-block;
    margin-top: 12px;
  }

  .legend-item { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; font-size: 13px; color: #64748b; font-weight: 600; }
  .legend-dot { width: 12px; height: 12px; border-radius: 4px; }

  .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
  .event-modal { background: white; width: 480px; border-radius: 32px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); overflow: hidden; }
  .modal-header { padding: 24px 32px; background: #f8fafc; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; }
  .modal-body { padding: 32px; }
  .form-group { margin-bottom: 24px; }
  .form-input { width: 100%; padding: 14px 18px; border-radius: 14px; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 14px; font-family: inherit; transition: all 0.2s; box-sizing: border-box; }
  .form-input:focus { outline: none; border-color: #6366f1; background: white; box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1); }
  .primary-action { background: #6366f1; color: white; border: none; padding: 16px; border-radius: 16px; font-weight: 700; font-size: 15px; cursor: pointer; transition: all 0.2s; width: 100%; }
  .primary-action:hover { background: #4f46e5; transform: translateY(-2px); }
  .close-btn { background: none; border: none; font-size: 28px; color: #94a3b8; cursor: pointer; }
  .event-title { font-family: 'Sora', sans-serif; font-size: 24px; font-weight: 800; color: #1e293b; margin-bottom: 24px; }
  .detail-row { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; color: #64748b; font-size: 14px; font-weight: 500; }
  .icon-circle { width: 40px; height: 40px; border-radius: 12px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #6366f1; }
  .type-badge { padding: 6px 14px; border-radius: 10px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; }
`;

const CalendarPage = () => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [gcalEvents, setGcalEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [newEventData, setNewEventData] = useState({
    title: '',
    leadId: '',
    category: 'Meeting',
    assignedTo: '',
    date: new Date().toISOString().slice(0, 16),
    description: ''
  });

  useEffect(() => {
    fetchEvents();
    fetchLeads();
    fetchUsers();
  }, [currentDate]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await axios.get(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // The backend returns { success: true, users: [], total: 0 }
      setUsers(res.data.users || []);
    } catch (err) { console.error("Error fetching users:", err); }
  };

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await axios.get(`${API_BASE_URL}/leads`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data.data || res.data;
      setLeads(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching leads:", err);
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const gcalToken = localStorage.getItem('gcalToken');

      const crmRes = await axios.get(`${API_BASE_URL}/events/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (gcalToken) {
        const timeMin = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString();
        const timeMax = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).toISOString();
        
        try {
          const gcalRes = await fetch(
            `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&orderBy=startTime`,
            { headers: { Authorization: `Bearer ${gcalToken}` } }
          );
          if (gcalRes.ok) {
            const data = await gcalRes.json();
            setGcalEvents(data.items || []);
          }
        } catch (e) {
          console.error("GCal fetch error:", e);
        }
      }
      setEvents(crmRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!newEventData.leadId) return alert("Please select a lead");
    
    try {
      const token = localStorage.getItem('access_token');
      const gcalToken = localStorage.getItem('gcalToken');
      
      await axios.post(`${API_BASE_URL}/leads/${newEventData.leadId}/events`, {
        summary: newEventData.title,
        description: newEventData.description,
        category: newEventData.category,
        date: newEventData.date,
        assigned_to: newEventData.assignedTo,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (gcalToken) {
        try {
          const gcalBody = {
            summary: newEventData.title,
            description: `CRM ${newEventData.category}: ${newEventData.description}\nLead ID: ${newEventData.leadId}`,
            start: {
              dateTime: new Date(newEventData.date).toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
            },
            end: {
              dateTime: new Date(new Date(newEventData.date).getTime() + 3600000).toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
            },
            attendees: newEventData.assignedTo ? [{ email: newEventData.assignedTo }] : []
          };

          if (newEventData.category === 'Meeting') {
            gcalBody.conferenceData = {
              createRequest: {
                requestId: `crm-${Date.now()}`,
                conferenceSolutionKey: { type: 'hangoutsMeet' }
              }
            };
          }

          await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events${newEventData.category === 'Meeting' ? '?conferenceDataVersion=1' : ''}`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${gcalToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(gcalBody)
          });
        } catch (e) { console.error("GCal sync error:", e); }
      }

      setIsCreateModalOpen(false);
      setNewEventData({ title: '', leadId: '', category: 'Meeting', assignedTo: '', date: new Date().toISOString().slice(0, 16), description: '' });
      fetchEvents();
      alert("Event created and synced! Invitations sent.");
    } catch (err) {
      alert("Error creating event: " + (err.response?.data?.detail || err.message));
    }
  };

  const nextMonth = () => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)));
  const prevMonth = () => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)));

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: prevMonthDays - i, month: 'prev', date: new Date(year, month - 1, prevMonthDays - i) });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, month: 'current', date: new Date(year, month, i) });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ day: i, month: 'next', date: new Date(year, month + 1, i) });
    }
    return days;
  };

  const getEventsForDay = (date) => {
    const dayEvents = [];
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const crmDayEvents = [];
    events.forEach(ev => {
      if (ev.date) {
        const evDate = new Date(ev.date);
        if (evDate.toDateString() === targetDate.toDateString()) {
          crmDayEvents.push({ ...ev, type: 'crm' });
        }
      }
    });

    gcalEvents.forEach(ev => {
      const start = ev.start?.dateTime || ev.start?.date;
      if (start) {
        const evDate = new Date(start);
        if (evDate.toDateString() === targetDate.toDateString()) {
          const crmMatch = crmDayEvents.find(crmEv => 
            (crmEv.summary === ev.summary || crmEv.title === ev.summary) &&
            Math.abs(new Date(crmEv.date).getTime() - new Date(start).getTime()) < 60000
          );

          if (crmMatch) {
            if (ev.hangoutLink) crmMatch.hangoutLink = ev.hangoutLink;
            if (ev.htmlLink) crmMatch.htmlLink = ev.htmlLink;
          } else {
            dayEvents.push({ ...ev, type: 'gcal' });
          }
        }
      }
    });

    dayEvents.push(...crmDayEvents);
    return dayEvents;
  };

  const days = getDaysInMonth();
  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const yearNum = currentDate.getFullYear();
  const selectedDayEvents = getEventsForDay(selectedDate);

  return (
    <div className="calendar-page">
      <style>{styles}</style>
      <Sidebar currentModule="calendar" />
      
      <div className="calendar-main">
        <div className="calendar-header">
          <div className="header-left">
            <h2 className="current-month">{monthName} {yearNum}</h2>
            <div className="nav-btns">
              <button className="icon-btn" onClick={prevMonth}><ChevronLeft size={20}/></button>
              <button className="icon-btn" onClick={() => {
                setCurrentDate(new Date());
                setSelectedDate(new Date());
              }}>Today</button>
              <button className="icon-btn" onClick={nextMonth}><ChevronRight size={20}/></button>
            </div>
          </div>
          <div className="header-right">
            <button className="icon-btn" onClick={fetchEvents} style={{gap: '8px'}}>
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Sync
            </button>
            <button className="primary-btn" onClick={() => setIsCreateModalOpen(true)}>
              <Plus size={18} /> New Event
            </button>
          </div>
        </div>

        <div className="calendar-container">
          <div className="days-header">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="day-label">{day}</div>
            ))}
          </div>
          <div className="calendar-grid">
            {days.map((d, i) => {
              const dayEvents = getEventsForDay(d.date);
              const isSelected = d.date.toDateString() === selectedDate.toDateString();
              const isToday = d.date.toDateString() === new Date().toDateString();
              
              return (
                <div 
                  key={i} 
                  className={`calendar-day ${d.month} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                  onClick={() => setSelectedDate(d.date)}
                >
                  <div className="day-number">{d.day}</div>
                  <div className="event-list">
                    {dayEvents.slice(0, 2).map((ev, idx) => (
                      <div key={idx} className={`calendar-event event-${ev.type}`}>
                        {ev.summary || ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="more-indicator">+{dayEvents.length - 2} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="calendar-sidebar">
        <div className="sidebar-section">
          <h3>Daily Agenda</h3>
          <p style={{fontSize: '14px', color: '#64748b', fontWeight: '500'}}>
            {selectedDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="agenda-list">
          {selectedDayEvents.length === 0 ? (
            <div style={{padding: '40px 20px', textAlign: 'center', background: '#f8fafc', borderRadius: '24px', border: '2px dashed #e2e8f0'}}>
              <CalendarIcon size={32} style={{color: '#cbd5e1', marginBottom: '12px'}} />
              <p style={{color: '#94a3b8', fontSize: '14px', fontWeight: '600'}}>No events scheduled</p>
            </div>
          ) : (
            selectedDayEvents.map((ev, idx) => (
              <div key={idx} className="agenda-item" onClick={() => setSelectedEvent(ev)}>
                <span className="agenda-time">
                  {ev.date ? new Date(ev.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'All Day'}
                </span>
                <h4>{ev.summary || ev.title}</h4>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span className={`agenda-badge badge-${ev.type}`}>{ev.type}</span>
                  {ev.hangoutLink && <Video size={16} style={{color: '#6366f1'}} />}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-section" style={{marginTop: 'auto'}}>
          <div className="join-card">
            <h4 style={{fontSize: '16px', fontWeight: '800', marginBottom: '8px'}}>Quick Sync</h4>
            <p style={{fontSize: '12px', opacity: 0.9, marginBottom: '16px'}}>Sync your CRM with Google Calendar to keep everyone updated.</p>
            <button className="join-button-main" onClick={fetchEvents} style={{border: 'none', cursor: 'pointer', width: '100%'}}>
              Refresh Sync
            </button>
          </div>
          
          <div style={{marginTop: '24px'}}>
            <div className="legend-item">
              <div className="legend-dot" style={{background: '#eef2ff', border: '1px solid #e0e7ff'}}></div>
              <span>CRM Events</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot" style={{background: '#f0f9ff', border: '1px solid #e0f2fe'}}></div>
              <span>Google Calendar</span>
            </div>
          </div>
        </div>
      </div>

      {/* Create Event Modal */}
      {isCreateModalOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
          <div className="event-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{fontFamily: 'Sora', fontWeight: 800, margin: 0}}>Quick Schedule</h3>
              <button className="close-btn" onClick={() => setIsCreateModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateEvent} className="modal-body">
              <div className="form-group">
                <label>Event Title</label>
                <input 
                  type="text" className="form-input" placeholder="Discovery Call..." required
                  value={newEventData.title}
                  onChange={e => setNewEventData({...newEventData, title: e.target.value})}
                />
              </div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
                <div className="form-group">
                  <label>Link to Lead</label>
                  <select 
                    className="form-input" required
                    value={newEventData.leadId}
                    onChange={e => setNewEventData({...newEventData, leadId: e.target.value})}
                  >
                    <option value="">Select Lead</option>
                    {leads.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select 
                    className="form-input"
                    value={newEventData.category}
                    onChange={e => setNewEventData({...newEventData, category: e.target.value})}
                  >
                    <option value="Meeting">Meeting (G-Meet)</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Reminder">Reminder</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Assign To (Email Invite)</label>
                <select 
                  className="form-input"
                  value={newEventData.assignedTo}
                  onChange={e => setNewEventData({...newEventData, assignedTo: e.target.value})}
                >
                  <option value="">Select User</option>
                  {users.map(u => <option key={u.id} value={u.email}>{u.name || u.email}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Date & Time</label>
                <input 
                  type="datetime-local" className="form-input" required
                  value={newEventData.date}
                  onChange={e => setNewEventData({...newEventData, date: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  className="form-input" rows="3" placeholder="Notes for the team..."
                  value={newEventData.description}
                  onChange={e => setNewEventData({...newEventData, description: e.target.value})}
                ></textarea>
              </div>
              <button type="submit" className="primary-action">Create & Send Invites</button>
            </form>
          </div>
        </div>
      )}

      {/* View Event Detail Modal */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
          <div className="event-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className={`type-badge badge-${selectedEvent.type}`}>{selectedEvent.type}</span>
              <button className="close-btn" onClick={() => setSelectedEvent(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <h2 className="event-title">{selectedEvent.summary || selectedEvent.title}</h2>
              
              {selectedEvent.hangoutLink && (
                <div className="join-card">
                  <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
                    <div className="icon-circle" style={{background: 'rgba(255,255,255,0.2)', color: 'white'}}>
                      <Video size={20} />
                    </div>
                    <div>
                      <p style={{fontSize: '11px', textTransform: 'uppercase', fontWeight: 800, margin: 0, opacity: 0.8}}>Google Meet</p>
                      <p style={{margin: 0, fontWeight: 700}}>Online Meeting</p>
                    </div>
                  </div>
                  <a href={selectedEvent.hangoutLink} target="_blank" rel="noreferrer" className="join-button-main">Join Now</a>
                </div>
              )}

              <div className="detail-row">
                <div className="icon-circle"><Clock size={18}/></div>
                <div>
                  <p style={{margin: 0, fontWeight: 700}}>{new Date(selectedEvent.date || selectedEvent.start?.dateTime).toLocaleDateString()}</p>
                  <p style={{margin: 0, fontSize: '12px'}}>{new Date(selectedEvent.date || selectedEvent.start?.dateTime).toLocaleTimeString()}</p>
                </div>
              </div>

              {selectedEvent.description && (
                <div className="detail-row" style={{alignItems: 'flex-start'}}>
                  <div className="icon-circle"><MessageSquare size={18}/></div>
                  <p style={{margin: 0, lineHeight: 1.6}}>{selectedEvent.description}</p>
                </div>
              )}

              {selectedEvent.htmlLink && (
                <a href={selectedEvent.htmlLink} target="_blank" rel="noreferrer" 
                   style={{display: 'flex', alignItems: 'center', gap: '8px', color: '#6366f1', textDecoration: 'none', fontWeight: 700, fontSize: '14px', marginTop: '24px'}}>
                  <ExternalLink size={16} /> View in Google Calendar
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
