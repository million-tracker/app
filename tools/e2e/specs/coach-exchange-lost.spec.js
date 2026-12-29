// 28.12 (audit of the coach ↔ client exchange): an answer that was lost on the way back, a delete without a network, a refused refresh of the shared progress
const { test, expect, URL0 } = require('../fixtures');
const H = require('../helpers'), fs = require('fs'), path = require('path');
const SRC = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const HTML = SRC.replace('const DvL={}', () => 'window.__o=o;window.__ShE=ShE;const DvL={}');
if (HTML === SRC) throw new Error('hook');
const J = JSON.stringify, WHO = 'Олена', day = n => new Date(Date.now() + 2 * 36e5 + n * 864e5).toISOString().slice(0, 10);
const open = async p => { await p.goto(URL0); await p.waitForTimeout(6500); };
const mine = async p => (await p.evaluate(w => window.__o.plans.filter(x => w ? x.who : !x.who).map(x => [x.date, x.items.map(i => i.s.map(s => s[0]).join()).join()]), 1));
const rows = api => [...api.pg.values()].flatMap(g => [...g.w.values()]);
// a workout of 50 kg is sent; the server has put it into the journal, the phone has not heard of it
const sent = async (phone, api, lost = ['/api/pg/put']) => {
  const c = await phone({ first: 'Тренер', coach: true, html: HTML, ls: { 'cs:cl': J([{ n: WHO, at: 1 }]), tb_prec: '1', tb_gc3: '1' } }); await c.open();
  await H.makePlan(c, { name: 'Верх', who: WHO, date: day(3), ex: [{ n: 'Тяга верхнього блока', s: [[50, 10]] }] });
  const id = await c.evaluate(() => window.__o.plans.find(x => x.who).id); api.lost = lost;
  await c.act('psend', id); await c.waitForTimeout(2500); await c.act('sendtg'); await c.waitForTimeout(600); api.lost = null;
  return { c, id };
};
const edit = async (c, id, d, kg) => { await c.act('pedit', id); await c.waitForTimeout(400); d && (await H.setDate(c, d)); await H.setSets(c, 0, [[kg, 10]]); await c.act('psave'); await c.waitForTimeout(1500); };
const del = async (c, id) => { await c.act('pedit', id); await c.waitForTimeout(400); await c.act('pdel'); await c.act('pdel'); await c.waitForTimeout(1200); };

test('the answer of the first journal write is lost: a later change of the coach does not roll back', async ({ phone, api }) => {
  const { c, id } = await sent(phone, api); expect(rows(api).length).toBe(1); expect(await c.evaluate(() => !!window.__o.plans.find(x => x.who).pg)).toBe(false);
  await edit(c, id, day(5), 77); await open(c); await c.waitForTimeout(2000);
  expect(await mine(c)).toEqual([[day(5), '77']]); await open(c); expect(await mine(c)).toEqual([[day(5), '77']]);
  await expect.poll(() => rows(api).map(r => [r.d, r.b.includes('77')])).toEqual([[day(5), true]]);
  expect(c.errs).toEqual([]);
});

test('the same, and the client has moved the workout: her day and his weight both stay', async ({ phone, api }) => {
  const { c, id } = await sent(phone, api), g = [...api.pg.values()][0], r = g.w.get(id);
  await edit(c, id, '', 77); r.kd = day(6); r.kdn = api.pgEv(g, id, 'k', 'mv', { d: day(6), f: r.d });
  await open(c); await open(c); await open(c); expect(await mine(c)).toEqual([[day(6), '77']]);
  await expect.poll(() => r.b.includes('77')).toBe(true); expect([r.d, r.kd], 'the date of the coach is not sent').toEqual([day(3), day(6)]); expect(c.errs).toEqual([]);
});

test('the answer is lost and the coach deletes the workout: the journal gets the delete', async ({ phone, api }) => {
  const { c, id } = await sent(phone, api); await del(c, id); expect(await mine(c)).toEqual([]);
  await open(c); await open(c); await expect.poll(() => rows(api).map(r => !!r.x)).toEqual([true]); expect(await mine(c)).toEqual([]); expect(c.errs).toEqual([]);
});

