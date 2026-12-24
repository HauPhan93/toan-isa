/* Toán ISA — Rối Số, drawn in 3D after the user's own turnaround sheet (2026-12-23, version 1.2): a plush ball of wound
 * yarn with two curly loops, a loose strand, short arms and legs, big teal eyes, coral cheeks, a grin with smooth white
 * teeth (no fangs), cream measuring tapes criss-crossed round it and glossy numbers tucked INTO the yarn (none outside).
 * Stop 1's ball is white-grey, every other stop has its own colour (user, 2026-12-23).
 *
 * The body is a real ball: yarn, tapes, ticks, numbers and face are placed on it and projected for the angle th (0 = front,
 * towards +: it looks to the right), so all eight views of the sheet, and everything between, come out of one drawing.
 *
 *   Roi.draw(th, { yarn, hp, face, t, calm })   → the inside of the picture; face: ok, wink, laugh, wow, hit, calm
 *   Roi.make({ yarn, hp, calm, rest, still, enter })   → <svg>; svg.roi: { hp(n), calm(), act(name), look(x, y), frame(now) }
 *
 * It moves like a puppet (user, 2026-12-24: "hoạt ảnh của rối số chưa được tốt"): the feet stand on the ground while the
 * body breathes, shifts its weight, leans and jumps above them; before a jump it crouches, on landing it squashes; arms,
 * curls and the loose strand are on springs, so they swing after the body; it blinks, and looks where it is going to turn.
 * What it does is one of ACTS below; hit, taunt and fin start from the classes of its parent.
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

  // where an arm goes, for the right one: shoulder y, elbow x y z, hand x y z, hand angle (the left one is its mirror)
  const ARM = { down: [12, 63, 24, 9, 69, 42, 10, 170], up: [2, 63, -4, 9, 69, -27, 10, 8], cheer: [-4, 66, -22, 9, 64, -49, 8, 6], out: [4, 66, 8, 9, 82, 1, 10, 80], belly: [14, 74, 36, 22, 36, 49, 36, 280], hip: [10, 86, 18, 8, 58, 40, 18, 235], mouth: [8, 76, 30, 26, 27, 38, 50, 318], clap: [13, 75, 36, 26, 10, 52, 42, 330], back: [-2, 64, -14, -4, 66, -46, -8, 20], fling: [4, 68, 4, 20, 84, 2, 24, 95] };
  const NO = { x: 0, gx: 0, y: 0, sq: 1, lean: 0, cx: 0, cy: 0, L: ARM.down, R: ARM.up, sl: 0, sr: 0, lx: 0, ly: 0, open: 1, lid: 1, brow: 0 };

  let uid = 0;
  // every part of the picture for the angle th and the pose o.p
  function parts(th, o, only) {
    const c = Math.cos(th), s = Math.sin(th), id = o.id || 'rs' + (++uid), t = o.t || 0, Y = o.yarn || '#E4E7EC';
    // each strand: a dark gap, a shaded underside, the yarn, its twist and a thin light along the middle
    const pale = Y === '#E4E7EC', dark = pale ? '#4B4A66' : '#6A2458', seam = mix(Y, dark, pale ? 0.62 : 0.56), shade = mix(Y, dark, pale ? 0.27 : 0.24), alt = mix(Y, dark, 0.08), lite = mix(Y, '#FFFFFF', pale ? 0.95 : 0.68), limbC = mix(Y, '#FFFFFF', 0.08);
    // the face lags behind the body on the way to the side, so an eye and the grin can still be read there (as in the sheet)
    const ta = Math.atan2(s, c), ab = Math.abs(ta) * 180 / Math.PI, fa = Math.sign(ta) * (ab < 90 ? ab * 0.76 : ab < 135 ? 68.4 + (ab - 90) * 1.42 : 132.3 + (ab - 135) * 1.06) * Math.PI / 180, fc = Math.cos(fa), fs = Math.sin(fa);
    const W = wrapper(fc, fs), P = o.p || NO, face = o.face || (o.calm ? 'calm' : 'ok');
    const path = (d, a) => `<path d="${W(d)}" ${a}/>`, ln = (d, w, col) => path(d, `fill="none" stroke="${col || INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);

    /* limbs, loops and the loose strand, in 3D, behind or in front of the ball */
    const back = [], front = [], put = (z, svg) => (z < 0 ? back : front).push([z, svg]);
    const pt = p => { const q = turn(p, c, s); return [q[0], q[1], q[2]]; };
    const tube = (d, w) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 4}"/><path d="${d}" stroke="${limbC}" stroke-width="${w}"/><path d="${d}" stroke="${lite}" stroke-width="${f(w * 0.3)}" transform="translate(${f(-w * 0.18)} ${f(-w * 0.18)})"/>`;
    const G = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    const limb = (z, d, end, marks) => put(z, `<g stroke-linecap="round" stroke-linejoin="round"><g fill="${INK}" stroke="${INK}"><path d="${d}" fill="none" stroke-width="16"/>${end(2.2)}</g><g fill="${limbC}" stroke="${limbC}"><path d="${d}" fill="none" stroke-width="11.5"/>${end(0)}</g><path d="${marks}" fill="none" stroke="${seam}" stroke-width="1.4" opacity=".7"/></g>`);
    const arm = (side, v) => {
      // seen from the side, the near arm hangs, or it would hide the face
      const fw = Math.max(0, Math.min(1, (-side * s - 0.72) / 0.22)), q = fw * fw * (3 - 2 * fw), g = v.map((x, i) => x + (ARM.down[i] + (i === 2 ? 5 : i === 5 ? 3 : 0) - x) * (i === 7 ? 0 : q));
      const a = pt([side * 47, g[0], 2]), b = pt([side * g[1], g[2], g[3]]), h = pt([side * g[4], g[5], g[6]]), k = Math.max(0.55, Math.abs(c)), ang = side * (g[7] + (Math.abs(q) > 0.5 && g[7] < 90 ? 160 * q : 0));
      limb((a[2] + b[2] + h[2]) / 3 + 0.01 * side, `M${f(a[0])} ${f(a[1])}Q${f(b[0])} ${f(b[1])} ${f(h[0])} ${f(h[1])}`, w => `<g transform="translate(${f(h[0])} ${f(h[1])}) rotate(${f(ang)}) scale(${f(k * side)} 1)"><circle r="${7 + w}" stroke="none"/><path d="M-4 -5L-7 -12M0 -6L0 -15M4 -5L7 -12.5M6 1L12 -3" fill="none" stroke-width="${5.4 + w * 2}"/></g>`,
        `M${f((a[0] + b[0]) / 2 - 3)} ${f((a[1] + b[1]) / 2 - 3)}q3 2 4 6`);
    };
    arm(-1, P.L); arm(1, P.R);
    // the body stands on the ground line (y 70) and is squashed, leant and lifted from there; the feet are not in it
    const le = P.lean * Math.PI / 180, cl = Math.cos(le), sl = Math.sin(le), wide = 1 / Math.sqrt(P.sq), body = (x, y) => { const X = x * wide, Yy = (y - 70) * P.sq; return [X * cl - Yy * sl + P.x, X * sl + Yy * cl + 70 - P.y]; };
    const up = Math.max(0, P.y - 6), free = Math.min(1, up / 8); let legs = '';
    [-1, 1].sort((a, b) => a * -s - b * -s).forEach(side => {
      const h0 = pt([side * 19, 44, 0]), r0 = pt([side * 20, 73, 2]), t0 = pt([side * 22, 77, 11]), a = body(h0[0], h0[1]), st = side < 0 ? P.sl : P.sr;
      const fx = r0[0] + free * (P.x - P.lean * 0.35 + side * 2), fy = 73 - up - st + free * 4, tx = t0[0] - r0[0], bend = Math.max(0, 27 - Math.hypot(fx - a[0], fy - a[1])) * 0.55, tip = free * (side * 16 - P.lean) + st * side * 0.8;
      const d = `M${f(a[0])} ${f(a[1])}Q${f((a[0] + fx) / 2 + side * bend * (c < 0 ? -1 : 1))} ${f((a[1] + fy) / 2)} ${f(fx)} ${f(fy)}`, foot = w => `<ellipse cx="${f(fx + tx)}" cy="${f(fy + 4)}" rx="${f(11.5 + 2 * Math.abs(s) + w)}" ry="${7 + w}" stroke="none" transform="rotate(${f(tip)} ${f(fx)} ${f(fy)})"/>`;
      legs += `<g stroke-linecap="round" stroke-linejoin="round"><g fill="${INK}" stroke="${INK}"><path d="${d}" fill="none" stroke-width="16"/>${foot(2.2)}</g><g fill="${limbC}" stroke="${limbC}"><path d="${d}" fill="none" stroke-width="11.5"/>${foot(0)}</g><path d="M${f(fx - 5)} ${f(fy - 9)}q5 3 10 0" fill="none" stroke="${seam}" stroke-width="1.4" opacity=".7"/></g>`;
    });
    // the two curls are flat loops of cord, each turned its own way, so one is always open to view
    [[-9, -0.55, 1], [10, 0.55, -1]].forEach(([x, tw, dir]) => {
      const q = pt([x, -51, 0]), k = Math.cos(th + tw), sway = P.cx + Math.sin(t * 2.3 + x) * 1.2, X = (v, w) => f(q[0] + v * -dir * (Math.abs(k) < 0.3 ? 0.3 * (k < 0 ? -1 : 1) : k) + sway * w), Q = (v, w) => f(v + (P.cy - Math.abs(P.cx) * -0.15) * w);
      const d = `M${f(q[0])} -48C${X(-3, 0.2)} ${Q(-60, 0.2)} ${X(-2, 0.6)} ${Q(-74, 0.6)} ${X(7, 1)} ${Q(-82, 1)}C${X(18, 1.2)} ${Q(-90, 1.1)} ${X(28, 1.4)} ${Q(-80, 1.3)} ${X(23, 1.3)} ${Q(-72, 1.3)}C${X(18, 1.2)} ${Q(-65, 1.3)} ${X(9, 1.1)} ${Q(-70, 1.1)} ${X(14, 1.1)} ${Q(-76, 1.1)}`;
      put(q[2] - 60, G + tube(d, 4.6) + '</g>');
    });
    { const a = pt([44, 32, 8]), b = pt([58, 42, 4]), e = pt([50, 58, 0]), g = pt([64, 66, 0]), w = Math.sin(t * 3.4) * 1.5 + P.cx * 0.9, v = P.cy * 0.6; put(a[2] - 6, G + tube(`M${f(a[0])} ${f(a[1])}C${f(b[0])} ${f(b[1])} ${f(e[0] - 4 + w * 0.4)} ${f(e[1] + v * 0.5)} ${f(e[0] + w)} ${f(e[1] + 4 + v)}S${f(g[0] + w * 1.2)} ${f(g[1] + 6 + v * 1.4)} ${f(g[0] + w * 1.6)} ${f(g[1] - 4 + v * 1.2)}`, 3) + '</g>'); }
    const by = (a, b) => a[0] - b[0], turnB = P.lean ? `rotate(${f(P.lean)})` : '', out = {
      shadow: `<ellipse cx="${f(80 + P.gx + P.x * 0.6)}" cy="160" rx="${f(46 * (1 - Math.min(0.5, P.y / 110)))}" ry="${f(6 * (1 - Math.min(0.5, P.y / 110)))}" fill="#3A2A5A" opacity="${(0.22 * (1 - Math.min(0.55, P.y / 90))).toFixed(3)}"/>`,
      world: `translate(${f(80 + P.gx)} 76)`, body: `translate(${f(P.x)} ${f(70 - P.y)}) ${turnB} scale(${wide.toFixed(3)} ${P.sq.toFixed(3)}) translate(0 -70)`, legs, back: back.sort(by).map(x => x[1]).join(''), front: front.sort(by).map(x => x[1]).join('') };

    /* the ball */
    if (!only) {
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
    if (!o.calm) TAPES.slice(0, (o.hp == null ? 4 : o.hp) + (o.off ? o.off.n : 0)).forEach((b, bi) => {
      // a tape on its way off is drawn shorter and shorter
      const go = o.off && bi >= o.hp ? 1 - o.off.p : 1, dash = go < 1 ? ` pathLength="100" stroke-dasharray="${f(100 * go)} 200"` : '';
      const n = turn(b.n, c, s), d = arc(n, b.h); if (!d || go <= 0) return;
      let k = ''; if (go === 1) b.ticks.forEach(([p, q]) => { const a = turn(p, c, s); if (a[2] < 4) return; const e = turn(q, c, s); k += `M${f(a[0])} ${f(a[1])}L${f(e[0])} ${f(e[1])}`; });
      ball += `<g fill="none"${dash ? ' stroke-linecap="butt"' : ''}><path d="${d}"${dash} stroke="${dark}" stroke-opacity=".2" stroke-width="19" transform="translate(.8 2.6)"/><path d="${d}"${dash} stroke="${dark}" stroke-opacity=".34" stroke-width="15.4" transform="translate(.4 1.8)"/><path d="${d}"${dash} stroke="#9B7350" stroke-width="13"/><path d="${d}"${dash} stroke="#F7EBD4" stroke-width="10.6"/><path d="${k}" stroke="#7A5538" stroke-width="1"/></g>`;
      if (go === 1) b.nums.forEach(m => { const p = turn(m.p, c, s); if (p[2] < 16) return; let e = turn(m.e, c, s); if (e[0] < 0) e = e.map(x => -x); const l = Math.hypot(e[0], e[1]) || 1; ball += `<text transform="matrix(${e[0].toFixed(2)} ${e[1].toFixed(2)} ${(-e[1] / l).toFixed(2)} ${(e[0] / l).toFixed(2)} ${f(p[0])} ${f(p[1])})" y="2" font-family="Nunito, sans-serif" font-weight="800" font-size="5.6" text-anchor="middle" fill="#7A5538">${m.t}</text>`; });
    });
    ball += `<circle r="${R + 4}" fill="url(#${id}g)"/>`;

    /* the face */
    let F = '';
    if (fc > -0.6) {
      const cheek = x => (seen(x, 13, fc, fs) ? path(oval(x, 13, 9.5, 6.5), 'fill="#F89378" opacity=".8"') + ln(`M${x - 4} 15L${x - 2} 11M${x + 1} 15L${x + 3} 11`, 1.3, '#D8664E') : '');
      // lid: 1 open … 0 shut; z: the size of the iris
      const eye = (x, look, z) => { if (!seen(x, -7, fc, fs)) return ''; const m = P.lid; if (m < 0.3) return ln(`M${x - 12} -6Q${x} 0 ${x + 12} -6`, 3.8); z = z || 1; const lx = x + look, Yq = v => -6 + (v + P.ly) * m, e = (dx, dy, a, b, col) => path(oval(lx + dx * z, Yq(1 + dy * z), a * z, b * z * m), `fill="${col}"`); return path(oval(x, -6 - m, 14.5, 16.5 * m), `fill="#fff" stroke="${INK}" stroke-width="2.6"`) + e(0, 1, 10, 11, '#2F8FA3') + e(0, 3.5, 7.5, 7.5, '#57C4CE') + e(0, 0.5, 6, 6.8, '#22303F') + e(-3.4, -4, 3.5, 3.8, '#fff') + e(3.6, 5, 1.7, 1.8, '#fff'); };
      const brow = (d, up) => !seen(/^M-/.test(d) ? -22 : 22, -24, fc, fs) ? '' : path(d.replace(/(-?\d+) (-?\d+)/g, (m, x, y) => x + ' ' + f(+y - P.brow - (up || 0))), 'fill="#4B3440" stroke="#4B3440" stroke-width="1.4" stroke-linejoin="round"');
      const shut = x => !seen(x, -8, fc, fs) ? '' : ln(`M${x - 11} -4Q${x} -18 ${x + 11} -4`, 4.2);
      // an open mouth: dark inside, tongue, one smooth white row of teeth along the top, all inside its own outline
      const mouth = (d, teeth, ty) => { if (!seen(0, 26, fc, fs, -9)) return ''; const D = W(d); return `<clipPath id="${id}m"><path d="${D}"/></clipPath><path d="${D}" fill="#6A2338"/><g clip-path="url(#${id}m)">${path(oval(3, ty, 16, 9), 'fill="#F07C8A"')}${path(teeth, `fill="#fff" stroke="${INK}" stroke-width="1"`)}</g><path d="${D}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`; };
      const look = P.lx, low = 20 + 23 * P.open, GRIN = 'M-25 17Q2 28 28 13Q29 42 4 43Q-20 42 -25 17Z', LAUGH = `M-26 14Q0 20 26 14Q26 ${f(low)} 0 ${f(low + 1)}Q-26 ${f(low)} -26 14Z`, SMILE = `M-19 15Q0 22 19 15Q18 ${f(21 + 15 * P.open)} 0 ${f(22 + 15 * P.open)}Q-18 ${f(21 + 15 * P.open)} -19 15Z`;
      F += cheek(-40) + cheek(40);
      if (face === 'ok') F += eye(-20, 1.5 + look) + eye(20, -1.5 + look) + brow('M-41 -27Q-24 -32 -7 -18Q-6 -14 -10 -14Q-24 -24 -39 -21Q-44 -23 -41 -27Z') + brow('M41 -27Q24 -32 7 -18Q6 -14 10 -14Q24 -24 39 -21Q44 -23 41 -27Z') + mouth(GRIN, 'M-28 14Q2 26 31 10L30 18Q3 34 -25 24Z', 44);
      else if (face === 'wink') F += eye(-20, 2) + brow('M-41 -27Q-24 -32 -7 -18Q-6 -14 -10 -14Q-24 -24 -39 -21Q-44 -23 -41 -27Z') + (seen(20, -5, fc, fs) ? ln('M9 -11L31 -5L11 2', 4.2) : '') + brow('M39 -24Q24 -28 8 -19Q6 -16 10 -16Q24 -22 38 -18Q43 -20 39 -24Z') + mouth('M-18 24Q8 33 26 14Q30 26 14 34Q-4 39 -18 24Z', 'M-20 22Q8 32 28 11L27 24Q8 40 -14 30Z', 60);
      else if (face === 'laugh') F += shut(-20) + shut(20) + brow('M-36 -26Q-24 -32 -10 -27Q-8 -23 -12 -23Q-24 -26 -34 -21Q-38 -23 -36 -26Z') + brow('M36 -26Q24 -32 10 -27Q8 -23 12 -23Q24 -26 34 -21Q38 -23 36 -26Z') + mouth(LAUGH, 'M-28 11Q0 18 28 11L27 21Q0 28 -27 21Z', low + 1);
      else if (face === 'wow') F += eye(-20, look, 0.74) + eye(20, look, 0.74) + brow('M-36 -26Q-24 -32 -10 -27Q-8 -23 -12 -23Q-24 -26 -34 -21Q-38 -23 -36 -26Z', 5) + brow('M36 -26Q24 -32 10 -27Q8 -23 12 -23Q24 -26 34 -21Q38 -23 36 -26Z', 5) + (seen(0, 28, fc, fs) ? path(oval(0, 29, 8, 9), `fill="#6A2338" stroke="${INK}" stroke-width="2.8"`) + path(oval(0, 34, 5, 3), 'fill="#F07C8A"') : '');
      else if (face === 'glad') F += eye(-20, look) + eye(20, look) + mouth(SMILE, 'M-21 12Q0 20 21 12L20 20Q0 27 -20 20Z', 38);
      else if (face === 'hit') {
        if (seen(0, -24, fc, fs)) F += path(oval(0, -24, 42, 22), 'fill="#8C7BC8" opacity=".34"');
        [-20, 20].forEach(x => { if (!seen(x, -5, fc, fs)) return; let d = ''; for (let i = 0; i <= 26; i++) { const a = i * 0.5 + t * 8, r = 0.8 + i * 0.4; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * r).toFixed(1)} ${(-5 + Math.sin(a) * r).toFixed(1)}`; } F += path(oval(x, -5, 14, 14), `fill="#fff" stroke="${INK}" stroke-width="2.6"`) + ln(d, 2.4, '#2F7F94'); });
        if (seen(0, 0, fc, fs)) F += ln('M-34 -22Q-24 -30 -12 -26M34 -22Q24 -30 12 -26', 3.4) + ln('M-22 27Q-16 19 -11 27Q-5 35 0 27Q6 19 11 27Q17 35 22 27', 3.8);
      } else F += shut(-20) + shut(20) + mouth(SMILE, 'M-21 12Q0 20 21 12L20 20Q0 27 -20 20Z', 22 + 15 * P.open);
    }
    out.ball = ball; out.face = F;
    }
    let extra = '';
    if (face === 'hit') {
      extra = `<ellipse cy="-58" rx="42" ry="8" fill="none" stroke="#FAD05A" stroke-width="2.4" stroke-dasharray="9 7" stroke-dashoffset="${f(-t * 60)}"/>`;
      for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; let d = ''; for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 7, b = k * Math.PI / 5 - Math.PI / 2; d += `${k ? 'L' : 'M'}${f(Math.cos(a) * 42 + Math.cos(b) * r)} ${f(-58 + Math.sin(a) * 8 + Math.sin(b) * r)}`; } extra += `<path d="${d}Z" fill="#FAD05A" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>`; }
    }
    out.extra = extra;
    out.defs = `<defs><radialGradient id="${id}g" cx=".34" cy=".22" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#4B3560" stop-opacity=".07"/><stop offset="1" stop-color="#4B3560" stop-opacity=".4"/></radialGradient><clipPath id="${id}c"><path d="${EDGE}"/></clipPath></defs>`;
    return out;
  }
  const RIM = `<path d="${EDGE}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`;
  const whole = (m, id) => `${m.defs}<g>${m.shadow}</g><g transform="${m.world}"><g>${m.legs}</g><g transform="${m.body}"><g>${m.back}</g><g clip-path="url(#${id}c)"><g>${m.ball}</g><g>${m.face}</g></g>${RIM}<g>${m.front}</g><g>${m.extra}</g></g></g>`;
  function draw(th, o) { const id = o.id || 'rs' + (++uid); return whole(parts(th, Object.assign({}, o, { id })), id); }

  /* ---- what it can do ----
   * An act is [ms, (p, s, a) => fills in the pose a]: p runs 0 → 1, s is the time in seconds. Arms, lean, turn and look are
   * aims that springs follow; y (height), sq (squash), gx (place) and turn round (spin) are taken as they are. */
  const io = p => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p)), S = Math.sin, PI = Math.PI;
  // one jump inside an act, from p0 to p1: crouch, stretch and fly, land, spring back
  const jump = (a, p, p0, p1, h) => {
    const u = (p - p0) / (p1 - p0); if (u < 0 || u > 1) return;
    if (u < 0.2) a.sq *= 1 - 0.13 * S(PI * 0.5 * u / 0.2);
    else if (u < 0.72) { const v = (u - 0.2) / 0.52; a.y += h * 4 * v * (1 - v); a.sq *= v < 0.12 ? 0.87 + 0.21 * v / 0.12 : 1 + 0.08 * Math.abs(1 - 2 * v); }
    else { const w = (u - 0.72) / 0.28; a.sq *= 1 + (w < 0.12 ? 0.08 - 0.23 * w / 0.12 : -0.15 * Math.cos((w - 0.12) / 0.88 * PI * 1.5) * (1 - w)); }
  };
  const wag = (s, k) => { const v = ARM.up.slice(); v[4] += 9 * S(s * k); v[5] += 2 * S(s * k * 2); v[7] += 24 * S(s * k - 0.5); return v; };
  const ACTS = {
    // comes hopping in from the side and says hello
    enter: [1900, (p, s, a) => { const g = Math.min(1, p / 0.62); a.gx = g < 0.5 ? 135 - 90 * io((g * 2 - 0.1) / 0.62) : 45 - 45 * io((g * 2 - 1.2) / 0.52); jump(a, g, 0, 0.5, 34); jump(a, g, 0.5, 1, 26); if (p < 0.55) { a.L = a.R = ARM.out; a.lean = -6; a.face = 'laugh'; } else { a.R = wag(s, 11); a.lean = 4; a.yaw = 0.3; } }],
    wave: [1900, (p, s, a) => { a.R = wag(s, 11); a.L = ARM.down; a.yaw = 0.34; a.lean = 5; a.lx = 0; a.ly = 0; if (p > 0.35 && p < 0.62) a.face = a.calm ? 'calm' : 'wink'; }],
    hop: [1500, (p, s, a) => { jump(a, p, 0, 0.5, 20); jump(a, p, 0.5, 1, 26); a.L = a.R = p < 0.92 ? ARM.cheer : ARM.down; a.face = a.calm ? 'calm' : 'laugh'; a.open = 0.7 + 0.3 * S(s * 13); a.yaw = 0.2; }],
    giggle: [1700, (p, s, a) => { a.R = ARM.mouth; a.L = ARM.belly; a.face = 'laugh'; a.open = 0.45 + 0.4 * Math.abs(S(s * 11)); a.y += 2.4 * Math.abs(S(s * 11)); a.sq *= 1 + 0.03 * S(s * 22); a.lean = 5 * S(s * 3.7); a.yaw = 0.2; }],
    look: [2600, (p, s, a) => { const k = p < 0.45 ? -1 : 1; a.lx = 4.5 * k; a.ly = p < 0.45 ? -2 : 1; a.yaw = (p > 0.08 && p < 0.45) || p > 0.53 ? 0.42 * k : 0; a.lean = 4 * k; a.brow = 3; a.L = ARM.down; a.R = p < 0.45 ? ARM.down : ARM.hip; }],
    tap: [2000, (p, s, a) => { a.L = a.R = ARM.hip; a.sr = 7 * Math.max(0, S(s * 13)); a.x = -3; a.lean = -3; a.brow = 2 + 2 * S(s * 6.5); a.lx = 2.5; a.yaw = 0.12; }],
    stretch: [2200, (p, s, a) => { const k = io(p / 0.3) * (1 - io((p - 0.62) / 0.12)); a.L = a.R = p > 0.06 && p < 0.64 ? ARM.cheer : ARM.down; a.sq *= 1 + 0.09 * k - 0.07 * S(PI * Math.max(0, Math.min(1, (p - 0.68) / 0.25))); if (p > 0.2 && p < 0.62) a.lid = 0; a.lean = 4 * S(s * 5) * k; }],
    dance: [2900, (p, s, a) => { const b = S(s * 6.5), k = b > 0; a.lean = 9 * b; a.x = 6 * b; a.y += 4 * Math.abs(S(s * 6.5 + PI / 2)); a.L = k ? ARM.down : ARM.up; a.R = k ? ARM.up : ARM.down; a.sl = 7 * Math.max(0, b); a.sr = 7 * Math.max(0, -b); a.yaw = 0.22 + 0.14 * b; a.face = a.calm ? 'calm' : 'laugh'; a.open = 0.6 + 0.3 * b; }],
    // turns right round to show the numbers it has tangled: a small wind-up first, then its arms fly out
    show: [2300, (p, s, a) => { const q = Math.max(0, (p - 0.14) / 0.72); a.yaw = p < 0.14 ? 0.3 : 0; a.spin = io(q); a.L = a.R = p < 0.12 ? ARM.down : p < 0.8 ? ARM.out : ARM.down; a.sq *= p < 0.14 ? 1 - 0.07 * p / 0.14 : 1; a.y += 5 * S(PI * Math.min(1, q)); a.sl = 4 * Math.max(0, S(s * 14)); a.sr = 4 * Math.max(0, -S(s * 14)); }],
    clap: [2000, (p, s, a) => { const o = S(s * 13) > 0, v = ARM.clap.slice(); if (o) { v[4] = 36; v[5] = 46; v[7] = 345; } a.L = a.R = v; a.y += 3 * Math.abs(S(s * 6.5)); a.lean = 4 * S(s * 6.5); a.face = 'calm'; }],
    joy: [2300, (p, s, a) => { jump(a, p, 0, 0.34, 26); jump(a, p, 0.34, 0.68, 20); jump(a, p, 0.68, 0.96, 11); a.L = a.R = ARM.cheer; a.lean = 5 * S(s * 8); a.face = 'calm'; }],
    // a bubble is coming: it leans back, wide-eyed
    scared: [1500, (p, s, a) => { a.face = 'wow'; a.lean = 8; a.x = 5; a.L = a.R = ARM.out; a.L = ARM.out.map((v, i) => v + (i === 5 ? 6 * S(s * 17) : 0)); a.sq *= 0.96; a.lx = -4; a.ly = -1; a.sl = 3 * Math.max(0, S(s * 15)); a.sr = 3 * Math.max(0, -S(s * 15)); }],
    // caught in the bubble: floats up, paddling, turns round, the bubble pops (0.70 s), it plumps down and shakes itself
    hit: [1500, (p, s, a) => {
      if (s < 0.7) { const k = s / 0.7; a.face = 'hit'; a.y += 24 * io(k / 0.45) + 3 * S(s * 9); a.sq *= k < 0.16 ? 1 - 0.14 * S(PI * k / 0.16) : 1.03; a.spin = -io(k); a.lean = 9 * S(s * 8); a.L = ARM.out.map((v, i) => v + (i === 5 ? 15 * S(s * 15) : 0)); a.R = ARM.out.map((v, i) => v + (i === 5 ? -15 * S(s * 15) : 0)); }
      else { const v = s - 0.7, fall = Math.max(0, 24 - 1500 * v * v); a.y += fall; a.face = v < 0.38 ? 'hit' : 'wow'; if (fall > 0) { a.sq *= 1.08; a.L = a.R = ARM.cheer; } else { const w = v - 0.126; a.sq *= 1 - 0.2 * Math.exp(-w * 7) * Math.cos(w * 20); a.lean = 8 * S(w * 19) * Math.exp(-w * 3.4); a.L = a.R = w < 0.2 ? ARM.out : ARM.down; } }
    }],
    // the child missed: it winds up, throws a ball of yarn (it leaves the hand at 0.26 s), then holds its belly laughing
    taunt: [2100, (p, s, a) => { a.lx = -4; if (s < 0.22) { a.L = ARM.back; a.R = ARM.down; a.lean = 9; a.sq *= 0.95; a.x = 4; a.brow = -1; } else if (s < 0.52) { a.L = ARM.fling; a.R = ARM.out; a.lean = -12; a.x = -7; a.sr = 8 * S(PI * (s - 0.22) / 0.3); } else { const q = (s - 0.52) / 1.58; jump(a, q, 0, 0.3, 10); jump(a, q, 0.3, 0.6, 10); a.L = ARM.belly; a.R = ARM.mouth; a.face = 'laugh'; a.open = 0.5 + 0.5 * Math.abs(S(s * 10)); a.lean = 5 * S(s * 6); a.yaw = 0.15; } }],
    // the last tangle: up it goes, turning twice while the yarn sorts itself
    fin: [1060, (p, s, a) => { a.spin = 2 * io(p); a.y += 34 * S(PI * io(p)); a.sq *= 1 + 0.07 * S(PI * p); a.L = a.R = ARM.cheer; a.face = p < 0.5 ? 'wow' : 'glad'; }],
  };
  const IDLE = ['wave', 'giggle', 'look', 'tap', 'hop', 'show', 'dance', 'stretch'], GLAD = ['clap', 'wave', 'joy', 'dance', 'hop'];

  function make(o) {
    o = o || {};
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), id = 'rm' + (++uid), rest = o.rest == null ? -0.42 : o.rest;
    svg.setAttribute('viewBox', '-12 -24 184 194'); svg.setAttribute('aria-hidden', 'true');
    const still = o.still || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    let hp = o.hp, calm = !!o.calm, raf = 0;
    svg.roi = { hp: () => {}, calm: () => {}, act: () => {}, look: () => {}, frame: () => {} };
    if (still) {
      const paint = () => { svg.innerHTML = draw(rest, { yarn: o.yarn, hp, calm, t: 0.4, id }); };
      paint(); svg.roi.hp = n => { hp = n; paint(); }; svg.roi.calm = () => { calm = true; paint(); };
      return svg;
    }
    const born = performance.now(), NOW = () => performance.now();
    let last = born, act = null, bag = [], next = born + (o.enter ? 2600 : 900), blink = born + 1500, face = calm ? 'calm' : 'ok', want = face, swap = 0, off = null, gaze = null, dirty = true, tick = 0, stance = 0;
    const flags = {};
    // springs: value, speed, stiffness, damping (below 1 it swings past the aim a little)
    const sp = (v, w, z) => ({ v, u: 0, w, z }), pull = (q, aim, dt) => { q.u += ((aim - q.v) * q.w * q.w - 2 * q.z * q.w * q.u) * dt; q.v += q.u * dt; return q.v; };
    const armS = v => v.map(x => sp(x, 15, 0.52)), sL = armS(ARM.down), sR = armS(calm ? ARM.down : ARM.up);
    const q = { lean: sp(0, 11, 0.5), x: sp(0, 11, 0.7), yaw: sp(0, 8, 0.75), lx: sp(0, 20, 0.9), ly: sp(0, 20, 0.9), brow: sp(0, 18, 0.7), sl: sp(0, 30, 0.9), sr: sp(0, 30, 0.9), cx: sp(0, 13, 0.16), cy: sp(0, 17, 0.2) };
    let bx = 0, by = 0, vx = 0, vy = 0;
    // what is left of a jump or a turn cut short by the next act fades out instead of snapping
    let cur = { y: 0, sq: 1, gx: 0, spin: 0 }, left = null;
    const start = (name, now) => { if (ACTS[name]) { left = { y: cur.y, sq: cur.sq - 1, gx: cur.gx, spin: cur.spin - Math.round(cur.spin), t0: now == null ? last : now }; act = { f: ACTS[name][1], ms: ACTS[name][0], t0: now == null ? last : now, name }; } };
    const pose = now => {
      const t = (now - born) / 1000, w = S(t * 1.7), a = { x: 3.2 * w, gx: 0, y: 0, sq: 1 + 0.022 * S(t * 3.4), lean: 2.4 * w, yaw: 0.1 * S(t * 0.8), spin: 0, sl: 3 * Math.max(0, w - 0.55) / 0.45, sr: 3 * Math.max(0, -w - 0.55) / 0.45, lx: 2.2 * S(t * 0.9), ly: 0, brow: 0, open: 1, lid: 1, face: calm ? 'calm' : 'ok', calm };
      // standing: one hand up as on the sheet, then both down, then the other
      const bob = v => v.map((x, i) => x + (i === 5 ? 2.2 * S(t * 3.4) : i === 4 ? 1.5 * w : 0)); a.L = bob(calm ? ARM.down : stance === 2 ? ARM.up : ARM.down); a.R = bob(calm ? ARM.down : stance === 0 ? ARM.up : ARM.down);
      if (gaze && now < gaze.to) { a.lx = gaze.x; a.ly = gaze.y; }
      if (act) { const p = (now - act.t0) / act.ms; if (p >= 1) { const was = act.name; act = null; next = now + (o.auto ? 900 : 1700) + Math.random() * (o.auto ? 900 : 2200); if (was === 'enter' || was === 'show' || was === 'dance') stance = (stance + 1) % 3; if (was === 'fin') next = now; } else act.f(p, (now - act.t0) / 1000, a); }
      return a;
    };
    let G = null;
    const mount = m => {
      svg.innerHTML = whole(m, id); const g = svg.children, wld = g[2], bd = wld.children[1], k = bd.children;
      G = { shadow: g[1], world: wld, legs: wld.children[0], body: bd, back: k[0], ball: k[1].children[0], face: k[1].children[1], front: k[3], extra: k[4] };
    };
    const frame = now => {
      const has = k => { const p = svg.parentNode; return !!(p && p.classList && p.classList.contains(k)); };
      ['hit', 'taunt', 'fin'].forEach(k => { const h = has(k); if (h && !flags[k]) start(k, now); flags[k] = h; });
      if (!act && now > next) { if (!bag.length) bag = (calm ? GLAD : IDLE).slice().sort(() => Math.random() - 0.5); start(bag.pop(), now); }
      const dt = Math.min(0.06, Math.max(0.001, (now - last) / 1000)); last = now;
      const a = pose(now), n = Math.ceil(dt / 0.009), h = dt / n;
      if (left) { const k = 1 - io((now - left.t0) / 260); if (k <= 0) left = null; else { a.y += left.y * k; a.sq += left.sq * k; a.gx += left.gx * k; a.spin += left.spin * k; } }
      cur = { y: a.y, sq: a.sq, gx: a.gx, spin: a.spin };
      // what the body has just done throws the curls and the loose strand the other way
      const nx = (a.gx + q.x.v + q.lean.v * 1.3), nvx = Math.max(-420, Math.min(420, (nx - bx) / dt)), nvy = Math.max(-420, Math.min(420, (a.y + (a.sq - 1) * 90 - by) / dt)); bx = nx; by = a.y + (a.sq - 1) * 90;
      q.cx.u -= (nvx - vx) * 0.42; q.cy.u += (nvy - vy) * 0.3; vx = nvx; vy = nvy;
      for (let i = 0; i < n; i++) {
        [[sL, a.L], [sR, a.R]].forEach(([s, aim]) => s.forEach((c, j) => pull(c, j === 7 ? c.v + ((aim[7] - c.v) % 360 + 540) % 360 - 180 : aim[j], h)));
        ['lean', 'x', 'yaw', 'lx', 'ly', 'brow', 'sl', 'sr'].forEach(k => pull(q[k], a[k], h)); pull(q.cx, 0, h); pull(q.cy, 0, h);
      }
      const lim = (v, m) => m * Math.tanh(v / m);
      // eyes: a blink now and then, and one to hide each change of face
      if (a.face !== want) { want = a.face; swap = now; if (want === 'hit' || face === 'hit') { face = want; swap = 0; } }
      if (swap && now - swap > 70) { if (face !== want) face = want; if (now - swap > 150) swap = 0; }
      if (!swap && now > blink) { blink = now + 1800 + Math.random() * 3000; swap = now; }
      const b = swap ? Math.min(1, Math.abs(now - swap - 75) / 75) : 1;
      const p = { x: q.x.v, gx: a.gx, y: Math.max(0, a.y), sq: a.sq, lean: q.lean.v, cx: lim(q.cx.v, 15), cy: lim(q.cy.v, 11), L: sL.map(c => c.v), R: sR.map(c => c.v), sl: Math.max(0, q.sl.v), sr: Math.max(0, q.sr.v), lx: Math.max(-5, Math.min(5, q.lx.v)), ly: q.ly.v, brow: q.brow.v, open: a.open, lid: Math.min(a.lid, b) };
      if (off) { off.p = Math.min(1, (now - off.t0) / 620); if (off.p >= 1) off = null; dirty = true; }
      // the ball is the heavy part: every other frame is enough for it, the limbs and the jumps go at full speed
      const full = !G || dirty || tick++ % 2 === 0; dirty = false;
      const m = parts(rest + q.yaw.v + a.spin * TAU, { yarn: o.yarn, hp, calm, face, t: (now - born) / 1000, id, p, off }, !full);
      if (!G) { mount(m); return; }
      G.shadow.innerHTML = m.shadow; G.world.setAttribute('transform', m.world); G.body.setAttribute('transform', m.body);
      ['legs', 'back', 'front', 'extra'].forEach(k => { G[k].innerHTML = m[k]; });
      if (full) { G.ball.innerHTML = m.ball; G.face.innerHTML = m.face; }
    };
    const loop = now => { raf = 0; if (!svg.isConnected) return; frame(Math.max(now, last + 1)); raf = requestAnimationFrame(loop); };
    if (o.enter) start('enter', born);
    frame(born + 1);
    const go = n => { if (svg.isConnected) raf = requestAnimationFrame(loop); else if (n < 20) setTimeout(() => go(n + 1), 50); }; go(0);
    svg.roi = {
      hp: n => { if (hp != null && n < Math.min(hp, TAPES.length)) off = { n: Math.min(hp, TAPES.length) - n, t0: NOW(), p: 0 }; hp = n; dirty = true; },
      calm: () => { calm = true; off = null; dirty = true; bag = []; start('joy', NOW()); }, act: (n, at) => start(n, at || NOW()),
      look: (x, y, ms) => { gaze = { x, y, to: NOW() + (ms || 1500) }; }, frame,
    };
    return svg;
  }
  window.Roi = { draw, make, acts: Object.keys(ACTS) };
})();
