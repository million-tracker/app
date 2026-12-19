const { test, expect } = require('../fixtures');
const H = require('../helpers');
// Telegram «Назад» after a closed sheet (QA #343, task 20, fixed 19.12): «Додати в меню» closes «Додати продукт»; a tap on «Скласти меню»
// within 2 s used to push the closed sheet into the «Назад» history, so «Назад» from the menu / «Мої продукти для меню» reopened «Додати продукт».
// Now a closed sheet is remembered only when the same tap opens the next one. uk/ru/en.
const day = [{ n: 'Прийом 1', i: [['Яйце куряче', 100, 155, 13, 11, 1.1]] }];
const st = p => p.evaluate(() => ({ open: !document.querySelector('#sheet').hidden, h: (document.querySelector('#sheetBody h3') || {}).innerText || '' }));
const back = async p => { await p.evaluate(() => Telegram.WebApp.BackButton._h.forEach(f => f())); await H.W(p, 300); };
const TT = { uk: ['Додати продукт', 'Скласти меню', 'Цілі на день'], ru: ['Добавить продукт', 'Составить меню', 'Цели на день'], en: ['Add food', 'Plan menu', 'Daily targets'] };
for (const lang of ['uk', 'ru', 'en']) test(`back after a closed product sheet ${lang}`, async ({ phone }) => {
  const ls = { 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t: { k: 3206, p: 194, f: 70, c: 450 } }) };
  for (let d = 0; d < 7; d++) ls['cs:mpd_me_' + d] = JSON.stringify(day);
  const p = await phone({ lang, ls });
  await p.open();
  await p.act('tab', 'food'); await H.W(p, 600);
  await p.act('fadd', '0'); await H.W(p, 200);
  expect((await st(p)).h).toContain(TT[lang][0]);
  await p.evaluate(() => { const set = (s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; set('#fn', 'E2E сир'); set('#fk', 100); set('#fg', 100); });
  await p.act('fsave', '0');
  expect((await st(p)).open).toBe(false);
  // right away (well within 2 s): «Скласти меню» → «З моїх продуктів» (sheet «Цілі на день» with «Мої продукти для меню»)
  await p.act('fmenu');
  const m = await st(p); expect(m.open).toBe(true); expect(m.h).not.toContain(TT[lang][0]);
  await p.act('cmm', 'my');
  expect(await p.locator('#sheetBody #myblk').count()).toBe(1);
  await back(p);                                         // one step back: the menu sheet
  expect(await st(p)).toEqual(m);
  await back(p);                                         // then closed — not «Додати продукт»
  expect((await st(p)).open).toBe(false);
  expect(await p.evaluate(() => Telegram.WebApp.BackButton.isVisible)).toBe(false);
  // closed by «Назад», then opened again: still one sheet only
  await p.act('fmenu'); await back(p);
  expect((await st(p)).open).toBe(false);
  expect(p.errs).toEqual([]);
});
