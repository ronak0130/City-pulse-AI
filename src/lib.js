// ── CivicPulse AI · data, Smart Demo AI, Gemini bridge, persistence ─────────
export const WARDS = [
  'Navrangpura','Satellite','Maninagar','Bopal','SG Highway',
  'Nikol','Vastrapur','Prahlad Nagar','Chandkheda','Gota',
  'Ellisbridge','Paldi','Naranpura','Thaltej','Bodakdev',
  'Ghatlodia','Sola','Sabarmati','Shahibaug','Naroda',
  'Odhav','Vatva','Isanpur','Juhapura','Sarkhej',
  'Vejalpur','Ambli','Ognaj'
];
export const WARD_CODES = {
  'Navrangpura':'W-01','Satellite':'W-02','Maninagar':'W-03','Bopal':'W-04',
  'SG Highway':'W-05','Nikol':'W-06','Vastrapur':'W-07','Prahlad Nagar':'W-08',
  'Chandkheda':'W-09','Gota':'W-10','Ellisbridge':'W-11','Paldi':'W-12',
  'Naranpura':'W-13','Thaltej':'W-14','Bodakdev':'W-15','Ghatlodia':'W-16',
  'Sola':'W-17','Sabarmati':'W-18','Shahibaug':'W-19','Naroda':'W-20',
  'Odhav':'W-21','Vatva':'W-22','Isanpur':'W-23','Juhapura':'W-24',
  'Sarkhej':'W-25','Vejalpur':'W-26','Ambli':'W-27','Ognaj':'W-28'
};
export const DEPARTMENTS = [
  'Roads & Infrastructure','Water & Sanitation','Electricity','Waste Management','Traffic & Safety'
];
export const DEPT_CODES = {
  'Roads & Infrastructure':'RDS','Water & Sanitation':'WTR','Electricity':'ELE',
  'Waste Management':'WST','Traffic & Safety':'TRF'
};
export const STATUSES = ['Registered','Triaged','In Progress','Resolved','Escalated'];
export const LS_TICKETS = 'civicpulse_tickets_v3';
export const LS_SETTINGS = 'civicpulse_ai_settings_v3';
export const LS_SIM = 'civicpulse_sim_offset_v3';
export const DEFAULT_GEMINI_KEY = 'AQ.Ab8RN6Kfd28p0Hug_l1OPRXVwffByOalDotUqvewFKZGgCsoBA';

const H = 3600000, D = 24 * H;
const now = Date.now();

function audit(text, hoursAgo = 0, tone = 'spruce') {
  return { text, at: now - hoursAgo * H, tone };
}
export function slaHours(priority) {
  if (priority >= 9) return 24;
  if (priority >= 7) return 48;
  if (priority >= 4) return 96;
  return 168;
}
function mk(o) {
  const createdAt = now - o.ageH * H;
  return {
    id: o.id,
    title: o.title,
    description: o.description,
    category: o.category,
    imageKind: o.imageKind || 'road',
    photo: null,
    ward: o.ward,
    department: o.department,
    priority: o.priority,
    status: o.status,
    citizen: o.citizen,
    phone: o.phone || '+91 98XXX XXXXX',
    landmark: o.landmark,
    coords: o.coords,
    upvotes: o.upvotes || 0,
    createdAt,
    slaDeadline: createdAt + slaHours(o.priority) * H,
    slaHours: slaHours(o.priority),
    resolvedAt: o.status === 'Resolved' ? createdAt + (o.resolveH || 20) * H : null,
    aiSummary: o.aiSummary,
    aiReasoning: o.aiReasoning,
    notes: o.notes || [],
    audit: o.audit || [audit('Grievance registered via CivicPulse desk', o.ageH)],
    escalatedBySim: false,
    prevStatus: null,
  };
}

