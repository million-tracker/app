// Workout header (owner 12.12): «ВПРАВА 1 З 2 · 1/5 ПІДХ.» read «З» as «3». Now «Вправа 1/2 · 1/5 підх.» (ru «Упражнение 1/2 · 1/5 подх.»,
// en «Exercise 1/2 · 1/5 sets»), no caps, no «з/из/of»; one line on iPhone 13 — also with a superset and two-digit numbers.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const WORD = { uk: ['Вправа', 'підх.'], ru: ['Упражнение', 'подх.'], en: ['Exercise', 'sets'] };
const head = p => p.evaluate(() => {
  const l = document.querySelector('#view .wbar .live'), r = l.getBoundingClientRect(), bar = l.closest('.wbar').getBoundingClientRect();
  // right column of the bar (rest timer / buttons): the header must not run into it
  const rc = [...l.closest('.wbar').children].slice(1).filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().left);
  const tn = [...l.childNodes].find(n => n.nodeType === 3), rg = document.createRange(); rg.selectNodeContents(tn);
  const lines = new Set([...rg.getClientRects()].map(q => Math.round(q.top))).size;
  return { txt: l.innerText.replace(/\s+/g, ' ').trim(), tt: getComputedStyle(l).textTransform, lines, over: l.scrollWidth > l.clientWidth + 1, out: r.right > bar.right + 1 || r.right > innerWidth || rc.some(x => x < r.right - 1 && x > r.left) };
});
// n built-in exercises (first n of the picker), k sets each, no typing (default reps of the editor)
async function bigPlan(p, n, k) {
  await p.act('pnew'); await H.W(p, 500); await p.act('pemode', 'man');
  await p.locator('#pname').fill('Big'); await H.setDate(p, H.today());
  for (let i = 0; i < n; i++) {
    await p.act('ppick'); await H.W(p, 250);
    const x = await p.evaluate(i => { const b = [...document.querySelectorAll('#sheetBody [data-a=ppk]')].filter(e => !/кардіо|кардио|cardio/i.test(e.textContent)); return b[i * 3] && b[i * 3].dataset.x; }, i);
    await p.act('ppk', x); await H.W(p, 250);
    if (i === 3) await p.act('pss', '3');
  }
  for (let i = 0; i < n; i++) {
    let c = await p.locator(`#sheetBody input.mi[data-pi="${i}"][data-pf="r"]`).count();
    while (c < k) { await p.act('psdup', i + ':' + (c - 1)); c++; }
  }
  await p.act('psave'); await H.W(p, 700);
  if (await p.evaluate(() => !document.getElementById('sheet').hidden)) await p.act('close');
}

for (const lang of ['uk', 'ru', 'en']) {
  test(`header «${WORD[lang][0]} 1/2 · …» (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await H.makePlan(p, { name: 'H', ex: [{ n: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' }, s: [[40, 10], [50, 8], [50, 8]] }, { n: { uk: 'Тяга верхнього блока', ru: 'Тяга верхнего блока', en: 'Lat pulldown' }, s: [[30, 12], [35, 10]] }] });
    await H.startPlan(p);
    let h = await head(p);
    const [ex, st] = WORD[lang];
    expect(h.txt).toMatch(new RegExp('^' + ex + ' 1/2 · 0/5 ' + st.replace('.', '\\.')));
    expect(h.txt).not.toMatch(/ (з|из|of) /);
    expect(h.tt).toBe('none');
    expect(h.lines, 'one line').toBe(1);
    expect(h.over || h.out).toBe(false);
    await p.act('sck', '0:0'); await H.W(p, 300);
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/2-shapka-' + lang + '.png' });
    expect((await head(p)).txt).toMatch(new RegExp('^' + ex + ' 1/2 · 1/5 '));
    await p.act('pause'); await H.W(p, 200);
    const ps = await head(p);
    if (/⏸/.test(ps.txt)) expect(ps.txt).toMatch(/^⏸ (Пауза|Paused)/);
    expect(p.errs).toEqual([]);
  });

  test(`header fits with a superset and two-digit numbers (${lang})`, async ({ phone }) => {
    test.setTimeout(240000);
    const p = await phone({ lang });
    await p.open();
    await bigPlan(p, 11, 5);
    await H.startPlan(p);
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/2-shapka-11-vprav-' + lang + '.png' });
    let h = await head(p);
    expect(h.txt).toMatch(new RegExp('^' + WORD[lang][0] + ' \\d+/11 · 0/55 '));
    expect(h.lines, 'one line').toBe(1);
    expect(h.over || h.out, h.txt).toBe(false);
    // rest timer on the right + two-digit exercise number: at most 2 lines, split only at « · », never into the timer
    await p.act('sck', '0:0'); await H.W(p, 300);
    const cs = await H.cards(p); await H.openCard(p, cs[cs.length - 1]); await H.W(p, 300);
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/2-shapka-11-vprav-taimer-' + lang + '.png' });
    h = await head(p);
    expect(h.txt).toMatch(new RegExp('^' + WORD[lang][0] + ' 1\\d/11 · 1/55 '));
    expect(await p.locator('[data-a="rest+"]:visible').count(), 'rest timer is shown').toBeGreaterThan(0);
    expect(h.lines).toBeLessThanOrEqual(2);
    expect(h.out, h.txt).toBe(false);
    expect(p.errs).toEqual([]);
  });
}
