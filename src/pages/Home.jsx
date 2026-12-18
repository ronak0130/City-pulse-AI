import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  FileText,
  FolderPlus,
  Hammer,
  Lightbulb,
  MapPin,
  Route,
  SearchCheck,
  Sparkles,
  Trash2,
  Trees,
  TrendingUp,
  Waves,
} from 'lucide-react';
import { priorityLabel, tierClass } from '../lib.js';
import { StatusBadge } from '../components.jsx';
import AhmedabadScene from '../AhmedabadScene.jsx';

function AnimatedCounter({ value, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const duration = 1100;
    const tick = now => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span>{display.toLocaleString('en-IN')}{suffix}</span>;
}

const CATEGORIES = [
  { name: 'Roads', hint: 'Potholes, broken footpaths, signage', icon: Route, sample: 'Deep potholes on the main road near ' },
  { name: 'Water supply', hint: 'Pipeline bursts, low pressure, leaks', icon: Droplets, sample: 'Water supply pipeline burst or low pressure near ' },
  { name: 'Garbage', hint: 'Overflowing bins, uncollected waste', icon: Trash2, sample: 'Overflowing garbage dump waiting for collection near ' },
  { name: 'Streetlights', hint: 'Dark stretches, damaged poles', icon: Lightbulb, sample: 'Street lights have been out at night near ' },
  { name: 'Drainage', hint: 'Open manholes, sewage overflow', icon: Waves, sample: 'Open manhole or blocked stormwater drainage near ' },
  { name: 'Construction', hint: 'Debris, unsafe excavation, dust', icon: Hammer, sample: 'Unsafe construction debris blocking the carriageway near ' },
  { name: 'Parks & trees', hint: 'Fallen branches, park upkeep', icon: Trees, sample: 'Fallen tree branch obstructing the path near ' },
  { name: 'Other', hint: 'Signals, wires, general civic issues', icon: FolderPlus, sample: 'Civic safety issue requiring inspection near ' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Report an issue',
    desc: 'Pin your Ahmedabad neighbourhood, describe what happened, and attach a photo in under a minute.',
    icon: FileText,
  },
  {
    step: '02',
    title: 'Review the AI routing',
    desc: 'CivicPulse classifies the department, assigns a 1–10 priority score, merges duplicates, and sets a clear SLA deadline.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: 'Verify the fix',
    desc: 'Follow officer notes and timestamped audit entries in real time, then confirm once the work is completed on site.',
    icon: SearchCheck,
  },
];

export default function Home({ tickets, theme, go, goTrack, goReportWithCategory }) {
  const [neighbourhood, setNeighbourhood] = useState('All');

  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in'));
      return;
    }
    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );
    els.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Calculate live statistics anchored with clearly labeled AMC demo baseline
  const liveOpen = tickets.filter(t => t.status !== 'Resolved').length;
  const liveResolved = tickets.filter(t => t.status === 'Resolved').length;
  const totalReported = 1240 + tickets.length;
  const totalResolved = 1158 + liveResolved;
  const inProgressCount = liveOpen;
  const resolutionRate = Math.round((totalResolved / totalReported) * 100);

  const neighbourhoods = useMemo(() => {
    const unique = Array.from(new Set(tickets.map(t => t.ward)));
    return ['All', ...unique.slice(0, 7)];
  }, [tickets]);

  const recentReports = useMemo(() => {
    const list = neighbourhood === 'All'
      ? tickets
      : tickets.filter(t => t.ward === neighbourhood);
    return list.slice(0, 6);
  }, [tickets, neighbourhood]);

  return (
    <div>
      {/* ── 1. HERO SECTION (Left 40% Editorial Copy · Right 60% Sabarmati Riverfront) ── */}
      <section className="hero-editorial">
        <div className="hero-inner">
          <div className="hero-copy-col">
            <div className="hero-location ent ent-1">
              <MapPin size={14} strokeWidth={2} />
              <span>AHMEDABAD, GUJARAT</span>
            </div>

            <h1 className="hero-headline ent ent-2">
              <span className="line-sans">Your city.</span>
              <span className="line-serif">Your voice.</span>
            </h1>

            <p className="hero-desc ent ent-3">
              Report a problem in Ahmedabad, see who’s handling it, and confirm when it’s fixed.
            </p>

            <div className="hero-ctas ent ent-4">
              <button type="button" className="btn btn-primary" onClick={() => go('report')}>
                <span>Report an Issue</span>
                <ArrowRight size={16} strokeWidth={1.9} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => go('track')}>
                Track Complaint
              </button>
            </div>
          </div>

          <div className="hero-art-col">
            <AhmedabadScene theme={theme} />
          </div>
        </div>
      </section>

      {/* ── 2. OVERLAPPING HORIZONTAL STATISTICS PANEL (-55px) ── */}
      <div className="wrap stats-wrap ent ent-5">
        <section className="stat-panel" aria-label="CivicPulse Ahmedabad statistics">
          <div className="stat-item">
            <span className="stat-icon"><FileText size={20} strokeWidth={1.75} /></span>
            <div>
              <div className="stat-val"><AnimatedCounter value={totalReported} /></div>
              <div className="stat-lbl">Issues reported</div>
              <div className="stat-sub">Demo + Live Ledger</div>
            </div>
          </div>

          <div className="stat-item">
            <span className="stat-icon"><Clock size={20} strokeWidth={1.75} /></span>
            <div>
              <div className="stat-val"><AnimatedCounter value={inProgressCount} /></div>
              <div className="stat-lbl">In progress</div>
              <div className="stat-sub">Active Queue</div>
            </div>
          </div>

          <div className="stat-item">
            <span className="stat-icon"><CheckCircle2 size={20} strokeWidth={1.75} /></span>
            <div>
              <div className="stat-val"><AnimatedCounter value={totalResolved} /></div>
              <div className="stat-lbl">Issues resolved</div>
              <div className="stat-sub">Verified Closures</div>
            </div>
          </div>

          <div className="stat-item">
            <span className="stat-icon"><TrendingUp size={20} strokeWidth={1.75} /></span>
            <div>
              <div className="stat-val"><AnimatedCounter value={resolutionRate} suffix="%" /></div>
              <div className="stat-lbl">Resolution rate</div>
              <div className="stat-sub">Under 7-Day Target</div>
            </div>
          </div>
        </section>
      </div>

      {/* ── 3. REPORT BY CATEGORY ── */}
      <div className="wrap">
        <section className="home-sec reveal">
          <div className="sec-head">
            <div>
              <div className="kicker">Civic Services</div>
              <h2 className="sec-title">Report by <em>category</em></h2>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('report')}>
              Open full form →
            </button>
          </div>

          <div className="cat-grid">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.name}
                  type="button"
                  className="cat-card"
                  onClick={() => goReportWithCategory(cat.sample)}
                >
                  <span className="cat-icon"><Icon size={19} strokeWidth={1.75} /></span>
                  <div>
                    <div className="cat-name">{cat.name}</div>
                    <div className="cat-meta">{cat.hint}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── 4. RECENT REPORTS ── */}
        <section className="home-sec reveal">
          <div className="sec-head">
            <div>
              <div className="kicker">Public Ledger</div>
              <h2 className="sec-title">Recent <em>reports</em></h2>
            </div>
            <div className="filter-pills" role="tablist" aria-label="Filter recent reports by neighbourhood">
              {neighbourhoods.map(w => (
                <button
                  key={w}
                  type="button"
                  role="tab"
                  aria-selected={neighbourhood === w}
                  className={`filter-pill ${neighbourhood === w ? 'on' : ''}`}
                  onClick={() => setNeighbourhood(w)}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="report-table-card">
            <div className="tbl-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Complaint Title</th>
                    <th>Neighbourhood</th>
                    <th>Priority</th>
                    <th>Resolution Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReports.map(t => (
                    <tr key={t.id} onClick={() => goTrack(t.id)}>
                      <td className="tid">{t.id}</td>
                      <td>
                        <div className="ttitle">{t.title}</div>
                        <div className="tsub">{t.department}</div>
                      </td>
                      <td>{t.ward}</td>
                      <td>
                        <span className={`badge b-${tierClass(t.priority)}`}>
                          {priorityLabel(t.priority)} · {t.priority}/10
                        </span>
                      </td>
                      <td><StatusBadge status={t.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ── 5. HOW IT WORKS ── */}
        <section className="home-sec reveal" style={{ marginBottom: 80 }}>
          <div className="sec-head">
            <div>
              <div className="kicker">Transparent Workflow</div>
              <h2 className="sec-title">How it <em>works</em></h2>
            </div>
          </div>

          <div className="how-grid">
            {HOW_IT_WORKS.map(item => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="how-card">
                  <div className="how-step-num">
                    <Icon size={17} strokeWidth={1.8} />
                    <span>STEP {item.step}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
