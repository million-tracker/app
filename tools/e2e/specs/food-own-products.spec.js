const { test, expect } = require('../fixtures');
const H = require('../helpers');
// «Харчування» (owner 11.12): a generated meal whose products the user replaced by his own (eggs, bread, spaghetti, trout) no longer shows
// the dish recipe «Тёплую киноа смешать с йогуртом…» above them; the untouched dish of the same day keeps its recipe; «З’їдено» counts the own products
// once the meal is marked eaten. FOODPROD_SHOTS=<dir> TAG=<name> also saves screenshots.
// Owner 12.12: a product the user writes into a meal himself («+ Продукт») counts as eaten at once (today / past), without the circle;
// menu products still need the circle; a meal of only such products counts as an eaten meal; future days wait for their date;
// old data (products without the date mark) gives the same sums.
const D = process.env.FOODPROD_SHOTS, TAG = process.env.TAG || 'after';
const L = { ru: 0, uk: 1 };
const REC = ['Тёплую киноа смешать с йогуртом, сверху малина и орехи.', 'Теплу кіноа змішати з йогуртом, зверху малина й горіхи.'];
const own = [[['Яйцо куриное', 'Яйце куряче'], 275, 155, 13, 11, 1.1, 5, 55], [['Хлеб белый', 'Хліб білий'], 150, 265, 9, 3.2, 49, 5, 30], [['Спагетти твёрдых сортов (сухие)', 'Спагеті з твердих сортів (сухі)'], 300, 350, 12, 1.5, 71], [['Форель', 'Форель'], 200, 119, 20.5, 3.5, 0]];
const dish = [[['Киноа (варёная)', 'Кіноа (варена)'], 150, 120, 4.4, 1.9, 21], [['Малина', 'Малина'], 80, 52, 1.2, 0.7, 12], [['Грецкий орех', 'Волоський горіх'], 15, 654, 15, 65, 14], [['Греческий йогурт 2%', 'Грецький йогурт 2%'], 150, 73, 10, 2, 3.6]];
const fbx = p => p.evaluate(() => { const e = document.querySelector('#view .fbx'); return e ? e.innerText.replace(/(\d)\s(\d{3})/g, '$1$2').match(/\d+/g).map(Number) : null; });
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
  // old data: products without the date mark are not eaten until the circle
  expect((await fbx(p)).slice(0, 2)).toEqual([0, 3206]);
  // mark meal 1 eaten → «З'їдено» counts the own products
  await p.locator('#view .tlm .tld').first().tap(); await H.W(p, 500);
  const eaten = await p.evaluate(() => (document.querySelector('#view .fbx, #view .eatbox') || document.querySelector('#view')).innerText.replace(/\s+/g, ' ').slice(0, 200));
  expect(eaten.replace(/\D+/g, ' ')).toMatch(/^ ?2 698 3 206 1 2 /);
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
  expect((await fbx(p))[0]).toBe(0);
  // into the untouched menu dish (meal 2): 150 g × 200 kcal = 300 kcal eaten without the circle; the meal itself stays not eaten
  await p.act('mcol', '1'); await H.W(p, 200);
  await addFood(p, 1, 'E2E сир', 200, 150);
  expect((await fbx(p))[0]).toBe(300);
  expect((await cnt(p)).replace(/\D+/g, ' ').trim()).toBe('0 2');
  expect(await p.locator('#view .tlm').nth(1).locator('.tld').getAttribute('aria-pressed')).toBe('false');
  expect(await p.locator('#view .tlm').nth(1).locator('.fae').count()).toBe(1);
  expect((await p.store('eatt_' + today)).k).toBe(300); // stored total = week strip, calendar, MetaC, tip of the day, coach snapshot
  // a new meal of written-in products only = an eaten meal
  await p.act('mpaddmeal'); await H.W(p, 400);
  await addFood(p, 2, 'E2E банан', 100, 100);
  expect((await fbx(p))[0]).toBe(400);
  expect((await cnt(p)).replace(/\D+/g, ' ').trim()).toBe('1 3');
  const c3 = p.locator('#view .tlm').nth(2).locator('.tld');
  expect(await c3.getAttribute('aria-pressed')).toBe('true');
  if (D && lang === 'uk') {
    await p.evaluate(() => { const e = document.querySelector('#view .fae'); e.scrollIntoView({ block: 'center' }); window.scrollBy(0, 250); }); await H.W(p, 200);
    await p.screenshot({ path: `${D}/uk-added-1-meal.png` });
    await p.evaluate(() => window.scrollTo(0, 0)); await H.W(p, 200); await p.screenshot({ path: `${D}/uk-added-2-card.png` });
  }
  // unticking the circle keeps the products eaten; ticking again works
  await c3.tap(); await H.W(p, 400);
  expect((await cnt(p)).replace(/\D+/g, ' ').trim()).toBe('0 3');
  expect((await fbx(p))[0]).toBe(400);
  await p.locator('#view .tlm').nth(2).locator('.tld').tap(); await H.W(p, 400);
  expect((await cnt(p)).replace(/\D+/g, ' ').trim()).toBe('1 3');
  // menu products still need the circle: tick meal 2 → its dish counts too
  await p.locator('#view .tlm').nth(1).locator('.tld').tap(); await H.W(p, 400);
  const m2 = +(await p.locator('#view .tlm').nth(1).locator('.mk2').evaluate(e => e.firstChild.textContent)).replace(/\D+/g, '');
  expect((await fbx(p))[0]).toBe(100 + m2);
  await p.locator('#view .tlm').nth(1).locator('.tld').tap(); await H.W(p, 400);
  expect((await fbx(p))[0]).toBe(400);
  // deleting the product removes it from «З’їдено»
  await p.act('fdel', '1:4'); await H.W(p, 400);
  expect((await fbx(p))[0]).toBe(100);
  expect((await p.store('eatt_' + today)).k).toBe(100);
  // the product carries the date it was written for
  const st = await p.store('mpd_me_' + (await p.evaluate(() => (new Date().getDay() + 6) % 7)));
  expect(st[2].i[0][8]).toBe(today);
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
    expect(await p.locator('#view .tlm .fae').count()).toBe(0);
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
  expect((await fbx(p))[0]).toBe(500);
  expect((await cnt(p)).replace(/\D+/g, ' ').trim()).toBe('1 3');
  expect((await p.store('eatt_' + T)).k).toBe(500); // written on start (the day came) for the week strip, MetaC and the coach
  expect(p.errs).toEqual([]);
});
