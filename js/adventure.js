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
.adv-wave2 { animation: advWave 8s ease-in-out infinite reverse; }
.adv-twinkle { transform-box: fill-box; transform-origin: center; animation: advTwinkle 2.6s ease-in-out infinite; }
@keyframes advTwinkle { 0%, 100% { opacity: 0; transform: scale(.4); } 50% { opacity: .95; transform: scale(1); } }
.adv-cloud { animation: advCloud 70s linear infinite; }
@keyframes advCloud { from { transform: translateX(-160px); } to { transform: translateX(680px); } }
.adv-boat { animation: advBoat 4s ease-in-out infinite; transform-box: fill-box; transform-origin: center bottom; }
@keyframes advBoat { 50% { transform: translate(-6px, 3px) rotate(-4deg); } }
.adv-foam { animation: advFoam 3s ease-in-out infinite; }
@keyframes advFoam { 50% { stroke-opacity: .25; } }
.adv-flag { position: absolute; width: 4.2%; transform: translate(-10%, -100%); pointer-events: none; }
.adv-flag svg { width: 100%; height: auto; overflow: visible; display: block; }
.adv-flag .cloth { transform-origin: 3px 6px; animation: advFlag 1.4s ease-in-out infinite; }
@keyframes advFlag { 50% { transform: skewY(8deg) scaleX(.9); } }
.adv-roiwait { position: absolute; width: 7%; transform: translate(-50%, -100%); pointer-events: none; animation: advBob 1.4s ease-in-out infinite; }
.adv-roiwait svg { width: 100%; height: auto; overflow: visible; display: block; }
.adv-node { position: absolute; transform: translate(-50%, -50%); width: 10.5%; aspect-ratio: 1; border-radius: 50%; border: 0; padding: 0;
  background: #fff; box-shadow: 0 5px 0 #C9D6D9, 0 8px 14px rgba(0, 40, 60, .25); display: grid; place-items: center; font-size: clamp(22px, 4.4vw, 40px); }
.adv-node:active { transform: translate(-50%, -50%) scale(.94); }
.adv-node.lock { background: #E3EAEC; filter: grayscale(1); opacity: .8; }
.adv-node.done { background: #FFF4CC; box-shadow: 0 5px 0 #E7C34A, 0 8px 14px rgba(0, 40, 60, .25); }
.adv-node.next { animation: advPulse 1.6s ease-in-out infinite; }
@keyframes advPulse { 50% { box-shadow: 0 5px 0 #C9D6D9, 0 0 0 9px rgba(255, 255, 255, .55); } }
.adv-node .no { position: absolute; top: -6%; left: -6%; width: 38%; aspect-ratio: 1; border-radius: 50%; background: var(--orange, #F47A2A); color: #fff; font: 900 clamp(11px, 1.9vw, 17px)/1 var(--font); display: grid; place-items: center; }
.adv-node.done .no { background: #2FB36B; } .adv-node.lock .no { background: #8DA2AA; }
.adv-node .flag { position: absolute; right: -10%; top: -14%; font-size: 55%; }
.adv-rover { position: absolute; width: 9%; transform: translate(-50%, -100%); pointer-events: none; animation: advBob 1.8s ease-in-out infinite; transition: left .8s ease, top .8s ease; }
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
.adv-zap { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; z-index: 3; }
.adv-ring { position: absolute; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 50%; border: 4px solid #7FF3FF; box-shadow: 0 0 14px #7FF3FF, inset 0 0 10px #FFE14D; pointer-events: none; z-index: 3; animation: advRing .6s ease-out forwards; }
@keyframes advRing { to { transform: scale(5); opacity: 0; } }
.adv-spark { position: absolute; width: 14px; height: 3px; margin-top: -1.5px; border-radius: 2px; background: #FFE14D; box-shadow: 0 0 6px #FFE14D; transform-origin: left center; pointer-events: none; z-index: 3; animation: advSpark .55s ease-out forwards; }
@keyframes advSpark { from { transform: rotate(var(--a)) translateX(4px) scaleX(1); opacity: 1; } to { transform: rotate(var(--a)) translateX(46px) scaleX(.3); opacity: 0; } }
.roi.zapped svg { animation: advZapped .7s steps(2) 1, advHit .45s ease; filter: drop-shadow(0 0 6px #7FF3FF) drop-shadow(0 0 2px #fff); }
@keyframes advZapped { 0%, 100% { filter: drop-shadow(0 0 8px #7FF3FF) brightness(1.9); } 50% { filter: drop-shadow(0 0 4px #FFE14D) brightness(1); } }
.adv-arena.jolt { animation: advJolt .3s linear; }
@keyframes advJolt { 25% { transform: translate(3px, -2px); } 50% { transform: translate(-3px, 2px); } 75% { transform: translate(2px, 1px); } }
.adv-fly { position: absolute; font-size: 18px; pointer-events: none; z-index: 4; animation: advFly .85s ease-in forwards; }
@keyframes advFly { to { transform: translate(-30px, -60px) rotate(-360deg) scale(.3); opacity: 0; } }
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
.adv-disp .ph { color: #B4CBCF; }
.adv-disp .caret { color: var(--orange, #F47A2A); font-weight: 400; animation: advCaret 1s steps(2) infinite; margin-right: -4px; }
@keyframes advCaret { 50% { opacity: 0; } }
.adv-ones { font-size: 14px; font-weight: 800; color: #0E6E6A; background: #E9F8F7; border-radius: 10px; padding: 6px 10px; text-align: center; } .adv-disp .unit { font-size: 18px; color: var(--ink-2); }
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
.adv-paint .slot { font-size: 12px; font-weight: 700; color: var(--ink-2); }
.adv-paint.locked { opacity: .55; } .adv-paint.locked .mini { filter: grayscale(1); }
.adv-shopisa { width: 150px; margin: 0 auto; }
.adv-spinhint { font-size: 13px; font-weight: 700; color: #5B7480; text-align: center; margin-top: 4px; white-space: nowrap; }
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
    if (!Array.isArray(A.items)) A.items = [];
    if (!A.wear || typeof A.wear !== 'object') { A.wear = {}; ownedAcc(A).forEach(id => { const x = accById(id); if (x && !A.wear[x.slot]) A.wear[x.slot] = id; }); }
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
  // prices (user, 2026-11-29: too cheap before): a lesson pays up to 15 ⭐ and a test up to 10, so each item takes
  // roughly 3–10 good lessons
  const PAINTS = [
    { id: 'orange', color: '#F47A2A', name: L('Cam ISA', 'ISA orange'), price: 0 },
    { id: 'berry', color: '#EC5C8F', name: L('Hồng dâu', 'Berry pink'), price: 40 },
    { id: 'sky', color: '#3B9BE8', name: L('Xanh trời', 'Sky blue'), price: 40 },
    { id: 'leaf', color: '#2FB36B', name: L('Xanh lá', 'Leaf green'), price: 60 },
    { id: 'grape', color: '#8B5CF6', name: L('Tím nho', 'Grape'), price: 60 },
    { id: 'sun', color: '#E8A90C', name: L('Vàng nắng', 'Sunshine'), price: 80 },
  ];
  // Rewards are accessories for ISA (user, 2026-11-29: "phần thưởng nên là các phụ kiện của robot để nâng cấp"): a fixed
  // stop gives one, the shop sells a few more for ⭐, and the child chooses what ISA wears in its wardrobe — one per
  // slot. What ISA wears shows on every picture of ISA in the app, the home screen too. Drawn in the rover's 200 × 224
  // frame; `back` parts go behind the body.
  const ACC = [
    { id: 'star', slot: 'top', icon: '⭐', name: L('Ăng-ten sao', 'Star antenna'), from: 0,
      svg: '<path d="M100 -2l3.6 7.4 8.2 1.2-5.9 5.8 1.4 8.1-7.3-3.8-7.3 3.8 1.4-8.1-5.9-5.8 8.2-1.2z" fill="#FFC93C" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>' },
    // prescription glasses with clear lenses (user, 2026-11-29: "bỏ kính đen thay bằng kính cận")
    { id: 'glasses', slot: 'face', icon: '👓', name: L('Kính cận', 'Glasses'), from: 1,
      svg: '<circle cx="86" cy="70" r="12.5" fill="#E8FBFF" fill-opacity=".18" stroke="#F2F5F8" stroke-width="3"/><circle cx="114" cy="70" r="12.5" fill="#E8FBFF" fill-opacity=".18" stroke="#F2F5F8" stroke-width="3"/><path d="M98.5 68q1.5-3 3 0M73.5 67H62M126.5 67H138" fill="none" stroke="#F2F5F8" stroke-width="3" stroke-linecap="round"/><path d="M79 64q3-4 8-4M107 64q3-4 8-4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>' },
    { id: 'scarf', slot: 'neck', icon: '🧣', name: L('Khăn quàng đỏ', 'Red scarf'), from: 2,
      svg: '<path d="M56 101q44 10 88 0v11q-44 10-88 0z" fill="#E04B4B" stroke="#B83232" stroke-width="2"/><path d="M118 109l16 30-12 3-12-30z" fill="#E04B4B" stroke="#B83232" stroke-width="2" stroke-linejoin="round"/>' },
    // the wings became armour (user, 2026-11-29: "cánh gắn chưa phù hợp chuyển thành áo giáp bảo vệ"): shoulder pads,
    // side plates, a belt and a shield badge, leaving the ISA plate in view
    { id: 'armor', slot: 'armor', icon: '🛡️', name: L('Áo giáp bảo vệ', 'Guard armour'), from: 3,
      svg: '<path d="M42 124q-2-20 18-22h10v22q-14-6-28 0z" fill="#DCE6EC" stroke="#8A9BA6" stroke-width="2.5" stroke-linejoin="round"/><path d="M158 124q2-20-18-22h-10v22q14-6 28 0z" fill="#DCE6EC" stroke="#8A9BA6" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 116h10v48h-10z M140 116h10v48h-10z" fill="#C9D6DE" stroke="#8A9BA6" stroke-width="2" stroke-linejoin="round"/><circle cx="55" cy="124" r="1.8" fill="#8A9BA6"/><circle cx="55" cy="156" r="1.8" fill="#8A9BA6"/><circle cx="145" cy="124" r="1.8" fill="#8A9BA6"/><circle cx="145" cy="156" r="1.8" fill="#8A9BA6"/><rect x="50" y="160" width="100" height="10" rx="4" fill="#B7C4CC" stroke="#8A9BA6" stroke-width="2"/><rect x="93" y="159" width="14" height="12" rx="3" fill="#FFC93C" stroke="#E8A90C" stroke-width="1.5"/><path d="M100 106l8 3v5q0 5-8 8-8-3-8-8v-5z" fill="#5CE4D3" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>' },
    { id: 'crown', slot: 'top', icon: '👑', name: L('Vương miện', 'Crown'), from: 4,
      svg: '<path d="M76 34l6-14 9 10 9-14 9 14 9-10 6 14z" fill="#FFC93C" stroke="#E8A90C" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="27" r="2.6" fill="#EC5C8F"/><g class="isa-glow" fill="#FFE978"><path d="M24 70l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M178 54l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6z"/></g>' },
    // a knitted beanie with a bobble (user, 2026-11-29: "bỏ mũ lưỡi trai chuyển sang nón len")
    { id: 'beanie', slot: 'top', icon: '🧶', name: L('Nón len', 'Bobble hat'), price: 60,
      svg: '<path d="M54 54Q54 18 100 18Q146 18 146 54Z" fill="#E04B6A" stroke="#B8324F" stroke-width="2.5" stroke-linejoin="round"/><path d="M70 50Q72 30 86 24M100 50V22M130 50Q128 30 114 24" fill="none" stroke="#B8324F" stroke-width="2" stroke-linecap="round" opacity=".55"/><rect x="51" y="44" width="98" height="14" rx="7" fill="#F2F5F8" stroke="#C9D6DE" stroke-width="2"/><path d="M61 47v8M71 47v8M81 47v8M91 47v8M101 47v8M111 47v8M121 47v8M131 47v8M141 47v8" stroke="#C9D6DE" stroke-width="2" stroke-linecap="round"/><circle cx="100" cy="14" r="9" fill="#F2F5F8" stroke="#C9D6DE" stroke-width="2"/><path d="M95 11l3 2M101 9l2 3M104 15l-3 1M96 17l2-2" stroke="#C9D6DE" stroke-width="1.6" stroke-linecap="round"/>' },
    { id: 'badge', slot: 'chest', icon: '🏅', name: L('Huy hiệu', 'Badge'), price: 80,
      svg: '<circle cx="136" cy="142" r="10" fill="#FFC93C" stroke="#fff" stroke-width="2.5"/><path d="M136 136l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#fff"/>' },
    { id: 'fire', slot: 'wheels', icon: '🔥', name: L('Bánh xe lửa', 'Rocket wheels'), price: 120,
      svg: '<g class="isa-fire"><path d="M38 200c-12-2-20 4-26 0 6-4 4-12 14-14z" fill="#FF8A3D"/><path d="M38 197c-8-1-12 2-16 0 4-3 3-7 9-8z" fill="#FFD84D"/><path d="M162 200c12-2 20 4 26 0-6-4-4-12-14-14z" fill="#FF8A3D"/><path d="M162 197c8-1 12 2 16 0-4-3-3-7-9-8z" fill="#FFD84D"/></g>' },
    { id: 'jet', slot: 'back', icon: '🚀', name: L('Ba lô tên lửa', 'Jetpack'), price: 150, back: true,
      svg: '<rect x="30" y="110" width="20" height="52" rx="9" fill="#C9D6DE" stroke="#3E5566" stroke-width="3"/><rect x="150" y="110" width="20" height="52" rx="9" fill="#C9D6DE" stroke="#3E5566" stroke-width="3"/><g class="isa-fire"><path d="M33 164q7 22 14 0z" fill="#FF8A3D"/><path d="M153 164q7 22 14 0z" fill="#FF8A3D"/></g>' },
  ];
  const SLOT_NAME = { top: L('đầu', 'head'), face: L('mặt', 'face'), neck: L('cổ', 'neck'), chest: L('ngực', 'chest'), back: L('lưng', 'back'), armor: L('thân', 'body'), wheels: L('bánh xe', 'wheels') };
  const accById = id => ACC.find(x => x.id === id);
  const NS = 'http://www.w3.org/2000/svg';
  const svgFrag = (markup, cls) => { const g = document.createElementNS(NS, 'g'); if (cls) g.setAttribute('class', cls); g.innerHTML = markup; return g; };
  // what ISA owns: the rewards of the stops already fixed, plus what was bought
  // saves from before v89 may still hold the wings: they are the armour now
  function fixOld(A) {
    if (!A) return;
    // and the cap became the bobble hat
    if (Array.isArray(A.items)) A.items = A.items.map(i => i === 'wings' ? 'armor' : i === 'cap' ? 'beanie' : i);
    if (A.wear && A.wear.top === 'cap') A.wear.top = 'beanie';
    if (A.wear && A.wear.back === 'wings') { delete A.wear.back; A.wear.armor = 'armor'; }
  }
  function ownedAcc(A) {
    fixOld(A);
    const own = new Set(Array.isArray(A.items) ? A.items : []);
    ISLANDS.forEach(isl => isl.stations.forEach((_, k) => { if (A.cleared && A.cleared[keyOf(isl, k)]) { const r = ACC.find(x => x.from === k); if (r) own.add(r.id); } }));
    return [...own];
  }
  function wornNow(A) {
    fixOld(A);
    if (A && A.wear) return A.wear;
    const w = {}; if (A && A.cleared) ownedAcc(A).forEach(id => { const x = accById(id); if (x && !w[x.slot]) w[x.slot] = id; });
    return w;
  }
  // draw what ISA wears (wear: slot → accessory id) on a rover picture
  function decorate(el, S, wearOverride) {
    const A = S && S.adv;
    fixOld(A);
    let wear = wearOverride || (A && A.wear);
    if (!wear && A && A.cleared) { wear = {}; ownedAcc(A).forEach(id => { const x = accById(id); if (x && !wear[x.slot]) wear[x.slot] = id; }); }
    wear = wear || {};
    const ids = Object.values(wear).filter(Boolean);
    if (!el || !ids.length) return el;
    const svg = el.tagName && el.tagName.toLowerCase() === 'svg' ? el : el.querySelector('svg');
    const top = svg && svg.querySelector(':scope > g');
    const bob = top && [...top.children].find(c => c.tagName.toLowerCase() === 'g');
    if (!bob || bob.querySelector('.isa-up')) return el;
    let front = '';
    ids.map(accById).filter(Boolean).sort((p, q) => (q.id === 'armor') - (p.id === 'armor')).forEach(x => { if (x.back) bob.insertBefore(svgFrag(x.svg, 'isa-up'), bob.firstChild); else front += x.svg; });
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

  /* ---------- the island map, drawn soft and lively in the ISA style (user, 2026-11-29: the pixel look did not fit;
     "làm đẹp lại bản đồ"): a sea with moving waves and glints, drifting clouds and a little sailing boat, an island
     with a shadow, a sandy rim and two greens, a winding dirt road from ISA's charging hut through the stops, trees,
     bushes and flowers placed off the road. Our own drawing, in the map's 600 × 380 frame. ---------- */
  function roadDist(x, y, pts) {
    let best = 1e9;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2));
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
    return best;
  }
  // a smooth curve through the points (Catmull-Rom turned into cubic Béziers)
  function smoothPath(pts) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  const ISLAND = 'M40 300C20 240 70 180 140 170C200 160 220 110 300 100C380 90 420 40 500 50C570 60 590 120 560 170C530 220 470 240 420 280C360 330 260 350 170 345C100 342 55 335 40 300Z';
  const GRASS = 'M58 296C42 246 86 192 146 182C206 172 228 124 302 114C376 104 418 60 494 66C556 74 572 124 546 166C518 210 462 230 414 268C356 314 262 334 172 330C108 327 70 322 58 296Z';
  function prettyIsland(isl) {
    const pts = isl.stations.map(s => [s.at[0] * 6, s.at[1] * 3.8]);
    const hut = [pts[0][0] + 56, pts[0][1] + 34];   // ISA's charging hut, below the first stop
    const road = [[hut[0] + 16, hut[1] - 2]].concat(pts);
    // trees, bushes and flowers: on the grass, away from the road and the stops (a fixed seed: the island never changes)
    const probe = document.createElementNS(NS, 'path'); probe.setAttribute('d', 'M66 292C52 248 92 198 150 190C210 180 232 132 304 122C374 112 416 70 490 76C548 84 560 126 538 162C512 204 458 222 410 260C352 304 262 322 174 320C114 318 78 314 66 292Z');
    const svgTmp = document.createElementNS(NS, 'svg'); svgTmp.append(probe); svgTmp.style.cssText = 'position:absolute;width:0;height:0'; document.body.append(svgTmp);
    const onLand = (x, y) => { try { return probe.isPointInFill(new DOMPoint(x, y)); } catch (e) { return x > 80 && x < 540 && y > 90 && y < 320; } };
    const rng = U.makeRng(4321 + isl.grade);
    const items = [];
    const free = (x, y, r) => onLand(x, y) && roadDist(x, y, road) > r + 14 && !pts.some(p => Math.hypot(p[0] - x, p[1] - y) < r + 34) && Math.hypot(hut[0] - x, hut[1] - y) > r + 30 && !items.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r + 4);
    for (let t = 0; t < 1500 && items.filter(o => o.k === 'tree').length < 14; t++) { const x = 60 + rng() * 500, y = 70 + rng() * 270, r = 13 + rng() * 6; if (free(x, y, r)) items.push({ k: 'tree', x, y, r }); }
    for (let t = 0; t < 900 && items.filter(o => o.k === 'bush').length < 8; t++) { const x = 60 + rng() * 500, y = 70 + rng() * 270, r = 8; if (free(x, y, r)) items.push({ k: 'bush', x, y, r }); }
    for (let t = 0; t < 900 && items.filter(o => o.k === 'flower').length < 22; t++) { const x = 60 + rng() * 500, y = 70 + rng() * 270, r = 3; if (free(x, y, r)) items.push({ k: 'flower', x, y, r, c: ['#FF7FA8', '#FFD23C', '#FFFFFF', '#B79CFF'][Math.floor(rng() * 4)] }); }
    svgTmp.remove();
    items.sort((p, q) => p.y - q.y);
    const deco = items.map(o => o.k === 'tree'
      ? `<g><ellipse cx="${o.x + 3}" cy="${o.y + o.r * 0.95}" rx="${o.r * 0.9}" ry="${o.r * 0.32}" fill="#2F7A3A" opacity=".35"/><rect x="${o.x - 2.5}" y="${o.y}" width="5" height="${o.r * 0.9}" rx="2" fill="#8A5A2B"/><circle cx="${o.x}" cy="${o.y - o.r * 0.15}" r="${o.r}" fill="#3FA34D"/><circle cx="${o.x + o.r * 0.25}" cy="${o.y + o.r * 0.05}" r="${o.r * 0.7}" fill="#2F8A3E" opacity=".55"/><circle cx="${o.x - o.r * 0.35}" cy="${o.y - o.r * 0.5}" r="${o.r * 0.38}" fill="#7DD06A"/></g>`
      : o.k === 'bush' ? `<g><ellipse cx="${o.x}" cy="${o.y + 5}" rx="11" ry="3" fill="#2F7A3A" opacity=".3"/><circle cx="${o.x - 5}" cy="${o.y}" r="6" fill="#4DB35A"/><circle cx="${o.x + 4}" cy="${o.y - 1}" r="7" fill="#57BF63"/><circle cx="${o.x + 1}" cy="${o.y - 4}" r="3" fill="#8EE07A"/></g>`
      : `<g><circle cx="${o.x}" cy="${o.y}" r="2.6" fill="${o.c}"/><circle cx="${o.x}" cy="${o.y}" r="1" fill="#FFB020"/></g>`).join('');
    const sparkle = (x, y, d) => `<path class="adv-twinkle" style="animation-delay:${d}s" d="M${x} ${y - 6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#fff"/>`;
    const cloud = (x, y, k, d) => `<g class="adv-cloud" style="animation-duration:${d}s;animation-delay:-${(d * 0.4).toFixed(1)}s" opacity=".9"><g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="8" rx="36" ry="12" fill="#fff"/><circle cx="-14" cy="2" r="13" fill="#fff"/><circle cx="6" cy="-4" r="17" fill="#fff"/><circle cx="24" cy="4" r="11" fill="#fff"/></g></g>`;
    const svg = `<svg viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><radialGradient id="advSea" cx="50%" cy="55%" r="75%"><stop offset="0" stop-color="#7FE3F0"/><stop offset=".55" stop-color="#3FC3D9"/><stop offset="1" stop-color="#1A8FB8"/></radialGradient>
        <linearGradient id="advGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9BE07A"/><stop offset="1" stop-color="#6CC257"/></linearGradient></defs>
      <rect width="600" height="380" fill="url(#advSea)"/>
      <g class="adv-wave" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"><path d="M20 40q15-8 30 0t30 0"/><path d="M470 330q15-8 30 0t30 0"/><path d="M380 22q15-8 30 0t30 0"/><path d="M30 350q15-8 30 0t30 0"/><path d="M548 230q12-7 24 0"/></g>
      <g class="adv-wave2" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"><path d="M120 30q12-7 24 0t24 0"/><path d="M300 350q12-7 24 0t24 0"/><path d="M560 300q10-6 20 0"/></g>
      ${sparkle(90, 80, 0)}${sparkle(560, 30, 1.1)}${sparkle(250, 360, 2.2)}${sparkle(590, 200, 0.6)}
      <g class="adv-boat"><path d="M510 300h48l-8 12h-32z" fill="#B9773F"/><path d="M532 298v-34l20 30z" fill="#fff"/><path d="M530 298v-26l-14 24z" fill="#FFE08A"/><rect x="531" y="262" width="2" height="38" fill="#7A4A22"/></g>
      <path d="${ISLAND}" fill="#0F6F8F" opacity=".35" transform="translate(7 11)"/>
      <path d="${ISLAND}" fill="#F7E3A8"/><path d="${ISLAND}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" class="adv-foam"/>
      <path d="${GRASS}" fill="url(#advGrass)"/>
      <g fill="#86D36B" opacity=".7"><ellipse cx="200" cy="250" rx="46" ry="16"/><ellipse cx="440" cy="130" rx="40" ry="14"/><ellipse cx="320" cy="200" rx="34" ry="10"/></g>
      <path d="${smoothPath(road)}" fill="none" stroke="#B88A4E" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(road)}" fill="none" stroke="#E2BB7E" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(road)}" fill="none" stroke="#F6DDAA" stroke-width="2.5" stroke-dasharray="4 10" stroke-linecap="round"/>
      ${deco}
      <g transform="translate(${hut[0] - 22} ${hut[1] - 40})"><ellipse cx="22" cy="40" rx="26" ry="5" fill="#2F7A3A" opacity=".3"/><rect x="4" y="16" width="36" height="24" rx="3" fill="#FFF6E5" stroke="#D9C9A8" stroke-width="2"/><path d="M-2 18l24-18 24 18z" fill="#F47A2A" stroke="#C95A14" stroke-width="2" stroke-linejoin="round"/><rect x="17" y="26" width="10" height="14" rx="2" fill="#12A39E"/><path d="M33 22l-4 7h3l-2 6 5-8h-3l2-5z" fill="#FFC93C"/></g>
      ${cloud(110, 34, 1, 70)}${cloud(420, 70, 0.8, 90)}${cloud(260, 330, 0.7, 80)}
    </svg>`;
    return svg;
  }

  /* ---------- 1. the island map ---------- */
  function showMap(iIdx) {
    css(); clearTimers(); api.stopSpeech();
    const isl = ISLANDS[iIdx | 0], A = adv(), h = api.h;
    const cleared = s => !!A.cleared[keyOf(isl, s)];
    const nextS = isl.stations.findIndex((_, s) => !cleared(s));
    const map = el('div', 'adv-map');
    map.innerHTML = prettyIsland(isl);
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
    // a waving flag on every fixed stop, the Tangler waiting at the next one, ISA beside the stop it is heading for
    isl.stations.forEach((st, k) => {
      if (cleared(k)) { const f = el('div', 'adv-flag'); f.innerHTML = '<svg viewBox="0 0 24 34"><rect x="2" y="2" width="3" height="32" rx="1.5" fill="#7A4A22"/><path class="cloth" d="M5 3h17l-5 6 5 6H5z" fill="#2FB36B" stroke="#1E8F52" stroke-width="1.2" stroke-linejoin="round"/><path d="M10 8l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill="#FFE978"/></svg>'; f.style.left = (st.at[0] + 4) + '%'; f.style.top = (st.at[1] - 6) + '%'; map.append(f); }
      else if (k === nextS) { const r = el('div', 'adv-roiwait'); r.innerHTML = roiSvg(st.color, false); r.style.left = (st.at[0] + 8) + '%'; r.style.top = (st.at[1] - 5) + '%'; map.append(r); }
    });
    const at = isl.stations[nextS < 0 ? isl.stations.length - 1 : nextS].at;
    const rover = el('div', 'adv-rover'); rover.append(api.mascot(nextS < 0 ? 'cheer' : 'happy'));
    rover.style.left = (at[0] - 10.5) + '%'; rover.style.top = (at[1] + 4) + '%';
    map.append(rover);
    // friends and the wardrobe
    const pals = el('div', 'adv-pals');
    Object.keys(PALS).forEach(id => {
      const p = PALS[id], has = A.pals.includes(id);
      pals.append(h('div', { class: 'adv-palcard' + (has ? '' : ' off') }, palEl(id), h('div', null, h('b', null, has ? p.name : '???'), has ? `${p.power}: ${p.about}` : L('Gỡ rối ở một trạm để gặp bạn này', 'Fix a stop to meet this friend'))));
    });
    const own = ownedAcc(A);
    const shop = h('div', { class: 'card adv-box' }, h('h3', null, L('🎒 Tủ đồ của ISA', '🎒 ISA\'s wardrobe')),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } }, isaEl('happy', 'mini-mascot'), h('div', { style: { flex: '1', fontWeight: '700', color: 'var(--ink-2)' } },
        h('b', { style: { display: 'block', color: 'var(--ink)', fontSize: '17px' } }, `${L('Phụ kiện', 'Accessories')} ${own.length}/${ACC.length} ` + own.map(id => accById(id).icon).join('')),
        L('Gỡ rối mỗi trạm được một phụ kiện mới. Vào tủ đồ để đeo, tháo, mua thêm và sơn màu cho ISA.', 'Each fixed stop gives a new accessory. Open the wardrobe to wear, buy and paint.'))),
      h('button', { class: 'btn teal', onclick: () => { api.sfx.tap(); showShop(iIdx); } }, L('Vào tủ đồ ▶', 'Open the wardrobe ▶')));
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
    // ISA's electric blast (user, 2026-11-29: "lúc trừ điểm rối số phải có hiệu ứng chưởng điện"): a jagged bolt that
    // flickers from ISA to the Tangler, a ring and sparks where it lands, the Tangler lit up and shaking, and one tangle
    // flying off the bar
    const jag = (x0, y0, x1, y1, amp, n) => {
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      const out = [[x0, y0]];
      for (let i = 1; i < n; i++) { const t = i / n, o = (Math.random() * 2 - 1) * amp * Math.sin(Math.PI * t); out.push([x0 + dx * t + nx * o, y0 + dy * t + ny * o]); }
      out.push([x1, y1]);
      return out.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    };
    const beam = () => {
      const ar = arena.getBoundingClientRect(), a = isa.getBoundingClientRect(), r = roi.getBoundingClientRect();
      const x0 = a.right - ar.left - a.width * 0.22, y0 = a.top - ar.top + a.height * 0.45, x1 = r.left - ar.left + r.width * 0.5, y1 = r.top - ar.top + r.height * 0.55;
      const zap = document.createElementNS(NS, 'svg');
      zap.setAttribute('class', 'adv-zap'); zap.setAttribute('viewBox', `0 0 ${ar.width} ${ar.height}`);
      arena.append(zap);
      setIsa('cheer');
      const amp = Math.max(10, Math.hypot(x1 - x0, y1 - y0) * 0.07);
      let k = 0;
      const flick = () => {
        if (!zap.isConnected) return;
        const main = jag(x0, y0, x1, y1, amp, 12);
        const mid = main.split(' ')[5].split(',').map(Number);
        const fork = jag(mid[0], mid[1], mid[0] + (x1 - x0) * 0.22, mid[1] + (Math.random() < 0.5 ? -1 : 1) * amp * 2.2, amp * 0.5, 5);
        zap.innerHTML = `<polyline points="${main}" fill="none" stroke="#7FF3FF" stroke-width="14" stroke-linejoin="round" stroke-linecap="round" opacity=".35"/>
          <polyline points="${main}" fill="none" stroke="#FFE14D" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
          <polyline points="${main}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
          <polyline points="${fork}" fill="none" stroke="#FFE14D" stroke-width="3.5" stroke-linejoin="round" opacity=".9"/>
          <circle cx="${x0}" cy="${y0}" r="${8 + (k % 2) * 4}" fill="#FFF7B0" opacity=".9"/>`;
        if (++k < 6) later(flick, 70); else later(() => zap.remove(), 90);
      };
      flick();
      later(() => {
        // where it lands: a ring, sparks, a ⚡, the Tangler lit up and shaking
        const ring = el('div', 'adv-ring'); ring.style.left = x1 + 'px'; ring.style.top = y1 + 'px'; arena.append(ring); later(() => ring.remove(), 650);
        for (let i = 0; i < 8; i++) { const sp = el('i', 'adv-spark'); sp.style.left = x1 + 'px'; sp.style.top = y1 + 'px'; sp.style.setProperty('--a', (i * 45 + Math.random() * 20) + 'deg'); arena.append(sp); later(() => sp.remove(), 600); }
        const bm = el('div', 'adv-boom', '⚡'); bm.style.left = x1 + 'px'; bm.style.top = y1 + 'px'; arena.append(bm); later(() => bm.remove(), 800);
        roi.classList.remove('hit', 'zapped'); void roi.offsetWidth; roi.classList.add('hit', 'zapped');
        arena.classList.remove('jolt'); void arena.offsetWidth; arena.classList.add('jolt');
        // one tangle flies off the bar
        const left = [...hpBar.children].filter(e => !e.classList.contains('gone')), t = left[left.length - 1];
        if (t) { const tr = t.getBoundingClientRect(), fly = el('div', 'adv-fly', '🌀'); fly.style.left = (tr.left - ar.left) + 'px'; fly.style.top = (tr.top - ar.top) + 'px'; arena.append(fly); later(() => fly.remove(), 900); }
      }, 260);
      later(() => setIsa('happy'), 900);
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
        // Lớp 1–2 type the ones first, as in a written column sum (user, 2026-11-29: "toán lớp 2 phải là gõ hàng đơn vị trước"):
        // each new digit goes in on the left of the ones already typed
        const onesFirst = isl.grade <= 2;
        const draw = () => {
          disp.innerHTML = '';
          if (onesFirst) disp.append(el('span', 'caret', '▏'));
          disp.append(input ? document.createTextNode(api.prettyInput(input)) : el('span', 'ph', '?'));
          if (A2.unit) disp.append(el('span', 'unit', A2.unit));
          fire.disabled = !input;
        };
        const fire = h('button', { class: 'btn', disabled: true, onclick: () => answer(Math.abs(U.parseNum(input) - A2.value) < 1e-9, disp) }, L('Bắn tia ⚡', 'Fire ⚡'));
        const keys = el('div', 'adv-keys keypad');
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].forEach(c => keys.append(h('button', { class: 'key' + (c === ',' || c === '⌫' ? ' fn' : ''), onclick: () => {
          if (busy) return; api.sfx.tap(); disp.classList.remove('wrong');
          if (onesFirst) { if (c === '⌫') input = input.slice(1); else if (/\d/.test(c) && input.length < 7) input = c + input; }
          else if (c === '⌫') input = input.slice(0, -1); else if (c === ',') { if (!input.includes(',')) input = (input || '0') + ','; } else if (input.replace(',', '').length < 7) input = (input === '0' ? '' : input) + c;
          draw();
        } }, c)));
        draw();
        pad.append(h('div', { class: 'adv-row1' }, disp, fire), keys);
        if (onesFirst) { pad.insertBefore(el('div', 'adv-ones', L('✍️ Gõ hàng đơn vị trước, rồi đến hàng chục, hàng trăm', '✍️ Type the ones first, then the tens and hundreds')), pad.firstChild); const ck = [...keys.children].find(k => k.textContent === ','); if (ck) { ck.disabled = true; ck.style.visibility = 'hidden'; } }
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
      const ownBefore = ownedAcc(A);
      A.cleared[keyOf(isl, s)] = 1;
      const up = ownedAcc(A).map(accById).find(x => !ownBefore.includes(x.id)) || null;
      if (up) A.wear[up.slot] = up.id;   // the new accessory goes straight on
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
        up ? h('div', { class: 'adv-gift adv-up' }, isaEl('cheer', 'adv-upisa'), h('div', null, h('b', null, `${L('Phụ kiện mới', 'New accessory')}: ${up.icon} ${up.name}!`), L('ISA đeo vào rồi nè! Bé vào Tủ đồ để thay đồ cho ISA nhé.', 'ISA is wearing it! Open the wardrobe to change.'))) : null,
        gift ? h('div', { class: 'adv-gift' }, palEl(gift), h('div', null, h('b', null, `${PALS[gift].name} · ${PALS[gift].power}`), PALS[gift].about)) : null,
        h('div', { class: 'adv-row', style: { justifyContent: 'center' } },
          h('button', { class: 'btn ghost', onclick: () => { api.sfx.tap(); showMap(iIdx); } }, L('◀ Bản đồ', '◀ Map')),
          !last ? h('button', { class: 'btn', onclick: () => { api.sfx.tap(); showIntro(iIdx, s + 1); } }, L('Trạm tiếp ▶', 'Next stop ▶')) : null));
      const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in'); inn.append(card); wrap.append(inn);
      api.screen(api.topbar(isl.name, tp ? tp.title : '', api.backBtn(() => showMap(iIdx)), [api.coinPill()]), wrap);
      api.speak(text + (up ? L(` Bé nhận được phụ kiện mới: ${up.name}!`, ` You got a new accessory: ${up.name}!`) : '') + (last && first ? L(' Bé đã gỡ rối cả đảo Mầm Xanh!', ' You fixed the whole island!') : ''));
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

  /* ---------- 3. ISA's wardrobe: accessories (wear / take off / buy) and paint ---------- */
  function showShop(iIdx) {
    css(); clearTimers();
    const A = adv(), h = api.h, S = api.state();
    const own = ownedAcc(A);
    // the big ISA at the top turns slowly in 3D, and the child can spin it to see every side (js/isa3d.js)
    const prev = el('div', 'adv-shopisa');
    let p3 = null; try { if (window.Isa3D) p3 = Isa3D.make({ mood: 'cheer', S, auto: true }); } catch (e) { p3 = null; }
    prev.append(p3 || api.mascot('cheer'));
    if (p3) prev.append(el('div', 'adv-spinhint', L('👆 Vuốt sang hai bên để xoay ISA', '👆 Swipe sideways to spin ISA')));
    const accGrid = el('div', 'adv-paints');
    ACC.forEach(x => {
      const has = own.includes(x.id), worn = A.wear[x.slot] === x.id;
      const mini = el('div', 'mini'); mini.append(decorate(V.render('mascot', { mood: 'happy' }, {}), S, { [x.slot]: x.id }));
      const how = worn ? L('✓ Đang đeo · chạm để tháo', '✓ Wearing · tap to take off') : has ? L('Chạm để đeo', 'Tap to wear')
        : x.price ? `${x.price} ⭐` : L(`Gỡ rối trạm ${x.from + 1}`, `Fix stop ${x.from + 1}`);
      const b = h('button', { class: 'adv-paint' + (worn ? ' on' : '') + (has || x.price ? '' : ' locked') }, mini, `${x.icon} ${x.name}`, h('span', { class: 'price' }, how), h('span', { class: 'slot' }, `(${SLOT_NAME[x.slot]})`));
      b.onclick = () => {
        if (worn) { delete A.wear[x.slot]; api.sfx.tap(); api.save(); return showShop(iIdx); }
        if (!has) {
          if (!x.price) { api.toast(L(`Bé gỡ rối trạm ${x.from + 1} để nhận ${x.name} nhé!`, `Fix stop ${x.from + 1} to get the ${x.name}!`)); return; }
          if (S.coins < x.price) { api.sfx.bad && api.sfx.bad(); api.toast(L(`Cần ${x.price} ⭐, bé còn thiếu ${x.price - S.coins} ⭐. Làm thêm bài luyện tập để có sao nhé!`, `You need ${x.price} ⭐ — ${x.price - S.coins} more. Practise more lessons to earn stars!`)); return; }
          S.coins -= x.price; A.items.push(x.id);
        }
        api.sfx.good(); A.wear[x.slot] = x.id; api.save(); showShop(iIdx);
      };
      accGrid.append(b);
    });
    const grid = el('div', 'adv-paints');
    PAINTS.forEach(p => {
      const ownP = A.paints.includes(p.id);
      const mini = el('div', 'mini'); mini.append(V.render('mascot', { mood: 'happy' }, {}));
      // each sample shows its own colour (an inline style wins over the paint in use)
      mini.querySelectorAll('[fill="#F47A2A"], [fill="#f47a2a"]').forEach(n => { n.style.fill = p.color; });
      mini.querySelectorAll('[fill="#E0651A"], [fill="#e0651a"]').forEach(n => { n.style.fill = `color-mix(in srgb, ${p.color} 80%, #000)`; });
      const b = h('button', { class: 'adv-paint' + (A.paint === p.id ? ' on' : '') }, mini, p.name, h('span', { class: 'price' }, A.paint === p.id ? L('✓ Đang dùng', '✓ In use') : ownP ? L('Đã có', 'Yours') : `${p.price} ⭐`));
      b.onclick = () => {
        if (A.paint === p.id) return;
        if (!ownP) {
          if (S.coins < p.price) { api.sfx.bad && api.sfx.bad(); api.toast(L(`Cần ${p.price} ⭐, bé còn thiếu ${p.price - S.coins} ⭐. Làm thêm bài luyện tập để có sao nhé!`, `You need ${p.price} ⭐ — ${p.price - S.coins} more. Practise more lessons to earn stars!`)); return; }
          S.coins -= p.price; A.paints.push(p.id);
        }
        api.sfx.good(); A.paint = p.id; api.save(); applyPaint(S); showShop(iIdx);
      };
      grid.append(b);
    });
    const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in');
    inn.append(h('div', { class: 'card adv-box' }, prev, h('h3', { style: { textAlign: 'center' } }, L('🎒 Phụ kiện · mỗi chỗ đeo một món', '🎒 Accessories · one per spot')), accGrid),
      h('div', { class: 'card adv-box' }, h('h3', { style: { textAlign: 'center' } }, L('🎨 Màu sơn', '🎨 Paint')), grid));
    wrap.append(inn);
    api.screen(api.topbar(L('🎒 Tủ đồ của ISA', '🎒 ISA\'s wardrobe'), L('Đồ ISA đeo sẽ hiện ở mọi màn, cả màn hình chính', 'What ISA wears shows on every screen'), api.backBtn(() => showMap(iIdx)), [api.coinPill()]), wrap);
  }

  window.Adventure = { open: a => { api = a; applyPaint(a.state()); showMap(0); }, applyPaint, decorate, worn: S => wornNow(S && S.adv), _q: () => curQ };
})();