test('deleted without a network, the workout is not in the journal: the delete goes when the network is back, once', async ({ phone, api }) => {
  api.pgOff = 1; const h = api.handle, up = []; api.handle = (p, b, u) => (p.startsWith('/api/pg/') ? [503, { error: 'off' }] : (p === '/api/mplan/upd' && up.push(b), h(p, b, u)));
  const { c, id } = await sent(phone, api, null); api.down = true; await del(c, id);
  expect(await c.txt('body')).toContain('Клієнт дізнається, коли з’явиться зв’язок'); if (process.env.SHOTS) await c.screenshot({ path: process.env.SHOTS + '/vydalennia-bez-merezhi.png' });
  api.down = false; up.length = 0; await open(c); await expect.poll(() => up.length, { timeout: 15000 }).toBeGreaterThan(0);
  expect(up[0].mb.del[id]).toBeTruthy(); expect(await c.evaluate(() => localStorage.getItem('tb_pdw'))).toBe('{}');
  const n = up.length; await c.evaluate(() => window.dispatchEvent(new Event('online'))); await c.waitForTimeout(2500); expect(up.length, 'not again').toBe(n); expect(c.errs).toEqual([]);
});

for (const [lang, ok, no] of [['uk', 'Оновлено', 'Не вдалося'], ['ru', 'Обновлено', 'Не удалось'], ['en', 'Updated', 'Didn’t work']]) test(`«${ok}» in «Coach access» only after the server took it (${lang})`, async ({ phone }) => {
  const m = await phone({ lang, html: HTML }); await m.open(); await m.act('shopen'); await m.act('shon'); await m.waitForTimeout(1200);
  const T = () => m.evaluate(() => document.getElementById('toast').textContent);
  await m.act('shnow'); await expect.poll(T).toContain(ok);
  await m.route('**/api/share/put', r => r.fulfill({ status: 413, body: '{"error":"too large"}', headers: { 'access-control-allow-origin': '*' } }));
  await m.act('shnow'); await expect.poll(T).toContain(no); if (process.env.SHOTS) await m.screenshot({ path: process.env.SHOTS + '/dostup-ne-vdalosia-' + lang + '.png' });
});

// QA 28.12
const plans = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__o.plans.filter(x => x.who))));
const kg = L => L.map(x => x.items.map(i => i.s.map(s => s[0]).join()).join());
const row = (api, id) => [...api.pg.values()].map(g => g.w.get(id)).filter(Boolean);
const mk = async phone => { const c = await phone({ first: 'Тренер', coach: true, html: HTML, ls: { 'cs:cl': J([{ n: WHO, at: 1 }]), tb_prec: '1', tb_gc3: '1' } }); await c.open(); return c; };
const send = async (c, id) => { await c.act('psend', id); await c.waitForTimeout(2500); await c.act('sendtg'); await c.waitForTimeout(600); };
const del0 = async (c, id) => { await c.act('pedit', id); await c.waitForTimeout(400); await c.act('pdel'); await c.act('pdel'); };

test('older copy of the list (first send without the journal) vs newer first version in the journal', async ({ phone, api }) => {
  api.pgOff = 1; const c = await mk(phone);
  await H.makePlan(c, { name: 'Верх', who: WHO, date: day(3), ex: [{ n: 'Тяга верхнього блока', s: [[50, 10]] }] });
  const id = (await plans(c))[0].id; await send(c, id); await c.waitForTimeout(800);
  const old = await plans(c); expect(!!old[0].sent && !old[0].pg).toBe(true);
  api.pgOff = 0; await open(c); await edit(c, id, '', 77); await send(c, id); await c.waitForTimeout(1500);
  const p = (await plans(c))[0]; expect(!!p.pg).toBe(true); expect(row(api, id)[0].b).toContain('77');
  // the older list of the other device (nothing of this phone is left)
  await c.goto(new URL('/__blank', URL0).href);
  await c.evaluate(L => { for (const k of Object.keys(localStorage)) /^tb_/.test(k) && !/^tb_(lang|consent|onb|home|prec|gc3|lkm)$/.test(k) && localStorage.removeItem(k); for (const k of Object.keys(localStorage)) /^cs:plans/.test(k) && localStorage.removeItem(k); localStorage.setItem('cs:plans', JSON.stringify(L)); }, old);
  await c.goto(URL0); await c.waitForTimeout(1500); expect(kg(await plans(c))).toEqual(['50']);
  await c.waitForTimeout(6000);
  await c.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await c.waitForTimeout(5000);
  expect(row(api, id)[0].b).toContain('77'); expect(kg(await plans(c))).toEqual(['77']);
});

