// 24.12 (owner's list of 7 errors): 1 two devices, 2 a removal that comes late, 3 plans with one id, 4 a damaged quarantine, 5 the export of unsent plans, 6 the access token in the quarantine, 7 dates.
const { test, expect, URL0 } = require('../fixtures');
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const NT = HTML.replace('const DvL={}', () => 'window.__f=()=>({DxC,CqLo,DvQL,DvQA,DvDt,CqG,SyRf,SyTx,yt});window.__nt=nt;window.__o=o;window.__xe=xe;const DvL={}');
if (NT === HTML) throw new Error('hook');
const J = JSON.stringify, EX = { 'cs:ex': '["Жим лежачи","Присід"]', tb_gc3: '1', tb_prec: '1', tb_house: '2999-01-01' };
// the day of the phone (fixtures.js: Kyiv): by UTC the test failed from midnight to 2 a.m. in Kyiv
const iso = d => new Date(Date.now() + d * 864e5).toLocaleDateString('sv', { timeZone: 'Europe/Kyiv' });
const plan = (id, name, d = 1, x = 0, more = {}) => ({ id, date: typeof d === 'string' ? d : iso(d), name, items: [{ x, s: [[40, 10]] }], ...more });
const ls = (p, o) => p.evaluate(o => { for (const k in o) o[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k, o[k]); }, o);
const cloud = (p, k) => p.evaluate(k => localStorage.getItem('cs:' + k), k);
const quar = p => p.evaluate(() => localStorage.getItem('tb_quar') || '');
const names = p => p.evaluate(() => window.__o.plans.map(x => x.name).sort());
const cnames = async p => (JSON.parse(await cloud(p, 'plans')) || []).map(x => x.name).sort();
const online = p => p.evaluate(() => { window.dispatchEvent(new Event('online')); });
const shown = p => p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
const rename = async (p, id, n) => { await p.act('pedit', id); await p.locator('#pname').fill(n); await p.act('psave'); };
const waiting = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('tb_q_') || k === 'tb_bk_pt'));
// OFF = writes refused; RMKEY + RMLATE = the removal of this key is carried out so many ms later than it was asked for
const rig = p => p.addInitScript(() => {
  const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return; window.__rm = 0;
  for (const m of ['setItem', 'removeItem', 'removeItems']) { const f = C[m]; C[m] = (k, ...a) => {
    const cb = a[a.length - 1]; if (localStorage.getItem('OFF')) return void (typeof cb === 'function' && setTimeout(() => cb('NETWORK', false), 5));
    if (m === 'removeItem' && k === localStorage.getItem('RMKEY')) { window.__rm++; return void setTimeout(() => f(k, ...a), +localStorage.getItem('RMLATE')); }
    f(k, ...a);
  }; }
});
const start = async (phone, o, opt = {}) => { const p = await phone({ html: NT, ls: { ...EX, ...o }, ...opt }); await rig(p); await p.open(); await p.waitForTimeout(4500); return p; };

test('1. two open devices, no conflict: a change here keeps the plan the other one added', async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'A'), plan('p3', 'GONE', 3)]) });
  await ls(p, { 'cs:plans': J([plan('p1', 'A'), plan('p2', 'THEIRS', 2)]) }); // the other device added p2 and deleted p3
  await rename(p, 'p1', 'EDIT');
  await expect.poll(() => cnames(p), { timeout: 10000 }).toEqual(['EDIT', 'THEIRS']);
  await expect.poll(() => names(p)).toEqual(['EDIT', 'THEIRS']);
  expect(await quar(p)).toBe('');
  await p.goto(URL0); await p.waitForTimeout(3000); expect(await names(p)).toEqual(['EDIT', 'THEIRS']); expect(p.errs).toEqual([]);
});

for (const restart of [false, true]) test(`1. a change that waited for the network and the other device's changes are joined, memory follows (${restart ? 'after a restart' : 'the app stays open'})`, async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'A'), plan('p4', 'BOTH', 4)]) }); await ls(p, { OFF: '1' });
  await rename(p, 'p1', 'MINE'); await rename(p, 'p4', 'BOTH_MINE'); await p.waitForTimeout(8000);
  await ls(p, { 'cs:plans': J([plan('p1', 'A'), plan('p4', 'BOTH_THEIRS', 4), plan('p2', 'THEIRS2', 2)]), OFF: null });
  if (restart) await p.goto(URL0); else await online(p);
  await expect.poll(() => cnames(p), { timeout: 40000 }).toEqual(['BOTH_THEIRS', 'MINE', 'THEIRS2']);
  await expect.poll(() => names(p)).toEqual(['BOTH_THEIRS', 'MINE', 'THEIRS2']);
  expect(await quar(p)).toContain('BOTH_MINE'); expect(await quar(p)).not.toContain('THEIRS');
  await rename(p, 'p1', 'NEXT'); await expect.poll(() => cnames(p), { timeout: 10000 }).toEqual(['BOTH_THEIRS', 'NEXT', 'THEIRS2']);
  await expect.poll(() => waiting(p)).toEqual([]); expect(p.errs).toEqual([]);
});

