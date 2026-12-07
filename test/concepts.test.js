/* Checks every concept's problem maker.
   node test/concepts.test.js                    all concept files, 200 problems per concept and difficulty
   node test/concepts.test.js --file a1.js       only the concepts defined in src/concepts/a1.js (other files still load if present)
   node test/concepts.test.js --n 50             fewer problems
   node test/concepts.test.js --show a_plus9     print sample problems (text, answer, how, steps, traps) for one concept
   node test/concepts.test.js --strict           also fail on links to concept ids that do not exist (run once all files exist)
   node test/concepts.test.js --trick            also fail on a concept whose lesson has no trick lines or picture (on with --strict) */
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : (args[i + 1] || true); };
const N = +(opt('--n') || 200), ONLY = opt('--file'), SHOW = opt('--show'), STRICT = args.includes('--strict'), TRICK = args.includes('--trick') || STRICT;
const C = require('../src/core.js');
const dir = path.join(__dirname, '..', 'src', 'concepts');
const files = fs.readdirSync(dir).filter(f => /\.js$/.test(f)).sort();
const owner = {};
for (const f of files) { const before = C.LIST.length; require(path.join(dir, f)); C.LIST.slice(before).forEach(c => owner[c.id] = f); }
const strandIds = C.STRANDS.map(s => s.id);
const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
let fails = 0, warns = 0, checks = 0;
const fail = (id, msg, p) => { fails++; if (fails <= (process.env.MAXF || 60)) console.log('FAIL', id, msg, p ? '\n   ' + strip(p.text).slice(0, 160) + ' | ans ' + JSON.stringify(p.ans) : ''); };
const warn = (id, msg) => { warns++; if (warns <= 60) console.log('warn', id, msg); };
const BAD = /undefined|NaN|Infinity|\[object|null\b|function\s*\(/;
function validAns(type, v, dur) {
  switch (type) {
    case 'num': return typeof v === 'number' && isFinite(v);
    case 'frac': return v && Number.isInteger(v.n) && Number.isInteger(v.d) && v.d !== 0;
    case 'money': return Number.isInteger(v) && v >= 0;
    case 'time': return v && Number.isInteger(v.h) && Number.isInteger(v.m) && v.m >= 0 && v.m < 60 && (dur ? v.h >= 0 : v.h >= 1 && v.h <= 12);
    case 'rem': return v && Number.isInteger(v.q) && Number.isInteger(v.r) && v.q >= 0 && v.r >= 0;
  }
  return false;
}
function checkProblem(id, p, where) {
  checks++;
  if (!p.text || typeof p.text !== 'string') return fail(id, where + ': no text', p);
  if (!C.TYPES.includes(p.type)) return fail(id, where + ': bad type ' + p.type, p);
  if (!validAns(p.type, p.ans, p.dur)) return fail(id, where + ': bad answer ' + JSON.stringify(p.ans), p);
  if (p.type === 'frac' && p.low) { const [a, b] = C.reduce(p.ans.n, p.ans.d); if (a !== p.ans.n || b !== p.ans.d) warn(id, where + ': low answer not stored in lowest terms ' + JSON.stringify(p.ans)); }
  if (p.type === 'num' && Math.abs(p.ans) >= 1e9) warn(id, where + ': very large answer ' + p.ans);
  if (p.type === 'num' && String(p.ans).replace(/^-/, '').replace('.', '').length > 10) warn(id, where + ': long answer ' + p.ans);
  const raw = C.rawFor(p), back = C.parse(p, raw);
  if (!C.eqAns(p, back)) fail(id, where + ': typing the answer (' + raw + ') is not accepted', p);
  const all = [p.text, p.vis || '', p.howVis || '', ...(p.how || []), p.hint || ''].join(' ');
  if (BAD.test(strip(all))) fail(id, where + ': text has ' + strip(all).match(BAD)[0], p);
  readable(id, p, where);
  if (/(^|[\s=(\[,:+×÷])-\s?\d/.test(strip(p.text + ' ' + (p.how || []).join(' ') + ' ' + (p.traps || []).map(t => t.why || '').join(' ')))) warn(id, where + ': hyphen used as a minus sign (use C.MINUS or C.num): ' + strip(p.text).slice(0, 80));
  return true;
}
/* reading limits, grades 2 to 8 (C.layout): how many words a sentence may have, how many words and sentences a whole
   problem may have (notes on how to type the answer are not counted), no semicolons, no asides in brackets up to 5th
   grade, and nothing but a typing note after the question. A problem must also say whether it is in your head or on
   paper, and a word problem is always paper. */
const READ = g => g <= 3 ? { max: 13, w: g === 2 ? 28 : 34, s: 4 } : g <= 5 ? { max: 16, w: 42, s: 5 } : { max: 20, w: 50, s: 5 };
/* The limits are for the problem's reading grade (C.readGrade: one grade below the concept, never below 2nd), so a
   child who meets a concept a grade ahead of her own can still read it. Long words: a word of 3+ syllables at reading
   grade 2, 4+ at 3 and 4, 5+ above, has to be a math word the concept's grade teaches (MATH_W) or an everyday word
   children that age know (EASY_W). American spelling only. */
const syl = w => w.toLowerCase().split('-').reduce((a, x) => { x = x.replace(/[’']s$/, '').replace(/[^a-z]/g, ''); if (!x) return a; if (x.length <= 3) return a + 1;
  x = x.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, ''); const m = x.match(/[aeiouy]{1,2}/g); return a + Math.max(1, m ? m.length : 1); }, 0);
const MATH_W = {}; Object.entries({
  2: 'altogether hexagon hexagons pentagon pentagons quadrilateral quadrilaterals rectangle hundred hundreds thousand thousands centimeter centimeters o’clock',
  3: 'perimeter fraction fractions kilogram kilograms milliliter milliliters equally parallelogram rhombuses rectangles multiply multiplying multiplied division estimate estimated',
  4: 'decimal decimals hundredths divisible remainder multiple multiples polygon polygons trapezoid symmetry parallel equivalent denominator numerator millimeter millimeters kilometer kilometers isosceles',
  5: 'coordinate coordinates x-coordinate y-coordinate thousandths',
  6: 'coefficient interquartile deviation absolute negative negatives positive positives quartile triangular pyramid observations integer integers simplify variable variables',
  7: 'probability proportional proportionality circumference diameter complementary supplementary experimental right-triangle',
  8: 'hypotenuse dilation hemisphere counterclockwise scientific notation equation equations solution solutions infinitely octagon nonagon decagon cylinder diagonal' })
  .forEach(([g, l]) => l.split(' ').forEach(w => MATH_W[w] = +g));
const EASY_W = new Set(('every everyone everything together another family families favorite banana bananas strawberry strawberries ' +
  'watermelon basketball somewhere wednesday wednesdays saturday saturdays notebook notebooks potato potatoes eraser erasers ' +
  'different possible regular bracelet bracelets lemonade leftover leftovers evenly exactly identical opposite library afternoon ' +
  'homework tomorrow temperature temperatures skateboard submarine magazines relationship average averages separate interest ' +
  'kilometer kilometers difference similar ordinary').split(' '));
function wordsOk(id, p, where, t, rg) {
  const lim = rg <= 2 ? 3 : rg <= 4 ? 4 : 5, c = C.S[id];
  for (const w of C.wordList(t)) {
    const k = w.toLowerCase().replace(/[’']s$/, '');
    if (syl(k) < lim || EASY_W.has(k) || (MATH_W[k] && MATH_W[k] <= c.g)) continue;
    fail(id, where + ': "' + w + '" is a hard word for reading grade ' + rg + ' (use an easier word, or add it to MATH_W / EASY_W)', p);
  }
  const m = t.match(/(?:colours?|favourite|labelled|flavours?|centre|metres?|litres?)/i); if (m) fail(id, where + ': British spelling "' + m[0] + '"', p);
}
function readable(id, p, where) {
  const c = C.S[id]; if (!c) return;
  if (typeof p.paper !== 'boolean') fail(id, where + ': no mode (in your head or pencil and paper)', p);
  if (c.s === 'story' && !p.paper) fail(id, where + ': a word problem must be pencil and paper', p);
  if (!p.html || !Array.isArray(p.parts) || !p.parts.length || !p.read) return fail(id, where + ': not laid out', p);
  if (c.g > 8) return;
  const rg = C.readGrade(c), L = READ(rg), r = p.read, main = p.parts.filter(x => x.k !== 'note'), t = main.map(x => C.bare(x.h)).join(' ');
  if (r.max > L.max) fail(id, where + ': a sentence of ' + r.max + ' words (limit ' + L.max + ' at reading grade ' + rg + ')', p);
  if (r.w > L.w) fail(id, where + ': ' + r.w + ' words to read (limit ' + L.w + ' at reading grade ' + rg + ')', p);
  if (r.s > L.s) fail(id, where + ': ' + r.s + ' sentences (limit ' + L.s + ' at reading grade ' + rg + ')', p);
  wordsOk(id, p, where, t, rg);
  if (/ step /.test(where)) return; /* break-down steps are short prompts: only the length limits apply */
  if (/;/.test(t)) fail(id, where + ': semicolon: use two sentences', p);
  if (c.g <= 5 && /\([^()]*[A-Za-z]{3,}[^()]*\)/.test(t)) fail(id, where + ': an aside in brackets: say it in a sentence', p);
  /* say it once: no sentence twice, and when the picture is the written sum (columns, a division bracket) the
     sentences do not repeat its numbers (a typing note may show how to type) */
  const said = main.map(x => C.bare(x.h).toLowerCase()); if (new Set(said).size < said.length) fail(id, where + ': the same sentence twice', p);
  if (/class="stack"/.test(p.vis || '') && /\d/.test(t)) fail(id, where + ': the picture shows the sum, so the text must not repeat its numbers', p);
  if (/\b(?:Find the (?:mistake|rule)|Estimate first, then)\b/.test(t)) fail(id, where + ': an instruction the answer does not check (ask it as part 1 with first, or drop it)', p);
  const ai = main.map(x => x.k).lastIndexOf('ask');
  if (ai >= 0 && main.slice(ai + 1).some(x => x.k === 'say')) fail(id, where + ': text after the question: put the question last', p);
}
const ids = C.LIST.filter(c => !ONLY || owner[c.id] === ONLY).map(c => c.id);
if (SHOW) {
  const c = C.S[SHOW]; if (!c) { console.log('no concept', SHOW); process.exit(1); }
  console.log(c.id, '| g' + c.g, c.s, '|', c.title, '\n tip:', c.tip, '\n pre:', c.pre.join(', ') || '-');
  const R = C.makeR(7);
  for (let d = 0; d < 3; d++) for (let k = 0; k < 3; k++) {
    const p = C.gen(SHOW, d, R);
    console.log('\n[d' + d + '] ' + strip(p.text) + (p.vis ? '  [picture]' : '') + '\n   answer: ' + strip(C.ansText(p)) + '  (type ' + p.type + (p.low ? ', lowest terms' : '') + ', keys ' + C.keysFor(p).join(' ') + ')');
    (p.how || []).forEach(h => console.log('   how: ' + strip(h)));
    if (p.first) console.log('   part 1: ' + strip(p.first.text) + ' -> ' + strip(C.ansText(p.first)) + '\n   part 2: the question above');
    (p.steps || []).forEach(s => console.log('   step: ' + strip(s.text) + ' -> ' + strip(C.ansText(s))));
    (p.traps || []).forEach(t => console.log('   trap: ' + strip(C.ansText(p, t.v)) + ' -> ' + (t.c || '(same)') + ': ' + strip(t.why || '')));
  }
  process.exit(0);
}
for (const id of ids) {
  const c = C.S[id];
  if (!strandIds.includes(c.s)) fail(id, 'unknown strand ' + c.s);
  if (!Number.isInteger(c.g) || c.g < 2 || c.g > 12) fail(id, 'grade must be 2..12, got ' + c.g);
  if (!c.title || !c.tip) fail(id, 'needs a title and a tip');
  if (c.tip && c.tip.length > 260) warn(id, 'tip is long (' + c.tip.length + ' chars)');
  /* the lesson's trick: a picture and short lines (12/6/2026). A phrase is at most 8 words and one idea (no ';',
     no second clause after a comma); a '#' line is one line of math; 3 to 7 lines; the picture draws cleanly */
  if (!c.trick) (TRICK ? fail : warn)(id, 'no trick lines (lesson shows the old tip)');
  else {
    if (!Array.isArray(c.trick) || c.trick.length < 2 || c.trick.length > 7) fail(id, 'trick needs 2 to 7 lines');
    for (const l of c.trick) {
      const t = String(l);
      if (/^#/.test(t)) { if (t.replace(/^#\s*/, '').length > 30) fail(id, 'trick math line over 30 characters: ' + t); if (/[A-Za-z]{4,}/.test(t)) fail(id, 'trick math line has words (make it a phrase): ' + t); }
      else { const w = t.split(/\s+/).filter(Boolean).length; if (w > 8) fail(id, 'trick phrase over 8 words (' + w + '): ' + t); if (/;|, (?:and|but|so|then|which)\b/.test(t)) fail(id, 'trick phrase joins two ideas: ' + t); if (/<[a-z]/i.test(t)) fail(id, 'trick lines are plain text: ' + t); }
    }
    if (!c.pic) (TRICK ? fail : warn)(id, 'no picture for the trick');
    else { let h = ''; try { h = typeof c.pic === 'function' ? c.pic() : c.pic; } catch (e) { fail(id, 'pic throws: ' + e.message); }
      if (h && (BAD.test(h) || !/<(?:svg|div|table|span)\b/.test(h))) fail(id, 'pic is not a clean picture: ' + String(h).slice(0, 80)); }
  }
  if (typeof c.gen !== 'function') { fail(id, 'no gen'); continue; }
  for (const r of c.pre) if (!C.S[r]) (STRICT ? fail : warn)(id, 'pre "' + r + '" is not a concept (yet)');
  /* a problem rebuilt from its seed must be identical (rounds in progress are saved online as seeds) */
  for (let d = 0; d < 3; d++) for (const seed of [12345, 987654321]) { try { const a = JSON.stringify(C.gen(id, d, C.makeR(seed))), b = JSON.stringify(C.gen(id, d, C.makeR(seed))); if (a !== b) fail(id, 'd' + d + ': the same seed made a different problem (uses Math.random or shared state?)'); } catch (e) {} }
  for (let d = 0; d < 3; d++) {
    const keys = new Set(), R = C.makeR(1000 + d * 7919 + id.length), t0 = Date.now(); let steps = 0, traps = 0;
    for (let k = 0; k < N; k++) {
      let p; try { p = C.gen(id, d, R); } catch (e) { fail(id, 'd' + d + ' gen threw: ' + e.message); break; }
      if (!checkProblem(id, p, 'd' + d)) continue;
      keys.add(p.key);
      if (!p.how.length) fail(id, 'd' + d + ': no how lines', p);
      p.steps.forEach((s, i) => { steps++; checkProblem(id, s, 'd' + d + ' step ' + (i + 1)); });
      /* a two-part problem: part 1 is a whole question of its own, held to the same limits */
      if (p.first) { checkProblem(id, p.first, 'd' + d + ' first'); if (p.first.part !== 1) fail(id, 'd' + d + ': part 1 was not finished', p); if (p.first.first || p.first.steps) fail(id, 'd' + d + ': part 1 cannot have parts or steps of its own', p); }
      p.traps.forEach(t => {
        traps++;
        if (!validAns(p.type, t.v, true) && !(p.type === 'frac' && typeof t.v === 'number')) fail(id, 'd' + d + ': trap value has the wrong form ' + JSON.stringify(t.v), p);
        if (t.c && !C.S[t.c]) (STRICT ? fail : warn)(id, 'trap points at "' + t.c + '", not a concept (yet)');
        if (!t.why) warn(id, 'd' + d + ': trap without a why');
      });
      if (Date.now() - t0 > 4000) { fail(id, 'd' + d + ' is too slow'); break; }
    }
    if (keys.size < Math.min(8, N / 4)) warn(id, 'd' + d + ': only ' + keys.size + ' different problems in ' + N);
    if (d === 2 && !steps) warn(id, 'no break-down steps at d2');
    if (!traps) warn(id, 'd' + d + ': no traps');
  }
}
/* the strands as the game will order them */
const byStrand = {}; for (const id of ids) (byStrand[C.S[id].s] = byStrand[C.S[id].s] || []).push(id);
console.log('\n' + ids.length + ' concepts, ' + checks + ' problems checked, ' + fails + ' failures, ' + warns + ' warnings');
console.log(Object.entries(byStrand).map(([s, l]) => s + ':' + l.length).join('  '));
process.exit(fails ? 1 : 0);
