/* Merge rules: node logic.test.js */
const assert = require('assert');
(async () => {
  const { mergeState, lowersProgress } = await import('../worker/src/logic.mjs');
  let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); }, eq = (a, b, m) => { n++; assert.deepStrictEqual(a, b, m); };
  const base = { cur: 10, games: 1, cs: { a_ten: { lv: 1, st: 1, ml: 0, r: 7, w: 3, t: 100, m: 0, due: 0, iv: 0 } }, mist: { a_make10: { n: 1, ok: 0, t: 100 } }, owned: [], char: {}, pre: { v: 2, done: false, t: 50, st: {} } };
  const mine = { cur: 40, games: 2, cs: { a_ten: { lv: 2, st: 0, ml: 0, r: 16, w: 4, t: 300, m: 300, due: 9e9, iv: 1 }, a_fives: { lv: 0, st: 2, ml: 0, r: 2, w: 0, t: 300, m: 0, due: 0, iv: 0 } }, mist: { a_make10: { n: 2, ok: 1, t: 300 }, a_regroup: { n: 1, ok: 0, t: 300 } }, owned: ['lagoon:frog'], char: { lagoon: 'frog' }, look: 'candy', now: 'a_fives', pre: { v: 2, done: true, t: 280, st: {} } };
  const theirs = { cur: 25, games: 3, stars: { old: 3 }, cs: { a_ten: { lv: 1, st: 2, ml: 1, r: 9, w: 5, t: 200, m: 0, due: 0, iv: 0 }, c_coins: { lv: 2, st: 0, r: 9, w: 0, t: 200, m: 200, due: 5, iv: 1 } }, mist: { a_make10: { n: 3, ok: 0, t: 200 }, c_coins: { n: 1, ok: 0, t: 200 } }, owned: ['lagoon:seal'], char: { lagoon: 'seal' }, look: 'lagoon', pre: { v: 2, done: false, t: 60, st: {} } };
  const out = mergeState(mine, theirs, base);
  eq(out.cur, 55, 'treats move by this page\'s difference'); eq(out.games, 4);
  eq([out.cs.a_ten.r, out.cs.a_ten.w], [18, 6], 'right/wrong counts add up from both devices');
  ok(out.cs.a_ten.m === 300 && out.cs.a_ten.lv === 2, 'the newer copy\'s mastery and level win');
  ok(out.cs.c_coins.m === 200, 'a concept mastered only on the other device stays mastered');
  ok(out.cs.a_fives && out.cs.a_fives.st === 2, 'a concept only this page has is kept');
  ok(!('stars' in out), 'old lesson stars are dropped');
  eq(out.mist.a_make10.ok, 1, 'the newer tricky-spot record wins'); eq(out.mist.a_make10.n, 3, 'miss count keeps the higher number');
  ok(out.mist.a_regroup && out.mist.c_coins, 'tricky spots from both devices are kept');
  eq(out.pre.done, true, 'the newer placement check wins');
  eq(out.owned.sort(), ['lagoon:frog', 'lagoon:seal']); eq(out.char.lagoon, 'frog'); eq(out.look, 'candy'); eq(out.now, 'a_fives');
  /* mastered on one device, an older unmastered record on the other: still mastered */
  const m2 = mergeState({ cs: { x: { lv: 0, r: 1, w: 0, t: 900, m: 0 } } }, { cs: { x: { lv: 2, r: 9, w: 0, t: 500, m: 400, due: 7 } } }, {});
  ok(m2.cs.x.m === 400 && m2.cs.x.lv === 2, 'mastery is never lost in a merge');
  const redo = mergeState({ pre: { v: 2, done: false, t: 900, st: {} } }, { pre: { v: 2, done: true, t: 500, st: {} } }, {});
  eq(redo.pre.done, false, 'a redone placement check (newer) replaces a finished older one');
  /* the round in progress: newer wins, and a finished marker clears an older round */
  const rr = mergeState({ round: { done: true, t: 900 } }, { round: { v: 1, kind: 'learn', t: 500 } }, {});
  eq(rr.round.done, true, 'finishing a round on one device clears it everywhere');
  const r2 = mergeState({ round: { v: 1, kind: 'learn', t: 400 } }, { round: { v: 1, kind: 'review', t: 800 } }, {});
  eq(r2.round.kind, 'review', 'the newer round in progress wins');
  eq(mergeState({ set: { snd: false, voice: true } }, { set: { snd: true } }, {}).set, { snd: false, voice: true }, 'settings follow this page');
  /* the activity log: each device's new answers add up per day */
  const lg = mergeState({ log: { d1: { n: 15, ok: 12, ms: 9000 }, d2: { n: 4, ok: 4, ms: 100 } } }, { log: { d1: { n: 13, ok: 10, ms: 7000 }, d0: { n: 2, ok: 1, ms: 50 } } }, { log: { d1: { n: 10, ok: 8, ms: 5000 } } });
  eq(lg.log.d1, { n: 18, ok: 14, ms: 11000 }, 'each day adds both devices new answers');
  ok(lg.log.d0 && lg.log.d2 && lg.log.d2.n === 4, 'days from both devices are kept');
  const hm = mergeState({ help: [{ id: 'a', t: 1 }, { id: 'b', t: 3 }] }, { help: [{ id: 'a', t: 1 }, { id: 'c', t: 2 }] }, {});
  eq(hm.help.map(h => h.id), ['a', 'c', 'b'], 'help lessons from both devices are kept once each, in time order');
  eq(mergeState({ apace: 1.4 }, { apace: 1 }, {}).apace, 1.4, 'the kid’s pace follows this page');
  /* a concept that slipped in a memory check: the newer copy's lapse and level stand, the first mastery date stays */
  const lp = mergeState({ cs: { x: { lv: 1, r: 12, w: 3, t: 900, m: 400, lx: 900, due: 0 } } }, { cs: { x: { lv: 2, r: 10, w: 2, t: 500, m: 400, due: 7 } } }, { cs: { x: { r: 10, w: 2 } } });
  ok(lp.cs.x.lx === 900 && lp.cs.x.lv === 1 && lp.cs.x.m === 400, 'a lapse from a memory check is kept in a merge');
  const rl = mergeState({ cs: { x: { lv: 2, r: 20, w: 3, t: 1200, m: 400, lx: 0, rm: 1200, due: 9 } } }, { cs: { x: { lv: 1, r: 12, w: 3, t: 900, m: 400, lx: 900 } } }, {});
  ok(!rl.cs.x.lx && rl.cs.x.lv === 2, 'mastering it again clears the lapse everywhere');
  eq(mergeState({ blk: { day: 'd', ms: 600000, t: 900 } }, { blk: { day: 'd', ms: 300000, t: 500 } }, {}).blk.ms, 600000, 'the newer practice block wins');
  eq(mergeState({}, { blk: { day: 'd', ms: 1, t: 5 } }, {}).blk.ms, 1, 'a block from the other device is kept');
  eq(lowersProgress({ cs: { a: { m: 5, lx: 9 } } }, { cs: { a: { m: 5 } } }), false, 'a lapse is not lost progress: the mastery date stays');
  const bm = mergeState({ ppace: 1.4, bhist: [{ t0: 1, n: 20 }, { t0: 3, n: 12 }] }, { ppace: 1, bhist: [{ t0: 1, n: 20 }, { t0: 2, n: 25 }] }, {});
  eq(bm.ppace, 1.4, 'the practice pace follows this page'); eq(bm.bhist.map(b => b.t0), [1, 2, 3], 'finished blocks from both devices are kept once each');
  /* progress never drops */
  eq(lowersProgress({ cs: {} }, { cs: { a_ten: { m: 5 } } }), true, 'losing a mastered concept is refused');
  eq(lowersProgress({ cs: { a_ten: { m: 5 } }, owned: [] }, { cs: { a_ten: { m: 5 } }, owned: ['lagoon:frog'] }), true, 'losing a character is refused');
  eq(lowersProgress({ cs: { a_ten: { m: 5 } }, cur: 0 }, { cs: { a_ten: { m: 5 } }, cur: 500 }), false, 'spending is allowed');
  eq(lowersProgress({ cs: {} }, { stars: { split: 3 } }), false, 'a first-version save with stars can move to concepts');
  eq(lowersProgress(out, theirs), false);
  /* a parent's reset to the latest assessment */
  { const before = { cur: 50, owned: ['lagoon:seal'], cs: { a_ten: { m: 5 }, c_coins: { m: 6 } }, asm: [{ t0: 1, t: 2 }] };
    const reset = { cur: 50, owned: ['lagoon:seal'], cs: { a_ten: { m: 9, pl: 1 } }, reset: { t: 1000 }, asm: [{ t0: 1, t: 3 }] };
    eq(lowersProgress(reset, before), false, 'a newer reset may drop mastered concepts');
    eq(lowersProgress({ ...reset, owned: [] }, before), true, 'a reset never drops characters');
    eq(lowersProgress(before, reset), true, 'a save from before the reset cannot undo it');
    const other = { cur: 70, owned: ['lagoon:seal', 'candy:pig'], cs: { a_ten: { m: 5 }, c_coins: { m: 6 }, m_x9: { m: 7 } }, look: 'lagoon' };
    const m1 = mergeState({ ...reset, look: 'candy' }, other, before);
    ok(m1.reset.t === 1000 && !m1.cs.c_coins && !m1.cs.m_x9 && m1.cur === 70 && m1.owned.includes('candy:pig') && m1.look === 'candy', 'this page reset: the reset stands; the other device\'s treats and characters are kept');
    const stale = { cur: 60, owned: ['lagoon:seal'], cs: { a_ten: { m: 5 }, c_coins: { m: 6 }, m_x9: { m: 8 } }, look: 'candy' };
    const m2 = mergeState(stale, reset, before);
    ok(m2.reset.t === 1000 && !m2.cs.c_coins && !m2.cs.m_x9 && m2.cur === 60 && m2.look === 'candy' && lowersProgress(m2, reset) === false, 'another device reset: this page\'s older progress is dropped, its treats kept');
    const a = mergeState({ ...reset, asm: [{ t0: 1, t: 4 }, { t0: 9, t: 9 }] }, reset, reset);
    eq(a.asm.map(x => x.t0 + ':' + x.t), ['1:4', '9:9'], 'assessment history merges by start time, newer copy wins'); }
  /* the tailoring profile and the parent's settings: whichever copy was changed last wins */
  { const tA = { t: 500, strand: { frac: { up: 4 } } }, tB = { t: 900, strand: { frac: { up: 2 } } }, sA = { bmin: 30, t: 100 }, sB = { bmin: 45, t: 800 };
    const x = mergeState({ cur: 1, tune: tA, pset: sB }, { cur: 1, tune: tB, pset: sA }, { cur: 1 });
    ok(x.tune.t === 900 && x.pset.bmin === 45, 'newer profile and newer setting win, whichever device has them');
    const y = mergeState({ cur: 1 }, { cur: 1, tune: tB, pset: sB }, { cur: 1 });
    ok(y.tune.t === 900 && y.pset.bmin === 45, 'a device that never saw them does not drop them');
    const z = mergeState({ cur: 1, tune: tB }, { cur: 1, tune: tA }, { cur: 1 }); ok(z.tune.t === 900, 'a newer profile from this page wins');
    const rs = { reset: { t: 50 }, cs: {}, owned: [], tune: tA, pset: sA }, ro = { reset: { t: 10 }, cs: {}, owned: [], tune: tB, pset: sB };
    const r1 = mergeState(rs, ro, {}); ok(r1.reset.t === 50 && r1.tune.t === 900 && r1.pset.bmin === 45, 'after a reset, the newest profile and setting are kept');
    ok(lowersProgress({ cs: {}, owned: [] , tune: null }, { cs: {}, owned: [], tune: tB }) === false, 'a profile is not progress'); }
  /* times tables: each fact keeps the copy answered last; drills from both, once each; a reset keeps them */
  { const tA = { f: { '7x8': { r: 3, w: 1, s: 3, t: 500, ms: 2000 }, '2x2': { r: 1, w: 0, s: 1, t: 100, ms: 900 } }, h: [{ t: 500, tabs: [7, 8], n: 10, ok: 9, ms: 60000 }] };
    const tB = { f: { '7x8': { r: 1, w: 2, s: 0, t: 300, ms: 0 }, '3x9': { r: 1, w: 0, s: 1, t: 200, ms: 1500 } }, h: [{ t: 300, tabs: [9], n: 20, ok: 18, ms: 90000 }, { t: 500, tabs: [7, 8], n: 10, ok: 9, ms: 60000 }] };
    const m1 = mergeState({ cur: 1, tt: tA }, { cur: 1, tt: tB }, { cur: 1 });
    ok(m1.tt.f['7x8'].t === 500 && m1.tt.f['2x2'] && m1.tt.f['3x9'], 'times-table facts: the newer copy of each, and facts from both');
    eq(m1.tt.h.map(x => x.t), [300, 500], 'times-table drills from both devices, once each');
    const m2 = mergeState({ cur: 1 }, { cur: 1, tt: tB }, { cur: 1 }); ok(m2.tt.f['3x9'], 'a device that never drilled does not drop the facts');
    const m3 = mergeState({ reset: { t: 50 }, cs: {}, owned: [], tt: tA }, { reset: { t: 10 }, cs: {}, owned: [], tt: tB }, {}); ok(m3.tt.f['3x9'] && m3.tt.f['2x2'], 'a reset keeps the times tables from both'); }
  /* long division: the copy changed last wins, and a device that never opened it does not drop it */
  { const lA = { t: 500, un: 3, lv: 2, cs: 0, h: [{ t: 500, st: 3, n: 4, clean: 2, ms: 600000 }] }, lB = { t: 300, un: 2, lv: 4, cs: 1, h: [] };
    ok(mergeState({ cur: 1, ld: lB }, { cur: 1, ld: lA }, { cur: 1 }).ld.un === 3, 'long division: the newer copy from the other device wins');
    ok(mergeState({ cur: 1, ld: lA }, { cur: 1, ld: lB }, { cur: 1 }).ld.t === 500, 'long division: the newer copy from this page wins');
    ok(mergeState({ cur: 1 }, { cur: 1, ld: lA }, { cur: 1 }).ld.un === 3, 'long division: kept when this page never had it'); }
  /* the parent PIN (Yan, 12/24/2026) */
  { const L = await import('../worker/src/logic.mjs'), key = await L.pinHash('5791'), now = 1e12;
    ok(key.length === 64 && key !== await L.pinHash('5790'), 'the PIN is kept as a hash');
    const u = await L.makeUnlock(key, now);
    ok(await L.unlockOK(key, u.tok, now + 1000), 'an unlock works');
    ok(!(await L.unlockOK(key, u.tok, now + L.UNLOCK_MS + 1)), 'an unlock runs out after 2 hours');
    ok(!(await L.unlockOK(await L.pinHash('0000'), u.tok, now + 1000)), 'an unlock from another PIN does not work');
    ok(!(await L.unlockOK(key, (now + 99 * L.UNLOCK_MS) + '.' + u.tok.split('.')[1], now)), 'an unlock cannot be stretched');
    ok(!(await L.unlockOK(key, undefined, now)) && !(await L.unlockOK(null, u.tok, now)), 'no unlock, or no PIN set: locked');
    const cur = { pset: { bmin: 20, t: 5 }, tune: { by: 'skill', t: 7 }, pre: { by: 'parent', t: 9, t0: 8, done: false }, cs: {}, cur: 3 };
    let g = L.keepParent({ pset: { bmin: 60, t: 6 }, tune: { by: 'parent', t: 9 }, pre: { by: 'parent', t: 10, t0: 10 }, cs: {}, cur: 4 }, cur);
    ok(!g.refuse && g.state.pset.bmin === 20 && g.state.tune.by === 'skill' && g.state.pre.t0 === 8 && g.state.cur === 4, 'without the PIN: block length, a parent undo and a new parent assessment are kept as stored; the rest lands');
    g = L.keepParent({ pset: { bmin: 20, t: 5 }, tune: { by: 'skill', t: 12 }, pre: { by: 'parent', t: 20, t0: 8, done: true }, cs: {}, cur: 4 }, cur);
    ok(!g.fields.length && g.state.tune.t === 12 && g.state.pre.done, 'the kid working through a parent assessment and the tailoring skill need no PIN');
    ok(!L.keepParent({ pre: { by: null, t: 3, t0: 3 } }, {}).fields.length, 'a kid\u2019s own placement check needs no PIN');
    ok(L.keepParent({ reset: { t: 50 }, cs: {} }, { cs: {} }).refuse, 'a reset without the PIN is refused');
    ok(!L.keepParent({ reset: { t: 50 }, cs: {} }, { reset: { t: 50 }, cs: {} }).refuse, 'an earlier reset already stored is fine');
    ok(!L.keepParent({ pre: { by: 'parent', t: 30 } }, { pre: { by: 'parent', t: 9 } }).fields.length, 'an assessment from before the PIN carries on'); }
  console.log('logic: ' + n + ' checks ok');
})().catch(e => { console.error(e); process.exit(1); });
