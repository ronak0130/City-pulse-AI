import React, { useMemo, useState, useEffect } from 'react';
import { fmtDate, fmtAgo, slaState } from '../lib.js';
import { PriorityMeter, PriorityBadge, StatusBadge, EvidencePlate } from '../components.jsx';

const NODES = ['Registered', 'AI Triaged', 'Assigned', 'In Progress', 'Resolved'];
function nodeIndex(t) {
  if (t.status === 'Resolved') return 4;
  if (t.status === 'In Progress' || t.status === 'Escalated') return 3;
  if (t.status === 'Triaged') return 2;
  return 1;
}

export default function Track({ tickets, trackId, setTrackId, onUpvote, voted, simOffset, toast }) {
  const [query, setQuery] = useState(trackId || '');
  useEffect(() => { if (trackId) setQuery(trackId); }, [trackId]);
  const ticket = useMemo(() => {
    const q = (trackId || '').trim().toUpperCase();
    if (!q) return null;
    return tickets.find(t => t.id.toUpperCase() === q) ||
      tickets.find(t => t.id.toUpperCase().includes(q)) || null;
  }, [tickets, trackId]);
  const notFound = trackId && !ticket;

  const chips = tickets.slice(0, 8);

  return (
    <div className="wrap page">
      <div style={{ textAlign: 'center', maxWidth: 720, margin: '6px auto 26px' }}>
        <div className="kicker">Official Dispatch Ledger</div>
        <h1 className="page-title" style={{ fontSize: 40 }}>Track your ticket</h1>
        <p className="page-sub" style={{ margin: '0 auto' }}>Enter the serial ID from your dispatch receipt — e.g. <span className="mono">AMC-2026-1047</span> — and read the full audit trail.</p>
      </div>

      <div className="lookup">
        <form className="lookup-bar" onSubmit={e => { e.preventDefault(); setTrackId(query.trim().toUpperCase()); }}>
          <span className="mono" style={{ color: 'var(--terra)', paddingLeft: 10, fontSize: 17 }}>⌖</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="AMC-2026-XXXX" aria-label="Ticket ID" inputMode="text" />
          <button className="btn btn-spruce" type="submit">Track Ticket</button>
        </form>
        <div className="id-chips">
          {chips.map(t => (
            <button key={t.id} className="id-chip" onClick={() => { setQuery(t.id); setTrackId(t.id); }}>{t.id}</button>
          ))}
        </div>
      </div>

      {notFound && (
        <div className="card empty-state" style={{ maxWidth: 640, margin: '28px auto 0' }}>
          <div className="serif">No ledger entry found</div>
          <p style={{ margin: '8px 0 0' }}>We could not find <span className="mono">{trackId}</span>. Check the serial on your receipt, or try one of the quick-select IDs above.</p>
        </div>
      )}

      {!trackId && (
        <div className="card empty-state" style={{ maxWidth: 640, margin: '28px auto 0' }}>
          <div className="serif">The ledger is waiting.</div>
          <p style={{ margin: '8px 0 0' }}>Search by serial ID to open a ticket dossier — progress track, evidence plate, audit log and all.</p>
        </div>
      )}

      {ticket && <TicketDossier t={ticket} onUpvote={onUpvote} voted={voted} simOffset={simOffset} toast={toast} />}
    </div>
  );
}

