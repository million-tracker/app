// 24.12 (owner's list, phone-first.js / load-save.js): how an unsent change or another device's record was lost.
// 1 an incomplete answer of CloudStorage, 2 a pack of old workouts written from memory, 3 packs sent again without a comparison, 4–6 copies thrown away by their age (3 / 30 days).
const { test, expect, URL0 } = require('../fixtures');
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const NT = HTML.replace('const DvL=', () => 'window.__nt=nt;window.__o=o;window.__wi=wi;const DvL=').replace('setTimeout(d,4e3*l)', 'setTimeout(d,20)').replace('setTimeout(s,700*(n+1))', 'setTimeout(s,10)');
const J = JSON.stringify, DAY = 864e5;
// localStorage.OFF = writes refused; localStorage.HIDE = keys whose value comes empty although the cloud has them; localStorage.NOKEYS = the list of keys does not come
const rig = p => p.addInitScript(() => {
  const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return;
  for (const m of ['setItem', 'removeItem', 'removeItems']) { const f = C[m]; C[m] = (k, ...a) => { const cb = a[a.length - 1]; return localStorage.getItem('OFF') ? void (typeof cb === 'function' && setTimeout(() => cb('NETWORK', false), 5)) : f(k, ...a); }; }
  const g = C.getItems, k = C.getKeys;
  C.getItems = (ks, cb) => g(ks, (e, o) => { const H = JSON.parse(localStorage.getItem('HIDE') || '[]'); for (const x of H) x in o && (o[x] = ''); cb(e, o); });
  C.getKeys = cb => localStorage.getItem('NOKEYS') ? cb('ERR') : k(cb);
});
const ls = (p, o) => p.evaluate(o => { for (const k in o) o[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k, o[k]); }, o);
const online = p => p.evaluate(() => { window.dispatchEvent(new Event('online')); });
const queue = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('tb_q_')).map(k => k.split('_').slice(3).join('_')).sort());
const cloud = (p, k) => p.evaluate(k => localStorage.getItem('cs:' + k), k);
const read = (p, k) => p.evaluate(async k => (await window.__nt.get([k]))[k], k);
const age = (p, key, d) => p.evaluate(([key, d]) => { for (const k of Object.keys(localStorage)) if (k === key || (k.startsWith('tb_q_') && k.endsWith('_' + key))) { const e = JSON.parse(localStorage.getItem(k)); e.at -= d * 864e5; localStorage.setItem(k, JSON.stringify(e)); } }, [key, d]);
const w = (i, n) => J({ id: 'k' + i, s: 1.7e12 + i * DAY, e: 1.7e12 + i * DAY + 36e5, sets: [[0, 50, 10, 0, 0]], pname: n || 'W' + i });
const PACK = { w_k0: w(0), w_k1: w(1), w_k2: w(2), w_k3: w(3) };
const PLS = { 'cs:ex': '["Жим лежачи"]', 'cs:idx': J(['k3', 'k2', 'k1', 'k0']), 'cs:pk': J({ g1: Object.keys(PACK) }), 'cs:pk_g1': J(PACK) };
const plans = n => J([{ id: 'p1', date: new Date().toISOString().slice(0, 10), name: n, items: [{ x: 0, s: [[40, 10]] }] }]);
const start = async (phone, o) => { const p = await phone({ html: NT, ls: o }); await rig(p); await p.open(); await p.waitForTimeout(1500); return p; };

for (const nokeys of [false, true]) test(`1. the cloud answers «empty» about a key it holds: the unsent change is not dropped and nothing is overwritten (${nokeys ? 'no list of keys' : 'the key is listed'})`, async ({ phone }) => {
  const p = await start(phone, { 'cs:mwell': '{"a":1}' });
  await read(p, 'mwell'); await ls(p, { OFF: '1' });
  await p.evaluate(() => window.__nt.set('mwell', '{"a":2}')); await p.waitForTimeout(1500);
  await ls(p, { OFF: null, HIDE: '["mwell"]', NOKEYS: nokeys ? '1' : null });
  await online(p); await p.waitForTimeout(1500);
  expect(await queue(p), 'the app stays open').toEqual(['mwell']); expect(await cloud(p, 'mwell')).toBe('{"a":1}');
  await p.goto(URL0); await p.waitForTimeout(6000);
  expect(await queue(p), 'after a restart').toEqual(['mwell']); expect(await cloud(p, 'mwell')).toBe('{"a":1}');
  if (nokeys) expect(await read(p, 'mwell')).toBe('{"a":2}');
  await ls(p, { HIDE: null, NOKEYS: null }); await online(p);
  await expect.poll(() => cloud(p, 'mwell'), { timeout: 15000 }).toBe('{"a":2}');
  await expect.poll(() => queue(p)).toEqual([]);
  expect(p.errs).toEqual([]);
});

