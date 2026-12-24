/* Merge rules for Math Worlds saves, shared by the Worker and the test stand-in.
   A save carries the copy it started from (base). mergeState lays this page's changes since base onto the copy
   another device stored: counters move by the difference, mastered concepts stay mastered, unlocked
   characters are kept from both, tricky spots and the placement check keep whichever copy is newer, and choices
   (character, world) follow this page. */
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
const num = v => (typeof v === 'number' && isFinite(v)) ? v : 0;
const clone = o => JSON.parse(JSON.stringify(o));
const delta = (a, b) => num(a) - num(b);

export const KIDS = ['charlie', 'riley', 'patrick', 'yan'];

/* when a parent reset the progress to the latest assessment (reset.t), the copy with the newer reset is the truth for
   progress; the other copy only adds its treats, characters and choices */
const resetT = o => num(isObj(o.reset) ? o.reset.t : 0);
function afterReset(win, other, otherBase, choicesFrom) {
  const out = clone(win);
  out.cur = Math.max(0, num(win.cur) + Math.max(0, delta(other.cur, otherBase.cur)));
  out.owned = [...new Set([...(Array.isArray(win.owned) ? win.owned : []), ...(Array.isArray(other.owned) ? other.owned : [])].filter(x => typeof x === 'string'))];
  out.char = Object.assign({}, isObj(win.char) ? win.char : {}, isObj(choicesFrom.char) ? choicesFrom.char : {});
  if ('look' in choicesFrom) out.look = choicesFrom.look;
  if ('set' in choicesFrom) out.set = clone(choicesFrom.set);
  newerOf(out, win, other);
  mergeTT(out, win, other);
  out.updated = Date.now(); return out;
}
/* the tailoring profile (tune, written by the coach skill) and the parent's settings (pset: block minutes, tailoring
   paused), and long-division progress (ld: kinds unlocked, help level, sessions): whichever copy was changed last
   wins, so a device that has not caught up never undoes any of them */
const STAMPED = ['tune', 'pset', 'ld'];
function newerOf(out, a, b) {
  for (const f of STAMPED) { const x = isObj(a[f]) ? a[f] : null, y = isObj(b[f]) ? b[f] : null;
    if (x && (!y || num(x.t) >= num(y.t))) out[f] = clone(x); else if (y) out[f] = clone(y); }
}
/* times tables (tt): each fact keeps whichever copy answered it last; the drills from both copies, once each, the
   last 30. A parent's reset does not touch them. */
function mergeTT(out, a, b) {
  const x = isObj(a.tt) ? a.tt : null, y = isObj(b.tt) ? b.tt : null;
  if (!x && !y) return;
  const f = {};
  for (const s of [x, y]) { const sf = s && isObj(s.f) ? s.f : {};
    for (const k in sf) if (isObj(sf[k]) && (!f[k] || num(sf[k].t) > num(f[k].t))) f[k] = clone(sf[k]); }
  const h = {};
  for (const s of [x, y]) for (const d of (s && Array.isArray(s.h) ? s.h : [])) if (isObj(d) && num(d.t)) h[d.t] = clone(d);
  out.tt = { f, h: Object.values(h).sort((p, q) => num(p.t) - num(q.t)).slice(-30) };
}

