/* Screenshots of the map, times tables, pyramids, long division and their parent-view cards, for a look by eye:
     node mode-shots.js <folder> [light|dark] [phoneS|phone|tablet|laptop] [../index.html or a web address]
   Mock save service only. */
const puppeteer = require('puppeteer-core'), path = require('path');
const { create } = require('./mockcloud.js');
const out = process.argv[2], scheme = process.argv[3] || 'light', view = process.argv[4] || 'phone', arg = process.argv[5] || '../index.html';
const F = /^https?:/.test(arg) ? arg : 'file:///' + path.resolve(arg).split(String.fromCharCode(92)).join('/');
const VIEWS = { phoneS: { width: 360, height: 600, isMobile: true, hasTouch: true }, phone: { width: 390, height: 664, isMobile: true, hasTouch: true }, tablet: { width: 820, height: 1050, hasTouch: true }, laptop: { width: 1366, height: 657 } };
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  if (!out) { console.log('usage: node mode-shots.js <folder> [light|dark] [phoneS|phone|tablet|laptop]'); process.exit(1); }
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--mute-audio', '--disable-speech-api'] });
  const p = await b.newPage(), m = create(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.setViewport(VIEWS[view]); await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]); await m.attach(p);
  await p.evaluateOnNewDocument(() => { window.__mwNoTut = true; window.__mwNoSmooth = true; });
  await p.goto(F); await w(1500);
  const shot = async (n, full) => { await w(700); await p.screenshot({ path: path.join(out, `${view}-${scheme}-${n}.png`), fullPage: !!full }); };
  const tap = async sel => { const e = await p.$(sel); if (e) await e.click(); await w(60); };
  const keys = async (area, str) => { for (const d of str) await tap(`${area} .key[data-k="${d}"]`); };
  await p.evaluate(() => document.querySelector('#kids button').click()); await w(300);
  await p.evaluate(() => { const m = window.__mw, pl = m.saves[m.player]; pl.pre = window.COACH.pretestStart(3); pl.pre.done = true; m.openHub(); });
  await shot('1-map', true);

  /* times tables: the picker, a fact, a miss, the results */
  await tap('#ttBtn'); await shot('2-tt-pick', true);
  await p.evaluate(() => { const T = [...document.querySelectorAll('#ttTabs .tt-tab')]; T.find(x => x.textContent === 'All').click(); for (const t of ['6', '7', '8']) [...document.querySelectorAll('#ttTabs .tt-tab')].find(x => x.textContent === t).click(); [...document.querySelectorAll('#ttNs .tt-n')][0].click(); });
  await tap('#ttGo');
  let first = true;
  for (let i = 0; i < 400; i++) { const s = await p.evaluate(() => { const T = window.__mw.TT; return T && T.cur ? { phase: T.phase, a: T.cur.a, b: T.cur.b } : null; }); if (!s || s.phase === 'end') break; if (s.phase !== 'ask') { await w(120); continue; }
    if (first) { await keys('#ttAns', String(s.a * s.b).slice(0, 1)); await shot('3-tt-fact'); await tap('#ttAns .key[data-k="⌫"]'); await keys('#ttAns', String(s.a * s.b + 1)); await tap('#ttCheck'); await tap('#ttCheck'); await shot('4-tt-miss'); first = false; continue; }
    await keys('#ttAns', String(s.a * s.b)); await tap('#ttCheck'); await tap('#ttCheck'); await w(150); }
  await shot('5-tt-done', true);

  /* pyramids */
  await tap('#ttChange'); await p.evaluate(() => { [...document.querySelectorAll('#ttModes button')][1].click(); [...document.querySelectorAll('#ttPks button')][1].click(); [...document.querySelectorAll('#ttNs button')][0].click(); });
  await shot('6-pyr-pick', true); await tap('#ttGo'); first = true;
  for (let i = 0; i < 400; i++) { const s = await p.evaluate(() => { const T = window.__mw.TT; return T && T.pyr ? { phase: T.phase, v: T.pyr.v, sel: T.pyr.sel } : null; }); if (!s || s.phase === 'end') break; if (s.phase !== 'ask') { await w(120); continue; }
    if (first) { await shot('7-pyr-brick'); await keys('#ttAns', String(s.v[s.sel] + 1)); await tap('#ttCheck'); await tap('#ttCheck'); await shot('8-pyr-miss'); first = false; continue; }
    await keys('#ttAns', String(s.v[s.sel])); await tap('#ttCheck'); await tap('#ttCheck'); await w(120); }
  await shot('9-pyr-done', true);
  await tap('#ttMap');

  /* long division: the start page, then one step at each help level of a 3-digit problem */
  await tap('#ldBtn'); await shot('10-ld-start', true);
  for (const lv of [1, 2, 3, 4]) {
    await p.evaluate(lv => { const m = window.__mw; m.saves[m.player].ld = { t: Date.now(), un: 8, lv, cs: 0, h: [{ t: Date.now() - 864e5, st: 3, n: 4, clean: 2, ms: 540000, miss: { D: 2, M: 0, S: 1, B: 0, A: 0 }, lv0: 1, lv1: 2 }] }; m.openLD(); document.querySelectorAll('#ldStages button')[3].click(); document.querySelector('#ldGo').click(); }, lv);
    await w(200);
    /* answer up to the second Divide, so there is work on the page */
    for (let i = 0; i < 30; i++) { const s = await p.evaluate(() => { const L = window.__mw.LD; if (!L || !L.P) return null; const s = L.P.steps[L.si]; return { phase: L.phase, op: s.op, ans: s.ans, si: L.si }; }); if (!s) break; if (s.phase !== 'ask') { await w(100); continue; }
      if (s.si >= 5) break; await keys('#ldAns', String(s.ans)); await tap('#ldCheck'); await tap('#ldCheck'); await w(450); }
    await shot('11-ld-level' + lv);
    await tap('#ldStop');
  }
  /* the parent view's cards */
  await p.evaluate(() => { const m = window.__mw; m.openParent(m.player); }); await w(500);
  await p.evaluate(() => { const c = [...document.querySelectorAll('#pvBody .pv-card')].find(x => /Times tables/.test(x.textContent)); if (c) c.scrollIntoView(); });
  await shot('12-parent-cards');
  console.log(errs.length ? 'page errors: ' + errs.join(' | ') : 'no page errors', '· shots in', out);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
