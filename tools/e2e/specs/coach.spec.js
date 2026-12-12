// Coach → client on two "phones" (separate storage, same in-memory server):
// coach writes a plan for a client → «Надіслати тиждень» → client opens the link → «Додати всі» → workout →
// «Надіслати звіт тренеру» → coach opens the report: plan vs done, tonnage, «Скласти наступний план за звітом».
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const num = s => s.replace(/[\s  ,]/g, '');
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });

// owner 11.12: a coach plan is added by itself when the link opens — no «Додати» / «Не зараз», a notice card instead
async function accept(m) {
  const a = (await m.acts('[data-a]')).find(x => /^(racw|racc|racwall|raccall)$/.test(x.a));
  expect(a, 'no accept button any more').toBeFalsy();
  expect(await m.locator('#view .ntc [data-a=ntclose]').count(), 'notice «Новий план від тренера» on the home').toBeGreaterThan(0);
}

test('coach plan → client workout → report back to the coach', async ({ phone, api }) => {
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Максим') });
  await c.open();
  await H.makePlan(c, { who: 'Максим', name: 'E2E клієнт', ex: [
    { n: 'Жим лежачи', s: [[50, 10, 'w'], [70, 8], [70, 8]] },
    { n: 'Тяга штанги в нахилі', s: [[60, 10], [60, 10]] },
    { n: 'Скручування', s: [[null, 20], [null, 20]] },
  ] });
  const wk = (await c.acts('#sheetBody [data-a=wksend]'))[0];
  expect(wk, '«Надіслати тиждень» in the client card').toBeTruthy();
  await c.act('wksend', wk.x); await c.waitForTimeout(1200);
  const link = await c.lastLink();
  expect(link, 'share link opened in Telegram').toMatch(/^x/);

  // client
  const m = await phone({ first: 'Максим', un: 'max_t' });
  await m.open(link); await m.waitForTimeout(800);
  await accept(m);
  const s = await m.txt('#view .ntl');
  expect(s).toMatch(/Новий план від тренера: Андрій/i); expect(s).toMatch(/Приймати нічого не потрібно/); expect(s).not.toMatch(BAD);
  expect(await m.locator('#view [data-a=pstart]').count(), 'plan for today on the client home').toBeGreaterThan(0);
  await H.startPlan(m);
  const in0 = Object.fromEntries(await H.inputs(m));
  expect([in0['0:0:w'], in0['0:1:w'], in0['0:1:r']], 'coach weights reach the client').toEqual(['50', '70', '8']);
  await H.typeIn(m, '#view input.wsv[data-sv="0:2:r"]', 7); // one rep short on the last set
  for (const j of [0, 1, 2]) { await m.act('sck', '0:' + j); await m.act('restskip'); }
  await H.openCard(m, '1'); for (const j of [0, 1]) { await m.act('sck', '1:' + j); await m.act('restskip'); }
  await H.openCard(m, '2'); for (const j of [0, 1]) { await m.act('sck', '2:' + j); await m.act('restskip'); }
  await H.finish(m);
  const rep = (await m.acts('#sheetBody [data-a=report]'))[0];
  expect(rep, '«Надіслати звіт тренеру» after a coach workout').toBeTruthy();
  await m.act('report', rep.x); await m.waitForTimeout(1200);
  const rl = await m.lastLink();
  expect(rl, 'report link').toBeTruthy();

  // coach opens the report
  await c.goto('https://million-tracker.github.io/app/?tgsp=' + rl); await c.waitForTimeout(2500);
  const r = await c.txt('#sheetBody');
  expect(r).toMatch(/ЗВІТ · МАКСИМ/i);
  expect(r).not.toMatch(BAD);
  // 70×8 + 70×7 + 2×60×10 = 560 + 490 + 1200; the warm-up is shown but not counted
  expect(num(r), 'tonnage in the report').toContain('2250');
  expect(r).toMatch(/власна вага · 20/);
  const ra = (await c.acts('#sheetBody [data-a]')).map(x => x.a);
  expect(ra).toEqual(expect.arrayContaining(['rnext', 'rmove']));
  // «Скласти наступний план за звітом» opens the editor for the same client with the done weights
  const nx = (await c.acts('#sheetBody [data-a=rnext]'))[0];
  await c.act('rnext', nx.x); await c.waitForTimeout(800);
  const ed = await c.txt('#sheetBody');
  expect(ed).toMatch(/Максим/);
  expect(await c.locator('#sheetBody input.mi[data-pi="0"][data-pf="w"]').count()).toBeGreaterThan(0);
  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
  expect(api.log.filter(x => x.st >= 400), 'server errors').toEqual([]);
});

test('coach program («Million складе») for a client: client adds the whole program', async ({ phone }) => {
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Ольга') });
  await c.open();
  await c.act('clcardh', 'Ольга'); await c.act('clgen', 'Ольга'); await c.waitForTimeout(600);
  await c.act('gsex', 'f'); await c.act('glvl', '0'); await c.act('ggoal', 'loss'); await c.act('gweeks', '4');
  await c.act('gst', H.today()); await c.act('gshow'); await c.waitForTimeout(500);
  const mk = await c.txt('#sheetBody [data-a=gmake]');
  const n = +(mk.match(/(\d+)/) || [])[1];
  expect(n, 'workouts in the program').toBeGreaterThanOrEqual(12);
  await c.act('gmake', 'send'); await c.waitForTimeout(1500);
  const link = await c.lastLink();
  expect(link).toBeTruthy();

  const m = await phone({ first: 'Ольга', lang: 'en' }); // client app in English, coach in Ukrainian
  await m.open(link); await m.waitForTimeout(800);
  expect(await m.txt('#view')).not.toMatch(BAD);
  await accept(m);
  expect(await m.txt('#view .ntl')).toMatch(/Your coach Андрій sent a plan/);
  await H.startPlan(m);
  const cs = await H.cards(m);
  expect(cs.length, 'exercises in today’s workout').toBeGreaterThan(3);
  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
});

test('coach screens in en and ru: client card, plan editor, report', async ({ phone }) => {
  for (const lang of ['en', 'ru']) {
    const c = await phone({ first: 'Coach', coach: true, lang, ls: clients('Sophie') });
    await c.open();
    await c.act('clcardh', 'Sophie');
    expect(await c.txt('#sheetBody')).not.toMatch(BAD);
    await c.act('clplan', 'Sophie'); await c.act('pemode', 'man');
    expect(await c.txt('#sheetBody')).not.toMatch(BAD);
    await c.act('close');
    expect(c.errs, lang).toEqual([]);
  }
});

// Report 08.12, item 3 (fixed in app #288): replacing an exercise inside a superset during a workout broke the superset.
// Covered by specs/superset-swap.spec.js (Н2: the group keeps its size, the new exercise starts at 0 kg, rounds stay in line).
