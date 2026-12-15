// 장소 일러스트. 외부 이미지 없이 SVG 로만 그린다. 모두 0..200 좌표계.
// art(theme, slot, id) → <g> 안에 들어갈 SVG 문자열. id 는 그라디언트 id 충돌을 막는 접두어.
import { rng } from '../ui/dom.js';

const SKY = {
  dawn: ['#24304f', '#8c7ea6', '#f0c3a2'],
  day: ['#6f9fc9', '#a9cbe3', '#e9efe9'],
  sunset: ['#33284a', '#b85a58', '#f2ab68'],
  night: ['#04060d', '#0e1630', '#1f2a4a'],
};

const isNight = (slot) => slot === 'night';
const pick = (slot, map) => map[slot] ?? map.day;

function sky(id, slot, colors = SKY[slot]) {
  return `<linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${colors[0]}"/><stop offset=".62" stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[2]}"/>
  </linearGradient>`;
}

function stars(seed, count = 26, maxY = 110) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = (r() * 200).toFixed(1), y = (r() * maxY).toFixed(1), rad = (0.35 + r() * 0.9).toFixed(2);
    s += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
  }
  return s;
}

function celestial(id, slot, cx = 150, cy = 46) {
  if (isNight(slot)) {
    return `<circle cx="${cx}" cy="${cy}" r="11" fill="#f3ecd6"/><circle cx="${cx + 5}" cy="${cy - 3}" r="10" fill="${SKY.night[0]}" opacity=".9"/>`;
  }
  const col = pick(slot, { dawn: '#ffd9b0', day: '#fff6dc', sunset: '#ffcf8a' });
  return `<radialGradient id="${id}sun"><stop offset="0" stop-color="${col}"/><stop offset=".35" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>
    <circle cx="${cx}" cy="${cy}" r="34" fill="url(#${id}sun)"/><circle cx="${cx}" cy="${cy}" r="10" fill="${col}"/>`;
}

/* ───────────────── 사무실 ───────────────── */
function office(id, slot) {
  const n = isNight(slot);
  const bld = n ? '#1b2234' : pick(slot, { dawn: '#4a4f6a', day: '#6c7f96', sunset: '#4b3b52' });
  const bld2 = n ? '#121828' : pick(slot, { dawn: '#3a3e58', day: '#566a82', sunset: '#3b2e44' });
  const win = n ? '#ffd98a' : '#dce9f3';
  const r = rng('office' + slot);
  let city = '';
  const towers = [[0, 70, 30], [28, 52, 26], [52, 84, 22], [72, 38, 30], [100, 64, 24], [122, 46, 28], [148, 76, 22], [168, 58, 32]];
  towers.forEach(([x, top, w], i) => {
    city += `<rect x="${x}" y="${top}" width="${w}" height="${150 - top}" fill="${i % 2 ? bld : bld2}"/>`;
    for (let yy = top + 6; yy < 146; yy += 7) {
      for (let xx = x + 4; xx < x + w - 3; xx += 6) {
        if (r() < (n ? 0.42 : 0.55)) city += `<rect x="${xx}" y="${yy}" width="3" height="3.4" fill="${win}" opacity="${n ? (0.5 + r() * 0.5).toFixed(2) : 0.35}"/>`;
      }
    }
  });
  return `<defs>${sky(id, slot)}
    <linearGradient id="${id}desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3d2b"/><stop offset="1" stop-color="#2a1b12"/></linearGradient>
    <linearGradient id="${id}glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}lamp" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#ffe2a6" stop-opacity=".75"/><stop offset="1" stop-color="#ffe2a6" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  ${n ? stars('office-st', 18, 60) : ''}${celestial(id, slot, 44, 40)}
  ${city}
  <rect width="200" height="150" fill="url(#${id}glass)"/>
  <g fill="#161b26"><rect x="0" y="0" width="200" height="8"/><rect x="64" y="0" width="5" height="150"/><rect x="131" y="0" width="5" height="150"/><rect x="0" y="98" width="200" height="4"/></g>
  <rect x="0" y="146" width="200" height="54" fill="url(#${id}desk)"/>
  <rect x="0" y="146" width="200" height="2" fill="#8a6447" opacity=".7"/>
  <path d="M40,162 L108,156 L118,186 L46,194 Z" fill="#f3ecdc"/>
  <g stroke="#c4553c" stroke-width=".5" opacity=".55" fill="none">
    <path d="M44,168 L110,162 M45,174 L112,168 M46,180 L114,174 M47,186 L116,180"/>
    <path d="M52,163 L58,192 M62,162 L68,191 M72,161 L78,190 M82,160 L88,189 M92,159 L98,188 M102,158 L108,187"/>
  </g>
  <path d="M86,186 L126,166" stroke="#1d1d22" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M124,167 L127,165.5" stroke="#d6b26a" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M150,150 L196,200 L120,200 Z" fill="url(#${id}lamp)" opacity="${n ? 0.9 : 0.4}"/>
  <path d="M176,176 L164,128 L150,118" stroke="#2a2d33" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="178" cy="178" rx="10" ry="3" fill="#25272c"/>
  <path d="M138,122 L156,110 L163,124 Z" fill="#2f3238"/>
  <circle cx="151" cy="122" r="2.2" fill="#ffe7b3"/>
  <path d="M14,170 h16 v18 a4,4 0 0 1 -4,4 h-8 a4,4 0 0 1 -4,-4 z" fill="#e9e4da"/><path d="M30,174 a5,5 0 0 1 0,10" stroke="#e9e4da" stroke-width="2" fill="none"/>`;
}

