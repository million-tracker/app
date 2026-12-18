// Permanent client ids (rebuild step 2, 18.12; docs/zones/data.md «Постоянные номера»):
// every client gets a cid once, client plans / reports / menus carry it next to the name; renaming a client keeps every plan, report,
// measurement, lab study, wellbeing check, exercise alias and generator profile with the client; two clients with one name follow a clear rule;
// a phone on the app before step 2 (OLD: CiOn=0, or OLD_APP_HTML=<file>) works with the same data and links in both directions.
const fs = require('fs');
const path = require('path');
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');
const D = require('../dirty');

const APP = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const OLD = process.env.OLD_APP_HTML ? fs.readFileSync(process.env.OLD_APP_HTML, 'utf8') : APP.includes('let CiOn=1,') ? APP.replace('let CiOn=1,', 'let CiOn=0,') : null;
const W = (p, ms) => p.waitForTimeout(ms);
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const SHOT = process.env.SHOTS; // folder for the screenshots of the report (iPhone 13, uk)
const shot = async (p, n) => { if (SHOT) { fs.mkdirSync(SHOT, { recursive: true }); await p.screenshot({ path: path.join(SHOT, n + '.png') }); } };
const reps = c => c.evaluate(() => Object.keys(localStorage).filter(k => /^cs:r_/.test(k)).map(k => JSON.parse(localStorage.getItem(k))));
const plan = (id, who, d, name) => ({ id, date: d, name, who, items: [{ x: 0, s: [[50, 10], [50, 10]] }] });
const LS = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));

// a coach with client «Аня»: plans, a report, measurements, labs, wellbeing, an exercise alias, generator profile, client sex, a lab unit choice
function anya() {
  return LS({
    'cs:ex': ['Жим лежачи', 'Тяга верхнього блока'],
    'cs:cl': [{ n: 'Аня', at: Date.now() - 864e5 * 20, c: '@anya' }, { n: 'Оля', at: Date.now() - 864e5 * 9 }],
    'cs:plans': [plan('pa1', 'Аня', day(1), 'Ноги А'), plan('pa2', 'Аня', day(-3), 'Спина А'), plan('po1', 'Оля', day(2), 'Оля 1'), plan('pm1', undefined, day(0), 'Моє')],
    'cs:r_R1': { id: 'R1', at: Date.now() - 864e5 * 3, c: 'Аня', pid: 'pa2', n: 'Спина А', d: day(-3), e: [['Жим лежачи', [[50, 10], [50, 9]], [[50, 10], [50, 10]]]] },
    'cs:ridx': ['R1'],
    'cs:cmeas': { 'Аня': [[day(-10), 0, 0, 0, 0, 0, 0, 0, 61.5], [day(-2), 0, 0, 0, 0, 0, 0, 0, 60.8]] },
    'cs:cwell': { 'Аня': [{ d: day(-4), a: [7, 7, 6, 8, 7, 6, 7, 8, 7, 7] }] },
    'cs:clab': { 'аня': [{ id: 'L1', d: day(-6), lab: 'Сінево', it: [['Феритин', 'ferritin', 40, 'ng/ml', 30, 400]] }] },
    'cs:labr': '1',
    'cs:cfx': { _al: { 'аня': { 'Жим': 'Жим лежачи' } } },
    tb_genp: { 'c:аня': { goal: 'loss', sex: 'f', days: 3, wd: [1, 3, 5] } },
    tb_msexc: { 'Аня': 'f' },
    tb_lbuc: { 'аня|ferritin': 'ng/ml' },
  });
}

