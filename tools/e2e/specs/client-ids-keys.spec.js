// Keys of the client stores bound to the cid (rebuild step 2б, part б, 18.12; docs/zones/data.md «Keys of the client stores»):
// the stores stay keyed by the name (older apps on the same account read them), a binding key → [cid, hash] (CloudStorage «cik», phone «tb_cikp»)
// decides who owns a key: a client renamed on another phone, whose old name went to a new client, keeps his measurements, wellbeing, labs, exercise
// aliases, sex, generator profile, lab units and replaced plans; a value changed by an older app follows the name rules of 2а; garbage is ignored.
const fs = require('fs');
const path = require('path');
const { test, expect, BAD } = require('../fixtures');

const APP = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const OLD = process.env.OLD_APP_HTML ? fs.readFileSync(process.env.OLD_APP_HTML, 'utf8') : APP.includes('let CiOn=1,') ? APP.replace('let CiOn=1,', 'let CiOn=0,') : null;
const W = (p, ms) => p.waitForTimeout(ms);
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const SHOT = process.env.SHOTS;
const shot = async (p, n) => { if (SHOT) { fs.mkdirSync(SHOT, { recursive: true }); await p.screenshot({ path: path.join(SHOT, n + '.png') }); } };
const LS = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
const plan = (id, who, d, name) => ({ id, date: d, name, who, items: [{ x: 0, s: [[50, 10], [50, 10]] }] });

function oleg(extra = {}) {
  return LS({
    'cs:ex': ['Жим лежачи'],
    'cs:cl': [{ n: 'Олег', at: Date.now() - 864e5 * 20 }, { n: 'Оля', at: Date.now() - 864e5 * 9 }],
    'cs:plans': [plan('pa1', 'Олег', day(1), 'Ноги'), plan('po1', 'Оля', day(2), 'Оля 1')],
    'cs:cmeas': { 'Олег': [[day(-10), 0, 0, 0, 0, 0, 0, 0, 81.5], [day(-2), 0, 0, 0, 0, 0, 0, 0, 80.8]] },
    'cs:cwell': { 'Олег': [{ d: day(-4), a: [7, 7, 6, 8, 7, 6, 7, 8, 7, 7] }] },
    'cs:clab': { 'олег': [{ id: 'L1', d: day(-6), lab: 'Сінево', it: [['Феритин', 'ferritin', 40, 'ng/ml', 30, 400]] }] },
    'cs:labr': '1',
    'cs:cfx': { _al: { 'олег': { 'Жим': 'Жим лежачи' } } },
    tb_genp: { 'c:олег': { goal: 'mass', sex: 'm', days: 3, wd: [1, 3, 5] } },
    tb_msexc: { 'Олег': 'm' },
    tb_lbuc: { 'олег|ferritin': 'ng/ml' },
    tb_pdc: { 'олег': ['px1'] },
    ...extra,
  });
}
const ls = (c, k) => c.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
const raw = (c, k) => c.evaluate(k => localStorage.getItem(k), k);
async function start(c) { await c.goto(c.url().startsWith('http') ? c.url() : undefined); }
async function boot(c) { await W(c, 2500); await c.evaluate(() => __ci.ld()); await W(c, 300); return c.evaluate(() => __ci.ck()); }
// «another phone» renamed Олег → Олег А and gave the name «Олег» to a new client; the name-keyed stores of THIS account were not moved
// (phone stores are per phone; CloudStorage stores written back by a phone that still had the old list)
async function renameElsewhere(c, kA) {
  await c.evaluate(kA => {
    const cl = JSON.parse(localStorage.getItem('cs:cl'));
    const a = cl.find(x => x.id === kA); a.n = 'Олег А'; a.pn = ['Олег'];
    cl.push({ n: 'Олег', at: Date.now(), id: 'knew' + Date.now().toString(36) });
    localStorage.setItem('cs:cl', JSON.stringify(cl));
    const P = JSON.parse(localStorage.getItem('cs:plans')); P.forEach(p => { if (p.cid === kA) p.who = 'Олег А'; }); localStorage.setItem('cs:plans', JSON.stringify(P));
  }, kA);
}

