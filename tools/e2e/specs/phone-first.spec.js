// Code review item 4 (22.12), «phone first»: every record is written on the phone (localStorage tb_q_<uid>_<key>) before CloudStorage and the copy
// goes away only when the cloud confirms. Until then the next start shows the phone's version and sends it again; a newer value written by
// another device stays. Before: only finished workouts / reports (tb_pj) and the plans list (tb_bk_pt) survived a write that never landed.
const { test, expect, URL0 } = require('../fixtures');
const H = require('../helpers');
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const NT = HTML.replace('const DvL=', () => 'window.__nt=nt;const DvL='); // the storage itself, for keys without a short UI path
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

// QA 22.12: the app left open while another device writes
const fast = NT.replace('setTimeout(d,4e3*l)', 'setTimeout(d,20)').replace('setTimeout(s,700*(n+1))', 'setTimeout(s,10)');
const plansOf = n => JSON.stringify([{ id: 'p1', date: new Date().toISOString().slice(0, 10), name: n, items: [{ x: 0, s: [[40, 10]] }] }]);
test('the app stays open: «online» does not overwrite what another device wrote meanwhile; its own unsent change goes', async ({ phone }) => {
  const p = await phone({ html: fast, ls: { 'cs:cfx': '{"a":1}', 'cs:mwell': '{"a":1}', 'cs:ex': '["Жим лежачи"]', 'cs:plans': plansOf('OLD') } });
  await p.open(); await p.waitForTimeout(2500); await read(p, ['mwell']); await cut(p);
  await p.evaluate(v => { const n = window.__nt; n.set('cfx', '{"a":2}'); n.set('mwell', '{"a":2}'); n.set('plans', v); }, plansOf('PHONE'));
  await p.waitForTimeout(2500); // every retry is used up
  await p.evaluate(v => { localStorage.setItem('cs:cfx', '{"a":3}'); localStorage.setItem('cs:plans', v); window.__off = 0; window.dispatchEvent(new Event('online')); }, plansOf('OTHER'));
  await expect.poll(() => cloud(p, 'mwell'), { timeout: 15000 }).toBe('{"a":2}');
  await expect.poll(() => waiting(p), { timeout: 20000 }).toEqual([]);
  expect(await cloud(p, 'cfx')).toBe('{"a":3}');
  expect(await cloud(p, 'plans')).toContain('OTHER');
  expect(await p.evaluate(() => localStorage.getItem('tb_bk_pt'))).toBeNull();
});

test('a key never read before the write and still empty in the cloud is kept longer than 3 days', async ({ phone }) => {
  const p = await phone({ html: NT }); await p.open(); await p.waitForTimeout(1500); await cut(p);
  await p.evaluate(() => { window.__nt.set('mpd_zz_0', '[1]'); const k = Object.keys(localStorage).find(k => k.endsWith('_mpd_zz_0') && k.startsWith('tb_q_')), e = JSON.parse(localStorage.getItem(k)); e.at -= 4 * 864e5; localStorage.setItem(k, JSON.stringify(e)); });
  await p.goto(URL0); await expect.poll(() => cloud(p, 'mpd_zz_0'), { timeout: 15000 }).toBe('[1]');
});

test('a change that landed without an answer, then 80 more: the last one wins', async ({ phone }) => {
  const p = await phone({ html: fast, ls: { 'cs:cfx': '{"a":0}' } });
  await p.open(); await p.waitForTimeout(1500); await cut(p);
  await p.evaluate(async () => { const n = window.__nt; n.set('cfx', '{"a":5}'); localStorage.setItem('cs:cfx', '{"a":5}'); await new Promise(r => setTimeout(r, 100)); for (let i = 6; i <= 85; i++) n.set('cfx', '{"a":' + i + '}'); });
  await p.goto(URL0); await p.waitForTimeout(500);
  expect((await read(p, ['cfx'])).cfx).toBe('{"a":85}');
  await expect.poll(() => waiting(p), { timeout: 15000 }).toEqual([]);
  expect(await cloud(p, 'cfx')).toBe('{"a":85}');
});

test('packed old workouts: a deletion and an edit refused by the cloud reach the pack after «online»', async ({ phone }) => {
  const w = i => JSON.stringify({ id: 'k' + i, s: 1.7e12 + i * 864e5, e: 1.7e12 + i * 864e5 + 36e5, sets: [[0, 50, 10, 0, 0]], pname: 'W' + i });
  const pack = {}; for (let i = 0; i < 4; i++) pack['w_k' + i] = w(i);
  const p = await phone({ html: fast, ls: { 'cs:ex': '["Жим лежачи"]', 'cs:idx': JSON.stringify(['k3', 'k2', 'k1', 'k0']), 'cs:pk': JSON.stringify({ g1: Object.keys(pack) }), 'cs:pk_g1': JSON.stringify(pack) } });
  await p.open(); await p.waitForTimeout(1500); await cut(p);
  await p.evaluate(e => { const n = window.__nt; n.del('w_k0'); n.del('w_k1'); n.set('idx', '["k3","k2","k1"]'); setTimeout(() => n.set('w_k1', e), 200); }, w(1).replace('W1', 'EDITED'));
  await p.waitForTimeout(3000);
  expect(await waiting(p)).toEqual(expect.arrayContaining(['w_k0', 'w_k1']));
  await p.evaluate(() => { window.__off = 0; window.dispatchEvent(new Event('online')); });
  await expect.poll(() => waiting(p), { timeout: 20000 }).toEqual([]);
  expect(await cloud(p, 'pk')).not.toMatch(/w_k[01]"/); expect(await cloud(p, 'pk_g1')).not.toMatch(/w_k[01]"/);
  await p.goto(URL0); await p.waitForTimeout(800);
  const r = await read(p, ['w_k0', 'w_k1', 'w_k2']);
  expect(r.w_k0).toBe(''); expect(r.w_k1).toContain('EDITED'); expect(r.w_k2).toContain('W2');
});