test('every client gets a permanent id once; plans and reports carry it; a second start changes nothing', async ({ phone }) => {
  const c = await phone({ coach: true, first: 'Андрій', ls: anya() });
  await c.open(); await W(c, 2500);
  const cl = await c.store('cl'), P = await c.store('plans');
  const id = n => cl.find(x => x.n === n).id;
  expect(cl.map(x => x.n)).toEqual(['Аня', 'Оля']);
  expect(id('Аня')).toMatch(/^k[a-z0-9]{6,}$/); expect(id('Аня')).not.toBe(id('Оля'));
  expect(P.find(p => p.id === 'pa1').cid).toBe(id('Аня'));
  expect(P.find(p => p.id === 'po1').cid).toBe(id('Оля'));
  expect(P.find(p => p.id === 'pm1').cid, 'own plan: no client id').toBeUndefined();
  expect(P.find(p => p.id === 'pa1').who, 'the name stays for the screens and older apps').toBe('Аня');
  expect((await reps(c)).find(r => r.id === 'R1').cid).toBe(id('Аня'));
  // idempotent: a second start writes nothing new
  const snap = () => c.evaluate(() => JSON.stringify(['cs:cl', 'cs:plans', 'cs:r_R1', 'cs:cmeas', 'cs:clab', 'cs:cwell'].map(k => localStorage.getItem(k))));
  const s0 = await snap();
  await c.goto(c.url()); await W(c, 3000);
  expect(await snap()).toBe(s0);
  // the same screens: client list, client card
  await c.act('clcardh', 'Аня'); await W(c, 600);
  const t = await c.txt('#sheetBody');
  expect(t).toMatch(/Аня/); expect(t).toMatch(/60,8/); expect(t).not.toMatch(BAD);
  expect(c.errs).toEqual([]);
});

test('seed-coach data: ids for list clients and for clients known only from plans; same client list as before', async ({ phone }) => {
  const seed = fs.readFileSync(path.join(__dirname, '..', '..', 'seed-coach.js'), 'utf8');
  const c = await phone({ coach: true, tg: false });
  await c.open(); await W(c, 1500);
  // the demo is cleared (no implicit clients are made from demo plans): the seed of a real coach
  await c.evaluate(s => { const g = JSON.parse(localStorage.getItem('tb_cfg') || '{}'); g.demo = false; localStorage.setItem('tb_cfg', JSON.stringify(g)); new Function(s)(); const P = JSON.parse(localStorage.getItem('tb_plans')); P.push({ id: 'pz', date: new Date().toISOString().slice(0, 10), name: 'Z', who: 'Зоя', items: [{ x: 0, s: [[20, 10]] }] }); localStorage.setItem('tb_plans', JSON.stringify(P)); }, seed);
  await c.goto(c.url()); await W(c, 2500);
  const cl = await c.store('cl'), P = await c.store('plans');
  const L = await c.evaluate(() => __ci.we());
  expect(cl.map(x => x.n).sort()).toEqual(L.slice().sort());
  expect(L).toEqual(expect.arrayContaining(['Зоя', 'Наташа', 'Олег']));
  expect(cl.every(x => /^k[a-z0-9]+$/.test(x.id))).toBe(true);
  expect(cl.find(x => x.n === 'Зоя').v, 'a client known only from plans is implicit (not a list client)').toBe(1);
  for (const p of P.filter(p => p.who)) expect(p.cid, p.id).toBe(cl.find(x => x.n === p.who).id);
  // «Скопіювати іншому клієнту» lists the list clients only, as before
  await c.act('pcpto', 'Наташа'); await W(c, 400);
  expect(await c.txt('#sheetBody')).not.toMatch(/Зоя/);
  expect(c.errs).toEqual([]);
});

