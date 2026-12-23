// 23.12 (owner: «Обмеження синхронізації десятьма програмами»): the client's phone reads every changed program, not only the 10 with the most changes (JKsy in program-journal.js).
// Checks: 11 programs, the newest has the fewest changes: coach move → client, client move / delete / finished workout → server; 71 programs under the server limit of 60 requests a minute:
// the calendar's program first, no 429, the rest in the next passes, a break in the middle keeps what was read; a list cut by the server (old and new) is not «the program is gone».
// QA: two swapped dates when only one program was read: no «you already have your own plan» message; more missing programs than one sync asks for; a delete in a program that is not claimed yet. No page errors.
const { test, expect } = require('../fixtures');
const H = require('../helpers');
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const relaunch = async p => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const sync = p => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const add = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const MON = (() => { const d = new Date(H.today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d.toISOString().slice(0, 10); })();
const E = '/api/pg/edit', L = '/api/pg/list';
const queue = m => m.evaluate(() => JSON.parse(localStorage.getItem('tb_pgq') || '[]').map(x => x[1]));
const cop = async m => (await plans(m)).filter(p => !p.who && p.pgk).sort((a, b) => a.date < b.date ? -1 : 1);
const free = (P, from) => { for (let i = 0; ; i++) { const d = add(from, i); if (!P.some(p => p.date === d)) return d; } };
const del = async (m, id) => { await m.act('pedit', id); await m.act('pdel'); await m.act('pdel'); };
const kx = (g, p) => g.w.get(p.cpid).kx || 0;
const mv2 = async (m, id, d) => { await m.act('pswap', id); await m.evaluate(d => { document.querySelector('#pswapd').value = d; }, d); await m.act('pmovego'); };
const dateOf = async (m, w) => (await cop(m)).find(p => p.cpid === w).date;
async function setup(phone, api) {
  const c = await phone({ first: 'Андрій', coach: true, ls: { 'cs:cl': JSON.stringify([{ n: 'Максим', at: Date.now() - 864e5 }]) } });
  await c.open();
  const m = await phone({ first: 'Максим', un: 'max_z' }); await m.open();
  await c.act('clcardh', 'Максим'); await c.act('shask', 'Максим'); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200); await c.act('close');
  await c.act('clcardh', 'Максим'); await c.act('clgen', 'Максим'); await c.waitForTimeout(600);
  await c.act('gsex', 'm'); await c.act('glvl', '0'); await c.act('ggoal', 'mass'); await c.act('gweeks', '1'); await c.act('gst', MON); await c.act('gshow'); await c.waitForTimeout(500);
  await c.act('gmake', 'send');
  await expect.poll(() => c.txt('#sheetBody'), { timeout: 30000 }).toMatch(/Програма готова/);
  await c.act('close');
  await expect.poll(() => api.pg.size).toBe(1);
  const g = [...api.pg.values()][0];
  await relaunch(m);
  await expect.poll(async () => { const K = await cop(m); return K.length > 2 && K.every(p => p.pgk.s === 1 && p.pgk.dv != null); }, { timeout: 20000 }).toBe(true);
  await m.waitForTimeout(2500);
  return { c, m, g, K: await cop(m) };
}
const read = m => m.evaluate(() => Object.values(JSON.parse(localStorage.getItem('tb_pgs') || '{}')).filter(s => s.n > 0).length);
// n old programs of the same client with more changes than the new one; role 'c' = programs this person made as a coach
const fill = (api, g, n, at = -9e5, role = 'k', me = g.client) => {
  const b = [...g.w.values()][0].b;
  for (let i = 0; i < n; i++) {
    const id = (role === 'k' ? 'F' : 'G') + String(i).padStart(11, '0'), w = 'old' + role + i;
    api.pg.set(id, { id, coach: role === 'k' ? g.coach : me, client: role === 'k' ? me : null, nm: 'old', cn: 'A', ck: 'Kold00000', n: 50 + i, at: g.at + at, w: new Map([[w, { w, d: '2026-11-01', b, x: 0, v: 1, o: 0, dn: 'h' + i, dnn: 2 }]]), ev: [], q: new Map() });
  }
};
// as the server: 60 requests a minute per person, 20 of them writes
const limit = (api, uid) => {
  const h0 = api.handle, st = { bad: 0 }, T = [], W = [];
  api.handle = (p, b, u) => {
    if (u !== uid) return h0(p, b, u);
    const t = Date.now(), wr = /^\/api\/pg\/(edit|claim)/.test(p), n = L => L.filter(x => t - x < 6e4).length;
    if (n(T) >= 60 || (wr && n(W) >= 20)) { st.bad++; return [429, { error: 'slow down' }]; }
    T.push(t); wr && W.push(t);
    return h0(p, b, u);
  };
  return st;
};
const T = (n, f) => test(n, async ({ phone, api }) => {
  test.setTimeout(300000);
  const s = await setup(phone, api); await f(s, api);
  expect(s.c.errs).toEqual([]); expect(s.m.errs).toEqual([]);
});

