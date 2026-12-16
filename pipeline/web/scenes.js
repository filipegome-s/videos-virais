const W0 = (a, b) => sky(a, b);
const cam = (inner, s = 1, x = 0, y = 0, r = 0) => `<g transform="translate(${W / 2 + x},${H / 2 + y}) rotate(${r}) scale(${s}) translate(${-W / 2},${-H / 2})">${inner}</g>`;
const layer = (inner, px = 0, py = 0) => `<g transform="translate(${px},${py})">${inner}</g>`;
const shake = (t, amp) => [Math.sin(t * 61) * amp, Math.cos(t * 47) * amp];
const HERO = { c: '#e9894a', scarf: true, hatK: 'straw' };
const who = (b, o) => char(Object.assign({}, b, o));
const DS = ['#f0b878', '#f6dcb0'], NT = ['#0e1230', '#2e3560'];
const groundD = (y, c1 = '#e8b46a', c2 = '#c98a46') => `<rect x="-400" y="${y}" width="${W + 800}" height="${H}" fill="${lg([[0, c1], [1, c2]])}"/>`;
const desert = (y = 1300, k = 0) => sky(mix(DS[0], NT[0], k), mix(DS[1], NT[1], k)) + dunes(y, mix('#e8b46a', '#5a6a8a', k), mix('#d19a50', '#4a5a7a', k), 3, 140);
const rays = (t, cx, cy, op = .15) => { let w = ''; for (let j = 0; j < 16; j++) { const a = j / 16 * Math.PI * 2 + t * .3; w += `<path d="M${cx},${cy} L${cx + Math.cos(a) * 2200},${cy + Math.sin(a) * 2200} L${cx + Math.cos(a + .1) * 2200},${cy + Math.sin(a + .1) * 2200}Z" fill="#fff" opacity="${op}"/>`; } return w; };
const laughP = (tt, ph) => ({ m: 'laugh', ey: 'happy', sq: Math.abs(Math.sin(tt * 9 + ph)) * .07, rot: Math.sin(tt * 9 + ph) * 5 });
const shiver = (t, ph = 0) => ({ m: 'tight', br: 'sad', rot: Math.sin(t * 40 + ph) * 3, blush: 0 });
const BLACK = ['#26262e', '#18181e'], WHITE = ['#f4efe6', '#ddd5c6'];
// a desert house: flat roof, door, two windows; frost/icicles/glow options
function dhouse(x, y, s, col, o = {}) {
  const { night = 0, frost = 0, glow = 0, sand = 0, paint = 1 } = o;
  const [wc, rc] = col;
  let g = `<g transform="translate(${x},${y}) scale(${s})">`;
  if (glow) g += `<circle cx="0" cy="-170" r="${420 + Math.sin(Date.now() * 0) * 0}" fill="${rg([[0, '#ffb060', .55 * glow], [1, '#ffb060', 0]])}"/>`;
  g += `<rect x="-230" y="-320" width="460" height="320" fill="${o.mixTo ? mix(o.mixTo, wc, paint) : wc}" stroke="${OL}" stroke-width="7"/>`;
  g += `<rect x="-250" y="-350" width="500" height="40" fill="${o.mixTo ? mix(o.mixTo, rc, paint) : rc}" stroke="${OL}" stroke-width="7"/>`;
  g += `<path d="M-40,0 v-150 q40,-40 80,0 v150Z" fill="#6b4630" stroke="${OL}" stroke-width="6"/>`;
  for (const wx of [-160, 100]) g += `<rect x="${wx}" y="-250" width="80" height="80" fill="${mix('#2d3b52', '#ffcf6b', glow ? 1 : night * .3)}" stroke="${OL}" stroke-width="5"/>`;
  if (frost) { g += `<rect x="-230" y="-320" width="460" height="320" fill="#d8f0ff" opacity="${.55 * frost}"/>`; for (let i = 0; i < 9; i++) g += `<path d="M${-240 + i * 60},-312 l12,${30 + (i % 3) * 25 * frost} l12,${-30 - (i % 3) * 25 * frost}Z" fill="#e8f8ff" stroke="${OL}" stroke-width="3" opacity="${frost}"/>`; }
  if (glow) for (let i = 0; i < 3; i++) g += `<path d="M${-120 + i * 120},-370 q-18,-30 0,-60 q18,-30 0,-60" stroke="#ffb060" stroke-width="10" fill="none" opacity="${.6 * glow}" stroke-linecap="round"/>`;
  if (sand) g += `<path d="M-300,40 Q-200,${-sand * 260} 0,${-sand * 230} Q200,${-sand * 260} 300,40Z" fill="#e8b46a" stroke="${OL}" stroke-width="6"/>`;
  return g + '</g>';
}
function roller(x, y, s = 1, rot = 0) { return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-8" y="0" width="16" height="200" fill="#6b4630" stroke="${OL}" stroke-width="4"/><path d="M0,0 V-30 H60 V-60" stroke="${OL}" stroke-width="8" fill="none"/><rect x="20" y="-110" width="80" height="50" rx="20" fill="#1a1a20" stroke="${OL}" stroke-width="5"/></g>`; }
function can(x, y, s = 1, open = true) { return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-60" y="-140" width="120" height="140" rx="10" fill="#9aa4b4" stroke="${OL}" stroke-width="6"/><rect x="-60" y="-110" width="120" height="70" fill="#1a1a20"/><text y="-62" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="30" fill="#fff">PRETA</text><ellipse cx="0" cy="-140" rx="60" ry="14" fill="${open ? '#1a1a20' : '#c4ccd8'}" stroke="${OL}" stroke-width="5"/></g>`; }
function thermo(x, y, s, v) { const h = clamp((v + 10) / 60) * 380; return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-40" y="-460" width="80" height="460" rx="40" fill="#efe9de" stroke="${OL}" stroke-width="7"/><circle cy="20" r="70" fill="${v > 20 ? '#d8342f' : '#4a90b8'}" stroke="${OL}" stroke-width="7"/><rect x="-18" y="${-h}" width="36" height="${h + 20}" fill="${v > 20 ? '#d8342f' : '#4a90b8'}"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M40,${-60 - i * 70} h30" stroke="${OL}" stroke-width="5"/>`).join('')}</g><text x="${x + 130 * s}" y="${y - 150 * s}" font-family="Poppins" font-weight="700" font-size="${110 * s}" fill="${v > 20 ? '#c0462f' : '#2f6f8f'}" stroke="${OL}" stroke-width="${3 * s}">${Math.round(v)}°</text>`; }
function camel(x, y, s, t, flip = 1) { const lg2 = Math.sin(t * 6) * 15; return `<g transform="translate(${x},${y}) scale(${s * flip},${s})"><path d="M-110,-150 L${-120 + lg2},0 M-70,-150 L${-60 - lg2},0 M70,-150 L${60 + lg2},0 M110,-150 L${120 - lg2},0" stroke="${OL}" stroke-width="22" stroke-linecap="round"/><path d="M-110,-150 L${-120 + lg2},0 M-70,-150 L${-60 - lg2},0 M70,-150 L${60 + lg2},0 M110,-150 L${120 - lg2},0" stroke="#c9905a" stroke-width="14" stroke-linecap="round"/><path d="M-150,-140 Q-160,-230 -90,-230 Q-60,-320 -10,-240 Q40,-320 90,-240 Q150,-230 150,-140Z" fill="#c9905a" stroke="${OL}" stroke-width="7"/><path d="M140,-180 Q200,-220 200,-320 Q200,-360 250,-360 Q290,-350 280,-320 L240,-310 Q230,-220 160,-150Z" fill="#c9905a" stroke="${OL}" stroke-width="7"/><circle cx="255" cy="-340" r="7" fill="${OL}"/></g>`; }
const frostOverlay = (k) => k > 0 ? `<rect width="${W}" height="${H}" fill="${rg([[0, '#d8f0ff', 0], [.6, '#d8f0ff', 0], [1, '#d8f0ff', .6 * k]], .5, .5, .75)}"/>` : '';
const coinsUp = (t, n, x0, y0, x1, y1) => coinStream(t, 0, n, x0, y0, x1, y1, .18, .7, .8);

const SHOTS = [
  // S0 hook: painted your house black in the middle of the desert
  { ph: 0, f: (t, d) => {
    const k = ease(seg(t, 0, d)), p = ease(seg(t, .2, 2.3));
    let w = desert(1350) + sun(820, 460, 110, '#ffe0a0');
    w += groundD(1500);
    w += dhouse(540, 1560, 1.25, BLACK, { mixTo: '#f4efe6', paint: p });
    const rx = lerp(320, 760, (Math.sin(t * 3) * .5 + .5)), ry = lerp(1250, 1500, p);
    w += who(HERO, { x: 860, y: 1760, s: 1.3, m: 'smile', ey: 'happy', lx: -1, aL: 130, blink: blinkAt(t), flip: -1 });
    w += roller(rx, ry - 100, 1.2, -20);
    w += can(980, 1800, .8);
    return cam(w + vignette(.45), lerp(1.12, 1.0, k), 0, lerp(-60, 0, k));
  } },
  // S1 sun of fifty degrees
  { ph: 1, f: (t, d) => {
    const v = lerp(28, 50, eout(seg(t, .1, 1.3)));
    let w = sky('#f6904a', '#f6dcb0') + rays(t, 540, 650, .18) + sun(540, 650, 220 + Math.sin(t * 5) * 8, '#fff0a0');
    for (let i = 0; i < 6; i++) w += `<path d="M${120 + i * 170},1500 q20,-30 0,-60 q-20,-30 0,-60" stroke="#fff" stroke-width="7" fill="none" opacity=".4"/>`;
    w += groundD(1450);
    w += thermo(300, 1650, 1.1, v);
    return cam(w + vignette(.45), lerp(1.0, 1.06, seg(t, 0, d)));
  } },
  // S2 sand up to the window
  { ph: 2, f: (t, d) => {
    const sd = ease(seg(t, .1, 1.3));
    let w = desert(1300) + groundD(1500);
    for (let i = 0; i < 14; i++) { const u = (t * 1.4 + i / 14) % 1; w += `<circle cx="${-50 + u * 1200}" cy="${1300 + Math.sin(i * 7) * 120 - u * 40}" r="${4 + (i % 3) * 3}" fill="#f6dcb0" opacity="${.8 * (1 - u)}"/>`; }
    w += dhouse(540, 1620, 1.35, BLACK, { sand: lerp(.15, .62, sd) });
    return cam(w + vignette(.45), lerp(1.0, 1.05, seg(t, 0, d)));
  } },
  // S3 the nearest house ten kilometers away
  { ph: 3, f: (t, d) => {
    const k = ease(seg(t, 0, d));
    let w = desert(1150) + sun(860, 420, 90, '#ffe0a0') + groundD(1300);
    w += dhouse(260, 1640, .9, BLACK);
    for (let i = 0; i < 3; i++) w += dhouse(860 + i * 60, 1220 + i * 8, .14, WHITE);
    w += `<path d="M380,1560 Q700,1400 860,1240" stroke="#b5835a" stroke-width="8" stroke-dasharray="20 16" fill="none"/>`;
    w += `<g transform="translate(640,1500)"><rect x="-10" y="0" width="20" height="180" fill="#6b4630" stroke="${OL}" stroke-width="4"/><rect x="-130" y="-80" width="260" height="100" rx="10" fill="#efe3cc" stroke="${OL}" stroke-width="6"/><text y="-10" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="64" fill="#2a1a12">10 km</text></g>`;
    return cam(w + vignette(.45), lerp(1.08, 1.0, k), lerp(-60, 0, k));
  } },
  // S4 neighbors with white houses rode by on camels and laughed: "Black? It'll turn into an oven!"
  { ph: 4, f: (t, d) => {
    const bt = 14.84 - 11.52, mv = seg(t, 0, d);
    let w = desert(1300) + groundD(1450);
    w += dhouse(840, 1560, .8, BLACK);
    for (let i = 0; i < 2; i++) { const x = lerp(-200 + i * 330, 200 + i * 330, mv); w += camel(x, 1800, .85, t + i, 1); w += who({ c: P.folk[i + 1], hatK: i ? 'bun' : 'straw' }, Object.assign({ x: x + 10, y: 1560, s: .9, shadow: false, lx: 1 }, t > 1.6 ? laughP(t, i) : { m: 'smirk', br: 'smug' })); }
    if (t > bt) w += bubble({ x: 440, y: 760, w: 880, h: 280, tx: 300, ty: 1240, s: pop(t, bt, .3), text: 'PRETA?\nVAI VIRAR FORNO!', fs: 88 });
    return cam(w + vignette(.45), 1.0);
  } },
  // S5 but you didn't stop
  { ph: 5, f: (t, d) => {
    const k = ease(seg(t, 0, d));
    let w = W0('#f0b878', '#e08a4a') + lightPool(540, 900, 600, '#fff0c8', .3);
    w += who(HERO, { x: 480, y: 1750, s: 2.8, m: 'tight', br: 'angry', ly: -1, aR: 150, blink: blinkAt(t), sq: breathe(t) });
    w += roller(680, 1050, 1.6, 10);
    return cam(w + vignette(.55), lerp(1.0, 1.1, k), 0, lerp(0, 80, k));
  } },
  // S6 one can of paint... then another... then another
  { ph: 6, f: (t, d) => {
    const ts = [18.96, 20.56, 21.76].map(x => x - 18.96), n = ts.filter(m => t > m).length;
    let w = desert(1300) + groundD(1500);
    w += dhouse(540, 1500, 1.2, BLACK, { mixTo: '#f4efe6', paint: [0, .35, .7, 1][n] });
    for (let i = 0; i < 3; i++) if (n > i) w += can(260 + i * 280, 1840, .9 * pop(t, ts[i], .3), true);
    w += roller(320 + Math.sin(t * 6) * 220, 1150 + Math.cos(t * 6) * 60, 1.2, -15);
    return cam(w + vignette(.45), 1.0);
  } },
  // S7 347 cans of black paint
  { ph: 7, f: (t, d) => {
    const v = ease(seg(t, .1, 3.0));
    let w = W0('#f0b878', '#e08a4a') + rays(t, 540, 900, .12);
    let n = Math.floor(v * 21), i = 0;
    for (let row = 0; row < 6 && i < n; row++) for (let c = 0; c < 6 - row && i < n; c++, i++) w += can(540 + (c - (5 - row) / 2) * 150, 1820 - row * 150, .95, false);
    w += `<rect x="190" y="420" width="700" height="230" rx="24" fill="${GOLD}" stroke="${OL}" stroke-width="8"/><text x="540" y="585" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="150" fill="#2a1a12">${Math.round(v * 347)}</text>`;
    return cam(w + vignette(.45), lerp(1.06, 1.0, seg(t, 0, d)));
  } },
  // S8 then the night came
  { ph: 8, f: (t, d) => {
    const nk = ease(seg(t, 0, d * .9));
    let w = desert(1300, nk) + stars(9, 140, nk, 1200) + sun(540, lerp(900, 1500, nk), 130, '#ffb060') + moon(800, lerp(1400, 400, nk), 60);
    w += groundD(1450, mix('#e8b46a', '#4a5a7a', nk), mix('#c98a46', '#2e3a5a', nk));
    w += dhouse(300, 1600, .8, BLACK, { night: nk });
    for (let i = 0; i < 3; i++) w += dhouse(700 + i * 160, 1520, .3, WHITE, { night: nk });
    return cam(w + vignette(.5), 1.0);
  } },
  // S9 in the desert, night is freezing
  { ph: 9, f: (t, d) => {
    const v = lerp(20, -5, eout(seg(t, .4, 2.2)));
    let w = sky(NT[0], NT[1]) + stars(11, 160, 1, 1400) + moon(820, 360, 70);
    w += groundD(1450, '#5a6a8a', '#2e3a5a');
    w += thermo(300, 1650, 1.1, v);
    w += frostOverlay(seg(t, 1.5, d));
    return cam(w + vignette(.55), lerp(1.0, 1.05, seg(t, 0, d)));
  } },
  // S10 the wind blew... the sand froze... the white houses became fridges
  { ph: 10, f: (t, d) => {
    const fr = seg(t, 33.72 - 32, 34.9 - 32), ic = seg(t, 35.36 - 32, 36.6 - 32);
    let w = sky(NT[0], NT[1]) + stars(13, 120, 1, 1200) + moon(820, 320, 60);
    w += groundD(1450, mix('#5a6a8a', '#cfe4ee', fr), mix('#2e3a5a', '#9ab8c8', fr));
    for (let i = 0; i < 30; i++) { const y = (i * 61) % 1500, x = ((t * 1400 + i * 173) % (W + 600)) - 300; w += `<path d="M${x},${y} h-${120 + (i % 4) * 30}" stroke="#cfe4ee" stroke-width="${4 + (i % 3) * 3}" stroke-linecap="round" opacity=".5"/>`; }
    for (let i = 0; i < 3; i++) w += dhouse(200 + i * 340, 1560 + (i % 2) * 40, .6, WHITE, { night: 1, frost: ic });
    for (let i = 0; i < 3; i++) if (ic > 0) w += who({ c: P.folk[i] }, Object.assign({ x: 200 + i * 340, y: 1820, s: .8 }, shiver(t, i)));
    w += frostOverlay(fr);
    return cam(w + vignette(.55), 1.02);
  } },
  // S11 only yours stayed warm: the black walls stored the whole day's sun
  { ph: 11, f: (t, d) => {
    const k = ease(seg(t, 0, d)), sw = seg(t, 40.16 - 38.08, 41.5 - 38.08);
    let w = sky(NT[0], NT[1]) + stars(15, 120, 1, 1200) + moon(840, 300, 60);
    w += groundD(1450, '#cfe4ee', '#9ab8c8') + frostOverlay(.8);
    w += dhouse(540, 1620, 1.3, BLACK, { night: 1, glow: 1 });
    if (sw > 0) for (let i = 0; i < 4; i++) { const u = clamp(sw * 1.4 - i * .12); w += `<g transform="translate(${260 + i * 180},${1300 - u * 200})" opacity="${u}">${sun(0, 0, 40, '#ffd58a')}</g>`; }
    w += who(HERO, { x: 860, y: 1820, s: 1.3, m: 'smile', ey: 'happy', blush: 1, flip: -1, lx: -1, aL: 60, blink: blinkAt(t) });
    return cam(w + vignette(.5), lerp(1.0, 1.06, k));
  } },
  // S12 a neighbor knocked; then a family; then the whole village
  { ph: 12, f: (t, d) => {
    const ts = [44.32, 45.52, 47.2].map(x => x - 43.84);
    let w = sky(NT[0], NT[1]) + stars(17, 120, 1, 1200) + groundD(1450, '#cfe4ee', '#9ab8c8');
    w += dhouse(780, 1560, 1.0, BLACK, { night: 1, glow: 1 });
    if (t > ts[0]) w += who({ c: P.folk[2], hatK: 'straw' }, Object.assign({ x: 560, y: 1640, s: 1.0, lx: 1 }, shiver(t, 0), { aR: t < ts[0] + .4 ? 120 : 30 }));
    if (t > ts[1]) [0, 1, 2].forEach(i => { w += who({ c: P.folk[3 + i] }, Object.assign({ x: 380 - i * 110, y: 1700 + i * 10, s: .85 - i * .15, lx: 1 }, shiver(t, i + 1))); });
    if (t > ts[2]) w += crowd(19, 14, 1880, 2, .7, t, { rowGap: 70, lx: 1, pose: (tt, ph) => shiver(tt, ph) });
    return cam(w + frostOverlay(.6) + vignette(.5), lerp(1.0, 1.05, seg(t, 0, d)));
  } },
  // S13 so disputed... it's now the desert's only hotel
  { ph: 13, f: (t, d) => {
    const ht = pop(t, 56.52 - 50.68, .4), k = ease(seg(t, 0, d));
    let w = sky(NT[0], NT[1]) + stars(21, 120, 1, 1200) + groundD(1450, '#cfe4ee', '#9ab8c8');
    w += dhouse(540, 1580, 1.25, BLACK, { night: 1, glow: 1 });
    if (ht > 0) w += `<g transform="translate(540,1050) scale(${ht})" filter="url(#glow)"><rect x="-240" y="-70" width="480" height="140" rx="18" fill="#2a1a2a" stroke="${GOLD}" stroke-width="8"/><text y="38" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="100" fill="${GOLD}" letter-spacing="10">HOTEL</text></g>`;
    w += crowd(23, 16, 1820, 2, .75, t, { rowGap: 80, ly: -1, pose: (tt, ph) => ({ m: 'o', big: true, br: 'up' }) });
    return cam(w + vignette(.5), lerp(1.06, 1.0, k));
  } },
  // S14 the neighbors who laughed pay a nightly rate to sleep warm
  { ph: 14, f: (t, d) => {
    const k = ease(seg(t, 0, d));
    let w = W0('#5a3a2a', '#3a2418') + lightPool(540, 900, 700, '#ffb060', .45);
    w += `<rect x="0" y="1450" width="${W}" height="500" fill="#7a4e32"/>`;
    w += `<rect x="560" y="1250" width="460" height="230" fill="#8a5a3a" stroke="${OL}" stroke-width="6"/>`;
    w += who(HERO, { x: 800, y: 1280, s: 1.3, m: 'smile', ey: 'happy', tie: 'bow', flip: -1, lx: -1, aL: 70 });
    for (let i = 0; i < 2; i++) w += who({ c: P.folk[i + 1], hatK: i ? 'bun' : 'straw' }, { x: 340 - i * 200, y: 1720, s: 1.2 - i * .1, m: 'smile', br: 'sad', blush: 1, lx: 1, aR: i === 0 ? 80 : 20 });
    w += coinStream(t, .4, 8, 420, 1470, 720, 1270, .3, .6, .8);
    return cam(w + vignette(.55), lerp(1.0, 1.05, k));
  } },
  // S15 loop: it all started with one can of black paint
  { ph: 15, f: (t, d) => {
    const k = ease(seg(t, 0, d));
    let w = sky(NT[0], NT[1]) + stars(25, 160, 1, 1300) + moon(820, 340, 60);
    w += groundD(1500, '#5a6a8a', '#2e3a5a');
    w += lightPool(540, 1450, 520, '#ffd27a', .4);
    w += can(540, 1640, 2.0, true);
    w += roller(760, 1500, 1.1, 30);
    return cam(w + vignette(.6), lerp(1.0, 1.15, k), 0, lerp(0, 120, k));
  } },
];