export function mergeState(mine, theirs, base) {
  mine = isObj(mine) ? mine : {}; theirs = isObj(theirs) ? theirs : {}; base = isObj(base) ? base : {};
  /* this page reset after another device saved: the reset stands, that device's treats are kept */
  if (resetT(mine) > resetT(theirs)) return afterReset(mine, theirs, base, mine);
  /* another device reset after this page loaded: this page's progress from before the reset is dropped */
  if (resetT(theirs) > resetT(mine)) return afterReset(theirs, mine, base, mine);
  const out = clone(theirs);
  out.cur = Math.max(0, num(theirs.cur) + delta(mine.cur, base.cur));
  out.games = num(theirs.games) + Math.max(0, delta(mine.games, base.games));
  /* concepts: right/wrong counts move by this page's difference; level, streak, review timing and a lapse (lx, a
     failed memory check) follow the newer copy; the date a concept was first mastered is never lost */
  out.cs = clone(isObj(theirs.cs) ? theirs.cs : {});
  const mc = isObj(mine.cs) ? mine.cs : {}, bc = isObj(base.cs) ? base.cs : {};
  for (const key in mc) {
    const m = isObj(mc[key]) ? mc[key] : {}, b = isObj(bc[key]) ? bc[key] : {}, t = isObj(out.cs[key]) ? out.cs[key] : null;
    if (!t) { out.cs[key] = clone(m); continue; }
    const newer = num(m.t) >= num(t.t) ? m : t, r = Object.assign(clone(t), clone(newer));
    r.r = num(t.r) + Math.max(0, delta(m.r, b.r)); r.w = num(t.w) + Math.max(0, delta(m.w, b.w)); r.t = Math.max(num(t.t), num(m.t));
    const ms = [num(m.m), num(t.m)].filter(x => x > 0);
    if (ms.length) { r.m = Math.min(...ms); if (!num(r.lx)) { r.lv = 2; if (!num(r.due)) r.due = Math.max(num(m.due), num(t.due)); } }
    out.cs[key] = r;
  }
  delete out.stars; delete out.best; delete out.sk;
  out.mist = clone(isObj(theirs.mist) ? theirs.mist : {});
  const mm = isObj(mine.mist) ? mine.mist : {};
  for (const key in mm) {
    const m = mm[key], t = out.mist[key];
    if (!isObj(m)) continue;
    if (!isObj(t) || num(m.t) >= num(t.t)) out.mist[key] = Object.assign(clone(m), { n: Math.max(num(m.n), isObj(t) ? num(t.n) : 0) });
    else t.n = Math.max(num(t.n), num(m.n));
  }
  if (isObj(mine.pre) && (!isObj(theirs.pre) || num(mine.pre.t) >= num(theirs.pre.t))) out.pre = clone(mine.pre);
  out.owned = [...new Set([...(Array.isArray(theirs.owned) ? theirs.owned : []), ...(Array.isArray(mine.owned) ? mine.owned : [])].filter(x => typeof x === 'string'))];
  out.char = Object.assign({}, isObj(theirs.char) ? theirs.char : {}, isObj(mine.char) ? mine.char : {});
  if ('look' in mine) out.look = mine.look;
  if ('now' in mine) out.now = mine.now;
  /* the round in progress: the newer one wins (a finished round is a {done, t} marker, so finishing on one device
     clears it everywhere); settings follow this page */
  if (isObj(mine.round) && (!isObj(theirs.round) || num(mine.round.t) >= num(theirs.round.t))) out.round = clone(mine.round);
  /* the help lesson in progress: the newer one wins (a {done, t} marker clears it everywhere) */
  if (isObj(mine.hl) && (!isObj(theirs.hl) || num(mine.hl.t) >= num(theirs.hl.t))) out.hl = clone(mine.hl);
  if ('set' in mine) out.set = clone(mine.set);
  /* today's practice block: the newer one wins */
  if (isObj(mine.blk) && (!isObj(theirs.blk) || num(mine.blk.t) >= num(theirs.blk.t))) out.blk = clone(mine.blk);
  newerOf(out, mine, theirs);
  mergeTT(out, mine, theirs);
  if (typeof mine.apace === 'number') out.apace = mine.apace;
  if (typeof mine.ppace === 'number') out.ppace = mine.ppace;
  /* finished practice blocks from both devices, once each, the last 30 */
  const bh = {}; for (const b of [...(Array.isArray(theirs.bhist) ? theirs.bhist : []), ...(Array.isArray(mine.bhist) ? mine.bhist : [])]) if (isObj(b) && num(b.t0)) bh[b.t0] = b;
  out.bhist = Object.values(bh).sort((a, b) => num(a.t0) - num(b.t0)).slice(-30);
  /* help lessons: every lesson from both devices, by time, the last 60 */
  const hs = {}; for (const h of [...(Array.isArray(theirs.help) ? theirs.help : []), ...(Array.isArray(mine.help) ? mine.help : [])]) if (isObj(h) && num(h.t)) hs[h.id + '@' + h.t] = h;
  out.help = Object.values(hs).sort((a, b) => num(a.t) - num(b.t)).slice(-60);
  /* the history of assessments: one line per assessment (by when it started), the newer copy of each */
  const am = {}; for (const a of [...(Array.isArray(theirs.asm) ? theirs.asm : []), ...(Array.isArray(mine.asm) ? mine.asm : [])]) if (isObj(a) && num(a.t0) && (!am[a.t0] || num(a.t) >= num(am[a.t0].t))) am[a.t0] = a;
  out.asm = Object.values(am).sort((a, b) => num(a.t0) - num(b.t0)).slice(-50);
  /* the daily activity log for the parent report: each day's counters move by this page's difference */
  out.log = clone(isObj(theirs.log) ? theirs.log : {});
  const ml = isObj(mine.log) ? mine.log : {}, bl = isObj(base.log) ? base.log : {};
  for (const day in ml) {
    const m = ml[day]; if (!isObj(m)) continue;
    const b = isObj(bl[day]) ? bl[day] : {}, t = isObj(out.log[day]) ? out.log[day] : {}, r = clone(t);
    for (const f in m) if (typeof m[f] === 'number') r[f] = num(t[f]) + Math.max(0, delta(m[f], b[f]));
    out.log[day] = r;
  }
  out.updated = Date.now();
  return out;
}