test('1. a chunk that did not come is not a reason to write over another device\'s long value', async ({ phone }) => {
  const long = c => J([[c.repeat(5000), 1]]), V = long('T');
  const p = await start(phone, { 'cs:mwell': '{"a":1}' });
  await read(p, 'mwell'); await ls(p, { OFF: '1' });
  await p.evaluate(() => window.__nt.set('mwell', '{"a":2}')); await p.waitForTimeout(1500);
  await ls(p, { OFF: null, 'cs:mwell': '@@ch:3:zzzzzz11', 'cs:mwell__zzzzzz11_0': V.slice(0, 2000), 'cs:mwell__zzzzzz11_1': V.slice(2000, 4000), 'cs:mwell__zzzzzz11_2': V.slice(4000), HIDE: '["mwell__zzzzzz11_1"]' });
  await online(p); await p.waitForTimeout(1500);
  expect(await cloud(p, 'mwell')).toBe('@@ch:3:zzzzzz11'); expect(await queue(p)).toEqual(['mwell']);
  await ls(p, { HIDE: null }); await online(p);
  await expect.poll(() => queue(p), { timeout: 15000 }).toEqual([]);
  expect(await cloud(p, 'mwell')).toBe('@@ch:3:zzzzzz11'); expect(await read(p, 'mwell')).toBeTruthy();
});

test('1. the list of plans came empty: the unsent plans are shown and sent later', async ({ phone }) => {
  const p = await start(phone, { 'cs:ex': '["Жим лежачи"]', 'cs:plans': plans('OLD') });
  await ls(p, { OFF: '1' }); await p.evaluate(v => window.__nt.set('plans', v), plans('MINE')); await p.waitForTimeout(1500);
  await ls(p, { OFF: null, HIDE: '["plans"]', NOKEYS: '1' });
  await p.goto(URL0); await p.waitForTimeout(5000);
  expect(await p.evaluate(() => window.__o.plans.map(x => x.name))).toEqual(['MINE']);
  expect(await cloud(p, 'plans')).toContain('OLD');
  await ls(p, { HIDE: null, NOKEYS: null }); await online(p);
  await expect.poll(() => cloud(p, 'plans'), { timeout: 15000 }).toContain('MINE');
  expect(p.errs).toEqual([]);
});

test('1–2. an edit of an old workout keeps what another device wrote into the same pack; an incomplete answer about the pack stops the write', async ({ phone }) => {
  const p = await start(phone, PLS);
  const theirs = J({ ...PACK, w_k2: w(2, 'THEIRS'), w_k9: w(9) });
  await ls(p, { 'cs:pk_g1': theirs, 'cs:pk': J({ g1: [...Object.keys(PACK), 'w_k9'] }), HIDE: '["pk_g1"]' });
  await p.evaluate(([a, b]) => { window.__nt.set('w_k1', a); window.__nt.set('w_k3', b); }, [w(1, 'MINE1'), w(3, 'MINE3')]);
  await p.waitForTimeout(1500);
  expect(await cloud(p, 'pk_g1'), 'nothing is written from memory').toBe(theirs);
  expect(await queue(p)).toEqual(['w_k1', 'w_k3']);
  await ls(p, { HIDE: null }); await online(p);
  await expect.poll(() => queue(p), { timeout: 15000 }).toEqual([]);
  const c = JSON.parse(await cloud(p, 'pk_g1'));
  expect(Object.values(c).map(x => JSON.parse(x).pname)).toEqual(['W0', 'MINE1', 'THEIRS', 'MINE3', 'W9']);
  // and a deletion with a good connection
  await ls(p, { 'cs:pk_g1': J({ ...c, w_k0: w(0, 'THEIRS0') }) });
  await p.evaluate(() => window.__nt.del('w_k1'));
  await expect.poll(() => queue(p), { timeout: 15000 }).toEqual([]);
  const d = JSON.parse(await cloud(p, 'pk_g1'));
  expect(Object.keys(d)).toEqual(['w_k0', 'w_k2', 'w_k3', 'w_k9']); expect(d.w_k0).toContain('THEIRS0');
  expect(await cloud(p, 'pk')).not.toContain('w_k1"');
  expect(p.errs).toEqual([]);
});

