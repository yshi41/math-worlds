/* Multiplication pyramids, with real taps: node tt-pyr.js ../index.html [folder]
   Plays "Build up" and "Missing bricks" pyramids on a phone and a laptop: what is typed shows in the lit brick, a miss
   says how to find the brick and a second miss gives the answer, a brick can be picked by tapping it, every brick is the
   two under it multiplied, nothing goes off the screen, and the drill is saved. Mock save service only. */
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
  /* the pyramids themselves, many times over */
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--mute-audio', '--disable-speech-api', '--disable-gpu'] });
  const errs = [];
  for (const [name, vp] of [['phone', { width: 360, height: 600, isMobile: true, hasTouch: true }], ['laptop', { width: 1280, height: 600 }]]) {
    for (const kind of ['up', 'mix']) {
      const mock = create(); const p = await browser.newPage();
      p.on('pageerror', e => errs.push(name + ' pageerror: ' + e.message));
      await p.setViewport(vp); await mock.attach(p);
      await p.evaluateOnNewDocument(() => { window.__mwNoTut = true; });
      await p.goto(F);
      await until(() => p.evaluate(() => document.querySelectorAll('#kids button').length > 0));
      await p.evaluate(() => document.querySelector('#kids button').click());
      await until(() => p.evaluate(() => !document.querySelector('#hub').hidden));
      await (await p.$('#ttBtn')).click(); await wait(120);
      const pick = (box, txt) => p.evaluate((b, t) => [...document.querySelectorAll(b + ' button')].find(x => x.textContent.startsWith(t)).click(), box, txt);
      await pick('#ttModes', 'Pyramids'); await wait(50);
      check(await p.evaluate(() => !document.querySelector('#ttPyrOpts').hidden && document.querySelector('#ttNsH').textContent === 'How many pyramids?'), `${name}/${kind}: pyramid options show`);
      await pick('#ttPks', kind === 'up' ? 'Build up' : 'Missing'); await pick('#ttNs', '3 pyramids');
      check(await p.evaluate(() => /3 pyramids/.test(document.querySelector('#ttGo').textContent)), `${name}/${kind}: the start button says 3 pyramids`);
      check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}/${kind}: picker, no sideways scroll`);
      if (shots && kind === 'mix') await p.screenshot({ path: path.join(shots, name + '-pyr-pick.png'), fullPage: true });
      await (await p.$('#ttGo')).click(); await wait(100);
      let steps = 0, missedOnce = false, tapped = false, shot = 0, pyrs = 0, lastPyr = null;
      while (steps++ < 80) {
        const st = await p.evaluate(() => { const T = window.__mw.TT; if (!T || T.phase === 'end') return null; const Y = T.pyr; return { phase: T.phase, v: Y.v, given: [...Y.given], known: [...Y.known], sel: Y.sel, tries: Y.tries, i: T.i }; });
        if (!st) break;
        if (st.phase !== 'ask') { await wait(100); continue; }
        const key = st.v.join(',') + '|' + st.given.join(',');
        if (key !== lastPyr) { lastPyr = key; pyrs++;
          const [a, b, c, m1, m2, top] = st.v;
          check(m1 === a * b && m2 === b * c && top === m1 * m2 && m1 <= 10 && m2 <= 10 && Math.max(a, b, c) <= 10, `${name}/${kind}: each brick is the two under it multiplied, all facts to 10 × 10 (${st.v})`);
          if (kind === 'up') check(st.given.join() === '0,1,2', `${name}/${kind}: build up gives the bottom row`);
          else check(st.given.length === 3 && st.given.join() !== '0,1,2', `${name}/${kind}: missing bricks gives 3 bricks, not only the bottom row`);
        }
        const fits = await p.evaluate(() => { const r = document.querySelector('#ttCheck').getBoundingClientRect(), k = [...document.querySelectorAll('#ttAns .key'), ...document.querySelectorAll('#ttQ .tt-brick')].map(b => b.getBoundingClientRect()); return r.bottom <= innerHeight + 1 && k.every(x => x.bottom <= innerHeight + 1 && x.right <= innerWidth + 1 && x.left >= -1) && document.documentElement.scrollHeight <= innerHeight + 1; });
        check(fits, `${name}/${kind}: pyramid, keys and Check fit the screen (${JSON.stringify(st)})`);
        /* once, tap a different brick that can be worked out */
        if (!tapped) {
          const other = await p.evaluate(sel => { const b = [...document.querySelectorAll('#ttQ .tt-brick.empty')].map(x => +x.dataset.i).filter(i => i !== sel); return b; }, st.sel);
          for (const i of other) { const el = await p.$(`#ttQ .tt-brick[data-i="${i}"]`); await el.click(); await wait(60);
            const now = await p.evaluate(() => window.__mw.TT.pyr.sel); if (now === i) { tapped = true; break; } }
          if (tapped) continue;
        }
        const sel = await p.evaluate(() => window.__mw.TT.pyr.sel), want = st.v[sel];
        let ans = String(want);
        if (!missedOnce) ans = String(want + 1);
        for (const d of ans) await (await p.$(`#ttAns .key[data-k="${d}"]`)).click();
        const shown = await p.evaluate(() => document.querySelector('#ttQ .tt-brick.sel').textContent);
        check(shown === ans, `${name}/${kind}: typing shows in the lit brick (${shown} for ${ans})`);
        const rel = await p.evaluate(() => document.querySelectorAll('#ttQ .tt-brick.rel').length);
        check(rel === 2, `${name}/${kind}: the two bricks it comes from are outlined`);
        if (shots && kind === 'mix' && shot++ === 0) await p.screenshot({ path: path.join(shots, name + '-pyr-play.png') });
        await (await p.$('#ttCheck')).click(); await (await p.$('#ttCheck')).click(); await wait(80);
        if (!missedOnce) {
          check(await p.evaluate(() => /Not quite/.test(document.querySelector('#ttFb').textContent)), `${name}/${kind}: a first miss says how to find the brick`);
          for (const d of String(want + 2)) await (await p.$(`#ttAns .key[data-k="${d}"]`)).click();
          await (await p.$('#ttCheck')).click(); await (await p.$('#ttCheck')).click(); await wait(80);
          check(await p.evaluate(w => new RegExp('Type ' + w + ' to go on').test(document.querySelector('#ttFb').textContent), want), `${name}/${kind}: a second miss gives the answer`);
          if (shots && kind === 'mix') await p.screenshot({ path: path.join(shots, name + '-pyr-miss.png') });
          missedOnce = true; continue;
        }
        await until(() => p.evaluate(() => { const T = window.__mw.TT; return !T || T.phase !== 'done'; }), 4000);
      }
      check(pyrs === 3, `${name}/${kind}: 3 pyramids played (${pyrs})`);
      check(await p.evaluate(() => !document.querySelector('#ttDonePane').hidden && /Bricks right first try/.test(document.querySelector('#ttRightL').textContent)), `${name}/${kind}: the results show bricks`);
      const r = await p.evaluate(() => document.querySelector('#ttRight').textContent), m = r.match(/^(\d+) of (\d+)$/);
      check(m && +m[2] === (kind === 'up' ? 9 : 9) && +m[1] === +m[2] - 1, `${name}/${kind}: all but one brick right first try (${r})`);
      if (shots && kind === 'mix') await p.screenshot({ path: path.join(shots, name + '-pyr-done.png'), fullPage: true });
      const save = await p.evaluate(() => JSON.parse(JSON.stringify(window.__mw.saves[window.__mw.player] || {})));
      const h = save.tt && save.tt.h && save.tt.h[save.tt.h.length - 1];
      check(h && h.kind === 'pyr' && h.pk === kind && h.n === 3 && h.bricks === 9, `${name}/${kind}: the drill is saved as pyramids`);
      /* the picker remembers pyramids next time */
      await (await p.$('#ttChange')).click(); await wait(80);
      check(await p.evaluate(() => !document.querySelector('#ttPyrOpts').hidden), `${name}/${kind}: Change tables keeps pyramids picked`);
      await p.close();
    }
  }
  check(!errs.length, 'no page errors: ' + errs.join(' | '));
  await browser.close();
  console.log(`tt-pyr: ${n - failed} of ${n} checks ok`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
