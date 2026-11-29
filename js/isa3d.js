/* Toán ISA — ISA in 3D (user, 2026-11-29: "phần trang phục và robot ở trang chính có thể xoay 3d").
 *
 * The picture itself is V.isaDraw (js/visuals.js), which draws ISA for any turn angle θ with what it wears; this file
 * only turns it: the child drags sideways to spin ISA, and it keeps spinning a little after the finger lifts.
 *
 *   Isa3D.make({ mood, S, home, auto, walk }) → a .viz.viz-mascot element (same 200 × 224 frame as V.render('mascot'))
 *     home: after a spin ISA turns back to face the child (the home screen)
 *     auto: ISA turns slowly on its own until touched (the wardrobe)
 *     walk: ISA walks on the spot
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  let uid = 0;

  function make(o) {
    o = o || {};
    const mood = ['happy', 'think', 'cheer', 'oops'].includes(o.mood) ? o.mood : 'happy';
    // the frame and the app's mascot styles come from V.render, so every size rule for ISA still applies
    const root = V.render('mascot', { mood }, {});
    const svg = root.querySelector('svg');
    const id = 'isa3d' + (++uid);
    const worn = () => (window.Adventure && Adventure.worn ? Object.values(Adventure.worn(o.S) || {}).filter(Boolean) : []);
    const w = worn();
    root.classList.add('isa3d');
    svg.style.overflow = 'visible';
    let th = 0;
    // while ISA turns it is redrawn every frame, with its animations worked out from the time (CSS animations would
    // restart each frame); standing still it is drawn once and the CSS animations run
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paint = still => {
      svg.innerHTML = V.isaDraw(th, mood, w, { id, walk: !!o.walk, t: still ? null : (reduce ? 0 : performance.now() / 1000) });
    };
    paint(true);
    if (!document.getElementById('isa3d-css')) {
      const st = document.createElement('style'); st.id = 'isa3d-css';
      st.textContent = '.isa3d{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}';
      document.head.append(st);
    }
    if (o.walk) root.classList.add('isa-walk');

    // spinning: drag sideways; the spin carries on a little and slows down
    let vel = 0, drag = null, moved = false, idleAt = performance.now(), raf = 0, tPrev = 0;
    let seen = false;
    const loop = t => {
      raf = 0;
      if (root.isConnected) seen = true; else if (seen) return;     // the screen was left
      const dt = Math.min(0.05, tPrev ? (t - tPrev) / 1000 : 0.016); tPrev = t;
      let more = true;
      if (drag) { /* the finger turns ISA */ }
      else if (Math.abs(vel) > 0.02) { th += vel * dt; vel *= Math.pow(0.04, dt); }
      else {
        vel = 0;
        const idle = t - idleAt;
        if (o.auto && !reduce) { if (idle > 2500) th += 0.55 * dt; }
        else if (o.home) {
          // turn back to face the child, the short way round
          const goal = Math.round(th / TAU) * TAU, diff = goal - th;
          if (Math.abs(diff) < 0.003) { th = 0; more = false; } else if (idle > 1500) th += diff * Math.min(1, dt * 4);
        } else more = false;
      }
      paint(!more);
      if (more) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) { tPrev = 0; raf = requestAnimationFrame(loop); } };
    root.style.touchAction = 'pan-y';
    root.style.cursor = 'grab';
    root.addEventListener('pointerdown', e => {
      drag = { x: e.clientX, t: performance.now(), th }; moved = false; vel = 0;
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
      paint();
    });
    const up = () => {
      if (!drag) return;
      if (performance.now() - drag.t > 90) vel = 0;
      vel = Math.max(-14, Math.min(14, vel));
      drag = null; idleAt = performance.now() + (Math.abs(vel) > 0.5 ? 600 : 0); kick();
    };
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    // a spin is not a tap: the tap on ISA (it says hello) only counts when the finger did not move
    root.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    if (o.auto && !reduce) kick();
    return root;
  }

  window.Isa3D = { make };
})();
