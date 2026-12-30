/* Screenshots of the lesson page that opens a new level (17.0): node level-lesson-shots.js <folder> [id ...]
   Plays level 1 of each concept right three times with the stand-in save service, then photographs the page that
   comes up for level 2, on two phone sizes. Prints whether the page fits its width and where Keep going sits. */
const puppeteer = require('puppeteer-core'), path = require('path'), fs = require('fs');
const { create } = require('./mockcloud.js');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const F = 'file:///' + path.resolve(__dirname, '../index.html').split(String.fromCharCode(92)).join('/');
const out = path.resolve(process.argv[2] || 'shots'), ids = process.argv.slice(3).length ? process.argv.slice(3) : ['m_x11big', 'a_plus9'];  /* Times 11 with carrying is still locked for the test kid: inside a round the page must offer Keep going anyway */
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--mute-audio', '--disable-speech-api', '--disable-gpu'] });
  let bad = 0;
  for (const [name, vp] of [['phone', { width: 390, height: 740, deviceScaleFactor: 2 }], ['small', { width: 360, height: 600, deviceScaleFactor: 2 }]]) for (const id of ids) {
    const mock = create(), p = await browser.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.setViewport(vp); await mock.attach(p); await p.evaluateOnNewDocument(() => { window.__mwNoTut = true; });
    await p.goto(F); for (let i = 0; i < 100 && await p.evaluate(() => document.querySelector('.profile-card').disabled); i++) await wait(80);
    await p.evaluate(() => document.querySelectorAll('.profile-card')[1].click()); await wait(200);
    await p.evaluate(id => window.__mw.startLearn(id), id); await wait(200);
    let fb = '';
    for (let i = 0; i < 3; i++) { await p.evaluate(() => window.__mw.answerRight()); await wait(80); fb = await p.evaluate(() => document.querySelector('#feedback').textContent); await p.evaluate(() => { const b = document.querySelector('#nextQBtn'); if (!b.hidden) b.click(); }); await wait(150); }
    const r = await p.evaluate(() => { const L = document.querySelector('#lesson'), b = document.querySelector('#startBtn').getBoundingClientRect(); const sb = document.querySelector('#lsStepBtn'); for (let i = 0; i < 8; i++) if (!sb.hidden) sb.click();
      return { lesson: !L.hidden, head: document.querySelector('#lsExH').textContent, status: document.querySelector('#lsStatus').textContent, btn: document.querySelector('#startBtn').textContent, shown: !document.querySelector('#startBtn').hidden && document.querySelector('#lsLocked').hidden && document.querySelector('#testOutBtn').hidden, mode: document.querySelector('#lsMode').textContent.trim().replace(/\s+/g, ' '), wide: document.documentElement.scrollWidth > window.innerWidth + 1, q: document.querySelector('#lsExQ').textContent.trim().replace(/\s+/g, ' '), steps: document.querySelectorAll('#lsExSteps li').length }; });
    await wait(200); await p.screenshot({ path: path.join(out, `level2-${id}-${name}.png`), fullPage: true });
    await p.evaluate(() => document.querySelector('#startBtn').click()); await wait(200);
    const back = await p.evaluate(id => { const R = window.__mw.RD; return { play: !document.querySelector('#play').hidden, d: R && R.cur ? R.cur.p.d : null, done: R ? R.mainDone : null, ls: window.__mw.saves.riley.cs[id].ls }; }, id);
    const ok = r.lesson && /level 2/.test(r.head) && /^New level/.test(r.status) && /watch one at the new level/.test(fb) && r.btn === 'Keep going' && r.shown && !r.wide && back.play && back.d === 1 && back.done === 3 && back.ls === 2 && !errs.length; if (!ok) bad++;
    console.log((ok ? 'ok   ' : 'FAIL ') + name + ' ' + id + ': "' + fb.trim().replace(/\s+/g, ' ').slice(0, 70) + '" -> ' + JSON.stringify(r) + ' -> ' + JSON.stringify(back) + (errs.length ? ' errors: ' + errs.join('; ') : ''));
    await p.close();
  }
  await browser.close(); console.log(bad ? bad + ' failed' : 'level lesson: all ok'); process.exit(bad ? 1 : 0);
})();