test('second delete made during PDgo of two links, then the network goes', async ({ phone, api }) => {
  api.pgOff = 1; const c = await mk(phone);
  for (const [n, d] of [['A', 3], ['B', 4], ['C', 5]]) await H.makePlan(c, { name: n, who: WHO, date: day(d), ex: [{ n: 'Тяга верхнього блока', s: [[50, 10]] }] });
  const P = await plans(c); for (const p of P) await send(c, p.id);
  // two common links of A and B
  await c.evaluate(([a, b]) => { const o = window.__o, A = o.plans.find(p => p.id === a), B = o.plans.find(p => p.id === b), l = ['s' + A.sid, 's' + B.sid]; A.lk = l.slice(); B.lk = l.slice(); delete A.sid; delete B.sid; }, [P[0].id, P[1].id]);
  const h = api.handle; const log = []; let cut = 0; const b2 = await c.evaluate(b => window.__o.plans.find(p => p.id === b).lk[1].slice(1), P[1].id);
  api.handle = async (p, b, u) => { if (p !== '/api/mplan/upd') return h(p, b, u); const d = Object.keys((b.mb && b.mb.del) || {}); const both = d.includes(P[0].id) && d.includes(P[1].id);
    log.push([b.id, d.length, cut && both ? 'net' : 'ok']); if (both && b.id === b2) { log[log.length - 1][2] = 'net'; return [503, { error: 'x' }]; } await new Promise(r => setTimeout(r, 3500)); return h(p, b, u); };
  await del0(c, P[0].id); await c.waitForTimeout(500); await del0(c, P[1].id); await c.waitForTimeout(14000);
  const ls = await c.evaluate(() => [localStorage.tb_pdw, localStorage.tb_pdl]);
  const left = Object.keys(JSON.parse(ls[0] || '{}'));
  expect(left.length, 'the link that has not taken the second delete stays in the queue').toBeGreaterThan(0);
});

test('deleted here once, put back by the coach in the journal without a change of content (c.n = [1,1,k])', async ({ phone, api }) => {
  const c = await mk(phone);
  for (const [n, d] of [['A', 3], ['B', 5]]) await H.makePlan(c, { name: n, who: WHO, date: day(d), ex: [{ n: 'Тяга верхнього блока', s: [[50, 10]] }] });
  const P = await plans(c); for (const p of P) await send(c, p.id); await c.waitForTimeout(1500);
  const id = P[0].id; await del0(c, id); await c.waitForTimeout(3000); const r = row(api, id)[0]; expect(!!r.x).toBe(true);
  const g = [...api.pg.values()].find(g => g.w.has(id)); r.x = 0; r.cdn = r.cbn = 1; r.v = r.cxn = api.pgEv(g, id, 'c', 'set', { x: 0 });
  await open(c); await c.waitForTimeout(5000);
  expect(!!row(api, id)[0].x).toBe(false);
});