export function seedTickets() {
  return [
    mk({
      id:'AMC-2026-1047', title:'Open manhole near school gate', category:'Open Manhole',
      description:'The storm drain manhole cover is missing near the primary school gate. Children cross here every morning and the open pit is right in the walking path.',
      ward:'Navrangpura', department:'Roads & Infrastructure', priority:10, status:'In Progress',
      citizen:'Priya Desai', landmark:'Near Vidya Mandir School, Law Garden', coords:'23.0291° N · 72.5714° E',
      upvotes:34, ageH:9, imageKind:'manhole',
      aiSummary:'Missing manhole cover in a school-adjacent pedestrian path — immediate fall hazard.',
      aiReasoning:'Open subsurface hazard + school proximity + footfall trigger maximum severity. Routed to Roads with a 24h SLA and barricade instruction.',
      notes:[{by:'Officer K. Patel', text:'Barricade placed. Cover replacement requisition raised, crew ETA 3 hrs.', at: now-4*H}],
      audit:[audit('AI triage complete — priority 10/10 · Roads & Infrastructure',9),audit('Duplicate check clear · routed to Roads North Zone',8.8),audit('Officer K. Patel assigned · barricade confirmed',4,'terracotta')]
    }),
    mk({
      id:'AMC-2026-1042', title:'Water pipeline burst, road flooding', category:'Pipe Burst',
      description:'Main water pipeline has burst near the circle. Water is flooding the road and entering nearby shops. Pressure loss reported across the society.',
      ward:'Satellite', department:'Water & Sanitation', priority:9, status:'In Progress',
      citizen:'Rajesh Mehta', landmark:'Mansi Circle, Satellite', coords:'23.0108° N · 72.5280° E',
      upvotes:28, ageH:26, imageKind:'water',
      aiSummary:'Burst main flooding carriageway and commercial frontage; supply disruption.',
      aiReasoning:'Active water loss at municipal main scale. Priority 9 with emergency isolation advised before repair.',
      notes:[{by:'Officer S. Rathod', text:'Valve isolated. Repair gang on site, excavation under way.', at: now-6*H}],
      audit:[audit('AI triage complete — priority 9/10 · Water & Sanitation',26),audit('Supply zone flagged · tanker dispatched to affected societies',18),audit('Emergency isolation confirmed',6,'terracotta')]
    }),
    mk({
      id:'AMC-2026-1039', title:'Exposed live wire at bus stop', category:'Exposed Wire',
      description:'A snapped electricity cable is hanging at head height near the bus stop and sparking when vehicles pass. Very dangerous for commuters.',
      ward:'Maninagar', department:'Electricity', priority:10, status:'Escalated',
      citizen:'Amit Chauhan', landmark:'Rambaug Bus Stop, Maninagar', coords:'22.9962° N · 72.6019° E',
      upvotes:51, ageH:31, imageKind:'wire',
      aiSummary:'Live conductor at pedestrian head height near public transport stop.',
      aiReasoning:'Electrocution risk to the public. Auto-escalated to Electricity emergency desk with a 24h SLA.',
      notes:[{by:'Officer D. Rana', text:'Area cordoned. Utility crew replacing the damaged span tonight.', at: now-2*H}],
      audit:[audit('AI triage complete — priority 10/10 · Electricity',31),audit('SLA clock critical · auto-escalated to senior engineer',12,'crimson'),audit('Public cordon confirmed by ward office',2,'terracotta')]
    }),
    mk({
      id:'AMC-2026-1035', title:'Deep pothole cluster on arterial road', category:'Pothole',
      description:'A cluster of deep potholes has formed on the main arterial road. Two-wheelers are swerving dangerously to avoid them during peak traffic.',
      ward:'Bopal', department:'Roads & Infrastructure', priority:7, status:'Triaged',
      citizen:'Sneha Patel', landmark:'Bopal–Ghuma Road junction', coords:'23.0076° N · 72.4649° E',
      upvotes:17, ageH:14, imageKind:'road',
      aiSummary:'Multiple deep potholes on a high-speed arterial; collision risk for two-wheelers.',
      aiReasoning:'Recurring complaint pattern in this corridor. Priority 7 routes to Roads with resurfacing crew scheduling.',
      audit:[audit('AI triage complete — priority 7/10 · Roads & Infrastructure',14),audit('Awaiting crew slot · East zone priority queue',10)]
    }),
    mk({
      id:'AMC-2026-1029', title:'Overflowing garbage dump near market', category:'Garbage Dump',
      description:'Garbage has been piling up for a week near the vegetable market. The dump is overflowing onto the road and attracting stray animals.',
      ward:'Nikol', department:'Waste Management', priority:5, status:'In Progress',
      citizen:'Mohammed Faizan', landmark:'Nikol Gam vegetable market', coords:'23.0372° N · 72.6797° E',
      upvotes:12, ageH:58, imageKind:'waste',
      aiSummary:'Week-long waste accumulation spilling into carriageway near a food market.',
      aiReasoning:'Public-health and sanitation risk near perishable food retail. Priority 5 with same-day lifting instruction.',
      notes:[{by:'Officer J. Vaghela', text:'Two lifting trips completed. Secondary bin placement proposed.', at: now-20*H}],
      audit:[audit('AI triage complete — priority 5/10 · Waste Management',58),audit('Lifting vehicle dispatched · market association notified',30),audit('Second lifting trip completed',20,'terracotta')]
    }),
    mk({
      id:'AMC-2026-1024', title:'Street lights out for nine nights', category:'Street Light',
      description:'All street lights on our society road have been out for nine nights. Women returning late from work feel unsafe, and there was a minor accident last night.',
      ward:'Vastrapur', department:'Electricity', priority:6, status:'Resolved',
      citizen:'Kavita Shah', landmark:'Vastrapur Lake south road', coords:'23.0349° N · 72.5423° E',
      upvotes:22, ageH:120, resolveH:74, imageKind:'light',
      aiSummary:'Nine-night lighting outage on a residential road; safety incident reported.',
      aiReasoning:'Duration and reported incident lift priority. Resolved by cable replacement and lamp audit.',
      audit:[audit('AI triage complete — priority 6/10 · Electricity',120),audit('Feeder fault identified on span 4',96),audit('Cable replaced · lights restored · citizen verified',46,'spruce')]
    }),
    mk({
      id:'AMC-2026-1018', title:'Traffic signal malfunction at junction', category:'Traffic Signal',
      description:'The traffic signal at the junction keeps switching to red for all sides and was fully dark during evening peak hour causing near misses.',
      ward:'SG Highway', department:'Traffic & Safety', priority:8, status:'Triaged',
      citizen:'Vikram Trivedi', landmark:'SG Highway × Judges Bunglow junction', coords:'23.0385° N · 72.4991° E',
      upvotes:19, ageH:7, imageKind:'signal',
      aiSummary:'Signal controller fault at a high-volume junction during peak hour.',
      aiReasoning:'Junction-scale safety risk with documented near misses. Priority 8 with police-coordinated manual control.',
      audit:[audit('AI triage complete — priority 8/10 · Traffic & Safety',7),audit('Traffic police informed · manual signalling deployed',5,'terracotta')]
    }),
    mk({
      id:'AMC-2026-1011', title:'Broken footpath slabs near station', category:'Damaged Footpath',
      description:'Several footpath slabs are cracked and raised near the station approach. Elderly pedestrians are tripping, and the slabs shift when stepped on.',
      ward:'Chandkheda', department:'Roads & Infrastructure', priority:4, status:'Registered',
      citizen:'Narmada Parmar', landmark:'Chandkheda station approach road', coords:'23.1048° N · 72.6024° E',
      upvotes:6, ageH:3, imageKind:'road',
      aiSummary:'Raised, unstable footpath slabs on a pedestrian approach route.',
      aiReasoning:'Vulnerable-user exposure keeps this at priority 4 pending AI scoring batch.',
      audit:[audit('Grievance registered via CivicPulse desk',3)]
    }),
    mk({
      id:'AMC-2026-1006', title:'Sewage overflow into side lane', category:'Sewage Overflow',
      description:'Sewage is overflowing from a manhole into our side lane. The smell is unbearable and dirty water is entering homes near the low-lying plots.',
      ward:'Prahlad Nagar', department:'Water & Sanitation', priority:8, status:'In Progress',
      citizen:'Imran Shaikh', landmark:'Lane behind Prahlad Nagar garden', coords:'23.0121° N · 72.4954° E',
      upvotes:15, ageH:19, imageKind:'water',
      aiSummary:'Sewage surcharge entering residences in a low-lying lane.',
      aiReasoning:'Residential ingress elevates sanitation risk. Priority 8 with jetting-machine dispatch.',
      notes:[{by:'Officer R. Barot', text:'Jetting machine on site. Upstream blockage being cleared.', at: now-5*H}],
      audit:[audit('AI triage complete — priority 8/10 · Water & Sanitation',19),audit('Jetting machine dispatched',9),audit('On-site clearing under way',5,'terracotta')]
    }),
    mk({
      id:'AMC-2026-0998', title:'Fallen tree blocking service road', category:'Fallen Tree',
      description:'A small tree has fallen across the service road after the wind last night. It is blocking one lane near the Gota underpass approach.',
      ward:'Gota', department:'Roads & Infrastructure', priority:3, status:'Resolved',
      citizen:'Heena Dave', landmark:'Gota underpass service road', coords:'23.0738° N · 72.5541° E',
      upvotes:4, ageH:210, resolveH:30, imageKind:'road',
      aiSummary:'Single-lane obstruction on a service road after overnight wind.',
      aiReasoning:'Partial obstruction with alternate carriageway available. Low priority with rapid clearance.',
      audit:[audit('AI triage complete — priority 3/10 · Roads & Infrastructure',210),audit('Debris cleared · carriageway restored',180,'spruce')]
    }),
  ];
}

