// 24.12 (owner's check, items 3 and 8): a chunk of a long CloudStorage value is missing. Before: the cut list was written over the whole one (60 studies → 20, 160 exercises → 1).
const { test, expect, URL0 } = require('../fixtures');
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const NT = HTML.replace('const DvL=', () => 'window.__nt=nt;window.__o=o;window.__L=()=>LbL();window.__M=()=>Os();window.__x={os,Mi,up};const DvL=');
const J = JSON.stringify, day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const chunked = (key, v, miss = -1, g = 'gen1') => { const n = Math.ceil(v.length / 2000), o = { ['cs:' + key]: '@@ch:' + n + ':' + g }; for (let i = 0; i < n; i++) i === miss || (o['cs:' + key + '__' + g + '_' + i] = v.slice(i * 2000, (i + 1) * 2000)); return o; };
const cloud = (p, k) => p.evaluate(k => { const v = localStorage.getItem('cs:' + k) || '', m = /^@@ch:(\d+):(.*)$/.exec(v); let s = v; if (m) { s = ''; for (let i = 0; i < +m[1]; i++) s += localStorage.getItem('cs:' + k + '__' + m[2] + '_' + i) || ''; } try { return JSON.parse(s); } catch { return 'broken'; } }, k);
const drop = (p, k) => p.evaluate(k => localStorage.removeItem(k), k);
const labs = pad => { const L = []; for (let i = 0; i < 60; i++) { const x = { id: 'x' + String(i).padStart(3, '0'), d: '2026-0' + (1 + i % 9) + '-10', it: [['Glucose', 'glucose', 5, 'ммоль/л', 3.9, 5.6]], lab: '' }; x.lab = 'L'.repeat(pad ? 99 - J(x).length : i % 17); L.push(x); } return L; };
const EX = [...Array(160)].map((x, i) => 'Вправа номер ' + i + (i % 13 ? ' ' + 'я'.repeat(i % 13) : '')), CL = [...Array(80)].map((x, i) => ({ n: 'Клієнт ' + i, at: 1e12 + i, id: 'kabc' + String(i).padStart(6, '0'), c: 'n'.repeat(i % 11) }));
const quar = p => p.evaluate(() => (JSON.parse(localStorage.getItem('tb_quar') || '[]')).map(x => x.k + '.' + x.w));