/* ───────────────── 궁궐 ───────────────── */
function palace(id, slot) {
  const n = isNight(slot);
  const mtnFar = n ? '#18213a' : pick(slot, { dawn: '#6c6a86', day: '#8da2a0', sunset: '#7a5262' });
  const mtnNear = n ? '#101629' : pick(slot, { dawn: '#4d4d68', day: '#5f7a72', sunset: '#583b4c' });
  const tile = n ? '#1d2027' : '#3a3f47';
  const pillar = n ? '#5e1f18' : '#8f2c1f';
  const ground = n ? '#3d3a36' : '#d6ccb6';
  const lattice = n ? '#e7c98a' : '#e5d6b4';
  let cols = '';
  for (let i = 0; i < 8; i++) {
    const x = 34 + i * 18.5;
    cols += `<rect x="${x}" y="134" width="5" height="30" fill="${pillar}"/>`;
    if (i < 7) cols += `<rect x="${x + 6}" y="138" width="12.5" height="24" fill="${lattice}" opacity="${n ? 0.85 : 1}"/>
      <path d="M${x + 6},144 h12.5 M${x + 6},150 h12.5 M${x + 6},156 h12.5 M${x + 10.2},138 v24 M${x + 14.4},138 v24" stroke="#7d5a3c" stroke-width=".5" opacity=".7"/>`;
  }
  const dancheong = (y, x1, x2) => {
    let s = '';
    const cols2 = ['#2f6f62', '#a8392b', '#2c5d8f', '#d8b35a'];
    for (let x = x1, i = 0; x < x2; x += 4, i++) s += `<rect x="${x}" y="${y}" width="4" height="4" fill="${cols2[i % 4]}" opacity="${n ? 0.6 : 0.95}"/>`;
    return s;
  };
  return `<defs>${sky(id, slot)}
    <pattern id="${id}tile" width="5" height="40" patternUnits="userSpaceOnUse"><rect width="5" height="40" fill="${tile}"/><rect width="1.2" height="40" fill="#000" opacity=".35"/><rect x="2.4" width=".6" height="40" fill="#fff" opacity=".08"/></pattern>
    <linearGradient id="${id}court" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ground}"/><stop offset="1" stop-color="${n ? '#24221f' : '#b8ab92'}"/></linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  ${n ? stars('palace-st', 22, 70) : ''}${celestial(id, slot, 158, 34)}
  <path d="M0,96 C30,62 58,52 92,70 C112,52 140,40 170,58 C186,66 196,74 200,80 L200,130 L0,130 Z" fill="${mtnFar}"/>
  <path d="M0,110 C40,90 70,92 100,100 C130,88 170,90 200,104 L200,130 L0,130 Z" fill="${mtnNear}"/>
  <path d="M58,80 C80,76 120,76 142,80 L136,72 C120,70 80,70 64,72 Z" fill="${tile}"/>
  <path d="M46,94 C70,86 130,86 154,94 C150,88 146,84 140,80 L60,80 C54,84 50,88 46,94 Z" fill="url(#${id}tile)"/>
  <path d="M46,94 C70,86 130,86 154,94" stroke="#0e1014" stroke-width="1.2" fill="none"/>
  <rect x="62" y="94" width="76" height="12" fill="${n ? '#3b1712' : '#7b2a1e'}"/>
  ${dancheong(96, 62, 138)}
  <path d="M10,124 C46,112 154,112 190,124 C184,116 176,110 168,106 L32,106 C24,110 16,116 10,124 Z" fill="url(#${id}tile)"/>
  <path d="M10,124 C46,112 154,112 190,124" stroke="#0e1014" stroke-width="1.4" fill="none"/>
  <path d="M10,124 C8,121 6,118 4,114 M190,124 C192,121 194,118 196,114" stroke="${tile}" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="28" y="124" width="144" height="10" fill="${n ? '#3b1712' : '#7b2a1e'}"/>
  ${dancheong(127, 28, 172)}
  ${cols}
  <rect x="20" y="164" width="160" height="8" fill="${n ? '#5a554d' : '#c2b8a2'}"/>
  <rect x="14" y="172" width="172" height="6" fill="${n ? '#4a463f' : '#ab9f86'}"/>
  <rect x="0" y="178" width="200" height="22" fill="url(#${id}court)"/>
  <g stroke="#000" stroke-opacity=".12" stroke-width=".6"><path d="M0,186 H200 M0,194 H200 M30,178 L22,200 M70,178 L66,200 M110,178 L112,200 M150,178 L156,200 M186,178 L196,200"/></g>
  ${n ? `<rect x="40" y="138" width="120" height="24" fill="#ffcf7a" opacity=".14"/>` : ''}`;
}

