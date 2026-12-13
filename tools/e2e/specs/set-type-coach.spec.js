// Bug 13.12 (owner): «Тип подхода в отчёте не соответствует плану, опять. Клиент не может изменить тип подхода который задан тренером».
// The coach planned 3 working sets (40×12, 40×12, 40×15); the client's report showed Р · 1 · П. #195 (30.11) locked the type buttons
// (`srt`, `apswu`, `wu`), but the «✏️ Змінити підхід» sheet (`setc`, from «💬 Коментар до підходу» and from a done set chip) still had the
// Р / П / робочий segment, and `setcSave` wrote it. Now in a coach plan (`o.act.from`) the sheet has no segment and saving never changes the type;
// `log` / `sround` take the type of the coach's slot. Own plans keep the segment.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const reps = c => c.evaluate(() => Object.keys(localStorage).filter(k => /^cs:r_/.test(k)).map(k => JSON.parse(localStorage.getItem(k))));
const SQ = { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' };
const act = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_actm') || 'null'));
const sets = async p => (await act(p)).sets.map(s => [s[1], s[2], s[3] || 0, s[5] || '']);
// opens «Змінити підхід» for set i and tries to make it a warm-up the way an old sheet would (segment data-k = 1)
async function editSet(p, i, comment) {
  await p.act('setc', String(i)); await p.waitForTimeout(300);
  const seg = await p.locator('#sheetBody #setK').count();
  const shot = process.env.SHOT ? await p.screenshot() : null;
  await p.evaluate(() => { if (!document.querySelector('#setK')) { const d = document.createElement('div'); d.id = 'setK'; d.hidden = true; document.querySelector('#sheetBody').appendChild(d); } document.querySelector('#setK').dataset.k = '1'; });
  if (comment) await p.locator('#setcIn').fill(comment);
  await p.act('setcSave', String(i)); await p.waitForTimeout(300);
  return { seg, shot };
}

test('coach plan: the client cannot change a set type in «Змінити підхід», the report keeps the plan types', async ({ phone }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Taras') });
  await c.open();
  await H.makePlan(c, { name: 'Груди', who: 'Taras', ex: [{ n: SQ, s: [[40, 12], [40, 12], [40, 15]] }] });
  await c.act('wksend', (await c.acts('#sheetBody [data-a=wksend]'))[0].x); await c.waitForTimeout(1200);
  const link = await c.lastLink();

  const m = await phone({ first: 'Taras', un: 'taras_t' });
  await m.open(link); await m.waitForTimeout(800);
  await H.startPlan(m);
  expect(!!(await act(m)).from, 'workout from the coach plan').toBe(true);

  // set 1 ✓, then «💬 Коментар до підходу» (the same sheet) — no type segment, saving keeps «робочий»
  await m.act('sck', '0:0'); await m.act('restskip');
  const cl = (await m.acts('#view [data-a=setc]')).map(x => x.x);
  expect(cl.length, 'comment button / set chip open the sheet').toBeGreaterThan(0);
  const e1 = await editSet(m, 0, 'легко');
  expect(e1.seg, 'no Р / П / робочий choice in a coach plan').toBe(0);
  const t1 = await m.txt('#view');
  expect(t1).not.toMatch(BAD);
  // set 2 by the big button (log), set 3 by ✓; set 3 edited too
  await m.act('log', '0'); await m.act('restskip');
  await m.act('sck', '0:2'); await m.act('restskip');
  await editSet(m, 2);
  // the type buttons of #195 still only show the toast
  await m.act('srt', '0:1'); await m.act('wu', '0');
  expect(await sets(m), 'types stay the coach\'s: 3 working').toEqual([[40, 12, 0, 'легко'], [40, 12, 0, ''], [40, 15, 0, '']]);
  if (e1.shot) require('fs').writeFileSync(process.env.SHOT + '-coach.png', e1.shot);

  await H.finish(m);
  const rep = (await m.acts('#sheetBody [data-a=report]'))[0];
  expect(rep, '«Надіслати звіт тренеру»').toBeTruthy();
  await m.act('report', rep.x); await m.waitForTimeout(1200);
  const rl = await m.lastLink();
  await c.goto('https://million-tracker.github.io/app/?tgsp=' + rl); await c.waitForTimeout(2500);
  const r = (await reps(c)).find(x => x.n === 'Груди');
  expect(r, 'report saved at the coach').toBeTruthy();
  expect(r.e[0][2], 'plan in the report').toEqual([[40, 12], [40, 12], [40, 15]]);
  // `a` (all done sets with types, #286) is sent only when an exercise has a warm-up / ramp-up set: none here
  expect(r.a, 'no Р / П in the report').toBeFalsy();
  expect(r.e[0][1].map(s => s.slice(0, 2)), 'done working sets').toEqual([[40, 12], [40, 12], [40, 15]]);
  const t = await c.txt('#sheetBody');
  expect(t).not.toMatch(BAD);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

test('own plan: «Змінити підхід» still changes the set type', async ({ phone }) => {
  const p = await phone({ first: 'Taras' });
  await p.open();
  await H.makePlan(p, { name: 'Своя', ex: [{ n: SQ, s: [[40, 12], [40, 12], [40, 15]] }] });
  await H.startPlan(p);
  expect(!!(await act(p)).from).toBe(false);
  await p.act('sck', '0:0'); await p.act('restskip');
  const e = await editSet(p, 0);
  expect(e.seg, 'own plan keeps the Р / П / робочий choice').toBe(1);
  expect((await sets(p))[0][2], 'own plan: saved as warm-up').toBe(1);
  if (e.shot) require('fs').writeFileSync(process.env.SHOT + '-own.png', e.shot);
  expect(p.errs).toEqual([]);
});

// A removed pending warm-up used to leave the draft «warm-up»: the next «✓» (log) saved the coach's working set as Р. Now log takes the slot type.
test('coach plan: after a pending warm-up is removed, the next set is the coach\'s working set', async ({ phone }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Taras') });
  await c.open();
  await H.makePlan(c, { name: 'Груди', who: 'Taras', ex: [{ n: SQ, s: [[30, 12, 'w'], [40, 10], [40, 10]] }] });
  await c.act('wksend', (await c.acts('#sheetBody [data-a=wksend]'))[0].x); await c.waitForTimeout(1200);
  const m = await phone({ first: 'Taras', un: 'taras_t' });
  await m.open(await c.lastLink()); await m.waitForTimeout(800);
  await H.startPlan(m);
  await m.act('sdel', '0:0'); await m.waitForTimeout(200);
  await m.act('log', '0'); await m.act('restskip');
  await m.act('log', '0'); await m.act('restskip');
  expect((await sets(m)).map(s => s[2]), 'two working sets, as planned after the warm-up was removed').toEqual([0, 0]);
  expect(m.errs).toEqual([]);
});
