// ---------- core utilities ----------
const W = 1080, H = 1920, FPS = 30;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eout = t => 1 - Math.pow(1 - t, 3);
const ein = t => t * t * t;
const eback = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const pop = (t, a, d = .35) => eback(seg(t, a, a + d));
function rng(seed) { let s = (seed * 9301 + 49297) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function mix(c1, c2, t) {
  const p = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1), b = p(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], clamp(t))).toString(16).padStart(2, '0')).join('');
}
const OL = '#16141c';           // outline ink
const SKIN = '#f3e6d4';         // mouth/eye light
const GOLD = '#f2c14e';
const P = {
  hero: '#2b3048', heroScarf: '#e3a93b',
  neighbor: '#5a3446', cap: '#c0462f',
  folk: ['#3e5a52', '#6b4a3a', '#3d3a5c', '#7a5a3a', '#4b5f73', '#5c3d52', '#486046', '#7b4b44', '#35474f'],
};

// defs collector (reset per frame)
let DEFS = [], UID = 0;
const uid = p => `${p}${UID++}`;
function lg(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
  const id = uid('g');
  DEFS.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`).join('')}</linearGradient>`);
  return `url(#${id})`;
}
function rg(stops, cx = .5, cy = .5, r = .5) {
  const id = uid('r');
  DEFS.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`).join('')}</radialGradient>`);
  return `url(#${id})`;
}
const FIXED_DEFS = `
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="haze" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`;

