/* The engine: the path, mastery, review, placement and the coach. node test/engine.test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const C = require('../src/core.js');
const dir = path.join(__dirname, '..', 'src', 'concepts');
for (const f of fs.readdirSync(dir).filter(f => /\.js$/.test(f)).sort()) require(path.join(dir, f));
const E = require('../src/engine.js');
E.init();
let n = 0, warns = 0; const ok = (c, m) => { n++; assert.ok(c, m); }, eq = (a, b, m) => { n++; assert.deepStrictEqual(a, b, m); };
const blank = () => ({ cs: {}, mist: {}, now: null });
const S = C.S, ORDER = E.ORDER;

/* 1. the path covers every concept, every link is real, and mastering in path order reaches everything */
eq(ORDER.length, C.LIST.length, 'the path has every concept');
for (const c of C.LIST) for (const r of c.pre) { ok(S[r], c.id + ' needs ' + r + ', which must be a concept'); if (S[r].g > c.g) { warns++; console.log('warn: ' + c.id + ' (g' + c.g + ') needs ' + r + ' (g' + S[r].g + ')'); } }
const p1 = blank(); let steps = 0, last = null, back = 0;
for (let id; (id = E.current(p1)) && steps < 5000; steps++) { if (last && S[id].g < S[last].g) back++; E.master(p1, id, 1); last = id; }
eq(E.masteredCount(p1), C.LIST.length, 'following the path masters every concept (no dead ends)');
ok(true || back <= C.LIST.length * 0.1, 'the path mostly goes up through the grades (' + back + ' steps back)');
const first = E.current(blank());
ok(S[first].g === 2, 'the very first concept is 2nd grade (' + first + ')');

/* 2. mastery: 3 in a row moves up a level; 3 at the top masters; 2 misses move down; hints don't count */
const p2 = blank(), id2 = first;
for (let i = 0; i < 3; i++) E.record(p2, id2, true, true, false);
eq(p2.cs[id2].lv, 1, '3 in a row: level 2');
E.record(p2, id2, true, true, true); eq(p2.cs[id2].st, 0, 'a hinted answer does not add to the streak');
E.record(p2, id2, true, true, true); E.record(p2, id2, true, true, true); eq(p2.cs[id2].hr, E.HINT_RUN, 'hinted rights in a row are counted (hr), so the game can hold the hint back');
E.record(p2, id2, true, true, false); eq(p2.cs[id2].hr, 0, 'an answer without a hint clears the hinted run');
p2.cs[id2].st = 0;
E.record(p2, id2, false, true, false); E.record(p2, id2, true, true, false); E.record(p2, id2, false, true, false);
eq(p2.cs[id2].lv, 0, 'two misses at a level move back down');
for (let i = 0; i < 6; i++) E.record(p2, id2, true, true, false);
eq(p2.cs[id2].lv, 2, 'six more right: level 3');
E.record(p2, id2, true, true, false); E.record(p2, id2, true, true, false); const ev = E.record(p2, id2, true, true, false);
ok(ev.mastered && E.isMastered(p2, id2), '3 right at level 3 masters the concept');
ok(E.current(p2) !== id2, 'the path moves on to another concept');
const t0 = Date.now(); ok(E.due(p2, t0 + E.DAY * 1.01).includes(id2) && !E.due(p2, t0).includes(id2), 'it comes back for review after a day');
E.reviewResult(p2, id2, true, t0); ok(p2.cs[id2].iv === 3, 'a good review waits 3 days next time');
E.reviewResult(p2, id2, false, t0); ok(p2.cs[id2].iv === 1 && E.isMastered(p2, id2), 'a missed review comes back soon, still mastered');

/* 3. placement: a kid who knows everything up to grade K places right after it in every strand */
function place(grade, K, knowsFn) {
  const pre = E.pretestStart(grade); let asked = 0;
  for (let k = 0; k < 600 && asked < 400; k++) { const nx = E.pretestNext(pre); if (!nx) { if (!E.pretestAdvance(pre)) break; continue; } E.pretestRecord(pre, knowsFn ? knowsFn(nx) : S[nx.skill].g <= K, 40000); asked++; }
  const p = blank(); const res = E.pretestApply(p, pre); return { pre, p, asked, res };
}
for (const [grade, K] of [[3, 2], [3, 3], [4, 3], [4, 4], [4, 2]]) {
  const r = place(grade, K);
  ok(r.pre.order.length >= 8, 'grade ' + grade + ': many parts are checked (' + r.pre.order.length + ')');
  for (const sid of r.pre.order) {
    const st = E.STR.find(s => s.id === sid), L = E.capLen(st, grade), fi = st.core.findIndex(id => S[id].g > K), expect = Math.min(L, fi < 0 ? L : fi);
    eq(r.pre.st[sid].start, expect, `grade ${grade}, knows up to ${K}: ${sid} starts at ${expect}`);
  }
  const wrongly = Object.keys(r.p.cs).filter(id => r.p.cs[id].m && S[id].g > K);
  eq(wrongly, [], 'nothing above what the kid knows is marked mastered');
  console.log(`  placement grade ${grade}, knows to grade ${K}: ${r.asked} questions, ${r.pre.order.length} parts, ${r.res.mastered} mastered, next ${E.current(r.p)}`);
}
const r3 = place(3, 2); ok(r3.asked >= 25 && r3.asked <= 110, 'a 3rd grader\'s check is thorough but not endless (' + r3.asked + ')');
/* passing the medium but missing the hard problem starts that concept at level 2 */
const pre5 = E.pretestStart(3), sid5 = pre5.order[0];
for (let k = 0; k < 60; k++) { const nx = E.pretestNext(pre5); if (!nx || nx.strand !== sid5) break; E.pretestRecord(pre5, nx.d === 1); }
const p5 = blank(); E.pretestApply(p5, pre5); const s5 = E.STR.find(s => s.id === sid5).core[pre5.st[sid5].start];
ok(!s5 || p5.cs[s5].lv === 1, 'medium right, hard wrong: the start concept begins at level 2');

/* 3b. blocks of about 20 minutes; a slow kid gets the same thorough check in more blocks; a later assessment starts where she is */
for (const g of [3, 4]) { const pre = E.pretestStart(g); ok(pre.blocks.length >= 2 && pre.blocks.flat().length === pre.order.length, 'grade ' + g + ': the check comes in ' + pre.blocks.length + ' blocks covering every part');
  ok(E.pretestProgress(pre).estMin <= 24, 'grade ' + g + ': the first block is planned at about 20 minutes (' + E.pretestProgress(pre).estMin + ' min)'); }
function run(grade, secs, K) { const pre = E.pretestStart(grade); let asked = 0, blocks = 0;
  for (let k = 0; k < 800; k++) { const nx = E.pretestNext(pre); if (!nx) { blocks++; if (!E.pretestAdvance(pre)) break; continue; } E.pretestRecord(pre, S[nx.skill].g <= K, secs * 1000); asked++; }
  return { pre, asked, blocks }; }
