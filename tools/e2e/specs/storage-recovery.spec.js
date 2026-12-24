// 24.12 (owner's list, storage.js): 1 the cleanup removed chunks another device was writing, 2 lost plans were glued over a missing chunk, 3 a refused write was repeated over a newer value,
// 4 the search for lost plans was marked as done without an answer, 5 it waited for getKeys forever; the export gave a part of the data as all of it.
const { test, expect, URL0 } = require('../fixtures');
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const NT = HTML.replace('const DvL=', () => 'window.__nt=nt;window.__o=o;window.__os=os;window.__xe=xe;const DvL=');
const J = JSON.stringify, DAY = 864e5, EX = { 'cs:ex': '["Жим лежачи"]' }, SHOTS = process.env.SHOTS;
const iso = d => new Date(Date.now() + d * DAY).toISOString().slice(0, 10);
const gen = min => (Date.now() - min * 6e4).toString(36).slice(-6) + 'zz';
const plan = (id, name, c, d = 1) => ({ id, date: iso(d), name, items: [{ x: 0, s: [[40, 10]], c: c || '' }] });
const cut = v => { const c = []; for (let i = 0; i < v.length; i += 2000) c.push(v.slice(i, i + 2000)); return c; };
const put = (k, g, c, no = -1) => Object.fromEntries(c.map((x, i) => [`cs:${k}__${g}_${i}`, x]).filter((_, i) => i !== no));
const ls = (p, o) => p.evaluate(o => { for (const k in o) o[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k, o[k]); }, o);
const cloud = (p, k) => p.evaluate(k => localStorage.getItem('cs:' + k), k);
const chunks = (p, pre) => p.evaluate(s => Object.keys(localStorage).filter(k => k.startsWith('cs:' + s)).length, pre);
const names = p => p.evaluate(() => window.__o.plans.map(x => x.name).sort());
// localStorage.OFF = writes refused, NONET = nothing answers, NOKEYS = the list of keys gives an error, HANG = it never answers
const rig = p => p.addInitScript(() => {
  const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return;
  const on = k => localStorage.getItem(k), g = C.getItems, k = C.getKeys;
  for (const m of ['setItem', 'removeItem', 'removeItems']) { const f = C[m]; C[m] = (k, ...a) => { const cb = a[a.length - 1]; return on('OFF') || on('NONET') ? void (typeof cb === 'function' && setTimeout(() => cb('NETWORK', false), 5)) : f(k, ...a); }; }
  C.getItems = (ks, cb) => on('NONET') ? void setTimeout(() => cb('NETWORK'), 5) : g(ks, cb);
  C.getKeys = cb => on('HANG') ? void 0 : on('NOKEYS') || on('NONET') ? cb('ERR') : k(cb);
});
const start = async (phone, o, x) => { const p = await phone({ html: NT, ls: { ...EX, tb_gc3: '1', ...o }, ...x }); await rig(p); await p.open(); return p; };

for (const [fill, F] of [[700, 0], [700, 1], [100, 1]]) for (const key of ['plans', 'labs', 'mwell']) test(`1. the cleanup leaves chunks another device is writing now, older cut ones go (${key}, ${fill} keys, os(${F}))`, async ({ phone }) => {
  const V = key === 'plans' ? J([...Array(30)].map((_, i) => plan('n' + i, 'NEW' + i, 'к'.repeat(150), i % 9))) : J([{ id: 'l1', d: iso(0), it: [...Array(120)].map((_, i) => ['Показник' + i, 'k' + i, 5, 'г/л', 1, 9]) }]);
  const old = key === 'plans' ? J([plan('p1', 'OLD')]) : '[]', c = cut(V), L = { ...(key === 'mwell' ? {} : { ['cs:' + key]: old }), tb_prec: '1', tb_house: '2999-01-01' };
  for (let i = 0; i < fill; i++) L['cs:zzz_' + i] = '1';
  const p = await start(phone, L); await p.waitForTimeout(3500);
  key === 'labs' && (await p.evaluate(() => window.__nt.get(['labs']))); // mwell: not read in this session
  const g = gen(0), dead = gen(120); await ls(p, { ...put(key, g, c), ...put(key, dead, c), tb_house: '2000-01-01' });
  await p.evaluate(F => window.__os(F), F);
  await expect.poll(() => chunks(p, key + '__' + dead), { timeout: 15000 }).toBe(0);
  expect(await chunks(p, key + '__' + g)).toBe(c.length);
  await ls(p, { ['cs:' + key]: `@@ch:${c.length}:${g}` }); await p.goto(URL0); await p.waitForTimeout(5000);
  expect(await p.evaluate(async k => (await window.__nt.get([k]))[k], key)).toBe(V);
  if (key === 'plans') expect((await names(p)).length).toBe(30);
  expect(p.errs).toEqual([]);
});

