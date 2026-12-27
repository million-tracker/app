// 26.12 (owner: «отправленные клиентке тренировки, которые не были выполнены, снова пропали»): sent workouts gone from the coach's list come back by themselves from the
// program journal (src/app/coach/restore-sent.js); what the coach deleted, what is done and a deleted client's workouts do not.
const { test, expect, URL0 } = require('../fixtures');
const fs = require('fs'), path = require('path');
const SRC = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const HTML = SRC.replace('const DvL={}', () => 'window.__o=o;window.__nt=nt;const DvL={}');
if (HTML === SRC) throw new Error('hook');
const J = JSON.stringify, WHO = 'Олена', SHOTS = process.env.SHOTS || '';
const MON = (() => { const d = new Date(); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d.toISOString().slice(0, 10); })();
const day = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const plans = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__o.plans.filter(x => x.who))));
const ids = async p => (await plans(p)).map(x => x.id).sort();
const act = async (p, a, x) => { await p.evaluate(([a, x]) => { const b = document.createElement('button'); b.dataset.a = a; if (x != null) b.dataset.x = x; document.body.appendChild(b); b.click(); b.remove(); }, [a, x]); await p.waitForTimeout(250); };
const program = async (c, send = 'send') => {
  await act(c, 'clcardh', WHO); await act(c, 'clgen', WHO); await c.waitForTimeout(500);
  for (const [a, x] of [['gsex', 'm'], ['glvl', '0'], ['ggoal', 'mass'], ['gweeks', '1'], ['gst', MON], ['gshow']]) await act(c, a, x);
  await act(c, 'gmake', send); await c.waitForTimeout(1500); await act(c, 'close');
};
const start = async (phone, api, lang = 'uk') => {
  const c = await phone({ first: 'Тренер', coach: true, lang, html: HTML, ls: { 'cs:cl': J([{ n: WHO, at: 1 }]), tb_prec: '1', tb_gc3: '1' } });
  await c.open(); await c.waitForTimeout(3500); await program(c);
  await expect.poll(() => [...api.pg.values()].length).toBe(1); await expect.poll(async () => (await plans(c)).filter(p => p.sent && p.pg).length).toBe(3);
  await c.waitForTimeout(800); return c;
};
// the list in the cloud loses every workout, as when an older app on another device writes its own; then the app is opened again
const lose = (p, L = []) => p.evaluate(L => localStorage.setItem('cs:plans', JSON.stringify(L)), L);
const open = async p => { await p.goto(URL0); await p.waitForTimeout(4500); };
// the next look at the journal, half a minute later
const later = async (p, ms = 3e4) => { await p.evaluate(ms => { const n = Date.now; Date.now = () => n() + ms; document.dispatchEvent(new Event('visibilitychange')); }, ms); await p.waitForTimeout(3000); };
const back = async (p, want) => { await later(p); await expect.poll(() => ids(p), { timeout: 15000 }).toEqual(want); };
const gone = async (p, want) => { await later(p); await later(p); await later(p); expect(await ids(p)).toEqual(want); };
const key = p => [p.id, p.date, p.name, p.who, p.items.map(i => [i.x, i.s, i.c || '', i.ss || 0])];

const TOAST = { uk: 'Відновлено планів: 3', ru: 'Восстановлено планов: 3', en: 'Plans restored: 3' };
for (const lang of ['uk', 'ru', 'en']) test(`another device wrote its older list: the workouts come back as they were, linked, once (${lang})`, async ({ phone, api }) => {
  const c = await start(phone, api, lang), was = await plans(c), W = was.map(p => p.id).sort();
  await lose(c); await open(c); expect(await ids(c)).toEqual([]);
  const n = api.pgLog.length; await later(c);
  await expect.poll(() => c.evaluate(() => document.getElementById('toast').textContent), { timeout: 8000, intervals: [100] }).toContain(TOAST[lang]);
  if (SHOTS) await c.waitForTimeout(400), await c.screenshot({ path: `${SHOTS}/vidnovleno-${lang}.png` });
  const now = await plans(c); expect(now.map(key).sort()).toEqual(was.map(key).sort());
  await expect.poll(async () => (await plans(c)).every(p => p.wsid && p.rv)).toBe(true); expect(now.map(p => p.pg.i)).toEqual(was.map(p => p.pg.i));
  expect(api.pgLog.slice(n).filter(x => /edit|put/.test(x.p)).length, 'nothing is written to the journal').toBe(0);
  await open(c); await gone(c, W); // not twice
  // a later change goes by the old link and to the journal
  await c.evaluate(() => 0); await act(c, 'pedit', W[0]); await c.locator('#pname').fill('NEW'); await act(c, 'psave');
  await expect.poll(() => [...api.pg.values()][0].w.get(W[0]).b).toContain('NEW'); expect(c.errs).toEqual([]);
});

