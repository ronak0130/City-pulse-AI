import React, { useMemo, useState } from 'react';
import { WARDS, DEPARTMENTS, STATUSES, fmtDate, fmtAgo, slaState, tierClass } from '../lib.js';
import { PriorityMeter, PriorityBadge, StatusBadge, EvidencePlate } from '../components.jsx';

const stripe = p => p >= 9 ? 'stripe-critical' : p >= 7 ? 'stripe-high' : p >= 4 ? 'stripe-medium' : 'stripe-low';

export default function Officer({ tickets, wardFilter, setWardFilter, deptFilter, setDeptFilter, simActive, onToggleSim, simOffset, openTicket, setOpenTicket, onStatus, onNote, onUpvote, voted, toast }) {
  const [q, setQ] = useState('');
  const [statusF, setStatusF] = useState('All');
  const [prioF, setPrioF] = useState('All');

  const filtered = useMemo(() => tickets.filter(t => {
    if (wardFilter && t.ward !== wardFilter) return false;
    if (deptFilter && t.department !== deptFilter) return false;
    if (statusF !== 'All' && t.status !== statusF) return false;
    if (prioF !== 'All') {
      const tier = t.priority >= 9 ? 'Critical' : t.priority >= 7 ? 'High' : t.priority >= 4 ? 'Medium' : 'Low';
      if (tier !== prioF) return false;
    }
    if (q) {
      const hay = `${t.id} ${t.title} ${t.citizen} ${t.ward}`.toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  }).sort((a, b) => b.priority - a.priority || b.upvotes - a.upvotes), [tickets, wardFilter, deptFilter, statusF, prioF, q]);

  const open = tickets.filter(t => t.status !== 'Resolved');
  const escalated = tickets.filter(t => t.status === 'Escalated');
  const avgP = tickets.length ? (tickets.reduce((s, t) => s + t.priority, 0) / tickets.length) : 0;
  const selected = openTicket ? tickets.find(t => t.id === openTicket) : null;

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <div className="kicker">Control Ledger · Live Queue</div>
          <h1 className="page-title">Officer Command Desk</h1>
          <p className="page-sub">Every open grievance in one auditable ledger. Filter by ward, desk or severity — click any row to open the inspector.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge b-critical" style={{ fontSize: 11, padding: '7px 12px' }}>● {open.length} in live queue{escalated.length ? ` · ${escalated.length} escalated` : ''}</span>
          <button className={`sla-btn ${simActive ? 'active' : ''}`} onClick={() => onToggleSim(!simActive)}>
            ⚠ {simActive ? 'Simulation ON — tap to reset clock' : 'Simulate SLA Breach (+48h)'}
          </button>
        </div>
      </div>

      {simActive && (
        <div className="esc-banner">
          <span><b className="serif" style={{ fontSize: 17 }}>SLA breach simulation active.</b>{' '}
            The city clock is advanced +48 hours. Tickets past deadline have been auto-escalated — exactly as the production system would.</span>
          <button onClick={() => { setStatusF('Escalated'); }}>Show escalated only →</button>
        </div>
      )}

      <div className="metrics-strip">
        <div><div className="v">{open.length}<span className="tdot" style={{ background: 'var(--terra)' }} /></div><div className="l">Open in queue</div></div>
        <div><div className="v" style={{ color: 'var(--crit-t)' }}>{escalated.length}<span className="tdot" style={{ background: 'var(--crit-t)' }} /></div><div className="l">Escalated · SLA watch</div></div>
        <div><div className="v">{avgP.toFixed(1)}<span className="tdot" style={{ background: 'var(--saffron)' }} /></div><div className="l">Avg severity /10</div></div>
        <div><div className="v">{tickets.filter(t => t.status === 'Resolved').length}<span className="tdot" style={{ background: 'var(--low-t)' }} /></div><div className="l">Resolved &amp; verified</div></div>
      </div>

      <div className="ward-strip">
        <span className="kv-label" style={{ marginRight: 2 }}>Ward quick-filter</span>
        <button className={`ward-pill ${!wardFilter ? 'on' : ''}`} onClick={() => setWardFilter(null)}>All wards <span className="n">{open.length}</span></button>
        {WARDS.map(w => {
          const n = tickets.filter(t => t.ward === w && t.status !== 'Resolved').length;
          const hot = tickets.some(t => t.ward === w && t.priority >= 9 && t.status !== 'Resolved');
          return (
            <button key={w} className={`ward-pill ${wardFilter === w ? 'on' : ''}`} onClick={() => setWardFilter(wardFilter === w ? null : w)}>
              <span className="tdot" style={{ background: hot ? 'var(--crit-t)' : 'var(--spruce)', width: 7, height: 7 }} />{w}<span className="n">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="filter-bar">
        <input className="input" placeholder="Search ID, title, citizen, ward…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search tickets" />
        <select className="input" value={deptFilter || ''} onChange={e => setDeptFilter(e.target.value || null)} aria-label="Department">
          <option value="">All departments</option>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="input" value={statusF} onChange={e => setStatusF(e.target.value)} aria-label="Status">
          <option>All</option>{STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="input" value={prioF} onChange={e => setPrioF(e.target.value)} aria-label="Priority">
          <option>All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
        </select>
        <button className="btn btn-ghost btn-sm" onClick={() => { setQ(''); setWardFilter(null); setDeptFilter(null); setStatusF('All'); setPrioF('All'); }}>Reset</button>
      </div>

      <div className="mono" style={{ fontSize: 11.5, color: 'var(--mut)', marginBottom: 10 }}>
        SHOWING {filtered.length} OF {tickets.length} TICKETS{wardFilter ? ` · WARD: ${wardFilter.toUpperCase()}` : ''}
      </div>

      <div className="tbl-card">
        <div className="tbl-scroll">
          <table>
            <thead><tr><th>Ticket</th><th>Issue</th><th>Ward / Desk</th><th>Priority</th><th>Status</th><th>SLA</th><th>▲</th></tr></thead>
            <tbody>
              {filtered.map(t => {
                const sla = slaState(t, simOffset);
                return (
                  <tr key={t.id} onClick={() => setOpenTicket(t.id)}>
                    <td className={`${stripe(t.priority)}`}><span className="tid">{t.id}</span><div className="tsub">{fmtAgo(t.createdAt, simOffset)}</div></td>
                    <td><div className="ttitle">{t.title}</div><div className="tsub">{t.citizen} · {t.category}</div></td>
                    <td><div style={{ fontWeight: 600, color: 'var(--h)', fontSize: 13 }}>{t.ward}</div><div className="tsub">{t.department}</div></td>
                    <td><PriorityMeter p={t.priority} /></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td><span className={`badge ${sla.cls === 'breached' ? 'b-critical' : sla.cls === 'warn' ? 'b-high' : 'b-low'}`}>{sla.label}</span></td>
                    <td className="mono" style={{ fontWeight: 700, color: 'var(--spruce)' }}>{t.upvotes}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7}><div className="empty-state"><div className="serif">No tickets match this filter</div><p style={{ margin: '6px 0 0' }}>Loosen the filters to see the rest of the queue.</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <Inspector t={selected} onClose={() => setOpenTicket(null)} onStatus={onStatus} onNote={onNote}
          onUpvote={onUpvote} voted={voted} simOffset={simOffset} toast={toast} />
      )}
    </div>
  );
}

function Inspector({ t, onClose, onStatus, onNote, onUpvote, voted, simOffset, toast }) {
  const [note, setNote] = useState('');
  const sla = slaState(t, simOffset);
  const acts = ['Triaged', 'In Progress', 'Resolved', 'Escalated'];
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <aside className="drawer" aria-label={`Ticket inspector ${t.id}`}>
        <div className="drawer-head">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', color: 'var(--pine-mut)' }}>TICKET INSPECTOR · {t.ward.toUpperCase()}</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: '#fff', marginTop: 3 }}>{t.id}</div>
            </div>
            <button onClick={onClose} aria-label="Close inspector" style={{ background: 'none', border: '1px solid #3D2C72', color: '#fff', borderRadius: 7, width: 32, height: 32, cursor: 'pointer', fontSize: 15 }}>×</button>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <StatusBadge status={t.status} /><PriorityBadge p={t.priority} />
            <span className={`badge ${sla.cls === 'breached' ? 'b-critical' : 'b-low'}`}>SLA · {sla.label}</span>
          </div>
        </div>

        <div className="drawer-body">
          <EvidencePlate ticket={t} height={150} />
          <h3 className="serif" style={{ fontSize: 21, color: 'var(--h)', margin: '16px 0 6px' }}>{t.title}</h3>
          <p style={{ margin: '0 0 14px', fontSize: 14 }}>{t.description}</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '11px 18px', marginBottom: 18 }}>
            {[['Citizen', t.citizen], ['Landmark', t.landmark], ['Coordinates', t.coords], ['Filed', fmtAgo(t.createdAt, simOffset)],
              ['Department', t.department], ['Category', t.category], ['SLA deadline', fmtDate(t.slaDeadline)], ['Upvotes', String(t.upvotes)]].map(([k, v]) => (
              <div key={k}><div className="kv-label">{k}</div><div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--h)', marginTop: 2 }}>{v}</div></div>
            ))}
          </div>

          <div className="findings">
            <div className="kv-label">AI assessment</div>
            <p style={{ margin: '5px 0 5px', color: 'var(--h)' }}>{t.aiSummary}</p>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--mut)' }}>{t.aiReasoning}</p>
            <div style={{ marginTop: 9 }}><PriorityMeter p={t.priority} /></div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
            <button className={`upvote ${voted[t.id] ? 'voted' : ''}`} onClick={() => onUpvote(t.id)}>▲ {t.upvotes} citizen support</button>
          </div>

          <div style={{ marginTop: 22 }}>
            <div className="kv-label" style={{ marginBottom: 9 }}>Desk action · change status</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {acts.map(s => (
                <button key={s} className={`btn btn-sm ${t.status === s ? (s === 'Escalated' ? 'btn-terra' : 'btn-spruce') : 'btn-ghost'}`}
                  onClick={() => { onStatus(t.id, s); toast('Status updated', `${t.id} → ${s}. The citizen ledger reflects it immediately.`, 'ok'); }}>{s}</button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 24 }}>
            <div className="kv-label" style={{ marginBottom: 9 }}>Officer notes</div>
            {t.notes.length === 0 && <p style={{ fontSize: 13.5, color: 'var(--mut)', margin: '0 0 10px' }}>No notes yet. Field observations belong here — they publish to the citizen audit trail.</p>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 12 }}>
              {t.notes.map((n, i) => (
                <div key={i} className="note-item">
                  <b style={{ color: 'var(--h)' }}>{n.by}</b> <span className="mono" style={{ fontSize: 10.5, color: 'var(--mut)' }}>{fmtDate(n.at)}</span>
                  <div style={{ marginTop: 3 }}>{n.text}</div>
                </div>
              ))}
            </div>
            <textarea className="input" rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Add a field note — crew ETA, material ordered, site verified…" />
            <button className="btn btn-terra btn-sm" style={{ marginTop: 10 }} disabled={!note.trim()}
              onClick={() => { onNote(t.id, note.trim()); setNote(''); toast('Note filed', 'Your note is now part of the public audit trail for ' + t.id + '.', 'ok'); }}>
              File officer note →
            </button>
          </div>

          <div style={{ marginTop: 24 }}>
            <div className="kv-label" style={{ marginBottom: 8 }}>Audit trail</div>
            <div className="ledger-log">
              {t.audit.map((a, i) => (
                <div key={i} className={`log-ev ${a.tone === 'crimson' ? 'crimson' : a.tone === 'terracotta' ? 'terra' : ''}`}>
                  <i />{a.text}<small>{fmtDate(a.at)}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