T('11 programs: the newest one works both ways', async ({ c, m, g, K }, api) => {
  fill(api, g, 10); await sync(m);
  await expect.poll(() => read(m), { timeout: 20000 }).toBe(11);
  const d0 = free(K, add(K[K.length - 1].date, 1)), d1 = add(d0, 1);
  await mv2(c, K[0].cpid, d0); await expect.poll(() => g.w.get(K[0].cpid).d, { timeout: 15000 }).toBe(d0);
  await sync(m); await expect.poll(() => dateOf(m, K[0].cpid), { timeout: 15000 }).toBe(d0);
  await mv2(m, K[1].id, d1); await sync(m);
  await expect.poll(() => g.w.get(K[1].cpid).kd, { timeout: 15000 }).toBe(d1);
  await sync(c); await expect.poll(async () => (await plans(c)).find(p => p.id === K[1].cpid).date, { timeout: 15000 }).toBe(d1);
  await del(m, K[2].id); await expect.poll(() => kx(g, K[2]), { timeout: 15000 }).toBe(1);
  await expect.poll(() => queue(m)).toEqual([]);
  await m.act('pstart', K[0].id); await m.waitForTimeout(800); await m.act('help', 'x');
  const k0 = (await H.cards(m))[0]; await H.openCard(m, k0); await m.act('sck', k0 + ':0'); await m.act('restskip');
  await H.finish(m); await m.act('close'); await sync(m);
  await expect.poll(() => g.w.get(K[0].cpid).dn || null, { timeout: 15000 }).toBeTruthy();
});
T('71 programs: the one in the calendar first, no request is refused, the rest in the next passes; a break keeps what was read', async ({ m, g, K }, api) => {
  await m.waitForTimeout(1000); fill(api, g, 70, 9e5);
  const lim = limit(api, m.uid), d1 = free(K, add(K[K.length - 1].date, 1)), w = K[0].cpid;
  { const r = g.w.get(w), n = api.pgEv(g, w, 'c', 'set', { d: d1, f: r.d }); r.cbn ??= r.v; r.d = d1; r.v = r.cdn = n; }
  await del(m, K[2].id);
  await expect.poll(() => kx(g, K[2]), { timeout: 15000 }).toBe(1);
  await expect.poll(() => dateOf(m, w), { timeout: 15000 }).toBe(d1);
  await expect.poll(() => read(m), { timeout: 15000 }).toBeGreaterThan(20);
  const r1 = await read(m); expect(r1).toBeLessThan(40);
  // the next pass comes by itself in 40 s; its 6th get fails
  let n = 0; const h1 = api.handle;
  api.handle = (p, b, u) => p === '/api/pg/get' && u === m.uid && ++n === 6 ? [503, { error: 'busy' }] : h1(p, b, u);
  await expect.poll(() => read(m), { timeout: 60000 }).toBeGreaterThan(r1 + 3);
  expect(await read(m)).toBeLessThan(r1 + 6);
  api.handle = h1; await m.waitForTimeout(45000);
  await sync(m); await expect.poll(() => read(m), { timeout: 20000 }).toBeGreaterThan(r1 + 25);
  await expect.poll(() => read(m), { timeout: 100000 }).toBe(71);
  expect(lim.bad, '429').toBe(0);
  const n1 = api.pgLog.length; await sync(m); await m.waitForTimeout(3000);
  expect(api.pgLog.slice(n1).filter(x => x.uid === m.uid && x.p === '/api/pg/get').length, 'nothing changed: nothing is read again').toBe(0);
});
for (const old of [1, 0]) T('a list cut by the server (' + (old ? 'old: 100 together' : '100 as the client') + '): the program is not «gone»', async ({ m, g, K }, api) => {
  api.pgOldList = !!old; fill(api, g, 100, 9e5, old ? 'c' : 'k', m.uid);
  const d1 = free(K, add(K[K.length - 1].date, 1)), w = K[0].cpid, N = K.length, at = g.at;
  { const r = g.w.get(w), n = api.pgEv(g, w, 'c', 'set', { d: d1, f: r.d }); r.cbn ??= r.v; r.d = d1; r.v = r.cdn = n; g.at = at; }
  await sync(m); await expect.poll(() => dateOf(m, w), { timeout: 20000 }).toBe(d1);
  // no answer for it: the link stays
  const h0 = api.handle; api.handle = (p, b, u) => p === '/api/pg/get' && b.id === g.id ? [503, { error: 'busy' }] : h0(p, b, u);
  await sync(m); await m.waitForTimeout(3000); api.handle = h0;
  expect((await cop(m)).length).toBe(N);
  expect(await m.evaluate(() => localStorage.getItem('tb_pgn'))).toBeNull();
  await sync(m); await m.waitForTimeout(1500);
  // really taken away → the link goes, as before
  g.client = 'other'; await sync(m);
  await expect.poll(async () => (await cop(m)).length, { timeout: 20000 }).toBe(0);
});
// a client's phone with n programs of one workout each (day i from Monday), without a coach phone
async function many(phone, api, n, s = 1, two = 0, rcv = 1) {
  const day = i => add(MON, i), id = i => 'N' + String(i).padStart(11, '0'), now = Date.now();
  const P = Array.from({ length: n }, (_, i) => ({ id: 'k' + i, date: day(i), name: 'T' + i, items: [{ x: 0, s: [[20, 10]] }], cpid: 'w' + i, ...(rcv ? { rcv: now - 9e5 } : {}), pgk: { i: id(i), k: 'Kkkkkkkk', s, ...(s ? { v: 1, dv: 1, bv: 1, d: day(i), t: now - 9e5 } : {}) } }));
  two && P.push({ ...P[n - 1], id: 'k' + n, cpid: 'w' + n, date: day(n), name: 'T' + n }); // a second workout of the last program
  const m = await phone({ first: 'Максим', ls: { 'cs:plans': JSON.stringify(P), tb_pgs: JSON.stringify(s ? Object.fromEntries(P.map((p, i) => [id(i), { n: 1, ws: ['w' + i], dn: [], gx: [], nw: {} }])) : {}) } });
  const at = Math.floor(now / 1000) - 5000, b = JSON.stringify({ n: 'T', i: [['Присідання', [[20, 10]]]] });
  for (let i = 0; i < n; i++) api.pg.set(id(i), { id: id(i), coach: 'c1', client: s ? m.uid : null, nm: 'p', cn: 'Андрій', ck: 'Kkkkkkkk', n: 1, at: at - i, w: new Map([['w' + i, { w: 'w' + i, d: day(i), b, x: 0, v: 1, o: 0 }]]), ev: [], q: new Map() });
  const g = i => api.pg.get(id(i));
  two && g(n - 1).w.set('w' + n, { w: 'w' + n, d: day(n), b, x: 0, v: 1, o: 1 });
  return { m, day, id, g, set: (i, d) => { const G = g(i), r = G.w.get('w' + i), t = G.at, n = (G.n++, G.n); r.cbn ??= r.v; r.d = d; r.v = r.cdn = n; G.ev.push({ n, w: 'w' + i, by: 'c', op: 'set', d: { d }, at: t }); }, date: async i => ((await plans(m)).find(p => p.cpid === 'w' + i) || {}).date };
}
for (const rcv of [1, 0]) test('two workouts of two programs change places, only the first program was read: no false message, both dates at the next sync' + (rcv ? '' : ' (copies from before 08.12, app restarted)'), async ({ phone, api }) => {
  const { m, day, set, date, id } = await many(phone, api, 2, 1, 0, rcv);
  set(0, day(1)); set(1, day(0));
  const h0 = api.handle; let bad = 0; api.handle = (p, b, u) => p === '/api/pg/get' && b.id === id(1) ? (bad++, [503, { error: 'busy' }]) : h0(p, b, u);
  await m.open(); await expect.poll(() => bad, { timeout: 20000 }).toBe(1); await m.waitForTimeout(1000);
  expect(await m.txt('body')).not.toMatch(/уже є свій план/);
  expect((await plans(m)).some(p => p.cfd), 'no conflict mark').toBe(false);
  api.handle = h0; if (rcv) await sync(m); else await m.open();
  await expect.poll(async () => [await date(0), await date(1)], { timeout: 15000 }).toEqual([day(1), day(0)]);
  expect(m.errs).toEqual([]);
});
test('12 new programs: a coach move onto the day of a program not claimed yet gives no false message', async ({ phone, api }) => {
  const { m, day, set, date } = await many(phone, api, 12, 0);
  set(0, day(11)); set(11, day(30));
  await m.open(); await expect.poll(async () => (await cop(m)).filter(p => p.pgk.s).length, { timeout: 20000 }).toBe(10); await m.waitForTimeout(1000);
  expect(await m.txt('body')).not.toMatch(/уже є свій план/); expect((await plans(m)).some(p => p.cfd)).toBe(false);
  await expect.poll(async () => { await sync(m); return [await date(0), await date(11)]; }, { timeout: 20000, intervals: [2500] }).toEqual([day(11), day(30)]);
  expect(m.errs).toEqual([]);
});
test('125 programs, the server lists 100: a change inside and outside the list arrives', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { m, day, set, date } = await many(phone, api, 125);
  set(3, day(200)); set(124, day(201));
  const lim = limit(api, m.uid);
  await m.open(); await expect.poll(() => date(3), { timeout: 20000 }).toBe(day(200));
  for (let i = 0; i < 2; i++) { await m.waitForTimeout(3000); await sync(m); }
  await expect.poll(() => date(124), { timeout: 15000 }).toBe(day(201));
  expect((await cop(m)).length, 'no link lost').toBe(125);
  expect(lim.bad).toBe(0); expect(m.errs).toEqual([]);
});
test('22 new programs: a delete in one that is not claimed yet reaches the server', async ({ phone, api }) => {
  const { m, g } = await many(phone, api, 22, 0, 1), cl = async () => (await cop(m)).filter(p => p.pgk.s).length;
  await m.open(); await expect.poll(cl, { timeout: 20000 }).toBe(10);
  await del(m, 'k22');
  for (const n of [20, 22]) { await expect.poll(async () => { await sync(m); return cl(); }, { timeout: 20000, intervals: [2000] }).toBeGreaterThanOrEqual(n); }
  await sync(m); await expect.poll(() => g(21).w.get('w22').kx || 0, { timeout: 15000 }).toBe(1);
  expect(await queue(m)).toEqual([]); expect(m.errs).toEqual([]);
});

