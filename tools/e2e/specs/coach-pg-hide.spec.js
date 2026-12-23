// 23.12: what the client does while her phone talks to the server journal (/api/pg/*) must not be lost (JKhide / JKshow / JKsy in program-journal.js).
// Checks: a delete during a background request (also a failed one) and during another delete on its way; a second move while the first is on its way (the date went back, «Тренер переніс» toast);
// the server refuses twice («stale») → waits for the next sync; deleted workouts put back (same link, a new link) stay and are shown on the server again, a later delete hides them again; storage full. No page errors.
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
const move = async (m, id, d) => { await m.act('pedit', id); await H.setDate(m, d); await m.act('psave'); };
const TOAST = /Тренер (переніс|оновив|видалив)/;
const kx = (g, p) => g.w.get(p.cpid).kx || 0;
const mv2 = async (m, id, d) => { await m.act('pswap', id); await m.evaluate(d => { document.querySelector('#pswapd').value = d; }, d); await m.act('pmovego'); };
const dateOf = async (m, w) => (await cop(m)).find(p => p.cpid === w).date;
const mineN = async m => (await plans(m)).filter(p => !p.who && p.cpid).length;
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
const settle = async m => { await m.waitForTimeout(6000); await sync(m); await m.waitForTimeout(4000); };
const T = (n, f) => test(n, async ({ phone, api }) => {
  test.setTimeout(200000);
  const s = await setup(phone, api); await f(s, api);
  expect(s.c.errs).toEqual([]); expect(s.m.errs).toEqual([]);
});
// the server changes the workout just before the first two client ops of this kind arrive → «stale» twice
const refuse2 = (api, g, w, op) => { const h0 = api.handle, st = { n: 0 }; api.handle = (p, b, u) => { if (st.n < 2 && p === E && b.ops.some(o => o.op === op)) { st.n++; const r = g.w.get(w); r.cdn ??= r.v; r.cbn = r.v = ++g.n; } return h0(p, b, u); }; return st; };