/* ───────────────── 바다 ───────────────── */
function sea(id, slot) {
  const n = isNight(slot);
  const water = n ? ['#0b1730', '#050b18'] : pick(slot, { dawn: ['#55628a', '#26304f'], day: ['#3f86ad', '#1a4d72'], sunset: ['#a55f62', '#3b2c4a'] });
  const glint = n ? '#e9e2c7' : pick(slot, { dawn: '#ffd9b0', day: '#ffffff', sunset: '#ffcf8a' });
  let waves = '';
  for (let i = 0; i < 9; i++) {
    const y = 120 + i * 7.5, a = 1.2 + i * 0.35, op = 0.16 + i * 0.03;
    waves += `<path d="M-10,${y} q12,-${a} 24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0 t24,0" stroke="#fff" stroke-width="${(0.6 + i * 0.12).toFixed(2)}" fill="none" opacity="${op.toFixed(2)}" transform="translate(${(i * 7) % 24},0)"/>`;
  }
  let city = '';
  [[18, 88, 6], [26, 80, 5], [33, 92, 7], [42, 84, 5], [48, 96, 9], [170, 96, 6], [178, 90, 5]].forEach(([x, top, w]) => {
    city += `<rect x="${x}" y="${top}" width="${w}" height="${112 - top}" fill="${n ? '#1a2240' : '#6c7d94'}" opacity="${n ? 1 : 0.6}"/>`;
  });
  return `<defs>${sky(id, slot)}
    <linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${water[0]}"/><stop offset="1" stop-color="${water[1]}"/></linearGradient>
    <linearGradient id="${id}sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n ? '#4a4338' : '#e8d6b0'}"/><stop offset="1" stop-color="${n ? '#2b2620' : '#c9b08a'}"/></linearGradient>
    <linearGradient id="${id}path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${glint}" stop-opacity=".9"/><stop offset="1" stop-color="${glint}" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  ${n ? stars('sea-st', 30, 100) : ''}
  ${celestial(id, slot, 112, 84)}
  ${city}
  <path d="M120,104 C140,96 160,98 200,104 L200,112 L110,112 Z" fill="${n ? '#141b33' : '#7d8f8c'}" opacity=".8"/>
  <rect x="0" y="112" width="200" height="88" fill="url(#${id}sea)"/>
  <path d="M104,112 L120,112 L136,176 L88,176 Z" fill="url(#${id}path)" opacity=".45"/>
  ${waves}
  <g fill="${glint}" opacity=".8"><rect x="108" y="118" width="10" height="1.2"/><rect x="104" y="126" width="16" height="1.2"/><rect x="110" y="134" width="7" height="1.2"/><rect x="100" y="142" width="22" height="1.4"/></g>
  <path d="M0,170 C40,160 90,166 130,172 C160,176 186,172 200,168 L200,200 L0,200 Z" fill="url(#${id}sand)"/>
  <path d="M0,170 C40,160 90,166 130,172 C160,176 186,172 200,168" stroke="#fff" stroke-width="2.4" fill="none" opacity=".75" stroke-linecap="round"/>
  <path d="M10,174 C46,166 92,172 120,176" stroke="#fff" stroke-width="1" fill="none" opacity=".4"/>`;
}