// 200 ms: the refused write is still being repeated when the network comes back (24.12: it went over the newer pack)
for (const wait of [1500, 200]) for (const re of [true, false]) test(`3. the same old workout changed on two devices: the newer one in the cloud stays, ours goes to the quarantine (${re ? 'restart' : 'the app stays open'}, ${wait} ms)`, async ({ phone }) => {
  const p = await start(phone, PLS); await ls(p, { OFF: '1' });
  await p.evaluate(([a, b]) => { window.__nt.set('w_k1', a); window.__nt.set('w_k3', b); }, [w(1, 'MINE1'), w(3, 'MINE3')]); await p.waitForTimeout(wait);
  await ls(p, { OFF: null, 'cs:pk_g1': J({ ...PACK, w_k1: w(1, 'THEIRS') }) });
  if (re) await p.goto(URL0); else await online(p);
  await expect.poll(() => queue(p), { timeout: 20000 }).toEqual([]);
  const c = JSON.parse(await cloud(p, 'pk_g1')); expect(c.w_k1).toContain('THEIRS'); expect(c.w_k3).toContain('MINE3');
  expect(await read(p, 'w_k1')).toContain('THEIRS');
  await expect.poll(() => cloud(p, 'quar'), { timeout: 10000 }).toContain('MINE1');
  expect(p.errs).toEqual([]);
});

test('3. another device packed the workout with our unsent change: the change reaches the pack', async ({ phone }) => {
  const p = await start(phone, { 'cs:ex': '["Жим лежачи"]', 'cs:idx': '["k1","k0"]', 'cs:w_k0': w(0), 'cs:w_k1': w(1) }); await ls(p, { OFF: '1' });
  await p.evaluate(a => window.__nt.set('w_k1', a), w(1, 'MINE')); await p.waitForTimeout(1500);
  await ls(p, { OFF: null, 'cs:w_k0': null, 'cs:w_k1': null, 'cs:pk': '{"g7":["w_k0","w_k1"]}', 'cs:pk_g7': J({ w_k0: w(0), w_k1: w(1) }) }); await online(p);
  await expect.poll(() => queue(p), { timeout: 15000 }).toEqual([]);
  const c = JSON.parse(await cloud(p, 'pk_g7')); expect(c.w_k1).toContain('MINE'); expect(c.w_k0).toContain('W0');
});

test('2. packing old workouts keeps the packs another device has made meanwhile', async ({ phone }) => {
  const L = { 'cs:ex': '["Жим лежачи"]' }, id = [];
  for (let i = 0; i < 330; i++) { L['cs:w_k' + i] = w(i); id.unshift('k' + i); }
  const p = await phone({ html: NT, ls: { ...L, 'cs:idx': J(id), tb_house: '2999-01-01', tb_gc3: '1' } }); await rig(p); await p.open(); await p.waitForTimeout(2500);
  const done = await cloud(p, 'pk'); expect(done, 'nothing is packed yet').toBeNull();
  const g = {}; for (let i = 0; i < 10; i++) g['w_k' + i] = w(i, 'THEIRS' + i);
  await p.evaluate(([v, m]) => { localStorage.setItem('cs:pk_other', v); localStorage.setItem('cs:pk', m); for (let i = 0; i < 10; i++) localStorage.removeItem('cs:w_k' + i); }, [J(g), J({ other: Object.keys(g) })]);
  await p.evaluate(() => window.__wi());
  const m = JSON.parse(await cloud(p, 'pk'));
  expect(m.other.length).toBe(10); expect(Object.keys(m).length).toBeGreaterThan(1);
  expect(Object.entries(m).filter(([k]) => k !== 'other').flatMap(x => x[1])).not.toContain('w_k3');
});

