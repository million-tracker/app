// 29.12 (owner): «Сверху идут рабочие подходы, внизу идут разминочные, подводящие» — in the workout, in the editor and in a coach's plan for a client.
// A set marked Р / П stayed where it was added (at the bottom). Now the order is always Р → П → working (`SoT`, `SoR`), a second after the last tap on
// the number (`SoW`): the row does not run away while the type is still being chosen. Plans saved before open, start and save in the right order.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');
const SQ = { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' };
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const pf = (i, j, f) => `#sheetBody input.mi[data-pi="${i}"][data-pj="${j}"][data-pf="${f}"]`;
const act = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_actm') || 'null'));
const rows = p => p.evaluate(() => [...document.querySelectorAll('#view .ex.open .wrows .wrow')].map(r => [r.querySelector('.wsn').textContent.trim(), +r.querySelector('[data-sv$=":w"]').value.replace(',', '.'), +r.querySelector('[data-sv$=":r"]').value, r.classList.contains('done')]));
// rows of the editor: [weight, reps, type]
const ed = p => p.evaluate(() => [...document.querySelectorAll('#sheetBody .srow')].map(r => [+r.querySelector('[data-pf=w]').value.replace(',', '.'), +r.querySelector('[data-pf=r]').value, r.classList.contains('lu') ? 2 : r.classList.contains('wu') ? 1 : 0]));
const caps = p => p.evaluate(() => [...document.querySelectorAll('#sheetBody .scap')].map(e => e.className.replace('scap ', '')));
const WORK = [[100, 10], [100, 10], [100, 10]];
const OK = [[40, 12, 1], [70, 6, 2], [100, 10, 0], [100, 10, 0], [100, 10, 0]];
const shot = (p, n) => process.env.SHOTS ? p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' }) : null;

async function editor(p, who, name) {
  if (who) { await p.act('clcardh', who); await p.act('clplan', who); } else await p.act('pnew');
  await H.W(p, 500); await p.act('pemode', 'man'); await p.locator('#pname').fill(name); await H.setDate(p, H.today());
  await H.addEx(p, SQ); await H.setSets(p, 0, WORK);
  // «+» copies at the bottom, then their types: 4th = ramp-up (2 taps), 5th = warm-up
  await p.act('psdup', '0:2'); await p.act('psdup', '0:3');
  await H.typeIn(p, pf(0, 3, 'w'), 70); await H.typeIn(p, pf(0, 3, 'r'), 6);
  await H.typeIn(p, pf(0, 4, 'w'), 40); await H.typeIn(p, pf(0, 4, 'r'), 12);
}

for (const lang of ['uk', 'ru', 'en']) test(`coach → client: types chosen at the bottom go to the top (${lang})`, async ({ phone }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Taras') });
  await c.open();
  await editor(c, 'Taras', 'Груди');
  await c.act('pswu', '0:3'); await c.act('pswu', '0:3');
  expect((await ed(c)).map(r => r[2]), 'the row waits while the type is chosen').toEqual([0, 0, 0, 2, 0]);
  await c.act('pswu', '0:4');
  await c.waitForTimeout(1600);
  expect(await ed(c)).toEqual(OK);
  expect(await caps(c)).toEqual(['wu', 'lu', 'wk']);
  await shot(c, 'editor-' + lang);
  await c.act('psave'); await H.W(c, 700);
  await c.act('wksend', (await c.acts('#sheetBody [data-a=wksend]'))[0].x); await c.waitForTimeout(1200);
  const m = await phone({ first: 'Taras', un: 'taras_t', lang });
  await m.open(await c.lastLink()); await m.waitForTimeout(800);
  await H.startPlan(m);
  expect((await rows(m)).map(r => r.slice(1, 3))).toEqual(OK.map(r => r.slice(0, 2)));
  expect((await act(m)).plan[0].s.map(s => s[2] || 0)).toEqual([1, 2, 0, 0, 0]);
  await shot(m, 'client-' + lang);
  expect(await m.txt('#view')).not.toMatch(BAD);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

test('saved at once, without waiting: the order is right too', async ({ phone }) => {
  test.setTimeout(200000);
  const p = await phone({ first: 'Taras' });
  await p.open(); await editor(p, '', 'Своя');
  await p.act('pswu', '0:3'); await p.act('pswu', '0:3'); await p.act('pswu', '0:4'); await p.act('psave'); await H.W(p, 700);
  const s = await p.evaluate(() => Object.keys(localStorage).filter(k => /plans/.test(k)).map(k => localStorage.getItem(k)).join('\n'));
  expect(s).toMatch(/\[\[40,12,1\],\[70,6,2\],\[100,10\],\[100,10\],\[100,10\]\]/);
  expect(p.errs).toEqual([]);
});

test('workout: type changed on the last row, a set already done, reload', async ({ phone }) => {
  test.setTimeout(240000);
  const p = await phone({ first: 'Taras' });
  await p.open();
  await H.makePlan(p, { name: 'Своя', ex: [{ n: SQ, s: [[100, 10], [90, 9], [70, 6], [40, 12]] }] });
  await H.startPlan(p);
  await p.act('sck', '0:0'); await p.act('restskip');
  await p.act('srt', '0:2'); await p.act('srt', '0:2'); await p.act('srt', '0:3');
  expect((await rows(p)).map(r => r[1]), 'waits').toEqual([100, 90, 70, 40]);
  await p.waitForTimeout(1600);
  const R = await rows(p);
  expect(R.map(r => r.slice(1))).toEqual([[40, 12, false], [70, 6, false], [100, 10, true], [90, 9, false]]);
  await shot(p, 'workout-uk');
  // ✓ on the shown rows logs exactly them and moves nothing
  const x = await p.evaluate(() => [...document.querySelectorAll('#view .ex.open .wrow .wck')].map(b => b.dataset.x));
  await p.act('sck', x[0]); await p.act('restskip');
  expect((await rows(p)).map(r => r.slice(1))).toEqual([[40, 12, true], [70, 6, false], [100, 10, true], [90, 9, false]]);
  const A = await act(p);
  expect(A.sets.map(s => [s[1], s[2], s[3] || 0])).toEqual([[100, 10, 0], [40, 12, 1]]);
  expect(A.plan[0].s.map(s => [s[0], s[2] || 0])).toEqual([[100, 0], [40, 1], [70, 2], [90, 0]]);
  await p.reload(); await p.waitForTimeout(1500);
  if (!(await p.locator('#view .ex.open .wrows').count())) await p.act('open', String((await act(p)).order[0]));
  expect((await rows(p)).map(r => r.slice(1))).toEqual([[40, 12, true], [70, 6, false], [100, 10, true], [90, 9, false]]);
  await p.act('log', '0'); await p.act('restskip');
  expect((await act(p)).sets.map(s => [s[1], s[3] || 0])).toEqual([[100, 0], [40, 1], [70, 2]]);
  expect(p.errs).toEqual([]);
});

test('a plan saved before in the wrong order: preview, editor, workout, superset', async ({ phone }) => {
  test.setTimeout(240000);
  const d = H.today(), P = [{ id: 'pOld', date: d, name: 'Стара', items: [{ x: 0, s: [[100, 10], [70, 6, 2], [40, 12, 1]] }, { x: 1, s: [[50, 10], [50, 10]] }, { x: 2, ss: 1, s: [[60, 10], [30, 12, 1]] }] }];
  const p = await phone({ first: 'Taras', ls: { 'cs:ex': JSON.stringify(['Жим лежачи', 'Присідання зі штангою', 'Тяга штанги в нахилі']), 'cs:plans': JSON.stringify(P) } });
  await p.open();
  await p.evaluate(() => { const b = document.createElement('button'); b.dataset.a = 'pview'; b.dataset.x = 'pOld'; b.id = 'tst'; document.querySelector('#view').append(b); b.click(); }); await H.W(p, 400);
  expect(await p.evaluate(() => [...document.querySelectorAll('#sheetBody .setlist')].map(l => [...l.children].map(e => /\blu\b/.test(e.className) ? 2 : /\bwu\b/.test(e.className) ? 1 : 0)))).toEqual([[1, 2, 0], [0, 0], [1, 0]]);
  await p.act('pedit', 'pOld'); await H.W(p, 400);
  expect(await ed(p)).toEqual([[40, 12, 1], [70, 6, 2], [100, 10, 0], [50, 10, 0], [50, 10, 0], [30, 12, 1], [60, 10, 0]]);
  await p.act('close'); await H.W(p, 400);
  // opened and closed without a change: no «unfinished plan» card
  expect(await p.locator('[data-a=pedraft]').count()).toBe(0);
  await H.startPlan(p);
  expect((await act(p)).plan.map(i => i.s.map(s => s[2] || 0))).toEqual([[1, 2, 0], [0, 0], [1, 0]]);
  expect((await rows(p)).map(r => r[1])).toEqual([40, 70, 100]);
  expect(p.errs).toEqual([]);
});
