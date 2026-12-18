/* Tailoring: the analysis and the write behind the math-worlds-tune skill.
     node tools/tune.js analyse [--kid riley] [--saves saves.json] [--out <folder>] [--force]
     node tools/tune.js apply --kid riley --proposal <file> [--saves saves.json] [--write]
   analyse reads each kid's save and block archive from the save service (or a saved copy of GET /saves with --saves),
   and for every kid with a block finished since the profile was last written (tune.bk) writes
   <out>/analysis-<kid>.json (how she is doing in each strand, the mistakes rebuilt from their seeds and what they
   point to, warm-up results, the profile now) and <out>/proposal-<kid>.json (a rule-based profile to start from).
   A kid with no new block, or with tailoring paused by a parent, is skipped; when every kid is skipped it prints
   NO NEW BLOCK. --force analyses anyway. Default out folder: ./out-tune.
   apply holds a proposal to the engine's limits (COACH.tuneClean), keeps the profile it replaces as prev (the parent
   view's Undo), and prints the change in plain words. Only with --write is it posted to the save service, as a normal
   save ({state, rev, base}); if another device saved first the service merges it, and the newer profile wins. A failed
   post is reported, not retried: the next run tries again because tune.bk has not moved. */
process.env.TZ = 'America/Chicago';
const fs = require('fs'), path = require('path'), https = require('https');
const args = process.argv.slice(2), cmd = args[0], opt = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; }, flag = k => args.includes(k);
const BASE = 'https://math-worlds-saves.yshi41.workers.dev';
const C = require('../src/core.js');
const dir = path.join(__dirname, '..', 'src', 'concepts');
for (const f of fs.readdirSync(dir).filter(f => /\.js$/.test(f)).sort()) require(path.join(dir, f));
const E = require('../src/engine.js'); E.init();
const S = C.S, DAY = E.DAY;
/* the children (Yan is the test account), with their grade in the 2026-27 school year */
const KIDS = [{ id: 'riley', name: 'Riley', grade: 3, gy: 2026 }, { id: 'charlie', name: 'Charlie', grade: 4, gy: 2026 }, { id: 'patrick', name: 'Patrick', grade: 3, gy: 2026 }];
const IDLE = 45 * 60000; /* a block left untouched this long counts as finished, as in the parent report */
/* the rules: evidence needed, and what counts as strong or hard */
const R = { minN: 12, newN: 6, strong: 0.9, weak: 0.65, dnWeak: 3, dnRate: 0.8, lapseWeak: 0.3, lapseStrong: 0.1, minChecks: 3, trapMin: 3, window: 10, staleBlocks: 10, spotsMany: 3 };

function req(method, url, body) {
  return new Promise((res, rej) => { const u = new URL(url), data = body ? JSON.stringify(body) : null;
    const r = https.request({ method, hostname: u.hostname, path: u.pathname + u.search, headers: Object.assign({ 'Cache-Control': 'no-store' }, data ? { 'Content-Type': 'text/plain', 'Content-Length': Buffer.byteLength(data) } : {}) }, x => {
      let s = ''; x.on('data', d => s += d); x.on('end', () => { if (x.statusCode !== 200) return rej(new Error(method + ' ' + u.pathname + ': HTTP ' + x.statusCode + ' ' + s.slice(0, 200))); try { res(JSON.parse(s)); } catch (e) { rej(new Error('bad JSON from ' + u.pathname)); } }); });
    r.on('error', rej); if (data) r.write(data); r.end(); });
}
const title = id => S[id] ? S[id].title : id;
const strandName = sid => { const s = E.STR.find(x => x.id === sid); return s ? s.name : sid; };
const pct = (a, n) => n ? Math.round(100 * a / n) : null;
const gradeOf = (k, t) => Math.max(2, Math.min(12, k.grade + E.schoolTime(t || Date.now()).year - k.gy));
const bkTime = bk => { const m = /@(\d+)$/.exec(bk || ''); return m ? +m[1] : 0; };
const andList = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const knobs = t => JSON.stringify(t ? { s: t.strand, f: t.focus.map(f => [f.id, f.n]), r: t.review } : null);