for (const d of [5, 45]) test(`4. plans changed without network ${d} days ago are not lost`, async ({ phone }) => {
  const p = await start(phone, { 'cs:ex': '["Жим лежачи"]', 'cs:plans': plans('OLD') });
  await ls(p, { OFF: '1' }); await p.evaluate(v => window.__nt.set('plans', v), plans('MINE')); await p.waitForTimeout(1000);
  await age(p, 'tb_bk_pt', d); await ls(p, { OFF: null }); await p.goto(URL0);
  await expect.poll(() => cloud(p, 'plans'), { timeout: 15000 }).toContain('MINE');
  expect(await p.evaluate(() => window.__o.plans.map(x => x.name))).toEqual(['MINE']);
});

test('4. an old unsent list of plans does not replace a newer one of another device', async ({ phone }) => {
  const p = await start(phone, { 'cs:ex': '["Жим лежачи"]', 'cs:plans': plans('OLD') });
  await ls(p, { OFF: '1' }); await p.evaluate(v => window.__nt.set('plans', v), plans('MINE')); await p.waitForTimeout(1000);
  await age(p, 'tb_bk_pt', 5); await ls(p, { OFF: null, 'cs:plans': plans('OTHER') }); await p.goto(URL0); await p.waitForTimeout(5000);
  expect(await cloud(p, 'plans')).toContain('OTHER');
});

test('5–6. a change 45 days old reaches the cloud, the one of another account on this phone stays; a value nobody can compare goes to the quarantine', async ({ phone }) => {
  const p = await start(phone, { 'cs:mwell': '{"a":1}', 'cs:fx_2026-12-01': '{"x":[1]}', 'cs:fx_2026-12-02': '{"x":[1]}' });
  await read(p, 'mwell'); await read(p, 'fx_2026-12-01'); await ls(p, { OFF: '1' });
  await p.evaluate(() => { const n = window.__nt; n.set('mwell', '{"a":2}'); n.del('fx_2026-12-01'); n.set('fx_2026-12-02', '{"x":[7]}'); }); await p.waitForTimeout(1000);
  for (const k of ['mwell', 'fx_2026-12-01', 'fx_2026-12-02']) await age(p, k, 45);
  const other = J({ at: Date.now() - 45 * DAY, h: ['1.1'], n: '2.2', v: '{"their":1}' });
  await ls(p, { OFF: null, tb_q_777_mwell: other, tb_q_777_bad: '{"at":1' }); await p.goto(URL0);
  await expect.poll(() => cloud(p, 'mwell'), { timeout: 20000 }).toBe('{"a":2}');
  await expect.poll(() => cloud(p, 'fx_2026-12-01'), { timeout: 15000 }).toBeNull();
  await expect.poll(() => cloud(p, 'quar'), { timeout: 15000 }).toContain('[7]');
  expect(await cloud(p, 'fx_2026-12-02')).toBe('{"x":[1]}');
  expect(await p.evaluate(() => [localStorage.getItem('tb_q_777_mwell'), localStorage.getItem('tb_q_777_bad')])).toEqual([other, null]);
  expect(p.errs).toEqual([]);
});