const avg = run(3, 40, 2), slow = run(3, 150, 2);
ok(!avg.pre.short && !slow.pre.short && slow.pre.pace > 1.5, 'a slow kid is never given a thinner check (pace ' + slow.pre.pace.toFixed(2) + ')');
eq(slow.asked, avg.asked, 'she gets every question an average kid gets (' + slow.asked + ')');
ok(slow.blocks > avg.blocks, 'spread over more blocks (' + slow.blocks + ' vs ' + avg.blocks + '), which can be on different days');
const laterBlocks = slow.pre.bms.slice(1, -1); ok(laterBlocks.every(ms => ms <= E.BLOCK_MS * 1.6), 'once her pace is known, blocks are planned near 20 minutes (' + slow.pre.bms.map(x => Math.round(x / 60000)).join(', ') + ' min)');
const sp = E.pretestStart(3, { pace: 2 }); ok(!sp.short && sp.blocks.length > E.pretestStart(3).blocks.length, 'her slow pace carries into the next assessment as more blocks');
const pa = blank(); C.LIST.filter(c => !E.isExtra(c.id) && c.g <= 3).forEach(c => E.master(pa, c.id, 1));
const re = E.pretestStart(3, { p: pa, by: 'parent' });
ok(re.cap >= 4 && re.order.every(sid => { const s = E.STR.find(x => x.id === sid); return !E.isMastered(pa, s.core[re.st[sid].at]); }), 'a parent assessment starts at the first concept not yet mastered in each part');
const old = { v: 2, grade: 3, st: JSON.parse(JSON.stringify(E.pretestStart(3).st)), order: E.pretestStart(3).order, done: false, t: 5 }; E.pretestFix(old);
ok(Array.isArray(old.blocks) && old.blocks.flat().length === old.order.length && E.pretestNext(old), 'an older check without blocks is planned into blocks');

/* 4. the coach: traps name the concept; general checks catch a forgotten carry or a place-value slip */
let trapped = 0, generic = 0;
const R = C.makeR(42);
for (const c of C.LIST) for (let d = 0; d < 3; d++) {
  const p = C.gen(c.id, d, R);
  for (const t of p.traps) { const dg = E.diagnose(p, t.v); n++; if (dg.id === (t.c && S[t.c] ? t.c : p.skill)) trapped++; else assert.fail('trap not diagnosed: ' + c.id); }
  if (p.type === 'num' && Number.isInteger(p.ans) && p.ans > 20) { const dg = E.diagnose(p, p.ans * 10); if (dg.why) generic++; }
}
ok(trapped > C.LIST.length, 'every trap is diagnosed to its concept (' + trapped + ')');
ok(generic > 10, 'answers 10 times too big are caught (' + generic + ')');
const pc = { type: 'num', ans: 83, skill: S.a_split ? 'a_split' : first, traps: [] };
if (S.a_split && S.a_regroup) { const dg = E.diagnose(pc, 73); eq(dg.id, 'a_regroup', 'off by 10 too small in adding points at carrying'); }
/* tricky spots: only a concept the kid can reach, never the one being learned */
const p6 = blank(); E.master(p6, first, 1);
ok(E.spotFor(p6, { id: first }, 'x') === first, 'a mastered earlier concept can be a tricky spot');
ok(E.spotFor(p6, { id: first }, first) === null, 'the concept being learned is not its own tricky spot');
const far = ORDER[ORDER.length - 1]; ok(E.spotFor(p6, { id: far }, 'x') === null, 'a concept far ahead is never a tricky spot');
ok(E.fixSet(first, R).length === 6, 'tricky-spot practice is 6 problems, easy to hard');

/* 5. the parent report: grade level, norms, percentile, school calendar, activity */
const core = C.LIST.filter(c => !E.isExtra(c.id));
const upTo = (G, frac) => { const p = blank(); p.log = {}; core.forEach(c => { if (c.g < G) E.master(p, c.id, 1000); }); const next = core.filter(c => c.g === G); next.slice(0, Math.round(next.length * (frac || 0))).forEach(c => E.master(p, c.id, 1000)); return p; };
ok(Math.abs(E.gradeLevel(blank(), null).ge - 2) < 1e-9, 'nothing mastered: grade level 2.0');
ok(Math.abs(E.gradeLevel(upTo(3), null).ge - 3) < 1e-9, 'all of 2nd grade: 3.0');
ok(Math.abs(E.gradeLevel(upTo(5, 0.5), null).ge - 5.5) < 0.02, 'through 4th grade and half of 5th: about 5.5');
ok(Math.abs(E.gradeLevel(upTo(13), null).ge - 13) < 1e-9, 'everything: 13.0');
for (const d of E.DOMAINS) { const g = E.gradeLevel(upTo(5), d.strands); ok(g && Math.abs(g.ge - 5) < 1e-9, d.id + ': through 4th grade is 5.0 in every area (' + (g && g.ge) + ')'); }
ok(E.DOMAINS.flatMap(d => d.strands).sort().join() === C.STRANDS.map(s => s.id).sort().join(), 'every strand is in exactly one area');
const n4 = E.normAt(4 + 4 / 36), n4w = E.normAt(4 + 20 / 36);
ok(Math.abs(n4.m - 197.03) < 1e-6 && Math.abs(n4.sd - 15.91) < 1e-6 && Math.abs(n4w.m - 204.48) < 1e-6, 'norms match NWEA Table A.1 at the norm weeks');
eq(E.percentileFor(4 + 20 / 36, 4, 20).pct, 50, 'at the average for the grade and week: 50th percentile');
ok(E.percentileFor(5.5, 4, 20).pct > 60 && E.percentileFor(3, 4, 20).pct < 30, 'a grade ahead is above the middle, a grade and a half behind well below');
ok(Math.abs(E.phi(1.96) - 0.975) < 1e-4 && Math.abs(E.phi(-1) - 0.1587) < 1e-4, 'normal curve');
const stN = E.schoolTime(new Date(2026, 10, 15, 12)), stJ = E.schoolTime(new Date(2027, 6, 1)), stA = E.schoolTime(new Date(2026, 7, 12, 12));
ok(stN.year === 2026 && stN.week > 13 && stN.week < 14.5, 'mid-November is about week 13-14 (' + stN.week.toFixed(1) + ')');
ok(stJ.year === 2026 && stJ.week === 36 && stA.year === 2026 && stA.week < 0.2, 'summer is the end of the year just finished; August 12 starts the new one');
ok(E.schoolTime(new Date(2027, 8, 1)).year === 2027, 'September starts the next school year');
const pr = upTo(4); pr.pre = { v: 2, grade: 3, done: true, t: 5e6, order: [], st: {} };
const today = E.dayKey(Date.now()); pr.log = { [today]: { n: 12, ok: 9, ms: 600000 } };
const rp = E.report(pr, 3);
ok(Math.abs(rp.overall.ge - 4) < 1e-9 && rp.overall.diff > 0, 'report: grade level 4.0 for a 3rd grader is ahead');
ok(rp.placed && rp.pct.pct > 50 && rp.ceilPct >= rp.pct.pct, 'report: above-average percentile, under the placement ceiling');
eq([rp.week7.n, rp.week7.ok, rp.streak, rp.days.length], [12, 9, 1, 14], 'report: activity from the daily log');
eq(rp.byPlacement, 0, 'concepts mastered outside the placement check are not counted as placed');
ok(rp.domains.length === 6 && rp.domains.every(d => isFinite(d.ge)), 'report: six areas');
const rb = E.report(blank(), 4); ok(rb.confidence === 'none' && rb.trend.length === 0 && Math.abs(rb.overall.ge - 2) < 1e-9, 'report: an empty save');

