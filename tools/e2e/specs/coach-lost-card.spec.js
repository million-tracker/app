// 27.12 (owner: «Нужно убрать эту ошибку»): a client's card gone from the coach's list comes back by itself with its workouts (src/app/coach/restore-cards.js, api /api/pg/list cl); a client the coach deleted does not.
const { test, expect, URL0 } = require('../fixtures');
const fs = require('fs'), path = require('path');
const SRC = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const HTML = SRC.replace('const DvL={}', () => 'window.__o=o;window.__nt=nt;const DvL={}');
if (HTML === SRC) throw new Error('hook');
const J = JSON.stringify, WHO = 'Олена', SHOTS = process.env.SHOTS || '';
const MON = (() => { const d = new Date(); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d.toISOString().slice(0, 10); })();
const cards = p => p.evaluate(() => JSON.parse(JSON.stringify((window.__o.cl || []).filter(c => !c.v))));
const names = async p => (await cards(p)).map(c => c.n).sort();
const ids = p => p.evaluate(() => window.__o.plans.filter(x => x.who).map(x => x.id).sort());
const act = async (p, a, x) => { await p.evaluate(([a, x]) => { const b = document.createElement('button'); b.dataset.a = a; if (x != null) b.dataset.x = x; document.body.appendChild(b); b.click(); b.remove(); }, [a, x]); await p.waitForTimeout(250); };
const program = async c => {
  await act(c, 'clcardh', WHO); await act(c, 'clgen', WHO); await c.waitForTimeout(500);
  for (const [a, x] of [['gsex', 'm'], ['glvl', '0'], ['ggoal', 'mass'], ['gweeks', '1'], ['gst', MON], ['gshow']]) await act(c, a, x);
  await act(c, 'gmake', 'send'); await c.waitForTimeout(1500); await act(c, 'close');
};
const LS = { tb_prec: '1', tb_gc3: '1', ...(SHOTS ? { tb_hints: '0' } : {}) };
const start = async (phone, api, { lang = 'uk', cl = { n: WHO, at: 1 } } = {}) => {
  const c = await phone({ first: 'Тренер', coach: true, lang, html: HTML, ls: { ...LS, 'cs:cl': J([cl]) } });
  await c.open(); await c.waitForTimeout(3500); await program(c);
  await expect.poll(() => api.pg.size).toBe(1); await expect.poll(async () => (await ids(c)).length).toBe(3); await c.waitForTimeout(800); return c;
};
const srv = api => Object.values(api.pgCl || {}).flatMap(M => [...M.values()]);
// the card and the workouts are gone from the cloud and from the phone's memory
const lose = (p, L = []) => p.evaluate(L => { for (const k of Object.keys(localStorage)) /^tb_(bk_|q_|pg|lk|mg|cr)/.test(k) && localStorage.removeItem(k); localStorage.setItem('cs:cl', JSON.stringify(L)); localStorage.setItem('cs:plans', '[]'); }, L);
const open = async p => { await p.goto(URL0); await p.waitForTimeout(4500); };
const later = async (p, ms = 3e4) => { await p.evaluate(ms => { const n = Date.now; Date.now = () => n() + ms; document.dispatchEvent(new Event('visibilitychange')); }, ms); await p.waitForTimeout(3000); };
const settle = async p => { for (let i = 0; i < 4; i++) await later(p); };
const del = async (c, n = WHO) => { await act(c, 'cldel', n); await act(c, 'cldel', n); await c.waitForTimeout(1200); };

const TOAST = { uk: 'Відновлено клієнтів: 1', ru: 'Восстановлено клиентов: 1', en: 'Clients restored: 1' };
for (const lang of ['uk', 'ru', 'en']) test(`the card and its workouts vanished: both come back by themselves, once (${lang})`, async ({ phone, api }) => {
  const c = await start(phone, api, { lang }), W = await ids(c), id = (await cards(c))[0].id; expect(srv(api).map(x => [x.ci, x.n])).toEqual([[id, WHO]]);
  await lose(c); await open(c); expect(await names(c)).toEqual([]); if (SHOTS) await c.screenshot({ path: `${SHOTS}/kartka-0-znykla-${lang}.png` });
  await later(c); await expect.poll(() => c.evaluate(() => document.getElementById('toast').textContent), { timeout: 8000, intervals: [100] }).toContain(TOAST[lang]);
  if (SHOTS) await c.waitForTimeout(400), await c.screenshot({ path: `${SHOTS}/kartka-1-${lang}.png` });
  expect((await cards(c)).map(x => [x.n, x.id])).toEqual([[WHO, id]]);
  await later(c); await later(c); await expect.poll(() => ids(c), { timeout: 15000 }).toEqual(W); if (SHOTS) await act(c, 'clcard', WHO), await c.waitForTimeout(900), await c.screenshot({ path: `${SHOTS}/kartka-2-trenuvannia-${lang}.png` }), await act(c, 'close');
  await open(c); await settle(c); expect(await names(c)).toEqual([WHO]); expect(await ids(c)).toEqual(W); expect(c.errs).toEqual([]);
});