for (const re of [true, false]) test(`a deletion that landed without an answer, then a new value: it stays (${re ? 'restart' : 'the app stays open'})`, async ({ phone }) => {
  const p = await phone({ html: fast, ls: { 'cs:cfx': '{"a":1}' } });
  await p.open(); await p.waitForTimeout(1500); await cut(p);
  await p.evaluate(async () => { const n = window.__nt; n.del('cfx'); localStorage.removeItem('cs:cfx'); await new Promise(r => setTimeout(r, 100)); n.set('cfx', '{"a":9}'); });
  await p.waitForTimeout(2500);
  if (re) await p.goto(URL0); else await p.evaluate(() => { window.__off = 0; window.dispatchEvent(new Event('online')); });
  await expect.poll(() => cloud(p, 'cfx'), { timeout: 15000 }).toBe('{"a":9}');
  await expect.poll(() => waiting(p), { timeout: 15000 }).toEqual([]);
});

test('the answer to an older deletion does not clear the copy of a newer one', async ({ phone }) => {
  const p = await phone({ html: fast, ls: { 'cs:cfx': '{"a":1}' } });
  await p.open(); await p.waitForTimeout(1500);
  await p.evaluate(async () => {
    const cs = Telegram.WebApp.CloudStorage, rm = cs.removeItem.bind(cs); let i = 0;
    cs.removeItem = (k, cb) => { if (k !== 'cfx') return rm(k, cb); const n = ++i; if (n <= 1) { rm(k); setTimeout(() => cb && cb(null, true), 600); } else setTimeout(() => cb && cb('NETWORK', false), 5); };
    const n = window.__nt; n.del('cfx'); await new Promise(r => setTimeout(r, 50)); n.set('cfx', '{"a":2}'); /* waits for the removal */ await new Promise(r => setTimeout(r, 800)); n.del('cfx');
  });
  await p.waitForTimeout(1500);
  expect(await cloud(p, 'cfx')).toBe('{"a":2}'); expect(await waiting(p)).toContain('cfx');
  await p.goto(URL0); await p.waitForTimeout(500);
  expect((await read(p, ['cfx'])).cfx).toBe('');
  await expect.poll(() => cloud(p, 'cfx'), { timeout: 15000 }).toBeNull();
});

test('packs: «online» keeps what another device packed and edited meanwhile', async ({ phone }) => {
  const w = (i, n) => JSON.stringify({ id: 'k' + i, s: 1.7e12 + i * 864e5, e: 1.7e12 + i * 864e5 + 36e5, sets: [[0, 50, 10, 0, 0]], pname: n || 'W' + i });
  const pack = {}; for (let i = 0; i < 4; i++) pack['w_k' + i] = w(i);
  const p = await phone({ html: fast, ls: { 'cs:ex': '["Жим лежачи"]', 'cs:idx': JSON.stringify(['k5', 'k4', 'k3', 'k2', 'k1', 'k0']), 'cs:w_k4': w(4), 'cs:w_k5': w(5), 'cs:pk': JSON.stringify({ g1: Object.keys(pack) }), 'cs:pk_g1': JSON.stringify(pack) } });
  await p.open(); await p.waitForTimeout(1500); await cut(p);
  await p.evaluate(e => { window.__nt.del('w_k0'); window.__nt.set('w_k1', e); }, w(1, 'MINE'));
  await p.waitForTimeout(3000);
  await p.evaluate(([g1, g2]) => { // another device: edits w_k2 in the pack, packs w_k4 and w_k5
    const L = localStorage; L.setItem('cs:pk_g1', g1); L.setItem('cs:pk_g2', g2); L.setItem('cs:pk', JSON.stringify({ g1: Object.keys(JSON.parse(g1)), g2: Object.keys(JSON.parse(g2)) })); L.removeItem('cs:w_k4'); L.removeItem('cs:w_k5');
    window.__off = 0; window.dispatchEvent(new Event('online'));
  }, [JSON.stringify({ ...pack, w_k2: w(2, 'THEIRS') }), JSON.stringify({ w_k4: w(4), w_k5: w(5) })]);
  await expect.poll(() => waiting(p), { timeout: 20000 }).toEqual([]);
  await p.goto(URL0); await p.waitForTimeout(800);
  const r = await read(p, ['w_k0', 'w_k1', 'w_k2', 'w_k3', 'w_k4', 'w_k5']);
  expect(r.w_k0).toBe(''); expect(r.w_k1).toContain('MINE'); expect(r.w_k2).toContain('THEIRS');
  expect(r.w_k3).toContain('W3'); expect(r.w_k4).toContain('W4'); expect(r.w_k5).toContain('W5');
});