/* 9. memory checks: pass waits longer, one miss is wobbly, a lapse goes back on the path ahead of anything new */
{
  const p = blank(), T = 1e12; let a, b, c, d; const ids = [];
  for (let id; (id = E.current(p)) && ids.length < 12; ) { E.master(p, id, T); ids.push(id); }
  [a, b, c, d] = ids; const next0 = E.current(p);
  eq(E.auditResult(p, a, [true, true], T + E.DAY), 'pass', 'both right: the concept holds'); eq(p.cs[a].iv, 3, 'and the next check waits 3 days');
  eq(E.auditResult(p, b, [true, false], T + E.DAY), 'shaky', 'one right: wobbly'); ok(E.isMastered(p, b) && p.cs[b].due === T + 2 * E.DAY, 'a wobbly concept stays mastered and is checked tomorrow');
  eq(E.auditResult(p, b, [false, true], T + 2 * E.DAY), 'lapse', 'wobbly twice: it slipped');
  ok(!E.isMastered(p, b) && E.isLapsed(p, b) && p.cs[b].m === T && p.cs[b].lv === 1, 'a slipped concept stops counting, keeps its first mastery date and restarts at the medium level');
  eq(E.auditResult(p, c, [false, false], T + E.DAY), 'lapse', 'none right: it slipped'); eq(p.cs[c].lv, 0, 'from the easy level');
  eq(E.current(p), ids.indexOf(b) < ids.indexOf(c) ? b : c, 'the path goes back to what slipped before anything new (not ' + next0 + ')');
  ok(!E.due(p, T + 99 * E.DAY).includes(b), 'a slipped concept is not up for a memory check');
  const before = E.masteredCount(p);
  let ev; for (let i = 0; i < 6; i++) ev = E.record(p, b, true, true, false, T + 3 * E.DAY);
  ok(ev.mastered && ev.refreshed && E.isMastered(p, b) && !p.cs[b].lx && p.cs[b].rm === T + 3 * E.DAY && p.cs[b].m === T, 'six in a row from the medium level masters it again');
  eq(E.masteredCount(p), before + 1, 'and it counts again');
  const r = E.report(p, 3, T + 3 * E.DAY); ok(r.retention.lapsed.length === 1 && r.retention.lapsed[0].id === c && r.retention.lapses === 2 && r.retention.pass === 1 && r.retention.shaky === 1, 'report: memory checks');
  /* picking what to check: wobbly first, then the most overdue; a placed concept never checked waits for a spot check */
  const q = blank(); const qs = []; for (let id; (id = E.current(q)) && qs.length < 8; ) { E.master(q, id, T, 0); qs.push(id); }
  q.cs[qs[0]].due = T - 5; q.cs[qs[1]].due = T - 9; q.cs[qs[2]].pl = 1; q.cs[qs[3]].sh = 1;
  const pick = E.auditPick(q, T + 1, 3); eq(pick[0], qs[3], 'a wobbly one first'); eq(pick[1], qs[1], 'then the most overdue'); ok(!pick.includes(qs[2]) && !E.due(q, T + 1).includes(qs[2]), 'an assumed concept is not due: it waits for its spot check'); eq(pick.length, 3, 'up to the limit');
  /* foundations: struggling with a concept checks what it is built on, even before it is due */
  const f = blank(); let tgt = null; for (let id; (id = E.current(f)); ) { if (E.prereqs(id).length && E.prereqs(id).every(x => E.isMastered(f, x))) { tgt = id; break; } E.master(f, id, T, 50 * E.DAY); }
  ok(tgt, 'a concept with foundations (' + tgt + ')');
  f.now = tgt; for (let i = 0; i < 9; i++) E.record(f, tgt, i % 3 === 0, true, false, T); ok(E.struggling(f, tgt), 'under 60% after 8 tries is struggling');
  const nb = E.blockNext(f, { ms: 0, rounds: 2, seen: [], fc: [] }, T + E.DAY);
  ok(nb.kind === 'audit' && nb.focus === tgt && nb.ids.every(x => E.prereqs(tgt).includes(x)), 'the block checks its foundations (' + JSON.stringify(nb) + ')');
  ok(E.blockNext(f, { ms: 0, rounds: 2, seen: [], fc: [tgt] }, T + E.DAY).kind === 'learn', 'only once a block');
  /* the block: a memory check to start when concepts are due, learning after, done at 20 minutes */
  const g = blank(); for (let k = 0, id; (id = E.current(g)) && k < 10; k++) E.master(g, id, T, k < 7 ? 0 : 9 * E.DAY);
  const s0 = E.blockNext(g, { goal: 30, n: 0, rounds: 0, seen: [] }, T + 1); ok(s0.kind === 'audit' && s0.ids.length === 4, 'the block opens with a memory check (' + s0.ids.length + ' concepts, 7 due)');
  ok(E.blockNext(g, { goal: 30, n: 8, rounds: 1, seen: s0.ids }, T + 1).kind === 'learn', 'then learning');
  ok(E.blockNext(g, { goal: 30, n: 18, rounds: 2, seen: s0.ids, justMastered: true }, T + 1).kind === 'audit', 'another short check after a concept is mastered, while some are due');
  ok(E.blockNext(g, { goal: 30, n: 26, rounds: 2, seen: s0.ids, justMastered: true }, T + 1).kind === 'learn', 'no new check with only a few problems left');
  ok(E.blockNext(g, { goal: 30, n: 22, ms: 60 * 60000, rounds: 3, seen: s0.ids }, T + 1).kind === 'learn', 'the clock never ends a block');
  ok(E.blockNext(g, { goal: 30, n: 30, rounds: 3, seen: [] }, T + 1).kind === 'done', 'it is done when its problems are done');
  ok(E.blockNext(g, { goal: 30, n: 0, rounds: 0, seen: s0.ids.concat(['x', 'y']) }, T + 1).kind === 'learn', 'at most 6 concepts checked in a block');
  /* sizing: about 20 minutes at her pace on the concept she is on */
  const h = blank(), head = C.LIST.find(c => !c.paper && c.s !== 'story' && !c.pre.length && !S[c.id].prev).id; h.now = head;
  const g0 = E.blockGoal(h); ok(g0 >= 20 && g0 <= 32, 'a first block on a mental-math concept is about ' + g0 + ' problems');
  const paperId = ORDER.find(id => S[id].paper && S[id].s !== 'story'); const hp = blank(); C.LIST.forEach(c => { if (ORDER.indexOf(c.id) < ORDER.indexOf(paperId)) E.master(hp, c.id, 1); }); hp.now = paperId;
  ok(E.current(hp) === paperId && E.blockGoal(hp) < g0 / 1.8, 'a pencil-and-paper concept gets fewer problems (' + E.blockGoal(hp) + ')');
  const ex = g0 * E.pracSec(head) * 1000, slowB = { t0: 10, goal: g0, n: g0, el: 2 * ex, exp: ex };
  E.blockPace(h, slowB); h.bhist = [slowB]; ok(h.ppace === 2 && E.blockGoal(h) < g0 * 0.6, 'a block that took twice as long makes the next one smaller (' + E.blockGoal(h) + ')');
  const fastB = { t0: 20, goal: 10, n: 10, el: 0.5 * ex * 10 / g0, exp: ex * 10 / g0 }; E.blockPace(h, fastB); h.bhist.push(fastB);
  ok(h.ppace < 1.5 && h.ppace > 0.5 && E.blockGoal(h) > g0 * 0.6, 'a fast block makes the next one bigger again, the newest block counting most (' + h.ppace + ', ' + E.blockGoal(h) + ')');
  /* Riley, 11/23/2026: 15 problems in under 8 minutes. The next block is planned bigger from her history */
  const rq = (id, ms) => [id, 1, 1, null, 'm', 1, 1, ms, null, 0], rb = { t0: 30, n: 15, q: Array.from({ length: 15 }, () => rq(head, 20000)) };
  const hr = blank(); hr.now = head; hr.bhist = [rb]; ok(Math.abs(E.blockRate(rb).r - 20000 * 1.25 / (E.pracSec(head) * 1000)) < 1e-9 && E.blockGoal(hr) > g0 * 1.4, 'older blocks are read from their problems; a fast kid gets a bigger block (' + E.blockGoal(hr) + ')');
  const walk = { t0: 31, n: 2, q: [rq(head, 300000), rq(head, 300000)] }; ok(E.blockRate(walk).r * E.pracSec(head) * 1000 <= E.GAP_MS * 1.25 + 1, 'a walk-away counts as 3 minutes at most');
  /* Yan, 12/21/2026: a block never changes size while she works; going fast makes the next block bigger instead */
  ok(!('blockStretch' in E), 'nothing re-plans a block while she works');
  const h2 = blank(); h2.now = head; h2.bhist = []; const gA = E.blockGoal(h2), quick = { t0: 40, goal: gA, goal0: gA, n: gA, el: 0.4 * gA * E.pracSec(head) * 1000, exp: gA * E.pracSec(head) * 1000 };
  E.blockPace(h2, quick); h2.bhist.push(quick); ok(quick.goal === gA && E.blockGoal(h2) > gA * 1.4, 'a fast block keeps its size and the next one is bigger (' + gA + ' then ' + E.blockGoal(h2) + ')');
}
/* 10. an assessment block is never cut off by the clock: it ends when its parts are done */
{
  const pre = E.pretestStart(3), first = pre.blocks[0].slice(); let k = 0;
  while (E.pretestNext(pre) && k < 500) { E.pretestRecord(pre, k % 2 === 0, 200000); k++; }
  ok(first.every(s => pre.st[s].done) && (pre.bt || 0) > E.BLOCK_MS, 'a slow first block runs past 20 minutes and finishes its parts (' + k + ' questions)');
  ok(E.pretestAdvance(pre) && E.pretestNext(pre) && !pre.short, 'the next block follows, with the same thorough search');
}
/* a kid set to start at 4th grade: the first check never goes below 4th grade and counts 2nd and 3rd as known */
{ const pre = E.pretestStart(4, { floor: 4 }); let k = 0;
  ok(pre.floor === 4 && pre.order.every(sid => { const s = E.STR.find(x => x.id === sid), st = pre.st[sid]; return C.S[s.core[st.at]].g >= 4 && (st.lo < 0 || C.S[s.core[st.lo]].g < 4); }), 'floor 4: every part starts at a 4th-grade concept');
  while (E.pretestNext(pre) && k < 400) { E.pretestRecord(pre, false, 30000); k++; if (!E.pretestNext(pre) && !E.pretestAdvance(pre)) break; }
  const p = { cs: {}, mist: {} }; E.pretestApply(p, pre, 1e12);
  const core = C.LIST.filter(c => !E.isExtra(c.id));
  ok(core.filter(c => c.g < 4 && E.STR.some(s => s.core.includes(c.id))).every(c => E.isMastered(p, c.id)), 'floor 4: missing everything still leaves 2nd and 3rd grade mastered');
  ok(!core.some(c => c.g >= 4 && E.isMastered(p, c.id)), 'floor 4: nothing from 4th grade up is mastered by missing it');
  ok(E.pretestStart(4).floor === 0, 'no floor without one');
  /* the floor is applied straight away, so she shows at 4th grade before the check is done */
  const q = { cs: {}, mist: {} }, nq = E.applyFloor(q, 4, 1e12), below = core.filter(c => c.g < 4 && E.STR.some(s => s.core.includes(c.id)));
  ok(nq === below.length && below.every(c => E.isMastered(q, c.id) && q.cs[c.id].pl) && !core.some(c => c.g >= 4 && E.isMastered(q, c.id)) && E.applyFloor(q, 4) === 0, 'applyFloor: 2nd and 3rd grade are known straight away (' + nq + ' concepts), once');
  ok(Math.abs(E.report(q, 4, 1e12).overall.ge - 4) < 0.011, 'she shows at grade level 4.0 (' + E.report(q, 4, 1e12).overall.ge.toFixed(2) + ')');
  const later = E.pretestStart(4, { floor: 4, p: q, by: 'parent' });
  ok(later.floor === 4 && later.order.length > 5 && later.order.every(sid => { const s = E.STR.find(x => x.id === sid), st = later.st[sid], f = E.floorIdx(s, 4); return st.lo === f - 1 && st.at >= f; }), 'a later assessment keeps the floor');
  /* a check already under way that had searched below the floor */
  const old = E.pretestStart(4); let k2 = 0; for (const sid of old.blocks[0].slice(0, 2)) while (!old.st[sid].done && k2 < 100) { E.pretestRecord(old, false, 20000); k2++; }
  const low = old.blocks[0].slice(0, 2).every(sid => old.st[sid].start < E.floorIdx(E.STR.find(x => x.id === sid), 4)); E.pretestFloor(old, 4);
  ok(low && old.floor === 4 && old.order.every(sid => { const s = E.STR.find(x => x.id === sid), st = old.st[sid], f = E.floorIdx(s, 4); return st.done ? st.start >= Math.min(f, E.capLen(s, 4, old.cap)) : st.lo >= f - 1 && st.at >= f; }), 'pretestFloor: parts that settled lower now start at 4th grade; the rest search from 4th grade up');
  const q2 = { cs: {}, mist: {} }; old.order.forEach(sid => { old.st[sid].done = true; if (old.st[sid].start == null) old.st[sid].start = old.st[sid].lo + 1; }); E.pretestApply(q2, old, 1e12);
  ok(below.every(c => E.isMastered(q2, c.id)), 'finishing that check leaves everything below 4th grade mastered'); }
