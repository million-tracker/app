// «Million складе»: every level × goal × number of days × sex, plus place (gym / home dumbbells / bodyweight),
// health chips and program length. Each variant must build a program with exercises on every training day,
// without broken values (NaN, undefined) and without page errors.
const { test, expect, BAD } = require('../fixtures');

const LVL = ['0', '1', '2'];
const GOAL = ['mass', 'loss', 'dry', 'recomp'];
const DAYS = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };

async function setDays(p, want) {
  for (let d = 0; d < 7; d++) {
    const on = await p.evaluate(d => { const b = document.querySelector(`#sheetBody [data-a=gwd][data-x="${d}"]`); return !!b && b.getAttribute('aria-pressed') === 'true'; }, d);
    if (on !== want.includes(d)) await p.act('gwd', String(d));
  }
}

// Builds the program and returns what the user sees in week 1.
async function build(p, o) {
  await p.act('genopen'); await p.waitForTimeout(300);
  await p.act('gmode', 'auto');
  await p.act('gsex', o.sex); await p.act('glvl', o.lvl); await p.act('ggoal', o.goal);
  await p.act('ghome', String(o.home || 0));
  if (o.weeks) await p.act('gweeks', String(o.weeks));
  for (const h of ['back', 'knee', 'shoulder', 'heart', 'vein', 'diab']) { // chips toggle: set the exact state
    const on = await p.evaluate(h => { const b = document.querySelector(`#sheetBody [data-a=ghealth][data-x="${h}"]`); return !!b && b.getAttribute('aria-pressed') === 'true'; }, h);
    if (on !== (o.health || []).includes(h)) await p.act('ghealth', h);
  }
  await setDays(p, DAYS[o.days]);
  await p.act('gshow'); await p.waitForTimeout(500);
  return p.evaluate(() => {
    const sb = document.getElementById('sheetBody');
    const t = sb.innerText;
    const mk = sb.querySelector('[data-a=gmake]');
    const w1 = t.slice(t.search(/ТИЖДЕНЬ 1|Тиждень 1/), t.indexOf('Поради тренера') > 0 ? t.indexOf('Поради тренера') : undefined);
    // a day = header line «СР, 9 ГРУД» then its name, then numbered exercises / cardio
    const days = w1.split(/\n(?=(?:ПН|ВТ|СР|ЧТ|ПТ|СБ|НД), \d+ )/).slice(1).map(b => ({ name: b.split('\n')[1], ex: (b.match(/^\d+\. .+$/gm) || []).length, list: (b.match(/^\d+\. .+$/gm) || []).map(x => x.replace(/^\d+\. (⛓ )?/, '').replace(/ ✎$/, '').trim()), cardio: /Кардіо/.test(b), sets: b.match(/^\d+ × [^\n]+$/gm) || [] }));
    const names = (w1.match(/^\d+\. .+$/gm) || []).map(x => x.replace(/^\d+\. (⛓ )?/, '').trim());
    return { ok: !!sb.querySelector('.gok'), text: t, make: mk ? mk.innerText : '', days, names, swaps: sb.querySelectorAll('[data-a=gswap]').length };
  });
}

// «Коліна» by the knowledge base «Тренер Million» (owner 09.12, table JuB): squats stay in a pain-free depth,
// Bulgarian / sissy / hack squats and forward lunges are replaced (reverse lunges, goblet squat, wall sit)
const KNEE_BAD = /^Болгарські|^Сіссі|^Гакк|^Випади з гантелями/;

function check(r, o) {
  const tag = JSON.stringify(o);
  expect(r.ok, 'card «Програма готова» ' + tag).toBe(true);
  expect(r.text, 'broken value ' + tag).not.toMatch(BAD);
  const n = +(r.make.match(/(\d+)/) || [])[1];
  expect(n, '«Додати в календар · N трен.» ' + tag).toBeGreaterThan(0);
  const train = r.days.filter(d => d.ex > 0);
  // 1 training day a week alternates A/B week by week; loss can add cardio-only days
  expect(train.length, 'training days in week 1 ' + tag).toBeGreaterThanOrEqual(Math.min(o.days, 7));
  for (const d of r.days) {
    expect(d.ex > 0 || d.cardio, 'empty day «' + d.name + '» ' + tag).toBe(true);
    for (const s of d.sets) expect(s, 'sets ' + tag).not.toMatch(/^0 ×|× 0\b/);
  }
}

for (const lvl of LVL) for (const goal of GOAL) {
  test(`level ${lvl} · ${goal} · 1–7 days · m/f`, async ({ phone }) => {
    const p = await phone({});
    await p.open();
    for (const sex of ['m', 'f']) for (const days of [1, 2, 3, 4, 5, 6, 7]) {
      const o = { lvl, goal, sex, days };
      check(await build(p, o), o);
    }
    expect(p.errs).toEqual([]);
  });
}

test('place: gym, home dumbbells, bodyweight × levels × 3/5 days', async ({ phone }) => {
  const p = await phone({});
  await p.open();
  for (const home of [0, 1, 2]) for (const lvl of LVL) for (const days of [3, 5]) {
    const o = { lvl, goal: 'mass', sex: lvl === '1' ? 'f' : 'm', days, home };
    const r = await build(p, o);
    check(r, o);
    if (home === 2) expect(r.names.filter(n => /штанг/i.test(n)), 'bodyweight program has a barbell ' + JSON.stringify(o)).toEqual([]);
  }
  expect(p.errs).toEqual([]);
});

