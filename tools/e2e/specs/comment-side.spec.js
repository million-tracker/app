// Exercise comment in the plan editor (owner 09.12): replacing the exercise drops its comment;
// the comment text is never changed by the app: «N кг с боку» stays as written when the weight changes (owner 15.12), in the editor and in the workout.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const LEG = { uk: 'Жим ногами', ru: 'Жим ногами', en: 'Leg press' };
const SQ = { uk: 'Присідання зі штангою', ru: 'Присед со штангой', en: 'Barbell squat' };
const ta = i => `#sheetBody textarea[data-pc="ex"][data-pi="${i}"]`;
const setC = (p, i, v) => p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [ta(i), v]);
const getC = (p, i) => p.locator(ta(i)).inputValue();

for (const lang of ['uk', 'ru', 'en']) {
  test(`exercise comment: kept as written and swap (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await p.act('pnew'); await H.W(p, 500);
    await p.act('pemode', 'man');
    await p.locator('#pname').fill('E2E');
    await H.setDate(p, H.today());
    await H.addEx(p, LEG); await H.addEx(p, SQ);
    await H.setSets(p, 0, [[20, 12], [20, 12], [20, 12]]);
    await H.setSets(p, 1, [[60, 8], [60, 8]]);
    await setC(p, 0, '5 кг с боку 👍');
    await setC(p, 1, '10 kg per side');
    // a re-render keeps the comments as written
    await p.act('psdup', '0:2'); await p.act('psdel', '0:3');
    expect(await getC(p, 0)).toBe('5 кг с боку 👍');
    expect(await getC(p, 1)).toBe('10 kg per side');
    // typing a weight does not touch the comment
    await H.typeIn(p, '#sheetBody input.mi[data-pi="0"][data-pj="0"][data-pf="w"]', 25);
    expect(await getC(p, 0)).toBe('5 кг с боку 👍');
    await p.act('psave'); await H.W(p, 700);
    if (await p.evaluate(() => !document.getElementById('sheet').hidden)) await p.act('close');
    const id = await p.locator('#view [data-a=pstart]').first().getAttribute('data-x');

    // the workout shows the comment as written
    await H.startPlan(p);
    const notes = await p.evaluate(() => [...document.querySelectorAll('#view .coachnote')].map(e => e.textContent));
    expect(notes.join('|')).toContain('5 кг с боку 👍');
    expect(notes.join('|')).not.toContain('12,5');

    // replacing the exercise in the editor removes its comment
    await p.act('pedit', id); await H.W(p, 500);
    expect(await getC(p, 0)).toBe('5 кг с боку 👍');
    await p.act('prep', '0'); await H.W(p, 300);
    const x = await p.evaluate(() => document.querySelector('#sheetBody [data-a=ppk]').dataset.x);
    await p.act('ppk', x); await H.W(p, 400);
    expect(await getC(p, 0)).toBe('');
    expect(await getC(p, 1)).toBe('10 kg per side');
    expect(p.errs).toEqual([]);
  });
}
