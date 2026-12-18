import React, { useState } from 'react';
import { priorityLabel, tierClass, DEPARTMENTS, DEPT_CODES } from './lib.js';

export function LogoMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M7 41V22C7 12.6 14.6 5 24 5s17 7.6 17 17v19" stroke="#4338CA" strokeWidth="3.2" fill="none" />
      <path className="logo-pulse" d="M3 24h13l3.5-8 5 13L28 18l2.5 6H45" stroke="#FF4D6D" strokeWidth="2.6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M7 41h34" stroke="#4338CA" strokeWidth="3.2" />
    </svg>
  );
}

export function PriorityBadge({ p }) {
  return <span className={`badge b-${tierClass(p)}`}>{priorityLabel(p)}</span>;
}
export function StatusBadge({ status }) {
  const map = {
    'Resolved': 'b-low', 'Escalated': 'b-critical', 'In Progress': 'b-spruce',
    'Triaged': 'b-medium', 'Registered': 'b-stone',
  };
  return <span className={`badge ${map[status] || 'b-stone'}`}>{status}</span>;
}

export function PriorityMeter({ p, showLabel = true }) {
  const cls = p >= 9 ? 'on-c' : p >= 7 ? 'on-h' : p >= 4 ? 'on-m' : 'on-l';
  return (
    <span className="pmeter-wrap">
      <span className="pmeter" title={`Severity ${p}/10`}>
        {Array.from({ length: 10 }).map((_, i) => <i key={i} className={i < p ? cls : ''} />)}
      </span>
      {showLabel && <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--h)' }}>{p}/10</span>}
    </span>
  );
}