/* ───────────────── 숲 · 오름 (제주) ───────────────── */
function forest(id, slot) {
  const n = isNight(slot);
  const far = n ? '#1a2440' : pick(slot, { dawn: '#76739a', day: '#8db0b6', sunset: '#8a5a6a' });
  const h1 = n ? '#13241f' : pick(slot, { dawn: '#4c6656', day: '#6f9a5e', sunset: '#5b5a44' });
  const h2 = n ? '#0d1a16' : pick(slot, { dawn: '#3c5446', day: '#4f7f4a', sunset: '#46452f' });
  const cedar = n ? '#081210' : '#243f2c';
  let trees = '';
  const r = rng('cedar');
  for (let i = 0; i < 11; i++) {
    const x = 8 + i * 18 + r() * 6, h = 34 + r() * 22, base = 156;
    trees += `<path d="M${x},${base - h} C${x + 4},${base - h + 10} ${x + 6},${base - 12} ${x + 7},${base} L${x - 7},${base} C${x - 6},${base - 12} ${x - 4},${base - h + 10} ${x},${base - h} Z" fill="${cedar}" opacity="${(0.85 + r() * 0.15).toFixed(2)}"/>`;
  }
  let stones = '';
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 12; i++) {
      const x = i * 18 + (row % 2) * 9 - 4 + r() * 4, y = 172 + row * 9;
      stones += `<ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${(8 + r() * 2).toFixed(1)}" ry="${(4.6 + r()).toFixed(1)}" fill="${n ? '#14151a' : '#2e2f35'}"/>
        <circle cx="${(x - 2).toFixed(1)}" cy="${y - 1}" r=".9" fill="#000" opacity=".5"/>`;
    }
  }
  return `<defs>${sky(id, slot)}
    <linearGradient id="${id}field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n ? '#4a4320' : '#e9c739'}"/><stop offset="1" stop-color="${n ? '#2b2812' : '#c59c1d'}"/></linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  ${n ? stars('forest-st', 28, 80) : ''}${celestial(id, slot, 46, 42)}
  <path d="M0,104 C40,94 70,62 108,58 C140,56 170,84 200,96 L200,130 L0,130 Z" fill="${far}"/>
  <path d="M-10,132 C20,104 60,100 88,126 C110,104 150,96 210,128 L210,160 L-10,160 Z" fill="${h1}"/>
  <path d="M60,140 C90,120 128,118 160,140 Z" fill="${h2}"/>
  ${trees}
  <rect x="0" y="154" width="200" height="16" fill="url(#${id}field)"/>
  <g fill="#fff3a8" opacity="${n ? 0.15 : 0.5}">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 5.1 + (i % 3) * 1.7).toFixed(1)}" cy="${157 + (i % 4) * 3}" r=".9"/>`).join('')}</g>
  <rect x="0" y="166" width="200" height="34" fill="${n ? '#0b0c10' : '#3c3d42'}"/>
  ${stones}`;
}

/* ───────────────── 골목 (도쿄) ───────────────── */
function alley(id, slot) {
  const n = isNight(slot) || slot === 'sunset';
  const wall = n ? '#1d1517' : '#5d5152';
  const wall2 = n ? '#140e10' : '#4a3f41';
  const lantern = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">
      <line x1="0" y1="-10" x2="0" y2="-4" stroke="#222" stroke-width=".8"/>
      <ellipse cx="0" cy="6" rx="7" ry="10" fill="url(#${id}lan)"/>
      <g stroke="#5a0e12" stroke-width=".5" opacity=".6" fill="none"><path d="M-6.6,2 Q0,4 6.6,2 M-7,6 Q0,8 7,6 M-6.6,10 Q0,12 6.6,10"/></g>
      <rect x="-3" y="-4.5" width="6" height="2" fill="#111"/><rect x="-3" y="15" width="6" height="2" fill="#111"/>
      ${n ? `<ellipse cx="0" cy="6" rx="18" ry="20" fill="url(#${id}halo)"/>` : ''}
    </g>`;
  return `<defs>${sky(id, slot, n ? ['#0a0b18', '#2a1c34', '#5a2a3a'] : SKY[slot])}
    <radialGradient id="${id}lan" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${n ? '#ffd2a0' : '#e8624c'}"/><stop offset=".45" stop-color="#c8312c"/><stop offset="1" stop-color="#6e1216"/></radialGradient>
    <radialGradient id="${id}halo"><stop offset="0" stop-color="#ff8a5c" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a5c" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}street" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n ? '#3a1f22' : '#6f6566'}"/><stop offset="1" stop-color="${n ? '#0d0a0c' : '#3e3738'}"/></linearGradient>
    <radialGradient id="${id}end" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd08a" stop-opacity="${n ? 0.8 : 0.35}"/><stop offset="1" stop-color="#ffd08a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  ${n ? stars('alley-st', 10, 40) : ''}
  <circle cx="100" cy="118" r="34" fill="url(#${id}end)"/>
  <path d="M0,0 L84,40 L84,140 L0,200 Z" fill="${wall}"/>
  <path d="M200,0 L116,40 L116,140 L200,200 Z" fill="${wall2}"/>
  <path d="M84,40 L116,40 L116,140 L84,140 Z" fill="${n ? '#2a1a22' : '#7c6d6d'}" opacity=".6"/>
  <path d="M0,200 L84,140 L116,140 L200,200 Z" fill="url(#${id}street)"/>
  <g opacity="${n ? 0.55 : 0.2}"><path d="M92,142 L80,200 L88,200 Z" fill="#ff8a5c"/><path d="M108,142 L120,200 L112,200 Z" fill="#ffd08a"/></g>
  <g fill="${n ? '#f4e1c0' : '#efe6d6'}"><rect x="18" y="58" width="12" height="44" rx="1"/><rect x="170" y="62" width="12" height="40" rx="1"/><rect x="60" y="64" width="8" height="30" rx="1"/></g>
  <g stroke="#7a1d1d" stroke-width="1.6" opacity=".8"><path d="M24,64 v6 M24,74 v6 M24,84 v6 M24,94 v4 M176,68 v6 M176,78 v6 M176,88 v8 M64,70 v5 M64,79 v5 M64,88 v3"/></g>
  ${n ? `<g fill="#ffe7c2" opacity=".18"><rect x="12" y="52" width="24" height="56"/><rect x="164" y="56" width="24" height="52"/></g>` : ''}
  <path d="M0,30 Q100,56 200,26 M0,44 Q100,62 200,40" stroke="#111" stroke-width=".7" fill="none" opacity=".8"/>
  ${lantern(44, 56)}${lantern(80, 68, 0.8)}${lantern(126, 66, 0.82)}${lantern(156, 50)}${lantern(100, 80, 0.55)}
  <path d="M0,120 L60,108 L60,124 L0,140 Z" fill="#7a1418" opacity=".85"/>
  <g fill="#f6e7c8" opacity=".85"><rect x="10" y="118" width="4" height="10"/><rect x="22" y="115" width="4" height="10"/><rect x="34" y="113" width="4" height="10"/><rect x="46" y="111" width="4" height="10"/></g>`;
}

