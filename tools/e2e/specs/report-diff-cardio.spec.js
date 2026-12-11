// Coach report, report 08.12 evening Н3/Н4:
// Н3 — a weight typed by the client where the coach left 0 is not a change of the plan («Клієнт змінив ваш план» stays empty);
//      a real change (other reps) is still listed;
// Н4 — cardio is shown as cardio (❤️ name, «Кардіо виконано»), never as a strength set «— кг · 1 повторення».
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });

async function coachPlan(c, who) {
  await c.act('clcardh', who); await c.act('clplan', who); await c.waitForTimeout(500);
  await c.act('pemode', 'man');
  await c.locator('#pname').fill('E2E кардіо');
  await H.setDate(c, H.today());
  await H.addEx(c, 'Тяга верхнього блока');
  await H.addEx(c, 'Жим ногами');
  await H.setSets(c, 0, [[null, 10], [null, 10]]); // coach leaves 0 kg
  await H.setSets(c, 1, [[null, 12], [null, 12]]);
  await c.act('pcardio', '0'); await c.waitForTimeout(300);
  await c.act('psave'); await c.waitForTimeout(700);
  const wk = (await c.acts('#sheetBody [data-a=wksend]'))[0];
  await c.act('wksend', wk.x); await c.waitForTimeout(1000);
  return c.lastLink();
}

test('weights typed where the coach left 0 are not a change; cardio shows as cardio (Н3, Н4)', async ({ phone }) => {
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Ольга') });
  await c.open();
  const link = await coachPlan(c, 'Ольга');
  const m = await phone({ first: 'Ольга', un: 'olga_t' });
  await m.open(link);
  const a = (await m.acts('#sheetBody [data-a]')).find(x => /^(racw|racc|racwall|raccall)$/.test(x.a));
  if (a) { await m.act(a.a, a.x || undefined); await m.waitForTimeout(800); } // older client app: «Додати»; this version adds coach plans by itself
  await H.startPlan(m);
  const k = await H.cards(m);
  expect(k.length, 'two exercises + cardio').toBe(3);
  // exercise 1: own weight in both sets, plan reps
  await H.openCard(m, k[0]);
  await H.typeIn(m, `#view input.wsv[data-sv="${k[0]}:0:w"]`, 40);
  for (const j of [0, 1]) { await m.act('sck', k[0] + ':' + j); await m.act('restskip'); }
  // exercise 2: own weight and 8 reps instead of 12 in the last set = a real change
  await H.openCard(m, k[1]);
  await H.typeIn(m, `#view input.wsv[data-sv="${k[1]}:0:w"]`, 60);
  await m.act('sck', k[1] + ':0'); await m.act('restskip');
  await H.typeIn(m, `#view input.wsv[data-sv="${k[1]}:1:r"]`, 8);
  await m.act('sck', k[1] + ':1'); await m.act('restskip');
  await H.openCard(m, k[2]);
  await m.act('cdone', k[2]); await m.waitForTimeout(300);
  await H.finish(m);
  const rep = (await m.acts('#sheetBody [data-a=report]'))[0];
  await m.act('report', rep.x); await m.waitForTimeout(1000);
  const rl = await m.lastLink();
  await c.goto('https://million-tracker.github.io/app/?tgsp=' + rl); await c.waitForTimeout(2500);
  const r = await c.txt('#sheetBody');
  expect(r).not.toMatch(BAD);
  const box = await c.evaluate(() => { const e = [...document.querySelectorAll('#sheetBody *')].find(x => /Клієнт змінив ваш план/i.test(x.textContent) && x.children.length < 12 && /Під час тренування/.test(x.textContent)); return e ? e.innerText : ''; });
  expect(box, 'the real change (8 reps) is listed').toMatch(/Жим ногами/);
  expect(box, 'a weight typed where the coach left 0 is not a change').not.toMatch(/Тяга верхнього блока/);
  expect(box, 'cardio is not a change').not.toMatch(/Кардіо/);
  expect(r).toMatch(/Кардіо: [^\n]+\n[\s\S]{0,40}Кардіо виконано/);
  expect(r, 'no strength set for cardio').not.toMatch(/Кардіо[^\n]*\n[\s\S]{0,200}1 повторен/);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});
