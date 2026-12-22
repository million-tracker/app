// Code review item 4 (22.12), «phone first»: every record is written on the phone (localStorage tb_q_<uid>_<key>) before CloudStorage and the copy
// goes away only when the cloud confirms. Until then the next start shows the phone's version and sends it again; a newer value written by
// another device stays. Before: only finished workouts / reports (tb_pj) and the plans list (tb_bk_pt) survived a write that never landed.
const { test, expect, URL0 } = require('../fixtures');
const H = require('../helpers');
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const NT = HTML.replace('const DvD=', () => 'window.__nt=nt;const DvD='); // the storage itself, for keys without a short UI path
const SHOTS = process.env.SHOTS;
const SAVED = { uk: 'Збережено на телефоні. У хмару Telegram надішлемо трохи пізніше.', ru: 'Сохранено на телефоне. В облако Telegram отправим чуть позже.', en: 'Saved on this phone. It will go to Telegram cloud a bit later.' };
// CloudStorage without network: every write and removal is refused while window.__off
const cut = p => p.evaluate(() => { const cs = Telegram.WebApp.CloudStorage; window.__off = 1; for (const m of ['setItem', 'removeItem', 'removeItems']) { const f = cs[m].bind(cs); cs[m] = (k, ...a) => { const cb = a[a.length - 1]; return window.__off ? void (typeof cb === 'function' && setTimeout(() => cb('NETWORK', false), 5)) : f(k, ...a); }; } });
const waiting = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('tb_q_')).map(k => k.split('_').slice(3).join('_')).sort());
const cloud = (p, k) => p.evaluate(k => localStorage.getItem('cs:' + k), k);
const read = (p, ks) => p.evaluate(ks => window.__nt.get(ks), ks);