// ---------- character ----------
function arm(px, py, ang, side, len, c, bend = 0) {
  const a = ang * Math.PI / 180;
  const ex = px + side * Math.sin(a) * len, ey = py + Math.cos(a) * len;
  const mx = (px + ex) / 2 + side * Math.cos(a) * bend, my = (py + ey) / 2 - Math.sin(a) * bend * .3;
  const d = `M${px},${py} Q${mx},${my} ${ex},${ey}`;
  return `<path d="${d}" stroke="${OL}" stroke-width="30" fill="none" stroke-linecap="round"/>
  <path d="${d}" stroke="${c}" stroke-width="20" fill="none" stroke-linecap="round"/>
  <circle cx="${ex}" cy="${ey}" r="14" fill="${c}" stroke="${OL}" stroke-width="5"/>`;
}
function eyes(kind, blink, lx, ly, big) {
  let s = '';
  for (const sx of [-1, 1]) {
    const ex = sx * 25, ey = -150;
    if (kind === 'happy') s += `<path d="M${ex - 13},${ey + 4} Q${ex},${ey - 14} ${ex + 13},${ey + 4}" stroke="${SKIN}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    else if (kind === 'closed') s += `<path d="M${ex - 13},${ey} Q${ex},${ey + 10} ${ex + 13},${ey}" stroke="${SKIN}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    else {
      const rx = big ? 17 : 12, ry = (big ? 21 : 15) * (1 - blink * .92);
      const pr = big ? 6 : 7;
      s += `<ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" fill="${SKIN}"/>`;
      if (blink < .6) s += `<circle cx="${ex + lx * 5}" cy="${ey + ly * 5}" r="${pr}" fill="${OL}"/><circle cx="${ex + lx * 5 + 2}" cy="${ey + ly * 5 - 3}" r="2" fill="#fff"/>`;
    }
  }
  return s;
}
function brows(kind) {
  if (!kind || kind === 'none') return '';
  const m = { angry: [[-40, -178, -12, -168], [40, -178, 12, -168]], sad: [[-40, -168, -12, -178], [40, -168, 12, -178]], up: [[-40, -180, -12, -184], [40, -180, 12, -184]], smug: [[-40, -172, -12, -172], [40, -182, 12, -174]] }[kind];
  return m.map(([a, b, c, d]) => `<path d="M${a},${b} L${c},${d}" stroke="${SKIN}" stroke-width="6" stroke-linecap="round"/>`).join('');
}
function mouth(kind, open = 1) {
  const y = -108;
  switch (kind) {
    case 'closed': return `<path d="M-10,${y} L10,${y}" stroke="${SKIN}" stroke-width="6" stroke-linecap="round"/>`;
    case 'tight': return `<path d="M-16,${y} L16,${y}" stroke="${SKIN}" stroke-width="7" stroke-linecap="round"/><path d="M-16,${y - 5} L-16,${y + 5} M16,${y - 5} L16,${y + 5}" stroke="${SKIN}" stroke-width="4" stroke-linecap="round"/>`;
    case 'smile': return `<path d="M-16,${y - 4} Q0,${y + 12} 16,${y - 4}" stroke="${SKIN}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'smirk': return `<path d="M-14,${y} Q6,${y + 6} 20,${y - 8}" stroke="${SKIN}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'frown': return `<path d="M-14,${y + 4} Q0,${y - 8} 14,${y + 4}" stroke="${SKIN}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'o': return `<ellipse cx="0" cy="${y}" rx="${8 + 4 * open}" ry="${10 + 8 * open}" fill="#6e1f2b" stroke="${SKIN}" stroke-width="4"/>`;
    case 'open': return `<ellipse cx="0" cy="${y}" rx="${14}" ry="${4 + 12 * open}" fill="#6e1f2b" stroke="${SKIN}" stroke-width="4"/>`;
    case 'shout': return `<path d="M-26,${y - 10} Q0,${y - 16} 26,${y - 10} Q22,${y + 26 * open + 6} 0,${y + 28 * open + 8} Q-22,${y + 26 * open + 6} -26,${y - 10}Z" fill="#6e1f2b" stroke="${SKIN}" stroke-width="4"/><path d="M-12,${y + 18 * open} Q0,${y + 10 * open} 12,${y + 18 * open}" fill="#d2566a"/>`;
    case 'laugh': return `<path d="M-24,${y - 8} L24,${y - 8} Q20,${y + 22} 0,${y + 24} Q-20,${y + 22} -24,${y - 8}Z" fill="#6e1f2b" stroke="${SKIN}" stroke-width="4"/><path d="M-12,${y + 14} Q0,${y + 6} 12,${y + 14}" fill="#d2566a"/>`;
  }
  return '';
}
function hat(kind) {
  switch (kind) {
    case 'cap': return `<path d="M-58,-196 Q-50,-250 0,-252 Q50,-250 58,-196 Z" fill="${P.cap}" stroke="${OL}" stroke-width="5"/><path d="M20,-198 Q70,-200 92,-188 Q60,-182 20,-188Z" fill="#8e2f20" stroke="${OL}" stroke-width="5"/><circle cx="0" cy="-252" r="6" fill="${P.cap}" stroke="${OL}" stroke-width="3"/>`;
    case 'baker': return `<path d="M-40,-205 L40,-205 L42,-232 Q60,-250 44,-272 Q30,-292 10,-280 Q0,-300 -20,-282 Q-46,-290 -50,-262 Q-58,-245 -42,-232Z" fill="#f4efe6" stroke="${OL}" stroke-width="5"/>`;
    case 'top': return `<rect x="-38" y="-300" width="76" height="90" rx="4" fill="#1d1b24" stroke="${OL}" stroke-width="5"/><rect x="-38" y="-236" width="76" height="14" fill="#b33a3a"/><rect x="-62" y="-216" width="124" height="14" rx="7" fill="#1d1b24" stroke="${OL}" stroke-width="5"/>`;
    case 'beret': return `<path d="M-60,-200 Q-70,-250 -5,-254 Q66,-252 60,-206 Q0,-216 -60,-200Z" fill="#3c6e71" stroke="${OL}" stroke-width="5"/><circle cx="0" cy="-256" r="6" fill="#3c6e71" stroke="${OL}" stroke-width="3"/>`;
    case 'bun': return `<circle cx="0" cy="-232" r="26" fill="#3a2a26" stroke="${OL}" stroke-width="5"/>`;
    case 'straw': return `<ellipse cx="0" cy="-206" rx="88" ry="16" fill="#d9b45f" stroke="${OL}" stroke-width="5"/><path d="M-46,-208 Q-44,-250 0,-252 Q44,-250 46,-208Z" fill="#d9b45f" stroke="${OL}" stroke-width="5"/><rect x="-46" y="-224" width="92" height="10" fill="#9b3d2d"/>`;
    case 'glasses': return `<g fill="none" stroke="${OL}" stroke-width="6"><circle cx="-25" cy="-150" r="24" fill="#fff" fill-opacity=".12"/><circle cx="25" cy="-150" r="24" fill="#fff" fill-opacity=".12"/><path d="M-1,-152 h2 M-49,-152 h-16 M49,-152 h16"/></g>`;
    case 'antenna': return `<path d="M-24,-214 Q-40,-260 -54,-280 M24,-214 Q40,-260 54,-280" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="-54" cy="-282" r="16" fill="#ff7bd1" stroke="${OL}" stroke-width="5"/><circle cx="54" cy="-282" r="16" fill="#ff7bd1" stroke="${OL}" stroke-width="5"/>`;
    case 'capblue': return `<path d="M-58,-196 Q-50,-250 0,-252 Q50,-250 58,-196 Z" fill="#2f6f8f" stroke="${OL}" stroke-width="5"/><path d="M20,-198 Q70,-200 92,-188 Q60,-182 20,-188Z" fill="#1f4f6a" stroke="${OL}" stroke-width="5"/>`;
    case 'mustache': return `<path d="M-34,-122 Q-18,-136 0,-124 Q18,-136 34,-122 Q30,-108 14,-112 Q4,-114 0,-118 Q-4,-114 -14,-112 Q-30,-108 -34,-122Z" fill="#efe9de" stroke="${OL}" stroke-width="4"/>`;
    case 'whitehair': return `<path d="M-66,-150 Q-80,-190 -52,-198 Q-60,-170 -64,-140Z M66,-150 Q80,-190 52,-198 Q60,-170 64,-140Z" fill="#efe9de" stroke="${OL}" stroke-width="4"/>`;
    case 'greybun': return `<circle cx="0" cy="-232" r="28" fill="#d9d4cc" stroke="${OL}" stroke-width="5"/>`;
    case 'bonnet': return `<path d="M-74,-120 Q-80,-236 0,-240 Q80,-236 74,-120 Q60,-200 0,-204 Q-60,-200 -74,-120Z" fill="#f4d6e0" stroke="${OL}" stroke-width="5"/>`;
    case 'party': return `<path d="M-30,-214 L0,-320 L30,-214Z" fill="#3c6e71" stroke="${OL}" stroke-width="5"/><circle cx="0" cy="-322" r="12" fill="${GOLD}" stroke="${OL}" stroke-width="4"/><path d="M-20,-246 L18,-250 M-12,-276 L10,-280" stroke="${GOLD}" stroke-width="6"/>`;
    case 'labcoat': return `<path d="M-66,-96 L-40,-104 L0,-40 L40,-104 L66,-96 L70,-20 Q70,0 48,0 L-48,0 Q-70,0 -70,-20Z" fill="#f4f2ee" stroke="${OL}" stroke-width="5"/>`;
    case 'topknot': return `<path d="M-50,-206 Q0,-236 50,-206 Q40,-226 0,-230 Q-40,-226 -50,-206Z" fill="#1d1b24" stroke="${OL}" stroke-width="4"/><path d="M-6,-228 Q-10,-262 18,-268 Q34,-258 20,-246 Q8,-240 6,-228Z" fill="#1d1b24" stroke="${OL}" stroke-width="4"/>`;
    case 'mawashi': return `<path d="M-72,-62 Q0,-44 72,-62 L70,-22 Q0,-8 -70,-22Z" fill="#2a3a6a" stroke="${OL}" stroke-width="5"/><path d="M-18,-40 L18,-40 L14,0 L-14,0Z" fill="#2a3a6a" stroke="${OL}" stroke-width="4"/>`;
    case 'eboshi': return `<path d="M-40,-208 L-30,-300 Q0,-320 30,-300 L40,-208Z" fill="#1d1b24" stroke="${OL}" stroke-width="5"/><path d="M-44,-210 L44,-210" stroke="#b03a2e" stroke-width="10"/>`;
    case 'helmet': return `<circle cx="0" cy="-150" r="118" fill="#bfe6f2" fill-opacity=".22" stroke="#e8f6fb" stroke-width="8"/><path d="M-70,-220 Q-40,-250 0,-252" stroke="#fff" stroke-width="10" fill="none" opacity=".7" stroke-linecap="round"/>`;
    case 'clownhair': return `<g fill="#e06a2a" stroke="${OL}" stroke-width="4"><circle cx="-70" cy="-190" r="30"/><circle cx="-84" cy="-150" r="26"/><circle cx="70" cy="-190" r="30"/><circle cx="84" cy="-150" r="26"/></g>`;
    case 'rednose': return `<circle cx="0" cy="-128" r="18" fill="#d8342f" stroke="${OL}" stroke-width="4"/><circle cx="-5" cy="-133" r="5" fill="#fff" opacity=".7"/>`;
    case 'goldtop': return `<rect x="-38" y="-300" width="76" height="90" rx="4" fill="${GOLD}" stroke="${OL}" stroke-width="5"/><rect x="-38" y="-236" width="76" height="14" fill="#7a3a8a"/><rect x="-62" y="-216" width="124" height="14" rx="7" fill="${GOLD}" stroke="${OL}" stroke-width="5"/><path d="M0,-280 l10,14 l-10,14 l-10,-14Z" fill="#9fe8f0" stroke="${OL}" stroke-width="3"/>`;
    case 'veil': return `<path d="M-60,-200 Q0,-250 60,-200 Q110,-120 100,-20 Q0,10 -100,-20 Q-110,-120 -60,-200Z" fill="#fff" opacity=".55" stroke="${OL}" stroke-width="3"/><circle cx="0" cy="-226" r="14" fill="#f4d6e0" stroke="${OL}" stroke-width="3"/>`;
    case 'racehelmet': return `<path d="M-74,-130 Q-80,-246 0,-250 Q80,-246 74,-130 Z" fill="#c0462f" stroke="${OL}" stroke-width="5"/><path d="M-60,-176 Q0,-196 60,-176 L56,-136 Q0,-150 -56,-136Z" fill="#2a2d3e" stroke="${OL}" stroke-width="4"/><path d="M-46,-170 Q-20,-180 10,-176" stroke="#9cc7d6" stroke-width="6" fill="none"/>`;
    case 'goggles': return `<path d="M-64,-160 Q0,-168 64,-160" stroke="#6b4630" stroke-width="10" fill="none"/><circle cx="-25" cy="-162" r="20" fill="#9cc7d6" stroke="${OL}" stroke-width="5"/><circle cx="25" cy="-162" r="20" fill="#9cc7d6" stroke="${OL}" stroke-width="5"/>`;
    case 'crown': return `<path d="M-40,-206 L-46,-262 L-20,-236 L0,-272 L20,-236 L46,-262 L40,-206Z" fill="${GOLD}" stroke="${OL}" stroke-width="5"/>`;
  }
  return '';
}
function char(o) {
  const { x = 0, y = 0, s = 1, c = P.hero, m = 'closed', mo = 1, br = 'none', lx = 0, ly = 0, blink = 0, aL = 12, aR = 12, scarf = false, hatK = null,
    flip = 1, sq = 0, rot = 0, tear = 0, sash = false, blush = 0, ey = 'normal', big = false, bendL = 0, bendR = 0, tie = null, shadow = true, glow = false } = o;
  const sx = s * flip * (1 + sq * .5) * (o.wx || 1), sy = s * (1 - sq);
  const body = `M-70,-20 C-76,-150 -56,-222 0,-222 C56,-222 76,-150 70,-20 Q70,0 48,0 L-48,0 Q-70,0 -70,-20Z`;
  let g = '';
  if (shadow) g += `<ellipse cx="0" cy="4" rx="80" ry="13" fill="#000" opacity=".28"/>`;
  g += `<ellipse cx="-30" cy="2" rx="24" ry="11" fill="${mix(c, '#000000', .35)}" stroke="${OL}" stroke-width="4"/><ellipse cx="30" cy="2" rx="24" ry="11" fill="${mix(c, '#000000', .35)}" stroke="${OL}" stroke-width="4"/>`;
  g += `<path d="${body}" fill="${c}" stroke="${OL}" stroke-width="6"/>`;
  g += `<path d="M-52,-40 C-60,-140 -44,-196 -8,-206 C-34,-180 -44,-120 -36,-40Z" fill="#fff" opacity=".10"/>`;
  g += `<path d="M58,-30 C66,-120 56,-180 26,-208 C62,-196 72,-140 66,-30Z" fill="#000" opacity=".18"/>`;
  if (glow) g = `<g filter="url(#glow)">${g}</g>`;
  if (sash) g += `<path d="M-62,-150 L-44,-162 L66,-46 L56,-26Z" fill="${GOLD}" stroke="${OL}" stroke-width="4"/><path d="M-54,-150 L60,-36" stroke="#b03a2e" stroke-width="5"/>`;
  if (tie === 'bow') g += `<path d="M0,-84 L-24,-98 L-24,-70Z M0,-84 L24,-98 L24,-70Z" fill="#b33a3a" stroke="${OL}" stroke-width="4"/><circle cx="0" cy="-84" r="7" fill="#b33a3a" stroke="${OL}" stroke-width="3"/>`;
  if (tie === 'tie') g += `<path d="M-10,-86 L10,-86 L6,-76 L14,-30 L0,-18 L-14,-30 L-6,-76Z" fill="#2f6f8f" stroke="${OL}" stroke-width="4"/>`;
  if (tie === 'apron') g += `<path d="M-44,-80 L44,-80 L52,-6 L-52,-6Z" fill="#efe7da" stroke="${OL}" stroke-width="4"/>`;
  if (scarf) g += `<path d="M-64,-98 Q0,-74 64,-98 L62,-76 Q0,-52 -62,-76Z" fill="${P.heroScarf}" stroke="${OL}" stroke-width="5"/><path d="M30,-74 L48,-20 L28,-24 L18,-70Z" fill="${P.heroScarf}" stroke="${OL}" stroke-width="5"/>`;
  if (blush) g += `<ellipse cx="-44" cy="-122" rx="13" ry="7" fill="#e46f7a" opacity="${.55 * blush}"/><ellipse cx="44" cy="-122" rx="13" ry="7" fill="#e46f7a" opacity="${.55 * blush}"/>`;
  g += eyes(ey, blink, lx, ly, big) + brows(br) + mouth(m, mo);
  if (tear) g += [-1, 1].map(k => `<path d="M${k * 30},${-134 + tear * 40} q-8,14 0,18 q8,-4 0,-18Z" fill="#7cc6e8" stroke="${OL}" stroke-width="2" opacity="${clamp(1.4 - tear)}"/>`).join('');
  if (hatK) g += (Array.isArray(hatK) ? hatK : [hatK]).map(hat).join('');
  g += arm(-60, -104, aL, -1, 74, c, bendL) + arm(60, -104, aR, 1, 74, c, bendR);
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sx},${sy})">${g}</g>`;
}
// idle helpers
const breathe = (t, ph = 0) => Math.sin(t * 2.4 + ph) * .02;
const blinkAt = (t, ph = 0) => { const c = (t + ph) % 3.1; return c < .14 ? Math.sin(c / .14 * Math.PI) : 0; };