test('1. the other device\'s changes come to the screen when the app is shown', async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'A')]), 'cs:idx': '["k1"]', 'cs:w_k1': J({ id: 'k1', s: Date.now() - 9e7, e: Date.now() - 8e7, sets: [[0, 50, 10, 0, 0]] }) });
  await ls(p, { 'cs:plans': J([plan('p1', 'A'), plan('p2', 'NEWPLAN', 0)]), 'cs:idx': '["k2","k1"]', 'cs:w_k2': J({ id: 'k2', s: Date.now() - 7e7, e: Date.now() - 6e7, sets: [[1, 60, 5, 0, 0]] }), 'cs:ex': '["Жим лежачи","Присід","Тяга"]' });
  await p.evaluate(() => { const n = Date.now; Date.now = () => n() + 6e4; }); await shown(p);
  await expect.poll(() => names(p), { timeout: 10000 }).toEqual(['A', 'NEWPLAN']);
  await expect.poll(() => p.evaluate(() => [window.__o.hist.map(x => x.id), window.__o.ex.length])).toEqual([['k2', 'k1'], 3]);
  await expect.poll(() => p.txt('#view')).toContain('NEWPLAN'); expect(p.errs).toEqual([]);
});

test('1. workouts, clients, measurements added on two devices: all stay', async ({ phone }) => {
  const w = (id, t) => J({ id, s: Date.now() - t, e: Date.now() - t + 1e6, sets: [[0, 50, 10, 0, 0]] });
  const p = await start(phone, { 'cs:idx': '["k1"]', 'cs:w_k1': w('k1', 9e8), 'cs:cl': J([{ n: 'Аня', id: 'kaaaabbbb1', at: 1 }]), 'cs:meas': '[["2026-11-01",100]]' }, { coach: true });
  await p.evaluate(() => window.__nt.get(['meas']));
  await ls(p, { 'cs:idx': '["k2","k1"]', 'cs:w_k2': w('k2', 8e8), 'cs:cl': J([{ n: 'Аня', id: 'kaaaabbbb1', at: 1 }, { n: 'Оля', id: 'kaaaabbbb2', at: 2 }]), 'cs:meas': '[["2026-11-01",100],["2026-11-02",101]]' });
  await p.evaluate(w => { const o = window.__o, x = JSON.parse(w); o.hist.unshift(x); window.__nt.set('w_k3', w); window.__nt.set('idx', JSON.stringify(o.hist.map(h => h.id))); window.__nt.set('meas', '[["2026-11-01",100],["2026-11-03",102]]'); }, w('k3', 7e8));
  await p.act('cladd'); await p.waitForTimeout(300); await p.locator('#cln').fill('Ілонка'); await p.act('clsave'); await p.act('close');
  await expect.poll(async () => JSON.parse(await cloud(p, 'idx')).sort(), { timeout: 10000 }).toEqual(['k1', 'k2', 'k3']);
  await expect.poll(async () => JSON.parse(await cloud(p, 'cl')).map(c => c.n).sort()).toEqual(['Аня', 'Оля', 'Ілонка'].sort());
  await expect.poll(() => cloud(p, 'meas')).toBe('[["2026-11-01",100],["2026-11-02",101],["2026-11-03",102]]');
  await expect.poll(() => p.evaluate(() => [window.__o.hist.map(h => h.id), window.__o.cl.length])).toEqual([['k3', 'k2', 'k1'], 3]);
  expect(await quar(p)).toBe(''); expect(p.errs).toEqual([]);
});

for (const restart of [false, true]) test(`1. a new exercise on both devices: every plan keeps its own exercise (${restart ? 'after a restart' : 'the app stays open'})`, async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'A')]) }); await ls(p, { OFF: '1' });
  await p.evaluate(m => { const o = window.__o; o.ex.push('Моя'); window.__nt.set('ex', JSON.stringify(o.ex)); o.plans.push(m); window.__nt.set('plans', JSON.stringify(o.plans)); }, plan('m1', 'MINE', 2, 2));
  await p.waitForTimeout(8000);
  await ls(p, { 'cs:ex': '["Жим лежачи","Присід","Їхня"]', 'cs:plans': J([plan('p1', 'A'), plan('t1', 'THEIRS', 3, 2)]), OFF: null });
  if (restart) await p.goto(URL0); else await online(p);
  const by = J({ A: 'Жим лежачи', MINE: 'Моя', THEIRS: 'Їхня' });
  await expect.poll(async () => { const e = JSON.parse(await cloud(p, 'ex')), r = {}; for (const x of JSON.parse(await cloud(p, 'plans')).sort((a, b) => (a.name < b.name ? -1 : 1))) r[x.name] = e[x.items[0].x]; return J(r); }, { timeout: 40000 }).toBe(by);
  await expect.poll(() => p.evaluate(() => { const o = window.__o, r = {}; for (const x of o.plans.slice().sort((a, b) => (a.name < b.name ? -1 : 1))) r[x.name] = o.ex[x.items[0].x]; return JSON.stringify(r); })).toBe(by);
  expect(p.errs).toEqual([]);
});