/* true when a save would throw away earned progress (a mastered concept, an unlocked character). A parent's reset to
   the latest assessment (a newer reset.t) may drop mastered concepts; characters are never lost. */
export function lowersProgress(next, cur) {
  if (!isObj(cur) || !isObj(next)) return false;
  const owned0 = Array.isArray(next.owned) ? next.owned : [];
  if (resetT(next) > resetT(cur)) return (Array.isArray(cur.owned) ? cur.owned : []).some(id => !owned0.includes(id));
  if (resetT(next) < resetT(cur)) return true;
  const c = isObj(cur.cs) ? cur.cs : {}, n = isObj(next.cs) ? next.cs : {};
  for (const key in c) if (isObj(c[key]) && num(c[key].m) > 0 && !(isObj(n[key]) && num(n[key].m) > 0)) return true;
  const owned = Array.isArray(next.owned) ? next.owned : [];
  for (const id of (Array.isArray(cur.owned) ? cur.owned : [])) if (!owned.includes(id)) return true;
  return false;
}

/* ---------- the parent PIN (Yan, 12/24/2026) ----------
   The Parent view's changes need the parent PIN. The service keeps only a hash of it, the worker secret
   PARENT_PIN_HASH (sha256 hex of PIN_SALT + the PIN), set by tools/set-parent-pin.ps1 with the Cloudflare token, so
   nobody can set it from the site. Typing the PIN gets an unlock that lasts UNLOCK_MS, signed with that hash; a save
   without a good unlock keeps the stored copy's parent-only fields (keepParent). */
export const PIN_SALT = 'math-worlds-parent:';
export const UNLOCK_MS = 2 * 3600 * 1000;
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const enc = s => new TextEncoder().encode(s);
export function sameText(a, b) {
  a = String(a); b = String(b); let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) | 0) ^ (b.charCodeAt(i) | 0);
  return d === 0;
}
export async function pinHash(pin) { return hex(await crypto.subtle.digest('SHA-256', enc(PIN_SALT + String(pin)))); }
async function sign(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc(msg)));
}
export async function makeUnlock(key, now) { const exp = now + UNLOCK_MS; return { tok: exp + '.' + await sign(key, 'parent:' + exp), exp }; }
export async function unlockOK(key, tok, now) {
  if (!key || typeof tok !== 'string' || tok.length > 200) return false;
  const [e, sig] = tok.split('.'), exp = Number(e);
  if (!sig || !Number.isFinite(exp) || exp < now || exp > now + UNLOCK_MS + 60000) return false;
  return sameText(sig, await sign(key, 'parent:' + exp));
}
/* the parent-only parts of a save: block length and tailoring pause (pset), a parent's undo of tailoring (tune by
   parent), an assessment a parent started (pre by parent, known by its start time t0), and the reset. Without an
   unlock the stored copy's values are kept; a reset is refused. Older assessments without t0 carry on as before. */
const sameJ = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
export function keepParent(next, cur) {
  cur = isObj(cur) ? cur : {};
  if (resetT(next) > resetT(cur)) return { refuse: true, fields: ['reset'], state: next };
  const out = next, fields = [];
  const put = k => { if (k in cur) out[k] = clone(cur[k]); else delete out[k]; fields.push(k); };
  if (!sameJ(next.pset, cur.pset)) put('pset');
  const nt = isObj(next.tune) ? next.tune : null, ct = isObj(cur.tune) ? cur.tune : null;
  if (nt && nt.by === 'parent' && !(ct && ct.by === 'parent' && num(ct.t) === num(nt.t))) put('tune');
  const np = isObj(next.pre) ? next.pre : null, cp = isObj(cur.pre) ? cur.pre : null;
  if (np && np.by === 'parent' && !(cp && cp.by === 'parent' && num(cp.t0) === num(np.t0))) put('pre');
  return { refuse: false, fields, state: out };
}