// ---------- props / scenery ----------
function bubble({ x, y, w, h, tx, ty, text = '', fs = 96, s = 1, fill = '#fff6e2', col = OL, rot = 0, shout = false, glow = false, icon = null, op = 1, ls = 0 }) {
  if (s <= 0.001) return '';
  let shape;
  if (shout) {
    const n = 18, pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.22;
      pts.push(`${(Math.cos(a) * w / 2 * r).toFixed(1)},${(Math.sin(a) * h / 2 * r).toFixed(1)}`);
    }
    shape = `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`;
  } else shape = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${Math.min(h / 2, 60)}" fill="${fill}" stroke="${OL}" stroke-width="7"/>`;
  const dx = tx - x, dy = ty - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const bx = dx * .25, by = dy * .25;
  const tail = `<path d="M${bx + nx * 26},${by + ny * 26} L${dx / s},${dy / s} L${bx - nx * 26},${by - ny * 26}Z" fill="${fill}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`;
  const tailFill = `<path d="M${bx + nx * 20},${by + ny * 20} L${bx - nx * 20},${by - ny * 20} L${bx},${by}Z" fill="${fill}"/>`;
  let inner = '';
  if (text) { const ls_ = text.split('\n'); inner += ls_.map((ln, i) => `<text x="0" y="${fs * .35 + (i - (ls_.length - 1) / 2) * fs * 1.1}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="${fs}" letter-spacing="${ls}" fill="${col}">${ln}</text>`).join(''); }
  if (icon) inner += icon;
  const body = `${tail}${shape}${tailFill}${inner}`;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" opacity="${op}">${glow ? `<g filter="url(#glow)">${body}</g>` : body}</g>`;
}
const ICON = {
  bread: `<g transform="scale(1.1)"><path d="M-70,20 Q-80,-30 -30,-38 Q0,-46 30,-38 Q80,-30 70,20 Z" fill="#d8954a" stroke="${OL}" stroke-width="6"/><path d="M-30,-20 l12,22 M0,-26 l12,24 M30,-20 l12,22" stroke="#8a5222" stroke-width="7" stroke-linecap="round"/></g>`,
  paw: `<g fill="#6b4a3a" stroke="${OL}" stroke-width="5"><ellipse cx="0" cy="14" rx="30" ry="24"/><circle cx="-34" cy="-18" r="12"/><circle cx="-12" cy="-34" r="12"/><circle cx="12" cy="-34" r="12"/><circle cx="34" cy="-18" r="12"/></g>`,
  storm: `<path d="M-70,10 Q-60,-40 -20,-20 Q0,-60 40,-30 Q80,-30 70,10 Z" fill="#5c5f6e" stroke="${OL}" stroke-width="6"/><path d="M-6,8 L-22,40 L0,36 L-12,66" stroke="${GOLD}" stroke-width="9" fill="none" stroke-linejoin="round"/>`,
  dots: `<circle cx="-36" cy="0" r="10" fill="${OL}"/><circle cx="0" cy="0" r="10" fill="${OL}"/><circle cx="36" cy="0" r="10" fill="${OL}"/>`,
};
function stars(seed, n, op, h = 1100) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * h, z = r() * 2.4 + 1; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${z.toFixed(1)}" fill="#fff6dd" opacity="${(op * (.4 + r() * .6)).toFixed(2)}"/>`; }
  return s;
}
function sky(top, bot, extra = '') { return `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="${lg([[0, top], [1, bot]])}"/>${extra}`; }
function cloud(x, y, s = 1, c = '#f7e1c8', op = .9) {
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${op}"><path d="M-120,30 Q-130,-10 -80,-14 Q-70,-60 -20,-50 Q10,-86 60,-56 Q110,-60 112,-14 Q150,0 128,30Z" fill="${c}"/></g>`;
}
function house(x, yb, w, h, wall, roof, night = 0, seed = 1, opts = {}) {
  const r = rng(seed); const rh = h * (.42 + r() * .2);
  const lit = mix('#2d3b52', '#ffcf6b', night);
  let s = `<g transform="translate(${x},${yb})">`;
  if (r() > .45) s += `<rect x="${w * .55}" y="${-h - rh * .8}" width="${w * .12}" height="${rh * .6}" fill="${mix(roof, '#000000', .2)}" stroke="${OL}" stroke-width="4"/>`;
  s += `<rect x="0" y="${-h}" width="${w}" height="${h}" fill="${wall}" stroke="${OL}" stroke-width="5"/>`;
  s += `<rect x="${w - w * .14}" y="${-h}" width="${w * .14}" height="${h}" fill="#000" opacity=".12"/>`;
  s += `<path d="M${-w * .08},${-h} L${w / 2},${-h - rh} L${w * 1.08},${-h}Z" fill="${roof}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<path d="M${w / 2},${-h - rh} L${w * 1.08},${-h} L${w * .8},${-h}Z" fill="#000" opacity=".15"/>`;
  const cols = w > 170 ? 2 : 1, rows = h > 220 ? 2 : 1;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const ww = w * .2, wh = h * .2;
    const wx = cols === 1 ? w * .3 - ww / 2 + (opts.door === false ? w * .2 : 0) : w * (.2 + .45 * i);
    const wy = -h + h * .14 + j * h * .36;
    if (rows === 2 && j === 1 && i === 0 && opts.door !== false) continue;
    const L = night > 0 && r() < .8 ? lit : '#2d3b52';
    s += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${L}" stroke="${OL}" stroke-width="4"/><path d="M${wx + ww / 2},${wy} v${wh} M${wx},${wy + wh / 2} h${ww}" stroke="${OL}" stroke-width="3"/>`;
  }
  if (opts.door !== false) { const dw = w * .2, dh = h * .38; s += `<path d="M${w * .66},0 v${-dh} q${dw / 2},${-dw * .5} ${dw},0 v${dh}Z" fill="${mix(roof, '#000000', .35)}" stroke="${OL}" stroke-width="4"/>`; }
  s += `</g>`;
  return s;
}
const WALLS = ['#e8cba3', '#dba57f', '#c98466', '#e1b98a', '#b9a58b', '#d6c2a8', '#c7956d'];
const ROOFS = ['#8c3b2e', '#6f2f2b', '#9b4a32', '#5e3b3a', '#7a3a2a'];
function townRow(yb, sc, seed, night = 0, x0 = -200, x1 = 1300, tint = 0, tintC = '#3a4a6a') {
  const r = rng(seed); let s = '', x = x0, i = 0;
  while (x < x1) {
    const w = (150 + r() * 110), h = (170 + r() * 160);
    const wall = mix(WALLS[Math.floor(r() * WALLS.length)], tintC, tint), roof = mix(ROOFS[Math.floor(r() * ROOFS.length)], tintC, tint);
    s += `<g transform="translate(${x},${yb}) scale(${sc})">${house(0, 0, w, h, wall, roof, night, seed * 31 + i)}</g>`;
    x += (w + 14 + r() * 30) * sc; i++;
  }
  return s;
}
function hills(y, c, seed, amp = 60) {
  const r = rng(seed); let d = `M-400,${H + 600} L-400,${y}`;
  for (let x = -400; x <= W + 400; x += 180) d += ` Q${x + 90},${y - amp * (.4 + r())} ${x + 180},${y - r() * amp * .3}`;
  d += ` L${W + 400},${H + 600}Z`;
  return `<path d="${d}" fill="${c}"/>`;
}
function ground(y, c1 = '#7d6a58', c2 = '#5b4b3f') {
  let s = `<rect x="-400" y="${y}" width="${W + 800}" height="${H}" fill="${lg([[0, c1], [1, c2]])}"/>`;
  const r = rng(77);
  for (let i = 0; i < 40; i++) { const x = r() * (W + 600) - 300, yy = y + 30 + r() * 600; s += `<ellipse cx="${x}" cy="${yy}" rx="${24 + r() * 20}" ry="${8 + r() * 5}" fill="#000" opacity=".08"/>`; }
  return s;
}
function vignette(o = .55) { return `<rect x="0" y="0" width="${W}" height="${H}" fill="${rg([[0, '#000', 0], [.62, '#000', 0], [1, '#000', o]], .5, .5, .75)}"/>`; }
function lightPool(x, y, r, c = '#ffd27a', o = .35) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="${rg([[0, c, o], [1, c, 0]])}"/>`; }
function sun(x, y, r = 90, c = '#ffd58a') { return `${lightPool(x, y, r * 4, c, .4)}<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`; }
function moon(x, y, r = 60) { return `${lightPool(x, y, r * 4, '#cfe3ff', .25)}<circle cx="${x}" cy="${y}" r="${r}" fill="#f3efe0"/><circle cx="${x + r * .35}" cy="${y - r * .2}" r="${r * .9}" fill="#000" opacity="0"/>`; }
function bunting(x1, y1, x2, y2, sag = 60, n = 12, t = 0) {
  let s = `<path d="M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + sag} ${x2},${y2}" stroke="${OL}" stroke-width="4" fill="none"/>`;
  const cs = ['#c0462f', GOLD, '#3c6e71', '#efe3cc'];
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, x = (1 - u) * (1 - u) * x1 + 2 * u * (1 - u) * (x1 + x2) / 2 + u * u * x2, y = (1 - u) * (1 - u) * y1 + 2 * u * (1 - u) * ((y1 + y2) / 2 + sag) + u * u * y2;
    const sw = Math.sin(t * 3 + i) * 6;
    s += `<path d="M${x - 22},${y} L${x + 22},${y} L${x + sw},${y + 48}Z" fill="${cs[i % 4]}" stroke="${OL}" stroke-width="3"/>`;
  }
  return s;
}
function confetti(seed, n, t, y0 = -200, spread = 1) {
  const r = rng(seed); let s = ''; const cs = ['#c0462f', GOLD, '#3c6e71', '#efe3cc', '#e46f7a'];
  for (let i = 0; i < n; i++) {
    const x = r() * W, sp = 260 + r() * 320, ph = r() * 10, c = cs[i % 5];
    const y = ((y0 + (t + ph) * sp) % (H + 400)) - 100;
    const rot = (t * 200 + i * 40) % 360, wob = Math.sin(t * 3 + i) * 30;
    s += `<rect x="-10" y="-5" width="20" height="10" fill="${c}" transform="translate(${x + wob},${y}) rotate(${rot})"/>`;
  }
  return s;
}
function crowd(seed, n, y0, rows, sc, t, opt = {}) {
  const r = rng(seed); let s = '';
  for (let row = 0; row < rows; row++) {
    const yy = y0 + row * (opt.rowGap || 70), ss = sc * (1 + row * (opt.grow || .12));
    const count = Math.ceil(n / rows);
    for (let i = 0; i < count; i++) {
      const x = (i + .5 + (row % 2) * .5) / count * (W + 200) - 100 + (r() - .5) * 30;
      const c = P.folk[Math.floor(r() * P.folk.length)];
      const ph = r() * 6;
      const hats = [null, null, 'cap', 'beret', 'straw', 'bun', null];
      const o = { x, y: yy + (opt.jump ? -Math.abs(Math.sin(t * 7 + ph)) * opt.jump : 0), s: ss, c, hatK: hats[Math.floor(r() * hats.length)], blink: blinkAt(t, ph), lx: opt.lx ?? (Math.sin(ph) * .6), ly: opt.ly ?? 0, aL: 10, aR: 10 };
      if (o.hatK === 'cap') o.hatK = null;
      Object.assign(o, typeof opt.pose === 'function' ? opt.pose(t, ph, i, row) : (opt.pose || {}));
      s += char(o);
    }
  }
  return s;
}
function dog(x, y, s, t, run = 0) {
  const leg = Math.sin(t * 22) * 25 * run, wag = Math.sin(t * 18) * 20;
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="6" rx="80" ry="12" fill="#000" opacity=".25"/>
  <path d="M-50,-40 L${-60 + leg},0 M-30,-40 L${-24 - leg},0 M40,-40 L${48 + leg},0 M60,-40 L${66 - leg},0" stroke="${OL}" stroke-width="20" stroke-linecap="round"/>
  <path d="M-50,-40 L${-60 + leg},0 M-30,-40 L${-24 - leg},0 M40,-40 L${48 + leg},0 M60,-40 L${66 - leg},0" stroke="#b07a48" stroke-width="12" stroke-linecap="round"/>
  <g transform="rotate(${wag},-70,-60)"><path d="M-70,-60 Q-110,-80 -112,-118" stroke="${OL}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M-70,-60 Q-110,-80 -112,-118" stroke="#b07a48" stroke-width="10" fill="none" stroke-linecap="round"/></g>
  <ellipse cx="0" cy="-56" rx="80" ry="38" fill="#b07a48" stroke="${OL}" stroke-width="6"/>
  <circle cx="78" cy="-92" r="40" fill="#b07a48" stroke="${OL}" stroke-width="6"/>
  <path d="M60,-122 Q40,-150 50,-90 Z" fill="#7a4e2a" stroke="${OL}" stroke-width="5"/>
  <ellipse cx="114" cy="-86" rx="12" ry="9" fill="${OL}"/><circle cx="88" cy="-100" r="6" fill="${OL}"/>
  <path d="M96,-70 q10,18 20,0" fill="#d2566a" stroke="${OL}" stroke-width="3"/></g>`;
}
function windowFrame(x, y, w, h, inner, frame = '#5a3a2a') {
  const id = uid('c');
  DEFS.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`);
  return `<g clip-path="url(#${id})">${inner}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${frame}" stroke-width="34"/><rect x="${x - 17}" y="${y - 17}" width="${w + 34}" height="${h + 34}" fill="none" stroke="${OL}" stroke-width="5"/><path d="M${x + w / 2},${y} v${h}" stroke="${frame}" stroke-width="18"/><rect x="${x - 40}" y="${y + h + 10}" width="${w + 80}" height="34" fill="${frame}" stroke="${OL}" stroke-width="5"/>`;
}
function clip(x, y, w, h, inner) { const id = uid('c'); DEFS.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`); return `<g clip-path="url(#${id})">${inner}</g>`; }
function calendar(x, y, s, flipT, label = '') {
  // flipT: continuous number of flipped pages; fraction = current flip
  const f = flipT % 1, n = Math.floor(flipT);
  const pg = (yy, c) => `<rect x="-90" y="${yy}" width="180" height="200" rx="8" fill="${c}" stroke="${OL}" stroke-width="5"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">${pg(-10, '#e9dfcd')}
  <rect x="-90" y="-10" width="180" height="50" fill="#b03a2e" stroke="${OL}" stroke-width="5"/>
  <text x="0" y="135" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="96" fill="${OL}">${label || ((n % 31) + 1)}</text>
  <g transform="translate(0,-10) scale(1,${Math.cos(f * Math.PI).toFixed(3)})" opacity="${f > .5 ? .7 : 1}">${pg(0, '#f6efe2')}</g>
  <circle cx="-50" cy="-10" r="10" fill="${OL}"/><circle cx="50" cy="-10" r="10" fill="${OL}"/></g>`;
}
function signPost(x, y, s, lines) {
  return `<g transform="translate(${x},${y}) scale(${s})">
  <rect x="-16" y="-260" width="32" height="270" fill="#6b4630" stroke="${OL}" stroke-width="5"/>
  <rect x="-250" y="-430" width="500" height="200" rx="14" fill="#8a5a3a" stroke="${OL}" stroke-width="6"/>
  <rect x="-232" y="-414" width="464" height="168" rx="8" fill="#a8744c" stroke="#6b4630" stroke-width="4"/>
  ${lines.map((l, i) => `<text x="0" y="${-346 + i * 74}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="58" fill="#2a1a12">${l}</text>`).join('')}</g>`;
}
function stage(x, y, w, t, banner = 'ELEIÇÃO') {
  return `<g transform="translate(${x},${y})">
  <rect x="${-w / 2}" y="-40" width="${w}" height="140" fill="#6b4630" stroke="${OL}" stroke-width="6"/>
  <rect x="${-w / 2}" y="-60" width="${w}" height="30" fill="#8a5a3a" stroke="${OL}" stroke-width="6"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${-w / 2 + i * w / 6},-30 q${w / 12},40 ${w / 6},0" fill="#b03a2e" stroke="${OL}" stroke-width="4"/>`).join('')}
  <rect x="${-w / 2 + 20}" y="-640" width="22" height="600" fill="#4a3020" stroke="${OL}" stroke-width="5"/><rect x="${w / 2 - 42}" y="-640" width="22" height="600" fill="#4a3020" stroke="${OL}" stroke-width="5"/>
  <rect x="${-w / 2 + 60}" y="-650" width="${w - 120}" height="110" rx="10" fill="#efe3cc" stroke="${OL}" stroke-width="6"/>
  <text x="0" y="-572" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="70" fill="#b03a2e" letter-spacing="6">${banner}</text>
  ${bunting(-w / 2 + 30, -530, w / 2 - 30, -530, 70, 10, t)}</g>`;
}
function mic(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-6" y="-260" width="12" height="260" fill="#3a3a44" stroke="${OL}" stroke-width="4"/><ellipse cx="0" cy="0" rx="50" ry="10" fill="#3a3a44" stroke="${OL}" stroke-width="4"/><rect x="-16" y="-310" width="32" height="56" rx="16" fill="#555a66" stroke="${OL}" stroke-width="5"/></g>`;
}
function letters(seed, n, t, cx, cy, spread, life = 2) {
  // streams of golden letters flying outward from (cx,cy)
  const r = rng(seed), ch = 'ABCDEFGHIJLMNOPRSTUVÃÇÉÊ'; let s = '';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, sp = 300 + r() * 700, ph = r() * life, c = ch[Math.floor(r() * ch.length)];
    const k = ((t + ph) % life) / life, d = k * sp * spread;
    const curl = Math.sin(k * 6 + i) * 80 * k;
    const x = cx + Math.cos(a) * d + Math.cos(a + 1.57) * curl, y = cy + Math.sin(a) * d * .9 + Math.sin(a + 1.57) * curl;
    const fs = 30 + k * 70 + r() * 20;
    s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Poppins" font-weight="700" font-size="${fs.toFixed(0)}" fill="${GOLD}" opacity="${(Math.sin(k * Math.PI) * .95).toFixed(2)}" transform="rotate(${((k * 220 + i * 30) % 360).toFixed(0)},${x.toFixed(1)},${y.toFixed(1)})" text-anchor="middle">${c}</text>`;
  }
  return s;
}
function ribbon(seed, t, cx, cy, k) {
  // spiral golden ribbons
  let s = ''; const r = rng(seed);
  for (let j = 0; j < 7; j++) {
    const a0 = j / 7 * Math.PI * 2 + t * 1.6, len = 900 * k;
    let d = `M${cx},${cy}`;
    for (let u = 0; u <= 1; u += .05) { const a = a0 + u * 2.6, rr = u * len; d += ` L${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr * .95).toFixed(1)}`; }
    s += `<path d="${d}" stroke="${GOLD}" stroke-width="${10 + r() * 10}" fill="none" stroke-linecap="round" opacity=".75"/>`;
  }
  return s;
}

