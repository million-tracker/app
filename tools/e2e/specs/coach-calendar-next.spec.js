// Bug 11.12 (owner screenshots, coach «Марія» uk → client «Аня» ru): report → «Скласти наступний план за звітом» → sent for the next week,
// the client accepted it, but the coach's calendar of the client showed no plan («у плані 0»). Both calendars must show the same plan on the same date.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('../fixtures');
const H = require('../helpers');
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const reps = c => c.evaluate(() => Object.keys(localStorage).filter(k => /^cs:r_/.test(k)).map(k => JSON.parse(localStorage.getItem(k))));
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const SH = { uk: 'Жим гантелей сидячи', ru: 'Жим гантелей сидя', en: 'Seated dumbbell press' };
const RW = { uk: 'Тяга горизонтального блока', ru: 'Тяга горизонтального блока', en: 'Seated cable row' };
// older client app: the access snapshot without the plan id (h[7])
const OLD = (() => { const s = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8'); const k = ',h[7]=p.cpid?Y(String(p.cpid),24):p.from?1:0'; return s.includes(k) ? s.replace(k, '') : null; })();
const calDots = c => c.evaluate(() => [...document.querySelectorAll('#sheetBody .mday')].filter(b => b.querySelector('.pl')).map(b => b.dataset.d));

// owner 11.12 (app #310): a sent week reaches the client by itself — through the server inbox (no share dialog: the client app takes it
// on the next open; an older client app opens the bot's startapp link) or by the link (share dialog); «Додати» only on older apps
async function deliver(c, m, api, send, old) {
  const n0 = (await c.opened()).length, b0 = (api.bot || []).length;
  await send(); await c.waitForTimeout(1200);
  if ((await c.opened()).length > n0) { await m.open(await c.lastLink()); await m.waitForTimeout(800); }
  else {
    const it = (api.bot || []).slice(b0).filter(x => x.k === 'plan' && x.to === m.uid).pop();
    expect(it, 'inbox delivery to the client').toBeTruthy();
    if (old) { await m.open(it.id); await m.waitForTimeout(800); } else { await m.open(); await m.waitForTimeout(4500); }
  }
  const acc = (await m.acts('#sheetBody [data-a]')).find(x => /^(racw|racc)$/.test(x.a)); if (acc) { await m.act(acc.a); await m.waitForTimeout(800); }
}

for (const old of [false, true]) test('next plan from a report stays in the coach calendar after the client accepts it' + (old ? ' (older client app)' : ''), async ({ phone, api }) => {
  test.setTimeout(300000);
  if (old && !OLD) test.skip();
  const c = await phone({ first: 'Марія', coach: true, ls: clients('Аня') });
  // the client's access snapshot can lag (offline phone): the finished workout reaches the coach only after the next plan was made
  let hold = false; const h0 = api.handle; api.handle = (p, b, u) => hold && p === '/api/share/put' ? [503, { error: 'busy' }] : h0(p, b, u);
  await c.open();
  const m = await phone({ first: 'Аня', un: 'anya_t', lang: 'ru', ...(old ? { html: OLD } : {}) });
  await m.open();
  // access for the coach
  await c.act('clcardh', 'Аня'); await c.act('shask', 'Аня'); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(800); await c.act('close');
  // week 1: «Плечи+Спина» today
  await H.makePlan(c, { who: 'Аня', name: 'Плечи+Спина', date: day(0), ex: [{ n: SH, s: [[16, 10], [16, 10]] }, { n: RW, s: [[40, 12], [40, 12]] }] });
  const w1 = (await c.acts('#sheetBody [data-a=wksend]'))[0].x;
  await deliver(c, m, api, () => c.act('wksend', w1), old);
  // client trains it and sends the report by link (snapshot held back)
  hold = true;
  await m.act('pstart', (await m.store('plans')).find(x => x.name === 'Плечи+Спина').id); await m.waitForTimeout(800); await m.act('help', 'x');
  for (const k of await H.cards(m)) { await H.openCard(m, k); for (let j = 0; j < 2; j++) { await m.act('log', k); await m.act('restskip'); } }
  await H.finish(m);
  const rep = (await m.acts('#sheetBody [data-a=report]'))[0];
  await m.act('report', rep.x); await m.waitForTimeout(1200);
  const rl = await m.lastLink();
  await m.act('close');
  await c.open(rl); await c.waitForTimeout(2500);
  // «Скласти наступний план за звітом» → save → «Надіслати тиждень»
  const nx = (await c.acts('#sheetBody [data-a=rnext]'))[0];
  await c.act('rnext', nx.x); await c.waitForTimeout(800);
  await c.act('pemode', 'man');
  const nd = await c.evaluate(() => document.querySelector('#pdate').value);
  expect(nd, 'next week').toBe(day(7));
  await c.act('psave'); await c.waitForTimeout(800);
  await c.act('clplans', 'Аня'); await c.waitForTimeout(400);
  const wks = (await c.acts('#sheetBody [data-a=wksend]'));
  expect(wks.length, '«Надіслати тиждень» for next week').toBeGreaterThan(0);
  await deliver(c, m, api, () => c.act('wksend', wks[wks.length - 1].x), old);
  const mp = (await m.store('plans')).filter(p => p.name === 'Плечи+Спина' && !p.done);
  expect(mp.map(p => p.date), 'client calendar').toEqual([day(7)]);
  // both apps sync (client snapshot, coach import) a few times
  hold = false;
  for (let i = 0; i < 2; i++) { await m.open(); await m.waitForTimeout(3000); await c.open(); await c.waitForTimeout(4000); }
  const cp = (await c.store('plans')).filter(p => p.who === 'Аня' && p.date === day(7));
  expect(cp.length, 'coach still has the plan').toBe(1);
  expect(cp[0].done, 'the next-week plan is not marked done by the old report').toBeFalsy();
  await c.act('clcardh', 'Аня'); await c.act('clsec', 'train'); await c.waitForTimeout(500);
  // coach calendar of the client: the month of day(7)
  if (day(7).slice(0, 7) !== day(0).slice(0, 7)) { await c.act('clcm', '1'); await c.waitForTimeout(300); }
  expect(await calDots(c), 'plan dot in the coach calendar').toContain(day(7));
  await c.evaluate(() => { const g = document.querySelector('#sheetBody .mgrid'); g && g.scrollIntoView({ block: 'center' }); }); await c.waitForTimeout(300); await c.screenshot({ path: '/tmp/ccbug/coach-calendar' + (old ? '-old' : '') + '.png' });
  const r = (await reps(c)).filter(x => x.n === 'Плечи+Спина');
  expect(r.every(x => !x.pid || (cp[0].id !== x.pid)), 'no report attached to the next-week plan').toBe(true);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

// The access snapshot names the client's pending coach plans (pp). A report guessed by name (older app / own workout / plan id gone)
// never takes them, and one already taken by mistake is given back on the next sync — the plan shows in the coach calendar again.
test('a plan the client still has is never marked done by a guessed report; old mistakes are repaired', async ({ phone, api }) => {
  const P0 = 'p' + (Date.now() - 6 * 864e5).toString(36); // made 6 days ago
  const P1 = 'p' + (Date.now() - 5 * 864e5).toString(36); // «next week» plan, made 5 days ago, still pending at the client
  const P2 = 'p' + Date.now().toString(36) + 'x'; // made today, after the client's workout of yesterday
  const it = [{ x: 0, s: [[16, 10], [16, 10]] }];
  const plans = [
    { id: P0, who: 'Аня', date: day(-2), name: 'Плечи+Спина', items: it, sent: 1 },
    { id: P1, who: 'Аня', date: day(1), name: 'Плечи+Спина', items: it, sent: 1, done: 'rOLD' },
    { id: P2, who: 'Аня', date: day(2), name: 'Ноги', items: it, sent: 1 },
  ];
  const nm = 'Жим тест сидячи';
  const W = (d, n, K) => { const h = [d, 50, n, 0, [[nm, [[16, 10], [16, 10]]]]]; if (K !== undefined) { h[5] = 0; h[6] = 0; h[7] = K; } return h; };
  const snap = { v: 1, wv: 1, n: 'Аня', un: 'anya_t', at: Date.now(), h: [W(day(-1), 'Плечи+Спина'), W(day(-1), 'Ноги', 1)], bw: [], m: [], f: {}, pm: [], pp: [P1] };
  api.kv.set('sht:TOKANYA1', { uid: 1, at: Math.floor(Date.now() / 1000), snap });
  const rOld = { id: 'rOLD', at: Date.now(), sn: 1, sk: 'sh:' + day(-1) + '|Плечи+Спина|50', d: day(-1), c: 'Аня', cw: 'Аня', n: 'Плечи+Спина', m: 50, bw: 0, pid: P1, e: [[nm, [[16, 10], [16, 10]], [[16, 10], [16, 10]], '']] };
  const c = await phone({ first: 'Марія', coach: true, ls: { 'cs:cl': JSON.stringify([{ n: 'Аня', at: Date.now() - 864e5 * 20, sh: 'TOKANYA1', shl: 1 }]), 'cs:plans': JSON.stringify(plans), 'cs:r_rOLD': JSON.stringify(rOld), 'cs:ridx': JSON.stringify(['rOLD']), 'cs:ex': JSON.stringify([nm]) } });
  await c.open();
  await c.act('clcardh', 'Аня'); await c.waitForTimeout(2500);
  const P = await c.store('plans');
  const p1 = P.find(p => p.id === P1), p2 = P.find(p => p.id === P2);
  expect(p1 && p1.done, 'pending at the client → not done at the coach (repaired)').toBeFalsy();
  expect(p2 && p2.done, 'a plan made after the workout is not taken by it').toBeFalsy();
  await c.act('clsec', 'train'); await c.waitForTimeout(400);
  const dots = await calDots(c);
  if (day(1).slice(0, 7) === day(0).slice(0, 7)) expect(dots).toContain(day(1));
  await c.evaluate(() => { const g = document.querySelector('#sheetBody .mgrid'); g && g.scrollIntoView({ block: 'center' }); }); await c.waitForTimeout(300); await c.screenshot({ path: '/tmp/ccbug/coach-calendar-repaired.png' });
  expect(c.errs).toEqual([]);
});
