/* Math Worlds engine: the path through the concepts, mastery, review, the placement check and the coach.
   Pure functions over a player's save, so node can test them. Load after core.js and every concept file. */
(function (root) {
'use strict';
const C = typeof module !== 'undefined' && module.exports ? require('./core.js') : root.MWC;
const { S, LIST, STRANDS } = C;
const DAY = 864e5;

/* ---------- the path ----------
   Strand order: grade, then the order the concepts are defined. Each concept needs the one before it in its strand,
   plus any listed prerequisites from other strands. The overall order goes grade by grade and takes the strands in turn,
   so a kid moves between kinds of ideas instead of doing one strand for weeks. */
let STR = [], ORDER = [];
const isExtra = id => !!(S[id].extra || S[id].shortcut || !(S[id].cc && S[id].cc.length));
/* a trick skill keeps its place in a strand's core list, so a placement check saved before 17.0 still points at the
   same concepts, but the check steps over it (land) and never marks it known */
const isTrick = id => !!(S[id] && S[id].shortcut);
function init() {
  STR = STRANDS.map(s => Object.assign({}, s, { list: LIST.filter(c => c.s === s.id).sort((a, b) => a.g - b.g || a.def - b.def).map(c => c.id) })).filter(s => s.list.length);
  /* extras (shortcuts beyond the Common Core) sit on the path and need what comes before them, but a Common Core
     concept only needs the Common Core concept before it, so an extra never holds back grade-level work */
  const rank = {}; STR.forEach((s, i) => { rank[s.id] = i; s.list.forEach((id, k) => { S[id].idx = k; let j = k - 1; if (!isExtra(id)) while (j >= 0 && isExtra(s.list[j])) j--; S[id].prev = j >= 0 ? s.list[j] : null; }); });
  STR.forEach(s => { s.core = s.list.filter(id => !isExtra(id) || isTrick(id)); });
  const pos = {}; STR.forEach(s => { const seen = {}; s.list.forEach(id => { const g = S[id].g; seen[g] = (seen[g] || 0); pos[id] = seen[g]++; }); });
  ORDER = LIST.map(c => c.id).sort((a, b) => S[a].g - S[b].g || pos[a] - pos[b] || rank[S[a].s] - rank[S[b].s]);
  API.STR = STR; API.ORDER = ORDER;
}
const strandOf = id => STR.find(s => s.id === S[id].s);
function prereqs(id) { const c = S[id]; return [c.prev].concat(c.pre).filter(x => x && S[x]); }

/* ---------- mastery ----------
   Each concept has three levels (easy, medium, hard). Three first-try answers in a row without a hint move up a level;
   three in a row at the hard level masters the concept. Two misses at a level move back down one. A mastered concept
   comes back for a memory check after 1 day, then 3, 9, 27 … days.
   A concept that fails a memory check is "lapsed": it keeps the date it was first mastered (m, which the save service
   never lets go of) and gets lx, the time it lapsed. A lapsed concept counts as not mastered until it is mastered again. */
const cs = (p, id) => (p.cs[id] || (p.cs[id] = { lv: 0, st: 0, ml: 0, r: 0, w: 0, t: 0, m: 0, due: 0, iv: 0 }));
const live = s => !!(s && s.m && !s.lx);
const isMastered = (p, id) => live(p.cs[id]);
const isLapsed = (p, id) => !!(p.cs[id] && p.cs[id].m && p.cs[id].lx);
const isOpen = (p, id) => isMastered(p, id) || prereqs(id).every(r => isMastered(p, r));
const started = (p, id) => !!(p.cs[id] && (p.cs[id].r + p.cs[id].w) > 0);
const levelsDone = (p, id) => isMastered(p, id) ? 3 : (p.cs[id] ? p.cs[id].lv : 0);
function whyLocked(p, id) { const r = prereqs(id).find(x => !isMastered(p, x)); return r ? 'Master “' + S[r].title + '” first.' : ''; }
/* the concept to work on now: a lapsed concept first (nothing new until what was forgotten is mastered again), then
   the one in progress, else the first open one on the path */
function current(p) {
  for (const id of ORDER) if (isLapsed(p, id) && isOpen(p, id)) return id;
  if (p.now && S[p.now] && !isMastered(p, p.now) && isOpen(p, p.now)) return p.now;
  for (const id of ORDER) if (!isMastered(p, id) && isOpen(p, id)) return id;
  return null;
}
function record(p, id, ok, first, hinted, now) {
  now = now || Date.now(); const s = cs(p, id), ev = {};
  if (ok) s.r++; else s.w++; s.t = now;
  if (live(s)) return ev; /* practising a mastered concept does not change its level */
  /* hr: right first try with a hint, in a row. A hinted answer never moves her up, so a kid who taps Hint every time
     stays on one level for good (Charlie, 12/6/2026: 54 medium "Add a list fast" problems in one block). After
     HINT_RUN of them the game holds the hint back for one problem (nextQ in src/game.js). */
  s.hr = ok && first && hinted ? (s.hr | 0) + 1 : 0;
  if (ok && first && !hinted) {
    s.st++;
    /* the streak to move up is 3, or 2 to 5 where her tailoring profile says so (upOf) */
    if (s.st >= upOf(p, id)) { if (s.lv < 2) { s.lv++; s.st = 0; s.ml = 0; ev.levelUp = s.lv; } else { if (s.lx) { s.lx = 0; s.rm = now; ev.refreshed = true; } else s.m = now; s.iv = 1; s.due = now + waitFor(p, id, 1); s.st = 0; ev.mastered = true; } }
  } else if (!ok) {
    s.st = 0; s.ml++;
    if (s.ml >= 2 && s.lv > 0) { s.lv--; s.ml = 0; s.dn = (s.dn | 0) + 1; ev.levelDown = s.lv; }
  } else if (!first) s.st = 0;
  return ev;
}
function master(p, id, now, dueIn) { const s = cs(p, id); now = now || Date.now(); if (!s.m) s.m = now; s.lx = 0; s.lv = 2; s.st = 0; s.ml = 0; s.iv = s.iv || 1; s.due = now + (dueIn != null ? dueIn : DAY); }
/* assumed: counted as known without ever being practised or checked in the game (placed by a check, or below the grade
   a kid starts at). These are spot-checked a few at a time (earlyPick), so they are not "due" like the rest. */
const assumed = s => live(s) && !!s.pl && !s.at;
function due(p, now) { now = now || Date.now(); return Object.keys(p.cs).filter(id => S[id] && live(p.cs[id]) && !assumed(p.cs[id]) && p.cs[id].due <= now).sort((a, b) => p.cs[a].due - p.cs[b].due); }
function reviewResult(p, id, ok, now) {
  now = now || Date.now(); const s = cs(p, id); if (!live(s)) return;
  if (ok) { s.iv = Math.min(81, (s.iv || 1) * 3); s.due = now + waitFor(p, id, s.iv); } else { s.iv = 1; s.due = now + DAY / 2; }
}
function masteredCount(p) { let k = 0; for (const id in p.cs) if (S[id] && live(p.cs[id])) k++; return k; }

/* ---------- tailoring ----------
   Each kid can carry a tailoring profile (p.tune), written after her blocks by the math-worlds-tune skill
   (tools/tune.js) from how she is doing in each strand. It only turns a few knobs, each held to safe limits here, so
   a bad write cannot break play, and it never marks anything mastered or not, nor touches assessments or how a memory
   check is judged:
   - strand[sid].up: first-try answers in a row to move up a level and to master (2 to 5; 3 for everyone else).
     Fewer where she is strong, more where mastery does not hold (memory checks keep slipping).
   - strand[sid].start: 1 opens a new concept of that strand at the medium level (only where she is strong).
   - strand[sid].iv: memory-check waits times this (0.5 to 2): sooner where ideas slip, later where they hold.
   - focus: up to 4 concepts she can reach, each warmed up with 1 to 3 problems near the start of every practice
     block, until 3 warm-ups in a row are right first try (focusLive).
   - review.weak: the share of a review mix that comes from tricky spots and focus concepts (0.1 to 0.6; 0.35).
   prev keeps the profile before the last change (Undo in the parent view) and undo the one a parent undid. The
   parent's settings (p.pset: bmin, the minutes a practice block is planned at, and off, which pauses tailoring) are
   the parent's alone. */
const TUNE_DEF = { up: 3, iv: 1, weak: 0.35 }, FOCUS_MAX = 4, WARM_MAX = 6, HINT_RUN = 3;
const numIn = (v, lo, hi, def) => { v = +v; return typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };
const txt = (s, n) => typeof s === 'string' ? s.slice(0, n || 300) : '';
const isObjE = o => !!o && typeof o === 'object' && !Array.isArray(o);
/* the profile held to its limits; anything unknown is dropped. With p, focus concepts she cannot reach are dropped too. */
function tuneClean(t, p, inner) {
  if (!isObjE(t)) return null;
  const o = { v: 1, t: +t.t > 0 ? +t.t : 0, bk: txt(t.bk, 60), by: txt(t.by, 30), why: txt(t.why, 800), strand: {}, focus: [], review: {} };
  if (isObjE(t.strand)) for (const sid in t.strand) { const x = t.strand[sid]; if (!STRANDS.some(s => s.id === sid) || !isObjE(x)) continue; const y = {};
    if (x.up != null) { const u = Math.round(numIn(x.up, 2, 5, 3)); if (u !== TUNE_DEF.up) y.up = u; }
    if (+x.start >= 1) y.start = 1;
    if (x.iv != null) { const v = Math.round(numIn(x.iv, 0.5, 2, 1) * 100) / 100; if (v !== TUNE_DEF.iv) y.iv = v; }
    if (Object.keys(y).length) { if (x.why) y.why = txt(x.why); o.strand[sid] = y; } }
  if (Array.isArray(t.focus)) for (const f of t.focus) { if (o.focus.length >= FOCUS_MAX) break;
    if (!isObjE(f) || !S[f.id] || o.focus.some(z => z.id === f.id) || (p && p.cs && !isOpen(p, f.id))) continue;
    const z = { id: f.id, n: Math.round(numIn(f.n, 1, 3, 2)), t: +f.t > 0 ? +f.t : o.t }; if (f.why) z.why = txt(f.why); o.focus.push(z); }
  if (isObjE(t.review) && t.review.weak != null) { const w = Math.round(numIn(t.review.weak, 0.1, 0.6, TUNE_DEF.weak) * 100) / 100; if (w !== TUNE_DEF.weak) o.review.weak = w; }
  if (!inner) for (const k of ['prev', 'undo']) { const c = tuneClean(t[k], null, true); if (c) o[k] = c; }
  return o;
}
/* the profile in force for a kid: none when there is none or a parent paused tailoring */
function tuneOf(p) { if (!p || !isObjE(p.tune) || (isObjE(p.pset) && p.pset.off)) return null; return tuneClean(p.tune, p); }
const tuneFor = (p, id) => { const t = tuneOf(p); return t && S[id] ? t.strand[S[id].s] || null : null; };
function upOf(p, id) { const s = tuneFor(p, id); return s && s.up ? s.up : TUNE_DEF.up; }
/* how long until a concept's next memory check: days on the usual ladder (1, 3, 9, 27, 81) times her strand's iv,
   never under half a day */
function waitFor(p, id, days) { const s = tuneFor(p, id), k = s && s.iv ? s.iv : 1; return Math.max(0.5, days * k) * DAY; }
/* a concept she has never started opens at the medium level in a strand she is strong in (strand start). Returns the level. */
function openLevel(p, id) { const c = p.cs[id]; if (started(p, id) || (c && c.m)) return c ? c.lv : 0; const s = tuneFor(p, id); if (!s || !s.start) return c ? c.lv : 0;
  const x = cs(p, id); if (x.lv < 1) x.lv = 1; return x.lv; }
function reviewWeak(p) { const t = tuneOf(p); return t && t.review.weak != null ? t.review.weak : TUNE_DEF.weak; }
/* every warm-up answer on a concept since it became a focus, oldest first: [right first try] from the practice blocks */
function warmRows(p, id, since) {
  const B = (Array.isArray(p.bhist) ? p.bhist : []).filter(b => b && b.t0).slice(); if (p.blk && p.blk.t0 && !B.some(b => b.t0 === p.blk.t0)) B.push(p.blk);
  return B.filter(b => (b.t || b.t0) >= (since || 0) && Array.isArray(b.q)).sort((a, b) => a.t0 - b.t0).flatMap(b => b.q.filter(q => q && q[4] === 'w' && q[0] === id).map(q => !!q[5]));
}
/* the focus concepts still being warmed up: done once 3 warm-ups in a row are right first try */
function focusLive(p) {
  const t = tuneOf(p); if (!t) return [];
  return t.focus.filter(f => { let run = 0; for (const ok of warmRows(p, f.id, f.t)) { run = ok ? run + 1 : 0; if (run >= 3) return false; } return true; });
}
/* the warm-up for this block: focus concepts (not the one she is learning, which the block practises anyway), at most
   WARM_MAX problems and a quarter of the block */
function warmPick(p, blk) {
  const cur = current(p), cap = Math.min(WARM_MAX, Math.max(1, Math.floor((blk && blk.goal ? blk.goal : 20) / 4))), out = []; let n = 0;
  for (const f of focusLive(p)) { if (f.id === cur) continue; const k = Math.min(f.n, cap - n); if (k <= 0) break; out.push({ id: f.id, n: k }); n += k; }
  return out;
}

/* ---------- memory checks ----------
   Mastered concepts are audited for retention when they come due (1, 3, 9, 27, 81 days after mastery). A check is two
   problems, medium then hard, mixed in with other concepts' and answered with no feedback until the check is over.
   Both right: the concept holds, and the next check waits three times as long. One right: "shaky", checked again
   tomorrow; shaky twice in a row counts as a lapse. None right: lapsed. A lapsed concept goes back on the path ahead of
   anything new and has to be mastered again (from the medium level if one was right, else from the easy level).
   When a kid is struggling with the concept she is learning, its foundations (the concepts it is built on) are
   checked too, even before they are due: a forgotten foundation is often the real problem.
   Earlier-grade concepts that are only assumed (placed by a check, or below the grade a kid starts at) are audited
   now and then, not all at once: at most EARLY_CAP in a block (earlyPick), starting the day after they were placed, from the strand checked least so far, its
   most advanced concept first. Passing one shows the idea has lasted, so its next check waits 27 days, and it vouches
   for the concept just before it in the strand (that one waits 81 days). Missing one sends it back on the path, and
   the concepts it is built on are audited next, to find where the gap starts. */
const EARLY_CAP = 2;
function assumedList(p) { return Object.keys(p.cs).filter(id => S[id] && assumed(p.cs[id])); }
function earlyPick(p, max, skip, now) {
  /* not on the day they were placed: a spot check right after an assessment tells nothing */
  skip = skip || []; const today = dayKey(now || Date.now()), A = assumedList(p).filter(id => !isExtra(id) && !skip.includes(id) && dayKey(p.cs[id].m) !== today); if (!A.length || !(max > 0)) return [];
  const gaps = []; for (const id in p.cs) if (S[id] && isLapsed(p, id)) for (const q of prereqs(id)) if (A.includes(q) && !gaps.includes(q)) gaps.push(q);
  const cov = {}; for (const id in p.cs) if (S[id] && p.cs[id].pa) cov[S[id].s] = (cov[S[id].s] || 0) + 1;
  const pos = {}; ORDER.forEach((id, i) => { pos[id] = i; });
  const rest = A.filter(id => !gaps.includes(id)).sort((a, b) => (cov[S[a].s] || 0) - (cov[S[b].s] || 0) || S[b].g - S[a].g || pos[b] - pos[a]);
  const out = gaps.slice(0, max), used = {}; out.forEach(id => { used[S[id].s] = 1; });
  for (const id of rest) { if (out.length >= max) break; if (used[S[id].s]) continue; out.push(id); used[S[id].s] = 1; }
  return out;
}
/* passing an assumed concept vouches for the Common Core concept just before it in its strand, if that is assumed too */
function vouch(p, id, now) {
  const st = STR.find(x => x.id === S[id].s), i = st ? st.core.indexOf(id) : -1; let j = i - 1; while (j >= 0 && isTrick(st.core[j])) j--; const q = j >= 0 ? st.core[j] : null, s = q && p.cs[q];
  if (s && assumed(s)) { s.at = now; s.pa = 2; s.iv = 81; s.due = now + 81 * DAY; }
}
const struggling = (p, id) => { const s = p.cs[id]; if (!s || live(s)) return false; const n = (s.r | 0) + (s.w | 0); return (n >= 8 && s.r / n < 0.6) || (s.dn | 0) >= 1; };
function auditPick(p, now, max, focus, skip) {
  now = now || Date.now(); max = max == null ? 3 : max; skip = skip || []; const out = [];
  if (focus) for (const id of prereqs(focus)) { const s = p.cs[id]; if (live(s) && !(isExtra(id) && assumed(s)) && now - (s.at || 0) > 3 * DAY && !skip.includes(id) && !out.includes(id)) out.push(id); }
  /* due ones: shaky first, then the most overdue */
  const rank = id => { const s = p.cs[id]; return (s.sh ? 0 : 1) * 1e15 + s.due; };
  for (const id of due(p, now).sort((a, b) => rank(a) - rank(b))) if (!skip.includes(id) && !out.includes(id)) out.push(id);
  return out.slice(0, max);
}
function auditResult(p, id, oks, now) {
  now = now || Date.now(); const s = cs(p, id); if (!live(s) || !oks || !oks.length) return null;
  const right = oks.filter(Boolean).length, was = assumed(s); s.at = now; if (was) s.pa = 1;
  if (right === oks.length) { s.ap = (s.ap | 0) + 1; s.sh = 0;
    if (was) { s.iv = 27; s.due = now + waitFor(p, id, 27); vouch(p, id, now); } else { s.iv = Math.min(81, Math.max(1, s.iv || 1) * 3); s.due = now + waitFor(p, id, s.iv); }
    return 'pass'; }
  if (right > 0 && !s.sh) { s.sh = 1; s.as = (s.as | 0) + 1; s.iv = 1; s.due = now + DAY; return 'shaky'; }
  s.lx = now; s.al = (s.al | 0) + 1; s.sh = 0; s.lv = right > 0 ? 1 : 0; s.st = 0; s.ml = 0; s.pl = 0; s.iv = 0; s.due = 0;
  if (p.now === id) p.now = null; return 'lapse';
}

/* ---------- practice blocks ----------
   Practice comes in blocks planned to take about 20 minutes (or the 5 to 60 a parent sets, bminOf). A block is a number of problems (its goal), set when it
   starts from the concept she is on and her pace; the block is never cut off by a clock, it ends when its problems are
   done, at the end of a round. Her pace is the time she really took over the time an average kid takes on the same
   problems, so harder concepts (written methods, word problems), break-down steps, hints and help lessons all make the
   next block smaller, and a kid who works fast gets a bigger one. A block opens with a memory check when concepts are
   due, then works along the path; after each concept is mastered, another short memory check runs if more are due;
   when she is struggling with a concept, its foundations are checked. blockNext says what comes next.
   Calibration is constant (Yan, 11/24/2026: blocks were ending in 7 minutes). A block's time (blk.el) is the time
   she really spent from the start of the block to her last answer, lessons and feedback included, with any gap over
   3 minutes counted as 3 (a walk-away is not her pace). Her pace comes from her last 5 blocks, the newest counting
   most (calPace), so one slow or fast block moves it without throwing it. A block keeps the number of problems it
   started with (Yan, 12/21/2026: "just alter the length of questions for the next block instead of doing it in real
   time"): a block she went through fast makes the next one bigger, one that ran long makes the next one smaller. */
const SESSION_MS = 20 * 60000, AUDIT_CAP = 6, GOAL_MIN = 3, GAP_MS = 3 * 60000, PACE_N = 5;
/* a parent sets how long a practice block is planned at, for each kid: 5 to 60 minutes (p.pset.bmin), 20 when not set.
   The biggest block grows with it: 4 problems a minute, 80 at 20 minutes. Assessment blocks stay at about 20 minutes. */
const bminOf = p => { const v = p && p.pset ? +p.pset.bmin : NaN; return isFinite(v) && v > 0 ? Math.round(Math.min(60, Math.max(5, v))) : 20; };
const blockMs = p => bminOf(p) * 60000;
const goalMax = ms => Math.max(20, Math.round(ms / 60000 * 4));
/* the time a block was planned at when it started (a change to the setting applies from the next block) */
/* about how long an average kid takes on one practice problem, reading the feedback included */
const pracSec = id => Math.round(avgSec(id) * 1.3);
const clampPace = r => Math.min(3, Math.max(0.25, r));
/* what one block says about her pace: its time over an average kid's time on the same problems, and how much it counts.
   Blocks from before 11/24/2026 have no el: their time is rebuilt from their problems (answering time, a walk-away
   counted as 3 minutes) plus a quarter for reading the feedback, which is what Riley's blocks showed. */
function blockRate(b) {
  if (!b) return null;
  if (b.el > 0 && b.exp > 0) return { r: b.el / b.exp, n: b.n | 0 };
  if (Array.isArray(b.q) && b.q.length) { let t = 0, e = 0, n = 0;
    for (const q of b.q) { if (!q || !S[q[0]]) continue; t += Math.min(+q[7] || 0, GAP_MS); if (q[3] == null) { e += pracSec(q[0]) * 1000; n++; } }
    if (t > 0 && e > 0) return { r: t * 1.25 / e, n }; }
  if (b.ms > 0 && b.exp > 0) return { r: b.ms * 1.25 / b.exp, n: b.n | 0 };
  return null;
}
/* her pace from her recent blocks (finished or left part-way), newest first, each worth half the one after it; a block
   with few problems counts for less. With no blocks yet, the pace she had (or an average kid's). */
function calPace(p, extra) {
  let L = (Array.isArray(p.bhist) ? p.bhist : []).filter(b => b && b.t0);
  if (extra) L = L.filter(b => !extra.t0 || b.t0 !== extra.t0).concat([extra]);
  L = L.slice().sort((a, b) => (a.t0 || Infinity) - (b.t0 || Infinity)).slice(-PACE_N);
  let sw = 0, sr = 0, k = 0;
  for (let i = L.length - 1; i >= 0; i--, k++) { const x = blockRate(L[i]); if (!x) continue; const w = Math.pow(0.5, k) * Math.min(1, Math.max(x.n, 1) / 10); sw += w; sr += w * clampPace(x.r); }
  return sw ? clampPace(sr / sw) : clampPace(p.ppace || 1);
}
function blockGoal(p) { const id = current(p) || ORDER[0], pace = calPace(p), ms = blockMs(p); return Math.max(GOAL_MIN, Math.min(goalMax(ms), Math.round(ms / (pracSec(id) * 1000 * pace)))); }
/* at the end of a block: her pace is worked out again with this block in */
function blockPace(p, blk) { if (!blockRate(blk)) return p.ppace || 1; p.ppace = Math.round(calPace(p, blk) * 100) / 100; return p.ppace; }
/* about how many minutes a block took (for the parent view) */
function blockMin(b) { if (!b) return 0; if (b.el > 0) return b.el / 60000; const x = blockRate(b); if (x && b.exp > 0) return x.r * b.exp / 60000;
  if (Array.isArray(b.q) && b.q.length) return b.q.reduce((s, q) => s + Math.min(+q[7] || 0, GAP_MS), 0) * 1.25 / 60000; return (b.ms || 0) * 1.25 / 60000; }
const blockLeft = blk => Math.max(0, (blk.goal || 0) - (blk.n || 0));
function blockNext(p, blk, now) {
  now = now || Date.now(); blk = blk || {};
  if (blk.goal && (blk.n || 0) >= blk.goal) return { kind: 'done' };
  const cur = current(p), seen = blk.seen || [], fc = blk.fc || [], left = blk.goal ? blockLeft(blk) : goalMax(blockMs(p)), room = Math.min(AUDIT_CAP - seen.length, Math.floor((left - 2) / 2));
  if (room > 0 && left >= 6) {
    const focus = cur && struggling(p, cur) && !fc.includes(cur) ? cur : null, start = !(blk.rounds | 0), after = !!blk.justMastered;
    if (focus) { const ids = auditPick(p, now, Math.min(3, room), focus, seen).filter(id => prereqs(focus).includes(id)); if (ids.length) return { kind: 'audit', ids, focus }; }
    if (start || after) { const nd = due(p, now).length, max = Math.min(start ? (nd >= 6 ? 4 : 3) : 2, room);
      /* one or two earlier-grade concepts that are only assumed join the check, at most EARLY_CAP a block */
      const e = earlyPick(p, Math.min(EARLY_CAP - (blk.early | 0), start ? (nd >= max - 1 ? 1 : 2) : 1, max), seen, now);
      const ids = e.concat(auditPick(p, now, max - e.length, null, seen.concat(e))); if (ids.length) return { kind: 'audit', ids, focus: null, early: e.length }; }
  }
  /* a short warm-up on her focus concepts (her tailoring profile), once a block, after the opening memory check */
  if (!blk.warmed && left >= 6) { const items = warmPick(p, blk); if (items.length) return { kind: 'warm', items }; }
  if (cur) return { kind: 'learn', id: cur };
  if (masteredCount(p)) return { kind: 'review' };
  return { kind: 'done' };
}

/* ---------- the coach ----------
   diagnose(problem, wrong answer) names the concept the mistake points to and a hint aimed at it. The problem's own
   traps come first (each problem knows its likely mistakes); then general checks; else the concept itself. */
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
function generic(p, v) {
  if (p.type !== 'num' || typeof v !== 'number' || !isFinite(v)) return null;
  const a = p.ans, g = S[p.skill] ? S[p.skill].g : 2, st = S[p.skill] ? S[p.skill].s : '';
  const has = id => S[id] && S[id].g <= g ? id : null;
  if (a !== 0 && near(v, -a)) return { id: g >= 7 ? has('n_intadd') : null, why: 'Check the sign. Should the answer be positive or negative?' };
  for (const k of [10, 100, 1000]) if (a !== 0 && (near(v, a * k) || near(v, a / k))) return { id: has('n_times10') || has('n_place'), why: 'Check the place value. Your answer is ' + k + ' times too ' + (Math.abs(v) > Math.abs(a) ? 'big' : 'small') + '.' };
  if (Number.isInteger(a) && Number.isInteger(v) && Math.abs(a) >= 10) { const r = String(Math.abs(a)).split('').reverse().join(''); if (r !== String(Math.abs(a)) && +r === Math.abs(v)) return { id: has('n_place'), why: 'Check the order of the digits.' }; }
  if ((st === 'add' || st === 'money') && Number.isInteger(a) && (near(Math.abs(v - a), 10) || near(Math.abs(v - a), 100)))
    return v < a ? { id: has('a_regroup'), why: 'Off by ' + Math.abs(v - a) + '. Did a group of ten get carried?' } : { id: has('a_borrow'), why: 'Off by ' + Math.abs(v - a) + '. Check the borrowing: trade a ten for 10 ones.' };
  if (Number.isInteger(a) && near(Math.abs(v - a), 1)) return { id: null, why: 'So close! Check the last step again.' };
  return null;
}
/* does the typed value v match the trap value tv? (any equal form counts, e.g. 12/16 matches a 6/8 trap) */
function sameAs(p, v, tv) { const q = { type: p.type, ans: tv, dur: p.dur, fmt: p.fmt }; if (p.type === 'frac' && typeof tv === 'number') { q.type = 'num'; if (v && typeof v === 'object') v = v.n / v.d; } return C.eqAns(q, v); }
function diagnose(p, v) {
  for (const t of p.traps || []) if (sameAs(p, v, t.v)) return { id: t.c && S[t.c] ? t.c : p.skill, why: t.why || null };
  const gnr = generic(p, v); if (gnr) return { id: gnr.id || p.skill, why: gnr.why };
  return { id: p.skill, why: null };
}
/* the tricky spot to record for a mistake: only a concept the kid can reach, and not the one being learned right now */
function spotFor(pl, diag, learning) { if (!diag || !S[diag.id] || diag.id === learning) return null; return isOpen(pl, diag.id) ? diag.id : null; }
/* practice for a tricky spot: easy to hard */
function fixSet(id, R, k) { const ds = k === 2 ? [0, 1] : [0, 0, 1, 1, 2, 2]; return ds.map(d => C.gen(id, d, R)); }
const deeper = id => prereqs(id)[0] || null;

/* ---------- placement check and assessments ----------
   For each strand with ideas up to one grade above the kid's (or higher, for a later assessment of a kid who is ahead),
   a binary search finds where to start. Each concept tested asks a medium and a hard problem; both right moves up, a
   miss moves down. The first check starts at the kid's grade; a later assessment starts at the first concept not yet
   mastered in each strand. It searches the Common Core concepts only; extras stay on the path to be learned.
   The check comes in blocks, each a set of whole parts planned to take about 20 minutes. A block is never cut off by
   a clock: it ends when its parts are done. The time each block really takes is recorded and the rest of the check is
   re-planned at her pace, so a kid who takes longer gets more, shorter-planned blocks, never a thinner check. The
   check can run over several days; her pace carries over to the next assessment. */
const BLOCK_MS = 20 * 60000;
function capLen(st, grade, cap) { const top = cap != null ? cap : grade + 1; let k = 0; while (k < st.core.length && S[st.core[k]].g <= top) k++; return k; }
/* how long an average kid takes on one placement problem: about 35 s in her head, 75 s on paper, 90 s for a word problem */
const avgSec = id => S[id].s === 'story' ? 90 : S[id].paper || S[id].mode === 'ppp' ? 75 : 35;

function strandEstimate(pre, sid) {
  const st = pre.st[sid], s = STR.find(x => x.id === sid); if (!st || !s || st.done) return 0;
  const span = Math.max(1, st.hi - st.lo - 1), probes = Math.max(1, Math.ceil(Math.log2(span + 1)) - (pre.short ? 1 : 0)), perConcept = pre.short ? 1 : 1.4;
  return probes * perConcept * avgSec(s.core[Math.min(st.at, s.core.length - 1)]) * 1000;
}
/* the strands still to do, in blocks of about 20 minutes at this kid's pace */
function planBlocks(pre, sids) {
  const out = []; let cur = [], t = 0; const pace = Math.max(0.6, pre.pace || 1);
  for (const sid of sids) { const e = strandEstimate(pre, sid) * pace; if (cur.length && t + e > BLOCK_MS * 1.1) { out.push(cur); cur = []; t = 0; } cur.push(sid); t += e; }
  if (cur.length) out.push(cur);
  /* no tiny last block: fold it into the one before when that stays near 20 minutes */
  const est = b => b.reduce((x, sid) => x + strandEstimate(pre, sid) * pace, 0);
  if (out.length > 1 && est(out[out.length - 1]) < BLOCK_MS * 0.35 && est(out[out.length - 2]) + est(out[out.length - 1]) <= BLOCK_MS * 1.3) out.splice(-2, 2, out[out.length - 2].concat(out[out.length - 1]));
  return out;
}
/* a kid set to start at a grade (floor): every Common Core concept below that grade counts as known. applyFloor marks
   them mastered straight away, so the map and the parent report start at that grade; a check never searches lower,
   and pretestFloor gives the floor to a check that is already under way. Memory checks still come back to those
   concepts over the next week, so one that is not really known goes back on the path. */
const floorIdx = (s, floor) => { if (!floor) return 0; const i = s.core.findIndex(id => S[id].g >= floor); return i < 0 ? s.core.length : i; };
function applyFloor(p, floor, now) {
  now = now || Date.now(); let n = 0; if (!floor) return 0;
  STR.forEach(s => { const f = floorIdx(s, floor); for (let i = 0; i < f; i++) { const id = s.core[i]; if (!isTrick(id) && !isMastered(p, id)) { master(p, id, now, DAY * (1 + (i % 7))); cs(p, id).pl = 1; n++; } } });
  return n;
}
function pretestFloor(pre, floor) {
  if (!pre || !pre.st || !floor || pre.floor === floor) return pre; pre.floor = floor;
  pre.order.forEach(sid => { const s = STR.find(x => x.id === sid), st = pre.st[sid]; if (!s || !st) return; const f = floorIdx(s, floor), L = capLen(s, pre.grade, pre.cap);
    if (st.done) { if (st.start < f) st.start = Math.min(f, L); return; }
    if (st.lo < f - 1) st.lo = f - 1; if (st.at < f) { st.at = f; st.step = 0; }
    if (st.hi <= st.lo + 1 || st.at >= st.hi) { st.done = true; st.start = Math.min(st.lo + 1, L); } });
  return pre;
}
function firstAt(s, grade, L, f) { let e = s.core.findIndex(id => S[id].g >= grade); if (e < 0 || e >= L) e = L - 1; e = Math.max(0, e - (e > 2 ? 1 : 0)); return Math.min(L - 1, Math.max(e, f)); }
/* opts: { p: the save (a later assessment starts at what is already mastered), by: 'parent', pace, short, floor } */
function pretestStart(grade, opts) {
  opts = opts || {}; const p = opts.p, st = {}, order = [], floor = opts.floor | 0;
  let cap = grade + 1;
  if (p && p.cs) { const ge = gradeLevel(p, null); if (ge) cap = Math.min(12, Math.max(grade + 1, Math.floor(ge.ge) + 1)); }
  STR.forEach(s => { const L = capLen(s, grade, cap); if (!L) return; let e; const f = floorIdx(s, floor);
    if (f >= L) return;
    if (p && p.cs) { e = s.core.findIndex(id => !isTrick(id) && !isMastered(p, id)); if (e < 0 || e >= L) return; e = Math.max(e, f); }
    else e = firstAt(s, grade, L, f);
    order.push(s.id); st[s.id] = { lo: f - 1, hi: L, at: e, at0: e, step: 0, done: false, log: [], ms: 0 }; });
  const pre = { v: 2, grade, cap, st, order, done: false, t: 0, by: opts.by || null, pace: opts.pace || 1, short: !!opts.short, bi: 0, bt: 0, bms: [], started: 0, floor };
  pre.blocks = planBlocks(pre, order); return pre;
}
/* a part answered faster than anyone can read the questions (under 7 s a question on average, skips included) was
   tapped through, so it tells us nothing: it is asked again once, from where it started */
const RUSH_MS = 7000;
function rushed(st) { const n = st && st.log ? st.log.length : 0; return n > 0 && (st.ms || 0) / n < RUSH_MS; }
function strandReopen(pre, sid) {
  const s = STR.find(x => x.id === sid), st = pre.st[sid]; if (!s || !st) return;
  const L = capLen(s, pre.grade, pre.cap), f = floorIdx(s, pre.floor), e = st.at0 != null ? st.at0 : firstAt(s, pre.grade, L, f);
  pre.st[sid] = { lo: f - 1, hi: L, at: Math.min(e, L - 1), at0: e, step: 0, done: false, log: [], ms: 0, redo: (st.redo | 0) + 1, prev: { n: st.log.length, ms: st.ms || 0, right: st.log.filter(x => x[2]).length, log: st.log } };
}
/* older saves: a check without blocks becomes one planned in blocks from where it is */
function pretestFix(pre) {
  if (!pre || pre.blocks) return pre;
  pre.bi = 0; pre.bt = 0; pre.bms = []; pre.pace = pre.pace || 1; pre.short = !!pre.short; pre.cap = pre.cap || pre.grade + 1;
  const left = pre.order.filter(s => pre.st[s] && !pre.st[s].done), done = pre.order.filter(s => pre.st[s] && pre.st[s].done);
  pre.blocks = pre.done ? [pre.order] : (done.length ? [done] : []).concat(planBlocks(pre, left)); if (!pre.done && done.length) pre.bi = 1;
  if (!pre.blocks.length) pre.blocks = [pre.order];
  return pre;
}
/* a check never asks a trick skill: when the search lands on one it moves to the nearest other concept still in
   question (up first, then down); with none left, the part is settled where it stands */
const past = (s, i) => { while (s.core[i] && isTrick(s.core[i])) i++; return i; };
function land(s, st) {
  if (!s || !st || st.done || !isTrick(s.core[st.at])) return;
  let a = st.at; while (a < st.hi && isTrick(s.core[a])) a++;
  if (a >= st.hi) { a = st.at; while (a > st.lo && isTrick(s.core[a])) a--; }
  if (a <= st.lo || a >= st.hi) { st.done = true; st.start = st.lo + 1; st.step = 0; return; }
  st.at = a;
}
const blockOf = pre => (pre.blocks && pre.blocks[pre.bi || 0]) || pre.order;
/* the next question in the current block, or null when the block (or the whole check) is done */
function pretestNext(pre) {
  for (const sid of blockOf(pre)) { const st = pre.st[sid], s = STR.find(x => x.id === sid); if (!st || st.done || !s) continue;
    land(s, st); if (st.done) continue;
    return { strand: sid, skill: s.core[st.at], d: pre.short || st.step > 0 ? 2 : 1 }; }
  return null;
}
function settle(st, short) { st.step = 0; if (st.hi - st.lo <= (short ? 2 : 1)) { st.done = true; st.start = st.lo + 1; return; } st.at = Math.floor((st.lo + st.hi + 1) / 2); if (st.at <= st.lo) st.at = st.lo + 1; if (st.at >= st.hi) st.at = st.hi - 1; }
/* x: { seed, ans } so a parent can see the exact question later, and what she typed when it was wrong */
const qref = (e, x, ok) => { if (x && typeof x.seed === 'number') { e.push(x.seed); if (!ok && x.ans != null && x.ans !== '') e.push(String(x.ans).slice(0, 24)); } return e; };
function pretestRecord(pre, ok, ms, x) {
  const nx = pretestNext(pre); if (!nx) return; const st = pre.st[nx.strand]; ms = Math.max(0, Math.min(300000, ms || 0));
  st.log.push(qref([nx.skill, nx.d, ok ? 1 : 0, 0, Math.round(ms)], x, ok)); st.ms = (st.ms || 0) + ms; pre.bt = (pre.bt || 0) + ms; pre.be = (pre.be || 0) + avgSec(nx.skill) * 1000; if (!pre.started) pre.started = Date.now();
  if (!pre.short && st.step === 0 && ok) { st.step = 1; return; }
  if (ok) st.lo = Math.max(st.lo, st.at); else { st.hi = Math.min(st.hi, st.at); if (st.step === 1) st.half = st.at; }
  settle(st, pre.short); land(STR.find(x => x.id === nx.strand), st);
}
function pretestSkip(pre, ms, x) { const nx = pretestNext(pre); if (!nx) return; const st = pre.st[nx.strand]; ms = Math.max(0, Math.min(300000, ms || 0));
  st.log.push(qref([nx.skill, nx.d, 0, 1, Math.round(ms)], x, !(x && x.ans))); st.ms = (st.ms || 0) + ms; pre.bt = (pre.bt || 0) + ms; pre.be = (pre.be || 0) + avgSec(nx.skill) * 1000; if (!pre.started) pre.started = Date.now(); st.hi = Math.min(st.hi, st.at); settle(st, pre.short); land(STR.find(x => x.id === nx.strand), st); }
/* a block is finished: record its time, adapt to the kid's pace, move on. Returns true when another block is left. */
function pretestAdvance(pre) {
  pretestFix(pre); const blk = blockOf(pre);
  /* her pace: the time she took over the time an average kid takes on the same questions */
  const est = pre.be || blk.reduce((a, sid) => a + (pre.st[sid].log.length * avgSec(pre.st[sid].log[0] ? pre.st[sid].log[0][0] : STR.find(x => x.id === sid).core[0]) * 1000), 0);
  const ms = pre.bt || 0; pre.bms.push(Math.round(ms)); pre.bt = 0; pre.be = 0; pre.bend = (Array.isArray(pre.bend) ? pre.bend : []).concat([Date.now()]);
  /* a block she tapped through says nothing about her pace */
  if (est > 0 && ms > 0 && ms / est >= 0.25) { const r = ms / est, n = (pre.pn != null ? pre.pn : pre.bms.length - 1) + 1; pre.pn = n; pre.pace = ((pre.pace || 1) * (n - 1) + r) / n; }
  /* parts she tapped through are asked again, once */
  pre.again = blk.filter(sid => pre.st[sid] && pre.st[sid].done && !pre.st[sid].redo && rushed(pre.st[sid]));
  pre.again.forEach(sid => strandReopen(pre, sid));
  /* the check is never shortened for a slow kid: the rest of it is planned at her pace, in more blocks if need be */
  pre.bi = (pre.bi || 0) + 1;
  const left = pre.order.filter(s => pre.st[s] && !pre.st[s].done);
  if (!left.length) { pre.blocks = pre.blocks.slice(0, pre.bi); return false; }
  pre.blocks = pre.blocks.slice(0, pre.bi).concat(planBlocks(pre, left));
  return true;
}
function pretestProgress(pre) { pretestFix(pre); let done = 0; pre.order.forEach(s => { if (pre.st[s].done) done++; });
  return { done, total: pre.order.length, block: Math.min((pre.bi || 0) + 1, pre.blocks.length), blocks: pre.blocks.length, estMin: Math.round(blockOf(pre).reduce((a, s) => a + strandEstimate(pre, s), 0) * Math.max(0.6, pre.pace || 1) / 60000) }; }
/* what the placement means: every concept below the start in each strand is mastered (reviews spread over the next
   days); a start concept whose medium problem was right begins at the medium level.
   doneOnly: after each block of an unfinished check, only the parts already finished count (a part still being searched,
   or one asked again because she went too fast, waits until it is done), so the report moves with every block.
   pre.nm keeps the total this check has marked mastered. */
function pretestApply(p, pre, now, doneOnly) {
  now = now || Date.now(); const out = { mastered: 0, starts: {} };
  if (pre.floor) STR.forEach(s => { const f = floorIdx(s, pre.floor);
    for (let i = 0; i < f; i++) { const id = s.core[i]; if (!isTrick(id) && !isMastered(p, id)) { master(p, id, now, DAY * (1 + (i % 7))); cs(p, id).pl = 1; out.mastered++; } } });
  pre.order.forEach(sid => { const st = pre.st[sid], s = STR.find(x => x.id === sid); if (!st || !s || (doneOnly && !st.done)) return;
    const upto = st.done ? st.start : st.lo + 1;
    for (let i = 0; i < upto; i++) { const id = s.core[i]; if (!isTrick(id) && !isMastered(p, id)) { master(p, id, now, DAY * (1 + (i % 7))); cs(p, id).pl = 1; out.mastered++; } }
    const u2 = past(s, upto), sid2 = s.core[u2]; out.starts[sid] = sid2 || null;
    if (sid2 && st.half === u2) { const c = cs(p, sid2); if (!c.m && c.lv < 1) c.lv = 1; } });
  pre.nm = (pre.nm | 0) + out.mastered; out.total = pre.nm; p.now = null; return out;
}
/* every question of a check, in order of its parts: [part, concept, level, right, skipped, ms (negative: the part's average,
   from before each question was timed), seed, typed, didn't count, block (0-based)];
   questions from a part she tapped through (asked again) come first in that part, marked as not counted */
function asmQuestions(pre) {
  const out = []; if (!pre || !pre.st) return out; const bl = Array.isArray(pre.blocks) ? pre.blocks : [];
  pre.order.forEach(sid => { const x = pre.st[sid]; if (!x) return; const I = bl.map((b, i) => Array.isArray(b) && b.includes(sid) ? i : -1).filter(i => i >= 0), b0 = I.length ? I[0] : 0, b1 = x.prev && I.length ? I[I.length - 1] : b0;
    const row = (e, nc) => out.push([sid, e[0], e[1], e[2] ? 1 : 0, e[3] ? 1 : 0, e[4] != null ? e[4] : -Math.round((x.ms || 0) / Math.max(1, (x.log || []).length)), typeof e[5] === 'number' ? e[5] : null, e[6] != null ? e[6] : null, nc, nc ? b0 : b1]);
    ((x.prev && x.prev.log) || []).forEach(e => row(e, 1)); (x.log || []).forEach(e => row(e, 0)); });
  return out;
}
/* one line per assessment for the history: kept in the save, updated after every block, with its questions (the
   last 12 assessments keep their questions, to keep the save small) */
function asmNote(p, pre, now) {
  if (!pre || !pre.st) return null; now = now || Date.now();
  let n = 0, ok = 0, sk = 0, done = 0, again = 0; pre.order.forEach(sid => { const x = pre.st[sid]; (x.log || []).forEach(e => { n++; if (e[2]) ok++; if (e[3]) sk++; }); if (x.done) done++; if (x.redo) again++; });
  const ge = gradeLevel(p, null).ge, st = schoolTime(now), grade = pre.grade || 3;
  const e = { t0: pre.started || pre.t || now, t: now, by: pre.by || 'placement', done: !!pre.done, parts: pre.order.length, partsDone: done, again, n, ok, sk, ms: (pre.bms || []).reduce((a, b) => a + b, 0) + (pre.bt || 0),
    ge: Math.round(ge * 100) / 100, pct: percentileFor(ge, grade, st.week).pct, m: masteredCount(p), grade, q: asmQuestions(pre),
    bl: (pre.blocks || []).map(b => (b || []).slice()), bi: pre.bi | 0, bms: (pre.bms || []).slice(), bend: (pre.bend || []).slice() };
  const L = (Array.isArray(p.asm) ? p.asm : []).filter(x => x && x.t0 !== e.t0); L.push(e); L.sort((a, b) => a.t0 - b.t0);
  L.forEach((x, i) => { if (i < L.length - 12) delete x.q; }); p.asm = L.slice(-50); return e;
}
/* the parent's reset: progress rebuilt from the latest assessment alone. What it placed is mastered and nothing else;
   parts she tapped through are opened again and come first next time she plays, and when the assessment is finished the
   analysis runs again. Practice after the assessment (memory checks, tricky spots, help lessons, blocks) is cleared and
   taken out of the daily log; treats, characters, world, settings and the history of assessments stay. Returns
   { p: the new save, mastered, again } or null when there is no assessment. The save service accepts it because it
   carries a newer reset time. */
function resetToAssessment(p, now) {
  now = now || Date.now(); if (!p || !p.pre || !p.pre.st) return null;
  const q = JSON.parse(JSON.stringify(p.pre)); pretestFix(q); const T = q.t || now;
  const again = q.order.filter(sid => q.st[sid].done && !q.st[sid].redo && rushed(q.st[sid])); again.forEach(sid => strandReopen(q, sid));
  const left = q.order.filter(sid => !q.st[sid].done);
  if (left.length) { const bi = q.done ? q.blocks.length : (q.bi || 0); q.done = false; q.bi = bi; q.blocks = q.blocks.slice(0, bi).concat(planBlocks(q, left)); }
  /* the daily log keeps the history, minus the practice done after the assessment */
  const d0 = dayKey(T), csv = Object.values(p.cs || {}).filter(s => s && typeof s === 'object');
  const post = { ac: csv.filter(s => s.at >= T).length, al: csv.filter(s => s.lx >= T).length }; post.ap = csv.filter(s => s.at >= T && !s.sh && !(s.lx >= T)).length;
  const blocks = (Array.isArray(p.bhist) ? p.bhist : []).concat(p.blk ? [p.blk] : []).filter(b => b && (b.t || b.t0) > T);
  const log = {}; for (const k in (p.log || {})) { const e = Object.assign({}, p.log[k]);
    if (k > d0) { ['n', 'ok', 'ms', 'ac', 'ap', 'al', 'hq', 'hok'].forEach(f => delete e[f]); }
    else if (k === d0) { blocks.filter(b => dayKey(b.t0) === k).forEach(b => { e.n = Math.max(0, (e.n | 0) - (b.n | 0)); e.ok = Math.max(0, (e.ok | 0) - (b.ok | 0)); e.ms = Math.max(0, (e.ms || 0) - (b.ms || 0)); });
      ['ac', 'ap', 'al'].forEach(f => { if (e[f] != null) e[f] = Math.max(0, e[f] - post[f]); }); }
    log[k] = e; }
  const np = { cur: p.cur | 0, cs: {}, mist: {}, owned: (p.owned || []).slice(), char: Object.assign({}, p.char), look: p.look || null, games: p.games | 0, pre: q, now: null, round: { done: true, t: now },
    set: p.set || null, log, apace: p.apace == null ? null : p.apace, help: [], blk: null, ppace: null, bhist: [], asm: (Array.isArray(p.asm) ? p.asm : []).slice(), reset: { t: now, from: q.started || T }, updated: now };
  /* what the reset has nothing to do with stays: the parent's settings (block minutes, tailoring paused), the tailoring
     profile, the times-table facts and the long-division progress. (Found 12/5/2026: the reset used to drop all four;
     the save service only put the first two back when two devices' saves happened to be merged.) */
  for (const k of ['pset', 'tune', 'tt', 'ld']) if (p[k] && typeof p[k] === 'object') np[k] = JSON.parse(JSON.stringify(p[k]));
  const res = pretestApply(np, q, T); asmNote(np, q, T);
  return { p: np, mastered: res.mastered, again };
}

/* ---------- every block, for the parent view ----------
   One list of every block done so far, newest first: each block of each assessment (its questions are the ones of the
   parts planned in that block; a part asked again because she went too fast counts in the block it was asked again in)
   and each practice block (from bhist, plus the one open or left unfinished in p.blk). Assessment blocks from before
   their end times were saved are dated from the daily log. */
function asmBlocks(p, a) {
  const pre = p.pre, live = !!(pre && pre.st && (pre.started || pre.t) === a.t0);
  const Q = live ? asmQuestions(pre) : Array.isArray(a.q) ? a.q : null;
  const bl = live ? pre.blocks : a.bl, bms = (live ? pre.bms : a.bms) || [], bend = (live ? pre.bend : a.bend) || [];
  const bi = live ? (pre.done ? (bl || []).length : pre.bi | 0) : a.bi != null ? a.bi : a.done ? (bl ? bl.length : 1) : 0, nb = bl && bl.length ? bl.length : 1;
  const out = [];
  for (let i = 0; i < nb; i++) {
    const q = Q ? Q.filter(x => (x[9] != null ? x[9] : 0) === i) : null, done = i < bi || (!!a.done && !live);
    if (!done && !(q && q.length)) continue;
    const c = (q || []).filter(x => !x[8]);
    out.push({ kind: 'asm', key: 'a' + a.t0 + '-' + i, t0: a.t0, by: a.by || 'placement', i, of: nb, done, t: bend[i] || null, ms: bms[i] != null ? bms[i] : (q || []).reduce((s, x) => s + Math.abs(x[5] || 0), 0),
      q, n: q ? c.length : (i === 0 ? a.n | 0 : 0), ok: q ? c.filter(x => x[3]).length : (i === 0 ? a.ok | 0 : 0), sk: q ? c.filter(x => x[4]).length : 0, parts: bl && bl[i] ? bl[i].slice() : [] });
  }
  /* dates for blocks from before their end times were saved: the days with assessment questions in the daily log,
     taken in order: a block goes on a day while that day's time still covers it */
  if (out.some(b => !b.t)) { const d0 = dayKey(a.t0), d1 = dayKey(a.t || a.t0), log = p.log || {};
    const days = Object.keys(log).filter(k => k >= d0 && k <= d1 && (log[k].pre | 0) > 0).sort().map(k => [k, log[k].ms || 0]); let di = 0;
    out.forEach(b => { if (b.t) return; while (days[di] && di < days.length - 1 && (b.ms || 0) > days[di][1] + 2000) di++;
      const k = days[di]; b.t = k ? new Date(k[0] + 'T12:00').getTime() : (a.t || a.t0); b.est = 1; if (k) k[1] -= b.ms || 0; }); }
  return out;
}
function blockList(p) {
  const out = [], A = (Array.isArray(p.asm) ? p.asm : []).filter(a => a && a.t0), pre = p.pre, t0 = pre && (pre.started || pre.t);
  if (pre && pre.st && pre.started && !A.some(a => a.t0 === t0)) A.push({ t0, t: pre.t, by: pre.by, done: !!pre.done });
  A.forEach(a => asmBlocks(p, a).forEach(b => out.push(b)));
  const H = (Array.isArray(p.bhist) ? p.bhist : []).filter(b => b && b.t0).slice();
  if (p.blk && p.blk.t0 && (p.blk.n | 0) > 0 && !H.some(b => b.t0 === p.blk.t0)) H.push(Object.assign({}, p.blk, { open: !p.blk.done && p.blk.day === dayKey(Date.now()), partial: !p.blk.done }));
  H.forEach(b => out.push({ kind: 'practice', key: 'p' + b.t0, t0: b.t0, t: b.t || b.t0, done: !b.partial && !b.open, open: !!b.open, n: b.n | 0, ok: b.ok | 0, ms: Math.round(blockMin(b) * 60000), goal: b.goal || null,
    q: Array.isArray(b.q) ? b.q : null, mastered: b.mastered || [], refreshed: b.refreshed || [], seen: Array.isArray(b.seen) ? b.seen.length : b.seen | 0, held: b.held | 0, lapsed: b.lapsed || [] }));
  return out.sort((x, y) => ((y.t || y.t0) - (x.t || x.t0)) || ((y.i | 0) - (x.i | 0)));
}
/* the totals behind the report: every block, assessment and practice */
function blockTotals(L) {
  const o = { count: L.length, asm: 0, asmQ: 0, asmOk: 0, prac: 0, pracN: 0, pracOk: 0, ms: 0 };
  L.forEach(b => { o.ms += b.ms || 0; if (b.kind === 'asm') { o.asm++; o.asmQ += b.n; o.asmOk += b.ok; } else { o.prac++; o.pracN += b.n; o.pracOk += b.ok; } });
  return o;
}

/* ---------- the parent report ----------
   Grade level: the start of 2nd grade, plus the share of each grade's Common Core concepts mastered. Mastering every
   2nd-grade concept and half of the 3rd-grade ones gives 3.5 (3rd grade, halfway through the year). Extras don't count.
   A domain with no concepts in some grade (trig before 8th grade) uses the smaller share of the grades on either side.
   Percentile: the grade level is turned into the national average MAP Growth score for that point in school, and
   that score is placed in the national spread for the kid's own grade at today's week of school. It is an estimate
   from the game, not a test score. */
const DOMAINS = [
  { id: 'num', name: 'Number Sense', strands: ['count', 'fact', 'pow'], about: 'Place value, comparing and rounding, factors and primes, powers and roots' },
  { id: 'ops', name: 'Operations & Word Problems', strands: ['add', 'mul', 'story'], about: 'Adding, subtracting, multiplying and dividing, mental math, written methods, word problems' },
  { id: 'frac', name: 'Fractions, Decimals & Percents', strands: ['frac'], about: 'Fractions, decimals, percents, ratios and rates' },
  { id: 'alg', name: 'Patterns & Algebra', strands: ['pat', 'alg', 'calc'], about: 'Patterns and sequences, expressions, equations, functions' },
  { id: 'geo', name: 'Measurement, Time, Money & Geometry', strands: ['meas', 'time', 'money', 'trig'], about: 'Measuring, clocks and elapsed time, money, shapes, area and volume, triangles and trig' },
  { id: 'data', name: 'Data & Probability', strands: ['data'], about: 'Graphs, averages and spread, chance' }];
function gradeLevel(p, strands, asOf) {
  const tot = {}, got = {};
  for (const c of LIST) { if (isExtra(c.id) || (strands && !strands.includes(c.s))) continue; tot[c.g] = (tot[c.g] || 0) + 1; const s = p.cs[c.id]; if (live(s) && (!asOf || s.m <= asOf)) got[c.g] = (got[c.g] || 0) + 1; }
  const gs = Object.keys(tot).map(Number).sort((a, b) => a - b); if (!gs.length) return null;
  const f = {}; gs.forEach(g => { f[g] = (got[g] || 0) / tot[g]; });
  let ge = 2;
  for (let g = 2; g <= 12; g++) { if (tot[g]) { ge += f[g]; continue; } const lo = gs.filter(x => x < g).pop(), hi = gs.find(x => x > g); ge += Math.min(lo == null ? 1 : f[lo], hi == null ? 0 : f[hi]); }
  return { ge, f, tot, got, first: gs[0], last: gs[gs.length - 1] };
}
/* NWEA MAP Growth 2025 norms, student achievement, mathematics (Technical Manual, Table A.1): mean and SD of the RIT
   score in fall, winter and spring (instructional weeks 4, 20 and 32), kindergarten to 12th grade */
const NORMS = [[141.17, 12.29, 150.65, 12.57, 157.77, 13.04], [159.29, 13.40, 168.26, 13.83, 174.99, 14.32], [172.87, 15.44, 181.20, 15.70, 187.46, 16.07],
  [184.05, 15.54, 192.65, 16.34, 199.10, 17.03], [197.03, 15.91, 204.48, 17.02, 210.07, 18.04], [206.23, 16.23, 211.82, 17.42, 216.01, 18.44],
  [210.23, 15.99, 216.00, 17.35, 220.33, 18.47], [217.21, 17.22, 221.00, 18.36, 223.85, 19.29], [222.05, 18.33, 225.95, 19.31, 228.87, 20.16],
  [224.90, 17.67, 227.14, 19.17, 228.82, 21.08], [226.80, 18.58, 229.40, 20.19, 231.36, 22.23], [229.19, 20.48, 231.36, 21.85, 233.00, 23.16],
  [228.14, 20.95, 229.85, 21.81, 231.13, 23.28]];
const NPTS = []; NORMS.forEach((r, g) => [4, 20, 32].forEach((w, i) => NPTS.push([g + w / 36, r[2 * i], r[2 * i + 1]])));
/* the norm at a point in school: t = grade + week/36 (kindergarten is 0); straight lines between the norm weeks */
function normAt(t) {
  if (t <= NPTS[0][0]) return { m: NPTS[0][1], sd: NPTS[0][2] };
  for (let i = 1; i < NPTS.length; i++) { const a = NPTS[i - 1], b = NPTS[i]; if (t <= b[0]) { const k = (t - a[0]) / (b[0] - a[0]); return { m: a[1] + k * (b[1] - a[1]), sd: a[2] + k * (b[2] - a[2]) }; } }
  const z = NPTS[NPTS.length - 1]; return { m: z[1], sd: z[2] };
}
function phi(z) { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return z >= 0 ? (1 + y) / 2 : (1 - y) / 2; }
function percentileFor(ge, grade, week) {
  const now = normAt(grade + week / 36), est = normAt(ge), z = (est.m - now.m) / now.sd;
  return { pct: Math.max(1, Math.min(99, Math.round(phi(z) * 100))), rit: est.m, mean: now.m, sd: now.sd, z };
}
/* where a date falls in the school year: it starts August 12, with Thanksgiving week, two weeks at the winter holidays
   and spring break off; 36 weeks of school. Summer counts as the end of the year just finished. */
function schoolTime(date) {
  const d = new Date(date); let y = d.getFullYear(); if (d < new Date(y, 7, 12)) y--;
  const s = new Date(y, 7, 12), breaks = [[new Date(y, 10, 23), new Date(y, 10, 30)], [new Date(y, 11, 20), new Date(y + 1, 0, 4)], [new Date(y + 1, 2, 14), new Date(y + 1, 2, 23)]];
  let days = (d - s) / DAY; for (const [a, b] of breaks) days -= Math.max(0, Math.min(d, b) - a) / DAY;
  return { year: y, week: Math.max(0, Math.min(36, days / 7)) };
}
const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function report(p, grade, now) {
  now = now || Date.now(); const st = schoolTime(now), expect = grade + st.week / 36;
  /* an assessment counts once it is finished, or once half its parts are (the rest re-runs the analysis when done) */
  const pre = p.pre, placed = !!(pre && (pre.done || pre.order.filter(s => pre.st[s] && pre.st[s].done).length * 2 >= pre.order.length)), partial = !!(pre && placed && !pre.done), capG = pre && pre.cap ? pre.cap : (pre && pre.grade ? pre.grade : grade) + 1;
  const core = LIST.filter(c => !isExtra(c.id));
  const how = id => { const s = p.cs[id]; if (!live(s)) return null; if (s.pl || (pre && pre.t && !(s.r + s.w) && Math.abs(s.m - pre.t) < 6e4)) return 'placement'; return s.to ? 'test' : 'practice'; };
  const ceilFor = strands => placed && core.filter(c => (!strands || strands.includes(c.s)) && c.g <= capG).every(c => isMastered(p, c.id));
  const tally = ids => { let r = 0, w = 0, m = 0; ids.forEach(id => { const s = p.cs[id]; if (s) { r += s.r | 0; w += s.w | 0; if (live(s)) m++; } }); return { r, w, m }; };
  const ov = gradeLevel(p, null), all = tally(LIST.map(c => c.id));
  const overall = { ge: ov.ge, diff: ov.ge - expect, ceil: ceilFor(null), r: all.r, w: all.w, mastered: all.m, total: LIST.length,
    atGrade: core.filter(c => c.g <= grade && isMastered(p, c.id)).length, atGradeTotal: core.filter(c => c.g <= grade).length };
  const domains = DOMAINS.map(d => { const gl = gradeLevel(p, d.strands), ids = LIST.filter(c => d.strands.includes(c.s)).map(c => c.id), t = tally(ids), up = core.filter(c => d.strands.includes(c.s) && c.g <= grade);
    return Object.assign({}, d, { ge: gl.ge, diff: gl.ge - expect, first: gl.first, last: gl.last, ceil: ceilFor(d.strands), r: t.r, w: t.w, mastered: t.m, total: ids.length, atGrade: up.filter(c => isMastered(p, c.id)).length, atGradeTotal: up.length }); });
  const pct = percentileFor(ov.ge, grade, st.week), ceilPct = placed ? percentileFor(capG + 1, grade, st.week).pct : null;
  /* activity, from the daily log */
  const log = p.log || {}, today = new Date(now), dayAt = i => dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i, 12));
  const days = []; for (let i = 13; i >= 0; i--) { const k = dayAt(i), e = log[k] || {}; days.push({ k, n: e.n | 0, ok: e.ok | 0, ms: e.ms | 0 }); }
  const sum = n => { const o = { n: 0, ok: 0, ms: 0, days: 0 }; for (let i = 0; i < n; i++) { const e = log[dayAt(i)]; if (e && e.n) { o.n += e.n | 0; o.ok += e.ok | 0; o.ms += e.ms | 0; o.days++; } } return o; };
  const ever = { n: 0, ok: 0, ms: 0, days: 0 }; for (const k in log) { const e = log[k]; if (e && e.n) { ever.n += e.n | 0; ever.ok += e.ok | 0; ever.ms += e.ms | 0; ever.days++; } }
  let streak = 0; for (let i = (log[dayAt(0)] && log[dayAt(0)].n) ? 0 : 1; i < 400; i++) { const e = log[dayAt(i)]; if (e && e.n) streak++; else break; }
  /* concepts */
  const mastered = Object.keys(p.cs).filter(id => S[id] && live(p.cs[id])).map(id => ({ id, at: p.cs[id].rm || p.cs[id].m, how: how(id) }));
  const learned = mastered.filter(x => x.how !== 'placement').sort((a, b) => b.at - a.at);
  const working = Object.keys(p.cs).filter(id => S[id] && !live(p.cs[id]) && (p.cs[id].r + p.cs[id].w > 0 || p.cs[id].lv > 0)).map(id => ({ id, lv: p.cs[id].lv, r: p.cs[id].r, w: p.cs[id].w, t: p.cs[id].t })).sort((a, b) => b.t - a.t);
  const hard = Object.keys(p.cs).filter(id => S[id] && (p.cs[id].r + p.cs[id].w) >= 4 && p.cs[id].w >= 2).map(id => ({ id, r: p.cs[id].r, w: p.cs[id].w, acc: p.cs[id].r / (p.cs[id].r + p.cs[id].w) })).filter(x => x.acc < 0.75).sort((a, b) => a.acc - b.acc);
  const spots = Object.entries(p.mist || {}).filter(([id, m]) => S[id] && m && m.ok < 3).map(([id, m]) => ({ id, n: m.n | 0, ok: m.ok | 0, why: m.why || '' })).sort((a, b) => b.n - a.n);
  /* grade level over time, from the dates concepts were mastered */
  const starts = mastered.map(x => x.at).concat(Object.keys(log).map(k => new Date(k + 'T12:00').getTime()).filter(isFinite));
  const trend = [];
  if (starts.length) { const t0 = new Date(Math.min(...starts)), first = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate()), nDays = Math.round((today - first) / DAY) + 1, step = Math.max(1, Math.ceil(nDays / 90));
    for (let i = 0; i < nDays; i += step) { const end = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i, 23, 59, 59).getTime(); trend.push({ t: Math.min(end, now), ge: gradeLevel(p, null, Math.min(end, now)).ge }); }
    if (!trend.length || trend[trend.length - 1].t < now - 60000) trend.push({ t: now, ge: ov.ge }); }
  /* the placement check */
  const placement = pre ? { done: placed, t: pre.t, grade: pre.grade, cap: capG, by: pre.by || null, bms: pre.bms || [], nBlocks: pre.blocks ? pre.blocks.length : 1, bi: pre.bi || 0, short: !!pre.short, adapted: pre.adapted || 0, pace: pre.pace || 1, parts: pre.order.map(sid => { const x = pre.st[sid], s = STR.find(q => q.id === sid); const lg = x.log || [];
    return { id: sid, name: s ? s.name : sid, done: !!x.done, redo: x.redo | 0, prev: x.prev || null, start: x.done && s ? s.core[past(s, x.start)] || null : null, asked: lg.length, right: lg.filter(e => e[2]).length, skipped: lg.filter(e => e[3]).length }; }) } : null;
  /* memory checks */
  const csv = Object.keys(p.cs).filter(id => S[id]).map(id => [id, p.cs[id]]);
  const pas = csv.filter(([, s]) => s.pa);
  const early = { left: assumedList(p).length, checked: pas.filter(([, s]) => s.pa === 1).length, vouched: pas.filter(([, s]) => s.pa === 2).length, slipped: pas.filter(([, s]) => (s.al | 0) > 0).length };
  const retention = { early, due: due(p, now).length, checked: csv.filter(([, s]) => s.at).length, pass: csv.reduce((a, [, s]) => a + (s.ap | 0), 0), shaky: csv.reduce((a, [, s]) => a + (s.as | 0), 0), lapses: csv.reduce((a, [, s]) => a + (s.al | 0), 0),
    lapsed: csv.filter(([id]) => isLapsed(p, id)).map(([id, s]) => ({ id, at: s.lx, lv: s.lv })).sort((a, b) => b.at - a.at),
    recent: csv.filter(([, s]) => s.at).map(([id, s]) => ({ id, at: s.at, res: s.lx && s.lx === s.at ? 'lapse' : s.sh ? 'shaky' : 'pass' })).sort((a, b) => b.at - a.at).slice(0, 12) };
  let fastChecks = 0; for (const k in log) fastChecks += (log[k] && log[k].ar) | 0; /* memory checks tapped through, which did not count */
  /* the report rests on every block: assessment questions and practice problems both count toward how firm it is */
  const BL = blockList(p), blocks = blockTotals(BL); let everPre = 0; for (const k in log) everPre += (log[k] && log[k].pre) | 0;
  const answered = Math.max(all.r + all.w, ever.n, blocks.pracN) + Math.max(everPre, blocks.asmQ);
  const confidence = !placed ? 'none' : answered < 150 ? 'low' : answered < 600 ? 'medium' : 'high';
  return { now, grade, week: st.week, expect, placed, partial, fastChecks, blocks, capG, overall, domains, pct, ceilPct, confidence, answered,
    days, week7: sum(7), month: sum(30), ever, streak, learned, mastered: mastered.length, byPlacement: mastered.length - learned.length,
    learnedWeek: learned.filter(x => x.at >= now - 7 * DAY).length, working, hard, spots, due: due(p, now).length, current: current(p), trend, placement, retention, help: (p.help || []).filter(h => h && S[h.id]).slice(-12).reverse() };
}