function book(x, y, s = 1, rot = 0, earth = false, col = '#b03a2e') {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-90" y="-20" width="180" height="40" rx="6" fill="#efe3cc" stroke="${OL}" stroke-width="5"/><rect x="-96" y="-34" width="192" height="26" rx="6" fill="${col}" stroke="${OL}" stroke-width="5"/>${earth ? `<circle cx="0" cy="-21" r="0"/>` : ''}</g>`;
}
function bookFront(x, y, s = 1, rot = 0, earth = true) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-110" y="-150" width="220" height="300" rx="10" fill="#2f6f8f" stroke="${OL}" stroke-width="6"/><rect x="-110" y="-150" width="30" height="300" fill="#1f4f6a" stroke="${OL}" stroke-width="6"/>${earth ? earthIcon(15, -20, .9) : ''}</g>`;
}
function earthIcon(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><circle r="70" fill="#4a90b8" stroke="${OL}" stroke-width="6"/><path d="M-50,-30 Q-30,-60 0,-40 Q10,-10 -20,0 Q-40,20 -30,40 Q-60,20 -50,-30Z M20,10 Q50,0 55,30 Q40,55 15,50 Q5,30 20,10Z M10,-62 Q40,-55 45,-35 Q25,-35 10,-62Z" fill="#6fae5a" stroke="${OL}" stroke-width="4"/></g>`;
}
function desk(x, y, w = 360, c = '#8a5a3a') {
  return `<g transform="translate(${x},${y})"><rect x="${-w / 2}" y="0" width="${w}" height="34" rx="6" fill="${c}" stroke="${OL}" stroke-width="5"/><rect x="${-w / 2 + 20}" y="34" width="22" height="150" fill="${mix(c, '#000000', .3)}" stroke="${OL}" stroke-width="4"/><rect x="${w / 2 - 42}" y="34" width="22" height="150" fill="${mix(c, '#000000', .3)}" stroke="${OL}" stroke-width="4"/></g>`;
}
function chalkboard(x, y, w, h, txt = '', fs = 70) {
  return `<g transform="translate(${x},${y})"><rect x="${-w / 2 - 20}" y="${-20}" width="${w + 40}" height="${h + 40}" rx="8" fill="#7a5a3a" stroke="${OL}" stroke-width="6"/><rect x="${-w / 2}" y="0" width="${w}" height="${h}" fill="#2f4a3e" stroke="${OL}" stroke-width="4"/>${txt.split('\n').map((l, i) => `<text x="0" y="${h / 2 + fs * .35 + (i - (txt.split('\n').length - 1) / 2) * fs * 1.2}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="${fs}" fill="#e9efe2" opacity=".9">${l}</text>`).join('')}</g>`;
}
function ufo(x, y, s = 1, t = 0, beam = 0) {
  const lights = [0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${-150 + i * 50}" cy="12" r="11" fill="${(Math.floor(t * 8) + i) % 2 ? GOLD : '#ff7bd1'}" stroke="${OL}" stroke-width="3"/>`).join('');
  return `<g transform="translate(${x},${y}) scale(${s})">${beam > 0 ? `<path d="M-90,30 L-300,${700} L300,${700} L90,30Z" fill="${lg([[0, '#fff3b0', .7 * beam], [1, '#fff3b0', 0]])}"/>` : ''}
  <path d="M-80,-20 Q-70,-110 0,-112 Q70,-110 80,-20Z" fill="#a8e0e8" fill-opacity=".85" stroke="${OL}" stroke-width="6"/>
  <ellipse cx="0" cy="0" rx="200" ry="50" fill="#9aa4b4" stroke="${OL}" stroke-width="7"/><ellipse cx="0" cy="-12" rx="190" ry="26" fill="#c4ccd8"/>${lights}
  <ellipse cx="0" cy="32" rx="90" ry="18" fill="#6a7384" stroke="${OL}" stroke-width="5"/></g>`;
}
const heart = (x, y, s = 1, c = '#e4566a', op = 1) => `<path transform="translate(${x},${y}) scale(${s})" opacity="${op}" d="M0,30 C-60,-10 -50,-60 -20,-60 C-5,-60 0,-45 0,-40 C0,-45 5,-60 20,-60 C50,-60 60,-10 0,30Z" fill="${c}" stroke="${OL}" stroke-width="5"/>`;
function testPaper(x, y, s = 1, rot = 0, k = 1) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-120" y="-160" width="240" height="320" fill="#f6efe2" stroke="${OL}" stroke-width="5"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M-90,${-110 + i * 45} h${120 + (i % 3) * 20}" stroke="#9aa4b4" stroke-width="7" stroke-linecap="round"/>`).join('')}<g transform="translate(40,20) scale(${k})" opacity="${k > 0 ? 1 : 0}"><ellipse cx="0" cy="0" rx="62" ry="86" fill="none" stroke="#d8342f" stroke-width="20"/></g></g>`;
}