for (const lang of ['uk', 'ru', 'en']) test(`client, plan, own workout and settings made without network survive a restart (${lang})`, async ({ phone }) => {
  const p = await phone({ first: 'Андрій', coach: true, lang, ls: { 'cs:cl': JSON.stringify([{ n: 'Аня', at: 1 }]) } });
  await p.open(); await p.waitForTimeout(2500);
  await cut(p);
  await p.act('cladd'); await p.waitForTimeout(300); await p.locator('#cln').fill('Ілонка'); await p.act('clsave'); await p.act('close');
  await H.makePlan(p, { name: 'Own A', ex: [{ n: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' }, s: [[60, 10]] }] });
  const id = await p.evaluate(() => JSON.parse(localStorage.getItem('tb_bk_plans')).find(x => x.name === 'Own A').id);
  await p.act('pstart', id); await p.waitForTimeout(500); await p.act('help', 'x');
  await p.act('sck', '0:0'); await p.act('restskip');
  await H.finish(p);
  expect(await cloud(p, 'idx') || '[]', 'nothing reached the cloud').toBe('[]');
  expect(await waiting(p)).toEqual(expect.arrayContaining(['cl', 'idx']));
  await p.open(); await p.waitForTimeout(3500); // closed and opened, network is back
  await expect.poll(() => waiting(p), { timeout: 15000 }).toEqual([]);
  expect((await p.store('cl')).map(c => c.n)).toEqual(expect.arrayContaining(['Аня', 'Ілонка']));
  const idx = await p.store('idx'); expect(idx.length).toBe(1);
  expect((await p.store('w_' + idx[0])).sets.length).toBe(1);
  expect(await cloud(p, 'act'), 'the finished workout is not «in progress» again').toBeFalsy();
  await p.act('tab', 'train'); if (SHOTS) await p.screenshot({ path: `${SHOTS}/2-pislia-perezapusku-${lang}.png` });
  await p.act('tab', 'hist'); await p.waitForTimeout(400);
  expect(await p.txt('#view')).toContain('Own A');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/3-istoriia-${lang}.png` });
  expect(p.errs).toEqual([]);
});

test('any key: change, deletion and a long value come back after a restart; the cloud gets them', async ({ phone }) => {
  const long = JSON.stringify([['A'.repeat(5200), 1]]);
  const p = await phone({ html: NT, ls: { 'cs:eat_2026-12-01': '[["old",1]]', 'cs:fx_2026-12-01': '{"m":{},"x":[1]}', 'cs:foods': '[]' } });
  await p.open(); await p.waitForTimeout(1500);
  await read(p, ['eat_2026-12-01', 'fx_2026-12-01', 'mwell']);
  await cut(p);
  await p.evaluate(l => { const n = window.__nt; n.set('eat_2026-12-01', '[["new",2]]'); n.del('fx_2026-12-01'); n.set('foods', l); n.set('mwell', '{"a":1}'); }, long);
  expect((await read(p, ['fx_2026-12-01']))['fx_2026-12-01'], 'a read in the same session gives the phone value').toBe('');
  await p.goto(URL0); await p.waitForTimeout(500);
  expect(await read(p, ['eat_2026-12-01', 'fx_2026-12-01', 'foods', 'mwell'])).toEqual({ 'eat_2026-12-01': '[["new",2]]', 'fx_2026-12-01': '', foods: long, mwell: '{"a":1}' });
  await expect.poll(() => waiting(p), { timeout: 15000 }).toEqual([]);
  expect(await cloud(p, 'eat_2026-12-01')).toBe('[["new",2]]');
  expect(await cloud(p, 'fx_2026-12-01')).toBeNull();
  expect(await cloud(p, 'foods')).toMatch(/^@@ch:3:/);
  expect(p.errs).toEqual([]);
});

test('keys no screen reads at start are sent too', async ({ phone }) => {
  const p = await phone({ html: NT });
  await p.open(); await p.waitForTimeout(1500); await cut(p);
  await p.evaluate(() => window.__nt.set('eat_2026-11-30', '[["x",2]]'));
  await p.open();
  await expect.poll(() => cloud(p, 'eat_2026-11-30'), { timeout: 15000 }).toBe('[["x",2]]');
  await expect.poll(() => waiting(p)).toEqual([]);
});

test('a newer value from another device stays, the phone copy goes away', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { 'cs:cfx': '{"a":1}' } });
  await p.open(); await p.waitForTimeout(1500); await cut(p);
  await p.evaluate(() => window.__nt.set('cfx', '{"a":2}'));
  await p.evaluate(() => localStorage.setItem('cs:cfx', '{"a":3}')); // another device
  await p.goto(URL0); await p.waitForTimeout(6000);
  expect((await read(p, ['cfx'])).cfx).toBe('{"a":3}');
  expect(await cloud(p, 'cfx')).toBe('{"a":3}');
  expect(await waiting(p)).toEqual([]);
});

test('40 changes without network (more than the list of hashes holds): the last one wins; the plans list too', async ({ phone }) => {
  const plan = n => JSON.stringify([{ id: 'p1', date: new Date().toISOString().slice(0, 10), name: n, items: [{ x: 0, s: [[40, 10]] }] }]);
  const p = await phone({ html: NT, ls: { 'cs:cfx': '{"a":0}', 'cs:ex': '["Жим лежачи"]', 'cs:plans': plan('N0') } });
  await p.open(); await p.waitForTimeout(2500); await cut(p);
  await p.evaluate(([a, b]) => { for (let i = 1; i <= 40; i++) { window.__nt.set('cfx', '{"a":' + i + '}'); window.__nt.set('plans', a + i + b); } }, plan('N@').split('@'));
  await p.goto(URL0); await p.waitForTimeout(500);
  expect((await read(p, ['cfx'])).cfx).toBe('{"a":40}');
  await expect.poll(() => cloud(p, 'plans'), { timeout: 15000 }).toContain('N40');
  await expect.poll(() => waiting(p), { timeout: 15000 }).toEqual([]);
});

test('delete, then write again while the network is slow: the new value stays', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { 'cs:cfx': '{"a":1}' } });
  await p.open(); await p.waitForTimeout(1500);
  await p.evaluate(() => { const cs = Telegram.WebApp.CloudStorage; for (const m of ['setItem', 'removeItem']) { const f = cs[m].bind(cs); cs[m] = (...a) => setTimeout(() => f(...a), 300); } const n = window.__nt; n.set('cfx', '{"a":2}'); n.del('cfx'); n.set('cfx', '{"a":4}'); });
  await expect.poll(() => waiting(p), { timeout: 15000 }).toEqual([]);
  await p.waitForTimeout(1500);
  expect(await cloud(p, 'cfx')).toBe('{"a":4}');
  await p.evaluate(() => { window.__nt.set('cfx', '{"a":5}'); window.__nt.del('cfx'); });
  await expect.poll(() => waiting(p), { timeout: 15000 }).toEqual([]);
  expect(await cloud(p, 'cfx')).toBeNull();
});

for (const lang of ['uk', 'ru', 'en']) test(`the cloud refuses for long: the message says the record is on the phone, «online» sends it (${lang})`, async ({ phone }) => {
  test.setTimeout(200000);
  const p = await phone({ html: NT, lang });
  await p.open(); await p.waitForTimeout(1500); await cut(p);
  await p.evaluate(() => window.__nt.set('cfx', '{"a":7}'));
  await expect.poll(() => p.evaluate(() => { const t = document.getElementById('toast'); return t && t.className === 'show' ? t.textContent : ''; }), { timeout: 150000, intervals: [500] }).toBe(SAVED[lang]);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/1-zberezheno-na-telefoni-${lang}.png` });
  await p.evaluate(() => { window.__off = 0; window.dispatchEvent(new Event('online')); });
  await expect.poll(() => cloud(p, 'cfx'), { timeout: 15000 }).toBe('{"a":7}');
  await expect.poll(() => waiting(p), { timeout: 40000 }).toEqual([]);
  expect(p.errs).toEqual([]);
});
