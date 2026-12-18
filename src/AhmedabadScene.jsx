import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';

const STARS = [
  [120, 44, 1.2], [176, 72, 0.9], [218, 36, 1.4], [268, 86, 1.0], [312, 52, 1.1],
  [358, 28, 1.3], [396, 68, 0.9], [442, 42, 1.2], [488, 92, 1.0], [526, 30, 1.4],
  [572, 62, 1.1], [614, 40, 0.9], [648, 82, 1.3], [692, 26, 1.1], [744, 48, 1.0],
  [796, 32, 1.4], [834, 70, 1.1], [878, 44, 1.3], [918, 88, 0.9], [148, 112, 1.0],
  [244, 128, 1.2], [342, 108, 0.9], [462, 122, 1.1], [596, 116, 1.0], [820, 118, 1.2],
  [902, 134, 0.9], [662, 138, 1.0], [88, 78, 1.1],
];

const CABLES_LEFT = [
  [480, 168, 278, 314], [480, 180, 306, 314], [480, 192, 334, 314],
  [480, 204, 362, 314], [480, 216, 390, 314], [480, 228, 418, 314],
  [480, 240, 446, 314],
];
const CABLES_RIGHT = [
  [480, 168, 682, 314], [480, 180, 654, 314], [480, 192, 626, 314],
  [480, 204, 598, 314], [480, 216, 570, 314], [480, 228, 542, 314],
  [480, 240, 514, 314],
];

