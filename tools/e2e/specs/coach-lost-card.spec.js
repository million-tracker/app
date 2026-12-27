// 27.12 (owner: «Нужно убрать эту ошибку»): a client's card gone from the coach's list comes back by itself with its workouts (src/app/coach/restore-cards.js, api /api/pg/list cl); a client the coach deleted does not.
const { test, expect, URL0 } = require('../fixtures');
const fs = require('fs'), path = require('path');
const SRC = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const HTML = SRC.replace('const DvL={}', () => 'window.__o=o;window.__nt=nt;window.__ms=async(w,L)=>{await Gn();MSy(w,L)};window.__rt=()=>rt;const DvL={}');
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

// --- found by QA (27.12): ways a deleted client could come back ---
const add = (p, x) => p.evaluate(x => { const o = window.__o; o.cl.push(x); window.__nt.set('cl', JSON.stringify(o.cl)); }, x);
test('merged into another client: one card stays; then that one is deleted: nobody comes back', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c), id = (await cards(c))[0].id; await add(c, { n: 'Олена Ш', at: 5, id: 'kolenash01', man: 1 });
  await act(c, 'clmerge', WHO); await act(c, 'clmergego', 'Олена Ш'); await c.waitForTimeout(800); await act(c, 'close'); await settle(c);
  expect((await cards(c)).map(x => [x.n, x.cx])).toEqual([['Олена Ш', [id]]]); expect(await ids(c)).toEqual(W);
  await del(c, 'Олена Ш'); await settle(c); await lose(c); await open(c); await settle(c); expect(await names(c)).toEqual([]); expect(await ids(c)).toEqual([]); expect(srv(api).every(x => x.del)).toBe(true); expect(c.errs).toEqual([]);
});

test('lost, typed again and deleted before the old card came back: the old one does not come back either', async ({ phone, api }) => {
  const c = await start(phone, api); await lose(c); await open(c); await add(c, { n: WHO, at: 6, id: 'kagain0001', man: 1 }); await del(c);
  await settle(c); expect(await names(c)).toEqual([]); expect(await ids(c)).toEqual([]); expect(srv(api).every(x => x.del)).toBe(true);
  // the same name later is a new client as usual
  await add(c, { n: WHO, at: 7, id: 'kagain0002', man: 1 }); await program(c); await settle(c); expect((await cards(c)).map(x => x.id)).toEqual(['kagain0002']); expect((await ids(c)).length).toBe(3); expect(c.errs).toEqual([]);
});

const USE = { '': null, note: c => c.evaluate(() => { window.__o.cl[0].c = 'note'; }),
  edit: async c => { await act(c, 'pedit', (await ids(c))[0]); await c.locator('#pname').fill('MINE'); await act(c, 'psave'); await expect.poll(() => c.evaluate(() => window.__o.plans.some(p => p.chg)), { timeout: 15000 }).toBe(false); },
  rename: async c => { await act(c, 'cledit', WHO); await c.locator('#clrn').fill('Олена Нова'); await act(c, 'cleditsave', WHO); await c.waitForTimeout(800); await act(c, 'close'); } };
for (const used of Object.keys(USE)) test('deleted on another device, the mark came to the server after the card was put back here: ' + (used ? 'used since (' + used + ') → stays' : 'gone again with its workouts'), async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c), id = (await cards(c))[0].id; await lose(c); await open(c); await settle(c); await expect.poll(() => ids(c), { timeout: 15000 }).toEqual(W);
  if (used) await USE[used](c); const N = used === 'rename' ? 'Олена Нова' : WHO;
  Object.values(api.pgCl)[0].set(id, { ci: id, del: 1 }); await settle(c); expect(await names(c)).toEqual(used ? [N] : []); expect(await ids(c)).toEqual(used ? W : []);
  await open(c); await settle(c); expect(await names(c)).toEqual(used ? [N] : []); expect(c.errs).toEqual([]);
});

test('the phone memory is full: a deleted client does not come back', async ({ phone, api }) => {
  const c = await start(phone, api); await c.evaluate(() => { const f = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/^tb_cr/.test(k)) throw new DOMException('full', 'QuotaExceededError'); return f.call(this, k, v); }; });
  await del(c); await settle(c); expect(await names(c)).toEqual([]); expect(srv(api).every(x => x.del)).toBe(true); await open(c); await settle(c); expect(await names(c)).toEqual([]);
});