/* every practice block: the save's own, with problems the save let go of put back from the archive */
function practiceBlocks(p, arch, now) {
  const M = {}; (arch || []).forEach(b => { if (b && b.kind === 'practice' && b.key && Array.isArray(b.q)) M[b.key] = b; });
  const L = E.blockList(p).filter(b => b.kind === 'practice').map(b => { const a = M[b.key]; if (a && (!b.q || a.q.length > b.q.length)) b = Object.assign({}, b, { q: a.q }); delete M[b.key]; return b; });
  Object.values(M).forEach(b => L.push(Object.assign({ archived: 1 }, b)));
  return L.map(b => Object.assign({}, b, { fin: b.done || (now - (b.t || b.t0) >= IDLE) })).sort((a, b) => (a.t || a.t0) - (b.t || b.t0));
}
/* a missed problem rebuilt from its seed, and what the typed answer points to (the engine's own diagnosis) */
function rebuild(row) {
  const [id, d, seed, step, kind, , , , typed0] = row; if (!S[id] || seed == null || typed0 == null || typed0 === 'no clue') return null;
  let q; try { q = C.gen(id, d | 0, C.makeR(seed)); if (step != null) q = q.steps[step]; } catch (e) { return null; } if (!q) return null;
  let typed = String(typed0), part = q;
  if (/^part 1: /.test(typed) && q.first) { part = q.first; typed = typed.slice(8); } else if (/, then /.test(typed)) typed = typed.split(', then ').pop();
  let v = null; try { v = C.parse(part, typed); } catch (e) { v = null; } if (v == null) return null;
  const dg = E.diagnose(part, v);
  return { id, kind, d: d | 0, step, text: plain(C.bare(part.text || '')).slice(0, 220), ans: plain(C.ansText(part)), typed, points: dg.id, why: dg.why || null };
}
/* page markup as plain text: a drawn fraction becomes 3/4, other tags go */
function plain(s) {
  return String(s == null ? '' : s).replace(/<span class="fr-n">([^<]*)<\/span>\s*<span class="fr-d">([^<]*)<\/span>/g, '$1/$2').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}

