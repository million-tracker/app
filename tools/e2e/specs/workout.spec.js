// Own workout from a plan: plan editor (Million keyboard) → «Почати» → sets ✓ → superset rounds → reload in the middle
// (the workout must survive a Telegram restart) → «Завершити» → summary with the right tonnage → the plan is done.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const num = s => s.replace(/[\s\u00a0\u202f,]/g, ''); // drops spaces and thousands separators (3 220 / 3,220)
const actSets = p => p.evaluate(() => { const a = JSON.parse(localStorage.getItem('tb_actm') || 'null'); return a ? a.sets.map(s => [s[0], s[1], s[2]]) : null; });

const EX = {
  squat: { uk: 'Присідання зі штангою', ru: 'Присед со штангой', en: 'Barbell squat' },
  bench: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' },
  row: { uk: 'Тяга штанги в нахилі', ru: 'Тяга штанги в наклоне', en: 'Barbell row' },
  crunch: { uk: 'Скручування', ru: 'Скручивания', en: 'Crunches' },
  pulldown: { uk: 'Тяга верхнього блока', ru: 'Тяга верхнего блока', en: 'Lat pulldown' },
};
const PLAN = [
  { n: EX.squat, s: [[40, 10, 'w'], [60, 8], [60, 8]] },
  { n: EX.bench, s: [[70, 8], [70, 8]] },
  { n: EX.row, s: [[60, 10], [60, 10]], ss: true },
  { n: EX.crunch, s: [[null, 20], [null, 20]] },
];
// working sets only, the last squat set done with 7 reps: 60×8 + 60×7 + 2×70×8 + 2×60×10
const TONNAGE = 480 + 420 + 1120 + 1200;

const WORDS = {
  uk: { done: /Тренування завершено/i, t: 'загальний тоннаж' },
  ru: { done: /Тренировка завершена/i, t: 'общий тоннаж' },
  en: { done: /Workout (complete|finished|done)/i, t: 'total' },
};