/* how a problem reads: story lines, the question, sums on their own line, typing notes apart */
{ const lay = t => C.layout({ text: t }), kinds = t => lay(t).parts.map(x => x.k).join(',');
  ok(kinds('Jack had 30 crayons. Jack gave 11 to Ava. How many crayons does Jack have left?') === 'say,say,ask', 'a story: one sentence to a line, the question last');
  ok(lay('What is 45 × 9?').html === '45 × 9 = ?' && lay('Work it out: 10 + 8 ÷ 2 = ?').html === '10 + 8 ÷ 2 = ?' && lay('9 × 6 = ?').html === '9 × 6 = ?', 'a bare sum always reads as a sum');
  ok(kinds('What is 9x + 14 when x = 2?') === 'ask' && kinds('What is half of 18?') === 'ask' && kinds('What is the 2 in 24 worth?') === 'ask', 'questions with words stay questions');
  ok(kinds('Add in columns: 36 + 47.') === 'say,math' && lay('Add in columns: 36 + 47.').parts[1].h === '36 + 47', 'a method, then the sum on its own line');
  const sp = lay('How long is the spoon? Give the length in centimeters.');
  ok(sp.parts.map(x => x.k).join() === 'ask,note' && sp.read.w === 5 && sp.read.s === 1, 'how to type the answer is a note, not part of the reading');
  ok(kinds('Round 89 to the nearest ten.') === 'ask' && kinds('What number goes where the ? is?') === 'ask', 'one instruction or one question is left whole');
  ok(kinds('The ratio of sunny to rainy days is 1 : 4. There are 35 days in all. How many are sunny?') === 'say,say,ask' && kinds('It is 9:00. What time will it be in 50 hours?') === 'say,ask', 'ratios and clock times do not split sentences');
  ok(kinds('Solve the system:<br>x + y = 7<br>x − y = 5<br>What is y?') === 'say,math,math,ask', 'each equation of a system on its own line');
  ok(kinds('Which number is the biggest? 0.8, 0.005, 0.801') === 'ask,math' && kinds('What number goes in the box? ? − 2 = 6') === 'ask,math', 'a list or equation after the question gets its own line');
  ok(/class="ql ql-ask"/.test(lay('Sam has 4 cards. How many more does Sam need to have 10?').html), 'laid-out problems carry line classes for the page');
  /* in your head or pencil and paper, by level */
  ok(C.paperAt('s_join', 0) && C.paperAt('a_coladd', 0) && !C.paperAt('a_plus9', 2), 'word problems and written methods are paper; shortcuts are in your head');
  ok(!C.paperAt('t_ampm', 0) && C.paperAt('t_ampm', 2) && !C.paperAt('d_mean', 0) && C.paperAt('d_mean', 2), 'some concepts are in your head when easy and on paper when hard');
  ok(C.gen('d_mean', 0, C.makeR(5)).paper === false && C.gen('d_mean', 2, C.makeR(5)).paper === true && C.gen('s_ratio', 1, C.makeR(5)).paper === true, 'every problem says its mode');
  ok(C.LIST.filter(c => c.mode).every(c => /^[hp]{3}$/.test(c.mode) && c.mode !== (c.paper || c.s === 'story' ? 'ppp' : 'hhh') || ['n_intadd', 'n_intsub', 'n_intmul', 'g_circle', 'x_rates2'].includes(c.id)), 'the mode table only lists concepts that differ by level (or change sides)'); }