test('the app stays open and another device writes its older list over ours: back, and in the cloud', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c);
  await c.evaluate(() => { const n = Date.now; Date.now = () => n() + 7e4; document.dispatchEvent(new Event('visibilitychange')); }); await c.waitForTimeout(2500);
  await lose(c); await later(c, 6e4); expect(await ids(c)).toEqual([]);
  await later(c, 1e3); await back(c, W); expect(c.errs).toEqual([]);
});

test('the phone lost its memory before the cloud had the list', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c);
  await c.evaluate(() => { for (const k of Object.keys(localStorage)) /^tb_(bk_|q_|pg|lk|mg)/.test(k) && localStorage.removeItem(k); localStorage.removeItem('cs:plans'); });
  await open(c); expect(await ids(c)).toEqual([]); await back(c, W); expect(c.errs).toEqual([]);
});

test('two windows of the app on one phone: the older one saves its list while the newer is still writing', async ({ phone, api }) => {
  const c = await phone({ first: 'Тренер', coach: true, html: HTML, ls: { 'cs:cl': J([{ n: WHO, at: 1 }]), tb_prec: '1', tb_gc3: '1' } });
  await c.context().addInitScript(() => { const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return; const f = C.setItem; C.setItem = (k, v, cb) => setTimeout(() => f(k, v, cb), +(localStorage.getItem('LAG') || 0)); });
  await c.open(); await c.waitForTimeout(3500);
  const w = await c.context().newPage(); await w.goto(URL0); await w.waitForTimeout(4500);
  await c.evaluate(() => localStorage.setItem('LAG', '2500')); await program(w); const W = await ids(w); expect(W.length).toBe(3); await expect.poll(() => api.pg.size).toBe(1);
  await c.evaluate(() => window.__nt.set('plans', JSON.stringify(window.__o.plans))); await w.close(); await c.waitForTimeout(9000);
  await c.evaluate(() => localStorage.removeItem('LAG')); await open(c); await back(c, W); expect(c.errs).toEqual([]);
});

test('the client moved a lost workout: it comes back on her day with «moved from»; a done one and a taken day stay out', async ({ phone, api }) => {
  const c = await start(phone, api), P = (await plans(c)).sort((a, b) => (a.date < b.date ? -1 : 1)), g = [...api.pg.values()][0];
  const r = g.w.get(P[0].id), d = day(MON, 6); r.kd = d; r.kdn = api.pgEv(g, P[0].id, 'k', 'mv', { d, f: r.d });
  const z = g.w.get(P[1].id); z.dn = 'h1'; z.dnn = api.pgEv(g, P[1].id, 'k', 'done', { r: 'h1', d: z.d });
  await lose(c, [{ ...P[2], id: 'pother', name: 'OTHER', pg: undefined, wsid: undefined, sent: undefined }]); await open(c); await back(c, [P[0].id, 'pother'].sort());
  const p = (await plans(c)).find(x => x.id === P[0].id); expect([p.date, p.cmf]).toEqual([d, P[0].date]); await gone(c, [P[0].id, 'pother'].sort());
  expect(r.d, 'the coach layer stays').toBe(P[0].date); expect(c.errs).toEqual([]);
});

test('the coach has a report for the day under the same name: the workout is done, only the others come back', async ({ phone, api }) => {
  const c = await start(phone, api), P = (await plans(c)).sort((a, b) => (a.date < b.date ? -1 : 1)), W = P.slice(1).map(p => p.id).sort();
  await lose(c); await c.evaluate(([p, w]) => { localStorage.setItem('cs:ridx', '["r1"]'); localStorage.setItem('cs:r_r1', JSON.stringify({ t: 'r', v: 1, id: 'r1', at: Date.now(), c: w, cw: w, un: '', sn: 1, off: 1, pid: '', n: p.name, d: p.date, m: 30, e: [['X', [[10, 10]], 0]] })); }, [P[0], WHO]);
  await open(c); expect(await c.evaluate(() => window.__o.reps.length), 'the report is loaded').toBe(1); await back(c, W); await gone(c, W); expect(c.errs).toEqual([]);
});

