import React, { useMemo, useRef, useState } from 'react';
import { WARDS, WARD_CODES, DEMO_SCENARIOS, DEPARTMENTS, smartDemoAnalyze, geminiAnalyze, findDuplicate, slaHours, tierClass, priorityLabel } from '../lib.js';
import { PriorityMeter, ThumbSVG } from '../components.jsx';

const STAGES = [
  { t: 'Reading citizen report', s: 'Extracting entities, hazards and location cues' },
  { t: 'Checking duplicates across 10 wards', s: 'Similarity scan against the open ticket ledger' },
  { t: 'Scoring severity & SLA', s: 'Hazard exposure, vulnerable users, duration' },
  { t: 'Routing to department desk', s: 'Dispatching with evidence plate attached' },
];

/* Searchable area picker — every one of Ahmedabad's 28 areas, type to filter.
   (Demo chips pre-fill a ward, but this is always free to change.) */
function AreaPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const filtered = WARDS.filter(w => w.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="area-picker">
      <button type="button" className="area-btn" onClick={() => { setOpen(o => !o); setQuery(''); }}
        aria-haspopup="listbox" aria-expanded={open} aria-label="Choose your area">
        <span>📍 {value} <span className="mono" style={{ fontSize: 10.5, color: 'var(--terra)' }}>{WARD_CODES[value]}</span></span>
        <span className="chev">▾</span>
      </button>
      {open && (
        <>
          <button type="button" className="area-veil" aria-label="Close area list" onClick={() => setOpen(false)} />
          <div className="area-panel" role="listbox" aria-label="Ahmedabad areas">
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search 28 areas… e.g. Thaltej"
              autoFocus aria-label="Search areas" />
            <div className="area-list">
              {filtered.map(w => (
                <button type="button" key={w} role="option" aria-selected={w === value}
                  className={`area-opt ${w === value ? 'on' : ''}`}
                  onClick={() => { onChange(w); setOpen(false); setQuery(''); }}>
                  <span>{w}</span><span className="code">{WARD_CODES[w]}</span>
                </button>
              ))}
              {filtered.length === 0 && <div className="area-none">No area matches “{query}” — try a nearby landmark area.</div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const CONFETTI_COLORS = ['#FF4D6D', '#FFC400', '#4338CA', '#0891B2', '#22C55E'];

export default function Report({ tickets, settings, onCreate, onMerge, toast, goTrack, prefillText = '' }) {
  const [text, setText] = useState(prefillText || '');
  React.useEffect(() => {
    if (prefillText) { setText(prefillText); setResult(null); setPhase('idle'); }
  }, [prefillText]);
  const [ward, setWard] = useState('Navrangpura');
  const [name, setName] = useState('');
  const [landmark, setLandmark] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoName, setPhotoName] = useState('');
  const [activeScen, setActiveScen] = useState(-1);
  const [phase, setPhase] = useState('idle'); // idle | processing | done
  const [stage, setStage] = useState(0);
  const [result, setResult] = useState(null); // {analysis, ticket?, duplicate?}
  const fileRef = useRef(null);
  const timers = useRef([]);

  const dup = useMemo(() => (text.trim().length > 14 ? findDuplicate(text, ward, tickets) : null), [text, ward, tickets]);

  function pickScenario(i) {
    setActiveScen(i);
    setText(DEMO_SCENARIOS[i].text);
    setWard(DEMO_SCENARIOS[i].ward);
    setResult(null); setPhase('idle');
  }

  function onPhoto(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhotoName(f.name);
    if (f.type.startsWith('image/')) {
      const r = new FileReader();
      r.onload = () => setPhoto(r.result);
      r.readAsDataURL(f);
    }
  }

  async function runAnalysis() {
    if (text.trim().length < 10) { toast('Description too short', 'Tell us a little more — at least a sentence about the issue.', 'err'); return; }
    setPhase('processing'); setStage(0); setResult(null);
    timers.current.forEach(clearTimeout); timers.current = [];
    for (let i = 1; i < STAGES.length; i++) {
      timers.current.push(setTimeout(() => setStage(i), i * 620));
    }
    let analysis;
    try {
      if (settings.mode === 'live' && settings.apiKey) {
        analysis = await geminiAnalyze(text, ward, settings);
      } else {
        await new Promise(r => setTimeout(r, STAGES.length * 620));
        analysis = smartDemoAnalyze(text);
      }
    } catch (e) {
      analysis = smartDemoAnalyze(text);
      toast('Gemini unreachable — Demo AI engaged', 'Live triage failed (' + (e.message || 'network') + '). Smart Demo AI completed the dispatch instead.', 'err');
    }
    // duplicate merge path
    const duplicate = findDuplicate(text, ward, tickets);
    if (duplicate) {
      const merged = onMerge(duplicate.ticket.id);
      setResult({ analysis, duplicate: { ...duplicate, merged }, mergedTicket: merged, created: null });
      setPhase('done');
      toast('Duplicate merged automatically', `Matched ${duplicate.ticket.id} at ${duplicate.match}% similarity — your report became an upvote.`, 'ok');
      return;
    }
    const created = onCreate({
      description: text.trim(), ward, citizen: name.trim() || 'Anonymous Citizen',
      landmark: landmark.trim() || `${ward} — landmark to be confirmed`, photo,
      analysis,
    });
    setResult({ analysis, duplicate: null, created });
    setPhase('done');
    toast('Ticket dispatched', `${created.id} · ${analysis.department} · Priority ${analysis.priority}/10`, 'ok');
  }

  const a = result?.analysis;
  const gaugeP = a ? a.priority : 0;

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <div className="kicker">Citizen Filing Desk</div>
          <h1 className="page-title">Report an issue</h1>
          <p className="page-sub">Describe the problem in your own words. The AI desk reads, scores, de-duplicates and routes it — watch the dispatch receipt take shape.</p>
        </div>
        <span className={`badge ${settings.mode === 'live' && settings.apiKey ? 'b-low' : 'b-high'}`} style={{ fontFamily: "'JetBrains Mono',monospace" }}>
          ● {settings.mode === 'live' && settings.apiKey ? 'GEMINI LIVE' : 'SMART DEMO'}
        </span>
      </div>

      <div className="desk">
        {/* ── Filing desk form ── */}
        <form className="card desk-panel" onSubmit={e => { e.preventDefault(); runAnalysis(); }}>
          <div style={{ marginBottom: 24 }}>
            <div className="step-head"><span className="n">01</span><h3>Grievance Narrative</h3></div>
            <div className="chip-row" aria-label="Demo scenarios">
              {DEMO_SCENARIOS.map((s, i) => (
                <button type="button" key={s.label} className={`demo-chip ${activeScen === i ? 'on' : ''}`} onClick={() => pickScenario(i)}>{s.label}</button>
              ))}
            </div>
            <textarea className="input" rows={5} value={text}
              onChange={e => { setText(e.target.value); setActiveScen(-1); if (phase !== 'processing') { setPhase('idle'); setResult(null); } }}
              placeholder="Describe the issue — where it is, who is affected, how long it has been there…" />
            <div className="mono" style={{ fontSize: 11, color: 'var(--mut)', marginTop: 6, textAlign: 'right' }}>{text.trim().length} characters</div>
            {dup && phase === 'idle' && (
              <div style={{ marginTop: 10, background: 'var(--high-b)', border: '1px solid var(--high-bd)', borderRadius: 8, padding: '10px 13px', fontSize: 13, color: 'var(--high-t)' }}>
                <b>Possible duplicate detected.</b> This looks {dup.match}% similar to open ticket{' '}
                <span className="mono" style={{ fontWeight: 700 }}>{dup.ticket.id}</span> ({dup.ticket.title}). Submitting will merge your report as an upvote on that ticket.
              </div>
            )}
          </div>

          <div style={{ marginBottom: 24 }}>
            <div className="step-head"><span className="n">02</span><h3>Visual Evidence</h3></div>
            <div className="upload-zone" onClick={() => fileRef.current?.click()} role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter') fileRef.current?.click(); }}>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} />
              {photo ? (
                <div>
                  <img src={photo} alt="Uploaded evidence" style={{ maxHeight: 180, borderRadius: 8, border: '1px solid var(--line)' }} />
                  <div className="mono" style={{ fontSize: 11.5, color: 'var(--spruce)', marginTop: 8 }}>{photoName} · attached to dispatch</div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: 26, color: 'var(--terra)' }}>⌖</div>
                  <b style={{ color: 'var(--h)' }}>Drop a photo, or click to attach</b>
                  <div style={{ fontSize: 12.5, color: 'var(--mut)', marginTop: 3 }}>
                    {photoName ? photoName : 'A generated evidence plate will stand in if you file without a photo.'}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="step-head"><span className="n">03</span><h3>Area &amp; Geolocation</h3></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field"><label>Area · 28 covered — tap to change</label>
                <AreaPicker value={ward} onChange={setWard} />
              </div>
              <div className="field"><label>Your name (optional)</label>
                <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Priya Desai" />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}><label>Landmark / street</label>
                <input className="input" value={landmark} onChange={e => setLandmark(e.target.value)} placeholder="Near…, opposite…, lane behind…" />
              </div>
            </div>
            <div className="mono" style={{ fontSize: 11.5, color: 'var(--mut)', marginTop: 10 }}>
              📍 AUTO-GEOTAG · {ward.toUpperCase()} SECTOR · 23.03° N / 72.58° E GRID
            </div>
          </div>

          <button type="submit" className="btn btn-spruce" style={{ width: '100%', justifyContent: 'center', marginTop: 24, padding: 15 }}
            disabled={phase === 'processing'}>
            {phase === 'processing' ? <><span className="spin" /> AI desk is analysing…</> : 'Submit to AI Triage Desk →'}
          </button>
        </form>

        {/* ── Dispatch receipt ── */}
        <aside className="receipt offset-spruce" aria-label="AI dispatch preview">
          <div className="receipt-head">
            <span className="t">AMC Dispatch Preview · Live AI Triage</span>
            <span className="mono" style={{ fontSize: 10, color: 'var(--pine-mut)' }}>{phase === 'done' ? 'COMPLETE' : phase === 'processing' ? 'WORKING…' : 'AWAITING INPUT'}</span>
          </div>
          <div className="tear"><i className="l" /><i className="r" /></div>
          <div style={{ padding: '4px 22px 22px' }}>
            {phase === 'idle' && (
              <div>
                <p className="serif" style={{ fontSize: 17, color: 'var(--h)', margin: '8px 0 12px' }}>Your smart-ticket receipt will appear here.</p>
                {['Department routing decided by the engine', 'Severity scored 1–10 with an SLA clock', 'Duplicate check against all open tickets', 'Evidence plate attached to the dispatch'].map(c => (
                  <div className="checkline" key={c}><span style={{ color: 'var(--terra)', fontWeight: 700 }}>✓</span><span>{c}</span></div>
                ))}
                <div style={{ marginTop: 16, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--line)' }}>
                  <ThumbSVG kind={smartDemoAnalyze(text || 'road').kind} height={110} />
                </div>
                <p className="mono" style={{ fontSize: 11, color: 'var(--mut)', marginTop: 8 }}>EVIDENCE PLATE PREVIEW · GENERATED FROM REPORT TEXT</p>
              </div>
            )}

            {phase === 'processing' && (
              <div style={{ paddingTop: 8 }}>
                {STAGES.map((s, i) => (
                  <div key={s.t} className={`stage ${i < stage ? 'done' : i === stage ? 'now' : 'wait'}`}>
                    <span className="box">{i < stage ? '✓' : ''}</span>
                    <span className="tx">{s.t}<small>{s.s}</small></span>
                  </div>
                ))}
                <div className="mono" style={{ fontSize: 11, color: 'var(--mut)', marginTop: 14 }}>ENGINE · {settings.mode === 'live' && settings.apiKey ? 'LIVE GEMINI AI' : 'SMART DEMO AI'} · {ward.toUpperCase()} WARD</div>
              </div>
            )}

            {phase === 'done' && a && (
              <div style={{ position: 'relative' }}>
                <div className="confetti-box" aria-hidden="true">
                  {Array.from({ length: 26 }).map((_, i) => (
                    <i key={i} className="confetti" style={{
                      left: `${(i * 37 + 11) % 96}%`,
                      background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                      animationDelay: `${(i % 9) * 0.07}s`,
                    }} />
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <div className="kv-label">Dispatch serial</div>
                    <div className="mono" style={{ fontSize: 19, fontWeight: 700, color: 'var(--terra)' }}>
                      {result.created ? result.created.id : result.mergedTicket.id}
                    </div>
                    <div className="mono" style={{ fontSize: 10.5, color: 'var(--mut)' }}>
                      {a.engine.toUpperCase()} · CONFIDENCE {a.confidence}%
                    </div>
                  </div>
                  <span className="stamp on-light" style={{ marginTop: 6 }}>{result.duplicate ? 'Merged' : 'AI Verified'}</span>
                </div>

                <div className="dossier-row" style={{ borderColor: 'var(--line-soft)', marginTop: 12 }}>
                  <span className="k" style={{ color: 'var(--mut)' }}>Department</span><b style={{ color: 'var(--h)', fontSize: 13.5 }}>{a.department}</b>
                </div>
                <div className="dossier-row" style={{ borderColor: 'var(--line-soft)' }}>
                  <span className="k" style={{ color: 'var(--mut)' }}>Category</span><span style={{ color: 'var(--body)', fontSize: 13.5 }}>{a.category} · {ward}</span>
                </div>

                <div style={{ padding: '14px 0 4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                    <span className="kv-label">Priority gauge</span>
                    <span className={`badge b-${tierClass(gaugeP)}`}>{priorityLabel(gaugeP)} · {gaugeP}/10</span>
                  </div>
                  <div className="gauge">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <i key={i} style={{ height: 10 + i * 3.4, background: i < gaugeP ? (gaugeP >= 9 ? 'var(--crit-t)' : gaugeP >= 7 ? 'var(--saffron)' : gaugeP >= 4 ? 'var(--teal)' : 'var(--low-t)') : 'var(--mist)' }} />
                    ))}
                  </div>
                </div>

                <div className="dossier-row" style={{ borderColor: 'var(--line-soft)' }}>
                  <span className="k" style={{ color: 'var(--mut)' }}>SLA clock</span>
                  <span className="mono" style={{ fontSize: 12.5, color: 'var(--h)' }}>{slaHours(gaugeP)}h deadline · {new Date(Date.now() + slaHours(gaugeP) * 3600000).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div className="findings" style={{ marginTop: 13 }}>
                  <div className="kv-label" style={{ marginBottom: 5 }}>Visual findings</div>
                  <p style={{ margin: '0 0 8px', color: 'var(--h)' }}>{a.summary}</p>
                  <div className="kv-label" style={{ marginBottom: 4 }}>AI reasoning</div>
                  <p style={{ margin: 0, color: 'var(--body)' }}>{a.reasoning}</p>
                </div>

                {result.duplicate && (
                  <div style={{ marginTop: 12, background: 'var(--terra-wash)', border: '1px solid #EBC4AE', borderRadius: 8, padding: '11px 14px', fontSize: 13, color: 'var(--terra-hov)' }}>
                    <b>Duplicate merged.</b> Matched <span className="mono" style={{ fontWeight: 700 }}>{result.duplicate.ticket.id}</span> at {result.duplicate.match}% similarity — your report was recorded as an upvote on the original ticket, keeping the queue clean.
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 16 }}>
                  <button className="btn btn-spruce" style={{ justifyContent: 'center' }}
                    onClick={() => goTrack(result.created ? result.created.id : result.mergedTicket.id)}>Track this ticket →</button>
                  <button className="btn btn-outline" style={{ justifyContent: 'center' }}
                    onClick={() => { setPhase('idle'); setResult(null); setText(''); setPhoto(null); setPhotoName(''); setName(''); setLandmark(''); setActiveScen(-1); }}>File another</button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
