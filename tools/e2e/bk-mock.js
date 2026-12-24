// Client booking on the test server (/api/bk/*, app docs/zones/coach-client.md «Booking»). Two engines with one interface { call(op, body, uid, name, coach), shift(id, sec), charge(), row(id) }:
//  mock()     — a small in-memory stand-in: the same answers and rules the app relies on, simplified (one row of lessons per client instead of a ledger);
//  real(dir)  — the real Worker module on SQLite, when API_DIR=<checkout of the private api repository> is set: `API_DIR=../api npx playwright test booking`. Its code is never copied here.
const path = require('path');
const DAY = 86400, now = () => Math.floor(Date.now() / 1000);
const DF = {};
const parts = (tz, s) => { const f = DF[tz] || (DF[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })); const p = {}; for (const x of f.formatToParts(new Date(s * 1000))) p[x.type] = x.value; return p; };
const dayOf = (tz, s) => { const p = parts(tz, s); return `${p.year}-${p.month}-${p.day}`; };
const addD = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY * 1000).toISOString().slice(0, 10);
function utc(tz, d, hm) { const w = Date.parse(`${d}T${hm}:00Z`) / 1000, sh = s => { const p = parts(tz, s); return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`) / 1000 - s; }; return w - sh(w - sh(w)); }

function mock() {
  const sets = new Map(), cls = new Map(), bks = new Map(), ords = new Map(), kv = { to: null };
  let n = 0;
  const id = p => (p + String(++n).padStart(11, '0')).slice(0, 12), E = (e, s = 400, x) => [s, { error: e, ...x }];
  const paid = b => ['d', 'n', 'l'].includes(b.st) ? (b.pr ??= cls.get(b.cl).tot === 0 ? 0 : 1) : 0;
  const bal = c => c.sum - [...bks.values()].filter(b => b.cl === c.id).reduce((s, b) => s + paid(b), 0);
  const pend = c => [...bks.values()].filter(b => b.cl === c.id && b.st === 'b').length;
  const D0 = nm => ({ on: 0, tz: 'Europe/Kyiv', len: 60, cut: 12, wd: {}, off: [], packs: [], how: '', nm, v: 0 });
  const co = c => ({ id: c.id, ci: c.ci, nm: c.nm, ck: c.ck, to: c.client ? 1 : 0, bal: bal(c), pend: pend(c), tot: c.tot, until: c.until, pk: c.pk, at: c.at });
  const kl = c => ({ id: c.id, bal: bal(c), pend: pend(c), tot: c.tot, until: c.until, pk: c.pk });
  const bo = b => ({ id: b.id, cl: b.cl, t0: b.t0, t1: b.t1, d: b.d, st: b.st, by: b.by, at: b.at });
  const grid = (s, d) => s.off.includes(d) ? [] : (s.wd[new Date(d + 'T00:00:00Z').getUTCDay() || 7] || []).flatMap(([a, b]) => { const m = x => +x.slice(0, 2) * 60 + +x.slice(3), L = []; for (let t = m(a); t + s.len <= m(b); t += s.len) L.push(utc(s.tz, d, String(t / 60 | 0).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'))); return L; });
  const busy = (coach, t0, t1) => [...bks.values()].some(b => b.coach === coach && ['b', 'd', 'n', 'f'].includes(b.st) && b.t0 < t1 && b.t1 > t0);
  const add = (c, s, until, pk) => { const v = bal(c) + s; c.tot = s ? Math.max(s, v) : 0; c.sum += s; c.until = until; c.pk = pk; c.at = now(); };
  function call(op, body, uid, name, coach) {
    const N = now();
    if (['set', 'invite', 'mark', 'order', 'pay', 'use', 'adj', 'drop'].includes(op) && !coach) return E('coach', 403);
    if (op === 'state') {
      const s = sets.get(uid), f = x => !body.since || x.at >= body.since, live = c => c.st;
      const mine = [...cls.values()].filter(c => c.client === uid && live(c));
      return { ok: true, now: N - 1, me: mine.map(c => { const t = sets.get(c.coach); return { cl: c.id, coach: t.nm, on: t.on, ...kl(c), id: undefined, packs: t.packs, how: t.how, cut: t.cut, len: t.len, tz: t.tz, bk: [...bks.values()].filter(b => b.cl === c.id && f(b)).map(bo), ord: [...ords.values()].filter(x => x.cl === c.id && f(x)) }; }),
        coach: s ? { act: coach ? 1 : 0, set: s, cl: [...cls.values()].filter(c => c.coach === uid && live(c)).map(co), bk: [...bks.values()].filter(b => b.coach === uid && f(b)).map(bo), ord: [...ords.values()].filter(x => cls.get(x.cl).coach === uid && f(x)), led: [] } : null };
    }
    if (op === 'set') { const s = sets.get(uid) || D0(name), p = body.set; if (!p) return { ok: true, set: s }; if (p.v !== undefined && p.v !== s.v) return E('stale', 409, { set: s }); sets.set(uid, { ...s, ...JSON.parse(JSON.stringify(p)), v: s.v + 1 }); return { ok: true, set: sets.get(uid) }; }
    if (op === 'invite') {
      if (!/^k[a-z0-9]{6,20}$/.test(body.ci || '')) return E('ci');
      sets.has(uid) || sets.set(uid, { ...D0(name), v: 1 });
      let c = [...cls.values()].find(x => x.coach === uid && x.ci === body.ci && x.st);
      if (!c) { const i = body.init || {}; c = { id: id('C'), ck: id('K').slice(0, 10), coach: uid, client: null, ci: body.ci, nm: body.nm, st: 1, sum: i.tot === 0 ? 0 : i.left || 0, tot: i.tot ?? null, until: i.until || null, pk: i.pk || null, q: new Set(), at: N }; cls.set(c.id, c); }
      c.nm = body.nm; c.client ||= (kv.to && kv.to(uid, body)) || null; return { ok: true, id: c.id, ck: c.ck, to: c.client ? 1 : 0, cl: co(c) };
    }
    if (op === 'claim') {
      const c = cls.get(body.id); if (!c) return E('no client'); if (c.coach === uid) return E('own', 403); if (c.ck !== body.ck) return E('key', 403); if (!c.st) return E('ended');
      if (c.client) return c.client === uid ? { ok: true, id: c.id, coach: sets.get(c.coach).nm, dup: 1 } : E('taken', 403);
      if ([...cls.values()].some(x => x.coach === c.coach && x.client === uid && x.st)) return E('linked', 409);
      c.client = uid; c.at = N; return { ok: true, id: c.id, coach: sets.get(c.coach).nm };
    }
    if (op === 'cancel' || op === 'mark') {
      const b = bks.get(body.id); if (!b) return E('no booking'); const c = cls.get(b.cl), s = sets.get(b.coach), me = b.coach === uid ? 'c' : c.client === uid ? 'k' : ''; if (!me || (op === 'mark' && me !== 'c')) return E('not yours', 403);
      const v = me === 'c' ? co : kl;
      if (op === 'mark') { if (b.st === 'b' && b.t0 > N) return E('early', 409); if (['c', 'x'].includes(b.st) || (b.st === 'l' && body.st !== 'f')) return E('state', 409); b.st = b.st === 'l' ? 'c' : body.st; b.at = N; return { ok: true, id: b.id, st: b.st, cl: co(c) }; }
      if (b.st !== 'b') return E('state', 409, { st: b.st }); if (me === 'k' && b.t0 <= N) return E('past');
      const st = me === 'c' ? 'x' : b.t0 - N >= s.cut * 3600 ? 'c' : 'l'; if (st === 'l' && !body.late) return E('late', 409, { cut: s.cut, inf: c.tot === 0 ? 1 : 0 });
      b.st = st; b.at = N; return { ok: true, id: b.id, st, cl: v(c) };
    }
    if (op === 'order') { const x = ords.get(body.id); if (!x) return E('no order'); const c = cls.get(x.cl), to = body.ok ? 'p' : 'x'; if (c.coach !== uid) return E('not yours', 403); if (x.st !== 'w') return x.st === to ? { ok: true, id: x.id, st: to, dup: 1, cl: co(c) } : E('state', 409, { st: x.st }); x.st = to; x.at = N;
      if (body.ok) { const p = x.pack, u = p.days ? addD(dayOf(sets.get(uid).tz, N), p.days) : null; add(c, p.s, u && c.until > u ? c.until : u, p.id); } return { ok: true, id: x.id, st: to, cl: co(c) }; }
    const c = cls.get(body.cl); if (!c) return E('no client'); const me = c.coach === uid ? 'c' : c.client === uid ? 'k' : ''; if (!me) return E('not yours', 403); if (!c.st) return E('ended');
    const s = sets.get(c.coach), v = me === 'c' ? co : kl;
    if (op === 'slots') { const td = dayOf(s.tz, N), days = []; for (let i = 0, d = body.from < td ? td : body.from; i < body.days; i++, d = addD(d, 1)) { if (me === 'k' && d > addD(td, 60)) break; days.push({ d, t: grid(s, d).filter(t => t > N && !busy(c.coach, t, t + s.len * 60)) }); } return { ok: true, on: s.on, tz: s.tz, len: s.len, cut: s.cut, days: s.on || me === 'c' ? days : [] }; }
    if (op === 'book') {
      const t0 = body.t0, t1 = t0 + s.len * 60, d = dayOf(s.tz, t0); if (t0 <= N) return E('past');
      const own = [...bks.values()].find(b => b.cl === c.id && b.t0 === t0 && b.st === 'b'); if (own) return { ok: true, id: own.id, t0, t1, st: 'b', dup: 1, cl: v(c) };
      if (me === 'k') { if (!s.on) return E('closed'); if (!grid(s, d).includes(t0)) return E('slot'); }
      if (busy(c.coach, t0, t1)) return E('taken', 409);
      if (me === 'k') { if (c.tot !== 0 && bal(c) - pend(c) < 1) return E('balance', 409); if (c.until && c.until < d) return E('until', 409, { until: c.until }); }
      const b = { id: id('B'), coach: c.coach, cl: c.id, t0, t1, d, st: 'b', by: me, at: N }; bks.set(b.id, b); return { ok: true, id: b.id, t0, t1, st: 'b', ...(t0 - N < s.cut * 3600 ? { late: 1 } : {}), cl: v(c) };
    }
    if (op === 'buy') { const p = s.packs.find(x => x.id === body.pack); if (!s.on) return E('closed'); if (!p) return E('pack'); for (const x of ords.values()) if (x.cl === c.id && x.st === 'w') { if (JSON.stringify(x.pack) === JSON.stringify(p)) return { ok: true, ord: x, how: s.how, dup: 1 }; x.st = 'x'; x.at = N; } const x = { id: id('O'), cl: c.id, pack: { ...p }, st: 'w', at: N }; ords.set(x.id, x); return { ok: true, ord: x, how: s.how }; }
    if (op === 'leave' || op === 'drop') {
      const L = [...bks.values()].filter(b => b.cl === c.id && b.st === 'b' && b.t0 > N), late = L.filter(b => b.t0 - N < s.cut * 3600);
      if (op === 'leave' && late.length && !body.late) return E('late', 409, { cut: s.cut, n: late.length });
      L.forEach(b => { b.st = op === 'drop' ? 'x' : late.includes(b) ? 'l' : 'c'; b.at = N; }); ords.forEach(x => x.cl === c.id && x.st === 'w' && ((x.st = 'x'), (x.at = N)));
      op === 'drop' ? (c.st = 0) : ((c.client = null), (c.ck = id('K').slice(0, 10))); return { ok: true };
    }
    if (!/^[A-Za-z0-9_-]{4,32}$/.test(body.q || '')) return E('q'); if (c.q.has(body.q)) return { ok: true, dup: 1, cl: co(c) };
    c.at = N;
    if (op === 'pay') add(c, body.s, body.until || null, body.pk);
    else if (op === 'adj') { if (body.left != null) c.sum += body.left - bal(c); if (body.tot !== undefined) c.tot = body.tot; if (body.until !== undefined) c.until = body.until; }
    else if (op === 'use') { const b = [...bks.values()].filter(b => b.cl === c.id && b.d === body.d && !b.used && b.st in { b: 1, d: 1, n: 1, l: 1, f: 1 })[0]; if (b) { b.used = 1; b.st === 'l' || (b.st = 'd'); b.at = N; } else c.tot === 0 || c.sum--; c.q.add(body.q); return { ok: true, ...(b ? { bk: b.id } : {}), cl: co(c) }; }
    else return E('not found', 404);
    c.q.add(body.q); return { ok: true, cl: co(c) };
  }
  return { call, kv, all: () => [...bks.values()], bal: id => bal(cls.get(id)), shift(id, s) { const b = bks.get(id); b.t0 += s; b.t1 += s; b.d = dayOf(sets.get(b.coach).tz, b.t0); b.at = now(); }, charge() { for (const b of bks.values()) if (b.st === 'b' && b.t1 <= now()) { b.st = 'd'; b.at = now(); } } };
}

function real(dir) {
  const imp = f => import('file://' + path.resolve(dir, f)), kv = { to: null };
  const M = Promise.all([imp('src/coach/booking.js'), imp('tools/test/d1mock.mjs')]).then(([m, d]) => ({ m, db: d.d1() }));
  const env = (db, coach, uid) => ({ DB: db, OWNER_IDS: coach ? String(uid) : '', TRIAL_DAYS: '0', BOT_TOKEN: '', APP_URL: '', SUBS: { get: async () => null, put: async () => {}, list: async () => ({ keys: [] }) } });
  const coaches = new Set();
  // the messages of the bot go nowhere: nothing leaves the machine
  const f0 = globalThis.fetch; globalThis.fetch = (u, o) => String(u).includes('api.telegram.org') ? Promise.resolve(new Response('{"ok":true,"result":{"message_id":1}}', { headers: { 'content-type': 'application/json' } })) : f0(u, o);
  return { kv, real: 1,
    async call(op, body, uid, name, coach) {
      const { m, db } = await M; coach && coaches.add(String(uid));
      const e = env(db, 0); e.OWNER_IDS = [...coaches].join(',');
      const r = await m.bkApi({ env: e, path: '/api/bk/' + op, body, uid: String(uid), rec: {}, user: { first_name: name }, ctx: { waitUntil(p) { Promise.resolve(p).catch(() => {}); } } });
      // the pair coach–client of the live server (KV) is not here: the tests say who the client is
      if (op === 'invite' && r.status === 200 && kv.to && kv.to(uid, body)) { const j = await r.json(); db.raw.prepare('UPDATE bk_cl SET client = ? WHERE id = ? AND client IS NULL').run(String(kv.to(uid, body)), j.id); return { ...j, to: 1 }; }
      return [r.status, await r.json()];
    },
    async shift(id, s) { const { m, db } = await M, b = db.raw.prepare('SELECT b.*, s.tz FROM bk b JOIN bk_set s ON s.coach = b.coach WHERE id = ?').get(id); db.raw.prepare('UPDATE bk SET t0 = ?, t1 = ?, dy = ?, at = ? WHERE id = ?').run(b.t0 + s, b.t1 + s, m.dayOf(b.tz, b.t0 + s), now(), id); },
    async charge() { const { m, db } = await M; await m.bkCharge(env(db, 0)); },
    async all() { const { db } = await M; return db.raw.prepare('SELECT id, cl, t0, t1, dy AS d, st FROM bk ORDER BY cr, id').all(); },
    async bal(id) { const { db } = await M; return db.raw.prepare('SELECT COALESCE(SUM(d), 0) AS s FROM bk_led WHERE cl = ?').get(id).s; },
  };
}
module.exports = { make: () => (process.env.API_DIR ? real(path.resolve(process.env.API_DIR)) : mock()), dayOf, addD, utc };
