import React, { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Moon, Settings, ShieldCheck, Sun, User } from 'lucide-react';
import { load, save, seedTickets, LS_TICKETS, LS_SETTINGS, LS_SIM, DEPT_CODES, DEFAULT_GEMINI_KEY } from './lib.js';
import { LogoMark, SettingsModal } from './components.jsx';
import GeminiChatbot from './GeminiChatbot.jsx';
import Home from './pages/Home.jsx';
import Report from './pages/Report.jsx';
import Track from './pages/Track.jsx';
import Officer from './pages/Officer.jsx';
import CityMap from './pages/CityMap.jsx';

const LS_THEME = 'civicpulse_theme_v1';

const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'report', label: 'Report Issue' },
  { id: 'track', label: 'Track Complaint' },
  { id: 'map', label: 'City Map' },
  { id: 'officer', label: 'Dashboard' },
];

let seq = 1048;

export default function App() {
  const [tickets, setTickets] = useState(() => load(LS_TICKETS, null) || seedTickets());
  const [settings, setSettings] = useState(() => {
    const saved = load(LS_SETTINGS, null);
    if (saved && saved.apiKey) return saved;
    return { apiKey: DEFAULT_GEMINI_KEY, model: saved?.model || 'gemini-2.0-flash', mode: 'live' };
  });
  const [theme, setTheme] = useState(() => {
    const saved = load(LS_THEME, 'light');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [simOffset, setSimOffset] = useState(() => load(LS_SIM, 0));
  const [page, setPage] = useState(() => {
    const h = location.hash.replace('#', '');
    return NAV.some(n => n.id === h) ? h : 'home';
  });
  const [trackId, setTrackId] = useState('');
  const [reportPrefill, setReportPrefill] = useState('');
  const [wardFilter, setWardFilter] = useState(null);
  const [deptFilter, setDeptFilter] = useState(null);
  const [openTicket, setOpenTicket] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [role, setRole] = useState('Citizen');
  const [toasts, setToasts] = useState([]);
  const [voted, setVoted] = useState(() => load('civicpulse_voted_v3', {}));
  const toastId = useRef(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save(LS_THEME, theme);
  }, [theme]);

  useEffect(() => { save(LS_TICKETS, tickets); }, [tickets]);
  useEffect(() => { save(LS_SETTINGS, settings); }, [settings]);
  useEffect(() => { save(LS_SIM, simOffset); }, [simOffset]);
  useEffect(() => { save('civicpulse_voted_v3', voted); }, [voted]);
  useEffect(() => { history.replaceState(null, '', '#' + page); window.scrollTo({ top: 0 }); }, [page]);

  const simActive = simOffset >= 48 * 3600000;
  const openCount = tickets.filter(t => t.status !== 'Resolved').length;
  const escTickets = tickets.filter(t => t.status === 'Escalated' || t.priority >= 9);

  function toast(title, body, tone = 'terra') {
    const id = ++toastId.current;
    setToasts(ts => [...ts.slice(-3), { id, title, body, tone }]);
    setTimeout(() => setToasts(ts => ts.filter(t => t.id !== id)), 5200);
  }

  function go(id) {
    setPage(id);
    setShowNotifs(false);
    setShowRoleMenu(false);
  }
  function goTrack(id) {
    setTrackId(id);
    go('track');
  }
  function goReportWithCategory(sampleText) {
    setReportPrefill(sampleText);
    go('report');
  }
  function openOfficerWard(ward, dept = null) {
    setWardFilter(ward);
    setDeptFilter(dept);
    go('officer');
  }

  function toggleSim(on) {
    if (on) {
      setTickets(ts => ts.map(t => {
        if (t.status !== 'Resolved' && t.status !== 'Escalated' && t.slaDeadline < Date.now() + 48 * 3600000) {
          return {
            ...t, status: 'Escalated', escalatedBySim: true, prevStatus: t.status,
            audit: [...t.audit, { text: 'SLA breached under +48h simulation — auto-escalated to senior desk', at: Date.now(), tone: 'crimson' }],
          };
        }
        return t;
      }));
      setSimOffset(48 * 3600000);
      toast('SLA breach simulated', 'City clock advanced +48h. Tickets past deadline are now escalated.', 'err');
    } else {
      setTickets(ts => ts.map(t => {
        if (t.escalatedBySim) return { ...t, status: t.prevStatus || 'Triaged', escalatedBySim: false, prevStatus: null };
        return t;
      }));
      setSimOffset(0);
      toast('Simulation reset', 'Clock restored. Simulation-escalated tickets returned to previous status.', 'ok');
    }
  }

  function createTicket({ description, ward, citizen, landmark, photo, analysis }) {
    const id = `AMC-2026-${seq++}`;
    const title = description.length > 52 ? description.slice(0, 52).replace(/\s+\S*$/, '') + '…' : description;
    const created = {
      id, title, description, category: analysis.category, imageKind: analysis.kind || 'road',
      photo: photo || null, ward, department: analysis.department, priority: analysis.priority,
      status: 'Registered', citizen, phone: '+91 98XXX XXXXX', landmark,
      coords: '23.03° N · 72.58° E', upvotes: 1,
      createdAt: Date.now(), slaDeadline: Date.now() + (analysis.priority >= 9 ? 24 : analysis.priority >= 7 ? 48 : analysis.priority >= 4 ? 96 : 168) * 3600000,
      slaHours: analysis.priority >= 9 ? 24 : analysis.priority >= 7 ? 48 : analysis.priority >= 4 ? 96 : 168,
      resolvedAt: null, aiSummary: analysis.summary, aiReasoning: analysis.reasoning,
      notes: [], escalatedBySim: false, prevStatus: null,
      audit: [
        { text: 'Grievance registered via CivicPulse desk', at: Date.now(), tone: 'spruce' },
        { text: `AI triage complete — priority ${analysis.priority}/10 · ${analysis.department} (${analysis.engine})`, at: Date.now(), tone: 'spruce' },
        { text: 'Duplicate check clear · routed to department desk', at: Date.now(), tone: 'terracotta' },
      ],
    };
    setTickets(ts => [created, ...ts]);
    setTimeout(() => {
      setTickets(ts => ts.map(t => t.id === id && t.status === 'Registered'
        ? { ...t, status: 'Triaged', audit: [...t.audit, { text: `${DEPT_CODES[analysis.department] || 'DESK'} desk acknowledged · crew scheduling`, at: Date.now(), tone: 'spruce' }] }
        : t));
    }, 4500);
    return created;
  }

  function mergeDuplicate(id) {
    const current = tickets.find(t => t.id === id);
    if (!current) return null;
    const merged = { ...current, upvotes: current.upvotes + 1, audit: [...current.audit, { text: 'Duplicate report merged · citizen upvote recorded', at: Date.now(), tone: 'terracotta' }] };
    setTickets(ts => ts.map(t => (t.id === id ? merged : t)));
    return merged;
  }

  function updateStatus(id, status) {
    setTickets(ts => ts.map(t => t.id === id ? {
      ...t, status,
      resolvedAt: status === 'Resolved' ? Date.now() : t.resolvedAt,
      audit: [...t.audit, { text: `Status changed to ${status} by officer desk`, at: Date.now(), tone: status === 'Escalated' ? 'crimson' : status === 'Resolved' ? 'spruce' : 'terracotta' }],
    } : t));
  }

  function addNote(id, text) {
    setTickets(ts => ts.map(t => t.id === id ? {
      ...t,
      notes: [...t.notes, { by: 'Officer Command', text, at: Date.now() }],
      audit: [...t.audit, { text: 'Officer note filed to citizen-visible audit trail', at: Date.now(), tone: 'terracotta' }],
    } : t));
  }

  function upvote(id) {
    setVoted(v => ({ ...v, [id]: !v[id] }));
    setTickets(ts => ts.map(t => t.id === id ? { ...t, upvotes: t.upvotes + (voted[id] ? -1 : 1) } : t));
  }

  return (
    <div>
      {/* ── Clean 78px Navigation Bar ── */}
      <header className="masthead">
        <div className="wrap">
          <button type="button" className="logo" onClick={() => go('home')} aria-label="CivicPulse AI home">
            <LogoMark size={38} />
            <div className="wordmark">
              CivicPulse <span>AI</span>
              <small>Ahmedabad Civic Desk</small>
            </div>
          </button>

          <nav className="mainnav" aria-label="Primary navigation">
            {NAV.map(n => (
              <button key={n.id} type="button" className={page === n.id ? 'active' : ''} onClick={() => go(n.id)}>
                {n.label}
              </button>
            ))}
          </nav>

          <div className="nav-actions">
            {/* Day / Night Theme Toggle */}
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme(t => (t === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Switch to night riverfront' : 'Switch to daytime riverfront'}
            >
              {theme === 'light' ? <Moon size={17} strokeWidth={1.8} /> : <Sun size={17} strokeWidth={1.8} />}
            </button>

            {/* Notifications */}
            <div className="role-wrap">
              <button
                type="button"
                className="icon-btn"
                onClick={() => { setShowNotifs(v => !v); setShowRoleMenu(false); }}
                aria-label="Notifications"
                aria-expanded={showNotifs}
              >
                <Bell size={17} strokeWidth={1.8} />
                {escTickets.length > 0 && <span className="notif-dot" />}
              </button>
              {showNotifs && (
                <div className="nav-popover" role="menu">
                  <div className="nav-pop-head">
                    <span>Civic Alerts</span>
                    <span>{openCount} OPEN</span>
                  </div>
                  {escTickets.slice(0, 4).map(t => (
                    <button key={t.id} type="button" className="nav-pop-item" onClick={() => goTrack(t.id)}>
                      <span className="tdot" style={{ background: t.status === 'Escalated' ? '#8C2D19' : '#B67D5F', marginTop: 5 }} />
                      <div>
                        <div><strong>{t.id}</strong> · {t.ward}</div>
                        <small>{t.title}</small>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Citizen Role Dropdown */}
            <div className="role-wrap">
              <button
                type="button"
                className="role-btn"
                onClick={() => { setShowRoleMenu(v => !v); setShowNotifs(false); }}
                aria-haspopup="menu"
                aria-expanded={showRoleMenu}
              >
                {role === 'Citizen' ? <User size={15} strokeWidth={1.8} /> : <ShieldCheck size={15} strokeWidth={1.8} />}
                <span>{role}</span>
                <ChevronDown size={14} strokeWidth={1.8} />
              </button>
              {showRoleMenu && (
                <div className="nav-popover" style={{ width: 220 }} role="menu">
                  <div className="nav-pop-head"><span>Active Role</span></div>
                  <button type="button" className="nav-pop-item" onClick={() => { setRole('Citizen'); go('home'); }}>
                    <User size={15} strokeWidth={1.8} style={{ marginTop: 2 }} />
                    <div><div>Citizen</div><small>Report &amp; track grievances</small></div>
                  </button>
                  <button type="button" className="nav-pop-item" onClick={() => { setRole('AMC Officer'); go('officer'); }}>
                    <ShieldCheck size={15} strokeWidth={1.8} style={{ marginTop: 2 }} />
                    <div><div>AMC Officer</div><small>Open Officer Dashboard</small></div>
                  </button>
                  <button type="button" className="nav-pop-item" onClick={() => { setShowRoleMenu(false); setShowSettings(true); }}>
                    <Settings size={15} strokeWidth={1.8} style={{ marginTop: 2 }} />
                    <div><div>AI Engine Settings</div><small>Gemini API &amp; model</small></div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile navigation strip */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {NAV.map(n => (
          <button key={n.id} type="button" className={page === n.id ? 'active' : ''} onClick={() => go(n.id)}>
            {n.label}
          </button>
        ))}
      </nav>

      <main>
        {page === 'home' && (
          <Home
            tickets={tickets}
            theme={theme}
            go={go}
            goTrack={goTrack}
            goReportWithCategory={goReportWithCategory}
          />
        )}
        {page === 'report' && (
          <Report
            tickets={tickets}
            settings={settings}
            onCreate={createTicket}
            onMerge={mergeDuplicate}
            toast={toast}
            goTrack={goTrack}
            prefillText={reportPrefill}
          />
        )}
        {page === 'track' && (
          <Track
            tickets={tickets}
            trackId={trackId}
            setTrackId={setTrackId}
            onUpvote={upvote}
            voted={voted}
            simOffset={simOffset}
            toast={toast}
          />
        )}
        {page === 'map' && (
          <CityMap tickets={tickets} openOfficerWard={openOfficerWard} />
        )}
        {page === 'officer' && (
          <Officer
            tickets={tickets}
            wardFilter={wardFilter}
            setWardFilter={setWardFilter}
            deptFilter={deptFilter}
            setDeptFilter={setDeptFilter}
            simActive={simActive}
            onToggleSim={toggleSim}
            simOffset={simOffset}
            openTicket={openTicket}
            setOpenTicket={setOpenTicket}
            onStatus={updateStatus}
            onNote={addNote}
            onUpvote={upvote}
            voted={voted}
            toast={toast}
          />
        )}
      </main>

      <footer>
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <div style={{ display: 'flex', gap: 11, alignItems: 'center', marginBottom: 12 }}>
                <LogoMark size={32} />
                <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>
                  CivicPulse <em className="serif" style={{ fontStyle: 'italic', color: 'var(--accent-primary)' }}>AI</em>
                </span>
              </div>
              <p style={{ fontSize: 13.5, maxWidth: 380, margin: 0 }}>
                Smart municipal grievance platform for Ahmedabad — AI-assisted triage, duplicate detection, and transparent SLA accountability.
              </p>
              <div className="mono" style={{ fontSize: 10.5, letterSpacing: '0.1em', marginTop: 14 }}>
                AHMEDABAD, GUJARAT · 23.03° N, 72.58° E
              </div>
            </div>
            <div>
              <h4>Navigate</h4>
              {NAV.map(n => <button key={n.id} type="button" className="link" onClick={() => go(n.id)}>{n.label}</button>)}
            </div>
            <div>
              <h4>Administration</h4>
              <button type="button" className="link" onClick={() => setShowSettings(true)}>AI Engine Settings</button>
              <button type="button" className="link" onClick={() => openOfficerWard(null)}>Officer Dashboard</button>
              <button type="button" className="link" onClick={() => {
                if (confirm('Reset the local ledger to the 10 seeded tickets?')) {
                  localStorage.removeItem(LS_TICKETS);
                  setTickets(seedTickets());
                  toast('Ledger reset', 'The 10 seeded Ahmedabad tickets have been restored.', 'ok');
                }
              }}>Restore seeded ledger</button>
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border-color)', padding: '16px 0 22px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, fontSize: 12 }}>
            <span>© 2026 CivicPulse AI · Ahmedabad Municipal Corporation</span>
            <span className="mono" style={{ letterSpacing: '0.06em' }}>SABARMATI RIVERFRONT · SMART GOVERNANCE</span>
          </div>
        </div>
      </footer>

      {showSettings && (
        <SettingsModal
          settings={settings}
          onClose={() => setShowSettings(false)}
          onSave={s => {
            setSettings(s);
            toast('AI engine updated', s.mode === 'live' && s.apiKey ? `Live Gemini (${s.model}) is active.` : 'Smart Demo AI is active.', 'ok');
          }}
          toast={toast}
        />
      )}

      <div className="toasts" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.tone === 'ok' ? 'ok' : t.tone === 'err' ? 'err' : ''}`}>
            <b>{t.title}</b><span>{t.body}</span>
          </div>
        ))}
      </div>

      <GeminiChatbot tickets={tickets} settings={settings} go={go} goTrack={goTrack} />
    </div>
  );
}
