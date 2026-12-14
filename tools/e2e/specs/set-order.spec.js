// Bug 14.12 (owner): «При нажатии на галочку „Отметить третий подход“ порядок записанных подходов поменялся снизу вверх».
// Coach plan Р 40×12 · П 80×10 · 1 100×10: ✓ on the 3rd row moved the done set to the top (1 · Р · П), because the card drew
// done sets first and pending after. Now every row keeps its place on the screen (`o.act.so`, `SoL`); logged sets, plan slots
// and the indexes of the buttons stay as before. Undo ✓, delete + «Повернути», swipe-copy and the big «записати» keep the places too.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const SQ = { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' };
const act = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_actm') || 'null'));
// rows of the open card as on the screen: [label, weight, reps, done]
const rows = p => p.evaluate(() => [...document.querySelectorAll('#view .ex.open .wrows .wrow')].map(r => [r.querySelector('.wsn').textContent.trim(), +r.querySelector('[data-sv$=":w"]').value.replace(',', '.'), +r.querySelector('[data-sv$=":r"]').value, r.classList.contains('done')]));

async function coachPlan(phone, sets) {
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Taras') });
  await c.open();
  await H.makePlan(c, { name: 'Груди', who: 'Taras', ex: [{ n: SQ, s: sets }] });
  await c.act('wksend', (await c.acts('#sheetBody [data-a=wksend]'))[0].x); await c.waitForTimeout(1200);
  const m = await phone({ first: 'Taras', un: 'taras_t' });
  await m.open(await c.lastLink()); await m.waitForTimeout(800);
  await H.startPlan(m);
  return { c, m };
}
const L = { uk: ['Р', 'П'], ru: ['Р', 'П'], en: ['W', 'R'] };

test('coach plan: ✓ on the 3rd row keeps every row in place', async ({ phone }) => {
  test.setTimeout(240000);
  const { c, m } = await coachPlan(phone, [[40, 12, 'w'], [80, 10, 'p'], [100, 10]]);
  const [R, P] = (await rows(m)).map(r => r[0]);
  expect(await rows(m)).toEqual([[R, 40, 12, false], [P, 80, 10, false], ['1', 100, 10, false]]);
  await m.act('sck', '0:2'); await m.act('restskip');
  if (process.env.SHOT) await m.screenshot({ path: process.env.SHOT + '-1.png' });
  expect(await rows(m), 'the working set stays 3rd').toEqual([[R, 40, 12, false], [P, 80, 10, false], ['1', 100, 10, true]]);
  expect((await act(m)).sets.map(s => [s[1], s[2], s[3] || 0])).toEqual([[100, 10, 0]]);
  // the big button logs the top free row (warm-up)
  await m.act('log', '0'); await m.act('restskip');
  expect(await rows(m)).toEqual([[R, 40, 12, true], [P, 80, 10, false], ['1', 100, 10, true]]);
  // undo ✓ of the working set (logical index 0 = first logged): it stays 3rd and pending
  await m.act('sck', '0:0'); await m.act('restskip');
  expect(await rows(m), 'undo keeps the place').toEqual([[R, 40, 12, true], [P, 80, 10, false], ['1', 100, 10, false]]);
  // ✓ ramp-up (logical 1 = first pending)
  await m.act('sck', '0:1'); await m.act('restskip');
  expect(await rows(m)).toEqual([[R, 40, 12, true], [P, 80, 10, true], ['1', 100, 10, false]]);
  // after a reload the order holds
  await m.reload(); await m.waitForTimeout(1500);
  if (!(await m.locator('#view .ex.open .wrows').count())) await m.act('open', String((await act(m)).order[0]));
  expect(await rows(m), 'after a reload').toEqual([[R, 40, 12, true], [P, 80, 10, true], ['1', 100, 10, false]]);
  expect(await m.txt('#view')).not.toMatch(BAD);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

test('delete, «Повернути», swipe-copy and + Підхід keep the places', async ({ phone }) => {
  test.setTimeout(240000);
  const { m } = await coachPlan(phone, [[40, 12, 'w'], [80, 10, 'p'], [100, 10], [100, 8]]);
  const [R, P] = (await rows(m)).map(r => r[0]);
  await m.act('sck', '0:2'); await m.act('restskip');            // 1st working set (row 3) done
  expect(await rows(m)).toEqual([[R, 40, 12, false], [P, 80, 10, false], ['1', 100, 10, true], ['2', 100, 8, false]]);
  // delete the pending ramp-up (row 2; logical 2) and bring it back
  await m.act('sdel', '0:2'); await m.waitForTimeout(200);
  expect(await rows(m)).toEqual([[R, 40, 12, false], ['1', 100, 10, true], ['2', 100, 8, false]]);
  await m.act('sundo'); await m.waitForTimeout(200);
  expect(await rows(m), 'ramp-up back in its place').toEqual([[R, 40, 12, false], [P, 80, 10, false], ['1', 100, 10, true], ['2', 100, 8, false]]);
  // delete the done set and bring it back
  await m.act('sdel', '0:0'); await m.waitForTimeout(200);
  expect(await rows(m)).toEqual([[R, 40, 12, false], [P, 80, 10, false], ['1', 100, 8, false]]);
  await m.act('sundo'); await m.waitForTimeout(200);
  expect(await rows(m)).toEqual([[R, 40, 12, false], [P, 80, 10, false], ['1', 100, 10, true], ['2', 100, 8, false]]);
  // swipe-copy the done set: the copy comes right under it
  await m.act('sdup', '0:0'); await m.waitForTimeout(200);
  expect(await rows(m)).toEqual([[R, 40, 12, false], [P, 80, 10, false], ['1', 100, 10, true], ['2', 100, 10, false], ['3', 100, 8, false]]);
  await m.act('sck', '0:2'); await m.act('restskip');            // ✓ the copy? no: logical 2 = 2nd pending = ramp-up
  expect(await rows(m)).toEqual([[R, 40, 12, false], [P, 80, 10, true], ['1', 100, 10, true], ['2', 100, 10, false], ['3', 100, 8, false]]);
  expect(m.errs).toEqual([]);
});

test('own plan in uk/ru/en: ✓ out of order keeps the rows; the history has every set', async ({ phone }) => {
  test.setTimeout(240000);
  for (const lang of ['uk', 'ru', 'en']) {
    const p = await phone({ first: 'Taras', lang });
    await p.open();
    await H.makePlan(p, { name: 'Своя', ex: [{ n: SQ, s: [[40, 12, 'w'], [60, 10], [60, 10]] }] });
    await H.startPlan(p);
    const [R] = (await rows(p)).map(r => r[0]);
    await p.act('sck', '0:2'); await p.act('restskip');
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-own-' + lang + '.png' });
    expect(await rows(p), lang).toEqual([[R, 40, 12, false], ['1', 60, 10, false], ['2', 60, 10, true]]);
    await p.act('sck', '0:1'); await p.act('restskip');
    await p.act('sck', '0:2'); await p.act('restskip');
    expect((await rows(p)).map(r => r[3])).toEqual([true, true, true]);
    expect((await act(p)).sets.length).toBe(3);
    expect(await p.txt('#view')).not.toMatch(BAD);
    expect(p.errs).toEqual([]);
  }
});