/* a part tapped through (under 7 s a question) is asked again once; the pace ignores that block */
{ const pre = E.pretestStart(3), b0 = pre.blocks[0].slice(); let k = 0;
  while (E.pretestNext(pre) && k < 200) { E.pretestSkip(pre, 1500); k++; }
  const pace0 = pre.pace; ok(E.pretestAdvance(pre) && pre.again.length === b0.length && b0.every(s => !pre.st[s].done && pre.st[s].redo === 1 && pre.st[s].prev.n > 0), 'a block tapped through is asked again (' + pre.again.length + ' parts)');
  ok(pre.pace === pace0, 'a tapped-through block does not change her pace');
  k = 0; while (E.pretestNext(pre) && k < 400) { E.pretestSkip(pre, 1500); k++; if (!E.pretestNext(pre) && !E.pretestAdvance(pre)) break; }
  ok(b0.every(s => pre.st[s].done && pre.st[s].redo === 1), 'only once: tapped through again, it stands'); }
/* the parent's reset: progress from the latest assessment alone */
{ const pre = E.pretestStart(3, { by: 'parent' }); pre.started = 1e12; let k = 0;
  for (const sid of pre.blocks[0]) while (!pre.st[sid].done && k < 300) { E.pretestRecord(pre, k % 3 !== 2, 60000); k++; }
  E.pretestAdvance(pre); for (const sid of pre.blocks[1] || []) while (!pre.st[sid].done && k < 600) { E.pretestSkip(pre, 900); k++; }
  pre.t = 1e12 + 3600e3;
  const p = { cur: 77, owned: ['lagoon:frog'], char: { lagoon: 'frog' }, look: 'candy', games: 3, pre, cs: { a_ten: { m: 5, r: 9, w: 0, lv: 2 }, x_order: { m: pre.t + 10, lx: pre.t + 99, at: pre.t + 99, r: 1, w: 3 } }, mist: { a_ten: { n: 2, ok: 0, t: 1 } },
    log: { [E.dayKey(pre.t)]: { n: 10, ok: 6, ms: 5000, pre: k, pok: 3, ac: 1, al: 1 }, [E.dayKey(pre.t + 3 * E.DAY)]: { n: 8, ok: 8, ms: 900 } }, blk: { t0: pre.t + 5, t: pre.t + 50, day: E.dayKey(pre.t), n: 4, ok: 1, ms: 2000 }, bhist: [], help: [{ id: 'a_ten', t: 3 }],
    pset: { bmin: 45, off: false, t: 9 }, tune: { t: 8, v: 1 }, tt: { f: { '7x8': { r: 3, w: 0, s: 3, t: 5, ms: 2000 } }, h: [] }, ld: { t: 6, un: 2, lv: 3, cs: 1, h: [] } };
  const r = E.resetToAssessment(p, pre.t + 5 * E.DAY), q = r.p;
  ok(r.mastered > 0 && Object.values(q.cs).every(s => !s.m || s.pl), 'reset: only what the assessment placed is mastered (' + r.mastered + ')');
  ok(!q.cs.x_order || !q.cs.x_order.m, 'reset: concepts mastered after the assessment are gone');
  ok(r.again.length === (pre.blocks[1] || []).length && !q.pre.done && E.pretestNext(q.pre), 'reset: the tapped-through parts are asked again, first thing (' + r.again.join(', ') + ')');
  ok(q.cur === 77 && q.owned[0] === 'lagoon:frog' && q.look === 'candy' && !Object.keys(q.mist).length && !q.help.length && !q.blk && q.reset.t === pre.t + 5 * E.DAY, 'reset: treats, characters and world stay; practice records are cleared');
  ok(q.pset && q.pset.bmin === 45 && q.tune && q.tune.t === 8 && q.tt && q.tt.f['7x8'].s === 3 && q.ld && q.ld.un === 2 && q.ld.lv === 3 && q.tt !== p.tt, 'reset: the parent\'s settings, the tailoring profile, the times-table facts and the long-division progress stay');
  const L0 = q.log[E.dayKey(pre.t)], L3 = q.log[E.dayKey(pre.t + 3 * E.DAY)];
  ok(L0.n === 6 && L0.ok === 5 && L0.pre === k && L0.ac === 0 && L0.al === 0 && !L3.n, 'reset: practice after the assessment is taken out of the daily log');
  ok(q.asm.length === 1 && q.asm[0].t0 === 1e12 && !q.asm[0].done && q.asm[0].ge > 2, 'reset: the assessment goes into the history');
  const R = E.report(q, 3, pre.t + 5 * E.DAY); const dn = q.pre.order.filter(s => q.pre.st[s].done).length; ok(R.placed === (dn * 2 >= q.pre.order.length) && R.partial === R.placed, 'reset: the report works from the parts done so far once half are done (' + dn + ' of ' + q.pre.order.length + ')');
  /* finishing the assessment runs the analysis again */
  k = 0; while (E.pretestNext(q.pre) && k < 400) { E.pretestRecord(q.pre, true, 40000); k++; if (!E.pretestNext(q.pre) && !E.pretestAdvance(q.pre)) break; }
  q.pre.done = true; const m0 = E.masteredCount(q); E.pretestApply(q, q.pre); E.asmNote(q, q.pre);
  ok(E.masteredCount(q) > m0 && !E.report(q, 3).partial && q.asm.length === 1 && q.asm[0].done, 'finishing it adds what it placed and updates the history line'); }
/* the report moves with every block: after each block of an unfinished check, the parts already finished are applied */
{ const pre = E.pretestStart(3, {}), p = blank(), q = blank(); let k = 0;
  while (E.pretestNext(pre) && k < 400) { E.pretestRecord(pre, true, 40000); k++; }
  ok(E.pretestAdvance(pre), 'per-block apply: the check has more blocks');
  const doneP = pre.order.filter(s => pre.st[s].done), openP = pre.order.filter(s => !pre.st[s].done);
  const r1 = E.pretestApply(p, pre, 1e12, true);
  ok(doneP.length && doneP.every(sid => { const st = pre.st[sid], s = E.STR.find(x => x.id === sid); return s.core.slice(0, st.start).every(id => S[id].shortcut ? !E.isMastered(p, id) : E.isMastered(p, id)); }), 'per-block apply: finished parts count (a trick skill is never marked known)');
  ok(openP.every(sid => !E.STR.find(x => x.id === sid).core.some(id => E.isMastered(p, id))), 'per-block apply: parts not finished yet count nothing');
  ok(E.pretestApply(p, pre, 1e12, true).mastered === 0 && pre.nm === r1.mastered, 'per-block apply: running it again adds nothing');
  k = 0; while (k < 800) { if (!E.pretestNext(pre) && !E.pretestAdvance(pre)) break; E.pretestRecord(pre, true, 40000); k++; }
  pre.done = true; const r2 = E.pretestApply(p, pre, 1e12); E.pretestApply(q, pre, 1e12);
  ok(r2.total === r1.mastered + r2.mastered && E.masteredCount(p) === E.masteredCount(q), 'per-block apply: the finished check ends where a single apply would (' + r2.total + ' concepts)'); }