test('rename a client: plans, reports, measurements, labs, wellbeing, aliases and profile stay with the client', async ({ phone }) => {
  const c = await phone({ coach: true, first: 'Андрій', ls: anya() });
  await c.open(); await W(c, 2500);
  const id0 = (await c.store('cl')).find(x => x.n === 'Аня').id;
  await c.act('clcardh', 'Аня'); await W(c, 500);
  await c.act('cledit', 'Аня'); await W(c, 400);
  expect(await c.locator('#sheetBody #clrn').count()).toBe(1);
  await shot(c, 'rename-sheet');
  // a taken name and my own name are refused
  await c.locator('#sheetBody #clrn').fill('оля'); await c.act('cleditsave', 'Аня'); await W(c, 400);
  expect(await c.txt('#clerr')).toMatch(/уже є/);
  await c.locator('#sheetBody #clrn').fill('Андрій'); await c.act('cleditsave', 'Аня'); await W(c, 400);
  expect(await c.txt('#clerr')).toMatch(/ваше ім’я/);
  await c.locator('#sheetBody #clrn').fill('Анна К'); await c.act('cleditsave', 'Аня'); await W(c, 1500);
  await shot(c, 'rename-card');
  const check = async () => {
    const cl = await c.store('cl'), P = await c.store('plans');
    const k = cl.find(x => x.id === id0);
    expect(k.n).toBe('Анна К'); expect(k.pn).toEqual(['Аня']); expect(k.c).toBe('@anya');
    expect(cl.map(x => x.n)).toEqual(['Анна К', 'Оля']);
    for (const i of ['pa1', 'pa2']) { const p = P.find(x => x.id === i); expect(p.who).toBe('Анна К'); expect(p.cid).toBe(id0); }
    expect(P.find(x => x.id === 'po1').who).toBe('Оля');
    const r = (await reps(c)).find(x => x.id === 'R1');
    expect(r.cid).toBe(id0);
    expect(await c.evaluate(() => { const r = JSON.parse(localStorage.getItem('cs:r_R1')); return __ci.qt(r); })).toBe('Анна К');
    expect(Object.keys(await c.store('cmeas'))).toEqual(['Анна К']);
    expect(Object.keys(await c.store('cwell'))).toEqual(['Анна К']);
    expect(Object.keys(await c.store('clab'))).toEqual(['анна к']);
    expect(Object.keys((await c.store('cfx'))._al)).toEqual(['анна к']);
    const ls = k => c.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
    expect(Object.keys(await ls('tb_genp'))).toEqual(['c:анна к']);
    expect(await ls('tb_msexc')).toEqual({ 'Анна К': 'f' });
    expect(await ls('tb_lbuc')).toEqual({ 'анна к|ferritin': 'ng/ml' });
    expect((await c.evaluate(() => __ci.we())).sort()).toEqual(['Анна К', 'Оля']);
  };
  await check();
  // the card, Progress (measurements) and «Аналізи» of the renamed client show the data
  const t = await c.txt('#sheetBody');
  expect(t).toMatch(/Анна К/); expect(t).toMatch(/60,8/); expect(t).not.toMatch(BAD);
  await c.act('cllab', 'Анна К'); await W(c, 1200);
  expect(await c.txt('#view')).toMatch(/Феритин/);
  await c.act('clmeas', 'Анна К'); await W(c, 800);
  expect(await c.txt('#view')).toMatch(/60[,.]8/);
  // a report that arrives under the old name (client on any version, no plan id) finds the client
  expect(await c.evaluate(() => __ci.qt({ c: 'Аня', pid: '', id: 'x' }))).toBe('Анна К');
  expect(await c.evaluate(() => __ci.cn('Аня'))).toBe('Анна К');
  // restart: nothing moves back, nothing changes
  await c.goto(c.url()); await W(c, 3000);
  await check();
  // a phone on the app before step 2 with the same account sees the new name everywhere
  test.skip(!OLD, 'no older app');
  const o = await c.context().newPage(); o.errs = []; o.on('pageerror', e => o.errs.push(String(e)));
  await c.context().route('**/*', r => r.request().url().startsWith('https://million-tracker.github.io/') && !r.request().url().includes('__blank') ? r.fulfill({ body: OLD.replace(/<script src="https:\/\/telegram.org\/js\/telegram-web-app.js"[^>]*><\/script>/, ''), contentType: 'text/html; charset=utf-8' }) : r.fallback());
  await o.goto(c.url()); await W(o, 3000);
  // (the older app has no test hook: its client list on the home screen and the client card)
  await o.evaluate(() => { const b = document.createElement('button'); b.dataset.a = 'clcardh'; b.dataset.x = 'Анна К'; document.body.appendChild(b); b.click(); b.remove(); }); await W(o, 800);
  const ot = await o.evaluate(() => document.querySelector('#sheetBody').innerText);
  expect(ot).toMatch(/Анна К/); expect(ot).toMatch(/60,8/); expect(ot).not.toMatch(BAD);
  expect(o.errs).toEqual([]);
  expect(c.errs).toEqual([]);
});

