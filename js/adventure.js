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
.adv-roiwait { position: absolute; width: 11%; transform: translate(-50%, -100%); pointer-events: none; animation: advBob 1.4s ease-in-out infinite; }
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
.adv-pal { position: relative; flex: none; width: 58px; height: 60px; display: grid; place-items: center; } .adv-pal svg { width: 100%; height: 100%; overflow: visible; display: block; }
.adv-pal .blink { transform-box: fill-box; transform-origin: center; animation: advBlink 4.6s infinite; } @keyframes advBlink { 0%, 94%, 100% { transform: none; } 97% { transform: scaleY(.1); } }
.adv-pal.big { width: 120px; height: 125px; }
/* choosing an island, and its badge board */
.adv-isles { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }
.adv-isle { display: flex; flex-direction: column; align-items: center; gap: 1px; min-height: 84px; padding: 6px 4px 8px; border-radius: 18px; background: rgba(255, 255, 255, .82); color: var(--ink); font-size: 13px; line-height: 1.25; text-align: center; box-shadow: 0 4px 0 rgba(0, 70, 80, .16); }
.adv-isle .pic { width: 78px; } .adv-isle .pic svg { width: 100%; display: block; overflow: visible; } .adv-isle b { font-weight: 900; } .adv-isle small { font-size: 12px; font-weight: 800; color: var(--ink-2); }
.adv-isle.on { background: #FFF4CC; box-shadow: inset 0 0 0 3px #FFC93C, 0 4px 0 #E0A92A; }
.adv-album { flex: none; } .adv-stks { display: flex; flex-wrap: wrap; gap: 8px 10px; justify-content: center; }
.adv-stk { width: 92px; flex: none; } .adv-stk svg { width: 100%; height: auto; display: block; } .adv-stk.off { opacity: .75; }
/* the battle */
.adv-battle { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); }
@media (orientation: landscape) and (min-width: 900px) {
  .adv-battle { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); grid-template-areas: "arena pad" "board pad"; align-items: start; }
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
.adv-arena .roi svg { height: 100%; width: 100%; }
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
.adv-pow[disabled] { opacity: .4; }
.adv-end { padding: 20px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
.adv-end h2 { margin: 0; font-size: 28px; font-weight: 900; color: var(--ink); }
.adv-end p { margin: 0; font-size: 18px; font-weight: 700; color: var(--ink-2); max-width: 520px; }
.adv-end .roi { width: 150px; }
@keyframes advPop2 { from { transform: scale(.5); opacity: 0; } to { transform: none; opacity: 1; } }
/* the prize giving */
.adv-win { position: relative; overflow: hidden; background: linear-gradient(180deg, #FFF3D6, #FFFFFF 46%); }
.adv-win > * { position: relative; }
.adv-win .ribbon { padding: 8px 34px 10px; color: #fff; font-size: 25px; background: linear-gradient(180deg, #FF9A5C, #F47A2A); border-radius: 14px; box-shadow: 0 5px 0 #C95A14; }
.adv-hero { width: 190px; display: grid; place-items: center; } .adv-hero .roi { width: 176px; position: relative; }
.adv-hero .rays { position: absolute; left: 50%; top: 50%; width: 460px; height: 460px; margin: -230px; border-radius: 50%; background: repeating-conic-gradient(rgba(255, 201, 60, .3) 0 15deg, transparent 15deg 30deg); -webkit-mask: radial-gradient(circle, #000 20%, transparent 68%); mask: radial-gradient(circle, #000 20%, transparent 68%); animation: advSpin 60s linear infinite; }
.adv-stars { display: flex; align-items: center; gap: 8px; padding: 4px 22px 4px 14px; border-radius: 99px; background: #fff; box-shadow: inset 0 0 0 3px #FFC93C, 0 4px 0 #E0A92A; color: #B7791F; font-size: 30px; font-weight: 900; } .adv-stars .e { font-size: 28px; }
.adv-end .soft { font-size: 16px; color: #8A6A2B; }
.adv-slot { width: 100%; display: grid; place-items: center; }
.adv-giftbox { position: relative; width: 178px; background: none; padding: 0; } .adv-giftbox svg { width: 100%; display: block; overflow: visible; transform-origin: 50% 95%; animation: advGift 1.7s ease-in-out infinite; }
@keyframes advGift { 0%, 55%, 100% { transform: none; } 65% { transform: rotate(-4deg) scale(1.03, .98); } 75% { transform: rotate(4deg) translateY(-6px); } 85% { transform: rotate(-3deg); } 92% { transform: rotate(2deg); } }
.adv-giftbox .tap { display: block; margin: 2px auto 0; padding: 6px 12px; border-radius: 99px; background: #0F8F8A; color: #fff; font-size: 16px; font-weight: 900; white-space: nowrap; }
.adv-giftbox .lid { transform-box: fill-box; transform-origin: 90% 100%; } .adv-giftbox.open svg { animation: none; } .adv-giftbox.open .lid { transition: transform .6s cubic-bezier(.3, 1.2, .5, 1), opacity .3s .3s; transform: translate(26px, -52px) rotate(28deg); opacity: 0; } .adv-giftbox.open .tap { visibility: hidden; }
.adv-bubs { position: absolute; left: -40px; right: -40px; top: 20px; height: 90px; pointer-events: none; } .adv-bubs i { position: absolute; bottom: 0; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #fff 0 12%, rgba(255, 255, 255, .25) 30%, rgba(160, 220, 255, .35) 70%, rgba(242, 141, 168, .5)); box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, .8); animation: advRise 1.8s ease-out both; }
@keyframes advRise { from { transform: translateY(20px) scale(.3); opacity: 0; } 25% { opacity: 1; } to { transform: translateY(-190px) scale(1); opacity: 0; } }
.adv-prizes { width: 100%; display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
.adv-prize { --a: #E9F8F7; --b: #57B8C4; flex: 1 1 190px; max-width: 250px; display: flex; flex-direction: column; border-radius: 24px; overflow: hidden; background: #fff; box-shadow: inset 0 0 0 3px var(--b), 0 6px 0 color-mix(in srgb, var(--b) 60%, #fff); animation: advPop2 .55s cubic-bezier(.3, 1.6, .5, 1) both; }
.adv-prize.gold { --a: #FFF1C2; --b: #FFC23C; }
.adv-prize .art { height: 158px; flex: none; margin: 3px 3px 0; border-radius: 21px 21px 0 0; display: grid; place-items: center; background: radial-gradient(circle at 50% 42%, #fff 0 22%, var(--a) 70%); } .adv-prize .adv-stk { width: 118px; margin-bottom: 10px; }
.adv-prize .txt { padding: 0 12px 14px; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; } .adv-prize .tag { margin-top: -13px; padding: 3px 14px 4px; border-radius: 99px; background: color-mix(in srgb, var(--b) 72%, #3A2A50); color: #fff; font-size: 14px; font-weight: 900; }
.adv-prize b { font-size: 19px; line-height: 1.25; color: var(--ink); } .adv-end .adv-prize p { font-size: 15px; line-height: 1.35; }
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
/* the Tangler: comes hopping in, is thrown back by a hit, cheers after a miss, and bursts out of its yarn at the end */
.adv-arena .roi { animation: advEnter .8s cubic-bezier(.3, 1.4, .5, 1) both; } @keyframes advEnter { from { transform: translate(140%, -40%) rotate(80deg); } to { transform: none; } }
.adv-arena .roi.hit svg { animation: advKnock .7s ease-in-out; }
@keyframes advKnock { 0%, 100% { transform: none; } 20% { transform: translateY(-9px) scale(1.06, .94); } 50% { transform: translateY(-18px) rotate(8deg); } 75% { transform: translateY(-11px) rotate(-7deg); } 92% { transform: translateY(2px) scale(1.06, .94); } }
.adv-arena .roi.taunt svg { animation: advTaunt .9s ease; } @keyframes advTaunt { 20%, 60% { transform: translateY(-15px) rotate(-9deg); } 40%, 80% { transform: translateY(0) rotate(9deg) scale(1.05, .95); } }
.adv-arena .roi.fin svg { animation: advFin 1s cubic-bezier(.3, .1, .6, 1) forwards; } @keyframes advFin { 45% { transform: translateY(-34px) scale(1.1); } 100% { transform: none; } }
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
  .adv-isles { grid-template-columns: repeat(3, minmax(0, 1fr)); } .adv-stk { width: 72px; } .adv-album .adv-stks { gap: 6px 8px; }
  .adv-prize { flex: 1 1 100%; max-width: none; flex-direction: row; } .adv-prize .art { width: 118px; height: auto; min-height: 118px; margin: 3px 0 3px 3px; border-radius: 21px 0 0 21px; } .adv-prize .adv-stk { width: 92px; margin: 6px 0; }
  .adv-prize .txt { flex: 1; min-width: 0; align-items: flex-start; justify-content: center; text-align: left; padding: 10px 12px; } .adv-prize .tag { margin-top: 0; }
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
  // An island per term of Lớp 1, 2 and 3 (user, 2026-12-23), in the soft ISA style, each with its own land: theme = grass,
  // trees, sand, sea and the sky and hills of its challenges. A station is a topic of the book of that term, in order.
  // key + 's' + number is what a save remembers (g2 = the first island ever made): never change one.
  // The shape of each island is its subject (user, 2026-12-23: "các đảo cũng nên khác nhau để phù hợp concept"): a wrapped
  // sweet, a rainbow's arch round a lagoon, a sprout with two leaves, a sun, a pine tree lying down, a floe of ice.
  // land: its outline in the map's 600 × 380 frame; at: the stops; hut: ISA's charging hut
  const SUN = (() => { let d = ''; const N = 12, P = (a, k) => `${(300 + Math.cos(a) * 226 * k).toFixed(0)} ${(208 + Math.sin(a) * 134 * k).toFixed(0)}`; for (let i = 0; i <= N; i++) { const a = i * 2 * Math.PI / N, m = a - Math.PI / N; d += i ? `Q${P(m - 0.09, 1.06)} ${P(m, 1.13)}Q${P(m + 0.09, 1.06)} ${P(a, 0.96)}` : `M${P(a, 0.96)}`; } return d + 'Z'; })();
  const SHAPE = {
    g1: { land: 'M140 180L58 124Q82 168 56 217Q82 262 58 310L140 254C170 326 240 342 300 342S430 326 460 254L542 310Q518 262 544 217Q518 168 542 124L460 180C430 106 360 90 300 90S170 106 140 180Z', hut: [196, 172], at: [[100, 217], [232, 268], [340, 168], [500, 217]] },
    g1b: { land: 'M56 318A244 244 0 0 1 544 318Q544 344 516 344H432Q408 344 408 318A108 108 0 0 0 192 318Q192 344 168 344H84Q56 344 56 318Z', hut: [300, 122], at: [[124, 284], [205, 180], [395, 180], [476, 284]] },
    g2: { land: 'M284 348Q294 300 278 268C190 290 74 250 46 112C170 88 288 132 304 214C322 116 440 60 556 72C566 200 470 288 328 268Q318 300 326 348Q305 360 284 348Z', hut: [305, 334], at: [[98, 152], [172, 206], [256, 238], [350, 222], [432, 182], [510, 120]] },
    g2b: { land: SUN, hut: [214, 290], at: [[132, 222], [198, 146], [312, 122], [430, 158], [462, 246], [340, 290]] },
    g3: { land: 'M48 180H112C104 150 102 116 112 88C160 122 215 144 268 152C260 130 258 112 262 94C310 128 360 148 408 158C402 142 400 130 402 116C460 152 520 178 562 205C520 232 460 258 402 294C400 280 402 268 408 252C360 262 310 282 262 316C258 298 260 280 268 258C215 266 160 288 112 322C102 294 104 260 112 230H48Q34 205 48 180Z', hut: [238, 252], at: [[74, 205], [150, 256], [206, 184], [300, 230], [382, 190], [478, 208]] },
    g3b: { land: 'M58 196L104 126L196 108L262 78L380 70L452 98L536 116L566 190L528 268L446 294L384 338L252 344L168 316L88 298Z', hut: [214, 268], at: [[100, 236], [176, 162], [270, 126], [370, 122], [470, 152], [484, 236], [390, 270], [292, 286]] },
  };
  const isle = (key, grade, sem, name, theme, topics, hps) => ({ key, grade, sem, name, theme, land: SHAPE[key].land, hut: SHAPE[key].hut, sub: L(`Lớp ${grade} · Học kì ${sem}`, `Grade ${grade} · Term ${sem}`), stations: topics.map((t, i) => ({ topic: t, hp: hps[i], color: YARN[i], at: [SHAPE[key].at[i][0] / 6, SHAPE[key].at[i][1] / 3.8] })) });
  const ISLANDS = [
    isle('g1', 1, 1, L('Đảo Kẹo Ngọt', 'Candy Island'), { tree: 'candy', grass: ['#C9F2D0', '#8EDBA6'], tuft: '#B2EBBF', sand: '#FFE3EC', leaf: ['#FF9EBE', '#F2789F', '#FFD0DF', '#FFC65C', '#EBA63A', '#FFE3A3'], trunk: '#FFFFFF', sea: ['#A5ECF3', '#6BD3E6', '#3FA9D2'], sky: ['#9BD8F5', '#FBE3F1', '#FFF6E0'], hill: ['#F7C6DA', '#F9AFC8'] }, [0, 1, 2, 3], [3, 4, 4, 4]),
    isle('g1b', 1, 2, L('Đảo Cầu Vồng', 'Rainbow Island'), { tree: 'round', bow: true, grass: ['#D3EE7E', '#93CF55'], tuft: '#BFE46C', sand: '#FCE9B4', leaf: ['#FFB04D', '#F08E2C', '#FFD58F', '#F77F9B', '#DE5F80', '#FFB6C7', '#7CC7F2', '#4FA6DD', '#BCE6FF'], trunk: '#8A5A2B', sea: ['#8FE4F5', '#4EC1E6', '#2A8CC8'], sky: ['#6FC5F2', '#D6F0FB', '#FFF7D6'], hill: ['#B9E3A0', '#9AD37F'] }, [4, 5, 6, 7], [4, 4, 5, 5]),
    isle('g2', 2, 1, L('Đảo Mầm Xanh', 'Sprout Island'), { tree: 'round' }, [0, 1, 2, 3, 4, 5], [4, 5, 5, 6, 6, 6]),
    isle('g2b', 2, 2, L('Đảo Nắng Vàng', 'Sunny Island'), { tree: 'palm', grass: ['#F6E38A', '#DDBE55'], tuft: '#F9EBA6', sand: '#FFF3D0', leaf: ['#57B65A', '#3B9748', '#8CD977'], trunk: '#A9713C', sea: ['#86F0E2', '#3CCFC6', '#1799A8'], sky: ['#FFC36B', '#FFE7B0', '#FFF8E0'], hill: ['#F3CF86', '#E9BC67'], mead: ['#F4DF86', '#D9B94F'] }, [6, 7, 8, 9, 10, 11], [5, 5, 5, 6, 6, 6]),
    isle('g3', 3, 1, L('Đảo Rừng Thông', 'Pine Island'), { tree: 'pine', grass: ['#9AD9A0', '#5BAF7C'], tuft: '#83CB91', sand: '#EADFC0', leaf: ['#2F8F6B', '#23785A', '#55B58B'], trunk: '#7A4F2C', sea: ['#7FD0F0', '#3C9FD6', '#2570AE'], sky: ['#78BDEB', '#CFE9F7', '#F2F7E4'], hill: ['#8FC4B8', '#6FAF9C'], mead: ['#A0DBA0', '#58AD78'] }, [0, 1, 2, 3, 4, 5], [4, 5, 5, 6, 6, 6]),
    isle('g3b', 3, 2, L('Đảo Tuyết Trắng', 'Snow Island'), { tree: 'pine', snow: true, grass: ['#FFFFFF', '#D9EBF6'], tuft: '#EEF7FC', sand: '#CFE4F2', leaf: ['#4C9C93', '#3A827B', '#7CC0B6'], trunk: '#7A5B45', sea: ['#A3DDF3', '#5DB3DF', '#3C86BF'], sky: ['#8FB9EE', '#DCE8FA', '#FDF3FA'], hill: ['#C9DCF1', '#DCE9F6'], mead: ['#FFFFFF', '#CFE2F0'] }, [6, 7, 8, 9, 10, 11, 12, 13], [5, 5, 5, 5, 6, 6, 6, 6]),
  ];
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
  const topicOf = (isl, s) => { const g = (window.CURRICULUM || []).find(x => x.grade === isl.grade); return g && g.topics[isl.stations[s].topic]; };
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
    const st = isl.stations[k], tp = topicOf(isl, k), d = el('div', 'adv-stk' + (has ? '' : ' off')), rib = k ? st.color : '#F89378';
    d.innerHTML = `<svg viewBox="-2 -4 124 148" aria-hidden="true">${badgeBase(has, rib, has ? `<circle cx="60" cy="56" r="42" fill="${rib}" opacity=".32"/><svg x="18" y="10" width="84" height="88" viewBox="-12 -24 184 194">${Roi.draw(-0.12, { yarn: st.color, calm: true, t: 0.4 })}</svg><circle cx="96" cy="92" r="18" fill="#fff" stroke="#CF8A10" stroke-width="2.5"/><text x="96" y="93" font-size="20" text-anchor="middle" dominant-baseline="central">${(tp && tp.icon) || '⭐'}</text>` : '')}</svg>`;
    return d;
  }
  function islandBadgeEl(isl, has) {
    const d = el('div', 'adv-stk adv-big' + (has ? '' : ' off')), t = themeOf(isl);
    d.innerHTML = `<svg viewBox="-2 -4 124 148" aria-hidden="true">${badgeBase(has, '#F47A2A', has ? `<circle cx="60" cy="56" r="42" fill="${t.sea[1]}"/><svg x="20" y="28" width="80" height="54" viewBox="20 40 560 330">${miniIsland(isl)}</svg>` : '')}<path d="M40 5L36 -3L48 0L60 -4L72 0L84 -3L80 5Z" fill="${has ? '#FFC23C' : '#DCE5E8'}" stroke="${has ? '#CF8A10' : '#BFCBD0'}" stroke-width="2" stroke-linejoin="round"/><rect x="19" y="86" width="82" height="19" rx="9.500" fill="${has ? '#F47A2A' : '#CBD7DB'}" stroke="#fff" stroke-width="2.5"/><text x="60" y="96.500" font-size="10.500" font-weight="900" text-anchor="middle" dominant-baseline="central" fill="#fff" font-family="Nunito, sans-serif">${L('LỚP', 'GRADE')} ${isl.grade} · ${L('HK', 'T')}${isl.sem}</text></svg>`;
    return d;
  }
  // the present Rối Số gives when it is untangled: a box in its own colour (coral for the white-grey one) tied with measuring tape
  const giftSvg = col => { const dk = `color-mix(in srgb, ${col} 62%, #5B2F55)`, lt = `color-mix(in srgb, ${col} 78%, #fff)`; return `<svg viewBox="0 0 200 190" aria-hidden="true"><ellipse cx="100" cy="178" rx="72" ry="8" fill="#3A2A5A" opacity=".2"/><path d="M34 84H166V166Q166 176 156 176H44Q34 176 34 166Z" style="fill:${col};stroke:${dk}" stroke-width="4" stroke-linejoin="round"/><path d="M136 86h28v80q0 8-8 8h-20z" style="fill:${dk}" opacity=".22"/><g fill="#fff" opacity=".75" font-family="Nunito, sans-serif" font-weight="900" font-size="24"><text x="48" y="124">1</text><text x="62" y="160">3</text><text x="128" y="128">2</text><text x="140" y="162">?</text></g><path d="M86 84h28v92H86z" fill="#F7EBD4" stroke="#9B7350" stroke-width="3"/><path d="M87 98h11M87 108h7M87 118h11M87 128h7M87 138h11M87 148h7M87 158h11M87 168h7" stroke="#7A5538" stroke-width="2"/>`
    + `<g class="lid"><path d="M24 58H176Q182 58 182 64V82Q182 88 176 88H24Q18 88 18 82V64Q18 58 24 58Z" style="fill:${lt};stroke:${dk}" stroke-width="4"/><path d="M86 58h28v30H86z" fill="#F7EBD4" stroke="#9B7350" stroke-width="3"/><path d="M100 56C70 60 44 44 54 26C64 10 94 28 100 56ZM100 56C130 60 156 44 146 26C136 10 106 28 100 56Z" fill="#F7EBD4" stroke="#9B7350" stroke-width="4" stroke-linejoin="round"/><path d="M94 48Q78 32 66 34M106 48Q122 32 134 34" fill="none" stroke="#9B7350" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="54" r="10" fill="#FFF6E2" stroke="#9B7350" stroke-width="4"/></g></svg>`; };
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
  // what only this island has: a giant lollipop and the twist of the sweet, a rainbow over the lagoon, the veins of the
  // leaves, an oasis, a tent with a fire, an igloo with a snowman and loose floes
  const LANDMARK = {
    g1: { at: [410, 246], r: 40, svg: () => '<g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="13" stroke-linecap="round"><path d="M300 104Q210 160 262 216T300 328M392 120Q300 176 352 226T410 306"/><path d="M130 196L76 156M126 217H72M130 238L76 280M470 196L524 156M474 217H528M470 238L524 280" stroke-width="7"/></g><g><ellipse cx="412" cy="290" rx="20" ry="5" fill="#1F5A4A" opacity=".25"/><path d="M410 288V240" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M407 282l6-4M407 270l6-4" stroke="#F2789F" stroke-width="2.500"/><circle cx="410" cy="224" r="27" fill="#FF8FB5" stroke="#E0608C" stroke-width="2.500"/><path d="M410 224q6-7 11 0q2 12-12 12q-17-2-15-17q4-16 21-13q19 5 15 24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>' },
    g1b: { svg: () => RAINBOW('translate(300 322) scale(.52)') + '<g fill="#fff"><circle cx="222" cy="322" r="12"/><circle cx="238" cy="318" r="14"/><circle cx="252" cy="324" r="10"/><circle cx="350" cy="324" r="10"/><circle cx="364" cy="318" r="14"/><circle cx="380" cy="322" r="12"/></g>' },
    g2: { svg: () => '<g fill="none" stroke="#5BB24A" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"><path d="M122 168Q150 150 150 122M196 214Q222 190 216 146M126 176Q112 200 116 218M200 222Q190 238 192 252M384 206Q366 180 374 152M462 160Q446 132 454 104M388 210Q400 234 396 252M468 156Q492 180 488 206"/></g>' },
    g2b: { at: [312, 208], r: 66, svg: () => '<ellipse cx="312" cy="210" rx="56" ry="27" fill="#EBCB72"/><ellipse cx="312" cy="208" rx="49" ry="22" fill="#4CCBD6"/><ellipse cx="304" cy="203" rx="32" ry="11" fill="#9BEBEF" opacity=".75"/><g fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".8"><path d="M290 214q7-4 14 0M318 206q7-4 14 0"/></g><g fill="#fff" stroke="#F28DA8" stroke-width="1.500"><circle cx="338" cy="215" r="4"/><circle cx="284" cy="202" r="3.500"/></g>' },
    g3: { at: [142, 160], r: 36, svg: () => '<ellipse cx="142" cy="182" rx="30" ry="6" fill="#1F5A4A" opacity=".28"/><path d="M142 140L168 180H116Z" fill="#F89378" stroke="#B95A44" stroke-width="2.500" stroke-linejoin="round"/><path d="M142 146L152 180H132Z" fill="#7A3B33"/><path d="M142 140L139 133M142 140L146 133" stroke="#7A4F2C" stroke-width="2.500" stroke-linecap="round"/>' },
    g3b: { at: [336, 204], r: 58, svg: () => '<g stroke="#9CC3DE" stroke-width="2.500" stroke-linecap="round" fill="none" opacity=".8"><path d="M196 108L214 134L204 146M536 190L512 196L502 210M252 344L262 322L250 312"/></g><g fill="#F4FAFD" stroke="#CFE4F2" stroke-width="5" stroke-linejoin="round"><path d="M34 332L58 322L74 342L50 356ZM552 312L578 304L588 326L564 336ZM546 58L566 50L576 66L558 74Z"/></g><ellipse cx="326" cy="224" rx="42" ry="6" fill="#4F82AB" opacity=".25"/><path d="M288 222Q288 178 326 178T364 222Z" fill="#EAF5FC" stroke="#8DB8D6" stroke-width="2.500" stroke-linejoin="round"/><path d="M291 206H361M298 192H354M312 192V206M340 192V206M326 178V192M302 206V222M350 206V222" stroke="#A9CCE3" stroke-width="2"/><path d="M314 222V212Q314 201 326 201T338 212V222Z" fill="#3E6E96"/><g stroke="#A9C3D6" stroke-width="1.800"><circle cx="384" cy="214" r="11" fill="#fff"/><circle cx="384" cy="197" r="8" fill="#fff"/></g><circle cx="381.500" cy="196" r="1.300" fill="#33414C"/><circle cx="386.500" cy="196" r="1.300" fill="#33414C"/><path d="M384 198.500l7 1.500-7 1.500z" fill="#F47A2A"/><path d="M377 204q7 4 14 0" fill="none" stroke="#E8475A" stroke-width="3" stroke-linecap="round"/>' },
  };
  // the island alone, small (the buttons above the map, the gold badge)
  const miniIsland = isl => { const th = themeOf(isl), p = isl.stations.map(s => [s.at[0] * 6, s.at[1] * 3.8]), n = p.length, spots = [p[0], p[n >> 1], p[n - 1]];
    return `<g stroke-linejoin="${th.snow ? 'miter' : 'round'}"><path d="${isl.land}" fill="${th.sand}" stroke="${th.sand}" stroke-width="34"/><path d="${isl.land}" fill="${th.grass[1]}"/></g>${th.bow ? RAINBOW('translate(300 322) scale(.52)') : ''}${spots.map(([x, y], i) => treeSvg(th, x, y, 34, i)).join('')}`; };
  function prettyIsland(isl) {
    const th = themeOf(isl), pts = isl.stations.map(s => [s.at[0] * 6, s.at[1] * 3.8]);
    const hut = isl.hut, road = pts, mark = LANDMARK[isl.key];
    // trees, bushes and flowers: on the grass, away from the road and the stops (a fixed seed: the island never changes)
    const probe = document.createElementNS(NS, 'path'); probe.setAttribute('d', isl.land);
    const svgTmp = document.createElementNS(NS, 'svg'); svgTmp.append(probe); svgTmp.style.cssText = 'position:absolute;width:0;height:0'; document.body.append(svgTmp);
    const inside = (x, y) => { try { return probe.isPointInFill(new DOMPoint(x, y)); } catch (e) { return false; } };
    const onLand = (x, y, r) => inside(x, y - r) && inside(x, y + r) && inside(x - r, y) && inside(x + r, y);
    const rng = U.makeRng(4321 + isl.grade + (isl.sem - 1) * 10);
    const items = [];
    const free = (x, y, r) => onLand(x, y, r + 5) && roadDist(x, y, road) > r + 13 && !pts.some(p => Math.hypot(p[0] - x, p[1] - y) < r + 34) && Math.hypot(hut[0] - x, hut[1] - 18 - y) > r + 30 && !(mark && mark.at && Math.hypot(mark.at[0] - x, mark.at[1] - y) < r + mark.r) && !items.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r + 4);
    for (let t = 0; t < 1500 && items.filter(o => o.k === 'tree').length < 14; t++) { const x = 60 + rng() * 500, y = 70 + rng() * 270, r = 13 + rng() * 6; if (free(x, y, r)) items.push({ k: 'tree', x, y, r }); }
    for (let t = 0; t < 900 && items.filter(o => o.k === 'bush').length < 8; t++) { const x = 60 + rng() * 500, y = 70 + rng() * 270, r = 8; if (free(x, y, r)) items.push({ k: 'bush', x, y, r }); }
    for (let t = 0; t < 900 && items.filter(o => o.k === 'flower').length < 22; t++) { const x = 60 + rng() * 500, y = 70 + rng() * 270, r = 3; if (free(x, y, r)) items.push({ k: 'flower', x, y, r, c: ['#FF7FA8', '#FFD23C', '#FFFFFF', '#B79CFF'][Math.floor(rng() * 4)] }); }
    svgTmp.remove();
    items.sort((p, q) => p.y - q.y);
    const deco = items.map((o, k) => o.k === 'tree'
? treeSvg(th, o.x, o.y, o.r, k)
      : o.k === 'bush' ? `<g><ellipse cx="${o.x}" cy="${o.y + 5}" rx="11" ry="3" fill="${SHADE}" opacity=".22"/><circle cx="${o.x - 5}" cy="${o.y}" r="6" fill="${th.leaf[0]}"/><circle cx="${o.x + 4}" cy="${o.y - 1}" r="7" fill="${th.leaf[0]}"/><circle cx="${o.x + 1}" cy="${o.y - 4}" r="3" fill="${th.snow ? '#fff' : th.leaf[2]}"/></g>`
      : `<g><circle cx="${o.x}" cy="${o.y}" r="2.6" fill="${o.c}"/><circle cx="${o.x}" cy="${o.y}" r="1" fill="#FFB020"/></g>`).join('');
    const sparkle = (x, y, d) => `<path class="adv-twinkle" style="animation-delay:${d}s" d="M${x} ${y - 6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#fff"/>`;
    const cloud = (x, y, k, d) => `<g class="adv-cloud" style="animation-duration:${d}s;animation-delay:-${(d * 0.4).toFixed(1)}s" opacity=".9"><g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="8" rx="36" ry="12" fill="#fff"/><circle cx="-14" cy="2" r="13" fill="#fff"/><circle cx="6" cy="-4" r="17" fill="#fff"/><circle cx="24" cy="4" r="11" fill="#fff"/></g></g>`;
    const svg = `<svg viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><radialGradient id="advSea" cx="50%" cy="55%" r="75%"><stop offset="0" stop-color="${th.sea[0]}"/><stop offset=".55" stop-color="${th.sea[1]}"/><stop offset="1" stop-color="${th.sea[2]}"/></radialGradient>
        <linearGradient id="advGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.grass[0]}"/><stop offset="1" stop-color="${th.grass[1]}"/></linearGradient></defs>
      <rect width="600" height="380" fill="url(#advSea)"/>
      <g class="adv-wave" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"><path d="M20 40q15-8 30 0t30 0"/><path d="M470 330q15-8 30 0t30 0"/><path d="M380 22q15-8 30 0t30 0"/><path d="M30 350q15-8 30 0t30 0"/><path d="M548 230q12-7 24 0"/></g>
      <g class="adv-wave2" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"><path d="M120 30q12-7 24 0t24 0"/><path d="M300 350q12-7 24 0t24 0"/><path d="M560 300q10-6 20 0"/></g>
      ${sparkle(90, 80, 0)}${sparkle(560, 30, 1.1)}${sparkle(250, 360, 2.2)}${sparkle(590, 200, 0.6)}
      <g transform="translate(${isl.key === 'g2' ? '-444 26' : '-6 -250'})"><g class="adv-boat"><path d="M510 300h48l-8 12h-32z" fill="#B9773F"/><path d="M532 298v-34l20 30z" fill="#fff"/><path d="M530 298v-26l-14 24z" fill="#FFE08A"/><rect x="531" y="262" width="2" height="38" fill="#7A4A22"/></g></g>
      <g stroke-linejoin="${th.snow ? 'miter' : 'round'}"><path d="${isl.land}" fill="#0F5F8F" stroke="#0F5F8F" stroke-width="22" opacity=".3" transform="translate(6 12)"/>
      <path d="${isl.land}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="29" class="adv-foam"/><path d="${isl.land}" fill="${th.sand}" stroke="${th.sand}" stroke-width="23"/>
      <path d="${isl.land}" fill="url(#advGrass)" stroke="${th.grass[1]}" stroke-width="2"/></g>
      ${mark ? mark.svg(th) : ''}
      <path d="${smoothPath(road)}" fill="none" stroke="#B88A4E" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(road)}" fill="none" stroke="#E2BB7E" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(road)}" fill="none" stroke="#F6DDAA" stroke-width="2.5" stroke-dasharray="4 10" stroke-linecap="round"/>
      ${deco}
      <g transform="translate(${hut[0] - 22} ${hut[1] - 40})"><ellipse cx="22" cy="40" rx="26" ry="5" fill="#2F7A3A" opacity=".3"/><rect x="4" y="16" width="36" height="24" rx="3" fill="#FFF6E5" stroke="#D9C9A8" stroke-width="2"/><path d="M-2 18l24-18 24 18z" fill="#F47A2A" stroke="#C95A14" stroke-width="2" stroke-linejoin="round"/><rect x="17" y="26" width="10" height="14" rx="2" fill="#12A39E"/><path d="M33 22l-4 7h3l-2 6 5-8h-3l2-5z" fill="#FFC93C"/></g>
      ${cloud(110, 34, 1, 70)}${cloud(420, 70, 0.8, 90)}${cloud(260, 330, 0.7, 80)}
    </svg>`;
    return svg;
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
  function showMap(iIdx) {
    css(); clearTimers(); api.stopSpeech();
    iIdx = ISLANDS[iIdx] ? iIdx : 2;
    const isl = ISLANDS[iIdx], A = adv(), h = api.h;
    if (A.isl !== iIdx) { A.isl = iIdx; api.save(); }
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
      else if (k === nextS) { const r = el('div', 'adv-roiwait'); r.append(Roi.make({ yarn: st.color, still: true })); r.style.left = (st.at[0] + 0.5) + '%'; r.style.top = (st.at[1] - 6.5) + '%'; map.append(r); }
    });
    const at = isl.stations[nextS < 0 ? isl.stations.length - 1 : nextS].at;
    const rover = el('div', 'adv-rover isa-walk'); rover.append(api.mascot(nextS < 0 ? 'cheer' : 'happy'));
    // left of the stop, but right of the first one, which has the sea on its left
    const first = nextS === 0; rover.style.left = (at[0] + (first ? 10 : -10.5)) + '%'; rover.style.top = (at[1] + (first ? 6 : 4)) + '%';
    map.append(rover);
    // the six islands: a little one of each to choose from, with the stops fixed so far
    const isles = el('div', 'adv-isles');
    ISLANDS.forEach((x, k) => {
      const n = x.stations.filter((_, m) => A.cleared[keyOf(x, m)]).length;
      const pic = el('span', 'pic'); pic.innerHTML = `<svg viewBox="10 30 580 340" aria-hidden="true">${miniIsland(x)}</svg>`;
      isles.append(h('button', { class: 'adv-isle' + (k === iIdx ? ' on' : ''), 'aria-pressed': k === iIdx ? 'true' : 'false', onclick: () => { api.sfx.tap(); if (k !== iIdx) showMap(k); } }, pic, h('b', null, x.sub), h('small', null, n === x.stations.length ? L('🏆 Xong', '🏆 Done') : `${n}/${x.stations.length} ${L('trạm', 'stops')}`)));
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
    inn.append(isles, map, h('div', { class: 'card adv-box adv-album' }, h('h3', null, `${L('🏅 Huy hiệu', '🏅 Badges')} ${isl.name} · ${got}/${isl.stations.length}`), page), h('div', { class: 'adv-row' }, h('div', { class: 'card adv-box' }, h('h3', null, L('🤖 Bạn đồng hành', '🤖 Robot friends')), pals), shop));
    wrap.append(inn);
    if (A.met && PALS[A.met]) { const p = PALS[A.met]; A.met = null; api.save(); later(() => api.toast(L(`${p.icon} ${p.name} đến chơi cùng ISA! ${p.power}: ${p.about}`, `${p.icon} ${p.name} joins ISA! ${p.power}: ${p.about}`)), 600); }
    api.screen(api.topbar(L('ISA phiêu lưu', 'ISA\'s adventure'), L('Giúp ISA gỡ rối các con số trên đảo', 'Help ISA untangle the numbers on the island'), api.homeBtn(clearTimers), [api.coinPill()]), wrap);
    if (nextS === 0 && !A.seenIntro) { A.seenIntro = 1; api.save(); later(() => api.speak(L('Ôi, Rối Số đã làm rối các con số trên đảo! Bé giúp ISA gỡ rối từng trạm nhé!', 'Oh no, the Tanglers have tangled the numbers on the island! Help ISA fix each stop!')), 400); }
  }

  /* ---------- 2. a station: the intro, then the challenge ---------- */
  function showIntro(iIdx, s) {
    css(); clearTimers();
    const isl = ISLANDS[iIdx], st = isl.stations[s], tp = topicOf(isl, s), h = api.h;
    const roi = el('div', 'roi'); roi.append(Roi.make({ yarn: st.color, hp: st.hp, auto: true, rest: -0.2 }));
    const line = L(`Hi hi! Tớ là Rối Số. Tớ đã làm rối ${st.hp} chỗ ở trạm "${tp ? tp.title : ''}". Bé gỡ được không nào?`, `Hee hee! I'm a Tangler. I tangled ${st.hp} things at "${tp ? tp.title : ''}". Can you fix them?`);
    const card = h('div', { class: 'card adv-end' }, roi, h('h2', null, `${L('Trạm', 'Stop')} ${s + 1} · ${(tp && tp.icon) || ''}`), h('p', null, line),
      !adv().cleared[keyOf(isl, s)] ? h('p', { style: { color: '#B7791F' } }, L(`Phần thưởng: +${starPay(isl, s)} ⭐`, `Reward: +${starPay(isl, s)} ⭐`)) : null,
      h('p', { class: 'soft' }, L('Trả lời sai mất 1 ⭐. Sai 3 lần thì làm lại vòng từ đầu.', 'A wrong answer costs 1 ⭐. Three misses and the stop starts again.')),
      !adv().cleared[keyOf(isl, s)] ? h('p', { style: { color: '#B7791F' } }, L('🎁 Gỡ xong, Rối Số tặng bé huy hiệu!', '🎁 Fix it and the Tangler gives you a badge!')) : null,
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
        // some levels of a lesson ask to touch the picture, which the challenge cannot show: then the levels beside it
        const q = l.gen(U.makeRng((seed * 31 + t * 104729) >>> 0), (level + (t >> 1)) % 10);
        if (q && q.prompt && q.answer && OK_KINDS.includes(q.answer.kind) && (q.answer.kind === 'number' || (q.answer.options && q.answer.options.length))) return q;
      } catch (e) { /* try another */ }
    }
    return null;
  }

  // A wrong answer costs one point (one ⭐ of the child's, never below 0), and the third one in a stop starts the stop again
  // from the beginning (user, 2026-12-23). ISA's battery shows the chances left.
  const CHANCES = 3;
  function battle(iIdx, s) {
    css(); clearTimers(); api.stopSpeech();
    const isl = ISLANDS[iIdx], st = isl.stations[s], tp = topicOf(isl, s), h = api.h, A = adv();
    const lessons = (tp && tp.lessons) || [];
    let hp = st.hp, bat = CHANCES, level = isl.grade === 1 ? 1 : 2, seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, busy = false;
    const used = {}; let shield = false, dbl = false;
    // arena
    const arena = el('div', 'adv-arena');
    arena.innerHTML = sceneSvg(isl); arena.style.setProperty('--patch-a', `color-mix(in srgb, ${themeOf(isl).mead[0]} 60%, #fff)`); arena.style.setProperty('--patch-b', themeOf(isl).mead[0]);
    // ISA is an actor here (js/isa3d.js): it stands half turned towards the Tangler and plays its gestures
    const isa = el('div', 'isa'), actor = window.Isa3D ? Isa3D.make({ mood: 'happy', S: api.state(), act: true, face: 0.42 }) : null;
    isa.append(actor || api.mascot('happy'));
    const play = name => { if (actor) actor.isa.play(name); };
    const roi = el('div', 'roi'), tangler = Roi.make({ yarn: st.color, hp: st.hp }); roi.append(tangler);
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
    const labelOf = () => { const A2 = q.answer, t = A2.kind === 'number' ? String(A2.value).replace('.', ',') : String(A2.options[A2.correct]); return t.length <= 7 ? t : '★'; };
    // → ms from the answer to the moment it lands
    const strike = (left, dbl2, landed) => {
      const last = left <= 0, kind = last || dbl2 ? 'storm' : ['big', 'stream', 'spin', 'big', 'shower'][moves++ % 5];
      const p = spots(), label = labelOf(), CH = last ? 620 : 400;
      play('charge'); if (last) later(() => play('charge'), 260);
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
          if (last) later(() => { roi.classList.remove('hit'); roi.classList.remove('dizzy'); roi.classList.add('fin'); tangler.roi.spin(2, 1050); if (fx) fx.finale(p.roi, TAPE); play('joy'); api.sfx.win(); }, 720);
          if (last) later(() => { tangler.roi.calm(); roi.classList.remove('fin', 'dizzy'); roi.classList.add('calm'); }, 1780);
        }, ms);
      }, CH);
    };
    // question board and answer pad
    const board = el('div', 'adv-board'), pad = el('div', 'card adv-pad');
    const powers = el('div', 'adv-powers');
    let q = null, tries = 0, input = '', onUsePower = {};
    const asked = new Set(), keyQ = x => x.prompt + JSON.stringify(x.visual || '') + JSON.stringify(x.answer.options || x.answer.value);
    function nextQ() {
      busy = false; tries = 0; input = '';
      // not a question already asked in this challenge, if there is another
      for (let k = 0; k < 8; k++) { q = curQ = makeQ(lessons, level, (seed = (seed * 1103515245 + 12345) >>> 0)); if (!q || !asked.has(keyQ(q))) break; }
      if (q) asked.add(keyQ(q));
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
        // (not in the first term of Lớp 1: up to 10, the only two-digit number is 10 itself, written from the left)
        const onesFirst = isl.grade === 2 || (isl.grade === 1 && isl.sem === 2);
        const draw = () => {
          disp.innerHTML = '';
          if (onesFirst) disp.append(el('span', 'caret', '▏'));
          disp.append(input ? document.createTextNode(api.prettyInput(input)) : el('span', 'ph', '?'));
          if (A2.unit) disp.append(el('span', 'unit', A2.unit));
          fire.disabled = !input;
        };
        const fire = h('button', { class: 'btn', disabled: true, onclick: () => answer(Math.abs(U.parseNum(input) - A2.value) < 1e-9, disp) }, L('Thổi bong bóng', 'Blow bubbles'));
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
        level = Math.min(9, level + 1); combo++;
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
      const blocked = shield, p = spots(), ms = fx ? fx.toss(p.roi, p.isa, st.color, blocked) : 100;
      flag(roi, 'taunt', 1500);
      later(() => { play(blocked ? 'look' : 'hurt'); }, ms);
      level = Math.max(0, level - 1);
      if (shield) { shield = false; say(L('Khiên của Chép Vàng đỡ rồi!', 'Goldie\'s shield saved you!')); }
      else {
        bat--; drawBars();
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
        if (q.answer.kind !== 'number') { const right = pad.querySelectorAll('.adv-opt')[q.answer.correct]; if (right) right.classList.add('right'); }
        else { const d = pad.querySelector('.adv-disp'); if (d) { d.classList.remove('wrong'); d.innerHTML = ''; d.append(document.createTextNode(api.prettyInput(String(q.answer.value).replace('.', ',')))); if (q.answer.unit) d.append(el('span', 'unit', q.answer.unit)); d.style.boxShadow = 'inset 0 0 0 3px #2FB36B'; } }
        pad.append(h('button', { class: 'btn teal', onclick: () => { api.sfx.tap(); nextQ(); } }, L('Hiểu rồi, câu tiếp ▶', 'Got it, next ▶')));
      }
    }
    function win() {
      clearTimers();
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
          : ISLANDS[iIdx + 1] ? h('button', { class: 'btn', onclick: () => { api.sfx.tap(); showMap(iIdx + 1); } }, L('Đảo tiếp ▶', 'Next island ▶')) : null);
      const slot = el('div', 'adv-slot');
      const card = h('div', { class: 'card adv-end adv-win' }, h('h2', { class: 'ribbon' }, L('Gỡ rối thành công!', 'All fixed!')), hero,
        pay ? h('div', { class: 'adv-stars' }, h('span', { class: 'e' }, '⭐'), num) : null, say2,
        !pay && !first ? h('p', { class: 'soft' }, L('Bé đã nhận quà của trạm này rồi. Qua trạm mới để có quà mới nhé!', 'You already have this stop\'s present. Fix a new stop for a new one!')) : null, slot, nav);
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
      clearTimers();
      const text = L('Bé sai 3 lần nên ISA hết pin rồi. Mình sạc pin và làm lại vòng này từ đầu nhé. Bé đã cố gắng lắm!', 'Three misses, so ISA\'s battery is empty. Let\'s recharge and start this stop again. You worked hard!');
      const card = h('div', { class: 'card adv-end' }, isaEl('think', 'mini-mascot'), h('h2', null, L('Sạc pin một chút 🔋', 'Time to recharge 🔋')), h('p', null, text),
        h('div', { class: 'adv-row', style: { justifyContent: 'center' } },
          h('button', { class: 'btn ghost', onclick: () => { api.sfx.tap(); showMap(iIdx); } }, L('◀ Bản đồ', '◀ Map')),
          h('button', { class: 'btn', onclick: () => { api.sfx.tap(); battle(iIdx, s); } }, L('Làm lại từ đầu ⚡', 'Start again ⚡'))));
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
    later(() => say(L('Bé ơi, trả lời đúng để ISA thổi bong bóng gỡ rối nhé!', 'Answer right and ISA blows its fixing bubbles!'), 2600), 300);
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

  // which island opens: the one visited last if it is of the child's grade, else the grade's own (Lớp 4–5: any, Lớp 3 first)
  function homeIsle(S) {
    const A = adv(), g = Math.min(3, S.grade || 1), at = ISLANDS[A.isl];
    if (at && (at.grade === g || S.grade > 3)) return A.isl;
    const mine = ISLANDS.findIndex(x => x.grade === g && x.sem === (S.sem || 1));
    return mine < 0 ? ISLANDS.findIndex(x => x.grade === g) : mine;
  }

  window.Adventure = { open: a => { api = a; applyPaint(a.state()); showMap(homeIsle(a.state())); }, applyPaint, settle, decorate, worn: S => wornNow(S && S.adv), _q: () => curQ };
})();