test('binding written once; a second start changes nothing; screens and numbers as before', async ({ phone }) => {
  const c = await phone({ coach: true, first: 'Андрій', ls: oleg() });
  await c.open();
  const B = await boot(c);
  const kA = (await ls(c, 'cs:cl')).find(x => x.n === 'Олег').id;
  expect(kA).toMatch(/^k/);
  expect(Object.keys(B.c).sort()).toEqual(['a', 'l', 'm', 'w']);
  expect(B.c.m['Олег'][0]).toBe(kA); expect(B.c.w['Олег'][0]).toBe(kA); expect(B.c.l['олег'][0]).toBe(kA); expect(B.c.a['олег'][0]).toBe(kA);
  expect(B.l.sx['Олег'][0]).toBe(kA); expect(B.l.gp['c:олег'][0]).toBe(kA); expect(B.l.lu['олег|ferritin'][0]).toBe(kA); expect(B.l.pdc['олег'][0]).toBe(kA);
  const snap = async () => Object.fromEntries(await Promise.all(['cs:cik', 'tb_cikp', 'cs:cmeas', 'cs:cwell', 'cs:clab', 'cs:cfx', 'tb_genp', 'tb_msexc', 'tb_lbuc', 'tb_pdc', 'cs:cl'].map(async k => [k, await raw(c, k)])));
  const s1 = await snap();
  expect(s1['cs:cik']).toBeTruthy();
  // the stores themselves are still keyed by the name
  expect(Object.keys(JSON.parse(s1['cs:cmeas']))).toEqual(['Олег']);
  await c.goto(c.url()); await boot(c);
  expect(await snap()).toEqual(s1);
  await c.act('clmeas', 'Олег'); await W(c, 800);
  const t = await c.txt('#view');
  expect(t).toMatch(/80[,.]8/); expect(t).not.toMatch(BAD);
  expect(c.errs).toEqual([]);
});

test('renamed on another phone, the old name given to a new client: every store stays with the renamed client', async ({ phone }) => {
  const c = await phone({ coach: true, first: 'Андрій', ls: oleg() });
  await c.open(); await boot(c);
  const kA = (await ls(c, 'cs:cl')).find(x => x.n === 'Олег').id;
  await renameElsewhere(c, kA);
  await c.goto(c.url()); await boot(c);
  const cl = await ls(c, 'cs:cl');
  expect(cl.map(x => x.n).sort()).toEqual(['Олег', 'Олег А', 'Оля']);
  expect(cl.find(x => x.n === 'Олег А').id).toBe(kA);
  expect(Object.keys(await ls(c, 'cs:cmeas'))).toEqual(['Олег А']);
  expect(Object.keys(await ls(c, 'cs:cwell'))).toEqual(['Олег А']);
  expect(Object.keys(await ls(c, 'cs:clab'))).toEqual(['олег а']);
  expect(Object.keys((await ls(c, 'cs:cfx'))._al)).toEqual(['олег а']);
  expect(await ls(c, 'tb_msexc')).toEqual({ 'Олег А': 'm' });
  expect(Object.keys(await ls(c, 'tb_genp'))).toEqual(['c:олег а']);
  expect(await ls(c, 'tb_lbuc')).toEqual({ 'олег а|ferritin': 'ng/ml' });
  expect(await ls(c, 'tb_pdc')).toEqual({ 'олег а': ['px1'] });
  // the binding follows: the next start changes nothing
  const B = await c.evaluate(() => __ci.ck());
  expect(B.c.m['Олег А'][0]).toBe(kA); expect(B.l.sx['Олег А'][0]).toBe(kA);
  const before = await raw(c, 'cs:cmeas');
  await c.goto(c.url()); await boot(c);
  expect(await raw(c, 'cs:cmeas')).toBe(before);
  // the screens: «Олег А» has the measurements and the labs, the new «Олег» has none
  await c.act('clmeas', 'Олег А'); await W(c, 800);
  expect(await c.txt('#view')).toMatch(/80[,.]8/);
  await shot(c, 'keys-renamed-elsewhere-meas');
  await c.act('cllab', 'Олег А'); await W(c, 1200);
  expect(await c.txt('#view')).toMatch(/Феритин/);
  await c.act('clcardh', 'Олег'); await W(c, 800);
  const t = await c.txt('#sheetBody');
  expect(t).not.toMatch(/80[,.]8/); expect(t).not.toMatch(BAD);
  await shot(c, 'keys-new-client-empty');
  expect(c.errs).toEqual([]);
});

test('a value changed by an older app after the binding follows the name rules of 2а', async ({ phone }) => {
  const c = await phone({ coach: true, first: 'Андрій', ls: oleg() });
  await c.open(); await boot(c);
  const kA = (await ls(c, 'cs:cl')).find(x => x.n === 'Олег').id;
  await renameElsewhere(c, kA);
  // an older app (no binding) wrote a new measurement under «Олег» = the new client in its list; the wellbeing stays untouched
  await c.evaluate(d => { const M = JSON.parse(localStorage.getItem('cs:cmeas')); M['Олег'].push([d, 0, 0, 0, 0, 0, 0, 0, 70.1]); localStorage.setItem('cs:cmeas', JSON.stringify(M)); }, day(-1));
  await c.goto(c.url()); await boot(c);
  expect(Object.keys(await ls(c, 'cs:cmeas'))).toEqual(['Олег']);
  expect(Object.keys(await ls(c, 'cs:cwell'))).toEqual(['Олег А']);
  expect(c.errs).toEqual([]);
});

