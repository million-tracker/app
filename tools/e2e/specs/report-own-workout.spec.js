// Bug 09.12 (owner screenshots): a client's OWN workout on the day of a coach plan came to the coach (shared access) with the coach's plan
// attached, because one exercise name matched: plan exercises showed the client's own set types (Р · 1 · П under «3 working sets»),
// everything else «Вне плана». Now the snapshot says which coach plan a workout was done from (h[7] = plan id, 0 = own workout).
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const own = async (p, name) => { await p.act('ppick'); await p.waitForTimeout(300); await p.locator('#ppown').fill(name); await p.act('ppown'); await p.waitForTimeout(400); };
const tick = async (m, order) => { for (const k of await H.cards(m)) { await H.openCard(m, k); for (const j of order) { await m.act('sck', k + ':' + j); await m.act('restskip'); } } };
const reps = c => c.evaluate(() => Object.keys(localStorage).filter(k => /^cs:r_/.test(k)).map(k => JSON.parse(localStorage.getItem(k))));

test('own workout on the day of a coach plan: no coach plan, no «Вне плана»', async ({ phone }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Максим') });
  await c.open();
  await c.act('clcardh', 'Максим'); await c.act('clplan', 'Максим'); await c.waitForTimeout(500); await c.act('pemode', 'man');
  await c.locator('#pname').fill('Спина'); await H.setDate(c, H.today());
  await own(c, 'Жим в тренажере сидя'); await H.addEx(c, { uk: 'Тяга верхнього блока', ru: 'Тяга верхнего блока', en: 'Lat pulldown' });
  await H.setSets(c, 0, [[13.5, 12], [13.5, 12], [13.5, 15]]); await H.setSets(c, 1, [[25, 12], [25, 12], [25, 12]]);
  await c.act('psave'); await c.waitForTimeout(700);
  await c.act('wksend', (await c.acts('#sheetBody [data-a=wksend]'))[0].x); await c.waitForTimeout(1200);
  const link = await c.lastLink();

  const m = await phone({ first: 'Максим', un: 'max_t' });
  await m.open(link);
  const a = (await m.acts('#sheetBody [data-a]')).find(x => /^(racw|racc|racwall|raccall)$/.test(x.a));
  if (a) { await m.act(a.a, a.x || undefined); await m.waitForTimeout(800); } // older client app: «Додати»; this version adds coach plans by itself
  // shared access: coach asks, client opens, coach saves
  await c.act('clcardh', 'Максим'); await c.act('shask', 'Максим'); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(800);

  // the client trains by an own plan first (warm-up, ramp-up, working; ticked out of order → Р · 1 · П), then by the coach plan
  await m.open();
  await m.act('pnew'); await m.waitForTimeout(500); await m.act('pemode', 'man');
  await m.locator('#pname').fill('Моя спина'); await H.setDate(m, new Date(Date.now() + 26 * 3600e3).toISOString().slice(0, 10));
  await own(m, 'Жим в тренажере сидя'); await own(m, 'Пек-дек на задню дельту');
  await H.setSets(m, 0, [[13.5, 12, 'w'], [13.5, 12, 'p'], [13.5, 12]]); await H.setSets(m, 1, [[20, 15, 'w'], [30, 12, 'p'], [40, 8]]);
  await m.act('psave'); await m.waitForTimeout(700); await m.act('close');
  const pl = await m.store('plans');
  await m.act('pstart', pl.find(x => x.name === 'Моя спина').id); await m.waitForTimeout(800); await m.act('help', 'x');
  await tick(m, [0, 2, 2]); await H.finish(m); await m.act('close'); await m.waitForTimeout(2500);
  await m.open();
  await m.act('pstart', (await m.store('plans')).find(x => x.name === 'Спина').id); await m.waitForTimeout(800); await m.act('help', 'x');
  await tick(m, [0, 1, 2]); await H.finish(m); await m.act('close'); await m.waitForTimeout(2500);
  await m.open(); await m.waitForTimeout(2500);

  // coach syncs the snapshot
  await c.open(); await c.waitForTimeout(4000);
  const R = await reps(c);
  const mine = R.find(r => r.n === 'Моя спина'), coach = R.find(r => r.n === 'Спина');
  expect(mine, 'own workout report').toBeTruthy();
  expect(mine.pid, 'own workout has no coach plan').toBeFalsy();
  expect(mine.e.map(e => e[0]), 'no plan-only rows').toEqual(['Жим в тренажере сидя', 'Пек-дек на задню дельту']);
  expect(mine.e.every(e => !e[2]), 'no plan on the own exercises').toBe(true);
  expect(coach && coach.pid, 'coach-plan workout keeps its plan').toBeTruthy();
  expect(coach.e.every(e => Array.isArray(e[2]) && e[2].length === 3 && e[1].length === 3)).toBe(true);
  const pl2 = await c.store('plans');
  expect(pl2.find(p => p.name === 'Спина').done, 'the plan is done by the coach-plan workout').toBe(coach.id);
  // the report screen of the own workout: no «Поза планом»
  await c.act('ropen', mine.id); await c.waitForTimeout(800);
  const t = await c.txt('#sheetBody');
  expect(t).toMatch(/Пек-дек на задню дельту/);
  expect(t).not.toMatch(/Поза планом/); expect(t).not.toMatch(BAD);
  if (process.env.SHOT) { await c.act('ropen', mine.id); await c.waitForTimeout(600); await c.screenshot({ path: process.env.SHOT + '-own.png' });
    await c.act('ropen', coach.id); await c.waitForTimeout(600); await c.screenshot({ path: process.env.SHOT + '-plan.png' }); }
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});