// 23.12 (owner's note 4, «Исправь оба»): links lost before app #375 come back; a coach with more programs than the server lists reads all of them, in portions
for (const other of [0, 1]) test('a link lost before app #375 comes back by itself' + (other ? '' : ' (no other linked program)'), async ({ phone, api }) => {
  const at = Math.floor(Date.now() / 1000) - 5000, b = JSON.stringify({ n: 'T', i: [['Присідання', [[20, 10]]]] }), id = i => 'N' + String(i).padStart(11, '0'), day = i => add(MON, i), t = Date.now() - 9e5;
  const P = [0, 1, 2].map(i => ({ id: 'k' + i, date: day(i), name: 'T' + i, items: [{ x: 0, s: [[20, 10]] }], cpid: 'w' + i, rcv: t, ...(i === 1 && other ? { pgk: { i: id(1), k: 'Kkkkkkkk', s: 1, v: 1, dv: 1, bv: 1, d: day(1), t } } : {}) }));
  P[0].date = day(9); P[0].mv = t + 1e3; // her move made while the link was lost
  const m = await phone({ first: 'Максим', ls: { 'cs:plans': JSON.stringify(P), tb_pgn: JSON.stringify([[id(0), t], [id(2), t]]) } });
  [0, 1, 2].forEach(i => api.pg.set(id(i), { id: id(i), coach: 'c1', client: i === 2 ? 'other' : m.uid, nm: 'p', cn: 'Андрій', ck: 'Kkkkkkkk', n: 1, at, w: new Map([['w' + i, { w: 'w' + i, d: day(i), b, x: 0, v: 1, o: 0 }]]), ev: [], q: new Map() }));
  // the first read fails: the link is not given up
  const h0 = api.handle; let bad = 0; api.handle = (p, x, u) => p === '/api/pg/get' && x.id === id(0) && !bad++ ? [503, { error: 'busy' }] : h0(p, x, u);
  await m.open(); await expect.poll(() => bad, { timeout: 15000 }).toBeGreaterThan(0); await m.waitForTimeout(500); await m.open();
  await expect.poll(async () => (await cop(m)).map(p => p.cpid).includes('w0'), { timeout: 20000 }).toBe(true);
  await expect.poll(() => api.pg.get(id(0)).w.get('w0').kd, { timeout: 15000 }).toBe(day(9));
  expect((await plans(m)).length).toBe(3); expect((await plans(m)).find(p => p.cpid === 'w2').pgk).toBeUndefined();
  expect(await m.evaluate(() => JSON.parse(localStorage.getItem('tb_pgn')).map(x => x[0]))).toEqual([id(2)]);
  expect(m.errs).toEqual([]);
});
test('a program really taken by another person: one question, then the server is not asked', async ({ phone, api }) => {
  const t = Date.now() - 9e5, m = await phone({ first: 'М', ls: { 'cs:plans': JSON.stringify([{ id: 'k', date: MON, name: 'T', items: [{ x: 0, s: [[20, 10]] }], cpid: 'w', rcv: t }]), tb_pgn: JSON.stringify([['N00000000000', t]]) } });
  await m.open(); await expect.poll(() => api.pgLog.length, { timeout: 15000 }).toBe(1); await sync(m); await m.waitForTimeout(1500); await m.open(); await m.waitForTimeout(5000);
  expect(api.pgLog.map(x => x.p)).toEqual([L]); expect(m.errs).toEqual([]);
});
// a coach's phone with n programs, one workout each; off(i) = the day of its workout, days after MON
async function manyC(phone, api, n, off = () => 1) {
  const id = i => 'N' + String(i).padStart(11, '0'), t = Date.now() - 9e5, at = Math.floor(t / 1000), b = JSON.stringify({ n: 'T', i: [['Присідання', [[20, 10]]]] }), D = [add(MON, 1), add(MON, 3), add(MON, 5)];
  const P = Array.from({ length: n }, (_, i) => ({ id: 'w' + i, who: 'Кл' + i, date: add(MON, off(i)), name: 'T' + i, items: [{ x: 0, s: [[20, 10]] }], sent: t, pg: { i: id(i), w: 'w' + i, v: 1, k: 'Kkkkkkkk', d: add(MON, off(i)), h: 'zz' } }));
  const c = await phone({ first: 'Андрій', coach: true, ls: { 'cs:plans': JSON.stringify(P), 'cs:cl': JSON.stringify(P.map(p => ({ n: p.who, at: t }))) } });
  for (let i = 0; i < n; i++) api.pg.set(id(i), { id: id(i), coach: c.uid, client: 'z' + i, nm: 'p', cn: 'А', ck: 'Kkkkkkkk', n: 1, at: at - i, w: new Map([['w' + i, { w: 'w' + i, d: add(MON, off(i)), b, x: 0, v: 1, o: 0 }]]), ev: [], q: new Map() });
  await c.open(); await expect.poll(async () => (await plans(c)).filter(p => p.pg.h !== 'zz').length, { timeout: 60000 }).toBe(n);
  // every client moves the workout; the order of the list stays
  [...api.pg.values()].forEach((g, i) => { const w = 'w' + i, r = g.w.get(w), a = at - i; r.cdn ??= r.v; r.cbn ??= r.v; r.kd = D[1]; r.kdn = api.pgEv(g, w, 'k', 'mv', { d: D[1], f: D[0] }); g.at = a; });
  api.pgLog.length = 0;
  return { c, id, D, moved: async () => (await plans(c)).filter(p => p.date === D[1]).length };
}
// the 30 programs outside the server's list hold the workouts ahead, the others are past: they are read first
for (const old of [0, 1]) test('coach with 130 programs, the server lists 100' + (old ? ' (old server)' : '') + ': the moves outside the list arrive', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, id, D } = await manyC(phone, api, 130, i => i < 100 ? -9 : 1); api.pgOldList = !!old;
  api.pg.delete(id(129)); // removed on the server: asked once
  const lim = limit(api, c.uid), far = async () => (await plans(c)).filter(p => +p.id.slice(1) > 99 && p.date === D[1]).length;
  await c.open(); await expect.poll(far, { timeout: 20000 }).toBe(29);
  await sync(c); await c.waitForTimeout(3000);
  expect(api.pgLog.filter(x => x.p === '/api/pg/get').length, 'one portion').toBe(30);
  expect(lim.bad, '429').toBe(0);
  expect(api.pgLog.filter(x => x.body.id === id(129)).length).toBe(1);
  expect(c.errs).toEqual([]);
});
test('coach with 40 programs: his own move of a workout she moved goes first and waits for the answer', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, id, D, moved } = await manyC(phone, api, 40), w = 'w39', g = api.pg.get(id(39)), r = g.w.get(w), a = g.at;
  g.at = a + 1e3; await c.open(); await expect.poll(moved, { timeout: 20000 }).toBe(30);
  await mv2(c, w, D[2]); expect((await plans(c)).find(p => p.id === w).cmv, 'she moved it before').toBeGreaterThan(0);
  g.at = a; const n = api.pgLog.length; await c.open(); // now the last one of the list
  await expect.poll(() => r.d, { timeout: 20000 }).toBe(D[2]);
  const S = api.pgLog.slice(n), e = S.findIndex(x => x.p === E), k = S.findIndex(x => x.p === '/api/pg/get');
  expect(S[k].body.id).toBe(id(39)); expect(e).toBeGreaterThan(k); expect(S[e].body.ops[0].force).toBe(1);
  await expect.poll(moved, { timeout: 100000, intervals: [3000] }).toBe(39);
  expect((await plans(c)).find(p => p.id === w).date).toBe(D[2]);
  expect(c.errs).toEqual([]);
});
// QA of app #376: the link comes back after days, not minutes
async function lost(phone, api, plan, row, evs, more = 0) {
  const t = Date.now() - 9e5, b = JSON.stringify({ n: 'T', i: [['Присідання', [[20, 10]]]] }), id = 'N00000000000';
  const m = await phone({ first: 'М', ls: { 'cs:plans': JSON.stringify([{ id: 'k', date: MON, name: 'T', items: [{ x: 0, s: [[20, 10]] }], cpid: 'w', rcv: t, ...plan }]), tb_pgn: JSON.stringify([[id, t]]) } });
  const g = { id, coach: 'c1', client: m.uid, nm: 'p', cn: 'А', ck: 'Kkkkkkkk', n: 2, at: Math.floor(t / 1000), w: new Map([['w', { w: 'w', d: MON, b, x: 0, v: 1, o: 0, ...row }]]), ev: evs, q: new Map() }; api.pg.set(id, g);
  if (more) fill(api, { ...g, n: 1 }, more, 9e5);
  await m.open(); await expect.poll(async () => (await cop(m)).length, { timeout: 30000 }).toBe(1); await m.waitForTimeout(5000);
  expect(m.errs).toEqual([]); return { m, g, r: g.w.get('w'), p: (await plans(m)).find(p => p.cpid === 'w') };
}
for (const rcv of [1, 0]) test('lost link: she moved, the coach moved later: his date' + (rcv ? '' : ' (a copy without rcv)'), async ({ phone, api }) => {
  const t = Date.now() - 6e5, d = add(MON, 2), { r, p } = await lost(phone, api, { date: add(MON, 4), mv: t, ...(rcv ? {} : { rcv: undefined }) }, { d, v: 2, cdn: 2, cbn: 1 }, [{ n: 2, w: 'w', by: 'c', op: 'set', d: { d, f: MON }, at: Math.floor(t / 1000) + 200 }]);
  expect(p.date).toBe(d); expect(r.kd).toBeUndefined();
});
test('lost link: the coach moved, she moved later: her date goes to the server', async ({ phone, api }) => {
  const t = Date.now() - 6e5, d = add(MON, 4), { r, p } = await lost(phone, api, { date: d, mv: t }, { d: add(MON, 2), v: 2, cdn: 2, cbn: 1 }, [{ n: 2, w: 'w', by: 'c', op: 'set', d: { d: add(MON, 2), f: MON }, at: Math.floor(t / 1000) - 200 }]);
  expect(p.date).toBe(d); expect(r.kd).toBe(d);
});
test('lost link: a workout put back meanwhile stays, the server learns it (show); a link outside the cut list comes back', async ({ phone, api }) => {
  const { m, r, p } = await lost(phone, api, {}, { kx: 1, kxn: 2 }, [{ n: 2, w: 'w', by: 'k', op: 'hide', d: {}, at: 1 }], 101);
  expect(p.date).toBe(MON); await expect.poll(() => r.kx, { timeout: 15000 }).toBe(0);
  await sync(m); await m.waitForTimeout(2000); expect((await cop(m)).length).toBe(1);
});
test('coach with 130 programs: his move outside the list goes at once, though the portion is used up', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, id, D, moved } = await manyC(phone, api, 130, i => i < 100 ? -9 : 1), r = api.pg.get(id(101)).w.get('w101'), lim = limit(api, c.uid);
  await c.open(); await expect.poll(moved, { timeout: 20000 }).toBe(30); await c.waitForTimeout(1500);
  const n = api.pgLog.length; await mv2(c, 'w101', D[2]); await sync(c); // no link in this plan: JPr sends it
  await expect.poll(() => r.d, { timeout: 15000 }).toBe(D[2]);
  expect(api.pgLog.slice(n).filter(x => x.p === '/api/pg/get').length).toBeLessThan(4); expect(lim.bad).toBe(0); expect(c.errs).toEqual([]);
});
