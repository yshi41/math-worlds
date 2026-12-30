/* Problem makers that once made a right key with a wrong or impossible problem around it (found in the 12/19/2026
   sweep). Each check makes thousands of problems and fails if the old fault comes back.
     node test/answers.test.js */
const fs = require('fs'), path = require('path');
const C = require('../src/core.js'), dir = path.join(__dirname, '..', 'src', 'concepts');
for (const f of fs.readdirSync(dir).filter(f => /\.js$/.test(f)).sort()) require(path.join(dir, f));
const st = s => String(s).replace(/<[^>]+>/g, ' ').replace(/[−]/g, '-').replace(/\s+/g, ' ').trim();
const N = 3000; let fails = 0, checks = 0;
function check(name, id, d, bad) {
  let n = 0, ex = null;
  for (let s = 0; s < N; s++) { const p = C.gen(id, d, C.makeR(s * 7 + 1)); checks++; if (bad(p)) { n++; ex = ex || st(p.text).slice(0, 110); } }
  if (n) { fails++; console.log('FAIL', name, '(' + id + ' d' + d + '):', n, 'of', N, '\n   e.g.', ex); }
}
const nums = t => (t.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => +x.replace(/,/g, ''));
const prob = (t, k) => { const m = t.match(new RegExp(k + ' = ([\\d.]+)')); return m ? +m[1] : null; };

check('"start with the bigger number" names the bigger one', 'a_make10', 1, p => { const m = p.how[0].match(/bigger number, (\d+)/); return m && +m[1] < Math.max(...nums(st(p.text))); });
check('the asked In/Out is not already in the table', 'p_twostep', 1, p => st(p.vis).split(' ').filter(x => x === String(p.ans)).length > 1);
check('"the estimate is close" is true', 'n_estimate', 1, p => /-/.test(st(p.text)) && Math.abs(p.ans - (nums(st(p.text)).slice(-2).reduce((a, b) => a - b))) >= nums(st(p.text)).slice(-2).reduce((a, b) => a - b));
check('no "0 minutes" step', 't_elapsed', 2, p => p.steps.some(s => s.ans === 0));
/* second review, 12/24/2026 */
check('"minutes to" says how many minutes', 't_minute', 2, p => /Type the time for/.test(st(p.text)) && !(/for \d+ minutes? to \d+/.test(st(p.text)) && /^\d+ minutes? to \d+ means \d+ minutes? before/.test(st(p.how[0]))));
for (const d of [1, 2]) check('a labelled flat line never has its y asked for', 'x_cross', d, p => /y = -?\d+ (?:and|are|cross)/.test(st(p.text)) && /value of y|y -coordinate/.test(st(p.text)));
check('no flat line where the lines cross between grid points', 'x_cross', 2, p => /y = -?\d+ (?:and|cross)/.test(st(p.text)));
check('no 0.3000… or 0.3999…', 'f_repeat', 2, p => /0\.\d(?:000|999)/.test(st(p.text)));
check('"a" or "an" before the angle', 'g_pairs', 0, p => /\ba (?:8\d?|11|18)°/.test(st(p.text)));
check('"a" or "an" before the rectangle', 'g_areasplit', 2, p => /\bA (?:8|11|18) by/.test(st(p.text)));
check('no "1 boxes"', 's_multistep', 2, p => /\b1 boxes/.test(st(p.text)));
check('no "1 hours"', 's_rate', 1, p => /\b1 hours/.test(p.how.map(st).join(' ')));
check('no "1 liters"', 'g_massvol', 0, p => /(?:^|[^\d.])1 liters/.test(p.how.map(st).join(' ')));
check('no "1 wholes"', 'f_mixed', 0, p => /\b1 wholes/.test(p.how.map(st).join(' ')));
check('no "1 minutes"', 't_minute', 2, p => /\b1 minutes/.test(st(p.text) + ' ' + p.how.join(' ')));
check('no 9 × 1 at the first level', 'm_x9', 0, p => nums(st(p.text)).includes(1));
check('no "1 cups"', 'f_ratio', 0, p => /\b1 cups/.test(st(p.text)));
check('"does not go into" is true', 'f_ratio', 2, p => { const m = st(p.how[0]).match(/^(\d+) does not go into (\d+)/); return m && +m[2] % +m[1] === 0; });
check('remainder hint is true ("fits once")', 'fa_div2510', 1, p => p.traps.some(t => /fits into \d+ once/.test(t.why || '')));
check('"a" or "an" before the polygon', 'g_polygon', 0, p => /\ba (?:11|18|8)-/.test(st(p.text)));
check('the slanted side is as drawn (longer than the height)', 'g_tri', 2, p => { const m = st(p.vis || '').match(/(\d+) cm (\d+) cm (\d+) cm/); return m && +m[3] <= +m[2]; });
check('"x is bigger than x" never said', 'm_fixit', 0, p => /(\d+) is bigger than \1\b/.test(p.how.join(' ')));
check('no negative quantity for 5th grade', 'x_readexpr', 0, p => { const m = st(p.text).match(/([\d,]+) - ([\d,]+)/); return m && +m[1].replace(/,/g, '') < +m[2].replace(/,/g, ''); });
check('P(A or B) is never above 1', 'd_condformula', 0, p => { const t = st(p.text), a = prob(t, 'P\\(A\\)'), b = prob(t, 'P\\(B\\)'), ab = prob(t, 'P\\(A and B\\)'); return a != null && a + b - ab > 1 + 1e-9; });
check('P(A or B) is never above 1', 'd_condformula', 2, p => { const t = st(p.text), a = prob(t, 'P\\(A\\)'), b = prob(t, 'P\\(B\\)'), q = prob(t, 'P\\(A given B\\)'); return a + b - b * q > 1 + 1e-9; });
check('the two solutions are real', 'x_vieta', 1, p => { const m = st(p.text).match(/(\d)x\s*2\s*([+-])\s*(\d*)x\s*([+-])\s*(\d+)/); if (!m) return false; const a = +m[1], b = (m[2] === '-' ? -1 : 1) * (+m[3] || 1), c = (m[4] === '-' ? -1 : 1) * +m[5]; return b * b - 4 * a * c <= 0; });
check('r² + s² is never negative', 'x_vieta', 2, p => /r\s*2\s*\+\s*s\s*2/.test(st(p.text)) && p.ans < 0);
check('a decimal answer says to give a decimal', 'm_div5', 1, p => p.ans % 1 && !/as a decimal/.test(st(p.text)));
if (C.aNum(8) !== 'an 8' || C.aNum(11) !== 'an 11' || C.aNum(85) !== 'an 85' || C.aNum(18) !== 'an 18' || C.aNum(110) !== 'a 110' || C.aNum(12) !== 'a 12') { fails++; console.log('FAIL a or an before a number'); }
if (C.fmtD(193600) !== '$1,936.00') { fails++; console.log('FAIL money has thousands commas:', C.fmtD(193600)); }
/* In your head must mean in your head (Yan, 12/30/2026: "55 x 11 is not a mental math question", "928 x 11 is not
   mental math"). A product or square that is only quick with its trick is taught, then worked on paper. */