// ---- QA 24.12
const queueSet = (p, k, v) => p.evaluate(([k, v]) => window.__nt.set(k, v), [k, v]);
test('QA. a pack came empty and the list of keys did not come: the start stops, after «online» and a restart nothing is missing', async ({ phone }) => {
  const p = await start(phone, PLS); await ls(p, { OFF: '1' });
  await queueSet(p, 'w_k1', w(1, 'MINE')); await p.waitForTimeout(1500);
  await ls(p, { OFF: null, HIDE: '["pk_g1"]', NOKEYS: '1' }); await p.goto(URL0); await p.waitForTimeout(6000);
  expect(await cloud(p, 'idx')).toBe(PLS['cs:idx']); expect(await cloud(p, 'pk_g1')).toBe(J(PACK)); expect(await queue(p)).toContain('w_k1');
  await ls(p, { HIDE: null, NOKEYS: null }); await p.goto(URL0);
  await expect.poll(() => queue(p), { timeout: 20000 }).toEqual([]);
  const c = JSON.parse(await cloud(p, 'pk_g1')); expect(Object.keys(c)).toEqual(Object.keys(PACK)); expect(c.w_k1).toContain('MINE');
  expect(await cloud(p, 'idx')).toBe(PLS['cs:idx']);
});

test('QA. a list of keys that never answers does not hold the start', async ({ phone }) => {
  const L = { 'cs:ex': '["Жим лежачи"]' }, id = [];
  for (let i = 0; i < 100; i++) { i % 40 && (L['cs:w_k' + i] = w(i)); id.unshift('k' + i); }
  const p = await phone({ html: NT, ls: { ...L, 'cs:idx': J(id) } }); await rig(p);
  await p.addInitScript(() => { if (window.Telegram && localStorage.getItem('HANG')) Telegram.WebApp.CloudStorage.getKeys = () => {}; });
  await p.goto(URL0); await p.waitForTimeout(1500);
  await ls(p, { OFF: '1' }); for (const i of [0, 40, 80]) await queueSet(p, 'w_k' + i, w(i));
  await ls(p, { HANG: '1' }); await p.goto(URL0);
  await expect.poll(() => p.evaluate(() => window.__o.hist.length), { timeout: 5000 }).toBe(100);
});

test('QA. an old workout changed without network: the message says it is on the phone', async ({ phone }) => {
  const p = await start(phone, PLS);
  await p.evaluate(() => { Telegram.WebApp.CloudStorage.getItems = (k, cb) => cb('NETWORK'); }); await ls(p, { OFF: '1' });
  await queueSet(p, 'w_k1', w(1, 'MINE'));
  await expect.poll(() => p.evaluate(() => (document.getElementById('toast') || {}).textContent || ''), { timeout: 5000 }).toContain('Збережено на телефоні');
});

test('QA. the last change wins with a good connection; the other device\'s text is in the quarantine', async ({ phone }) => {
  const p = await start(phone, PLS); await ls(p, { 'cs:pk_g1': J({ ...PACK, w_k1: w(1, 'THEIRS') }) });
  await queueSet(p, 'w_k1', w(1, 'MINE'));
  await expect.poll(() => queue(p), { timeout: 15000 }).toEqual([]);
  expect(JSON.parse(await cloud(p, 'pk_g1')).w_k1).toContain('MINE');
  await expect.poll(() => cloud(p, 'quar'), { timeout: 10000 }).toContain('THEIRS');
});

for (const refuse of [false, true]) test(`QA. a change and a deletion while old workouts are being packed${refuse ? ', the second write of the pack is refused' : ''}`, async ({ phone }) => {
  const L = { 'cs:ex': '["Жим лежачи"]' }, id = [];
  for (let i = 0; i < 330; i++) { L['cs:w_k' + i] = w(i).replace('{', '{ '); id.unshift('k' + i); }
  const p = await phone({ html: NT, ls: { ...L, 'cs:idx': J(id), tb_house: '2999-01-01', tb_gc3: '1' } }); await rig(p); await p.open(); await p.waitForTimeout(2500);
  // k79 is in the first portion of 30, k5 in the last one
  await p.evaluate(async ([v, refuse]) => {
    const C = Telegram.WebApp.CloudStorage, f = C.setItem; let n = 0, done = 0;
    C.setItem = (k, x, cb) => {
      if (/^pk_[^_]+(__|$)/.test(k) && !done) { done = 1; window.__nt.set('w_k79', v); window.__nt.del('w_k5'); window.__o.hist = window.__o.hist.filter(h => h.id !== 'k5'); }
      if (refuse && done && k === 'pk') n++;
      if (refuse && n > 0 && /^pk/.test(k) && k !== 'pk' && !localStorage.getItem('OK2')) return setTimeout(() => cb('NETWORK', false), 5);
      return setTimeout(() => f(k, x, cb), 5);
    };
    await window.__wi();
  }, [w(79, 'MINE'), refuse]);
  await p.waitForTimeout(1000); await ls(p, { OK2: '1' }); await p.goto(URL0);
  await expect.poll(() => queue(p), { timeout: 20000 }).toEqual([]);
  expect(await read(p, 'w_k79')).toContain('MINE'); expect(await read(p, 'w_k5')).toBe(''); expect(await read(p, 'w_k78')).toContain('W78');
  expect(await p.evaluate(() => window.__o.hist.length)).toBeGreaterThanOrEqual(329);
  expect(await cloud(p, 'quar') || '').not.toContain('MINE');
});

