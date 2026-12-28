// 28.12 (audit of the coach ↔ client exchange): an answer that was lost on the way back, a delete without a network, a refused refresh of the shared progress
const { test, expect, URL0 } = require('../fixtures');
const H = require('../helpers'), fs = require('fs'), path = require('path');
const SRC = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const HTML = SRC.replace('const DvL={}', () => 'window.__o=o;const DvL={}');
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