function analyse(k, p, arch, now) {
  const grade = gradeOf(k, now), PB = practiceBlocks(p, arch, now), fin = PB.filter(b => b.fin && (b.n || (b.q && b.q.length)));
  const asmDone = E.blockList(p).filter(b => b.kind === 'asm' && b.done);
  const lastAll = fin.concat(asmDone).sort((a, b) => (a.t || a.t0) - (b.t || b.t0)).pop() || null;
  const tune = E.tuneClean(p.tune, p), since = bkTime(tune && tune.bk), T0 = tune ? tune.t : 0;
  const fresh = fin.filter(b => (b.t || b.t0) > since).concat(asmDone.filter(b => (b.t || 0) > since));
  const recent = fin.slice(-R.window), rows = recent.flatMap(b => (b.q || []).map(q => ({ q, t: b.t || b.t0 }))).filter(x => x.q && S[x.q[0]]);
  const solo = x => x.q[4] !== 's' && x.q[4] !== 'a';
  /* per strand */
  const strands = E.STR.map(st => {
    const R0 = rows.filter(x => S[x.q[0]].s === st.id), main = R0.filter(solo), steps = R0.filter(x => x.q[4] === 's'), aud = R0.filter(x => x.q[4] === 'a');
    const last3 = new Set(recent.slice(-3).map(b => b.t || b.t0)), m3 = main.filter(x => last3.has(x.t)), before = main.filter(x => !last3.has(x.t));
    const ids = Object.keys(p.cs || {}).filter(id => S[id] && S[id].s === st.id), cs = ids.map(id => [id, p.cs[id]]);
    const touched = cs.filter(([, s]) => (s.r | 0) + (s.w | 0) > 0).sort((a, b) => (b[1].t || 0) - (a[1].t || 0)).slice(0, 10);
    const ap = cs.reduce((a, [, s]) => a + (s.ap | 0), 0), as = cs.reduce((a, [, s]) => a + (s.as | 0), 0), al = cs.reduce((a, [, s]) => a + (s.al | 0), 0);
    const ms = main.reduce((a, x) => a + Math.min(+x.q[7] || 0, E.GAP_MS), 0), exp = main.reduce((a, x) => a + E.pracSec(x.q[0]) * 1000 / 1.3, 0);
    const help = (p.help || []).filter(h => h && S[h.id] && S[h.id].s === st.id && h.lesson === 'no' && h.t >= now - 30 * DAY).map(h => h.id).filter((id, i, L) => L.indexOf(id) === i);
    return { id: st.id, name: st.name, n: main.length, ok1: main.filter(x => x.q[5]).length, rate: pct(main.filter(x => x.q[5]).length, main.length),
      last3: { n: m3.length, rate: pct(m3.filter(x => x.q[5]).length, m3.length) }, before: { n: before.length, rate: pct(before.filter(x => x.q[5]).length, before.length) },
      newN: main.filter(x => x.t > T0).length, steps: { n: steps.length, rate: pct(steps.filter(x => x.q[5]).length, steps.length) }, checks: { n: aud.length, rate: pct(aud.filter(x => x.q[5]).length, aud.length) },
      dn: touched.reduce((a, [, s]) => a + (s.dn | 0), 0), retention: { pass: ap, shaky: as, slipped: al, lapse: ap + as + al ? Math.round(100 * al / (ap + as + al)) / 100 : null },
      learned: cs.filter(([, s]) => E.live(s) && !s.pl && (s.r | 0) + (s.w | 0) > 0).length, pace: exp ? Math.round(100 * ms / exp) / 100 : null, helpNo: help, now: tune && tune.strand[st.id] || null };
  }).filter(s => s.n || s.checks.n || s.now || s.retention.pass + s.retention.shaky + s.retention.slipped);
  /* mistakes, rebuilt and diagnosed */
  const miss = rows.filter(x => !x.q[5] && x.q[4] !== 'a').map(x => rebuild(x.q)).filter(Boolean).concat(rows.filter(x => !x.q[5] && x.q[4] === 'a').map(x => rebuild(x.q)).filter(Boolean));
  const groups = {}; miss.forEach(m => { const g = groups[m.points] || (groups[m.points] = { id: m.points, title: title(m.points), strand: S[m.points] ? S[m.points].s : null, n: 0, own: 0, from: {}, whys: {}, ex: [] });
    g.n++; if (m.points === m.id) g.own++; g.from[m.id] = (g.from[m.id] || 0) + 1; if (m.why) g.whys[m.why] = (g.whys[m.why] || 0) + 1; if (g.ex.length < 3) g.ex.push({ concept: m.id, text: m.text, answer: m.ans, typed: m.typed, kind: m.kind }); });
  const traps = Object.values(groups).sort((a, b) => b.n - a.n);
  const cur = E.current(p), live = E.focusLive(p).map(f => f.id);
  const focusNow = (tune ? tune.focus : []).map(f => ({ id: f.id, title: title(f.id), n: f.n, since: f.t, done: !live.includes(f.id), warmups: E.warmRows(p, f.id, f.t).map(x => x ? 1 : 0),
    blocksSince: fin.filter(b => (b.t || b.t0) > f.t).length }));
  const spots = Object.entries(p.mist || {}).filter(([id, m]) => S[id] && m && m.ok < 3).map(([id, m]) => ({ id, title: title(id), n: m.n | 0, ok: m.ok | 0, why: m.why || '' })).sort((a, b) => b.n - a.n);
  const out = { kid: k.id, name: k.name, grade, now, paused: !!(p.pset && p.pset.off), bmin: E.bminOf(p),
    current: cur ? { id: cur, title: title(cur), grade: S[cur].g, strand: S[cur].s, struggling: E.struggling(p, cur), level: (p.cs[cur] || {}).lv | 0 } : null,
    blocks: { finished: fin.length, analysed: recent.length, newSince: fresh.map(b => ({ kind: b.kind, key: b.key, t: b.t || b.t0, n: b.n | 0, ok: b.ok | 0 })), last: lastAll ? lastAll.key + '@' + (lastAll.t || lastAll.t0) : null },
    strands, traps, misses: miss.length, spots, focus: focusNow, help: (p.help || []).filter(h => h && S[h.id] && h.t >= now - 30 * DAY).map(h => ({ id: h.id, title: title(h.id), t: h.t, video: h.video || null, lesson: h.lesson || null })),
    tune: tune || null, undone: null };
  /* a parent undid a change: when (the undo itself, or the time carried with the undone profile) and how many blocks since */
  if (tune && tune.undo) { const at = tune.by === 'parent' ? tune.t : tune.undo.t; out.undone = { at, profile: tune.undo, blocksSince: fin.filter(b => (b.t || b.t0) > at).length }; }
  out.proposal = propose(out, p);
  return out;
}

