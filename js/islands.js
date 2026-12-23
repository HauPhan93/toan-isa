/* Toán ISA — the islands of "ISA phiêu lưu", drawn after the user's own design (2026-12-23): a 1000 × 700 frame, six
 * islands with their palette, outline, stops in order and props, built in five layers — ocean, foam, cliff (the side of
 * the island, 24 px deep), surface (props and a paved road), stops. The stops are buttons laid on top by js/adventure.js.
 *   Isles.SPEC[key]          { pal, land, nodes: [[x, y, icon], …] }
 *   Isles.draw(key)          → the whole map as an <svg> string
 *   Isles.mini(key)          → the island alone (inside of an svg with viewBox Isles.BOX), for buttons and badges
 *   Isles.icon(name)         → the sign of a topic, an <svg> string
 *   Isles.overlaps(key)      → props lying on the road, a stop or one another (for the tests; must be empty)
 */
(function () {
  'use strict';
  const N = v => (Math.round(v * 10) / 10).toString();
  const mix = (a, b, k) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, k) => mix(c, '#2B2A4A', k), light = (c, k) => mix(c, '#FFFFFF', k);
  const NODE_R = 53, ROAD = 17, CLIFF = 24;

  /* ---------- the signs of the topics, 64 × 64 ---------- */
  const bar = (r, c) => `<g transform="rotate(${r} 32 32)"><rect x="9" y="25" width="46" height="14" rx="6" fill="${c}" stroke="${dark(c, 0.35)}" stroke-width="2"/><path d="M15 29.500H49" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/></g>`;
  const tile = t => `<rect x="7" y="9" width="50" height="50" rx="11" fill="#2F6FC4"/><rect x="7" y="6" width="50" height="50" rx="11" fill="#4F97EE"/><path d="M14 12H50" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>${t}`;
  const txt = (x, y, s, t, c) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="900" text-anchor="middle" dominant-baseline="central" fill="${c || '#fff'}" font-family="Fredoka, Nunito, sans-serif">${t}</text>`;
  const ICON = {
    1234: tile(txt(21, 21, 21, 1) + txt(43, 21, 21, 2) + txt(21, 43, 21, 3) + txt(43, 43, 21, 4)),
    10: tile(txt(32, 32, 31, 10)),
    100: `<g transform="rotate(-7 32 32)">${txt(32, 27, 31, 100, '#E23D5B')}<path d="M8 45H56M16 53H50" stroke="#E23D5B" stroke-width="4.500" stroke-linecap="round"/></g>`,
    triangle: '<path d="M32 10L57 53H7Z" fill="#F0567F" stroke="#B9345B" stroke-width="3.500" stroke-linejoin="round"/><path d="M31 20L20 40" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>',
    square: '<rect x="11" y="11" width="42" height="42" rx="6" fill="#4FBF7B" stroke="#2C8A54" stroke-width="3.500"/><path d="M18 18H40M18 18V34" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>',
    plus: bar(90, '#8B6BE0') + bar(0, '#8B6BE0'), multiply: bar(45, '#8B6BE0') + bar(-45, '#8B6BE0'),
    divide: bar(0, '#8B6BE0') + '<circle cx="32" cy="13" r="7" fill="#8B6BE0" stroke="#5F48A6" stroke-width="2"/><circle cx="32" cy="51" r="7" fill="#8B6BE0" stroke="#5F48A6" stroke-width="2"/>',
    cube: '<g stroke="#2A78B8" stroke-width="2.500" stroke-linejoin="round"><path d="M32 6L56 19L32 32L8 19Z" fill="#A9E3FB"/><path d="M8 19L32 32V59L8 45Z" fill="#6CC3F0"/><path d="M56 19L32 32V59L56 45Z" fill="#479FDB"/></g><path d="M18 19L31 12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>',
    ruler: '<g transform="rotate(-38 32 32)"><rect x="3" y="21" width="58" height="22" rx="4" fill="#FFD36B" stroke="#C78A1E" stroke-width="2.500"/><path d="M11 22v11M18 22v7M25 22v11M32 22v7M39 22v11M46 22v7M53 22v11" stroke="#8A5A12" stroke-width="2.200" stroke-linecap="round"/></g>',
    set_square: '<path d="M10 8V54H56Z M20 32V44H32Z" fill="#7FC8EE" fill-rule="evenodd" stroke="#2E7FB3" stroke-width="3" stroke-linejoin="round"/><path d="M10 18h6M10 26h4M10 34h6M10 42h4M20 54v-4M28 54v-6M36 54v-4M44 54v-5" stroke="#2E7FB3" stroke-width="2" stroke-linecap="round"/>',
    abacus: '<rect x="8" y="8" width="48" height="48" rx="6" fill="#FFF4DE" stroke="#C4703A" stroke-width="5"/><path d="M11 20H53M11 32H53M11 44H53" stroke="#9B7350" stroke-width="2"/>' + [[20, '#F0567F', [17, 25, 33, 47]], [32, '#4F97EE', [17, 31, 39, 47]], [44, '#4FBF7B', [17, 25, 39, 47]]].map(([y, c, xs]) => xs.map(x => `<circle cx="${x}" cy="${y}" r="4.500" fill="${c}" stroke="${dark(c, 0.3)}" stroke-width="1.200"/>`).join('')).join(''),
    clock: '<circle cx="32" cy="32" r="25" fill="#fff" stroke="#F0716A" stroke-width="6"/><path d="M32 13v4M32 47v4M13 32h4M47 32h4" stroke="#8A97A3" stroke-width="3" stroke-linecap="round"/><path d="M32 32V20" stroke="#33414C" stroke-width="4" stroke-linecap="round"/><path d="M32 32L41 37" stroke="#33414C" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="32" r="3" fill="#F0716A"/>',
    balance_scale: '<path d="M32 10V52M20 54H44" stroke="#B9812B" stroke-width="5" stroke-linecap="round"/><path d="M10 19Q32 12 54 19" fill="none" stroke="#E3A93C" stroke-width="5" stroke-linecap="round"/><path d="M12 19L5 37M12 19L19 37M52 19L45 37M52 19L59 37" stroke="#8A97A3" stroke-width="2"/><path d="M3 37H21Q19 46 12 46T3 37ZM43 37H61Q59 46 52 46T43 37Z" fill="#FFD36B" stroke="#B9812B" stroke-width="2.500" stroke-linejoin="round"/><circle cx="32" cy="10" r="4.500" fill="#F0716A"/>',
    bar_chart: '<path d="M9 8V55H57" fill="none" stroke="#8A97A3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g stroke-width="2"><rect x="15" y="31" width="10" height="22" rx="2" fill="#4FBF7B" stroke="#2C8A54"/><rect x="29" y="39" width="10" height="14" rx="2" fill="#F0567F" stroke="#B9345B"/><rect x="43" y="16" width="10" height="37" rx="2" fill="#4F97EE" stroke="#2F6FC4"/></g>',
    thermometer: '<g transform="rotate(35 32 32)"><rect x="25" y="3" width="14" height="42" rx="7" fill="#fff" stroke="#8A97A3" stroke-width="3"/><circle cx="32" cy="50" r="11" fill="#F0567F" stroke="#B9345B" stroke-width="2.500"/><path d="M32 18V48" stroke="#F0567F" stroke-width="6" stroke-linecap="round"/><path d="M39 14h5M39 22h5M39 30h5" stroke="#8A97A3" stroke-width="2.500" stroke-linecap="round"/><circle cx="29" cy="47" r="2.500" fill="#fff" opacity=".8"/></g>',
    lock: '<path d="M20 30V21a12 12 0 0 1 24 0v9" fill="none" stroke="#7F8F99" stroke-width="6"/><rect x="12" y="28" width="40" height="29" rx="8" fill="#A9B7C0" stroke="#7F8F99" stroke-width="3"/><circle cx="32" cy="40" r="4.500" fill="#5E6C76"/><path d="M32 41v7" stroke="#5E6C76" stroke-width="4" stroke-linecap="round"/>',
    check: '<circle cx="32" cy="32" r="27" fill="#2FB36B" stroke="#fff" stroke-width="6"/><path d="M19 33L28 42L46 23" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const icon = n => `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[n] || ''}</svg>`;

  /* ---------- props: each drawn round 0,0 = the middle of what is seen; r = the room it takes ---------- */
  const shade = (rx, y) => `<ellipse cx="4" cy="${y}" rx="${rx}" ry="${N(rx * 0.24)}" fill="#1E3A4C" opacity=".2"/>`;
  const house = o => { const w = dark(o.wall, 0.28), r = dark(o.roof, 0.3); return shade(42, 36) + `<rect x="-30" y="-6" width="60" height="42" rx="5" fill="${o.wall}" stroke="${w}" stroke-width="2.500"/><path d="M12 -5h16q2 0 2 2v35q0 3-3 3H12z" fill="${w}" opacity=".18"/>${o.logs || ''}<path d="M16 -24v-14h11v24z" fill="${light(o.roof, 0.15)}" stroke="${r}" stroke-width="2.500" stroke-linejoin="round"/><path d="M0 -38L41 -4Q42 2 36 2H-36Q-42 2 -41 -4Z" fill="${o.roof}" stroke="${r}" stroke-width="3" stroke-linejoin="round"/><path d="M-4 -29L-27 -9" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>${o.top || ''}<path d="M-8 36V20a8 8 0 0 1 16 0V36Z" fill="${o.door}" stroke="${dark(o.door, 0.35)}" stroke-width="2.500"/><circle cx="4" cy="26" r="1.500" fill="#FFE9A8"/><rect x="14" y="12" width="11" height="11" rx="2" fill="#BFEBFA" stroke="${w}" stroke-width="2"/><rect x="-25" y="12" width="11" height="11" rx="2" fill="#BFEBFA" stroke="${w}" stroke-width="2"/>${o.extra || ''}`; };
  const tier = (y, w, h, a, b, snow) => `<path d="M0 ${y - h}Q${N(w * 0.3)} ${N(y - h * 0.4)} ${w} ${y}Q0 ${y + 9} ${-w} ${y}Q${N(-w * 0.3)} ${N(y - h * 0.4)} 0 ${y - h}Z" fill="${a}" stroke="${b}" stroke-width="2" stroke-linejoin="round"/><path d="M2 ${N(y - h + 6)}Q${N(w * 0.34)} ${N(y - h * 0.4)} ${N(w * 0.9)} ${N(y - 0.5)}Q${N(w * 0.4)} ${y + 5} 3 ${y + 4}Z" fill="${b}" opacity=".3"/>`
    + (snow ? `<path d="M0 ${y - h}Q${N(w * 0.2)} ${N(y - h * 0.6)} ${N(w * 0.55)} ${N(y - h * 0.3)}Q${N(w * 0.34)} ${N(y - h * 0.12)} ${N(w * 0.2)} ${N(y - h * 0.32)}Q0 ${N(y - h * 0.02)} ${N(-w * 0.2)} ${N(y - h * 0.32)}Q${N(-w * 0.34)} ${N(y - h * 0.12)} ${N(-w * 0.55)} ${N(y - h * 0.3)}Q${N(-w * 0.2)} ${N(y - h * 0.6)} 0 ${y - h}Z" fill="#fff"/>` : `<path d="M${N(-w * 0.12)} ${N(y - h * 0.62)}L${N(-w * 0.5)} ${N(y - h * 0.16)}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>`);
  const pine = snow => { const a = snow ? '#5BA79C' : '#3C8F63', b = snow ? '#35776F' : '#246746'; return shade(24, 33) + `<rect x="-5" y="20" width="10" height="14" rx="2" fill="#8A5A34"/>${tier(24, 27, 26, a, b, snow)}${tier(7, 22, 24, light(a, 0.07), b, snow)}${tier(-9, 16, 23, light(a, 0.14), b, snow)}`; };
  const CANDY = ['#FF8FB5', '#FFC65C', '#FFA3C7', '#FFD97A'];
  const BALLOON = ['#5BB8F2', '#FF9F45', '#F77FA6', '#FFD24A'];
  const LEAFY = [['#5DB653', '#3B8F3F', '#94DB76'], ['#46A254', '#2E7A40', '#7CCB72'], ['#74C455', '#4E9A3B', '#AEE687']];
  const P = {
    gingerbread_house: [44, () => house({ wall: '#D99A5B', roof: '#FFB3CD', door: '#A8552F', top: '<path d="M-41 -4Q-36 8 -30 0Q-24 10 -17 1Q-10 9 -4 1Q3 10 10 1Q17 9 23 1Q30 9 36 1" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><g><circle cx="-14" cy="-12" r="3.500" fill="#FFD24A"/><circle cx="4" cy="-20" r="3.500" fill="#6CC3F0"/><circle cx="16" cy="-9" r="3.500" fill="#8BD66E"/></g>' })],
    swirl_lollipop: [52, () => shade(20, 50) + '<path d="M0 0V50" stroke="#C9A0B4" stroke-width="10" stroke-linecap="round"/><path d="M0 0V50" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M-3 46l6-5M-3 36l6-5" stroke="#F0567F" stroke-width="3"/><circle cx="0" cy="-15" r="34" fill="#FF7FAE" stroke="#D14D80" stroke-width="3.500"/><path d="M0 -15q7-9 14 0q3 15-15 15q-22-3-19-22q5-20 27-16q24 6 19 30" fill="none" stroke="#fff" stroke-width="6.500" stroke-linecap="round"/><path d="M-24 -26Q-19 -38 -8 -42" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>'],
    candy_cane: [30, () => shade(12, 29) + '<path d="M-8 27V-10a11 11 0 0 1 22 0v5" fill="none" stroke="#B9345B" stroke-width="13" stroke-linecap="round"/><path d="M-8 27V-10a11 11 0 0 1 22 0v5" fill="none" stroke="#fff" stroke-width="9.500" stroke-linecap="round"/><path d="M-8 27V-10a11 11 0 0 1 22 0v5" fill="none" stroke="#F0567F" stroke-width="9.500" stroke-dasharray="6 8"/>'],
    candy: [21, i => { const c = CANDY[i % 4]; return shade(15, 15) + (i % 3 === 2 ? `<path d="M-10 0L-21 -9Q-17 0 -21 9ZM10 0L21 -9Q17 0 21 9Z" fill="${light(c, 0.25)}" stroke="${dark(c, 0.25)}" stroke-width="2" stroke-linejoin="round"/>` : '') + `<circle r="${i % 3 === 2 ? 12 : 16}" fill="${c}" stroke="${dark(c, 0.25)}" stroke-width="2.200"/><path d="M0 0q3-4 6 0q1 7-7 7q-10-2-8-10q3-8 12-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" ${i % 3 === 2 ? 'transform="scale(.75)"' : ''}/>`; }],
    cottage: [42, () => house({ wall: '#FFF3DC', roof: '#F47A55', door: '#2FA79B' })],
    wooden_cottage: [44, () => house({ wall: '#D9A56B', roof: '#7DBB4C', door: '#8A5A34', logs: '<path d="M-29 4H29M-29 14H29M-29 25H29" stroke="#A9743C" stroke-width="2" opacity=".7"/>', top: '<path d="M0 -38q-2-9-10-11q1 9 10 11q2-10 12-12q-1 10-12 12z" fill="#A8E06A" stroke="#4E9A3B" stroke-width="1.800" stroke-linejoin="round"/>' })],
    beach_cottage: [44, () => house({ wall: '#FFF6E2', roof: '#E9B44C', door: '#3AA9C9', top: '<path d="M-34 1l-3 6M-24 1l-2 7M-13 1l-1 6M0 2v6M13 1l1 6M24 1l2 7M34 1l3 6M-20 -14l-5 6M-6 -25l-4 6M10 -22l4 6M22 -12l5 6" stroke="#B98322" stroke-width="2.500" stroke-linecap="round"/>' })],
    log_cabin: [44, () => house({ wall: '#B97F4A', roof: '#5E7F4E', door: '#6E4426', logs: '<path d="M-29 2H29M-29 11H29M-29 20H29M-29 29H29" stroke="#8A5A34" stroke-width="2.200"/><g fill="#E3B783" stroke="#8A5A34" stroke-width="1.500"><circle cx="-30" cy="6" r="3.500"/><circle cx="-30" cy="16" r="3.500"/><circle cx="-30" cy="26" r="3.500"/><circle cx="30" cy="6" r="3.500"/><circle cx="30" cy="16" r="3.500"/><circle cx="30" cy="26" r="3.500"/></g>' })],
    snowy_cabin: [44, () => house({ wall: '#C98F5C', roof: '#6E8FB8', door: '#8A4B34', logs: '<path d="M-29 8H29M-29 18H29M-29 28H29" stroke="#99683C" stroke-width="2"/>', top: '<path d="M0 -40L43 -5Q44 3 37 4Q32 10 26 3Q19 12 12 3Q5 11 -2 3Q-9 12 -16 3Q-23 10 -29 3Q-34 9 -38 3Q-44 2 -43 -5Z" fill="#fff" stroke="#A9CBE6" stroke-width="2.200" stroke-linejoin="round"/>' })],
    balloon: [27, i => { const c = BALLOON[i % 4]; return shade(9, 27) + `<path d="M0 12q-5 7 0 15" fill="none" stroke="#7F8F99" stroke-width="1.800" stroke-linecap="round"/><path d="M-4 14h8l-4-6z" fill="${dark(c, 0.2)}"/><ellipse cy="-8" rx="17" ry="19" fill="${c}" stroke="${dark(c, 0.25)}" stroke-width="2.200"/><ellipse cx="-6" cy="-15" rx="4.500" ry="6.500" fill="#fff" opacity=".65" transform="rotate(25 -6 -15)"/>`; }],
    round_tree: [30, i => { const [a, b, c] = LEAFY[i % 3]; return shade(23, 30) + `<path d="M-5 10h10l2 20h-14z" fill="#96653A" stroke="#6E4726" stroke-width="1.800"/><g stroke="${b}" stroke-width="2"><circle cx="-11" cy="4" r="15" fill="${b}"/><circle cx="12" cy="3" r="15" fill="${b}"/><circle cy="-8" r="20" fill="${a}"/></g><circle cx="-5" cy="-13" r="11" fill="${c}" opacity=".85"/><circle cx="-9" cy="-18" r="4" fill="#fff" opacity=".5"/>`; }],
    bush: [15, i => { const [a, b, c] = LEAFY[(i + 1) % 3]; return shade(15, 9) + `<g stroke="${b}" stroke-width="1.800"><circle cx="-7" cy="2" r="8" fill="${a}"/><circle cx="7" cy="2" r="8" fill="${a}"/><circle cy="-4" r="9" fill="${a}"/></g><circle cx="-2" cy="-6" r="4" fill="${c}"/><circle cx="6" cy="1" r="2" fill="#FF9BB8"/><circle cx="-7" cy="3" r="2" fill="#FFE36B"/>`; }],
    flower: [8, i => { const c = ['#FF8FB5', '#FFFFFF', '#FFD24A', '#B79CFF'][i % 4]; return `<g fill="${c}"><circle cy="-4" r="3.200"/><circle cx="4" cy="-1" r="3.200"/><circle cx="2.500" cy="3.500" r="3.200"/><circle cx="-2.500" cy="3.500" r="3.200"/><circle cx="-4" cy="-1" r="3.200"/></g><circle r="2.300" fill="#F59E2C"/>`; }],
    oasis_pool: [86, () => '<ellipse cy="4" rx="96" ry="45" fill="#D9B45E"/><ellipse rx="92" ry="42" fill="#FBE9B5"/><ellipse rx="80" ry="34" fill="#23A7A8"/><ellipse cy="3" rx="78" ry="31" fill="#3CC9C6"/><ellipse cx="-14" cy="-6" rx="50" ry="15" fill="#8FEBE2" opacity=".7"/><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M-46 8q9-6 18 0M-8 20q9-6 18 0"/></g><circle cx="27" cy="7" r="11" fill="none" stroke="#fff" stroke-width="8"/><circle cx="27" cy="7" r="11" fill="none" stroke="#F0567F" stroke-width="8" stroke-dasharray="8.600 8.700"/><g transform="translate(66 -14)"><path d="M0 30L-6 -22" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M-38 -8Q-34 -42 -4 -42T32 -16Q22 -22 14 -13Q4 -21 -5 -11Q-14 -19 -21 -8Q-30 -15 -38 -8Z" fill="#FFF6E2" stroke="#C9553F" stroke-width="2.500" stroke-linejoin="round"/><path d="M-21 -8Q-20 -30 -4 -42Q-10 -26 -5 -11Q-14 -19 -21 -8ZM14 -13Q10 -32 -4 -42Q22 -40 32 -16Q22 -22 14 -13Z" fill="#F47A55"/></g>'],
    palm: [35, i => { const k = i % 2 ? -1 : 1, fr = [[-34, 4], [-28, -18], [-4, -30], [22, -22], [34, 0]]; return shade(20, 34) + `<g transform="scale(${k} 1)"><path d="M-6 34Q-10 8 5 -10" fill="none" stroke="#8A5A2E" stroke-width="10" stroke-linecap="round"/><path d="M-6 34Q-10 8 5 -10" fill="none" stroke="#C08A4C" stroke-width="7" stroke-linecap="round"/><path d="M-10 24l7-2M-9 14l7-1M-6 4l7 1" stroke="#8A5A2E" stroke-width="2" stroke-linecap="round"/><g transform="translate(5 -12)">${fr.map(([x, y], j) => `<path d="M0 0Q${N(x * 0.45)} ${N(y - 14)} ${x} ${y + 6}Q${N(x * 0.4)} ${N(y * 0.4 + 3)} 0 0Z" fill="${j % 2 ? '#7CCB5C' : '#4FAE52'}" stroke="#2F8040" stroke-width="1.800" stroke-linejoin="round"/>`).join('')}<circle cx="-4" cy="4" r="4.500" fill="#8A5A2E"/><circle cx="5" cy="5" r="4.500" fill="#A8703C"/></g></g>`; }],
    starfish: [12, i => `<g transform="rotate(${i * 27})"><path d="M0 -11L3 -3.500L11 -3.500L4.500 1.500L7 10L0 4.800L-7 10L-4.500 1.500L-11 -3.500L-3 -3.500Z" fill="#FF9A6B" stroke="#D9683C" stroke-width="2" stroke-linejoin="round"/><circle r="1.500" fill="#fff"/><circle cy="-6" r="1.200" fill="#fff"/></g>`],
    camping_tent: [42, () => shade(38, 30) + '<path d="M0 -34L40 30H-40Z" fill="#E77A44" stroke="#A84C22" stroke-width="3" stroke-linejoin="round"/><path d="M0 -34L40 30H20Z" fill="#A84C22" opacity=".25"/><path d="M0 -20L15 30H-15Z" fill="#6E3322"/><path d="M0 -20L-15 30H-24Z" fill="#FFC79E" stroke="#A84C22" stroke-width="1.500" stroke-linejoin="round"/><path d="M0 -34L-5 -42M0 -34L5 -42" stroke="#8A5A34" stroke-width="3.500" stroke-linecap="round"/><path d="M-10 -10L-24 14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".4"/>'],
    pine: [34, () => pine(false)], snowy_pine: [34, () => pine(true)],
    igloo: [66, () => shade(66, 40) + '<path d="M-60 40Q-60 -40 0 -40T60 40Z" fill="#EAF5FF" stroke="#7FB3DC" stroke-width="3" stroke-linejoin="round"/><path d="M18 -36Q60 -22 60 40H32Q40 -6 18 -36Z" fill="#7FB3DC" opacity=".2"/><path d="M-57 18H57M-47 -4H47M-28 -25H28M-22 -4V18M22 -4V18M0 -25V-4M-38 18V40M38 18V40M-12 -40V-25M12 -40V-25" stroke="#A9CEEA" stroke-width="2.500"/><path d="M-24 40V18Q-24 -2 0 -2T24 18V40Z" fill="#D3E8F8" stroke="#7FB3DC" stroke-width="3"/><path d="M-15 40V21Q-15 7 0 7T15 21V40Z" fill="#356892"/><path d="M-42 -8Q-32 -26 -16 -31" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'],
    snowman: [34, () => shade(20, 33) + '<path d="M-14 6L-27 -4M14 6L27 -5" stroke="#8A5A34" stroke-width="3" stroke-linecap="round"/><g fill="#fff" stroke="#9CC3E2" stroke-width="2.500"><circle cy="17" r="17"/><circle cy="-9" r="13"/></g><path d="M-11 0q11 7 22 0" fill="none" stroke="#E8475A" stroke-width="6" stroke-linecap="round"/><path d="M8 2l3 12" stroke="#E8475A" stroke-width="5" stroke-linecap="round"/><circle cx="-4.500" cy="-12" r="1.900" fill="#33414C"/><circle cx="4.500" cy="-12" r="1.900" fill="#33414C"/><path d="M0 -9l11 2.500-11 2z" fill="#F47A2A"/><path d="M-13 -20H13M-8 -21V-32H8V-21Z" fill="#4A6FA5" stroke="#34507C" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cy="13" r="2" fill="#33414C"/><circle cy="21" r="2" fill="#33414C"/>'],
  };

  /* ---------- the six islands ---------- */
  // a sun of 12 round rays, 360 × 250 about (500, 350)
  const SUN = (() => { const K = 12, p = (a, k) => `${N(500 + Math.cos(a) * 360 * k)} ${N(350 + Math.sin(a) * 250 * k)}`; let d = ''; for (let i = 0; i < K; i++) { const a = i * 2 * Math.PI / K, h = Math.PI / K; d += `${i ? 'L' : 'M'}${p(a - h * 0.34, 0.965)}Q${p(a, 1.03)} ${p(a + h * 0.34, 0.965)}L${p(a + h * 0.8, 0.88)}Q${p(a + h, 0.845)} ${p(a + h * 1.2, 0.88)}`; } return d + 'Z'; })();
  const arch = (deg, r) => [500 + Math.cos(deg * Math.PI / 180) * r, 485 - Math.sin(deg * Math.PI / 180) * r];
  const SPEC = {
    g1: {
      pal: { oceanTop: '#3CA6D9', oceanBottom: '#1E84BA', surface: '#B7F0D2', rim: '#FFD1E3', cliff: '#D98DAE', path: '#F2C6B0', badge: '#E86C9F' },
      land: 'M238 288L92 196Q82 192 84 204Q104 280 78 355Q104 432 84 508Q82 520 92 514L238 424C290 530 400 560 500 560S710 530 762 424L908 514Q918 520 916 508Q896 432 922 355Q896 280 916 204Q918 192 908 196L762 288C710 182 600 150 500 150S290 182 238 288Z',
      nodes: [[165, 355, 1234], [385, 445, 'triangle'], [565, 280, 'plus'], [830, 355, 'cube']],
      deco: '<g fill="none" stroke="#fff" stroke-linecap="round" opacity=".42"><path d="M430 172Q300 300 420 400T470 545M640 180Q520 300 630 410T610 545" stroke-width="22"/><path d="M205 312L122 254M205 398L122 458M795 312L878 254M795 398L878 458" stroke-width="11"/></g>',
      props: [['gingerbread_house', 310, 235], ['swirl_lollipop', 700, 420], ['candy_cane', 610, 410]],
      scatter: [['candy', 10], ['flower', 12]],
    },
    g1b: {
      pal: { oceanTop: '#35B0E0', oceanBottom: '#1A86BE', surface: '#97D96A', rim: '#FFF2B2', cliff: '#6E9E45', path: '#E6CFA3', badge: '#F07167' },
      land: 'M130 485A370 370 0 0 1 870 485V566Q870 590 846 590H694Q670 590 670 566V485A170 170 0 0 0 330 485V566Q330 590 306 590H154Q130 590 130 566Z',
      nodes: [[225, 490, 100], [355, 295, 'ruler'], [645, 295, 'abacus'], [775, 490, 'clock']],
      deco: '<path d="M160 485A340 340 0 0 1 840 485" fill="none" stroke="#fff" stroke-width="9" opacity=".22"/>',
      props: [['cottage', 500, 170]].concat([167, 151, 135, 120, 107, 73, 60, 45, 29, 13].map((d, i) => ['balloon', ...arch(d, 338), i])),
      scatter: [['bush', 6], ['flower', 14]],
      sea: () => `<g fill="none" stroke-width="15" transform="translate(500 588)">${['#F2647C', '#FF9F45', '#FFDC5C', '#7FCF6A', '#58B7F0', '#A98BE0'].map((c, i) => `<path d="M${-136 + i * 15} 0V-34A${136 - i * 15} ${136 - i * 15} 0 0 1 ${136 - i * 15} -34V0" stroke="${c}"/>`).join('')}</g>${[402, 598].map(x => `<g transform="translate(${x} 590)" fill="#fff"><ellipse cy="13" rx="50" ry="13" fill="#BFE3F5"/><ellipse cy="8" rx="50" ry="14"/><circle cx="-24" r="19"/><circle cx="4" cy="-9" r="25"/><circle cx="29" cy="1" r="17"/></g>`).join('')}`,
    },
    g2: {
      pal: { oceanTop: '#31A4C8', oceanBottom: '#1A7B9E', surface: '#8CD166', rim: '#EAF5B8', cliff: '#5A8F3E', path: '#DFC092', badge: '#52A847' },
      land: 'M432 604Q446 570 430 546C300 552 100 440 95 200Q95 189 106 189C262 178 466 262 500 396C534 262 738 178 894 189Q905 189 905 200C900 440 700 552 570 546Q554 570 568 604Q570 620 552 621H448Q430 620 432 604Z',
      nodes: [[185, 275, 1234], [310, 395, 'plus'], [425, 480, 'balance_scale'], [575, 430, 'abacus'], [710, 335, 'set_square'], [835, 230, 'clock']],
      deco: '<g fill="none" stroke="#5FAE48" stroke-width="6" stroke-linecap="round" opacity=".5"><path d="M255 340Q300 300 300 232M365 432Q410 390 396 296M232 330Q220 390 246 440M650 380Q610 320 622 262M775 285Q742 246 752 204M640 390Q664 440 648 505M770 295Q800 345 778 410"/></g>',
      props: [['wooden_cottage', 500, 568]],
      scatter: [['round_tree', 12], ['bush', 9], ['flower', 18]], boat: [92, 565],
    },
    g2b: {
      pal: { oceanTop: '#2EB5B5', oceanBottom: '#1A8B91', surface: '#F6D982', rim: '#FFF3C4', cliff: '#CFA34E', path: '#E0B973', badge: '#E88D2E' },
      land: SUN,
      nodes: [[240, 390, 'multiply'], [330, 250, 'cube'], [510, 195, 100], [700, 255, 'ruler'], [755, 420, 'plus'], [570, 515, 'bar_chart']],
      deco: '<g fill="none" stroke="#E3BC58" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M430 470q12-8 24 0t24 0M640 330q12-8 24 0t24 0M390 330q12-8 24 0t24 0M620 150q12-8 24 0t24 0"/></g>',
      props: [['oasis_pool', 500, 365], ['beach_cottage', 365, 505]],
      scatter: [['palm', 10], ['starfish', 6], ['bush', 5]],
    },
    g3: {
      pal: { oceanTop: '#3B8AC4', oceanBottom: '#256699', surface: '#8EC77A', rim: '#DCEFC7', cliff: '#5A8A4C', path: '#C9A576', badge: '#D96B43' },
      land: 'M112 262H204Q190 190 198 128Q200 108 216 120C290 176 370 206 448 218Q440 190 446 160Q450 142 466 152C540 198 610 224 676 236Q670 214 674 196Q678 180 694 188C780 236 860 290 908 336Q922 350 908 364C860 410 780 464 694 512Q678 520 674 504Q670 486 676 464C610 476 540 502 466 548Q450 558 446 540Q440 510 448 482C370 494 290 524 216 580Q200 592 198 572Q190 510 204 440H112Q95 440 95 423V279Q95 262 112 262Z',
      nodes: [[150, 355, 1234], [270, 450, 'multiply'], [365, 265, 'set_square'], [525, 430, 'abacus'], [655, 285, 'thermometer'], [790, 355, 'divide']],
      deco: '<g fill="none" stroke="#5F9F55" stroke-width="7" stroke-linecap="round" opacity=".4"><path d="M452 232Q470 350 452 468M680 250Q696 350 680 450"/></g>',
      props: [['camping_tent', 250, 240], ['log_cabin', 397, 420]],
      scatter: [['pine', 10], ['bush', 8], ['flower', 14]],
    },
    g3b: {
      pal: { oceanTop: '#4A9BD6', oceanBottom: '#2B6FA8', surface: '#F2F8FF', rim: '#DCEEFF', cliff: '#9CC6EB', path: '#D6B78C', badge: '#3E84C9' }, ice: true,
      land: 'M120 372L196 236Q202 226 212 221L354 158Q362 154 372 153L620 141Q632 140 642 144L822 200Q834 204 838 215L883 336Q886 346 883 356L852 484Q849 496 839 502L704 578Q694 584 682 585L300 594Q288 594 278 588L156 508Q146 502 142 490L118 392Q115 381 120 372Z',
      nodes: [[185, 405, 10], [310, 265, 'square'], [455, 195, 'abacus'], [625, 210, 1234], [785, 270, 'plus'], [805, 430, 'clock'], [650, 510, 'multiply'], [480, 530, 'bar_chart']],
      deco: '<g fill="none" stroke="#B4D6F0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M212 221L240 262L226 290M838 215L812 232M883 356L846 350L826 334M278 588L292 552L276 530M400 330L424 344L418 362M700 372L724 360"/></g><g fill="#DCEBF8" opacity=".9"><ellipse cx="420" cy="292" rx="44" ry="9"/><ellipse cx="700" cy="425" rx="40" ry="8"/><ellipse cx="250" cy="520" rx="36" ry="8"/></g>',
      props: [['igloo', 525, 355], ['snowman', 632, 365], ['snowy_cabin', 340, 445]],
      scatter: [['snowy_pine', 10]],
      sea: () => [[70, 610, 1], [40, 300, 0.7], [170, 655, 0.6], [905, 560, 1], [955, 420, 0.65], [860, 640, 0.75]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 8L-22 -14L18 -18L40 2L26 20L-20 24Z" fill="#7FB3DC" transform="translate(0 9)" stroke="#7FB3DC" stroke-width="5" stroke-linejoin="round"/><path d="M-40 8L-22 -14L18 -18L40 2L26 20L-20 24Z" fill="#F2F8FF" stroke="#DCEEFF" stroke-width="5" stroke-linejoin="round"/></g>`).join(''),
    },
  };

  /* ---------- the road: one smooth Bézier line through the stops, in order, paved with stones ---------- */
  function road(spec) {
    const p = spec.nodes, seg = [];
    for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; seg.push([b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]); }
    const d = `M${p[0][0]} ${p[0][1]}` + seg.map(s => `C${N(s[1][0])} ${N(s[1][1])} ${N(s[2][0])} ${N(s[2][1])} ${s[3][0]} ${s[3][1]}`).join('');
    const pts = []; seg.forEach(s => { for (let k = 0; k <= 40; k++) { const t = k / 40, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; pts.push([0, 1].map(j => w.reduce((n, v, m) => n + v * s[m][j], 0))); } });
    return { d, pts };
  }
  const near = (pts, x, y) => { let m = 1e9; for (const q of pts) m = Math.min(m, Math.hypot(q[0] - x, q[1] - y)); return m; };
  function paving(r, col) {
    let out = '', run = 0, k = 0;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); run += l; if (run < 15 || !l) continue; run = 0; k++;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, g = N(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);
      [-6.5, 6.5].forEach((o, j) => { const c = [light(col, 0.42), light(col, 0.2), light(col, 0.58)][(k + j * 2) % 3], s = (k % 2 ? 1 : -1) * 2; out += `<rect x="-6" y="-5" width="${11 + (k + j) % 3}" height="10" rx="4.500" fill="${c}" stroke="${dark(col, 0.22)}" stroke-width="1.200" transform="translate(${N(b[0] + nx * o + ny * s * (j ? 1 : -1))} ${N(b[1] + ny * o - nx * s * (j ? 1 : -1))}) rotate(${g})"/>`; });
    }
    return out;
  }

  /* ---------- where the scattered props go: on the land, clear of the road, the stops and one another ---------- */
  const NS = 'http://www.w3.org/2000/svg', placed = {};
  function layout(key) {
    if (placed[key]) return placed[key];
    const spec = SPEC[key], r = road(spec), rng = U.makeRng(77 + key.length * 13 + key.charCodeAt(1));
    const items = spec.props.map(([type, x, y, i]) => ({ type, x, y, i: i || 0, r: P[type][0], fixed: true }));
    const svg = document.createElementNS(NS, 'svg'), probe = document.createElementNS(NS, 'path'); probe.setAttribute('d', spec.land); svg.append(probe); svg.style.cssText = 'position:absolute;width:0;height:0'; document.body.append(svg);
    const on = (x, y) => { try { return probe.isPointInFill(new DOMPoint(x, y)); } catch (e) { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; try { return probe.isPointInFill(pt); } catch (e2) { return false; } } };
    const fits = (x, y, q) => { for (let k = 0; k < 8; k++) if (!on(x + Math.cos(k * 0.785) * (q + 4), y + Math.sin(k * 0.785) * (q + 4))) return false; return true; };
    spec.scatter.forEach(([type, n]) => {
      let got = 0;
      // full size first, then smaller ones for the gaps that are left
      for (let t = 0; t < 4200 && got < n; t++) {
        const k = t < 1400 ? 1 : t < 2800 ? 0.82 : 0.66, q = P[type][0] * k;
        const x = 100 + rng() * 800, y = 120 + rng() * 480;
        if (spec.nodes.some(p => Math.hypot(p[0] - x, p[1] - y) < q + NODE_R + 5) || items.some(o => Math.hypot(o.x - x, o.y - y) < o.r + q + 1) || near(r.pts, x, y) < q + ROAD + 3 || !fits(x, y, q)) continue;
        items.push({ type, x: Math.round(x), y: Math.round(y), i: got++, r: q, k });
      }
    });
    svg.remove(); items.sort((a, b) => a.y + a.r - b.y - b.r);
    return (placed[key] = { road: r, items });
  }
  const put = o => `<g transform="translate(${N(o.x)} ${N(o.y)})${o.k && o.k < 1 ? ` scale(${o.k})` : ''}">${P[o.type][1](o.i)}</g>`;

  /* ---------- the layers ---------- */
  let uid = 0;
  // the island itself: foam, cliff, rim, surface
  function body(spec, id, big) {
    const c = spec.pal, use = (at, more) => `<use href="#${id}l" ${more} transform="translate(0 ${at})"/>`, rim = big ? 26 : 34;
    let side = ''; for (let y = CLIFF; y > 0; y -= 4) side += use(y, `fill="${y > 14 ? dark(c.cliff, 0.2) : c.cliff}" stroke="${y > 14 ? dark(c.cliff, 0.2) : c.cliff}" stroke-width="${rim}"`);
    return `<defs><path id="${id}l" d="${spec.land}" stroke-linejoin="round"/><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.surface, 0.35)}"/><stop offset="1" stop-color="${spec.ice ? mix(c.surface, c.cliff, 0.22) : c.surface}"/></linearGradient></defs>`
      + (big ? `<g class="foam">${use(20, 'fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="82"')}${use(20, 'fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="56"')}</g>` : '')
      + `<g class="cliff">${side}${big ? use(6, `fill="none" stroke="${dark(c.cliff, 0.32)}" stroke-opacity=".5" stroke-width="${rim}"`) : ''}</g>`
      + `<g class="surface">${use(0, `fill="${c.rim}" stroke="${c.rim}" stroke-width="${rim}"`)}${use(0, `fill="url(#${id}s)" stroke="${mix(c.surface, c.cliff, 0.55)}" stroke-width="3"`)}`;
  }
  function draw(key) {
    const spec = SPEC[key], c = spec.pal, id = 'il' + (++uid), L = layout(key), [bx, by] = spec.boat || [895, 88];
    const glint = (x, y, d) => `<path class="adv-twinkle" style="animation-delay:${d}s" d="M${x} ${y - 11}l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/>`;
    const wave = (x, y, k) => `<path d="M${x} ${y}q${14 * k} ${-11 * k} ${28 * k} 0t${28 * k} 0t${28 * k} 0"/>`;
    return `<svg viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g class="ocean"><defs><linearGradient id="${id}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.oceanTop, 0.12)}"/><stop offset="1" stop-color="${c.oceanBottom}"/></linearGradient><radialGradient id="${id}h" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
        <rect width="1000" height="700" fill="url(#${id}o)"/><rect width="1000" height="700" fill="url(#${id}h)"/>
        <g class="adv-wave" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="4.500" stroke-linecap="round">${wave(620, 48, 1)}${wave(30, 150, 0.8)}${wave(40, 660, 1.1)}${wave(800, 664, 1)}${wave(920, 250, 0.8)}</g>
        <g class="adv-wave2" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round">${wave(420, 90, 0.8)}${wave(420, 676, 0.9)}${wave(910, 600, 0.9)}${wave(10, 420, 0.7)}</g>
        ${glint(360, 60, 0)}${glint(955, 180, 1.1)}${glint(300, 660, 2.2)}${glint(28, 560, 0.6)}
        <g transform="translate(${bx} ${by})"><g class="adv-boat"><ellipse cy="39" rx="52" ry="6" fill="#fff" opacity=".45"/><path d="M4 -46V16" stroke="#8A5A34" stroke-width="5" stroke-linecap="round"/><path d="M9 -42Q42 -16 44 10H9Z" fill="#fff" stroke="#C9DCE6" stroke-width="2" stroke-linejoin="round"/><path d="M-1 -36Q-26 -12 -30 10H-1Z" fill="#FFD36B" stroke="#E0A93A" stroke-width="2" stroke-linejoin="round"/><path d="M-44 16H50Q44 38 28 38H-24Q-38 38 -44 16Z" fill="#D9814A" stroke="#9B522A" stroke-width="2.500" stroke-linejoin="round"/><path d="M-40 23H46" stroke="#fff" stroke-width="3.500" opacity=".7"/></g></g>
        ${spec.sea ? spec.sea() : ''}</g>
      ${body(spec, id, true)}${spec.deco}
        <path d="${L.road.d}" transform="translate(0 4)" fill="none" stroke="${dark(c.path, 0.4)}" stroke-opacity=".35" stroke-width="36" stroke-linecap="round"/><path d="${L.road.d}" fill="none" stroke="${dark(c.path, 0.18)}" stroke-width="33" stroke-linecap="round"/><path d="${L.road.d}" fill="none" stroke="${c.path}" stroke-width="28" stroke-linecap="round"/>${paving(L.road, c.path)}
        ${L.items.map(put).join('')}</g></svg>`;
  }
  const BOX = '40 90 920 560';
  const MINI = { g1: [['swirl_lollipop', 500, 340, 2.6], ['candy', 300, 370, 3]], g1b: [['balloon', 235, 420, 3], ['balloon', 500, 220, 3], ['balloon', 765, 420, 3]], g2: [['round_tree', 270, 320, 3], ['round_tree', 730, 320, 3]], g2b: [['palm', 340, 330, 3], ['palm', 660, 330, 3]], g3: [['pine', 330, 330, 3], ['pine', 610, 340, 2.7]], g3b: [['igloo', 420, 360, 2.2], ['snowy_pine', 700, 340, 3]] };
  const mini = key => { const spec = SPEC[key]; return `${spec.sea && !spec.ice ? spec.sea() : ''}${body(spec, 'im' + (++uid), false)}${MINI[key].map(([t, x, y, k], i) => `<g transform="translate(${x} ${y}) scale(${k})">${P[t][1](i)}</g>`).join('')}</g>`; };
  function overlaps(key) {
    const L = layout(key), out = [];
    L.items.forEach((o, a) => { const name = `${o.type}@${N(o.x)},${N(o.y)}`, rr = o.r * 0.92; if (near(L.road.pts, o.x, o.y) < rr + ROAD) out.push(name + ' road'); SPEC[key].nodes.forEach((n, i) => { if (Math.hypot(n[0] - o.x, n[1] - o.y) < rr + NODE_R) out.push(`${name} stop ${i + 1}`); }); L.items.slice(a + 1).forEach(q => { if (Math.hypot(q.x - o.x, q.y - o.y) < (o.r + q.r) * 0.85) out.push(`${name} ${q.type}`); }); });
    return out;
  }
  window.Isles = { SPEC, BOX, draw, mini, icon, overlaps, count: key => layout(key).items.reduce((n, o) => (n[o.type] = (n[o.type] || 0) + 1, n), {}) };
})();
