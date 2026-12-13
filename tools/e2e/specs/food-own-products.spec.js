const { test, expect } = require('../fixtures');
const H = require('../helpers');
// «Харчування» (owner 11.12): a generated meal whose products the user replaced by his own (eggs, bread, spaghetti, trout) no longer shows
// the dish recipe «Тёплую киноа смешать с йогуртом…» above them; the untouched dish of the same day keeps its recipe; «З’їдено» counts the own products
// (owner 13.12: the whole menu of today is eaten by itself, no circle). FOODPROD_SHOTS=<dir> TAG=<name> also saves screenshots.
// Owner 12.12: a product the user writes into a meal himself («+ Продукт») counts at once (today / past); future days wait for their date.
// Owner 13.12: no «eaten» marks any more — the menu of today and past days (with the edits of that day) is what was eaten.
const D = process.env.FOODPROD_SHOTS, TAG = process.env.TAG || 'after';
const L = { ru: 0, uk: 1 };
const REC = ['Тёплую киноа смешать с йогуртом, сверху малина и орехи.', 'Теплу кіноа змішати з йогуртом, зверху малина й горіхи.'];
const own = [[['Яйцо куриное', 'Яйце куряче'], 275, 155, 13, 11, 1.1, 5, 55], [['Хлеб белый', 'Хліб білий'], 150, 265, 9, 3.2, 49, 5, 30], [['Спагетти твёрдых сортов (сухие)', 'Спагеті з твердих сортів (сухі)'], 300, 350, 12, 1.5, 71], [['Форель', 'Форель'], 200, 119, 20.5, 3.5, 0]];
const dish = [[['Киноа (варёная)', 'Кіноа (варена)'], 150, 120, 4.4, 1.9, 21], [['Малина', 'Малина'], 80, 52, 1.2, 0.7, 12], [['Грецкий орех', 'Волоський горіх'], 15, 654, 15, 65, 14], [['Греческий йогурт 2%', 'Грецький йогурт 2%'], 150, 73, 10, 2, 3.6]];
const fbx = p => p.evaluate(() => { const e = document.querySelector('#view .fbx'); return e ? e.innerText.replace(/(\d)[\s,\u00a0\u202f](\d{3})/g, '$1$2').match(/\d+/g).map(Number) : null; });
// sum of the meal headers (kcal of each meal of the shown day)
const menuK = p => p.evaluate(() => [...document.querySelectorAll('#view .tlm .mk2')].reduce((s, e) => s + +e.firstChild.textContent.replace(/\D+/g, ''), 0));
const cnt = p => p.evaluate(() => (document.querySelector('#view .fbn') || {}).textContent || '');
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
// the phone runs in Europe/Kyiv (fixtures.js); the test runner may be in UTC — take the Kyiv calendar day
const KD = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' }));
const wd = d => (d.getDay() + 6) % 7;
// adds a product through the product sheet («+ Продукт» of meal n)
async function addFood(p, n, name, k, g) {
  await p.act('fadd', String(n)); await H.W(p, 400);
  await p.evaluate(([name, k, g]) => { const set = (s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; set('#fn', name); set('#fk', k); set('#fg', g); set('#fp', 10); set('#ff', 5); set('#fc', 20); }, [name, k, g]);
  await p.act('fsave', String(n)); await H.W(p, 400);
}
const it = (a, l) => [a[0][L[l]], ...a.slice(1)];
const day = (l) => ([
  { n: l === 'ru' ? 'Приём 1' : 'Прийом 1', r: REC[L[l]], i: own.map(a => it(a, l)) },                       // owner: generated dish, products replaced by own
  { n: l === 'ru' ? 'Киноа с ягодами и йогуртом' : 'Кіноа з ягодами і йогуртом', r: REC[L[l]], i: dish.map(a => it(a, l)) }, // untouched dish
]);
for (const lang of ['uk', 'ru']) test(`own products ${lang}`, async ({ phone }) => {
  const ls = { 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t: { k: 3206, p: 194, f: 70, c: 450 } }) };
  for (let d = 0; d < 7; d++) ls['cs:mpd_me_' + d] = JSON.stringify(day(lang));
  const p = await phone({ lang, ls });
  await p.open();
  await p.act('tab', 'food'); await H.W(p, 800);
    const m = p.locator('#view .tlm').first(); await m.scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -330));
  if (D) await p.screenshot({ path: `${D}/${lang}-${TAG}-1-collapsed.png` });
  // open both meals
  for (const k of [0, 1]) { const h = p.locator('#view .tlm .meal-h').nth(k); await h.tap(); await H.W(p, 300); }
    const recipes = await p.evaluate(() => [...document.querySelectorAll('#view .tlm')].map(e => !!e.querySelector('.mhow:not(.stv)')));
    await m.scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -330));
  if (D) await p.screenshot({ path: `${D}/${lang}-${TAG}-2-expanded.png` });
  expect(recipes).toEqual([false, true]);
  // owner 13.12: the whole menu of today counts as eaten by itself, no circle — the own products of meal 1 and the dish of meal 2
  expect(await p.locator('#view .tld[aria-pressed], #view [data-a=mpeat], #view .fae').count()).toBe(0);
  const M = await menuK(p);
  expect(Math.abs((await fbx(p))[0] - M)).toBeLessThanOrEqual(2);
  expect((await fbx(p))[1]).toBe(3206);
  expect((await cnt(p)).replace(/\D+/g, ' ').trim()).toBe('2 2');
  await p.evaluate(() => window.scrollTo(0, 0));
  if (D) await p.screenshot({ path: `${D}/${lang}-${TAG}-3-eaten.png` });
  expect(p.errs).toEqual([]);
});