/* the history charts: activity from the daily log, and grade level, percentile and concepts mastered at the end of
   each day, week or month. range: '7d', '30d', '3m', '1y' or 'all'. Days up to a month are shown day by day, up to
   about 6 months week by week (weeks start on Sunday), longer month by month. */
function history(p, grade, range, now) {
  now = now || Date.now(); const log = p.log || {}, td = new Date(now), day0 = new Date(td.getFullYear(), td.getMonth(), td.getDate());
  const csl = Object.values(p.cs || {}).filter(s => live(s) && s.m > 0), firstM = csl.length ? Math.min(...csl.map(s => s.m)) : null;
  let n = { '7d': 7, '30d': 30, '3m': 91, '1y': 365 }[range];
  if (!n) { const ks = Object.keys(log).map(k => new Date(k + 'T12:00').getTime()).filter(isFinite).concat(firstM ? [firstM] : [], (Array.isArray(p.asm) ? p.asm : []).map(a => a && a.t0).filter(x => x > 0));
    const t0 = ks.length ? new Date(Math.min(...ks)) : day0; n = Math.max(7, Math.round((day0 - new Date(t0.getFullYear(), t0.getMonth(), t0.getDate())) / DAY) + 1); }
  const unit = n <= 31 ? 'day' : n <= 200 ? 'week' : 'month', start = new Date(day0.getFullYear(), day0.getMonth(), day0.getDate() - (n - 1)), B = [];
  if (unit === 'day') for (let i = 0; i < n; i++) B.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  else if (unit === 'week') for (let d = new Date(start.getFullYear(), start.getMonth(), start.getDate() - start.getDay()); d <= day0; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)) B.push(d);
  else for (let d = new Date(start.getFullYear(), start.getMonth(), 1); d <= day0; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) B.push(d);
  const end = new Date(day0.getFullYear(), day0.getMonth(), day0.getDate() + 1), yr = schoolTime(now).year;
  const buckets = B.map((a, i) => { const b = B[i + 1] || end, o = { a: a.getTime(), b: b.getTime(), n: 0, ok: 0, pre: 0, pok: 0, ms: 0, days: 0 };
    for (let d = new Date(Math.max(a, start)); d < b; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) { const e = log[dayKey(d)]; if (!e) continue;
      o.n += e.n | 0; o.ok += e.ok | 0; o.pre += e.pre | 0; o.pok += e.pok | 0; o.ms += e.ms || 0; if ((e.n | 0) + (e.pre | 0)) o.days++; }
    const t = Math.min(o.b - 1, now), sw = schoolTime(t), g = Math.max(2, grade - (yr - sw.year)); o.t = t; o.exp = g + sw.week / 36;
    if (firstM && t >= firstM) { o.ge = gradeLevel(p, null, t).ge; o.pct = percentileFor(o.ge, g, sw.week).pct; o.m = csl.filter(s => s.m <= t).length; } else o.ge = o.pct = o.m = null;
    return o; });
  const tot = { n: 0, ok: 0, pre: 0, pok: 0, ms: 0, days: 0 }; buckets.forEach(o => { for (const f in tot) tot[f] += o[f]; });
  return { range, unit, n, start: start.getTime(), buckets, tot, asm: (Array.isArray(p.asm) ? p.asm : []).filter(x => x && x.t >= start.getTime()) };
}