test('access closed on the other phone: this one does not open it again, the button does', async ({ phone, api }) => {
  const puts = [], h = api.handle; api.handle = (p, b, u) => { if (p === '/api/share/put') puts.push(b); return h(p, b, u); };
  const m = await phone({ html: HTML, ls: { tb_shq: J([{ ev: { k: 'w', i: 'q', t: 'T' }, t: Date.now() }]) } }); await m.open(); await m.act('shopen'); await m.act('shon'); await m.waitForTimeout(1000);
  const sh = () => m.evaluate(() => localStorage.getItem('tb_sh')); expect(await sh()).toContain('"on":1'); expect(puts[0].au).toBeUndefined(); expect(puts[0].dv).toMatch(/^[a-z0-9]{6}$/);
  api.shOff = 1; await m.act('shopen'); await m.act('shnow'); await expect.poll(sh).toBe(null); await expect.poll(() => m.evaluate(() => document.getElementById('toast')?.textContent || '')).toContain('Доступ закрито'); if (process.env.SHOTS) await m.screenshot({ path: process.env.SHOTS + '/dostup-zakryto-na-inshomu.png' }); expect(puts.at(-1).au).toBe(1); expect(puts.at(-1).dv).toBe(puts[0].dv);
  expect(await m.evaluate(() => localStorage.getItem('tb_shq'))).toBe(null); const n = puts.length; await m.open(); await m.waitForTimeout(7000); expect(puts.length).toBe(n);
  api.shOff = 0; await m.act('shopen'); await m.act('shon'); await expect.poll(sh).toContain('"on":1'); expect(m.errs).toEqual([]);
});

test('a workout the bot could not tell about is sent again in a minute, with its start time', async ({ phone, api }) => {
  const puts = [], h = api.handle; api.handle = (p, b, u) => { if (p === '/api/share/put' && b.ev) puts.push(b); return h(p, b, u); }; api.evr = 0;
  const m = await phone({ html: HTML.replace('65e3', '900') }); await m.open(); await m.act('shopen'); await m.act('shon'); await m.waitForTimeout(800);
  await m.evaluate(() => window.__ShE({ id: 'w1', s: 1e12, e: 1e12 + 36e5, pname: 'T', sets: [[0, 60, 10, 0, 5]] })); await expect.poll(() => puts.length, { timeout: 8000 }).toBeGreaterThan(1); expect(puts[0].ev.b).toBe(1e12);
  api.evr = 1; await expect.poll(() => m.evaluate(() => localStorage.getItem('tb_shq'))).toBe(null); const n = puts.length; await m.waitForTimeout(1500); expect(puts.length).toBe(n);
  api.evr = 0; puts.length = 0; await m.evaluate(() => window.__ShE({ id: 'w2', s: 2e12, e: 2e12, pname: 'T', sets: [[0, 60, 10, 0, 5]] })); await m.waitForTimeout(8500); expect(puts.length, 'not for ever').toBe(6); expect(m.errs).toEqual([]);
});

test('an old deletion without a number does not get one later', async ({ phone, api }) => {
  const up = [], h = api.handle; api.handle = (p, b, u) => { if (p === '/api/mplan/upd') up.push(b); return h(p, b, u); }; api.pgOff = 1;
  const c = await mk(phone); for (const [n, d] of [['Верх', 3], ['Низ', 4]]) await H.makePlan(c, { name: n, who: WHO, date: day(d), ex: [{ n: 'Тяга верхнього блока', s: [[50, 10]] }] });
  const id = (await plans(c))[0].id; await send(c, id); const link = (await plans(c))[0].lk || await c.evaluate(i => { const p = window.__o.plans.find(x => x.id === i); return JSON.stringify(p).match(/"([sx][A-Za-z0-9]{9})"/)?.[1]; }, id);
  await c.evaluate(l => { localStorage.setItem('tb_pdl', JSON.stringify({ [l]: ['oldgone'] })); }, [link].flat()[0]); await edit(c, id, '', 77); await expect.poll(() => up.length, { timeout: 15000 }).toBeGreaterThan(0);
  expect(up.at(-1).mb.del.oldgone).toBeUndefined(); expect(await c.evaluate(() => localStorage.getItem('tb_pdq') || '')).not.toContain('oldgone');
});