for (const net of [1, 0]) test('deleted by the coach: does not come back' + (net ? '' : ' (no server at that moment)'), async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c);
  if (!net) api.down = true;
  await act(c, 'pedit', W[0]); await act(c, 'pdel'); await act(c, 'pdel'); await c.waitForTimeout(1500); await act(c, 'close'); expect(await ids(c)).toEqual(W.slice(1));
  api.down = false; await open(c); await gone(c, W.slice(1)); expect(c.errs).toEqual([]);
});

test('deleted on another device of the coach, the journal hears of it a little later: does not come back', async ({ phone, api }) => {
  const c = await start(phone, api), P = await plans(c), W = P.map(p => p.id).sort(), g = [...api.pg.values()][0];
  await lose(c, P.filter(p => p.id !== W[0])); await open(c); expect(await ids(c)).toEqual(W.slice(1));
  const r = g.w.get(W[0]); r.x = 1; r.v = api.pgEv(g, W[0], 'c', 'del', {}); await gone(c, W.slice(1)); expect(c.errs).toEqual([]);
});

test('a deleted client, and a program replaced by a new one: nothing old comes back', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c); await c.waitForTimeout(1200);
  api.down = ['/api/mplan/put']; await program(c); await c.waitForTimeout(6000); api.down = false; await act(c, 'close'); // the link could not be made: these are in the journal without a link
  const B = await ids(c); expect(B.some(x => W.includes(x))).toBe(false);
  await program(c); const C = await ids(c); expect(C.length).toBe(3); expect(C.some(x => B.includes(x) || W.includes(x))).toBe(false);
  // the days are free again only for the check: what is left out must be left out because it was deleted
  await c.evaluate(() => { const n = window.__o; n.plans.forEach(p => p.who && (p.date = '2027-12-0' + (1 + n.plans.indexOf(p)))); });
  await gone(c, C);
  await act(c, 'cldel', WHO); await act(c, 'cldel', WHO); await c.waitForTimeout(1500); expect(await ids(c)).toEqual([]); await open(c); await gone(c, []); expect(c.errs).toEqual([]);
});

test('put back by «Знайти втрачені плани» (no link): the link and the journal come back, the next change reaches both', async ({ phone, api }) => {
  const c = await start(phone, api), P = await plans(c), W = P.map(p => p.id).sort(), n = api.pgLog.length;
  await lose(c, P.map(({ pg, wsid, lk, rv, rvh, gen, gd, ...p }) => p)); await open(c); await later(c);
  await expect.poll(async () => (await plans(c)).every(p => p.pg && p.wsid && p.rv), { timeout: 10000 }).toBe(true);
  expect(api.pgLog.slice(n).filter(x => /edit|put/.test(x.p)).length).toBe(0); expect(api.pg.size).toBe(1);
  await act(c, 'pedit', W[1]); await c.locator('#pname').fill('NEXT'); await act(c, 'psave');
  await expect.poll(() => [...api.pg.values()][0].w.get(W[1]).b).toContain('NEXT'); expect(c.errs).toEqual([]);
});

test('server without the journal: nothing is asked again and again, nothing breaks', async ({ phone, api }) => {
  api.noPg = true; const c = await phone({ first: 'Тренер', coach: true, html: HTML, ls: { 'cs:cl': J([{ n: WHO, at: 1 }]) } }); await c.open(); await c.waitForTimeout(4000);
  await later(c); await later(c); expect(api.log.filter(x => x.p.startsWith('/api/pg/')).length).toBeLessThan(5); expect(c.errs).toEqual([]);
});

test('lost twice: the link and the program mark come back both times; a new program replaces them', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c);
  for (let i = 0; i < 2; i++) { await lose(c); await open(c); await back(c, W); await expect.poll(async () => (await plans(c)).every(p => p.wsid && p.gen), { timeout: 10000 }).toBe(true); }
  await act(c, 'pedit', W[0]); await c.locator('#pname').fill('TWICE'); await act(c, 'psave'); await expect.poll(async () => (await plans(c)).some(p => p.chg), { timeout: 15000 }).toBe(false);
  await program(c); const N = await ids(c); expect(N.length).toBe(3); expect(N.some(x => W.includes(x))).toBe(false); expect(c.errs).toEqual([]);
});

