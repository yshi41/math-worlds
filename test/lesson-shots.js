/* Screenshots of concept lesson pages (the trick and the worked example, every step shown), phone width.
   node test/lesson-shots.js <folder> id [id ...]   (against the mock save service) */
const puppeteer = require('puppeteer-core'), path = require('path');
const { create } = require('./mockcloud.js');
const out = process.argv[2], ids = process.argv.slice(3);
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--mute-audio', '--disable-speech-api'] });
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); const m = create(); await m.attach(p);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').split(String.fromCharCode(92)).join('/'), { timeout: 90000 });
  await w(1200); await p.evaluate(() => document.querySelectorAll('.profile-card')[1].click()); await w(300);
  await p.evaluate(() => { const pl = window.__mw.saves.riley; pl.pre = window.COACH.pretestStart(3); pl.pre.done = true; });
  for (const id of ids) {
    await p.evaluate(id => { window.__mw.openLesson(id); const b = document.querySelector('#lsStepBtn'); for (let i = 0; i < 12; i++) if (!b.hidden) b.click(); }, id);
    await w(400); const el = await p.$('.lesson-card'); await el.screenshot({ path: out + '/' + id + '.png' });
  }
  if (errs.length) console.log('page errors:', errs);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