for (const lang of ['uk', 'ru', 'en']) test(`written-in products are eaten at once ${lang}`, async ({ phone }) => {
  const ls = { 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t: { k: 3206, p: 194, f: 70, c: 450 } }) };
  for (let d = 0; d < 7; d++) ls['cs:mpd_me_' + d] = JSON.stringify(day(lang === 'en' ? 'uk' : lang));
  const p = await phone({ lang, ls });
  await p.open();
  await p.act('tab', 'food'); await H.W(p, 800);
  const today = await p.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const M = await menuK(p), near = async v => expect(Math.abs((await fbx(p))[0] - v)).toBeLessThanOrEqual(2);
  await near(M);
  // into the untouched menu dish (meal 2): 150 g × 200 kcal = 300 kcal more; the whole menu of today is eaten (owner 13.12), no circle, no mark
  await p.act('mcol', '1'); await H.W(p, 200);
  await addFood(p, 1, 'E2E сир', 200, 150);
  await near(M + 300);
  expect((await cnt(p)).replace(/\D+/g, ' ').trim()).toBe('2 2');
  expect(await p.locator('#view .tld[aria-pressed], #view [data-a=mpeat], #view .fae').count()).toBe(0);
  expect(Math.abs((await p.store('eatt_' + today)).k - M - 300)).toBeLessThanOrEqual(2); // stored total = week strip, calendar, MetaC, tip of the day, coach snapshot
  // a new meal of written-in products only
  await p.act('mpaddmeal'); await H.W(p, 400);
  await addFood(p, 2, 'E2E банан', 100, 100);
  await near(M + 400);
  expect((await cnt(p)).replace(/\D+/g, ' ').trim()).toBe('3 3');
  if (D && lang === 'uk') {
    await p.evaluate(() => { const e = document.querySelectorAll('#view .tlm')[2]; e.scrollIntoView({ block: 'center' }); window.scrollBy(0, 250); }); await H.W(p, 200);
    await p.screenshot({ path: `${D}/uk-added-1-meal.png` });
    await p.evaluate(() => window.scrollTo(0, 0)); await H.W(p, 200); await p.screenshot({ path: `${D}/uk-added-2-card.png` });
  }
  // deleting the product removes it from «З’їдено»
  await p.act('fdel', '1:4'); await H.W(p, 400);
  await near(M + 100);
  expect(Math.abs((await p.store('eatt_' + today)).k - M - 100)).toBeLessThanOrEqual(2);
  // edits of today change only today (fx_, owner 13.12); the product carries the date it was written for; the weekly plan stays as it was
  await H.W(p, 500);
  const fx = await p.store('fx_' + today);
  expect(fx.m[2][0][0]).toBe('E2E банан'); expect(fx.m[2][0][8]).toBe(today);
  const st = await p.store('mpd_me_' + (await p.evaluate(() => (new Date().getDay() + 6) % 7)));
  expect(st[1].i.length).toBe(4);
  expect(st[1].i.every(x => x[8] == null)).toBe(true);
  if (D && lang === 'uk') { // light theme (ivory): the same meal after the restart
    await p.evaluate(() => localStorage.setItem('tb_brand', 'ivory')); await p.reload(); await p.waitForTimeout(1200);
    await p.act('tab', 'food'); await H.W(p, 800);
    await p.screenshot({ path: `${D}/uk-added-3-ivory-card.png` });
    await p.act('mcol', '2'); await H.W(p, 300);
    await p.evaluate(() => { const e = document.querySelectorAll('#view .tlm')[2]; e.scrollIntoView({ block: 'center' }); }); await H.W(p, 200);
    await p.screenshot({ path: `${D}/uk-added-4-ivory-meal3.png` });
  }
  // a future day of this week: written in, not eaten until that day
  const fut = await p.evaluate(() => { const d = new Date(); return (d.getDay() + 6) % 7 < 6 ? (() => { d.setDate(d.getDate() + 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })() : null; });
  if (fut) {
    await p.act('mcd', fut); await H.W(p, 500);
    await p.act('mcol', '0'); await H.W(p, 200);
    await addFood(p, 0, 'E2E завтра', 100, 100);
    const w2 = await p.evaluate(() => { const d = new Date(); return (d.getDay() + 6) % 7 + 1; });
    const s2 = await p.store('mpd_me_' + w2);
    expect(s2[0].i[s2[0].i.length - 1][8]).toBe(fut);
    expect(await p.store('eatt_' + fut)).toBeFalsy();
  }
  expect(p.errs).toEqual([]);
});

