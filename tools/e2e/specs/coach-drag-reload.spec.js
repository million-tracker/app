// Bug 16.12 (owner screenshot, coach calendar of a client: Mon 14 ✕, Wed 16, Fri 18): «перенёс тренировку со среды на четверг и с понедельника на среду.
// Потом свернул приложение, открыл заново, и ничего не изменилось». 1) The plans list is written to Telegram CloudStorage in the background; when the app was
// minimized before the write finished, the next start read the old list. Now an unfinished write is marked (tb_bk_pt) and the next start takes the phone copy.
// 2) The client's app asked the server only about plans from yesterday on, so the missed Monday moved to Wednesday never reached the client.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const LAT = { uk: 'Тяга верхнього блока', ru: 'Тяга верхнего блока', en: 'Lat pulldown' };

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}
// press and hold a day of the coach's client calendar, drag it onto another day (real touch, like the iPhone)
async function drag(c, from, to) {
  const A = c.locator(`#hcal .mday[data-d="${from}"]`), B = c.locator(`#hcal .mday[data-d="${to}"]`);
  await A.scrollIntoViewIfNeeded();
  const a = await A.boundingBox(), b = await B.boundingBox(), cdp = await c.context().newCDPSession(c);
  const ax = a.x + a.width / 2, ay = a.y + a.height / 2, bx = b.x + b.width / 2, by = b.y + b.height / 2, pt = (x, y) => [{ x, y, id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(ax, ay) });
  await c.waitForTimeout(1600);
  for (let k = 1; k <= 8; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(ax + (bx - ax) * k / 8, ay + (by - ay) * k / 8) }); await c.waitForTimeout(40); }
  await c.waitForTimeout(300);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await c.waitForTimeout(2500);
}

for (const [lang, other] of [['uk', 0], ['ru', 0], ['en', 0], ['uk', 1]]) {
  test(`coach drags a missed and a today's workout, minimizes before the save finishes: both moves stay and reach the client (${lang})` + (other ? ', but another device of the coach saved a newer list meanwhile' : ''), async ({ phone }) => {
    test.setTimeout(240000);
    const D = [-2, 0, 2].map(day), TMR = day(1);
    test.skip([...D, TMR].some(d => d.slice(0, 7) !== D[1].slice(0, 7)), 'the days must be in this month\'s calendar');
    // 21.12: a week that has already ended is not offered for sending (Monday and Tuesday the missed day falls into last week)
    { const mon = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); return x.toISOString().slice(0, 10); }; test.skip(mon(D[0]) !== mon(D[1]), 'the missed day must be in this week'); }
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Ан') });
    await c.open();
    const m = await phone({ first: 'Ан', un: 'an_s', lang });
    await m.open();
    await access(c, m, 'Ан');
    for (let i = 0; i < 3; i++) await H.makePlan(c, { name: 'Full ' + 'ABC'[i], who: 'Ан', date: D[i], ex: [{ n: LAT[lang], s: [[40, 10]] }] });
    await c.act('clplans', 'Ан'); await c.waitForTimeout(500);
    for (const w of await c.acts('#sheetBody [data-a=clwk2]')) {
      if (!(await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('clwk2', w.x); await c.waitForTimeout(300); }
      if ((await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('wksend', w.x); await c.waitForTimeout(2500); }
      await c.act('clplans', 'Ан'); await c.waitForTimeout(300);
    }
    await relaunch(m);
    expect((await plans(m)).filter(p => p.wsid || p.sid).map(p => p.date).sort()).toEqual(D);
    await m.goto('https://million-tracker.github.io/__blank');

    // the coach's calendar of the client; from now on CloudStorage never finishes writing the plans list (the app gets minimized)
    await c.act('close'); await c.act('clreps', 'Ан'); await c.waitForTimeout(800);
    await c.evaluate(() => { const S = Telegram.WebApp.CloudStorage, f = S.setItem.bind(S); S.setItem = (k, v, cb) => /^plans/.test(k) ? void 0 : f(k, v, cb); });
    await drag(c, D[1], TMR); // Wed → Thu
    await drag(c, D[0], D[1]); // missed Mon → Wed
    const want = { 'Full A': D[1], 'Full B': TMR, 'Full C': D[2] };
    const coach = async () => Object.fromEntries((await plans(c)).filter(p => p.who === 'Ан').map(p => [p.name, p.date]));
    expect(await coach()).toEqual(want);
    if (process.env.SHOT) await c.screenshot({ path: process.env.SHOT + '-' + lang + '-drag.png' });

    if (other) {
      // QA 16.12: Telegram Desktop of the same coach wrote a newer list to CloudStorage → it stays, the phone's unfinished copy does not overwrite it
      const keys = await c.evaluate(() => Object.keys(localStorage).filter(k => /^cs:plans/.test(k)));
      expect(keys, 'plans list in one CloudStorage key').toEqual(['cs:plans']);
      await c.evaluate(() => { const L = JSON.parse(localStorage.getItem('cs:plans')); L.forEach(p => { if (p.who) p.name += ' ·D'; }); localStorage.setItem('cs:plans', JSON.stringify(L)); });
      await relaunch(c);
      const got = (await plans(c)).filter(p => p.who === 'Ан');
      expect(got.every(p => / ·D$/.test(p.name)), 'the other device\'s list').toBe(true);
      expect(await c.evaluate(() => localStorage.getItem('tb_bk_pt'))).toBeNull();
      expect(c.errs).toEqual([]);
      return;
    }
    await relaunch(c);
    expect(await coach(), 'the moves survive a restart').toEqual(want);
    expect(await c.evaluate(() => Object.keys(localStorage).filter(k => /^cs:plans/.test(k)).map(k => localStorage.getItem(k)).join('')), 'and are written to CloudStorage again').toContain(TMR);
    await c.waitForTimeout(2000);
    expect(await c.evaluate(() => localStorage.getItem('tb_bk_pt')), 'the mark is cleared once written').toBeNull();

    await relaunch(m); await m.waitForTimeout(1500);
    expect(Object.fromEntries((await plans(m)).filter(p => p.wsid || p.sid).map(p => [p.name, p.date])), 'the client has both moves').toEqual(want);
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}