test('2. a removal carried out late does not take the record written after it; one removal is sent, not two', async ({ phone }) => {
  const p = await start(phone, { 'cs:cfx': '{"a":1}' }); await ls(p, { RMKEY: 'cfx', RMLATE: '1500' });
  await p.evaluate(async () => { const n = window.__nt; n.del('cfx'); await new Promise(r => setTimeout(r, 300)); n.set('cfx', '{"NEW":1}'); });
  await p.waitForTimeout(3000);
  expect(await cloud(p, 'cfx')).toBe('{"NEW":1}'); expect(await p.evaluate(() => window.__rm)).toBe(1);
  await expect.poll(() => waiting(p)).toEqual([]);
});
test('2. the removal is answered only after the write went on without it: the record is sent once more', async ({ phone }) => {
  const p = await start(phone, { 'cs:cfx': '{"a":1}' }); await ls(p, { RMKEY: 'cfx', RMLATE: '15000' });
  await p.evaluate(() => { const n = window.__nt; n.del('cfx'); n.set('cfx', '{"NEW":1}'); });
  await expect.poll(() => cloud(p, 'cfx'), { timeout: 14500 }).toBe('{"NEW":1}');
  await p.waitForTimeout(4500); await expect.poll(() => cloud(p, 'cfx')).toBe('{"NEW":1}');
});
test('2. finish a workout and start a new one at once: the new one is there after a restart', async ({ phone }) => {
  const act = J({ id: 'old', s: Date.now() - 1e5, order: [0], sets: [] });
  const p = await start(phone, { 'cs:act': act, tb_actm: act }); await ls(p, { RMKEY: 'act', RMLATE: '2000' });
  await p.act('finish'); await p.act('finish'); await p.waitForTimeout(200); expect(await p.evaluate(() => window.__o.act)).toBeNull();
  await p.act('pnew'); await p.act('close');
  await p.evaluate(() => { const o = window.__o; o.act = { id: 'NEW', s: Date.now(), order: [0], sets: [[0, 100, 5, 0, 1]] }; const j = JSON.stringify(o.act); window.__nt.set('act', j); localStorage.setItem('tb_actm', j); });
  await p.waitForTimeout(3500); await p.goto(URL0); await p.waitForTimeout(3000);
  expect(await p.evaluate(() => window.__o.act && window.__o.act.id)).toBe('NEW');
});

test('3. different plans with one id: each gets its own, deleting one leaves the other; the sent one keeps the id', async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'FIRST', 1), plan('p1', 'SECOND', 2), plan('p5', 'C1', 3), plan('p5', 'SENT', 4, 0, { sent: 1 })]) });
  const L = await p.evaluate(() => window.__o.plans.map(x => [x.name, x.id]));
  expect(new Set(L.map(x => x[1])).size).toBe(4); expect(Object.fromEntries(L)).toMatchObject({ FIRST: 'p1', SENT: 'p5' });
  await p.act('pedit', 'p1'); await p.act('pdel'); await p.act('pdel');
  await expect.poll(() => cnames(p), { timeout: 10000 }).toEqual(['C1', 'SECOND', 'SENT']);
  await p.goto(URL0); await p.waitForTimeout(3000);
  expect(Object.fromEntries(await p.evaluate(() => window.__o.plans.map(x => [x.name, x.id])))).toEqual(Object.fromEntries(L.filter(x => x[0] !== 'FIRST')));
  // one that appears while the app is open is not deleted together with the other either
  await p.evaluate(d => { window.__o.plans.push(d); }, plan(Object.fromEntries(L).SECOND, 'THIRD', 5));
  await p.act('pedit', Object.fromEntries(L).SECOND); await p.act('pdel'); await p.act('pdel'); await p.waitForTimeout(500);
  expect(await names(p)).toEqual(['C1', 'SENT', 'THIRD']); expect(p.errs).toEqual([]);
});

for (const bad of ['[null]', '["s",3,null]', '{"a":1}', '[{']) test(`4. a damaged quarantine on the phone (${bad}) does not stop the start`, async ({ phone }) => {
  const p = await start(phone, { tb_quar: bad, 'cs:quar': J([null, { k: 'x', w: 'y', at: Date.now(), h: 'abc', d: 1 }]), 'cs:plans': J([plan('p1', 'A')]) });
  expect(await names(p)).toEqual(['A']); expect(JSON.parse(await quar(p)).map(x => x.h)).toEqual(['abc']); expect(p.errs).toEqual([]);
});

