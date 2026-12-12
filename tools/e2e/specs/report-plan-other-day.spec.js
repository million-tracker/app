// Bug 09.12 (owner screenshots «TN2 — Тяги», «Жим в тренажере сидя»): the coach matched a shared-access report to a plan by DATE.
// A client who trained a coach plan on another day than planned got «Вне плана» on every exercise, and when the coach had another plan
// on the training day with one shared exercise, THAT plan was attached: «3 working» under the client's Р · П · 1, the wrong plan marked done.
// Now the snapshot carries the plan id (h[7]); an older client app (no id) is matched by the plan name, nearest date within 14 days.
const fs = require('fs');
const path = require('path');
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const reps = c => c.evaluate(() => Object.keys(localStorage).filter(k => /^cs:r_/.test(k)).map(k => JSON.parse(localStorage.getItem(k))));
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const LAT = { uk: 'Тяга верхнього блока', ru: 'Тяга верхнего блока', en: 'Lat pulldown' };
const ROW = { uk: 'Тяга горизонтального блока', ru: 'Тяга горизонтального блока', en: 'Seated cable row' };
const LEG = { uk: 'Жим ногами', ru: 'Жим ногами', en: 'Leg press' };
// older client app: the snapshot without the plan id
const OLD = (() => { const s = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8'); const k = ',h[7]=p.cpid?Y(String(p.cpid),24):p.from?1:0'; return s.includes(k) ? s.replace(k, '') : null; })();

for (const old of [false, true]) test('coach plan trained on another day keeps its plan and set types' + (old ? ' (older client app)' : ''), async ({ phone }) => {
  test.setTimeout(240000);
  if (old && !OLD) test.skip();
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Taras') });
  await c.open();
  // today: «Ноги» (shares «Тяга верхнього блока», 3 working); tomorrow: «TN2 — Тяги» with warm-up, ramp-up, working
  await H.makePlan(c, { name: 'Ноги', who: 'Taras', date: day(0), ex: [{ n: LAT, s: [[70, 8], [70, 8], [70, 8]] }, { n: LEG, s: [[100, 10], [100, 10]] }] });
  await H.makePlan(c, { name: 'TN2 — Тяги', who: 'Taras', date: day(1), ex: [{ n: LAT, s: [[30, 12, 'w'], [50, 8, 'p'], [70, 8]] }, { n: ROW, s: [[25, 12, 'w'], [40, 10, 'p'], [60, 8]] }] });
  // on a Sunday (Kyiv) tomorrow is in the next week: send every week that has a plan, the client opens every link
  const links = [];
  for (const w of await c.acts('#sheetBody [data-a=clwk2]')) {
    if (!(await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('clwk2', w.x); await c.waitForTimeout(300); }
    await c.act('wksend', w.x); await c.waitForTimeout(1200);
    links.push(await c.lastLink());
    await c.act('clcardh', 'Taras'); await c.waitForTimeout(300);
  }

  const m = await phone({ first: 'Taras', un: 'taras_t', ...(old ? { html: OLD } : {}) });
  for (const link of links) {
    await m.open(link);
    const a = (await m.acts('#sheetBody [data-a]')).find(x => /^(racw|racc|racwall|raccall)$/.test(x.a));
    if (a) { await m.act(a.a, a.x || undefined); await m.waitForTimeout(800); } // older client app: «Додати»; this version adds coach plans by itself
  }
  await c.act('clcardh', 'Taras'); await c.act('shask', 'Taras'); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(800);

  // the client does tomorrow's TN2 today
  await m.open();
  await m.act('pstart', (await m.store('plans')).find(x => x.name === 'TN2 — Тяги').id); await m.waitForTimeout(800); await m.act('help', 'x');
  for (const k of await H.cards(m)) { await H.openCard(m, k); for (let j = 0; j < 3; j++) { await m.act('log', k); await m.act('restskip'); } }
  await H.finish(m); await m.act('close'); await m.waitForTimeout(2500);
  await m.open(); await m.waitForTimeout(2500);

  await c.open(); await c.waitForTimeout(4000);
  const R = await reps(c), r = R.find(x => x.n === 'TN2 — Тяги');
  const P = await c.store('plans'), tn = P.find(p => p.name === 'TN2 — Тяги'), leg = P.find(p => p.name === 'Ноги');
  expect(r && r.pid, 'the report has the plan it was trained from').toBe(tn.id);
  expect(r.e.map(e => e[0])).toEqual([LAT.uk, ROW.uk]);
  expect(r.e.map(e => e[2]), 'plan with its set types').toEqual([[[30, 12, 1], [50, 8, 2], [70, 8]], [[25, 12, 1], [40, 10, 2], [60, 8]]]);
  expect(r.a, 'done sets in order with types').toEqual([[[30, 12, 1], [50, 8, 2], [70, 8, 0]], [[25, 12, 1], [40, 10, 2], [60, 8, 0]]]);
  expect(tn.done, 'TN2 is done').toBe(r.id);
  expect(leg.done, 'the plan of the training day stays open').toBeFalsy();
  await c.act('ropen', r.id); await c.waitForTimeout(800);
  const t = await c.txt('#sheetBody');
  expect(t).not.toMatch(/Поза планом/); expect(t).not.toMatch(BAD);
  if (process.env.SHOT) await c.screenshot({ path: process.env.SHOT + (old ? '-old' : '') + '.png' });
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

// Owner 10.12: the coach sent the plan for Tue/Thu/Sat, then the same plan again for Mon/Wed/Fri. The client has both copies; the copy he trains
// must be the one in the report (its own set types), not the coach's other copy that stands on the training day.
test('plan sent twice: the report keeps the copy the client trained', async ({ phone }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Taras') });
  await c.open();
  await H.makePlan(c, { name: 'TN2 — Тяги', who: 'Taras', date: day(1), ex: [{ n: LAT, s: [[30, 12, 'w'], [50, 8, 'p'], [70, 8]] }, { n: ROW, s: [[25, 12, 'w'], [40, 10, 'p'], [60, 8]] }] });
  await c.act('wksend', (await c.acts('#sheetBody [data-a=wksend]'))[0].x); await c.waitForTimeout(1200);
  const link = await c.lastLink();
  const m = await phone({ first: 'Taras', un: 'taras_t' });
  await m.open(link);
  const a = (await m.acts('#sheetBody [data-a]')).find(x => /^(racw|racc|racwall|raccall)$/.test(x.a));
  if (a) { await m.act(a.a, a.x || undefined); await m.waitForTimeout(800); } // older client app: «Додати»; this version adds coach plans by itself
  await c.act('clcardh', 'Taras'); await c.act('shask', 'Taras'); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(800);
  // second copy of the same plan on the training day, other set types
  await c.open();
  await H.makePlan(c, { name: 'TN2 — Тяги', who: 'Taras', date: day(0), ex: [{ n: LAT, s: [[70, 8], [70, 8], [70, 8]] }, { n: ROW, s: [[60, 8], [60, 8], [60, 8]] }] });
  // the client trains the copy he has today
  await m.open();
  await m.act('pstart', (await m.store('plans')).find(x => x.name === 'TN2 — Тяги').id); await m.waitForTimeout(800); await m.act('help', 'x');
  for (const k of await H.cards(m)) { await H.openCard(m, k); for (let j = 0; j < 3; j++) { await m.act('log', k); await m.act('restskip'); } }
  await H.finish(m); await m.act('close'); await m.waitForTimeout(2500);
  await m.open(); await m.waitForTimeout(2500);
  await c.open(); await c.waitForTimeout(4000);
  const r = (await reps(c)).find(x => x.n === 'TN2 — Тяги');
  if (process.env.SHOT && !r.pid) {}
  const P = await c.store('plans'), sent = P.find(p => p.date === day(1)), other = P.find(p => p.date === day(0));
  expect(r && r.pid, 'the report has the copy the client trained').toBe(sent.id);
  expect(r.e.map(e => e[2])).toEqual([[[30, 12, 1], [50, 8, 2], [70, 8]], [[25, 12, 1], [40, 10, 2], [60, 8]]]);
  if (process.env.SHOT) { await c.act('ropen', r.id); await c.waitForTimeout(800); await c.screenshot({ path: process.env.SHOT + '-twice.png' }); }
  expect(other.done, 'the other copy stays open').toBeFalsy();
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});