// ── helpers ─────────────────────────────────────────────────────────────────
export function priorityLabel(p) {
  if (p >= 9) return 'CRITICAL';
  if (p >= 7) return 'HIGH';
  if (p >= 4) return 'MEDIUM';
  return 'LOW';
}
export function tierClass(p) {
  if (p >= 9) return 'critical';
  if (p >= 7) return 'high';
  if (p >= 4) return 'medium';
  return 'low';
}
export function fmtDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit', hour12:true });
}
export function fmtAgo(ts, simOffset = 0) {
  const diff = Date.now() + simOffset - ts;
  if (diff < 0) return 'just now';
  const m = Math.floor(diff / 60000), h = Math.floor(diff / H), d = Math.floor(diff / D);
  if (d >= 1) return `${d}d ${h % 24}h ago`;
  if (h >= 1) return `${h}h ${m % 60}m ago`;
  return `${Math.max(m,1)}m ago`;
}
export function slaState(t, simOffset = 0) {
  if (t.status === 'Resolved') return { label:'SLA MET', cls:'ok' };
  const left = t.slaDeadline - (Date.now() + simOffset);
  if (left < 0) return { label:`BREACHED ${fmtAgo(t.slaDeadline)}`, cls:'breached', left };
  const h = Math.floor(left / H), m = Math.floor((left % H) / 60000);
  return { label: h > 24 ? `${Math.floor(h/24)}d ${h%24}h left` : `${h}h ${m}m left`, cls: left < 12*H ? 'warn' : 'ok', left };
}
export function tokenSet(text) {
  const stop = new Set('the a an and or is are has have near very been this that with from into road area near'.split(' '));
  return new Set(text.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w => w.length > 2 && !stop.has(w)));
}
export function jaccard(a, b) {
  let inter = 0;
  a.forEach(w => { if (b.has(w)) inter++; });
  const union = new Set([...a, ...b]).size;
  return union ? inter / union : 0;
}
export function findDuplicate(text, ward, tickets) {
  const mine = tokenSet(text);
  let best = null, bestScore = 0;
  for (const t of tickets) {
    if (t.status === 'Resolved') continue;
    const score = jaccard(mine, tokenSet(`${t.title} ${t.description} ${t.category}`));
    const sameWardCat = t.ward === ward && score > 0.12;
    const adj = score + (sameWardCat ? 0.08 : 0);
    if (adj > bestScore) { bestScore = adj; best = t; }
  }
  // High bar: paraphrases of seeded issues are legitimate new reports;
  // a near-verbatim resubmission (the classic double-file) merges instead.
  if (best && bestScore >= 0.78) return { ticket: best, match: Math.min(Math.round(bestScore * 100), 97) };
  return null;
}