test('typed again under the same name after the loss: one card, the workouts come back to it', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c), id = (await cards(c))[0].id;
  await lose(c, [{ n: WHO, at: 2, id: 'knewcard01', man: 1, c: 'note' }]); await open(c); await settle(c);
  await expect.poll(() => ids(c), { timeout: 15000 }).toEqual(W); const L = await cards(c); expect(L.length).toBe(1); expect([L[0].id, L[0].c, L[0].cx]).toEqual(['knewcard01', 'note', [id]]);
  await expect.poll(() => srv(api).find(x => x.ci === id).del).toBe(1);
  // lost once more: the new number brings the old one with it
  await lose(c); await open(c); await settle(c); await expect.poll(() => ids(c), { timeout: 15000 }).toEqual(W); expect((await cards(c)).map(x => [x.n, x.id, x.cx])).toEqual([[WHO, 'knewcard01', [id]]]); expect(c.errs).toEqual([]);
});

for (const net of [1, 0]) test('deleted by the coach: the card never comes back, also when the phone forgets everything' + (net ? '' : ' (no server at that moment)'), async ({ phone, api }) => {
  const c = await start(phone, api); if (!net) api.down = true;
  await del(c); expect(await names(c)).toEqual([]); api.down = false; await open(c); await settle(c); expect(await names(c)).toEqual([]);
  expect(srv(api).map(x => [!!x.del, x.n])).toEqual([[true, undefined]]);
  await lose(c); await open(c); await settle(c); expect(await names(c)).toEqual([]); expect(await ids(c)).toEqual([]); expect(c.errs).toEqual([]);
});

test('a client deleted before 27.12 (his program is still on the server) does not come back', async ({ phone, api }) => {
  api.pgNoCl = true; const c = await start(phone, api); await del(c); await c.evaluate(() => localStorage.removeItem('tb_crx')); api.pgNoCl = false;
  await open(c); await settle(c); expect(await names(c)).toEqual([]); expect(await ids(c)).toEqual([]); expect(srv(api).length).toBe(0); expect(c.errs).toEqual([]);
});

test('deleted on another device of the coach: this one does not bring it back', async ({ phone, api }) => {
  const c = await start(phone, api), id = (await cards(c))[0].id; await c.waitForTimeout(500);
  srv(api); Object.values(api.pgCl)[0].set(id, { ci: id, del: 1 }); await c.evaluate(() => { localStorage.setItem('cs:cl', '[]'); localStorage.setItem('cs:plans', '[]'); });
  await open(c); await settle(c); expect(await names(c)).toEqual([]); expect(await ids(c)).toEqual([]); expect(c.errs).toEqual([]);
});

test('a client whose program was sent before 27.12 gets his card on the server; renamed → the new name comes back; one with nothing sent is not stored', async ({ phone, api }) => {
  api.pgNoCl = true; const c = await start(phone, api, { cl: { n: WHO, at: 1, un: 'olena_t', c: 'PRIVATE' } }), W = await ids(c); expect(srv(api).length).toBe(0); api.pgNoCl = false;
  await c.evaluate(() => { window.__o.cl.push({ n: 'Без планів', at: 3, id: 'knoplans01', man: 1 }); });
  await later(c); await expect.poll(() => srv(api).map(x => [x.n, x.u])).toEqual([[WHO, 'olena_t']]);
  await act(c, 'cledit', WHO); await c.locator('#clrn').fill('Олена Нова'); await act(c, 'cleditsave', WHO); await c.waitForTimeout(1000); expect(await names(c)).toContain('Олена Нова');
  await expect.poll(() => srv(api).map(x => x.n), { timeout: 12000 }).toEqual(['Олена Нова']); expect(J(srv(api)) + J(api.pgLog)).not.toContain('PRIVATE'); expect(J(api.pgLog)).not.toContain('Без планів');
  await lose(c); await open(c); await settle(c); await expect.poll(() => ids(c), { timeout: 15000 }).toEqual(W); expect((await cards(c)).map(x => [x.n, x.un])).toEqual([['Олена Нова', 'olena_t']]); expect(c.errs).toEqual([]);
});

test('an old server: nothing changes, nothing breaks; the list on the screen is not in the cloud yet → waits', async ({ phone, api }) => {
  api.pgNoCl = true; const c = await start(phone, api), W = await ids(c); await settle(c); expect(await names(c)).toEqual([WHO]); expect(await ids(c)).toEqual(W); expect(c.errs).toEqual([]);
});