/* ───────────────── 도시 (파리) ───────────────── */
function city(id, slot) {
  const n = isNight(slot);
  const tower = n ? '#e3b45e' : pick(slot, { dawn: '#4d3f4c', day: '#5b4c42', sunset: '#3a2734' });
  const roof = n ? '#1d2233' : pick(slot, { dawn: '#5f6a80', day: '#7b8ea1', sunset: '#5a4c62' });
  const facade = n ? '#2b2730' : pick(slot, { dawn: '#bfae9e', day: '#e7dccb', sunset: '#c49a86' });
  let lattice = '';
  for (let y = 40; y < 150; y += 7) lattice += `<path d="M${100 - (y - 20) * 0.28},${y} L${100 + (y - 13) * 0.28},${y + 7} M${100 + (y - 20) * 0.28},${y} L${100 - (y - 13) * 0.28},${y + 7}"/>`;
  let roofs = '';
  const r = rng('paris');
  for (let i = 0; i < 7; i++) {
    const x = -10 + i * 32, top = 142 + r() * 10;
    roofs += `<path d="M${x},${top + 12} L${x + 6},${top} L${x + 30},${top} L${x + 36},${top + 12} Z" fill="${roof}"/>
      <rect x="${x + 14}" y="${top - 7}" width="5" height="8" fill="${n ? '#3a2d2a' : '#a2584a'}"/>
      <rect x="${x + 12}" y="${top + 3}" width="7" height="6" rx="3" fill="${n ? '#ffd58a' : '#f4efe4'}" opacity="${n ? 0.9 : 0.85}"/>
      <rect x="${x}" y="${top + 12}" width="36" height="${200 - top}" fill="${facade}"/>
      ${[0, 1, 2].map((k) => `<rect x="${x + 5 + k * 10}" y="${top + 20}" width="5" height="10" fill="${n ? (r() > 0.4 ? '#ffcf7a' : '#151320') : '#5e6a78'}" opacity=".9"/><rect x="${x + 5 + k * 10}" y="${top + 36}" width="5" height="10" fill="${n ? (r() > 0.5 ? '#ffcf7a' : '#151320') : '#5e6a78'}" opacity=".9"/>`).join('')}
      <rect x="${x + 2}" y="${top + 31}" width="32" height="1.4" fill="#222" opacity=".6"/>`;
  }
  return `<defs>${sky(id, slot)}
    <radialGradient id="${id}glow"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".5"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  ${n ? stars('paris-st', 26, 90) : ''}${celestial(id, slot, 160, 40)}
  ${n ? `<ellipse cx="100" cy="96" rx="44" ry="70" fill="url(#${id}glow)"/>` : ''}
  <g fill="none" stroke="${tower}" stroke-width="1.1">
    <path d="M100,12 L100,30" stroke-width="1.4"/>
    <path d="M96,30 L104,30 L118,104 L138,160 L120,160 C116,140 108,128 100,126 C92,128 84,140 80,160 L62,160 L82,104 Z" fill="${tower}" fill-opacity="${n ? 0.25 : 0.18}" stroke-width="1.6"/>
    ${lattice}
    <path d="M82,104 L118,104 M88,72 L112,72" stroke-width="2.2"/>
  </g>
  <rect x="0" y="134" width="200" height="12" fill="${n ? '#14201a' : '#4f6a45'}" opacity=".9"/>
  <g fill="${n ? '#1b2a21' : '#5f7d52'}">${Array.from({ length: 9 }, (_, i) => `<circle cx="${i * 25 + 6}" cy="136" r="${10 + (i % 3) * 2}"/>`).join('')}</g>
  ${roofs}`;
}