function pill(x, y, s = 1, rot = 0, glow = false) {
  const b = `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-60" y="-26" width="120" height="52" rx="26" fill="#f4f2ee" stroke="${OL}" stroke-width="6"/><path d="M0,-26 h34 a26,26 0 0 1 0,52 h-34Z" fill="#e4566a"/><rect x="-60" y="-26" width="120" height="52" rx="26" fill="none" stroke="${OL}" stroke-width="6"/><path d="M-40,-12 h30" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/></g>`;
  return glow ? `<g filter="url(#glow)">${b}</g>` : b;
}
function tree(x, y, s = 1, mangoes = 5, picked = -1, t = 0) {
  let m = '';
  const pos = [[-90, -380], [70, -420], [10, -330], [120, -300], [-40, -460], [-130, -300]];
  for (let i = 0; i < mangoes; i++) if (i !== picked) m += `<ellipse cx="${pos[i][0]}" cy="${pos[i][1] + Math.sin(t * 2 + i) * 3}" rx="22" ry="30" fill="#f2a33a" stroke="${OL}" stroke-width="4"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-30,0 L-20,-260 Q0,-280 20,-260 L30,0Z" fill="#6b4630" stroke="${OL}" stroke-width="6"/><circle cx="-80" cy="-360" r="130" fill="#3f7a46" stroke="${OL}" stroke-width="6"/><circle cx="80" cy="-370" r="130" fill="#46854c" stroke="${OL}" stroke-width="6"/><circle cx="0" cy="-450" r="130" fill="#4f9256" stroke="${OL}" stroke-width="6"/>${m}</g>`;
}
function hoop(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-12" y="-500" width="24" height="500" fill="#7a7f8a" stroke="${OL}" stroke-width="5"/><rect x="-120" y="-640" width="240" height="160" fill="#f4f2ee" stroke="${OL}" stroke-width="6"/><rect x="-50" y="-600" width="100" height="70" fill="none" stroke="#c0462f" stroke-width="6"/><ellipse cx="0" cy="-500" rx="70" ry="14" fill="none" stroke="#e06a2a" stroke-width="8"/><path d="M-66,-496 L-40,-420 L40,-420 L66,-496 M-40,-496 L-20,-420 M40,-496 L20,-420 M0,-496 L0,-420" stroke="#efe9de" stroke-width="4" fill="none"/></g>`;
}
function ball(x, y, s = 1, rot = 0) { return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><circle r="50" fill="#e06a2a" stroke="${OL}" stroke-width="6"/><path d="M-50,0 H50 M0,-50 V50 M-35,-35 Q0,0 -35,35 M35,-35 Q0,0 35,35" stroke="${OL}" stroke-width="4" fill="none"/></g>`; }
function cake(x, y, s = 1, t = 0, lit = 1) {
  let c = '';
  for (let i = 0; i < 5; i++) { const cx = -120 + i * 60; c += `<rect x="${cx - 8}" y="-250" width="16" height="60" fill="${['#e4566a', GOLD, '#3c6e71'][i % 3]}" stroke="${OL}" stroke-width="3"/>`; if (lit) c += `<path d="M${cx},-292 q-12,22 0,36 q12,-14 0,-36Z" fill="#ffcf5a" stroke="#e08a2a" stroke-width="3" transform="scale(1,${(.9 + Math.sin(t * 20 + i) * .1).toFixed(2)})" transform-origin="${cx} -256"/>`; }
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="230" ry="30" fill="#efe9de" stroke="${OL}" stroke-width="5"/><rect x="-180" y="-190" width="360" height="180" rx="16" fill="#f0c8d4" stroke="${OL}" stroke-width="6"/><path d="M-180,-150 Q-150,-110 -120,-150 Q-90,-110 -60,-150 Q-30,-110 0,-150 Q30,-110 60,-150 Q90,-110 120,-150 Q150,-110 180,-150" stroke="#fff" stroke-width="12" fill="none"/>${c}</g>`;
}
function flask(x, y, s = 1, col = '#7cc6e8', t = 0) {
  let b = ''; for (let i = 0; i < 5; i++) { const u = (t * .9 + i / 5) % 1; b += `<circle cx="${Math.sin(i * 3 + t) * 20}" cy="${-40 - u * 140}" r="${8 + i % 3 * 4}" fill="#fff" opacity="${.7 * (1 - u)}"/>`; }
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-30,-220 L-30,-140 L-110,-10 Q-120,10 -96,10 L96,10 Q120,10 110,-10 L30,-140 L30,-220Z" fill="#dff0f4" fill-opacity=".5" stroke="${OL}" stroke-width="6"/><path d="M-70,-70 L70,-70 L110,-10 Q120,10 96,10 L-96,10 Q-120,10 -110,-10Z" fill="${col}"/>${b}<rect x="-40" y="-236" width="80" height="22" rx="6" fill="#9aa4b4" stroke="${OL}" stroke-width="5"/></g>`;
}
function zzz(x, y, t, n = 3) { let s = ''; for (let i = 0; i < n; i++) { const u = (t * .5 + i / n) % 1; s += `<text x="${x + u * 120 + Math.sin(u * 6) * 20}" y="${y - u * 260}" font-family="Poppins" font-weight="700" font-size="${50 + u * 50}" fill="#efe3cc" stroke="${OL}" stroke-width="3" opacity="${Math.sin(u * Math.PI)}">Z</text>`; } return s; }

