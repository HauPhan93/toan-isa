/* Toán ISA — ISA the rover in 3D (user, 2026-11-29: "phần trang phục và robot ở trang chính có thể xoay 3d").
 *
 * The rover of js/visuals.js rebuilt as a small 3D rig in the same soft vector style: each part has a place in plan
 * (x across, z front-to-back) and is drawn for the turn angle θ — volumes (treads, body, head) widen and narrow with
 * the angle and get a shaded side, flat details (face screen, ISA plate, wheels, glasses, badge…) sit on a face and
 * squash as it turns away, the back has its own details (vents, a speaker grill), and parts behind the body (arms,
 * wings, jetpack) swap in front of it when ISA turns round. The child drags sideways to spin ISA; it keeps spinning
 * a little after the finger lifts.
 *
 *   Isa3D.make({ mood, S, home, auto }) → a .viz.viz-mascot element (same 200 × 224 frame as V.render('mascot'))
 *     home: after a spin ISA turns back to face the child (the home screen)
 *     auto: ISA turns slowly on its own until touched (the wardrobe)
 *
 * The orange parts keep the fills #F47A2A / #E0651A so the paint chosen in the wardrobe recolours them (adventure.js).
 */
(function () {
  'use strict';
  const INK = '#1E3A4C', CYAN = '#5CE4D3', TEAL = '#12A39E', SUN = '#FFC93C', ORANGE = '#F47A2A', SKY = '#4DA3FF';
  const FONT = '"Nunito", -apple-system, "Segoe UI", sans-serif';
  const TAU = Math.PI * 2;
  let uid = 0;
  const n1 = v => Math.round(v * 10) / 10;
  const projX = (c, s, x, z) => 100 + x * c + z * s;           // where a plan point lands across the picture
  const depth = (c, s, x, z) => -x * s + z * c;                // how near it is (bigger = nearer the child)
  // half the width of a rounded box seen at the angle (plan half-sizes hw × hd, plan corner radius r)
  const halfW = (c, s, hw, hd, r) => (hw - r) * Math.abs(c) + (hd - r) * Math.abs(s) + r;
  // a flat piece of the front drawing laid on a plane: 2D x → plan x = x − 100, z = z0 + sweep · (x − ax)
  const plane = (c, s, z0, sweep, ax) => {
    const a = c + (sweep || 0) * s, e = 100 - 100 * c + z0 * s - (sweep || 0) * (ax || 0) * s;
    return `matrix(${a.toFixed(4)},0,0,1,${e.toFixed(2)},0)`;
  };
  // a piece that looks the same from every side, moved to where its plan point (x, z) lands
  const board = (c, s, x, z) => `translate(${n1(projX(c, s, x, z) - (100 + x))},0)`;
  const g = (tr, body, extra) => `<g transform="${tr}"${extra || ''}>${body}</g>`;

  // the end of a track seen from the front (centred on x = tc): shoes across the belt, the idler's rim in the middle
  const FRONT_TRACK = tc => [178, 184, 190, 196, 202].map(y => `<rect x="${tc - 11}" y="${y}" width="22" height="2.6" rx="1.3" fill="#56708A"/>`).join('')
    + `<rect x="${tc - 5}" y="179" width="10" height="24" rx="5" fill="#C9D6DE" stroke="#9AA9B3" stroke-width="2"/><rect x="${tc - 5}" y="189.5" width="10" height="3" fill="#9AA9B3"/>`;
  // the side of a track, drawn along u (back −34 … front +34): frame, drive sprocket, road roller, idler, shoes
  const SIDE_TRACK = (() => {
    let teeth = '';
    for (let i = 0; i < 20; i++) { const r = i % 2 ? 9.5 : 12.5, a = i * Math.PI / 10; teeth += (i ? 'L' : 'M') + (-20 + r * Math.cos(a)).toFixed(1) + ',' + (191 + r * Math.sin(a)).toFixed(1); }
    const shoes = [-24, -16, -8, 0, 8, 16, 24].map(u => `<rect x="${u - 2.5}" y="174.5" width="5" height="3" rx="1" fill="#56708A"/><rect x="${u - 2.5}" y="204.5" width="5" height="3" rx="1" fill="#56708A"/>`).join('');
    return `${shoes}<rect x="-22" y="184" width="44" height="14" rx="5" fill="#557086"/>
      <path d="${teeth}Z" fill="#9AA9B3"/><circle cx="-20" cy="191" r="8.5" fill="#C9D6DE"/><circle cx="-20" cy="191" r="3.5" fill="#3E5566"/>
      <circle cx="0" cy="199" r="6" fill="#C9D6DE" stroke="#9AA9B3" stroke-width="1.5"/><circle cx="0" cy="199" r="2" fill="#3E5566"/>
      <circle cx="20" cy="191" r="11" fill="#C9D6DE" stroke="#9AA9B3" stroke-width="2"/><circle cx="20" cy="191" r="3.5" fill="#3E5566"/>`;
  })();

  function draw(th, mood, worn, id) {
    const c = Math.cos(th), s = Math.sin(th);
    const front = c > 0.12, back = c < -0.12;
    const far = [], near = [];           // parts that go behind / in front of the body, by depth
    const has = k => worn.includes(k);
    const b = [];                        // what goes in the bobbing group, in painting order

    // arms (a little behind the shoulders, so they sit behind the body when ISA faces the child)
    const armAng = { happy: [32, -32], think: [30, -138], cheer: [150, -150], oops: [12, -12] }[mood] || [32, -32];
    [[-50, armAng[0]], [50, armAng[1]]].forEach(([x, deg], i) => {
      const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      const P = (lx, ly) => n1((lx * ca - ly * sa) * c) + ',' + n1(lx * sa + ly * ca);
      const wave = mood === 'cheer' ? ` class="viz-wave" style="transform-origin:0px 0px;animation-delay:${i * 0.25}s"` : '';
      const arm = `<g transform="translate(${n1(projX(c, s, x, -6))},128)"><g${wave}>
        <path d="M0,0 L${P(0, 27)}" stroke="#9AA9B3" stroke-width="9" stroke-linecap="round" fill="none"/>
        <path d="M${P(-7, 27)} Q${P(-10, 37)} ${P(-3, 40)} M${P(7, 27)} Q${P(10, 37)} ${P(3, 40)}" stroke="#7F909B" stroke-width="5" stroke-linecap="round" fill="none"/></g></g>`;
      (depth(c, s, x, -6) < 0 ? far : near).push({ d: depth(c, s, x, -6), svg: arm });
    });
    // what ISA wears on its back and wheels
    if (has('jet')) {
      [[-60, 30], [60, 150]].forEach(([x, x0]) => {
        const d = depth(c, s, x, -40);
        const t = `<rect x="${x0}" y="110" width="20" height="52" rx="9" fill="#C9D6DE" stroke="#3E5566" stroke-width="3"/><g class="isa-fire"><path d="M${x0 + 3} 164q7 22 14 0z" fill="#FF8A3D"/></g>`;
        (d < 0 ? far : near).push({ d, svg: g(board(c, s, x, -40), t) });
      });
    }
    if (has('fire')) {
      [[-40, '<path d="M60 200c-12-2-20 4-26 0 6-4 4-12 14-14z" fill="#FF8A3D"/><path d="M60 197c-8-1-12 2-16 0 4-3 3-7 9-8z" fill="#FFD84D"/>'],
       [40, '<path d="M140 200c12-2 20 4 26 0-6-4-4-12-14-14z" fill="#FF8A3D"/><path d="M140 197c8-1 12 2 16 0-4-3-3-7-9-8z" fill="#FFD84D"/>']].forEach(([x, f]) => {
        const d = depth(c, s, x, -10);
        (d < 0 ? far : near).push({ d, svg: g(board(c, s, x, -10), `<g class="isa-fire">${f}</g>`) });
      });
    }
    far.sort((p, q) => p.d - q.d).forEach(p => b.push(p.svg));

    // antenna (behind the head)
    b.push(`<line x1="100" y1="30" x2="100" y2="12" stroke="#8A9BA6" stroke-width="4" stroke-linecap="round"/>`);
    b.push(`<circle cx="100" cy="10" r="7.5" fill="${mood === 'cheer' ? SUN : ORANGE}" stroke="#FFFFFF" stroke-width="2"/>`);

    // treads: the further one first
    [-26, 26].map(x => ({ x, d: depth(c, s, x, 0) })).sort((p, q) => p.d - q.d).forEach(t => {
      const X = projX(c, s, t.x, 0), w = halfW(c, s, 14, 34, 6), tc = 100 + t.x;
      // a crawler track (user, 2026-11-29: front elevation 2 wheels, side elevation 3): seen from the side, the belt
      // with its shoes runs round the drive sprocket at the back, the idler at the front and a road roller under the
      // frame; seen from the front, the belt's shoes cross it and the idler's rim shows in the middle
      b.push(`<rect x="${n1(X - w)}" y="174" width="${n1(2 * w)}" height="34" rx="${n1(Math.min(w, 6 + 11 * Math.abs(s)))}" fill="#3E5566"/>`);
      const end = FRONT_TRACK(tc);
      if (front) b.push(g(plane(c, s, 34), end));
      if (back) b.push(g(plane(c, s, -34), end));
      const sx = t.x + Math.sign(t.x) * 14, facing = -Math.sign(t.x) * s;
      if (facing > 0.12) b.push(g(`matrix(${s.toFixed(4)},0,0,1,${n1(100 + sx * c)},0)`, SIDE_TRACK));
    });

    // neck + body
    b.push(`<rect x="88" y="92" width="24" height="16" rx="4" fill="#B7C4CC"/>`);
    const bw = halfW(c, s, 52, 38, 20), bx = n1(100 - bw), bW = n1(2 * bw);
    b.push(`<defs><clipPath id="${id}b"><rect x="${bx}" y="104" width="${bW}" height="76" rx="22"/></clipPath>
      <clipPath id="${id}h"><path d="${headPath(c, s)}"/></clipPath></defs>`);
    b.push(`<rect x="${bx}" y="104" width="${bW}" height="76" rx="22" fill="#E0651A"/>`);
    b.push(`<rect x="${bx}" y="104" width="${bW}" height="66" rx="22" fill="#F47A2A"/>`);
    // the side of the body that faces the child is a little darker
    const side = (hw, hd, y, h, clip, op) => {
      if (Math.abs(s) < 0.04) return '';
      const sx = s > 0 ? -hw : hw, x0 = projX(c, s, sx, -hd), x1 = projX(c, s, sx, hd);
      return `<rect x="${n1(Math.min(x0, x1))}" y="${y}" width="${n1(Math.abs(x1 - x0))}" height="${h}" fill="#000" opacity="${op}" clip-path="url(#${clip})"/>`;
    };
    b.push(side(52, 38, 104, 76, id + 'b', 0.13));
    if (front) b.push(g(plane(c, s, 38), `<rect x="58" y="110" width="34" height="8" rx="4" fill="#FFFFFF" opacity=".3"/>
      <rect x="70" y="124" width="60" height="28" rx="9" fill="#FFFFFF"/>
      <text x="100" y="139" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="800" fill="${TEAL}" letter-spacing="1.5" font-family='${FONT}'>ISA</text>
`));
    // armour: side plates on the front and the back, a belt round the waist, pads on the shoulders, a shield badge
    if (has('armor')) {
      const plates = '<path d="M50 116h10v42h-10z M140 116h10v42h-10z" fill="#C9D6DE" stroke="#8A9BA6" stroke-width="2" stroke-linejoin="round"/><circle cx="55" cy="124" r="1.8" fill="#8A9BA6"/><circle cx="55" cy="150" r="1.8" fill="#8A9BA6"/><circle cx="145" cy="124" r="1.8" fill="#8A9BA6"/><circle cx="145" cy="150" r="1.8" fill="#8A9BA6"/>';
      if (front) b.push(g(plane(c, s, 39), plates + '<path d="M100 106l8 3v5q0 5-8 8-8-3-8-8v-5z" fill="#5CE4D3" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>'));
      if (back) b.push(g(plane(c, s, -39), plates));
      const k = (bw + 1) / 53;
      b.push(g(`matrix(${k.toFixed(4)},0,0,1,${(100 - 100 * k).toFixed(2)},0)`, '<rect x="47" y="160" width="106" height="10" rx="4" fill="#B7C4CC" stroke="#8A9BA6" stroke-width="2"/>'));
      if (front) b.push(g(plane(c, s, 40), '<rect x="93" y="159" width="14" height="12" rx="3" fill="#FFC93C" stroke="#E8A90C" stroke-width="1.5"/>'));
      // shoulder pads: rounded caps that stay on the shoulders from every side
      [[-50, '<path d="M38 124q-2-20 18-22h14v22q-16-6-32 0z" fill="#DCE6EC" stroke="#8A9BA6" stroke-width="2.5" stroke-linejoin="round"/>'],
       [50, '<path d="M162 124q2-20-18-22h-14v22q16-6 32 0z" fill="#DCE6EC" stroke="#8A9BA6" stroke-width="2.5" stroke-linejoin="round"/>']]
        .map(([x, p]) => ({ d: depth(c, s, x, 0), x, p })).sort((p, q) => p.d - q.d)
        .forEach(({ x, p }) => { const kk = Math.max(0.55, Math.abs(c)); b.push(g(`translate(${n1(projX(c, s, x, 0))},0) scale(${kk.toFixed(3)},1) translate(${-(100 + x)},0)`, p)); });
    }
    if (front && has('badge')) b.push(g(plane(c, s, 41), '<circle cx="136" cy="142" r="10" fill="#FFC93C" stroke="#fff" stroke-width="2.5"/><path d="M136 136l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#fff"/>'));
    // the back: vents and a little battery light
    if (back) b.push(g(plane(c, s, -38), `<rect x="58" y="110" width="34" height="8" rx="4" fill="#FFFFFF" opacity=".25"/>
      ${[122, 134, 146].map(y => `<rect x="74" y="${y}" width="52" height="6" rx="3" fill="#FFFFFF" opacity=".4"/>`).join('')}
      <circle cx="100" cy="161" r="4" fill="${CYAN}" stroke="#FFFFFF" stroke-width="1.5"/>`));

    // head
    b.push(`<path d="${headPath(c, s)}" fill="#FFFFFF" stroke="#D3DFE5" stroke-width="2.5"/>`);
    b.push(side(46, 40, 26, 74, id + 'h', 0.06));
    if (front) {
      b.push(g(plane(c, s, 34), `<path d="M66,46 Q78,36 94,34" fill="none" stroke="#E9F1F4" stroke-width="5" stroke-linecap="round"/>`));
      b.push(g(plane(c, s, 40), face(mood) + (has('glasses') ? '<circle cx="86" cy="70" r="12.5" fill="#E8FBFF" fill-opacity=".18" stroke="#F2F5F8" stroke-width="3"/><circle cx="114" cy="70" r="12.5" fill="#E8FBFF" fill-opacity=".18" stroke="#F2F5F8" stroke-width="3"/><path d="M98.5 68q1.5-3 3 0M73.5 67H62M126.5 67H138" fill="none" stroke="#F2F5F8" stroke-width="3" stroke-linecap="round"/><path d="M79 64q3-4 8-4M107 64q3-4 8-4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>' : '')));
    }
    if (back) b.push(g(plane(c, s, -40), `<path d="M134,46 Q122,36 106,34" fill="none" stroke="#E9F1F4" stroke-width="5" stroke-linecap="round"/>
      <rect x="78" y="58" width="44" height="24" rx="12" fill="#E9F1F4" stroke="#D3DFE5" stroke-width="2"/>
      ${[88, 100, 112].map(x => `<circle cx="${x}" cy="70" r="2.6" fill="#B7C4CC"/>`).join('')}`));
    // ears: round bolts on the sides of the head
    [-46, 46].forEach(x => {
      const facing = -Math.sign(x) * s;
      if (facing > 0.08) b.push(`<ellipse cx="${n1(projX(c, s, x, 0))}" cy="74" rx="${n1(2 + 6 * facing)}" ry="9" fill="#B7C4CC" stroke="#FFFFFF" stroke-width="2"/>`);
    });
    // scarf: a band round the neck, its tail on the chest
    if (has('scarf')) {
      const k = Math.sqrt((44 * c) ** 2 + (40 * s) ** 2) / 44;
      b.push(g(`matrix(${k.toFixed(4)},0,0,1,${(100 - 100 * k).toFixed(2)},0)`, '<path d="M56 101q44 10 88 0v11q-44 10-88 0z" fill="#E04B4B" stroke="#B83232" stroke-width="2"/>'));
      if (front) b.push(g(plane(c, s, 40), '<path d="M118 109l16 30-12 3-12-30z" fill="#E04B4B" stroke="#B83232" stroke-width="2" stroke-linejoin="round"/>'));
    }
    // on top of the head
    if (has('star')) b.push('<path d="M100 -2l3.6 7.4 8.2 1.2-5.9 5.8 1.4 8.1-7.3-3.8-7.3 3.8 1.4-8.1-5.9-5.8 8.2-1.2z" fill="#FFC93C" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>');
    if (has('crown')) b.push('<path d="M76 34l6-14 9 10 9-14 9 14 9-10 6 14z" fill="#FFC93C" stroke="#E8A90C" stroke-width="2" stroke-linejoin="round"/>' + (front ? g(plane(c, s, 16), '<circle cx="100" cy="27" r="2.6" fill="#EC5C8F"/>') : '') + '<g class="isa-glow" fill="#FFE978"><path d="M24 70l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M178 54l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6z"/></g>');
    if (has('beanie')) {
      // the knitted hat hugs the head, so it widens and narrows with it; the bobble looks the same from every side
      const k = Math.sqrt((46 * c) ** 2 + (40 * s) ** 2) / 46;
      b.push(g(`matrix(${k.toFixed(4)},0,0,1,${(100 - 100 * k).toFixed(2)},0)`, '<path d="M54 54Q54 18 100 18Q146 18 146 54Z" fill="#E04B6A" stroke="#B8324F" stroke-width="2.5" stroke-linejoin="round"/><path d="M70 50Q72 30 86 24M100 50V22M130 50Q128 30 114 24" fill="none" stroke="#B8324F" stroke-width="2" stroke-linecap="round" opacity=".55"/><rect x="51" y="44" width="98" height="14" rx="7" fill="#F2F5F8" stroke="#C9D6DE" stroke-width="2"/><path d="M61 47v8M71 47v8M81 47v8M91 47v8M101 47v8M111 47v8M121 47v8M131 47v8M141 47v8" stroke="#C9D6DE" stroke-width="2" stroke-linecap="round"/>'));
      b.push('<circle cx="100" cy="14" r="9" fill="#F2F5F8" stroke="#C9D6DE" stroke-width="2"/><path d="M95 11l3 2M101 9l2 3M104 15l-3 1M96 17l2-2" stroke="#C9D6DE" stroke-width="1.6" stroke-linecap="round"/>');
    }

    near.sort((p, q) => p.d - q.d).forEach(p => b.push(p.svg));

    // what ISA is thinking or feeling (always seen from the front)
    if (mood === 'think') b.push(`<circle cx="156" cy="50" r="3.5" fill="#FFFFFF" stroke="#C9D6DE" stroke-width="1.5"/><circle cx="166" cy="37" r="5" fill="#FFFFFF" stroke="#C9D6DE" stroke-width="1.5"/><circle cx="181" cy="20" r="10" fill="#FFFFFF" stroke="#C9D6DE" stroke-width="1.5"/><text x="181" y="21" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="800" fill="${TEAL}" font-family='${FONT}'>?</text>`);

    const shadow = `<ellipse cx="100" cy="213" rx="${n1(halfW(c, s, 64, 46, 30))}" ry="7" fill="#1E3A4C" opacity=".12"/>`;
    return `${shadow}<g class="viz-bob">${b.join('')}</g>`;
  }
  // the dome of the head, as wide as it looks at the angle
  function headPath(c, s) {
    const h = Math.sqrt((46 * c) ** 2 + (40 * s) ** 2), L = n1(100 - h), R = n1(100 + h);
    return `M${L},92 L${L},72 A${n1(h)},44 0 0 1 ${R},72 L${R},92 Q${R},99 ${n1(R - 7)},99 L${n1(L + 7)},99 Q${L},99 ${L},92 Z`;
  }
  // the face screen, eyes and mouth (the same faces as the flat rover)
  function face(mood) {
    let e;
    if (mood === 'cheer') e = `<path d="M79,74 Q86,62 93,74 M107,74 Q114,62 121,74" fill="none" stroke="${CYAN}" stroke-width="4.5" stroke-linecap="round"/>`;
    else if (mood === 'oops') e = `<path d="M80,66 L91,74 M80,74 L91,66 M109,66 L120,74 M109,74 L120,66" fill="none" stroke="${CYAN}" stroke-width="3.5" stroke-linecap="round"/>`;
    else if (mood === 'think') e = `<g class="viz-blink"><circle cx="90" cy="67" r="5.5" fill="${CYAN}"/><circle cx="118" cy="67" r="5.5" fill="${CYAN}"/><circle cx="92" cy="65" r="1.8" fill="#fff"/><circle cx="120" cy="65" r="1.8" fill="#fff"/></g>`;
    else e = `<g class="viz-blink"><circle cx="86" cy="70" r="6.5" fill="${CYAN}"/><circle cx="114" cy="70" r="6.5" fill="${CYAN}"/><circle cx="88.5" cy="67.5" r="2" fill="#fff"/><circle cx="116.5" cy="67.5" r="2" fill="#fff"/></g>`;
    const mouth = mood === 'oops' ? `<circle cx="100" cy="91" r="3.2" fill="none" stroke="${INK}" stroke-width="2.4"/>`
      : mood === 'think' ? `<line x1="94" y1="91" x2="106" y2="90" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
        : `<path d="${mood === 'cheer' ? 'M91,88 Q100,97 109,88' : 'M93,89 Q100,94 107,89'}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    return `<rect x="62" y="56" width="76" height="28" rx="14" fill="${INK}"/>${e}${mouth}`;
  }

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
    let th = 0, last = null;
    const paint = () => { const k = n1(th * 100); if (k === last) return; last = k; svg.innerHTML = draw(th, mood, w, id); };
    paint();
    if (!document.getElementById('isa3d-css')) {
      const st = document.createElement('style'); st.id = 'isa3d-css';
      st.textContent = '.isa3d .isa-fire{animation:isaFire3 .35s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}@keyframes isaFire3{to{transform:scaleX(1.25);opacity:.8}}.isa3d .isa-glow{animation:isaGlow3 1.6s ease-in-out infinite}@keyframes isaGlow3{50%{opacity:.25}}.isa3d{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}@media (prefers-reduced-motion:reduce){.isa3d .isa-fire,.isa3d .isa-glow{animation:none}}';
      document.head.append(st);
    }

    // spinning: drag sideways; the spin carries on a little and slows down
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      paint();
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

  window.Isa3D = { make, _draw: draw };
})();