T('a delete during a background request reaches the server; also when that request fails', async ({ m, g, K }, api) => {
  api.slow = { [L]: 4000 }; await sync(m); await m.waitForTimeout(800);
  await del(m, K[0].id);
  await expect.poll(() => kx(g, K[0]), { timeout: 20000 }).toBe(1);
  await expect.poll(() => queue(m)).toEqual([]);
  api.slow = { [L]: 3000 }; const h0 = api.handle;
  api.handle = (p, b, u) => p === L && u === m.uid ? [503, { error: 'busy' }] : h0(p, b, u);
  await sync(m); await m.waitForTimeout(500); await del(m, K[1].id); await m.waitForTimeout(4000);
  expect(await queue(m), 'waits').toEqual([K[1].cpid]);
  api.slow = {}; api.handle = h0; await sync(m);
  await expect.poll(() => kx(g, K[1]), { timeout: 15000 }).toBe(1);
  await expect.poll(() => queue(m)).toEqual([]);
});
T('a second delete while the first is on its way', async ({ m, g, K }, api) => {
  api.slow = { [E]: 4000 }; await del(m, K[0].id); await m.waitForTimeout(1500); await del(m, K[1].id);
  await expect.poll(() => [kx(g, K[0]), kx(g, K[1])], { timeout: 25000 }).toEqual([1, 1]);
  await expect.poll(() => queue(m), { timeout: 10000 }).toEqual([]);
});
T('a delete refused twice waits for the next sync', async ({ m, g, K }, api) => {
  const st = refuse2(api, g, K[0].cpid, 'hide');
  await del(m, K[0].id);
  await expect.poll(() => st.n, { timeout: 15000 }).toBe(2); await m.waitForTimeout(1000);
  expect(await queue(m)).toEqual([K[0].cpid]);
  await sync(m);
  await expect.poll(() => kx(g, K[0]), { timeout: 15000 }).toBe(1);
  await expect.poll(() => queue(m)).toEqual([]);
});
for (const how of ['swap', 'editor']) T('a second move while the first is on its way: the last date stays (' + how + ')', async ({ m, g, K }, api) => {
  const w = K[0].cpid, d1 = free(K, add(K[K.length - 1].date, 1)), d2 = add(d1, 1), go = how === 'swap' ? mv2 : move;
  await go(m, K[0].id, d1); await m.waitForTimeout(300);
  api.slow = { [E]: 4000 }; await sync(m); await m.waitForTimeout(1500);
  expect(g.w.get(w).kd || null, 'still on its way').toBe(null);
  await go(m, K[0].id, d2); await m.waitForTimeout(5000); api.slow = {};
  await expect.poll(() => g.w.get(w).kd, { timeout: 20000 }).toBe(d2);
  await sync(m); await m.waitForTimeout(2500);
  expect(await dateOf(m, w)).toBe(d2); expect(g.w.get(w).kd).toBe(d2);
  expect(await m.txt('body')).not.toMatch(TOAST);
});
T('a move refused twice is not undone', async ({ m, g, K }, api) => {
  const w = K[0].cpid, d1 = free(K, add(K[K.length - 1].date, 1)), st = refuse2(api, g, w, 'mv');
  await mv2(m, K[0].id, d1); await sync(m);
  await expect.poll(() => st.n, { timeout: 15000 }).toBe(2); await m.waitForTimeout(1000);
  await sync(m);
  await expect.poll(() => g.w.get(w).kd, { timeout: 15000 }).toBe(d1);
  await sync(m); await m.waitForTimeout(2500);
  expect(await dateOf(m, w)).toBe(d1);
});
for (const how of ['same link', 'new link']) T('deleted workouts put back stay (' + how + '), a later delete hides again', async ({ c, m, g, K }, api) => {
  const ws = (await plans(c)).find(p => p.wsid).wsid;
  for (const p of K) await del(m, p.id);
  await expect.poll(() => K.map(p => kx(g, p)), { timeout: 25000 }).toEqual(K.map(() => 1));
  let id = ws;
  if (how === 'new link') { id = 'TNEW00001'; api.kv.set('mp:' + id, { ...api.kv.get('mp:' + ws) }); }
  await m.open('x' + id); await m.waitForTimeout(2500);
  if (how === 'same link') await m.locator('#sheetBody [data-a=rdback]').tap();
  await expect.poll(() => mineN(m)).toBe(K.length);
  await expect.poll(() => K.map(p => kx(g, p)), { timeout: 20000 }).toEqual(K.map(() => 0));
  await sync(m); await m.waitForTimeout(4000); await sync(m); await m.waitForTimeout(2500);
  expect(await mineN(m), 'still in the calendar').toBe(K.length);
  expect(await queue(m)).toEqual([]);
  expect((await cop(m)).every(p => p.pgk.s === 1 && p.pgk.dv != null), 'linked to the journal again').toBe(true);
  const p0 = (await cop(m))[0]; await del(m, p0.id);
  await expect.poll(() => kx(g, p0), { timeout: 15000 }).toBe(1);
  await sync(m); await m.waitForTimeout(2500);
  expect(await mineN(m)).toBe(K.length - 1);
});
T('deleted while the journal is busy, then the same workouts come in a second program: they stay', async ({ c, m, g, K }, api) => {
  const ws = (await plans(c)).find(p => p.wsid).wsid;
  api.pgBusy = true;
  for (const p of K) await del(m, p.id);
  await m.waitForTimeout(1500);
  expect((await queue(m)).length, 'the deletes wait').toBe(K.length);
  const id2 = 'Q' + g.id.slice(1), old = api.kv.get('mp:' + ws);
  // B has more changes at first; the late «hide» would make A the bigger one again
  const g2 = { ...g, id: id2, n: g.n + 1, w: new Map([...g.w].map(([w, r]) => [w, { w, d: r.d, b: r.b, x: 0, v: 1, o: r.o }])), ev: [], q: new Map() };
  api.pg.set(id2, g2);
  // the pack is "Wz" + raw deflate in base64url
  const z = require('zlib'), txt = z.inflateRawSync(Buffer.from(old.plan.w.slice(2), 'base64url')).toString();
  expect(txt).toContain(g.id);
  const plan = { ...old.plan, w: 'Wz' + z.deflateRawSync(txt.split(g.id).join(id2)).toString('base64url') };
  api.kv.set('mp:TNEW00002', { ...old, plan });
  api.pgBusy = false;
  await m.open('xTNEW00002');
  await expect.poll(() => mineN(m)).toBe(K.length);
  await m.waitForTimeout(5000); await sync(m); await m.waitForTimeout(3000); await sync(m); await m.waitForTimeout(2500);
  expect(await mineN(m), 'still in the calendar').toBe(K.length);
  expect(await queue(m)).toEqual([]);
});
T('storage full: the delete still reaches the server', async ({ m, g, K }) => {
  await m.evaluate(() => { const f = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'tb_pgq') throw new DOMException('full', 'QuotaExceededError'); return f.call(this, k, v); }; });
  await del(m, K[0].id);
  await expect.poll(() => kx(g, K[0]), { timeout: 15000 }).toBe(1);
});
