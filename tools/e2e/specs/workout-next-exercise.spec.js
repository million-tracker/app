// «Завершити вправу» (owner 12.12, video: the page ended on the BOTTOM of the next card): the next exercise opens and its header stands
// right under the workout bar. Single exercise → superset, superset → the next one not done yet (an exercise done earlier is skipped),
// the last one (page bottom) stays visible, after the last one the workout finishes as before. WebKit has no scroll anchoring: off here too.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const N = {
  squat: { uk: 'Присідання зі штангою', ru: 'Присед со штангой', en: 'Barbell squat' },
  bench: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' },
  row: { uk: 'Тяга штанги в нахилі', ru: 'Тяга штанги в наклоне', en: 'Barbell row' },
  pull: { uk: 'Тяга верхнього блока', ru: 'Тяга верхнего блока', en: 'Lat pulldown' },
  crunch: { uk: 'Скручування', ru: 'Скручивания', en: 'Crunches' },
};
const S4 = [[40, 10, 'w'], [60, 10, 'p'], [80, 10], [80, 8]];
const PLAN = [
  { n: N.squat, s: S4 },
  { n: N.bench, s: [[60, 10], [60, 10]] },
  { n: N.row, s: [[50, 10], [50, 10]], ss: true },
  { n: N.pull, s: S4 },
  { n: N.crunch, s: [[null, 20], [null, 20]] },
];
// where the open card is: its top vs the bottom of the workout bar (+10, Zl), and the scroll limits
const where = p => p.evaluate(() => {
  const c = document.querySelector('#view article.ex.open'), b = document.querySelector('.wbar');
  const top = c ? c.getBoundingClientRect().top : null, z = (b ? Math.max(0, b.getBoundingClientRect().bottom) : 0) + 10;
  return { x: c && c.dataset.ex, top, z, atEnd: scrollY >= document.documentElement.scrollHeight - innerHeight - 2, ih: innerHeight };
});
const tickAll = async p => {
  for (let i = 0; i < 8; i++) {
    const b = p.locator('#view .ex.open [data-a=sck][aria-pressed=false]').first();
    if (!(await b.count())) break;
    await p.act('sck', await b.getAttribute('data-x')); await p.act('restskip');
  }
};
const finishEx = async p => { const d = p.locator('#view .ex.open [data-a=exdone]').first(); await d.scrollIntoViewIfNeeded(); await H.W(p, 250); await d.tap(); await H.W(p, 1600); };
const onTop = (w, msg) => { expect(w.top, msg).not.toBeNull(); expect(Math.abs(w.top - w.z), msg + ` (top ${w.top}, bar ${w.z})`).toBeLessThanOrEqual(4); };

for (const lang of ['uk', 'ru', 'en']) {
  test(`finish exercise → the next one opens on screen (${lang})`, async ({ phone }) => {
    test.setTimeout(240000);
    const p = await phone({ lang });
    await p.open();
    await p.addStyleTag({ content: '*{overflow-anchor:none!important}' });
    await H.makePlan(p, { name: 'N', ex: PLAN });
    await H.startPlan(p);
    const ord = await p.evaluate(() => JSON.parse(localStorage.getItem('tb_actm')).order);

    // the 4th exercise is done out of order first; it ends near the bottom, the 5th is the last card
    await H.openCard(p, String(ord[3])); await tickAll(p); await finishEx(p);
    let w = await where(p);
    expect(w.x, 'after the 4th: the 5th opens').toBe(String(ord[4]));
    expect(w.top >= w.z - 4 && w.top < w.ih * 0.5, `last card visible near the top (top ${w.top}, bar ${w.z})`).toBe(true);

    // 1st exercise (long card) → the superset of the 2nd and 3rd opens with its header under the bar
    await H.openCard(p, String(ord[0])); await tickAll(p); await finishEx(p);
    w = await where(p);
    expect(w.x, 'after the 1st: the superset').toBe(String(ord[1]));
    onTop(w, 'superset header under the workout bar');

    // two superset rounds → finish → the 4th was done earlier, so the 5th opens
    for (let r = 0; r < 2; r++) { await p.act('sround', String(ord[1])); await p.act('restskip'); }
    await finishEx(p);
    w = await where(p);
    expect(w.x, 'after the superset: the 4th (done) is skipped').toBe(String(ord[4]));
    expect(w.top >= w.z - 4 && w.top < w.ih * 0.5, `last card visible (top ${w.top})`).toBe(true);

    // the last exercise → the workout finishes as before (summary)
    await tickAll(p); await finishEx(p);
    expect(await p.evaluate(() => document.querySelector('#view .ex.open'))).toBeNull();
    expect(await p.txt('body'), 'the workout is finished (summary)').toMatch({ uk: /Тренування завершено/i, ru: /Тренировка завершена/i, en: /Workout (complete|finished|done)/i }[lang]);
    expect(p.errs).toEqual([]);
  });
}