test('1. a full store: chunks this phone itself has just left behind are removed at once', async ({ phone }) => {
  const g = gen(1), L = { tb_mg: J([g]), 'cs:plans': J([plan('p1', 'OLD')]), tb_prec: '1' };
  for (let i = 0; i < 700; i++) L['cs:plans__' + g + '_' + i] = 'x';
  const p = await start(phone, L);
  await expect.poll(() => chunks(p, 'plans__'), { timeout: 20000 }).toBe(0);
  expect(await names(p)).toEqual(['OLD']);
});

test('2. lost plans: a missing chunk in the middle never makes a plan of two halves', async ({ phone }) => {
  const A = plan('lostA', 'Спина', 'a'.repeat(3000), 1), B = plan('lostB', 'Ноги', 'b'.repeat(3000), 2), C = plan('lostC', 'Плечі', 'в', 3), D = plan('lostD', 'Груди', 'г', 4);
  const p = await start(phone, { 'cs:plans': J([plan('now', 'NOW')]), ...put('plans', 'abcd1234', cut(J([D, A, B, C])), 1) });
  await expect.poll(() => names(p), { timeout: 15000 }).toEqual(['NOW', 'Груди', 'Плечі']);
  const g = await p.evaluate(() => window.__o.plans.filter(x => x.id !== 'now').map(x => [x.id, x.date, x.items[0].c]).sort());
  expect(g).toEqual([['lostC', C.date, 'в'], ['lostD', D.date, 'г']]);
  expect(p.errs).toEqual([]);
});

const MINE = { plans: J([plan('p1', 'MINE')]), mwell: '{"MINE":1}' }, THEIRS = { plans: J([plan('p1', 'THEIRS')]), mwell: '{"THEIRS":1}' };
for (const off of ['OFF', 'NONET']) for (const key of ['plans', 'mwell']) test(`3. the network is back while a refused write is being repeated: the newer value stays (${key}, ${off})`, async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('p1', 'OLD')]), 'cs:mwell': '{"a":1}', tb_prec: '1' }); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__nt.get(['mwell'])); await ls(p, { [off]: '1' });
  await p.evaluate(([k, v]) => window.__nt.set(k, v), [key, MINE[key]]); await p.waitForTimeout(6000);
  expect(await p.evaluate(k => k in window.__xe, key), 'the write is being repeated').toBe(true);
  await ls(p, { [off]: null, ['cs:' + key]: THEIRS[key] }); await p.evaluate(() => { window.dispatchEvent(new Event('online')); });
  await expect.poll(() => p.evaluate(k => k in window.__xe, key), { timeout: 40000 }).toBe(false);
  await p.waitForTimeout(3000);
  expect(await cloud(p, key)).toBe(THEIRS[key]);
  expect(p.errs).toEqual([]);
});

test('3. nobody else wrote: the refused write reaches the cloud by itself, a long value too', async ({ phone }) => {
  const p = await start(phone, { 'cs:mwell': '{"a":1}', 'cs:plans': J([plan('p1', 'OLD')]), tb_prec: '1' }); await p.waitForTimeout(1500);
  const long = J([plan('p1', 'MINE', 'д'.repeat(5000))]);
  await ls(p, { OFF: '1' }); await p.evaluate(v => { window.__nt.set('mwell', '{"a":2}'); window.__nt.set('plans', v); }, long); await p.waitForTimeout(6000); await ls(p, { OFF: null });
  await expect.poll(() => cloud(p, 'mwell'), { timeout: 30000 }).toBe('{"a":2}');
  await expect.poll(() => cloud(p, 'plans'), { timeout: 30000 }).toMatch(/^@@ch:3:/);
  await p.goto(URL0); await p.waitForTimeout(2000); expect(await names(p)).toEqual(['MINE']);
});