test('two clients with one name: same person = one client (copy in the quarantine), different people = «name (2)»', async ({ phone }) => {
  const c = await phone({ coach: true, ls: LS({
    'cs:ex': ['Жим лежачи'],
    'cs:cl': [{ n: 'Аня', at: 1, sh: 'tokAAAAAAAA01' }, { n: 'аня', at: 2, sh: 'tokBBBBBBBB02', un: 'anya_b' }, { n: 'Оля', at: 3 }, { n: 'оля ', at: 4, c: 'нотатка' }],
    'cs:plans': [plan('p1', 'Аня', day(1), 'А1'), plan('p2', 'оля', day(2), 'О1')],
  }) });
  await c.open(); await W(c, 2500);
  const cl = await c.store('cl');
  expect(cl.map(x => x.n)).toEqual(['Аня', 'аня (2)', 'Оля']);
  expect(new Set(cl.map(x => x.id)).size).toBe(3);
  expect(cl.find(x => x.n === 'аня (2)').sh).toBe('tokBBBBBBBB02');
  expect(cl.find(x => x.n === 'Оля').c, 'fields of the copy go to the one client').toBe('нотатка');
  const P = await c.store('plans');
  expect(P.find(p => p.id === 'p1').cid, 'records by name stay with the first client, as before').toBe(cl[0].id);
  expect(P.find(p => p.id === 'p2').cid).toBe(cl[2].id);
  const Q = JSON.parse(await c.evaluate(() => localStorage.getItem('tb_quar')));
  expect(Q.filter(x => x.k === 'cl' && x.w === 'dup').length).toBe(1);
  await c.goto(c.url()); await W(c, 2500);
  expect(await c.store('cl')).toEqual(cl);
  expect(JSON.parse(await c.evaluate(() => localStorage.getItem('tb_quar'))).length).toBe(Q.length);
  await c.act('clcardh', 'аня (2)'); await W(c, 500);
  expect(await c.txt('#sheetBody')).toMatch(/аня \(2\)/);
  await shot(c, 'two-names');
  expect(c.errs).toEqual([]);
});

test('dirty data of step 1: clients get ids, nothing breaks', async ({ phone }) => {
  const c = await phone({ coach: true, ls: D.entries(true) });
  await c.open(); await W(c, 2500);
  const cl = await c.store('cl');
  expect(cl.every(x => /^k[a-z0-9]+$/.test(x.id))).toBe(true);
  for (const p of (await c.store('plans')).filter(p => p.who && String(p.who).trim())) expect(p.cid, p.id).toBe(cl.find(x => x.n.toLowerCase() === String(p.who).trim().toLowerCase()).id);
  for (const t of ['train', 'hist', 'food', 'prog', 'lab', 'train']) { await c.act('tab', t); await W(c, 400); }
  for (const n of await c.evaluate(() => __ci.we())) { await c.act('clcardh', n); await W(c, 300); }
  expect(c.errs).toEqual([]);
});