/* the rule-based proposal: one step at a time from where the profile is, and only with new evidence */
const UP = [2, 3, 4, 5], IVS = [0.6, 1, 1.5];
const stepTo = (L, from, to) => { const i = L.indexOf(from), j = L.indexOf(to); if (i < 0 || j < 0 || i === j) return to; return L[i + Math.sign(j - i)]; };
function propose(a, p) {
  const T = a.tune || { strand: {}, focus: [] }, strand = {}, notes = [], strong = [], hard = [];
  for (const s of a.strands) {
    const now = s.now || {}, upNow = now.up || 3, ivNow = now.iv || 1, checks = s.retention.pass + s.retention.shaky + s.retention.slipped, lapse = checks >= R.minChecks ? s.retention.lapse : null;
    if (s.n < R.minN || s.newN < R.newN) { if (s.now) strand[s.id] = Object.assign({}, s.now); if (s.n >= R.minN && s.now) notes.push(`${s.name}: kept (only ${s.newN} new problems since the last change)`); continue; }
    const isStrong = s.rate >= R.strong * 100 && s.dn === 0 && (lapse == null || lapse < R.lapseStrong) && !s.helpNo.length;
    /* hard while learning: support, not a higher bar (a longer streak at 65% right only keeps her stuck and dropping
       levels): memory checks come sooner once it is mastered, and the foundations get warm-ups (focus, below).
       A longer streak is only for mastery that does not hold: memory checks in the strand keep slipping. */
    const slipping = lapse != null && lapse >= R.lapseWeak;
    const isWeak = s.rate < R.weak * 100 || (s.dn >= R.dnWeak && s.rate < R.dnRate * 100) || slipping || s.helpNo.length > 0;
    let up = 3, iv = 1, start = 0; const why = [];
    if (isWeak) { iv = 0.6; if (slipping) up = upNow >= 4 ? 5 : 4; hard.push(s.name);
      why.push(`${s.ok1} of ${s.n} right first try (${s.rate}%)`); if (s.dn >= R.dnWeak) why.push(`${s.dn} drops back a level`); if (slipping) why.push(`${s.retention.slipped} of ${checks} memory checks slipped`); if (s.helpNo.length) why.push(`still unsure after a help lesson on ${s.helpNo.map(title).join(', ')}`); }
    else if (isStrong) { up = 2; if (s.learned >= 2) start = 1; if (lapse != null && checks >= R.minChecks) iv = 1.5; strong.push(s.name);
      why.push(`${s.ok1} of ${s.n} right first try (${s.rate}%), no drops back a level`); if (lapse != null) why.push(`${s.retention.pass} of ${checks} memory checks held`); }
    up = stepTo(UP, upNow, up); iv = stepTo(IVS, ivNow, iv);
    const y = {}; if (up !== 3) y.up = up; if (start) y.start = 1; if (iv !== 1) y.iv = iv;
    if (Object.keys(y).length) { y.why = `${a.name}: ${why.join('; ')}.`; strand[s.id] = y; }
  }
  /* focus: concepts that her mistakes keep pointing to, and the foundations of a concept she is stuck on */
  const cur = a.current && a.current.id, focus = [];
  for (const f of a.focus) if (!f.done && f.blocksSince < R.staleBlocks && E.isOpen(p, f.id)) focus.push({ id: f.id, n: f.n, t: f.since, why: (T.focus.find(x => x.id === f.id) || {}).why });
  for (const g of a.traps) { if (focus.length >= E.FOCUS_MAX) break; if (!S[g.id] || g.id === cur || g.n - g.own < R.trapMin || focus.some(f => f.id === g.id) || !E.isOpen(p, g.id)) continue;
    const others = Object.keys(g.from).filter(id => id !== g.id); if (!others.length) continue;
    const wt = Object.entries(g.whys).sort((x, y) => y[1] - x[1])[0];
    focus.push({ id: g.id, n: g.n - g.own >= 6 ? 3 : 2, why: `${g.n - g.own} first-try misses on ${andList(others.map(title).slice(0, 2))} pointed here${wt ? ` ("${wt[0]}")` : ''}.` }); }
  if (cur && a.current.struggling && focus.length < E.FOCUS_MAX) { const base = E.prereqs(cur).find(id => E.isMastered(p, id) && !focus.some(f => f.id === id));
    if (base) focus.push({ id: base, n: 2, why: `${a.name} is finding "${title(cur)}" hard, and it is built on this idea.` }); }
  const review = a.spots.length >= R.spotsMany ? { weak: 0.5 } : {};
  /* a parent undid the last change: nothing it held comes back until 2 more blocks are done */
  if (a.undone && a.undone.blocksSince < 2) { const U = a.undone.profile;
    for (const sid in strand) { const u = U.strand && U.strand[sid]; if (u && JSON.stringify(Object.assign({}, u, { why: 0 })) === JSON.stringify(Object.assign({}, strand[sid], { why: 0 }))) { if (T.strand[sid]) strand[sid] = Object.assign({}, T.strand[sid]); else delete strand[sid]; notes.push(`${strandName(sid)}: held back (a parent undid this ${new Date(a.undone.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`); } }
    for (let i = focus.length - 1; i >= 0; i--) if ((U.focus || []).some(f => f.id === focus[i].id) && !T.focus.some(f => f.id === focus[i].id)) { notes.push(`warm-up on ${title(focus[i].id)}: held back (a parent undid it)`); focus.splice(i, 1); } }
  const bits = [];
  if (strong.length) bits.push(`${a.name} is strong in ${andList(strong)}, so ${strong.length === 1 ? 'it moves' : 'those move'} up faster.`);
  if (hard.length) bits.push(`${andList(hard)} ${hard.length === 1 ? 'is' : 'are'} harder for ${a.name} right now, so memory checks there come sooner${Object.values(strand).some(x => x.up > 3) ? ', and where ideas keep slipping it takes a longer streak to move up' : ''}.`);
  if (focus.length) bits.push(`Each block warms up with ${andList(focus.map(f => '"' + title(f.id) + '"'))}.`);
  return { strand, focus, review, why: bits.join(' ') || `${a.name} is doing about as expected everywhere, so the usual practice rules apply.`, notes };
}

