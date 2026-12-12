// «N трен.» in English (owner 12.12): the «Send the week» button and the week row of a client card said «1 workouts».
// Shared helper TrN(n) / TrS(text, n): en «1 workout» / «2 workouts»; ru/uk keep the abbreviation «трен.» (correct for every number).
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const kyiv = () => new Date(Date.now() + 2 * 3600e3);
const day = d => new Date(kyiv().getTime() + d * 864e5).toISOString().slice(0, 10);
const sunday = () => kyiv().getUTCDay() === 0; // the week row counts today and later: on Sunday there is no second future day in the week
const EX = { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' };
const ONE = { uk: /Надіслати тиждень · 1 трен\./, ru: /Отправить неделю · 1 трен\./, en: /Send the week · 1 workout(?!s)/ };
const TWO = { uk: /Надіслати тиждень · 2 трен\./, ru: /Отправить неделю · 2 трен\./, en: /Send the week · 2 workouts/ };

for (const lang of ['uk', 'ru', 'en']) {
  test(`«Send the week · N» plural (${lang})`, async ({ phone }) => {
    test.setTimeout(180000);
    const c = await phone({ first: 'Coach', coach: true, lang, ls: clients('Max') });
    await c.open();
    await H.makePlan(c, { who: 'Max', name: 'W1', date: day(0), ex: [{ n: EX[lang], s: [[60, 10]] }] });
    let t = await c.txt('#sheetBody');
    expect(t).toMatch(ONE[lang]);
    expect(t).not.toMatch(/\b1 workouts\b/);
    if (process.env.SHOT) await c.screenshot({ path: process.env.SHOT + '/3-tyzhden-1-' + lang + '.png' });
    if (sunday()) { expect(c.errs).toEqual([]); return; }
    await H.makePlan(c, { who: 'Max', name: 'W2', date: day(1), ex: [{ n: EX[lang], s: [[60, 10]] }] });
    t = await c.txt('#sheetBody');
    expect(t).toMatch(TWO[lang]);
    // the button fits in one line (iPhone 13)
    const fit = await c.evaluate(() => { const b = document.querySelector('#sheetBody [data-a=wksend]'); return b && b.scrollWidth <= b.clientWidth + 1 && b.getClientRects()[0].height < 2 * parseFloat(getComputedStyle(b).lineHeight || 20) + 24; });
    expect(fit).toBe(true);
    if (process.env.SHOT) await c.screenshot({ path: process.env.SHOT + '/3-tyzhden-2-' + lang + '.png' });
    expect(c.errs).toEqual([]);
  });
}
