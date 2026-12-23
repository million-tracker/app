// 23.12: a workout the coach deleted must leave the server journal (/api/pg/*) whatever happens at the same moment (JPdel / JPdq in program-journal.js).
// Checks: a second delete while the first is on its way; a delete right after an edit still on its way (the edit must not bring the workout back, on the server and at the client);
// «stale» twice → stays in the queue and goes with the next retry; a delete while the first put is on its way; a broken entry of the queue does not block it. No page errors.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const mine = async c => (await plans(c)).filter(p => p.who === 'Максим').sort((a, b) => a.date < b.date ? -1 : 1);
const queue = c => c.evaluate(() => JSON.parse(localStorage.getItem('tb_pgd') || '[]'));
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const sync = p => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const EDIT = '/api/pg/edit', PUT = '/api/pg/put';
const MON = (() => { const d = new Date(H.today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d.toISOString().slice(0, 10); })();

async function pair(phone) {
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Максим') });
  await c.open();
  const m = await phone({ first: 'Максим', un: 'max_del' });
  await m.open();
  await c.act('clcardh', 'Максим'); await c.act('shask', 'Максим'); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
  return { c, m };
}
async function program(c) {
  await c.act('clcardh', 'Максим'); await c.act('clgen', 'Максим'); await c.waitForTimeout(600);
  await c.act('gsex', 'm'); await c.act('glvl', '0'); await c.act('ggoal', 'mass'); await c.act('gweeks', '1');
  await c.act('gst', MON); await c.act('gshow'); await c.waitForTimeout(500);
  await c.act('gmake', 'send');
  await expect.poll(() => c.txt('#sheetBody'), { timeout: 30000 }).toMatch(/Програма готова/);
  await c.act('close');
}
const del = async (c, id) => { await c.act('pedit', id); await c.act('pdel'); await c.act('pdel'); };
const linked = async (c, api) => {
  await expect.poll(async () => { const P = await mine(c); return P.length > 1 && P.every(p => p.pg && p.pg.v > 0); }).toBe(true);
  return [...api.pg.values()][0];
};

test('two deletes in a row on a slow network, with a broken entry in the queue: both leave the program', async ({ phone, api }) => {
  test.setTimeout(120000);
  const { c, m } = await pair(phone);
  await program(c);
  const g = await linked(c, api), P = await mine(c);
  await c.evaluate(() => localStorage.setItem('tb_pgd', '[null]'));
  api.slow = { [EDIT]: 3000 };
  await del(c, P[0].id);
  await del(c, P[1].id);
  await expect.poll(() => [P[0], P[1]].map(p => g.w.get(p.id).x), { timeout: 20000 }).toEqual([1, 1]);
  await expect.poll(() => queue(c), { timeout: 10000 }).toEqual([]);
  expect([...g.w.values()].filter(r => !r.x).length, 'the others stay').toBe(P.length - 2);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

test('a comment and at once a delete: the late edit does not bring the workout back', async ({ phone, api }) => {
  test.setTimeout(150000);
  const { c, m } = await pair(phone);
  await program(c);
  const g = await linked(c, api), id = (await mine(c))[0].id;
  await relaunch(m);
  expect((await plans(m)).some(p => p.cpid === id), 'the client has it').toBe(true);
  // the edit answers «stale» (another phone of the coach wrote first), so it is sent again after the delete was made
  g.n += 5; g.w.get(id).v = g.n;
  api.slow = { [EDIT]: 3500 };
  await c.act('pedit', id); await c.waitForTimeout(600);
  const ta = c.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]');
  await ta.fill('Темп 3-1-1'); await ta.dispatchEvent('input');
  await c.act('psave'); await c.waitForTimeout(600);
  api.slow = {};
  await del(c, id);
  await c.waitForTimeout(6000);
  expect(g.w.get(id).x, 'deleted on the server').toBe(1);
  const last = api.pgLog.filter(x => x.p === EDIT).flatMap(x => x.body.ops).filter(o => o.w === id).pop();
  expect(last.op, 'nothing after the delete').toBe('del');
  expect(await queue(c)).toEqual([]);
  await relaunch(m);
  expect((await plans(m)).some(p => p.cpid === id), 'gone at the client').toBe(false);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

test('the server refuses the delete twice (changed meanwhile): it stays in the queue and goes with the next retry', async ({ phone, api }) => {
  test.setTimeout(120000);
  const { c } = await pair(phone);
  await program(c);
  const g = await linked(c, api), id = (await mine(c))[0].id, h0 = api.handle;
  let busy = true;
  api.handle = (p, b, u) => { if (busy && p === EDIT && b.ops.some(o => o.op === 'del')) { g.n++; g.w.get(id).v = g.n; } return h0(p, b, u); };
  await del(c, id);
  await expect.poll(() => api.pgLog.filter(x => x.p === EDIT && x.body.ops.some(o => o.op === 'del')).length, { timeout: 10000 }).toBe(2);
  await c.waitForTimeout(800);
  expect(g.w.get(id).x).toBeFalsy();
  expect((await queue(c)).map(x => x[1]), 'still waits').toEqual([id]);
  busy = false;
  await sync(c);
  await expect.poll(() => g.w.get(id).x, { timeout: 10000 }).toBe(1);
  await expect.poll(() => queue(c)).toEqual([]);
  expect(c.errs).toEqual([]);
});

test('a delete while the first send of the program is still on its way', async ({ phone, api }) => {
  test.setTimeout(120000);
  const { c } = await pair(phone);
  api.slow = { [PUT]: 9000 };
  await program(c);
  const P = await mine(c), id = P[0].id;
  expect(P.some(p => p.pg), 'no link yet').toBe(false);
  await del(c, id);
  expect(api.pg.size, 'the put is still on its way').toBe(0);
  await expect.poll(() => api.pg.size, { timeout: 15000 }).toBe(1);
  const g = [...api.pg.values()][0];
  await expect.poll(() => g.w.get(id).x, { timeout: 10000 }).toBe(1);
  expect([...g.w.values()].filter(r => !r.x).length).toBe(P.length - 1);
  expect(c.errs).toEqual([]);
});