test('done by the coach himself (✓, or run on his phone on another day) and then lost: not brought back as undone', async ({ phone, api }) => {
  const c = await start(phone, api), P = (await plans(c)).sort((a, b) => (a.date < b.date ? -1 : 1));
  await act(c, 'pmark', P[0].id + ':1'); await act(c, 'cloff', P[1].id); await act(c, 'cloffgo', P[1].id); await c.waitForTimeout(500);
  expect(await c.evaluate(() => window.__o.act && window.__o.act.wpid)).toBe(P[1].id);
  await c.evaluate(() => { const t = window.__o.act; t.sets.push([t.plan[0].x, 10, 10, 0, 30]); window.__o.confirm = 'finish'; });
  await act(c, 'finishok'); await c.waitForTimeout(1500);
  expect(await c.evaluate(() => window.__o.reps[0] && window.__o.reps[0].pid)).toBe(P[1].id);
  await lose(c); await open(c); await back(c, [P[2].id]); await gone(c, [P[2].id]); expect(c.errs).toEqual([]);
});

test('«Заменить этим» on a sent workout: the new content is in the journal and survives a loss', async ({ phone, api }) => {
  const c = await start(phone, api), P = await plans(c), W = P.map(p => p.id).sort(), id = W[1];
  await act(c, 'pedit', id); await c.evaluate(() => { const t = window.__o.pe; for (const f of ['id', 'pg', 'sid', 'wsid', 'lk', 'rv', 'rvh', 'sent', 'gen', 'gd', 'gk']) delete t[f]; });
  await c.locator('#pname').fill('TYPED'); await act(c, 'psave'); await act(c, 'pconfrep', id);
  await expect.poll(() => [...api.pg.values()][0].w.get(id).b, { timeout: 15000 }).toContain('TYPED'); await c.waitForTimeout(1500);
  await lose(c); await open(c); await back(c, W); expect((await plans(c)).find(p => p.id === id).name).toBe('TYPED'); expect(c.errs).toEqual([]);
});

test('the delete of another device reaches the journal after the workout came back: it goes away again', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c), g = [...api.pg.values()][0];
  await lose(c); await open(c); await back(c, W);
  const r = g.w.get(W[0]); r.x = 1; r.v = api.pgEv(g, W[0], 'c', 'del', {}); await gone(c, W.slice(1)); expect(c.errs).toEqual([]);
});

test('the list is lost while a workout is open in the editor: «Удалить» there still counts', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c);
  await act(c, 'pedit', W[0]); await c.evaluate(id => { window.__o.plans = window.__o.plans.filter(p => p.id !== id); }, W[0]);
  await act(c, 'pdel'); await act(c, 'pdel'); await c.waitForTimeout(1500); await gone(c, W.slice(1)); expect([...api.pg.values()][0].w.get(W[0]).x).toBeTruthy(); expect(c.errs).toEqual([]);
});

test('an older copy without the link (put back by the button) never overwrites the newer version of the journal', async ({ phone, api }) => {
  const c = await start(phone, api), P = await plans(c), W = P.map(p => p.id).sort(), g = [...api.pg.values()][0], r = g.w.get(W[0]);
  const b = JSON.parse(r.b); b.n = 'NEWER'; b.lb = [0]; r.b = J(b); r.v = api.pgEv(g, W[0], 'c', 'set', {});
  await lose(c, P.map(({ pg, wsid, lk, rv, rvh, gen, gd, ...p }) => p)); await open(c); await later(c); await later(c, 13e4);
  await expect.poll(async () => (await plans(c)).every(p => p.pg && p.wsid), { timeout: 10000 }).toBe(true);
  expect(JSON.parse(r.b).n).toBe('NEWER'); expect(JSON.parse(r.b).lb).toEqual([0]); const p = (await plans(c)).find(x => x.id === W[0]); expect([p.name, p.items[0].u]).toEqual(['NEWER', 'lb']); expect(c.errs).toEqual([]);
});

test('the delete of another device comes while the returned workout is open in the editor: «Зберегти» keeps the coach’s change', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c), g = [...api.pg.values()][0], r = g.w.get(W[0]);
  await lose(c); await open(c); await back(c, W);
  await act(c, 'pedit', W[0]); await c.locator('#pname').fill('OPEN EDIT');
  r.x = 1; r.v = api.pgEv(g, W[0], 'c', 'del', {}); await later(c); await later(c); expect(await ids(c)).toEqual(W);
  await act(c, 'psave'); await gone(c, W); expect((await plans(c)).find(p => p.id === W[0]).name).toBe('OPEN EDIT'); expect(c.errs).toEqual([]);
});