test('six numbers on one card: the one pushed out does not become a client', async ({ phone, api }) => {
  const c = await start(phone, api, { cl: { n: WHO, at: 1, id: 'kmain00001', cx: ['kold000001', 'kold000002', 'kold000003', 'kold000004', 'kold000005'] } });
  Object.values(api.pgCl)[0].set('kold000001', { ci: 'kold000001', n: 'Стара' }); await add(c, { n: 'Шоста', at: 5, id: 'ksixth0001', man: 1 });
  await act(c, 'clmerge', 'Шоста'); await act(c, 'clmergego', WHO); await c.waitForTimeout(800); await act(c, 'close'); await settle(c); expect(await names(c)).toEqual([WHO]); expect(c.errs).toEqual([]);
});

test('a card the server refuses is not sent in a loop; a client phone asks for nothing', async ({ phone, api }) => {
  const c = await start(phone, api); await add(c, { n: '<>', at: 5, id: 'krefused01', man: 1, sh: 'TOKENTOKEN01' }); Object.values(api.pgCl)[0].set = function (k, v) { return k === 'krefused01' ? this : Map.prototype.set.call(this, k, v); };
  await later(c); const n = api.pgLog.filter(x => /list/.test(x.p)).length; await c.waitForTimeout(20000); expect(api.pgLog.filter(x => /list/.test(x.p)).length - n).toBeLessThan(2);
  const m = await phone({ first: 'Клієнт', html: HTML, ls: LS }); await m.open(); await m.waitForTimeout(4500); expect(api.pgLog.filter(x => x.uid === m.uid)).toEqual([]); expect([...c.errs, ...m.errs]).toEqual([]);
});

test('a namesake with another username is deleted: the lost client of that name still comes back', async ({ phone, api }) => {
  const c = await start(phone, api, { cl: { n: WHO, at: 1, un: 'olena_a' } }), W = await ids(c); await lose(c, [{ n: WHO, at: 2, id: 'knamesake1', un: 'olena_b', man: 1 }]); await open(c); await del(c); await settle(c);
  await expect.poll(() => ids(c), { timeout: 15000 }).toEqual(W); expect((await cards(c)).map(x => [x.n, x.un])).toEqual([[WHO, 'olena_a']]); expect(c.errs).toEqual([]);
});

test('typed again on another device while this one deletes the old card: the new card keeps its protection', async ({ phone, api }) => {
  const c = await start(phone, api), old = (await cards(c))[0], nw = { n: WHO, at: 9, id: 'kotherdev1', man: 1 };
  Object.values(api.pgCl)[0].set(nw.id, { ci: nw.id, n: WHO }); await c.evaluate(L => localStorage.setItem('cs:cl', JSON.stringify(L)), [old, nw]);
  await del(c); await settle(c); expect(srv(api).find(x => x.ci === nw.id).del).toBeFalsy(); expect(srv(api).find(x => x.ci === old.id).del).toBe(1); expect((await cards(c)).map(x => x.id)).toEqual([nw.id]);
  await lose(c); await open(c); await settle(c); expect((await cards(c)).map(x => x.id)).toEqual([nw.id]); expect(c.errs).toEqual([]);
});

test('a card with open access, not used here since: the late delete mark removes it; the access and measurements the app fills in itself do not count', async ({ phone, api }) => {
  const T = 'ABCDEFGHIJ', c = await start(phone, api, { cl: { n: WHO, at: 1, sh: T, un: 'olena_a' } }), W = await ids(c), id = (await cards(c))[0].id; api.kv.set('lk:' + Object.keys(api.pgCl)[0], [T]);
  await lose(c); await open(c); await settle(c); await expect.poll(() => ids(c), { timeout: 15000 }).toEqual(W); expect((await cards(c)).map(x => x.sh)).toEqual([T]);
  await open(c); await settle(c); await c.evaluate(([w, d]) => window.__ms(w, [d]), [WHO, [MON, 70]]); await c.waitForTimeout(500);
  expect(await c.evaluate(() => JSON.stringify(window.__rt()))).toContain('70');
  Object.values(api.pgCl)[0].set(id, { ci: id, del: 1 }); await settle(c); expect(await names(c)).toEqual([]); expect(await ids(c)).toEqual([]); expect(await c.evaluate(() => JSON.stringify(window.__rt()))).not.toContain('70'); expect(c.errs).toEqual([]);
});
