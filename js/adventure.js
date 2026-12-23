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
.adv-arena { position: relative; isolation: isolate; height: 190px; border-radius: 24px; overflow: hidden; box-shadow: var(--shadow);
  background: linear-gradient(180deg, #8FE3F2 0%, #C9F2F7 58%, #9BD873 58%, #7CC35A 100%); }
/* the characters are sized by the arena's height and keep their drawings' proportions (ISA 200 × 224, the Tangler
   172 × 176), so they match on every screen and stand below the battery and tangle bars (user, 2026-11-29) */
.adv-arena .isa { position: absolute; left: 7%; bottom: 6%; height: 66%; aspect-ratio: 200 / 224; width: auto; }
.adv-arena .isa > .viz, .adv-arena .isa svg { width: 100% !important; height: 100% !important; display: block; }
.adv-arena .mates { position: absolute; left: 2%; bottom: 6px; display: flex; flex-direction: column; gap: 4px; }
.adv-arena .mates .adv-pal { width: 34px; height: 34px; border-radius: 12px; font-size: 19px; }
.adv-arena .mates .adv-pal::before { top: -6px; height: 6px; } .adv-arena .mates .adv-pal::after { top: -10px; width: 7px; height: 7px; margin-left: -3.5px; }
.adv-arena .roi { position: absolute; right: 7%; bottom: 8%; height: 72%; aspect-ratio: 212 / 194; width: auto; }
.adv-arena .roi svg { height: 100%; width: 100%; }
.roi svg { width: 100%; height: auto; overflow: visible; display: block; }
.roi .body { transform-origin: 80px 156px; animation: advSquish 1.4s ease-in-out infinite; }
@keyframes advSquish { 50% { transform: scale(1.05, .95); } }
.roi .stk { animation: advStick 2.6s ease-in-out infinite; } @keyframes advStick { 50% { transform: translateY(-6px); } }
.roi .spk { transform-box: fill-box; transform-origin: center; animation: advTwinkle 2.2s ease-in-out infinite; } .roi .halo { animation: advHalo .9s ease-in-out infinite alternate; transform-origin: 80px 20px; } @keyframes advHalo { from { transform: rotate(-5deg); } to { transform: rotate(5deg); } }
@keyframes advSpin { to { transform: rotate(360deg); } }
.roi.calm .body { animation: advHappy 1s ease-in-out infinite; }
@keyframes advHappy { 50% { transform: translateY(-6px); } }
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
.adv-noel { position: relative; overflow: hidden; flex: none !important; background: linear-gradient(180deg, #14593A, #1F7A4D 60%, #E9F6EF) !important; }
.adv-noel h3 { text-align: center; color: #fff !important; font-size: 22px !important; } .adv-noel p { margin: 0; text-align: center; color: #EAFBEF; font-size: 15px; font-weight: 700; } .adv-noel .adv-paints { position: relative; }
.adv-noel .adv-paint { background: #FFFDF6; box-shadow: inset 0 0 0 2px #F3D9A0; } .adv-noel .adv-paint.on { background: #E3F7EC; box-shadow: inset 0 0 0 4px #FFC93C; }
.adv-flakes { position: absolute; inset: 0; pointer-events: none; } .adv-flakes i { position: absolute; top: -24px; color: #fff; opacity: .75; font-style: normal; animation: advSnow 8s linear infinite; }
@keyframes advSnow { to { transform: translate(26px, 760px) rotate(280deg); opacity: 0; } }
.adv-tonoel { align-self: center; background: linear-gradient(180deg, #E8475A, #C92B37); box-shadow: 0 6px 0 #8F1B25; min-height: 48px; font-size: 17px; }
@media (prefers-reduced-motion: reduce) { .adv-flakes { display: none; } }
.adv-shopisa { width: 150px; margin: 0 auto; }
.adv-spinhint { font-size: 13px; font-weight: 700; color: #5B7480; text-align: center; margin-top: 4px; white-space: nowrap; }
.roi .f-hit, .roi .f-laugh { display: none; } .roi.taunt .f-ok, .roi.hit .f-ok, .roi.dizzy .f-ok { display: none; } .roi.taunt .f-laugh { display: inline; } .roi.hit .f-laugh, .roi.dizzy .f-laugh { display: none; } .roi.hit .f-hit, .roi.dizzy .f-hit { display: inline; }
.roi .f-wink { opacity: 0; animation: advWinkB 6.5s step-end infinite; } .roi .f-main { animation: advWinkA 6.5s step-end infinite; } @keyframes advWinkA { 0% { opacity: 1; } 70% { opacity: 0; } 88% { opacity: 1; } } @keyframes advWinkB { 0% { opacity: 0; } 70% { opacity: 1; } 88% { opacity: 0; } }
.roi .swirl { transform-box: fill-box; transform-origin: center; animation: advSpin .7s linear infinite; }
.roi .pupil { animation: advPeer 3.4s ease-in-out infinite; } @keyframes advPeer { 0%, 40%, 100% { transform: none; } 50%, 85% { transform: translateX(-4px); } }
.roi .tuft { transform-origin: 80px 28px; animation: advTuft 1.4s ease-in-out infinite; } @keyframes advTuft { 50% { transform: rotate(9deg); } }
.roi .hl { transform-origin: 32px 88px; animation: advHandL 1.1s ease-in-out infinite; } @keyframes advHandL { 50% { transform: rotate(16deg); } }
.roi .hr { transform-origin: 128px 80px; animation: advHandR 1.1s ease-in-out -.3s infinite; } @keyframes advHandR { 50% { transform: rotate(-20deg); } }
.roi .yarn { transition: opacity .3s, transform .4s; transform-origin: 80px 76px; } .roi .kick { transform-origin: 104px 124px; animation: advKick 1.4s ease-in-out infinite; } @keyframes advKick { 50% { transform: rotate(-12deg); } }
.roi .yarn.off { opacity: 0; transform: scale(1.5) rotate(24deg); }
.adv-arena .scene { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
/* the round patch of ground under each of them (part of the character's box, so it stays under its feet at any size) */
.adv-arena .isa::before, .adv-arena .roi::before { content: ''; position: absolute; left: -28%; right: -28%; bottom: -5%; height: 20%; border-radius: 50%; background: radial-gradient(ellipse at 50% 40%, #E2F9BC, #BFE88F 70%); box-shadow: 0 5px 0 rgba(63, 130, 55, .45); z-index: -1; }
/* the purple maths stage of the user's character sheet, under Rối Số */
.adv-arena .roi::before { left: -8%; right: -8%; bottom: -10%; height: 34%; border-radius: 0; box-shadow: none; background: url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 300 74%22 preserveAspectRatio=%22none%22%3E%3Cpath d=%22M4 28V46C4 62 70 72 150 72S296 62 296 46V28z%22 fill=%22%23A98AD6%22 stroke=%22%237E62B0%22 stroke-width=%222.500%22/%3E%3Cpath d=%22M4 30V38C4 54 70 64 150 64S296 54 296 38V30z%22 fill=%22%23C3A9E6%22/%3E%3Cellipse cx=%22150%22 cy=%2228%22 rx=%22146%22 ry=%2225%22 fill=%22%23EBDCF6%22 stroke=%22%238E72BE%22 stroke-width=%222.500%22/%3E%3Cellipse cx=%22150%22 cy=%2227%22 rx=%22128%22 ry=%2219%22 fill=%22%23F7E6F3%22/%3E%3Cg stroke=%22%23fff%22 stroke-linecap=%22round%22 stroke-width=%228%22%3E%3Cpath d=%22M70 51v11M64 56.500h12M233 50l9 9M242 50l-9 9M104 60h12M186 60h12%22/%3E%3C/g%3E%3Cg stroke-linecap=%22round%22 stroke-width=%224%22%3E%3Cpath d=%22M70 51v11M64 56.500h12%22 stroke=%22%233BA3D4%22/%3E%3Cpath d=%22M104 60h12%22 stroke=%22%23F0788C%22/%3E%3Cpath d=%22M233 50l9 9M242 50l-9 9%22 stroke=%22%235C8FE0%22/%3E%3Cpath d=%22M186 60h12M192 55v.1M192 65v.1%22 stroke=%22%2376B83F%22/%3E%3C/g%3E%3Cg fill=%22%23FFD34E%22 stroke=%22%23fff%22 stroke-width=%222%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M150 54l2.600 5 5.600.7-4 4 1 5.500-5.200-2.700-5.200 2.700 1-5.500-4-4 5.600-.7z%22/%3E%3Cpath d=%22M32 43l2.600 5 5.600.7-4 4 1 5.500-5.200-2.700-5.200 2.700 1-5.500-4-4 5.600-.7z%22/%3E%3Cpath d=%22M268 43l2.600 5 5.600.7-4 4 1 5.500-5.200-2.700-5.200 2.700 1-5.500-4-4 5.600-.7z%22/%3E%3C/g%3E%3C/svg%3E") center / 100% 100% no-repeat; }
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
.adv-arena .roi.fin svg { animation: advFin 1s cubic-bezier(.3, .1, .6, 1) forwards; } @keyframes advFin { 45% { transform: translateY(-34px) rotate(200deg) scale(1.12); } 100% { transform: translateY(0) rotate(360deg) scale(1); } }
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
    if (!S.adv || typeof S.adv !== 'object') S.adv = { v: 113 };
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
    trau: { icon: '🐃', name: L('Trâu Tí', 'Little Ox'), power: L('Bong bóng đôi', 'Double bubble'), about: L('Câu đúng tới gỡ được 2 nút rối', 'Your next right answer undoes 2 tangles') },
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
  // Rewards are accessories for ISA (user, 2026-11-29: "phần thưởng nên là các phụ kiện của robot để nâng cấp"): a fixed
  // stop gives one, the shop sells a few more for ⭐, and the child chooses what ISA wears in its wardrobe — one per
  // slot. What ISA wears shows on every picture of ISA in the app, the home screen too. The pictures are drawn by
  // V.isaDraw (js/visuals.js), which places each one on ISA from every side.
  const ACC = [
    { id: 'star', slot: 'top', icon: '⭐', name: L('Ăng-ten sao', 'Star antenna'), from: 0 },
    // prescription glasses with clear lenses (user, 2026-11-29: "bỏ kính đen thay bằng kính cận")
    { id: 'glasses', slot: 'face', icon: '👓', name: L('Kính cận', 'Glasses'), from: 1 },
    { id: 'scarf', slot: 'neck', icon: '🧣', name: L('Khăn quàng đỏ', 'Red scarf'), from: 2 },
    // the wings became armour (user, 2026-11-29: "cánh gắn chưa phù hợp chuyển thành áo giáp bảo vệ"): shoulder pads,
    // side plates, a belt and a shield badge, leaving the ISA plate in view
    { id: 'armor', slot: 'armor', icon: '🛡️', name: L('Áo giáp bảo vệ', 'Guard armour'), from: 3 },
    { id: 'crown', slot: 'top', icon: '👑', name: L('Vương miện', 'Crown'), from: 4 },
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
    if (!A.paid || typeof A.paid !== 'object') A.paid = {};
    ISLANDS.forEach(isl => isl.stations.forEach((_, s) => { const k = keyOf(isl, s); if (!(A.cleared && A.cleared[k])) return; const was = paidFor(A, k), now = Math.max(was, starPay(isl, s)); topup += now - was; A.paid[k] = now; }));
    if (!refund && !topup && !reset) return null;
    S.coins = U.round((S.coins || 0) + refund + topup, 2);
    return { reset, refund, topup };
  }
  const SLOT_NAME = { top: L('đầu', 'head'), face: L('mặt', 'face'), neck: L('cổ', 'neck'), chest: L('ngực', 'chest'), back: L('lưng', 'back'), armor: L('thân', 'body'), wheels: L('chân', 'feet') };
  const accById = id => ACC.find(x => x.id === id);
  const NS = 'http://www.w3.org/2000/svg';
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
  const keyOf = (isl, s) => `g${isl.grade}s${s}`;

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
  // Rối Số, drawn after the user's own character sheet (2026-12-23): a plush ball of pink yarn with two curly loops on
  // top, a loose tail, short plush arms and legs, big teal eyes, rosy cheeks, one small round fang, and cream measuring
  // tapes criss-crossed round the body; number stickers and pastel sparkles float about it. Warm dark-brown outlines.
  // The tapes (class "yarn") are the tangles left: one comes off with every right answer. Faces: the cheeky grin with a
  // wink now and then (f-ok), laughing after a wrong answer (f-laugh), dizzy in the bubble (f-hit), smiling once fixed.
  let roiId = 0;
  const ROI = '#E96D9A', TAPE = '#F5E6C8';
  // each tape: its path (left to right, so the numbers read) and the side its ticks sit on
  const TAPES = [['M44 130Q82 66 124 20', -0.8, -0.6], ['M18 54Q80 24 142 50', 0, -1], ['M20 98Q80 134 140 92', 0, -1], ['M34 24Q70 72 122 128', 0.77, -0.64], ['M108 18Q136 66 122 126', 1, 0], ['M50 18Q24 66 40 126', -1, 0]];
  // the yarn: bundles of strands laid across each other (x0,y0 control x1,y1, how many, how far apart)
  const strands = (x0, y0, cx, cy, x1, y1, n, gap) => { const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; let d = ''; for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * gap, f = v => v.toFixed(1); d += `M${f(x0 + nx * o)} ${f(y0 + ny * o)}Q${f(cx + nx * o)} ${f(cy + ny * o)} ${f(x1 + nx * o)} ${f(y1 + ny * o)}`; } return d; };
  const BUNDLES = [strands(16, 92, 80, 60, 144, 92, 20, 6.4), strands(30, 20, 96, 30, 140, 92, 8, 6.4), strands(18, 74, 40, 120, 104, 136, 8, 6.4), strands(60, 14, 34, 50, 22, 92, 6, 6.4), strands(66, 138, 118, 126, 138, 84, 5, 6.4)];
  const sparkle = (x, y, r, c, dl) => `<path class="spk" style="animation-delay:${dl}s" d="M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}z" fill="${c}" stroke="#fff" stroke-width="1"/>`;
  const sticker = (t, x, y, px, c, rot, dl) => `<g class="stk" style="animation-delay:${dl}s"><g transform="translate(${x} ${y}) rotate(${rot})" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="${px}" text-anchor="middle" stroke-linejoin="round"><text y="${px * 0.36}" stroke="#7B5A86" stroke-opacity=".35" stroke-width="10" fill="none" transform="translate(0 1.5)">${t}</text><text y="${px * 0.36}" stroke="#fff" stroke-width="8" fill="#fff">${t}</text><text y="${px * 0.36}" fill="${c}">${t}</text></g></g>`;
  function roiSvg(calm, hp) {
    const id = 'roi' + (++roiId), INK = '#5B2434', DK = '#C24A78', LT = '#F7A3C2';
    const cord = (d, w, cls) => `<g${cls ? ` class="${cls}"` : ''} fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${INK}" stroke-width="${w + 4}"/><path d="${d}" stroke="${ROI}" stroke-width="${w}"/><path d="${d}" stroke="${LT}" stroke-width="${w * 0.28}" transform="translate(${-w * 0.17} ${-w * 0.17})"/></g>`;
    // plush limbs: a thick sleeve with a hand (fingers) or a foot, all outlined together, with a few yarn lines
    const limb = (cls, d, w, ends, lines) => `<g class="${cls}" stroke-linecap="round" stroke-linejoin="round"><g fill="${INK}" stroke="${INK}"><path d="${d}" fill="none" stroke-width="${w + 5}"/>${ends(2.5)}</g><g fill="${ROI}" stroke="${ROI}"><path d="${d}" fill="none" stroke-width="${w}"/>${ends(0)}</g><path d="${lines}" fill="none" stroke="${DK}" stroke-width="1.6" opacity=".75"/></g>`;
    const hand = (x, y, a) => o => `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="${7.5 + o}" stroke="none"/><path d="M-4 -5L-8 -13M0 -6L-.5 -16M4.5 -5L7.5 -13.5M7 1L13 -2" fill="none" stroke-width="${6 + o * 2}"/></g>`;
    const foot = (x, y, a) => o => `<ellipse cx="${x}" cy="${y}" rx="${13 + o}" ry="${8 + o}" stroke="none" transform="rotate(${a} ${x} ${y})"/>`;
    const eye = (x, look) => `<ellipse cx="${x}" cy="70" rx="15" ry="17" fill="#fff" stroke="${INK}" stroke-width="2.6"/><g class="pupil"><circle cx="${x + look}" cy="73" r="10.5" fill="#2F95A6"/><circle cx="${x + look}" cy="75" r="8" fill="#5FC3CC"/><circle cx="${x + look}" cy="73" r="6.2" fill="#1D2A3A"/><circle cx="${x + look - 3.5}" cy="68.5" r="3.6" fill="#fff"/><circle cx="${x + look + 3.5}" cy="78" r="1.7" fill="#fff"/></g>`;
    const brow = (d) => `<path d="${d}" fill="#4A1E28" stroke="#4A1E28" stroke-width="1.5" stroke-linejoin="round"/>`;
    const line = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w || 4}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const mouth = (key, d, tongue, fang) => `<clipPath id="${id}m${key}"><path d="${d}"/></clipPath><path d="${d}" fill="#5A1628"/><g clip-path="url(#${id}m${key})">${tongue}${fang ? `<path d="${fang}" fill="#fff" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` : ''}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    const swirl = x => `<circle cx="${x}" cy="71" r="14" fill="#fff" stroke="${INK}" stroke-width="2.6"/><path class="swirl" d="M${x} 71c2-3.5 7-.5 4.5 4.5s-11 3.5-11-3.5 8.5-12 14.5-6.5" fill="none" stroke="#2F6E86" stroke-width="2.8" stroke-linecap="round"/>`;
    const grin = 'M54 92Q82 106 110 86Q110 119 85 120Q60 119 54 92z', laugh = 'M54 88Q80 95 106 88Q106 120 80 121Q54 120 54 88z';
    const tongue = '<ellipse cx="84" cy="121" rx="17" ry="11" fill="#EE6C80"/>', shut = x => line(`M${x - 11} 72Q${x} 58 ${x + 11} 72`, 4.4);
    const face = calm
      ? `${shut(60)}${shut(100)}${mouth('c', 'M62 90Q80 97 98 90Q97 111 80 112Q63 111 62 90z', '<ellipse cx="80" cy="113" rx="11" ry="8" fill="#EE6C80"/>', '')}`
      : `<g class="f-ok"><g class="f-main">${eye(59, 3)}${eye(101, -3)}${brow('M39 47Q58 48 74 63Q75 66 71 66Q56 57 40 54Q36 50 39 47z')}${brow('M121 47Q102 48 86 63Q85 66 89 66Q104 57 120 54Q124 50 121 47z')}${mouth('a', grin, tongue, 'M64 92Q65 104 69.5 106Q74.5 107 76.5 96z')}</g>
        <g class="f-wink">${eye(59, 4)}${brow('M39 47Q58 48 74 60Q75 63 71 63Q56 55 40 54Q36 50 39 47z')}${line('M88 66L112 72L90 79', 4.4)}${brow('M120 52Q104 50 88 58Q86 61 90 61Q104 56 119 58Q123 55 120 52z')}${line('M62 101Q88 112 106 92Q109 89 111 91', 4.4)}<path d="M90.5 104.8Q91.5 111.5 95 112Q99 112 99.5 101z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g></g>
        <g class="f-laugh">${shut(60)}${shut(100)}${brow('M44 50Q56 44 70 49Q72 53 68 53Q56 50 46 55Q42 53 44 50z')}${brow('M116 50Q104 44 90 49Q88 53 92 53Q104 50 114 55Q118 53 116 50z')}${mouth('b', laugh, '<ellipse cx="80" cy="121" rx="17" ry="11" fill="#EE6C80"/>', 'M61 88Q62 101 66.5 103Q71.5 104 74 90z')}</g>
        <g class="f-hit">${cord('M32 40q-13 13-6 26t-5 26', 3)}${cord('M127 38q14 12 7 27t6 24', 3)}<ellipse cx="80" cy="52" rx="42" ry="24" fill="#8C7BC8" opacity=".38"/>${swirl(60)}${swirl(100)}${line('M46 54Q56 46 68 50M114 54Q104 46 92 50', 3.6)}${line('M58 103q5.5-8 11 0t11 0 11 0 11 0', 4)}
          <g class="halo"><ellipse cx="80" cy="20" rx="44" ry="8" fill="none" stroke="#F6C94C" stroke-width="2.5" stroke-dasharray="9 7" opacity=".9"/></g>${sparkle(38, 17, 8, '#FFD34E', 0)}${sparkle(122, 23, 7, '#FFD34E', 0.3)}${sparkle(84, 10, 6, '#FF9EC4', 0.6)}</g>`;
    const stk = calm ? sticker(1, -4, 62, 26, '#F5A021', -14, 0) + sticker(2, 22, 14, 26, '#22AE98', -8, -0.5) + sticker(3, 138, 14, 26, '#E0479B', 8, -1) + sticker(4, 168, 84, 26, '#8E6CD9', 14, -1.5)
      : sticker('?', 22, 4, 28, '#8E6CD9', -10, 0) + sticker(1, -6, 50, 28, '#F5A021', -16, -0.8) + sticker(3, 142, 8, 28, '#22AE98', 10, -1.4) + sticker(5, 164, 116, 28, '#E0479B', 10, -2) + sticker('+', -10, 152, 22, '#3BA3D4', -12, -1.1) + sticker('÷', 156, 150, 22, '#76B83F', 12, -0.4);
    const tapes = calm ? '' : `<g clip-path="url(#${id}c)">` + TAPES.slice(0, hp == null ? 4 : Math.min(TAPES.length, hp)).map(([d, nx, ny], k) => `<g class="yarn" data-k="${k}" fill="none"><path d="${d}" stroke="${INK}" stroke-opacity=".3" stroke-width="15" transform="translate(0 2)"/><path d="${d}" stroke="#8A5A48" stroke-width="13.5"/><path id="${id}t${k}" d="${d}" stroke="${TAPE}" stroke-width="11"/><path d="${d}" stroke="#7A5240" stroke-width="3" stroke-dasharray=".9 3" transform="translate(${nx * 3.8} ${ny * 3.8})"/><text font-family="Fredoka, Nunito, sans-serif" font-weight="600" font-size="7" fill="#7A5240" dy="4.2" word-spacing="9"><textPath href="#${id}t${k}" startOffset="${7 + k * 3}">1 2 3 4 5 6 7 8</textPath></text></g>`).join('') + '</g>';
    const yarnBall = BUNDLES.map((d, k) => `<g fill="none"><path d="${d}" stroke="#A93A66" stroke-width="7.6"/><path d="${d}" stroke="${k % 2 ? '#EE7BA5' : ROI}" stroke-width="5.2"/><path d="${d}" stroke="${LT}" stroke-width="1.3" stroke-opacity=".75" transform="translate(-.6 -1.3)"/></g>`).join('');
    return `<svg viewBox="-26 -24 212 194" aria-hidden="true"><defs><radialGradient id="${id}g" cx=".34" cy=".24" r=".88"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#8E2450" stop-opacity=".06"/><stop offset="1" stop-color="#7A1E48" stop-opacity=".5"/></radialGradient><clipPath id="${id}c"><circle cx="80" cy="76" r="56"/></clipPath></defs>
      <ellipse cx="82" cy="160" rx="50" ry="6" fill="#4A2A6A" opacity=".22"/>
      ${calm ? '' : '<g fill="none" stroke-linecap="round" stroke-width="7" opacity=".5"><path d="M-10 78Q-4 34 26 12" stroke="#FFD98A"/><path d="M132 14Q152 30 160 56" stroke="#9BE5D0"/><path d="M168 78Q170 100 160 122" stroke="#F3B5E4"/></g>'}
      <g class="body">${cord('M44 120q-14 2-13 12 2 9 11 6 7-4 0-8', 4.5, 'tail')}
      ${limb('leg', 'M60 126L56 146', 15, foot(52, 151, 0), 'M50 136q6 3 12 1M46 150q5 3 11 2')}${limb('leg kick', 'M104 124L117 139', 15, foot(124, 143, -38), 'M104 132q6 1 11-4M120 146q5-1 9-6')}
      ${limb('hand hl', 'M30 88Q12 96 8 112', 12, hand(5, 118, 196), 'M20 90q4 3 5 8M12 98q4 2 7 7')}${limb('hand hr', 'M130 80Q146 74 150 56', 12, hand(152, 48, 10), 'M138 72q1 5 6 8M144 62q4 3 9 3')}
      <g class="tuft">${cord('M88 26C84 6 98-10 109-3C118 4 110 16 102 11', 6)}${cord('M72 26C56 12 50-10 64-15C78-18 82-1 71 0C64 1 61-5 65-8', 6)}</g>
      <g clip-path="url(#${id}c)"><circle cx="80" cy="76" r="56" fill="${ROI}"/>${yarnBall}</g>${tapes}
      <circle cx="80" cy="76" r="56" fill="url(#${id}g)" stroke="${INK}" stroke-width="3"/>
      <g fill="#F48B82"><ellipse cx="40" cy="91" rx="10" ry="7" opacity=".85"/><ellipse cx="121" cy="89" rx="10" ry="7" opacity=".85"/></g><path d="M36 93l3-5M41 93l3-5M117 91l3-5M122 91l3-5" stroke="#D9605F" stroke-width="1.6" stroke-linecap="round"/>${face}</g>
      ${stk}${sparkle(4, 20, 7, '#FFD34E', 0)}${sparkle(170, 78, 6, '#B79BEA', 0.5)}${sparkle(128, -14, 6, '#FFD34E', 0.9)}${sparkle(0, 92, 5, '#7FD6D2', 1.3)}${sparkle(164, 32, 5, '#FF9EC4', 0.7)}</svg>`;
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

  // the place where ISA meets the Tangler: sky with sun and drifting clouds, two rows of hills, a meadow with flowers and
  // (the round patches of ground under the characters are in the stylesheet)
  function sceneSvg() {
    const cl = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse cx="0" cy="8" rx="36" ry="11"/><circle cx="-13" cy="2" r="13"/><circle cx="7" cy="-4" r="17"/><circle cx="24" cy="4" r="11"/></g>`;
    const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-3" y="0" width="6" height="16" fill="#8A5A2B"/><circle cy="-8" r="16" fill="#3FA34D"/><circle cx="-5" cy="-13" r="7" fill="#7DD06A"/></g>`;
    const fl = [[36, 226, '#FF7FA8'], [70, 288, '#fff'], [292, 276, '#FFD23C'], [330, 236, '#FF7FA8'], [262, 224, '#fff'], [560, 286, '#fff'], [430, 290, '#FFD23C'], [585, 230, '#B79CFF'], [206, 292, '#B79CFF']];
    return `<svg class="scene" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="advSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5CC8EE"/><stop offset=".55" stop-color="#C6F1F8"/><stop offset="1" stop-color="#FDF6D8"/></linearGradient><linearGradient id="advMead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A5E27F"/><stop offset="1" stop-color="#5FB650"/></linearGradient><radialGradient id="advSun"><stop offset="0" stop-color="#FFF6C2"/><stop offset=".35" stop-color="#FFE98A"/><stop offset="1" stop-color="#FFE98A" stop-opacity="0"/></radialGradient></defs>
      <rect width="600" height="300" fill="url(#advSky)"/><circle cx="300" cy="66" r="74" fill="url(#advSun)"/>
      <g class="drift" opacity=".95">${cl(120, 78, 0.9)}${cl(420, 50, 0.75)}</g><g class="drift b" opacity=".7">${cl(250, 112, 0.5)}${cl(540, 96, 0.6)}</g>
      <path d="M0 190Q70 120 160 166T330 150T480 160T600 136V300H0z" fill="#8FD3C4" opacity=".85"/><path d="M0 206Q110 150 220 194T430 186T600 180V300H0z" fill="#7CCB86"/>
      ${tree(24, 190, 0.8)}${tree(322, 186, 0.7)}${tree(350, 190, 0.55)}${tree(584, 182, 0.9)}
      <path d="M0 214Q150 196 300 210T600 204V300H0z" fill="url(#advMead)"/>
      ${fl.map(([x, y, c]) => `<g><path d="M${x} ${y}v8" stroke="#3F8F3A" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4.4" fill="${c}"/><circle cx="${x}" cy="${y}" r="1.8" fill="#FFB020"/></g>`).join('')}</svg>`;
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
      else if (k === nextS) { const r = el('div', 'adv-roiwait'); r.innerHTML = roiSvg(false); r.style.left = (st.at[0] + 8) + '%'; r.style.top = (st.at[1] - 5) + '%'; map.append(r); }
    });
    const at = isl.stations[nextS < 0 ? isl.stations.length - 1 : nextS].at;
    const rover = el('div', 'adv-rover isa-walk'); rover.append(api.mascot(nextS < 0 ? 'cheer' : 'happy'));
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
        h('b', { style: { display: 'block', color: 'var(--ink)', fontSize: '17px' } }, `${L('Phụ kiện', 'Accessories')} ${own.length}/${ACC.filter(x => !x.event || eventOn(x.event) || own.includes(x.id)).length} ` + own.map(id => accById(id).icon).join('')),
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
    const roi = el('div', 'roi'); roi.innerHTML = roiSvg(false);
    const line = L(`Hi hi! Tớ là Rối Số. Tớ đã làm rối ${st.hp} chỗ ở trạm "${tp ? tp.title : ''}". Bé gỡ được không nào?`, `Hee hee! I'm a Tangler. I tangled ${st.hp} things at "${tp ? tp.title : ''}". Can you fix them?`);
    const card = h('div', { class: 'card adv-end' }, roi, h('h2', null, `${L('Trạm', 'Stop')} ${s + 1} · ${(tp && tp.icon) || ''}`), h('p', null, line),
      !adv().cleared[keyOf(isl, s)] ? h('p', { style: { color: '#B7791F' } }, L(`Phần thưởng: +${starPay(isl, s)} ⭐`, `Reward: +${starPay(isl, s)} ⭐`)) : null,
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
    arena.innerHTML = sceneSvg(); arena.style.setProperty('--roi', st.color);
    // ISA is an actor here (js/isa3d.js): it stands half turned towards the Tangler and plays its gestures
    const isa = el('div', 'isa'), actor = window.Isa3D ? Isa3D.make({ mood: 'happy', S: api.state(), act: true, face: 0.42 }) : null;
    isa.append(actor || api.mascot('happy'));
    const play = name => { if (actor) actor.isa.play(name); };
    const roi = el('div', 'roi'); roi.innerHTML = roiSvg(false, st.hp);
    const hpBar = el('div', 'adv-hp'); for (let k = 0; k < st.hp; k++) hpBar.append(el('i', null, '🌀'));
    const batBar = el('div', 'adv-bat'); for (let k = 0; k < 5; k++) batBar.append(el('i'));
    const mates = el('div', 'mates'); A.pals.forEach(id => mates.append(palEl(id)));
    arena.append(isa, mates, roi, hpBar, batBar);
    const fx = window.BattleFx ? BattleFx.make(arena) : null;
    const say = (text, ms) => { arena.querySelectorAll('.adv-say').forEach(e => e.remove()); const b = el('div', 'adv-say', text); arena.append(b); later(() => b.remove(), ms || 2200); };
    const drawBars = () => { [...hpBar.children].forEach((e, k) => { const g = k >= hp; if (g && !e.classList.contains('gone')) e.classList.add('pop'); e.classList.toggle('gone', g); }); [...batBar.children].forEach((e, k) => { const g = k >= bat; if (g && !e.classList.contains('empty')) e.classList.add('pop'); e.classList.toggle('empty', g); }); roi.querySelectorAll('.yarn').forEach((e, k) => e.classList.toggle('off', k >= hp)); };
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
          if (last) later(() => { roi.classList.remove('hit'); roi.classList.add('fin'); if (fx) fx.finale(p.roi, TAPE); play('joy'); api.sfx.win(); }, 720);
          if (last) later(() => { roi.innerHTML = roiSvg(true); roi.classList.remove('fin', 'dizzy'); roi.classList.add('calm'); }, 1780);
        }, ms);
      }, CH);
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
      const blocked = shield, p = spots(), ms = fx ? fx.toss(p.roi, p.isa, ROI, blocked) : 100;
      flag(roi, 'taunt', 1500);
      later(() => { play(blocked ? 'look' : 'hurt'); }, ms);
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
      const S = api.state();
      // a stop pays its stars once
      if (!A.paid || typeof A.paid !== 'object') A.paid = {};
      const pay = first ? starPay(isl, s) : 0;
      if (first) A.paid[keyOf(isl, s)] = pay;
      S.coins += pay;
      const gift = st.pal && !A.pals.includes(st.pal) ? st.pal : null;
      if (gift) A.pals.push(gift);
      api.save();
      const roi2 = el('div', 'roi calm'); roi2.innerHTML = roiSvg(true);
      const last = s === isl.stations.length - 1;
      const text = gift
        ? L(`Rối Số hết rối rồi! Bạn ấy hóa thành ${PALS[gift].name}, bạn đồng hành mới của ISA!`, `The Tangler is all untangled and turns into ${PALS[gift].name}, ISA's new robot friend!`)
        : L('Rối Số hết rối rồi! Các con số đã trở về đúng chỗ.', 'The Tangler is untangled! The numbers are back in place.');
      const hero = el('div', 'adv-morph'); hero.append(roi2);
      if (gift) later(() => { hero.classList.add('poof'); later(() => { hero.innerHTML = ''; hero.classList.remove('poof'); const pe = palEl(gift, true); pe.classList.add('born'); hero.append(pe); }, 450); }, 1400);
      const card = h('div', { class: 'card adv-end' }, hero, h('h2', null, L('Gỡ rối thành công! 🎉', 'All fixed! 🎉')), h('p', null, text),
        h('p', { style: { color: '#B7791F' } }, pay ? `+${pay} ⭐` : L('Bé đã nhận sao của trạm này rồi. Qua trạm mới hoặc làm bài kiểm tra để có thêm ⭐ nhé!', 'You already have this stop\'s stars. Fix a new stop or take a test for more ⭐!')),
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
      const how = worn ? L('✓ Đang đeo · chạm để tháo', '✓ Wearing · tap to take off') : has ? L('Chạm để đeo', 'Tap to wear')
        : x.price ? `${x.price} ⭐` : L(`Gỡ rối trạm ${x.from + 1}`, `Fix stop ${x.from + 1}`);
      const b = h('button', { class: 'adv-paint' + (worn ? ' on' : '') + (has || x.price ? '' : ' locked') }, mini, `${x.icon} ${x.name}`, h('span', { class: 'price' }, how), h('span', { class: 'slot' }, `(${SLOT_NAME[x.slot]})`));
      b.onclick = () => {
        if (worn) { delete A.wear[x.slot]; api.sfx.tap(); api.save(); return showShop(iIdx); }
        if (!has) {
          if (!x.price) { api.toast(L(`Bé gỡ rối trạm ${x.from + 1} để nhận ${x.name} nhé!`, `Fix stop ${x.from + 1} to get the ${x.name}!`)); return; }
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

  window.Adventure = { open: a => { api = a; applyPaint(a.state()); showMap(0); }, applyPaint, settle, decorate, worn: S => wornNow(S && S.adv), _q: () => curQ };
})();