const API = { init, tuneClean, tuneOf, upOf, waitFor, openLevel, reviewWeak, focusLive, warmPick, warmRows, FOCUS_MAX, WARM_MAX, bminOf, blockMs, goalMax, GOAL_MIN,asmQuestions, blockList, blockTotals, assumedList, earlyPick, EARLY_CAP, applyFloor, pretestFloor, rushed, strandReopen, resetToAssessment, asmNote, history, floorIdx, RUSH_MS, isExtra, strandOf, prereqs, cs, live, isMastered, isLapsed, struggling, auditPick, auditResult, blockNext, blockGoal, blockPace, blockLeft, blockRate, blockMin, calPace, GAP_MS, pracSec, SESSION_MS, AUDIT_CAP, isOpen, started, levelsDone, whyLocked, current, record, master, due, reviewResult,
  masteredCount, diagnose, generic, spotFor, fixSet, deeper, pretestStart, pretestNext, pretestRecord, pretestSkip, pretestProgress, pretestApply, pretestAdvance, pretestFix, planBlocks, BLOCK_MS,
  capLen, DAY, HINT_RUN, STR, ORDER, DOMAINS, NORMS, gradeLevel, normAt, phi, percentileFor, schoolTime, dayKey, report };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.COACH = API;
})(typeof window !== 'undefined' ? window : this);
