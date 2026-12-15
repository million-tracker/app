// «Залипання кнопок» (owner 15.12), two bugs found by tapping every button with a real finger tap (iPhone 13):
// 1) Million keyboard open → a tap on a button under the field hid the keyboard on touch-down, the main button ([data-kbmain],
//    hidden while the keyboard shows it as its own key) came back right under the finger and took the tap:
//    «+ Додайте свій продукт» pressed «Додати» («Впишіть назву продукту.»), «Видалити продукт» pressed «Зберегти».
//    On iPhone the same shift loses the tap (the button «does not react» to the first tap).
// 2) A set row swiped sideways stayed shifted and dimmed when iOS / Telegram took the gesture (touchcancel): only touchend put it back.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const clicks = p => p.evaluate(() => window.__ck.splice(0));
const spy = p => p.evaluate(() => { window.__ck = []; document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-a]'); window.__ck.push(b ? b.dataset.a : '-'); }, true); });
// brings the button into the visible part of the sheet above the keyboard and taps it like a finger
async function tapAbove(p, sel) {
  const pt = await p.evaluate(sel => {
    const e = document.querySelector(sel), pn = document.querySelector('#sheet .panel'), kb = document.getElementById('mkp');
    const kt = kb && kb.offsetHeight ? kb.getBoundingClientRect().top : innerHeight, top = pn.getBoundingClientRect().top;
    let r = e.getBoundingClientRect(); pn.scrollBy(0, (r.top + r.bottom) / 2 - (top + kt) / 2); r = e.getBoundingClientRect();
    const y1 = Math.min(r.bottom - 4, kt - 6), y0 = Math.max(r.top + 4, top + 4);
    return { x: r.left + r.width / 2, y: (y0 + y1) / 2, kb: kt < innerHeight };
  }, sel);
  expect(pt.kb, 'the Million keyboard is open').toBe(true);
  await p.waitForTimeout(200);
  await p.touchscreen.tap(pt.x, pt.y); await p.waitForTimeout(600);
}

// one meal with one product on every day of the week (own menu)
const menu = () => { const ls = { 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t: { k: 2000, p: 120, f: 60, c: 230 } }) };
  for (let d = 0; d < 7; d++) ls['cs:mpd_me_' + d] = JSON.stringify([{ n: 'Сніданок', i: [['Вівсяні пластівці', 80, 366, 12, 6, 60]] }]); return ls; };

for (const lang of ['uk', 'ru', 'en']) {
  test(`keyboard open: the tapped button gets the tap (${lang})`, async ({ phone }) => {
    const p = await phone({ lang, ls: menu() });
    await p.open(); await spy(p);
    await p.act('tab', 'food'); await H.W(p, 600);
    // «+ Продукт» → product sheet, the name field has the keyboard
    await p.act('fadd', '0'); await H.W(p, 700);
    await H.tapField(p, '#fn'); await clicks(p);
    await tapAbove(p, '#sheetBody [data-a=f100]');
    expect(await clicks(p), '«+ Додайте свій продукт» and not «Додати»').toEqual(['f100']);
    expect(await p.evaluate(() => !document.getElementById('f100').hidden), 'own product form is open').toBe(true);
    expect(await p.txt('#ferr')).toBe('');
    // product of the meal → «Змінити продукт»: grams field, then «Видалити продукт» (was «Зберегти»)
    await p.act('close'); await H.W(p, 400);
    await p.act('fedit', '0:0'); await H.W(p, 700);
    await H.tapField(p, '#fg'); await clicks(p);
    await tapAbove(p, '#sheetBody [data-a=fdel]');
    expect(await clicks(p), '«Видалити продукт» and not «Зберегти»').toEqual(['fdel']);
    expect(p.errs).toEqual([]);
  });
}

test('set row: an interrupted swipe puts the row back', async ({ phone }) => {
  const p = await phone({ lang: 'uk' });
  await p.open();
  await H.makePlan(p, { name: 'E2E', ex: [{ n: { uk: 'Жим лежачи' }, s: [[60, 8], [60, 8]] }] });
  await H.startPlan(p);
  if (!(await p.locator('#view .ex.open .wrow').count())) await p.locator('#view [data-a=open]').first().click();
  const row = p.locator('#view .ex.open .wrow[data-sw]').first();
  await row.scrollIntoViewIfNeeded();
  const b = await row.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  const n0 = await p.locator('#view .ex.open .wrow[data-sw]').count();
  const cdp = await p.context().newCDPSession(p);
  const T = (type, px, py) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x: px, y: py, id: 1 }] });
  for (const dir of [-1, 1]) {
    await T('touchStart', x, y);
    for (let i = 1; i <= 6; i++) { await T('touchMove', x + dir * i * 20, y); await p.waitForTimeout(16); }
    await T('touchCancel'); await p.waitForTimeout(400);
    const st = await p.evaluate(() => [...document.querySelectorAll('#view [data-sw]')].map(e => e.style.transform + '|' + e.className).filter(s => /translate|wsdrag|wsdup/.test(s)));
    expect(st, 'no row left shifted (' + dir + ')').toEqual([]);
  }
  expect(await p.locator('#view .ex.open .wrow[data-sw]').count(), 'a cancelled swipe neither deletes nor copies').toBe(n0);
  // a finished swipe to the right still copies the set
  await T('touchStart', x, y);
  for (let i = 1; i <= 6; i++) { await T('touchMove', x + i * 20, y); await p.waitForTimeout(16); }
  await T('touchEnd'); await p.waitForTimeout(600);
  expect(await p.locator('#view .ex.open .wrow[data-sw]').count(), 'swipe right copies the set').toBe(n0 + 1);
  expect(p.errs).toEqual([]);
});
