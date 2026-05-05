"""
Patch script: adds Google Calendar integration to LeadScreen.jsx
Run from project root: python3 patch_leadscreen.py
"""
import re, sys, shutil, os

FILE = "crm_frontend/src/components/lead/LeadScreen.jsx"
BACKUP = FILE + ".bak"

# ── Read original ──────────────────────────────────────────────
with open(FILE, "r") as f:
    src = f.read()

shutil.copy(FILE, BACKUP)
print("Backup saved to", BACKUP)

# ── 1. Add useGoogleLogin import ───────────────────────────────
OLD_IMPORT = 'import "react-datepicker/dist/react-datepicker.css";'
NEW_IMPORT = (
    'import "react-datepicker/dist/react-datepicker.css";\n'
    'import { useGoogleLogin } from "@react-oauth/google";'
)
assert OLD_IMPORT in src, "IMPORT anchor not found"
src = src.replace(OLD_IMPORT, NEW_IMPORT, 1)
print("✅ 1. Added useGoogleLogin import")

# ── 2. Add GCal state vars after events state ─────────────────
OLD_STATE = (
    "  const [events, setEvents] = useState([]);\n"
    "  const [eventsLoading, setEventsLoading] = useState(false);"
)
NEW_STATE = (
    "  const [events, setEvents] = useState([]);\n"
    "  const [eventsLoading, setEventsLoading] = useState(false);\n\n"
    "  // Google Calendar state\n"
    "  const [gcalToken, setGcalToken] = useState(() => localStorage.getItem('gcal_token') || null);\n"
    "  const [gcalEvents, setGcalEvents] = useState([]);\n"
    "  const [gcalLoading, setGcalLoading] = useState(false);"
)
assert OLD_STATE in src, "STATE anchor not found"
src = src.replace(OLD_STATE, NEW_STATE, 1)
print("✅ 2. Added GCal state variables")

# ── 3. Add GCal fetch + hook before fetchEvents ───────────────
OLD_FETCH_ANCHOR = "\n  // Fetch events from backend\n  const fetchEvents = async () => {"
GCAL_BLOCK = """
  // ── Google Calendar ────────────────────────────────────────
  const fetchGCalEvents = async (token) => {
    if (!token) return;
    setGcalLoading(true);
    try {
      const now = new Date().toISOString();
      const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      const res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${now}&timeMax=${future}&singleEvents=true&orderBy=startTime&maxResults=20`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        setGcalEvents(data.items || []);
      } else {
        localStorage.removeItem('gcal_token');
        setGcalToken(null);
        setGcalEvents([]);
      }
    } catch (e) {
      console.error("GCal fetch error:", e);
    } finally {
      setGcalLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    scope: "https://www.googleapis.com/auth/calendar.readonly",
    onSuccess: (tokenResponse) => {
      const token = tokenResponse.access_token;
      localStorage.setItem('gcal_token', token);
      setGcalToken(token);
      fetchGCalEvents(token);
    },
    onError: () => alert("Google sign-in failed. Please try again."),
  });

  useEffect(() => {
    if (gcalToken) fetchGCalEvents(gcalToken);
  }, [gcalToken]);
  // ───────────────────────────────────────────────────────────

"""
assert OLD_FETCH_ANCHOR in src, "FETCH anchor not found"
src = src.replace(OLD_FETCH_ANCHOR, GCAL_BLOCK + "\n  // Fetch events from backend\n  const fetchEvents = async () => {", 1)
print("✅ 3. Added GCal fetch function + login hook")

# ── 4. Replace the Open Events panel ─────────────────────────
# We find the block from "Open Events" comment to after its closing `</div>` pair
# Use a careful marker strategy
OLD_PANEL_START = "                  {/* Open Events */}\n                  <div style={{ padding: '24px 28px' }}>"
OLD_PANEL_END   = "                    )}\n                  </div>\n                </div>"

# Find where old panel ends (right before All Activities)
ALL_ACTIVITIES_MARKER = "\n\n                {/* All Activities Section */}"

panel_start_idx = src.find(OLD_PANEL_START)
assert panel_start_idx != -1, "PANEL START not found"

all_act_idx = src.find(ALL_ACTIVITIES_MARKER, panel_start_idx)
assert all_act_idx != -1, "ALL ACTIVITIES marker not found"

# The old panel is everything from panel_start_idx to all_act_idx
old_panel = src[panel_start_idx:all_act_idx]