// Data saved by this version: a product written in for today counts on the next start (also when it was written for today in advance);
// a product written in for another date (the same weekday last week) stays a menu product.
for (const lang of ['uk', 'ru']) test(`written-in products after restart ${lang}`, async ({ phone }) => {
  const now = KD(), T = ymd(now), W = wd(now), past = ymd(new Date(now.getTime() - 7 * 864e5));
  const ls = { 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t: { k: 3206, p: 194, f: 70, c: 450 } }) };
  for (let d = 0; d < 7; d++) ls['cs:mpd_me_' + d] = JSON.stringify(day(lang));
  const D0 = day(lang);
  D0[1].i.push(['E2E today', 100, 300, 10, 5, 40, 0, 0, T], ['E2E last week', 100, 500, 10, 5, 40, 0, 0, past]);
  D0.push({ n: 'x', i: [['E2E only', 200, 100, 1, 1, 20, 0, 0, T]] });
  ls['cs:mpd_me_' + W] = JSON.stringify(D0);
  const p = await phone({ lang, ls });
  await p.open();
  await p.act('tab', 'food'); await H.W(p, 800);
  // today: the whole menu of the day with all written-in products (owner 13.12)
  const M = await menuK(p);
  expect(Math.abs((await fbx(p))[0] - M)).toBeLessThanOrEqual(2);
  expect((await cnt(p)).replace(/\D+/g, ' ').trim()).toBe('3 3');
  expect(Math.abs((await p.store('eatt_' + T)).k - M)).toBeLessThanOrEqual(2); // written on start for the week strip, MetaC and the coach
  expect(p.errs).toEqual([]);
});
