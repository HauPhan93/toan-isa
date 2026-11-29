/* Toán ISA — "ISA phiêu lưu": a small math adventure in the ISA style (user, 2026-11-29: "tìm hiểu game Prodigy Math
 * Game … custom lại theo phong cách của isa"). Only the genre is borrowed — answer questions to get through
 * challenges, collect companions — every name, character, picture and place here is our own.
 *   - an island per grade (first version: Lớp 2, "Đảo Mầm Xanh"), its stations are the KNTT topics in book order;
 *   - at a station the mischievous Rối Số has tangled the numbers: each right answer fires ISA's fixing beam and
 *     undoes one tangle; a wrong answer costs ISA one battery cell; no violence, no "death" — ISA just recharges;
 *   - a fixed Rối Số at some stations becomes a robot friend (Mèo Mướp, Chép Vàng, Trâu Tí) with a small power;
 *   - stars buy paint for ISA (the colour is used on every screen of the app);
 *   - questions come from the app's own lesson generators (number / choice answers), getting harder on a streak.
 * No ads, nothing to buy with money, works offline. API: Adventure.open(api), Adventure.applyPaint(state).
 */
(function () {
  'use strict';
  const L = U.L;
  const CSS = `
.adv-wrap { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 18px calc(18px + var(--safe-b, 0px)); }
.adv-in { max-width: 980px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
/* every ISA picture in the adventure fits the box it is put in (the rover drawing has its own minimum size, which
   made ISA on the phone map 125 px wide over a 41 px spot — user, 2026-11-29) */
.adv-wrap .viz-mascot, .adv-wrap .viz-mascot svg { width: 100% !important; height: auto !important; min-width: 0 !important; max-width: none !important; display: block; }
/* the island map */
.adv-map { position: relative; width: 100%; aspect-ratio: 600 / 380; border-radius: 26px; overflow: hidden; box-shadow: var(--shadow);
  background: radial-gradient(ellipse at 50% 120%, #7FE3F0 0%, #3FC3D9 45%, #1FA3C4 100%); }
.adv-map > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.adv-wave { animation: advWave 6s ease-in-out infinite; }
@keyframes advWave { 50% { transform: translateX(14px); } }
.adv-node { position: absolute; transform: translate(-50%, -50%); width: 13%; aspect-ratio: 1; border-radius: 50%; border: 0; padding: 0;
  background: #fff; box-shadow: 0 5px 0 #C9D6D9, 0 8px 14px rgba(0, 40, 60, .25); display: grid; place-items: center; font-size: clamp(22px, 4.4vw, 40px); }
.adv-node:active { transform: translate(-50%, -50%) scale(.94); }
.adv-node.lock { background: #E3EAEC; filter: grayscale(1); opacity: .8; }
.adv-node.done { background: #FFF4CC; box-shadow: 0 5px 0 #E7C34A, 0 8px 14px rgba(0, 40, 60, .25); }
.adv-node.next { animation: advPulse 1.6s ease-in-out infinite; }
@keyframes advPulse { 50% { box-shadow: 0 5px 0 #C9D6D9, 0 0 0 9px rgba(255, 255, 255, .55); } }
.adv-node .no { position: absolute; top: -6%; left: -6%; width: 38%; aspect-ratio: 1; border-radius: 50%; background: var(--orange, #F47A2A); color: #fff; font: 900 clamp(11px, 1.9vw, 17px)/1 var(--font); display: grid; place-items: center; }
.adv-node.done .no { background: #2FB36B; } .adv-node.lock .no { background: #8DA2AA; }
.adv-node .flag { position: absolute; right: -10%; top: -14%; font-size: 55%; }
.adv-rover { position: absolute; width: 11%; transform: translate(-50%, -100%); pointer-events: none; animation: advBob 1.8s ease-in-out infinite; transition: left .8s ease, top .8s ease; }
@keyframes advBob { 50% { transform: translate(-50%, -106%); } }
.adv-title { position: absolute; left: 4%; top: 5%; color: #fff; font: 900 clamp(18px, 3.4vw, 30px)/1.1 var(--font); text-shadow: 0 2px 0 rgba(0, 60, 80, .35); }
.adv-title small { display: block; font-size: 52%; font-weight: 800; opacity: .9; }
.adv-row { display: flex; gap: 12px; flex-wrap: wrap; }
.adv-box { flex: 1 1 280px; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
.adv-box h3 { margin: 0; font-size: 17px; font-weight: 900; color: var(--ink-2); }
.adv-pals { display: flex; gap: 10px; flex-wrap: wrap; }
.adv-palcard { display: flex; align-items: center; gap: 10px; padding: 8px 12px 8px 8px; border-radius: 16px; background: #F3F7F8; box-shadow: inset 0 0 0 2px #E1EAEC; font-size: 14px; font-weight: 700; color: var(--ink-2); }
.adv-palcard b { display: block; font-size: 16px; color: var(--ink); }
.adv-palcard.off { opacity: .45; filter: grayscale(1); }
/* a robot friend: an animal face in a little round robot body */
.adv-pal { position: relative; flex: none; width: 54px; height: 54px; border-radius: 18px; background: linear-gradient(160deg, #DFF5F3, #A9E3DE); box-shadow: inset 0 -4px 0 rgba(0, 0, 0, .08), 0 3px 0 #8CCFC9; display: grid; place-items: center; font-size: 30px; }
.adv-pal::before { content: ''; position: absolute; top: -9px; left: 50%; width: 3px; height: 9px; margin-left: -1.5px; background: #8A9BA6; }
.adv-pal::after { content: ''; position: absolute; top: -14px; left: 50%; width: 9px; height: 9px; margin-left: -4.5px; border-radius: 50%; background: var(--orange, #F47A2A); }
.adv-pal.big { width: 96px; height: 96px; border-radius: 30px; font-size: 56px; }
/* the battle */
.adv-battle { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); }
@media (orientation: landscape) and (min-width: 900px) {
  .adv-battle { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); grid-template-areas: "arena pad" "board pad"; align-items: start; }
  .adv-arena { grid-area: arena; } .adv-board { grid-area: board; } .adv-pad { grid-area: pad; }
  .adv-battle .adv-arena { height: clamp(220px, 40vh, 320px); }
}
@media (orientation: portrait) and (min-width: 641px) { .adv-pad .adv-keys { grid-template-columns: repeat(6, minmax(0, 1fr)); } .adv-battle .adv-arena { height: 240px; } }
.adv-arena { position: relative; height: 190px; border-radius: 24px; overflow: hidden; box-shadow: var(--shadow);
  background: linear-gradient(180deg, #8FE3F2 0%, #C9F2F7 58%, #9BD873 58%, #7CC35A 100%); }
/* the characters are sized by the arena's height and keep their drawings' proportions (ISA 200 × 224, the Tangler
   172 × 176), so they match on every screen and stand below the battery and tangle bars (user, 2026-11-29) */
.adv-arena .isa { position: absolute; left: 7%; bottom: 6%; height: 66%; aspect-ratio: 200 / 224; width: auto; }
.adv-arena .isa > .viz, .adv-arena .isa svg { width: 100% !important; height: 100% !important; display: block; }
.adv-arena .isa.oops { animation: advOops .5s ease; }
@keyframes advOops { 30% { transform: translateX(-10px) rotate(-6deg); } 60% { transform: translateX(4px) rotate(3deg); } }
.adv-arena .mates { position: absolute; left: 2%; bottom: 6px; display: flex; flex-direction: column; gap: 4px; }
.adv-arena .mates .adv-pal { width: 34px; height: 34px; border-radius: 12px; font-size: 19px; }
.adv-arena .mates .adv-pal::before { top: -6px; height: 6px; } .adv-arena .mates .adv-pal::after { top: -10px; width: 7px; height: 7px; margin-left: -3.5px; }
.adv-arena .roi { position: absolute; right: 8%; bottom: 7%; height: 60%; aspect-ratio: 172 / 176; width: auto; }
.adv-arena .roi svg { height: 100%; width: 100%; }
.roi svg { width: 100%; height: auto; overflow: visible; display: block; }
.roi .body { transform-origin: 80px 136px; animation: advSquish 1.4s ease-in-out infinite; }
@keyframes advSquish { 50% { transform: scale(1.05, .95); } }
.roi .dig { animation: advSpin 5s linear infinite; transform-origin: 80px 78px; }
@keyframes advSpin { to { transform: rotate(360deg); } }
.roi.hit svg { animation: advHit .45s ease; }
@keyframes advHit { 20% { transform: translateX(10px) rotate(6deg); filter: brightness(1.8); } 60% { transform: translateX(-6px); } }
.roi.dodge svg { animation: advDodge .6s ease; }
@keyframes advDodge { 40% { transform: translate(18px, -26px) rotate(12deg); } }
.roi.calm .body { animation: advHappy 1s ease-in-out infinite; }
@keyframes advHappy { 50% { transform: translateY(-6px); } }
.adv-hp { position: absolute; right: 4%; top: 10px; display: flex; gap: 3px; padding: 4px 8px; border-radius: 12px; background: rgba(255, 255, 255, .85); font-size: 17px; }
.adv-hp i { font-style: normal; transition: all .3s; } .adv-hp i.gone { opacity: .15; transform: scale(.6); filter: grayscale(1); }
.adv-bat { position: absolute; left: 4%; top: 10px; display: flex; gap: 3px; padding: 6px 8px; border-radius: 12px; background: rgba(255, 255, 255, .85); }
.adv-bat i { width: 12px; height: 18px; border-radius: 3px; background: #2FB36B; box-shadow: inset 0 0 0 2px rgba(0, 0, 0, .08); transition: background .3s; }
.adv-bat i.empty { background: #D9E2E4; }
.adv-beam { position: absolute; height: 12px; border-radius: 6px; transform-origin: left center; pointer-events: none;
  background: linear-gradient(90deg, rgba(255, 233, 120, .2), #FFE978 30%, #9FF3FF); box-shadow: 0 0 14px #FFE978, 0 0 28px rgba(159, 243, 255, .8); animation: advBeam .55s ease-out forwards; }
@keyframes advBeam { 0% { transform: scaleX(0); opacity: 1; } 60% { transform: scaleX(1); opacity: 1; } 100% { transform: scaleX(1); opacity: 0; } }
.adv-boom { position: absolute; font-size: 38px; pointer-events: none; animation: advBoom .7s ease-out forwards; }
@keyframes advBoom { from { transform: translate(-50%, -50%) scale(.3); opacity: 1; } to { transform: translate(-50%, -50%) scale(1.6); opacity: 0; } }
.adv-say { position: absolute; left: 50%; top: 12px; transform: translateX(-50%); max-width: 46%; padding: 8px 12px; border-radius: 16px; background: #fff; font-size: 15px; font-weight: 800; color: var(--ink); text-align: center; box-shadow: 0 4px 12px rgba(0, 40, 60, .18); animation: advPop .3s ease both; }
@keyframes advPop { from { transform: translateX(-50%) scale(.8); opacity: 0; } to { transform: translateX(-50%); opacity: 1; } }
.adv-board { border-radius: 20px; padding: 14px 18px; min-height: 96px; border: 9px solid var(--wood, #B9773F);
  background: linear-gradient(170deg, #356A57 0%, var(--board, #2F5D4C) 45%, var(--board-d, #234A3C) 100%); color: var(--chalk, #F4F7F2); font-family: var(--chalk-font);
  box-shadow: inset 0 0 40px rgba(0, 0, 0, .3), 0 0 0 3px var(--wood-d, #8C5428); display: flex; flex-direction: column; gap: 8px; }
.adv-q { display: flex; gap: 10px; align-items: flex-start; }
.adv-q .t { flex: 1; font-size: 26px; line-height: 1.3; white-space: pre-line; }
.adv-board .viz { max-width: 420px; margin: 0 auto; }
.adv-board .viz svg { max-height: 170px; }
.adv-msg { font-family: var(--font); font-size: 16px; font-weight: 800; border-radius: 12px; padding: 8px 10px; }
.adv-msg.hint { background: #FFF6DB; color: #7A5600; } .adv-msg.how { background: #E3F7EC; color: #13693E; white-space: pre-line; }
.adv-pad { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.adv-disp { min-height: 58px; border-radius: 16px; background: #F2FAFA; box-shadow: inset 0 0 0 3px #D6EFED; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 32px; font-weight: 900; color: var(--ink); }
.adv-disp .ph { color: #B4CBCF; } .adv-disp .unit { font-size: 18px; color: var(--ink-2); }
.adv-disp.wrong { box-shadow: inset 0 0 0 3px var(--bad, #E5484D); animation: shake .4s; }
.adv-row1 { display: flex; gap: 10px; align-items: stretch; } .adv-row1 .adv-disp { flex: 1; min-width: 0; } .adv-row1 .btn { flex: none; }
.adv-keys { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.adv-keys .key { height: 52px; }
.adv-opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.adv-opt { min-height: 62px; padding: 8px 10px; border-radius: 18px; background: #F2FAFA; box-shadow: inset 0 0 0 3px #D6EFED, 0 4px 0 #D6EFED; font-size: 24px; font-weight: 900; color: var(--ink); }
.adv-opt.wrong { background: #FDE8E9; box-shadow: inset 0 0 0 3px var(--bad, #E5484D); animation: shake .4s; }
.adv-opt.right { background: #E3F7EC; box-shadow: inset 0 0 0 3px #2FB36B; }
.adv-powers { display: flex; gap: 8px; flex-wrap: wrap; }
.adv-pow { display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 4px 12px 4px 6px; border-radius: 14px; background: #F3F0FF; box-shadow: inset 0 0 0 2px #DCD3FB; font-size: 14px; font-weight: 800; color: #5B3FC4; }
.adv-pow .adv-pal { width: 32px; height: 32px; border-radius: 10px; font-size: 18px; }
.adv-pow .adv-pal::before, .adv-pow .adv-pal::after { display: none; }
.adv-pow[disabled] { opacity: .4; }
.adv-end { padding: 20px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
.adv-end h2 { margin: 0; font-size: 28px; font-weight: 900; color: var(--ink); }
.adv-end p { margin: 0; font-size: 18px; font-weight: 700; color: var(--ink-2); max-width: 520px; }
.adv-end .roi { width: 150px; }
.adv-morph { min-height: 150px; display: grid; place-items: center; transition: transform .45s, opacity .45s, filter .45s; }
.adv-morph.poof { transform: scale(1.4) rotate(20deg); opacity: 0; filter: brightness(2.2); }
.adv-pal.born { animation: advPop2 .6s cubic-bezier(.3, 1.6, .5, 1) both; }
.adv-gift { display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 20px; background: #FFF6DB; text-align: left; animation: advPop2 .5s cubic-bezier(.3, 1.6, .5, 1) both; }
@keyframes advPop2 { from { transform: scale(.5); opacity: 0; } to { transform: none; opacity: 1; } }
.adv-gift b { display: block; font-size: 20px; color: var(--ink); }
.adv-up { background: #E9F8F7; } .adv-upisa { width: 78px; flex: none; margin: 4px 18px 0; }
/* the paint shop */
.adv-paints { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.adv-paint { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 8px; border-radius: 20px; background: #F3F7F8; box-shadow: inset 0 0 0 2px #E1EAEC; font-size: 15px; font-weight: 800; color: var(--ink); }
.adv-paint.on { background: #E3F7EC; box-shadow: inset 0 0 0 3px #2FB36B; }
.adv-paint .mini { width: 84px; }
.adv-paint .price { font-size: 14px; color: #B7791F; }
.adv-shopisa { width: 150px; margin: 0 auto; }
@media (max-width: 640px) {
  .adv-wrap { padding: 0 10px calc(12px + var(--safe-b, 0px)); }
  .adv-battle .adv-arena { height: 170px; }
  .adv-q .t { font-size: 21px; } .adv-pad .adv-keys { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; } .adv-keys .key { height: 42px; font-size: 21px; }
  .adv-disp { min-height: 48px; font-size: 26px; } .adv-pad { padding: 10px; gap: 8px; } .adv-opt { font-size: 21px; min-height: 54px; }
  .adv-say { font-size: 13px; max-width: 40%; top: 46px; left: 56%; }
  .adv-arena .mates { display: none; }
  .adv-board .viz svg { max-height: 120px; } .adv-board { padding: 10px 14px; }
  .adv-pow { font-size: 13px; padding-right: 8px; }
}
@media (max-width: 640px) and (max-height: 620px) { .adv-battle .adv-arena { height: 130px; } .adv-say { top: 40px; } }
@media (prefers-reduced-motion: reduce) { .adv-map *, .adv-arena *, .adv-end * { animation-duration: .01s !important; animation-iteration-count: 1 !important; } }
`;
  let api = null, timers = [], curQ = null;   // curQ: the question on the board (read by the tests)
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  function css() { if (!document.getElementById('adv-css')) { const st = el('style'); st.id = 'adv-css'; st.textContent = CSS; document.head.append(st); } }
  function save(S) {
    if (!S.adv || typeof S.adv !== 'object') S.adv = {};
    const A = S.adv;
    if (!A.cleared || typeof A.cleared !== 'object') A.cleared = {};
    if (!Array.isArray(A.pals)) A.pals = [];
    if (!Array.isArray(A.paints)) A.paints = ['orange'];
    if (!A.paint) A.paint = 'orange';
    return A;
  }
  const adv = () => save(api.state());

  /* ---------- content ---------- */
  const PALS = {
    meo: { icon: '🐱', name: L('Mèo Mướp', 'Tabby'), power: L('Gợi ý ngay', 'A hint now'), about: L('Chỉ cho bé một gợi ý', 'Gives you a hint') },
    ca: { icon: '🐟', name: L('Chép Vàng', 'Goldie'), power: L('Khiên pin', 'Battery shield'), about: L('Lần sai tới, ISA không mất pin', 'Your next mistake costs no battery') },
    trau: { icon: '🐃', name: L('Trâu Tí', 'Little Ox'), power: L('Tia đôi', 'Double beam'), about: L('Câu đúng tới gỡ được 2 nút rối', 'Your next right answer undoes 2 tangles') },
  };
  // an island per grade; a station is a topic of the book, with the number of tangles to undo and its reward
  const ISLANDS = [{
    grade: 2, name: L('Đảo Mầm Xanh', 'Sprout Island'), sub: L('Lớp 2 · Học kì 1', 'Grade 2 · Term 1'),
    stations: [
      { topic: 0, hp: 4, color: '#F28BB0', pal: 'meo', at: [12, 74] },
      { topic: 1, hp: 5, color: '#A78BFA', at: [31, 52] },
      { topic: 2, hp: 5, color: '#60A5FA', pal: 'ca', at: [50, 72] },
      { topic: 3, hp: 6, color: '#F59E0B', at: [69, 47] },
      { topic: 4, hp: 6, color: '#34D399', pal: 'trau', at: [87, 26] },
    ],
  }];
  const PAINTS = [
    { id: 'orange', color: '#F47A2A', name: L('Cam ISA', 'ISA orange'), price: 0 },
    { id: 'berry', color: '#EC5C8F', name: L('Hồng dâu', 'Berry pink'), price: 5 },
    { id: 'sky', color: '#3B9BE8', name: L('Xanh trời', 'Sky blue'), price: 5 },
    { id: 'leaf', color: '#2FB36B', name: L('Xanh lá', 'Leaf green'), price: 8 },
    { id: 'grape', color: '#8B5CF6', name: L('Tím nho', 'Grape'), price: 8 },
    { id: 'sun', color: '#E8A90C', name: L('Vàng nắng', 'Sunshine'), price: 10 },
  ];
  // ISA levels up with every stop fixed (user, 2026-11-29: "đánh bại robot sẽ nâng cấp lên, là con robot ở màn hình
  // chính luôn"): each level adds one part, kept on every picture of ISA in the app
  const UPGRADES = [
    { name: L('Ăng-ten sao', 'Star antenna'), icon: '⭐' },
    { name: L('Bánh xe phun lửa', 'Rocket wheels'), icon: '🔥' },
    { name: L('Huy hiệu anh hùng', 'Hero badge'), icon: '🏅' },
    { name: L('Đôi cánh bạc', 'Silver wings'), icon: '🪽' },
    { name: L('Vương miện sáng', 'Shining crown'), icon: '👑' },
  ];
  const levelOf = S => { const A = S && S.adv; return A && A.cleared ? Math.min(UPGRADES.length, Object.keys(A.cleared).length) : 0; };
  const NS = 'http://www.w3.org/2000/svg';
  const svgFrag = (markup, cls) => { const g = document.createElementNS(NS, 'g'); if (cls) g.setAttribute('class', cls); g.innerHTML = markup; return g; };
  // draw the parts on a rover picture (its 200 × 224 frame): wings behind the body, the rest on top
  function decorate(el, S) {
    const lv = levelOf(S);
    if (!el || !lv) return el;
    const svg = el.tagName && el.tagName.toLowerCase() === 'svg' ? el : el.querySelector('svg');
    const top = svg && svg.querySelector(':scope > g');
    const bob = top && [...top.children].find(c => c.tagName.toLowerCase() === 'g');
    if (!bob || bob.querySelector('.isa-up')) return el;
    if (lv >= 4) bob.insertBefore(svgFrag('<path d="M52 118C26 100 6 104 2 120c14-2 22 2 26 8-12 0-20 6-20 14 12-6 26-4 40 2z" fill="#E6EEF2" stroke="#9AA9B3" stroke-width="2.5" stroke-linejoin="round"/><path d="M148 118c26-18 46-14 50 2-14-2-22 2-26 8 12 0 20 6 20 14-12-6-26-4-40 2z" fill="#E6EEF2" stroke="#9AA9B3" stroke-width="2.5" stroke-linejoin="round"/>', 'isa-up isa-wings'), bob.firstChild);
    let front = '';
    if (lv >= 1) front += '<path d="M100 -2l3.6 7.4 8.2 1.2-5.9 5.8 1.4 8.1-7.3-3.8-7.3 3.8 1.4-8.1-5.9-5.8 8.2-1.2z" fill="#FFC93C" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>';
    if (lv >= 2) front += '<g class="isa-fire"><path d="M38 200c-12-2-20 4-26 0 6-4 4-12 14-14z" fill="#FF8A3D"/><path d="M38 197c-8-1-12 2-16 0 4-3 3-7 9-8z" fill="#FFD84D"/><path d="M162 200c12-2 20 4 26 0-6-4-4-12-14-14z" fill="#FF8A3D"/><path d="M162 197c8-1 12 2 16 0-4-3-3-7-9-8z" fill="#FFD84D"/></g>';
    if (lv >= 3) front += '<circle cx="138" cy="164" r="10" fill="#FFC93C" stroke="#fff" stroke-width="2.5"/><path d="M138 158l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#fff"/>';
    if (lv >= 5) front += '<path d="M76 34l6-14 9 10 9-14 9 14 9-10 6 14z" fill="#FFC93C" stroke="#E8A90C" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="27" r="2.6" fill="#EC5C8F"/><g class="isa-glow" fill="#FFE978"><path d="M24 70l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M178 54l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6z"/><path d="M172 150l1.4 4 4 1.4-4 1.4-1.4 4-1.4-4-4-1.4 4-1.4z"/></g>';
    if (front) bob.appendChild(svgFrag(front, 'isa-up'));
    if (!document.getElementById('isa-up-css')) {
      const st = document.createElement('style'); st.id = 'isa-up-css';
      st.textContent = '.isa-fire{animation:isaFire .35s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}@keyframes isaFire{to{transform:scaleX(1.25);opacity:.8}}.isa-glow{animation:isaGlow 1.6s ease-in-out infinite}@keyframes isaGlow{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.isa-fire,.isa-glow{animation:none}}';
      document.head.append(st);
    }
    svg.style.overflow = 'visible';
    return el;
  }
  const topicOf = (isl, s) => { const g = (window.CURRICULUM || []).find(x => x.grade === isl.grade); return g && g.topics[isl.stations[s].topic]; };
  const keyOf = (isl, s) => `g${isl.grade}s${s}`;

  // ISA's colour on every screen: the rover's orange parts take the chosen paint
  function applyPaint(S) {
    const A = S && S.adv, p = PAINTS.find(x => A && x.id === A.paint);
    const root = document.documentElement;
    if (p && p.id !== 'orange') { root.style.setProperty('--isa-paint', p.color); root.classList.add('isa-painted'); } else { root.classList.remove('isa-painted'); root.style.removeProperty('--isa-paint'); }
    if (!document.getElementById('adv-paint-css')) { const st = el('style'); st.id = 'adv-paint-css'; st.textContent = '.isa-painted .viz-mascot [fill="#F47A2A"], .isa-painted .viz-mascot [fill="#f47a2a"] { fill: var(--isa-paint); } .isa-painted .viz-mascot [fill="#E0651A"], .isa-painted .viz-mascot [fill="#e0651a"] { fill: color-mix(in srgb, var(--isa-paint) 80%, #000); }'; document.head.append(st); }
  }

  /* ---------- pictures (our own drawings) ---------- */
  // Rối Số: a soft blob that tangled the numbers — cheeky when tangled, smiling once fixed
  function roiSvg(color, calm) {
    const eyes = calm
      ? '<path d="M54 72q8-9 16 0M90 72q8-9 16 0" fill="none" stroke="#1E3A4C" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="92" r="7" fill="#FF9DB5" opacity=".7"/><circle cx="112" cy="92" r="7" fill="#FF9DB5" opacity=".7"/><path d="M62 98q18 16 36 0" fill="none" stroke="#1E3A4C" stroke-width="5" stroke-linecap="round"/>'
      : '<ellipse cx="62" cy="76" rx="11" ry="13" fill="#fff"/><ellipse cx="98" cy="76" rx="11" ry="13" fill="#fff"/><circle cx="65" cy="79" r="5.5" fill="#1E3A4C"/><circle cx="95" cy="79" r="5.5" fill="#1E3A4C"/><path d="M48 58l22 8M112 58l-22 8" stroke="#1E3A4C" stroke-width="5" stroke-linecap="round"/><path d="M62 104l8-7 8 7 8-7 8 7" fill="none" stroke="#1E3A4C" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
    const digs = calm
      ? '<g font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="20" fill="#2FB36B" stroke="#fff" stroke-width="4" paint-order="stroke" text-anchor="middle"><text x="56" y="14">1</text><text x="80" y="8">2</text><text x="104" y="14">3</text></g>'
      : '<g class="dig" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="22" text-anchor="middle"><g stroke="#fff" stroke-width="4" paint-order="stroke"><text x="80" y="0" fill="#F47A2A" transform="rotate(-20 80 0)">7</text><text x="152" y="80" fill="#7C5CE0" transform="rotate(25 152 80)">?</text><text x="80" y="160" fill="#F47A2A" transform="rotate(160 80 160)">3</text><text x="8" y="80" fill="#7C5CE0" transform="rotate(-70 8 80)">5</text></g></g>';
    return `<svg viewBox="-6 -14 172 176" aria-hidden="true">${digs}<g class="body"><path d="M80 22c40 0 60 30 58 62-2 34-28 52-58 52s-58-16-58-50c0-34 20-64 58-64z" fill="${color}"/>
      <path d="M66 24c-4-10 2-18 10-14M84 22c2-12 12-14 16-6" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="62" cy="44" rx="16" ry="8" fill="#fff" opacity=".3"/>${eyes}</g></svg>`;
  }
  const palEl = (id, big) => { const p = PALS[id]; const d = el('div', 'adv-pal' + (big ? ' big' : ''), p.icon); d.setAttribute('aria-hidden', 'true'); return d; };
  const isaEl = (mood, cls) => { const d = el('div', cls || 'isa'); d.append(api.mascot(mood)); return d; };

  /* ---------- 1. the island map ---------- */
  function showMap(iIdx) {
    css(); clearTimers(); api.stopSpeech();
    const isl = ISLANDS[iIdx | 0], A = adv(), h = api.h;
    const cleared = s => !!A.cleared[keyOf(isl, s)];
    const nextS = isl.stations.findIndex((_, s) => !cleared(s));
    const map = el('div', 'adv-map');
    // sea, island, path (drawn in the map's own 600 × 380 frame)
    const pts = isl.stations.map(s => [s.at[0] * 6, s.at[1] * 3.8]);
    const path = pts.map((p, k) => (k ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
    map.innerHTML = `<svg viewBox="0 0 600 380" preserveAspectRatio="none" aria-hidden="true">
      <g class="adv-wave" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"><path d="M20 40q15-8 30 0t30 0"/><path d="M470 330q15-8 30 0t30 0"/><path d="M380 30q15-8 30 0t30 0"/></g>
      <path d="M40 300C20 240 70 180 140 170C200 160 220 110 300 100C380 90 420 40 500 50C570 60 590 120 560 170C530 220 470 240 420 280C360 330 260 350 170 345C100 342 55 335 40 300Z" fill="#F7E3A8"/>
      <path d="M58 296C42 246 86 192 146 182C206 172 228 124 302 114C376 104 418 60 494 66C556 74 572 124 546 166C518 210 462 230 414 268C356 314 262 334 172 330C108 327 70 322 58 296Z" fill="#8ED36B"/>
      <g fill="#5FAF4A"><circle cx="120" cy="215" r="16"/><circle cx="138" cy="205" r="12"/><circle cx="420" cy="200" r="15"/><circle cx="246" cy="300" r="14"/><circle cx="520" cy="120" r="12"/></g>
      <path d="${path}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="2 14" stroke-linecap="round" opacity=".95"/></svg>`;
    map.append(h('div', { class: 'adv-title' }, isl.name, h('small', null, isl.sub)));
    isl.stations.forEach((st, s) => {
      const tp = topicOf(isl, s);
      const lock = s > 0 && !cleared(s - 1);
      const b = h('button', { class: 'adv-node' + (lock ? ' lock' : cleared(s) ? ' done' : s === nextS ? ' next' : ''), 'aria-label': `${L('Trạm', 'Stop')} ${s + 1}: ${tp ? tp.title : ''}` },
        h('span', { class: 'no' }, String(s + 1)), lock ? '🔒' : (tp && tp.icon) || '⭐', cleared(s) ? h('span', { class: 'flag' }, '⭐') : null);
      b.style.left = st.at[0] + '%'; b.style.top = st.at[1] + '%';
      b.onclick = () => { api.sfx.tap(); if (lock) { api.toast(L('Bé giúp ISA qua trạm trước đã nhé!', 'Help ISA through the stop before first!')); return; } showIntro(iIdx, s); };
      map.append(b);
    });
    // ISA waits by the next stop (or the last one when all are done)
    const at = isl.stations[nextS < 0 ? isl.stations.length - 1 : nextS].at;
    const rover = el('div', 'adv-rover'); rover.append(api.mascot(nextS < 0 ? 'cheer' : 'happy'));
    // above the stop, or beside it (on its left) when the stop is near the top edge of the map
    if (at[1] < 36) { rover.style.left = (at[0] - 12) + '%'; rover.style.top = (at[1] + 9) + '%'; } else { rover.style.left = at[0] + '%'; rover.style.top = (at[1] - 9) + '%'; }
    map.append(rover);
    // friends and the paint shop
    const pals = el('div', 'adv-pals');
    Object.keys(PALS).forEach(id => {
      const p = PALS[id], has = A.pals.includes(id);
      pals.append(h('div', { class: 'adv-palcard' + (has ? '' : ' off') }, palEl(id), h('div', null, h('b', null, has ? p.name : '???'), has ? `${p.power}: ${p.about}` : L('Gỡ rối ở một trạm để gặp bạn này', 'Fix a stop to meet this friend'))));
    });
    const lv = levelOf(api.state());
    const shop = h('div', { class: 'card adv-box' }, h('h3', null, L('🤖 ISA và tiệm sơn', '🤖 ISA and the paint shop')),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } }, isaEl('happy', 'mini-mascot'), h('div', { style: { flex: '1', fontWeight: '700', color: 'var(--ink-2)' } },
        h('b', { style: { display: 'block', color: 'var(--ink)', fontSize: '17px' } }, `${L('ISA cấp', 'ISA level')} ${lv}/${UPGRADES.length} ` + UPGRADES.slice(0, lv).map(u => u.icon).join('')),
        lv < UPGRADES.length ? L(`Gỡ rối thêm 1 trạm để có: ${UPGRADES[lv].name}. Dùng ⭐ để sơn màu mới.`, `Fix one more stop for: ${UPGRADES[lv].name}. Use ⭐ to paint ISA.`) : L('ISA đã đủ bộ đồ! Dùng ⭐ để sơn màu mới.', 'ISA has every part! Use ⭐ to paint ISA.'))),
      h('button', { class: 'btn teal', onclick: () => { api.sfx.tap(); showShop(iIdx); } }, L('Vào tiệm sơn ▶', 'Open the shop ▶')));
    shop.querySelector('.mini-mascot').style.width = '74px';
    const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in');
    inn.append(map, h('div', { class: 'adv-row' }, h('div', { class: 'card adv-box' }, h('h3', null, L('🤖 Bạn đồng hành', '🤖 Robot friends')), pals), shop));
    wrap.append(inn);
    api.screen(api.topbar(L('ISA phiêu lưu', 'ISA\'s adventure'), L('Giúp ISA gỡ rối các con số trên đảo', 'Help ISA untangle the numbers on the island'), api.homeBtn(clearTimers), [api.coinPill()]), wrap);
    if (nextS === 0 && !A.seenIntro) { A.seenIntro = 1; api.save(); later(() => api.speak(L('Ôi, Rối Số đã làm rối các con số trên đảo! Bé giúp ISA gỡ rối từng trạm nhé!', 'Oh no, the Tanglers have tangled the numbers on the island! Help ISA fix each stop!')), 400); }
  }

  /* ---------- 2. a station: the intro, then the challenge ---------- */
  function showIntro(iIdx, s) {
    css(); clearTimers();
    const isl = ISLANDS[iIdx], st = isl.stations[s], tp = topicOf(isl, s), h = api.h;
    const roi = el('div', 'roi'); roi.innerHTML = roiSvg(st.color, false);
    const line = L(`Hi hi! Tớ là Rối Số. Tớ đã làm rối ${st.hp} chỗ ở trạm "${tp ? tp.title : ''}". Bé gỡ được không nào?`, `Hee hee! I'm a Tangler. I tangled ${st.hp} things at "${tp ? tp.title : ''}". Can you fix them?`);
    const card = h('div', { class: 'card adv-end' }, roi, h('h2', null, `${L('Trạm', 'Stop')} ${s + 1} · ${(tp && tp.icon) || ''}`), h('p', null, line),
      st.pal && !adv().pals.includes(st.pal) ? h('p', { style: { color: '#B7791F' } }, L('🎁 Gỡ xong trạm này, Rối Số sẽ thành bạn đồng hành của ISA!', '🎁 Fix this stop and the Tangler becomes ISA\'s robot friend!')) : null,
      h('div', { class: 'adv-row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn ghost', onclick: () => { api.sfx.tap(); showMap(iIdx); } }, L('◀ Bản đồ', '◀ Map')),
        h('button', { class: 'btn', onclick: () => { api.sfx.tap(); battle(iIdx, s); } }, L('Gỡ rối thôi! ⚡', 'Let\'s fix it! ⚡'))));
    const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in'); inn.append(card); wrap.append(inn);
    api.screen(api.topbar(isl.name, tp ? tp.title : '', api.backBtn(() => showMap(iIdx)), [api.coinPill()]), wrap);
    api.speak(line);
  }

  const OK_KINDS = ['number', 'choice', 'text'];
  function makeQ(lessons, level, seed) {
    for (let t = 0; t < 20; t++) {
      const l = lessons[(seed + t * 7) % lessons.length];
      try {
        const q = l.gen(U.makeRng((seed * 31 + t * 104729) >>> 0), level);
        if (q && q.prompt && q.answer && OK_KINDS.includes(q.answer.kind) && (q.answer.kind === 'number' || (q.answer.options && q.answer.options.length))) return q;
      } catch (e) { /* try another */ }
    }
    return null;
  }

  function battle(iIdx, s) {
    css(); clearTimers(); api.stopSpeech();
    const isl = ISLANDS[iIdx], st = isl.stations[s], tp = topicOf(isl, s), h = api.h, A = adv();
    const lessons = (tp && tp.lessons) || [];
    let hp = st.hp, bat = 5, level = 2, seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, busy = false;
    const used = {}; let shield = false, dbl = false;
    // arena
    const arena = el('div', 'adv-arena');
    const isa = isaEl('happy'); const roi = el('div', 'roi'); roi.innerHTML = roiSvg(st.color, false);
    const hpBar = el('div', 'adv-hp'); for (let k = 0; k < st.hp; k++) hpBar.append(el('i', null, '🌀'));
    const batBar = el('div', 'adv-bat'); for (let k = 0; k < 5; k++) batBar.append(el('i'));
    const mates = el('div', 'mates'); A.pals.forEach(id => mates.append(palEl(id)));
    arena.append(isa, mates, roi, hpBar, batBar);
    const say = (text, ms) => { arena.querySelectorAll('.adv-say').forEach(e => e.remove()); const b = el('div', 'adv-say', text); arena.append(b); later(() => b.remove(), ms || 2200); };
    const setIsa = mood => { isa.innerHTML = ''; isa.append(api.mascot(mood)); };
    const drawBars = () => { [...hpBar.children].forEach((e, k) => e.classList.toggle('gone', k >= hp)); [...batBar.children].forEach((e, k) => e.classList.toggle('empty', k >= bat)); };
    // the beam from ISA to the Tangler, and a burst where it lands
    const beam = () => {
      const ar = arena.getBoundingClientRect(), a = isa.getBoundingClientRect(), r = roi.getBoundingClientRect();
      const x0 = a.right - ar.left - a.width * 0.25, y0 = a.top - ar.top + a.height * 0.42, x1 = r.left - ar.left + r.width * 0.45, y1 = r.top - ar.top + r.height * 0.55;
      const b = el('div', 'adv-beam'); b.style.left = x0 + 'px'; b.style.top = y0 + 'px'; b.style.width = Math.hypot(x1 - x0, y1 - y0) + 'px';
      b.style.transform = `rotate(${Math.atan2(y1 - y0, x1 - x0)}rad)`; b.style.setProperty('transform-origin', 'left center');
      b.style.animationName = 'none'; void b.offsetWidth; b.style.animationName = '';
      arena.append(b); later(() => b.remove(), 700);
      later(() => { const bm = el('div', 'adv-boom', '✨'); bm.style.left = x1 + 'px'; bm.style.top = y1 + 'px'; arena.append(bm); later(() => bm.remove(), 800); roi.classList.remove('hit'); void roi.offsetWidth; roi.classList.add('hit'); }, 320);
    };
    // question board and answer pad
    const board = el('div', 'adv-board'), pad = el('div', 'card adv-pad');
    const powers = el('div', 'adv-powers');
    let q = null, tries = 0, input = '', onUsePower = {};
    function nextQ() {
      busy = false; tries = 0; input = '';
      q = curQ = makeQ(lessons, level, (seed = (seed * 1103515245 + 12345) >>> 0));
      board.innerHTML = ''; pad.innerHTML = '';
      if (!q) { board.append(el('div', 'adv-q', L('Trạm này đang được sửa…', 'This stop is being fixed…'))); return; }
      const sayBtn = h('button', { class: 'say-btn', 'aria-label': L('Đọc đề', 'Read aloud'), html: api.SPEAKER_SVG });
      sayBtn.onclick = () => api.speak(q.speak || q.prompt, sayBtn);
      board.append(h('div', { class: 'adv-q' }, h('div', { class: 't' }, q.prompt), sayBtn));
      if (q.visual) { try { const v = api.viz(q.visual, { size: 'md', theme: 'board' }); if (v) board.append(v); } catch (e) { /* no picture */ } }
      const A2 = q.answer;
      if (A2.kind === 'number') {
        const disp = el('div', 'adv-disp');
        const draw = () => { disp.innerHTML = ''; disp.append(input ? document.createTextNode(api.prettyInput(input)) : el('span', 'ph', '?')); if (A2.unit) disp.append(el('span', 'unit', A2.unit)); fire.disabled = !input; };
        const fire = h('button', { class: 'btn', disabled: true, onclick: () => answer(Math.abs(U.parseNum(input) - A2.value) < 1e-9, disp) }, L('Bắn tia ⚡', 'Fire ⚡'));
        const keys = el('div', 'adv-keys keypad');
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].forEach(c => keys.append(h('button', { class: 'key' + (c === ',' || c === '⌫' ? ' fn' : ''), onclick: () => {
          if (busy) return; api.sfx.tap(); disp.classList.remove('wrong');
          if (c === '⌫') input = input.slice(0, -1); else if (c === ',') { if (!input.includes(',')) input = (input || '0') + ','; } else if (input.replace(',', '').length < 7) input = (input === '0' ? '' : input) + c;
          draw();
        } }, c)));
        draw();
        pad.append(h('div', { class: 'adv-row1' }, disp, fire), keys);
        onUsePower.clear = () => { input = ''; draw(); };
      } else {
        const opts = el('div', 'adv-opts');
        A2.options.forEach((o, j) => opts.append(h('button', { class: 'adv-opt', onclick: e => { if (busy || e.currentTarget.disabled) return; api.sfx.tap(); if (j === A2.correct) e.currentTarget.classList.add('right'); answer(j === A2.correct, e.currentTarget); } }, String(o))));
        pad.append(opts);
        onUsePower.clear = null;
      }
      pad.append(powers);
      drawPowers();
    }
    function drawPowers() {
      powers.innerHTML = '';
      A.pals.forEach(id => {
        const p = PALS[id];
        const b = h('button', { class: 'adv-pow', disabled: !!used[id], onclick: () => { if (used[id] || busy || !q) return; api.sfx.good(); used[id] = 1; usePower(id); drawPowers(); } }, palEl(id), p.power);
        powers.append(b);
      });
    }
    function usePower(id) {
      if (id === 'meo') { board.querySelectorAll('.adv-msg.hint').forEach(e => e.remove()); board.append(el('div', 'adv-msg hint', '🐱 ' + (q.hint || L('Đọc kĩ đề, tìm các số rồi chọn phép tính đúng nhé.', 'Read carefully, find the numbers, then pick the right sum.')))); say(L('Mèo Mướp gợi ý nè!', 'Tabby has a hint!')); }
      if (id === 'ca') { shield = true; say(L('Chép Vàng bật khiên pin!', 'Goldie turned on the shield!')); }
      if (id === 'trau') { dbl = true; say(L('Trâu Tí: câu tới gỡ 2 nút!', 'Little Ox: next one undoes 2!')); }
    }
    function answer(ok, mark) {
      if (busy) return;
      if (ok) {
        busy = true; api.sfx.good();
        level = Math.min(9, level + 1);
        beam();
        const n = dbl ? 2 : 1; dbl = false;
        later(() => { hp = Math.max(0, hp - n); drawBars(); say(hp ? [L('Trúng rồi!', 'Bullseye!'), L('Giỏi quá!', 'Brilliant!'), L('Gỡ thêm một nút!', 'One more undone!')][hp % 3] : L('Gỡ xong hết rồi!', 'All fixed!')); }, 380);
        later(() => (hp ? nextQ() : win()), 1300);
        return;
      }
      tries++; api.sfx.bad && api.sfx.bad();
      if (mark) { mark.classList.remove('wrong'); void mark.offsetWidth; mark.classList.add('wrong'); if (mark.tagName === 'BUTTON') mark.disabled = true; }
      roi.classList.remove('dodge'); void roi.offsetWidth; roi.classList.add('dodge');
      isa.classList.remove('oops'); void isa.offsetWidth; isa.classList.add('oops');
      level = Math.max(0, level - 1);
      if (shield) { shield = false; say(L('Khiên của Chép Vàng đỡ rồi!', 'Goldie\'s shield saved you!')); }
      else { bat--; drawBars(); say(L('Hí hí, trượt rồi!', 'Hee hee, missed!')); }
      if (bat <= 0) { busy = true; later(lose, 900); return; }
      board.querySelectorAll('.adv-msg').forEach(e => e.remove());
      if (tries === 1) {
        board.append(el('div', 'adv-msg hint', '💡 ' + (q.hint || L('Chưa đúng, bé thử lại nhé!', 'Not quite, try again!'))));
        if (onUsePower.clear) later(onUsePower.clear, 400);
      } else {
        // shown how, then a new question
        busy = true;
        board.append(el('div', 'adv-msg how', '👉 ' + (q.explain || '')));
        if (q.answer.kind !== 'number') { const right = pad.querySelectorAll('.adv-opt')[q.answer.correct]; if (right) right.classList.add('right'); }
        else { const d = pad.querySelector('.adv-disp'); if (d) { d.classList.remove('wrong'); d.innerHTML = ''; d.append(document.createTextNode(api.prettyInput(String(q.answer.value).replace('.', ',')))); if (q.answer.unit) d.append(el('span', 'unit', q.answer.unit)); d.style.boxShadow = 'inset 0 0 0 3px #2FB36B'; } }
        pad.append(h('button', { class: 'btn teal', onclick: () => { api.sfx.tap(); nextQ(); } }, L('Hiểu rồi, câu tiếp ▶', 'Got it, next ▶')));
      }
    }
    function win() {
      clearTimers();
      const first = !A.cleared[keyOf(isl, s)];
      const lvBefore = levelOf(api.state());
      A.cleared[keyOf(isl, s)] = 1;
      const lvNow = levelOf(api.state()), up = lvNow > lvBefore ? UPGRADES[lvNow - 1] : null;
      const S = api.state(); S.coins += 3;
      const gift = st.pal && !A.pals.includes(st.pal) ? st.pal : null;
      if (gift) A.pals.push(gift);
      api.save();
      const roi2 = el('div', 'roi calm'); roi2.innerHTML = roiSvg(st.color, true);
      const last = s === isl.stations.length - 1;
      const text = gift
        ? L(`Rối Số hết rối rồi! Bạn ấy hóa thành ${PALS[gift].name}, bạn đồng hành mới của ISA!`, `The Tangler is all untangled and turns into ${PALS[gift].name}, ISA's new robot friend!`)
        : L('Rối Số hết rối rồi! Các con số đã trở về đúng chỗ.', 'The Tangler is untangled! The numbers are back in place.');
      const hero = el('div', 'adv-morph'); hero.append(roi2);
      if (gift) later(() => { hero.classList.add('poof'); later(() => { hero.innerHTML = ''; hero.classList.remove('poof'); const pe = palEl(gift, true); pe.classList.add('born'); hero.append(pe); }, 450); }, 1400);
      const card = h('div', { class: 'card adv-end' }, hero, h('h2', null, L('Gỡ rối thành công! 🎉', 'All fixed! 🎉')), h('p', null, text),
        h('p', { style: { color: '#B7791F' } }, '+3 ⭐'),
        up ? h('div', { class: 'adv-gift adv-up' }, isaEl('cheer', 'adv-upisa'), h('div', null, h('b', null, `${L('ISA lên cấp', 'ISA levels up to')} ${lvNow}! ${up.icon}`), L(`Được gắn thêm: ${up.name}. Bé xem ISA ở màn hình chính nhé!`, `New part: ${up.name}. Look at ISA on the home screen!`))) : null,
        gift ? h('div', { class: 'adv-gift' }, palEl(gift), h('div', null, h('b', null, `${PALS[gift].name} · ${PALS[gift].power}`), PALS[gift].about)) : null,
        h('div', { class: 'adv-row', style: { justifyContent: 'center' } },
          h('button', { class: 'btn ghost', onclick: () => { api.sfx.tap(); showMap(iIdx); } }, L('◀ Bản đồ', '◀ Map')),
          !last ? h('button', { class: 'btn', onclick: () => { api.sfx.tap(); showIntro(iIdx, s + 1); } }, L('Trạm tiếp ▶', 'Next stop ▶')) : null));
      const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in'); inn.append(card); wrap.append(inn);
      api.screen(api.topbar(isl.name, tp ? tp.title : '', api.backBtn(() => showMap(iIdx)), [api.coinPill()]), wrap);
      api.speak(text + (up ? L(` ISA lên cấp ${lvNow}, được gắn thêm ${up.name}!`, ` ISA is now level ${lvNow} with a new part: ${up.name}!`) : '') + (last && first ? L(' Bé đã gỡ rối cả đảo Mầm Xanh!', ' You fixed the whole island!') : ''));
    }
    function lose() {
      clearTimers();
      const text = L('ISA hết pin rồi! Mình về sạc pin rồi thử lại nhé. Bé đã cố gắng lắm!', 'ISA\'s battery is empty! Let\'s recharge and try again. You worked hard!');
      const card = h('div', { class: 'card adv-end' }, isaEl('think', 'mini-mascot'), h('h2', null, L('Sạc pin một chút 🔋', 'Time to recharge 🔋')), h('p', null, text),
        h('div', { class: 'adv-row', style: { justifyContent: 'center' } },
          h('button', { class: 'btn ghost', onclick: () => { api.sfx.tap(); showMap(iIdx); } }, L('◀ Bản đồ', '◀ Map')),
          h('button', { class: 'btn', onclick: () => { api.sfx.tap(); battle(iIdx, s); } }, L('Thử lại ⚡', 'Try again ⚡'))));
      card.querySelector('.mini-mascot').style.width = '120px';
      const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in'); inn.append(card); wrap.append(inn);
      api.screen(api.topbar(isl.name, tp ? tp.title : '', api.backBtn(() => showMap(iIdx)), [api.coinPill()]), wrap);
      api.speak(text);
    }
    const lay = el('div', 'adv-battle');
    arena.classList.add('adv-arena'); board.classList.add('adv-board');
    lay.append(arena, board, pad);
    const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in'); inn.append(lay); wrap.append(inn);
    api.screen(api.topbar(`${L('Trạm', 'Stop')} ${s + 1} · ${isl.name}`, tp ? tp.title : '', api.backBtn(() => { clearTimers(); showMap(iIdx); }), [api.coinPill()]), wrap);
    drawBars(); nextQ();
    later(() => say(L('Bé ơi, trả lời đúng để ISA bắn tia sửa lỗi nhé!', 'Answer right and ISA fires the fixing beam!'), 2600), 300);
  }

  /* ---------- 3. the paint shop ---------- */
  function showShop(iIdx) {
    css(); clearTimers();
    const A = adv(), h = api.h, S = api.state();
    const prev = el('div', 'adv-shopisa'); prev.append(api.mascot('cheer'));
    const grid = el('div', 'adv-paints');
    PAINTS.forEach(p => {
      const own = A.paints.includes(p.id);
      const mini = el('div', 'mini'); mini.append(api.mascot('happy'));
      // each sample shows its own colour (an inline style wins over the paint in use)
      mini.querySelectorAll('[fill="#F47A2A"], [fill="#f47a2a"]').forEach(n => { n.style.fill = p.color; });
      mini.querySelectorAll('[fill="#E0651A"], [fill="#e0651a"]').forEach(n => { n.style.fill = `color-mix(in srgb, ${p.color} 80%, #000)`; });
      const b = h('button', { class: 'adv-paint' + (A.paint === p.id ? ' on' : '') }, mini, p.name, h('span', { class: 'price' }, A.paint === p.id ? L('✓ Đang dùng', '✓ In use') : own ? L('Đã có', 'Yours') : `${p.price} ⭐`));
      b.onclick = () => {
        if (A.paint === p.id) return;
        if (!own) {
          if (S.coins < p.price) { api.sfx.bad && api.sfx.bad(); api.toast(L(`Cần ${p.price} ⭐, bé gỡ rối thêm để có sao nhé!`, `You need ${p.price} ⭐ — fix more stops to earn stars!`)); return; }
          S.coins -= p.price; A.paints.push(p.id);
        }
        api.sfx.good(); A.paint = p.id; api.save(); applyPaint(S); showShop(iIdx);
      };
      grid.append(b);
    });
    const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in');
    inn.append(h('div', { class: 'card adv-box' }, prev, h('h3', { style: { textAlign: 'center' } }, L('Chọn màu sơn cho ISA', 'Pick a colour for ISA')), grid));
    wrap.append(inn);
    api.screen(api.topbar(L('🎨 Tiệm sơn', '🎨 Paint shop'), L('Màu mới sẽ có ở mọi màn của ISA', 'The new colour shows on every screen'), api.backBtn(() => showMap(iIdx)), [api.coinPill()]), wrap);
  }

  window.Adventure = { open: a => { api = a; applyPaint(a.state()); showMap(0); }, applyPaint, decorate, _q: () => curQ };
})();