for (const how of ['NOKEYS', 'HANG']) test(`4–5. the list of keys ${how === 'HANG' ? 'never comes' : 'gives an error'}: the search for lost plans is not marked as done, the next start finds them`, async ({ phone }) => {
  const p = await start(phone, { 'cs:plans': J([plan('now', 'NOW')]), 'cs:plans__abcd1234_0': J([plan('lost', 'LOST')]), [how]: '1' });
  await p.waitForTimeout(4000); expect(await names(p)).toEqual(['NOW']);
  expect(await p.evaluate(() => localStorage.getItem('tb_prec'))).toBeNull();
  await p.evaluate(() => { window.__t0 = Date.now(); }); await p.act('plrec');
  await expect.poll(() => p.txt('#sheetBody'), { timeout: 30000 }).toMatch(/Пошук планів[^]*Не вдалося\. Перевірте зв’язок\./);
  expect(await p.txt('#sheetBody')).not.toMatch(/не знайдено/);
  expect(await p.evaluate(() => document.getElementById('toast').textContent)).toBe('Не вдалося. Перевірте зв’язок.');
  if (SHOTS && how === 'NOKEYS') await p.screenshot({ path: `${SHOTS}/1-poshuk-planiv-nema-zviazku-uk.png` });
  await ls(p, { [how]: null }); await p.goto(URL0);
  await expect.poll(() => names(p), { timeout: 15000 }).toEqual(['LOST', 'NOW']);
  expect(await p.evaluate(() => localStorage.getItem('tb_prec'))).toBe('1');
  expect(p.errs).toEqual([]);
});

for (const how of ['NOKEYS', 'HANG']) test(`the export without the list of keys (${how}) says it failed, no file with a part of the data`, async ({ phone, api }) => {
  const p = await start(phone, { 'cs:plans': J([plan('now', 'NOW')]), tb_prec: '1' }); await p.waitForTimeout(1000);
  await ls(p, { [how]: '1' }); await p.act('dexp');
  await expect.poll(() => p.evaluate(() => document.getElementById('toast').textContent), { timeout: 20000 }).toMatch(/Не вдалося надіслати файл/);
  if (SHOTS && how === 'NOKEYS') await p.screenshot({ path: `${SHOTS}/2-vyvantazhennia-ne-vdalosia-uk.png` });
  expect(api.log.filter(x => x.p === '/api/export')).toEqual([]);
  await ls(p, { [how]: null }); await p.act('dexp');
  await expect.poll(() => api.log.filter(x => x.p === '/api/export').length, { timeout: 15000 }).toBe(1);
});

// QA 24.12: the change made a moment ago wins, the losing text goes to the quarantine, never away silently
const quar = async p => (await cloud(p, 'quar')) || '';
for (const key of ['plans', 'mwell']) {
  test(`3. one refused answer with a good connection: the change made a moment ago stays, the other text is in the quarantine (${key})`, async ({ phone }) => {
    const p = await start(phone, { 'cs:plans': J([plan('p1', 'OLD')]), 'cs:mwell': '{"a":1}', tb_prec: '1' }); await p.waitForTimeout(1500);
    await p.evaluate(() => window.__nt.get(['mwell'])); await ls(p, { ['cs:' + key]: THEIRS[key], OFF: '1' });
    await p.evaluate(([k, v]) => window.__nt.set(k, v), [key, MINE[key]]); await p.waitForTimeout(300); await ls(p, { OFF: null });
    await expect.poll(() => cloud(p, key), { timeout: 20000 }).toBe(MINE[key]);
    await expect.poll(() => quar(p), { timeout: 10000 }).toContain('THEIRS');
    await p.waitForTimeout(6000); expect(await cloud(p, key)).toBe(MINE[key]); expect(p.errs).toEqual([]);
  });
  test(`3. a new change after the network came back wins over the other device, a change that waited goes to the quarantine (${key})`, async ({ phone }) => {
    const p = await start(phone, { 'cs:plans': J([plan('p1', 'OLD')]), 'cs:mwell': '{"a":1}', tb_prec: '1' }); await p.waitForTimeout(1500);
    await p.evaluate(() => window.__nt.get(['mwell'])); await ls(p, { NONET: '1' });
    await p.evaluate(([k, v]) => window.__nt.set(k, v), [key, MINE[key]]); await p.waitForTimeout(6000);
    await ls(p, { NONET: null, ['cs:' + key]: THEIRS[key] });
    const two = MINE[key].replace('MINE', 'MINE2'); await p.evaluate(([k, v]) => window.__nt.set(k, v), [key, two]);
    await expect.poll(() => cloud(p, key), { timeout: 40000 }).toBe(two);
    await expect.poll(() => quar(p), { timeout: 10000 }).toContain('THEIRS'); expect(p.errs).toEqual([]);
  });
  test(`3. a change that waited for the network and lost is kept in the quarantine (${key})`, async ({ phone }) => {
    const p = await start(phone, { 'cs:plans': J([plan('p1', 'OLD')]), 'cs:mwell': '{"a":1}', tb_prec: '1' }); await p.waitForTimeout(1500);
    await p.evaluate(() => window.__nt.get(['mwell'])); await ls(p, { NONET: '1' });
    await p.evaluate(([k, v]) => window.__nt.set(k, v), [key, MINE[key]]); await p.waitForTimeout(6000);
    await ls(p, { NONET: null, ['cs:' + key]: THEIRS[key] }); if (key === 'plans') await p.goto(URL0); // the restart decides it in PlB
    await expect.poll(() => quar(p), { timeout: 40000 }).toContain('MINE'); expect(await cloud(p, key)).toBe(THEIRS[key]);
  });
}

