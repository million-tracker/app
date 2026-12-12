// Owner 11.12: a coach plan reaches the client by itself — no «Додати» / «Не зараз».
// 1) Through the server inbox (client known to the server via coach access): the client opens the app WITHOUT a link and the plan is there.
// 2) Old server (no /api/inbox → 404): the link still works and opening it adds the plan at once.
// Both sides get a notice card that stays until «Закрити» (survives a restart); closing one keeps the others.
// The coach opening his own link only sees a preview — nothing lands in his own plans.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const day = d => new Date(Date.now() + 2 * 3600e3 + d * 864e5).toISOString().slice(0, 10);
const EX = [{ n: 'Жим лежачи', s: [[60, 10], [60, 10]] }];
const notices = p => p.evaluate(() => [...document.querySelectorAll('#view .ntc')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}
async function sendWeek(c, who) {
  const wk = (await c.acts('#sheetBody [data-a=wksend]'))[0];
  expect(wk, '«Надіслати тиждень»').toBeTruthy();
  const n0 = (await c.opened()).length;
  await c.act('wksend', wk.x); await c.waitForTimeout(1500);
  return (await c.opened()).length > n0; // true = the Telegram share dialog opened (link way)
}

test('inbox: the plan reaches the client without a link; notices on both sides stay until «Закрити»', async ({ phone, api }) => {
  test.setTimeout(240000); // two phones, 6 relaunches: ~85 s alone, over 120 s on a busy runner
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Максим') });
  await c.open();
  const m = await phone({ first: 'Максим', un: 'max_ib' });
  await m.open();
  await access(c, m, 'Максим');

  await H.makePlan(c, { who: 'Максим', name: 'IB тиждень', date: day(1), ex: EX });
  const shared = await sendWeek(c, 'Максим');
  expect(shared, 'delivered by the server: no share dialog').toBe(false);
  const sh = await c.txt('#sheetBody');
  expect(sh).toMatch(/План надіслано — з’явиться в клієнта, щойно клієнт відкриє Million/);
  expect((await c.acts('#sheetBody [data-a]')).map(x => x.a)).toEqual(expect.arrayContaining(['ibshare', 'close']));
  await c.screenshot({ path: '/tmp/ccinbox/01-coach-sent-inbox.png' });
  await c.act('close');

  // client opens the app normally (no start_param)
  await relaunch(m);
  const plans = await m.store('plans');
  const got = (Array.isArray(plans) ? plans : []).filter(p => p.name === 'IB тиждень' && !p.who);
  expect(got.length, 'plan added to the client calendar by itself').toBe(1);
  let N = await notices(m);
  expect(N.join('\n')).toMatch(/Новий план від тренера: Андрій\./);
  expect(N.join('\n')).toMatch(/Натисніть, щоб ознайомитися/);
  expect(N.join('\n')).not.toMatch(BAD);
  expect(await m.locator('#view .ntc [data-a=ntclose]').first().innerText()).toBe('Закрити');
  await m.screenshot({ path: '/tmp/ccinbox/02-client-notice.png' });
  expect(await m.evaluate(() => (localStorage.getItem('cs:ntf') || '').length), 'notices kept in CloudStorage').toBeGreaterThan(10);
  expect(api.kv.get('ib:' + m.uid), 'inbox emptied after ack').toEqual([]);

  // tap = the sent plan opens
  const k = await m.locator('#view .ntc [data-a=ntopen]').first().getAttribute('data-x');
  await m.act('ntopen', k); await m.waitForTimeout(500);
  expect(await m.txt('#sheetBody')).toMatch(/IB тиждень/);
  await m.screenshot({ path: '/tmp/ccinbox/03-client-plan-open.png' });
  await m.act('close');

  // a second plan → two notices, newest first; closing one keeps the other; survives a restart
  await H.makePlan(c, { who: 'Максим', name: 'IB другий', date: day(2), ex: EX });
  expect(await sendWeek(c, 'Максим')).toBe(false);
  await c.act('close');
  await relaunch(m);
  N = await notices(m);
  expect(N.length).toBe(2);
  await m.screenshot({ path: '/tmp/ccinbox/04-client-two-notices.png' });
  await relaunch(m);
  expect((await notices(m)).length, 'notices survive a restart').toBe(2);
  const k2 = await m.locator('#view .ntc [data-a=ntclose]').last().getAttribute('data-x');
  await m.act('ntclose', k2);
  expect((await notices(m)).length).toBe(1);
  await relaunch(m);
  expect((await notices(m)).length, 'closed stays closed after a restart').toBe(1);

  // coach: «План доставлено: Максим» on the coach home
  await relaunch(c);
  N = await notices(c);
  expect(N.join('\n')).toMatch(/План доставлено: Максим/);
  expect(N.join('\n')).not.toMatch(BAD);
  await c.screenshot({ path: '/tmp/ccinbox/05-coach-got.png' });
  const kc = await c.locator('#view .ntc [data-a=ntopen]').first().getAttribute('data-x');
  await c.act('ntopen', kc); await c.waitForTimeout(600);
  expect(await c.txt('#sheetBody')).toMatch(/Максим/);
  await c.act('close');
  const nc0 = (await notices(c)).length;
  await c.act('ntclose', kc);
  expect((await notices(c)).length).toBe(nc0 - 1);
  await relaunch(c);
  expect((await notices(c)).some(t => t.includes(kc)), 'coach notice stays closed').toBe(false);
  // client notices never on the coach side and the other way round
  await c.act('homeseg', 'me'); await c.waitForTimeout(300);
  expect((await notices(c)).join('\n')).not.toMatch(/План доставлено/);

  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
  expect(api.log.filter(x => x.st >= 400), 'server errors').toEqual([]);
});

test('old server (no inbox): link opens → plan added at once; coach sees «План доставлено»; own link = preview only', async ({ phone, api }) => {
  api.noInbox = true;
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Олег') });
  await c.open();
  await H.makePlan(c, { who: 'Олег', name: 'OLD посилання', date: day(1), ex: EX });
  expect(await sendWeek(c, 'Олег'), 'link way: share dialog').toBe(true);
  const link = await c.lastLink();
  expect(link).toMatch(/^x/);

  // coach opens his own link: preview, nothing added to his own plans
  const own0 = (await c.store('plans')).filter(p => !p.who).length;
  await c.open(link); await c.waitForTimeout(800);
  expect(await c.txt('#sheetBody')).toMatch(/Так план побачить клієнт/);
  expect((await c.acts('#sheetBody [data-a]')).map(x => x.a)).not.toContain('racw');
  expect((await c.store('plans')).filter(p => !p.who).length).toBe(own0);
  await c.act('close');

  const m = await phone({ first: 'Олег', un: 'oleg_old', lang: 'en' });
  await m.open(link); await m.waitForTimeout(800);
  expect((await m.acts('[data-a]')).map(x => x.a)).not.toContain('racw');
  expect((await m.store('plans')).filter(p => p.name === 'OLD посилання').length).toBe(1);
  const N = await notices(m);
  expect(N.join('\n')).toMatch(/Your coach Андрій sent a plan\./);
  expect(await m.locator('#view .ntc [data-a=ntclose]').first().innerText()).toBe('Close');
  await m.waitForTimeout(2200); await m.screenshot({ path: '/tmp/ccinbox/06-client-link-en.png' });
  // the same link again: no copy, the plan opens
  await m.open(link); await m.waitForTimeout(800);
  expect((await m.store('plans')).filter(p => p.name === 'OLD посилання').length).toBe(1);
  expect(await m.txt('#sheetBody')).toMatch(/OLD посилання/);
  await m.waitForTimeout(2500); // client sync marks the link «got» on the server

  await relaunch(c);
  expect((await notices(c)).join('\n')).toMatch(/План доставлено: Олег/);
  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
});

test('old saved data opens; ru texts', async ({ phone }) => {
  const m = await phone({ first: 'Ира', lang: 'ru', ls: { tb_ntf: '{broken', 'cs:ntf': 'null' } });
  await m.open(); await m.waitForTimeout(3500);
  expect(await notices(m)).toEqual([]);
  await m.evaluate(() => { localStorage.setItem('tb_ntf', JSON.stringify([{ k: 'p:hX', t: 'p', at: Date.now(), c: 'Анна', ids: [], m: 3, d0: '2026-12-14', d1: '2026-12-18' }])); });
  await relaunch(m);
  const N = (await notices(m)).join('\n');
  expect(N).toMatch(/Новый план от тренера: Анна\./);
  expect(N).toMatch(/Нажмите, чтобы ознакомиться/);
  expect(await m.locator('#view .ntc [data-a=ntclose]').first().innerText()).toBe('Закрыть');
  await m.screenshot({ path: '/tmp/ccinbox/07-client-notice-ru.png' });
  await m.act('ntopen', 'p:hX'); await m.waitForTimeout(300);
  expect(await m.txt('#sheetBody')).toMatch(/Этих тренировок уже нет в календаре/);
  expect(m.errs).toEqual([]);
});

test('single plan («Надіслати») through the inbox; Telegram «Назад» on the new sheets', async ({ phone, api }) => {
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Ліна') });
  await c.open();
  const m = await phone({ first: 'Ліна', un: 'lina_ib' });
  await m.open();
  await access(c, m, 'Ліна');
  await H.makePlan(c, { who: 'Ліна', name: 'IB один', date: day(3), ex: EX });
  const id = (await c.store('plans')).find(p => p.name === 'IB один').id;
  await c.act('psend', id); await c.waitForTimeout(1500);
  expect(await c.txt('#sheetBody')).toMatch(/План надіслано — з’явиться в клієнта, щойно клієнт відкриє Million/);
  expect((await c.store('plans')).find(p => p.id === id).sent, 'marked as sent').toBeTruthy();
  await c.act('close');
  await relaunch(m);
  expect((await m.store('plans')).filter(p => p.name === 'IB один' && !p.who).length).toBe(1);
  // a single plan: the notice opens the plan itself; «Назад» closes the sheet, the app stays open
  const k = await m.locator('#view .ntc [data-a=ntopen]').first().getAttribute('data-x');
  await m.act('ntopen', k); await m.waitForTimeout(400);
  expect(await m.txt('#sheetBody')).toMatch(/IB один/);
  await m.evaluate(() => Telegram.WebApp.BackButton._h.slice(-1)[0]()); await m.waitForTimeout(400);
  expect(await m.evaluate(() => document.getElementById('sheet').hidden)).toBe(true);
  expect(await m.evaluate(() => window.__closed || 0)).toBe(0);
  expect((await notices(m)).length, 'the notice stays after opening').toBe(1);
  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
  expect(api.log.filter(x => x.st >= 400)).toEqual([]);
});