for (const lang of ['uk', 'ru', 'en']) test(`5. the export has the plans the person sees and says that they are not in the cloud yet (${lang})`, async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'OLD')]) }, { lang }); let body = ''; p.on('request', r => { if (r.url().endsWith('/api/export')) body = r.postData() || ''; });
  await ls(p, { OFF: '1' }); await rename(p, 'p1', 'FRESH'); await p.waitForTimeout(500); await p.act('dexp');
  await expect.poll(() => body, { timeout: 15000 }).not.toBe('');
  const d = JSON.parse(JSON.parse(body).d); expect(d.data.plans.map(x => x.name)).toEqual(['FRESH']); expect(d.unsent).toContain('plans');
  await expect.poll(() => p.evaluate(() => document.getElementById('toast').textContent)).toMatch({ uk: /ще не в хмарі/, ru: /ещё не в облаке/, en: /not in Telegram cloud yet/ }[lang]);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/vyvantazhennia-${lang}.png` });
  await ls(p, { OFF: null }); await online(p); await expect.poll(() => waiting(p), { timeout: 40000 }).toEqual([]);
  body = ''; await p.act('dexp'); await expect.poll(() => body, { timeout: 15000 }).not.toBe(''); expect(JSON.parse(JSON.parse(body).d).unsent).toBeUndefined();
});

test('6. the access token never gets into the quarantine, an old entry loses it', async ({ phone }) => {
  const cl = J([{ n: 'Аня', id: 'kaaaabbbb1', sh: 'TOKSECRET1', shl: 1 }]), at = Date.now();
  const was = [{ k: 'cl', w: 'unsent', at, h: 'q1', d: { key: 'cl', v: cl } }, { k: 'cl', w: 'n', at, h: 'q2', d: { n: '', sh: 'TOKSECRET2' } }];
  const p = await start(phone, { 'cs:cl': J([{ n: '', sh: 'TOKSECRET3', at: 5 }]), 'cs:quar': J(was), tb_quar: J(was) }, { coach: true });
  await p.evaluate(v => { const f = window.__f(); f.CqLo('cl', { at: 1, h: ['?'], n: 'x', v }, 0, '[]'); f.CqLo('cl', { at: 2, h: ['q'], n: 'x', v: v.replace('Аня', 'Оля') }, 1, '[]'); f.DvQA('cl', 'dup', JSON.parse(v)[0]); f.DvQA('cl', 'hole', v.slice(0, -10)); }, cl);
  await p.waitForTimeout(2000);
  for (const q of [await quar(p), await cloud(p, 'quar')]) { expect(q).not.toMatch(/TOKSECRET|shl?\\*"/); expect(q).toContain('Аня'); expect(q).toContain('Оля'); expect(JSON.parse(q).length).toBe(6); }
  expect(p.errs).toEqual([]);
});

test('7. dates: zeros are added, a day no calendar has goes to the quarantine', async ({ phone }) => {
  const t = iso(1).split('-'), short = `${t[0]}-${+t[1]}-${+t[2]}`;
  const p = await start(phone, { 'cs:plans': J([plan('a', 'FEB31', '2027-02-31'), plan('b', 'M13', '2026-13-45'), plan('c', 'SHORT', '2027-2-3'), plan('d', 'NEAR', short), plan('e', 'LEAP', '2028-02-29'), plan('f', 'NOLEAP', '2027-02-29')]), 'cs:meas': '[["2026-11-3",100],["2026-02-30",99]]' });
  expect(await p.evaluate(() => Object.fromEntries(window.__o.plans.map(x => [x.name, x.date])))).toEqual({ SHORT: '2027-02-03', NEAR: iso(1), LEAP: '2028-02-29' });
  const q = JSON.parse(await quar(p)); expect(q.filter(x => x.k === 'plans').map(x => x.d.name).sort()).toEqual(['FEB31', 'M13', 'NOLEAP']);
  expect(await p.evaluate(() => ['2026-1-5', '2024-02-29', '2026-04-31', '0000-0-0', '2026-01-05T10:00'].map(window.__f().DvDt))).toEqual(['2026-01-05', '2024-02-29', null, null, '2026-01-05']);
  expect(p.errs).toEqual([]);
});

// two phones of one account with one real shared cloud; OLD_APP_HTML = the second one still runs an older version (default: the same)
const OLD = process.env.OLD_APP_HTML && fs.readFileSync(process.env.OLD_APP_HTML, 'utf8').replace(/const Dv[DL]=/, x => 'window.__nt=nt;window.__o=o;' + x);
test(`1. two phones of one account${OLD ? ', one with an older version' : ''}: edits in turn and at the same moment, both end with the same list, no endless writes`, async ({ phone }) => {
  const M = new Map([['ok16', '1'], ['tos1', '1'], ['ex', EX['cs:ex']], ['plans', J([plan('p1', 'A'), plan('p2', 'B', 2, 1, { items: [{ x: 1, s: [[40, 10]], c: 'к'.repeat(3000) }] })])]]); let writes = 0;
  const dev = async html => {
    const p = await phone({ html, ls: { tb_gc3: '1', tb_prec: '1', tb_house: '2999-01-01' } });
    await p.exposeFunction('__cl', (m, k, v) => { if (m === 'setItem') { writes++; M.set(k, v); return true; } if (m === 'removeItem') return M.delete(k), true; if (m === 'removeItems') return k.forEach(x => M.delete(x)), true; if (m === 'getKeys') return [...M.keys()]; if (m === 'getItem') return M.get(k) || ''; return Object.fromEntries(k.map(x => [x, M.get(x) || ''])); });
    await p.addInitScript(() => { const C = window.Telegram && Telegram.WebApp.CloudStorage; if (C) for (const m of Object.keys(C)) C[m] = (...a) => { const cb = typeof a[a.length - 1] === 'function' ? a.pop() : null; window.__cl(m, a[0], a[1]).then(r => cb && cb(null, r)); }; });
    await p.open(); await p.waitForTimeout(4500); return p;
  };
  const a = await dev(NT), b = await dev(OLD || NT);
  const val = k => { const v = M.get(k) || ''; if (!v.startsWith('@@ch:')) return v; const [, n, g] = /^@@ch:(\d+):(.*)$/.exec(v); return [...Array(+n)].map((_, i) => M.get(`${k}__${g}_${i}`)).join(''); };
  const list = () => JSON.parse(val('plans')).map(x => x.name).sort();
  const add = (p, x) => p.evaluate(x => { const o = window.__o; o.plans.push(x); window.__nt.set('plans', JSON.stringify(o.plans)); }, x);
  if (OLD) { await add(b, plan('b1', 'FROM_OLD', 3)); await b.waitForTimeout(1500); await rename(a, 'p1', 'A2'); await expect.poll(list, { timeout: 10000 }).toEqual(['A2', 'B', 'FROM_OLD']); expect([...a.errs, ...b.errs]).toEqual([]); return; }
  await add(b, plan('b1', 'B1', 3)); await b.waitForTimeout(1500); await rename(a, 'p1', 'A2'); await a.waitForTimeout(1500); await rename(b, 'p2', 'B2');
  await expect.poll(list, { timeout: 10000 }).toEqual(['A2', 'B1', 'B2']);
  await Promise.all([add(a, plan('a3', 'A3', 4)), add(b, plan('b3', 'B3', 5))]); await a.waitForTimeout(2500); // the same moment: the later write may win in the cloud
  await rename(a, 'p1', 'A4'); await a.waitForTimeout(1500); await online(b); await b.waitForTimeout(1500); await online(a); await a.waitForTimeout(1500);
  expect(await names(b)).toEqual(list()); expect(await names(a)).toEqual(list());
  const w = writes; for (let i = 0; i < 4; i++) { await online(a); await online(b); await a.waitForTimeout(700); } expect(writes).toBe(w);
  expect(await quar(a) + await quar(b)).toBe(''); expect([...a.errs, ...b.errs]).toEqual([]);
});

// what QA found in the joining itself
const byName = p => p.evaluate(() => { const o = window.__o, g = k => localStorage.getItem('cs:' + k), e = JSON.parse(g('ex')), r = { mem: {}, cloud: {}, hist: {} }; for (const x of o.plans) r.mem[x.name] = o.ex[x.items[0].x]; for (const x of JSON.parse(g('plans'))) r.cloud[x.name] = e[x.items[0].x]; for (const h of o.hist) r.hist[h.id] = [o.ex[h.sets[0][0]], e[JSON.parse(g('w_' + h.id)).sets[0][0]]]; return r; });
const pushEx = (p, n) => p.evaluate(n => { const o = window.__o; o.ex.push(n); window.__nt.set('ex', JSON.stringify(o.ex)); }, n);
const EX3 = '["Жим лежачи","Присід","Їхня"]';
test('1. the export reads every key once more: the next change still keeps what the other device added', async ({ phone }) => {
  const A = { n: 'Аня', id: 'k1aaaaaa', at: 1 }, long = plan('p1', 'A', 1, 0, { items: [{ x: 0, s: [[40, 10]], c: 'к'.repeat(3000) }] });
  const ch = (v, g) => { const n = Math.ceil(v.length / 2000), o = { 'cs:plans': `@@ch:${n}:${g}` }; for (let i = 0; i < n; i++) o[`cs:plans__${g}_${i}`] = v.slice(i * 2000, i * 2000 + 2000); return o; };
  const p = await start(phone, { ...ch(J([long]), 'gena'), 'cs:cl': J([A]) }, { coach: true });
  await ls(p, { ...ch(J([long, plan('p2', 'THEIRS', 2)]), 'genb'), 'cs:cl': J([A, { n: 'Оля', id: 'k2aaaaaa', at: 2 }]) });
  await p.act('dexp'); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = window.__o; o.cl.push({ n: 'Ілонка', id: 'k3aaaaaa', at: 3 }); window.__nt.set('cl', JSON.stringify(o.cl)); o.plans[0].name = 'EDIT'; window.__nt.set('plans', JSON.stringify(o.plans)); });
  await expect.poll(async () => JSON.parse(await cloud(p, 'cl')).map(c => c.n).sort()).toEqual(['Ілонка', 'Аня', 'Оля']);
  await expect.poll(() => names(p)).toEqual(['EDIT', 'THEIRS']); expect(await p.evaluate(() => window.__o.cl.length)).toBe(3); expect(p.errs).toEqual([]);
});
test('1. an exercise added here does not change the exercises in the plans and workouts of the other device', async ({ phone }) => {
  const W = (id, x, t) => J({ id, s: Date.now() - t, e: Date.now() - t + 1e6, sets: [[x, 60, 5, 0, 0]] });
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'A')]), 'cs:idx': '["k1"]', 'cs:w_k1': W('k1', 0, 9e7) });
  await ls(p, { 'cs:ex': EX3, 'cs:plans': J([plan('p1', 'A'), plan('t1', 'THEIRS', 3, 2)]), 'cs:idx': '["k2","k1"]', 'cs:w_k2': W('k2', 2, 8e7) });
  await pushEx(p, 'Моя');
  await expect.poll(() => byName(p).then(J), { timeout: 10000 }).toBe(J({ mem: { A: 'Жим лежачи', THEIRS: 'Їхня' }, cloud: { A: 'Жим лежачи', THEIRS: 'Їхня' }, hist: { k2: ['Їхня', 'Їхня'], k1: ['Жим лежачи', 'Жим лежачи'] } }));
});
for (const sent of [false, true]) test(`1. a restart, the other device added only an exercise: my ${sent ? 'plan already sent' : 'unsent plan'} keeps its exercise`, async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'A')]) }); await ls(p, { OFF: '1' });
  await pushEx(p, 'Моя'); await p.evaluate(m => { const o = window.__o; o.plans.push(m); window.__nt.set('plans', JSON.stringify(o.plans)); }, plan('m1', 'MINE', 2, 2));
  await p.waitForTimeout(500);
  if (sent) await p.evaluate(() => { localStorage.setItem('cs:plans', localStorage.getItem('tb_bk_plans')); localStorage.removeItem('tb_bk_pt'); });
  await ls(p, { 'cs:ex': EX3, OFF: null }); await p.goto(URL0);
  const by = J({ A: 'Жим лежачи', MINE: 'Моя' });
  await expect.poll(() => byName(p).then(r => J([r.mem, r.cloud])).catch(() => ''), { timeout: 20000 }).toBe(`[${by},${by}]`);
});
test('1. the generator draft and an exercise not saved yet keep their numbers', async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'A')]) }); await p.act('genopen'); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = window.__o, man = [{ n: 'T', mg: [], pi: [{ x: 2, s: [[0, 10]] }] }]; o.ex.push('Моя'); o.gen.man = man; localStorage.setItem('tb_gen', JSON.stringify({ ...JSON.parse(localStorage.getItem('tb_gen') || '{}'), man })); localStorage.setItem('tb_genp', JSON.stringify({ '@me': { man } })); });
  await ls(p, { 'cs:ex': EX3 }); await online(p);
  await expect.poll(() => p.evaluate(() => { const o = window.__o, G = JSON.parse(localStorage.getItem('tb_gen')), P = JSON.parse(localStorage.getItem('tb_genp')); return [o.ex[2], ...[o.gen, G, P['@me']].map(g => o.ex[g.man[0].pi[0].x])]; })).toEqual(['Їхня', 'Моя', 'Моя', 'Моя']);
});
test('1. a plan deleted on the other device does not come back because the app marked it here («received»)', async ({ phone }) => {
  const b = plan('p2', 'B', 2, 0, { who: 'Аня', cid: 'k1aaaaaa', sent: 1 });
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'A'), b]), 'cs:cl': J([{ n: 'Аня', id: 'k1aaaaaa', at: 1 }]) }, { coach: true }); await ls(p, { OFF: '1' });
  await p.evaluate(() => { const o = window.__o; o.plans.find(q => q.id === 'p2').got = 123; window.__nt.set('plans', JSON.stringify(o.plans)); }); await p.waitForTimeout(500);
  await ls(p, { 'cs:plans': J([plan('p1', 'A')]), OFF: null }); await online(p);
  await expect.poll(() => names(p), { timeout: 15000 }).toEqual(['A']); await expect.poll(() => cnames(p)).toEqual(['A']);
});
const pair = async (phone, foods, opt = {}) => {
  const M = new Map([...(foods ? [['foods', foods]] : []), ['ok16', '1'], ['tos1', '1'], ['ex', '["Жим лежачи","Присід"]'], ['plans', J([plan('p1', 'A')])]]);
  const dev = async () => {
    const p = await phone({ html: NT, ls: { tb_gc3: '1', tb_prec: '1', tb_house: '2999-01-01', tb_exfix2: '1' }, ...opt });
    await p.exposeFunction('__cl', async (m, k, v) => {
      const zz = () => new Promise(r => setTimeout(r, 200)); await zz(); let q = true;
      if (m === 'setItem') M.set(k, v); else if (m === 'removeItem') M.delete(k); else if (m === 'removeItems') k.forEach(y => M.delete(y)); else if (m === 'getKeys') q = [...M.keys()]; else if (m === 'getItem') q = M.get(k) || ''; else q = Object.fromEntries(k.map(y => [y, M.get(y) || '']));
      await zz(); return q;
    });
    await p.addInitScript(() => { const C = window.Telegram && Telegram.WebApp.CloudStorage; if (C) for (const m of Object.keys(C)) C[m] = (...a) => { const cb = typeof a[a.length - 1] === 'function' ? a.pop() : null; window.__cl(m, a[0], a[1]).then(r => cb && cb(null, r)); }; });
    await p.open(); await p.waitForTimeout(6000); return p;
  };
  const [a, b] = await Promise.all([dev(), dev()]);
  return [M, a, b];
};
const exOf = M => { const e = JSON.parse(M.get('ex')); return J(JSON.parse(M.get('plans')).map(x => [x.name, x.items.map(i => e[i.x]).join('+')]).sort()); };
const exMem = p => p.evaluate(() => JSON.stringify(window.__o.plans.map(x => [x.name, x.items.map(i => window.__o.ex[i.x]).join('+')]).sort()));
for (const [gap, ea] of [[0, ['ВпрА']], [150, ['ВпрА']], [300, ['ВпрА']], [0, ['А1', 'А2', 'А3']], [300, ['А1', 'А2', 'А3']]]) test(`1. two phones, a slow network, both add a plan with new exercises (${ea.length} and 1) ${gap} ms apart: both plans stay, each with its own exercises`, async ({ phone }) => {
  const [M, a, b] = await pair(phone);
  const add = (p, n, E) => p.evaluate(([x, E]) => { const o = window.__o; x.items = E.map(e => ({ x: o.ex.push(e) - 1, s: [[40, 10]] })); window.__nt.set('ex', JSON.stringify(o.ex)); o.plans.push(x); window.__nt.set('plans', JSON.stringify(o.plans)); }, [plan(n, n, 3), E]);
  await Promise.all([add(a, 'PA', ea), b.waitForTimeout(gap).then(() => add(b, 'PB', ['ВпрБ']))]);
  const want = J([['A', 'Жим лежачи'], ['PA', ea.join('+')], ['PB', 'ВпрБ']]);
  await expect.poll(() => exOf(M), { timeout: 25000 }).toBe(want);
  await expect.poll(() => exMem(a), { timeout: 25000 }).toBe(want); await expect.poll(() => exMem(b), { timeout: 25000 }).toBe(want);
  expect(await quar(a) + await quar(b)).toBe(''); expect([...a.errs, ...b.errs]).toEqual([]);
});
test('1. an older app wrote a shorter list of exercises over ours: ours go after it, the plans keep them', async ({ phone }) => {
  const p = await start(phone, { 'cs:ex': '["Жим лежачи","Присід","Х","У"]', 'cs:plans': J([plan('p1', 'PX', 1, 2), plan('p2', 'PY', 2, 3)]) });
  await ls(p, { 'cs:ex': EX3 }); await online(p);
  const by = J({ PX: 'Х', PY: 'У' }); await expect.poll(() => byName(p).then(r => J([r.mem, r.cloud])), { timeout: 15000 }).toBe(`[${by},${by}]`);
});
test('1. in turn: the later change of the other phone stays when this one changes another plan right after', async ({ phone }) => {
  const [M, a, b] = await pair(phone), N = () => JSON.parse(M.get('plans')).map(x => x.name).sort();
  const ren = (p, id, n) => p.evaluate(([id, n]) => { const o = window.__o; o.plans.find(x => x.id === id).name = n; window.__nt.set('plans', JSON.stringify(o.plans)); }, [id, n]);
  await a.evaluate(x => { window.__o.plans.push(x); window.__nt.set('plans', JSON.stringify(window.__o.plans)); }, plan('p2', 'B', 2)); await ren(a, 'p1', 'A-1');
  await a.waitForTimeout(6500); await online(b); await expect.poll(() => names(b)).toEqual(['A-1', 'B']);
  await ren(b, 'p1', 'B-later'); await expect.poll(N).toEqual(['B', 'B-later']); await b.close(); await ren(a, 'p2', 'B2');
  await expect.poll(N, { timeout: 10000 }).toEqual(['B-later', 'B2']); await a.waitForTimeout(5000); expect(N()).toEqual(['B-later', 'B2']);
  await expect.poll(() => names(a)).toEqual(['B-later', 'B2']); expect(await quar(a)).toBe('');
});
test('1. the product chosen on the open sheet stays the same when the list of the other phone comes', async ({ phone }) => {
  const f = (n, k) => [n, k, 10, 5, 3, 0, 0], p = await start(phone, { 'cs:foods': J([f('Йогурт мій', 61), f('Сир мій', 222)]) });
  await p.act('tab', 'food'); await p.waitForTimeout(300); if (!(await p.locator('#view [data-a=fadd][data-x="99"]').count())) { await p.act('mpcreate'); await p.waitForTimeout(500); } await p.act('fadd', '99'); await p.waitForTimeout(400); await p.locator('#fn').fill('Сир мій', { force: true, timeout: 8000 }); await p.waitForTimeout(400);
  const src = await p.evaluate(() => window.__o._fsrc); expect(src).toBe('c1');
  await ls(p, { 'cs:foods': J([f('Чужий', 999), f('Йогурт мій', 61), f('Сир мій', 222)]) }); await online(p);
  await expect.poll(() => p.evaluate(() => window.__o._fsrc)).toBe('c2');
  await p.act('fsave', '99'); await expect.poll(() => p.evaluate(() => Object.fromEntries(window.__o.foods.map(x => [x[0], x[1]])))).toEqual({ 'Чужий': 999, 'Йогурт мій': 61, 'Сир мій': 222 });
  expect(await p.evaluate(() => window.__o.foods.length)).toBe(3); expect(p.errs).toEqual([]);
});
test('1. two phones, both add one plan with a new exercise after another: every plan keeps its own exercise, the writes stop', async ({ phone }) => {
  const [M, a, b] = await pair(phone);
  const run = async (p, t) => { for (let i = 0; i < 8; i++) { await p.evaluate(([t, i]) => { const o = window.__o, n = t + 'ex' + i, x = o.ex.push(n) - 1; window.__nt.set('ex', JSON.stringify(o.ex)); o.plans.push({ id: t + 'p' + i, date: '2027-01-0' + (i + 1), name: n, items: [{ x, s: [[1, 1]] }] }); window.__nt.set('plans', JSON.stringify(o.plans)); }, [t, i]); await p.waitForTimeout(200 + ((i * 397 + t.charCodeAt(0) * 131) % 1400)); } };
  await Promise.all([run(a, 'a'), run(b, 'b')]);
  const want = J([['A', 'Жим лежачи'], ...['a', 'b'].flatMap(t => [...Array(8)].map((_, i) => [t + 'ex' + i, t + 'ex' + i]))]);
  await expect.poll(() => exOf(M), { timeout: 40000 }).toBe(want); await a.waitForTimeout(5000);
  await online(a); await online(b); await expect.poll(() => exMem(a), { timeout: 20000 }).toBe(want); await expect.poll(() => exMem(b), { timeout: 20000 }).toBe(want); expect(exOf(M)).toBe(want);
});
test('1. a plan the other phone changed right after a new exercise takes one more new exercise later: both stay in it', async ({ phone }) => {
  const [M, a, b] = await pair(phone), off = (p, v) => p.evaluate(v => { const C = Telegram.WebApp.CloudStorage; if (v) { window.__gs = C.getItems; window.__ss = C.setItem; C.getItems = (k, cb) => setTimeout(() => cb('NETWORK'), 5); C.setItem = (k, x, cb) => setTimeout(() => cb && cb('NETWORK', false), 5); } else { C.getItems = window.__gs; C.setItem = window.__ss; } }, v);
  const add = (p, id, e) => p.evaluate(([id, e]) => { const o = window.__o, x = o.ex.push(e) - 1; let q = o.plans.find(z => z.id === id); q || o.plans.push((q = { id, date: '2027-01-05', name: id, items: [] })); q.items.push({ x, s: [[1, 1]] }); window.__nt.set('ex', JSON.stringify(o.ex)); window.__nt.set('plans', JSON.stringify(o.plans)); }, [id, e]);
  await add(a, 'PA', 'E1'); await expect.poll(() => exOf(M)).toContain('E1'); await online(b); await expect.poll(() => exMem(b)).toContain('E1');
  await b.evaluate(() => { const o = window.__o; o.plans.find(x => x.id === 'PA').items[0].s = [[9, 9]]; window.__nt.set('plans', JSON.stringify(o.plans)); });
  await expect.poll(() => M.get('plans')).toContain('[[9,9]]'); await online(a); await a.waitForTimeout(18000);
  await off(a, 1); await add(a, 'PA', 'E2'); await add(b, 'PB', 'X9'); await expect.poll(() => exOf(M)).toContain('X9'); await off(a, 0); await online(a);
  const want = J([['A', 'Жим лежачи'], ['PA', 'E1+E2'], ['PB', 'X9']]);
  await expect.poll(() => exOf(M), { timeout: 20000 }).toBe(want); await expect.poll(() => exMem(a)).toBe(want);
});
test('1. «rename everywhere» right after a change of the plan stays, also when an exercise with the former name is added', async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'A')]) }); await rename(p, 'p1', 'A2');
  await p.evaluate(() => { const o = window.__o, n = window.__nt; o.ex[0] = 'Гакк машина'; n.set('ex', JSON.stringify(o.ex)); o.ex.push('Жим лежачи'); n.set('ex', JSON.stringify(o.ex)); });
  await p.waitForTimeout(6000); await online(p); await p.waitForTimeout(1000);
  expect((await byName(p)).mem).toEqual({ A2: 'Гакк машина' }); expect((await byName(p)).cloud).toEqual({ A2: 'Гакк машина' });
});
