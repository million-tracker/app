// The screen does not jump after the main buttons (owner 12.12: «если мы вводим изменение, оно влечёт последствия, например подёргивание экрана»;
// set-tap jitter fixed in app #320: `Hd` right from `A()`, `data-h`, `o._keep`). For every press, frames are recorded with requestAnimationFrame
// from before the real tap until ~0.8 s after it: the pressed card / element must stay at the same height (±2 px) in EVERY frame, and scrollY must
// not bounce (at most one step, for the rest timer that grows the sticky workout bar; none on the food screen).
// Tab switch: every frame shows either the old tab as it was or the new tab already at the top — no intermediate frame (top first, then
// «arriving», or a second render that moves the content). iPhone 13, hints on, WebKit-like (no scroll anchoring) — Chromium anchoring would
// hide jumps that iOS shows. DBG=1 prints the frames.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const N = {
  squat: { uk: 'Присідання зі штангою', ru: 'Присед со штангой', en: 'Barbell squat' },
  bench: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' },
  row: { uk: 'Тяга штанги в нахилі', ru: 'Тяга штанги в наклоне', en: 'Barbell row' },
};
const TOL = 2;

// frames: [top of the n-th element matching sel (null = gone), scrollY, sheet open, first child of #view: [class, top]]
const watch = (p, sel, n = 0, ms = 800) => p.evaluate(([sel, n, ms]) => new Promise(res => {
  const out = [], t0 = performance.now(), r = v => Math.round(v * 10) / 10;
  const f = () => {
    const e = document.querySelectorAll(sel)[n], sh = document.getElementById('sheet'), v = document.querySelector('#view');
    const c = v && [...v.children].find(x => x.getClientRects().length);
    // layout position: the planned fade-in of a new tab (#view.vin, translateY 12px → 0) is not a jump, so the transform of #view is taken out
    const ty = v ? new DOMMatrix(getComputedStyle(v).transform === 'none' ? undefined : getComputedStyle(v).transform).m42 : 0;
    const top = x => r(x.getBoundingClientRect().top - (v && v.contains(x) ? ty : 0));
    out.push([e ? top(e) : null, Math.round(scrollY), !!(sh && !sh.hidden), c ? c.className + '|' + c.tagName : '', c ? top(c) : null]);
    performance.now() - t0 < ms ? requestAnimationFrame(f) : res(out);
  };
  requestAnimationFrame(f);
}), [sel, n, ms]);
// starts recording, waits two frames (the «before» frames), then runs the press
const press = async (p, sel, n, act, ms) => {
  const rec = watch(p, sel, n, ms);
  await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  await act();
  return rec;
};
const dbg = (msg, fr) => { if (process.env.DBG) console.log(msg, JSON.stringify(fr.filter((f, i) => !i || f.join() !== fr[i - 1].join()))); };
const steps = a => a.filter((v, i) => i && v !== a[i - 1]).length;
// the pressed element stays still; scrollY changes at most `sy` times (0 = never)
const still = (fr, msg, sy = 0) => {
  dbg(msg, fr);
  const tops = fr.map(f => f[0]);
  expect(tops.every(t => t != null), msg + ': the element vanished for a frame').toBe(true);
  expect(Math.max(...tops) - Math.min(...tops), msg + ': element moved ' + JSON.stringify([...new Set(tops)])).toBeLessThanOrEqual(TOL);
  const ys = fr.map(f => f[1]);
  expect(steps(ys), msg + ': scrollY jumped ' + JSON.stringify([...new Set(ys)])).toBeLessThanOrEqual(sy);
};
// tab switch: each frame = the old state or the final one (new tab at the top), and once final it stays final
const clean = (fr, msg) => {
  dbg(msg, fr);
  const same = (a, b) => a[1] === b[1] && a[3] === b[3] && Math.abs((a[4] ?? 0) - (b[4] ?? 0)) <= TOL;
  const a = fr[0], z = fr[fr.length - 1];
  expect(z[1], msg + ': new tab not at the top').toBe(0);
  const k = fr.findIndex(f => same(f, z));
  const bad = fr.map((f, i) => [i, f]).filter(([i, f]) => (i < k && !same(f, a)) || (i >= k && !same(f, z)));
  expect(bad, msg + ': intermediate frames (old ' + JSON.stringify(a) + ', new ' + JSON.stringify(z) + ')').toEqual([]);
};
const noAnchor = p => p.addStyleTag({ content: '*{overflow-anchor:none!important}' });
// puts element sel[n] at y px from the top of the viewport
const place = async (p, sel, n, y) => { await p.evaluate(([s, n, y]) => { const e = document.querySelectorAll(s)[n]; scrollBy(0, e.getBoundingClientRect().top - y); }, [sel, n, y]); await H.W(p, 350); };