// ── Smart Demo AI ───────────────────────────────────────────────────────────
const RULES = [
  { keys:['manhole','open drain','drain cover','pit','null'], category:'Open Manhole', dept:'Roads & Infrastructure', base:9, kind:'manhole',
    why:'Open subsurface hazard in a public path. Severity driven by fall exposure and unmarked depth.' },
  { keys:['pipe burst','burst','pipeline','water leak','leaking main','water flooding','flooding the road'], category:'Pipe Burst', dept:'Water & Sanitation', base:9, kind:'water',
    why:'Active loss at main-pipeline scale with carriageway flooding and supply impact.' },
  { keys:['exposed wire','live wire','electric wire','cable','sparking','shock','electric pole','transformer'], category:'Exposed Wire', dept:'Electricity', base:10, kind:'wire',
    why:'Live conductor exposure in public space — electrocution risk requires emergency routing.' },
  { keys:['sewage','overflow','gutter','drainage block'], category:'Sewage Overflow', dept:'Water & Sanitation', base:8, kind:'water',
    why:'Sanitation surcharge affecting residences; public-health exposure elevates priority.' },
  { keys:['signal','traffic light'], category:'Traffic Signal', dept:'Traffic & Safety', base:8, kind:'signal',
    why:'Junction control failure at volume — collision risk during peak flow.' },
  { keys:['pothole','crater','road damage','crack'], category:'Pothole', dept:'Roads & Infrastructure', base:6, kind:'road',
    why:'Carriageway defect with collision risk, weighted by depth and traffic volume.' },
  { keys:['footpath','sidewalk','pavement','slab'], category:'Damaged Footpath', dept:'Roads & Infrastructure', base:5, kind:'road',
    why:'Pedestrian-surface defect; vulnerable-user exposure sets the floor.' },
  { keys:['garbage','trash','waste','dump','litter'], category:'Garbage Dump', dept:'Waste Management', base:5, kind:'waste',
    why:'Waste accumulation with sanitation and stray-animal secondary risks.' },
  { keys:['street light','lamp','dark road'], category:'Street Light', dept:'Electricity', base:6, kind:'light',
    why:'Lighting outage reduces night safety; duration and incidents raise the score.' },
  { keys:['tree','branch'], category:'Fallen Tree', dept:'Roads & Infrastructure', base:4, kind:'road',
    why:'Obstruction severity depends on carriageway share blocked.' },
  { keys:['waterlogging','water logging','flooded street','accumulation of water'], category:'Waterlogging', dept:'Roads & Infrastructure', base:7, kind:'water',
    why:'Standing water on carriageway/footpath with vehicle and pedestrian disruption.' },
];