test('garbage in the bindings is ignored and rebuilt', async ({ phone }) => {
  for (const g of ['{bad json', '[]', JSON.stringify({ m: 'x', w: { 'Олег': [1, 2] }, l: { 'олег': ['k!!', 5] }, a: [] }), JSON.stringify({ m: { 'Олег': ['kzzzzzzzz', 'abc'] } })]) {
    const c = await phone({ coach: true, first: 'Андрій', ls: oleg({ 'cs:cik': g, tb_cikp: g }) });
    await c.open(); const B = await boot(c);
    const kA = (await ls(c, 'cs:cl')).find(x => x.n === 'Олег').id;
    expect(Object.keys(await ls(c, 'cs:cmeas'))).toEqual(['Олег']);
    expect(await ls(c, 'tb_msexc')).toEqual({ 'Олег': 'm' });
    expect(B.c.m['Олег'][0]).toBe(kA); expect(B.l.pdc['олег'][0]).toBe(kA);
    for (const t of ['train', 'prog', 'hist']) { await c.act('tab', t); await W(c, 300); expect(await c.txt('#view')).not.toMatch(BAD); }
    expect(c.errs).toEqual([]);
  }
});

test('an older app on the same account: same client list, no «k…» clients, the stores open', async ({ phone }) => {
  test.skip(!OLD, 'no older app');
  const c = await phone({ coach: true, first: 'Андрій', ls: oleg() });
  await c.open(); await boot(c);
  const o = await c.context().newPage(); o.errs = []; o.on('pageerror', e => o.errs.push(String(e)));
  await c.context().route('**/*', r => r.request().url().startsWith('https://million-tracker.github.io/') && !r.request().url().includes('__blank') ? r.fulfill({ body: OLD.replace(/<script src="https:\/\/telegram.org\/js\/telegram-web-app.js"[^>]*><\/script>/, ''), contentType: 'text/html; charset=utf-8' }) : r.fallback());
  await o.goto(c.url()); await W(o, 3000);
  const v = await o.evaluate(() => document.body.innerText);
  expect(v).not.toMatch(/\bk[0-9a-z]{8,}\b/);
  await o.evaluate(() => { const b = document.createElement('button'); b.dataset.a = 'clmeas'; b.dataset.x = 'Олег'; document.body.appendChild(b); b.click(); b.remove(); }); await W(o, 1000);
  expect(await o.evaluate(() => document.querySelector('#view').innerText)).toMatch(/80[,.]8/);
  expect(o.errs).toEqual([]);
});

// QA 18.12: without CloudStorage (a browser outside Telegram, Telegram older than 6.9) nt keeps «cik» in localStorage.tb_cik, so the phone binding has its own key tb_cikp
test('without CloudStorage: «cik» lives in tb_cik, the phone binding in tb_cikp, both work and a second start writes nothing', async ({ phone }) => {
  const L = Object.fromEntries(Object.entries(oleg()).map(([k, v]) => [k.startsWith('cs:') ? 'tb_' + k.slice(3) : k, v]));
  const c = await phone({ coach: true, tg: false, ls: L });
  await c.open(); const B = await boot(c);
  const kA = (await ls(c, 'tb_cl')).find(x => x.n === 'Олег').id;
  const cik = await ls(c, 'tb_cik'), cikp = await ls(c, 'tb_cikp');
  expect(Object.keys(cik).sort()).toEqual(['a', 'l', 'm', 'w']); expect(cik.m['Олег'][0]).toBe(kA);
  expect(Object.keys(cikp).sort()).toEqual(['gp', 'lu', 'pdc', 'sx']); expect(cikp.sx['Олег'][0]).toBe(kA);
  expect(B.l.sx['Олег'][0]).toBe(kA);
  // a second start: the two bindings do not overwrite each other, nothing is written again
  const r0 = [await raw(c, 'tb_cik'), await raw(c, 'tb_cikp')];
  await c.goto(c.url()); await boot(c);
  expect([await raw(c, 'tb_cik'), await raw(c, 'tb_cikp')]).toEqual(r0);
  // renamed on another phone + the old name given to a new client: moved by the cid here too
  await c.evaluate(kA => {
    const cl = JSON.parse(localStorage.getItem('tb_cl')); const a = cl.find(x => x.id === kA); a.n = 'Олег А'; a.pn = ['Олег'];
    cl.push({ n: 'Олег', at: Date.now(), id: 'knew' + Date.now().toString(36) }); localStorage.setItem('tb_cl', JSON.stringify(cl));
    const P = JSON.parse(localStorage.getItem('tb_plans')); P.forEach(p => { if (p.cid === kA) p.who = 'Олег А'; }); localStorage.setItem('tb_plans', JSON.stringify(P));
  }, kA);
  await c.goto(c.url()); await boot(c);
  expect(Object.keys(await ls(c, 'tb_cmeas'))).toEqual(['Олег А']);
  expect(Object.keys(await ls(c, 'tb_clab'))).toEqual(['олег а']);
  expect(await ls(c, 'tb_msexc')).toEqual({ 'Олег А': 'm' });
  expect(await ls(c, 'tb_pdc')).toEqual({ 'олег а': ['px1'] });
  expect(c.errs).toEqual([]);
});