test('a snapshot the server did not take (503) goes again in a minute and at the next start, not after an hour', async ({ phone, api }) => {
  let n = 0, down = 0; const h = api.handle; api.handle = (p, b, u) => { if (p === '/api/share/put') { n++; if (down) return down === 1 ? [503, { error: 'busy' }] : { tok: 'Sbusy00001', evr: 0, busy: 1 }; } return h(p, b, u); };
  const sh = m => m.evaluate(() => JSON.parse(localStorage.getItem('tb_sh') || '{}'));
  const m = await phone({ html: HTML.replace('65e3', '900') }); await m.open(); await m.act('shopen'); await m.act('shon'); await expect.poll(async () => (await sh(m)).on).toBe(1);
  down = 1; n = 0; await m.evaluate(() => window.__ShE({ id: 'w1', s: 1e12, e: 1e12 + 36e5, pname: 'T', sets: [[0, 60, 10, 0, 5]] })); await expect.poll(async () => (await sh(m)).rs).toBe(1); await expect.poll(() => n, { timeout: 8000 }).toBeGreaterThan(1);
  down = 0; await expect.poll(async () => (await sh(m)).rs, { timeout: 8000 }).toBeUndefined(); expect(await m.evaluate(() => localStorage.getItem('tb_shq'))).toBe(null);
  await m.evaluate(() => { const s = JSON.parse(localStorage.getItem('tb_sh')); s.rs = 1; s.hs = 'old'; s.at = Date.now(); localStorage.setItem('tb_sh', JSON.stringify(s)); });
  n = 0; await open(m); await expect.poll(() => n, { timeout: 12000 }).toBeGreaterThan(0); expect((await sh(m)).rs).toBeUndefined();
  const at0 = (await sh(m)).at; down = 1; n = 0; await m.evaluate(() => window.__ShE({ id: 'w2', s: 2e12, e: 2e12, pname: 'T', sets: [[0, 60, 10, 0, 5]] })); await m.waitForTimeout(8000); expect(n, 'not for ever').toBe(6);
  down = 2; n = 0; await m.evaluate(() => window.__ShE({ id: 'w3', s: 3e12, e: 3e12, pname: 'T', sets: [[0, 60, 10, 0, 5]] })); await expect.poll(() => n, { timeout: 8000 }).toBeGreaterThan(0); const t = await sh(m); expect([t.rs, t.at, t.tok === 'Sbusy00001'], 'not counted as sent').toEqual([1, at0, false]);
  // «Update» with a workout in the queue does not say «Updated»; the server is back: said once, nothing is sent after it; the button «open» takes rs away; closing empties the queue
  const toast = () => m.evaluate(() => document.getElementById('toast')?.textContent || ''); await m.act('shopen'); await m.act('shnow'); await expect.poll(toast, { timeout: 15000 }).toContain('Не вдалося');
  down = 0; await m.act('shnow'); await expect.poll(toast, { timeout: 15000 }).toContain('Оновлено'); await expect.poll(async () => m.evaluate(() => localStorage.getItem('tb_shq')), { timeout: 12000 }).toBe(null); n = 0; await m.waitForTimeout(1500); expect(n).toBe(0); expect((await sh(m)).rs).toBeUndefined();
  const mark = x => m.evaluate(y => { const s = JSON.parse(localStorage.getItem('tb_sh')); Object.assign(s, y); localStorage.setItem('tb_sh', JSON.stringify(s)); }, x);
  await mark({ rs: 1 }); n = 0; await open(m); await expect.poll(() => n, { timeout: 12000 }).toBeGreaterThan(0); await expect.poll(async () => (await sh(m)).rs, 'the same content is sent too').toBeUndefined();
  await m.evaluate(() => localStorage.setItem('tb_shq', JSON.stringify([{ ev: { k: 'w', i: 'q9', t: 'T' }, t: Date.now() }]))); await m.act('shopen'); await m.act('shoff'); await m.act('shoff'); await expect.poll(() => m.evaluate(() => [localStorage.getItem('tb_sh'), localStorage.getItem('tb_shq')].join())).toBe(',');
  expect(m.errs).toEqual([]);
});