function TicketDossier({ t, onUpvote, voted, simOffset, toast }) {
  const idx = nodeIndex(t);
  const sla = slaState(t, simOffset);
  const escalated = t.status === 'Escalated';
  const times = [
    fmtDate(t.createdAt), fmtDate(t.createdAt + 3600000 * 0.4),
    t.status !== 'Registered' ? fmtDate(t.createdAt + 3600000 * 2) : '—',
    (t.status === 'In Progress' || escalated) ? fmtDate(t.createdAt + 3600000 * 5) : '—',
    t.resolvedAt ? fmtDate(t.resolvedAt) : '—',
  ];

  return (
    <div className="card track-card" style={{ maxWidth: 1040, margin: '30px auto 0' }}>
      {escalated && (
        <div className="esc-band">
          <span className="sq" />
          <b className="serif" style={{ fontSize: 16.5 }}>ESCALATED — SLA BREACH</b>
          <span style={{ fontSize: 13, opacity: .92 }}>This ticket breached its {t.slaHours}h deadline and was auto-escalated to the senior desk. Clock: <span className="mono">{sla.label}</span></span>
        </div>
      )}
      <div style={{ padding: '24px 28px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div>
            <div className="mono" style={{ fontSize: 12, color: 'var(--terra)', fontWeight: 700, letterSpacing: '.06em' }}>{t.id} · {t.ward.toUpperCase()} WARD</div>
            <h2 className="serif" style={{ fontSize: 26, color: 'var(--h)', margin: '6px 0 4px' }}>{t.title}</h2>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <StatusBadge status={t.status} /><PriorityBadge p={t.priority} />
              <span className="mono" style={{ fontSize: 12, color: 'var(--mut)' }}>{t.department}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className={`badge ${sla.cls === 'breached' ? 'b-critical' : sla.cls === 'warn' ? 'b-high' : 'b-low'}`} style={{ fontSize: 11, padding: '6px 11px' }}>⏱ {sla.label}</span>
            <button className={`upvote ${voted[t.id] ? 'voted' : ''}`} onClick={() => { onUpvote(t.id); toast(voted[t.id] ? 'Upvote removed' : 'Upvoted', `${t.id} now carries more citizen weight in the queue.`, 'ok'); }}>
              ▲ {t.upvotes} <span style={{ fontWeight: 500, fontSize: 12 }}>supporters</span>
            </button>
          </div>
        </div>

        <div className="progress-track" aria-label="Ticket progress">
          {NODES.map((n, i) => (
            <div key={n} className={`pt-node ${i < idx ? 'done linked' : ''} ${i === idx ? (t.status === 'Resolved' ? 'done' : 'now linked-next') : ''} ${i < idx ? 'linked-next' : ''}`}>
              <div className="sqm" />
              <div className="lb">{n}</div>
              <div className="ts">{times[i]}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 26, marginTop: 8 }}>
          <div>
            <div className="kv-label" style={{ marginBottom: 10 }}>Evidence plate</div>
            <EvidencePlate ticket={t} height={190} />
            <p style={{ fontSize: 14, color: 'var(--body)', margin: '14px 0 0' }}>{t.description}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 22px', marginTop: 16 }}>
              {[['Reported by', t.citizen], ['Landmark', t.landmark], ['Coordinates', t.coords], ['Filed', `${fmtDate(t.createdAt)} · ${fmtAgo(t.createdAt)}`],
                ['Severity', `${t.priority}/10 · ${t.department}`], ['SLA deadline', fmtDate(t.slaDeadline)]].map(([k, v]) => (
                <div key={k}><div className="kv-label">{k}</div><div style={{ fontSize: 13.5, color: 'var(--h)', fontWeight: 600, marginTop: 2 }}>{v}</div></div>
              ))}
            </div>
            <div style={{ marginTop: 14 }}><PriorityMeter p={t.priority} /></div>
          </div>

          <div>
            <div className="kv-label" style={{ marginBottom: 10 }}>Dispatch ledger · audit trail</div>
            <div className="ledger-log">
              {t.audit.map((a, i) => (
                <div key={i} className={`log-ev ${a.tone === 'crimson' ? 'crimson' : a.tone === 'terracotta' ? 'terra' : ''}`}>
                  <i />{a.text}<small>{fmtDate(a.at)} · {fmtAgo(a.at)}</small>
                </div>
              ))}
              {t.notes.map((n, i) => (
                <div key={'n' + i} className="log-ev terra"><i />Officer note — {n.by}<small style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 12.5, color: 'var(--body)' }}>“{n.text}”</small><small>{fmtDate(n.at)}</small></div>
              ))}
            </div>
            <div className="findings" style={{ marginTop: 16 }}>
              <div className="kv-label" style={{ marginBottom: 4 }}>AI assessment</div>
              <p style={{ margin: '0 0 6px', color: 'var(--h)' }}>{t.aiSummary}</p>
              <p style={{ margin: 0, color: 'var(--mut)', fontSize: 12.5 }}>{t.aiReasoning}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
