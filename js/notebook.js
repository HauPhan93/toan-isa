/* Toán ISA — "Sổ tay toán học" (user, 2026-12-23: "thêm sổ tay toán học ở vị trí hợp lý để bé nào học tới đâu sẽ có nơi để
 * kiểm tra lại, ko mở trước nếu bé chưa học tới").
 *
 * One page per lesson, written by the app as the child learns: a page opens once the child has gone through the lesson's
 * Khám phá cards or finished a practice of it (lessons done before the notebook existed count too). Pages not reached yet
 * show only a lock. A page holds the lesson's own cards (text + picture), and a few quick questions with the answer
 * hidden, so the child can check what it remembers.
 *
 *   Notebook.open(api, { grade, sem, back })   the notebook at a grade and term
 *   Notebook.peek(api, id)                     the page of one lesson over the practice screen (the question stays)
 *   Notebook.mark(S, id) → true when the page is new;  Notebook.has(S, id)
 * The pages the child opened are kept in state.nb = { lessonId: 'YYYY-MM-DD' }.
 */
(function () {
  'use strict';
  const L = U.L;
  const CSS = `
.nb-wrap { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 4px 18px calc(18px + var(--safe-b, 0px)); }
.nb-in { max-width: 1000px; margin: 0 auto; }
.nb-tabs { display: flex; gap: 6px; padding: 0 22px 0 58px; }
.nb-tab { flex: 0 1 112px; min-width: 0; height: 48px; border-radius: 16px 16px 0 0; background: color-mix(in srgb, var(--gc) 72%, #fff); color: #fff; font-size: 16px; font-weight: 900; white-space: nowrap; transition: transform .15s; transform: translateY(7px); text-shadow: 0 1px 2px rgba(0, 0, 0, .25); }
.nb-tab.on { background: var(--gc); transform: none; box-shadow: 0 -4px 10px rgba(0, 50, 60, .12); }
/* the book: a coloured cover, a sheet of squared paper and the wire binding down the left side */
.nb-book { position: relative; border-radius: 24px; padding: 10px 10px 14px 34px; background: var(--gc); box-shadow: var(--shadow), inset 0 -5px 0 rgba(0, 0, 0, .14); }
.nb-paper { position: relative; border-radius: 6px 18px 18px 6px; padding: 18px 20px 22px 40px; min-height: 420px; background-color: #FFFDF6;
  background-image: linear-gradient(#DCEBF2 1px, transparent 1px), linear-gradient(90deg, #DCEBF2 1px, transparent 1px); background-size: 24px 24px; box-shadow: 0 3px 0 #EFE7D2, 0 6px 0 #fff, 0 7px 3px rgba(0, 0, 0, .15); }
.nb-paper::before { content: ''; position: absolute; left: 28px; top: 0; bottom: 0; width: 2px; background: #F7B5BE; }
.nb-rings { position: absolute; left: 14px; top: 26px; bottom: 26px; width: 40px; z-index: 2; pointer-events: none;
  background: repeating-linear-gradient(180deg, transparent 0 9px, #8FA3AF 9px 11px, #F4F8FA 11px 14px, #8FA3AF 14px 17px, transparent 17px 34px); border-radius: 12px; mask: linear-gradient(90deg, transparent, #000 12% 88%, transparent); -webkit-mask: linear-gradient(90deg, transparent, #000 12% 88%, transparent); }
.nb-head { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; flex-wrap: wrap; }
.nb-isa { width: 74px; flex: none; } .nb-isa .viz-mascot, .nb-isa .viz-mascot svg { width: 100% !important; height: auto !important; min-width: 0 !important; display: block; }
.nb-count { flex: 1 1 200px; font-size: 17px; font-weight: 800; color: var(--ink-2); } .nb-count b { display: block; font-size: 23px; color: var(--ink); }
.nb-bar { height: 12px; border-radius: 6px; background: #E3EEF0; overflow: hidden; margin-top: 6px; max-width: 340px; } .nb-bar i { display: block; height: 100%; border-radius: 6px; background: var(--gc); }
.nb-sem { display: flex; gap: 4px; padding: 4px; border-radius: 22px; background: #E9F1F3; } .nb-sem button { height: 44px; padding: 0 16px; border-radius: 18px; font-size: 16px; font-weight: 800; color: var(--ink-2); white-space: nowrap; } .nb-sem button.on { background: var(--gc); color: #fff; }
.nb-topic { margin: 18px 0 8px; font-size: 19px; font-weight: 900; color: var(--ink); display: flex; align-items: center; gap: 8px; }
.nb-topic small { font-size: 14px; font-weight: 800; color: var(--ink-2); margin-left: auto; white-space: nowrap; }
.nb-pages { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; }
.nb-page { position: relative; text-align: left; padding: 10px 14px 10px 18px; min-height: 76px; border-radius: 6px 14px 14px 6px; background: #fff; box-shadow: inset 6px 0 0 var(--gc), 0 2px 8px rgba(20, 60, 80, .16); display: flex; flex-direction: column; gap: 2px; color: var(--ink); }
.nb-page:active { transform: scale(.98); }
.nb-page .bk { font-size: 13px; font-weight: 800; color: var(--ink-2); display: flex; justify-content: space-between; } .nb-page .tt { font-size: 16px; font-weight: 800; line-height: 1.25; }
.nb-page.lock { background: rgba(233, 240, 242, .85); box-shadow: inset 0 0 0 2px #D3DFE3; color: #6B828E; } .nb-page.lock .tt { font-weight: 700; }
.nb-page.new::after { content: '${L('Mới', 'New')}'; position: absolute; right: 8px; bottom: 8px; padding: 1px 9px; border-radius: 10px; background: #F47A2A; color: #fff; font-size: 12px; font-weight: 900; }
.nb-empty { text-align: center; padding: 14px 10px 4px; font-size: 18px; font-weight: 800; color: var(--ink-2); }
/* a page */
.nb-title { margin: 0; font-size: 27px; font-weight: 900; line-height: 1.2; color: var(--ink); } .nb-title small { display: block; font-size: 15px; font-weight: 800; color: var(--ink-2); margin-bottom: 2px; }
.nb-note { position: relative; margin: 14px 0; padding: 14px 16px; border-radius: 16px; background: #fff; box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--gc) 38%, #fff), 0 3px 10px rgba(20, 60, 80, .09); }
.nb-note .tx { display: flex; gap: 12px; align-items: flex-start; } .nb-note .tx p { flex: 1; margin: 0; font-size: 21px; font-weight: 800; line-height: 1.4; white-space: pre-line; color: var(--ink); } .nb-note .say-btn { width: 46px; height: 46px; }
.nb-note .pic { margin-top: 8px; display: flex; justify-content: center; overflow-x: auto; } .nb-note .pic > .viz { width: 100%; max-width: 620px; }
.nb-q .pic { margin: 8px 0; display: flex; justify-content: center; overflow-x: auto; pointer-events: none; } .nb-q .pic > .viz { width: 100%; max-width: 460px; } .nb-q .pic svg { max-height: 190px; }
.nb-note .pic svg { max-height: 250px; }
.nb-check { margin-top: 18px; padding: 14px 16px 16px; border-radius: 16px; background: #FFF6DB; box-shadow: inset 0 0 0 2px #F5DC9A; }
.nb-check h3 { margin: 0 0 8px; font-size: 19px; font-weight: 900; color: #7A5600; }
.nb-q { padding: 12px 14px; margin-top: 8px; border-radius: 14px; background: #fff; font-size: 19px; font-weight: 800; color: var(--ink); } .nb-q .p { white-space: pre-line; } .nb-q .o { margin-top: 4px; font-size: 16px; color: var(--ink-2); }
.nb-q .show { margin-top: 8px; min-height: 44px; padding: 0 16px; border-radius: 14px; background: #E9F8F7; color: #0B6F6B; font-size: 16px; font-weight: 800; }
.nb-q .ans { margin-top: 8px; padding: 8px 12px; border-radius: 12px; background: #E3F7EC; color: #13693E; white-space: pre-line; font-size: 17px; animation: nbIn .3s ease both; } .nb-q .ans b { font-size: 21px; display: block; }
@keyframes nbIn { from { opacity: 0; transform: translateY(-6px); } }
.nb-nav { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 18px; }
.nb-turn { animation: nbTurn .38s ease both; transform-origin: left center; } @keyframes nbTurn { from { transform: perspective(1400px) rotateY(-24deg); opacity: .3; } }
.nb-peek { width: min(760px, 94vw) !important; max-width: none !important; max-height: 88vh; overflow-y: auto; }
.nb-pill { background: linear-gradient(180deg, #A07BFF, #7C5CE0) !important; box-shadow: 0 4px 0 #573BB4, 0 6px 14px rgba(0, 0, 0, .15) !important; animation: none !important; }
@media (max-width: 640px) {
  .nb-wrap { padding: 2px 8px calc(12px + var(--safe-b, 0px)); } .nb-tabs { padding: 0 10px 0 26px; gap: 4px; } .nb-tab { font-size: 14px; height: 44px; padding: 0 2px; }
  .nb-book { padding: 8px 8px 12px 20px; } .nb-rings { left: 6px; width: 28px; } .nb-paper { padding: 14px 12px 18px 26px; } .nb-paper::before { left: 17px; }
  .nb-pages { grid-template-columns: 1fr; } .nb-page { min-height: 62px; } .nb-title { font-size: 22px; } .nb-note .tx p { font-size: 18px; } .nb-note { padding: 12px; } .nb-isa { width: 56px; }
}
@media (prefers-reduced-motion: reduce) { .nb-turn, .nb-q .ans { animation: none; } }
`;
  function css() { if (!document.getElementById('nb-css')) { const st = document.createElement('style'); st.id = 'nb-css'; st.textContent = CSS; document.head.append(st); } }

  const pages = S => (S.nb && typeof S.nb === 'object' ? S.nb : (S.nb = {}));
  const has = (S, id) => !!(pages(S)[id] || (S.stars && S.stars[id] > 0) || (S.plays && S.plays[id] > 0));
  const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  function mark(S, id) { const fresh = !has(S, id); if (!pages(S)[id]) pages(S)[id] = stamp(); return fresh; }
  const dayText = s => { const m = /^(\d+)-(\d+)-(\d+)$/.exec(s || ''); return m ? `${+m[3]}/${+m[2]}/${m[1]}` : ''; };

  /* ---------- the list of pages ---------- */
  function open(api, o) {
    css(); api.stopSpeech();
    const S = api.state(), h = api.h;
    const grade = (o && o.grade) || S.grade || 1, sem = (o && o.sem) || (S.grade === grade && S.sem) || 1;
    const back = o && o.back, again = x => open(api, Object.assign({ grade, sem, back }, x));
    const color = api.gradeInfo[grade].color, g = api.gradeOf(grade);
    const topics = g ? api.topicsOf(g, sem) : [];
    const all = [].concat(...topics.map(t => t.lessons)), done = all.filter(l => has(S, l.id));
    const paper = h('div', { class: 'nb-paper' });
    const isa = h('div', { class: 'nb-isa' }, api.mascot(done.length ? 'happy' : 'think'));
    paper.append(h('div', { class: 'nb-head' }, isa,
      h('div', { class: 'nb-count' }, h('b', null, L(`Bé đã ghi ${done.length}/${all.length} trang`, `${done.length} of ${all.length} pages written`)),
        done.length ? L('Chạm vào một trang để xem lại bài.', 'Tap a page to look back at the lesson.') : L('Học xong bài nào, ISA ghi bài đó vào đây cho bé.', 'Each time you finish a lesson, ISA writes it here.'),
        h('div', { class: 'nb-bar' }, h('i', { style: { width: (all.length ? done.length / all.length * 100 : 0) + '%' } }))),
      h('div', { class: 'nb-sem' }, [1, 2].map(k => h('button', { class: k === sem ? 'on' : '', onclick: () => { if (k !== sem) { api.sfx.tap(); again({ sem: k }); } } }, L('Học kì ' + k, 'Term ' + k))))));
    const today = stamp();
    for (const t of topics) {
      const n = t.lessons.filter(l => has(S, l.id)).length;
      paper.append(h('div', { class: 'nb-topic' }, h('span', { 'aria-hidden': 'true' }, t.icon || '📘'), h('span', null, t.title), h('small', null, `${n}/${t.lessons.length} 📄`)));
      const grid = h('div', { class: 'nb-pages' });
      for (const l of t.lessons) {
        if (has(S, l.id)) {
          const st = S.stars[l.id] || 0;
          grid.append(h('button', { class: 'nb-page' + (pages(S)[l.id] === today ? ' new' : ''), onclick: () => { api.sfx.tap(); page(api, l.id, { grade, sem, back }); } },
            h('span', { class: 'bk' }, h('span', null, l.book || ''), h('span', { 'aria-label': `${st} ⭐` }, '⭐'.repeat(st))), h('span', { class: 'tt' }, l.title)));
        } else {
          grid.append(h('button', { class: 'nb-page lock', onclick: () => { api.sfx.tap(); api.toast(L('Bé học tới bài này thì trang sẽ mở nhé!', 'This page opens when you reach the lesson!')); } },
            h('span', { class: 'bk' }, h('span', null, l.book || ''), h('span', null, '🔒')), h('span', { class: 'tt' }, L('Chưa học tới', 'Not reached yet'))));
        }
      }
      paper.append(grid);
    }
    const tabs = h('div', { class: 'nb-tabs' }, [1, 2, 3, 4, 5].map(n => h('button', { class: 'nb-tab' + (n === grade ? ' on' : ''), style: { '--gc': api.gradeInfo[n].color }, onclick: () => { if (n !== grade) { api.sfx.tap(); open(api, { grade: n, back }); } } }, api.G(n))));
    show(api, L('Sổ tay toán học', 'My maths notebook'), L('Học tới đâu, ghi tới đó', 'It grows as you learn'), back ? api.backBtn(back) : api.homeBtn(), color, paper, tabs);
  }
  function show(api, title, sub, left, color, paper, tabs) {
    const h = api.h;
    const wrap = h('div', { class: 'nb-wrap' }, h('div', { class: 'nb-in', style: { '--gc': color } }, tabs || null, h('div', { class: 'nb-book' }, h('div', { class: 'nb-rings', 'aria-hidden': 'true' }), paper)));
    api.screen(api.topbar(title, sub, left, [api.coinPill()]), wrap);
  }

  /* ---------- one page ---------- */
  function notes(api, rec) {
    const h = api.h;
    return (rec.lesson.learn || []).map(c => {
      const say = h('button', { class: 'say-btn', 'aria-label': L('Đọc to', 'Read aloud'), html: api.SPEAKER_SVG });
      say.onclick = () => api.speak(c.speak || c.text, say);
      let pic = null;
      if (c.visual) { try { pic = api.viz(c.visual, { size: 'md', theme: 'paper', mode: 'learn' }); } catch (e) { pic = null; } }
      return h('div', { class: 'nb-note' }, h('div', { class: 'tx' }, h('p', null, c.text || ''), say), pic ? h('div', { class: 'pic' }, pic) : null);
    });
  }
  // quick questions with the answer hidden, with the picture when the question has one
  function quiz(api, rec) {
    const h = api.h, list = [], seen = new Set();
    let seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
    for (let i = 0; i < 40 && list.length < 3; i++) {
      try {
        const q = api.tidyQuestion(rec.lesson.gen(U.makeRng((seed = (seed * 1103515245 + 12345) >>> 0)), i % 8)), A = q && q.answer;
        if (!A || seen.has(q.prompt)) continue;
        const v = A.kind === 'number' ? api.prettyInput(String(A.value).replace('.', ',')) + (A.unit ? ' ' + A.unit : '')
          : (A.kind === 'choice' || A.kind === 'text') && A.options ? String(A.options[A.correct]) : A.kind === 'fraction' ? `${A.num}/${A.den}${A.unit ? ' ' + A.unit : ''}` : null;
        if (v == null) continue;
        seen.add(q.prompt); list.push({ q, v });
      } catch (e) { /* try another */ }
    }
    if (!list.length) return null;
    const box = h('div', { class: 'nb-check' }, h('h3', null, L('🧠 Bé còn nhớ không?', '🧠 Do you remember?')));
    list.forEach(({ q, v }) => {
      let pic = null;
      if (q.visual) { try { pic = api.viz(q.visual, { size: 'md', theme: 'paper' }); } catch (e) { pic = null; } }
      const A = q.answer, card = h('div', { class: 'nb-q' }, h('div', { class: 'p' }, q.prompt), pic ? h('div', { class: 'pic' }, pic) : null, A.options ? h('div', { class: 'o' }, A.options.join('   ·   ')) : null);
      const b = h('button', { class: 'show', onclick: () => { api.sfx.tap(); b.replaceWith(h('div', { class: 'ans' }, h('b', null, v), q.explain || '')); } }, L('Nghĩ xong rồi, xem đáp án 👀', 'I have an answer — show me 👀'));
      card.append(b); box.append(card);
    });
    return box;
  }
  function page(api, id, from) {
    css(); api.stopSpeech();
    const S = api.state(), h = api.h, rec = api.lessonOf(id);
    if (!rec || !has(S, id)) return open(api, from);
    const list = () => open(api, from);
    const color = api.gradeInfo[rec.grade.grade].color;
    const mine = [].concat(...rec.grade.topics.map(t => t.lessons)).filter(l => has(S, l.id)), at = mine.findIndex(l => l.id === id);
    const go = l => { api.sfx.tap(); page(api, l.id, Object.assign({}, from, { grade: rec.grade.grade, sem: api.lessonSem(l.id) })); };
    const st = S.stars[id] || 0, day = dayText(pages(S)[id]);
    const paper = h('div', { class: 'nb-paper nb-turn' },
      h('h2', { class: 'nb-title' }, h('small', null, [rec.lesson.book, rec.topic.title, day && L('ghi ngày ', 'written ') + day].filter(Boolean).join(' · ')), rec.lesson.title, st ? ' ' + '⭐'.repeat(st) : ''),
      ...notes(api, rec), quiz(api, rec),
      h('div', { class: 'nb-nav' },
        at > 0 ? h('button', { class: 'btn ghost', onclick: () => go(mine[at - 1]) }, L('◀ Trang trước', '◀ Page before')) : null,
        h('button', { class: 'btn', onclick: () => { api.sfx.tap(); api.practiceLesson(id); } }, L('Luyện lại bài này ✏️', 'Practise it again ✏️')),
        at < mine.length - 1 ? h('button', { class: 'btn ghost', onclick: () => go(mine[at + 1]) }, L('Trang sau ▶', 'Next page ▶')) : null));
    show(api, L('Sổ tay toán học', 'My maths notebook'), `${api.G(rec.grade.grade)} · ${rec.lesson.book || ''}`, api.backBtn(list), color, paper);
  }
  // over the practice screen: only the notes, the question stays where it was
  function peek(api, id) {
    css();
    const h = api.h, rec = api.lessonOf(id); if (!rec) return;
    const sh = api.sheet(h('h2', { class: 'nb-title' }, h('small', null, L('📒 Sổ tay', '📒 Notebook') + ' · ' + (rec.lesson.book || '')), rec.lesson.title), ...notes(api, rec),
      h('div', { class: 'nb-nav' }, h('button', { class: 'btn teal', onclick: () => { api.sfx.tap(); api.stopSpeech(); sh.close(); } }, L('Quay lại câu hỏi ▶', 'Back to the question ▶'))));
    sh.card.classList.add('nb-peek'); sh.card.style.setProperty('--gc', api.gradeInfo[rec.grade.grade].color);
  }
  window.Notebook = { open, page, peek, mark, has, css };
})();