function feather(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M0,90 Q-6,0 0,-110" stroke="#8a6a4a" stroke-width="6" fill="none"/><path d="M0,60 Q-50,20 -46,-40 Q-40,-90 0,-120 Q42,-86 44,-30 Q46,20 0,60Z" fill="#fbf4e6" stroke="${OL}" stroke-width="5"/><path d="M0,40 L-30,10 M0,10 L-34,-20 M0,-20 L-30,-50 M0,30 L30,0 M0,0 L32,-30 M0,-30 L26,-60" stroke="#d9cdb8" stroke-width="4"/></g>`;
}
function chicken(x, y, s = 1, t = 0, flip = 1) {
  const b = Math.abs(Math.sin(t * 10)) * 8, leg = Math.sin(t * 10) * 14;
  return `<g transform="translate(${x},${y}) scale(${s * flip},${s})"><path d="M-14,-40 L${-18 + leg},0 M14,-40 L${18 - leg},0" stroke="#e09a2a" stroke-width="8" stroke-linecap="round"/><g transform="translate(0,${-b})"><ellipse cx="0" cy="-90" rx="70" ry="56" fill="#fbf4e6" stroke="${OL}" stroke-width="6"/><path d="M-66,-100 Q-110,-140 -92,-70Z" fill="#fbf4e6" stroke="${OL}" stroke-width="5"/><circle cx="50" cy="-150" r="34" fill="#fbf4e6" stroke="${OL}" stroke-width="6"/><path d="M40,-182 q8,-18 16,0 q8,-18 16,0 Z" fill="#d8342f" stroke="${OL}" stroke-width="4"/><path d="M82,-152 L104,-144 L82,-136Z" fill="#e09a2a" stroke="${OL}" stroke-width="4"/><path d="M78,-130 q6,14 -4,18" fill="#d8342f" stroke="${OL}" stroke-width="3"/><circle cx="60" cy="-156" r="6" fill="${OL}"/></g></g>`;
}
function dohyo(x, y, w, t = 0) {
  return `<g transform="translate(${x},${y})"><path d="M${-w / 2 - 60},120 L${-w / 2},0 L${w / 2},0 L${w / 2 + 60},120Z" fill="#b5835a" stroke="${OL}" stroke-width="6"/><rect x="${-w / 2}" y="-40" width="${w}" height="44" fill="#d9b48a" stroke="${OL}" stroke-width="6"/><ellipse cx="0" cy="-34" rx="${w * .42}" ry="26" fill="none" stroke="#efe0b8" stroke-width="14"/><ellipse cx="0" cy="-34" rx="${w * .42}" ry="26" fill="none" stroke="#a88a5a" stroke-width="4"/></g>`;
}
function stadium(t) {
  let w = `<rect width="${W}" height="${H}" fill="${lg([[0, '#3a1f2a'], [1, '#5a2f2a']])}"/>`;
  for (let i = 0; i < 9; i++) w += `<path d="M${i * 135 - 30},0 L${i * 135 + 30},0 L${540 + (i - 4) * 40},800Z" fill="#fff3c4" opacity=".05"/>`;
  w += crowd(51, 40, 760, 4, .45, t, { rowGap: 110, grow: .1, ly: 1, pose: { m: 'smile' } });
  return w;
}
function laughMarks(x, y, t, n = 4, txt = 'HA') {
  let s = ''; for (let i = 0; i < n; i++) { const u = (t * .8 + i / n) % 1; s += `<text x="${x + Math.cos(i * 2.1) * (80 + u * 140)}" y="${y - u * 220 + Math.sin(i * 2.1) * 40}" font-family="Poppins" font-weight="700" font-size="${50 + u * 30}" fill="${GOLD}" stroke="${OL}" stroke-width="4" text-anchor="middle" opacity="${Math.sin(u * Math.PI)}">${txt}</text>`; } return s;
}
function truck(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-260" y="-260" width="360" height="220" rx="10" fill="#c0462f" stroke="${OL}" stroke-width="6"/><path d="M100,-200 L200,-200 L250,-120 L250,-40 L100,-40Z" fill="#e1b98a" stroke="${OL}" stroke-width="6"/><path d="M120,-185 L190,-185 L225,-125 L120,-125Z" fill="#9cc7d6" stroke="${OL}" stroke-width="5"/><circle cx="-170" cy="-30" r="44" fill="#2a2a32" stroke="${OL}" stroke-width="6"/><circle cx="170" cy="-30" r="44" fill="#2a2a32" stroke="${OL}" stroke-width="6"/><circle cx="-170" cy="-30" r="14" fill="#9aa4b4"/><circle cx="170" cy="-30" r="14" fill="#9aa4b4"/></g>`;
}
function trophy(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-70,-200 L70,-200 Q70,-90 0,-70 Q-70,-90 -70,-200Z" fill="${GOLD}" stroke="${OL}" stroke-width="6"/><path d="M-70,-180 Q-120,-180 -110,-130 Q-100,-100 -60,-110 M70,-180 Q120,-180 110,-130 Q100,-100 60,-110" stroke="${OL}" stroke-width="12" fill="none"/><path d="M-70,-180 Q-120,-180 -110,-130 Q-100,-100 -60,-110 M70,-180 Q120,-180 110,-130 Q100,-100 60,-110" stroke="${GOLD}" stroke-width="6" fill="none"/><rect x="-16" y="-72" width="32" height="40" fill="${GOLD}" stroke="${OL}" stroke-width="5"/><rect x="-60" y="-34" width="120" height="34" rx="6" fill="#6b4630" stroke="${OL}" stroke-width="5"/></g>`;
}
function stopwatch(x, y, s, frac) {
  const a = frac * 360;
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-20" y="-150" width="40" height="30" fill="#9aa4b4" stroke="${OL}" stroke-width="5"/><circle r="120" fill="#efe3cc" stroke="${OL}" stroke-width="8"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0,-100 v16" stroke="${OL}" stroke-width="6" transform="rotate(${i * 30})"/>`).join('')}<path d="M0,0 V-90" stroke="#c0462f" stroke-width="8" stroke-linecap="round" transform="rotate(${a})"/><circle r="10" fill="${OL}"/></g>`;
}