for (const lang of ['uk', 'ru', 'en']) {
  test(`own workout from a plan (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await H.makePlan(p, { name: 'E2E', ex: PLAN });
    expect(await p.locator('#view [data-a=pstart]').count(), 'plan for today on the home screen').toBeGreaterThan(0);
    await H.startPlan(p);

    // squats: warm-up + 2 working sets, weights come from the plan
    const sq = Object.fromEntries(await H.inputs(p));
    expect(sq['0:0:w']).toBe('40'); expect(sq['0:1:w']).toBe('60'); expect(sq['0:1:r']).toBe('8');
    // change the reps of the last set with the Million keyboard
    await H.typeIn(p, '#view input.wsv[data-sv="0:2:r"]', 7);
    for (const j of [0, 1, 2]) { await p.act('sck', '0:' + j); await p.act('restskip'); }
    expect(await actSets(p)).toEqual([[0, 40, 10], [0, 60, 8], [0, 60, 7]]);

    // superset: round fields come from the plan, one tap per round
    await p.act('exdone', '0'); await p.act('restskip');
    await H.openCard(p, '1');
    const ss = Object.fromEntries(await H.inputs(p));
    expect([ss['win:1'], ss['rin:1'], ss['win:2'], ss['rin:2']]).toEqual(['70', '8', '60', '10']);
    for (let r = 0; r < 2; r++) { await p.act('sround', '1'); await p.act('restskip'); }

    // bodyweight exercise: no weight in the plan
    await H.openCard(p, '3');
    for (const j of [0, 1]) { await p.act('sck', '3:' + j); await p.act('restskip'); }
    const all = await actSets(p);
    expect(all.filter(s => s[0] === 3)).toEqual([[3, 0, 20], [3, 0, 20]]);

    await H.finish(p);
    const fin = await p.txt('#sheetBody');
    expect(fin).toMatch(WORDS[lang].done);
    expect(fin).not.toMatch(BAD);
    expect(num(fin), 'tonnage').toContain(TONNAGE + (lang === 'en' ? 'kg' : 'кг'));
    await p.act('close');
    expect(await p.locator('#view [data-a=finish]').count(), 'no active workout after finishing').toBe(0);
    expect(await p.evaluate(() => localStorage.getItem('tb_actm')), 'local copy of the workout is cleared').toBeFalsy();
    expect(p.errs).toEqual([]);
  });
}

// iOS may unload Telegram mid-workout: the app starts cold and must continue the same workout.
test('active workout survives a restart', async ({ phone }) => {
  const p = await phone({});
  await p.open();
  await H.makePlan(p, { name: 'E2E рестарт', ex: [{ n: EX.bench, s: [[70, 8], [70, 8]] }, { n: EX.crunch, s: [[null, 20]] }] });
  await H.startPlan(p);
  await p.act('sck', '0:0'); await p.act('restskip');
  await p.reload(); await p.waitForTimeout(1200);
  expect(await p.locator('#view [data-a=finish]').count(), 'workout still open after a restart').toBeGreaterThan(0);
  expect(await actSets(p)).toEqual([[0, 70, 8]]);
  await p.act('sck', '0:1'); await p.act('restskip');
  expect(await actSets(p)).toEqual([[0, 70, 8], [0, 70, 8]]);
  expect(p.errs).toEqual([]);
});

// Known bug (report «тренер → 5 клієнтів» 08.12, item 2): after the app restarts mid-workout, the superset round fields
// show 20 × 10 instead of the planned 70 × 8 + 60 × 10. Expected to fail until fixed; then remove test.fail.
test('superset round fields come from the plan after a restart', async ({ phone }) => {
  test.fail(true, 'known bug 08.12 #2: superset round shows 20×10 instead of the plan');
  const p = await phone({});
  await p.open();
  await H.makePlan(p, { name: 'E2E суперсет', ex: PLAN });
  await H.startPlan(p);
  for (const j of [0, 1, 2]) { await p.act('sck', '0:' + j); await p.act('restskip'); }
  await p.reload(); await p.waitForTimeout(1200);
  await p.act('exdone', '0'); await p.act('restskip');
  await H.openCard(p, '1');
  const ss = Object.fromEntries(await H.inputs(p));
  expect([ss['win:1'], ss['rin:1'], ss['win:2'], ss['rin:2']]).toEqual(['70', '8', '60', '10']);
});

// Known bug (report 08.12, item 1): after the app restarts mid-workout, exercises without weight in the plan
// (crunches, push-ups, «власна вага») get 20 kg, and a ✓ records 20 × reps (false tonnage). Expected to fail until fixed.
test('bodyweight exercise keeps no weight after a restart', async ({ phone }) => {
  test.fail(true, 'known bug 08.12 #1: 20 kg appears in bodyweight sets after a restart');
  const p = await phone({});
  await p.open();
  await H.makePlan(p, { name: 'E2E власна вага', ex: [{ n: EX.bench, s: [[70, 8]] }, { n: EX.crunch, s: [[null, 20], [null, 20]] }] });
  await H.startPlan(p);
  await p.reload(); await p.waitForTimeout(1200); await p.act('help', 'x');
  await H.openCard(p, '1');
  const v = Object.fromEntries(await H.inputs(p));
  expect([v['1:0:w'], v['1:1:w']]).toEqual(['0', '0']);
  await p.act('sck', '1:0');
  expect((await actSets(p)).filter(s => s[0] === 1)).toEqual([[1, 0, 20]]);
});

test('workout history: the finished workout opens in «Історія»', async ({ phone }) => {
  const p = await phone({});
  await p.open();
  await H.makePlan(p, { name: 'E2E історія', ex: [{ n: EX.bench, s: [[50, 10], [50, 10]] }] });
  await H.startPlan(p);
  for (const j of [0, 1]) { await p.act('sck', '0:' + j); await p.act('restskip'); }
  await H.finish(p); await p.act('close');
  await p.act('tab', 'hist'); await p.act('help', 'x');
  const wk = await p.acts('#view [data-a=wk]');
  expect(wk.length, 'workout in history').toBeGreaterThan(0);
  await p.act('wk', wk[0].x); await p.waitForTimeout(400);
  const t = num(await p.txt('body')).replace(/≈[\d.]+lb/g, ''); // «50 ≈ 110,2 lb × 10» since app #287
  expect(t).toContain('50×10');
  expect(t).toContain('1000кг');
  expect(p.errs).toEqual([]);
});

// Known bug (report «тренер → 5 клієнтів» 08.12, item 4): the plan editor carries the weight of a working set to the
// next sets with the same weight, the workout does not (60, 0, 0). Expected to fail until fixed; then remove test.fail.
test('weight typed in set 1 carries to the next sets', async ({ phone }) => {
  test.fail(true, 'known bug 08.12 #4: weight does not carry to the next sets during a workout');
  const p = await phone({});
  await p.open();
  await H.makePlan(p, { name: 'E2E вага', ex: [{ n: EX.pulldown, s: [[null, 10], [null, 10], [null, 10]] }] });
  await H.startPlan(p);
  await H.typeIn(p, '#view input.wsv[data-sv="0:0:w"]', 60);
  const v = Object.fromEntries(await H.inputs(p));
  expect([v['0:0:w'], v['0:1:w'], v['0:2:w']]).toEqual(['60', '60', '60']);
});