// coach on this version, client on the app before step 2: plan → (coach renames the client) → workout → report lands at the renamed client
// and the other way: coach on the older app, client on this version
for (const side of ['client-old', 'coach-old']) test('coach ↔ client on different versions: ' + side, async ({ phone }) => {
  test.setTimeout(240000);
  test.skip(!OLD, 'no older app');
  const c = await phone({ first: 'Андрій', coach: true, ls: LS({ 'cs:cl': [{ n: 'Максим', at: Date.now() - 864e5 }] }), ...(side === 'coach-old' ? { html: OLD } : {}) });
  await c.open();
  await H.makePlan(c, { who: 'Максим', name: 'E2E клієнт', ex: [{ n: 'Жим лежачи', s: [[70, 8], [70, 8]] }] });
  await c.act('wksend', (await c.acts('#sheetBody [data-a=wksend]'))[0].x); await W(c, 1200);
  const link = await c.lastLink();
  const m = await phone({ first: 'Максим', un: 'max_t', ...(side === 'client-old' ? { html: OLD } : {}) });
  await m.open(link); await W(m, 800);
  if (side === 'client-old') { await c.act('cledit', 'Максим'); await W(c, 300); await c.locator('#sheetBody #clrn').fill('Макс К'); await c.act('cleditsave', 'Максим'); await W(c, 1500); }
  await H.startPlan(m);
  for (const j of [0, 1]) { await m.act('sck', '0:' + j); await m.act('restskip'); }
  await H.finish(m);
  await m.act('report', (await m.acts('#sheetBody [data-a=report]'))[0].x); await W(m, 1200);
  const rl = await m.lastLink();
  await c.goto('https://million-tracker.github.io/app/?tgsp=' + rl); await W(c, 2500);
  const nm = side === 'client-old' ? 'Макс К' : 'Максим';
  expect(await c.txt('#sheetBody')).toMatch(new RegExp('ЗВІТ · ' + nm.toUpperCase(), 'i'));
  await c.goto(c.url().split('?')[0]); await W(c, 2500);
  const R = await reps(c);
  expect(R.length).toBe(1);
  if (side === 'client-old') expect(await c.evaluate(() => { const k = Object.keys(localStorage).find(k => /^cs:r_/.test(k)); return __ci.qt(JSON.parse(localStorage.getItem(k))); })).toBe(nm);
  if (side === 'client-old') expect(R[0].cid).toBe((await c.store('cl')).find(x => x.n === 'Макс К').id);
  if (side === 'client-old') expect((await c.evaluate(() => __ci.we()))).toEqual([nm]);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

// QA 18.12 (1): demo plans have a client «Іван»; after «Очистити» no ghost client is left (main: «Додайте першого клієнта»)
test('demo → «Очистити» → coach: no implicit client from the demo plans', async ({ phone }) => {
  const c = await phone({ coach: true, tg: false });
  await c.open(); await W(c, 1500);
  expect((await c.store('cl')) || [], 'no implicit clients while the demo runs').toEqual([]);
  await c.act('homeseg', 'me'); await W(c, 300);
  await c.act('cleardemo'); await W(c, 800);
  await c.act('homeseg', 'coach'); await W(c, 800);
  expect(((await c.store('cl')) || []).length).toBe(0);
  expect(await c.evaluate(() => __ci.we())).toEqual([]);
  const t = await c.txt('#view');
  expect(t).toMatch(/Додайте першого клієнта/); expect(t).not.toMatch(/Мої клієнти · 1|Знайти втрачені плани/);
  await shot(c, 'fix-demo-clear');
  await c.goto(c.url()); await W(c, 1500);
  expect(((await c.store('cl')) || []).length).toBe(0);
  expect(c.errs).toEqual([]);
});

// QA 18.12 (3): a rename that changes only the letter case keeps measurements, charts, labs and the lab unit choice
test('rename by letter case only: measurements, charts, labs, unit choice stay', async ({ phone }) => {
  const c = await phone({ coach: true, first: 'Андрій', ls: anya() });
  await c.open(); await W(c, 2500);
  await c.act('clcardh', 'Аня'); await c.act('cledit', 'Аня'); await W(c, 300);
  await c.locator('#sheetBody #clrn').fill('АНЯ'); await c.act('cleditsave', 'Аня'); await W(c, 1500);
  const cl = await c.store('cl');
  expect(cl.map(x => x.n)).toEqual(['АНЯ', 'Оля']); expect(cl[0].pn).toBeUndefined();
  expect(Object.keys(await c.store('cmeas'))).toEqual(['АНЯ']);
  expect(Object.keys(await c.store('cwell'))).toEqual(['АНЯ']);
  expect(Object.keys(await c.store('clab'))).toEqual(['аня']);
  expect(await c.evaluate(() => JSON.parse(localStorage.getItem('tb_lbuc')))).toEqual({ 'аня|ferritin': 'ng/ml' });
  expect(await c.evaluate(() => JSON.parse(localStorage.getItem('tb_msexc')))).toEqual({ 'АНЯ': 'f' });
  await c.act('clmeas', 'АНЯ'); await W(c, 800);
  expect(await c.txt('#view')).toMatch(/60[,.]8/);
  await c.act('clprog', 'АНЯ'); await W(c, 800);
  const pg = await c.txt('#view'); expect(pg).toMatch(/60[,.]8/); expect(pg).not.toMatch(BAD);
  await shot(c, 'fix-case-progress');
  await c.act('cllab', 'АНЯ'); await W(c, 1200);
  expect(await c.txt('#view')).toMatch(/Феритин/);
  expect(await c.evaluate(() => JSON.parse(localStorage.getItem('tb_lbuc')))).toEqual({ 'аня|ferritin': 'ng/ml' });
  await shot(c, 'fix-case-labs');
  expect(c.errs).toEqual([]);
});

// QA 18.12 (3): old data whose store key differs from the client name only by case is moved to the exact name on load (CiRk)
test('a measurement key in another letter case is moved to the client name on load', async ({ phone }) => {
  const L = anya(); L['cs:cmeas'] = JSON.stringify({ 'аня': JSON.parse(L['cs:cmeas'])['Аня'] });
  const c = await phone({ coach: true, ls: L });
  await c.open(); await W(c, 2000);
  await c.act('clmeas', 'Аня'); await W(c, 800);
  expect(Object.keys(await c.store('cmeas'))).toEqual(['Аня']);
  expect(await c.txt('#view')).toMatch(/60[,.]8/);
  expect(c.errs).toEqual([]);
});

// QA 18.12 (2): «Складу сам» keeps its draft after a rename (based / manWho followed the old name, ph() took it for another person)
test('«Складу сам» draft survives a rename', async ({ phone }) => {
  const c = await phone({ coach: true, first: 'Андрій', ls: anya() });
  await c.open(); await W(c, 2500);
  const days = () => c.evaluate(() => [...document.querySelectorAll('#sheetBody [data-a=gwd][aria-pressed=true]')].map(b => +b.dataset.x));
  await c.act('clgenm', 'Аня'); await W(c, 1200);
  const d0 = await days();
  expect(d0.length).toBeGreaterThan(0);
  const add = [0, 1, 2, 3, 4, 5, 6].find(x => !d0.includes(x));
  await c.act('gwd', String(add)); await W(c, 500);
  const d1 = await days();
  expect(d1.length).toBe(d0.length + 1);
  await c.act('close'); await W(c, 600);
  await c.act('clcardh', 'Аня'); await c.act('cledit', 'Аня'); await W(c, 300);
  await c.locator('#sheetBody #clrn').fill('Анна К'); await c.act('cleditsave', 'Аня'); await W(c, 1500);
  const g = await c.evaluate(() => JSON.parse(localStorage.getItem('tb_genp')));
  expect(Object.keys(g)).toContain('c:анна к');
  expect(g['c:анна к'].manWho == null || g['c:анна к'].manWho === 'c:анна к').toBe(true);
  expect(!g['c:анна к'].based || g['c:анна к'].based === 'Анна К').toBe(true);
  await c.act('clgenm', 'Анна К'); await W(c, 1200);
  expect(await days()).toEqual(d1);
  await shot(c, 'fix-man-draft');
  await c.goto(c.url()); await W(c, 2500);
  await c.act('clgenm', 'Анна К'); await W(c, 1200);
  expect(await days()).toEqual(d1);
  expect(c.errs).toEqual([]);
});

