/* Tailoring rules (tools/tune.js): node tune.test.js */
const assert = require('assert');
const T = require('../tools/tune.js'), C = require('../src/core.js'), E = require('../src/engine.js'), S = C.S;
let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); }, eq = (a, b, m) => { n++; assert.deepStrictEqual(a, b, m); };
const NOW = Date.now(), kid = { id: 'riley', name: 'Riley', grade: 3, gy: 2026 }, DAY = E.DAY;
const core = sid => E.STR.find(s => s.id === sid).core;
/* a save with practice blocks: rows per strand at a given first-try rate */
function save(spec, extra) {
  const p = Object.assign({ cs: {}, mist: {}, log: {}, help: [], bhist: [], asm: [], now: null }, extra || {});
  /* everything before the concepts used is mastered, so they are open */
  const ids = Object.keys(spec).map(sid => core(sid)[spec[sid].at || 3]);
  for (const id of E.ORDER) { if (ids.includes(id)) continue; if (ids.every(x => E.ORDER.indexOf(id) < E.ORDER.indexOf(x)) || E.ORDER.indexOf(id) < 40) E.master(p, id, NOW - 40 * DAY, 30 * DAY); }
  const rows = []; Object.keys(spec).forEach((sid, k) => { const s = spec[sid], id = ids[k];
    for (let i = 0; i < s.n; i++) rows.push([id, 1, 1000 + i, null, 'm', i < Math.round(s.n * s.rate) ? 1 : 0, 1, 40000, null, 0]);
    const c = E.cs(p, id); c.r = s.n; c.w = 2; c.t = NOW - 1000; c.dn = s.dn | 0;
    if (s.slips) { const m = core(sid)[0], x = E.cs(p, m); x.ap = s.holds | 0; x.al = s.slips; } });
  for (let b = 0; b < 4; b++) p.bhist.push({ t0: NOW - (5 - b) * 3600e3, t: NOW - (5 - b) * 3600e3 + 1200e3, n: 10, ok: 8, el: 1200e3, exp: 1200e3, goal: 10, q: rows.filter((_, i) => i % 4 === b) });
  return p;
}
const run = (p, tune) => { if (tune) p.tune = tune; return T.analyse(kid, p, [], NOW); };

/* strong, hard while learning, and mastery that does not hold */
{ const a = run(save({ add: { n: 40, rate: 0.95 }, frac: { n: 40, rate: 0.5, dn: 4 }, mul: { n: 30, rate: 0.85, slips: 3, holds: 2 } }));
  const P = a.proposal.strand; ok(a.blocks.newSince.length === 4 && a.blocks.last, 'every block is new on the first run');
  eq(P.add.up, 2, 'strong: 2 in a row'); ok(!P.frac.up && P.frac.iv === 0.6, 'hard while learning: memory checks sooner, not a longer streak');
  ok(P.mul.up === 4 && P.mul.iv === 0.6, 'mastery that does not hold: a longer streak and sooner checks');
  ok(/Riley/.test(P.add.why) && /95%/.test(P.add.why) && /Riley/.test(a.proposal.why), 'each change says why, in plain words');
  const t = E.tuneClean(a.proposal); ok(t.strand.add.up === 2 && t.strand.mul.up === 4, 'the proposal is within the engine limits'); }
/* one step at a time, and only with new evidence */
{ const p = save({ mul: { n: 30, rate: 0.85, slips: 3, holds: 2 } }), bk = 'p1@' + (NOW - 10e6);
  const a = run(p, { t: NOW - 10e6, bk, strand: { mul: { up: 4, iv: 0.6 } } }); eq(a.proposal.strand.mul.up, 5, 'still slipping: 4 becomes 5');
  const q = save({ add: { n: 40, rate: 0.95 } }); const b = run(q, { t: NOW - 10e6, bk, strand: { add: { up: 5 } } }); eq(b.proposal.strand.add.up, 4, 'strong now: 5 comes down one step to 4, not straight to 2');
  const r = save({ add: { n: 40, rate: 0.95 } }), last = r.bhist[r.bhist.length - 1].t; const c = run(r, { t: last + 1, bk: 'p@' + (last - 1), strand: { add: { up: 4 } } });
  eq(c.proposal.strand.add.up, 4, 'without 6 new problems since the last change, nothing moves'); }
/* too little evidence: nothing */
{ const a = run(save({ add: { n: 8, rate: 0.2 } })); ok(!a.proposal.strand.add, 'under 12 problems in a strand: no change'); }
/* no new block since the profile was written */
{ const p = save({ add: { n: 40, rate: 0.95 } }), last = p.bhist[p.bhist.length - 1]; const a = run(p, { t: NOW, bk: 'p' + last.t0 + '@' + last.t });
  eq(a.blocks.newSince.length, 0, 'no new block: nothing to analyse'); }
/* a parent undid a change: it is held back for 2 blocks */
{ const p = save({ add: { n: 40, rate: 0.95 } }), at = p.bhist[2].t + 1;
  const a = run(p, { t: at, by: 'parent', bk: 'p@' + (at - 5), strand: {}, undo: { t: at - 100, strand: { add: { up: 2 } } } });
  ok(!a.proposal.strand.add && a.proposal.notes.some(x => /undid/.test(x)), 'what a parent undid does not come straight back');
  const b = run(save({ add: { n: 40, rate: 0.95 } }), { t: NOW - 20e6, by: 'skill', bk: 'p@1', strand: {}, undo: { t: NOW - 20e6, strand: { add: { up: 2 } } } });
  eq(b.proposal.strand.add.up, 2, 'after 2 more blocks it can'); }
/* mistakes are rebuilt from their seeds and diagnosed: a trap names the concept it points to */
{ let found = null;
  outer: for (const c of C.LIST) for (let seed = 1; seed < 40 && !found; seed++) { let q; try { q = C.gen(c.id, 1, C.makeR(seed)); } catch (e) { continue; }
    if (q.first) continue; const t = (q.traps || []).find(x => x.c && x.c !== c.id && S[x.c] && typeof x.v === 'number'); if (!t) continue;
    const raw = C.rawFor(q, t.v); if (raw == null) continue; const m = T.rebuild([c.id, 1, seed, null, 'm', 0, 0, 9000, raw, 0]);
    if (m) { found = { m, t, id: c.id }; break outer; } }
  ok(found && found.m.points === found.t.c && found.m.id === found.id && found.m.text && found.m.ans, 'a wrong answer that matches a trap points to its concept (' + (found && found.id + ' → ' + found.t.c) + ')');
  ok(T.rebuild(['zz', 1, 1, null, 'm', 0, 0, 0, '5', 0]) === null && T.rebuild([found.id, 1, 3, null, 'm', 0, 0, 0, 'no clue', 0]) === null, 'unknown concepts and "no clue" are skipped'); }
/* focus: the foundations of a concept she is stuck on, never the concept itself */
{ const p = save({ frac: { n: 40, rate: 0.4, dn: 3, at: 5 } }), cur = E.current(p); const s = p.cs[cur] || E.cs(p, cur); s.r = 4; s.w = 8; s.dn = 2;
  const a = run(p); ok(a.current.struggling && a.proposal.focus.every(f => f.id !== cur), 'never a warm-up on the concept she is learning');
  ok(a.proposal.focus.some(f => E.prereqs(cur).includes(f.id)), 'a warm-up on what it is built on'); }
console.log('tune: ' + n + ' checks ok');
