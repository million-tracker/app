// «Харчування», product sheet (owner 11.12): with the Million keyboard open the keyboard bar shows ONE main button — the sheet's
// own action («Додати в меню») instead of «Готово»; the big button of the sheet is hidden meanwhile. The total under the amount
// follows every key (bug 11.12: pieces were silently capped at 30, so 150 pcs showed «30 шт · 900 г»).
const { test, expect } = require('../fixtures');
const H = require('../helpers');

// today's meal: «+ Продукт» changes only today (fx_, owner 13.12 «меню дня = з’їдено»), so the main action reads «Додати», not «Додати в меню»
const ADD = { uk: 'Додати', ru: 'Добавить', en: 'Add' };
const PCS = { uk: 'шт', ru: 'шт', en: 'pcs' };
const SHOT = process.env.FOODKB_SHOTS;

for (const lang of ['uk', 'ru', 'en']) {
  test(`food sheet: keyboard main button adds to the menu, total follows typing (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await p.act('tab', 'food'); await H.W(p, 500);
    if (!(await p.locator('#view [data-a=fadd]').count())) { await p.act('mpcreate'); await H.W(p, 500); }
    const meal = await p.evaluate(() => { const b = [...document.querySelectorAll('#view [data-a=fadd]')].find(e => e.dataset.x !== '99'); return b ? b.dataset.x : '0'; });
    const before = await p.evaluate(() => document.querySelector('#view').innerText);
    await p.act('fadd', meal); await H.W(p, 500);
    await p.locator('#fn').fill('E2E хлібці');
    await p.evaluate(() => { const e = document.querySelector('#fn'); e.dispatchEvent(new Event('input', { bubbles: true })); });
    if (await p.evaluate(() => document.querySelector('#f100').hidden)) { await p.act('f100'); await H.W(p, 200); }
    // kcal per 100 g with the Million keyboard: the bar already offers the main action
    await H.tapField(p, '#fk'); await H.kb(p, '300');
    const main = p.locator('#mkp [data-k=main]');
    await expect(main).toHaveText(ADD[lang]);
    expect(await p.locator('#mkp [data-k=done]').count()).toBe(0);
    expect(await p.locator('#sheetBody .fgo').isVisible()).toBe(false);
    // pieces: weight of one piece, then the amount — the total follows every key
    await p.act('funit', 'pc'); await H.W(p, 200);
    await H.tapField(p, '#fw'); await H.kb(p, '30');
    await H.tapField(p, '#fg');
    await p.evaluate(() => { const e = document.querySelector('#fg'); e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })); });
    const prev = () => p.locator('#fprev .fpw').innerText();
    await H.kb(p, '1'); expect(await prev()).toContain('1 ' + PCS[lang]);
    await H.kb(p, '5'); expect(await prev()).toContain('15 ' + PCS[lang]);
    await H.kb(p, '0'); expect(await prev()).toMatch(new RegExp('150 ' + PCS[lang] + ' · 4\\D?500'));
    if (SHOT) await p.screenshot({ path: `${SHOT}/food-kb-${lang}.png` });
    await H.kb(p, '0'); // 1500 × 30 g = 45 kg → refused with a message, not cut silently
    await main.tap(); await H.W(p, 400);
    await expect(p.locator('#ferr')).not.toBeEmpty();
    expect(await p.locator('#sheetBody .fgo').isVisible()).toBe(true);
    await H.tapField(p, '#fg'); await p.locator('#mkp [data-k=bs]').tap(); await H.W(p, 100);
    await main.tap(); await H.W(p, 600);
    expect(await p.evaluate(() => document.getElementById('sheet').hidden)).toBe(true);
    expect(await p.evaluate(() => document.documentElement.classList.contains('kbmain'))).toBe(false);
    const after = await p.evaluate(() => document.querySelector('#view').innerText);
    expect(before.includes('E2E')).toBe(false);
    expect(after).toContain('E2E');
    // fields without a main action keep «Готово»
    expect(p.errs).toEqual([]);
  });
}
