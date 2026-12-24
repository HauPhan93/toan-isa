/* Toán ISA — the effects of the adventure's challenge (user, 2026-12-23: "cần hiệu ứng đánh Rối Số tốt hơn, nhìn sinh động
 * hơn", then "nên bắn ra bong bóng để thân thiện hơn với trẻ nhỏ"): ISA blows soap bubbles, nothing burns, flashes or shakes.
 *
 * One canvas laid over the arena; everything on it is a "spark" { t0, d, f(ctx, p, s) } drawn from its own time, so the
 * canvas only runs while something is on screen. The bubble itself is drawn once (skins) and then only copied.
 *
 *   const fx = BattleFx.make(arena);
 *   fx.charge(at, label, ms)            a bubble grows at ISA's hand
 *   fx.attack(kind, from, to, label)    → ms until it lands; kinds: big (the answer inside), stream, spin, shower, storm
 *   fx.impact(to, big, r)               a bubble closes round the Tangler (r: its size), lifts it and pops
 *   fx.loose(at, color)                 a measuring tape comes off the Tangler and floats away in a bubble
 *   fx.toss(from, to, color, blocked)   the Tangler's ball of yarn after a wrong answer → ms until it lands
 *   fx.float(text, at, color)           a short text rising from a spot
 *   fx.finale(at, color)                the Tangler comes undone: 1 2 3 … 9 line up in bubbles, bubbles rise everywhere
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), out = p => 1 - Math.pow(1 - p, 3), io = p => p * p * (3 - 2 * p);
  const HUES = ['#FFE14D', '#7FF3FF', '#FF8FC0', '#A8F08A', '#C3A6FF', '#FFB25C'];
  const FONT = '"Fredoka", "Nunito", sans-serif';

  // A soap bubble like the real ones: clear in the middle, a rim of shifting pink, gold, green, blue and violet, a
  // curved window of light at the top left and a fainter one opposite. Four skins with the colours turned round.
  let skins = null;
  const SK = 256, SR = 118;
  function drawSkins() {
    const cv = () => { const c = document.createElement('canvas'); c.width = c.height = SK; const g = c.getContext('2d'); g.translate(SK / 2, SK / 2); return [c, g]; };
    skins = [0, 1, 2, 3].map(v => {
      const [c, g] = cv(), [t, q] = cv(), disc = (k, r) => { k.beginPath(); k.arc(0, 0, r, 0, TAU); };
      ['255,120,200', '255,214,90', '120,240,170', '90,210,255', '170,130,255', '255,150,170'].forEach((col, i) => {
        const a = i * TAU / 6 + v * 1.7, x = Math.cos(a) * SR * 0.86, y = Math.sin(a) * SR * 0.86, r = q.createRadialGradient(x, y, 0, x, y, SR * 0.8);
        r.addColorStop(0, `rgba(${col},.95)`); r.addColorStop(1, `rgba(${col},0)`); q.fillStyle = r; disc(q, SR); q.fill();
      });
      q.globalCompositeOperation = 'destination-in';
      const m = q.createRadialGradient(0, 0, SR * 0.5, 0, 0, SR); m.addColorStop(0, 'rgba(0,0,0,.1)'); m.addColorStop(0.55, 'rgba(0,0,0,.3)'); m.addColorStop(1, 'rgba(0,0,0,.95)'); q.fillStyle = m; q.fillRect(-SK, -SK, SK * 2, SK * 2);
      const b = g.createRadialGradient(0, 0, SR * 0.2, 0, 0, SR); b.addColorStop(0, 'rgba(255,255,255,.1)'); b.addColorStop(0.75, 'rgba(255,255,255,.2)'); b.addColorStop(1, 'rgba(255,255,255,.6)');
      g.fillStyle = b; disc(g, SR); g.fill(); g.drawImage(t, -SK / 2, -SK / 2);
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(40,70,120,.35)'; g.lineWidth = 3; disc(g, SR + 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; disc(g, SR - 1); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 17; g.beginPath(); g.arc(0, 0, SR * 0.74, 3.5, 4.35); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(Math.cos(4.68) * SR * 0.74, Math.sin(4.68) * SR * 0.74, 8, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, SR * 0.78, 0.45, 1.15); g.stroke();
      // halved twice for the little ones: shrinking the big picture in one go leaves a jagged rim
      const half = src => { const d = document.createElement('canvas'); d.width = d.height = src.width / 2; const k = d.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(src, 0, 0, d.width, d.height); return d; };
      const m1 = half(c), m2 = half(m1); return [c, m1, m2, half(m2)];
    });
  }

  function make(arena) {
    if (!skins) drawSkins();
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
      if (!cv.isConnected) { list = []; cv.width = cv.height = 0; return; }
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
    // one bubble: v its skin, a its opacity, s its time (it wobbles), text what it carries
    const bubble = (c, x, y, r, v, a, s, text) => {
      if (r <= 0.5) return;
      const w = 0.045 * Math.sin((s || 0) * 11 + v * 2), z = r * SK / (2 * SR), px = z * 2 * dpr;
      if (text) glyph(c, text, x, y + r * 0.04, Math.min(r * 1.15, r * 2.7 / Math.max(1, text.length)), '#FF7A2A', w, a);
      c.save(); c.translate(x, y); c.scale(1 + w, 1 - w); c.globalAlpha = a == null ? 1 : a; c.drawImage(skins[v & 3][px > 150 ? 0 : px > 72 ? 1 : px > 36 ? 2 : 3], -z, -z, z * 2, z * 2); c.restore();
    };
    // it pops: the film breaks into short arcs and a few drops
    const pop = (delay, x, y, r, v) => {
      const n = r > 40 ? 14 : 8, rot = R(0, 1);
      add(delay, r > 40 ? 460 : 300, (c, p) => {
        c.globalAlpha = 1 - p; c.lineCap = 'round'; const q = r * (1 + 0.45 * out(p));
        for (let i = 0; i < n; i++) {
          const a = rot + i * TAU / n; c.strokeStyle = i % 3 ? '#fff' : HUES[(i + v) % 6]; c.lineWidth = Math.max(1, r * 0.09 * (1 - p)); c.beginPath(); c.arc(x, y, q, a, a + 0.24 * (1 - p)); c.stroke();
          c.fillStyle = i % 2 ? '#fff' : HUES[(i + v) % 6]; c.beginPath(); c.arc(x + Math.cos(a + 0.2) * q * 1.18, y + Math.sin(a + 0.2) * q * 1.18 + 16 * p * p, Math.max(0.5, Math.min(5, r * 0.11) * (1 - p)), 0, TAU); c.fill();
        }
      });
    };
    // a free bubble rising with a sway, then popping by itself
    const rise = (delay, x, y, r, text, up) => {
      const v = Math.floor(R(0, 4)), vx = R(-34, 34), vy = up || R(55, 120), d = R(800, 1400), ph = R(0, TAU), at = s => ({ x: x + vx * s + Math.sin(s * 3.4 + ph) * 9, y: y - vy * s });
      add(delay, d, (c, p, s) => { const o = at(s); bubble(c, o.x, o.y, r * Math.min(1, 0.35 + p * 5), v, 1, s, text); });
      const e = at(d / 1000); pop(delay + d, e.x, e.y, r, v);
    };
    // a bubble blown from a to b along a soft curve; it grows on the way and may pop where it lands
    const blow = (delay, d, a, b, r0, r1, arc, text, bursts) => {
      const v = Math.floor(R(0, 4)), ph = R(0, TAU);
      add(delay, d, (c, p, s) => { const q = out(p) * 0.45 + p * 0.55; bubble(c, a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q - Math.sin(Math.PI * q) * arc + Math.sin(s * 8 + ph) * 5 * Math.sin(Math.PI * p), r0 + (r1 - r0) * out(p), v, Math.min(1, p * 8), s, text); });
      if (bursts) pop(delay + d, b.x, b.y, r1, v);
    };
    // little stars thrown out of a point, falling softly
    const twinkle = (delay, x, y, v, up) => {
      const a = R(0, TAU), sp = R(0.35, 1) * v, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp - (up || 60), px = R(6, 11), col = pick(HUES), rot = R(-5, 5);
      add(delay, R(620, 1050), (c, p, s) => { c.globalAlpha = p > 0.6 ? (1 - p) / 0.4 : 1; starAt(c, x + vx * s, y + vy * s + 240 * s * s, px, col, rot * s); });
    };

    /* ---- the moves ---- */
    function charge(at, label, ms) {
      if (calm) return;
      ms = ms || 400;
      for (let i = 0; i < 7; i++) { const a = R(-2.6, -0.5), r = R(26, 60), z = R(4, 9), dl = R(0, ms * 0.6); add(dl, 420, (c, p, s) => bubble(c, at.x + Math.cos(a) * r * out(p), at.y + Math.sin(a) * r * out(p), z * Math.min(1, p * 4), i, 1 - p * p, s)); }
      add(0, ms, (c, p, s) => bubble(c, at.x, at.y, 5 + (label ? 27 : 15) * io(p), 0, 1, s * 1.6, p > 0.3 ? label : ''));
    }
    function attack(kind, a, b, label) {
      if (calm) { ring(0, b.x, b.y, 40, '#FFE14D', 300); return 120; }
      const near = (dx, dy) => ({ x: b.x + R(-dx, dx), y: b.y + R(-dy, dy) });
      // a stream of little bubbles
      if (kind === 'stream') { for (let i = 0; i < 18; i++) blow(i * 38, 600 + R(-60, 60), a, near(34, 34), R(4, 7), R(9, 21), R(10, 70), '', true); return 640; }
      // the operation's sign in a bubble, five little ones circling it
      if (kind === 'spin') {
        const sign = /^[+−×:÷=<>]$/.test(label || '') ? label : pick(['+', '−', '×', ':']), d = 800;
        add(0, d, (c, p, s) => {
          const q = io(p), x = a.x + (b.x - a.x) * q, y = a.y + (b.y - a.y) * q - Math.sin(TAU * p) * 34, r = 20 + 12 * out(p);
          for (let i = 0; i < 5; i++) { const w = s * 7 + i * TAU / 5; bubble(c, x + Math.cos(w) * (r + 17), y + Math.sin(w) * (r + 17) * 0.8, 8, i, 1, s); }
          bubble(c, x, y, r, 2, 1, s, sign);
        });
        return d;
      }
      // numbers drift down in their bubbles
      if (kind === 'shower') {
        for (let i = 0; i < 12; i++) { const e = near(50, 28), r = R(13, 21); blow(i * 48, 640, { x: e.x + R(-60, 10), y: -26 }, e, r * 0.8, r, 0, String(Math.floor(R(0, 10))), true); }
        return 660;
      }
      // the last one: a storm of bubbles and a giant one with the answer
      if (kind === 'storm') {
        for (let i = 0; i < 34; i++) blow(i * 22, 700 + R(-80, 120), a, near(70, 60), R(5, 9), R(10, 28), R(-40, 100), '', true);
        blow(120, 780, a, b, 24, 50, 40, label || '★', false);
        return 900;
      }
      // the answer itself in a big bubble, a few little ones behind
      blow(0, 700, a, b, 30, 38, 44, label || '★', false);
      for (let i = 0; i < 7; i++) blow(70 + i * 50, 640, a, near(30, 30), 4, R(6, 12), R(20, 70), '', true);
      return 700;
    }
    // the Tangler is caught in a bubble that lifts it a little, wobbles and pops (.roi.hit in js/adventure.js moves with it)
    function impact(to, big, r) {
      if (calm) return;
      r = r || 60; const k = big ? 1.5 : 1, d = 700;
      add(0, d, (c, p, s) => bubble(c, to.x, to.y - 18 * Math.sin(Math.PI * p), r * (p < 0.2 ? 0.55 + 0.45 * out(p / 0.2) : 1 + 0.05 * Math.sin(p * 9)), 1, Math.min(1, p * 6), s * 1.4));
      pop(d, to.x, to.y, r, 1);
      for (let i = 0; i < 6 * k; i++) rise(i * 40, to.x + R(-r, r), to.y + R(-r * 0.4, r * 0.8), R(6, 15));
      for (let i = 0; i < 5 * k; i++) rise(d + i * 50, to.x + R(-r, r) * 0.7, to.y + R(-20, 20), R(14, 19), String(Math.floor(R(0, 10))));
      for (let i = 0; i < 9 * k; i++) twinkle(d, to.x, to.y, 210 * k, 90);
    }
    function loose(at, color, delay) {
      if (calm) return;
      const vx = R(-30, 60), v = Math.floor(R(0, 4)), d = 1500, at2 = s => ({ x: at.x + vx * s + Math.sin(s * 4) * 10, y: at.y - 92 * s });
      add(delay || 0, d, (c, p, s) => {
        const o = at2(s), r = 23 * Math.min(1, 0.4 + p * 5);
        [['#8A5A48', 6.5], [color, 4.6], ['#7A5240', 2]].forEach(([col, w], n) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = n < 2 ? 'round' : 'butt'; c.setLineDash(n < 2 ? [] : [1, 4]); c.beginPath(); for (let i = 0; i <= 34; i++) { const q = i / 34, a = q * TAU * 2.2 + s * 3, z = r * (0.25 + 0.4 * q); i ? c.lineTo(o.x + Math.cos(a) * z, o.y + Math.sin(a) * z) : c.moveTo(o.x + Math.cos(a) * z, o.y + Math.sin(a) * z); } c.stroke(); });
        bubble(c, o.x, o.y, r, v, 1, s);
      });
      const e = at2(d / 1000); pop((delay || 0) + d, e.x, e.y, 23, v);
    }
    function toss(a, b, color, blocked) {
      if (calm) return 150;
      const d = 440, me = b;
      if (blocked) b = { x: b.x + 62, y: b.y - 16 };   // it stops at the skin of the shield
      add(0, d, (c, p, s) => {
        const x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p - Math.sin(Math.PI * p) * 60;
        c.strokeStyle = color; c.globalAlpha = 0.7; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 16; i++) { const q = Math.max(0, p - i * 0.02), X = a.x + (b.x - a.x) * q, Y = a.y + (b.y - a.y) * q - Math.sin(Math.PI * q) * 60 + Math.sin(i + s * 20) * 3; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); c.globalAlpha = 1;
        c.translate(x, y); c.rotate(-s * 12); c.fillStyle = color; c.strokeStyle = '#5B2434'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 1.6; c.globalAlpha = 0.55; [-5, 0, 5].forEach(o => { c.beginPath(); c.ellipse(0, 0, 13, 5, o / 5, 0, TAU); c.stroke(); });
      });
      if (blocked) {
        add(d - 260, 760, (c, p, s) => bubble(c, me.x, me.y, 66 * out(Math.min(1, p * 4)), 3, p > 0.7 ? (1 - p) / 0.3 : 1, s * 1.5));
        for (let i = 0; i < 6; i++) rise(d, b.x + R(-10, 16), b.y + R(-24, 24), R(5, 11));
      } else for (let i = 0; i < 3; i++) add(d + i * 60, 620, (c, p, s) => { const an = s * 7 + i * TAU / 3; c.globalAlpha = 1 - p; glyph(c, pick(['?', '!']), b.x + Math.cos(an) * 34, b.y - 44 + Math.sin(an) * 10, 17, color, 0, 1 - p); });
      return d;
    }
    function float(text, at, color) {
      add(0, 1000, (c, p) => { const z = p < 0.18 ? 0.4 + 0.8 * (p / 0.18) : 1.2 - 0.2 * Math.min(1, (p - 0.18) / 0.15); glyph(c, text, clamp(at.x, 60, W - 60), at.y - 46 * out(p), 27 * z, color || '#FFE14D', 0, p > 0.7 ? (1 - p) / 0.3 : 1); });
    }
    function finale(at, color) {
      if (calm) return;
      size();
      for (let i = 0; i < 4; i++) loose({ x: at.x + R(-30, 20), y: at.y + R(-20, 30) }, color, i * 110);
      for (let i = 0; i < 14; i++) twinkle(60, at.x, at.y, 300, 150);
      // the numbers go back into their places: 1 2 3 … 9 in a row, each in its bubble, popping one after the other
      const x0 = W * 0.14, dx = W * 0.72 / 8, y0 = H * 0.6, r = clamp(W / 23, 15, 30);
      for (let i = 0; i < 9; i++) {
        add(140 + i * 60, 1500 + i * 20, (c, p, s) => { const q = out(Math.min(1, p * 2.6)); bubble(c, at.x + (x0 + i * dx - at.x) * q, at.y + (y0 - at.y) * q - Math.sin(Math.PI * q) * 40 + Math.sin(s * 5 + i * 0.7) * 5 * q, r, i, 1, s, String(i + 1)); });
        pop(1640 + i * 80, x0 + i * dx, y0, r, i);
      }
      // and bubbles rise all over the arena
      for (let i = 0; i < 34; i++) rise(R(0, 1300), R(0, W), H + 16, R(6, 22), '', R(120, 230));
    }
    return { charge, attack, impact, loose, toss, float, finale, ring, clear: () => { list = []; } };
  }
  window.BattleFx = { make };
})();
