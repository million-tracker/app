// A set tap does not shake the screen (owner 12.12, video): every frame after ✓ / a superset round the open card stays where it was
// (±1 px) and the hints never vanish for a frame (they used to come 60 ms after the render, the card jumped up and back down);
// the rest timer that appears in the workout bar does not push the card down. Hints on, iPhone 13, WebKit-like (no scroll anchoring) and Chromium default.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const N = {
  squat: { uk: 'Присідання зі штангою', ru: 'Присед со штангой', en: 'Barbell squat' },
  bench: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' },
  row: { uk: 'Тяга штанги в нахилі', ru: 'Тяга штанги в наклоне', en: 'Barbell row' },
};
// frames for ms after a real tap: [card top, hints in #view]
const tapAndWatch = async (p, sel, ms = 700) => {
  const rec = p.evaluate(ms => new Promise(res => {
    const out = [], t0 = performance.now();
    const f = () => { const c = document.querySelector('#view article.ex.open'); out.push([c ? Math.round(c.getBoundingClientRect().top * 10) / 10 : null, document.querySelectorAll('#view .uhint').length, scrollY, document.documentElement.scrollHeight, c ? Math.round(c.getBoundingClientRect().height) : 0]); performance.now() - t0 < ms ? requestAnimationFrame(f) : res(out); };
    requestAnimationFrame(f);
  }), ms);
  await p.locator(sel).first().tap();
  return rec;
};
const steady = (fr, msg) => {
  const tops = fr.map(f => f[0]), hints = fr.map(f => f[1]); if (process.env.DBG) console.log(msg, JSON.stringify(fr.filter((f, i) => !i || f.join() !== fr[i - 1].join())));
  expect(Math.max(...tops) - Math.min(...tops), msg + ': card top moved ' + JSON.stringify([...new Set(tops)])).toBeLessThanOrEqual(1);
  expect(Math.min(...hints), msg + ': a frame without hints').toBeGreaterThan(0);
};

for (const lang of ['uk', 'ru', 'en']) for (const anc of [false, true]) {
  test(`set tap keeps the screen still (${lang}${anc ? ', chromium anchoring' : ''})`, async ({ phone }) => {
    test.setTimeout(200000);
    const p = await phone({ lang });
    await p.open();
    if (!anc) await p.addStyleTag({ content: '*{overflow-anchor:none!important}' });
    await H.makePlan(p, { name: 'J', ex: [{ n: N.squat, s: [[40, 10, 'w'], [60, 8], [60, 8]] }, { n: N.bench, s: [[60, 10], [60, 10]] }, { n: N.row, s: [[50, 10], [50, 10]], ss: true }] });
    await H.startPlan(p);
    expect(await p.evaluate(() => localStorage.getItem('tb_hints') !== '0')).toBe(true);
    const ck = '#view .ex.open [data-a=sck][aria-pressed=false]';
    // 1st ✓: the rest timer appears in the bar; 2nd ✓: it restarts
    for (const k of ['1st', '2nd']) {
      await p.locator(ck).first().scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 160)); await H.W(p, 300);
      steady(await tapAndWatch(p, ck), k + ' ✓');
      await H.W(p, 300);
    }
    // superset round
    const ord = await p.evaluate(() => JSON.parse(localStorage.getItem('tb_actm')).order);
    await H.openCard(p, String(ord[1])); await H.W(p, 900);
    const rb = '#view .ex.open [data-a=sround]';
    await p.locator(rb).first().scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 120)); await H.W(p, 300);
    steady(await tapAndWatch(p, rb), 'superset round');
    expect(p.errs).toEqual([]);
  });
}