export function smartDemoAnalyze(text) {
  const low = ' ' + text.toLowerCase() + ' ';
  let hit = null, score = 0;
  for (const r of RULES) {
    let s = 0;
    r.keys.forEach(k => { if (low.includes(k)) s += k.length > 6 ? 2 : 1; });
    if (s > score) { score = s; hit = r; }
  }
  if (!hit) hit = { category:'Roads & Infrastructure', dept:'Roads & Infrastructure', base:4, kind:'road', why:'General civic defect — routed to the lead road authority for inspection.' };
  let p = hit.base;
  const boost = (words, n) => { if (words.some(w => low.includes(w))) p += n; };
  boost(['school','children','kids','playground'], 1);
  boost(['spark','shock','fire','live','electrocution'], 1);
  boost(['accident','injured','hospital','near miss','fell'], 1);
  boost(['since','days','weeks','month','repeated','again'], 1);
  boost(['flooding homes','entering','every morning','peak hour'], 1);
  p = Math.max(1, Math.min(10, p));
  const clean = text.trim().replace(/\s+/g,' ');
  const summary = clean.length > 110 ? clean.slice(0, 110).replace(/\s+\S*$/,'') + '…' : clean;
  return {
    department: hit.dept, category: hit.category, priority: p, kind: hit.kind,
    summary, reasoning: hit.why + ' Priority ' + p + '/10 · SLA ' + slaHours(p) + 'h.',
    engine: 'Smart Demo AI', confidence: 88 + (score > 2 ? 7 : 3),
  };
}