// ---- workout ----
for (const lang of ['uk', 'ru', 'en']) test(`workout buttons do not move the card (${lang})`, async ({ phone }) => {
  test.setTimeout(200000);
  const p = await phone({ lang });
  await p.open(); await noAnchor(p);
  await H.makePlan(p, { name: 'J', ex: [{ n: N.squat, s: [[40, 10, 'w'], [60, 8], [60, 8], [60, 8]] }, { n: N.bench, s: [[60, 10], [60, 10]] }, { n: N.row, s: [[50, 10], [50, 10]], ss: true }] });
  await H.startPlan(p);
  expect(await p.evaluate(() => localStorage.getItem('tb_hints') !== '0')).toBe(true);
  const card = '#view article.ex.open';
  const tap = s => () => p.locator(s).first().tap();
  // weight − / + of a set (re-render of the card)
  await place(p, card, 0, 140);
  still(await press(p, card, 0, tap(card + ' [data-a=srw][data-x="0:1:1"]')), 'weight +');
  still(await press(p, card, 0, tap(card + ' [data-a=srr][data-x="0:1:-1"]')), 'reps −');
  // ✓ 1st set: the rest timer appears in the sticky bar (scrollY may step once to keep the card), 2nd ✓ restarts it
  for (const j of [0, 1]) {
    const ck = card + ` [data-a=sck][data-x="0:${j}"]`;
    await place(p, ck, 0, 420);
    still(await press(p, card, 0, tap(ck)), `✓ set ${j + 1}`, 1);
    expect(await p.locator(ck).first().getAttribute('aria-pressed'), 'set ticked').toBe('true');
    await H.W(p, 300);
  }
  // set saved with the Million keyboard: weight typed, «Готово»
  const f = card + ' input.wsv[data-sv="0:2:w"]';
  await H.tapField(p, f); await H.kb(p, '5'); await H.W(p, 300);
  still(await press(p, card, 0, () => p.locator('#mkp [data-k=done]').tap()), 'keyboard done (weight)');
  // superset round
  const ord = await p.evaluate(() => JSON.parse(localStorage.getItem('tb_actm')).order);
  await H.openCard(p, String(ord[1])); await H.W(p, 900);
  const rb = card + ' [data-a=sround]';
  await place(p, rb, 0, 420);
  still(await press(p, card, 0, tap(rb)), 'superset round', 1);
  expect(p.errs).toEqual([]);
});