// 27.12 (owner: «запланированные тренировки снова не отображаются в карточке клиента у тренера»): the search never came to its end while the cloud refused writes, and with many programs it took minutes
const forget = p => p.evaluate(() => { for (const k of Object.keys(localStorage)) /^tb_(bk_|q_|pg|lk|mg|cr)/.test(k) && localStorage.removeItem(k); localStorage.setItem('cs:plans', '[]'); });
const more = (api, n, f) => { const g = [...api.pg.values()][0], r = [...g.w.values()][0]; for (let i = 0; i < n; i++) { const id = 'Pgm' + (100000000 + i); api.pg.set(id, { ...g, id, at: g.at + 60 + i, w: new Map([['zz' + i, { ...r, w: 'zz' + i, ...f }]]), ev: [], q: new Map() }); } };

for (const lang of ['uk', 'ru', 'en']) test(`the cloud refuses every write and the phone lost its memory: the workouts come back, the card says so meanwhile (${lang})`, async ({ phone, api }) => {
  const c = await start(phone, api, lang), W = await ids(c);
  await c.context().addInitScript(() => { const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return; const f = C.setItem; C.setItem = (k, v, cb) => /^plans/.test(k) && localStorage.getItem('REF') ? setTimeout(() => cb && cb('STORAGE_KEYS_TOO_MUCH', false), 20) : f(k, v, cb); });
  await forget(c); await c.evaluate(() => localStorage.setItem('REF', '1')); await open(c); expect(await ids(c)).toEqual([]);
  // his own change: a write that is refused again and again
  await c.evaluate(() => { const o = window.__o; o.plans.push({ id: 'mine1', date: '2027-03-20', name: 'X', items: [] }); window.__nt.set('plans', JSON.stringify(o.plans)); });
  await act(c, 'clcardh', WHO); const T = { uk: 'Повертаємо надіслані тренування…', ru: 'Возвращаем отправленные тренировки…', en: 'Bringing back the sent workouts…' }[lang];
  await expect(c.locator('#sheetBody')).toContainText(T); if (SHOTS) await c.locator('#sheetBody .cnote', { hasText: T }).evaluate(e => e.scrollIntoView({ block: 'center' })), await c.waitForTimeout(400), await c.screenshot({ path: `${SHOTS}/povertaiemo-${lang}.png` });
  await back(c, W); await expect(c.locator('#sheetBody')).not.toContainText(T); if (SHOTS) await c.locator('#sheetBody .kpi, #sheetBody [data-a=clplans]').first().evaluate(e => e.scrollIntoView({ block: 'center' })), await c.waitForTimeout(3500), await c.screenshot({ path: `${SHOTS}/kartka-${lang}.png` });
  expect(await c.evaluate(() => window.__o.plans.some(p => p.id === 'mine1'))).toBe(true);
  await expect.poll(() => (api.err || []).map(x => x.m).join(' '), { timeout: 15000 }).toContain('plans-lost restored 3 cloud refuses STORAGE_KEYS_TOO_MUCH');
  await open(c); expect(await ids(c), 'after a restart').toEqual(W); expect(c.errs).toEqual([]);
});

test('70 newer finished programs: only the one with something ahead is read, back at the second look', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c); more(api, 70, { x: 1 });
  await forget(c); await open(c); const n = api.pgLog.length; await back(c, W);
  expect(api.pgLog.slice(n).filter(x => x.p === '/api/pg/get').length).toBeLessThan(5); expect(c.errs).toEqual([]);
});

test('lost workouts of a program outside the first 100 come back', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c); more(api, 120, { x: 1 });
  await forget(c); await open(c); await back(c, W); expect(c.errs).toEqual([]);
});

test('a workout deleted in a program that is not read stays deleted', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c); more(api, 1, { x: 1 }); const g = api.pg.get('Pgm100000000'), r = [...g.w.values()][0]; g.w = new Map([[W[0], { ...r, w: W[0] }]]);
  await forget(c); await open(c); await back(c, W.slice(1)); await gone(c, W.slice(1)); expect(c.errs).toEqual([]);
});

test('old server without the dates: every program is read, as before', async ({ phone, api }) => {
  const c = await start(phone, api), W = await ids(c); api.pgNoLd = true; more(api, 12, { x: 1 });
  await forget(c); await open(c); await back(c, W); expect(c.errs).toEqual([]);
});