// ── Gemini bridge (live mode; falls back to Smart Demo AI) ──────────────────
export async function geminiAnalyze(text, ward, settings) {
  const model = settings.model || 'gemini-2.0-flash';
  const prompt =
`You are the triage engine for Ahmedabad Municipal Corporation. Analyse this citizen grievance from ward "${ward}".
Return ONLY compact JSON with keys: department (one of Roads & Infrastructure|Water & Sanitation|Electricity|Waste Management|Traffic & Safety), category (short label), priority (integer 1-10), summary (one sentence), reasoning (one sentence explaining urgency and routing).
Grievance: "${text.slice(0, 900)}"`;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(settings.apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }),
    }
  );
  if (!res.ok) throw new Error('Gemini HTTP ' + res.status);
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  const json = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
  const demo = smartDemoAnalyze(text);
  return {
    department: DEPARTMENTS.includes(json.department) ? json.department : demo.department,
    category: json.category || demo.category,
    priority: Math.max(1, Math.min(10, parseInt(json.priority, 10) || demo.priority)),
    kind: demo.kind,
    summary: json.summary || demo.summary,
    reasoning: json.reasoning || demo.reasoning,
    engine: 'Live Gemini AI', confidence: 94,
  };
}

export const WARD_ZONES = {
  'West': ['Navrangpura', 'Satellite', 'Vastrapur', 'Prahlad Nagar', 'Bodakdev', 'Thaltej', 'SG Highway', 'Bopal', 'Ambli', 'Vejalpur', 'Juhapura', 'Sarkhej'],
  'Central': ['Ellisbridge', 'Paldi', 'Naranpura', 'Sabarmati', 'Shahibaug'],
  'East': ['Maninagar', 'Nikol', 'Naroda', 'Odhav', 'Vatva', 'Isanpur'],
  'North & Outer': ['Chandkheda', 'Gota', 'Ghatlodia', 'Sola', 'Ognaj'],
};

// ── Gemini Chat Assistant (live Gemini + automatic smart civic fallback) ─────
export function smartLocalChat(userMessage, tickets) {
  const q = userMessage.toLowerCase();
  const idMatch = userMessage.match(/AMC-2026-\d+/i);
  if (idMatch) {
    const t = tickets.find(x => x.id.toUpperCase() === idMatch[0].toUpperCase());
    if (t) {
      return {
        text: `**${t.id}** — *${t.title}* (${t.ward})\n• **Status:** ${t.status}\n• **Department:** ${t.department}\n• **Priority:** ${t.priority}/10 (${priorityLabel(t.priority)})\n• **SLA:** ${slaState(t).label}\n• **AI Summary:** ${t.aiSummary}`,
        ticketId: t.id,
        engine: 'Smart Civic Assistant',
      };
    }
    return {
      text: `I couldn't find ticket **${idMatch[0].toUpperCase()}** in the local ledger. Try checking **Track Ticket** or ask me about open tickets like AMC-2026-1047 or AMC-2026-1039.`,
      engine: 'Smart Civic Assistant',
    };
  }

  const matchedWard = WARDS.find(w => q.includes(w.toLowerCase()));
  if (matchedWard) {
    const list = tickets.filter(t => t.ward === matchedWard);
    const open = list.filter(t => t.status !== 'Resolved');
    if (!list.length) {
      return {
        text: `**${matchedWard} (${WARD_CODES[matchedWard]})** currently has **0 open grievances** in the live ledger! You can file a new issue anytime in **Report Issue**.`,
        engine: 'Smart Civic Assistant',
      };
    }
    const lines = list.slice(0, 3).map(t => `• **${t.id}**: ${t.title} — *${t.status}* (P${t.priority}/10)`).join('\n');
    return {
      text: `**${matchedWard} (${WARD_CODES[matchedWard]})** has **${open.length} open** out of ${list.length} total tickets:\n${lines}`,
      ticketId: list[0]?.id,
      engine: 'Smart Civic Assistant',
    };
  }

  if (q.includes('critical') || q.includes('urgent') || q.includes('escalated') || q.includes('hotspot')) {
    const hot = tickets.filter(t => t.status !== 'Resolved' && t.priority >= 8).sort((a, b) => b.priority - a.priority);
    const lines = hot.slice(0, 4).map(t => `• **${t.id}** (${t.ward}): ${t.title} — P${t.priority}/10 [${t.status}]`).join('\n');
    return {
      text: `Here are Ahmedabad's top urgent tickets right now:\n${lines}\n\nClick any ticket ID to inspect its live audit trail.`,
      ticketId: hot[0]?.id,
      engine: 'Smart Civic Assistant',
    };
  }

  if (q.includes('sla') || q.includes('priority') || q.includes('how') || q.includes('time') || q.includes('deadline')) {
    return {
      text: `**CivicPulse AI SLA Tiers:**\n• **Critical (9–10):** 24h emergency SLA (e.g. exposed wires, open manholes near schools)\n• **High (7–8):** 48h priority SLA (e.g. water main bursts, signal faults)\n• **Medium (4–6):** 96h standard SLA (e.g. garbage dumps, footpaths)\n• **Low (1–3):** 168h (7-day) routine SLA\n\nBreached deadlines auto-escalate to senior AMC officers.`,
      engine: 'Smart Civic Assistant',
    };
  }

  if (q.includes('report') || q.includes('file') || q.includes('pothole') || q.includes('water') || q.includes('garbage') || q.includes('wire') || q.includes('complaint')) {
    const sample = smartDemoAnalyze(userMessage);
    return {
      text: `Based on what you described, CivicPulse AI would route this to **${sample.department}** (${sample.category}) at **Priority ${sample.priority}/10** with a **${slaHours(sample.priority)}h SLA**.\n\nHead to **Report Issue** to attach a photo, pick your Ahmedabad ward, and receive an instant dispatch ID.`,
      action: 'report',
      engine: 'Smart Civic Assistant',
    };
  }

  const openCount = tickets.filter(t => t.status !== 'Resolved').length;
  const escCount = tickets.filter(t => t.status === 'Escalated').length;
  return {
    text: `Namaste! I'm **Amdavad Sahayak**, powered by CivicPulse AI. Currently tracking **${openCount} open grievances** (${escCount} escalated) across **28 Ahmedabad wards**.\n\nAsk me to:\n• Check any ticket ID (e.g. \`AMC-2026-1039\`)\n• Show critical ward hotspots\n• Explain SLA deadlines or help draft a complaint`,
    engine: 'Smart Civic Assistant',
  };
}