/* Recoloured SVG evidence thumbnails — Neon Monsoon indigo / raspberry / marigold / teal */
export function ThumbSVG({ kind = 'road', height = 150 }) {
  const scenes = {
    manhole: (
      <>
        <rect width="400" height="200" fill="#E9E2FF" />
        <rect y="118" width="400" height="82" fill="#D9CFF5" />
        <circle cx="200" cy="128" r="44" fill="#4338CA" />
        <circle cx="200" cy="128" r="33" fill="#17102E" />
        <circle cx="200" cy="128" r="22" fill="#0E0820" />
        <rect x="186" y="62" width="28" height="56" rx="3" fill="#FF4D6D" />
        <rect x="180" y="56" width="40" height="7" rx="3" fill="#BE123C" />
        <rect x="96" y="102" width="16" height="30" rx="2" fill="#FFC400" transform="rotate(-8 96 102)" />
        <text x="200" y="182" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="11" fill="#6E6884">OPEN MANHOLE · NO COVER</text>
      </>
    ),
    water: (
      <>
        <rect width="400" height="200" fill="#CFFAFE" />
        <path d="M0 132 Q60 112 120 132 T240 132 T360 132 T400 126 V200 H0Z" fill="#0891B2" opacity=".85" />
        <path d="M0 150 Q70 134 140 150 T280 150 T400 144 V200 H0Z" fill="#4338CA" opacity=".9" />
        <rect x="176" y="52" width="48" height="66" rx="4" fill="#FF4D6D" />
        <path d="M200 118 v34" stroke="#F4F1FF" strokeWidth="7" strokeLinecap="round" />
        <path d="M150 84 q14 16 0 26 M250 84 q-14 16 0 26" stroke="#0891B2" strokeWidth="4" fill="none" strokeLinecap="round" />
        <text x="200" y="186" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="11" fill="#FFFFFF">PIPELINE BURST · FLOODING</text>
      </>
    ),
    wire: (
      <>
        <rect width="400" height="200" fill="#FFE4E6" />
        <rect x="296" y="18" width="10" height="130" fill="#4338CA" />
        <rect x="252" y="30" width="86" height="6" fill="#4338CA" />
        <path d="M0 44 Q150 106 258 38" stroke="#BE123C" strokeWidth="4" fill="none" />
        <path d="M258 38 L236 92" stroke="#FF4D6D" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M236 92 l-12 14 M236 92 l-2 18 M236 92 l16 12" stroke="#FFC400" strokeWidth="4" strokeLinecap="round" />
        <circle cx="88" cy="150" r="7" fill="#FF4D6D" /><circle cx="126" cy="158" r="7" fill="#4338CA" />
        <rect y="166" width="400" height="34" fill="#D9CFF5" />
        <text x="200" y="188" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="11" fill="#6E6884">EXPOSED LIVE CONDUCTOR</text>
      </>
    ),
    waste: (
      <>
        <rect width="400" height="200" fill="#E9E2FF" />
        <rect x="118" y="86" width="164" height="82" rx="6" fill="#166534" />
        <rect x="104" y="72" width="192" height="16" rx="4" fill="#4338CA" />
        <circle cx="160" cy="64" r="15" fill="#FFC400" /><circle cx="210" cy="52" r="18" fill="#D97706" /><circle cx="252" cy="66" r="13" fill="#FF4D6D" />
        <rect x="176" y="112" width="48" height="7" rx="3" fill="#FFFFFF" opacity=".8" />
        <text x="200" y="190" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="11" fill="#6E6884">WASTE ACCUMULATION</text>
      </>
    ),
    light: (
      <>
        <rect width="400" height="200" fill="#17102E" />
        <rect x="120" y="36" width="9" height="118" fill="#F4F1FF" opacity=".85" />
        <path d="M112 44 h58" stroke="#F4F1FF" strokeWidth="6" strokeLinecap="round" opacity=".85" />
        <circle cx="188" cy="58" r="13" fill="none" stroke="#9C8FB8" strokeWidth="3" strokeDasharray="4 4" />
        <path d="M60 70 l14 14 M74 70 L60 84 M310 60 l12 12 M322 60 l-12 12" stroke="#B9A8E8" strokeWidth="3" strokeLinecap="round" />
        <rect y="164" width="400" height="36" fill="#0E0820" />
        <text x="200" y="187" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="11" fill="#B9A8E8">STREET LIGHT OUTAGE</text>
      </>
    ),
    signal: (
      <>
        <rect width="400" height="200" fill="#E9E2FF" />
        <rect x="184" y="20" width="32" height="96" rx="9" fill="#17102E" />
        <circle cx="200" cy="42" r="10" fill="#991B1B" opacity=".35" stroke="#F5B7B7" strokeWidth="2" />
        <circle cx="200" cy="68" r="10" fill="#D97706" opacity=".4" stroke="#F3D08A" strokeWidth="2" />
        <circle cx="200" cy="94" r="10" fill="none" stroke="#9C8FB8" strokeWidth="2" strokeDasharray="3 3" />
        <rect x="196" y="116" width="8" height="60" fill="#4338CA" />
        <rect y="176" width="400" height="24" fill="#D9CFF5" />
        <text x="200" y="192" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="11" fill="#6E6884">SIGNAL CONTROLLER FAULT</text>
      </>
    ),
    road: (
      <>
        <rect width="400" height="200" fill="#E9E2FF" />
        <path d="M0 200 L150 66 H250 L400 200Z" fill="#44405C" />
        <path d="M196 200 L200 80" stroke="#F4F1FF" strokeWidth="5" strokeDasharray="16 12" />
        <ellipse cx="168" cy="150" rx="34" ry="12" fill="#17102E" />
        <ellipse cx="168" cy="147" rx="34" ry="12" fill="#FF4D6D" opacity=".55" />
        <rect x="268" y="98" width="13" height="24" rx="2" fill="#FFC400" transform="rotate(14 268 98)" />
        <text x="200" y="188" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="11" fill="#FFFFFF">CARRIAGEWAY DEFECT</text>
      </>
    ),
  };
  return (
    <svg viewBox="0 0 400 200" width="100%" height={height} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${kind} evidence illustration`}>
      {scenes[kind] || scenes.road}
    </svg>
  );
}

export function EvidencePlate({ ticket, height = 170 }) {
  return (
    <div className="evidence" style={{ height }}>
      <span className="corner c-tl" /><span className="corner c-tr" /><span className="corner c-bl" /><span className="corner c-br" />
      {ticket.photo
        ? <img src={ticket.photo} alt="Citizen evidence" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <ThumbSVG kind={ticket.imageKind} height={height} />}
      <div className="mono" style={{ position: 'absolute', right: 12, bottom: 8, fontSize: 9.5, letterSpacing: '.1em', background: 'rgba(23,16,46,.82)', color: '#FFFFFF', padding: '3px 8px', borderRadius: 4 }}>
        EVIDENCE PLATE · {ticket.id}
      </div>
    </div>
  );
}

export function SettingsModal({ settings, onClose, onSave, toast }) {
  const [key, setKey] = useState(settings.apiKey || '');
  const [model, setModel] = useState(settings.model || 'gemini-2.0-flash');
  const [mode, setModeLocal] = useState(settings.mode || 'demo');
  const [testing, setTesting] = useState(false);

  async function test() {
    if (!key.trim()) { toast('Add a Gemini API key first', 'Paste a key from Google AI Studio, or stay in Smart Demo mode.', 'err'); return; }
    setTesting(true);
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key.trim())}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with the single word: connected' }] }] }) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      toast('Gemini connection verified', `${model} responded successfully. Live mode is ready.`, 'ok');
    } catch (e) {
      toast('Connection check failed', String(e.message || e) + ' — check the key, or continue in Smart Demo mode.', 'err');
    } finally { setTesting(false); }
  }

  return (
    <div className="modal">
      <div className="overlay" onClick={onClose} />
      <div className="modal-card">
        <div style={{ background: 'var(--pine)', color: 'var(--ivory)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '14px 14px 0 0' }}>
          <div>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', color: 'var(--pine-mut)' }}>AI ENGINE · CONFIGURATION</div>
            <div className="serif" style={{ fontSize: 21, fontWeight: 600 }}>Triage Intelligence Settings</div>
          </div>
          <button onClick={onClose} aria-label="Close" style={{ background: 'none', border: '1px solid #3D2C72', color: '#fff', borderRadius: 7, width: 32, height: 32, cursor: 'pointer', fontSize: 15 }}>×</button>
        </div>
        <div style={{ padding: '22px 24px 24px' }}>
          <label className="kv-label">Engine mode</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: '9px 0 18px' }}>
            {[
              { v: 'demo', t: '● Smart Demo AI', d: 'On-device keyword triage. Works instantly, no key, no network.' },
              { v: 'live', t: '● Live Gemini AI', d: 'Google Gemini reasons over every grievance in real time.' },
            ].map(o => (
              <button key={o.v} onClick={() => setModeLocal(o.v)}
                style={{ textAlign: 'left', padding: '14px 15px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit',
                  border: mode === o.v ? '1.5px solid var(--spruce)' : '1px solid var(--line)',
                  background: mode === o.v ? 'var(--spruce-wash)' : 'var(--ivory)' }}>
                <b style={{ color: 'var(--spruce)', fontSize: 13.5 }}>{o.t}</b>
                <span style={{ display: 'block', fontSize: 12.5, color: 'var(--mut)', marginTop: 4 }}>{o.d}</span>
              </button>
            ))}
          </div>
          <div className="field" style={{ marginBottom: 14 }}>
            <label>Gemini API key</label>
            <input className="input mono" type="password" value={key} onChange={e => setKey(e.target.value)}
              placeholder="AIza…  (stored only in this browser)" autoComplete="off" />
            <p style={{ fontSize: 12, color: 'var(--mut)', margin: '7px 0 0' }}>
              Get a free key at Google AI Studio. The key never leaves this device except to call Gemini. In Live mode, any API failure automatically falls back to Smart Demo AI.
            </p>
          </div>
          <div className="field" style={{ marginBottom: 20 }}>
            <label>Model</label>
            <select className="input" value={model} onChange={e => setModel(e.target.value)}>
              <option value="gemini-2.0-flash">gemini-2.0-flash — fastest, recommended</option>
              <option value="gemini-2.0-flash-lite">gemini-2.0-flash-lite — lightest</option>
              <option value="gemini-1.5-flash">gemini-1.5-flash</option>
              <option value="gemini-1.5-pro">gemini-1.5-pro — deepest reasoning</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-spruce" onClick={() => { onSave({ apiKey: key.trim(), model, mode }); onClose(); }}>Save engine settings</button>
            <button className="btn btn-outline" onClick={test} disabled={testing}>{testing ? 'Testing…' : 'Test connection'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="ch-tip">
      <div className="tt">{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ width: 8, height: 8, background: p.color || p.payload?.fill || '#FFC400', display: 'inline-block' }} />
          <span style={{ color: '#B9A8E8' }}>{p.name}:</span><b>{p.value}</b>
        </div>
      ))}
    </div>
  );
}

export { DEPT_CODES };