/* ───────────────── 눈 ───────────────── */
function snow(id, slot) {
  const n = isNight(slot);
  const r = rng('snow');
  let flakes = '';
  for (let i = 0; i < 46; i++) flakes += `<circle cx="${(r() * 200).toFixed(1)}" cy="${(r() * 190).toFixed(1)}" r="${(0.6 + r() * 1.6).toFixed(2)}" fill="#fff" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
  const pine = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-36 L12,-14 L6,-14 L16,2 L8,2 L18,18 L-18,18 L-8,2 L-16,2 L-6,-14 L-12,-14 Z" fill="${n ? '#0e1d1d' : '#2f4f45'}"/><path d="M0,-36 L5,-27 L-5,-27 Z M-6,-14 L6,-14 L3,-10 L-3,-10 Z M-8,2 L8,2 L4,6 L-4,6 Z" fill="#fff" opacity=".9"/><rect x="-2" y="18" width="4" height="6" fill="#3a2a20"/></g>`;
  return `<defs>${sky(id, slot, n ? ['#060a18', '#1a2644', '#3a4a6c'] : ['#8ea6c2', '#c9d6e4', '#eef2f6'])}
    <linearGradient id="${id}snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n ? '#c6d2e6' : '#ffffff'}"/><stop offset="1" stop-color="${n ? '#7c8cab' : '#cfdcea'}"/></linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  ${n ? stars('snow-st', 20, 70) : ''}${celestial(id, slot, 150, 40)}
  <path d="M0,110 L40,62 L62,88 L96,46 L140,100 L166,76 L200,108 L200,140 L0,140 Z" fill="${n ? '#4a5878' : '#e6edf5'}"/>
  <path d="M40,62 L50,74 L44,80 L36,70 Z M96,46 L108,62 L98,66 L88,58 Z M166,76 L176,86 L168,90 Z" fill="#fff" opacity=".9"/>
  <path d="M40,62 L62,88 L52,96 Z M96,46 L140,100 L118,104 Z" fill="${n ? '#2e3a58' : '#b8c8dc'}" opacity=".7"/>
  ${pine(30, 136, 0.9)}${pine(56, 146, 1.2)}${pine(150, 140, 1)}${pine(176, 150, 1.3)}
  <path d="M-10,150 C40,136 90,160 130,150 C160,142 190,148 210,156 L210,200 L-10,200 Z" fill="url(#${id}snow)"/>
  <path d="M-10,172 C30,164 80,182 120,176 C160,170 190,178 210,182 L210,200 L-10,200 Z" fill="${n ? '#a9b7d1' : '#f8fbff'}"/>
  ${flakes}`;
}

