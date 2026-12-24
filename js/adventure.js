/* Toán ISA — "ISA phiêu lưu": a small math adventure in the ISA style (user, 2026-11-29: "tìm hiểu game Prodigy Math
 * Game … custom lại theo phong cách của isa"). Only the genre is borrowed — answer questions to get through
 * challenges, collect companions — every name, character, picture and place here is our own.
 *   - an island per grade (first version: Lớp 2, "Đảo Mầm Xanh"), its stations are the KNTT topics in book order;
 *   - at a station the mischievous Rối Số has tangled the numbers: each right answer blows ISA's fixing bubbles and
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
.adv-wrap .viz-mascot, .adv-wrap .viz-mascot svg, .adv-map .viz-mascot, .adv-map .viz-mascot svg { width: 100% !important; height: auto !important; min-width: 0 !important; max-width: none !important; display: block; }
/* the island map */
.adv-map { position: relative; width: 100%; aspect-ratio: 1000 / 700; border-radius: 26px; overflow: hidden; box-shadow: var(--shadow);
  background: radial-gradient(ellipse at 50% 120%, #7FE3F0 0%, #3FC3D9 45%, #1FA3C4 100%); }
.adv-map > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.adv-wave { animation: advWave 6s ease-in-out infinite; }
@keyframes advWave { 50% { transform: translateX(14px); } }
.adv-wave2 { animation: advWave 8s ease-in-out infinite reverse; }
.adv-twinkle { transform-box: fill-box; transform-origin: center; animation: advTwinkle 2.6s ease-in-out infinite; }
@keyframes advTwinkle { 0%, 100% { opacity: 0; transform: scale(.4); } 50% { opacity: .95; transform: scale(1); } }
.adv-map .foam { animation: advFoam 3.4s ease-in-out infinite; } @keyframes advFoam { 50% { opacity: .55; } }
.adv-boat { animation: advBoat 4s ease-in-out infinite; transform-box: fill-box; transform-origin: center bottom; }
@keyframes advBoat { 50% { transform: translate(-6px, 3px) rotate(-4deg); } }
.adv-roiwait { position: absolute; width: 11%; transform: translate(-50%, -100%); pointer-events: none; animation: advBob 1.4s ease-in-out infinite; }
.adv-roiwait svg { width: 100%; height: auto; overflow: visible; display: block; }
.adv-node { position: absolute; transform: translate(-50%, -50%); width: 10.4%; aspect-ratio: 1; border-radius: 50%; border: 0; padding: 0; display: grid; place-items: center;
  background: radial-gradient(circle at 50% 38%, #fff 0 40%, #FFF3D9 100%); box-shadow: inset 0 0 0 clamp(2px, .5vw, 5px) var(--badge), 0 clamp(3px, .6vw, 6px) 0 color-mix(in srgb, var(--badge) 60%, #2B2A4A), 0 10px 14px rgba(0, 40, 60, .22); }
/* the islands of the grade stand in a row over the map (a strip to swipe on a phone); on an iPad held sideways they stand
   beside it, and the whole map fits the screen */
.adv-mapbox { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
@media (orientation: landscape) and (min-width: 900px) {
  .adv-mapbox { display: grid; grid-template-columns: 224px minmax(0, max(430px, (100vh - 182px) * 1000 / 700)); justify-content: center; gap: 14px; }
}
.adv-node::after { content: ''; position: absolute; inset: -14%; border-radius: 50%; }
.adv-node:active { transform: translate(-50%, -50%) scale(.94); }
.adv-node svg { width: 100%; height: 100%; display: block; } .adv-node .ic { width: 62%; aspect-ratio: 1; display: block; }
.adv-node .no { position: absolute; top: -9%; left: -9%; width: 40%; aspect-ratio: 1; border-radius: 50%; background: var(--badge); color: #fff; box-shadow: 0 0 0 clamp(1.5px, .3vw, 3px) #fff; font: 900 clamp(10px, 1.9vw, 18px)/1 var(--font); display: grid; place-items: center; }
.adv-node .mk { position: absolute; right: -8%; bottom: -8%; width: 42%; aspect-ratio: 1; display: block; }
.adv-node.done { background: radial-gradient(circle at 50% 38%, #FFFBE8 0 35%, #FFE596 100%); box-shadow: inset 0 0 0 clamp(2px, .5vw, 5px) #FFC23C, 0 clamp(3px, .6vw, 6px) 0 #C98A17, 0 10px 14px rgba(0, 40, 60, .22); }
.adv-node.lock { background: #E6ECEF; box-shadow: inset 0 0 0 clamp(2px, .5vw, 5px) #B9C6CD, 0 clamp(3px, .6vw, 6px) 0 #93A3AC, 0 10px 14px rgba(0, 40, 60, .18); } .adv-node.lock .ic { filter: grayscale(1); opacity: .5; } .adv-node.lock .no { background: #8496A2; }
.adv-node.next::before { content: ''; position: absolute; inset: 0; border-radius: 50%; box-shadow: 0 0 0 5px #fff; animation: advPulse 1.6s ease-out infinite; } @keyframes advPulse { from { transform: scale(1); opacity: .9; } to { transform: scale(1.38); opacity: 0; } }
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
.adv-pal { position: relative; flex: none; width: 58px; height: 60px; display: grid; place-items: center; } .adv-pal svg { width: 100%; height: 100%; overflow: visible; display: block; }
.adv-pal .blink { transform-box: fill-box; transform-origin: center; animation: advBlink 4.6s infinite; } @keyframes advBlink { 0%, 94%, 100% { transform: none; } 97% { transform: scaleY(.1); } }
.adv-pal.big { width: 120px; height: 125px; }
/* choosing a grade and one of its two islands, and the badge board */
.adv-grades { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; padding: 6px; border-radius: 22px; background: rgba(0, 70, 80, .2); }
.adv-grade { min-height: 50px; border-radius: 17px; color: #fff; font-size: 20px; font-weight: 900; } .adv-grade.on { background: #fff; color: #0E6E6A; box-shadow: 0 4px 0 rgba(0, 70, 80, .22); }
.adv-isles { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; position: relative; }
.adv-isle { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-height: 84px; padding: 8px 6px; border-radius: 18px; background: rgba(255, 255, 255, .84); color: var(--ink); text-align: center; box-shadow: 0 4px 0 rgba(0, 70, 80, .16); }
.adv-isle .pic { width: 88px; flex: none; } .adv-isle .pic svg { width: 100%; display: block; overflow: visible; } .adv-isle .tx { min-width: 0; } .adv-isle b { display: block; font-size: 16px; font-weight: 900; line-height: 1.15; } .adv-isle small { font-size: 13px; font-weight: 800; color: var(--ink-2); } .adv-isle i { display: block; font: 900 12px/1.2 var(--font); color: #B7791F; }
@media (orientation: landscape) and (min-width: 900px) { .adv-isles { grid-template-columns: minmax(0, 1fr); grid-auto-rows: minmax(0, 1fr); } .adv-isle { flex-direction: row; justify-content: flex-start; text-align: left; min-height: 0; padding: 5px 10px; gap: 10px; } .adv-isle .pic { width: 74px; } }
.adv-isle .pic { position: relative; } .adv-isle .lk { position: absolute; right: -4px; bottom: -4px; width: 28px; height: 28px; } .adv-isle .lk svg { width: 100%; height: 100%; } .adv-isle.shut { background: rgba(236, 242, 244, .8); } .adv-isle.shut .pic > svg { filter: grayscale(.85); opacity: .55; } .adv-isle.shut b { color: #5E7078; } .adv-isle.shut small { line-height: 1.2; display: block; }
.adv-isle.on { background: #FFF4CC; box-shadow: inset 0 0 0 3px #FFC93C, 0 4px 0 #E0A92A; }
.adv-end .withicon { display: flex; align-items: center; gap: 10px; } .withicon span { width: 40px; height: 40px; } .withicon svg { width: 100%; height: 100%; display: block; }
.adv-album { flex: none; } .adv-stks { display: flex; flex-wrap: wrap; gap: 8px 10px; justify-content: center; }
.adv-stk { width: 92px; flex: none; } .adv-stk svg { width: 100%; height: auto; display: block; } .adv-stk.off { opacity: .75; }
/* the battle */
.adv-battle { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); }
@media (orientation: landscape) and (min-width: 900px) {
  .adv-battle { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); grid-template-areas: "arena pad" "board pad"; grid-template-rows: auto 1fr; align-items: start; }
  .adv-arena { grid-area: arena; } .adv-board { grid-area: board; } .adv-pad { grid-area: pad; }
  .adv-battle .adv-arena { height: clamp(220px, 40vh, 320px); }
}
@media (orientation: portrait) and (min-width: 641px) { .adv-pad .adv-keys { grid-template-columns: repeat(6, minmax(0, 1fr)); } .adv-battle .adv-arena { height: 240px; } }
.adv-arena { position: relative; isolation: isolate; height: 190px; border-radius: 24px; overflow: hidden; box-shadow: var(--shadow);
  background: linear-gradient(180deg, #8FE3F2 0%, #C9F2F7 58%, #9BD873 58%, #7CC35A 100%); }
/* the characters are sized by the arena's height and keep their drawings' proportions (ISA 200 × 224, the Tangler
   172 × 176), so they match on every screen and stand below the battery and tangle bars (user, 2026-11-29) */
.adv-arena .isa { position: absolute; left: 7%; bottom: 6%; height: 66%; aspect-ratio: 200 / 224; width: auto; }
.adv-arena .isa > .viz, .adv-arena .isa svg { width: 100% !important; height: 100% !important; display: block; }
.adv-arena .mates { position: absolute; left: 2%; bottom: 6px; display: flex; flex-direction: column; gap: 4px; }
.adv-arena .mates .adv-pal { width: 30px; height: 31px; }
.adv-arena .roi { position: absolute; right: 7%; bottom: 8%; height: 72%; aspect-ratio: 184 / 194; width: auto; }
.adv-arena .roi svg, .adv-arena .roi .roi-cv { height: 100%; width: 100%; }
.roi svg { width: 100%; height: auto; overflow: visible; display: block; }
@keyframes advSpin { to { transform: rotate(360deg); } }
.adv-hp { position: absolute; right: 4%; top: 10px; display: flex; gap: 3px; padding: 4px 8px; border-radius: 12px; background: rgba(255, 255, 255, .85); font-size: 17px; }
.adv-hp i { font-style: normal; transition: all .3s; } .adv-hp i.gone { opacity: .15; transform: scale(.6); filter: grayscale(1); }
.adv-bat { position: absolute; left: 4%; top: 10px; display: flex; gap: 3px; padding: 6px 8px; border-radius: 12px; background: rgba(255, 255, 255, .85); }
.adv-bat i { width: 12px; height: 18px; border-radius: 3px; background: #2FB36B; box-shadow: inset 0 0 0 2px rgba(0, 0, 0, .08); transition: background .3s; }
.adv-bat i.empty { background: #D9E2E4; }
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
/* the choice between the keypad and the writing pad */
.adv-pad .col-mode { margin: 0; } .adv-pad .hand { margin: 0; }
.adv-ones { font-size: 14px; font-weight: 800; color: #0E6E6A; background: #E9F8F7; border-radius: 10px; padding: 6px 10px; text-align: center; } .adv-disp .unit { font-size: 18px; color: var(--ink-2); }
.adv-disp .fr { display: inline-grid; justify-items: stretch; text-align: center; } .adv-disp .fr i { height: 4px; border-radius: 2px; background: var(--ink); margin: 3px 0; } .adv-disp .fr button { min-width: 84px; min-height: 44px; border-radius: 12px; font-size: 28px; font-weight: 900; color: var(--ink); } .adv-disp .fr button.act { background: #FFF1CF; box-shadow: inset 0 0 0 2.5px #F5B62E; } .adv-disp .fr button.ph { color: #B4CBCF; }
.adv-keys .adv-go { font-size: 22px; }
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
.adv-pow[disabled] { opacity: .4; }
.adv-end { padding: 20px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
.adv-end h2 { margin: 0; font-size: 28px; font-weight: 900; color: var(--ink); }
.adv-end p { margin: 0; font-size: 18px; font-weight: 700; color: var(--ink-2); max-width: 520px; }
.adv-end .roi { width: 150px; }
@keyframes advPop2 { from { transform: scale(.5); opacity: 0; } to { transform: none; opacity: 1; } }
/* The cards of a stop (intro, end, try again): one column when the screen is upright; held sideways, the picture is on the
   left and everything else on the right, in the middle of the screen, so nothing has to be scrolled (user, 2026-12-24) */
.adv-in:has(> .adv-end) { min-height: 100%; justify-content: center; }
.adv-end { gap: 10px; } .adv-end > .l, .adv-end > .r { display: contents; } .adv-end .mini-mascot { width: 120px; } .adv-win .ribbon { order: -1; }
@media (orientation: landscape) and (min-width: 640px) {
  .adv-end { flex-direction: row; align-items: center; justify-content: center; gap: clamp(16px, 4vw, 44px); padding: clamp(12px, 3vh, 26px) clamp(16px, 3vw, 34px); width: 100%; max-width: 880px; margin: 0 auto; }
  .adv-end > .l, .adv-end > .r { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: clamp(8px, 1.8vh, 14px); min-width: 0; }
  .adv-end > .l { flex: 0 0 34%; } .adv-end > .r { flex: 1 1 0; } .adv-win .ribbon { order: 0; }
  .adv-end .roi, .adv-end .mini-mascot, .adv-hero, .adv-hero .roi { width: min(100%, 38vh, 250px); }
}
/* the prize giving */
.adv-win { position: relative; overflow: hidden; background: linear-gradient(180deg, #FFF3D6, #FFFFFF 46%); }
.adv-win > * { position: relative; }
.adv-win .ribbon { padding: 6px 28px 8px; color: #fff; font-size: 23px; background: linear-gradient(180deg, #FF9A5C, #F47A2A); border-radius: 14px; box-shadow: 0 5px 0 #C95A14; }
.adv-hero { width: 160px; display: grid; place-items: center; position: relative; } .adv-hero .roi { width: 150px; position: relative; }
.adv-hero .rays { position: absolute; left: 50%; top: 50%; width: 460px; height: 460px; margin: -230px; border-radius: 50%; background: repeating-conic-gradient(rgba(255, 201, 60, .3) 0 15deg, transparent 15deg 30deg); -webkit-mask: radial-gradient(circle, #000 20%, transparent 68%); mask: radial-gradient(circle, #000 20%, transparent 68%); animation: advSpin 60s linear infinite; }
.adv-stars { display: flex; align-items: center; gap: 8px; padding: 4px 22px 4px 14px; border-radius: 99px; background: #fff; box-shadow: inset 0 0 0 3px #FFC93C, 0 4px 0 #E0A92A; color: #B7791F; font-size: 30px; font-weight: 900; } .adv-stars .e { font-size: 28px; }
.adv-end .soft { font-size: 16px; color: #8A6A2B; }
.adv-slot { width: 100%; display: grid; place-items: center; }
.adv-giftbox { position: relative; width: min(150px, 30vh); background: none; padding: 0; } .adv-giftbox svg { width: 100%; display: block; overflow: visible; transform-origin: 50% 95%; animation: advGift 1.7s ease-in-out infinite; }
@keyframes advGift { 0%, 55%, 100% { transform: none; } 65% { transform: rotate(-4deg) scale(1.03, .98); } 75% { transform: rotate(4deg) translateY(-6px); } 85% { transform: rotate(-3deg); } 92% { transform: rotate(2deg); } }
.adv-giftbox .tap { display: block; position: relative; left: 50%; width: max-content; translate: -50% 0; margin: 2px 0 0; padding: 6px 12px; border-radius: 99px; background: #0F8F8A; color: #fff; font-size: 16px; font-weight: 900; white-space: nowrap; }
.adv-giftbox .lid { transform-box: fill-box; transform-origin: 90% 100%; } .adv-giftbox.open svg { animation: none; } .adv-giftbox.open .lid { transition: transform .6s cubic-bezier(.3, 1.2, .5, 1), opacity .3s .3s; transform: translate(26px, -52px) rotate(28deg); opacity: 0; } .adv-giftbox.open .tap { visibility: hidden; }
.adv-bubs { position: absolute; left: -40px; right: -40px; top: 20px; height: 90px; pointer-events: none; } .adv-bubs i { position: absolute; bottom: 0; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #fff 0 12%, rgba(255, 255, 255, .25) 30%, rgba(160, 220, 255, .35) 70%, rgba(242, 141, 168, .5)); box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, .8); animation: advRise 1.8s ease-out both; }
@keyframes advRise { from { transform: translateY(20px) scale(.3); opacity: 0; } 25% { opacity: 1; } to { transform: translateY(-190px) scale(1); opacity: 0; } }
.adv-prizes { width: 100%; max-width: 460px; display: flex; flex-direction: column; gap: 10px; }
.adv-prize { --a: #E9F8F7; --b: #57B8C4; display: flex; align-items: stretch; border-radius: 20px; overflow: hidden; background: #fff; box-shadow: inset 0 0 0 3px var(--b), 0 4px 0 color-mix(in srgb, var(--b) 60%, #fff); animation: advPop2 .55s cubic-bezier(.3, 1.6, .5, 1) both; }
.adv-prize.gold { --a: #FFF1C2; --b: #FFC23C; }
.adv-prize .art { width: 96px; flex: none; margin: 3px 0 3px 3px; border-radius: 17px 0 0 17px; display: grid; place-items: center; background: radial-gradient(circle at 50% 42%, #fff 0 22%, var(--a) 70%); } .adv-prize .adv-stk { width: 72px; margin: 5px 0; }
.adv-prize .txt { flex: 1; min-width: 0; padding: 8px 14px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 2px; text-align: left; } .adv-prize .tag { padding: 2px 11px 3px; border-radius: 99px; background: color-mix(in srgb, var(--b) 72%, #3A2A50); color: #fff; font-size: 13px; font-weight: 900; }
.adv-prize b { font-size: 18px; line-height: 1.2; color: var(--ink); } .adv-end .adv-prize p { font-size: 14px; line-height: 1.3; }
/* a phone held sideways: the map no wider than what its screen can nearly hold */
@media (orientation: landscape) and (max-width: 899px) { .adv-mapbox .adv-map { width: min(100%, 560px); margin: 0 auto; } }
/* a phone held sideways: everything a size smaller */
@media (orientation: landscape) and (min-width: 640px) and (max-height: 480px) {
  .adv-end { padding: 10px 18px; } .adv-end .btn { height: 44px; min-height: 0; padding: 0 20px; font-size: 16px; } .adv-end p { font-size: 15px; line-height: 1.3; } .adv-end > .r { gap: 6px; }
  .adv-win .ribbon { font-size: 19px; padding: 3px 22px 5px; } .adv-prizes { gap: 7px; } .adv-prize .art { width: 72px; } .adv-prize .adv-stk { width: 48px; margin: 3px 0; } .adv-prize .txt { padding: 4px 12px; } .adv-prize b { font-size: 16px; } .adv-end .adv-prize p { display: none; }
}
/* the paint shop */
.adv-paints { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.adv-paint { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 8px; border-radius: 20px; background: #F3F7F8; box-shadow: inset 0 0 0 2px #E1EAEC; font-size: 15px; font-weight: 800; color: var(--ink); }
.adv-paint.on { background: #E3F7EC; box-shadow: inset 0 0 0 3px #2FB36B; }
.adv-paint .mini { width: 84px; }
.adv-paint .price { font-size: 14px; color: #B7791F; }
.adv-paint .slot { font-size: 12px; font-weight: 700; color: var(--ink-2); }
.adv-paint.locked { opacity: .55; } .adv-paint.locked .mini { filter: grayscale(1); }
.adv-noel { position: relative; overflow: hidden; flex: none !important; background: linear-gradient(180deg, #14593A, #1F7A4D 60%, #E9F6EF) !important; }
.adv-noel h3 { text-align: center; color: #fff !important; font-size: 22px !important; } .adv-noel p { margin: 0; text-align: center; color: #EAFBEF; font-size: 15px; font-weight: 700; } .adv-noel .adv-paints { position: relative; }
.adv-noel .adv-paint { background: #FFFDF6; box-shadow: inset 0 0 0 2px #F3D9A0; } .adv-noel .adv-paint.on { background: #E3F7EC; box-shadow: inset 0 0 0 4px #FFC93C; }
.adv-flakes { position: absolute; inset: 0; pointer-events: none; } .adv-flakes i { position: absolute; top: -24px; color: #fff; opacity: .75; font-style: normal; animation: advSnow 8s linear infinite; }
@keyframes advSnow { to { transform: translate(26px, 760px) rotate(280deg); opacity: 0; } }
.adv-tonoel { align-self: center; background: linear-gradient(180deg, #E8475A, #C92B37); box-shadow: 0 6px 0 #8F1B25; min-height: 48px; font-size: 17px; }
@media (prefers-reduced-motion: reduce) { .adv-flakes { display: none; } }
.adv-shopisa { width: 150px; margin: 0 auto; }
.adv-spinhint { font-size: 13px; font-weight: 700; color: #5B7480; text-align: center; margin-top: 4px; white-space: nowrap; }
.adv-arena .scene { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
/* the round patch of ground under each of them (part of the character's box, so it stays under its feet at any size) */
.adv-arena .isa::before { content: ''; position: absolute; left: -28%; right: -28%; bottom: -5%; height: 20%; border-radius: 50%; background: radial-gradient(ellipse at 50% 40%, var(--patch-a, #E2F9BC), var(--patch-b, #BFE88F) 70%); box-shadow: 0 5px 0 rgba(40, 90, 80, .28); z-index: -1; }
/* Rối Số stands on the meadow itself, without a stage (user, 2026-12-23) */
@media (orientation: landscape) and (min-width: 900px) { .adv-arena .adv-say { top: 46px; } }
.adv-arena .drift { animation: advDrift 26s ease-in-out infinite alternate; } .adv-arena .drift.b { animation-duration: 38s; animation-direction: alternate-reverse; }
@keyframes advDrift { from { transform: translateX(-24px); } to { transform: translateX(34px); } }
.adv-fx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 3; }
.adv-arena .adv-hp, .adv-arena .adv-bat { z-index: 4; } .adv-arena .adv-say { z-index: 5; }
.adv-arena .isa .isa3d { overflow: visible; }
/* the Tangler moves by itself (js/roi3d.js): it hops in, is caught by the bubble, laughs after a miss, turns round at the end */
.adv-combo { position: absolute; left: 50%; bottom: 8%; z-index: 4; padding: 3px 14px 4px; border-radius: 16px; background: linear-gradient(180deg, #FFC93C, #F47A2A); color: #fff; font: 900 clamp(15px, 2.4vw, 22px)/1.25 var(--font); white-space: nowrap; text-shadow: 0 2px 0 rgba(140, 60, 0, .4); box-shadow: 0 4px 0 #C95A14, 0 0 18px rgba(255, 201, 60, .8); pointer-events: none; animation: advCombo 1.2s cubic-bezier(.3, 1.7, .5, 1) both; }
@keyframes advCombo { 0% { transform: translateX(-50%) scale(.2) rotate(-14deg); opacity: 0; } 25%, 78% { transform: translateX(-50%) scale(1) rotate(-4deg); opacity: 1; } 100% { transform: translate(-50%, -26px) scale(.9) rotate(-4deg); opacity: 0; } }
.adv-hp i.pop { animation: advPopOff .5s ease; } @keyframes advPopOff { 40% { transform: scale(1.8) rotate(90deg); opacity: 1; } }
.adv-bat i.pop { animation: advBatPop .5s steps(2) 2; } @keyframes advBatPop { 50% { background: #F2545B; transform: scale(1.3); } }
@media (max-width: 640px) {
  .adv-wrap { padding: 0 10px calc(12px + var(--safe-b, 0px)); }
  .adv-battle .adv-arena { height: 170px; }
  .adv-q .t { font-size: 21px; } .adv-pad .adv-keys { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; } .adv-keys .key { height: 42px; font-size: 21px; }
  .adv-disp { min-height: 48px; font-size: 26px; } .adv-pad { padding: 10px; gap: 8px; } .adv-opt { font-size: 21px; min-height: 54px; }
  .adv-say { font-size: 13px; max-width: 34%; top: 46px; left: 49%; }
  .adv-arena .roi { height: 62%; right: 5%; }
  .adv-arena .mates { display: none; }
  .adv-board .viz svg { max-height: 120px; } .adv-board { padding: 10px 14px; }
  .adv-pow { font-size: 13px; padding-right: 8px; }
  .adv-grades { gap: 2px; padding: 5px; } .adv-grade { font-size: 17px; padding: 0; white-space: nowrap; } .adv-isles { display: flex; overflow-x: auto; margin: 0 -10px; padding: 2px 10px 6px; -webkit-overflow-scrolling: touch; scrollbar-width: none; } .adv-isles::-webkit-scrollbar { display: none; } .adv-isle { flex: 0 0 112px; } .adv-stk { width: 72px; } .adv-album .adv-stks { gap: 6px 8px; }
}
/* the challenge on a phone held sideways: the scene and the question on the left, the answer on the right */
@media (orientation: landscape) and (min-width: 641px) and (max-width: 940px) and (max-height: 480px) {
  .adv-battle { gap: 8px; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); grid-template-areas: "arena pad" "board pad"; grid-template-rows: auto 1fr; align-items: start; } .adv-arena { grid-area: arena; } .adv-board { grid-area: board; } .adv-pad { grid-area: pad; }
  .adv-battle .adv-arena { height: 150px; } .adv-arena .adv-say { top: 40px; font-size: 14px; padding: 6px 10px; } .adv-board { min-height: 70px; padding: 8px 14px; border-width: 6px; } .adv-board .viz svg { max-height: 110px; } .adv-q .t { font-size: 19px; }
  .adv-pad { padding: 8px; gap: 6px; } .adv-pad .adv-keys { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 5px; } .adv-keys .key { height: 42px; font-size: 20px; } .adv-disp { min-height: 46px; font-size: 24px; } .adv-pad .adv-row1 > .btn { height: 46px; min-height: 0; font-size: 16px; padding: 0 10px; } .adv-opt { font-size: 19px; min-height: 48px; }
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
    if (!S.adv || typeof S.adv !== 'object') S.adv = { v: 118 };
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
  // robot friends; `at`: how many stops must be fixed (on any island) to meet each one
  const PALS = {
    meo: { icon: '🐱', at: 1, name: L('Mèo Mướp', 'Tabby'), power: L('Gợi ý ngay', 'A hint now'), about: L('Chỉ cho bé một gợi ý', 'Gives you a hint') },
    ca: { icon: '🐟', at: 3, name: L('Chép Vàng', 'Goldie'), power: L('Khiên pin', 'Battery shield'), about: L('Lần sai tới không bị mất điểm', 'Your next mistake costs nothing') },
    trau: { icon: '🐃', at: 5, name: L('Trâu Tí', 'Little Ox'), power: L('Bong bóng đôi', 'Double bubble'), about: L('Câu đúng tới gỡ được 2 nút rối', 'Your next right answer undoes 2 tangles') },
    tho: { icon: '🐰', at: 8, name: L('Thỏ Bông', 'Fluffy'), power: L('Sạc pin', 'Recharge'), about: L('Sạc thêm một vạch pin cho ISA', 'Gives ISA one more bar of battery') },
    rua: { icon: '🐢', at: 12, name: L('Rùa Đá', 'Pebble'), power: L('Đổi câu', 'New question'), about: L('Đổi câu khó thành câu khác', 'Swaps a hard question for another') },
  };
  // the yarn of the Rối Số of each stop: white-grey first, then a different colour each time (user, 2026-12-23)
  const YARN = ['#E4E7EC', '#F28DA8', '#57B8C4', '#FAD05A', '#B299DC', '#8BC460', '#F89378', '#7FAEF0'];
  // Two islands for each of Lớp 1 to 5 (user, 2026-12-23), drawn by js/islands.js after the user's design. A station is a
  // topic of the book, in order; `sem` (the term its topics come from) is never shown to the child.
  // Islands 3, 4 and 5 of a grade go over everything the grade has learnt, harder each time (user, 2026-12-24).
  // key + 's' + number is what a save remembers (g2 = the first island ever made): never change one.
  const isle = (key, grade, sem, name, theme, topics, hps) => ({ key, grade, sem, name, theme, sub: L(`Lớp ${grade}`, `Grade ${grade}`), stations: topics.map((t, i) => { const [x, y, icon] = Isles.SPEC[key].nodes[i]; return { topic: t, hp: hps[i], color: YARN[i], icon, at: [x / 10, y / 7] }; }) });
  const ISLANDS = [
    isle('g1', 1, 1, L('Đảo Kẹo Ngọt', 'Candy Island'), { tree: 'candy', grass: ['#C9F2D0', '#8EDBA6'], tuft: '#B2EBBF', sand: '#FFE3EC', leaf: ['#FF9EBE', '#F2789F', '#FFD0DF', '#FFC65C', '#EBA63A', '#FFE3A3'], trunk: '#FFFFFF', sea: ['#A5ECF3', '#6BD3E6', '#3FA9D2'], sky: ['#9BD8F5', '#FBE3F1', '#FFF6E0'], hill: ['#F7C6DA', '#F9AFC8'] }, [0, 1, 2, 3], [3, 4, 4, 4]),
    isle('g1b', 1, 2, L('Đảo Cầu Vồng', 'Rainbow Island'), { tree: 'round', bow: true, grass: ['#D3EE7E', '#93CF55'], tuft: '#BFE46C', sand: '#FCE9B4', leaf: ['#FFB04D', '#F08E2C', '#FFD58F', '#F77F9B', '#DE5F80', '#FFB6C7', '#7CC7F2', '#4FA6DD', '#BCE6FF'], trunk: '#8A5A2B', sea: ['#8FE4F5', '#4EC1E6', '#2A8CC8'], sky: ['#6FC5F2', '#D6F0FB', '#FFF7D6'], hill: ['#B9E3A0', '#9AD37F'] }, [4, 5, 6, 7], [4, 4, 5, 5]),
    isle('g2', 2, 1, L('Đảo Mầm Xanh', 'Sprout Island'), { tree: 'round' }, [0, 1, 2, 3, 4, 5], [4, 5, 5, 6, 6, 6]),
    isle('g2b', 2, 2, L('Đảo Nắng Vàng', 'Sunny Island'), { tree: 'palm', grass: ['#F6E38A', '#DDBE55'], tuft: '#F9EBA6', sand: '#FFF3D0', leaf: ['#57B65A', '#3B9748', '#8CD977'], trunk: '#A9713C', sea: ['#86F0E2', '#3CCFC6', '#1799A8'], sky: ['#FFC36B', '#FFE7B0', '#FFF8E0'], hill: ['#F3CF86', '#E9BC67'], mead: ['#F4DF86', '#D9B94F'] }, [6, 7, 8, 9, 10, 11], [5, 5, 5, 6, 6, 6]),
    isle('g3', 3, 1, L('Đảo Rừng Thông', 'Pine Island'), { tree: 'pine', grass: ['#9AD9A0', '#5BAF7C'], tuft: '#83CB91', sand: '#EADFC0', leaf: ['#2F8F6B', '#23785A', '#55B58B'], trunk: '#7A4F2C', sea: ['#7FD0F0', '#3C9FD6', '#2570AE'], sky: ['#78BDEB', '#CFE9F7', '#F2F7E4'], hill: ['#8FC4B8', '#6FAF9C'], mead: ['#A0DBA0', '#58AD78'] }, [0, 1, 2, 3, 4, 5], [4, 5, 5, 6, 6, 6]),
    isle('g3b', 3, 2, L('Đảo Tuyết Trắng', 'Snow Island'), { tree: 'pine', snow: true, grass: ['#FFFFFF', '#D9EBF6'], tuft: '#EEF7FC', sand: '#CFE4F2', leaf: ['#4C9C93', '#3A827B', '#7CC0B6'], trunk: '#7A5B45', sea: ['#A3DDF3', '#5DB3DF', '#3C86BF'], sky: ['#8FB9EE', '#DCE8FA', '#FDF3FA'], hill: ['#C9DCF1', '#DCE9F6'], mead: ['#FFFFFF', '#CFE2F0'] }, [6, 7, 8, 9, 10, 11, 12, 13], [5, 5, 5, 5, 6, 6, 6, 6]),
    isle('g4', 4, 1, L('Đảo Cá Voi', 'Whale Island'), { tree: 'palm', grass: ['#F7E9BE', '#E3CB8C'], leaf: ['#4FB59A', '#33927B', '#86D8BF'], trunk: '#A9713C', sea: ['#A5E3F5', '#5BBDE6', '#2A7FBE'], sky: ['#66B9EE', '#CDEDFA', '#FFF9E2'], hill: ['#7CC6E6', '#5FB2DA'], mead: ['#F7E9BE', '#E3CB8C'] }, [0, 1, 2, 3, 4, 5], [5, 5, 5, 6, 6, 6]),
    isle('g4b', 4, 2, L('Đảo Pizza', 'Pizza Island'), { tree: 'round', grass: ['#FFE392', '#F2BE55'], leaf: ['#5DB653', '#3B8F3F', '#94DB76', '#F0776A', '#D04E42', '#FFB0A6'], trunk: '#A9713C', sea: ['#9BE6EE', '#52C2D4', '#2590AC'], sky: ['#FFB877', '#FFE3B8', '#FFF8E4'], hill: ['#F4C98A', '#EBAF66'], mead: ['#FFE392', '#F2BE55'] }, [6, 7, 8, 9, 10], [5, 6, 6, 6, 6]),
    isle('g5', 5, 1, L('Đảo Khủng Long', 'Dinosaur Island'), { tree: 'palm', grass: ['#C7E388', '#93BE55'], leaf: ['#4E9F55', '#357F42', '#83C96F'], trunk: '#8A5A2B', sea: ['#93E3DB', '#45BDB5', '#1C8288'], sky: ['#7CCBC4', '#DDF3E2', '#FFF4D2'], hill: ['#C9A98A', '#A7C77A'], mead: ['#C7E388', '#93BE55'] }, [0, 1, 2, 3, 4], [5, 6, 6, 6, 6]),
    isle('g5b', 5, 2, L('Đảo Tên Lửa', 'Rocket Island'), { tree: 'round', grass: ['#DAD7F8', '#AFA9E0'], leaf: ['#8E9BEE', '#6A76CF', '#C3CBFF', '#F29CCB', '#D071A6', '#FFCBE5'], trunk: '#7F78B8', sea: ['#A9B4F5', '#7482E0', '#434BA6'], sky: ['#6E7FE0', '#C6C8FA', '#FBE9F6'], hill: ['#A5A6EA', '#BDB8F0'], mead: ['#DAD7F8', '#AFA9E0'] }, [5, 6, 7, 8, 9], [6, 6, 6, 6, 6]),
  ];
  // A review island: four stops share out the topics of the grade in book order, the fifth mixes them all. `rv` 1–3 sets how
  // hard it is: the level the questions start from and never fall below, and how many in a hundred come from the bank of
  // "nâng cao" problems (js/content/nangcao*.js), which are harder in the way they are put, never beyond the grade.
  const REVIEW = [null, { from: 4, bank: 20 }, { from: 6, bank: 45 }, { from: 7, bank: 70 }];
  const reviewIsle = (key, grade, rv, name) => {
    const book = ((window.CURRICULUM || []).find(x => x.grade === grade) || { topics: [] }).topics, n = book.length, own = ISLANDS.filter(x => x.grade === grade && !x.rv), signs = [];
    own.forEach(x => x.stations.forEach(st => { signs[st.topic] = st.icon; }));
    const stations = Isles.SPEC[key].nodes.map(([x, y], i) => {
      const a = i < 4 ? Math.round(i * n / 4) : 0, b = i < 4 ? Math.round((i + 1) * n / 4) : n, part = book.slice(a, b);
      return { tp: { title: i < 4 ? L(`Ôn tập ${i + 1}`, `Review ${i + 1}`) : L('Tổng ôn tập', 'Everything together'), about: i < 4 ? part.map(t => t.title).join(' · ') : L('Tất cả kiến thức của lớp', 'Everything in this grade'), lessons: [].concat(...part.map(t => t.lessons)) },
        hp: 6, color: YARN[(i + rv * 2) % YARN.length], icon: i < 4 ? signs[a + (rv - 1) % (b - a)] : 'trophy', at: [x / 10, y / 7] };
    });
    return { key, grade, rv, name, theme: Isles.theme(key), sub: L(`Lớp ${grade} · Ôn tập ${'★'.repeat(rv)}`, `Grade ${grade} · Review ${'★'.repeat(rv)}`), stations };
  };
  [
    ['g1c', 1, 1, L('Đảo Gấu Bông', 'Teddy Island')], ['g1d', 1, 2, L('Đảo Bươm Bướm', 'Butterfly Island')], ['g1e', 1, 3, L('Đảo Vịt Con', 'Duckling Island')],
    ['g2c', 2, 1, L('Đảo Nấm', 'Mushroom Island')], ['g2d', 2, 2, L('Đảo Ốc Sên', 'Snail Island')], ['g2e', 2, 3, L('Đảo Trái Tim', 'Heart Island')],
    ['g3c', 3, 1, L('Đảo Rùa Biển', 'Turtle Island')], ['g3d', 3, 2, L('Đảo Trăng Khuyết', 'Moon Island')], ['g3e', 3, 3, L('Đảo Ngôi Sao', 'Star Island')],
    ['g4c', 4, 1, L('Đảo Bạch Tuộc', 'Octopus Island')], ['g4d', 4, 2, L('Đảo Ghi-ta', 'Guitar Island')], ['g4e', 4, 3, L('Đảo Lâu Đài', 'Castle Island')],
    ['g5c', 5, 1, L('Đảo Khinh Khí Cầu', 'Balloon Island')], ['g5d', 5, 2, L('Đảo Tàu Ngầm', 'Submarine Island')], ['g5e', 5, 3, L('Đảo Kim Cương', 'Diamond Island')],
  ].forEach(a => ISLANDS.push(reviewIsle(...a)));   // added at the end: a save remembers an island by its place in the list
  const ofGrade = g => ISLANDS.filter(x => x.grade === g);
  // the island after this one: the next of the grade, then the first of the next grade
  const after = isl => { const all = ofGrade(isl.grade); return all[all.indexOf(isl) + 1] || ofGrade(isl.grade + 1)[0] || null; };
  const PLAIN = { grass: ['#9BE07A', '#6CC257'], tuft: '#86D36B', sand: '#F7E3A8', leaf: ['#3FA34D', '#2F8A3E', '#7DD06A'], trunk: '#8A5A2B', sea: ['#7FE3F0', '#3FC3D9', '#1A8FB8'], sky: ['#5CC8EE', '#C6F1F8', '#FDF6D8'], hill: ['#8FD3C4', '#7CCB86'], mead: ['#A5E27F', '#5FB650'] };
  const themeOf = isl => Object.assign({}, PLAIN, isl.theme.grass && !isl.theme.mead ? { mead: isl.theme.grass } : null, isl.theme);
  // how many stops are fixed, on all the islands
  const fixedCount = A => ISLANDS.reduce((n, isl) => n + isl.stations.filter((_, k) => A.cleared && A.cleared[keyOf(isl, k)]).length, 0);
  // prices (user, 2026-11-29: too cheap before, and doubled on 2026-12-23); how stars are earned: see starPay below
  const PAINTS = [
    // a paint colours ISA's suit; `ink` is the contrasting colour of its name, collar, antenna ball and ear lights
    // (user, 2026-11-29: the suit takes the paint, the small parts the opposite colour so the two do not clash).
    // The first is ISA's own white suit with orange (its id stays 'orange' for old saves).
    { id: 'orange', color: '#F4F8FA', ink: '#F47A2A', name: L('Trắng ISA', 'ISA white'), price: 0 },
    // The others follow a palette made for children (user, 2026-12-23, thietkelapdatkhuvuichoi.com "5 bảng màu thiết kế dành
    // cho trẻ em"): its first one, "cơ bản cho bé" — pink E8BED4, blue 4486F4, red D8545A, yellow F5DC71, charcoal 403F4B —
    // with the coral EC9876 of its third (the turquoise of the fifth disappears against the app's own teal). The small parts take their colour from the same palette.
    { id: 'berry', color: '#E8BED4', ink: '#D8545A', name: L('Hồng phấn', 'Soft pink'), price: 80 },
    { id: 'sky', color: '#4486F4', ink: '#F5DC71', name: L('Xanh dương', 'Bright blue'), price: 80 },
    { id: 'red', color: '#D8545A', ink: '#F5DC71', name: L('Đỏ tươi', 'Cheerful red'), price: 120 },
    { id: 'coral', color: '#EC9876', ink: '#403F4B', name: L('Cam san hô', 'Coral orange'), price: 120 },
    { id: 'sun', color: '#F5DC71', ink: '#4486F4', name: L('Vàng tươi', 'Sunny yellow'), price: 160 },
    { id: 'noel', color: '#1F8A4C', ink: '#FFD84D', name: L('Xanh cây thông', 'Christmas tree'), price: 80, event: 'noel' },
  ];
  // Accessories for ISA are all bought with ⭐ in the wardrobe; a stop gives a badge, never an accessory (user, 2026-12-23: "quà
  // là huy hiệu thôi, đừng có phần thưởng là phụ kiện"). The child chooses what ISA wears — one per
  // slot. What ISA wears shows on every picture of ISA in the app, the home screen too. The pictures are drawn by
  // V.isaDraw (js/visuals.js), which places each one on ISA from every side.
  const ACC = [
    { id: 'star', slot: 'top', icon: '⭐', name: L('Ăng-ten sao', 'Star antenna'), price: 80 },
    // prescription glasses with clear lenses (user, 2026-11-29: "bỏ kính đen thay bằng kính cận")
    { id: 'glasses', slot: 'face', icon: '👓', name: L('Kính cận', 'Glasses'), price: 80 },
    { id: 'scarf', slot: 'neck', icon: '🧣', name: L('Khăn quàng đỏ', 'Red scarf'), price: 100 },
    // the wings became armour (user, 2026-11-29: "cánh gắn chưa phù hợp chuyển thành áo giáp bảo vệ"): shoulder pads,
    // side plates, a belt and a shield badge, leaving the ISA plate in view
    { id: 'armor', slot: 'armor', icon: '🛡️', name: L('Áo giáp bảo vệ', 'Guard armour'), price: 240 },
    { id: 'crown', slot: 'top', icon: '👑', name: L('Vương miện', 'Crown'), price: 200 },
    { id: 'bow', slot: 'neck', icon: '🎀', name: L('Nơ chấm bi', 'Spotted bow tie'), price: 80 },
    { id: 'propeller', slot: 'top', icon: '🧢', name: L('Mũ chong chóng', 'Propeller cap'), price: 140 },
    { id: 'medal', slot: 'chest', icon: '🥇', name: L('Huy chương', 'Medal'), price: 120 },
    { id: 'cape', slot: 'back', icon: '🦸', name: L('Áo choàng siêu nhân', 'Hero cape'), price: 260, back: true },
    // a knitted beanie with a bobble (user, 2026-11-29: "bỏ mũ lưỡi trai chuyển sang nón len")
    { id: 'beanie', slot: 'top', icon: '🧶', name: L('Nón len', 'Bobble hat'), price: 120 },
    { id: 'badge', slot: 'chest', icon: '🏅', name: L('Huy hiệu', 'Badge'), price: 160 },
    // ISA walks now, so the rocket wheels became rocket boots (flames at the heels)
    { id: 'fire', slot: 'wheels', icon: '🔥', name: L('Giày tên lửa', 'Rocket boots'), price: 240 },
    { id: 'jet', slot: 'back', icon: '🚀', name: L('Ba lô tên lửa', 'Jetpack'), price: 300, back: true },
    // Christmas (user, 2026-12-23: "thêm các trang phục phù hợp để dành sự kiện noel"): sold only during the event, kept for good
    { id: 'noelhat', slot: 'top', icon: '🎅', name: L('Mũ ông già Noel', 'Santa hat'), price: 80, event: 'noel' },
    { id: 'antlers', slot: 'top', icon: '🦌', name: L('Sừng tuần lộc', 'Reindeer antlers'), price: 100, event: 'noel' },
    { id: 'noelnose', slot: 'face', icon: '🔴', name: L('Mũi đỏ tuần lộc', 'Red reindeer nose'), price: 40, event: 'noel' },
    { id: 'noelscarf', slot: 'neck', icon: '🧣', name: L('Khăn len Noel', 'Christmas scarf'), price: 60, event: 'noel' },
    { id: 'noelcoat', slot: 'armor', icon: '🧥', name: L('Áo ông già Noel', 'Santa coat'), price: 120, event: 'noel' },
    { id: 'noelbell', slot: 'chest', icon: '🔔', name: L('Chuông vàng', 'Golden bell'), price: 40, event: 'noel' },
    { id: 'noelsack', slot: 'back', icon: '🎁', name: L('Túi quà', 'Sack of presents'), price: 100, event: 'noel' },
    { id: 'noelboots', slot: 'wheels', icon: '🥾', name: L('Ủng Noel', 'Santa boots'), price: 80, event: 'noel' },
  ];
  // Stars to spend (user, 2026-12-23) come from: the stops of the adventure, 30 % of everything the wardrobe costs
  // shared out by the tangles of each stop; tests, where the mark is the stars; and 10 for reaching the day's goal (js/core.js).
  const SHOP_TOTAL = PAINTS.concat(ACC).reduce((n, x) => n + (x.price || 0), 0);
  function starPay(isl, s) {
    const all = [].concat(...ISLANDS.map(i => i.stations)), sum = all.reduce((n, x) => n + x.hp, 0), at = all.indexOf(isl.stations[s]);
    const upTo = k => Math.round(SHOP_TOTAL * 0.3 * all.slice(0, k).reduce((n, x) => n + x.hp, 0) / sum);
    return upTo(at + 1) - upTo(at);
  }
  // the Christmas corner is open from 1 December to 10 January
  const eventOn = e => { const d = new Date(), m = d.getMonth(), day = d.getDate(); return e === 'noel' && (m === 11 || (m === 0 && day <= 10)); };
  const RETIRED = { leaf: 60, grape: 60 };   // paints no longer sold (v114) and what they cost: the stars come back
  const paidFor = (A, k) => (A.paid && A.paid[k]) || 0;   // what a stop has already paid
  // Run when the app starts (js/core.js). Saves from before v113 (user, 2026-12-23: "hoàn trả lại sao", then "ko lưu các món
  // các bé đã mua, cần reset lại để mấy bé làm lại"): once, the stars spent come back and the adventure starts again — nothing
  // owned, every stop to be fixed anew. The old save is kept in state.advOld. Lessons, tests and the notebook are untouched.
  // Then, always: a stop already fixed is topped up to what it pays today when the wardrobe has grown.
  // → { reset, refund, topup } when something changed, else null
  function settle(S) {
    let A = S && S.adv; if (!A || typeof A !== 'object') return null;
    let refund = 0, topup = 0, reset = false;
    const gone = a => (Array.isArray(a.paints) ? a.paints : []).reduce((n, id) => n + (RETIRED[id] || 0), 0);
    if (!(A.v >= 113)) {
      fixOld(A);
      const cost = (ids, list) => (Array.isArray(ids) ? ids : []).reduce((n, id) => { const x = list.find(y => y.id === id); return n + ((x && x.price) || 0) / 2; }, 0);   // half: what was paid before the prices doubled (v114)
      refund = cost(A.items, ACC) + cost(A.paints, PAINTS) + gone(A);
      reset = refund > 0 || Object.keys(A.cleared || {}).length > 0;
      S.advOld = A; A = S.adv = { v: 113, seenIntro: A.seenIntro };
    }
    if (gone(A)) { refund += gone(A); A.paints = A.paints.filter(id => !RETIRED[id]); if (RETIRED[A.paint]) A.paint = 'orange'; }
    // before v118 the first five stops gave an accessory each: what the child earned stays its own
    if (!(A.v >= 118)) {
      if (!Array.isArray(A.items)) A.items = [];
      ['star', 'glasses', 'scarf', 'armor', 'crown'].slice(0, fixedCount(A)).forEach(id => { if (!A.items.includes(id)) A.items.push(id); });
      A.v = 118;
    }
    if (!A.paid || typeof A.paid !== 'object') A.paid = {};
    ISLANDS.forEach(isl => isl.stations.forEach((_, s) => { const k = keyOf(isl, s); if (!(A.cleared && A.cleared[k])) return; const was = paidFor(A, k), now = Math.max(was, starPay(isl, s)); topup += now - was; A.paid[k] = now; }));
    if (!refund && !topup && !reset) return null;
    S.coins = U.round((S.coins || 0) + refund + topup, 2);
    return { reset, refund, topup };
  }
  const SLOT_NAME = { top: L('đầu', 'head'), face: L('mặt', 'face'), neck: L('cổ', 'neck'), chest: L('ngực', 'chest'), back: L('lưng', 'back'), armor: L('thân', 'body'), wheels: L('chân', 'feet') };
  const accById = id => ACC.find(x => x.id === id);
  const NS = 'http://www.w3.org/2000/svg';
  // what ISA owns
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
    // ISA is drawn again with what it wears (V.isaDraw places each accessory on the new body)
    const svg = el.tagName && el.tagName.toLowerCase() === 'svg' ? el : el.querySelector('svg');
    const rig = svg && svg.querySelector('.isa-rig');
    if (!rig || rig.getAttribute('data-worn')) return el;
    rig.setAttribute('data-worn', ids.join(','));
    rig.innerHTML = V.isaDraw(0, rig.getAttribute('data-mood') || 'happy', ids, { animate: !!rig.querySelector('.viz-bob') });
    svg.style.overflow = 'visible';
    return el;
  }
  const topicOf = (isl, s) => { if (isl.stations[s].tp) return isl.stations[s].tp; const g = (window.CURRICULUM || []).find(x => x.grade === isl.grade); return g && g.topics[isl.stations[s].topic]; };
  const keyOf = (isl, s) => `${isl.key}s${s}`;

  // one paint shown on one picture of ISA (the paint shop's samples), whatever paint ISA wears now
  function paintSample(node, p) {
    const set = (sel, prop, v) => node.querySelectorAll(sel).forEach(n => { n.style[prop] = v; });
    set('[fill="#F4F8FA"], [fill="#FEFFFF"]', 'fill', p.color); set('[stroke="#F4F8FA"]', 'stroke', p.color);
    set('[stroke="#C8D5DF"]', 'stroke', p.id === 'orange' ? '#C8D5DF' : `color-mix(in srgb, ${p.color} 70%, #000)`);
    set('[stroke="#DCE6EC"]', 'stroke', p.id === 'orange' ? '#DCE6EC' : `color-mix(in srgb, ${p.color} 72%, #000)`);
    set('[stroke="#C8D5DE"]', 'stroke', p.id === 'orange' ? '#C8D5DE' : `color-mix(in srgb, ${p.color} 70%, #000)`);
    set('[stroke="#B7C4CC"]', 'stroke', p.id === 'orange' ? '#B7C4CC' : `color-mix(in srgb, ${p.color} 72%, #000)`);
    set('[stroke="#E3ECF1"]', 'stroke', p.id === 'orange' ? '#E3ECF1' : `color-mix(in srgb, ${p.color} 55%, #fff)`);
    set('[fill="#F47A2A"]', 'fill', p.ink); set('[stroke="#F47A2A"]', 'stroke', p.ink);
  }
  // ISA's colour on every screen: the suit takes the chosen paint, the small orange parts its ink
  function applyPaint(S) {
    const A = S && S.adv, p = PAINTS.find(x => A && x.id === A.paint);
    const root = document.documentElement;
    if (p && p.id !== 'orange') { root.style.setProperty('--isa-paint', p.color); root.style.setProperty('--isa-ink', p.ink); root.classList.add('isa-painted'); } else { root.classList.remove('isa-painted'); root.style.removeProperty('--isa-paint'); root.style.removeProperty('--isa-ink'); }
    if (!document.getElementById('adv-paint-css')) { const st = el('style'); st.id = 'adv-paint-css'; st.textContent = '.isa-painted .viz-mascot [fill="#F4F8FA"], .isa-painted .viz-mascot [fill="#FEFFFF"] { fill: var(--isa-paint); } .isa-painted .viz-mascot [stroke="#C8D5DF"] { stroke: color-mix(in srgb, var(--isa-paint) 70%, #000); } .isa-painted .viz-mascot [stroke="#DCE6EC"] { stroke: color-mix(in srgb, var(--isa-paint) 72%, #000); } .isa-painted .viz-mascot [stroke="#F4F8FA"] { stroke: var(--isa-paint); } .isa-painted .viz-mascot [stroke="#C8D5DE"] { stroke: color-mix(in srgb, var(--isa-paint) 70%, #000); } .isa-painted .viz-mascot [stroke="#B7C4CC"] { stroke: color-mix(in srgb, var(--isa-paint) 72%, #000); } .isa-painted .viz-mascot [stroke="#E3ECF1"] { stroke: color-mix(in srgb, var(--isa-paint) 55%, #fff); } .isa-painted .viz-mascot [fill="#F47A2A"] { fill: var(--isa-ink); } .isa-painted .viz-mascot [stroke="#F47A2A"] { stroke: var(--isa-ink); }'; document.head.append(st); }
  }

  /* ---------- pictures (our own drawings) ---------- */
  // Rối Số itself is drawn and moved by js/roi3d.js. Its tapes are the tangles left; each stop has its own yarn.
  const TAPE = '#F7EBD4';
  // the robot friends: one round robot head with ISA's dark visor and teal eyes, and the ears, horns or fins of the animal
  const PAL_ART = {
    meo: { c: '#F6B26B', d: '#C97B35', back: '<path d="M20 38L22 10L45 24ZM80 38L78 10L55 24Z" fill="#F6B26B" stroke="#C97B35" stroke-width="3" stroke-linejoin="round"/><path d="M26 27L27 17L36 23ZM74 27L73 17L64 23Z" fill="#FFC9D6"/>', front: '<path d="M50 22v8M41 24l2 6M59 24l-2 6" stroke="#C97B35" stroke-width="3.5" stroke-linecap="round"/><path d="M6 58l13 1M7 67l12-2M94 58l-13 1M93 67l-12-2" stroke="#C97B35" stroke-width="2.5" stroke-linecap="round"/>' },
    ca: { c: '#FFC74D', d: '#D98E1C', back: '<path d="M50 6Q66 8 70 24H34Q36 10 50 6Z" fill="#FF9A4D" stroke="#D9701C" stroke-width="3" stroke-linejoin="round"/><path d="M18 46Q-2 40 4 60Q-1 76 18 68ZM82 46Q102 40 96 60Q101 76 82 68Z" fill="#FF9A4D" stroke="#D9701C" stroke-width="3" stroke-linejoin="round"/>', front: '<path d="M34 28q5 5 10 0q5 5 10 0q5 5 10 0" fill="none" stroke="#D98E1C" stroke-width="2.5" stroke-linecap="round"/>' },
    trau: { c: '#9AA9BF', d: '#66748C', back: '<path d="M26 30Q4 28 7 8Q16 18 36 20ZM74 30Q96 28 93 8Q84 18 64 20Z" fill="#FFF1D2" stroke="#B89B68" stroke-width="3" stroke-linejoin="round"/><ellipse cx="12" cy="42" rx="10" ry="6" fill="#9AA9BF" stroke="#66748C" stroke-width="3" transform="rotate(14 12 42)"/><ellipse cx="88" cy="42" rx="10" ry="6" fill="#9AA9BF" stroke="#66748C" stroke-width="3" transform="rotate(-14 88 42)"/>', front: '<path d="M42 22q8 9 16 0" fill="none" stroke="#66748C" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="75" rx="15" ry="7.500" fill="#FFCBD3" stroke="#C98A98" stroke-width="2.500"/><circle cx="45" cy="75" r="1.800" fill="#9C5F6D"/><circle cx="55" cy="75" r="1.800" fill="#9C5F6D"/>' },
    tho: { c: '#FFFFFF', d: '#A9B4CE', back: '<path d="M37 26Q20 -4 32 -6Q46 -4 45 24ZM63 26Q80 -4 68 -6Q54 -4 55 24Z" fill="#fff" stroke="#A9B4CE" stroke-width="3" stroke-linejoin="round"/><path d="M38 18Q30 0 34 0Q41 4 41 18ZM62 18Q70 0 66 0Q59 4 59 18Z" fill="#FFB9CB"/>', front: '<path d="M46 77h8v6h-8z" fill="#fff" stroke="#A9B4CE" stroke-width="2"/>' },
    rua: { c: '#93D36B', d: '#5A9A3E', back: '<path d="M4 72Q2 24 50 18Q98 24 96 72Z" fill="#C08A4E" stroke="#8A5A2B" stroke-width="3" stroke-linejoin="round"/><path d="M22 34L30 26M78 34L70 26M8 58h12M92 58H80" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round"/>', front: '<path d="M40 24l4 4M60 24l-4 4M50 22v5" stroke="#5A9A3E" stroke-width="3" stroke-linecap="round"/>' },
  };
  const palSvg = id => { const a = PAL_ART[id]; return `<svg viewBox="0 -8 100 104" aria-hidden="true"><ellipse cx="50" cy="93" rx="27" ry="3.500" fill="#1E3A4C" opacity=".16"/>${a.back}<rect x="30" y="70" width="40" height="22" rx="10" fill="${a.c}" stroke="${a.d}" stroke-width="3"/><circle cx="50" cy="84" r="3.500" fill="#F47A2A"/>`
    + `<rect x="15" y="20" width="70" height="61" rx="28" fill="${a.c}" stroke="${a.d}" stroke-width="3"/><path d="M25 38Q29 27 42 25" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>${a.front}<rect x="23" y="37" width="54" height="31" rx="15" fill="#22384A" stroke="#152634" stroke-width="2"/><path d="M29 45Q32 40 41 40" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".35"/>`
    + '<g class="blink"><ellipse cx="38" cy="50" rx="5" ry="6.500" fill="#5CE4D3"/><ellipse cx="62" cy="50" rx="5" ry="6.500" fill="#5CE4D3"/><circle cx="39.600" cy="47.500" r="1.800" fill="#fff"/><circle cx="63.600" cy="47.500" r="1.800" fill="#fff"/></g><path d="M44 58q6 6 12 0" fill="none" stroke="#5CE4D3" stroke-width="2.800" stroke-linecap="round"/><circle cx="29.500" cy="59" r="2.800" fill="#FF8FA6" opacity=".8"/><circle cx="70.500" cy="59" r="2.800" fill="#FF8FA6" opacity=".8"/></svg>'; };
  const palEl = (id, big) => { const d = el('div', 'adv-pal' + (big ? ' big' : '')); d.innerHTML = palSvg(id); d.setAttribute('aria-hidden', 'true'); return d; };
  // Every stop has its own badge: a golden rosette with two ribbons, its Rối Số happy again on enamel, and the sign of the
  // topic. The whole island gives a big gold one. Not yet earned: a grey "?".
  const scallop = (cx, cy, r, n, k) => { let d = ''; for (let i = 0; i <= n; i++) { const a = i * 2 * Math.PI / n - Math.PI / 2, m = a - Math.PI / n; d += i ? `Q${(cx + Math.cos(m) * (r + k)).toFixed(1)} ${(cy + Math.sin(m) * (r + k)).toFixed(1)} ${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}` : `M${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`; } return d + 'Z'; };
  const RIM = scallop(60, 56, 51, 18, 8);
  const badgeBase = (has, rib, extra) => { const G = has ? ['#FFE58F', '#FFC23C', '#CF8A10'] : ['#EFF3F5', '#DCE5E8', '#BFCBD0'], rb = has ? rib : '#DCE5E8', rd = has ? `color-mix(in srgb, ${rib} 62%, #4A2B55)` : '#BFCBD0';
    return `<path d="M34 88L20 134L36 128L46 140L60 98ZM86 88L100 134L84 128L74 140L60 98Z" style="fill:${rb};stroke:${rd}" stroke-width="3" stroke-linejoin="round"/><path d="M41 94L33 126M79 94L87 126" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="${RIM}" fill="#5B3A10" opacity=".2" transform="translate(0 3.5)"/><path d="${RIM}" fill="${G[1]}" stroke="${G[2]}" stroke-width="2.5"/><circle cx="60" cy="56" r="47" fill="${G[0]}"/><circle cx="60" cy="56" r="43" fill="${has ? '#fff' : '#E6EDEF'}" stroke="${G[2]}" stroke-width="2"/>${extra}`
      + (has ? '<path d="M19 40Q27 19 48 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>' : '<text x="60" y="59" font-size="46" font-weight="900" text-anchor="middle" dominant-baseline="central" fill="#B9C7CC" font-family="Nunito, sans-serif">?</text>'); };
  function badgeEl(isl, k, has) {
    const st = isl.stations[k], d = el('div', 'adv-stk' + (has ? '' : ' off')), rib = k ? st.color : '#F89378';
    d.innerHTML = `<svg viewBox="-2 -4 124 148" aria-hidden="true">${badgeBase(has, rib, has ? `<circle cx="60" cy="56" r="42" fill="${rib}" opacity=".32"/><svg x="18" y="10" width="84" height="88" viewBox="-12 -24 184 194">${Roi.draw(-0.12, { yarn: st.color, calm: true, t: 0.4 })}</svg><circle cx="96" cy="92" r="18" fill="#fff" stroke="#CF8A10" stroke-width="2.5"/><svg x="84" y="80" width="24" height="24" viewBox="0 0 64 64">${Isles.icon(st.icon)}</svg>` : '')}</svg>`;
    return d;
  }
  function islandBadgeEl(isl, has) {
    const d = el('div', 'adv-stk adv-big' + (has ? '' : ' off')), t = themeOf(isl);
    d.innerHTML = `<svg viewBox="-2 -4 124 148" aria-hidden="true">${badgeBase(has, '#F47A2A', has ? `<circle cx="60" cy="56" r="42" fill="${t.sea[1]}"/><svg x="19" y="27" width="82" height="52" viewBox="${Isles.BOX}">${Isles.mini(isl.key)}</svg>` : '')}<path d="M40 5L36 -3L48 0L60 -4L72 0L84 -3L80 5Z" fill="${has ? '#FFC23C' : '#DCE5E8'}" stroke="${has ? '#CF8A10' : '#BFCBD0'}" stroke-width="2" stroke-linejoin="round"/><rect x="31" y="86" width="58" height="19" rx="9.500" fill="${has ? '#F47A2A' : '#CBD7DB'}" stroke="#fff" stroke-width="2.5"/><text x="60" y="96.500" font-size="10.500" font-weight="900" text-anchor="middle" dominant-baseline="central" fill="#fff" font-family="Nunito, sans-serif">${L('LỚP', 'GRADE')} ${isl.grade}</text></svg>`;
    return d;
  }
  // the present Rối Số gives when it is untangled: a box in its own colour (coral for the white-grey one) tied with measuring tape
  const giftSvg = col => { const dk = `color-mix(in srgb, ${col} 62%, #5B2F55)`, lt = `color-mix(in srgb, ${col} 78%, #fff)`; return `<svg viewBox="0 0 200 190" aria-hidden="true"><ellipse cx="100" cy="178" rx="72" ry="8" fill="#3A2A5A" opacity=".2"/><path d="M34 84H166V166Q166 176 156 176H44Q34 176 34 166Z" style="fill:${col};stroke:${dk}" stroke-width="4" stroke-linejoin="round"/><path d="M136 86h28v80q0 8-8 8h-20z" style="fill:${dk}" opacity=".22"/><g fill="#fff" opacity=".75" font-family="Nunito, sans-serif" font-weight="900" font-size="24"><text x="48" y="124">1</text><text x="62" y="160">3</text><text x="128" y="128">2</text><text x="140" y="162">?</text></g><path d="M86 84h28v92H86z" fill="#F7EBD4" stroke="#9B7350" stroke-width="3"/><path d="M87 98h11M87 108h7M87 118h11M87 128h7M87 138h11M87 148h7M87 158h11M87 168h7" stroke="#7A5538" stroke-width="2"/>`
    + `<g class="lid"><path d="M24 58H176Q182 58 182 64V82Q182 88 176 88H24Q18 88 18 82V64Q18 58 24 58Z" style="fill:${lt};stroke:${dk}" stroke-width="4"/><path d="M86 58h28v30H86z" fill="#F7EBD4" stroke="#9B7350" stroke-width="3"/><path d="M100 56C70 60 44 44 54 26C64 10 94 28 100 56ZM100 56C130 60 156 44 146 26C136 10 106 28 100 56Z" fill="#F7EBD4" stroke="#9B7350" stroke-width="4" stroke-linejoin="round"/><path d="M94 48Q78 32 66 34M106 48Q122 32 134 34" fill="none" stroke="#9B7350" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="54" r="10" fill="#FFF6E2" stroke="#9B7350" stroke-width="4"/></g></svg>`; };
  const isaEl = (mood, cls) => { const d = el('div', cls || 'isa'); d.append(api.mascot(mood)); return d; };

  const SHADE = '#1F5A4A';
  const RAINBOW = tr => `<g transform="${tr}" fill="none" stroke-width="13" opacity=".62">${['#F77F9B', '#FFB04D', '#FFE36B', '#8BD66E', '#6CC3F2', '#B299DC'].map((c, i) => `<path d="M${-170 + i * 13} 0A${170 - i * 13} ${170 - i * 13} 0 0 1 ${170 - i * 13} 0" stroke="${c}"/>`).join('')}</g>`;
  // the trees of an island: round, candy-floss on striped sticks, palms or pines (with snow)
  function treeSvg(th, x, y, r, i) {
    const n = th.leaf.length / 3, [a, b, c] = th.leaf.slice((i % n) * 3, (i % n) * 3 + 3), N = v => v.toFixed(1);
    const sh = `<ellipse cx="${N(x + 3)}" cy="${N(y + r * 0.95)}" rx="${N(r * 0.9)}" ry="${N(r * 0.3)}" fill="${SHADE}" opacity=".25"/>`;
    if (th.tree === 'pine') { const tier = (dy, w, h) => `<path d="M${N(x)} ${N(y + dy - h)}L${N(x + w)} ${N(y + dy)}Q${N(x)} ${N(y + dy + r * 0.22)} ${N(x - w)} ${N(y + dy)}Z" fill="${a}" stroke="${b}" stroke-width="1.2" stroke-linejoin="round"/>` + (th.snow ? `<path d="M${N(x)} ${N(y + dy - h)}L${N(x + w * 0.52)} ${N(y + dy - h * 0.48)}Q${N(x + w * 0.2)} ${N(y + dy - h * 0.28)} ${N(x)} ${N(y + dy - h * 0.46)}Q${N(x - w * 0.25)} ${N(y + dy - h * 0.26)} ${N(x - w * 0.52)} ${N(y + dy - h * 0.48)}Z" fill="#fff"/>` : `<path d="M${N(x - w * 0.12)} ${N(y + dy - h * 0.7)}L${N(x - w * 0.55)} ${N(y + dy - h * 0.18)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`);
      return `<g>${sh}<rect x="${N(x - 2.5)}" y="${N(y + r * 0.5)}" width="5" height="${N(r * 0.45)}" fill="${th.trunk}"/>${tier(r * 0.62, r * 0.95, r * 1.0)}${tier(r * 0.12, r * 0.76, r * 0.95)}${tier(-r * 0.4, r * 0.55, r * 0.85)}</g>`; }
    if (th.tree === 'palm') { const ty = y - r * 0.8, fr = [[-1.25, 0.3], [-0.95, -0.45], [0, -0.8], [0.95, -0.45], [1.25, 0.3]].map(([dx, dy], k) => `<path d="M${N(x)} ${N(ty)}Q${N(x + dx * r * 0.6)} ${N(ty + dy * r - r * 0.45)} ${N(x + dx * r)} ${N(ty + dy * r + r * 0.15)}Q${N(x + dx * r * 0.45)} ${N(ty + dy * r * 0.6 + r * 0.1)} ${N(x)} ${N(ty)}Z" fill="${k % 2 ? c : a}" stroke="${b}" stroke-width="1" stroke-linejoin="round"/>`).join('');
      return `<g>${sh}<path d="M${N(x + 2)} ${N(y + r * 0.95)}Q${N(x - 4)} ${N(y)} ${N(x)} ${N(ty)}" fill="none" stroke="${th.trunk}" stroke-width="4.5" stroke-linecap="round"/>${fr}<circle cx="${N(x - 2)}" cy="${N(ty + 3)}" r="2.4" fill="#8A5A2B"/><circle cx="${N(x + 3)}" cy="${N(ty + 3)}" r="2.4" fill="#A9713C"/></g>`; }
    const stem = th.tree === 'candy' ? `<rect x="${N(x - 2.5)}" y="${N(y)}" width="5" height="${N(r * 0.95)}" rx="2" fill="#fff" stroke="${b}" stroke-width=".8"/><path d="M${N(x - 2.5)} ${N(y + r * 0.8)}l5-3M${N(x - 2.5)} ${N(y + r * 0.95)}l5-3" stroke="${b}" stroke-width="1.6"/>` : `<rect x="${N(x - 2.5)}" y="${N(y)}" width="5" height="${N(r * 0.9)}" rx="2" fill="${th.trunk}"/>`;
    const swirl = th.tree === 'candy' ? `<path d="M${N(x)} ${N(y - r * 0.15)}q${N(r * 0.3)} ${N(-r * 0.3)} ${N(r * 0.45)} ${N(r * 0.1)}q0 ${N(r * 0.5)} ${N(-r * 0.6)} ${N(r * 0.4)}q${N(-r * 0.6)} ${N(-r * 0.3)} ${N(-r * 0.3)} ${N(-r * 0.8)}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>` : '';
    return `<g>${sh}${stem}<circle cx="${N(x)}" cy="${N(y - r * 0.15)}" r="${N(r)}" fill="${a}"/><circle cx="${N(x + r * 0.25)}" cy="${N(y + r * 0.05)}" r="${N(r * 0.7)}" fill="${b}" opacity=".5"/><circle cx="${N(x - r * 0.35)}" cy="${N(y - r * 0.5)}" r="${N(r * 0.38)}" fill="${c}"/>${swirl}</g>`;
  }
  // the place where ISA meets the Tangler: sky with sun and drifting clouds, two rows of hills, a meadow with flowers and
  // (the round patches of ground under the characters are in the stylesheet)
  function sceneSvg(isl) {
    const th = themeOf(isl);
    const cl = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse cx="0" cy="8" rx="36" ry="11"/><circle cx="-13" cy="2" r="13"/><circle cx="7" cy="-4" r="17"/><circle cx="24" cy="4" r="11"/></g>`;
    const tree = (x, y, k) => treeSvg(th, x, y - 4 * k, 17 * k, Math.round(x / 7));
    const fl = [[36, 226, '#FF7FA8'], [70, 288, '#fff'], [292, 276, '#FFD23C'], [330, 236, '#FF7FA8'], [262, 224, '#fff'], [560, 286, '#fff'], [430, 290, '#FFD23C'], [585, 230, '#B79CFF'], [206, 292, '#B79CFF']];
    return `<svg class="scene" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="advSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.sky[0]}"/><stop offset=".55" stop-color="${th.sky[1]}"/><stop offset="1" stop-color="${th.sky[2]}"/></linearGradient><linearGradient id="advMead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.mead[0]}"/><stop offset="1" stop-color="${th.mead[1]}"/></linearGradient><radialGradient id="advSun"><stop offset="0" stop-color="#FFF6C2"/><stop offset=".35" stop-color="#FFE98A"/><stop offset="1" stop-color="#FFE98A" stop-opacity="0"/></radialGradient></defs>
      <rect width="600" height="300" fill="url(#advSky)"/><circle cx="300" cy="66" r="74" fill="url(#advSun)"/>
      <g class="drift" opacity=".95">${cl(120, 78, 0.9)}${cl(420, 50, 0.75)}</g><g class="drift b" opacity=".7">${cl(250, 112, 0.5)}${cl(540, 96, 0.6)}</g>
      <path d="M0 190Q70 120 160 166T330 150T480 160T600 136V300H0z" fill="${th.hill[0]}" opacity=".85"/><path d="M0 206Q110 150 220 194T430 186T600 180V300H0z" fill="${th.hill[1]}"/>${th.bow ? RAINBOW('translate(300 214)') : ''}
      ${tree(24, 190, 0.8)}${tree(322, 186, 0.7)}${tree(350, 190, 0.55)}${tree(584, 182, 0.9)}
      <path d="M0 214Q150 196 300 210T600 204V300H0z" fill="url(#advMead)"/>
      ${fl.map(([x, y, c]) => `<g><path d="M${x} ${y}v8" stroke="#3F8F3A" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4.4" fill="${c}"/><circle cx="${x}" cy="${y}" r="1.8" fill="#FFB020"/></g>`).join('')}</svg>`;
  }

  /* ---------- 1. the island map ---------- */
  // In each grade an island opens only when every stop of the one before it is fixed (user, 2026-12-23 and 24).
  // → the first island still to be finished before this one, or null when it is open
  const before = (A, isl) => { const all = ofGrade(isl.grade); return all.slice(0, all.indexOf(isl)).find(f => !f.stations.every((_, k) => A.cleared[keyOf(f, k)])) || null; };
  function showMap(iIdx) {
    css(); clearTimers(); api.stopSpeech();
    iIdx = ISLANDS[iIdx] ? iIdx : 2;
    const A = adv(), h = api.h, shut = before(A, ISLANDS[iIdx]); if (shut) iIdx = ISLANDS.indexOf(shut);
    const isl = ISLANDS[iIdx];
    if (A.isl !== iIdx || A.run) { A.isl = iIdx; A.run = null; api.save(); }
    const cleared = s => !!A.cleared[keyOf(isl, s)];
    const nextS = isl.stations.findIndex((_, s) => !cleared(s));
    const map = el('div', 'adv-map');
    map.innerHTML = Isles.draw(isl.key); map.style.setProperty('--badge', Isles.SPEC[isl.key].pal.badge);
    map.append(h('div', { class: 'adv-title' }, isl.name, h('small', null, isl.sub)));
    isl.stations.forEach((st, s) => {
      const tp = topicOf(isl, s);
      const lock = s > 0 && !cleared(s - 1);
      const b = h('button', { class: 'adv-node' + (lock ? ' lock' : cleared(s) ? ' done' : s === nextS ? ' next' : ''), 'aria-label': `${L('Trạm', 'Stop')} ${s + 1}: ${tp ? tp.title : ''}` },
        h('span', { class: 'ic', html: Isles.icon(st.icon) }), h('span', { class: 'no' }, String(s + 1)), lock || cleared(s) ? h('span', { class: 'mk', html: Isles.icon(lock ? 'lock' : 'check') }) : null);
      b.style.left = st.at[0] + '%'; b.style.top = st.at[1] + '%';
      b.onclick = () => { api.sfx.tap(); if (lock) { api.toast(L('Bé giúp ISA qua trạm trước đã nhé!', 'Help ISA through the stop before first!')); return; } showIntro(iIdx, s); };
      map.append(b);
    });
    // the Tangler waits at the next stop, ISA stands beside it
    if (nextS >= 0) { const st = isl.stations[nextS], r = el('div', 'adv-roiwait'); r.append(Roi.make({ yarn: st.color, still: true })); r.style.left = (st.at[0] + 0.5) + '%'; r.style.top = (st.at[1] - 6.5) + '%'; map.append(r); }
    const at = isl.stations[nextS < 0 ? isl.stations.length - 1 : nextS].at;
    const rover = el('div', 'adv-rover isa-walk'); rover.append(api.mascot(nextS < 0 ? 'cheer' : 'happy'));
    // left of the stop, but right of the first one, which has the sea on its left
    const first = nextS === 0; rover.style.left = (at[0] + (first ? 10 : -10.5)) + '%'; rover.style.top = (at[1] + (first ? 6 : 4)) + '%';
    map.append(rover);
    // Lớp 1 to 5, and the five islands of the chosen one
    const tally = x => x.stations.filter((_, m) => A.cleared[keyOf(x, m)]).length;
    const grades = el('div', 'adv-grades'), isles = el('div', 'adv-isles');
    [1, 2, 3, 4, 5].forEach(g => {
      const two = ofGrade(g), on = g === isl.grade;
      grades.append(h('button', { class: 'adv-grade' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: () => { api.sfx.tap(); if (!on) showMap(ISLANDS.indexOf(two.find(x => tally(x) < x.stations.length) || two[two.length - 1])); } }, L(`Lớp ${g}`, `Grade ${g}`)));
      if (on) two.forEach(x => {
        const here = x === isl, n = tally(x), wait = before(A, x), pic = el('span', 'pic'); pic.innerHTML = `<svg viewBox="${Isles.BOX}" aria-hidden="true">${Isles.mini(x.key)}</svg>`; if (wait) pic.append(h('span', { class: 'lk', html: Isles.icon('lock') }));
        isles.append(h('button', { class: 'adv-isle' + (here ? ' on' : wait ? ' shut' : ''), 'aria-pressed': here ? 'true' : 'false', onclick: () => { api.sfx.tap(); if (wait) { api.toast(L(`Bé gỡ rối xong ${wait.name} rồi đảo này mới mở nhé!`, `Finish ${wait.name} first, then this island opens!`)); return; } if (!here) showMap(ISLANDS.indexOf(x)); } }, pic, h('span', { class: 'tx' }, x.rv ? h('i', null, L(`Ôn tập ${'★'.repeat(x.rv)}`, `Review ${'★'.repeat(x.rv)}`)) : null, h('b', null, x.name), h('small', null, wait ? L('Chưa mở', 'Locked') : n === x.stations.length ? L('🏆 Xong cả đảo', '🏆 All done') : `${n}/${x.stations.length} ${L('trạm', 'stops')}`))));
      });
    });
    // friends and the wardrobe
    const pals = el('div', 'adv-pals');
    Object.keys(PALS).forEach(id => {
      const p = PALS[id], has = A.pals.includes(id);
      pals.append(h('div', { class: 'adv-palcard' + (has ? '' : ' off') }, palEl(id), h('div', null, h('b', null, has ? p.name : '???'), has ? `${p.power}: ${p.about}` : L(`Gỡ rối đủ ${p.at} trạm để gặp bạn này`, `Fix ${p.at} stops to meet this friend`))));
    });
    const own = ownedAcc(A);
    const shop = h('div', { class: 'card adv-box' }, h('h3', null, L('🎒 Tủ đồ của ISA', '🎒 ISA\'s wardrobe')),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } }, isaEl('happy', 'mini-mascot'), h('div', { style: { flex: '1', fontWeight: '700', color: 'var(--ink-2)' } },
        h('b', { style: { display: 'block', color: 'var(--ink)', fontSize: '17px' } }, `${L('Phụ kiện', 'Accessories')} ${own.length}/${ACC.filter(x => !x.event || eventOn(x.event) || own.includes(x.id)).length} ` + own.map(id => accById(id).icon).join('')),
        L('Dùng ⭐ để mua phụ kiện và sơn màu cho ISA, rồi chọn món ISA đeo.', 'Spend ⭐ on accessories and paint, then choose what ISA wears.'))),
      h('button', { class: 'btn teal', onclick: () => { api.sfx.tap(); showShop(iIdx); } }, L('Vào tủ đồ ▶', 'Open the wardrobe ▶')));
    shop.querySelector('.mini-mascot').style.width = '74px';
    const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in');
    // the badge board of this island: one from every stop, and the big gold one when all are fixed
    const got = isl.stations.filter((_, k) => cleared(k)).length, page = el('div', 'adv-stks');
    isl.stations.forEach((_, k) => page.append(badgeEl(isl, k, cleared(k)))); page.append(islandBadgeEl(isl, got === isl.stations.length));
    inn.append(grades, h('div', { class: 'adv-mapbox' }, isles, map), h('div', { class: 'card adv-box adv-album' }, h('h3', null, `${L('🏅 Huy hiệu', '🏅 Badges')} ${isl.name} · ${got}/${isl.stations.length}`), page), h('div', { class: 'adv-row' }, h('div', { class: 'card adv-box' }, h('h3', null, L('🤖 Bạn đồng hành', '🤖 Robot friends')), pals), shop));
    wrap.append(inn);
    if (A.met && PALS[A.met]) { const p = PALS[A.met]; A.met = null; api.save(); later(() => api.toast(L(`${p.icon} ${p.name} đến chơi cùng ISA! ${p.power}: ${p.about}`, `${p.icon} ${p.name} joins ISA! ${p.power}: ${p.about}`)), 600); }
    api.screen(api.topbar(L('ISA phiêu lưu', 'ISA\'s adventure'), L('Giúp ISA gỡ rối các con số trên đảo', 'Help ISA untangle the numbers on the island'), api.homeBtn(clearTimers), [api.coinPill()]), wrap);
    const onNow = isles.querySelector('.on'); if (onNow) isles.scrollLeft = onNow.offsetLeft - (isles.clientWidth - onNow.offsetWidth) / 2;
    if (nextS === 0 && !A.seenIntro) { A.seenIntro = 1; api.save(); later(() => api.speak(L('Ôi, Rối Số đã làm rối các con số trên đảo! Bé giúp ISA gỡ rối từng trạm nhé!', 'Oh no, the Tanglers have tangled the numbers on the island! Help ISA fix each stop!')), 400); }
  }

  /* ---------- 2. a station: the intro, then the challenge ---------- */
  function showIntro(iIdx, s) {
    css(); clearTimers();
    const isl = ISLANDS[iIdx], st = isl.stations[s], tp = topicOf(isl, s), h = api.h;
    const roi = el('div', 'roi'); roi.append(Roi.make({ yarn: st.color, hp: st.hp, auto: true, rest: -0.2 }));
    const line = isl.rv ? L(`Hi hi! Tớ là Rối Số. Ở đây tớ làm rối các bài khó hơn đấy: ${tp.about}. Bé gỡ được không nào?`, `Hee hee! I'm a Tangler. I tangled harder ones here: ${tp.about}. Can you fix them?`) : L(`Hi hi! Tớ là Rối Số. Tớ đã làm rối ${st.hp} chỗ ở trạm "${tp ? tp.title : ''}". Bé gỡ được không nào?`, `Hee hee! I'm a Tangler. I tangled ${st.hp} things at "${tp ? tp.title : ''}". Can you fix them?`);
    const card = h('div', { class: 'card adv-end' }, h('div', { class: 'l' }, roi), h('div', { class: 'r' }, h('h2', { class: 'withicon' }, `${L('Trạm', 'Stop')} ${s + 1}`, h('span', { html: Isles.icon(st.icon) })), h('p', null, line),
      !adv().cleared[keyOf(isl, s)] ? h('p', { style: { color: '#B7791F' } }, L(`Phần thưởng: +${starPay(isl, s)} ⭐`, `Reward: +${starPay(isl, s)} ⭐`)) : null,
      h('p', { class: 'soft' }, L('Trả lời sai mất 1 ⭐. Sai 3 lần thì làm lại vòng từ đầu.', 'A wrong answer costs 1 ⭐. Three misses and the stop starts again.')),
      !adv().cleared[keyOf(isl, s)] ? h('p', { style: { color: '#B7791F' } }, L('🎁 Gỡ xong, Rối Số tặng bé huy hiệu!', '🎁 Fix it and the Tangler gives you a badge!')) : null,
      h('div', { class: 'adv-row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn ghost', onclick: () => { api.sfx.tap(); showMap(iIdx); } }, L('◀ Bản đồ', '◀ Map')),
        h('button', { class: 'btn', onclick: () => { api.sfx.tap(); battle(iIdx, s); } }, L('Gỡ rối thôi! ⚡', 'Let\'s fix it! ⚡')))));
    const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in'); inn.append(card); wrap.append(inn);
    api.screen(api.topbar(isl.name, tp ? tp.title : '', api.backBtn(() => showMap(iIdx)), [api.coinPill()]), wrap);
    api.speak(line);
  }

  const OK_KINDS = ['number', 'fraction', 'choice', 'text'], typed = k => k === 'number' || k === 'fraction';
  const okQ = q => {
    // "2/1" is the whole number 2, unless the question is about the form n/1 (as in js/core.js)
    if (q && q.answer && q.answer.kind === 'fraction' && q.answer.den === 1 && !/mẫu số (là )?1(?!\d)|đảo ngược|denominator (of |is )?1(?!\d)|reciprocal|upside down/i.test(q.prompt)) q.answer = { kind: 'number', value: q.answer.num, unit: q.answer.unit };
    return q && q.prompt && q.answer && OK_KINDS.includes(q.answer.kind) && (typed(q.answer.kind) || (q.answer.options && q.answer.options.length));
  };
  // `hard` (review islands): { from, bank, pool } — see REVIEW
  function makeQ(lessons, level, seed, hard) {
    if (hard && hard.pool.length && (seed >>> 7) % 100 < hard.bank) {
      for (let t = 0; t < 6; t++) { try { const q = hard.pool[((seed >>> 3) + t * 13) % hard.pool.length].gen(U.makeRng((seed * 17 + t * 7919) >>> 0)); if (okQ(q)) return q; } catch (e) { /* try another */ } }
    }
    for (let t = 0; t < 24; t++) {
      const l = lessons[(seed + t * 7) % lessons.length];
      try {
        // some levels of a lesson ask to touch the picture, which the challenge cannot show: then the levels beside it
        const by = (t >> 1) % 9, lv = Math.max(0, Math.min(9, level + (by % 2 ? -1 : 1) * Math.ceil(by / 2)));
        const q = l.gen(U.makeRng((seed * 31 + t * 104729) >>> 0), lv);
        if (okQ(q)) return q;
      } catch (e) { /* try another */ }
    }
    return null;
  }

  // A wrong answer costs one point (one ⭐ of the child's, never below 0), and the third one in a stop starts the stop again
  // from the beginning (user, 2026-12-23). ISA's battery shows the chances left.
  const CHANCES = 3;
  // The challenge under way is kept in the save (A.run): if the iPad closes or reloads the page, the app opens at the same
  // stop with the same tangles and chances left (user, 2026-12-25: "phải thao tác lại").
  const RUN_MS = 20 * 60000;
  function resume(a) {
    api = a; const A = adv(), r = A.run; A.run = null;
    const i = r ? ISLANDS.findIndex(x => x.key === r.k) : -1, isl = ISLANDS[i], ok = isl && isl.stations[r.s] && r.hp > 0 && r.hp <= isl.stations[r.s].hp && r.bat > 0 && Date.now() - r.at < RUN_MS && (r.n || 0) < 3;
    if (!ok) { if (r) api.save(); return false; }
    try { battle(i, r.s, r); return true; } catch (e) { console.error('resume', e); clearTimers(); A.run = null; api.save(); return false; }
  }
  function battle(iIdx, s, run) {
    css(); clearTimers(); api.stopSpeech();
    const isl = ISLANDS[iIdx], st = isl.stations[s], tp = topicOf(isl, s), h = api.h, A = adv();
    const lessons = (tp && tp.lessons) || [];
    let hp = run ? run.hp : st.hp, bat = run ? Math.min(CHANCES, run.bat) : CHANCES, level = run ? run.lv : isl.rv ? REVIEW[isl.rv].from : isl.grade === 1 ? 1 : 2, tries0 = run ? (run.n || 0) + 1 : 0, seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, busy = false;
    const ids = new Set(lessons.map(l => l.id)), hard = isl.rv ? { bank: REVIEW[isl.rv].bank, pool: ((window.NC && NC.items) || []).filter(e => e.grade === isl.grade && ids.has(e.lesson)) } : null;
    const used = {}; let shield = false, dbl = false;
    const keep = () => { A.run = { k: isl.key, s, hp, bat, lv: level, n: tries0, at: Date.now() }; api.save(); };
    // arena
    const arena = el('div', 'adv-arena');
    arena.innerHTML = sceneSvg(isl); arena.style.setProperty('--patch-a', `color-mix(in srgb, ${themeOf(isl).mead[0]} 60%, #fff)`); arena.style.setProperty('--patch-b', themeOf(isl).mead[0]);
    // ISA is an actor here (js/isa3d.js): it stands half turned towards the Tangler and plays its gestures
    const isa = el('div', 'isa'), actor = window.Isa3D ? Isa3D.make({ mood: 'happy', S: api.state(), act: true, face: 0.42 }) : null;
    isa.append(actor || api.mascot('happy'));
    const play = name => { if (actor) actor.isa.play(name); };
    const roi = el('div', 'roi'), tangler = Roi.make({ yarn: st.color, hp, enter: true }); roi.append(tangler);
    const hpBar = el('div', 'adv-hp'); for (let k = 0; k < st.hp; k++) hpBar.append(el('i', null, '🌀'));
    const batBar = el('div', 'adv-bat'); for (let k = 0; k < CHANCES; k++) batBar.append(el('i'));
    const mates = el('div', 'mates'); A.pals.forEach(id => mates.append(palEl(id)));
    arena.append(isa, mates, roi, hpBar, batBar);
    const fx = window.BattleFx ? BattleFx.make(arena) : null;
    const say = (text, ms) => { arena.querySelectorAll('.adv-say').forEach(e => e.remove()); const b = el('div', 'adv-say', text); arena.append(b); later(() => b.remove(), ms || 2200); };
    const drawBars = () => { [...hpBar.children].forEach((e, k) => { const g = k >= hp; if (g && !e.classList.contains('gone')) e.classList.add('pop'); e.classList.toggle('gone', g); }); [...batBar.children].forEach((e, k) => { const g = k >= bat; if (g && !e.classList.contains('empty')) e.classList.add('pop'); e.classList.toggle('empty', g); }); tangler.roi.hp(hp); };
    // A right answer blows soap bubbles at the Tangler (user, 2026-12-23: "bắn ra bong bóng để thân thiện hơn với trẻ nhỏ"):
    // one grows at ISA's hand and flies off with the answer inside, or a stream, a sign or a shower of numbers comes
    // (js/battlefx.js). A bubble closes round the Tangler, lifts it and pops, and one loop of yarn floats away.
    // A run of right answers gets a combo badge; the last tangle (or Trâu Tí's double bubble) gets the bubble storm.
    let combo = 0, moves = 0;
    const flag = (node, cls, ms) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); later(() => node.classList.remove(cls), ms); };
    const spots = () => {
      const ar = arena.getBoundingClientRect(), a = isa.getBoundingClientRect(), r = roi.getBoundingClientRect();
      return { hand: { x: a.left - ar.left + a.width * 0.9, y: a.top - ar.top + a.height * 0.5 }, isa: { x: a.left - ar.left + a.width * 0.5, y: a.top - ar.top + a.height * 0.52 },
        roi: { x: r.left - ar.left + r.width * 0.5, y: r.top - ar.top + r.height * 0.52 }, r: Math.max(r.width, r.height) * 0.6, top: { x: r.left - ar.left + r.width * 0.5, y: r.top - ar.top + r.height * 0.1 } };
    };
    const labelOf = () => { const A2 = q.answer, t = A2.kind === 'number' ? String(A2.value).replace('.', ',') : A2.kind === 'fraction' ? `${A2.num}/${A2.den}` : String(A2.options[A2.correct]); return t.length <= 7 ? t : '★'; };
    // → ms from the answer to the moment it lands
    const strike = (left, dbl2, landed) => {
      const last = left <= 0, kind = last || dbl2 ? 'storm' : ['big', 'stream', 'spin', 'big', 'shower'][moves++ % 5];
      const p = spots(), label = labelOf(), CH = last ? 620 : 400;
      play('charge'); later(() => tangler.roi.act('scared'), 160); if (last) later(() => play('charge'), 260);
      if (fx) fx.charge(p.hand, kind === 'big' || kind === 'storm' ? label : '', CH);
      api.sfx.charge && api.sfx.charge();
      later(() => {
        play('throw');
        const ms = fx ? fx.attack(kind, p.hand, p.roi, label) : 100;
        api.sfx.blow && api.sfx.blow(kind === 'storm' ? 10 : kind === 'big' ? 3 : 6);
        later(() => {
          if (fx) { fx.impact(p.roi, last || kind === 'storm', p.r); fx.float(dbl2 ? '−2 🌀' : '−1 🌀', p.top, '#FFE14D'); fx.loose(p.roi, TAPE); if (dbl2) fx.loose(p.roi, TAPE, 90); }
          later(() => api.sfx.pop && api.sfx.pop(), 690);
          roi.classList.add('dizzy'); later(() => { if (!last) roi.classList.remove('dizzy'); }, 950);
          flag(roi, 'hit', 720);
          landed();
          if (combo >= 2) { arena.querySelectorAll('.adv-combo').forEach(e => e.remove()); const b = el('div', 'adv-combo', L(`Liên hoàn x${combo}!`, `Combo x${combo}!`) + (combo >= 5 ? ' 🌈' : combo >= 3 ? ' ✨' : '')); arena.append(b); later(() => b.remove(), 1250); api.sfx.combo && api.sfx.combo(combo); }
          if (last) later(() => { roi.classList.remove('hit'); roi.classList.remove('dizzy'); roi.classList.add('fin'); if (fx) fx.finale(p.roi, TAPE); play('joy'); api.sfx.win(); }, 720);
          if (last) later(() => { tangler.roi.calm(); roi.classList.remove('fin', 'dizzy'); roi.classList.add('calm'); }, 1780);
        }, ms);
      }, CH);
    };
    // question board and answer pad
    const board = el('div', 'adv-board'), pad = el('div', 'card adv-pad');
    const powers = el('div', 'adv-powers');
    let q = null, tries = 0, input = '', onUsePower = {};
    const asked = new Set(), keyQ = x => x.prompt + JSON.stringify(x.visual || '') + JSON.stringify(x.answer.options || x.answer.value || [x.answer.num, x.answer.den]);
    // "Bàn phím" or "Viết tay" for an answer that is typed; the choice is the one of the lessons (settings.numMode)
    let ink = null;   // the writing pad in use
    function handOr(keys, comma, got) {
      if (!window.Hand) return;
      const set = api.state().settings; let hand = null;   // the writing pad is made only when it is chosen
      const btns = [['keys', L('⌨️ Bàn phím', '⌨️ Keypad')], ['hand', L('✏️ Viết tay', '✏️ Write')]].map(([m, t]) => h('button', { class: 'cm-btn', onclick: () => { if (busy) return; api.sfx.tap(); if (set.numMode !== m) { set.numMode = m; api.save(); if (onUsePower.clear) onUsePower.clear(); } show(); } }, t));
      const show = () => { const on = set.numMode === 'hand'; if (on && !hand) { hand = Hand.pad({ comma, onNumber: got }); keys.after(hand); } ink = on ? hand : null; keys.style.display = on ? 'none' : ''; if (hand) hand.style.display = on ? '' : 'none'; pad.classList.toggle('hand-on', on); btns[0].classList.toggle('on', !on); btns[1].classList.toggle('on', on); };
      pad.insertBefore(h('div', { class: 'col-mode' }, ...btns), keys);
      show();
    }
    function nextQ() {
      busy = false; tries = 0; input = ''; ink = null; pad.classList.remove('hand-on'); keep();
      // not a question already asked in this challenge, if there is another
      for (let k = 0; k < 8; k++) { q = curQ = makeQ(lessons, level, (seed = (seed * 1103515245 + 12345) >>> 0), hard); if (!q || !asked.has(keyQ(q))) break; }
      if (q) asked.add(keyQ(q));
      board.innerHTML = ''; pad.innerHTML = '';
      if (!q) { board.append(el('div', 'adv-q', L('Trạm này đang được sửa…', 'This stop is being fixed…'))); return; }
      tangler.roi.look(-1, 3.5, 1600);   // it reads the new question too
      const sayBtn = h('button', { class: 'say-btn', 'aria-label': L('Đọc đề', 'Read aloud'), html: api.SPEAKER_SVG });
      sayBtn.onclick = () => api.speak(q.speak || q.prompt, sayBtn);
      board.append(h('div', { class: 'adv-q' }, h('div', { class: 't' }, q.prompt), sayBtn));
      if (q.visual) { try { const v = api.viz(q.visual, { size: 'md', theme: 'board' }); if (v) board.append(v); } catch (e) { /* no picture */ } }
      const A2 = q.answer;
      if (A2.kind === 'number') {
        const disp = el('div', 'adv-disp');
        const draw = () => {
          disp.innerHTML = '';
          disp.append(input ? document.createTextNode(api.prettyInput(input)) : el('span', 'ph', '?'));
          if (A2.unit) disp.append(el('span', 'unit', A2.unit));
          fire.disabled = !input;
        };
        const fire = h('button', { class: 'btn', disabled: true, onclick: () => { if (ink) ink.flush(); answer(Math.abs(U.parseNum(input) - A2.value) < 1e-9, disp); } }, L('Thổi bong bóng', 'Blow bubbles'));
        const keys = el('div', 'adv-keys keypad');
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].forEach(c => keys.append(h('button', { class: 'key' + (c === ',' || c === '⌫' ? ' fn' : ''), onclick: () => {
          if (busy) return; api.sfx.tap(); disp.classList.remove('wrong');
          if (c === '⌫') input = input.slice(0, -1); else if (c === ',') { if (!input.includes(',')) input = (input || '0') + ','; } else if (input.replace(',', '').length < 9) input = (input === '0' ? '' : input) + c;
          draw();
        } }, c)));
        draw();
        pad.append(h('div', { class: 'adv-row1' }, disp, fire), keys);
        // whole numbers only up to Lớp 3: no comma key
        if (isl.grade < 4) { const ck = [...keys.children].find(k => k.textContent === ','); if (ck) { ck.disabled = true; ck.style.visibility = 'hidden'; } }
        handOr(keys, isl.grade > 3, t => { if (busy) return; disp.classList.remove('wrong'); input = t.replace(/^0+(?=\d)/, '').slice(0, 10); draw(); });
        onUsePower.clear = () => { input = ''; draw(); if (ink) ink.clear(); };
      } else if (A2.kind === 'fraction') {
        // a fraction: the numerator over the denominator, each a box to tap; the arrow key goes from one to the other
        const fr = { num: '', den: '' }; let part = 'num';
        const disp = el('div', 'adv-disp adv-frac'), box = {};
        const fire = h('button', { class: 'btn', disabled: true, onclick: () => { if (ink) ink.flush(); const a = Number(fr.num), b = Number(fr.den); answer(b > 0 && Math.abs(a / b - A2.num / A2.den) < 1e-9 && (!A2.simplest || U.gcd(a, b) === 1), disp); } }, L('Thổi bong bóng', 'Blow bubbles'));
        const go = h('button', { class: 'key fn adv-go', onclick: () => { if (busy) return; api.sfx.tap(); other(part === 'num' ? 'den' : 'num'); } }), other = k => { if (ink) { ink.flush(); ink.clear(); } part = k; draw(); };
        const draw = () => { ['num', 'den'].forEach(k => { box[k].textContent = fr[k] || '?'; box[k].className = (part === k ? 'act' : '') + (fr[k] ? '' : ' ph'); }); go.textContent = part === 'num' ? '▼' : '▲'; go.setAttribute('aria-label', part === 'num' ? L('Xuống mẫu số', 'Down to the denominator') : L('Lên tử số', 'Up to the numerator')); fire.disabled = !(fr.num && fr.den); };
        ['num', 'den'].forEach(k => { box[k] = h('button', { 'aria-label': k === 'num' ? L('Tử số', 'Numerator') : L('Mẫu số', 'Denominator'), onclick: () => { if (busy) return; api.sfx.tap(); other(k); } }); });
        disp.append(h('span', { class: 'fr' }, box.num, h('i'), box.den)); if (A2.unit) disp.append(el('span', 'unit', A2.unit));
        const keys = el('div', 'adv-keys keypad');
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫'].forEach(c => keys.append(h('button', { class: 'key' + (c === '⌫' ? ' fn' : ''), onclick: () => {
          if (busy) return; api.sfx.tap(); disp.classList.remove('wrong');
          if (c === '⌫') { if (!fr[part] && part === 'den') part = 'num'; fr[part] = fr[part].slice(0, -1); } else if (fr[part].length < 5) fr[part] = (fr[part] === '0' ? '' : fr[part]) + c;
          draw();
        } }, c)));
        keys.append(go); draw();
        pad.append(h('div', { class: 'adv-row1' }, disp, fire), keys);
        if (A2.simplest) pad.insertBefore(el('div', 'adv-ones', L('✍️ Viết phân số tối giản', '✍️ Write the simplest form')), pad.firstChild);
        handOr(keys, false, t => { if (busy) return; disp.classList.remove('wrong'); fr[part] = t.replace(/\D/g, '').slice(0, 5); draw(); });
        onUsePower.clear = () => { fr.num = fr.den = ''; part = 'num'; draw(); if (ink) ink.clear(); };
      } else {
        const opts = el('div', 'adv-opts');
        A2.options.forEach((o, j) => opts.append(h('button', { class: 'adv-opt', onclick: e => { if (busy || e.currentTarget.disabled) return; api.sfx.tap(); if (j === A2.correct) e.currentTarget.classList.add('right'); answer(j === A2.correct, e.currentTarget); } }, String(o))));
        pad.append(opts);
        onUsePower.clear = null;
      }
      pad.append(powers);
      drawPowers();
      // Lớp 1 is only learning to read: each question is read aloud (when the voice is on)
      if (isl.grade === 1) later(() => { if (curQ === q && !busy) api.speak(q.speak || q.prompt, sayBtn); }, 500);
    }
    function drawPowers() {
      powers.innerHTML = '';
      A.pals.forEach(id => {
        const p = PALS[id];
        const b = h('button', { class: 'adv-pow', disabled: !!used[id], onclick: () => { if (used[id] || busy || !q) return; api.sfx.good(); if (id === 'tho' && bat >= CHANCES) { say(L('Pin của ISA đang đầy rồi!', 'ISA\'s battery is full!')); return; } used[id] = 1; usePower(id); drawPowers(); } }, palEl(id), p.power);
        powers.append(b);
      });
    }
    function usePower(id) {
      if (id === 'meo') { board.querySelectorAll('.adv-msg.hint').forEach(e => e.remove()); board.append(el('div', 'adv-msg hint', '🐱 ' + (q.hint || L('Đọc kĩ đề, tìm các số rồi chọn phép tính đúng nhé.', 'Read carefully, find the numbers, then pick the right sum.')))); say(L('Mèo Mướp gợi ý nè!', 'Tabby has a hint!')); }
      if (id === 'ca') { shield = true; say(L('Chép Vàng bật khiên pin!', 'Goldie turned on the shield!')); }
      if (id === 'tho') { bat = Math.min(CHANCES, bat + 1); drawBars(); say(L('Thỏ Bông sạc pin cho ISA!', 'Fluffy recharged ISA!')); }
      if (id === 'rua') { api.stopSpeech(); nextQ(); say(L('Rùa Đá đổi câu khác nè!', 'Pebble brought a new question!')); }
      if (id === 'trau') { dbl = true; say(L('Trâu Tí: câu tới gỡ 2 nút!', 'Little Ox: next one undoes 2!')); }
    }
    function answer(ok, mark) {
      if (busy) return;
      if (ok) {
        busy = true;
        level = Math.min(9, level + 1); combo++; tries0 = 0;
        const n = dbl ? 2 : 1; dbl = false;
        hp = Math.max(0, hp - n);
        const left = hp;
        strike(left, n === 2, () => {
          drawBars(); say(left ? [L('Trúng rồi!', 'Bullseye!'), L('Giỏi quá!', 'Brilliant!'), L('Gỡ thêm một nút!', 'One more undone!')][left % 3] : L('Gỡ xong hết rồi!', 'All fixed!'));
          later(() => (left ? nextQ() : win()), left ? 1050 : 2700);
        });
        return;
      }
      tries++; api.sfx.bad && api.sfx.bad();
      if (mark) { mark.classList.remove('wrong'); void mark.offsetWidth; mark.classList.add('wrong'); if (mark.tagName === 'BUTTON') mark.disabled = true; }
      combo = 0;
      const blocked = shield, p = spots(), ms = fx ? 700 : 100;
      if (fx) later(() => fx.toss({ x: p.roi.x - p.r * 0.7, y: p.roi.y }, p.isa, st.color, blocked), 260);   // when its arm swings forward
      flag(roi, 'taunt', 1500);
      later(() => { play(blocked ? 'look' : 'hurt'); }, ms);
      level = Math.max(isl.rv ? REVIEW[isl.rv].from : 0, level - 1);
      if (shield) { shield = false; say(L('Khiên của Chép Vàng đỡ rồi!', 'Goldie\'s shield saved you!')); }
      else {
        bat--; if (bat > 0) keep(); drawBars();
        const S = api.state(), lost = Math.min(1, S.coins || 0);
        if (lost > 0) { S.coins = U.round(S.coins - lost, 2); api.save(); const pill = document.querySelector('.topbar .pill'); if (pill) pill.replaceWith(api.coinPill()); if (fx) fx.float('−1 ⭐', { x: p.isa.x, y: p.isa.y - 30 }, '#FFE14D'); }
        say(bat > 0 ? L(`Hí hí, trượt rồi! Còn ${bat} lượt.`, `Hee hee, missed! ${bat} left.`) : L('Sai 3 lần rồi!', 'Three misses!'));
      }
      if (bat <= 0) { busy = true; later(lose, 900); return; }
      board.querySelectorAll('.adv-msg').forEach(e => e.remove());
      if (tries === 1) {
        board.append(el('div', 'adv-msg hint', '💡 ' + (q.hint || L('Chưa đúng, bé thử lại nhé!', 'Not quite, try again!'))));
        if (onUsePower.clear) later(onUsePower.clear, 400);
      } else {
        // shown how, then a new question
        busy = true;
        board.append(el('div', 'adv-msg how', '👉 ' + (q.explain || '')));
        if (!typed(q.answer.kind)) { const right = pad.querySelectorAll('.adv-opt')[q.answer.correct]; if (right) right.classList.add('right'); }
        else { const d = pad.querySelector('.adv-disp'); if (d) { d.classList.remove('wrong'); d.innerHTML = ''; d.append(q.answer.kind === 'fraction' ? h('span', { class: 'fr' }, h('b', null, String(q.answer.num)), h('i'), h('b', null, String(q.answer.den))) : document.createTextNode(api.prettyInput(String(q.answer.value).replace('.', ',')))); if (q.answer.unit) d.append(el('span', 'unit', q.answer.unit)); d.style.boxShadow = 'inset 0 0 0 3px #2FB36B'; } }
        pad.append(h('button', { class: 'btn teal', onclick: () => { api.sfx.tap(); nextQ(); } }, L('Hiểu rồi, câu tiếp ▶', 'Got it, next ▶')));
      }
    }
    function win() {
      clearTimers(); A.run = null;
      const first = !A.cleared[keyOf(isl, s)];
      A.cleared[keyOf(isl, s)] = 1;
      const S = api.state();
      // a stop pays its stars once
      if (!A.paid || typeof A.paid !== 'object') A.paid = {};
      const pay = first ? starPay(isl, s) : 0;
      if (first) A.paid[keyOf(isl, s)] = pay;
      S.coins += pay;
      const done = fixedCount(A), gift = Object.keys(PALS).find(id => PALS[id].at <= done && !A.pals.includes(id)) || null;
      if (gift) { A.pals.push(gift); A.met = gift; }   // a friend is not a prize: it greets the child on the map
      api.save();
      // The prize giving (user, 2026-12-23: "phần quà sau khi hoàn thành cần được design tốt hơn với các bé"): the happy Rối Số
      // brings a present, the child taps it open, and what is inside comes out as big picture cards. Everything is saved already,
      // so nothing is lost when the child leaves without opening it.
      const roi2 = el('div', 'roi calm'); roi2.append(Roi.make({ yarn: st.color, calm: true, auto: true, rest: 0 }));
      const last = s === isl.stations.length - 1, whole = first && isl.stations.every((_, k) => A.cleared[keyOf(isl, k)]);
      const prize = (art, tag, name, about, cls) => h('div', { class: 'adv-prize ' + (cls || '') }, h('div', { class: 'art' }, art), h('div', { class: 'txt' }, h('span', { class: 'tag' }, tag), h('b', null, name), h('p', null, about)));
      const prizes = !first ? [] : [
        whole ? prize(islandBadgeEl(isl, true), L('Huy hiệu vàng', 'Gold badge'), isl.name, L('Bé đã gỡ rối cả đảo. Giỏi quá!', 'You fixed the whole island. Brilliant!'), 'gold') : null,
        prize(badgeEl(isl, s, true), L('Huy hiệu mới', 'New badge'), (tp && tp.title) || isl.name, L('Đã gắn vào bảng huy hiệu của đảo.', 'It is on the island\'s badge board.'), 'stk'),
      ].filter(Boolean);
      const text = first ? L('Rối Số hết rối rồi! Bạn ấy tặng bé một hộp quà. Bé chạm vào để mở nhé!', 'The Tangler is untangled! It has a present for you. Tap to open it!')
        : L('Rối Số hết rối rồi! Các con số đã trở về đúng chỗ.', 'The Tangler is untangled! The numbers are back in place.');
      const say2 = el('p', '', text), hero = el('div', 'adv-hero'), num = el('b', '', '+0');
      hero.append(el('i', 'rays'), roi2);
      const nav = h('div', { class: 'adv-row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn ghost', onclick: () => { api.sfx.tap(); showMap(iIdx); } }, L('◀ Bản đồ', '◀ Map')),
        !last ? h('button', { class: 'btn', onclick: () => { api.sfx.tap(); showIntro(iIdx, s + 1); } }, L('Trạm tiếp ▶', 'Next stop ▶'))
          : after(isl) ? h('button', { class: 'btn', onclick: () => { api.sfx.tap(); showMap(ISLANDS.indexOf(after(isl))); } }, L('Đảo tiếp ▶', 'Next island ▶')) : null);
      const slot = el('div', 'adv-slot');
      const card = h('div', { class: 'card adv-end adv-win' }, h('div', { class: 'l' }, hero,
        pay ? h('div', { class: 'adv-stars' }, h('span', { class: 'e' }, '⭐'), num) : null), h('div', { class: 'r' }, h('h2', { class: 'ribbon' }, L('Gỡ rối thành công!', 'All fixed!')), say2,
        !pay && !first ? h('p', { class: 'soft' }, L('Bé đã nhận quà của trạm này rồi. Qua trạm mới để có quà mới nhé!', 'You already have this stop\'s present. Fix a new stop for a new one!')) : null, slot, nav));
      if (first) {
        const box = h('button', { class: 'adv-giftbox', 'aria-label': L('Mở quà', 'Open the present') }); box.innerHTML = giftSvg(s ? st.color : '#F89378'); box.append(el('span', 'tap', L('👆 Chạm để mở quà', '👆 Tap to open')));
        box.onclick = () => {
          if (box.classList.contains('open')) return;
          box.classList.add('open'); api.stopSpeech(); api.sfx.pop && api.sfx.pop();
          const bub = el('div', 'adv-bubs'); for (let k = 0; k < 14; k++) { const b = el('i'), z = 10 + (k * 7) % 20; b.style.cssText = `left:${6 + (k * 37) % 88}%;width:${z}px;height:${z}px;animation-delay:${(k % 7) * 0.09}s;animation-duration:${1.6 + (k % 5) * 0.25}s`; bub.append(b); }
          box.append(bub);
          later(() => {
            const grid = el('div', 'adv-prizes'); prizes.forEach((x, k) => { x.style.animationDelay = `${k * 0.16}s`; grid.append(x); });
            slot.innerHTML = ''; slot.append(grid); api.sfx.good();
            say2.textContent = prizes.length > 1 ? L(`Oa! ${prizes.length} huy hiệu cho bé!`, `Wow! ${prizes.length} badges for you!`) : L('Oa! Một huy hiệu mới cho bé!', 'Wow! A new badge for you!');
            later(() => slot.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 250);
            api.speak([say2.textContent, whole ? L(`Bé đã gỡ rối cả ${isl.name}!`, `You fixed all of ${isl.name}!`) : ''].filter(Boolean).join(' '));
          }, 620);
        };
        slot.append(box);
      }
      const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in'); inn.append(card); wrap.append(inn);
      api.screen(api.topbar(isl.name, tp ? tp.title : '', api.backBtn(() => showMap(iIdx)), [api.coinPill()]), wrap);
      if (pay) for (let k = 1; k <= 12; k++) later(() => { num.textContent = '+' + Math.round(pay * k / 12); }, 350 + k * 60);
      api.speak(text);
    }
    function lose() {
      clearTimers(); A.run = null; api.save();
      const text = L('Bé sai 3 lần nên ISA hết pin rồi. Mình sạc pin và làm lại vòng này từ đầu nhé. Bé đã cố gắng lắm!', 'Three misses, so ISA\'s battery is empty. Let\'s recharge and start this stop again. You worked hard!');
      const card = h('div', { class: 'card adv-end' }, h('div', { class: 'l' }, isaEl('think', 'mini-mascot')), h('div', { class: 'r' }, h('h2', null, L('Sạc pin một chút 🔋', 'Time to recharge 🔋')), h('p', null, text),
        h('div', { class: 'adv-row', style: { justifyContent: 'center' } },
          h('button', { class: 'btn ghost', onclick: () => { api.sfx.tap(); showMap(iIdx); } }, L('◀ Bản đồ', '◀ Map')),
          h('button', { class: 'btn', onclick: () => { api.sfx.tap(); battle(iIdx, s); } }, L('Làm lại từ đầu ⚡', 'Start again ⚡')))));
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
    if (run) drawBars();
    later(() => say(run ? L('Mình chơi tiếp từ chỗ đang dở nhé!', 'Let\'s go on from where we were!') : L('Bé ơi, trả lời đúng để ISA thổi bong bóng gỡ rối nhé!', 'Answer right and ISA blows its fixing bubbles!'), 2600), 300);
  }

  /* ---------- 3. ISA's wardrobe: accessories (wear / take off / buy) and paint ---------- */
  function showShop(iIdx) {
    css(); clearTimers();
    const A = adv(), h = api.h, S = api.state();
    const own = ownedAcc(A);
    // the big ISA at the top turns slowly in 3D, and the child can spin it to see every side (js/isa3d.js)
    const prev = el('div', 'adv-shopisa');
    let p3 = null; try { if (window.Isa3D) p3 = Isa3D.make({ mood: 'cheer', S, auto: true, walk: true }); } catch (e) { p3 = null; }
    prev.append(p3 || api.mascot('cheer'));
    if (p3) prev.append(el('div', 'adv-spinhint', L('👆 Vuốt sang hai bên để xoay ISA', '👆 Swipe sideways to spin ISA')));
    const accGrid = el('div', 'adv-paints'), noelGrid = el('div', 'adv-paints');
    ACC.forEach(x => {
      if (x.event && !eventOn(x.event) && !own.includes(x.id)) return;
      const has = own.includes(x.id), worn = A.wear[x.slot] === x.id;
      const mini = el('div', 'mini'); mini.append(decorate(V.render('mascot', { mood: 'happy' }, {}), S, { [x.slot]: x.id }));
      if (x.slot === 'back') { const rig = mini.querySelector('.isa-rig'); if (rig) rig.innerHTML = V.isaDraw(2.6, 'happy', [x.id], { animate: false }); }   // seen from behind, where it hangs
      const how = worn ? L('✓ Đang đeo · chạm để tháo', '✓ Wearing · tap to take off') : has ? L('Chạm để đeo', 'Tap to wear') : `${x.price} ⭐`;
      const b = h('button', { class: 'adv-paint' + (worn ? ' on' : '') }, mini, `${x.icon} ${x.name}`, h('span', { class: 'price' }, how), h('span', { class: 'slot' }, `(${SLOT_NAME[x.slot]})`));
      b.onclick = () => {
        if (worn) { delete A.wear[x.slot]; api.sfx.tap(); api.save(); return showShop(iIdx); }
        if (!has) {
          if (S.coins < x.price) { api.sfx.bad && api.sfx.bad(); api.toast(L(`Cần ${x.price} ⭐, bé còn thiếu ${U.fmt(x.price - S.coins)} ⭐. Đạt mục tiêu mỗi ngày (+10 ⭐), làm bài kiểm tra hoặc qua trạm mới để có sao nhé!`, `You need ${x.price} ⭐ — ${U.fmt(x.price - S.coins)} more. Reach the daily goal (+10 ⭐), take a test or fix a new stop to earn stars!`)); return; }
          S.coins -= x.price; A.items.push(x.id);
        }
        api.sfx.good(); A.wear[x.slot] = x.id; api.save(); showShop(iIdx);
      };
      (x.event ? noelGrid : accGrid).append(b);
    });
    const grid = el('div', 'adv-paints');
    PAINTS.forEach(p => {
      if (p.event && !eventOn(p.event) && !A.paints.includes(p.id)) return;
      const ownP = A.paints.includes(p.id);
      const mini = el('div', 'mini'); mini.append(V.render('mascot', { mood: 'happy' }, {}));
      // each sample shows its own colour (an inline style wins over the paint in use)
      paintSample(mini, p);
      const b = h('button', { class: 'adv-paint' + (A.paint === p.id ? ' on' : '') }, mini, p.name, h('span', { class: 'price' }, A.paint === p.id ? L('✓ Đang dùng', '✓ In use') : ownP ? L('Đã có', 'Yours') : `${p.price} ⭐`));
      b.onclick = () => {
        if (A.paint === p.id) return;
        if (!ownP) {
          if (S.coins < p.price) { api.sfx.bad && api.sfx.bad(); api.toast(L(`Cần ${p.price} ⭐, bé còn thiếu ${U.fmt(p.price - S.coins)} ⭐. Đạt mục tiêu mỗi ngày (+10 ⭐), làm bài kiểm tra hoặc qua trạm mới để có sao nhé!`, `You need ${p.price} ⭐ — ${U.fmt(p.price - S.coins)} more. Reach the daily goal (+10 ⭐), take a test or fix a new stop to earn stars!`)); return; }
          S.coins -= p.price; A.paints.push(p.id);
        }
        api.sfx.good(); A.paint = p.id; api.save(); applyPaint(S); showShop(iIdx);
      };
      (p.event ? noelGrid : grid).append(b);
    });
    const wrap = el('div', 'adv-wrap'), inn = el('div', 'adv-in');
    const flakes = el('div', 'adv-flakes'); flakes.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 16; i++) { const f = el('i', '', i % 3 ? '❄' : '•'); f.style.cssText = `left:${(i * 6.3 + 2).toFixed(1)}%;font-size:${12 + (i * 7) % 13}px;animation-duration:${6 + (i * 5) % 6}s;animation-delay:-${(i * 1.7).toFixed(1)}s`; flakes.append(f); }
    const noel = noelGrid.children.length ? h('div', { class: 'card adv-box adv-noel' }, flakes, h('h3', null, L('🎄 Góc Noel', '🎄 Christmas corner')),
      h('p', null, eventOn('noel') ? L('Chỉ bán đến ngày 10 tháng 1. Đồ đã mua là của bé mãi mãi!', 'On sale until 10 January. What you buy is yours for good!') : L('Đồ Noel bé đã có. Góc Noel mở lại vào tháng 12 nhé!', 'Your Christmas things. The corner opens again in December!')), noelGrid) : null;
    inn.append(h('div', { class: 'card adv-box' }, prev, h('h3', { style: { textAlign: 'center' } }, L('🎒 Phụ kiện · mỗi chỗ đeo một món', '🎒 Accessories · one per spot')), noel ? h('button', { class: 'btn adv-tonoel', onclick: () => { api.sfx.tap(); noel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, L('🎄 Xem đồ Noel', '🎄 See the Christmas things')) : null, accGrid), noel,
      h('div', { class: 'card adv-box' }, h('h3', { style: { textAlign: 'center' } }, L('🎨 Màu sơn', '🎨 Paint')), grid));
    wrap.append(inn);
    api.screen(api.topbar(L('🎒 Tủ đồ của ISA', '🎒 ISA\'s wardrobe'), L('Đồ ISA đeo sẽ hiện ở mọi màn, cả màn hình chính', 'What ISA wears shows on every screen'), api.backBtn(() => showMap(iIdx)), [api.coinPill()]), wrap);
  }

  // which island opens: the one visited last if it is of the child's grade, else the grade's own
  function homeIsle(S) {
    const A = adv(), g = S.grade || 1, at = ISLANDS[A.isl];
    if (at && at.grade === g) return A.isl;   // (showMap goes to the first island when this one is still shut)
    const mine = ISLANDS.findIndex(x => x.grade === g && x.sem === (S.sem || 1));
    return mine < 0 ? ISLANDS.findIndex(x => x.grade === g) : mine;
  }

  window.Adventure = { resume, open: a => { api = a; applyPaint(a.state()); showMap(homeIsle(a.state())); }, applyPaint, settle, decorate, worn: S => wornNow(S && S.adv), _q: () => curQ };
})();