test('4. a plan deleted here and not sent yet does not come back as a lost one', async ({ phone }) => {
  const keep = plan('keep', 'KEEP', 'к'.repeat(2500)), del = plan('del', 'DEL', 'д'.repeat(2500), 2), c = cut(J([keep, del])), g = gen(300);
  const p = await start(phone, { 'cs:plans': `@@ch:${c.length}:${g}`, ...put('plans', g, c), NOKEYS: '1' }); await p.waitForTimeout(3500);
  expect(await names(p)).toEqual(['DEL', 'KEEP']); await ls(p, { OFF: '1' });
  await p.evaluate(() => { const o = window.__o; o.plans = o.plans.filter(x => x.id !== 'del'); window.__nt.set('plans', JSON.stringify(o.plans)); }); await p.waitForTimeout(1500);
  await ls(p, { NOKEYS: null }); await p.goto(URL0);
  await expect.poll(() => p.evaluate(() => localStorage.getItem('tb_prec')), { timeout: 15000 }).toBe('1');
  await p.waitForTimeout(1500); expect(await names(p)).toEqual(['KEEP']);
  await ls(p, { OFF: null }); await p.goto(URL0); await p.waitForTimeout(6000); expect(await names(p)).toEqual(['KEEP']); expect(p.errs).toEqual([]);
});

test('3. a client changed on two devices: the quarantine has no access token, the export masks the ones kept before; a client\'s wellbeing answers are kept', async ({ phone }) => {
  const cl = w => J([{ id: 'c1', n: 'Оля', w, sh: 'TOKSECRET123', shl: 1 }]);
  const was = [{ k: 'cl', w: 'n', at: Date.now(), h: 'q1', d: { n: '', sh: 'TOKSECRET456' } }, { k: 'cl', w: 'unsent', at: Date.now(), h: 'q2', d: { key: 'cl', v: cl('X').replace('123', '789') } }];
  const p = await start(phone, { 'cs:cl': cl('OLD'), 'cs:cwell': '{"c1":[{"d":"2026-12-01","a":["OLD"]}]}', 'cs:quar': J(was), tb_prec: '1' }, { coach: true }); await p.waitForTimeout(1500);
  let body = ''; p.on('request', r => { if (r.url().endsWith('/api/export')) body = r.postData() || ''; });
  await p.evaluate(() => window.__nt.get(['cl', 'cwell'])); await ls(p, { 'cs:cl': cl('THEIRS'), 'cs:cwell': '{"c1":[{"d":"2026-12-01","a":["THEIRS_W"]}]}', OFF: '1' });
  await p.evaluate(v => { window.__nt.set('cl', v); window.__nt.set('cwell', '{"c1":[{"d":"2026-12-01","a":["MINE"]}]}'); }, cl('MINE')); await p.waitForTimeout(300); await ls(p, { OFF: null });
  await expect.poll(async () => { const q = await quar(p); return /THEIRS\\?"/.test(q) && q.includes('THEIRS_W'); }, { timeout: 20000 }).toBe(true);
  expect(await quar(p)).not.toContain('TOKSECRET123'); expect(await cloud(p, 'cl')).toContain('TOKSECRET123');
  await p.act('dexp'); await expect.poll(() => body, { timeout: 15000 }).toContain('THEIRS_W');
  expect(body).not.toContain('TOKSECRET'); expect(JSON.parse(JSON.parse(body).d).data.quar.length).toBeGreaterThanOrEqual(4);
});
