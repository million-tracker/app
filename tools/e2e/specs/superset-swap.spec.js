// Supersets in the coach report (report 08.12 evening, Н1/Н2):
// Н1 — a quad set stays a quad set in the coach's report (the report parser used to cut groups to 3);
// Н2 — replacing an exercise inside a group AFTER a round: the new exercise continues the old one's place,
//      the group keeps its size and the rounds stay in line (workout, history, coach report).
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const QUAD = [
  { n: 'Махи гантелями в сторони', s: [[8, 15], [8, 15], [8, 15]] },
  { n: 'Згинання рук з гантелями', s: [[12, 12], [12, 12], [12, 12]], ss: true },
  { n: 'Розгинання рук на блоці', s: [[25, 12], [25, 12], [25, 12]], ss: true },
  { n: 'Скручування', s: [[null, 20], [null, 20], [null, 20]], ss: true },
];

async function coachPlan(c, who, ex) {
  await H.makePlan(c, { who, name: 'E2E квадросет', ex });
  const wk = (await c.acts('#sheetBody [data-a=wksend]'))[0];
  await c.act('wksend', wk.x); await c.waitForTimeout(1000);
  return c.lastLink();
}
async function accept(m) {
  const a = (await m.acts('#sheetBody [data-a]')).find(x => /^(racw|racc|racwall|raccall)$/.test(x.a));
  if (a) { await m.act(a.a, a.x || undefined); await m.waitForTimeout(800); } // older client app: «Додати»; this version adds coach plans by itself
}
// records one round of the open group card
async function round(m) { const b = (await m.acts('#view [data-a=sround]'))[0]; await m.act('sround', b.x); await m.act('restskip'); }
// rows of the first group in a rendered list: [[chip text…]…]
const rows = (p, sel) => p.evaluate(s => [...document.querySelector(s).querySelectorAll('.ssround')].map(r => [...r.querySelectorAll('.ssrc > :not(.ssplus)')].map(e => e.textContent.replace(/\s+/g, ' ').trim())), sel);

async function report(m, c) {
  await H.finish(m);
  const rep = (await m.acts('#sheetBody [data-a=report]'))[0];
  await m.act('report', rep.x); await m.waitForTimeout(1000);
  const rl = await m.lastLink();
  await c.goto('https://million-tracker.github.io/app/?tgsp=' + rl); await c.waitForTimeout(2500);
}

test('quad set stays a quad set in the coach report (Н1)', async ({ phone }) => {
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Максим') });
  await c.open();
  const link = await coachPlan(c, 'Максим', QUAD);
  const m = await phone({ first: 'Максим', un: 'max_t' });
  await m.open(link); await accept(m); await H.startPlan(m);
  const g = (await H.cards(m))[0]; await H.openCard(m, g);
  for (let r = 0; r < 3; r++) await round(m);
  await report(m, c);
  const r = await c.txt('#sheetBody .ssdet');
  expect(r).toMatch(/КВАДРОСЕТ/);
  expect(r).toMatch(/Скручування/);
  const R = await rows(c, '#sheetBody .ssdet');
  expect(R.length).toBe(3);
  for (const x of R) expect(x.length, 'four exercises in every round').toBe(4);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

test('replace inside a tri-set after a round: same size, rounds in line (Н2)', async ({ phone }) => {
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Sophie') });
  await c.open();
  const link = await coachPlan(c, 'Sophie', QUAD.slice(0, 3));
  const m = await phone({ first: 'Sophie', un: 'sophie_t', lang: 'en' });
  await m.open(link); await accept(m); await H.startPlan(m);
  const g = (await H.cards(m))[0]; await H.openCard(m, g);
  await round(m);
  const keys = await m.evaluate(() => [...document.querySelectorAll('#view .ex.open input.win')].map(e => e.dataset.x));
  await m.act('aswap', keys[1]);
  const to = (await m.acts('#sheetBody [data-a=aswto]'))[0];
  await m.act('aswto', to.x); await m.waitForTimeout(500);
  await H.openCard(m, g);
  const card = await m.txt('#view .ex.open');
  expect(card, 'still a tri-set').toMatch(/TRI-SET/);
  expect(card).toMatch(/→/);
  // the new exercise starts at 0 kg: type 8 for it
  const nk = await m.evaluate(() => [...document.querySelectorAll('#view .ex.open input.win')].filter(e => e.value === '0').map(e => e.dataset.x));
  for (const k of nk) await H.typeIn(m, `#view input.win[data-x="${k}"]`, 8);
  await round(m); await round(m);
  const live = await rows(m, '#view .ex.open');
  expect(live.length).toBe(3);
  for (const x of live) expect(x.length).toBe(3);
  expect(live.every(x => !x.includes('—')), 'no gaps: the new exercise fills rounds 2–3').toBe(true);
  expect(await m.txt('#view .ex.open')).toMatch(/3 of 3 rounds ✓/);
  await report(m, c);
  const r = await c.txt('#sheetBody .ssdet');
  expect(r).toMatch(/ТРИСЕТ/); expect(r).toMatch(/→/); expect(r).not.toMatch(BAD);
  const R = await rows(c, '#sheetBody .ssdet');
  expect(R.length).toBe(3);
  expect(R.map(x => x.length)).toEqual([3, 3, 3]);
  expect(R[0][1], 'round 1 = the old exercise (coach: 12 kg)').toMatch(/^12\D/);
  expect(R[1][1], 'rounds 2–3 = the new one (8 kg)').toMatch(/^8\D/);
  expect(R[2][1]).toMatch(/^8\D/);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});