const prod = p => { const m = st(p.text).replace(/,(\d{3})/g, '$1').match(/^(?:What is )?(\d+) × (\d+)(?: = \?| \?)?$/); return m ? [+m[1], +m[2]] : null; };
const sq = p => { const m = String(p.text).replace(/,/g, '').match(/^(?:What is )?\s*(?:<[^>]+>\s*)*(\d+(?:\.\d+)?)\s*(?:<\/[^>]+>\s*)*<sup>2<\/sup>(?:\s|<[^>]+>|= \?|\?)*$/); return m ? +m[1] : null; };
const core = n => +String(n).replace(/0+$/, '');
for (const d of [0, 1, 2]) check('times 11 with a carry is pencil and paper', 'm_x11big', d, p => !p.paper);
check('3 × 11 is in your head', 'm_x11', 0, p => p.paper);
check('43 × 11 and 12 × 17 are on paper', 'm_x11', 2, p => !p.paper);
check('18 × 19 is on paper, 7 × 8 is in your head', 'm_gaps10', 2, p => { const f = prod(p); return f && p.paper !== Math.max(...f) > 12; });
check('4 × 25 is in your head, 16 × 25 is on paper', 'm_x25', 0, p => { const f = prod(p); return f && p.paper !== (core(f[0]) > 12 && core(f[1]) > 12); });
check('502 − 279 is on paper', 'a_countup', 2, p => { const n = nums(st(p.text)); return Math.abs(n[0] - n[1]) > 30 && !p.paper; });
{ /* everywhere: no bare two digits times two digits, three digits times anything, or square past 12 × 12 in your head */
  const bad = {};
  for (const c of C.LIST) for (let d = 0; d < 3; d++) for (let k = 0; k < 120; k++) {
    const p = C.gen(c.id, d, C.makeR(k * 131 + 17)); checks++; if (p.paper) continue; const f = prod(p), q = sq(p);
    if (f && ((core(f[0]) > 12 && core(f[1]) > 12) || (Math.max(core(f[0]), core(f[1])) > 99 && Math.min(core(f[0]), core(f[1])) > 1))) bad[c.id + ' d' + d] = st(p.text);
    if (q != null && (q > 12 || q % 1) && core(q) > 12) bad[c.id + ' d' + d] = st(p.text) + ' (a square)';
  }
  if (sq(C.gen('m_sq5', 0, C.makeR(3))) == null || !prod(C.gen('m_x11big', 0, C.makeR(3)))) { fails++; console.log('FAIL the guard no longer reads a bare square or product'); }
  for (const k in bad) { fails++; console.log('FAIL in your head, but it needs paper (' + k + '):', bad[k]); }
}
console.log('answers: ' + checks + ' problems, ' + (fails ? fails + ' checks failed' : 'all checks ok'));
process.exit(fails ? 1 : 0);
