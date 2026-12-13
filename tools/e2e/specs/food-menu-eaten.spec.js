const { test, expect } = require('../fixtures');
const H = require('../helpers');
// «Харчування» (owner 13.12, «Убрать отметку съедено/не съедено»): no marks — the menu of today and past days (with fx_ of that day) is what was eaten.
// Rule 1: a past day that already has marks of the old version (eat_/eatn_) keeps its old total; a past day without marks counts its menu;
// a future day is a plan (no stored total) until it comes.
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const KD = (o = 0) => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' })); d.setDate(d.getDate() + o); return d; };
const fbx = p => p.evaluate(() => { const e = document.querySelector('#view .fbx'); return e ? +e.innerText.replace(/(\d)[\s,\u00a0\u202f](\d{3})/g, '$1$2').match(/\d+/)[0] : null; });
const raw = (p, k) => p.evaluate(k => localStorage.getItem('cs:' + k) || '', k);
// the same menu every day: 440 + 165 + 300 = 905 kcal
const DAY = [{ n: 'Прийом 1', i: [['Сирники', 200, 220, 15, 10, 20]] }, { n: 'Прийом 2', i: [['Гречка', 150, 110, 4, 1, 21]] }, { n: 'Прийом 3', i: [['Курка', 200, 150, 30, 3, 0]] }];
for (const lang of ['uk', 'ru', 'en']) test(`menu of the day = eaten; old marks keep old totals; future waits (${lang})`, async ({ phone }) => {
  const t = ymd(KD()), y = ymd(KD(-1)), b = ymd(KD(-2)), f = ymd(KD(1));
  const ls = { tb_mpfx: '1', 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t: { k: 2200, p: 140, f: 70, c: 250 } }) };
  for (let d = 0; d < 7; d++) ls['cs:mpd_me_' + d] = JSON.stringify(DAY);
  // yesterday: marked by the old version (meal 0 eaten, meal 1 not eaten) with its stored total
  ls['cs:eat_' + y] = '[0]'; ls['cs:eatn_' + y] = '[1]';
  ls['cs:eatt_' + y] = JSON.stringify({ k: 440, p: 30, f: 20, c: 40, n: 1, m: 3 });
  // the day before: no marks, one meal replaced for that day only (fx_)
  ls['cs:fx_' + b] = JSON.stringify({ m: { 2: [['Риба', 200, 100, 20, 2, 0]] }, x: [] });
  const p = await phone({ lang, ls });
  await p.open();
  await p.act('tab', 'food'); await H.W(p, 800);
  // today: the whole menu, no marks on screen
  expect(await fbx(p)).toBe(905);
  expect(await p.locator('#view [data-a=mpeat], #view .tld[aria-pressed], #view .fae, #view .meal.eaten').count()).toBe(0);
  expect((await p.store('eatt_' + t)).k).toBe(905);
  // the day before: menu with that day's edit (440 + 165 + 200)
  const B = await p.store('eatt_' + b);
  expect(B.k).toBe(805); expect(B.v).toBe(2);
  // yesterday: old marks → old total unchanged
  expect(JSON.parse(await raw(p, 'eatt_' + y))).toEqual({ k: 440, p: 30, f: 20, c: 40, n: 1, m: 3 });
  await p.act('mcd', y); await H.W(p, 500);
  expect(await fbx(p)).toBe(440);
  // future: plan only, no stored total
  expect(await raw(p, 'eatt_' + f)).toBe('');
  // after a restart the same numbers
  await p.reload(); await p.waitForTimeout(1200);
  await p.act('tab', 'food'); await H.W(p, 800);
  expect(await fbx(p)).toBe(905);
  expect((await p.store('eatt_' + b)).k).toBe(805);
  expect(JSON.parse(await raw(p, 'eatt_' + y)).k).toBe(440);
  expect(p.errs).toEqual([]);
});
