/* Toán ISA — the effects of the adventure's challenge (user, 2026-12-23: "cần hiệu ứng đánh Rối Số tốt hơn, nhìn sinh động hơn").
 *
 * One canvas laid over the arena; everything on it is a "spark" { t0, d, f(ctx, p, s) } drawn from its own time, so the
 * canvas only runs while something is on screen. The child's own answer is what ISA throws: the number (or the word) flies
 * at the Tangler as a glowing comet, the operation's sign spins like a disc, digits rain down, lightning strikes.
 *
 *   const fx = BattleFx.make(arena);
 *   fx.charge(at, label, ms)            light and digits gather at ISA's hand
 *   fx.attack(kind, from, to, label)    → ms until it lands; kinds: comet, bolt, disc, rain, beam
 *   fx.impact(to, big)                  burst, rings, digits and stars where it lands
 *   fx.loose(at, color)                 a loop of yarn comes off the Tangler and flies away
 *   fx.toss(from, to, color, blocked)   the Tangler's ball of yarn after a wrong answer → ms until it lands
 *   fx.float(text, at, color)           a short text rising from a spot
 *   fx.finale(at, color)                the Tangler comes undone: yarn spirals off, 1 2 3 … 9 line up, confetti
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), out = p => 1 - Math.pow(1 - p, 3), io = p => p * p * (3 - 2 * p);
  const HUES = ['#FFE14D', '#7FF3FF', '#FF8FC0', '#A8F08A', '#C3A6FF', '#FFB25C'];
  const FONT = '"Fredoka", "Nunito", sans-serif';

  function make(arena) {
    const cv = document.createElement('canvas'); cv.className = 'adv-fx'; cv.setAttribute('aria-hidden', 'true');
    arena.append(cv);
    const g = cv.getContext('2d');
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1, list = [], raf = 0;
    const size = () => {
      const w = arena.clientWidth, h = arena.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
      if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    };
    const loop = now => {
      raf = 0;
      if (!cv.isConnected) { list = []; return; }
      size();
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      list = list.filter(o => now < o.t0 + o.d);
      for (const o of list) {
        if (now < o.t0) continue;
        g.save(); o.f(g, (now - o.t0) / o.d, (now - o.t0) / 1000); g.restore();
      }
      if (list.length) raf = requestAnimationFrame(loop);
    };
    const add = (delay, d, f) => { if (list.length > 420) return; list.push({ t0: performance.now() + delay, d, f }); if (!raf) raf = requestAnimationFrame(loop); };

    /* ---- small pieces ---- */
    const glow = (c, x, y, r, color, a) => {
      if (r <= 0) return;
      const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, color); q.addColorStop(1, 'rgba(255,255,255,0)');
      c.globalAlpha = a; c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1;
    };
    const glyph = (c, text, x, y, px, color, rot, a) => {
      c.save(); c.translate(x, y); c.rotate(rot || 0); c.globalAlpha = a == null ? 1 : a;
      c.font = `700 ${px}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.lineWidth = Math.max(2.5, px * 0.2); c.strokeStyle = '#17384A'; c.strokeText(text, 0, 0);
      c.lineWidth = Math.max(1.5, px * 0.09); c.strokeStyle = '#fff'; c.strokeText(text, 0, 0);
      c.fillStyle = color; c.fillText(text, 0, 0); c.restore();
    };
    const starAt = (c, x, y, r, color, rot) => {
      c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = color; c.beginPath();
      for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(q * Math.cos(a), q * Math.sin(a)); }
      c.closePath(); c.fill(); c.restore();
    };
    const ring = (delay, x, y, r, color, d, w) => add(delay, d || 480, (c, p) => { c.globalAlpha = 1 - p; c.strokeStyle = color; c.lineWidth = (w || 9) * (1 - p) + 1; c.beginPath(); c.arc(x, y, 6 + r * out(p), 0, TAU); c.stroke(); });
    // things thrown out of a point, falling with gravity
    const shard = (delay, x, y, kind, v, up) => {
      const a = R(0, TAU), sp = R(0.35, 1) * v, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp - (up || 60), px = R(13, 24), col = pick(HUES), rot = R(-7, 7), txt = String(Math.floor(R(0, 10)));
      add(delay, R(620, 1050), (c, p, s) => {
        const X = x + vx * s, Y = y + vy * s + 340 * s * s, al = p > 0.65 ? (1 - p) / 0.35 : 1;
        if (kind === 'digit') glyph(c, txt, X, Y, px, col, rot * s, al);
        else if (kind === 'star') { c.globalAlpha = al; starAt(c, X, Y, px * 0.5, col, rot * s); }
        else { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = 3.4 * (1 - p) + 0.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - vx * 0.05, Y - (vy + 680 * s) * 0.05); c.stroke(); }
      });
    };
    const flash = (delay, color, a, d) => add(delay, d || 260, (c, p) => { c.globalAlpha = a * (1 - p); c.fillStyle = color; c.fillRect(0, 0, W, H); });
    const zigzag = (a, b, amp, n) => {
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, pts = [];
      for (let i = 0; i <= n; i++) { const t = i / n, o = i && i < n ? R(-1, 1) * amp * Math.sin(Math.PI * t) : 0; pts.push({ x: a.x + dx * t - dy / L * o, y: a.y + dy * t + dx / L * o }); }
      return pts;
    };
    const stroke = (c, pts, w, color, a) => { c.globalAlpha = a; c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke(); };
    const lightning = (delay, a, b, amp, d, big) => {
      let pts = null, forks = [], last = -1;
      add(delay, d, (c, p, s) => {
        const tick = Math.floor(s / 0.055);
        if (tick !== last) { last = tick; pts = zigzag(a, b, amp, 11); forks = [3, 6, 8].map(i => zigzag(pts[i], { x: pts[i].x + (b.x - a.x) * R(0.1, 0.25), y: pts[i].y + R(-2.4, 2.4) * amp }, amp * 0.4, 5)); }
        const al = p > 0.75 ? (1 - p) * 4 : 1, k = big ? 1.5 : 1;
        stroke(c, pts, 18 * k, '#7FF3FF', 0.28 * al); stroke(c, pts, 8 * k, '#FFE14D', 0.95 * al); stroke(c, pts, 3 * k, '#fff', al);
        forks.forEach(f => { stroke(c, f, 6, '#7FF3FF', 0.35 * al); stroke(c, f, 2.4, '#FFF3A8', al); });
      });
    };

    /* ---- the moves ---- */
    function charge(at, label, ms) {
      if (calm) return;
      ms = ms || 400;
      for (let i = 0; i < 14; i++) {
        const a = R(0, TAU), r = R(46, 92), col = pick(HUES), txt = pick('0123456789+−×='.split('')), dl = R(0, ms * 0.45);
        add(dl, ms - dl, (c, p) => { const q = r * (1 - io(p)), b = a + p * 2.6; if (i % 2) glyph(c, txt, at.x + Math.cos(b) * q, at.y + Math.sin(b) * q, 15 - 6 * p, col, b, Math.min(1, p * 4)); else glow(c, at.x + Math.cos(b) * q, at.y + Math.sin(b) * q, 8, col, Math.min(1, p * 4)); });
      }
      add(0, ms, (c, p, s) => { const r = 10 + 30 * io(p) + 3 * Math.sin(s * 50); glow(c, at.x, at.y, r * 1.5, '#7FF3FF', 0.7); glow(c, at.x, at.y, r * 0.8, '#FFF7B0', 0.95); if (label && p > 0.35) glyph(c, label, at.x, at.y, Math.min(30, 34 * out((p - 0.35) / 0.65)), '#FFE14D', 0, 1); });
    }
    function attack(kind, a, b, label) {
      if (calm) { ring(0, b.x, b.y, 40, '#FFE14D', 300); return 120; }
      if (kind === 'bolt') { flash(0, '#DFFBFF', 0.45, 160); lightning(0, a, b, Math.max(10, Math.hypot(b.x - a.x, b.y - a.y) * 0.08), 460, false); lightning(150, { x: b.x + 14, y: -10 }, b, 16, 300, true); return 130; }
      if (kind === 'disc') {
        const sign = /^[+−×:÷=<>]$/.test(label || '') ? label : pick(['+', '−', '×', ':']), d = 860;
        const at = p => { const q = p < 0.5 ? out(p * 2) : 1 - io((p - 0.5) * 2), up = Math.sin(TAU * p) * -46; return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q + up }; };
        add(0, d, (c, p, s) => {
          for (let i = 7; i > 0; i--) { const o = at(Math.max(0, p - i * 0.018)); glow(c, o.x, o.y, 26 - i * 2, '#C3A6FF', 0.28 - i * 0.03); }
          const o = at(p); glow(c, o.x, o.y, 40, '#C3A6FF', 0.7);
          c.save(); c.translate(o.x, o.y); c.rotate(s * 26); c.strokeStyle = '#fff'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 24, i * TAU / 3, i * TAU / 3 + 1.3); c.stroke(); } c.restore();
          glyph(c, sign, o.x, o.y, 38, '#FFE14D', s * 14, 1);
        });
        return d * 0.47;
      }
      if (kind === 'rain') {
        for (let i = 0; i < 11; i++) {
          const x = b.x + R(-54, 54), y = b.y + R(-26, 26), dl = i * 55, txt = String(Math.floor(R(0, 10))), col = HUES[i % HUES.length], px = R(22, 34);
          add(dl, 300, (c, p) => { const q = p * p, X = x + 90 * (q - 1), Y = -30 + (y + 30) * q; c.globalAlpha = 0.5; c.strokeStyle = col; c.lineWidth = px * 0.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - 34, Y - 52); c.stroke(); glyph(c, txt, X, Y, px, col, p * 6, 1); });
          ring(dl + 290, x, y, 24, col, 260, 5);
          for (let k = 0; k < 3; k++) shard(dl + 290, x, y, 'spark', 200, 80);
        }
        return 430;
      }
      if (kind === 'beam') {
        const L = Math.hypot(b.x - a.x, b.y - a.y) + 30, ang = Math.atan2(b.y - a.y, b.x - a.x);
        flash(0, '#fff', 0.5, 200);
        add(0, 900, (c, p, s) => {
          const w = (p < 0.12 ? p / 0.12 : p > 0.75 ? (1 - p) / 0.25 : 1) * (30 + 4 * Math.sin(s * 60)), l = L * Math.min(1, p / 0.16);
          c.translate(a.x, a.y); c.rotate(ang); c.lineCap = 'round';
          [['#FF8FC0', 1.35, 0.35], ['#FFB25C', 1.1, 0.6], ['#FFE14D', 0.85, 0.9], ['#7FF3FF', 0.55, 0.95], ['#FFFFFF', 0.3, 1]].forEach(([col, k, al]) => { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = Math.max(0.5, w * k); c.beginPath(); c.moveTo(0, 0); c.lineTo(l, 0); c.stroke(); });
          for (let i = 0; i < 6; i++) { const q = ((s * 2.4 + i / 6) % 1) * l; glyph(c, String((i * 7 + 3) % 10), q, Math.sin(q * 0.05 + s * 16 + i) * w * 0.62, 19, HUES[i % 6], s * 8, 1 - Math.max(0, p - 0.8) * 5); }
          c.globalAlpha = 1; glow(c, 0, 0, w * 1.5, '#FFF7B0', 0.9);
        });
        [260, 430, 600].forEach((t, i) => { ring(t, b.x, b.y, 60 + i * 14, i % 2 ? '#fff' : '#FFE14D'); for (let k = 0; k < 7; k++) shard(t, b.x, b.y, 'spark', 330, 40); });
        return 200;
      }
      // comet: the answer itself, thrown in an arc with a tail of light
      const d = 420, big = clamp(200 / Math.max(3, String(label || '★').length), 26, 46), at = p => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p - Math.sin(Math.PI * p) * 46 });
      add(0, d, (c, p) => {
        const q = p * p * 0.6 + p * 0.4;
        for (let i = 12; i > 0; i--) { const o = at(Math.max(0, q - i * 0.022)); glow(c, o.x, o.y, 26 - i * 1.6, i % 2 ? '#FFB25C' : '#FFE14D', 0.5 - i * 0.035); }
        const o = at(q); glow(c, o.x, o.y, 44, '#FFE14D', 0.8); glyph(c, label || '★', o.x, o.y, big, '#FF7A2A', Math.sin(p * 9) * 0.18, 1);
      });
      for (let i = 0; i < 10; i++) { const o = at(i / 10); add(i * 38, 420, (c, p) => { c.globalAlpha = 1 - p; starAt(c, o.x, o.y + 26 * p, 6 * (1 - p) + 1, HUES[i % 6], p * 5); }); }
      return d;
    }
    function impact(to, big) {
      if (calm) return;
      const k = big ? 1.5 : 1;
      add(0, 220, (c, p) => { glow(c, to.x, to.y, (40 + 60 * p) * k, '#fff', 1 - p); });
      // a comic burst behind the pieces
      const spikes = 11, sp = Array.from({ length: spikes * 2 }, (_, i) => (i % 2 ? R(20, 28) : R(48, 66)) * k), rot = R(0, 1);
      add(0, 260, (c, p) => { c.translate(to.x, to.y); c.rotate(rot); const z = 0.5 + 0.7 * out(p); c.globalAlpha = p > 0.6 ? (1 - p) / 0.4 : 1; [['#FF8A3D', 1.12], ['#FFE14D', 0.92], ['#fff', 0.55]].forEach(([col, m]) => { c.fillStyle = col; c.beginPath(); sp.forEach((r, i) => c.lineTo(Math.cos(i * Math.PI / spikes) * r * z * m, Math.sin(i * Math.PI / spikes) * r * z * m)); c.closePath(); c.fill(); }); });
      ring(0, to.x, to.y, 70 * k, '#fff', 420, 10); ring(90, to.x, to.y, 92 * k, '#7FF3FF', 480, 6);
      for (let i = 0; i < 9 * k; i++) shard(0, to.x, to.y, 'digit', 230 * k, 110);
      for (let i = 0; i < 6 * k; i++) shard(0, to.x, to.y, 'star', 250 * k, 90);
      for (let i = 0; i < 12 * k; i++) shard(0, to.x, to.y, 'spark', 380 * k, 40);
    }
    function loose(at, color, delay) {
      if (calm) return;
      const vx = R(20, 90), spin = R(5, 9), r = R(13, 19);
      add(delay || 0, 1150, (c, p, s) => {
        const x = at.x + vx * s, y = at.y - 150 * s + 130 * s * s; c.globalAlpha = p > 0.6 ? (1 - p) / 0.4 : 1; c.lineCap = 'round';
        // the loop opens into a wavy thread as it flies
        [['#17384A', 7], [color, 4]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 34; i++) { const q = i / 34, a = q * TAU * 2.2 * (1 - p) + s * spin, X = x + Math.cos(a) * r * (1 - p * 0.6) + (q - 0.5) * 90 * p, Y = y + Math.sin(a) * r * (1 - p * 0.4) + Math.sin(q * 9 + s * 8) * 7 * p; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); });
      });
    }
    function toss(a, b, color, blocked) {
      if (calm) return 150;
      const d = 440;
      add(0, d, (c, p, s) => {
        const x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p - Math.sin(Math.PI * p) * 60;
        c.strokeStyle = color; c.globalAlpha = 0.7; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 16; i++) { const q = Math.max(0, p - i * 0.02), X = a.x + (b.x - a.x) * q, Y = a.y + (b.y - a.y) * q - Math.sin(Math.PI * q) * 60 + Math.sin(i + s * 20) * 3; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); c.globalAlpha = 1;
        c.translate(x, y); c.rotate(-s * 12); c.fillStyle = color; c.strokeStyle = '#17384A'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 1.6; c.globalAlpha = 0.55; [-5, 0, 5].forEach(o => { c.beginPath(); c.ellipse(0, 0, 13, 5, o / 5, 0, TAU); c.stroke(); });
      });
      if (blocked) {
        add(d - 260, 760, (c, p, s) => { const r = 66 * out(Math.min(1, p * 4)); c.globalAlpha = (p > 0.6 ? (1 - p) / 0.4 : 1); const q = c.createRadialGradient(b.x, b.y, r * 0.4, b.x, b.y, r); q.addColorStop(0, 'rgba(127,243,255,.05)'); q.addColorStop(1, 'rgba(127,243,255,.6)'); c.fillStyle = q; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, r + Math.sin(s * 40) * 1.5, 0, TAU); c.fill(); c.stroke(); });
        for (let i = 0; i < 8; i++) shard(d, b.x + 46, b.y - 14, 'spark', 260, 40);
      } else for (let i = 0; i < 3; i++) add(d + i * 60, 620, (c, p, s) => { const an = s * 7 + i * TAU / 3; c.globalAlpha = 1 - p; glyph(c, pick(['?', '!']), b.x + Math.cos(an) * 34, b.y - 44 + Math.sin(an) * 10, 17, color, 0, 1 - p); });
      return d;
    }
    function float(text, at, color) {
      add(0, 1000, (c, p) => { const z = p < 0.18 ? 0.4 + 0.8 * (p / 0.18) : 1.2 - 0.2 * Math.min(1, (p - 0.18) / 0.15); glyph(c, text, clamp(at.x, 60, W - 60), at.y - 46 * out(p), 27 * z, color || '#FFE14D', 0, p > 0.7 ? (1 - p) / 0.3 : 1); });
    }
    function finale(at, color) {
      if (calm) return;
      flash(0, '#fff', 0.8, 420);
      for (let i = 0; i < 4; i++) ring(i * 110, at.x, at.y, 120 + i * 30, HUES[i], 640, 12);
      for (let i = 0; i < 6; i++) loose({ x: at.x + R(-30, 20), y: at.y + R(-20, 30) }, i % 2 ? color : '#fff', i * 70);
      for (let i = 0; i < 16; i++) shard(60, at.x, at.y, 'star', 420, 160);
      // the numbers go back into their places: 1 2 3 … 9 in a row
      const x0 = W * 0.16, dx = W * 0.68 / 8, y0 = H * 0.36;
      for (let i = 0; i < 9; i++) add(140 + i * 60, 1750 - i * 60, (c, p, s) => { const q = out(Math.min(1, p * 3.2)), X = at.x + (x0 + i * dx - at.x) * q, Y = at.y + (y0 - at.y) * q - Math.sin(Math.PI * q) * 40 + Math.sin(s * 7 + i * 0.7) * 5 * q; glow(c, X, Y, 24, HUES[i % 6], 0.55 * q); glyph(c, String(i + 1), X, Y, clamp(W / 17, 20, 38), HUES[i % 6], (1 - q) * 8, p > 0.85 ? (1 - p) / 0.15 : 1); });
      for (let i = 0; i < 46; i++) { const x = R(0, W), v = R(90, 190), col = pick(HUES), sw = R(8, 24), w = R(5, 9), dl = R(100, 700); add(dl, 1500, (c, p, s) => { c.globalAlpha = p > 0.8 ? (1 - p) * 5 : 1; c.translate(x + Math.sin(s * 4 + i) * sw, -10 + v * s); c.rotate(s * 6 + i); c.scale(1, Math.cos(s * 9 + i)); c.fillStyle = col; c.fillRect(-w / 2, -w / 3, w, w * 0.66); }); }
    }
    return { charge, attack, impact, loose, toss, float, finale, ring, clear: () => { list = []; } };
  }
  window.BattleFx = { make };
})();
