// 17.12 (owner: «Перенесённые ранее тренировки и отправленные тренировки не появились в моём календаре. После исправления не должны были появиться?»).
// (а) a coach change that could not be sent (no network) goes up by itself when the network is back (ChgR), no message;
// (б) the coach's calendar lost moves that the server has (a cut-off save before 16.12): card «На сервері новіші дати» → sheet → «Відновити» sets only the dates;
//     «Назад» = one step back; «Залишити як є» does not come back for the same server version;
// (в) the client's copy knew the coach version (ck) but kept the old date: the coach date arrives now; her own move (mv) stays; a plan from before 08.12 (no rcv) stays;
// (г) a workout missed 20 days ago and moved by the coach to tomorrow reaches the client (nc asked only 14 days back).
const fs = require('fs');
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const SHOTS = process.env.SHOTS || '/tmp/restore-moves';
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const relaunch = async (p, t = 4500) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(t); };
const away = p => p.goto('https://million-tracker.github.io/__blank');
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const LAT = { uk: 'Тяга верхнього блока', ru: 'Тяга верхнего блока', en: 'Lat pulldown' };
const T = {
  card: { uk: /На сервері новіші дати: 1/, ru: /На сервере более новые даты: 1/, en: /Newer dates on the server: 1/ },
  go: { uk: 'Відновити', ru: 'Восстановить', en: 'Restore' },
  keep: { uk: 'Залишити як є', ru: 'Оставить как есть', en: 'Keep as is' },
  done: { uk: /Дати відновлено: 1/, ru: /Даты восстановлены: 1/, en: /Dates restored: 1/ },
};
const recv = async m => (await m.store('plans')).filter(p => !p.who && (p.wsid || p.sid));
const coachP = async c => (await c.store('plans')).filter(p => p.who === 'Ан').sort((a, b) => a.date < b.date ? -1 : 1);
const byName = async m => Object.fromEntries((await recv(m)).map(p => [p.name, p.date]));
const PK = ['cs:plans', 'tb_bk_plans', 'tb_plans'];
const saveLists = p => p.evaluate(K => Object.fromEntries(K.map(k => [k, localStorage.getItem(k)])), PK);
const putLists = (p, S) => p.evaluate(S => { for (const k in S) S[k] == null ? localStorage.removeItem(k) : localStorage.setItem(k, S[k]); localStorage.removeItem('tb_bk_pt'); }, S);
// change the client's own copies as an older app would have saved them
const patchClient = (m, fn) => m.evaluate(([K, f]) => { const F = new Function('p', f); K.forEach(k => { let L; try { L = JSON.parse(localStorage.getItem(k)); } catch { return; } if (!Array.isArray(L)) return; L.forEach(p => { if (!p.who && (p.sid || p.wsid)) F(p); }); localStorage.setItem(k, JSON.stringify(L)); }); localStorage.removeItem('tb_bk_pt'); }, [PK, fn]);

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}
async function edit(p, id, fn) { await p.act('pedit', id); await p.waitForTimeout(600); await fn(); await p.act('psave'); await p.waitForTimeout(2200); }
const move = (p, id, date) => edit(p, id, () => H.setDate(p, date));
async function pair(phone, lang) {
  const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Ан') });
  await c.open();
  const m = await phone({ first: 'Ан', un: 'an_s', lang });
  await m.open();
  await access(c, m, 'Ан');
  return { c, m };
}
// coach: Mon / Wed / Fri of next week, one week link
async function setup(phone, lang) {
  const { c, m } = await pair(phone, lang);
  const k = 7 - (new Date(day(0) + 'T12:00:00Z').getUTCDay() + 6) % 7, D = [k, k + 2, k + 4, k + 1, k + 3, k + 5].map(day);
  for (const [i, n] of ['A', 'B', 'C'].entries()) await H.makePlan(c, { name: 'Full ' + n, who: 'Ан', date: D[i], ex: [{ n: LAT[lang], s: [[40, 10], [40, 10]] }] });
  await c.act('clplans', 'Ан'); await c.waitForTimeout(500);
  for (const w of await c.acts('#sheetBody [data-a=clwk2]')) {
    if (!(await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('clwk2', w.x); await c.waitForTimeout(300); }
    if ((await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('wksend', w.x); await c.waitForTimeout(2500); }
    await c.act('clplans', 'Ан'); await c.waitForTimeout(300);
  }
  await c.act('close');
  await relaunch(m);
  expect((await recv(m)).map(p => p.date).sort(), 'week received').toEqual(D.slice(0, 3));
  return { c, m, MON: D[0], WED: D[1], FRI: D[2], TUE: D[3], THU: D[4], SAT: D[5] };
}

test('(а) a coach move made without network goes to the client by itself when the network is back', async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, m, MON, WED, SAT } = await setup(phone, 'uk');
  const [, , C] = await coachP(c);
  await away(m);
  api.down = true;
  await move(c, C.id, SAT);
  expect((await coachP(c)).find(p => p.id === C.id).chg, 'not sent yet').toBeTruthy();
  const n0 = api.log.filter(x => x.p === '/api/mplan/upd').length;
  api.down = false;
  await c.evaluate(() => dispatchEvent(new Event('online')));
  await c.waitForTimeout(3000);
  expect((await coachP(c)).find(p => p.id === C.id).chg, 'sent when the network is back').toBeFalsy();
  expect(api.log.filter(x => x.p === '/api/mplan/upd').length - n0, 'one update for the week link').toBe(1);
  // nothing left: the next tries send nothing
  await c.evaluate(() => { dispatchEvent(new Event('online')); document.dispatchEvent(new Event('visibilitychange')); });
  await c.waitForTimeout(1500);
  expect(api.log.filter(x => x.p === '/api/mplan/upd').length - n0).toBe(1);
  await relaunch(m);
  expect(await byName(m)).toEqual({ 'Full A': MON, 'Full B': WED, 'Full C': SAT });
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

for (const lang of ['uk', 'ru', 'en']) {
  test(`(б) the coach's calendar lost a move the server has: «Restore» brings the date back (${lang})`, async ({ phone }) => {
    test.setTimeout(300000);
    const { c, m, MON, WED, FRI, SAT } = await setup(phone, lang);
    const [A, , C] = await coachP(c);
    await relaunch(c, 6500); // a normal start: nothing to restore, no card
    expect(await c.txt()).not.toMatch(T.card[lang]);
    const old = await saveLists(c);
    await move(c, C.id, SAT); // goes to the server (rv grows)
    await relaunch(m);
    expect(await byName(m)).toEqual({ 'Full A': MON, 'Full B': WED, 'Full C': SAT });
    // the plans list of the coach's phone goes back to the old one (save cut off before 16.12)
    await away(c); await putLists(c, old); await relaunch(c, 7000);
    expect((await coachP(c)).find(p => p.id === C.id).date, 'old date on the coach phone').toBe(FRI);
    await c.act('tab', 'train'); await c.waitForTimeout(400);
    expect(await c.txt('#view'), 'card on the coach home').toMatch(T.card[lang]);
    const [o] = await c.acts('[data-a=srvopen]');
    await c.act('srvopen', o.x); await c.waitForTimeout(500);
    const sheet = await c.txt('#sheetBody');
    expect(sheet).toContain('Full C'); expect(sheet).toContain(T.go[lang]); expect(sheet).toContain(T.keep[lang]);
    // texts fit (iPhone 13 width): no button or card wider than its box
    const over = await c.evaluate(() => [...document.querySelectorAll('#sheetBody button, #view .ntc, #view .ntc b')].filter(e => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 40)));
    expect(over).toEqual([]);
    fs.mkdirSync(SHOTS, { recursive: true });
    await c.screenshot({ path: `${SHOTS}/vidnovyty-sheet-${lang}.png` });
    // Telegram «Back» = one step: the sheet closes, the home with the card stays
    await c.evaluate(() => Telegram.WebApp.BackButton._h.slice(-1)[0]());
    await c.waitForTimeout(500);
    expect(await c.evaluate(() => document.querySelector('#sheet').hidden)).toBe(true);
    expect(await c.txt('#view')).toMatch(T.card[lang]);
    await c.screenshot({ path: `${SHOTS}/vidnovyty-card-${lang}.png` });
    await c.act('srvopen', o.x); await c.waitForTimeout(300);
    await c.act('srvgo', o.x); await c.waitForTimeout(400);
    expect(await c.txt()).toMatch(T.done[lang]);
    const cp = await coachP(c);
    expect(cp.find(p => p.id === C.id).date, 'date restored').toBe(SAT);
    expect(cp.find(p => p.id === A.id).date, 'others untouched').toBe(MON);
    expect(await c.txt('#view')).not.toMatch(T.card[lang]);
    await relaunch(c, 7000);
    expect((await coachP(c)).find(p => p.id === C.id).date, 'kept after a restart').toBe(SAT);
    expect(await c.txt('#view'), 'no card again').not.toMatch(T.card[lang]);
    await relaunch(m);
    expect(await byName(m), 'the client has the restored week').toEqual({ 'Full A': MON, 'Full B': WED, 'Full C': SAT });
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}

test('(б) «Keep as is» changes nothing and the card does not come back for the same server version', async ({ phone }) => {
  test.setTimeout(240000);
  const { c, FRI, SAT } = await setup(phone, 'ru');
  const [, , C] = await coachP(c);
  const old = await saveLists(c);
  await move(c, C.id, SAT);
  await away(c); await putLists(c, old); await relaunch(c, 7000);
  const [o] = await c.acts('[data-a=srvopen]');
  expect(o, 'card').toBeTruthy();
  await c.act('srvopen', o.x); await c.act('srvno', o.x); await c.waitForTimeout(300);
  expect(await c.evaluate(() => document.querySelector('#sheet').hidden)).toBe(true);
  expect((await coachP(c)).find(p => p.id === C.id).date).toBe(FRI);
  expect(await c.txt('#view')).not.toMatch(T.card.ru);
  await c.evaluate(() => localStorage.removeItem('tb_srvc')); // even when checked again
  await relaunch(c, 7000);
  expect(await c.txt('#view')).not.toMatch(T.card.ru);
  expect((await coachP(c)).find(p => p.id === C.id).date).toBe(FRI);
  expect(c.errs).toEqual([]);
});

test('(в) a client copy stuck on an old date gets the coach date; her own move and a plan from before 08.12 stay', async ({ phone }) => {
  test.setTimeout(300000);
  const { c, m, MON, WED, FRI, TUE, THU, SAT } = await setup(phone, 'uk');
  const [A, B, C] = await coachP(c);
  await away(m);
  await move(c, B.id, THU); await move(c, C.id, SAT);
  await relaunch(m);
  expect(await byName(m)).toEqual({ 'Full A': MON, 'Full B': THU, 'Full C': SAT });
  // as an older app left them: B knows the coach version (ck) but kept Wed, no rh / crv; C the same but received before 08.12 (no rcv)
  await away(m);
  await patchClient(m, `if (p.name === 'Full B') { p.date = ${JSON.stringify(WED)}; delete p.rh; delete p.crv; delete p.mv; }
    if (p.name === 'Full C') { p.date = ${JSON.stringify(FRI)}; delete p.rh; delete p.crv; delete p.mv; delete p.rcv; }`);
  await relaunch(m);
  expect((await byName(m))['Full B'], 'loaded as stuck').toBeDefined();
  await m.waitForTimeout(1500);
  let got = await byName(m);
  expect(got['Full B'], 'the coach date arrives').toBe(THU);
  expect(got['Full C'], 'a plan from before 08.12 is not touched').toBe(FRI);
  // her own move of A stays (two starts)
  const mA = (await recv(m)).find(p => p.name === 'Full A');
  await m.act('tab', 'train'); await move(m, mA.id, TUE);
  await relaunch(m); await relaunch(m);
  got = await byName(m);
  expect(got['Full A'], 'own move kept').toBe(TUE);
  expect(got['Full B']).toBe(THU);
  expect(m.errs).toEqual([]); expect(c.errs).toEqual([]);
});

test('(г) a workout missed 20 days ago and moved by the coach to tomorrow reaches the client', async ({ phone }) => {
  test.setTimeout(240000);
  const { c, m } = await pair(phone, 'uk');
  await H.makePlan(c, { who: 'Ан', name: 'Пропущене', date: day(-20), ex: [{ n: LAT.uk, s: [[40, 10]] }] });
  const P = (await coachP(c))[0];
  await c.act('psend', P.id); await c.waitForTimeout(1500); await c.act('close');
  await relaunch(m);
  const mp = (await recv(m)).find(p => p.name === 'Пропущене');
  expect(mp && mp.date).toBe(day(-20));
  expect((await m.store('rlk') || []).map(x => x[0]), 'the received link is remembered').toContain(mp.sid || mp.wsid);
  await away(m);
  await move(c, P.id, day(1));
  await relaunch(m);
  expect((await recv(m)).find(p => p.name === 'Пропущене').date).toBe(day(1));
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

// QA 17.12 (app#344): the own link is stale (rv < crv: the copy already got a newer coach version by another link) →
// its older date never comes back, and the stale version does not free the copy's day for another move of the same update.
test('(д) a stale own link (rv < crv) does not roll the date back and does not free the day', async ({ phone, api }) => {
  test.setTimeout(240000);
  api.pgOff = true; // the old path only: with the journal on (20.12, part 3) a linked copy takes its date from the server, which always has the coach's latest version
  const { c, m, MON, THU } = await setup(phone, 'uk');
  await away(m);
  await patchClient(m, `if (p.name === 'Full B') { p.date = ${JSON.stringify(THU)}; p.crv = (p.crv || 1) + 100000; delete p.mv; }`);
  await relaunch(m); await relaunch(m);
  expect((await byName(m))['Full B'], 'the newer version date stays').toBe(THU);
  // the coach moves A onto Thu in the same link: B (stale there, on Wed) must not free Thu
  const [A] = await coachP(c);
  await away(m);
  await move(c, A.id, THU);
  await relaunch(m); await relaunch(m);
  const got = await byName(m);
  expect(got['Full B'], 'B stays on Thu').toBe(THU);
  expect(got['Full A'], 'Thu is taken by B: A stays').toBe(MON);
  expect(m.errs).toEqual([]); expect(c.errs).toEqual([]);
});