/* a profile in plain words, for the terminal */
function words(t) {
  if (!t) return ['(no profile: the usual rules)'];
  const L = []; for (const sid in t.strand) { const x = t.strand[sid], b = []; if (x.up) b.push(`${x.up} in a row to move up`); if (x.start) b.push('new concepts start at medium'); if (x.iv) b.push(`memory checks ×${x.iv}`); L.push(`${strandName(sid)}: ${b.join(', ')}${x.why ? ' (' + x.why + ')' : ''}`); }
  t.focus.forEach(f => L.push(`warm-up: ${f.n} × ${title(f.id)}${f.why ? ' (' + f.why + ')' : ''}`));
  if (t.review && t.review.weak != null) L.push(`review mixes: ${Math.round(t.review.weak * 100)}% tricky spots`);
  return L.length ? L : ['(nothing adjusted: the usual rules)'];
}

async function loadSaves() { return opt('--saves') ? JSON.parse(fs.readFileSync(opt('--saves'), 'utf8')) : await req('GET', BASE + '/saves'); }
async function loadArch(id) { if (opt('--saves')) return []; try { return (await req('GET', BASE + '/blocks/' + id)).blocks || []; } catch (e) { console.error('archive for ' + id + ' not read: ' + e.message); return []; } }

async function cmdAnalyse() {
  const now = Date.now(), OUT = opt('--out') || 'out-tune', only = opt('--kid'), data = await loadSaves(), ps = data.players || {};
  fs.mkdirSync(OUT, { recursive: true }); let any = false;
  for (const k of KIDS.filter(k => !only || k.id === only)) {
    const p = ps[k.id] && ps[k.id].state; if (!p || !p.cs) { console.log(`${k.name}: no save`); continue; }
    ['analysis', 'proposal'].forEach(f => { try { fs.unlinkSync(path.join(OUT, `${f}-${k.id}.json`)); } catch (e) {} });
    const a = analyse(k, p, await loadArch(k.id), now);
    if (a.paused && !flag('--force')) { console.log(`${k.name}: PAUSED (a parent turned tailoring off)`); continue; }
    if (!a.blocks.newSince.length && !flag('--force')) { console.log(`${k.name}: NO NEW BLOCK`); continue; }
    any = true; a.rev = ps[k.id].rev;
    fs.writeFileSync(path.join(OUT, `analysis-${k.id}.json`), JSON.stringify(a, null, 1));
    fs.writeFileSync(path.join(OUT, `proposal-${k.id}.json`), JSON.stringify(Object.assign({ bk: a.blocks.last }, a.proposal), null, 1));
    console.log(`${k.name}: ${a.blocks.newSince.length} new block${a.blocks.newSince.length === 1 ? '' : 's'}; ${a.strands.filter(s => s.n).map(s => `${s.name} ${s.rate}% of ${s.n}`).join(', ')}; ${a.misses} misses rebuilt`);
    console.log('  proposal: ' + words(E.tuneClean(a.proposal, p)).join('\n            '));
    if (a.proposal.notes.length) console.log('  notes: ' + a.proposal.notes.join('; '));
    console.log('  wrote ' + path.resolve(OUT, `analysis-${k.id}.json`) + ' and proposal-' + k.id + '.json');
  }
  if (!any) console.log('NO NEW BLOCK');
}