// ---- «Харчування» (own menu of three meals every day) ----
// The added product is small (20 g × 100 kcal): the menu stays within ±10 % of the norm, so the line «Меню на день: … (+N%)» of the day card
// above the meals does not appear — that line would move the meals down by its own height (25 px; content, not a jump: seen with 300 kcal)
const prod = (n, g, k) => [n, g, k, 10, 5, 20];
const menu = l => {
  const ls = { 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t: { k: 2400, p: 150, f: 70, c: 300 } }) };
  const nm = { uk: ['Сніданок', 'Обід', 'Вечеря'], ru: ['Завтрак', 'Обед', 'Ужин'], en: ['Breakfast', 'Lunch', 'Dinner'] }[l];
  const day = nm.map((n, i) => ({ n, i: [prod('E2E вівсянка ' + i, 80, 370), prod('E2E банан ' + i, 120, 89), prod('E2E йогурт ' + i, 150, 73)] }));
  for (let d = 0; d < 7; d++) ls['cs:mpd_me_' + d] = JSON.stringify(day);
  return ls;
};
for (const lang of ['uk', 'ru', 'en']) test(`food buttons do not move the meal (${lang})`, async ({ phone }) => {
  test.setTimeout(200000);
  const p = await phone({ lang, ls: menu(lang) });
  await p.open(); await noAnchor(p);
  await p.act('tab', 'food'); await H.W(p, 800);
  const meal = '#view .tlm';
  expect(await p.locator(meal).count()).toBeGreaterThanOrEqual(3);
  const circle = () => p.locator(meal).nth(1).locator('.tld').getAttribute('aria-pressed');
  // circle «eaten» on, then off (meal 2)
  await place(p, meal, 1, 260);
  still(await press(p, meal, 1, () => p.locator(meal).nth(1).locator('.tld').tap()), 'meal eaten');
  expect(await circle()).toBe('true');
  await H.W(p, 300);
  still(await press(p, meal, 1, () => p.locator(meal).nth(1).locator('.tld').tap()), 'meal not eaten');
  expect(await circle()).toBe('false');
  await H.W(p, 300);
  // open the meal by its header
  still(await press(p, meal, 1, () => p.locator(meal).nth(1).locator('.meal-h').tap()), 'meal opened');
  await expect(p.locator(meal).nth(1).locator('[data-a=fadd]')).toBeVisible();
  await H.W(p, 300);
  // «✓ З’їдено» of the open meal, then the circle back off
  still(await press(p, meal, 1, () => p.locator(meal).nth(1).locator('[data-a=mpeat][data-x="1:1"]:not(.tld)').tap()), 'open meal eaten');
  expect(await circle()).toBe('true');
  await H.W(p, 300);
  still(await press(p, meal, 1, () => p.locator(meal).nth(1).locator('.tld').tap()), 'open meal not eaten');
  expect(await circle()).toBe('false');
  await H.W(p, 300);
  // «+ Продукт» → product sheet → save: after the sheet closes the meal is where it was before
  await place(p, meal, 1, 260);
  const y0 = await p.evaluate(s => [document.querySelectorAll(s)[1].getBoundingClientRect().top, scrollY], meal);
  await p.act('fadd', '1'); await H.W(p, 500);
  await p.evaluate(() => { const set = (s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; set('#fn', 'E2E сир'); set('#fk', 100); set('#fg', 20); set('#fp', 10); set('#ff', 5); set('#fc', 10); });
  // the Million keyboard is open on the sheet: its main key «Додати в меню» saves (the big button is hidden then, nutrition.md)
  const save = async () => { const m = p.locator('#mkp [data-k=main]'); if (await m.isVisible()) await m.tap(); else await p.locator('#sheetBody [data-a=fsave]').first().tap(); };
  const fr = await press(p, meal, 1, save, 1000);
  dbg('product saved (all frames)', fr);
  const after = fr.filter(f => !f[2]);
  expect(after.length, 'sheet closed').toBeGreaterThan(5);
  still([[y0[0], y0[1]], ...after], 'product saved');
  expect(await p.locator(meal).nth(1).innerText()).toContain('E2E сир');
  expect(p.errs).toEqual([]);
});

// ---- tab switch ----
for (const lang of ['uk', 'ru', 'en']) test(`tab switch has no intermediate jump (${lang})`, async ({ phone }) => {
  test.setTimeout(200000);
  const p = await phone({ lang, ls: menu(lang) });
  await p.open(); await noAnchor(p);
  const order = ['food', 'prog', 'hist', 'lab', 'train', 'food', 'train'];
  let cur = 'train';
  for (const t of order) {
    // scrolled down on the old tab, so a frame with the new tab not at the top (or the old one at the top) shows
    await p.evaluate(() => scrollTo(0, Math.min(400, document.documentElement.scrollHeight - innerHeight))); await H.W(p, 300);
    const fr = await press(p, '#view', 0, () => p.locator(`nav.tabbar [data-a=tab][data-x=${t}]`).tap(), 900);
    clean(fr, `${cur} → ${t}`);
    cur = t; await H.W(p, 300);
  }
  expect(p.errs).toEqual([]);
});
