// window.TIMING = { dur, ph: [start seconds for phrase 0..29] }
function renderFrame(f) {
  const T = window.TIMING, t = f / FPS;
  const starts = SHOTS.map(s => T.ph[s.ph]);
  starts[0] = 0;
  let i = 0; while (i + 1 < SHOTS.length && t >= starts[i + 1]) i++;
  const g = { ph: n => T.ph[n] };
  const end = i + 1 < SHOTS.length ? starts[i + 1] : T.dur;
  DEFS = []; UID = 0;
  let body = SHOTS[i].f(t - starts[i], end - starts[i], g);
  // short crossfade into the next shot (6 frames) except into the quick word punches
  const XF = 0.2;
  if (i + 1 < SHOTS.length && t > end - XF && !SHOTS[i + 1].cut) {
    const nend = i + 2 < SHOTS.length ? starts[i + 2] : T.dur;
    const a = (t - (end - XF)) / XF;
    body += `<g opacity="${a.toFixed(3)}">${SHOTS[i + 1].f(t - starts[i + 1], nend - starts[i + 1], g)}</g>`;
  }
  // final fade to black over last 0.6 s
  const fo = clamp((t - (T.dur - .3)) / .3);
  if (fo > 0) body += `<rect width="${W}" height="${H}" fill="#000" opacity="${fo.toFixed(3)}"/>`;
  document.getElementById('root').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${FIXED_DEFS}${DEFS.join('')}</defs>${body}</svg>`;
  return i;
}