function ladder(x, y0, y1, w = 160, sp = 70, c = '#b5835a', off = 0) {
  let s = `<path d="M${x - w / 2},${y0} L${x - w / 2},${y1} M${x + w / 2},${y0} L${x + w / 2},${y1}" stroke="${OL}" stroke-width="22"/><path d="M${x - w / 2},${y0} L${x - w / 2},${y1} M${x + w / 2},${y0} L${x + w / 2},${y1}" stroke="${c}" stroke-width="12"/>`;
  const a = Math.min(y0, y1), b = Math.max(y0, y1);
  for (let y = a + (((off % sp) + sp) % sp); y <= b; y += sp) s += `<rect x="${x - w / 2}" y="${y - 7}" width="${w}" height="14" rx="4" fill="${mix(c, '#ffffff', .1)}" stroke="${OL}" stroke-width="4"/>`;
  return s;
}
function moonSurf(y, t = 0) {
  let s = `<path d="M-400,${y} Q200,${y - 60} 540,${y - 30} Q900,${y - 10} 1500,${y - 70} L1500,${H + 400} L-400,${H + 400}Z" fill="#c9c6c0" stroke="${OL}" stroke-width="6"/>`;
  const r = rng(9); for (let i = 0; i < 9; i++) { const cx = r() * W, cy = y + 60 + r() * 400, rr = 30 + r() * 60; s += `<ellipse cx="${cx}" cy="${cy}" rx="${rr}" ry="${rr * .35}" fill="#a9a59e" stroke="${OL}" stroke-width="3"/>`; }
  return s;
}
function space(t, seed = 3) { return `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="${lg([[0, '#0b0e24'], [1, '#1d1a40']])}"/>` + stars(seed, 180, 1, H); }
function moonBall(x, y, r) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6e2d8" stroke="${OL}" stroke-width="6"/><circle cx="${x - r * .3}" cy="${y - r * .2}" r="${r * .18}" fill="#c9c6c0"/><circle cx="${x + r * .35}" cy="${y + r * .25}" r="${r * .12}" fill="#c9c6c0"/><circle cx="${x + r * .1}" cy="${y - r * .45}" r="${r * .08}" fill="#c9c6c0"/>`; }
function rocket(x, y, s = 1, t = 0, flame = 0, rot = 0) {
  const fl = flame > 0 ? `<path d="M-40,120 Q0,${200 + flame * 160 + Math.sin(t * 40) * 20} 40,120Z" fill="#ffcf5a" stroke="#e06a2a" stroke-width="6"/>` : '';
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">${fl}<path d="M-60,120 L-60,-120 Q0,-260 60,-120 L60,120Z" fill="#efe9de" stroke="${OL}" stroke-width="7"/><path d="M-60,40 L-120,140 L-60,120Z M60,40 L120,140 L60,120Z" fill="#c0462f" stroke="${OL}" stroke-width="6"/><circle cy="-60" r="32" fill="#9cc7d6" stroke="${OL}" stroke-width="6"/><path d="M-60,-150 Q0,-170 60,-150" stroke="#c0462f" stroke-width="14" fill="none"/></g>`;
}
function smoke(x, y, t, n = 10, spread = 300) { const r = rng(5); let s = ''; for (let i = 0; i < n; i++) { const u = (t * .7 + r()) % 1; s += `<circle cx="${x + (r() - .5) * spread * u * 2}" cy="${y + u * 200}" r="${40 + u * 90}" fill="#efe9de" stroke="${OL}" stroke-width="3" opacity="${.9 * (1 - u)}"/>`; } return s; }

