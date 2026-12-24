/* Toán ISA — ISA in 3D (user, 2026-11-29: "phần trang phục và robot ở trang chính có thể xoay 3d") and alive
 * (user, 2026-12-23: "làm mới với chất lượng hình ảnh và hoạt động tốt hơn").
 *
 * The picture itself is V.isaDraw (js/visuals.js), which draws ISA for any turn angle θ with what it wears; this file
 * moves it: the child drags sideways to spin ISA, and ISA breathes, blinks, looks at the finger, waves, hops and looks
 * around by itself. Every movement is worked out from the time, so spinning and gestures never jump into each other.
 *
 *   Isa3D.make({ mood, S, home, auto, walk, act, face }) → a .viz.viz-mascot element (same 200 × 224 frame as V.render('mascot'))
 *     home: after a spin ISA turns back to face the child (the home screen)
 *     auto: ISA turns slowly on its own until touched (the wardrobe)
 *     walk: ISA walks on the spot
 *     act:  an actor on a stage (the adventure's challenge): no dragging, no gestures of its own
 *     face: the angle ISA rests at (radians; 0 = facing the child)
 *   element.isa: { play(gesture), mood(m) } — gestures: wave, hop, look, charge, throw, joy, hurt
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  let uid = 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t * t * (3 - 2 * t);
  const inOut = (p, a, b) => ease(clamp(p / a, 0, 1)) * ease(clamp((1 - p) / b, 0, 1));   // up in the first part a, down in the last part b
  const mix = (a, b, k) => a + (b - a) * k;

  // each gesture: how long it takes (s) and what it adds to the resting pose q at the moment p (0…1), t seconds in
  const ACTS = {
    wave: { d: 2, f(q, p, t) { const k = inOut(p, 0.18, 0.2); q.arms[1] = mix(q.arms[1], 103 + 13 * Math.sin(t * 11), k); q.tilt += 5 * k; q.look.y -= 1.5 * k; } },
    hop: { d: 0.95, f(q, p) {
      if (p < 0.22) { const k = ease(p / 0.22); q.sq = 1 - 0.13 * k; q.arms = q.arms.map(a => mix(a, 30, k)); }
      else if (p < 0.72) { const k = (p - 0.22) / 0.5; q.y = -24 * 4 * k * (1 - k); q.sq = 1 + 0.07 * (1 - k); q.arms = q.arms.map(a => mix(a, 105, Math.min(1, k * 3))); q.mood = 'cheer'; }
      else { const k = (p - 0.72) / 0.28; q.sq = 1 - 0.12 * Math.sin(Math.PI * k) * (1 - k * 0.5); q.arms = q.arms.map(a => mix(105, a, ease(k))); q.mood = 'cheer'; }
    } },
    look: { d: 2.6, f(q, p) { const k = inOut(p, 0.2, 0.2), w = Math.sin(TAU * p); q.look.x += 4.5 * w * k; q.th += 0.28 * w * k; q.tilt += 4 * w * k; } },
    charge: { d: 0.42, f(q, p, t) { const k = ease(p); q.arms = [mix(q.arms[0], 80, k), mix(q.arms[1], 108, k)]; q.th -= 0.3 * k; q.sq = 1 - 0.08 * k; q.tilt -= 4 * k; q.y = 0.8 * Math.sin(t * 70) * k; } },
    throw: { d: 0.75, f(q, p) {
      const k = p < 0.18 ? ease(p / 0.18) : ease(clamp((1 - p) / 0.5, 0, 1));
      q.arms = [mix(q.arms[0], 78, k), mix(q.arms[1], 92, k)]; q.armF = [0, 0.55 * k]; q.th += 0.25 * k; q.sq = 1 + 0.05 * k; q.tilt += 6 * k; q.y = -5 * Math.sin(Math.PI * Math.min(1, p * 1.6)); q.mood = 'cheer';
    } },
    joy: { d: 1.5, f(q, p) { const h = Math.abs(Math.sin(TAU * p * 1.5)), k = inOut(p, 0.1, 0.12); q.y = -16 * h * k; q.sq = 1 + (h - 0.45) * 0.12 * k; q.arms = q.arms.map(a => mix(a, 106, k)); q.tilt += 6 * Math.sin(TAU * p * 1.5) * k; q.mood = 'cheer'; } },
    hurt: { d: 0.9, f(q, p) { const k = 1 - ease(p); q.th -= 0.2 * k; q.tilt -= 13 * k * Math.cos(p * 16); q.sq = 1 - 0.09 * k * Math.abs(Math.cos(p * 9)); q.arms = [mix(q.arms[0], 28, k), mix(q.arms[1], 28, k)]; q.mood = 'oops'; } },
  };
  const REST = { happy: [64, 64], think: [58, 100], cheer: [102, 102], oops: [22, 22] };

  // Writes a new picture into an SVG by changing the attributes that differ. (innerHTML threw away and made again every
  // element of ISA, up to 60 times a second: too much for an iPad.)
  const TAG = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>([^<]*)/g, ATTR = /([\w:-]+)="([^"]*)"/g, NS = 'http://www.w3.org/2000/svg';
  function patch(root, html) {
    const up = []; let at = { n: root, i: 0 }, m; TAG.lastIndex = 0;
    const close = () => { const c = at.n.children; while (c.length > at.i) at.n.lastElementChild.remove(); };
    while ((m = TAG.exec(html))) {
      if (m[1]) { close(); at = up.pop(); continue; }
      let e = at.n.children[at.i];
      if (!e || e.localName !== m[2]) { const x = document.createElementNS(NS, m[2]); if (e) e.replaceWith(x); else at.n.append(x); e = x; e._a = null; }
      if (e._a !== m[3]) {
        const was = e._k || {}, now = {}; let a; ATTR.lastIndex = 0; while ((a = ATTR.exec(m[3]))) { now[a[1]] = a[2]; if (was[a[1]] !== a[2]) e.setAttribute(a[1], a[2]); }
        for (const k in was) if (!(k in now)) e.removeAttribute(k); e._k = now; e._a = m[3];
      }
      if (m[5].trim() && e.textContent !== m[5]) e.textContent = m[5];
      at.i++; if (!m[4]) { up.push(at); at = { n: e, i: 0 }; }
    }
    close();
  }

  function make(o) {
    o = o || {};
    let mood = REST[o.mood] ? o.mood : 'happy';
    // the frame and the app's mascot styles come from V.render, so every size rule for ISA still applies
    const root = V.render('mascot', { mood }, {});
    const svg = root.querySelector('svg'); svg.innerHTML = '';
    const id = 'isa3d' + (++uid);
    const w = window.Adventure && Adventure.worn ? Object.values(Adventure.worn(o.S) || {}).filter(Boolean) : [];
    root.classList.add('isa3d');
    svg.style.overflow = 'visible';
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.getElementById('isa3d-css')) {
      const st = document.createElement('style'); st.id = 'isa3d-css';
      st.textContent = '.isa3d{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}';
      document.head.append(st);
    }

    const rest = o.face || 0;
    let th = rest, vel = 0, drag = null, moved = false, idleAt = performance.now();
    let act = null, nextAct = performance.now() + 2600;
    const look = { x: 0, y: 0 }, aim = { x: 0, y: 0, until: 0 };
    let arms = REST[mood].slice(), ant = 0, antV = 0, lastTh = th, lastY = 0;

    const draw = (now, dt) => {
      const t = now / 1000;
      const goal = REST[mood], k = 1 - Math.pow(0.0004, dt);
      arms = arms.map((a, i) => a + (goal[i] - a) * k);
      const far = now > aim.until;
      look.x += ((far ? 0 : aim.x) - look.x) * k; look.y += ((far ? 0 : aim.y) - look.y) * k;
      const q = { th, arms: arms.slice(), look: { x: look.x, y: look.y }, tilt: look.x * 0.7, y: 0, sq: 1 + 0.008 * Math.sin(TAU * t / 3.2), mood, armF: null };
      // arms swing a little with the breath, more when ISA cheers
      const sway = mood === 'cheer' ? 7 * Math.cos(TAU * t / 0.9) : 3 * Math.sin(TAU * t / 3.2);
      q.arms[0] += sway; q.arms[1] += mood === 'cheer' ? 7 * Math.cos(TAU * (t / 0.9 + 0.28)) : sway;
      if (act) {
        const s = (now - act.t0) / 1000, p = s / ACTS[act.name].d;
        if (p >= 1) act = null; else ACTS[act.name].f(q, p, s);
      }
      // the antenna is a spring: it swings when ISA turns, hops or lands
      const push = (q.th - lastTh) * -260 + (q.y - lastY) * 0.8;
      lastTh = q.th; lastY = q.y;
      const n = Math.max(1, Math.round(dt / 0.012)), h = dt / n;
      for (let i = 0; i < n; i++) { antV += (-ant * 190 - antV * 7) * h; ant += antV * h; }
      antV += push; ant = clamp(ant, -13, 13);
      patch(svg, V.isaDraw(q.th, q.mood, w, { id, walk: !!o.walk, t, pose: { arms: q.arms, armF: q.armF, look: q.look, tilt: q.tilt, y: q.y, sq: q.sq, ant } }));
    };
    if (reduce) patch(svg, V.isaDraw(th, mood, w, { id, animate: false })); else draw(performance.now(), 0.016);

    // the drawing loop: every frame while something moves fast, every second frame while ISA just stands there
    let raf = 0, tPrev = 0, seen = false, skip = false;
    const born = performance.now();
    const loop = t => {
      raf = 0;
      if (root.isConnected) seen = true; else if (seen || t - born > 8000) return;     // the screen was left
      const quick = drag || act || Math.abs(vel) > 0.02 || o.walk;
      if (!quick && (skip = !skip)) { raf = requestAnimationFrame(loop); return; }
      if (!drag && tPrev && t - tPrev < 24) { raf = requestAnimationFrame(loop); return; }   // about 30 pictures a second
      const dt = Math.min(0.05, tPrev ? (t - tPrev) / 1000 : 0.016); tPrev = t;
      if (drag) { /* the finger turns ISA */ }
      else if (Math.abs(vel) > 0.02) { th += vel * dt; vel *= Math.pow(0.04, dt); }
      else {
        vel = 0;
        const idle = t - idleAt;
        if (o.auto && !reduce) { if (idle > 2500) th += 0.55 * dt; }
        else if (idle > 1500) {
          // turn back to face the child, the short way round
          const goal = Math.round((th - rest) / TAU) * TAU + rest, diff = goal - th;
          th = Math.abs(diff) < 0.003 ? rest : th + diff * Math.min(1, dt * 4);
        }
      }
      if (reduce) { patch(svg, V.isaDraw(th, mood, w, { id, animate: false })); if (!drag && !vel && th === rest) return; }
      else {
        // left alone, ISA waves, looks round or hops now and then
        if (o.home && !act && !drag && !vel && t > nextAct) { play(['wave', 'look', 'hop', 'look', 'wave'][Math.floor(Math.random() * 5)]); nextAct = t + 4500 + Math.random() * 4500; }
        draw(t, dt);
      }
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) { tPrev = 0; raf = requestAnimationFrame(loop); } };
    function play(name) { if (!reduce && ACTS[name]) { act = { name, t0: performance.now() }; kick(); } }
    root.isa = { play, mood: m => { if (REST[m]) { mood = m; if (reduce) patch(svg, V.isaDraw(th, mood, w, { id, animate: false })); } } };

    if (!o.act) {
      root.style.touchAction = 'pan-y';
      root.style.cursor = 'grab';
      root.addEventListener('pointerdown', e => {
        drag = { x: e.clientX, t: performance.now() }; moved = false; vel = 0;
        try { root.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        kick();
      });
      root.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = e.clientX - drag.x, now = performance.now();
        if (Math.abs(dx) > 4) moved = true;
        const per = 1.8 / Math.max(60, root.getBoundingClientRect().width);   // a drag across ISA ≈ a half turn and more
        const nth = th + dx * per;
        const dt = Math.max(0.008, (now - drag.t) / 1000);
        vel = vel * 0.6 + ((nth - th) / dt) * 0.4;
        th = nth; drag.x = e.clientX; drag.t = now;
        kick();
      });
      const up = () => {
        if (!drag) return;
        if (performance.now() - drag.t > 90) vel = 0;
        vel = clamp(vel, -14, 14);
        drag = null; idleAt = performance.now() + (Math.abs(vel) > 0.5 ? 600 : 0); kick();
      };
      root.addEventListener('pointerup', up);
      root.addEventListener('pointercancel', up);
      // a spin is not a tap: the tap on ISA (it says hello, and hops) only counts when the finger did not move
      root.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } else play('hop'); }, true);
      // ISA's eyes follow the finger or the mouse anywhere on the screen
      const follow = e => {
        if (!root.isConnected) { if (seen) { document.removeEventListener('pointermove', follow); document.removeEventListener('pointerdown', follow); } return; }
        const r = root.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height * 0.4), d = Math.hypot(x, y) || 1, m = Math.min(1, d / 160);
        aim.x = 5 * x / d * m; aim.y = 3.5 * y / d * m; aim.until = performance.now() + 2200;
      };
      document.addEventListener('pointermove', follow, { passive: true });
      document.addEventListener('pointerdown', follow, { passive: true });
    }
    if (!reduce) kick();
    return root;
  }

  window.Isa3D = { make };
})();
