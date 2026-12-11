const { test, expect } = require('../fixtures');
const H = require('../helpers');
// «Харчування» (owner 11.12): a generated meal whose products the user replaced by his own (eggs, bread, spaghetti, trout) no longer shows
// the dish recipe «Тёплую киноа смешать с йогуртом…» above them; the untouched dish of the same day keeps its recipe; «З’їдено» counts the own products
// once the meal is marked eaten. FOODPROD_SHOTS=<dir> TAG=<name> also saves screenshots.
const D = process.env.FOODPROD_SHOTS, TAG = process.env.TAG || 'after';
const L = { ru: 0, uk: 1 };
const REC = ['Тёплую киноа смешать с йогуртом, сверху малина и орехи.', 'Теплу кіноа змішати з йогуртом, зверху малина й горіхи.'];
const own = [[['Яйцо куриное', 'Яйце куряче'], 275, 155, 13, 11, 1.1, 5, 55], [['Хлеб белый', 'Хліб білий'], 150, 265, 9, 3.2, 49, 5, 30], [['Спагетти твёрдых сортов (сухие)', 'Спагеті з твердих сортів (сухі)'], 300, 350, 12, 1.5, 71], [['Форель', 'Форель'], 200, 119, 20.5, 3.5, 0]];
const dish = [[['Киноа (варёная)', 'Кіноа (варена)'], 150, 120, 4.4, 1.9, 21], [['Малина', 'Малина'], 80, 52, 1.2, 0.7, 12], [['Грецкий орех', 'Волоський горіх'], 15, 654, 15, 65, 14], [['Греческий йогурт 2%', 'Грецький йогурт 2%'], 150, 73, 10, 2, 3.6]];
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
  // mark meal 1 eaten → «З'їдено» counts the own products
  await p.locator('#view .tlm .tld').first().tap(); await H.W(p, 500);
  const eaten = await p.evaluate(() => (document.querySelector('#view .fbx, #view .eatbox') || document.querySelector('#view')).innerText.replace(/\s+/g, ' ').slice(0, 200));
  expect(eaten.replace(/\D+/g, ' ')).toMatch(/^ ?2 698 3 206 1 2 /);
  await p.evaluate(() => window.scrollTo(0, 0));
  if (D) await p.screenshot({ path: `${D}/${lang}-${TAG}-3-eaten.png` });
  expect(p.errs).toEqual([]);
});
