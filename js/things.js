/* Drawn things for the maths pictures (user, 2026-12-26: "hoạt ảnh học hay icon lúc làm bài cần được xem sét"): fruit, sweets,
 * animals, toys in one style with small faces, in place of the device's emoji, which stood still and looked different on
 * every device. js/visuals.js draws them wherever a picture asks for an emoji found here; any other emoji stays as it was.
 *
 *   Things.has(emoji), Things.svg(emoji)   the drawing, centred on 0,0 in a box of about 40 × 40
 *   Things.count(root, toys)               tapping these toys numbers them 1, 2, 3 …
 *   Things.cheer(el)                       every toy inside el smiles and hops, one after another
 *   Things.party(kind, from, n)            a handful of things float up from an element (a right answer)
 *   Things.fly(from, to, then)             a star flies from one element to another
 * Light on the iPad: toys stand still except one that hops now and then; everything moves by transform only and is removed after.
 */
(function () {
  'use strict';
  const INK = '#3B2A3F', f = v => Math.round(v * 10) / 10;
  const P = (d, fill, x) => `<path d="${d}" fill="${fill}"${x ? ' ' + x : ''}/>`, C = (x, y, r, fill, a) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${a ? ' ' + a : ''}/>`, O = (x, y, rx, ry, fill, a) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${a ? ' ' + a : ''}/>`;
  const NS = 'stroke="none"', L = (d, w, c) => `<path d="${d}" fill="none"${w ? ` stroke-width="${w}"` : ''}${c ? ` stroke="${c}"` : ''}/>`;
  const G = (out, s, w) => `<g stroke="${out}" stroke-width="${w || 1.7}" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
  const shine = (x, y, rx, ry, r) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".5" stroke="none" transform="rotate(${r || -30} ${x} ${y})"/>`;
  // eyes, a smile, cheeks; the closed happy eyes (.e2) show when the toy cheers
  function face(x, y, k, o) {
    k = k || 1; o = o || {}; const g = (o.gap || 5.4) * k, r = 2 * k, ck = o.cheek || '#FF8FA3';
    return `<g stroke="none"><g class="e1">${C(f(x - g), y, f(r), INK)}${C(f(x + g), y, f(r), INK)}${C(f(x - g + 0.7 * k), f(y - 0.7 * k), f(0.7 * k), '#fff')}${C(f(x + g + 0.7 * k), f(y - 0.7 * k), f(0.7 * k), '#fff')}</g>`
      + `<g class="e2" fill="none" stroke="${INK}" stroke-width="${f(1.4 * k)}" stroke-linecap="round"><path d="M${f(x - g - 2 * k)},${f(y + 0.8 * k)}q${f(2 * k)},${f(-3 * k)} ${f(4 * k)},0M${f(x + g - 2 * k)},${f(y + 0.8 * k)}q${f(2 * k)},${f(-3 * k)} ${f(4 * k)},0"/></g>`
      + O(f(x - g - 2.6 * k), f(y + 3.2 * k), f(2.1 * k), f(1.3 * k), ck, 'opacity=".7"') + O(f(x + g + 2.6 * k), f(y + 3.2 * k), f(2.1 * k), f(1.3 * k), ck, 'opacity=".7"')
      + (o.mouth === false ? '' : `<path d="M${f(x - 2.3 * k)},${f(y + 2.6 * k)}q${f(2.3 * k)},${f(3 * k)} ${f(4.6 * k)},0" fill="none" stroke="${INK}" stroke-width="${f(1.4 * k)}" stroke-linecap="round"/>`) + '</g>';
  }
  const LEAF = (x, y) => P(`M${x},${y} q6,-7 12,-2 q-5,6 -12,2Z`, '#6CC04A', 'stroke="#3E8B2D"');
  const STEM = 'M0,-9 Q0,-15 2.5,-18';
  const apple = (a, b, out) => G(out, P('M0,-9 C-5,-14 -18,-12 -18,2 C-18,13 -9,19 -4,18 Q0,16.6 4,18 C9,19 18,13 18,2 C18,-12 5,-14 0,-9Z', a) + O(9, 9, 6, 7, b, `opacity=".5" ${NS}`) + L(STEM, 2.2, '#7A4A2A') + LEAF(2, -12)) + shine(-10, -4, 2.6, 4.6, 30) + face(0, 4);
  const round = (a, b, out, extra) => G(out, C(0, 2, 16.5, a) + O(6, 9, 8, 7, b, `opacity=".45" ${NS}`) + (extra || '')) + shine(-8, -6, 4, 2.4, -40);
  const petals = (n, r, rx, ry, fill, off) => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-r}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${f(360 / n * i + (off || 0))})"/>`).join('');
  const marble = (a, b, out) => G(out, C(0, 0, 16, a) + P('M-14,6 A16,16 0 0 0 14,6 Q0,14 -14,6Z', b, NS)) + shine(-6, -7, 5, 3, -35);
  // an animal's head: ears drawn first, then the head
  const head = (ears, fill, out, more, ey) => G(out, ears + O(0, 3, 17, 15, fill)) + (more || '') + face(0, ey == null ? 2 : ey, 1.05, { gap: 6.4, mouth: false });
  const snout = (x, y, rx, ry, fill, nose) => O(x, y, rx, ry, fill, NS) + `<ellipse cx="${x}" cy="${y - ry * 0.35}" rx="2.4" ry="1.7" fill="${nose || INK}"/><path d="M${x},${f(y - ry * 0.1)}v1.6m-3,.6q1.5,1.8 3,0q1.5,1.8 3,0" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`;
  const STAR = 'M0,-18.5 L5.4,-7 L18,-5.6 L8.6,3 L11.2,15.6 L0,9.2 L-11.2,15.6 L-8.6,3 L-18,-5.6 L-5.4,-7Z';

  const T = {
    '🍎': () => apple('#F4545C', '#C92C45', '#A3243A'), '🍏': () => apple('#9AD64F', '#5FA62D', '#4B8A25'),
    '🍊': () => round('#FFA235', '#F07A12', '#C9600B', L('M0,-14 v-3', 2, '#7A4A2A') + LEAF(1, -15)) + `<g fill="#E07A10" opacity=".55">${C(-11, 9, 0.9, '#E07A10')}${C(11, -4, 0.9, '#E07A10')}${C(4, -9, 0.9, '#E07A10')}</g>` + face(0, 3),
    '🥭': () => G('#C9720B', P('M-4,-15 C8,-20 19,-8 17,4 C15,15 2,20 -8,16 C-18,12 -20,-1 -15,-8 Q-11,-13 -4,-15Z', '#FFC23C') + P('M4,-16 C14,-15 19,-5 17,4 Q14,12 7,15 Q15,0 4,-16Z', '#FF8A4A', `opacity=".7" ${NS}`) + L('M-4,-15 q0,-3 2,-4', 2, '#7A4A2A') + LEAF(-2, -16)) + shine(-10, -5, 4, 2.2, -50) + face(-1, 3),
    '🍈': () => round('#B9DE7A', '#7DB648', '#5C9430', L('M-9,-11 Q-14,3 -7,16 M0,-14.5 V18.5 M9,-11 Q14,3 7,16', 1, '#E9F6C6') + L('M0,-14 v-4 h5', 2.2, '#5C9430')) + face(0, 3),
    '🍉': () => G('#2F7F3B', P('M-20,-9 H20 A20,21 0 0 1 -20,-9Z', '#4DB257') + P('M-17,-9 H17 A17,17.5 0 0 1 -17,-9Z', '#F2FBE4', NS) + P('M-15,-9 H15 A15,15 0 0 1 -15,-9Z', '#FF5D6C', NS) + L('M-20,-9 H20')) + [[-10, -5], [10, -5], [-5, 3], [5.5, 3]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="1" ry="1.6" fill="${INK}"/>`).join('') + face(0, -3, 0.75),
    '🍌': () => G('#B98308', P('M-13,-17 Q-18,8 0,15 Q12,19 19,10 Q19,7 15,7 Q-1,7 -7,-16 Q-10,-20 -13,-17Z', '#FFD942') + P('M19,10 Q19,7 15,7 L14,11Z', '#8A5A1E', NS) + L('M-13,-10 Q-12,8 12,13', 1.1, '#E5B21C') + P('M-13,-17 Q-10,-20 -7,-16 L-8,-13 L-13,-13Z', '#A9C94B', NS)) + face(-4, 5, 0.72),
    '🍍': () => G('#3E8B2D', P('M0,-6 L-9,-14 L-4,-13 L-5,-20 L0,-15 L5,-20 L4,-13 L9,-14Z', '#6CC04A')) + G('#C27A0A', O(0, 7, 12.5, 13, '#FFC23C') + L('M-11,2 L5,18 M-6,-3.5 L11,12 M11,2 L-5,18 M6,-3.5 L-11,12', 1, '#E59A1E')) + face(0, 6, 0.9),
    '🥕': () => G('#3E8B2D', P('M0,-8 Q-9,-12 -8,-19 Q-2,-17 0,-12 Q0,-19 5,-20 Q8,-14 2,-9Z', '#6CC04A')) + G('#C9600B', P('M-10,-6 Q0,-13 10,-6 Q10,8 0,20 Q-10,8 -10,-6Z', '#FF9235') + L('M-9,2 h4 M5,8 h3 M-5,11 h3', 1.2, '#D96D12')) + face(0, -1, 0.85),
    '🥬': () => G('#3E8B2D', P('M-16,2 Q-20,-10 -8,-13 Q0,-21 8,-13 Q20,-10 16,2 Q17,17 0,18 Q-17,17 -16,2Z', '#8FD05E') + P('M-9,3 Q-10,-8 0,-10 Q10,-8 9,3 Q9,16 0,17 Q-9,16 -9,3Z', '#C9EE9A') + L('M0,17 V6 M0,-10 v4', 1.4, '#7DB648')) + face(0, 3, 0.85),
    '🎃': () => G('#B9560A', O(-9, 4, 9, 12.5, '#F58A25') + O(9, 4, 9, 12.5, '#F58A25') + O(0, 4, 9.5, 13.5, '#FFA23C') + P('M-2.5,-9 Q-3,-15 2,-18 L5,-15 Q2,-13 2.5,-9Z', '#5C9430', 'stroke="#3E6F22"')) + face(0, 4),
    '🍬': () => `<g transform="scale(.86)">${G('#B4305E', P('M-11,-1 L-20,-9 Q-22,0 -20,9 L-11,3Z', '#FF9CC0') + P('M11,-1 L20,-9 Q22,0 20,9 L11,3Z', '#FF9CC0') + C(0, 1, 12.5, '#FF6E9F') + P('M-7,-9 Q-2,0 -8,10.5 Q-3,13.5 1,13.4 Q7,1 1,-11.3 Q-4,-11.3 -7,-9Z', '#FFD3E2', `opacity=".75" ${NS}`)) + shine(-5, -6, 3.4, 1.8) + face(0, 1, 0.9)}</g>`,
    '🍭': () => G('#A8784A', L('M0,8 V21', 3.4, '#E9D3B5')) + G('#B4305E', C(0, -4, 14.5, '#FF85AE') + L('M0,-4 q3,-3 5,1 q1,6 -6,6 q-8,-1 -7,-9 q2,-8 10,-8 q9,1 10,10', 2.6, '#fff')) + shine(-7, -12, 3, 1.8) + face(0, -3, 0.85),
    '🍪': () => G('#8A5524', C(0, 1, 17, '#E3AE6B')) + [[-9, -7], [7, -10], [12, 3], [-12, 7], [4, 13], [-3, -12]].map(p => C(p[0], p[1], 2.1, '#6B3E1E')).join('') + face(0, 2),
    '🧁': () => G('#A85A2A', P('M-12,4 H12 L8.5,19 H-8.5Z', '#F6C78B') + L('M-5,5 L-3.5,18 M5,5 L3.5,18', 1.2, '#D39A58')) + G('#B4305E', P('M-15,5 Q-19,-3 -11,-6 Q-10,-14 0,-16 Q10,-14 11,-6 Q19,-3 15,5Z', '#FFB3CB') + C(0, -17, 3, '#F4545C')) + face(0, -2, 0.9),
    '🎂': () => G('#B4305E', P('M-17,0 H17 V17 H-17Z', '#FFE3B8') + P('M-17,0 H17 V6 Q13,11 9,6 Q5,11 0,6 Q-5,11 -9,6 Q-13,11 -17,6Z', '#FF9CC0') + L('M-8,0 V-9 M0,0 V-10 M8,0 V-9', 3, '#6CC8E8')) + [-8, 0, 8].map(x => P(`M${x},-16 q3.4,4 0,5.6 q-3.4,-1.6 0,-5.6Z`, '#FFB02E')).join('') + face(0, 11.5, 0.72),
    '🥮': () => G('#8A5524', P(Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, b = (i + 1) * Math.PI / 6, X = t => f(Math.sin(t) * 15), Y = t => f(1 - Math.cos(t) * 15); return `${i ? '' : `M${X(a)},${Y(a)}`}A4.4,4.4 0 0 1 ${X(b)},${Y(b)}`; }).join('') + 'Z', '#D9964A') + C(0, 1, 11.5, '#EDB56C')) + face(0, 1, 0.9),
    '🧀': () => G('#B98308', P('M-19,3 L8,-13 Q18,-11 19,3Z', '#FFE27A') + P('M-19,3 H19 V16 H-19Z', '#FFCF45') + C(12, 7, 2.4, '#E5AE1C', NS) + C(-13, 12, 2, '#E5AE1C', NS) + C(5, -4, 2, '#F2C53A', NS)) + face(0, 8.5, 0.8),
    '🥚': () => G('#C9A27A', P('M0,-18 C10,-18 15,-2 15,5 A15,13.5 0 0 1 -15,5 C-15,-2 -10,-18 0,-18Z', '#FFF3E2')) + shine(-7, -5, 2.4, 5, 25) + face(0, 5),
    '🥫': () => G('#8E2F3A', P('M-13,-14 V14 Q0,20 13,14 V-14Z', '#F2656F') + P('M-13,-5 Q0,0 13,-5 V8 Q0,13 -13,8Z', '#FFF3E2') + O(0, -14, 13, 4.2, '#DCE6EC', 'stroke="#7C93A3"')) + face(0, 3, 0.9),
    '🧊': () => G('#3E8FC4', P('M-15,-9 L0,-17 L15,-9 V9 L0,17 L-15,9Z', '#BFE8FB') + P('M-15,-9 L0,-1 L15,-9 L0,-17Z', '#E6F8FF') + L('M0,-1 V17')) + shine(-9, 2, 1.6, 4, 0) + face(0, 5, 0.8),
    '🌸': () => G('#D0567F', petals(5, 10.5, 7.6, 8.6, '#FFB3CB')) + G('#D99A12', C(0, 0, 7.4, '#FFE07A')) + face(0, -0.5, 0.62),
    '🌼': () => G('#C9B27A', petals(9, 12, 4.6, 6.8, '#FFFDF5')) + G('#C9820B', C(0, 0, 8.6, '#FFC93C')) + face(0, -0.5, 0.7),
    '🌹': () => G('#3E8B2D', L('M0,4 V20', 2.6, '#4E9E3A') + P('M0,15 Q8,8 12,12 Q8,18 0,17Z', '#6CC04A')) + G('#A3243A', P('M-13,-8 Q-14,-18 -5,-16 Q0,-21 5,-16 Q14,-18 13,-8 Q13,6 0,7 Q-13,6 -13,-8Z', '#F4545C') + L('M-8,-12 Q0,-6 8,-12 M-5,-16 Q0,-11 5,-16', 1.3, '#C92C45')) + face(0, -4, 0.82),
    '🌱': () => G('#3E8B2D', L('M0,8 V-4', 2.6, '#4E9E3A') + P('M0,-3 Q-3,-15 -17,-14 Q-15,-2 0,-3Z', '#8FD05E') + P('M0,-4 Q3,-18 17,-17 Q15,-3 0,-4Z', '#6CC04A')) + G('#7A4A2A', P('M-13,8 Q0,2 13,8 L10,18 H-10Z', '#B9773F')) + face(0, 11.5, 0.72),
    '🎈': () => G('#8E9AA6', L('M0,12 q-4,4 0,8', 1.3)) + G('#A3243A', P('M0,-19 C10,-19 14,-11 14,-5 C14,4 5,11 0,12 C-5,11 -14,4 -14,-5 C-14,-11 -10,-19 0,-19Z', '#FF5D6C') + P('M0,11 L-3,15 H3Z', '#FF5D6C')) + shine(-7, -11, 2.4, 4.4, 30) + face(0, -4),
    '⚽': () => G('#4A5B6A', C(0, 0, 17, '#fff') + P('M0,-6 L6,-1.6 L3.7,5.4 H-3.7 L-6,-1.6Z', '#4A5B6A') + P('M-7,-15.5 L0,-12 L7,-15.5 Q0,-18.5 -7,-15.5Z M16.6,-3 L12,2 L14,9 Q17,4 16.6,-3Z M-16.6,-3 L-12,2 L-14,9 Q-17,4 -16.6,-3Z M-9,14.4 L-7,10 H-1 L1,17 Q-5,17 -9,14.4Z M9,14.4 L7,10 H3 L1,17 Q5,17 9,14.4Z', '#4A5B6A', NS) + L('M0,-6 V-12 M6,-1.6 L12,2 M-6,-1.6 L-12,2 M3.7,5.4 L6,10 M-3.7,5.4 L-6,10', 1.2)),
    '⭐': () => G('#C9820B', P(STAR, '#FFCB3C'), 2) + shine(-5, -8, 1.8, 4, 25) + face(0, 0.5, 0.9),
    '🎁': () => G('#8E2F6A', P('M-15,-3 H15 V17 H-15Z', '#C58BF2') + P('M-17,-10 H17 V-2 H-17Z', '#D9ACFA') + P('M-3,-10 H3 V17 H-3Z', '#FFD75A', NS) + P('M0,-10 Q-13,-20 -11,-11 Q-9,-8 0,-10 Q13,-20 11,-11 Q9,-8 0,-10Z', '#FFD75A', 'stroke="#C9820B"')) + face(0, 6, 0.95, { gap: 7 }),
    '🎲': () => G('#A3243A', P('M-15,-11 Q-15,-15 -11,-15 H11 Q15,-15 15,-11 V11 Q15,15 11,15 H-11 Q-15,15 -15,11Z', '#FF6B75')) + [[-7, -7], [7, -7], [0, 0], [-7, 7], [7, 7]].map(p => C(p[0], p[1], 2.7, '#fff')).join(''),
    '🔵': () => marble('#5AA9F2', '#2B7FD0', '#1D5FAE'), '🔴': () => marble('#FF6B75', '#D93A4A', '#A3243A'), '🟢': () => marble('#7BD06B', '#48A63C', '#2F7F3B'), '🟡': () => marble('#FFD75A', '#EDB01C', '#B98308'), '🟠': () => marble('#FFA84D', '#EB7C16', '#B9560A'), '🟣': () => marble('#B98AF2', '#8A56D6', '#6336A6'),
    '🧱': () => G('#8E3F24', P('M-18,-9 H18 V10 H-18Z', '#E07B4F') + L('M-18,0.5 H18 M-6,-9 V0.5 M8,-9 V0.5 M-11,0.5 V10 M2,0.5 V10', 1.6, '#F9D9C6') + L('M-18,-9 H18 V10 H-18Z')),
    '✏': () => `<g transform="rotate(45)">${G('#B9560A', P('M-5.5,-13 H5.5 V9 L0,19 L-5.5,9Z', '#FFCB3C') + P('M-5.5,9 L0,19 L5.5,9Z', '#F9DDB5') + P('M-2,15.4 L0,19 L2,15.4Z', '#3B2A3F', NS) + P('M-5.5,-13 V-17 Q0,-21 5.5,-17 V-13Z', '#FF8FA3') + L('M-1.8,-13 V9 M1.8,-13 V9', 1, '#E5A81C'))}</g>`,
    '📘': () => G('#1D5FAE', P('M-14,-16 H12 Q15,-16 15,-13 V16 H-11 Q-14,16 -14,13Z', '#5AA9F2') + P('M-14,13 Q-14,10 -11,10 H15 V16 H-11 Q-14,16 -14,13Z', '#fff') + L('M-9,-16 V10', 1.4)) + face(3, -3, 0.95),
    '🛞': () => G('#2C3944', C(0, 0, 17, '#4A5B6A') + C(0, 0, 9.5, '#DCE6EC') + C(0, 0, 3, '#7C93A3') + L('M0,-9.5 V-3 M9,-3 L3,-1 M5.6,7.7 L1.8,2.4 M-5.6,7.7 L-1.8,2.4 M-9,-3 L-3,-1', 1.8, '#7C93A3')) + L('M-12,-8 A14.5,14.5 0 0 1 -3,-14', 1.6, '#8BA0AF'),
    '🙂': () => G('#C9820B', C(0, 0, 17, '#FFD24A')) + shine(-8, -9, 4, 2.2, -40) + face(0, -1, 1.2),
    '🐰': () => head(O(-7, -13, 4.4, 9.5, '#FBF6F2') + O(7, -13, 4.4, 9.5, '#FBF6F2') + O(-7, -12, 1.9, 6, '#FFB3CB', NS) + O(7, -12, 1.9, 6, '#FFB3CB', NS), '#FBF6F2', '#9C8794', snout(0, 9, 5, 4, '#fff', '#FF8FA3')),
    '🐱': () => head(P('M-16,-1 L-15,-17 L-5,-10Z', '#FFB454') + P('M16,-1 L15,-17 L5,-10Z', '#FFB454'), '#FFB454', '#B9670F', G('#D9801C', L('M0,-11.5 v5 M-4,-11 v3.4 M4,-11 v3.4', 1.8)) + snout(0, 9, 6, 4, '#FFF3E2', '#FF7F95') + G('#8A5524', L('M-10,9 l-8,-1 M-10,11.5 l-7,2 M10,9 l8,-1 M10,11.5 l7,2', 1))),
    '🐶': () => G('#7A4A2A', O(0, 3, 16.5, 15, '#F3CFA0') + P('M-11,-10 Q-21,-11 -19,3 Q-18,11 -13,7 Q-12,-3 -8,-9Z', '#A5693A') + P('M11,-10 Q21,-11 19,3 Q18,11 13,7 Q12,-3 8,-9Z', '#A5693A')) + snout(0, 9, 6.5, 5, '#FFF6EA') + face(0, 1, 1.05, { gap: 6, mouth: false }),
    '🐻': () => head(C(-12, -9, 5.4, '#B67C48') + C(12, -9, 5.4, '#B67C48') + C(-12, -9, 2.6, '#E3B384', NS) + C(12, -9, 2.6, '#E3B384', NS), '#B67C48', '#6F4523', snout(0, 9, 7, 5, '#F0CFA6')),
    '🐼': () => G('#3B4450', C(-12, -9, 5.4, '#4A5560') + C(12, -9, 5.4, '#4A5560') + O(0, 3, 17, 15, '#fff')) + O(-6.6, 2, 4.6, 5.4, '#4A5560', 'transform="rotate(25 -6.6 2)"') + O(6.6, 2, 4.6, 5.4, '#4A5560', 'transform="rotate(-25 6.6 2)"') + `<g fill="#fff">${C(-6.2, 1.6, 2.1, '#fff')}${C(6.2, 1.6, 2.1, '#fff')}${C(-6, 1.8, 1.2, INK)}${C(6, 1.8, 1.2, INK)}</g>` + snout(0, 10, 4.6, 3.6, '#fff'),
    '🐷': () => G('#C65A78', P('M-15,-3 L-14,-15 L-4,-10Z', '#FF9DB4') + P('M15,-3 L14,-15 L4,-10Z', '#FF9DB4') + O(0, 3, 17, 15, '#FFB6C8') + O(0, 8.5, 6.4, 4.8, '#FF93AE')) + O(-2.3, 8.5, 1.1, 1.8, '#A8405E') + O(2.3, 8.5, 1.1, 1.8, '#A8405E') + face(0, 1, 1.05, { gap: 7, mouth: false }),
    '🐵': () => G('#6F4523', C(-16, 2, 5, '#E9BF93') + C(16, 2, 5, '#E9BF93') + O(0, 1, 15.5, 15.5, '#9A6236') + P('M0,-5 Q-4,-10 -9,-7 Q-13,-2 -9,4 Q-13,14 0,15 Q13,14 9,4 Q13,-2 9,-7 Q4,-10 0,-5Z', '#F6D5B0', NS)) + face(0, 0, 0.95) + O(0, 3.4, 1.4, 0.9, '#6F4523'),
    '🐸': () => G('#2F7F3B', C(-9, -9, 6.5, '#7BD06B') + C(9, -9, 6.5, '#7BD06B') + O(0, 4, 18, 13.5, '#7BD06B') + O(0, 9, 11, 6, '#D6F5BC', NS)) + C(-9, -9.5, 4, '#fff') + C(9, -9.5, 4, '#fff') + C(-8.6, -9, 2.2, INK) + C(8.6, -9, 2.2, INK) + O(-12, 3, 2.6, 1.6, '#FF8FA3', 'opacity=".7"') + O(12, 3, 2.6, 1.6, '#FF8FA3', 'opacity=".7"') + `<path d="M-8,3 Q0,10 8,3" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
    '🐔': () => G('#B9670F', P('M-4,-13 Q-6,-20 -1,-18 Q1,-22 4,-18 Q9,-19 6,-12Z', '#F4545C', 'stroke="#A3243A"') + P('M0,-14 C11,-14 17,-5 17,4 C17,14 9,18 0,18 C-9,18 -17,14 -17,4 C-17,-5 -11,-14 0,-14Z', '#FFF3D6') + P('M-17,3 Q-10,4 -9,11 Q-13,14 -16,9Z', '#FBD98A') + P('M17,3 Q10,4 9,11 Q13,14 16,9Z', '#FBD98A') + P('M-4,3 L0,0.5 L4,3 L0,7.4Z', '#FF9235') + P('M-2,8 Q0,13 2,8Z', '#F4545C', NS)) + face(0, -1, 1, { gap: 7, mouth: false }),
    '🦆': () => G('#B98308', P('M-3,-1 Q-13,1 -19,-5 Q-20,14 -4,16 H6 Q17,15 16,4 Q15,0 11,-1 Q15,-6 13,-11 Q10,-18 2,-17 Q-6,-15 -5,-7 Q-5,-3 -3,-1Z', '#FFDD55') + P('M12,-10 Q21,-11 20,-7 Q17,-4 12,-5Z', '#FF8A2B') + P('M-11,4 Q-2,2 5,6 Q1,13 -7,11 Q-11,8 -11,4Z', '#FFCB3C')) + C(6, -10.5, 2.1, INK) + C(6.7, -11.2, 0.7, '#fff') + O(5, -6, 2.2, 1.3, '#FF8FA3', 'opacity=".7"'),
    '🐟': () => G('#1D6FA8', P('M9,0 L20,-10 Q17,0 20,10Z', '#FF9F43', 'stroke="#C9600B"') + P('M-2,-11 Q4,-20 11,-13 L8,-7Z', '#FF9F43', 'stroke="#C9600B"') + O(-3, 1, 16, 12, '#FFB84D', 'stroke="#C9600B"') + P('M2,-9 Q6,1 2,11 Q-2,1 2,-9Z M8,-7 Q11,1 8,8 Q5.5,1 8,-7Z', '#FFF3E2', NS) + P('M-3,5 Q3,8 1,12 Q-5,12 -3,5Z', '#FF9F43', 'stroke="#C9600B"')) + C(-10, -2, 2.4, INK) + C(-9.2, -2.8, 0.8, '#fff') + O(-8, 3.4, 2.2, 1.3, '#FF7F6B', 'opacity=".7"') + `<path d="M-17,3 q2,2.6 4.4,.8" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`,
    '🐦': () => G('#1D5FAE', P('M-14,4 L-21,9 L-15,11Z', '#5AA9F2') + O(0, 3, 15.5, 14, '#7CC0F8') + O(3, 9, 9, 7.4, '#EAF6FF', NS) + P('M-9,1 Q-1,2 -3,10 Q-11,11 -12,5Z', '#4A92DE') + P('M14,-1 L21,2 L14,5Z', '#FFB02E', 'stroke="#C9820B"') + L('M0,-11 q-1,-5 3,-6 M1,-11 q2,-3 6,-3', 1.8)) + face(6, -2, 0.8, { mouth: false }),
    '🐙': () => G('#7A3FA8', P('M-14,2 Q-15,-17 0,-17 Q15,-17 14,2 Q19,5 18,13 Q13,16 12,9 Q11,17 5,17 Q4,12 4,9 Q3,18 0,18 Q-3,18 -4,9 Q-4,12 -5,17 Q-11,17 -12,9 Q-13,16 -18,13 Q-19,5 -14,2Z', '#C58BF2')) + shine(-7, -11, 4, 2.2) + face(0, -3, 1.05),
    '🐌': () => G('#A8784A', P('M-19,-3 Q-20,-9 -16,-9 Q-12,-9 -12,-3 V7 H16 Q21,14 14,16 H-12 Q-20,15 -19,-3Z', '#FBE0B4') + L('M-17,-9 l-2,-7 M-14,-9 l1,-7', 1.8)) + C(-19, -16.5, 1.9, INK) + C(-13, -16.5, 1.9, INK) + G('#B4305E', C(4, 0, 12, '#FF9CC0') + L('M4,0 q3,-3 5,1 q0,6 -6,5 q-7,-2 -5,-8 q3,-7 11,-5', 1.8)) + O(-15, 0, 2, 1.3, '#FF8FA3') + `<path d="M-18.5,2 q2,2.4 4,.4" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>`,
    '🦋': () => G('#7A3FA8', P('M0,-2 Q-6,-18 -17,-15 Q-22,-4 -12,1 Q-19,8 -13,15 Q-4,17 0,4Z', '#FFA6D0') + P('M0,-2 Q6,-18 17,-15 Q22,-4 12,1 Q19,8 13,15 Q4,17 0,4Z', '#FFA6D0') + C(-12, -8, 3, '#FFE07A', NS) + C(12, -8, 3, '#FFE07A', NS) + C(-10, 9, 2.2, '#fff', NS) + C(10, 9, 2.2, '#fff', NS) + O(0, 2, 3.6, 11, '#7A4FA8') + L('M-1,-9 q-2,-6 -6,-7 M1,-9 q2,-6 6,-7', 1.4)) + face(0, -4, 0.42),
    '🐝': () => G('#5B4A1E', O(-6, -11, 6, 8, '#E3F5FF', 'transform="rotate(-25 -6 -11)"') + O(6, -11, 6, 8, '#E3F5FF', 'transform="rotate(25 6 -11)"') + O(0, 4, 17, 12.5, '#FFD242') + P('M7,-7.4 Q11,4 7,15.4 L12,13 Q16.6,9 17,4 Q16.4,-1.6 12,-5Z', '#4A3A20', NS)) + face(-3, 3, 0.95),
    '🐢': () => G('#2F7F3B', C(-15, 6, 5.6, '#A6DE7E') + O(-6, 14, 4, 3, '#A6DE7E') + O(11, 14, 4, 3, '#A6DE7E') + P('M-13,11 Q-13,-12 3,-12 Q19,-12 19,11Z', '#5FAE4B') + L('M-3,11 L0,-1 H8 L11,11 M0,-1 L-4,-9 M8,-1 L12,-9', 1.4, '#3E8B2D')) + C(-17, 5, 1.7, INK) + C(-16.5, 4.4, 0.6, '#fff'),
    '🍓': () => G('#A3243A', P('M-14,-6 Q0,-14 14,-6 Q15,9 0,19 Q-15,9 -14,-6Z', '#FF5D6C') + P('M0,-8 L-10,-11 L-6,-14 L-3,-13 L0,-19 L3,-13 L6,-14 L10,-11Z', '#6CC04A', 'stroke="#3E8B2D"')) + [[-9, 0], [9, 0], [-5, 10], [5, 10], [0, 14]].map(p => O(p[0], p[1], 0.8, 1.2, '#FFE3A8')).join('') + face(0, 1, 0.85),
    '🧒': () => G('#6F4523', C(-15.5, 4, 3.4, '#FFD9B5') + C(15.5, 4, 3.4, '#FFD9B5') + O(0, 3, 15.5, 15, '#FFD9B5') + P('M-16,2 Q-18,-18 0,-18 Q18,-18 16,2 Q12,-1 11,-6 Q2,-3 -4,-8 Q-7,-2 -12,-2 Q-14,0 -16,2Z', '#5A3A28')) + face(0, 5, 1.05),
    '👧': () => G('#6F4523', O(-16, 6, 4.6, 8, '#7A4A2A') + O(16, 6, 4.6, 8, '#7A4A2A') + O(0, 3, 15, 15, '#FFD9B5') + P('M-15.5,3 Q-18,-18 0,-18 Q18,-18 15.5,3 Q12,-4 0,-8 Q-12,-4 -15.5,3Z', '#7A4A2A') + C(-16, -1, 2.6, '#FF6E9F') + C(16, -1, 2.6, '#FF6E9F')) + face(0, 5, 1.05),
    '🌳': () => G('#5A3A28', P('M-4,6 H4 L6,19 H-6Z', '#A5693A')) + G('#3E8B2D', P('M-10,9 Q-20,8 -18,-1 Q-20,-10 -11,-12 Q-6,-21 3,-18 Q13,-18 14,-9 Q21,-3 16,4 Q13,11 4,9 Q-3,13 -10,9Z', '#7BC95A')) + shine(-8, -9, 4, 2.4) + face(-1, -1, 0.9),
    '🫧': () => G('#8FD6EE', C(0, 0, 15, '#DDF6FF', 'fill-opacity=".45"'), 2) + shine(-6, -7, 4.4, 2.2, -40) + C(7, 7, 1.6, '#fff'),
  };
  const key = e => String(e).replace(/\uFE0F/g, ''), memo = {};
  const has = e => Object.prototype.hasOwnProperty.call(T, key(e));
  const svg = e => { const k = key(e); return memo[k] || (memo[k] = `<g class="toy-in">${T[k]()}</g>`); };
  const icon = e => `<svg viewBox="-23 -23 46 46" class="toy" aria-hidden="true">${svg(e)}</svg>`;

  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let timer = 0;
  function css() {
    if (document.getElementById('toy-css')) return;
    const s = document.createElement('style'); s.id = 'toy-css'; s.textContent = `
.toy .e2, .toy.glad .e1 { display: none; } .toy.glad .e2 { display: inline; }
.toy-in { transform-box: fill-box; transform-origin: 50% 100%; } .toy.hop .toy-in { animation: toyHop .62s ease both; } .toy.sway .toy-in { animation: toySway .8s ease both; }
@keyframes toyHop { 0%, 100% { transform: none; } 18% { transform: scale(1.1, .86); } 48% { transform: translateY(-24%) scale(.95, 1.07); } 78% { transform: scale(1.06, .93); } }
@keyframes toySway { 0%, 100% { transform: none; } 30% { transform: rotate(-9deg); } 70% { transform: rotate(9deg); } }
.toy-inl { display: inline-block; width: 1.25em; height: 1.25em; margin: 0 .04em; vertical-align: -.28em; } .toy-inl svg { width: 100%; height: 100%; display: block; overflow: visible; }
.toy.tap { cursor: pointer; } .toy-no { pointer-events: none; }
.toy-fx { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 900; } .toy-fx i { position: absolute; width: 44px; height: 44px; margin: -22px; } .toy-fx svg { width: 100%; height: 100%; overflow: visible; display: block; }
.toy-fx i.up { animation: toyUp var(--t) cubic-bezier(.2, .7, .4, 1) var(--w) both; } @keyframes toyUp { 0% { transform: scale(.2); opacity: 0; } 15% { opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--r)) scale(1); opacity: 0; } }
.toy-fx i.go { transition: transform .7s cubic-bezier(.45, -.2, .5, 1); }
@media (prefers-reduced-motion: reduce) { .toy-in { animation: none !important; } }`;
    document.head.append(s);
    // one toy on the screen moves now and then
    if (!calm()) timer = setInterval(() => { if (document.hidden) return; const all = document.querySelectorAll('#app .viz .toy:not(.off)'); if (all.length) move(all[Math.floor(Math.random() * all.length)], Math.random() < 0.5 ? 'hop' : 'sway'); }, 2300);
  }
  function move(el, how) { if (el.classList.contains('hop') || el.classList.contains('sway')) return; el.classList.add(how); setTimeout(() => el.classList.remove(how), 850); }

  function count(root, toys) {
    if (!toys.length) return; root._count = true; let n = 0; const marks = [];
    toys.forEach(t => {
      t.classList.add('tap');
      t.addEventListener('click', () => {
        if (t._no && n >= toys.length) { marks.splice(0).forEach(m => m.remove()); toys.forEach(x => { x._no = 0; x.classList.remove('glad'); }); n = 0; }
        move(t, 'hop'); if (t._no) return;
        t._no = ++n; t.classList.add('glad');
        const b = document.createElementNS('http://www.w3.org/2000/svg', 'g'); b.setAttribute('class', 'toy-no'); const tr = t.getAttribute('transform');
        b.setAttribute('transform', tr); b.innerHTML = `<circle cx="14" cy="-15" r="9.5" fill="#fff" stroke="#F47A2A" stroke-width="2"/><text x="14" y="-14.4" text-anchor="middle" dominant-baseline="central" font-size="${n > 9 ? 11 : 13.5}" font-weight="900" font-family="Nunito, sans-serif" fill="#C9540F">${n}</text>`;
        t.parentNode.append(b); marks.push(b);
        root.dispatchEvent(new CustomEvent('toy-count', { bubbles: true, detail: { n, all: n === toys.length } }));
      });
    });
  }
  function cheer(el) { if (!el) return; [...el.querySelectorAll('.toy:not(.off)')].slice(0, 40).forEach((t, i) => { t.classList.add('glad'); if (!calm() && i < 20) setTimeout(() => move(t, 'hop'), i * 70); }); }
  const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function layer(ms) { const b = document.createElement('div'); b.className = 'toy-fx'; document.body.append(b); setTimeout(() => b.remove(), ms); return b; }
  function party(kind, from, n) {
    css(); if (calm() || !from) return; const [x, y] = mid(from), b = layer(2300), set = Array.isArray(kind) ? kind : [kind];
    for (let i = 0; i < (n || 9); i++) {
      const e = document.createElement('i'), a = (i / ((n || 9) - 1 || 1) - 0.5) * 2; e.className = 'up'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.innerHTML = icon(set[i % set.length]);
      const v = { '--dx': Math.round(a * 190 + Math.random() * 50 - 25) + 'px', '--dy': Math.round(-170 - Math.random() * 170 + Math.abs(a) * 70) + 'px', '--r': Math.round(a * 30) + 'deg', '--t': (1.3 + Math.random() * 0.6).toFixed(2) + 's', '--w': (Math.random() * 0.25).toFixed(2) + 's' };
      for (const k in v) e.style.setProperty(k, v[k]); b.append(e);
    }
  }
  function fly(from, to, then) {
    css(); if (calm() || !from || !to) { then(); return; } const [x, y] = mid(from), [u, v] = mid(to), b = layer(1000), e = document.createElement('i');
    e.className = 'go'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.innerHTML = icon('⭐'); b.append(e); void e.offsetWidth; e.style.transform = `translate(${u - x}px, ${v - y}px) rotate(360deg) scale(.55)`; setTimeout(then, 700);
  }
  // the same drawings inside a line of text (an answer such as "🐟🐟"): swaps the emoji of the element's own words
  const EMO = /(?:\p{Extended_Pictographic}|[\u{1F534}\u{1F535}\u{1F7E0}-\u{1F7E3}])\uFE0F?/gu;
  function rich(el) {
    const t = el.textContent; if (el.children.length || !(t.match(EMO) || []).some(has)) return el;
    css(); el.setAttribute('aria-label', t); el.innerHTML = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(EMO, m => (has(m) ? `<span class="toy-inl">${icon(m)}</span>` : m)); return el;
  }
  window.Things = { rich, has, svg, icon, css, count, cheer, party, fly, list: Object.keys(T) };
})();