async function cmdApply() {
  const id = opt('--kid'), file = opt('--proposal'), k = KIDS.find(x => x.id === id); if (!k || !file) throw new Error('apply needs --kid <riley|charlie|patrick> and --proposal <file>');
  const prop = JSON.parse(fs.readFileSync(file, 'utf8')), now = Date.now();
  const cur = opt('--saves') ? (JSON.parse(fs.readFileSync(opt('--saves'), 'utf8')).players || {})[id] : await req('GET', BASE + '/saves/' + id);
  if (!cur || !cur.state) throw new Error('no save for ' + id);
  const p = cur.state; if (p.pset && p.pset.off) { console.log(`${k.name}: PAUSED, nothing written`); return; }
  const old = E.tuneClean(p.tune, p), strip = t => { if (!t) return null; const o = Object.assign({}, t); delete o.prev; delete o.undo; return o; };
  const next = E.tuneClean(Object.assign({}, prop, { t: now, by: 'skill', bk: prop.bk || (old && old.bk) || '' }), p);
  if (!next.bk) throw new Error('the proposal has no bk (the last block analysed); run analyse first');
  const same = knobs(next) === knobs(old);
  /* Undo goes back one change: an unchanged profile keeps the copy from before its last real change */
  const prev = same ? (old && old.prev) || null : strip(old); if (prev) next.prev = prev;
  /* what a parent undid stays with the profile (stamped with when it was undone), so the rules hold it back for 2 blocks */
  if (old && old.undo) next.undo = old.by === 'parent' ? Object.assign({}, old.undo, { t: old.t }) : old.undo;
  console.log(`${k.name} (save rev ${cur.rev}): ${same ? 'no change to the knobs; the profile is stamped with the new block' : 'profile changes'}`);
  console.log('  before: ' + words(old).join('\n          '));
  console.log('  after:  ' + words(next).join('\n          '));
  console.log('  summary: ' + (next.why || '(none)'));
  if (!flag('--write')) { console.log('  dry run: nothing written (add --write)'); return; }
  if (opt('--saves')) throw new Error('--write posts to the save service; it cannot be used with --saves');
  const state = JSON.parse(JSON.stringify(p)); state.tune = next; state.updated = now;
  const r = await req('POST', BASE + '/saves/' + id, { state, rev: cur.rev, base: p });
  if (r.conflict) { console.log(`  NOT WRITTEN: the save service refused the save (conflict at rev ${r.rev}). The next run tries again.`); process.exitCode = 2; return; }
  const back = r.state ? r.state.tune : state.tune;
  if (!back || back.t !== now) { console.log('  NOT WRITTEN: the stored profile is not the new one (is the save service on the newer merge rules?)'); process.exitCode = 2; return; }
  console.log(`  written: rev ${r.rev}${r.merged ? ' (merged with a save from another device)' : ''}`);
}

if (require.main === module) (async () => {
  if (cmd === 'analyse' || cmd === 'analyze') await cmdAnalyse();
  else if (cmd === 'apply') await cmdApply();
  else { console.log('usage: node tools/tune.js analyse [--kid id] [--saves file] [--out dir] [--force]\n       node tools/tune.js apply --kid id --proposal file [--saves file] [--write]'); process.exitCode = 1; }
})().catch(e => { console.error('tune failed: ' + e.message); process.exit(1); });
module.exports = { analyse, propose, rebuild, R };