// QA of #390: with the dates from the server a program without anything ahead is not read, and its older copy on the phone still had the workouts alive
for (const how of ['deleted on another device', 'done by the client']) test(`a program ${how} while the app was away stays out`, async ({ phone, api }) => {
  test.setTimeout(150000); const c = await start(phone, api), g = [...api.pg.values()][0]; await later(c); const s = api.pgLog.length;
  for (const r of g.w.values()) how[1] === 'e' ? (r.x = 1, r.v = api.pgEv(g, r.w, 'c', 'del')) : (r.dn = 'h' + r.w, r.dnn = api.pgEv(g, r.w, 'k', 'done', { r: r.dn }));
  await lose(c); for (let i = 0; i < 16 && (await ids(c)).length; i++) await c.waitForTimeout(5000); expect(await ids(c)).toEqual([]);
  await later(c, 66e4); await act(c, 'clcardh', WHO);
  for (let i = 0; i < 4; i++) { expect(await ids(c)).toEqual([]); await expect(c.locator('#sheetBody')).not.toContainText('Повертаємо надіслані'); await later(c, 25e3); }
  expect(api.pgLog.slice(s).some(x => x.p === '/api/pg/get'), 'the changed program is read').toBe(true); expect(c.errs).toEqual([]);
});

test('two clients at once: the open card of either shows the workouts, no line left; without the cloud the line goes in 2 minutes', async ({ phone, api }) => {
  const c = await start(phone, api), B = 'Борис', T = 'Повертаємо надіслані', g = [...api.pg.values()][0], id = 'PgmBoris0001';
  await c.evaluate(n => { const o = window.__o; o.cl.push({ n, at: 1, id: 'kboris0001', man: 1 }); window.__nt.set('cl', JSON.stringify(o.cl)); }, B);
  api.pg.set(id, { ...g, id, ci: 'kboris0001', cn: B, at: g.at + 5, w: new Map([...g.w].map(([w, r]) => ['bb' + w, { ...r, w: 'bb' + w }])), ev: [], q: new Map() }); await c.waitForTimeout(1500);
  await c.context().addInitScript(() => { const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return; const f = C.getItems; C.getItems = (k, cb) => localStorage.getItem('NOR') ? setTimeout(() => cb('ERR'), 20) : f(k, cb); });
  for (const n of [WHO, B]) {
    await lose(c); await open(c); await act(c, 'clcardh', n); await expect(c.locator('#sheetBody')).toContainText(T); await expect(c.locator('#sheetBody [data-a=clgenm]').first()).toBeVisible();
    await later(c); await expect.poll(async () => (await plans(c)).length, { timeout: 15000 }).toBe(6); await expect(c.locator('#sheetBody')).not.toContainText(T); await act(c, 'close');
  }
  await lose(c); await open(c); await act(c, 'clcardh', WHO); await expect(c.locator('#sheetBody')).toContainText(T); await c.evaluate(() => localStorage.setItem('NOR', '1'));
  await later(c, 13e4); await act(c, 'clcardh', WHO); await expect(c.locator('#sheetBody')).not.toContainText(T); expect(c.errs).toEqual([]);
});

test('the search and the return do not take the field away from a coach who is typing a set', async ({ phone, api }) => {
  const c = await start(phone, api), P = (await plans(c))[0], W = await ids(c);
  await c.context().addInitScript(() => { const s = window.setTimeout; window.__late = []; window.setTimeout = (f, t, ...a) => (t === 121e3 ? (window.__late.push(f), 0) : s(f, t, ...a)); });
  await lose(c, [{ id: 'mine1', date: new Date().toISOString().slice(0, 10), name: 'X', items: P.items }]); await open(c);
  await act(c, 'pstart', 'mine1'); await c.waitForTimeout(1200); await c.evaluate(() => { const o = window.__o; o.openEx = o.act.order[0]; }); await act(c, 'help', 'x'); await act(c, 'snd'); await c.waitForTimeout(800);
  const f = c.locator('#view input:visible').first(); await f.scrollIntoViewIfNeeded(); await f.tap(); await c.waitForTimeout(600); await c.evaluate(() => { window.__f = document.activeElement; });
  const same = () => c.evaluate(() => document.activeElement === window.__f && document.contains(window.__f) && window.__f.tagName); expect(await same()).toBe('INPUT');
  expect(await ids(c), 'not back yet').toEqual([]); await expect.poll(() => ids(c), { timeout: 45000 }).toEqual(W); await c.waitForTimeout(1000); expect(await same(), 'after the return').toBe('INPUT');
  expect(await c.evaluate(() => (window.__late.forEach(f => f()), window.__late.length))).toBeGreaterThan(0); await c.waitForTimeout(700); expect(await same(), 'after the timer').toBe('INPUT'); expect(c.errs).toEqual([]);
});