test('health chips one by one and all together', async ({ phone }) => {
  const p = await phone({});
  await p.open();
  const chips = ['back', 'knee', 'shoulder', 'heart', 'vein', 'diab'];
  for (const h of [...chips.map(c => [c]), chips]) for (const lvl of LVL) {
    const o = { lvl, goal: 'loss', sex: 'm', days: 3, health: h };
    const r = await build(p, o);
    check(r, o);
    if (h.includes('knee')) expect(r.names.filter(n => KNEE_BAD.test(n)), 'knee: no deep single-leg knee bends or forward lunges ' + JSON.stringify(o)).toEqual([]);
  }
  expect(p.errs).toEqual([]);
});

// Chips are toggles: every variant above sets the exact state, here pairs with «Коліна» on all levels
test('knee with every other chip: no deep single-leg knee bends or forward lunges', async ({ phone }) => {
  const p = await phone({});
  await p.open();
  for (const other of ['back', 'shoulder', 'heart', 'vein', 'diab']) for (const lvl of LVL) {
    const o = { lvl, goal: 'loss', sex: 'm', days: 3, health: ['knee', other] };
    const r = await build(p, o);
    check(r, o);
    expect(r.names.filter(n => KNEE_BAD.test(n)), JSON.stringify(o)).toEqual([]);
  }
  expect(p.errs).toEqual([]);
});

test('program length 1 / 4 / 6 / 8 weeks', async ({ phone }) => {
  const p = await phone({});
  await p.open();
  for (const weeks of [1, 4, 6, 8]) {
    const o = { lvl: '2', goal: 'mass', sex: 'm', days: 4, weeks };
    const r = await build(p, o);
    check(r, o);
    expect(+(r.make.match(/(\d+)/) || [])[1], 'workouts for ' + weeks + ' weeks').toBeGreaterThanOrEqual(4 * weeks);
  }
  expect(p.errs).toEqual([]);
});

for (const lang of ['ru', 'en']) {
  test(`generator in ${lang}: builds and adds to the calendar`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await p.act('genopen'); await p.act('gshow'); await p.waitForTimeout(500);
    const t = await p.txt('#sheetBody');
    expect(t).not.toMatch(BAD);
    expect(await p.locator('#sheetBody .gok').count()).toBe(1);
    const before = ((await p.store('plans')) || []).length;
    await p.act('gmake'); await p.waitForTimeout(800);
    const after = ((await p.store('plans')) || []).length;
    expect(after).toBeGreaterThan(before);
    expect(p.errs).toEqual([]);
  });
}

// Base «Тренер Million» 09.12 (JuB): the swap is checked again after the home conversion. Bug 09.12: «Коліна» at home with
// dumbbells turned every squat and lunge into a Romanian deadlift (Ju → lp → lc → fc.lc = drdl) and leg extensions vanished.
test('health base: knee at home, back and heart in the gym', async ({ phone }) => {
  const p = await phone({});
  await p.open();
  for (const lvl of LVL) {
    let o = { lvl, goal: 'mass', sex: 'm', days: 3, home: 1, health: ['knee'] };
    let r = await build(p, o);
    check(r, o);
    const tag = JSON.stringify(o);
    expect(r.names.some(n => /^Гоблет|^Випади назад|^Стільчик/.test(n)), 'knee home: goblet / reverse lunges / wall sit ' + tag).toBe(true);
    expect(r.names.filter(n => KNEE_BAD.test(n)), 'knee home: no Bulgarian / forward lunges ' + tag).toEqual([]);
    expect(r.days[0].list[0], 'knee home: the squat slot is not a Romanian deadlift ' + tag).not.toMatch(/^Румунська/);
    expect(r.text, 'knee home: hint «Як адаптувати» ' + tag).toMatch(/Гоблет-присідання з гантеллю: присід на опору/);

    o = { lvl, goal: 'mass', sex: 'm', days: 3, home: 0, health: ['back'] };
    r = await build(p, o);
    check(r, o);
    expect(r.names.filter(n => /^Станова тяга/.test(n)), 'back gym: no deadlift ' + JSON.stringify(o)).toEqual([]);
    expect(r.names.some(n => /^Румунська тяга на одній нозі/.test(n)), 'back gym: single-leg RDL ' + JSON.stringify(o)).toBe(true);

    o = { lvl, goal: 'mass', sex: 'm', days: 3, home: 1, health: ['back'] };
    r = await build(p, o);
    check(r, o);
    expect(r.names.filter(n => /^Станова тяга|^Румунська тяга з гантелями|^Румунська тяга$/.test(n)), 'back home: hinge = single-leg RDL ' + JSON.stringify(o)).toEqual([]);

    o = { lvl, goal: 'mass', sex: 'm', days: 3, home: 0, health: ['heart'] };
    r = await build(p, o);
    check(r, o);
    expect(r.names.filter(n => /^Жим ногами/.test(n)), 'heart gym: no leg press ' + JSON.stringify(o)).toEqual([]);
  }
  expect(p.errs).toEqual([]);
});
