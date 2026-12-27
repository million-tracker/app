// Client booking on the test server (/api/bk/*, app docs/zones/coach-client.md «Booking»). Two engines with one interface { call(op, body, uid, name, coach), shift(id, sec), charge(), row(id) }:
//  mock()     — a small in-memory stand-in: the same answers and rules the app relies on, simplified. Two memberships side by side as there: lessons (tot, until, ledger) and unlimited (uu); the price of a booking is fixed at its first charge, its cancel hours (cut) when it is made;
//  real(dir)  — the real Worker module on SQLite, when API_DIR=<checkout of the private api repository> is set: `API_DIR=../api npx playwright test booking`. Its code is never copied here.
const path = require('path');
const DAY = 86400, now = () => Math.floor(Date.now() / 1000);
const DF = {};
const parts = (tz, s) => { const f = DF[tz] || (DF[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })); const p = {}; for (const x of f.formatToParts(new Date(s * 1000))) p[x.type] = x.value; return p; };
const dayOf = (tz, s) => { const p = parts(tz, s); return `${p.year}-${p.month}-${p.day}`; };
const addD = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY * 1000).toISOString().slice(0, 10);
function utc(tz, d, hm) { const w = Date.parse(`${d}T${hm}:00Z`) / 1000, sh = s => { const p = parts(tz, s); return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`) / 1000 - s; }; return w - sh(w - sh(w)); }

function mock() {
  const sets = new Map(), cls = new Map(), bks = new Map(), ords = new Map(), clr = new Map(), kv = { to: null };
  let n = 0;
  const id = p => (p + String(++n).padStart(11, '0')).slice(0, 12), E = (e, s = 400, x) => [s, { error: e, ...x }];
  const EVER = '9999-12-31', today = c => dayOf((sets.get(c.coach) || {}).tz || 'Europe/Kyiv', now()), sum = (L, f = () => 1) => L.filter(f).reduce((s, x) => s + x.d, 0);
  // the ledger: balance = sum of the rows; settle() writes the difference between what the status costs and what is written already
  const led = (c, d, k, ref) => { c.led.push({ n: ++n, cl: c.id, d, k, ref: ref || null, at: now() }); };
  const free = b => b.pr == null ? (cls.get(b.cl).uu || '') >= b.d : b.pr === 0;
  const settle = b => { const c = cls.get(b.cl), pay = ['d', 'n', 'l'].includes(b.st); if (pay) b.pr ??= free(b) ? 0 : 1; const w = pay ? -b.pr : 0, h = sum(c.led, l => l.ref === b.id); if (w !== h) led(c, w - h, w < h ? 'bk' : 'ref', b.id); b.at = now(); };
  const bal = c => sum(c.led);
  const pend = c => [...bks.values()].filter(b => b.cl === c.id && b.st === 'b' && b.d > (c.uu || '')).length;
  // while the unlimited one lasts, tot reads 0 and until its end; the lessons are in lim
  const mb = c => { const on = (c.uu || '') >= today(c); return { bal: bal(c), pend: pend(c), tot: on ? 0 : c.tot, until: on ? (c.uu === EVER ? null : c.uu) : c.until, uu: c.uu, lim: { tot: c.tot, until: c.until }, pk: c.pk }; };
  const max = (...L) => L.filter(Boolean).sort().pop() || null;
  const D0 = nm => ({ on: 0, tz: 'Europe/Kyiv', len: 60, cut: 12, wd: {}, off: [], packs: [], how: '', nm, v: 0 });
  const co = c => ({ id: c.id, ci: c.ci, nm: c.nm, ck: c.ck, to: c.client ? 1 : 0, ...mb(c), at: c.at });
  const kl = c => ({ id: c.id, ...mb(c) });
  const bo = b => ({ id: b.id, cl: b.cl, t0: b.t0, t1: b.t1, d: b.d, st: b.st, by: b.by, cut: b.cut, at: b.at });
  const grid = (s, d) => s.off.includes(d) ? [] : (s.wd[new Date(d + 'T00:00:00Z').getUTCDay() || 7] || []).flatMap(([a, b]) => { const m = x => +x.slice(0, 2) * 60 + +x.slice(3), L = []; for (let t = m(a); t + s.len <= m(b); t += s.len) L.push(utc(s.tz, d, String(t / 60 | 0).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'))); return L; });
  const busy = (coach, t0, t1) => [...bks.values()].some(b => b.coach === coach && ['b', 'd', 'n', 'f'].includes(b.st) && b.t0 < t1 && b.t1 > t0);
  const add = (c, s, until, pk, ref) => { if (s) { c.tot = Math.max(s, bal(c) + s); c.until = until; } else c.uu = until || EVER; led(c, s, 'pay', ref); c.pk = pk; c.at = now(); };
  function call(op, body, uid, name, coach) {
    const N = now();
    if (['set', 'invite', 'mark', 'order', 'pay', 'use', 'adj', 'drop', 'clear'].includes(op) && !coach) return E('coach', 403);
    if (op === 'state') {
      const s = sets.get(uid), f = x => !body.since || x.at >= body.since, live = c => c.st;
      const mine = [...cls.values()].filter(c => c.client === uid && live(c));
      return { ok: true, now: N - 1, me: mine.map(c => { const t = sets.get(c.coach); return { cl: c.id, coach: t.nm, on: t.on, ...kl(c), id: undefined, packs: t.packs, how: t.how, cut: t.cut, len: t.len, tz: t.tz, bk: [...bks.values()].filter(b => b.cl === c.id && b.k0 === c.k0 && f(b)).map(bo), ord: [...ords.values()].filter(x => x.cl === c.id && x.k0 === c.k0 && f(x)) }; }),
        coach: s ? { act: coach ? 1 : 0, set: s, clr: clr.get(uid) || '', cl: [...cls.values()].filter(c => c.coach === uid && live(c)).map(co), bk: [...bks.values()].filter(b => b.coach === uid && f(b)).map(bo), ord: [...ords.values()].filter(x => cls.get(x.cl).coach === uid && f(x)), led: [...cls.values()].filter(c => c.coach === uid && live(c)).flatMap(c => c.led).filter(f) } : null };
    }
    if (op === 'set') { const s = sets.get(uid) || D0(name), p = body.set; if (!p) return { ok: true, set: s }; if (p.v !== undefined && p.v !== s.v) return E('stale', 409, { set: s }); sets.set(uid, { ...s, ...JSON.parse(JSON.stringify(p)), v: s.v + 1 }); return { ok: true, set: sets.get(uid) }; }
    if (op === 'clear') { clr.set(uid, dayOf(sets.get(uid).tz, N)); return { ok: true, clr: clr.get(uid) }; }
    if (op === 'invite') {
      if (!/^k[a-z0-9]{6,20}$/.test(body.ci || '')) return E('ci');
      sets.has(uid) || sets.set(uid, { ...D0(name), v: 1 });
      let c = [...cls.values()].find(x => x.coach === uid && x.ci === body.ci && x.st);
      if (!c) { const i = body.init || {}; c = { id: id('C'), ck: id('K').slice(0, 10), coach: uid, client: null, ci: body.ci, nm: body.nm, st: 1, k0: 0, led: [], tot: i.tot || (i.left > 0 ? i.left : null), until: i.tot === 0 ? null : i.until || null, uu: i.tot === 0 ? i.until || EVER : null, pk: i.pk || null, q: new Set(), at: N }; if (i.tot !== 0 && i.left) led(c, i.left, 'init'); cls.set(c.id, c); }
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
      const out = x => ({ ok: true, id: b.id, st: b.st, inf: free(b) ? 1 : 0, ...x, cl: v(c) });
      if (op === 'mark') {
        const to = b.st === 'l' && body.st === 'f' ? 'c' : body.st; if (b.st === to || (b.st === 'c' && body.st === 'f')) return out({ dup: 1 });
        if (b.st === 'b' && b.t0 > N) return E('early', 409, { st: b.st }); if (['c', 'x'].includes(b.st) || (b.st === 'l' && body.st !== 'f')) return E('state', 409, { st: b.st }); b.st = to; settle(b); return out();
      }
      if (b.st !== 'b') return (me === 'c' ? b.st === 'x' : 'cl'.includes(b.st)) ? out({ dup: 1 }) : E('state', 409, { st: b.st }); if (me === 'k' && b.t0 <= N) return E('past');
      const st = me === 'c' ? 'x' : b.t0 - N >= b.cut * 3600 ? 'c' : 'l'; if (st === 'l' && !body.late) return E('late', 409, { cut: b.cut, inf: free(b) ? 1 : 0 });
      b.st = st; settle(b); return out();
    }
    if (op === 'order') {
      const x = ords.get(body.id); if (!x) return E('no order'); const c = cls.get(x.cl), to = body.ok ? 'p' : 'x'; if (c.coach !== uid) return E('not yours', 403);
      if (x.st !== 'w') { // the client has chosen another membership since: rep = the order that waits now, else the one that replaced this
        const w = x.rp && ([...ords.values()].find(y => y.cl === c.id && y.st === 'w') || ords.get(x.rp)), rep = w ? { rep: { id: w.id, pack: w.pack, st: w.st } } : {};
        return x.st === to ? { ok: true, id: x.id, st: to, dup: 1, ...rep, cl: co(c) } : E('state', 409, { st: x.st, ...rep });
      }
      x.st = to; x.at = N;
      if (body.ok) { // unlimited adds its days after the unlimited in force; lessons get days counted from its end too, never less than they had; lessons left without an end keep it
        const p = x.pack, u = p.days ? addD(max(today(c), c.uu === EVER ? '' : c.uu), p.days) : null;
        add(c, p.s, !p.s ? (c.uu === EVER || !u ? null : u) : !u || c.uu === EVER || (c.tot !== null && !c.until && bal(c) > 0) ? null : max(c.until, u), p.id, x.id);
      }
      return { ok: true, id: x.id, st: to, cl: co(c) };
    }
    const c = cls.get(body.cl); if (!c) return E('no client'); const me = c.coach === uid ? 'c' : c.client === uid ? 'k' : ''; if (!me) return E('not yours', 403); if (!c.st) return E('ended');
    const s = sets.get(c.coach), v = me === 'c' ? co : kl;
    if (op === 'slots') { const td = dayOf(s.tz, N), days = []; for (let i = 0, d = body.from < td ? td : body.from; i < body.days; i++, d = addD(d, 1)) { if (me === 'k' && d > addD(td, 60)) break; days.push({ d, t: grid(s, d).filter(t => t > N && !busy(c.coach, t, t + s.len * 60)) }); } return { ok: true, on: s.on, tz: s.tz, len: s.len, cut: s.cut, days: s.on || me === 'c' ? days : [] }; }
    if (op === 'books') { // the coach: several times at once
      if (me !== 'c') return E('not yours', 403); const T = [...new Set(body.ts)].sort((x, y) => x - y), of = t => [...bks.values()].find(b => b.cl === c.id && b.t0 === t && b.st === 'b');
      for (const t0 of T) if (t0 > N && !busy(c.coach, t0, t0 + s.len * 60)) { const b = { id: id('B'), coach: c.coach, cl: c.id, t0, t1: t0 + s.len * 60, d: dayOf(s.tz, t0), st: 'b', by: 'c', cut: s.cut, k0: c.k0, at: N }; bks.set(b.id, b); }
      return { ok: true, done: T.filter(of).map(t0 => ({ id: of(t0).id, t0, t1: of(t0).t1, cut: of(t0).cut })), bad: T.filter(t => !of(t)).map(t0 => ({ t0, error: t0 <= N ? 'past' : 'taken' })), cl: v(c) };
    }
    if (op === 'book') {
      const t0 = body.t0, t1 = t0 + s.len * 60, d = dayOf(s.tz, t0);
      const own = [...bks.values()].find(b => b.cl === c.id && b.t0 === t0 && b.st === 'b'); if (own) return { ok: true, id: own.id, t0, t1, st: 'b', cut: own.cut, dup: 1, cl: v(c) }; // also when it has begun or the calendar is closed since
      if (t0 <= N) return E('past');
      if (me === 'k') { if (!s.on) return E('closed'); if (!grid(s, d).includes(t0)) return E('slot'); }
      if (busy(c.coach, t0, t1)) return E('taken', 409);
      if (me === 'k' && !((c.uu || '') >= d)) { const has = bal(c) - pend(c) >= 1; if (!has && !((c.uu || '') >= today(c))) return E('balance', 409, { bal: bal(c), pend: pend(c) }); if (!has || (c.until && c.until < d)) return E('until', 409, { until: max(has ? c.until : '', c.uu) }); }
      const b = { id: id('B'), coach: c.coach, cl: c.id, t0, t1, d, st: 'b', by: me, cut: s.cut, k0: c.k0, at: N }; bks.set(b.id, b); return { ok: true, id: b.id, t0, t1, st: 'b', cut: b.cut, ...(t0 - N < s.cut * 3600 ? { late: 1 } : {}), cl: v(c) };
    }
    if (op === 'buy') { const p = s.packs.find(x => x.id === body.pack); if (!s.on) return E('closed'); if (!p) return E('pack'); const oi = id('O'); for (const x of ords.values()) if (x.cl === c.id && x.st === 'w') { if (JSON.stringify(x.pack) === JSON.stringify(p)) return { ok: true, ord: x, how: s.how, dup: 1 }; x.st = 'x'; x.rp = oi; x.at = N; } const x = { id: oi, cl: c.id, k0: c.k0, pack: { ...p }, st: 'w', at: N }; ords.set(x.id, x); return { ok: true, ord: x, how: s.how }; }
    if (op === 'leave' || op === 'drop') {
      const L = [...bks.values()].filter(b => b.cl === c.id && b.st === 'b' && b.t0 > N), late = L.filter(b => b.t0 - N < b.cut * 3600), fee = late.filter(b => !free(b)).length;
      if (op === 'leave' && late.length && !body.late) return E('late', 409, { cut: Math.max(...late.map(b => b.cut)), n: fee || late.length, inf: fee ? 0 : 1 });
      L.forEach(b => { b.st = op === 'drop' ? 'x' : late.includes(b) ? 'l' : 'c'; settle(b); }); ords.forEach(x => x.cl === c.id && x.st === 'w' && ((x.st = 'x'), (x.at = N)));
      op === 'drop' ? (c.st = 0) : ((c.client = null), c.k0++, (c.ck = id('K').slice(0, 10))); return { ok: true };
    }
    if (!/^[A-Za-z0-9_-]{4,32}$/.test(body.q || '')) return E('q'); if (c.q.has(body.q)) return { ok: true, dup: 1, cl: co(c) };
    c.at = N;
    if (op === 'pay') add(c, body.s, body.until || null, body.pk);
    else if (op === 'adj') { // dl = change of the balance; until belongs to the part named by tot (a number or null = lessons); uu = the unlimited one, null ends it
      const nul = v => (v === null || v === '' ? null : v);
      if (body.uu !== undefined) c.uu = nul(body.uu);
      if (body.tot === 0) c.uu = body.until || EVER; else { if (body.tot !== undefined) c.tot = body.tot; if (body.until !== undefined) { if (body.tot === undefined && (c.uu || '') >= today(c)) c.uu = body.until || EVER; else c.until = nul(body.until); } }
      led(c, body.dl != null ? body.dl : body.left != null ? body.left - bal(c) : 0, 'adj');
    }
    else if (op === 'use') { // one workout = one booking of the day; «do not charge» of the coach is stronger
      const rk = ['b', 'd', 'n', 'l', 'f'], b = [...bks.values()].filter(b => b.cl === c.id && b.d === body.d && (rk.includes(b.st) || (b.st === 'c' && b.pr != null)) && !c.led.some(l => l.k === 'use' && l.ref === b.id)).sort((x, y) => (x.t0 > N + 3600) - (y.t0 > N + 3600) || (rk.indexOf(x.st) + 6) % 6 - (rk.indexOf(y.st) + 6) % 6 || x.t0 - y.t0)[0];
      c.q.add(body.q); let inf;
      if (b) { if ('bn'.includes(b.st)) b.st = 'd'; settle(b); led(c, 0, 'use', b.id); inf = b.pr === 0; } else { inf = (c.uu || '') >= body.d; led(c, inf ? 0 : -1, 'use', body.d); }
      return { ok: true, ...(b ? { bk: b.id, st: b.st } : {}), inf: inf ? 1 : 0, cl: co(c) };
    }
    else return E('not found', 404);
    c.q.add(body.q); return { ok: true, cl: co(c) };
  }
  return { call, kv, all: () => [...bks.values()], bal: id => bal(cls.get(id)), shift(id, s) { const b = bks.get(id); b.t0 += s; b.t1 += s; b.d = dayOf(sets.get(b.coach).tz, b.t0); b.at = now(); }, charge() { for (const b of bks.values()) if (b.st === 'b' && b.t1 <= now()) { b.st = 'd'; settle(b); } } };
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