test('QA. an older version wrote its old map: packs that are still in the cloud stay on it', async ({ phone }) => {
  const p = await start(phone, { ...PLS, 'cs:pk': J({ g1: ['w_k0', 'w_k1'], g2: ['w_k2', 'w_k3'] }), 'cs:pk_g1': J({ w_k0: w(0), w_k1: w(1) }), 'cs:pk_g2': J({ w_k2: w(2), w_k3: w(3) }) });
  await ls(p, { 'cs:pk': J({ g1: ['w_k0', 'w_k1'] }) }); await p.evaluate(() => window.__nt.del('w_k0'));
  await expect.poll(() => queue(p), { timeout: 15000 }).toEqual([]);
  expect(JSON.parse(await cloud(p, 'pk'))).toEqual({ g1: ['w_k1'], g2: ['w_k2', 'w_k3'] });
  await ls(p, { 'cs:pk': J({ g1: ['w_k1'] }) }); await queueSet(p, 'w_k2', w(2, 'MINE')); // a change writes the map too
  await expect.poll(async () => JSON.parse(await cloud(p, 'pk')), { timeout: 15000 }).toEqual({ g1: ['w_k1'], g2: ['w_k2', 'w_k3'] });
});

for (const nokeys of [false, true]) test(`QA. the calendar came empty, nothing unsent: not taken as «no plans» (${nokeys ? 'no list of keys' : 'the key is listed'})`, async ({ phone }) => {
  const p = await start(phone, { 'cs:ex': '["Жим лежачи"]', 'cs:plans': plans('OLD') });
  await queueSet(p, 'plans', plans('KNOWN')); await p.waitForTimeout(500);
  await ls(p, { HIDE: '["plans"]', NOKEYS: nokeys ? '1' : null }); await p.goto(URL0); await p.waitForTimeout(6000);
  expect(await cloud(p, 'plans')).toContain('KNOWN');
  await ls(p, { HIDE: null, NOKEYS: null }); await p.goto(URL0); await p.waitForTimeout(1500);
  expect(await p.evaluate(() => window.__o.plans.map(x => x.name))).toEqual(['KNOWN']);
});

for (const nokeys of [false, true]) test(`QA. the short list of workouts came empty: the history is not cut (${nokeys ? 'no list of keys' : 'the key is listed'})`, async ({ phone }) => {
  const L = { 'cs:ex': '["Жим лежачи"]', 'cs:idx': J(['k3', 'k2', 'k1', 'k0']) }; for (let i = 0; i < 4; i++) L['cs:w_k' + i] = w(i);
  const p = await start(phone, L); await queueSet(p, 'w_k1', w(1, 'MINE')); await p.waitForTimeout(800);
  await ls(p, { HIDE: '["idx"]', NOKEYS: nokeys ? '1' : null }); await p.goto(URL0); await p.waitForTimeout(5000);
  expect(await cloud(p, 'idx')).toBe(L['cs:idx']);
  await ls(p, { HIDE: null, NOKEYS: null }); await p.goto(URL0);
  await expect.poll(() => p.evaluate(() => window.__o.hist.length), { timeout: 8000 }).toBe(4);
});

test('QA. a new user with an empty cloud and no list of keys: the app opens', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { NOKEYS: '1' } }); await rig(p); await p.open(); expect(p.errs).toEqual([]);
  await p.open(); expect(p.errs).toEqual([]);
});
