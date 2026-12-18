/* Times tables, pyramids and long division off the beaten path: node modes-misc.js ../index.html
   a. damaged times-table and long-division data in a save: the page still loads, every screen opens, the data is tidied
   b. keyboard only (digits, Backspace, r, Enter) through a drill, pyramids and long division; Check with nothing typed
   c. two devices, one kid: a drill on one and long division on the other are both kept (the save service merges them),
      and a save that arrives from the other device in the middle of a drill does no harm
   d. the parent's Reset to this assessment keeps the times tables, long division and the block-minutes setting
   e. after a reload the map and the pickers pick up where she was
   f. a fact turns fast after 3 right in a row, and a fact missed every time is tricky, on the chart
   g. pyramids: for every choice of tables they are right, Missing bricks can always be worked out and needs dividing
   h. long division: Help at each level, the nudge after 40 seconds, more digits than the box, the last kind, a new player
   Mock save service only. */
const puppeteer = require('puppeteer-core');
const path = require('path');
const { create } = require('./mockcloud.js');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const arg = process.argv[2] || '../index.html';
const F = /^https?:/.test(arg) ? arg : 'file:///' + path.resolve(arg).split(String.fromCharCode(92)).join('/');
const wait = ms => new Promise(r => setTimeout(r, ms));
let n = 0, failed = 0;
const check = (ok, what) => { n++; if (!ok) { failed++; console.log('  FAIL', what); } };
const until = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await wait(60); } return false; };
const BAD = /undefined|NaN|\[object|Infinity/;
const LAPTOP = { width: 1280, height: 720 }, PHONE = { width: 390, height: 664, isMobile: true, hasTouch: true };

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--mute-audio', '--disable-speech-api', '--disable-gpu'] });
  const errs = [];
  const newPage = async (mock, vp, tag, fast = true) => { const p = await browser.newPage();
    p.on('pageerror', e => errs.push(tag + ' pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR_/.test(m.text())) errs.push(tag + ' console: ' + m.text()); });
    await p.setViewport(vp); await mock.attach(p);
    await p.evaluateOnNewDocument(fast => { window.__mwNoTut = true; window.__mwNoSmooth = true; if (fast) window.__mwFast = true; }, fast);
    await p.goto(F); return p; };
  const pick = async (p, name) => { await until(() => p.evaluate(() => { const b = document.querySelector('#kids button'); return !!b && !b.disabled; }));
    await p.evaluate(nm => [...document.querySelectorAll('#kids button')].find(b => b.textContent.includes(nm)).click(), name); await until(() => p.evaluate(() => !document.querySelector('#hub').hidden)); };
  const tap = async (p, sel) => { const e = await p.$(sel); if (!e) return false; await e.click(); await wait(40); return true; };
  const idle = p => until(() => p.evaluate(() => window.__mw.net.idle()), 8000);
  const ttState = p => p.evaluate(() => { const T = window.__mw.TT; return T ? { kind: T.kind || 'facts', phase: T.phase, a: T.cur && T.cur.a, b: T.cur && T.cur.b, k: T.cur && T.cur.k, tries: T.cur && T.cur.tries, pyr: T.pyr ? { v: T.pyr.v, sel: T.pyr.sel } : null } : null; });
  const ldState = p => p.evaluate(() => { const L = window.__mw.LD; if (!L || !L.P) return null; const s = L.P.steps[L.si], d = window.__mw.saves[window.__mw.player].ld; return { phase: L.phase, op: s.op, ans: s.ans, q: s.q, r: s.r, si: L.si, i: L.i, lv: d.lv, un: d.un, cs: d.cs, N: L.P.N, v: L.P.v }; });
  const ldRight = s => s.op === 'A' ? (s.r ? `${s.q}r${s.r}` : String(s.q)) : String(s.ans);
  /* plays the long-division problem on screen to its end with no mistakes, by taps or by the keyboard */
  const ldSolve = async (p, how) => { for (let k = 0; k < 600; k++) { const s = await ldState(p); if (!s) return null; if (s.phase === 'done' || s.phase === 'end') return s; if (s.phase !== 'ask') { await wait(25); continue; }
    const a = ldRight(s); if (how === 'keys') { await p.keyboard.type(a); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); } else { for (const d of a) await tap(p, `#ldAns .key[data-k="${d}"]`); await tap(p, '#ldCheck'); await tap(p, '#ldCheck'); } await wait(30); } return null; };
  /* plays the facts drill on screen to its end; miss(k) says whether to miss that fact on its first try */
  const ttSolve = async (p, how, miss) => { for (let k = 0; k < 900; k++) { const s = await ttState(p); if (!s || s.phase === 'end') return true; if (s.phase !== 'ask') { if (how === 'keys' && s.phase === 'done') await p.keyboard.press('Enter'); else await wait(40); continue; }
    const right = String(s.a * s.b), a = miss && miss(s) && !s.tries ? String(s.a * s.b + 1) : right;
    if (how === 'keys') { await p.keyboard.type(a); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); } else { for (const d of a) await tap(p, `#ttAns .key[data-k="${d}"]`); await tap(p, '#ttCheck'); await tap(p, '#ttCheck'); } await wait(30); } return false; };
  const pyrSolve = async (p, how) => { for (let k = 0; k < 900; k++) { const s = await ttState(p); if (!s || s.phase === 'end') return true; if (s.phase !== 'ask') { await wait(40); continue; }
    const a = String(s.pyr.v[s.pyr.sel]); if (how === 'keys') { await p.keyboard.type(a); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); } else { for (const d of a) await tap(p, `#ttAns .key[data-k="${d}"]`); await tap(p, '#ttCheck'); await tap(p, '#ttCheck'); } await wait(30); } return false; };
  const setLd = (p, o) => p.evaluate(o => { const m = window.__mw; m.saves[m.player].ld = Object.assign({ t: Date.now(), un: 0, lv: 1, cs: 0, h: [] }, o); }, o);

  /* a. damaged data */
  { const mock = create();
    mock.store.charlie = { rev: 3, state: { cur: 5, tt: 'nope', ld: 5 } };
    mock.store.riley = { rev: 2, state: { cur: 1, tt: { f: { '7x8': 'bad', '99x1': { r: 1 }, '8x7': { r: 1 }, '3x4': { r: 2, w: 1, s: 2, t: 5, ms: 100 }, x: null }, h: 'no' }, ld: { un: 99, lv: -3, cs: 'a', h: [null, 4, { t: 1, st: 77, n: 4, clean: 1, ms: 5, miss: null }] } } };
    mock.store.yan = { rev: 1, state: { cur: 0, tt: { f: null, h: [null, { t: 1 }, { t: 2, tabs: 'x' }, { t: 3, tabs: [7, 'a', null, 44], n: 10, ok: 10, ms: 5000 }, { t: 4, tabs: [3], kind: 'pyr', pk: 'zzz', n: 3, ok: 8, bricks: 9, ms: 100 }] }, ld: [] } };
    const p = await newPage(mock, LAPTOP, 'damaged');
    for (const [id, name] of [['charlie', 'Charlie'], ['riley', 'Riley'], ['patrick', 'Patrick'], ['yan', 'Yan']]) {
      await pick(p, name);
      const hub = await p.evaluate(() => document.querySelector('#ttSub').textContent + ' | ' + document.querySelector('#ldSub').textContent);
      check(!BAD.test(hub), `damaged data, ${name}: the map buttons read right (${hub})`);
      await tap(p, '#ttBtn');
      check(await p.evaluate(B => document.querySelectorAll('#ttGrid .tt-grid span').length === 121 && !new RegExp(B).test(document.querySelector('#tt').textContent), BAD.source), `damaged data, ${name}: times tables opens with its chart`);
      await tap(p, '#ttGo'); await wait(80);
      check(!!(await ttState(p)), `damaged data, ${name}: a drill starts`); await tap(p, '#ttStop'); await tap(p, '#ttBack');
      await tap(p, '#ldBtn');
      check(await p.evaluate(B => /Kind \d of 9/.test(document.querySelector('#ldNowT').textContent) && !new RegExp(B).test(document.querySelector('#ld').textContent), BAD.source), `damaged data, ${name}: long division opens`);
      await tap(p, '#ldGo'); await wait(80);
      check(!!(await ldState(p)), `damaged data, ${name}: a long-division problem starts`); await tap(p, '#ldStop'); await tap(p, '#ldBack');
      const sv = await p.evaluate(id => { const s = window.__mw.saves[id]; return { tt: s.tt, ld: s.ld }; }, id);
      check(sv.ld && sv.ld.un >= 0 && sv.ld.un <= 8 && sv.ld.lv >= 1 && sv.ld.lv <= 4 && Array.isArray(sv.ld.h) && sv.ld.h.every(x => x && x.t), `damaged data, ${name}: long-division progress is tidied (${JSON.stringify(sv.ld)})`);
      check(!sv.tt || (sv.tt.f && Object.keys(sv.tt.f).every(k => /^(10|[1-9])x(10|[1-9])$/.test(k) && +k.split('x')[0] <= +k.split('x')[1]) && Array.isArray(sv.tt.h)), `damaged data, ${name}: times-table facts are tidied (${JSON.stringify(sv.tt)})`);
      await p.evaluate(id => window.__mw.openParent(id), id); await wait(250);
      check(await p.evaluate(B => !document.querySelector('#parent').hidden && !new RegExp(B).test(document.querySelector('#pvBody').textContent), BAD.source), `damaged data, ${name}: the parent view opens`);
      await tap(p, '#pvBack'); await wait(100);
    }
    await p.close(); }

  /* b. keyboard only, and e. after a reload */
  { const mock = create(), p = await newPage(mock, LAPTOP, 'keyboard', false);
    await pick(p, 'Charlie');
    await tap(p, '#ttBtn'); await p.evaluate(() => [...document.querySelectorAll('#ttNs .tt-n')][0].click());
    await p.keyboard.press('Enter'); await wait(100);
    let s = await ttState(p); check(s && s.phase === 'ask', 'keyboard: Enter on the picker starts the drill');
    await p.keyboard.press('Enter'); await wait(120);
    check(await p.evaluate(() => { const t = document.querySelector('.toast2'); return !!t && /Type your answer/.test(t.textContent); }), 'keyboard: Enter with nothing typed asks for an answer');
    await p.keyboard.type('123'); await p.keyboard.press('Backspace'); await p.keyboard.press('Backspace');
    check(await p.evaluate(() => document.querySelector('#ttAns .kp-display').textContent === '1'), 'keyboard: digits and Backspace show in the box');
    await p.keyboard.press('Backspace');
    check(await ttSolve(p, 'keys'), 'keyboard: the drill plays to its end');
    check(await p.evaluate(() => !document.querySelector('#ttDonePane').hidden && document.querySelector('#ttRight').textContent === '10 of 10' && /Perfect/.test(document.querySelector('#ttResTitle').textContent)), 'keyboard: 10 of 10, Perfect');
    await tap(p, '#ttChange'); await p.evaluate(() => { [...document.querySelectorAll('#ttModes button')][1].click(); [...document.querySelectorAll('#ttPks button')][1].click(); [...document.querySelectorAll('#ttNs button')][0].click(); });
    await p.keyboard.press('Enter'); await wait(100);
    s = await ttState(p); check(s && s.kind === 'pyr' && s.phase === 'ask', 'keyboard: Enter starts the pyramids');
    check(await pyrSolve(p, 'keys'), 'keyboard: the pyramids play to their end');
    check(await p.evaluate(() => !document.querySelector('#ttDonePane').hidden && /^9 of 9$/.test(document.querySelector('#ttRight').textContent)), 'keyboard: 9 of 9 bricks');
    await tap(p, '#ttMap');
    await setLd(p, { un: 2, lv: 2 }); await tap(p, '#ldBtn'); await p.keyboard.press('Enter'); await wait(150);
    let L = await ldState(p); check(L && L.phase === 'ask' && L.N % L.v !== 0, 'keyboard: Enter starts long division, a kind with a remainder (' + (L && L.N + ' ÷ ' + L.v) + ')');
    await p.keyboard.press('Enter'); await wait(120);
    check(await p.evaluate(() => { const t = document.querySelector('.toast2'); return !!t && /Type your answer/.test(t.textContent); }), 'keyboard: long division asks for an answer when nothing is typed');
    let d1 = await ldSolve(p, 'keys'); check(d1 && d1.phase === 'done' && d1.lv === 3, 'keyboard: a long-division problem with a remainder, typed with the r key, no mistakes (' + JSON.stringify(d1 && { phase: d1.phase, lv: d1.lv }) + ')');
    await p.keyboard.press('Enter'); await wait(150);
    L = await ldState(p); check(L && L.phase === 'ask' && L.i === 1, 'keyboard: Enter goes on to the next problem');
    await tap(p, '#ldStop'); await tap(p, '#ldBack'); await idle(p);
    check(mock.store.charlie && mock.store.charlie.state.tt && mock.store.charlie.state.tt.h.length === 2 && mock.store.charlie.state.ld.lv === 3, 'the drills and the help level are saved online');
    /* e. a reload */
    await p.reload(); await pick(p, 'Charlie');
    const subs = await p.evaluate(() => [document.querySelector('#ttSub').textContent, document.querySelector('#ldSub').textContent]);
    check(/pyramids/.test(subs[0]) && !BAD.test(subs.join(' ')), 'after a reload: the map buttons read right (' + subs.join(' | ') + ')');
    await tap(p, '#ttBtn');
    check(await p.evaluate(() => !document.querySelector('#ttPyrOpts').hidden && document.querySelectorAll('#ttGrid .tt-grid .learn, #ttGrid .tt-grid .fast').length > 0), 'after a reload: the picker remembers pyramids and the chart shows the facts');
    await tap(p, '#ttBack'); await tap(p, '#ldBtn');
    check(await p.evaluate(() => /A little help/.test(document.querySelector('#ldMeter').textContent) && /Kind 3 of 9/.test(document.querySelector('#ldNowT').textContent)), 'after a reload: long division is at the same kind and help level');
    await p.close(); }

  /* c. two devices, one kid */
  { const mock = create(), p1 = await newPage(mock, LAPTOP, 'device 1', false), p2 = await newPage(mock, PHONE, 'device 2');
    /* one tab is in front at a time, like two devices taking turns; a tab that comes to the front looks for news by itself */
    await p1.bringToFront(); await pick(p1, 'Charlie'); await p2.bringToFront(); await pick(p2, 'Charlie');
    await p2.evaluate(() => Object.defineProperty(document, 'hidden', { get: () => true })); /* device 2 never looks for news by itself */
    await p1.bringToFront(); await tap(p1, '#ttBtn'); await p1.evaluate(() => [...document.querySelectorAll('#ttNs .tt-n')][0].click()); await tap(p1, '#ttGo');
    check(await ttSolve(p1, 'keys'), 'two devices: a drill on device 1'); await idle(p1);
    await p2.bringToFront(); await tap(p2, '#ldBtn'); await tap(p2, '#ldGo'); await wait(100);
    const d = await ldSolve(p2, 'tap'); check(d && d.phase === 'done' && d.lv === 2, 'two devices: a long-division problem on device 2, which has not heard of the drill'); await idle(p2);
    const st = mock.store.charlie.state;
    check(mock.stats.merges >= 1 && st.tt && st.tt.h.length === 1 && Object.keys(st.tt.f).length >= 5 && st.ld && st.ld.lv === 2, `two devices: the save service kept both (merges ${mock.stats.merges}, drills ${st.tt && st.tt.h.length}, help level ${st.ld && st.ld.lv})`);
    check(await p2.evaluate(() => { const s = window.__mw.saves.charlie; return !!s.tt && s.tt.h.length === 1 && s.ld.lv === 2; }), 'two devices: device 2 now has the drill too');
    /* device 1 hears of it while it sits on the results, then again in the middle of its next drill */
    await p1.bringToFront(); await p1.evaluate(() => window.__mw.net.refresh()); await wait(400);
    check(await p1.evaluate(() => { const s = window.__mw.saves.charlie; return !!s.ld && s.ld.lv === 2 && s.tt.h.length === 1; }), 'two devices: device 1 picks up the long division');
    await tap(p1, '#ttAgain'); await wait(100);
    for (let i = 0; i < 3; i++) { const s = await ttState(p1); await p1.keyboard.type(String(s.a * s.b)); await p1.keyboard.press('Enter'); await p1.keyboard.press('Enter'); await until(async () => { const t = await ttState(p1); return t && t.phase === 'ask' && t.k !== s.k; }, 3000); }
    await idle(p1);
    await p2.bringToFront(); await tap(p2, '#ldNext'); await wait(100); const d2 = await ldSolve(p2, 'tap'); check(d2 && d2.lv === 3, 'two devices: another long-division problem on device 2'); await idle(p2);
    await p1.bringToFront(); await p1.evaluate(() => window.__mw.net.refresh()); await wait(400);
    check(await p1.evaluate(() => window.__mw.saves.charlie.ld.lv === 3 && !!window.__mw.TT && window.__mw.TT.phase === 'ask'), 'two devices: news arrives in the middle of a drill and the drill goes on');
    check(await ttSolve(p1, 'keys'), 'two devices: the drill on device 1 plays to its end'); await idle(p1);
    const s2 = mock.store.charlie.state;
    check(s2.tt.h.length === 2 && s2.ld.lv === 3, `two devices: at the end both drills and the help level are saved (drills ${s2.tt.h.length}, help level ${s2.ld.lv})`);
    await p1.close(); await p2.close(); }

  /* d. the parent's reset */
  { const mock = create(), p = await newPage(mock, LAPTOP, 'reset');
    await pick(p, 'Riley');
    await p.evaluate(() => { const m = window.__mw, pl = m.saves.riley, CO = window.COACH, pre = CO.pretestStart(3, { by: 'parent' }); pre.started = Date.now() - 864e5; let k = 0;
      for (const sid of pre.blocks[0]) while (!pre.st[sid].done && k < 300) { CO.pretestRecord(pre, k % 3 !== 2, 60000); k++; } pre.t = Date.now() - 3600e3; pl.pre = pre;
      pl.tt = { f: { '7x8': { r: 3, w: 0, s: 3, t: 5, ms: 2000 } }, h: [{ t: 9, tabs: [7], n: 10, ok: 10, ms: 30000 }] }; pl.ld = { t: 7, un: 3, lv: 3, cs: 1, h: [{ t: 7, st: 3, n: 4, clean: 3, ms: 400000, miss: { D: 1 } }] }; pl.pset = { bmin: 45, off: false, t: 8 }; m.net.schedule('riley'); });
    await wait(500); await idle(p);
    await p.evaluate(() => window.__mw.openParent('riley')); await wait(300);
    const has = await p.evaluate(() => !!document.querySelector('#pvReset'));
    check(has, 'reset: the button is there');
    if (has) { await p.evaluate(() => document.querySelector('#pvReset').click()); await wait(60); await p.evaluate(() => document.querySelector('#pvReset').click()); await wait(300); await idle(p);
      const loc = await p.evaluate(() => { const s = window.__mw.saves.riley; return { reset: !!(s.reset && s.reset.t), tt: s.tt && s.tt.f['7x8'] && s.tt.f['7x8'].s, h: s.tt && s.tt.h.length, un: s.ld && s.ld.un, lv: s.ld && s.ld.lv, bmin: s.pset && s.pset.bmin, slider: (document.querySelector('#pvBmin') || {}).value }; });
      check(loc.reset && loc.tt === 3 && loc.h === 1 && loc.un === 3 && loc.lv === 3 && loc.bmin === 45, 'reset: the times tables, long division and block minutes stay on the page (' + JSON.stringify(loc) + ')');
      const st = mock.store.riley.state;
      check(st.reset && st.tt && st.tt.f['7x8'].s === 3 && st.ld && st.ld.un === 3 && st.pset && st.pset.bmin === 45, 'reset: and in the online save');
      check(await p.evaluate(B => { const t = document.querySelector('#pvBody').textContent; return /Times tables/.test(t) && /Long division/.test(t) && !new RegExp(B).test(t); }, BAD.source), 'reset: the parent view still shows both cards'); }
    await p.close(); }

  /* f. fast and tricky facts on the chart */
  { const mock = create(), p = await newPage(mock, PHONE, 'chart');
    await pick(p, 'Charlie'); await tap(p, '#ttBtn');
    await p.evaluate(() => { const T = () => [...document.querySelectorAll('#ttTabs .tt-tab')]; T().find(x => x.textContent === 'All').click(); T().find(x => x.textContent === '1').click(); [...document.querySelectorAll('#ttNs .tt-n')][2].click(); });
    check(await p.evaluate(() => /30 facts · the 1 table/.test(document.querySelector('#ttGo').textContent)), 'chart: 30 facts of the 1 table');
    await tap(p, '#ttGo'); let bad = null;
    check(await ttSolve(p, 'tap', s => { if (!bad) bad = s.k; return s.k === bad; }), 'chart: the drill plays to its end, one fact missed every time it is first asked');
    const res = await p.evaluate(() => ({ right: document.querySelector('#ttRight').textContent, missed: [...document.querySelectorAll('#ttMissed span')].map(x => x.textContent) }));
    check(res.missed.length === 1 && /of 30$/.test(res.right) && res.right !== '30 of 30', `chart: the results list the missed fact once (${res.right}; ${res.missed.join(', ')})`);
    await tap(p, '#ttChange');
    const g = await p.evaluate(bad => { const f = window.__mw.saves[window.__mw.player].tt.f, cls = k => { const [a, b] = k.split('x').map(Number), cells = [...document.querySelectorAll('#ttGrid .tt-grid span')]; return cells[a * 11 + b].className + '/' + cells[b * 11 + a].className; };
      const fast = Object.keys(f).filter(k => f[k].s >= 3 && f[k].ms > 0 && f[k].ms <= 5000); return { bad: f[bad], badCls: cls(bad), fast: fast.length, fastCls: fast.map(cls), sum: document.querySelector('#ttSum').textContent, keyN: document.querySelector('#ttGrid .tt-key').textContent, cells: document.querySelectorAll('#ttGrid .tt-grid .fast').length }; }, bad);
    check(g.bad && g.bad.s === 0 && g.bad.w >= 1 && g.badCls === 'tricky/tricky', `chart: the fact missed every time is tricky both ways round (${bad}: ${JSON.stringify(g.bad)}, ${g.badCls})`);
    check(g.fast >= 1 && g.fastCls.every(c => c === 'fast/fast') && new RegExp('^' + g.fast + ' of 55').test(g.sum) && new RegExp('Fast ' + g.fast + '(\\D|$)').test(g.keyN), `chart: facts right 3 times in a row are fast (${g.fast}; "${g.sum.slice(0, 28)}"; ${g.keyN})`);
    await p.close(); }

  /* g. pyramids for every choice of tables */
  { const mock = create(), p = await newPage(mock, LAPTOP, 'pyramids'); await pick(p, 'Charlie');
    const bad = await p.evaluate(() => { const { pyrMake, pyrSolve } = window.__mw, out = [], sets = [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [7, 8], [6, 9, 10]];
      for (const tabs of sets) for (const kind of ['up', 'mix']) { let prev = null, hit = 0;
        for (let i = 0; i < 300; i++) { const Y = pyrMake(tabs, kind, prev), [a, b, c, m1, m2, top] = Y.v, g = [...Y.given].sort(), tag = `tables ${tabs} ${kind}: ${Y.v}`;
          if (m1 !== a * b || m2 !== b * c || top !== m1 * m2 || m1 > 10 || m2 > 10 || [a, b, c].some(x => x < 1 || x > 10 || x % 1)) out.push(tag + ' wrong numbers');
          if (prev && String(prev) === String([a, b, c])) out.push(tag + ' same as the one before');
          if (kind === 'up' ? String(g) !== '0,1,2' : (g.length !== 3 || String(g) === '0,1,2' || !pyrSolve(g).ok || pyrSolve(g).div < 1)) out.push(tag + ' given ' + g);
          if ([[a, b], [b, c], [m1, m2]].some(f => tabs.includes(f[0]) || tabs.includes(f[1]))) hit++; prev = [a, b, c]; }
        if (hit < 240) out.push(`tables ${tabs} ${kind}: only ${hit} of 300 pyramids use a picked table`); }
      return out.slice(0, 8); });
    check(!bad.length, 'pyramids: right for every choice of tables: ' + bad.join(' | '));
    await p.close(); }

  /* h. long division: Help, the nudge, long typing, the last kind, a new player */
  { const mock = create(), p = await newPage(mock, PHONE, 'long division'); await pick(p, 'Charlie');
    const start = async o => { await setLd(p, o); await p.evaluate(() => window.__mw.openLD()); await tap(p, '#ldGo'); await wait(80); };
    await start({ un: 4, lv: 3 });
    check(await p.evaluate(() => !document.querySelector('#ldNote .ld-q')), 'Help: a little help shows no question');
    await tap(p, '#ldHelpBtn'); let s = await ldState(p);
    check(s.lv === 2 && await p.evaluate(() => !!document.querySelector('#ldNote .ld-q') && !document.querySelector('#ldNote .ld-hint')), 'Help: one press brings the question in words');
    await tap(p, '#ldHelpBtn'); s = await ldState(p);
    check(s.lv === 1 && await p.evaluate(() => !!document.querySelector('#ldNote .ld-hint') && !!document.querySelector('#ldNote .ld-dia')), 'Help: another brings the hint and its picture');
    await tap(p, '#ldHelpBtn'); s = await ldState(p);
    /* the words only (the box's first part): the picture of the hops that comes after them has numbers of its own */
    check(s.lv === 1 && await p.evaluate(a => { const f = document.querySelector('#ldNote .feedback > div'); return !!f && new RegExp('Type ' + a + '\\b|write 0').test(f.textContent) && !document.querySelector('#ldNote .ld-hint'); }, s.ans), 'Help: with lots of help already, it works the step out, in one box');
    const dn = await ldSolve(p, 'tap'); check(dn && dn.phase === 'done' && dn.lv === 1 && await p.evaluate(() => /tricky/.test(document.querySelector('#ldNote').textContent)), 'Help: a problem done with Help does not count as no mistakes');
    await tap(p, '#ldStop');
    await start({ un: 4, lv: 3 });
    check(await p.evaluate(() => !document.querySelector('#ldHelpBtn').classList.contains('nudge')), 'nudge: Help is still at first');
    await p.evaluate(() => { window.__mw.LD.st0 = Date.now() - 41000; }); await wait(1300);
    check(await p.evaluate(() => document.querySelector('#ldHelpBtn').classList.contains('nudge')), 'nudge: after 40 seconds on a step, Help pulses');
    await tap(p, '#ldAns .key[data-k="1"]'); await tap(p, '#ldAns .key[data-k="2"]'); await tap(p, '#ldAns .key[data-k="3"]'); await tap(p, '#ldAns .key[data-k="4"]');
    const box = await p.evaluate(() => { const t = document.querySelector('#ldIn'), r = t.getBoundingClientRect(), w = document.querySelector('#ldWork').getBoundingClientRect(); return { txt: t.textContent, in: r.left >= w.left && r.right <= w.right }; });
    check(box.txt === '1234' && box.in, 'more digits than the box has places all show (' + JSON.stringify(box) + ')');
    for (let i = 0; i < 4; i++) await tap(p, '#ldAns .key[data-k="⌫"]');
    check(await p.evaluate(() => document.querySelector('#ldIn').textContent === ''), 'the back key clears them');
    await tap(p, '#ldStop');
    /* the last kind: two on her own and every kind is done */
    await setLd(p, { un: 8, lv: 4, cs: 1 }); await p.evaluate(() => window.__mw.openLD());
    check(await p.evaluate(() => /Kind 9 of 9/.test(document.querySelector('#ldNowT').textContent)), 'the last kind opens on the start page');
    await tap(p, '#ldGo'); await wait(80);
    const last = await ldSolve(p, 'tap'); check(last && last.phase === 'done' && last.un === 8 && last.lv === 4 && await p.evaluate(() => /every kind/.test(document.querySelector('#ldNote').textContent)), 'the last kind: two on her own and the note says every kind is done');
    /* a session of 4 ends on the results, and Keep going starts another */
    for (let i = 0; i < 3; i++) { await tap(p, '#ldNext'); await wait(60); await ldSolve(p, 'tap'); }
    await tap(p, '#ldNext'); await wait(150);
    check(await p.evaluate(() => !document.querySelector('#ldDonePane').hidden && document.querySelector('#ldRDone').textContent === '4' && document.querySelector('#ldRClean').textContent === '4' && /Perfect/.test(document.querySelector('#ldResTitle').textContent)), 'a session of 4 with no mistakes ends on Perfect');
    await tap(p, '#ldAgain'); await wait(100); s = await ldState(p); check(s && s.phase === 'ask' && s.i === 0, 'Keep going starts the next session');
    await tap(p, '#ldStop'); await tap(p, '#ldBack'); await idle(p);
    check(mock.store.charlie.state.ld.h.length === 1 && mock.store.charlie.state.ld.h[0].n === 4, 'the session is saved online');
    /* another player starts at her own place */
    await tap(p, '#switchBtn'); await pick(p, 'Riley'); await tap(p, '#ldBtn');
    check(await p.evaluate(() => /Kind 1 of 9/.test(document.querySelector('#ldNowT').textContent) && /Lots of help/.test(document.querySelector('#ldMeter').textContent)), 'another player starts at kind 1 with lots of help');
    await tap(p, '#ldBack'); await tap(p, '#ttBtn');
    check(await p.evaluate(() => document.querySelectorAll('#ttGrid .tt-grid .fast, #ttGrid .tt-grid .learn, #ttGrid .tt-grid .tricky').length === 0 && /^0 of 55/.test(document.querySelector('#ttSum').textContent)), 'and with an empty times-table chart');
    await p.close(); }

  check(!errs.length, 'no page errors: ' + errs.slice(0, 4).join(' | '));
  await browser.close();
  console.log(`modes-misc: ${n - failed} of ${n} checks ok`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
