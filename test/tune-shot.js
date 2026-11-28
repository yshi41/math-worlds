/* Screenshots of the parent view's Practice blocks and Tailored cards, phone and laptop, against the mock save service.
   node tune-shot.js ../index.html <saves.json> <folder> [kid] */
const puppeteer = require('puppeteer-core'), path = require('path'), fs = require('fs');
const { create } = require('./mockcloud.js');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const [file, SAVES, OUT, KID = 'riley'] = process.argv.slice(2);
const F = 'file:///' + path.resolve(file).split(String.fromCharCode(92)).join('/');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--mute-audio', '--disable-gpu'] }), errs = [];
  for (const [name, vp] of [['phone', { width: 390, height: 844, deviceScaleFactor: 2 }], ['laptop', { width: 1280, height: 800 }]]) {
    const mock = create(), s = JSON.parse(fs.readFileSync(SAVES, 'utf8')).players; for (const k in s) mock.store[k] = JSON.parse(JSON.stringify(s[k]));
    const p = await browser.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.setViewport(vp); await mock.attach(p); await p.goto(F);
    await p.waitForFunction(() => !document.querySelector('.profile-card').disabled, { timeout: 20000 });
    await p.evaluate(k => window.__mw.openParent(k), KID); await new Promise(r => setTimeout(r, 600));
    const wide = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    const box = await p.evaluate(() => { const c = [...document.querySelectorAll('#pvBody .pv-card')].filter(x => /Practice blocks|Tailored for/.test(x.querySelector('h3') ? x.querySelector('h3').textContent : ''));
      const a = c[0].getBoundingClientRect(), b = c[c.length - 1].getBoundingClientRect(); return { y: a.top + window.scrollY, h: b.bottom - a.top }; });
    await p.screenshot({ path: path.join(OUT, `tune-${name}.png`), clip: { x: 0, y: box.y - 8, width: vp.width, height: Math.min(box.h + 16, 2400) } });
    console.log(name + ': ' + (wide ? 'SCROLLS SIDEWAYS' : 'fits the width') + ', ' + path.join(OUT, `tune-${name}.png`));
    await p.close();
  }
  if (errs.length) console.log('page errors: ' + errs.join(' | '));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
