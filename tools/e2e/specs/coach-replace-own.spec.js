// Owner 12.12: (1) a coach plan replaces the client's own plans of that day that are not done yet; done ones stay; the notice lists everything replaced.
// (2) A plan the client deleted does not come back when the same link is opened again; a new version of that plan or a new link adds it as usual.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
// days of NEXT week (Mon = 1): one «Надіслати тиждень» link holds them all, whatever day the test runs
const MON = (() => { const t = new Date(Date.now() + 2 * 3600e3); let k = 1; while (new Date(t.getTime() + k * 864e5).getUTCDay() !== 1) k++; return k; })();
const day = d => new Date(Date.now() + 2 * 3600e3 + (MON + d - 1) * 864e5).toISOString().slice(0, 10);
const EX = [{ n: 'Жим лежачи', s: [[60, 10], [60, 10]] }];
const OWN = [{ n: 'Присідання', s: [[40, 12]] }];
const notices = p => p.evaluate(() => [...document.querySelectorAll('#view .ntc')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(3500); };
const names = async p => ((await p.store('plans')) || []).filter(x => !x.who).map(x => x.name);
const SHOTS = '/tmp/ccrepl/';
// edits the saved plans of a phone (as an older version / earlier state would have left them)
const edit = (p, fn) => p.evaluate(src => { const L = JSON.parse(localStorage.getItem('cs:plans') || '[]'); new Function('L', src)(L); localStorage.setItem('cs:plans', JSON.stringify(L)); }, fn);
async function del(p, name) {
  const id = ((await p.store('plans')) || []).find(x => x.name === name && !x.who).id;
  await p.act('pedit', id); await p.waitForTimeout(400);
  await p.act('pdel'); await p.act('pdel'); await p.waitForTimeout(400);
  if (await p.evaluate(() => !document.getElementById('sheet').hidden)) await p.act('close');
}

test('coach plan replaces own undone plans of its days; done and other days stay; notice lists them all', async ({ phone, api }) => {
  test.setTimeout(240000);
  api.noInbox = true;
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Олег') });
  await c.open();
  await H.makePlan(c, { who: 'Олег', name: 'Тренер день 1', date: day(1), ex: EX });
  await H.makePlan(c, { who: 'Олег', name: 'Тренер день 2', date: day(2), ex: EX });
  const wk = (await c.acts('#sheetBody [data-a=wksend]'))[0];
  await c.act('wksend', wk.x); await c.waitForTimeout(1500);
  const link = await c.lastLink();
  expect(link).toMatch(/^x/);

  const m = await phone({ first: 'Олег', un: 'oleg_rp' });
  await m.open();
  await H.makePlan(m, { name: 'Свій ранок', date: day(1), ex: OWN });
  await H.makePlan(m, { name: 'Свій вівторок', date: day(2), ex: OWN });
  await H.makePlan(m, { name: 'Свій інший день', date: day(3), ex: OWN });
  // the editor keeps one own plan a day: two more on day 1 as older versions / the calendar could have left them (one of them done)
  await edit(m, 'const b = L.find(p => p.name === "Свій ранок"); L.push(Object.assign(JSON.parse(JSON.stringify(b)), { id: "pxa1", name: "Свій вечір" }), Object.assign(JSON.parse(JSON.stringify(b)), { id: "pxa2", name: "Свій виконаний", st: "done" }));');
  await relaunch(m);

  await m.open(link); await m.waitForTimeout(1000);
  const N = await names(m);
  expect(N).toEqual(expect.arrayContaining(['Тренер день 1', 'Тренер день 2', 'Свій виконаний', 'Свій інший день']));
  expect(N, 'own undone plans of those days are replaced').not.toEqual(expect.arrayContaining(['Свій ранок']));
  expect(N).not.toContain('Свій вечір');
  expect(N).not.toContain('Свій вівторок');
  const T = (await notices(m)).join('\n');
  expect(T).toMatch(/Замінено ваш план: /);
  for (const n of ['Свій ранок', 'Свій вечір', 'Свій вівторок']) expect(T).toContain('«' + n + '»');
  expect(T).not.toContain('Свій виконаний');
  expect(T).not.toMatch(BAD);
  await m.waitForTimeout(2200);
  await m.screenshot({ path: SHOTS + '01-notice-zamineno.png' });
  const k = await m.locator('#view .ntc [data-a=ntopen]').first().getAttribute('data-x');
  await m.act('ntopen', k); await m.waitForTimeout(400);
  const S = await m.txt('#sheetBody');
  expect(S).toMatch(/На ці дні ваші плани замінено планом тренера/);
  for (const n of ['Свій ранок', 'Свій вечір', 'Свій вівторок']) expect(S).toContain(n);
  await m.screenshot({ path: SHOTS + '02-notice-sheet.png' });
  await m.act('close');

  // both coach plans done (they move to the history): the same link again does not put them back
  for (const n of ['Тренер день 1', 'Тренер день 2']) {
    const id = ((await m.store('plans')) || []).find(x => x.name === n).id;
    await m.act('pmark', id + ':1'); await m.waitForTimeout(400); await m.act('close');
  }
  expect(await names(m)).not.toContain('Тренер день 1');
  await relaunch(m);
  await m.open(link); await m.waitForTimeout(1000);
  expect(await names(m)).not.toContain('Тренер день 1');
  expect(await names(m)).not.toContain('Тренер день 2');
  expect(await m.txt('#sheetBody')).toMatch(/Ці тренування вже виконано/);
  await m.screenshot({ path: SHOTS + '05-done-link-again.png' });
  expect((await m.acts('#sheetBody [data-a]')).map(x => x.a)).not.toContain('rdback');
  expect(await names(m), 'own done plan still there').toContain('Свій виконаний');
  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
});

test('a plan the client deleted does not come back from the same link; a new version or a new link adds it', async ({ phone, api }) => {
  test.setTimeout(300000);
  api.noInbox = true;
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Ліна') });
  await c.open();
  await H.makePlan(c, { who: 'Ліна', name: 'Тиждень А', date: day(1), ex: EX });
  await H.makePlan(c, { who: 'Ліна', name: 'Тиждень Б', date: day(2), ex: EX });
  const wk = (await c.acts('#sheetBody [data-a=wksend]'))[0];
  await c.act('wksend', wk.x); await c.waitForTimeout(1500);
  const link = await c.lastLink();
  await c.act('close');

  const m = await phone({ first: 'Ліна', un: 'lina_rd' });
  await m.open(link); await m.waitForTimeout(1000);
  expect(await names(m)).toEqual(expect.arrayContaining(['Тиждень А', 'Тиждень Б']));

  // delete one, open the same link again: it stays deleted
  await del(m, 'Тиждень Б');
  expect(await names(m)).not.toContain('Тиждень Б');
  expect((await m.store('rdl')) || [], 'tombstone synced to CloudStorage').toHaveLength(1);
  await relaunch(m);
  await m.open(link); await m.waitForTimeout(1000);
  expect(await names(m)).not.toContain('Тиждень Б');
  expect(await names(m)).toContain('Тиждень А');
  await m.act('close');

  // a plan received by an older version (no version hash): deleting it still keeps it away
  await edit(m, 'L.forEach(p => { if (p.name === "Тиждень А") delete p.rh; })');
  await relaunch(m);
  await del(m, 'Тиждень А');
  await relaunch(m);
  await m.open(link); await m.waitForTimeout(1000);
  expect((await names(m)).filter(n => /Тиждень/.test(n)), 'nothing comes back').toEqual([]);
  const S = await m.txt('#sheetBody');
  expect(S).toMatch(/Ці тренування ви видалили/);
  expect((await m.acts('#sheetBody [data-a]')).map(x => x.a)).toEqual(expect.arrayContaining(['rdback', 'close']));
  await m.screenshot({ path: SHOTS + '03-deleted-link-again.png' });
  // Telegram «Назад» closes the sheet, the app stays open
  await m.evaluate(() => Telegram.WebApp.BackButton._h.slice(-1)[0]()); await m.waitForTimeout(400);
  expect(await m.evaluate(() => document.getElementById('sheet').hidden)).toBe(true);
  expect(await m.evaluate(() => window.__closed || 0)).toBe(0);

  // the coach changes «Тиждень Б» (new version of the link): it comes back, the unchanged «Тиждень А» does not
  const pb = (await c.store('plans')).find(p => p.name === 'Тиждень Б' && p.who);
  await c.act('pswap', pb.id); await c.waitForTimeout(300);
  await c.evaluate(d => { const e = document.querySelector('#pswapd'); e.value = d; }, day(4));
  await c.act('pmovego'); await c.waitForTimeout(1500);
  await relaunch(m);
  await m.open(link); await m.waitForTimeout(1000);
  let P = ((await m.store('plans')) || []).filter(x => !x.who && /Тиждень/.test(x.name));
  expect(P.map(x => x.name + ' ' + x.date)).toEqual(['Тиждень Б ' + day(4)]);
  expect((await notices(m)).join('\n')).toMatch(/Новий план від тренера/);
  await m.act('close');

  // a new link with «Тиждень А» adds it as usual
  const pa = (await c.store('plans')).find(p => p.name === 'Тиждень А' && p.who);
  await c.act('psend', pa.id); await c.waitForTimeout(1500);
  const l2 = await c.evaluate(() => { const m = decodeURIComponent(document.getElementById('sheetBody').innerHTML).match(/startapp=([A-Za-z0-9_.-]+)/); return m && m[1]; });
  await c.act('close');
  expect(l2).not.toBe(link);
  await m.open(l2); await m.waitForTimeout(1000);
  expect(await names(m)).toEqual(expect.arrayContaining(['Тиждень А', 'Тиждень Б']));

  // «Повернути в календар» brings deleted plans back on purpose
  await del(m, 'Тиждень А');
  await relaunch(m);
  await m.open(l2); await m.waitForTimeout(1000);
  expect(await names(m)).not.toContain('Тиждень А');
  await m.act('rdback'); await m.waitForTimeout(600);
  expect(await names(m)).toContain('Тиждень А');
  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
});

test('ru/en texts of the «deleted» sheet; broken saved tombstones open', async ({ phone, api }) => {
  api.noInbox = true;
  const c = await phone({ first: 'Анна', coach: true, ls: clients('Ira') });
  await c.open();
  await H.makePlan(c, { who: 'Ira', name: 'RU план', date: day(1), ex: EX });
  const wk = (await c.acts('#sheetBody [data-a=wksend]'))[0];
  await c.act('wksend', wk.x); await c.waitForTimeout(1500);
  const link = await c.lastLink();
  for (const [lang, re] of [['ru', /Эти тренировки вы удалили/], ['en', /You deleted these workouts/]]) {
    const m = await phone({ first: 'Ira', lang, ls: { tb_rdl: '{broken', 'cs:rdl': '[1,"x"]' } });
    await m.open(link); await m.waitForTimeout(1000);
    expect(await names(m)).toContain('RU план');
    await del(m, 'RU план');
    await relaunch(m);
    await m.open(link); await m.waitForTimeout(1000);
    expect(await names(m)).not.toContain('RU план');
    expect(await m.txt('#sheetBody')).toMatch(re);
    expect(await m.txt('#sheetBody')).not.toMatch(BAD);
    await m.screenshot({ path: SHOTS + '04-deleted-' + lang + '.png' });
    expect(m.errs).toEqual([]);
  }
});
