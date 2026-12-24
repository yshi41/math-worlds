/* Math Worlds save service. One row per kid; a save only lands when it names the revision it was
   based on, saves from two devices are merged here, progress can never drop, and every accepted save is
   kept in a history table for recovery. Shares the D1 database with Spelling Worlds, in its own tables. */
import { mergeState, lowersProgress, KIDS, pinHash, sameText, makeUnlock, unlockOK, keepParent } from './logic.mjs';

const ID_RE = /^(charlie|riley|patrick|yan|qa-[a-z0-9-]{1,32})$/;
const MAX_BYTES = 200000;
const KEEP_HISTORY = 300;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS mw_saves (player TEXT PRIMARY KEY, rev INTEGER NOT NULL, state TEXT NOT NULL, updated INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS mw_history (id INTEGER PRIMARY KEY AUTOINCREMENT, player TEXT NOT NULL, rev INTEGER NOT NULL, state TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS mw_history_player ON mw_history (player, id)',
  /* the block archive: every finished block with its questions, kept for good so the parent can review it after the
     save has let go of old blocks. A block only ever gains questions here, never loses them. */
  /* wrong parent PIN tries, for the lockout: one row per address (ip:...) and one for all addresses together (all) */
  'CREATE TABLE IF NOT EXISTS mw_pin_tries (k TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS mw_blocks (player TEXT NOT NULL, bkey TEXT NOT NULL, t INTEGER NOT NULL, qn INTEGER NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (player, bkey))'
];
const BKEY_RE = /^[ap][0-9-]{1,40}$/;
const MAX_BLOCK = 80000;
let ready = null;
/* the lockout: 5 wrong tries from one address in 15 minutes, or 30 from everywhere in an hour, and unlocking waits */
const TRIES = [{ k: ip => 'ip:' + ip, max: 5, ms: 15 * 60000 }, { k: () => 'all', max: 30, ms: 60 * 60000 }];
async function locked(db, ip, now) {
  for (const T of TRIES) { const r = await db.prepare('SELECT n, t FROM mw_pin_tries WHERE k = ?').bind(T.k(ip)).first();
    if (r && now - r.t < T.ms && r.n >= T.max) return Math.ceil((T.ms - (now - r.t)) / 60000); }
  return 0;
}
async function wrongTry(db, ip, now) {
  await db.batch(TRIES.map(T => db.prepare('INSERT INTO mw_pin_tries (k, n, t) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN ? - mw_pin_tries.t < ? THEN mw_pin_tries.n + 1 ELSE 1 END, t = CASE WHEN ? - mw_pin_tries.t < ? THEN mw_pin_tries.t ELSE ? END').bind(T.k(ip), now, now, T.ms, now, T.ms, now)));
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
/* the tables are also in schema.sql; creating them here means a fresh deploy works before anyone runs it */
async function ensure(db) {
  if (!ready) ready = (async () => { for (const s of SCHEMA) { try { await db.prepare(s).run(); } catch (e) { ready = null; throw e; } } })();
  return ready;
}
async function current(db, id) {
  const r = await db.prepare('SELECT rev, state FROM mw_saves WHERE player = ?').bind(id).first();
  return r ? { rev: r.rev, state: JSON.parse(r.state) } : { rev: 0, state: null };
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url), db = env.DB;
    if (url.pathname === '/') return new Response('Math Worlds save service', { headers: { ...CORS, 'Content-Type': 'text/plain' } });
    await ensure(db);
    if (url.pathname === '/saves' && req.method === 'GET') {
      const { results } = await db.prepare(`SELECT player, rev, state FROM mw_saves WHERE player IN (${KIDS.map(() => '?').join(', ')})`).bind(...KIDS).all();
      const players = {};
      for (const r of results) players[r.player] = { rev: r.rev, state: JSON.parse(r.state) };
      return json({ players });
    }
    /* the parent PIN: right, and the Parent view is unlocked for a while; not set up yet, and it stays locked */
    if (url.pathname === '/parent/unlock' && req.method === 'POST') {
      const key = env.PARENT_PIN_HASH; if (!key) return json({ error: 'pin_not_set' }, 503);
      const now = Date.now(), ip = req.headers.get('CF-Connecting-IP') || 'unknown', wait = await locked(db, ip, now);
      if (wait) return json({ error: 'too_many', wait }, 429);
      let body = null; try { body = JSON.parse(await req.text()); } catch (e) {}
      const pin = body && typeof body.pin === 'string' ? body.pin.slice(0, 40) : '';
      if (!pin || !sameText(await pinHash(pin), key)) { await wrongTry(db, ip, now); return json({ error: 'wrong_pin' }, 403); }
      await db.prepare('DELETE FROM mw_pin_tries WHERE k = ?').bind('ip:' + ip).run();
      return json(await makeUnlock(key, now));
    }
    const bm = url.pathname.match(/^\/blocks\/([^/]+)$/);
    if (bm) {
      if (!ID_RE.test(bm[1])) return json({ error: 'not_found' }, 404);
      if (req.method === 'GET') {
        const { results } = await db.prepare('SELECT data FROM mw_blocks WHERE player = ? ORDER BY t DESC').bind(bm[1]).all();
        return json({ blocks: results.map(r => JSON.parse(r.data)) });
      }
      if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
      const text = await req.text();
      if (text.length > MAX_BYTES) return json({ error: 'too_big' }, 413);
      let body; try { body = JSON.parse(text); } catch (e) { return json({ error: 'bad_json' }, 400); }
      const L = body && Array.isArray(body.blocks) ? body.blocks : null;
      if (!L || L.length > 60) return json({ error: 'bad_request' }, 400);
      const now = Date.now(), writes = [];
      for (const b of L) {
        if (!b || typeof b !== 'object' || typeof b.key !== 'string' || !BKEY_RE.test(b.key) || !Array.isArray(b.q) || !b.q.length || b.q.length > 400) continue;
        const d = JSON.stringify(b); if (d.length > MAX_BLOCK) continue;
        const t = Number.isFinite(b.t) ? b.t : Number.isFinite(b.t0) ? b.t0 : now;
        writes.push(db.prepare('INSERT INTO mw_blocks (player, bkey, t, qn, data, updated) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(player, bkey) DO UPDATE SET t = excluded.t, qn = excluded.qn, data = excluded.data, updated = excluded.updated WHERE excluded.qn >= mw_blocks.qn').bind(bm[1], b.key, t, b.q.length, d, now));
      }
      if (writes.length) await db.batch(writes);
      return json({ ok: true, n: writes.length });
    }
    const m = url.pathname.match(/^\/saves\/([^/]+)$/);
    if (!m || !ID_RE.test(m[1])) return json({ error: 'not_found' }, 404);
    const id = m[1];
    if (req.method === 'GET') return json(await current(db, id));
    if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

    const text = await req.text();
    if (text.length > MAX_BYTES) return json({ error: 'too_big' }, 413);
    let body;
    try { body = JSON.parse(text); } catch (e) { return json({ error: 'bad_json' }, 400); }
    const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
    let state = body && body.state;
    const rev = body && Number.isInteger(body.rev) ? body.rev : -1;
    if (!isObj(state) || rev < 0) return json({ error: 'bad_request' }, 400);

    const cur = await current(db, id);
    let merged = false;
    if (cur.rev !== rev) {
      /* another device saved first: lay this page's changes onto the stored copy */
      if (!cur.state || !isObj(body.base)) return json({ conflict: true, ...cur });
      state = mergeState(state, cur.state, body.base); merged = true;
    }
    /* the Parent view's changes need the PIN: without an unlock the stored copy's parent-only fields are kept, and the
       page is sent the copy that was saved so it shows what really stands */
    let kept = false;
    if (!(await unlockOK(env.PARENT_PIN_HASH, body.ptok, Date.now()))) {
      const g = keepParent(state, cur.state);
      if (g.refuse) return json({ conflict: true, ...cur });
      state = g.state; kept = g.fields.length > 0;
    }
    if (lowersProgress(state, cur.state)) return json({ conflict: true, ...cur });
    const now = Date.now(), s = JSON.stringify(state);
    const res = cur.rev === 0
      ? await db.prepare('INSERT INTO mw_saves (player, rev, state, updated) VALUES (?, 1, ?, ?) ON CONFLICT(player) DO NOTHING').bind(id, s, now).run()
      : await db.prepare('UPDATE mw_saves SET rev = rev + 1, state = ?, updated = ? WHERE player = ? AND rev = ?').bind(s, now, id, cur.rev).run();
    if (!res.meta.changes) return json({ conflict: true, ...(await current(db, id)) });
    const next = cur.rev + 1;
    const writes = [db.prepare('INSERT INTO mw_history (player, rev, state, at) VALUES (?, ?, ?, ?)').bind(id, next, s, now)];
    if (next % 25 === 0) writes.push(db.prepare('DELETE FROM mw_history WHERE player = ? AND id NOT IN (SELECT id FROM mw_history WHERE player = ? ORDER BY id DESC LIMIT ?)').bind(id, id, KEEP_HISTORY));
    await db.batch(writes);
    return json(merged || kept ? { rev: next, state, merged: true } : { rev: next });
  }
};
