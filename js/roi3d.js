/* Toán ISA — Rối Số, drawn in 3D after the user's own turnaround sheet (2026-12-23, version 1.2): a plush ball of wound
 * yarn with two curly loops, a loose strand, short arms and legs, big teal eyes, coral cheeks, a grin with smooth white
 * teeth (no fangs), cream measuring tapes criss-crossed round it and glossy numbers tucked INTO the yarn (none outside).
 * Stop 1's ball is white-grey, every other stop has its own colour (user, 2026-12-23).
 *
 * The body is a real ball: yarn, tapes, ticks, numbers and face are placed on it and projected for the angle th (0 = front,
 * towards +: it looks to the right), so all eight views of the sheet, and everything between, come out of one drawing.
 *
 *   Roi.draw(th, { yarn, hp, face, t, calm })   → the inside of the picture; face: ok, wink, laugh, hit, calm
 *   Roi.make({ yarn, hp, calm, rest, still })   → <svg>; svg.roi: { hp(n), calm(), spin(turns, ms) }
 *     it reads what happens from the classes of its parent: hit / dizzy, taunt, calm
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2, R = 56, INK = '#54424C', f = v => (Math.abs(v) < 0.005 ? '0' : v.toFixed(1));
  const NUM = { 1: '#F9B233', 2: '#4E93E0', 3: '#2FB59B', 4: '#35B3A6', 5: '#D95AA8', 7: '#2FB59B', '?': '#9A78DC', 6: '#F0806A' };
  const mix = (a, b, k) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const unit = v => { const l = Math.hypot(v[0], v[1], v[2]); return v.map(x => x / l); };
  // x right, y down, z towards the child
  const turn = (p, c, s) => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];

  // the part of a circle on the ball (axis n already turned, height h along it) that faces the child, as one arc
  function arc(n, h) {
    const rr = Math.sqrt(Math.max(0, 1 - h * h)) * R; if (rr < 2) return '';
    const l = Math.hypot(n[0], n[1]); let u, v;
    if (l < 1e-3) { u = [1, 0, 0]; v = [0, 1, 0]; } else { u = [n[1] / l, -n[0] / l, 0]; v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; }
    const C = [n[0] * h * R, n[1] * h * R, n[2] * h * R], at = a => { const co = Math.cos(a), si = Math.sin(a); return [C[0] + rr * (co * u[0] + si * v[0]), C[1] + rr * (co * u[1] + si * v[1])]; };
    let a0 = 0, a1 = TAU - 0.001; const vz = v[2] * rr;
    if (Math.abs(vz) < 1e-3) { if (C[2] < 0) return ''; } else {
      const k = -C[2] / vz;
      if (vz > 0) { if (k >= 1) return ''; if (k > -1) { a0 = Math.asin(k); a1 = Math.PI - a0; } } else { if (k <= -1) return ''; if (k < 1) { a0 = Math.PI - Math.asin(k); a1 = TAU + Math.asin(k); } }
    }
    const p = at(a0), q = at((a0 + a1) / 2), e = at(a1), rot = Math.atan2(u[1], u[0]) * 180 / Math.PI, minor = Math.max(0.05, Math.hypot(v[0], v[1]) * rr);
    const sw = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0, A = z => `A${f(rr)} ${f(minor)} ${f(rot)} 0 ${sw} ${f(z[0])} ${f(z[1])}`;
    return `M${f(p[0])} ${f(p[1])}${A(q)}${A(e)}`;
  }

  // the outline of the ball: the strands lying on its edge make it gently bumpy (user, 2026-12-23), never a perfect circle
  const EDGE = (() => { const N = 46, at = (i, r) => { const a = (i + 0.22 * Math.sin(i * 2.4)) * TAU / N; return f(Math.cos(a) * r) + ' ' + f(Math.sin(a) * r); }; let d = 'M' + at(0, R - 0.5); for (let i = 0; i < N; i++) d += `Q${at(i + 0.5, R + 1.7 + 0.4 * Math.sin(i * 1.7))} ${at(i + 1, R - 0.5)}`; return d + 'Z'; })();

  /* ---- what is wound round the ball ---- */
  // yarn: bands of strands, each round its own axis, laid over one another
  const BANDS = [[[0.25, 1, 0.1], -0.98, 0.98, 17], [[0.8, 0.55, 0.3], -0.32, 0.32, 6], [[-0.7, 0.6, 0.45], -0.62, 0, 6], [[0.35, 0.3, 0.9], 0.45, 0.93, 6], [[0.55, -0.5, -0.8], 0.3, 0.92, 7], [[-0.9, 0.35, -0.2], 0.42, 0.95, 6]]
    .map(([n, a, b, k]) => ({ n: unit(n), hs: Array.from({ length: k }, (_, i) => a + (b - a) * i / (k - 1)) }));
  // the tapes are the tangles left: one comes off with every right answer. Axis, height
  const TAPES = [[[0.76, 0.65, 0], 0], [[0.7, -0.71, 0.06], 0.02], [[0.17, 0.98, 0.08], -0.36], [[-0.14, 0.98, 0.1], 0.62], [[0.93, 0.1, -0.36], 0.8], [[-0.93, 0.16, -0.32], 0.8]].map(([n, h]) => {
    n = unit(n); const u = unit(Math.abs(n[1]) > 0.9 ? [1, -n[0] / n[1], 0] : [n[1], -n[0], 0]), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    const at = (a, k) => { const q = Math.sqrt(1 - k * k) * R; return [0, 1, 2].map(i => n[i] * k * R + q * (Math.cos(a) * u[i] + Math.sin(a) * v[i])); };
    const ticks = Array.from({ length: 72 }, (_, i) => { const a = i * TAU / 72; return [at(a, h - 0.092), at(a, h - (i % 3 ? 0.03 : -0.02))]; });
    const nums = Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) * TAU / 12; return { t: i % 9 + 1, p: at(a, h + 0.035), e: unit([0, 1, 2].map(j => -Math.sin(a) * u[j] + Math.cos(a) * v[j])) }; });
    return { n, h, ticks, nums };
  });
  // the numbers in the yarn: longitude, latitude (degrees), tilt
  const spot = (t, lon, lat, tilt) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180, k = tilt * Math.PI / 180, e = [Math.cos(a), 0, -Math.sin(a)], d = [Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)]; return { t, p: [R * Math.sin(a) * Math.cos(b), -R * Math.sin(b), R * Math.cos(a) * Math.cos(b)], e: e.map((x, i) => x * Math.cos(k) + d[i] * Math.sin(k)), d: e.map((x, i) => -x * Math.sin(k) + (i === 1 ? Math.max(0.9, d[1]) : d[i]) * Math.cos(k)) }; };
  const TUCKED = [[1, -37, 41, -14], ['?', 0, 47, 6], [3, 37, 41, 14], [2, -58, -22, -10], [5, 57, -22, 10], [2, 98, 14, -6], [4, 122, -12, 8], [1, 92, 50, -8], [7, 168, 50, 8], [4, -154, 48, 12], ['?', 178, 21, -6], [1, 145, 2, -12], [5, -143, 0, 10], [3, -178, -20, 4], [4, -118, -14, -8], [1, -96, 14, 10], [7, -94, 50, 8]].map(a => spot(...a));
  // once fixed they stand in order
  const SORTED = [1, 2, 3, 4, 5, 6, 7].map((n, i) => spot(n, -63 + i * 21, 38 - Math.abs(i - 3) * 2, (i - 3) * 4)).concat(TUCKED.filter(n => Math.abs(Math.atan2(n.p[0], n.p[2])) > 1.7));

  /* ---- the face, written flat for the front view (0,0 = middle of the ball) and wrapped round it ---- */
  const oval = (x, y, a, b) => { const k = 0.5523, n = v => +v.toFixed(2); return `M${n(x - a)} ${n(y)}C${n(x - a)} ${n(y - b * k)} ${n(x - a * k)} ${n(y - b)} ${n(x)} ${n(y - b)}C${n(x + a * k)} ${n(y - b)} ${n(x + a)} ${n(y - b * k)} ${n(x + a)} ${n(y)}C${n(x + a)} ${n(y + b * k)} ${n(x + a * k)} ${n(y + b)} ${n(x)} ${n(y + b)}C${n(x - a * k)} ${n(y + b)} ${n(x - a)} ${n(y + b * k)} ${n(x - a)} ${n(y)}Z`; };
  // (drawn a little smaller and lower than written, to leave the numbers room)
  const wrapper = (c, s) => d => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (m, X, Y) => {
    let x = +X * 0.86, y = +Y * 0.86 + 5; const r = Math.hypot(x, y), lim = R * 0.985; if (r > lim) { x *= lim / r; y *= lim / r; }
    const z = Math.sqrt(R * R - x * x - y * y); let a = x * c + z * s; if (-x * s + z * c < 0) a = (s < 0 ? -1 : 1) * Math.sqrt(R * R - y * y);   // gone over the edge
    return f(a) + ' ' + f(y);
  });
  const seen = (x, y, c, s, lim) => -x * s + Math.sqrt(Math.max(0, R * R - x * x - y * y)) * c > (lim == null ? 3 : lim);

  let uid = 0;
  function draw(th, o) {
    const c = Math.cos(th), s = Math.sin(th), id = o.id || 'rs' + (++uid), t = o.t || 0, Y = o.yarn || '#E4E7EC';
    // each strand: a dark gap, a shaded underside, the yarn, its twist and a thin light along the middle
    const pale = Y === '#E4E7EC', dark = pale ? '#4B4A66' : '#6A2458', seam = mix(Y, dark, pale ? 0.62 : 0.56), shade = mix(Y, dark, pale ? 0.27 : 0.24), alt = mix(Y, dark, 0.08), lite = mix(Y, '#FFFFFF', pale ? 0.95 : 0.68), limbC = mix(Y, '#FFFFFF', 0.08);
    // the face lags behind the body on the way to the side, so an eye and the grin can still be read there (as in the sheet)
    const ta = Math.atan2(s, c), ab = Math.abs(ta) * 180 / Math.PI, fa = Math.sign(ta) * (ab < 90 ? ab * 0.76 : ab < 135 ? 68.4 + (ab - 90) * 1.42 : 132.3 + (ab - 135) * 1.06) * Math.PI / 180, fc = Math.cos(fa), fs = Math.sin(fa);
    const W = wrapper(fc, fs), face = o.calm ? 'calm' : o.face || 'ok';
    const path = (d, a) => `<path d="${W(d)}" ${a}/>`, ln = (d, w, col) => path(d, `fill="none" stroke="${col || INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);

    /* limbs, loops and the loose strand, in 3D, behind or in front of the ball */
    const back = [], front = [], put = (z, svg) => (z < 0 ? back : front).push([z, svg]);
    const pt = p => { const q = turn(p, c, s); return [q[0], q[1], q[2]]; };
    const tube = (d, w) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 4}"/><path d="${d}" stroke="${limbC}" stroke-width="${w}"/><path d="${d}" stroke="${lite}" stroke-width="${f(w * 0.3)}" transform="translate(${f(-w * 0.18)} ${f(-w * 0.18)})"/>`;
    const G = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    const limb = (z, d, end, marks) => put(z, `<g stroke-linecap="round" stroke-linejoin="round"><g fill="${INK}" stroke="${INK}"><path d="${d}" fill="none" stroke-width="16"/>${end(2.2)}</g><g fill="${limbC}" stroke="${limbC}"><path d="${d}" fill="none" stroke-width="11.5"/>${end(0)}</g><path d="${marks}" fill="none" stroke="${seam}" stroke-width="1.4" opacity=".7"/></g>`);
    const arm = (side, up) => {
      const fw = Math.max(0, Math.min(1, (-side * s - 0.72) / 0.22)), k0 = up ? 1 - fw * fw * (3 - 2 * fw) : 0, lo = 5 * fw, m = (p, q) => q + (p - q) * k0;
      const sw = Math.sin(t * 5.2 + side) * (2.5 + 2.5 * k0), a = pt([side * 47, m(2, 12 + lo), 2]), b = pt([side * 63, m(-4, 24 + lo), 9]), h = pt([side * (69 + k0 * sw), m(-27, 42 + lo * 0.6 + sw * (1 - k0)), 10]);
      const ang = m(8 * side + sw * 2, 180 - 10 * side), k = Math.max(0.55, Math.abs(c));
      limb((a[2] + b[2]) / 2 + 0.01 * side, `M${f(a[0])} ${f(a[1])}Q${f(b[0])} ${f(b[1])} ${f(h[0])} ${f(h[1])}`, w => `<g transform="translate(${f(h[0])} ${f(h[1])}) rotate(${f(ang)}) scale(${f(k * side)} 1)"><circle r="${7 + w}" stroke="none"/><path d="M-4 -5L-7 -12M0 -6L0 -15M4 -5L7 -12.5M6 1L12 -3" fill="none" stroke-width="${5.4 + w * 2}"/></g>`,
        `M${f((a[0] + b[0]) / 2 - 3)} ${f((a[1] + b[1]) / 2 - 3)}q3 2 4 6M${f(b[0] - 4)} ${f((b[1] + h[1]) / 2)}q4 2 8 0`);
    };
    arm(-1, false); arm(1, true);
    [-1, 1].forEach(side => {
      const lift = Math.max(0, Math.sin(t * 4.4 + (side > 0 ? Math.PI : 0))) * 4, a = pt([side * 19, 46, 0]), b = pt([side * 20, 73 - lift, 2]), toe = pt([side * 22, 77 - lift, 11]);
      limb(b[2] - 20, `M${f(a[0])} 46L${f(b[0])} ${f(b[1])}`, w => `<ellipse cx="${f(toe[0])}" cy="${f(toe[1])}" rx="${f(11.5 + 2 * Math.abs(s) + w)}" ry="${7 + w}" stroke="none"/>`, `M${f(b[0] - 5)} ${f(b[1] - 9)}q5 3 10 0`);
    });
    // the two curls are flat loops of cord, each turned its own way, so one is always open to view
    [[-9, -0.55, 1], [10, 0.55, -1]].forEach(([x, tw, dir]) => {
      const q = pt([x, -51, 0]), k = Math.cos(th + tw), sway = Math.sin(t * 3 + x) * 1.6, X = v => f(q[0] + v * -dir * (Math.abs(k) < 0.3 ? 0.3 * (k < 0 ? -1 : 1) : k) + sway);
      const d = `M${f(q[0])} -48C${X(-3)} -60 ${X(-2)} -74 ${X(7)} -82C${X(18)} -90 ${X(28)} -80 ${X(23)} -72C${X(18)} -65 ${X(9)} -70 ${X(14)} -76`;
      put(q[2] - 60, G + tube(d, 4.6) + '</g>');
    });
    { const a = pt([44, 32, 8]), b = pt([58, 42, 4]), e = pt([50, 58, 0]), g = pt([64, 66, 0]), w = Math.sin(t * 3.4) * 2; put(a[2] - 6, G + tube(`M${f(a[0])} ${f(a[1])}C${f(b[0])} ${f(b[1])} ${f(e[0] - 4)} ${f(e[1])} ${f(e[0] + w)} ${f(e[1] + 4)}S${f(g[0])} ${f(g[1] + 6)} ${f(g[0] + w)} ${f(g[1] - 4)}`, 3) + '</g>'); }

    /* the ball */
    let ball = `<circle r="${R + 4}" fill="${seam}"/>`;
    BANDS.forEach((b, i) => {
      const n = turn(b.n, c, s), d = b.hs.map(h => arc(n, h)).join(''); if (!d) return;
      ball += `<g fill="none"><path d="${d}" stroke="${dark}" stroke-opacity="${i ? 0.2 : 0}" stroke-width="13"/></g><g fill="none"><path d="${d}" stroke="${seam}" stroke-width="8.4"/><path d="${d}" stroke="${shade}" stroke-width="6.2"/><g transform="translate(-.3 -.7)"><path d="${d}" stroke="${i % 2 ? alt : Y}" stroke-width="4.7"/><path d="${d}" stroke="${seam}" stroke-width="4.4" stroke-dasharray=".7 4.6" stroke-opacity=".34"/><path d="${d}" stroke="${lite}" stroke-width="1.5" transform="translate(-.3 -.6)"/></g></g>`;
    });
    // numbers pressed into the yarn: a strand or two passes over each of them
    (o.calm ? SORTED : TUCKED).forEach((m, i) => {
      const p = turn(m.p, c, s); if (p[2] < 9) return;
      const e = turn(m.e, c, s), d = turn(m.d, c, s), dn = i % 2 ? 'M-15 10Q0 5 15 12' : 'M-15 12Q0 6 15 9', T = `font-size="${o.calm ? 23 : 31}" y="${o.calm ? 8 : 10.8}"`;
      ball += `<g transform="matrix(${e[0].toFixed(3)} ${e[1].toFixed(3)} ${d[0].toFixed(3)} ${d[1].toFixed(3)} ${f(p[0])} ${f(p[1])})" font-family="Fredoka, Nunito, sans-serif" font-weight="700" text-anchor="middle" stroke-linejoin="round" stroke-linecap="round"><text ${T} fill="${INK}" stroke="${INK}" stroke-width="4.5" stroke-opacity=".55" fill-opacity=".55">${m.t}</text><text ${T} fill="${NUM[m.t]}" stroke="${mix(NUM[m.t], '#3A2A50', 0.35)}" stroke-width="1.4">${m.t}</text><text ${T} fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".8" transform="translate(-.8 -.9) scale(.96)">${m.t}</text>`
        + (o.calm ? '' : [dn].concat(i < 5 ? [] : i % 3 === 1 ? ['M-15 -8Q-4 -13 15 -10'] : i % 3 === 2 ? ['M-13 1Q-9 -6 -10 -15'] : []).map(k => `<g fill="none" stroke-linecap="butt"><path d="${k}" stroke="${dark}" stroke-opacity=".3" stroke-width="6.4" transform="translate(.5 1.5)"/><path d="${k}" stroke="${seam}" stroke-width="6"/><path d="${k}" stroke="${shade}" stroke-width="4.4"/><path d="${k}" stroke="${Y}" stroke-width="3.3" transform="translate(-.2 -.6)"/><path d="${k}" stroke="${lite}" stroke-width="1.4" transform="translate(-.4 -1.2)"/></g>`).join('')) + '</g>';
    });
    if (!o.calm) TAPES.slice(0, o.hp == null ? 4 : o.hp).forEach(b => {
      const n = turn(b.n, c, s), d = arc(n, b.h); if (!d) return;
      let k = ''; b.ticks.forEach(([p, q]) => { const a = turn(p, c, s); if (a[2] < 4) return; const e = turn(q, c, s); k += `M${f(a[0])} ${f(a[1])}L${f(e[0])} ${f(e[1])}`; });
      ball += `<g fill="none"><path d="${d}" stroke="${dark}" stroke-opacity=".2" stroke-width="19" transform="translate(.8 2.6)"/><path d="${d}" stroke="${dark}" stroke-opacity=".34" stroke-width="15.4" transform="translate(.4 1.8)"/><path d="${d}" stroke="#9B7350" stroke-width="13"/><path d="${d}" stroke="#F7EBD4" stroke-width="10.6"/><path d="${k}" stroke="#7A5538" stroke-width="1"/></g>`;
      b.nums.forEach(m => { const p = turn(m.p, c, s); if (p[2] < 16) return; let e = turn(m.e, c, s); if (e[0] < 0) e = e.map(x => -x); const l = Math.hypot(e[0], e[1]) || 1; ball += `<text transform="matrix(${e[0].toFixed(2)} ${e[1].toFixed(2)} ${(-e[1] / l).toFixed(2)} ${(e[0] / l).toFixed(2)} ${f(p[0])} ${f(p[1])})" y="2" font-family="Nunito, sans-serif" font-weight="800" font-size="5.6" text-anchor="middle" fill="#7A5538">${m.t}</text>`; });
    });
    ball += `<circle r="${R + 4}" fill="url(#${id}g)"/>`;

    /* the face */
    let F = '';
    if (fc > -0.6) {
      const cheek = x => (seen(x, 13, fc, fs) ? path(oval(x, 13, 9.5, 6.5), 'fill="#F89378" opacity=".8"') + ln(`M${x - 4} 15L${x - 2} 11M${x + 1} 15L${x + 3} 11`, 1.3, '#D8664E') : '');
      const eye = (x, look) => { if (!seen(x, -7, fc, fs)) return ''; const lx = x + look, ly = -5; return path(oval(x, -7, 14.5, 16.5), `fill="#fff" stroke="${INK}" stroke-width="2.6"`) + path(oval(lx, ly + 1, 10, 11), 'fill="#2F8FA3"') + path(oval(lx, ly + 3.5, 7.5, 7.5), 'fill="#57C4CE"') + path(oval(lx, ly + 0.5, 6, 6.8), 'fill="#22303F"') + path(oval(lx - 3.4, ly - 4, 3.5, 3.8), 'fill="#fff"') + path(oval(lx + 3.6, ly + 5, 1.7, 1.8), 'fill="#fff"'); };
      const brow = d => !seen(/^M-/.test(d) ? -22 : 22, -24, fc, fs) ? '' : path(d, 'fill="#4B3440" stroke="#4B3440" stroke-width="1.4" stroke-linejoin="round"');
      const shut = x => !seen(x, -8, fc, fs) ? '' : ln(`M${x - 11} -4Q${x} -18 ${x + 11} -4`, 4.2);
      // an open mouth: dark inside, tongue, one smooth white row of teeth along the top, all inside its own outline
      const mouth = (d, teeth, ty) => { if (!seen(0, 26, fc, fs, -9)) return ''; const D = W(d); return `<clipPath id="${id}m"><path d="${D}"/></clipPath><path d="${D}" fill="#6A2338"/><g clip-path="url(#${id}m)">${path(oval(3, ty, 16, 9), 'fill="#F07C8A"')}${path(teeth, `fill="#fff" stroke="${INK}" stroke-width="1"`)}</g><path d="${D}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`; };
      const look = 2.5 * Math.sin(t * 1.3), GRIN = 'M-25 17Q2 28 28 13Q29 42 4 43Q-20 42 -25 17Z', LAUGH = 'M-26 14Q0 20 26 14Q26 43 0 44Q-26 43 -26 14Z';
      F += cheek(-40) + cheek(40);
      if (face === 'ok') F += eye(-20, 1.5 + look) + eye(20, -1.5 + look) + brow('M-41 -27Q-24 -32 -7 -18Q-6 -14 -10 -14Q-24 -24 -39 -21Q-44 -23 -41 -27Z') + brow('M41 -27Q24 -32 7 -18Q6 -14 10 -14Q24 -24 39 -21Q44 -23 41 -27Z') + mouth(GRIN, 'M-28 14Q2 26 31 10L30 18Q3 34 -25 24Z', 44);
      else if (face === 'wink') F += eye(-20, 2) + brow('M-41 -27Q-24 -32 -7 -18Q-6 -14 -10 -14Q-24 -24 -39 -21Q-44 -23 -41 -27Z') + (seen(20, -5, fc, fs) ? ln('M9 -11L31 -5L11 2', 4.2) : '') + brow('M39 -24Q24 -28 8 -19Q6 -16 10 -16Q24 -22 38 -18Q43 -20 39 -24Z') + mouth('M-18 24Q8 33 26 14Q30 26 14 34Q-4 39 -18 24Z', 'M-20 22Q8 32 28 11L27 24Q8 40 -14 30Z', 60);
      else if (face === 'laugh') F += shut(-20) + shut(20) + brow('M-36 -26Q-24 -32 -10 -27Q-8 -23 -12 -23Q-24 -26 -34 -21Q-38 -23 -36 -26Z') + brow('M36 -26Q24 -32 10 -27Q8 -23 12 -23Q24 -26 34 -21Q38 -23 36 -26Z') + mouth(LAUGH, 'M-28 11Q0 18 28 11L27 21Q0 28 -27 21Z', 44);
      else if (face === 'hit') {
        if (seen(0, -24, fc, fs)) F += path(oval(0, -24, 42, 22), 'fill="#8C7BC8" opacity=".34"');
        [-20, 20].forEach(x => { if (!seen(x, -5, fc, fs)) return; let d = ''; for (let i = 0; i <= 26; i++) { const a = i * 0.5 + t * 8, r = 0.8 + i * 0.4; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * r).toFixed(1)} ${(-5 + Math.sin(a) * r).toFixed(1)}`; } F += path(oval(x, -5, 14, 14), `fill="#fff" stroke="${INK}" stroke-width="2.6"`) + ln(d, 2.4, '#2F7F94'); });
        if (seen(0, 0, fc, fs)) F += ln('M-34 -22Q-24 -30 -12 -26M34 -22Q24 -30 12 -26', 3.4) + ln('M-22 27Q-16 19 -11 27Q-5 35 0 27Q6 19 11 27Q17 35 22 27', 3.8);
      } else F += shut(-20) + shut(20) + mouth('M-19 15Q0 22 19 15Q18 36 0 37Q-18 36 -19 15Z', 'M-21 12Q0 20 21 12L20 20Q0 27 -20 20Z', 38);
    }
    let extra = '';
    if (face === 'hit') {
      extra = `<ellipse cy="-58" rx="42" ry="8" fill="none" stroke="#FAD05A" stroke-width="2.4" stroke-dasharray="9 7" stroke-dashoffset="${f(-t * 60)}"/>`;
      for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; let d = ''; for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 7, b = k * Math.PI / 5 - Math.PI / 2; d += `${k ? 'L' : 'M'}${f(Math.cos(a) * 42 + Math.cos(b) * r)} ${f(-58 + Math.sin(a) * 8 + Math.sin(b) * r)}`; } extra += `<path d="${d}Z" fill="#FAD05A" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>`; }
    }
    const by = (a, b) => a[0] - b[0], sq = 1 + 0.018 * Math.sin(t * 4.4);
    return `<defs><radialGradient id="${id}g" cx=".34" cy=".22" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#4B3560" stop-opacity=".07"/><stop offset="1" stop-color="#4B3560" stop-opacity=".4"/></radialGradient><clipPath id="${id}c"><path d="${EDGE}"/></clipPath></defs>
      <ellipse cx="80" cy="160" rx="46" ry="6" fill="#3A2A5A" opacity=".22"/><g transform="translate(80 ${f(76 - (sq - 1) * 70)}) scale(${(2 - sq).toFixed(3)} ${sq.toFixed(3)})">${back.sort(by).map(x => x[1]).join('')}<g clip-path="url(#${id}c)">${ball}${F}</g><path d="${EDGE}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>${front.sort(by).map(x => x[1]).join('')}${extra}</g>`;
  }

  function make(o) {
    o = o || {};
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), id = 'rm' + (++uid), rest = o.rest == null ? -0.42 : o.rest;
    svg.setAttribute('viewBox', '-12 -24 184 194'); svg.setAttribute('aria-hidden', 'true');
    const still = o.still || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    let hp = o.hp, calm = !!o.calm, sp = null, raf = 0, last = 0, was = '', next = performance.now() + 5200; const born = performance.now();
    const on = k => { const p = svg.parentNode; return !!(p && p.classList && p.classList.contains(k)); };
    const paint = now => {
      const t = still ? 0.4 : (now - born) / 1000, face = on('hit') || on('dizzy') ? 'hit' : on('taunt') ? 'laugh' : !still && t % 6.5 > 5 ? 'wink' : 'ok';
      if (!still && face === 'hit' && was !== 'hit') spin(1, 850);
      was = face;
      let th = rest + (still ? 0 : 0.2 * Math.sin(t * 0.9));
      // now and then it turns right round to show off the numbers it has tangled
      if (!still && !sp && face === 'ok' && now > next) spin(o.auto ? 1 : -1, 2300);
      if (sp) { const p = (now - sp.t0) / sp.d; if (p >= 1) { sp = null; next = now + (o.auto ? 3000 : 9000); } else th += sp.n * TAU * (p * p * (3 - 2 * p)); }
      svg.innerHTML = draw(th, { yarn: o.yarn, hp, calm, face, t, id });
    };
    const spin = (n, d) => { if (!still) sp = { n, d, t0: performance.now() }; };
    const loop = now => { raf = 0; if (!svg.isConnected) return; if (now - last > 30) { last = now; paint(now); } raf = requestAnimationFrame(loop); };
    paint(performance.now());
    if (!still) { const start = n => { if (svg.isConnected) raf = requestAnimationFrame(loop); else if (n < 20) setTimeout(() => start(n + 1), 50); }; start(0); }
    svg.roi = { hp: n => { hp = n; if (still) paint(performance.now()); }, calm: () => { calm = true; if (still) paint(performance.now()); }, spin };
    return svg;
  }
  window.Roi = { draw, make };
})();