/* ───────────────── 노을 ───────────────── */
function sunset(id, slot) {
  const night = isNight(slot);
  const cols = night ? ['#0b0c1e', '#3a2346', '#8a3f4a'] : ['#3b2a5a', '#d2675a', '#f6b26b'];
  let clouds = '';
  [[30, 52, 54, '#f7a58a'], [130, 40, 70, '#ef8e7a'], [80, 76, 90, '#f3b48a'], [160, 86, 60, '#e98a6c']].forEach(([x, y, w, c]) => {
    clouds += `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="3.6" fill="${night ? '#5a3550' : c}" opacity=".85"/><ellipse cx="${x + 8}" cy="${y + 4}" rx="${w / 3}" ry="2.4" fill="${night ? '#3a2340' : '#b9586a'}" opacity=".6"/>`;
  });
  let reeds = '';
  const r = rng('reed');
  for (let i = 0; i < 40; i++) {
    const x = r() * 200, h = 14 + r() * 26;
    reeds += `<path d="M${x.toFixed(1)},200 Q${(x + 3).toFixed(1)},${(200 - h / 2).toFixed(1)} ${(x + 6 * (r() - 0.3)).toFixed(1)},${(200 - h).toFixed(1)}" stroke="#1d1218" stroke-width="${(0.8 + r()).toFixed(2)}" fill="none"/>`;
  }
  return `<defs>${sky(id, slot, cols)}
    <radialGradient id="${id}sun"><stop offset="0" stop-color="#fff0c4"/><stop offset=".25" stop-color="#ffc977"/><stop offset=".6" stop-color="#ff9a5c" stop-opacity=".35"/><stop offset="1" stop-color="#ff9a5c" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#3a2346' : '#c86a5e'}"/><stop offset="1" stop-color="${night ? '#0b0c1e' : '#3b2a4a'}"/></linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#${id}sky)"/>
  ${night ? stars('sunset-st', 22, 70) : ''}
  <circle cx="100" cy="122" r="70" fill="url(#${id}sun)" opacity="${night ? 0.3 : 1}"/>
  ${night ? '' : '<circle cx="100" cy="122" r="18" fill="#ffe0a0"/>'}
  ${clouds}
  <rect x="0" y="122" width="200" height="78" fill="url(#${id}water)"/>
  <g fill="#ffe0a0" opacity="${night ? 0.25 : 0.8}"><rect x="86" y="128" width="28" height="1.6"/><rect x="90" y="136" width="20" height="1.4"/><rect x="80" y="144" width="40" height="1.2"/><rect x="94" y="152" width="12" height="1.2"/></g>
  <path d="M0,122 L200,122" stroke="#ffd6a0" stroke-width=".6" opacity=".7"/>
  ${reeds}`;
}

const ART = { office, palace, sea, forest, alley, city, snow, sunset };

export function art(theme, slot, id) {
  return (ART[theme] || city)(id, slot);
}