NEW_PANEL = """                  {/* Open Events */}
                  <div style={{ padding: '24px 28px' }}>

                    {/* ── Header ── */}
                    <div style={{
                      fontSize: '16px', fontWeight: 600, color: '#111827',
                      marginBottom: '16px', display: 'flex', alignItems: 'center',
                      justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px'
                    }}>
                      <span>Upcoming Events ({events.length + gcalEvents.length})</span>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>

                        {gcalToken ? (
                          <button
                            onClick={() => { localStorage.removeItem('gcal_token'); setGcalToken(null); setGcalEvents([]); }}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '6px',
                              padding: '6px 12px', background: '#fef2f2', border: '1px solid #fecaca',
                              borderRadius: '6px', fontSize: '12px', fontWeight: 500,
                              cursor: 'pointer', color: '#dc2626', fontFamily: 'inherit'
                            }}
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
                            Disconnect Google
                          </button>
                        ) : (
                          <button
                            onClick={() => googleLogin()}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '6px',
                              padding: '6px 12px',
                              background: 'linear-gradient(135deg,#4285f4,#34a853)',
                              border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600,
                              cursor: 'pointer', color: 'white', fontFamily: 'inherit',
                              boxShadow: '0 1px 4px rgba(66,133,244,0.35)'
                            }}
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="white">
                              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            Connect Google Calendar
                          </button>
                        )}

                        <button
                          onClick={() => { window.history.pushState({ modal: 'newEvent' }, ''); setShowNewEventModal(true); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '6px 14px', background: '#f3f4f6', border: 'none',
                            borderRadius: '6px', fontSize: '13px', fontWeight: 500,
                            cursor: 'pointer', color: '#374151', fontFamily: 'inherit'
                          }}
                        >
                          <Plus /> New Event
                        </button>
                      </div>
                    </div>

                    {(eventsLoading || gcalLoading) && (
                      <div style={{ textAlign: 'center', padding: '32px', color: '#9ca3af' }}>Loading events...</div>
                    )}

                    {!eventsLoading && !gcalLoading && events.length === 0 && gcalEvents.length === 0 && (
                      <div style={{
                        color: '#9ca3af', fontSize: '15px', textAlign: 'center',
                        padding: '40px 24px', background: '#fafbfc',
                        borderRadius: '12px', border: '1px dashed #e2e6ea'
                      }}>
                        No upcoming events
                        {!gcalToken && (
                          <div style={{ marginTop: '10px', fontSize: '13px', color: '#6b7280' }}>
                            Connect Google Calendar to sync your meetings here
                          </div>
                        )}
                      </div>
                    )}

                    {!eventsLoading && events.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: gcalEvents.length > 0 ? '16px' : '0' }}>
                        {events.map((event) => (
                          <div key={event.id} style={{
                            padding: '14px 16px', background: '#fff', borderRadius: '10px',
                            border: '1px solid #e9ecef', boxShadow: '0 1px 2px rgba(0,0,0,0.02)', transition: 'all 0.2s'
                          }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e9ecef'; e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.02)'; }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                              <span style={{
                                padding: '3px 10px', fontSize: '11px', fontWeight: 600, borderRadius: '5px',
                                background: event.category === 'Meeting' ? '#e8f0fe' : event.category === 'Call' ? '#e6f7e6' : '#f3e8ff',
                                color: event.category === 'Meeting' ? '#1a56db' : event.category === 'Call' ? '#0e9f0e' : '#7e22ce'
                              }}>{event.category}</span>
                              <button onClick={() => deleteEvent(event.id)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px 6px', borderRadius: '6px', opacity: 0.5 }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.opacity = '1'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#9ca3af'; e.currentTarget.style.opacity = '0.5'; }}
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 4V3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"/></svg>
                              </button>
                            </div>
                            <div style={{ fontWeight: 600, fontSize: '14px', color: '#111827', marginBottom: '6px' }}>{event.summary}</div>
                            <div style={{ fontSize: '12px', color: '#6b7280', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                              <span>📅 {formatDateTime(event.date)}</span>
                              {event.assigned_to && <span>👤 {event.assigned_to}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {!gcalLoading && gcalEvents.length > 0 && (
                      <div>
                        <div style={{
                          fontSize: '11px', fontWeight: 700, color: '#4285f4',
                          textTransform: 'uppercase', letterSpacing: '0.07em',
                          marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px'
                        }}>
                          <svg width="12" height="12" viewBox="0 0 24 24">
                            <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#fbbc04" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                            <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                          </svg>
                          Google Calendar ({gcalEvents.length})
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {gcalEvents.map((gev) => {
                            const start = gev.start?.dateTime || gev.start?.date;
                            const startDate = start ? new Date(start) : null;
                            const isAllDay = !gev.start?.dateTime;
                            return (
                              <div key={gev.id} style={{
                                padding: '14px 16px', background: '#f0f7ff',
                                borderRadius: '10px', border: '1px solid #bfdbfe', transition: 'all 0.2s'
                              }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = '#dbeafe'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = '#f0f7ff'; }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                  <span style={{ padding: '3px 10px', fontSize: '11px', fontWeight: 600, borderRadius: '5px', background: '#dbeafe', color: '#1d4ed8' }}>
                                    Google Calendar
                                  </span>
                                  {gev.htmlLink && (
                                    <a href={gev.htmlLink} target="_blank" rel="noreferrer"
                                      style={{ fontSize: '11px', color: '#4285f4', textDecoration: 'none', fontWeight: 500 }}>
                                      Open ↗
                                    </a>
                                  )}
                                </div>
                                <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e3a5f', marginBottom: '6px' }}>
                                  {gev.summary || '(No title)'}
                                </div>
                                <div style={{ fontSize: '12px', color: '#4b6a8c' }}>
                                  📅 {startDate
                                    ? isAllDay
                                      ? startDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                                      : startDate.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                                    : '—'}
                                </div>
                                {gev.location && (
                                  <div style={{ fontSize: '12px', color: '#4b6a8c', marginTop: '4px' }}>📍 {gev.location}</div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  </div>
                </div>"""

src = src[:panel_start_idx] + NEW_PANEL + src[all_act_idx:]
print("✅ 4. Replaced Upcoming Events panel")

# ── Write output ───────────────────────────────────────────────
with open(FILE, "w") as f:
    f.write(src)

print("\n🎉 All patches applied successfully!")
print(f"   File: {FILE}")