const TX = { uk: 'Усе відновлено з телефону', ru: 'Всё восстановлено с телефона', en: 'Everything was restored from this phone' };
for (const lang of ['uk', 'ru', 'en']) test(`a lost chunk: every list comes back whole from the phone copy and is written again (${lang})`, async ({ phone }) => {
  const L = labs(0), p = await phone({ html: NT, lang, coach: true, ls: { 'cs:labr': '1', ...chunked('labs', J(L)), ...chunked('ex', J(EX)), ...chunked('cl', J(CL)) } });
  await p.open(); await p.waitForTimeout(1000); await p.evaluate(() => window.__L());
  for (const k of ['labs', 'ex', 'cl']) await drop(p, 'cs:' + k + '__gen1_1');
  await p.goto(URL0); await expect(p.locator('body')).toContainText(TX[lang], { timeout: 15000 });
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/broken-${lang}.png` });
  await p.evaluate(() => window.__L());
  await expect.poll(async () => [await cloud(p, 'labs'), await cloud(p, 'ex'), (await cloud(p, 'cl')).length], { timeout: 15000 }).toEqual([L, EX, 80]);
  expect(await quar(p)).toEqual([]);
  expect(p.errs).toEqual([]);
});

test('the chunk is in the cloud but did not come: nothing is written; it comes a moment later → the whole list', async ({ phone }) => {
  const L = labs(0), p = await phone({ html: NT, ls: { 'cs:labr': '1', ...chunked('labs', J(L)) } });
  await p.addInitScript(() => { const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return; const g = C.getItems; window.__hide = 1; C.getItems = (k, cb) => g(k, (e, o) => { if (window.__hide && 'labs__gen1_1' in o) o['labs__gen1_1'] = ''; cb(e, o); }); });
  await p.open();
  expect(await p.evaluate(() => window.__L().then(() => 'read', e => e.message))).toBe('cloud-read');
  expect(await cloud(p, 'labs')).toEqual(L);
  expect(await p.evaluate(() => { const r = window.__L(); setTimeout(() => { window.__hide = 0; }, 900); return r.then(x => x.length); })).toBe(60);
  expect(await cloud(p, 'labs')).toEqual(L);
});

test('an empty answer for a list the phone knows, while the cloud has it: not taken as «no exercises»', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { ...chunked('ex', J(EX)) } });
  await p.open(); await p.waitForTimeout(800);
  await p.addInitScript(() => { const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return; const g = C.getItems; C.getItems = (k, cb) => g(k, (e, o) => { if ('ex' in o) o.ex = ''; cb(e, o); }); });
  await p.goto(URL0); await expect(p.locator('#bootRetry')).toBeVisible({ timeout: 20000 });
  expect(await cloud(p, 'ex')).toEqual(EX);
});

for (const pad of [0, 1]) test('no phone copy: whole records of the other chunks stay, the raw text goes to the quarantine' + (pad ? ' (the text with a hole is valid JSON)' : ''), async ({ phone }) => {
  const L = labs(pad), p = await phone({ html: NT, ls: { 'cs:labr': '1', ...chunked('labs', J(L), 1) } });
  await p.open(); const R = await p.evaluate(() => window.__L());
  expect(R.length).toBeGreaterThanOrEqual(38);
  for (const x of R) expect(L).toContainEqual(x); // no record glued from two halves
  expect(await quar(p)).toEqual(['labs.hole']);
  await expect.poll(async () => (await cloud(p, 'labs')).length, { timeout: 10000 }).toBe(R.length);
});

test('no phone copy: an older copy of the phone fills the gap', async ({ phone }) => {
  const L = labs(0), p = await phone({ html: NT, ls: { 'cs:labr': '1', ...chunked('labs', J(L), 1), tb_bk_labs: J(L.slice(0, 55)) } });
  await p.open(); expect((await p.evaluate(() => window.__L())).map(x => x.id).sort()).toEqual(L.map(x => x.id));
});

test('no phone copy: exercises keep their numbers, clients / products / measurements / history keep what is left', async ({ phone }) => {
  const meas = [...Array(200)].map((x, i) => [day(-i * 3), 1.5 + i % 7, 90, 80, 40, 40, 60, 60, 80 + i % 5]).reverse(), foods = [...Array(120)].map((x, i) => ['Продукт ' + i + 'z'.repeat(i % 7), 100, 10, 5, 5]);
  const wid = [...Array(230)].map((x, i) => 'w' + (1e8 + i * 37).toString(36) + 'q'.repeat(i % 3)), W = {};
  wid.forEach((id, i) => { W['cs:w_' + id] = J({ id, s: Date.now() - (i + 1) * 864e5, e: Date.now() - (i + 1) * 864e5 + 3e6, sets: [[i % 160, 60, 10, 0, 5]] }); });
  const p = await phone({ html: NT, coach: true, ls: { ...chunked('ex', J(EX), 1), ...chunked('cl', J(CL), 1), ...chunked('meas', J(meas), 1), ...chunked('foods', J(foods), 1), ...chunked('idx', J(wid), 0), ...W } });
  await p.open(); await p.waitForTimeout(4000);
  const ex = await cloud(p, 'ex'); expect(ex.length).toBe(160);
  const k = ex.findIndex((n, i) => n !== EX[i]); expect(k).toBeGreaterThan(40); expect(ex[k]).toBe('Вправа ' + (k + 1));
  expect(await p.evaluate(() => window.__o.hist.length)).toBe(230);
  const cl = await cloud(p, 'cl'); expect(cl.length).toBeGreaterThanOrEqual(48); for (const c of cl) expect(CL.map(x => x.n)).toContain(c.n);
  const f = await cloud(p, 'foods'); expect(f.length).toBeGreaterThanOrEqual(60); for (const x of f) expect(foods).toContainEqual(x);
  await p.evaluate(() => window.__M()); await p.waitForTimeout(1500);
  const m = await cloud(p, 'meas'); expect(m.length).toBeGreaterThanOrEqual(140); for (const x of m) expect(meas).toContainEqual(x);
  expect((await quar(p)).sort()).toEqual(['cl.hole', 'ex.hole', 'foods.hole', 'idx.hole', 'meas.hole']);
  expect(p.errs).toEqual([]);
});

test('packs of old workouts: a cut pack gives its whole workouts, a cut map is built again', async ({ phone }) => {
  const id = i => 'wp' + String(i).padStart(3, '0'), rec = i => J({ id: id(i), s: Date.now() - (i + 1) * 864e5, e: Date.now() - (i + 1) * 864e5 + 3e6, sets: [[0, 60, 10, 0, 5]] });
  const pack = (a, b) => { const o = {}; for (let i = a; i < b; i++) o['w_' + id(i)] = rec(i); return J(o); }, map = { ga: [], gb: [] };
  for (let i = 0; i < 180; i++) map[i < 90 ? 'ga' : 'gb'].push('w_' + id(i));
  const p = await phone({ html: NT, ls: { 'cs:ex': J(['Жим']), ...chunked('idx', J([...Array(180)].map((x, i) => id(i)))), ...chunked('pk', J(map), 0), ...chunked('pk_ga', pack(0, 90)), ...chunked('pk_gb', pack(90, 180), 1) } });
  await p.open(); await p.waitForTimeout(500);
  const n = await p.evaluate(() => window.__o.hist.length); expect(n).toBeGreaterThan(150); expect(n).toBeLessThan(180);
  expect(p.errs).toEqual([]);
});

// ---- QA 24.12: how the first version still lost data. localStorage.H = {hide: keys with an empty answer, err: keys whose read fails, keys: "empty" | "err" (getKeys)}
const hook = p => p.addInitScript(() => { const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return; const g = C.getItems, k = C.getKeys, F = () => JSON.parse(localStorage.getItem('H') || '{}');
  C.getItems = (K, cb) => (F().err || []).some(e => K.includes(e)) ? cb('ERR') : g(K, (e, o) => { for (const h of F().hide || []) if (h in o) o[h] = ''; cb(e, o); });
  C.getKeys = cb => F().keys === 'empty' ? cb(null, []) : F().keys === 'err' ? cb('ERR') : k(cb); });
const H = (p, h) => p.evaluate(h => localStorage.setItem('H', JSON.stringify(h)), h);
const rd = p => p.evaluate(() => window.__L().then(x => x.length, e => e.message));
const w1 = i => ({ id: 'wq' + i, s: Date.now() - (i + 1) * 864e5, e: Date.now() - (i + 1) * 864e5 + 3e6, sets: [[0, 60, 10, 0, 5]] });

test('«does not come for a day» counts from the last whole read; an empty getKeys is not a proof', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { 'cs:labr': '1', ...chunked('labs', J(labs(0))) } }); await hook(p);
  await p.open(); await H(p, { hide: ['labs__gen1_1'], keys: 'empty' }); expect(await rd(p)).toBe('cloud-read');
  await H(p, {}); expect(await rd(p)).toBe(60);
  expect(await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('tb_cpw_')))).toEqual([]);
  expect(await cloud(p, 'labs')).toEqual(labs(0));
});

test('getKeys never answers and a chunk is lost: after a day the app opens', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { ...chunked('ex', J(EX), 1), H: J({ keys: 'err' }) } }); await hook(p);
  await p.goto(URL0); await expect(p.locator('#bootRetry')).toBeVisible({ timeout: 20000 });
  await p.evaluate(() => { for (const k in localStorage) k.startsWith('tb_cpw_') && localStorage.setItem(k, String(Date.now() - 2 * 864e5)); });
  await p.open(); expect(await p.evaluate(() => window.__o.ex.length)).toBeGreaterThan(40);
});

test('a cut exercise list is not written when the same start fails later', async ({ phone }) => {
  const w = { ...w1(1), sets: [[150, 60, 10, 0, 5]] };
  const p = await phone({ html: NT, ls: { ...chunked('ex', J(EX), 1), 'cs:idx': J(['wq1']), 'cs:w_wq1': J(w), H: J({ err: ['w_wq1'] }) } }); await hook(p);
  await p.goto(URL0); await expect(p.locator('#bootRetry')).toBeVisible({ timeout: 40000 });
  expect(await p.evaluate(() => localStorage.getItem('cs:ex')), 'nothing was written').toMatch(/:gen1$/);
  await H(p, {}); await p.open(); await p.waitForTimeout(800);
  expect((await cloud(p, 'ex'))[150]).toBe('Вправа 151');
});

test('the trash could not be read: a new deletion is added to it later, nothing is replaced', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { 'cs:ex': J(['Жим']), 'cs:idx': J(['wq9', 'wq8']), 'cs:w_wq9': J(w1(9)), 'cs:w_wq8': J(w1(8)), 'cs:wtrash': J([1, 2, 3].map(i => ({ at: Date.now() - i * 1e6, w: w1(i) }))), H: J({ err: ['wtrash'] }) } }); await hook(p);
  await p.open(); await p.evaluate(() => window.__x.up(window.__o.hist.find(x => x.id === 'wq9'))); await p.waitForTimeout(12000);
  expect((await cloud(p, 'wtrash')).length).toBe(3);
  await H(p, {}); await p.evaluate(() => window.__x.up(window.__o.hist.find(x => x.id === 'wq8'))); await p.waitForTimeout(800);
  expect((await cloud(p, 'wtrash')).map(x => x.w.id)).toEqual(['wq8', 'wq9', 'wq1', 'wq2', 'wq3']);
});

test('a backup of another person is not mixed in', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { 'cs:labr': '1', ...chunked('labs', J(labs(0)), 1), tb_bk_labs: J(labs(0).slice(0, 5).map((x, i) => ({ ...x, id: 'other' + i }))) } });
  await p.open(); expect((await p.evaluate(() => window.__L())).filter(x => /^other/.test(x.id))).toEqual([]);
});

test('the cleanup keeps chunks another phone wrote', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { 'cs:labr': '1', ...chunked('labs', J(labs(0).slice(0, 45))) } }); await p.open(); await rd(p);
  await p.evaluate(n => { for (const k in localStorage) k.startsWith('cs:labs') && localStorage.removeItem(k); for (const k in n) localStorage.setItem(k, n[k]); localStorage.setItem('cs:labs__gen0_0', 'old'); window.__x.os(1); }, chunked('labs', J(labs(0)), -1, 'gen2'));
  await p.waitForTimeout(3000); expect(await cloud(p, 'labs')).toEqual(labs(0));
  expect(await p.evaluate(() => localStorage.getItem('cs:labs__gen0_0')), 'a real orphan goes').toBeNull();
});