function coin(x, y, s = 1, spin = 0) {
  const sx = Math.max(.15, Math.abs(Math.cos(spin)));
  return `<g transform="translate(${x},${y}) scale(${s * sx},${s})"><circle r="34" fill="${GOLD}" stroke="${OL}" stroke-width="5"/><circle r="22" fill="none" stroke="#c9902a" stroke-width="4"/><text y="12" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="32" fill="#a8741e">$</text></g>`;
}
function note100(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-110" y="-55" width="220" height="110" rx="8" fill="#9fd39a" stroke="${OL}" stroke-width="5"/><rect x="-96" y="-42" width="192" height="84" rx="6" fill="none" stroke="#4f8a4a" stroke-width="3"/><circle r="30" fill="#bfe6b8" stroke="#4f8a4a" stroke-width="3"/><text x="-60" y="-12" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="30" fill="#2f5a2a">100</text><text x="62" y="36" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="30" fill="#2f5a2a">100</text></g>`;
}
// coins flying along a quadratic arc from (x0,y0) to (x1,y1)
function coinStream(t, t0, n, x0, y0, x1, y1, gap = .12, dur = .7, s = .8) {
  let o = '';
  for (let i = 0; i < n; i++) { const u = seg(t, t0 + i * gap, t0 + i * gap + dur); if (u <= 0 || u >= 1) continue; const e = ease(u); const x = lerp(x0, x1, e), y = lerp(y0, y1, e) - Math.sin(u * Math.PI) * 220; o += coin(x, y, s, t * 12 + i); }
  return o;
}
function bicycle(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke="${OL}" stroke-width="8"><circle cx="-110" cy="0" r="70"/><circle cx="110" cy="0" r="70"/><path d="M-110,0 L-30,-90 L60,-90 L110,0 M-30,-90 L0,0 L60,-90 M0,0 L-110,0" stroke="#c0462f" stroke-width="12"/><path d="M-50,-110 h50 M60,-90 L70,-130 h30" stroke-width="10"/></g>`;
}
function houseBig(x, y, s = 1, gold = false) {
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-220" y="-300" width="440" height="300" fill="${gold ? '#f4e2b0' : '#e8cba3'}" stroke="${OL}" stroke-width="7"/><path d="M-260,-300 L0,-480 L260,-300Z" fill="${gold ? GOLD : '#8c3b2e'}" stroke="${OL}" stroke-width="7"/><rect x="-40" y="-150" width="80" height="150" fill="#6b4630" stroke="${OL}" stroke-width="6"/><rect x="-170" y="-240" width="90" height="80" fill="#ffcf6b" stroke="${OL}" stroke-width="5"/><rect x="80" y="-240" width="90" height="80" fill="#ffcf6b" stroke="${OL}" stroke-width="5"/></g>`;
}
function stamp(x, y, s, txt, rot = -12, col = '#c0462f') { return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-170" y="-60" width="340" height="120" rx="14" fill="none" stroke="${col}" stroke-width="12"/><text y="26" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="76" fill="${col}" letter-spacing="4">${txt}</text></g>`; }

function scooter(x, y, s = 1, t = 0, spin = 0) {
  const sp = (a) => `<g transform="rotate(${a})"><path d="M-30,0 H30 M0,-30 V30" stroke="#9aa4b4" stroke-width="5"/></g>`;
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-130" y="-46" width="230" height="24" rx="10" fill="#3c6e71" stroke="${OL}" stroke-width="6"/><path d="M90,-34 L120,-300" stroke="${OL}" stroke-width="20" stroke-linecap="round"/><path d="M90,-34 L120,-300" stroke="#9aa4b4" stroke-width="12" stroke-linecap="round"/><path d="M80,-300 H170" stroke="${OL}" stroke-width="18" stroke-linecap="round"/><path d="M80,-300 H170" stroke="#2a2d3e" stroke-width="10" stroke-linecap="round"/><g transform="translate(-110,-10)"><circle r="40" fill="#2a2a32" stroke="${OL}" stroke-width="6"/>${sp(spin)}</g><g transform="translate(100,-10)"><circle r="40" fill="#2a2a32" stroke="${OL}" stroke-width="6"/>${sp(spin)}</g></g>`;
}
function rocketCar(x, y, s = 1, t = 0, col = '#c0462f', flame = 1, num = '') {
  const fl = flame > 0 ? `<path d="M-250,-70 Q${-360 - flame * 120 + Math.sin(t * 40) * 20},-55 -250,-40Z" fill="#ffcf5a" stroke="#e06a2a" stroke-width="5"/>` : '';
  return `<g transform="translate(${x},${y}) scale(${s})">${fl}<path d="M-240,-20 L-250,-110 L-170,-110 L-120,-150 L60,-150 L140,-90 L250,-70 L250,-20Z" fill="${col}" stroke="${OL}" stroke-width="7"/><rect x="-270" y="-120" width="60" height="70" rx="10" fill="#7a7f8a" stroke="${OL}" stroke-width="6"/><path d="M-90,-140 L40,-140 L100,-95 L-90,-95Z" fill="#9cc7d6" stroke="${OL}" stroke-width="5"/>${num ? `<circle cx="-20" cy="-55" r="30" fill="#efe9de" stroke="${OL}" stroke-width="4"/><text x="-20" y="-42" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="36" fill="#2a1a12">${num}</text>` : ''}<circle cx="-150" cy="-15" r="44" fill="#2a2a32" stroke="${OL}" stroke-width="6"/><circle cx="160" cy="-15" r="44" fill="#2a2a32" stroke="${OL}" stroke-width="6"/><circle cx="-150" cy="-15" r="14" fill="#9aa4b4"/><circle cx="160" cy="-15" r="14" fill="#9aa4b4"/></g>`;
}
function heli(x, y, s = 1, t = 0, col = '#3c6e71') {
  const r = Math.sin(t * 50) * 220;
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M${-r},-150 L${r},-150" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><rect x="-8" y="-150" width="16" height="40" fill="${OL}"/><path d="M-130,-110 Q-150,10 -40,20 L80,20 Q130,0 130,-60 Q120,-110 40,-110Z" fill="${col}" stroke="${OL}" stroke-width="7"/><path d="M110,-70 L320,-90 L320,-60 L120,-40Z" fill="${col}" stroke="${OL}" stroke-width="6"/><circle cx="320" cy="-75" r="${Math.abs(Math.sin(t * 40)) * 40 + 6}" fill="none" stroke="${OL}" stroke-width="5"/><path d="M-100,-90 Q-110,-10 -40,0 L-20,-90Z" fill="#9cc7d6" stroke="${OL}" stroke-width="5"/><path d="M-120,50 L120,50 M-80,20 L-90,50 M60,20 L70,50" stroke="${OL}" stroke-width="8" stroke-linecap="round"/></g>`;
}
function dunes(y, c1 = '#e8b46a', c2 = '#d19a50', seed = 3, amp = 120) {
  return hills(y, c2, seed, amp) + hills(y + 120, c1, seed + 7, amp * .7);
}
function bigNum(x, y, n, s = 1) { return `<g transform="translate(${x},${y}) scale(${s})"><circle r="110" fill="${GOLD}" stroke="${OL}" stroke-width="9"/><text y="52" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="150" fill="#2a1a12">${n}</text></g>`; }

// ---------- sock characters ----------
function sock(o) {
  const { x = 0, y = 0, s = 1, c = '#3c6e71', st = '#efe3cc', cuff = null, m = 'smile', mo = 1, ey = 'normal', br = 'none', lx = 0, ly = 0, blink = 0, rot = 0, stretch = 1, sq = 0, flip = 1, hole = false, blush = 0, tear = 0, big = false, shadow = true, glow = false, wave = 0 } = o;
  const sx = s * flip * (1 + sq * .5) / Math.sqrt(stretch), sy = s * (1 - sq) * stretch;
  const body = `M-58,-300 L58,-300 L58,-120 Q60,-62 116,-62 Q176,-60 176,-24 Q176,12 122,12 L-6,12 Q-62,12 -62,-44 Z`;
  const id = uid('sk');
  DEFS.push(`<clipPath id="${id}"><path d="${body}"/></clipPath>`);
  let g = '';
  if (shadow) g += `<ellipse cx="50" cy="14" rx="140" ry="14" fill="#000" opacity=".25"/>`;
  g += `<path d="${body}" fill="${c}" stroke="${OL}" stroke-width="7"/>`;
  g += `<g clip-path="url(#${id})">${[0, 1, 2].map(i => `<rect x="-80" y="${-250 + i * 70}" width="280" height="22" fill="${st}" opacity=".9"/>`).join('')}<path d="M-62,-300 L-30,-300 L-30,12 L-62,12Z" fill="#fff" opacity=".1"/><path d="M110,-62 Q176,-60 176,-24 Q176,12 122,12 L80,12 Q140,0 140,-30 Q140,-55 110,-62Z" fill="#000" opacity=".15"/></g>`;
  g += `<rect x="-64" y="-318" width="128" height="40" rx="8" fill="${cuff || mix(c, '#ffffff', .25)}" stroke="${OL}" stroke-width="6"/>${[-40, -20, 0, 20, 40].map(xx => `<path d="M${xx},-314 v32" stroke="${OL}" stroke-width="2" opacity=".35"/>`).join('')}`;
  if (hole) g += `<ellipse cx="140" cy="-22" rx="18" ry="12" fill="#f3d9c4" stroke="${OL}" stroke-width="4"/>`;
  // face, reuse humanoid face pieces shifted up
  g += `<g transform="translate(0,-55)">${eyes(ey, blink, lx, ly, big)}${brows(br)}${mouth(m, mo)}${blush ? `<ellipse cx="-42" cy="-122" rx="12" ry="7" fill="#e46f7a" opacity="${.55 * blush}"/><ellipse cx="42" cy="-122" rx="12" ry="7" fill="#e46f7a" opacity="${.55 * blush}"/>` : ''}${tear ? [-1, 1].map(k => `<path d="M${k * 30},${-134 + tear * 40} q-8,14 0,18 q8,-4 0,-18Z" fill="#7cc6e8" stroke="${OL}" stroke-width="2" opacity="${clamp(1.4 - tear)}"/>`).join('') : ''}</g>`;
  if (wave) g += `<path d="M58,-230 q40,-30 ${50},-${70 + Math.sin(wave) * 20}" stroke="${OL}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M58,-230 q40,-30 ${50},-${70 + Math.sin(wave) * 20}" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  if (glow) g = `<g filter="url(#glow)">${g}</g>`;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sx},${sy})">${g}</g>`;
}
function washer(x, y, s = 1, t = 0, inner = '', spin = 0, light = '#6fe07a') {
  const id = uid('wd');
  DEFS.push(`<clipPath id="${id}"><circle cx="0" cy="40" r="250"/></clipPath>`);
  let holes = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + spin; holes += `<circle cx="${Math.cos(a) * 215}" cy="${40 + Math.sin(a) * 215}" r="9" fill="#5a6070" opacity=".6"/>`; }
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-380" y="-420" width="760" height="860" rx="40" fill="#e9eef2" stroke="${OL}" stroke-width="9"/><rect x="-380" y="-420" width="760" height="140" rx="40" fill="#d5dde4" stroke="${OL}" stroke-width="9"/><circle cx="240" cy="-350" r="40" fill="#c4ccd8" stroke="${OL}" stroke-width="6"/><path d="M240,-350 L240,-382" stroke="${OL}" stroke-width="7" transform="rotate(${spin * 20},240,-350)"/><rect x="-320" y="-372" width="220" height="44" rx="8" fill="#2a2d3e"/><circle cx="-60" cy="-350" r="14" fill="${light}"/><circle cx="0" cy="40" r="300" fill="#c4ccd8" stroke="${OL}" stroke-width="9"/><circle cx="0" cy="40" r="250" fill="#3a4a5a" stroke="${OL}" stroke-width="7"/><g clip-path="url(#${id})">${holes}${inner}<path d="M-180,-120 Q-80,-200 40,-190" stroke="#fff" stroke-width="22" fill="none" opacity=".35" stroke-linecap="round"/></g><circle cx="0" cy="40" r="250" fill="#9fd3e8" opacity=".15"/><circle cx="0" cy="40" r="268" fill="none" stroke="#2a2d3e" stroke-width="30"/></g>`;
}
function foam(cx, cy, t, n = 30, R = 240, seed = 3) { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const a = r() * 6.28 + t * (r() - .5) * 2, rr = r() * R, sz = 20 + r() * 40 + Math.sin(t * 3 + i) * 6; s += `<circle cx="${cx + Math.cos(a) * rr}" cy="${cy + Math.sin(a) * rr}" r="${sz}" fill="#fff" stroke="#cfe4ee" stroke-width="3" opacity=".92"/>`; } return s; }
function laundryRoom(t, night = 0) {
  let w = `<rect width="${W}" height="${H}" fill="${lg([[0, mix('#9fc3d1', '#1a2238', night)], [1, mix('#cfe0e6', '#2a3450', night)]])}"/>`;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) w += `<rect x="${i * 120}" y="${j * 120 + 60}" width="120" height="120" fill="none" stroke="#000" stroke-width="2" opacity=".06"/>`;
  w += `<rect x="0" y="1560" width="${W}" height="400" fill="${mix('#b5a48a', '#3a3428', night)}"/><rect x="0" y="1550" width="${W}" height="20" fill="${OL}" opacity=".3"/>`;
  return w;
}