export default function AhmedabadScene({ theme = 'light' }) {
  const [paused, setPaused] = useState(false);

  return (
    <div className={`landscape-stage ${paused ? 'anim-paused' : ''}`}>
      <svg
        viewBox="0 0 960 560"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Animated architectural illustration of Ahmedabad's Sabarmati Riverfront with a cable-stayed bridge, traditional heritage domes, modern skyline, river boat, and riverside promenade"
      >
        <defs>
          {/* Subtle architectural poster paper grain */}
          <filter id="paperGrain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
            <feComponentTransfer in="mono" result="faint">
              <feFuncA type="table" tableValues="0 0.045" />
            </feComponentTransfer>
          </filter>

          <linearGradient id="skyDayGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ECF0E8" />
            <stop offset="68%" stopColor="#ECF0E8" />
            <stop offset="100%" stopColor="#F6E1BF" />
          </linearGradient>
          <linearGradient id="skyNightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#192C35" />
            <stop offset="72%" stopColor="#263B42" />
            <stop offset="100%" stopColor="#58635F" />
          </linearGradient>

          <linearGradient id="waterDayRefl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F6E1BF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#F6E1BF" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="waterNightRefl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F2DBAD" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F2DBAD" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {/* ── 1. BACKGROUND: SKY, HORIZON, STARS, SUN/MOON, CLOUDS ── */}
        <rect width="960" height="350" fill="url(#skyDayGrad)" />
        <rect
          width="960"
          height="350"
          fill="url(#skyNightGrad)"
          style={{ opacity: theme === 'dark' ? 1 : 0, transition: 'opacity 550ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />

        {/* Subtle Night Stars */}
        <g className="night-stars">
          {STARS.map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#F2F0E6" opacity={0.45 + (i % 3) * 0.2} />
          ))}
        </g>

        {/* Sun transforming into Moon */}
        <circle className="celestial-halo" cx="730" cy="112" r="78" fill="var(--ls-sun)" opacity="0.18" />
        <circle className="celestial-orb" cx="730" cy="112" r="52" fill="var(--ls-sun)" />

        {/* Slowly Drifting Architectural Clouds (52s) */}
        <g className="cloud-1" opacity="0.9">
          <path
            d="M0 104 H128 C128 91 117 82 104 82 C100 68 85 59 69 62 C57 52 38 55 31 69 C16 69 6 79 6 92 C2 94 0 99 0 104 Z"
            className="svg-tc"
            fill="var(--ls-clouds)"
          />
        </g>
        <g className="cloud-2" opacity="0.82">
          <path
            d="M0 152 H164 C164 139 152 130 138 131 C132 114 114 105 97 110 C84 96 60 98 50 115 C34 113 21 124 20 137 C8 138 0 144 0 152 Z"
            className="svg-tc"
            fill="var(--ls-clouds)"
          />
        </g>
        <g className="cloud-3" opacity="0.78">
          <path
            d="M0 78 H96 C96 68 87 61 77 62 C72 51 59 46 47 50 C36 44 20 49 16 61 C6 62 0 69 0 78 Z"
            className="svg-tc"
            fill="var(--ls-clouds)"
          />
        </g>

        {/* Distant Ahmedabad Skyline (Varying Heights + Windows) */}
        <g className="svg-tc" fill="var(--ls-dist-bldg)">
          <rect x="34" y="218" width="44" height="106" />
          <rect x="86" y="192" width="54" height="132" />
          <rect x="148" y="228" width="42" height="96" />
          <rect x="198" y="176" width="58" height="148" />
          <rect x="212" y="164" width="30" height="12" />
          <rect x="264" y="206" width="46" height="118" />
          <rect x="318" y="232" width="50" height="92" />
          <rect x="556" y="214" width="52" height="110" />
          <rect x="616" y="182" width="58" height="142" />
          <rect x="682" y="210" width="48" height="114" />
          <rect x="742" y="226" width="44" height="98" />
          <rect x="864" y="204" width="54" height="120" />
        </g>

        {/* Distant Building Windows (Selected windows light up warmly in dark mode) */}
        <g>
          {[
            [96, 206, true], [110, 206, false], [124, 206, true],
            [96, 224, false], [110, 224, true], [124, 224, false],
            [96, 242, true], [110, 242, false], [124, 242, true],
            [208, 190, true], [224, 190, false], [240, 190, true],
            [208, 210, false], [224, 210, true], [240, 210, false],
            [208, 230, true], [224, 230, true], [240, 230, false],
            [208, 250, false], [224, 250, true], [240, 250, true],
            [628, 198, true], [644, 198, false], [658, 198, true],
            [628, 218, false], [644, 218, true], [658, 218, false],
            [628, 238, true], [644, 238, false], [658, 238, true],
            [876, 220, true], [892, 220, true], [876, 238, false], [892, 238, true],
          ].map(([wx, wy, lit], idx) => (
            <rect
              key={idx}
              x={wx}
              y={wy}
              width="7"
              height="9"
              rx="0.5"
              className={lit ? 'win-lit' : 'svg-tc'}
              fill={lit ? undefined : 'var(--ls-window)'}
              opacity={lit ? 0.9 : 0.45}
            />
          ))}
        </g>

        {/* Midground Modern Urban Buildings */}
        <g className="svg-tc" fill="var(--ls-mid-bldg)">
          <rect x="64" y="238" width="60" height="86" />
          <rect x="134" y="246" width="52" height="78" />
          <rect x="242" y="226" width="64" height="98" />
          <rect x="316" y="250" width="56" height="74" />
          <rect x="580" y="236" width="66" height="88" />
        </g>

        {/* Midground Detailed Windows */}
        <g>
          {[
            [74, 250, true], [90, 250, false], [106, 250, true],
            [74, 268, false], [90, 268, true], [106, 268, false],
            [254, 240, true], [270, 240, true], [286, 240, false],
            [254, 258, false], [270, 258, true], [286, 258, true],
            [592, 250, true], [608, 250, false], [624, 250, true],
            [592, 268, false], [608, 268, true], [624, 268, false],
          ].map(([wx, wy, lit], idx) => (
            <rect
              key={idx}
              x={wx}
              y={wy}
              width="8"
              height="10"
              rx="0.5"
              className={lit ? 'win-lit' : 'svg-tc'}
              fill={lit ? undefined : 'var(--ls-window)'}
              opacity={lit ? 0.92 : 0.5}
            />
          ))}
        </g>

        {/* Distant Trees & Riverbank Horizon Vegetation */}
        <g className="svg-tc" fill="var(--ls-trees)">
          <path d="M0 324 Q24 294 52 316 Q78 288 106 314 Q138 290 172 318 Q208 296 244 316 Q282 292 318 320 L340 324 H0 Z" />
          <path d="M560 324 Q588 294 624 318 Q656 292 690 318 Q720 296 748 324 Z" />
        </g>

        {/* Flock of Animated Birds (40s horizontal, 2s wing flap) */}
        <g className="flock-1" fill="none" stroke="var(--ls-bridge)" strokeWidth="1.5" strokeLinecap="round">
          <g transform="translate(0, 92)">
            <path className="bird-wing d1 svg-tc" d="M0 0 Q5 -6 10 0 Q15 -6 20 0" />
          </g>
          <g transform="translate(28, 82)">
            <path className="bird-wing d2 svg-tc" d="M0 0 Q4 -5 8 0 Q12 -5 16 0" />
          </g>
          <g transform="translate(18, 106)">
            <path className="bird-wing d3 svg-tc" d="M0 0 Q4 -5 8 0 Q12 -5 16 0" />
          </g>
        </g>
        <g className="flock-2" fill="none" stroke="var(--ls-bridge)" strokeWidth="1.35" strokeLinecap="round">
          <g transform="translate(0, 128)">
            <path className="bird-wing d2 svg-tc" d="M0 0 Q4 -5 8 0 Q12 -5 16 0" />
          </g>
          <g transform="translate(24, 138)">
            <path className="bird-wing d1 svg-tc" d="M0 0 Q3.5 -4 7 0 Q10.5 -4 14 0" />
          </g>
        </g>

        {/* ── 2. MIDDLE GROUND: HERITAGE ARCHITECTURE & CABLE-STAYED BRIDGE ── */}
        {/* Traditional Gujarati & Indo-Islamic Heritage Complex (East Bank) */}
        <g transform="translate(692, 182)">
          {/* Main masonry facade */}
          <rect x="20" y="64" width="220" height="84" className="svg-tc" fill="var(--ls-heritage)" />
          {/* Cornice & carved shadow band */}
          <rect x="14" y="56" width="232" height="9" className="svg-tc" fill="var(--ls-heritage-shadow)" />
          <rect x="20" y="65" width="220" height="6" className="svg-tc" fill="var(--ls-heritage-shadow)" opacity="0.55" />

          {/* Central Dome & Finial */}
          <path d="M88 56 C88 22 172 22 172 56 Z" className="svg-tc" fill="var(--ls-heritage)" />
          <path d="M130 22 C148 22 172 34 172 56 H130 Z" className="svg-tc" fill="var(--ls-heritage-shadow)" opacity="0.45" />
          <line x1="130" y1="22" x2="130" y2="10" className="svg-tc" stroke="var(--ls-heritage-shadow)" strokeWidth="2" />
          <circle cx="130" cy="9" r="2.2" className="svg-tc" fill="var(--ls-heritage-shadow)" />

          {/* Flanking Chhatri Domes */}
          <rect x="36" y="38" width="28" height="18" className="svg-tc" fill="var(--ls-heritage)" />
          <path d="M32 38 C32 22 68 22 68 38 Z" className="svg-tc" fill="var(--ls-heritage-shadow)" />
          <rect x="196" y="38" width="28" height="18" className="svg-tc" fill="var(--ls-heritage)" />
          <path d="M192 38 C192 22 228 22 228 38 Z" className="svg-tc" fill="var(--ls-heritage-shadow)" />

          {/* Twin Minarets */}
          <rect x="4" y="16" width="14" height="132" className="svg-tc" fill="var(--ls-heritage)" />
          <rect x="12" y="16" width="6" height="132" className="svg-tc" fill="var(--ls-heritage-shadow)" opacity="0.5" />
          <rect x="1" y="42" width="20" height="4" className="svg-tc" fill="var(--ls-heritage-shadow)" />
          <path d="M2 16 C2 4 20 4 20 16 Z" className="svg-tc" fill="var(--ls-heritage-shadow)" />

          <rect x="242" y="16" width="14" height="132" className="svg-tc" fill="var(--ls-heritage)" />
          <rect x="250" y="16" width="6" height="132" className="svg-tc" fill="var(--ls-heritage-shadow)" opacity="0.5" />
          <rect x="239" y="42" width="20" height="4" className="svg-tc" fill="var(--ls-heritage-shadow)" />
          <path d="M240 16 C240 4 258 4 258 16 Z" className="svg-tc" fill="var(--ls-heritage-shadow)" />

          {/* Arched Windows & Sidi Saiyyed Lattice Motif */}
          {[40, 76, 174, 206].map((ax, idx) => (
            <path
              key={idx}
              d={`M${ax} 124 V96 A10 10 0 0 1 ${ax + 20} 96 V124 Z`}
              className={idx % 2 === 0 ? 'win-lit' : 'svg-tc'}
              fill={idx % 2 === 0 ? undefined : 'var(--ls-heritage-shadow)'}
              opacity={0.85}
            />
          ))}
          {/* Central Arch */}
          <path d="M108 134 V94 A22 22 0 0 1 152 94 V134 Z" className="svg-tc" fill="var(--ls-heritage-shadow)" />
          <path d="M113 134 V96 A17 17 0 0 1 147 96 V134 Z" className="win-lit" opacity="0.72" />
          {/* Delicate Jali lattice lines */}
          <g stroke="var(--ls-heritage-shadow)" strokeWidth="1.2" opacity="0.7" fill="none">
            <path d="M130 96 V79" />
            <path d="M130 92 Q121 88 118 82" />
            <path d="M130 92 Q139 88 142 82" />
          </g>
        </g>

        {/* Riverbank Trees flanking the Heritage Quarter */}
        <g className="svg-tc" fill="var(--ls-trees)">
          <circle cx="672" cy="306" r="24" />
          <circle cx="694" cy="314" r="18" />
          <circle cx="932" cy="304" r="26" />
          <circle cx="24" cy="304" r="22" />
          <circle cx="52" cy="312" r="18" />
        </g>
        <g className="svg-tc" fill="var(--ls-leaves)" opacity="0.75">
          <circle cx="670" cy="312" r="15" />
          <circle cx="22" cy="312" r="14" />
        </g>

        {/* ── 3. FOREGROUND: SABARMATI RIVER, REFLECTIONS, RIPPLES, BOAT ── */}
        <rect x="0" y="324" width="960" height="162" className="svg-tc" fill="var(--ls-river)" />

        {/* Sunlight / Moonlight Reflections across the River */}
        <rect
          x="630"
          y="324"
          width="200"
          height="140"
          fill="url(#waterDayRefl)"
          style={{ opacity: theme === 'dark' ? 0 : 1, transition: 'opacity 550ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        <rect
          x="648"
          y="324"
          width="170"
          height="140"
          fill="url(#waterNightRefl)"
          style={{ opacity: theme === 'dark' ? 1 : 0, transition: 'opacity 550ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        <g className="svg-tc" fill="var(--ls-reflection)" opacity="0.48">
          <rect x="698" y="340" width="66" height="3" rx="1.5" />
          <rect x="708" y="352" width="46" height="2.5" rx="1.2" />
          <rect x="692" y="366" width="76" height="3" rx="1.5" />
          <rect x="712" y="380" width="38" height="2.5" rx="1.2" />
          <rect x="704" y="394" width="54" height="2.5" rx="1.2" />
        </g>

        {/* Bridge Shadow & Pier Reflections on Water */}
        <g className="svg-tc" fill="var(--ls-bridge)" opacity="0.22">
          <rect x="266" y="324" width="12" height="58" />
          <rect x="472" y="324" width="16" height="68" />
          <rect x="682" y="324" width="12" height="58" />
        </g>

        {/* Softly Animated Horizontal River Ripples (6s) */}
        <g fill="none" stroke="var(--ls-clouds)" strokeWidth="1.3" strokeLinecap="round" opacity="0.34">
          <path className="ripple-1 svg-tc" d="M-40 348 Q20 344 80 348 T200 348 T320 348 T440 348 T560 348 T680 348 T800 348 T920 348 T1040 348" />
          <path className="ripple-2 svg-tc" d="M-60 374 Q0 370 60 374 T180 374 T300 374 T420 374 T540 374 T660 374 T780 374 T900 374 T1020 374" />
          <path className="ripple-3 svg-tc" d="M-20 402 Q40 398 100 402 T220 402 T340 402 T460 402 T580 402 T700 402 T820 402 T940 402 T1060 402" />
        </g>

        {/* Passenger Boat Crossing the River (44s + vertical bobbing) */}
        <g transform="translate(0, 384)">
          <g className="boat-track">
            <g className="boat-hull">
              {/* Subtle wake */}
              <path d="M-26 14 H10" stroke="var(--ls-clouds)" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
              {/* Hull */}
              <path d="M4 10 H62 L54 18 H12 Z" className="svg-tc" fill="var(--ls-heritage-shadow)" />
              {/* Cabin & Canopy */}
              <rect x="16" y="1" width="32" height="9" rx="1.5" className="svg-tc" fill="var(--ls-clouds)" />
              <rect x="20" y="3" width="6" height="4" className="svg-tc" fill="var(--ls-bridge)" opacity="0.7" />
              <rect x="29" y="3" width="6" height="4" className="svg-tc" fill="var(--ls-bridge)" opacity="0.7" />
              <rect x="38" y="3" width="6" height="4" className="svg-tc" fill="var(--ls-bridge)" opacity="0.7" />
              <path d="M13 1 H51" className="svg-tc" stroke="var(--ls-bus)" strokeWidth="2.5" strokeLinecap="round" />
              {/* Warm cabin lantern at night */}
              <circle cx="56" cy="8" r="2" className="lamp-bulb" />
            </g>
          </g>
        </g>

        {/* ── CABLE-STAYED BRIDGE CROSSING THE RIVER ── */}
        <g>
          {/* Symmetrical Suspension Cables */}
          <g className="svg-tc" stroke="var(--ls-bridge-cables)" strokeWidth="1.25">
            {CABLES_LEFT.map(([x1, y1, x2, y2], i) => <line key={`l${i}`} x1={x1} y1={y1} x2={x2} y2={y2} />)}
            {CABLES_RIGHT.map(([x1, y1, x2, y2], i) => <line key={`r${i}`} x1={x1} y1={y1} x2={x2} y2={y2} />)}
          </g>

          {/* Bridge Piers / Structural Supports */}
          <g className="svg-tc" fill="var(--ls-bridge)">
            <rect x="148" y="322" width="10" height="40" />
            <rect x="266" y="322" width="12" height="44" />
            <rect x="472" y="322" width="16" height="48" />
            <rect x="682" y="322" width="12" height="44" />
            <rect x="812" y="322" width="10" height="40" />
          </g>

          {/* Tall Central Bridge Pylon Tower */}
          <path d="M471 322 L476 154 H484 L489 322 Z" className="svg-tc" fill="var(--ls-bridge)" />
          <rect x="473" y="218" width="14" height="5" className="svg-tc" fill="var(--ls-bridge-cables)" />
          <rect x="475" y="150" width="10" height="6" rx="1" className="svg-tc" fill="var(--ls-bridge)" />
          {/* Aviation beacon on top of pylon */}
          <circle cx="480" cy="148" r="2.2" fill="#AE563A" />

          {/* Animated Vehicles on the Bridge (rendered behind bridge parapet edge for depth) */}
          {/* Muted Terracotta City Bus (29s) */}
          <g transform="translate(0, 297)">
            <g className="bridge-bus">
              <rect x="0" y="0" width="54" height="17" rx="2.5" fill="var(--ls-bus)" />
              <rect x="4" y="3" width="46" height="6" rx="1" fill="var(--ls-clouds)" opacity="0.88" />
              <rect x="14" y="3" width="2" height="6" fill="var(--ls-bus)" />
              <rect x="26" y="3" width="2" height="6" fill="var(--ls-bus)" />
              <rect x="38" y="3" width="2" height="6" fill="var(--ls-bus)" />
              <circle cx="11" cy="17" r="3" fill="#182E30" />
              <circle cx="43" cy="17" r="3" fill="#182E30" />
              {/* Headlight in dark mode */}
              <circle cx="54" cy="12" r="2" className="lamp-bulb" />
            </g>
          </g>

          {/* Small Vehicles Moving in Opposite Direction (25s, staggered) */}
          <g transform="translate(0, 304)">
            <g className="bridge-car-1">
              <path d="M4 5 L8 0 H22 L26 5 H30 V11 H0 V5 Z" className="svg-tc" fill="var(--ls-clouds)" />
              <rect x="8" y="1.5" width="12" height="3.5" fill="var(--ls-bridge)" opacity="0.7" />
              <circle cx="7" cy="11" r="2.2" fill="#182E30" />
              <circle cx="23" cy="11" r="2.2" fill="#182E30" />
              <circle cx="0" cy="7.5" r="1.6" className="lamp-bulb" />
            </g>
            <g className="bridge-car-2">
              <path d="M4 5 L8 0 H20 L24 5 H28 V11 H0 V5 Z" className="svg-tc" fill="var(--ls-horizon)" />
              <rect x="7" y="1.5" width="11" height="3.5" fill="var(--ls-bridge)" opacity="0.7" />
              <circle cx="6.5" cy="11" r="2.2" fill="#182E30" />
              <circle cx="21.5" cy="11" r="2.2" fill="#182E30" />
              <circle cx="0" cy="7.5" r="1.6" className="lamp-bulb" />
            </g>
          </g>

          {/* Bridge Horizontal Deck & Parapet */}
          <rect x="0" y="313" width="960" height="10" className="svg-tc" fill="var(--ls-bridge)" />
          <line x1="0" y1="313" x2="960" y2="313" className="svg-tc" stroke="var(--ls-bridge-cables)" strokeWidth="1.4" />
        </g>

        {/* ── CURVED RIVERSIDE PEDESTRIAN PROMENADE ── */}
        <g>
          {/* Embankment Stone Retaining Wall */}
          <path d="M0 448 Q340 434 650 452 T960 444 V560 H0 Z" className="svg-tc" fill="var(--ls-heritage-shadow)" opacity="0.55" />
          {/* Curved Pedestrian Walkway */}
          <path d="M0 462 Q340 446 650 466 T960 458 V560 H0 Z" className="svg-tc" fill="var(--ls-promenade)" />
          {/* Inner Walkway Curb */}
          <path d="M0 476 Q340 460 650 480 T960 472" fill="none" className="svg-tc" stroke="var(--ls-heritage-shadow)" strokeWidth="1.5" opacity="0.45" />

          {/* Decorative Iron Railings along Promenade Edge */}
          <path d="M0 448 Q340 432 650 452 T960 444" fill="none" className="svg-tc" stroke="var(--ls-bridge)" strokeWidth="1.8" />
          <path d="M0 454 Q340 438 650 458 T960 450" fill="none" className="svg-tc" stroke="var(--ls-bridge)" strokeWidth="1.1" />
          {Array.from({ length: 32 }).map((_, i) => {
            const x = 18 + i * 30;
            const y = 446 + Math.sin(i * 0.35) * 4;
            return <line key={i} x1={x} y1={y} x2={x} y2={y + 15} className="svg-tc" stroke="var(--ls-bridge)" strokeWidth="1.3" />;
          })}

          {/* Traditional Street Lamps (Warm Amber Illumination in Dark Mode) */}
          {[196, 392, 594, 788].map((lx, i) => {
            const ly = i === 1 ? 444 : i === 2 ? 450 : 448;
            return (
              <g key={lx} transform={`translate(${lx}, ${ly})`}>
                <circle cx="0" cy="-42" r="22" className="lamp-halo" fill="var(--ls-lamp-glow)" />
                <line x1="0" y1="10" x2="0" y2="-40" className="svg-tc" stroke="var(--ls-bridge)" strokeWidth="2.4" />
                <path d="M-5 -40 H5 L3 -47 H-3 Z" className="svg-tc" fill="var(--ls-bridge)" />
                <circle cx="0" cy="-42" r="3.4" className="lamp-bulb" />
              </g>
            );
          })}

          {/* Small Pedestrian Silhouettes Strolling on Promenade */}
          <g className="svg-tc" fill="var(--ls-bridge)">
            {/* Couple walking */}
            <circle cx="316" cy="436" r="2.8" />
            <path d="M313 440 H319 L320 454 H312 Z" />
            <circle cx="326" cy="438" r="2.5" />
            <path d="M323 442 H329 L330 454 H322 Z" />
            {/* Solo walker */}
            <circle cx="524" cy="442" r="2.7" />
            <path d="M521 446 H527 L528 460 H520 Z" />
            {/* Person near railing */}
            <circle cx="678" cy="445" r="2.6" />
            <path d="M675 449 H681 L682 462 H674 Z" />
          </g>

          {/* Layered Foreground Trees & Greenery */}
          <g className="svg-tc" fill="var(--ls-trees)">
            <circle cx="88" cy="518" r="38" />
            <circle cx="136" cy="528" r="30" />
            <circle cx="868" cy="508" r="44" />
            <circle cx="918" cy="522" r="36" />
            <circle cx="950" cy="496" r="32" />
          </g>
          <g className="svg-tc" fill="var(--ls-leaves)">
            <circle cx="72" cy="532" r="28" />
            <circle cx="114" cy="542" r="24" />
            <circle cx="852" cy="524" r="30" />
            <circle cx="904" cy="538" r="26" />
            <path d="M0 544 Q180 526 360 546 T720 540 T960 534 V560 H0 Z" opacity="0.88" />
          </g>
        </g>

        {/* Subtle Architectural Travel-Poster Paper Texture */}
        <rect width="960" height="560" filter="url(#paperGrain)" pointerEvents="none" />
      </svg>

      {/* Pause / Play Animation Control */}
      <button
        type="button"
        className="landscape-toggle"
        onClick={() => setPaused(p => !p)}
        aria-label={paused ? 'Play landscape animation' : 'Pause landscape animation'}
        title={paused ? 'Play landscape animation' : 'Pause landscape animation'}
      >
        {paused ? <Play size={13} strokeWidth={1.9} /> : <Pause size={13} strokeWidth={1.9} />}
        <span>{paused ? 'Play' : 'Pause'}</span>
      </button>
    </div>
  );
}
