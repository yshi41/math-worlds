/* Times tables, with real taps: node tt.js ../index.html
   Opens the mode from the map, picks tables, plays a drill on a phone and a laptop (right answers, a miss, typing the
   right answer after it, the fact coming back), checks nothing scrolls sideways or off the screen, and that the facts
   are saved. Talks to the in-memory stand-in in mockcloud.js only. */
const puppeteer = require('puppeteer-core');
const path = require('path');
const { create } = require('./mockcloud.js');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const arg = process.argv[2] || '../index.html', file = path.resolve(arg);
/* a web address plays the deployed page (still against the stand-in save service, never the real one) */
const F = /^https?:/.test(arg) ? arg : 'file:///' + file.split(String.fromCharCode(92)).join('/');
const shots = process.argv[3] || null;
const wait = ms => new Promise(r => setTimeout(r, ms));
let n = 0, failed = 0;
const check = (ok, what) => { n++; if (!ok) { failed++; console.log('  FAIL', what); } };
const until = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await wait(80); } return false; };

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--mute-audio', '--disable-speech-api', '--disable-gpu'] });
  const errs = [];
  for (const [name, vp] of [['phone', { width: 360, height: 600, isMobile: true, hasTouch: true }], ['laptop', { width: 1280, height: 600 }]]) {
    const mock = create(); const p = await browser.newPage();
    p.on('pageerror', e => errs.push(name + ' pageerror: ' + e.message));
    await p.setViewport(vp); await mock.attach(p);
    await p.evaluateOnNewDocument(() => { window.__mwNoTut = true; });
    await p.goto(F);
    await until(() => p.evaluate(() => document.querySelectorAll('#kids button').length > 0));
    await p.evaluate(() => document.querySelector('#kids button').click());
    await until(() => p.evaluate(() => !document.querySelector('#hub').hidden));
    const tap = sel => p.evaluate(s => { const e = typeof s === 'string' ? document.querySelector(s) : null; if (!e) return false; e.scrollIntoView({ block: 'center' }); return true; }, sel).then(async ok => { if (!ok) return false; const h = await p.$(sel); await h.click(); return true; });
    check(await p.evaluate(() => !!document.querySelector('#ttBtn') && /Times tables/.test(document.querySelector('#ttBtn').textContent)), name + ': the map has a Times tables button');
    await tap('#ttBtn'); await wait(150);
    check(await p.evaluate(() => !document.querySelector('#tt').hidden && !document.querySelector('#ttPickPane').hidden), name + ': the picker opens');
    check(await p.evaluate(() => document.querySelectorAll('#ttGrid .tt-grid span').length === 121), name + ': a 10 × 10 chart with headers');
    /* pick only the 7 and 8 tables, 10 facts */
    await p.evaluate(() => [...document.querySelectorAll('#ttTabs .tt-tab')].find(b => b.textContent === 'All').click()); await wait(50);
    check(await p.evaluate(() => document.querySelector('#ttGo').disabled), name + ': no tables, no start');
    for (const t of ['7', '8']) await p.evaluate(t => [...document.querySelectorAll('#ttTabs .tt-tab')].find(b => b.textContent === t).click(), t);
    await p.evaluate(() => [...document.querySelectorAll('#ttNs .tt-n')].find(b => b.textContent.startsWith('10')).click());
    check(await p.evaluate(() => /10 facts · the 7 and 8 tables/.test(document.querySelector('#ttGo').textContent)), name + ': the start button says what is picked');
    check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ': picker, no sideways scroll');
    if (shots) await p.screenshot({ path: path.join(shots, name + '-pick.png'), fullPage: true });
    await tap('#ttGo'); await wait(100);
    let missed = false, sawAgain = false, steps = 0;
    while (steps++ < 40) {
      const st = await p.evaluate(() => { const T = window.__mw && window.__mw.TT; return T ? { phase: T.phase, a: T.cur && T.cur.a, b: T.cur && T.cur.b, again: T.cur && T.cur.again, tries: T.cur && T.cur.tries } : null; });
      if (!st || st.phase === 'end') break;
      if (st.phase !== 'ask') { await wait(100); continue; }
      check(st.a === 7 || st.a === 8 || st.b === 7 || st.b === 8, name + ': every fact is from the 7 or 8 table');
      if (st.again) sawAgain = true;
      const fits = await p.evaluate(() => { const r = document.querySelector('#ttCheck').getBoundingClientRect(), k = [...document.querySelectorAll('#ttAns .key')].map(b => b.getBoundingClientRect()); return r.bottom <= innerHeight + 1 && k.every(x => x.bottom <= innerHeight + 1) && document.documentElement.scrollHeight <= innerHeight + 1; });
      check(fits, name + ': the fact, keys and Check fit the screen (' + JSON.stringify(st) + ')');
      let ans = String(st.a * st.b);
      if (!missed && st.tries === 0) { ans = String(st.a * st.b + 1); missed = true; }
      for (const d of ans) { const k = await p.$(`#ttAns .key[data-k="${d}"]`); await k.click(); }
      const shown = await p.evaluate(() => document.querySelector('#ttAns .kp-display').textContent);
      check(shown.startsWith(ans), name + ': what is typed shows in the box (' + shown + ')');
      if (shots && steps === 1) await p.screenshot({ path: path.join(shots, name + '-play.png') });
      await tap('#ttCheck'); await tap('#ttCheck'); await wait(120);
      if (ans !== String(st.a * st.b)) {
        check(await p.evaluate(() => document.querySelector('#ttFb').classList.contains('bad') && /to go on/.test(document.querySelector('#ttFb').textContent)), name + ': a miss shows the fact');
        if (shots) await p.screenshot({ path: path.join(shots, name + '-miss.png') });
        continue;
      }
      await until(() => p.evaluate(() => { const T = window.__mw.TT; return !T || T.phase !== 'done'; }), 3000);
    }
    check(sawAgain, name + ': a missed fact comes back');
    check(await p.evaluate(() => !document.querySelector('#ttDonePane').hidden), name + ': the results show');
    check(await p.evaluate(() => document.querySelector('#ttRight').textContent === '9 of 10'), name + ': 9 of 10 right first try');
    check(await p.evaluate(() => document.querySelectorAll('#ttMissed span').length === 1), name + ': the missed fact is listed');
    if (shots) await p.screenshot({ path: path.join(shots, name + '-done.png'), fullPage: true });
    const save = await p.evaluate(() => JSON.parse(JSON.stringify(window.__mw.saves[window.__mw.player] || {})));
    check(save.tt && Object.keys(save.tt.f).length >= 5 && save.tt.h.length === 1 && save.tt.h[0].ok === 9, name + ': the facts and the drill are in the save');
    await until(async () => { const s = mock.saves && mock.saves(); return true; }, 100);
    await tap('#ttMap'); await wait(150);
    check(await p.evaluate(() => !document.querySelector('#hub').hidden), name + ': Map goes back to the map');
    await p.close();
  }
  check(!errs.length, 'no page errors: ' + errs.join(' | '));
  await browser.close();
  console.log(`tt: ${n - failed} of ${n} checks ok`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
