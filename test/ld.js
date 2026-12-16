/* Long division, with real taps: node ld.js ../index.html [folder]
   1. Every kind of problem, 300 times: the steps give the right answer and remainder, each kind is what it says.
   2. On a phone and a laptop, a new player plays a session: lots of help first (question, hint and picture, arrows on
      the paper, lit numbers), two misses in a row (a picture of her answer, then the step worked out), then less help
      after each problem with no mistakes, down to on her own; a miss on her own brings help back, and Help does too;
      two problems with no mistakes at a little help or on her own move her to the next kind. Every step: the place to type, the keys and Check are on the
      screen, what is typed shows on the paper, and the page itself never scrolls.
   Mock save service only. */
const puppeteer = require('puppeteer-core');
const path = require('path');
const { create } = require('./mockcloud.js');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const arg = process.argv[2] || '../index.html', file = path.resolve(arg);
/* a web address plays the deployed page (still against the stand-in save service, never the real one) */
const F = /^https?:/.test(arg) ? arg : 'file:///' + file.split(String.fromCharCode(92)).join('/');
const shots = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : null;
const wait = ms => new Promise(r => setTimeout(r, ms));
let n = 0, failed = 0;
const fails = {};
const check = (ok, what) => { n++; if (!ok) { failed++; const k = what.replace(/\(.*\)/, ''); fails[k] = (fails[k] || 0) + 1; if (fails[k] <= 2) console.log('  FAIL', what); } };
const until = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await wait(80); } return false; };

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--mute-audio', '--disable-speech-api', '--disable-gpu'] });
  const errs = [];
  /* 1. the problems */
  { const p = await browser.newPage(); await p.goto(F); await until(() => p.evaluate(() => !!(window.__mw && window.__mw.LD_ST)));
    const bad = await p.evaluate(() => { const { LD_ST, ldPlan } = window.__mw, out = [];
      LD_ST.forEach((st, i) => { for (let t = 0; t < 300; t++) { let x = null; for (let k = 0; k < 4000 && !x; k++) x = st.g(); if (!x) { out.push(i + ': no problem made'); break; }
        const [N, v] = x, P = ldPlan(N, v), D = P.steps.filter(s => s.op === 'D').map(s => s.ans), A = P.steps[P.steps.length - 1], q = +D.join(''), tag = `${i}: ${N} ÷ ${v}`;
        if (q !== Math.floor(N / v) || A.q !== q || A.r !== N % v) out.push(tag + ' gives ' + q + ' r ' + A.r);
        for (const s of P.steps) { if (s.op === 'D' && (s.ans < 0 || s.ans > 9)) out.push(tag + ' digit ' + s.ans); if (s.op === 'S' && s.ans >= v) out.push(tag + ' leaves ' + s.ans); if (s.op === 'M' && (s.c0 - 1 < -1 || s.c0 < s.curC0 || s.ans !== s.qd * v)) out.push(tag + ' multiply'); if (s.op === 'B' && s.ans !== P.D[s.pos]) out.push(tag + ' bring down'); }
        const left = P.steps.filter(s => s.op === 'S').map(s => s.ans);
        if (i === 0 && left.some(x => x)) out.push(tag + ' not even');
        if (i === 1 && (A.r || !left.some(x => x))) out.push(tag + ' no leftover carried');
        if (i === 2 && !A.r) out.push(tag + ' no remainder');
        if (i === 3 && P.k < 2) out.push(tag + ' starts with one digit');
        if ((i === 3 || i === 4 || i === 7) && D.includes(0)) out.push(tag + ' zero in the answer');
        if (i === 5 && !D.includes(0)) out.push(tag + ' no zero in the answer');
        if (i === 6 && N < 1000) out.push(tag + ' not 4 digits');
        if ((i >= 7) !== (v >= 10)) out.push(tag + ' divisor size');
        if (D.length < 2) out.push(tag + ' one-digit answer'); } });
      return out.slice(0, 12); });
    check(!bad.length, 'every kind makes the right problems: ' + bad.join(' | '));
    await p.close(); }

  /* 2. playing */
  for (const [name, vp] of [['phone', { width: 360, height: 640, isMobile: true, hasTouch: true }], ['laptop', { width: 1280, height: 640 }]]) {
    const mock = create(); const p = await browser.newPage();
    p.on('pageerror', e => errs.push(name + ' pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR_/.test(m.text())) errs.push(name + ' console: ' + m.text()); });
    await p.setViewport(vp); await mock.attach(p);
    await p.evaluateOnNewDocument(() => { window.__mwNoTut = true; });
    await p.goto(F);
    await until(() => p.evaluate(() => document.querySelectorAll('#kids button').length > 0));
    await p.evaluate(() => document.querySelector('#kids button').click());
    await until(() => p.evaluate(() => !document.querySelector('#hub').hidden));
    check(await p.evaluate(() => /Long division/.test(document.querySelector('#ldBtn').textContent)), name + ': the map has a Long division button');
    await (await p.$('#ldBtn')).click(); await wait(200);
    check(await p.evaluate(() => !document.querySelector('#ldPickPane').hidden && !!document.querySelector('#ldCycle svg') && /Kind 1 of 9/.test(document.querySelector('#ldNowT').textContent)), name + ': the start page shows kind 1 and the four steps');
    check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ': start page, no sideways scroll');
    if (shots) await p.screenshot({ path: path.join(shots, name + '-ld-pick.png'), fullPage: true });
    await (await p.$('#ldGo')).click(); await wait(300);

    const st = () => p.evaluate(() => { const L = window.__mw.LD; if (!L || !L.P) return null; const s = L.P.steps[L.si], d = window.__mw.saves[window.__mw.player].ld;
      return { phase: L.phase, op: s.op, ans: s.ans, q: s.q, r: s.r, si: L.si, i: L.i, lv: d.lv, un: d.un, cs: d.cs, tries: L.tries, N: L.P.N, v: L.P.v, qd: s.qd, cur: s.cur, prod: s.prod }; });
    const type = async str => { for (const d of str) { const k = await p.$(`#ldAns .key[data-k="${d}"]`); if (!k) return false; await k.click(); } return true; };
    const look = () => p.evaluate(() => { const t = document.querySelector('#ldIn'), W = document.querySelector('#ldWork').getBoundingClientRect(), hd = document.querySelector('.ld-head').getBoundingClientRect();
      const r = t ? t.getBoundingClientRect() : null, sticky = t && t.classList.contains('r1');
      const keys = [...document.querySelectorAll('#ldAns .key:not(.blank)'), document.querySelector('#ldCheck')].every(b => { const q = b.getBoundingClientRect(); return q.width > 0 && q.bottom <= innerHeight + 1 && q.right <= innerWidth + 1 && q.top >= 0; });
      return { keys, tgt: !!r && r.top >= W.top - 1 && r.bottom <= W.bottom + 1 && (sticky || r.top >= hd.bottom - 2), page: document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1,
        steps: !document.querySelector('#ldSteps').hidden, q: !!document.querySelector('#ldNote .ld-q'), hint: !!document.querySelector('#ldNote .ld-hint'), dia: document.querySelectorAll('#ldNote .ld-dia').length,
        arB: !!document.querySelector('.ld-ar .now'), arM: document.querySelectorAll('.ld-ar .mul').length, quiet: !!(t && t.classList.contains('quiet')), hl: document.querySelectorAll('.ld-c.hl').length,
        fb: (document.querySelector('#ldNote .feedback') || {}).textContent || '', tag: document.querySelectorAll('.ld-tag').length, typed: t ? t.textContent.replace(/\s/g, '') : '',
        hn: document.querySelectorAll('#ldNote .ld-dia .hn').length, cu: document.querySelectorAll('#ldNote .ld-dia .hl2').length, qt: (document.querySelector('#ldNote .ld-q') || {}).textContent || '', prog: document.querySelector('#ldProg').textContent }; });
    let steps = 0, shot = 0, plan = 'miss2', helpDone = false, seen = { D: 0, M: 0, S: 0, B: 0, A: 0 }, results = 0;
    /* session 1: problem 1 has two misses in a row on its first Divide; problems 2-4 have none (help goes 1 → 2 → 3 → 4)
       session 2 (Keep going): on her own, one miss brings help back; then Help; then Stop */
    while (steps++ < 600) {
      const s = await st(); if (!s) break;
      if (s.phase === 'wait') { await wait(100); continue; }
      if (s.phase === 'done') {
        const done = await p.evaluate(() => document.querySelector('#ldNote .ld-done') ? document.querySelector('#ldNote .ld-done').textContent : '');
        check(/Check by multiplying/.test(done), name + ': a finished problem is checked by multiplying');
        check((await look()).tag === 2, name + ': a finished problem labels the answer and what is left over');
        if (shots && s.i === 1) { await wait(400); await p.screenshot({ path: path.join(shots, name + '-ld-done.png') }); }
        await (await p.$('#ldNext')).click(); await wait(300);
        if (await p.evaluate(() => !document.querySelector('#ldDonePane').hidden)) {
          results++;
          if (results === 1) {
            check(await p.evaluate(() => document.querySelector('#ldRDone').textContent === '4' && document.querySelector('#ldRClean').textContent === '3'), name + ': results: 4 problems, 3 with no mistakes');
            const lv = (await p.evaluate(() => window.__mw.saves[window.__mw.player].ld.lv)); check(lv === 4, name + ': after three problems with no mistakes she is on her own (' + lv + ')');
            if (shots) await p.screenshot({ path: path.join(shots, name + '-ld-results.png'), fullPage: true });
            plan = 'own'; await (await p.$('#ldAgain')).click(); await wait(300); continue;
          }
          break;
        }
        continue;
      }
      if (s.phase !== 'ask') { await wait(100); continue; }
      await wait(500); /* the work scrolls smoothly to the step */
      const L = await look();
      check(L.keys, `${name}: keys and Check on the screen (${s.op}, level ${s.lv})`);
      check(L.tgt, `${name}: the place to type is in view (${s.op} of ${s.N} ÷ ${s.v}, step ${s.si}, level ${s.lv})`);
      check(L.page, `${name}: the page itself does not scroll (${s.op}, level ${s.lv})`);
      seen[s.op]++;
      if (s.lv === 1 && !s.tries) {
        check(L.q && L.hint && (L.steps || s.op === 'A'), `${name}: lots of help: question, hint, step names (${s.op})`);
        if (s.op === 'D') check(L.dia === 1 && L.hn === s.ans, `${name}: lots of help: a hops picture for Divide, each hop that fits with its number (${L.dia} picture, ${L.hn} numbers for ${s.ans})`);
        if (s.op === 'D' && s.si === 0) check(/Start on the left|so start with/.test(L.qt), `${name}: lots of help: the first Divide says where to start (${L.qt})`);
        if (s.op === 'D') check(L.prog.includes(`${s.N.toLocaleString('en-US')} ÷ ${s.v}`), `${name}: the top bar names the problem (${L.prog})`);
        if (s.op === 'S' && s.ans > 0 && s.ans <= 10 && s.prod > 0) check(L.cu === s.ans, `${name}: lots of help: Subtract counts up in numbered hops (${L.cu} for ${s.ans})`);
        if (s.op === 'M' && s.ans > 0) check(L.arM >= 2, `${name}: lots of help: arrows from the top digit and the divisor to the product (${L.arM})`);
        if (s.op === 'B') check(L.arB, `${name}: lots of help: an arrow brings the digit down`);
        if (s.op === 'A') check(L.tag === 2, `${name}: lots of help: the answer and what is left over are labelled`);
        if (s.op !== 'A' && s.op !== 'B') check(L.hl > 0, `${name}: lots of help: the numbers used are lit (${s.op})`);
      }
      if (s.lv === 2 && !s.tries && s.op !== 'A') check(L.q && !L.hint && L.steps && !L.arB && !L.arM, `${name}: some help: the question and step names only (${s.op})`);
      if (s.lv === 3 && !s.tries && s.op !== 'A') check(!L.q && !L.hint && L.steps && L.hl === 0, `${name}: a little help: step names only (${s.op})`);
      if (s.lv === 4 && !s.tries && s.op !== 'A') check(!L.steps && L.quiet && L.hl === 0 && !L.q, `${name}: on her own: just the box (${s.op})`);
      if (shots && s.lv === 1 && s.op === 'M' && !shot++) await p.screenshot({ path: path.join(shots, name + '-ld-l1-mul.png') });
      if (shots && s.lv === 1 && s.op === 'B' && shot < 3) { shot = 3; await p.screenshot({ path: path.join(shots, name + '-ld-l1-bring.png') }); }
      const right = s.op === 'A' ? (s.r ? `${s.q}r${s.r}` : String(s.q)) : String(s.ans);
      /* problem 1: two misses in a row on the first Divide */
      if (plan === 'miss2' && s.op === 'D' && s.i === 0) {
        await type(String(s.ans + 1)); await (await p.$('#ldCheck')).click(); await (await p.$('#ldCheck')).click(); await wait(200);
        let M = await look();
        check(/past/.test(M.fb) && M.dia === 1 && M.hn === s.ans + 1 && !M.hint, `${name}: a first miss explains with a picture of her hops, numbered, and the general hint steps aside (${M.fb} / ${M.dia} / ${M.hn} / ${M.hint})`);
        if (shots) await p.screenshot({ path: path.join(shots, name + '-ld-miss1.png') });
        await type(String(s.ans + 2)); await (await p.$('#ldCheck')).click(); await (await p.$('#ldCheck')).click(); await wait(200);
        M = await look(); const lv = (await st()).lv;
        check(/together/.test(M.fb) && lv === 1 && M.dia === 1 && !M.hint, `${name}: a second miss in a row works the step out with the picture of the hops that fit, in one box (${M.fb} / ${M.dia} / ${M.hint})`);
        if (shots) await p.screenshot({ path: path.join(shots, name + '-ld-miss2.png') });
        plan = 'clean';
      }
      /* session 2, on her own: one miss brings back a little help, then Help brings back some */
      if (plan === 'own' && s.lv === 4 && s.op === 'D') {
        await type(String(s.ans + 1)); await (await p.$('#ldCheck')).click(); await (await p.$('#ldCheck')).click(); await wait(250);
        const M = await look(), lv = (await st()).lv;
        check(lv === 3 && M.steps && M.dia === 1, `${name}: a miss on her own brings help back with a picture (level ${lv})`);
        await (await p.$('#ldHelpBtn')).click(); await wait(250);
        const H = await look(), lv2 = (await st()).lv;
        check(lv2 === 2 && H.q, `${name}: Help brings back the question in words (level ${lv2})`);
        plan = 'stop';
      }
      if (!(await type(right))) { check(false, name + ': a key is missing for ' + right); break; }
      const typed = (await look()).typed;
      check(typed === right.replace('r', 'r') || typed === right, `${name}: what is typed shows on the paper (${typed} for ${right})`);
      await (await p.$('#ldCheck')).click(); await (await p.$('#ldCheck')).click(); await wait(120);
      if (plan === 'stop' && s.op === 'D') { await (await p.$('#ldStop')).click(); await wait(200); break; }
    }
    check(seen.D && seen.M && seen.S && seen.B && seen.A, `${name}: every step came up (${JSON.stringify(seen)})`);
    check(await p.evaluate(() => !document.querySelector('#ldPickPane').hidden), name + ': Stop goes back to the start page');
    /* two problems with no mistakes at a little help (or on her own) move her on to the next kind */
    await p.evaluate(() => { const d = window.__mw.saves[window.__mw.player].ld; d.lv = 3; d.cs = 1; d.un = 0; d.t = Date.now(); });

    await p.evaluate(() => window.__mw.openLD()); await wait(200);
    await (await p.$('#ldGo')).click(); await wait(300);
    for (let k = 0; k < 80; k++) {
      const s = await st(); if (!s) break;
      if (s.phase === 'done') break;
      if (s.phase !== 'ask') { await wait(100); continue; }
      const right = s.op === 'A' ? (s.r ? `${s.q}r${s.r}` : String(s.q)) : String(s.ans);
      await type(right); await (await p.$('#ldCheck')).click(); await (await p.$('#ldCheck')).click(); await wait(150);
    }
    const d = await p.evaluate(() => window.__mw.saves[window.__mw.player].ld);
    check(d.un === 1 && d.lv === 2 && d.cs === 0, `${name}: two with no mistakes at a little help move her to kind 2 with some help (${JSON.stringify({ un: d.un, lv: d.lv, cs: d.cs })})`);
    check(await p.evaluate(() => /Next:/.test(document.querySelector('#ldNote').textContent)), name + ': the note says what comes next');
    /* the parent view */
    await p.evaluate(() => { window.__mw.openParent(window.__mw.player); }); await wait(300);
    check(await p.evaluate(() => /Long division/.test(document.querySelector('#pvBody').textContent)), name + ': the parent view has a Long division card');
    await p.close();
  }

  /* 3. Every kind of problem, with the most help and with none, on every screen size the game is checked on, in the
     light and the dark scheme by turns: one problem each with one miss in it (a different step each time). The keys
     and Check are on the screen, the place to type is in view, the question and what went wrong are in view, the work
     is no wider than its card, and the page never scrolls. It also counts how often the end of the note (the hint's
     picture) is below the view, where a kid has to scroll the work to see it. Skip with --quick. */
  if (!process.argv.includes('--quick')) {
    const VIEWS = [['phoneS', { width: 360, height: 600, isMobile: true, hasTouch: true }], ['phone', { width: 390, height: 664, isMobile: true, hasTouch: true }], ['phoneL', { width: 430, height: 740, isMobile: true, hasTouch: true }],
      ['tabletP', { width: 820, height: 1050, hasTouch: true }], ['tabletL', { width: 1180, height: 740, hasTouch: true }], ['laptop', { width: 1366, height: 657 }], ['laptopS', { width: 1280, height: 600 }]];
    const only = (process.argv.find(a => a.startsWith('--views=')) || '').slice(8);
    let vi = 0;
    for (const [name, vp] of VIEWS.filter(v => !only || only.split(',').includes(v[0]))) {
      const mock = create(); const p = await browser.newPage(), scheme = vi++ % 2 ? 'light' : 'dark';
      p.on('pageerror', e => errs.push(name + ' pageerror: ' + e.message));
      p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR_/.test(m.text())) errs.push(name + ' console: ' + m.text()); });
      await p.setViewport(vp); await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]); await mock.attach(p);
      await p.evaluateOnNewDocument(() => { window.__mwNoTut = true; window.__mwFast = true; window.__mwNoSmooth = true; });
      await p.goto(F);
      await until(() => p.evaluate(() => document.querySelectorAll('#kids button').length > 0));
      await p.evaluate(() => document.querySelector('#kids button').click());
      await until(() => p.evaluate(() => !document.querySelector('#hub').hidden));
      const st = () => p.evaluate(() => { const L = window.__mw.LD; if (!L || !L.P) return null; const s = L.P.steps[L.si], d = window.__mw.saves[window.__mw.player].ld;
        return { phase: L.phase, op: s.op, ans: s.ans, q: s.q, r: s.r, si: L.si, lv: d.lv, tries: L.tries, N: L.P.N, v: L.P.v }; });
      const type = async str => { for (const d of str) { const k = await p.$(`#ldAns .key[data-k="${d}"]`); if (!k) return false; await k.click(); } return true; };
      const look = () => p.evaluate(() => { const q = s => document.querySelector(s), t = q('#ldIn'), W = q('#ldWork').getBoundingClientRect(), hd = q('.ld-head').getBoundingClientRect(), note = q('#ldNote'), sh = q('#ldSheet').getBoundingClientRect();
        const r = t ? t.getBoundingClientRect() : null, pinned = t && t.classList.contains('r1'), nr = note.hidden ? null : note.getBoundingClientRect(), first = note.hidden ? null : note.firstElementChild.getBoundingClientRect(), fb = q('#ldNote .feedback'), fr = fb ? fb.getBoundingClientRect() : null;
        const inView = b => b.top >= hd.bottom - 2 && b.top <= W.bottom - 24;
        return { keys: [...document.querySelectorAll('#ldAns .key:not(.blank)'), q('#ldCheck')].every(b => { const k = b.getBoundingClientRect(); return k.width > 0 && k.bottom <= innerHeight + 1 && k.right <= innerWidth + 1 && k.top >= 0; }),
          tgt: !!r && r.top >= W.top - 1 && r.bottom <= W.bottom + 1 && (pinned || r.top >= hd.bottom - 2), page: document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1,
          wide: sh.left >= W.left - 1 && sh.right <= W.right + 1 && (!nr || (nr.left >= W.left - 1 && nr.right <= W.right + 1)), noteTop: !first || inView(first), noteFull: !nr || nr.bottom <= W.bottom + 1, fbTop: !fr || inView(fr), fbFull: !fr || fr.bottom <= W.bottom + 1,
          dia: document.querySelectorAll('#ldNote .ld-dia').length, cut: nr ? Math.round(nr.bottom - W.bottom) : 0, workH: Math.round(W.height),
          lit: [...document.querySelectorAll('#ldSheet .ld-c.hl:not(.r1):not(.r2)')].every(c => { const b = c.getBoundingClientRect(); return b.top >= hd.bottom - 2 && b.bottom <= W.bottom + 1; }), arB: !!q('.ld-ar .now'), both: !!fb && !!q('#ldNote .ld-hint'),
          small: (() => { const d = q('#ldNote .ld-dia'); if (!d) return 1; const b = d.getBoundingClientRect(), vb = d.viewBox.baseVal; return b.height / (vb.height * b.width / vb.width); })(),
          half: [...document.querySelectorAll('#ldSheet .ld-c:not(.r1):not(.r2), #ldSheet .ld-in:not(.r1)')].some(c => { const b = c.getBoundingClientRect(); return b.top < hd.bottom - 2 && b.bottom > hd.bottom + 2; }) }; });
      const tally = { steps: 0, cut: {}, worst: 0, workH: 0, small: 0, smallest: 1 }, smaller = L => { if (L.small < 0.99) { tally.small++; tally.smallest = Math.min(tally.smallest, L.small); } };
      for (let kind = 0; kind < 9; kind++) for (const lv0 of [1, 4]) {
        await p.evaluate((kind, lv) => { const m = window.__mw; m.saves[m.player].ld = { t: Date.now(), un: 8, lv, cs: 0, h: [] }; m.openLD(); document.querySelectorAll('#ldStages button')[kind].click(); document.querySelector('#ldGo').click(); }, kind, lv0);
        await wait(60);
        const missOp = 'DMSBA'[(kind + (lv0 === 1 ? 0 : 2)) % 5]; let missed = false, shot = {};
        for (let k = 0; k < 200; k++) {
          const s = await st(); if (!s || s.phase === 'done' || s.phase === 'end') break;
          if (s.phase !== 'ask') { await wait(20); continue; }
          await wait(25);
          const L = await look(), tag = `${name} ${scheme}, kind ${kind + 1}, level ${s.lv}, ${s.op} of ${s.N} ÷ ${s.v}`; tally.steps++; tally.workH = L.workH;
          check(L.keys, `the keys and Check are on the screen (${tag})`);
          check(L.tgt, `the place to type is in view (${tag})`);
          check(L.page, `the page itself does not scroll (${tag})`);
          check(L.wide, `the work is no wider than its card (${tag})`);
          check(L.noteTop, `the question is in view (${tag})`);
          check(!L.half, `no line of the work is half hidden under the pinned rows (${tag})`);
          check(L.lit, `the numbers the step works with are in view (${tag})`);
          if (s.lv === 1 && s.op === 'B') check(L.arB, `lots of help: the arrow that brings the digit down is drawn (${tag})`);
          smaller(L);
          if (!L.noteFull) { const key = 'level ' + s.lv + ' ' + s.op; tally.cut[key] = (tally.cut[key] || 0) + 1; tally.worst = Math.max(tally.worst, L.cut); }
          if (shots && (kind === 8 || kind === 3) && s.lv === 1 && !shot[s.op] && (name === 'phoneS' || name === 'laptopS' || name === 'tabletP')) { shot[s.op] = 1; await p.screenshot({ path: path.join(shots, `sweep-${name}-k${kind + 1}-${s.op}.png`) }); }
          const right = s.op === 'A' ? (s.r ? `${s.q}r${s.r}` : String(s.q)) : String(s.ans);
          if (!missed && s.op === missOp) { missed = true;
            const wrong = s.op === 'A' ? String(s.q + 1) : s.op === 'D' || s.op === 'B' ? String(s.ans === 9 ? 8 : s.ans + 1) : String(s.ans + 1);
            await type(wrong); await (await p.$('#ldCheck')).click(); await (await p.$('#ldCheck')).click(); await wait(40);
            const M = await look(), s2 = await st();
            check(M.fbTop, `after a miss, what went wrong is in view (${tag})`);
            check(M.lit, `after a miss, the numbers the step works with are in view (${tag})`);
            check(!M.both, `after a miss, one box: what went wrong, without the general hint under it (${tag})`);
            if (s.op === 'B') check(M.arB, `after a miss on Bring down, the arrow is drawn (${tag})`);
            smaller(M);
            check(M.tgt && M.keys && M.page && M.wide, `after a miss, the place to type and the keys are still in view (${tag})`);
            check(s2.lv === Math.max(1, s.lv - 1), `a miss brings back one level of help (${tag}: ${s.lv} to ${s2.lv})`);
            if (!M.fbFull) { const key = 'after a miss, level ' + s2.lv + ' ' + s.op; tally.cut[key] = (tally.cut[key] || 0) + 1; tally.worst = Math.max(tally.worst, M.cut); }
            if (shots && (kind === 8 || kind === 5) && (name === 'phoneS' || name === 'laptopS')) await p.screenshot({ path: path.join(shots, `sweep-${name}-k${kind + 1}-L${lv0}-miss-${s.op}.png`) });
          }
          if (!(await type(right))) { check(false, 'a key is missing for ' + right + ' (' + tag + ')'); break; }
          await (await p.$('#ldCheck')).click(); await (await p.$('#ldCheck')).click(); await wait(30);
        }
        const fin = await p.evaluate(() => { const L = window.__mw.LD, d = document.querySelector('#ldNote .ld-done'), W = document.querySelector('#ldWork').getBoundingClientRect(); return { done: !!L && L.phase === 'done', seen: !!d && d.getBoundingClientRect().top <= W.bottom - 24 && d.getBoundingClientRect().bottom <= W.bottom + 1, next: (() => { const b = document.querySelector('#ldNext').getBoundingClientRect(); return b.width > 0 && b.bottom <= innerHeight + 1; })() }; });
        check(fin.done && fin.seen && fin.next, `the problem finishes with its answer and Next in view (${name}, kind ${kind + 1}, level ${lv0}: ${JSON.stringify(fin)})`);
        if (shots && kind === 8 && lv0 === 1 && (name === 'phoneS' || name === 'laptopS')) await p.screenshot({ path: path.join(shots, `sweep-${name}-k9-done.png`) });
        await p.evaluate(() => document.querySelector('#ldStop').click()); await wait(30);
      }
      const cuts = Object.entries(tally.cut).map(([k, c]) => `${k}: ${c}`).join(', ');
      console.log(`  ${name} (${vp.width}×${vp.height}, ${scheme}, work area ${tally.workH}px tall): ${tally.steps} steps; the end of the note was below the view on ${Object.values(tally.cut).reduce((a, b) => a + b, 0)}${cuts ? ' (' + cuts + '; worst ' + tally.worst + 'px)' : ''}; the picture was made smaller on ${tally.small}${tally.small ? ' (smallest ' + Math.round(tally.smallest * 100) + '%)' : ''}`);
      await p.close();
    }
  }
  check(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(`ld: ${n - failed} of ${n} checks ok`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
