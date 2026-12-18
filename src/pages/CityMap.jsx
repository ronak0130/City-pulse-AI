import React, { useMemo, useState } from 'react';
import { WARDS, WARD_CODES, WARD_ZONES } from '../lib.js';
import Analytics from './Analytics.jsx';

export default function CityMap({ tickets, openOfficerWard }) {
  const [zone, setZone] = useState('All');

  const wardStats = useMemo(() => WARDS.map(w => {
    const list = tickets.filter(t => t.ward === w);
    const open = list.filter(t => t.status !== 'Resolved');
    const peak = open.reduce((m, t) => Math.max(m, t.priority), 0);
    const tier = peak >= 9 ? 'critical' : peak >= 7 ? 'high' : peak >= 4 ? 'medium' : 'low';
    return { ward: w, code: WARD_CODES[w], total: list.length, open: open.length, peak, tier };
  }), [tickets]);

  const shown = useMemo(() => {
    if (zone === 'All') return wardStats;
    const names = WARD_ZONES[zone] || [];
    return wardStats.filter(w => names.includes(w.ward));
  }, [wardStats, zone]);

  return (
    <div>
      <div className="wrap page" style={{ paddingBottom: 16 }}>
        <div className="page-head">
          <div>
            <div className="kicker">Ahmedabad Municipal Zones · 28 Wards</div>
            <h1 className="page-title">City map &amp; ward load</h1>
            <p className="page-sub">Inspect active grievance load across Ahmedabad’s wards. Click any ward card to filter the Officer Dashboard.</p>
          </div>
          <div className="filter-pills">
            {['All', ...Object.keys(WARD_ZONES)].map(z => (
              <button key={z} type="button" className={`filter-pill ${zone === z ? 'on' : ''}`} onClick={() => setZone(z)}>
                {z}
              </button>
            ))}
          </div>
        </div>

        <div className="ward-grid">
          {shown.map(s => (
            <button key={s.ward} type="button" className={`ward-tile wt-${s.tier}`} onClick={() => openOfficerWard(s.ward)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="code">{s.code}</span>
                <span className="mono" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                  {s.open === 0 ? 'CLEAR' : `PEAK P${s.peak}`}
                </span>
              </div>
              <div className="name">{s.ward}</div>
              <div className="cnt2">{s.open} open · {s.total} total</div>
              <div className="heat">
                <i style={{
                  width: `${Math.min(s.peak * 10, 100)}%`,
                  background: s.tier === 'critical' ? '#8C2D19' : s.tier === 'high' ? '#B67D5F' : s.tier === 'medium' ? '#1E5953' : '#718779',
                }} />
              </div>
            </button>
          ))}
        </div>
      </div>

      <Analytics tickets={tickets} />
    </div>
  );
}
