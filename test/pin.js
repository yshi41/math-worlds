/* The parent PIN (Yan, 12/24/2026): node pin.js ../index.html
   The Parent view opens only after the PIN; the save service keeps the Parent view's changes only with the unlock the
   PIN gives. Talks only to the in-memory stand-in in mockcloud.js, here acting with a PIN set (TEST_PIN). */
const puppeteer = require('puppeteer-core'), path = require('path');
const { create, TEST_PIN } = require('./mockcloud.js');
const F = 'file:///' + path.resolve(process.argv[2] || '../index.html').split(String.fromCharCode(92)).join('/');
const wait = ms => new Promise(r => setTimeout(r, ms));
let n = 0, failed = 0; const check = (ok, what) => { n++; console.log((ok ? '  ok   ' : '  FAIL ') + what); if (!ok) failed++; };
const until = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await wait(60); } return false; };
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--mute-audio'] });
  const mock = create({ pin: true }), errs = [];
  mock.store.riley = { rev: 1, state: { cur: 5, games: 0, cs: {}, mist: {}, owned: [], char: {}, pset: { bmin: 20, off: false, t: 1 } } };
  const open = async () => { const p = await browser.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.setViewport({ width: 390, height: 800 }); await mock.attach(p);
    await p.evaluateOnNewDocument(() => { window.__mwNoTut = true; }); await p.goto(F); await until(() => p.evaluate(() => !document.querySelector('.profile-card').disabled)); return p; };
  const p = await open(), scr = () => p.evaluate(() => [...document.querySelectorAll('.screen')].find(s => !s.hidden).id);
  await p.click('#parentBtn'); await wait(150);
  check(await scr() === 'menu' && await p.evaluate(() => !document.querySelector('#pinRow').hidden), 'Parent view asks for the PIN and stays on the menu');
  await p.type('#pinIn', '11111'); await p.click('#pinGo'); await until(() => p.evaluate(() => /not right/.test(document.querySelector('#pinMsg').textContent)));
  check(await scr() === 'menu' && /not right/.test(await p.evaluate(() => document.querySelector('#pinMsg').textContent)), 'a wrong PIN keeps it shut');
  await p.evaluate(() => { document.querySelector('#pinIn').value = ''; }); await p.type('#pinIn', TEST_PIN); await p.click('#pinGo');
  await until(async () => await scr() === 'parent');
  check(await scr() === 'parent', 'the right PIN opens the Parent view');
  check(await p.evaluate(() => document.querySelector('#pinIn').value === ''), 'the PIN is cleared from the box');
  /* a change from the unlocked Parent view is saved */
  await p.evaluate(() => { const b = [...document.querySelectorAll('#pvTabs [data-kid]')].find(x => x.dataset.kid === 'riley'); if (b) b.click(); }); await wait(200);
  await p.evaluate(() => { const r = document.querySelector('#pvBmin'); r.value = '35'; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); });
  await until(() => p.evaluate(() => window.__mw.net.idle())); await wait(200);
  check(mock.store.riley.state.pset && mock.store.riley.state.pset.bmin === 35, 'a block-length change from the unlocked Parent view is saved (' + JSON.stringify(mock.store.riley.state.pset) + ')');
  /* a page that never typed the PIN cannot change it */
  const q = await open();
  await q.evaluate(() => { const s = window.__mw.saves.riley; s.pset = Object.assign({}, s.pset, { bmin: 5, t: Date.now() }); s.cur = (s.cur | 0) + 1; window.__mw.net.schedule('riley'); });
  await until(() => q.evaluate(() => window.__mw.net.idle())); await wait(200);
  check(mock.store.riley.state.pset.bmin === 35 && mock.store.riley.state.cur >= 6, 'without the PIN the block length stays as the parent set it, and the rest of the save still lands');
  check(await q.evaluate(() => window.__mw.saves.riley.pset.bmin) === 35, 'that page is sent back what really stands');
  await q.evaluate(() => { window.__mw.openParent('riley'); }); await wait(150);
  check(await q.evaluate(() => [...document.querySelectorAll('.screen')].find(s => !s.hidden).id) !== 'parent', 'opening the Parent view another way without the PIN goes back to the menu');
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  check(mock.stats.realHits === 0, 'the real save service was never touched');
  await browser.close();
  console.log((n - failed) + ' of ' + n + ' checks passed' + (failed ? ', ' + failed + ' FAILED' : '')); process.exit(failed ? 1 : 0);
})();