export async function geminiChat(history, userMessage, tickets, settings) {
  const apiKey = (settings?.apiKey || DEFAULT_GEMINI_KEY || '').trim();
  const modelsToTry = [settings?.model || 'gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-flash'].filter((v, i, a) => a.indexOf(v) === i);
  const open = tickets.filter(t => t.status !== 'Resolved');
  const ticketBrief = tickets.slice(0, 10).map(t => `${t.id} | ${t.ward} | ${t.department} | P${t.priority}/10 | ${t.status} | ${t.title}`).join('\n');

  const systemPrompt =
`You are Amdavad Sahayak, the concise, helpful AI civic assistant for CivicPulse AI (Ahmedabad Municipal Corporation).
Keep answers crisp (under 110 words), warm, and actionable. Use bullet points when listing items.
If referencing a ticket ID like AMC-2026-1047, write the exact ID so the UI can make it clickable.
SLA policy: Priority 9-10 = 24h emergency SLA; Priority 7-8 = 48h; Priority 4-6 = 96h; Priority 1-3 = 168h (under 7 days).
Departments: Roads & Infrastructure, Water & Sanitation, Electricity, Waste Management, Traffic & Safety.
Live ledger snapshot (${open.length} open of ${tickets.length} total tickets):
${ticketBrief}`;

  if (!apiKey) {
    return smartLocalChat(userMessage, tickets);
  }

  const contents = [
    ...history.slice(-8).map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }],
    })),
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  for (const model of modelsToTry) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.4, maxOutputTokens: 320 },
          }),
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
      if (reply) {
        const idMatch = reply.match(/AMC-2026-\d+/i);
        return { text: reply, ticketId: idMatch ? idMatch[0].toUpperCase() : null, engine: `Gemini (${model})` };
      }
    } catch {
      // try next model or fall back cleanly
    }
  }

  return smartLocalChat(userMessage, tickets);
}

export function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
export function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}
export const DEMO_SCENARIOS = [
  { label:'Open Manhole', ward:'Navrangpura', text:'The manhole cover is missing on the footpath near the school gate. Children walk here every morning and someone could fall into the open pit.' },
  { label:'Water Main Burst', ward:'Satellite', text:'A water pipeline has burst near the circle and water is flooding the road, entering shops. Supply pressure is lost across our society.' },
  { label:'Exposed Live Wire', ward:'Maninagar', text:'An exposed live electric wire is hanging at head height near the bus stop and sparking. It is extremely dangerous for passengers.' },
];