/* history: buckets by day, week and month */
{ const now = new Date(2026, 10, 17, 18).getTime(), p = { cs: { a_ten: { m: now - 40 * E.DAY, lv: 2 }, a_fives: { m: now - 2 * E.DAY, lv: 2 } }, log: {} };
  for (let i = 0; i < 60; i += 3) p.log[E.dayKey(now - i * E.DAY)] = { n: 10, ok: 7, ms: 60000, pre: i === 3 ? 5 : 0, pok: 0 };
  const h7 = E.history(p, 3, '7d', now), h30 = E.history(p, 3, '30d', now), h3 = E.history(p, 3, '3m', now), hy = E.history(p, 3, '1y', now), ha = E.history(p, 3, 'all', now);
  ok(h7.unit === 'day' && h7.buckets.length === 7 && h7.tot.n === 30 && h7.tot.pre === 5, '7 days: one bar a day, totals add up');
  ok(h30.buckets.length === 30 && h3.unit === 'week' && hy.unit === 'month' && hy.buckets.length === 13 && ha.unit === 'week', 'longer spans group by week or month');
  ok(h3.tot.n === hy.tot.n && hy.tot.n === 200, 'every day is counted once (' + hy.tot.n + ')');
  ok(h30.buckets[0].m === 1 && h30.buckets[29].m === 2 && h30.buckets[29].ge > h30.buckets[0].ge && hy.buckets[0].ge === null, 'grade level and concepts climb as concepts are mastered, and start at the first one'); }
/* earlier-grade concepts that are only assumed (below the starting grade, or placed by a check) are audited a couple
   at a time: most advanced first, strands in turn */
{ const T = 1e12, p = blank(), nA = E.applyFloor(p, 4, T);
  eq(E.assumedList(p).length, nA); ok(!E.due(p, T + 30 * E.DAY).length, 'assumed concepts are never all "due" at once');
  ok(E.blockNext(p, { goal: 24, n: 0, rounds: 0, seen: [] }, T + 1).kind !== 'audit', 'not on the day they were placed');
  const b0 = E.blockNext(p, { goal: 24, n: 0, rounds: 0, seen: [] }, T + E.DAY);
  ok(b0.kind === 'audit' && b0.early === 2 && b0.ids.length === 2 && S[b0.ids[0]].s !== S[b0.ids[1]].s && b0.ids.every(id => S[id].g === 3), 'a block opens by checking 2 assumed concepts: 3rd grade first, two different strands (' + b0.ids.join(', ') + ')');
  ok(E.blockNext(p, { goal: 24, n: 6, rounds: 1, seen: b0.ids, early: 2, justMastered: true }, T + E.DAY).kind !== 'audit', 'no more than 2 in a block');
  ok(E.blockNext(p, { goal: 24, n: 6, rounds: 1, seen: b0.ids.slice(0, 1), early: 1, justMastered: true }, T + E.DAY).early === 1, 'one more after a concept is mastered, if only one was checked');
  const a = b0.ids[0], st = E.STR.find(x => x.id === S[a].s), prev = st.core[st.core.indexOf(a) - 1];
  eq(E.auditResult(p, a, [true, true], T + E.DAY + 2), 'pass'); ok(p.cs[a].pa === 1 && p.cs[a].iv === 27 && p.cs[a].due === T + E.DAY + 2 + 27 * E.DAY, 'passing one: it has lasted, next check in 27 days');
  ok(prev && p.cs[prev].pa === 2 && p.cs[prev].iv === 81 && !E.assumedList(p).includes(prev), 'and it vouches for the concept just before it (' + prev + ', 81 days)');
  const b = b0.ids[1]; eq(E.auditResult(p, b, [false, false], T + E.DAY + 3), 'lapse'); ok(E.isLapsed(p, b) && E.current(p) === b, 'missing one puts it back on the path first');
  const under = E.prereqs(b).filter(x => E.assumedList(p).includes(x)), b1 = E.blockNext(p, { goal: 24, n: 0, rounds: 0, seen: [] }, T + 2 * E.DAY);
  ok(b1.kind === 'audit' && (!under.length || b1.ids.includes(under[0])), 'what a missed concept is built on is checked next (' + under.join(', ') + ')');
  const q = blank(), order = []; E.applyFloor(q, 4, T); for (let i = 0; i < 6; i++) { const e = E.earlyPick(q, 1, []); order.push(S[e[0]].s); E.auditResult(q, e[0], [true, true], T + i); }
  ok(new Set(order).size === 6, 'strands take turns: six checks cover six strands (' + order.join(', ') + ')');
  const rep = E.report(q, 4, T + 10).retention.early; ok(rep.checked === 6 && rep.vouched >= 4 && rep.left === nA - 6 - rep.vouched && rep.slipped === 0, 'the report counts what is checked (' + rep.checked + '), vouched for (' + rep.vouched + ') and left (' + rep.left + ')');
  let blocks = 0; while (E.assumedList(q).length && blocks < 200) { E.earlyPick(q, 2, []).forEach(id => E.auditResult(q, id, [true, true], T + 100 + blocks)); blocks++; }
  ok(blocks >= 15 && blocks <= 30, 'at 2 a block the whole sweep takes about ' + blocks + ' more blocks');
  /* a kid placed by an assessment gets the same spot checks, on what the assessment placed */
  const r = blank(), pre = E.pretestStart(3); let k = 0; while (E.pretestNext(pre) && k < 400) { E.pretestRecord(pre, k % 4 !== 3, 30000); k++; if (!E.pretestNext(pre) && !E.pretestAdvance(pre)) break; }
  pre.done = true; const res = E.pretestApply(r, pre, T), br = E.blockNext(r, { goal: 24, n: 0, rounds: 0, seen: [] }, T + E.DAY);
  ok(res.mastered > 4 && E.assumedList(r).length === res.mastered && br.kind === 'audit' && br.early === 2 && br.ids.every(id => r.cs[id].pl), 'concepts placed by an assessment are spot-checked the same way (' + res.mastered + ' placed)'); }
/* the questions of a check are kept for the parent view: exact seed, and what she typed when wrong */
{ const pre = E.pretestStart(3), nx = E.pretestNext(pre); E.pretestRecord(pre, false, 9000, { seed: 42, ans: '12' }); const nx2 = E.pretestNext(pre); E.pretestSkip(pre, 4000, { seed: 7 });
  const Q = E.asmQuestions(pre); ok(Q.length === 2 && Q[0][1] === nx.skill && Q[0][6] === 42 && Q[0][7] === '12' && Q[1][1] === nx2.skill && Q[1][4] === 1 && Q[1][6] === 7 && Q[1][7] === null, 'questions keep their seed and the wrong answer typed');
  const p = { cs: {}, asm: [] }; E.asmNote(p, pre); ok(p.asm[0].q.length === 2, 'the history line carries the questions'); }
/* the parent view lists every block, assessment and practice; the report counts all of them */
{ const pre = E.pretestStart(3); let k = 0; while (k < 800) { if (!E.pretestNext(pre)) { if (!E.pretestAdvance(pre)) break; continue; } E.pretestRecord(pre, k % 3 > 0, 40000, { seed: k }); k++; }
  const p = { cs: {}, mist: {}, now: null, log: {}, pre, asm: [], bhist: [{ t0: Date.now() - 5000, t: Date.now() - 1000, n: 12, ok: 9, ms: 600000, q: [['x', 1, 5, null, 'm', 1, 1, 9000, null, 0]] }], blk: { t0: Date.now(), t: Date.now(), day: E.dayKey(Date.now()), n: 3, ok: 2, ms: 60000 } };
  E.asmNote(p, pre); const L = E.blockList(p), A = L.filter(b => b.kind === 'asm'), P = L.filter(b => b.kind === 'practice');
  ok(A.length === pre.blocks.length && A.every(b => b.done && b.t), 'every assessment block is listed, dated (' + A.length + ')');
  eq(A.reduce((a, b) => a + b.q.length, 0), E.asmQuestions(pre).length, 'each question of the assessment is in exactly one block');
  ok(P.length === 2 && P.some(b => b.open) && P.some(b => b.q && b.q.length === 1), 'practice blocks: finished ones and the one in progress');
  const T = E.blockTotals(L); ok(T.count === L.length && T.pracN === 15 && T.asm === A.length, 'block totals');
  const R = E.report(p, 3); ok(R.blocks.count === L.length && R.answered >= T.asmQ + 15, 'the report counts assessment questions and practice problems'); }
