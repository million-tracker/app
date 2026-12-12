// Workout card with hints on (owner 12.12): the hint line under the set ✓ («Засчитать подход выполненным и сразу запустить таймер отдыха»)
// is gone in uk/ru/en; the other hints of the card stay.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const GONE = /Засчитать подход|Зарахувати підхід|Count the set as done/i;
for (const lang of ['uk', 'ru', 'en']) {
  test(`no hint line under the set tick (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await H.makePlan(p, { name: 'H', ex: [{ n: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' }, s: [[40, 10], [50, 8]] }] });
    await H.startPlan(p);
    await H.W(p, 300);
    const st = await p.evaluate(() => ({ on: localStorage.getItem('tb_hints') !== '0', n: document.querySelectorAll('#view .uhint').length, txt: [...document.querySelectorAll('#view .uhint')].map(e => e.innerText).join(' | '), view: document.querySelector('#view').innerText }));
    expect(st.on).toBe(true);
    expect(st.n, 'other hints of the workout are still shown').toBeGreaterThan(0);
    expect(st.txt).not.toMatch(GONE);
    expect(st.view).not.toMatch(GONE);
    // after a tick (re-render) too
    await p.act('sck', '0:0'); await H.W(p, 300);
    expect(await p.txt('#view')).not.toMatch(GONE);
    expect(p.errs).toEqual([]);
  });
}
