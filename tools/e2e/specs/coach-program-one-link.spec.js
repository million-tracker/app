// Owner 16.12: «Одна ссылка с программой». A «Million складе» program goes to a client as ONE link for the whole program
// (15.12 it went workout by workout: the client's chat filled with identical messages). With the inbox: one bot message, no share dialog;
// without the inbox: the share dialog with one link. The client gets every workout and one notice card.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}
async function program(c, who, weeks) {
  await c.act('clcardh', who); await c.act('clgen', who); await c.waitForTimeout(600);
  await c.act('gsex', 'm'); await c.act('glvl', '0'); await c.act('ggoal', 'mass'); await c.act('gweeks', String(weeks));
  await c.act('gst', H.today()); await c.act('gshow'); await c.waitForTimeout(500);
  return +((await c.txt('#sheetBody [data-a=gmake]')).match(/(\d+)/) || [])[1];
}

for (const lang of ['uk', 'ru', 'en']) {
  test(`program to a client: one link and one bot message for the whole program (${lang})`, async ({ phone, api }) => {
    test.setTimeout(180000);
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Максим') });
    await c.open();
    const m = await phone({ first: 'Максим', un: 'max_ps' });
    await m.open();
    await access(c, m, 'Максим');

    const n = await program(c, 'Максим', 3);
    expect(n, 'workouts in the program').toBeGreaterThan(1);
    const o0 = (await c.opened()).length;
    await c.act('gmake', 'send');
    await expect.poll(() => c.txt('#sheetBody'), { timeout: 30000 }).toMatch(/Програма готова|Программа готова|Program ready/);
    await c.waitForTimeout(500);
    const sh = await c.txt('#sheetBody');
    expect(sh).not.toMatch(BAD);
    expect(sh).not.toMatch(/окремо|отдельно|separately/);
    expect((await c.opened()).length, 'no share dialog').toBe(o0);
    await c.screenshot({ path: `/tmp/progone/coach-sent-${lang}.png` });

    const bot = (api.bot || []).filter(x => x.k === 'plan');
    expect(bot.length, 'one bot message for the program').toBe(1);
    expect(bot[0].id[0]).toBe('x');
    const v = api.kv.get('mp:' + bot[0].id.slice(1));
    expect(v.plan.k).toBe('w');
    const cp = (await plans(c)).filter(p => p.who === 'Максим');
    expect(cp.length).toBe(n);
    expect(new Set(cp.map(p => p.wsid)).size, 'one link for all').toBe(1);
    expect(cp.every(p => p.sent)).toBe(true);
    await c.act('close');

    // the client opens Million without a link: all workouts are there, one notice card
    await relaunch(m);
    const got = (await plans(m)).filter(p => !p.who && p.wsid);
    expect(got.length, 'every workout in the client calendar').toBe(n);
    const N = await m.evaluate(() => [...document.querySelectorAll('#view .ntc')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
    expect(N.length, 'one notice card').toBe(1);
    expect(N[0]).toMatch(new RegExp(n + ' (трен\\.|workouts)'));
    await m.screenshot({ path: `/tmp/progone/client-${lang}.png` });
    expect((api.bot || []).filter(x => x.k === 'got').length, 'one «delivered» bot message to the coach').toBe(1);
    await relaunch(c);
    const C = await c.evaluate(() => [...document.querySelectorAll('#view .ntc')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
    expect(C.filter(t => /План доставлен|Plan delivered/.test(t)).length, 'one delivered card').toBe(1);
    expect(c.errs).toEqual([]);
    expect(m.errs).toEqual([]);
    expect(api.log.filter(x => x.st >= 400), 'server errors').toEqual([]);
  });
}

test('program to a client without inbox: one link for the whole program, as before', async ({ phone, api }) => {
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Ольга') });
  await c.open();
  const n = await program(c, 'Ольга', 3);
  await c.act('gmake', 'send'); await c.waitForTimeout(2500);
  expect(await c.lastLink(), 'share dialog with one link').toBeTruthy();
  expect((api.bot || []).length).toBe(0);
  const cp = (await plans(c)).filter(p => p.who === 'Ольга');
  expect(cp.length).toBe(n);
  expect(new Set(cp.map(p => p.wsid)).size, 'one link for all').toBe(1);
  expect(c.errs).toEqual([]);
});