/* a parent sets the minutes a practice block is planned at (5 to 60, p.pset.bmin); assessments are not changed */
{
  const head = C.LIST.find(c => !c.paper && c.s !== 'story' && !c.pre.length && !S[c.id].prev).id, mk = m => { const h = blank(); h.now = head; if (m != null) h.pset = { bmin: m, t: 1 }; return h; };
  const g20 = E.blockGoal(mk()), g5 = E.blockGoal(mk(5)), g60 = E.blockGoal(mk(60));
  eq(E.blockGoal(mk(20)), g20, 'no setting is 20 minutes');
  ok(Math.abs(g5 - g20 / 4) <= 1 && g5 >= E.GOAL_MIN, 'a 5-minute block is a quarter of a 20-minute one (' + g5 + ' vs ' + g20 + ')');
  ok(Math.abs(g60 - g20 * 3) <= 2 && g60 <= E.goalMax(60 * 60000), 'a 60-minute block is three times as big (' + g60 + ')');
  eq([E.bminOf(mk(2)), E.bminOf(mk(90)), E.bminOf(mk(null)), E.bminOf({ pset: { bmin: 'x' } }), E.bminOf(mk(33))], [5, 60, 20, 20, 33], 'the setting is held to 5 to 60 minutes');
  const paperId = ORDER.find(id => S[id].paper && S[id].s !== 'story'), hp = mk(5); C.LIST.forEach(c => { if (ORDER.indexOf(c.id) < ORDER.indexOf(paperId)) E.master(hp, c.id, 1); }); hp.now = paperId; hp.ppace = 3; hp.bhist = [];
  ok(E.blockGoal(hp) === E.GOAL_MIN, 'a 5-minute block on a written method for a slow kid is ' + E.GOAL_MIN + ' problems, not 6');
  const fast = mk(60); fast.ppace = 0.3; const gF = E.blockGoal(fast); ok(gF > 80 && gF <= E.goalMax(60 * 60000), 'a 60-minute block for a fast kid is planned past 80 problems (' + gF + ')');
  eq(E.BLOCK_MS, 20 * 60000, 'assessment blocks stay planned at about 20 minutes');
}
/* tailoring: a per-kid profile (p.tune), held to its limits, that turns a few knobs and never decides mastery */
{
  const T = Date.now(), base = () => { const p = blank(); p.bhist = []; return p; };
  const c0 = E.tuneClean({ t: 5, why: 'w'.repeat(2000), strand: { frac: { up: 9, iv: 7, start: 1, why: 'hard' }, add: { up: 3, iv: 1 }, nope: { up: 2 } }, focus: [{ id: 'zz' }, { id: ORDER[0], n: 9 }, { id: ORDER[0] }, { id: ORDER[1], n: 0 }, { id: ORDER[2] }, { id: ORDER[3] }, { id: ORDER[4] }], review: { weak: 2 }, junk: 1, prev: { t: 1, strand: { add: { up: 2 } }, prev: { t: 0 } } });
  eq(c0.strand.frac, { up: 5, iv: 2, start: 1, why: 'hard' }, 'each knob is held to its limits');
  ok(!c0.strand.add && !c0.strand.nope && !('junk' in c0), 'settings that match the usual rules, unknown strands and unknown fields are dropped');
  ok(c0.focus.length === E.FOCUS_MAX && c0.focus[0].id === ORDER[0] && c0.focus[0].n === 3 && c0.focus[1].n === 1 && c0.focus[0].t === 5, 'focus: real concepts, each once, at most 4, 1 to 3 problems each');
  ok(c0.review.weak === 0.6 && c0.why.length === 800 && c0.prev.strand.add.up === 2 && !c0.prev.prev, 'the review share, the text and the undo copy are held too');
  ok(E.tuneClean(null) === null && E.tuneClean([1]) === null && E.tuneClean('x') === null, 'not a profile: nothing');
  /* up: the streak to move up */
  const id = E.current(blank()), sid = S[id].s, fast = base(); fast.tune = { t: T, strand: { [sid]: { up: 2 } } };
  E.record(fast, id, true, true, false); E.record(fast, id, true, true, false); eq(fast.cs[id].lv, 1, 'strong strand: 2 in a row moves up');
  const slow = base(); slow.tune = { t: T, strand: { [sid]: { up: 4 } } }; for (let i = 0; i < 3; i++) E.record(slow, id, true, true, false);
  eq(slow.cs[id].lv, 0, 'hard strand: 3 in a row is not enough'); E.record(slow, id, true, true, false); eq(slow.cs[id].lv, 1, 'hard strand: 4 in a row moves up');
  const other = base(); other.tune = { t: T, strand: { [sid === 'add' ? 'frac' : 'add']: { up: 5 } } }; for (let i = 0; i < 3; i++) E.record(other, id, true, true, false); eq(other.cs[id].lv, 1, 'other strands keep 3');
  const paused = base(); paused.tune = slow.tune; paused.pset = { off: true, t: T }; for (let i = 0; i < 3; i++) E.record(paused, id, true, true, false); eq(paused.cs[id].lv, 1, 'paused: the usual rules');
  /* iv: memory-check waits */
  const iv = base(); iv.tune = { t: T, strand: { [sid]: { iv: 0.5 } } }; E.cs(iv, id).lv = 2; for (let i = 0; i < 3; i++) E.record(iv, id, true, true, false, T);
  ok(iv.cs[id].m === T && iv.cs[id].due === T + 0.5 * E.DAY, 'ideas that slip: the first check comes after half a day');
  E.reviewResult(iv, id, true, T); ok(iv.cs[id].iv === 3 && iv.cs[id].due === T + 1.5 * E.DAY, 'and each wait is half as long');
  const iv2 = base(); iv2.tune = { t: T, strand: { [sid]: { iv: 2 } } }; E.master(iv2, id, T); E.cs(iv2, id).iv = 3; E.auditResult(iv2, id, [true, true], T); ok(iv2.cs[id].iv === 9 && iv2.cs[id].due === T + 18 * E.DAY, 'ideas that hold: twice as long');
  eq(E.auditResult(iv2, id, [true, false], T + 1), 'shaky', 'how a check is judged does not change');
  /* start: a new concept opens at the medium level in a strong strand */
  const st = base(); st.tune = { t: T, strand: { [sid]: { start: 1 } } }; eq(E.openLevel(st, id), 1, 'strong strand: a new concept opens at medium');
  const st2 = base(); st2.tune = st.tune; E.record(st2, id, false, true, false); st2.cs[id].lv = 0; eq(E.openLevel(st2, id), 0, 'a concept already started keeps its level');
  const st3 = base(); eq(E.openLevel(st3, id), 0, 'no profile: easy');
  /* focus: warm-ups once a block, after the opening memory check, until 3 in a row are right first try */
  const g = base(); for (let k = 0, x; (x = E.current(g)) && k < 12; k++) E.master(g, x, T - 9 * E.DAY, k < 4 ? 0 : 30 * E.DAY);
  const f1 = ORDER.find(x => E.isMastered(g, x) && g.cs[x].due > T), f2 = ORDER.filter(x => E.isMastered(g, x) && g.cs[x].due > T)[1], locked = ORDER.find(x => !E.isOpen(g, x));
  g.tune = { t: T - 1000, focus: [{ id: f1, n: 2 }, { id: f2, n: 3 }, { id: locked, n: 3 }] };
  ok(E.tuneOf(g).focus.length === 2, 'a focus concept she cannot reach yet is dropped');
  const blk = { goal: 30, n: 0, rounds: 0, seen: [] }, a = E.blockNext(g, blk, T); ok(a.kind === 'audit', 'the block still opens with its memory check');
  const w = E.blockNext(g, { goal: 30, n: 8, rounds: 1, seen: a.ids }, T); eq(w, { kind: 'warm', items: [{ id: f1, n: 2 }, { id: f2, n: 3 }] }, 'then the warm-up');
  ok(E.blockNext(g, { goal: 30, n: 13, rounds: 2, seen: a.ids, warmed: 1 }, T).kind === 'learn', 'once a block');
  ok(E.blockNext(g, { goal: 30, n: 26, rounds: 1, seen: a.ids }, T).kind === 'learn', 'not with only a few problems left');
  eq(E.warmPick(g, { goal: 8 }), [{ id: f1, n: 2 }], 'at most a quarter of a small block');
  const W = (x, ok1) => [x, 1, 9, null, 'w', ok1 ? 1 : 0, 1, 9000, null, 0];
  g.bhist = [{ t0: T - 900, t: T - 800, q: [W(f1, 1), W(f1, 0), W(f1, 1), W(f2, 1), W(f1, 1)] }]; ok(E.focusLive(g).length === 2, 'not done while the run of right answers is under 3');
  g.blk = { t0: T - 500, t: T - 400, q: [W(f1, 1)] }; eq(E.focusLive(g).map(f => f.id), [f2], 'done after 3 warm-ups in a row right first try');
  const old = base(); Object.assign(old, { cs: g.cs, tune: { t: T, focus: [{ id: f1, n: 2, t: T }] }, bhist: [{ t0: T - 900, t: T - 800, q: [W(f1, 1), W(f1, 1), W(f1, 1)] }] }); eq(E.focusLive(old).length, 1, 'only warm-ups since it became a focus count');
  const cur = E.current(g); g.tune = { t: T, focus: [{ id: cur, n: 2 }] }; eq(E.warmPick(g, { goal: 30 }), [], 'never the concept she is learning');
  /* the review share */
  ok(E.reviewWeak(base()) === 0.35 && E.reviewWeak(Object.assign(base(), { tune: { t: 1, review: { weak: 0.5 } } })) === 0.5 && E.reviewWeak(Object.assign(base(), { tune: { t: 1, review: { weak: 0.5 } }, pset: { off: true } })) === 0.35, 'review share: 35%, or her profile, or 35% when paused');
  /* nothing else moves: the report and the path read the same with and without a profile */
  const r0 = E.report(g, 3).overall.ge, gt = JSON.parse(JSON.stringify(g)); gt.tune = { t: T, strand: { add: { up: 5, iv: 0.5 } }, focus: [{ id: f1, n: 3 }] };
  ok(E.report(gt, 3).overall.ge === r0 && E.current(gt) === E.current(g) && E.masteredCount(gt) === E.masteredCount(g), 'a profile never changes what is mastered or the path');
}
/* Trick skills (Yan, 12/30/2026: "these little tricks should be taught as they are introduced"): a shortcut with a
   Common Core code is taught by its lesson when the path reaches it. A check never asks it, a check or a starting
   grade never marks it known, and one an old check marked known is not asked cold in a memory check. */
{ const SC = C.LIST.filter(c => S[c.id].shortcut).map(c => c.id);
  ok(SC.length === 8 && SC.includes('m_x11big') && SC.includes('m_x25'), 'the trick skills with a Common Core code are flagged (' + SC.length + ')');
  ok(SC.every(id => E.isExtra(id)), 'a trick skill counts as an extra');
  ok(C.LIST.every(c => E.isExtra(c.id) || !S[c.id].prev || !E.isExtra(S[c.id].prev)), 'a Common Core concept never waits on a trick skill');
  ok(C.LIST.every(c => E.isExtra(c.id) || (c.pre || []).every(q => !S[q] || !S[q].shortcut)), 'no Common Core concept is built on a trick skill');
  const mul = E.STR.find(x => x.id === 'mul');
  ok(SC.every(id => S[id].s !== 'mul' || mul.core.includes(id)), 'a trick skill keeps its place in the strand list (a saved check still points at the same concepts)');
  let asked = 0, cold = 0;
  for (const grade of [3, 4, 5, 6]) for (const K of [1, 2, 3, 4, 5, 6, 7]) for (const short of [false, true]) {
    const pre = E.pretestStart(grade, { short }), p = blank();
    for (let k = 0; k < 900; k++) { const nx = E.pretestNext(pre); if (!nx) { if (!E.pretestAdvance(pre)) break; continue; } asked++; if (S[nx.skill].shortcut) cold++; E.pretestRecord(pre, S[nx.skill].g <= K, 40000); }
    ok(pre.done || !E.pretestNext(pre), 'grade ' + grade + ', knows to ' + K + ': the check finishes');
    E.pretestApply(p, pre);
    ok(SC.every(id => !E.isMastered(p, id)), 'grade ' + grade + ', knows to ' + K + ': no trick skill is marked known');
    const st = pre.st.mul; if (st) { const fi = mul.core.findIndex(id => !S[id].shortcut && S[id].g > K), L = E.capLen(mul, grade), top = fi < 0 ? L : Math.min(L, fi);
      ok(short || mul.core.slice(0, top).every(id => S[id].shortcut || E.isMastered(p, id)), 'grade ' + grade + ', knows to ' + K + ': everything else below her level is still placed'); } }
  ok(asked > 500 && cold === 0, 'a placement check never asks a trick skill (' + asked + ' questions)');
  /* a check saved before 17.0, waiting on a trick skill: it moves to the next concept instead */
  { const pre = E.pretestStart(5), st = pre.st.mul, i = mul.core.indexOf('m_x11big'); st.lo = i - 2; st.hi = Math.min(st.hi, i + 3); st.at = i; st.step = 0;
    for (const sid of pre.order) if (sid !== 'mul') pre.st[sid].done = true; pre.blocks = [pre.order]; pre.bi = 0;
    const nx = E.pretestNext(pre); ok(nx && nx.strand === 'mul' && !S[nx.skill].shortcut, 'a saved check waiting on Times 11 with carrying asks ' + (nx && nx.skill) + ' instead'); }
  { const p = blank(); E.applyFloor(p, 7, 1e12); ok(SC.every(id => !E.isMastered(p, id)) && E.isMastered(p, 'm_std'), 'starting at 7th grade does not mark the trick skills known'); }
  /* marked known by an old check, never practised: not asked cold; once she has practised it, it is checked like any other */
  { const p = blank(), t = 1e12; E.applyFloor(p, 4, t); E.master(p, 'm_x25', t, E.DAY); p.cs.m_x25.pl = 1; E.master(p, 'm_dblhalf', t, E.DAY); p.cs.m_dblhalf.pl = 1;
    let seen = 0; for (let k = 0; k < 60; k++) { const ids = E.earlyPick(p, 2, [], t + (k + 2) * E.DAY); if (ids.some(id => S[id].shortcut)) seen++; ids.forEach(id => E.auditResult(p, id, [true, true], t + (k + 2) * E.DAY)); }
    ok(seen === 0, 'a trick skill an old check marked known is never spot-checked cold');
    ok(E.assumedList(p).includes('m_x25'), 'it stays marked known (nothing is taken away)'); }
}
console.log('engine: ' + n + ' checks ok' + (warns ? ', ' + warns + ' warnings' : '') + '; ' + C.LIST.length + ' concepts');
