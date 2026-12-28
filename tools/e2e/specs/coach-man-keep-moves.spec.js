// Owner 16.12 («Да»): the coach moved workouts of a «Складу сам» program in the calendar (Wed → Thu, Mon → Wed), then saved / sent the program again.
// Before, the second save laid the whole program out again on Mon / Wed / Fri and the moves were lost. Now the moves stay while the weekdays stay
// the same; when the coach changes the weekdays, the program is laid out again.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const wday = d => (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7;
const plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const mine = async c => (await plans(c)).filter(p => p.who === 'Ан').sort((a, b) => a.date < b.date ? -1 : 1);

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}
async function move(c, id, date) {
  await c.act('pedit', id); await c.waitForTimeout(600);
  await H.setDate(c, date);
  await c.act('psave'); await c.waitForTimeout(1500);
}
async function save(c) {
  await c.act('clcardh', 'Ан'); await c.act('clgen', 'Ан'); await c.waitForTimeout(800);
}
async function send(c) {
  await c.act('gman', 'send');
  await expect.poll(() => c.txt('#sheetBody'), { timeout: 30000 }).toMatch(/Програма готова|Программа готова|Program ready/);
}

for (const lang of ['uk', 'ru', 'en']) {
  test(`«Складу сам»: a repeated save keeps the coach's moves, new weekdays lay it out again (${lang})`, async ({ phone }) => {
    test.setTimeout(300000);
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Ан') });
    await c.open();
    const m = await phone({ first: 'Ан', un: 'an_s', lang });
    await m.open();
    await access(c, m, 'Ан');

    await save(c);
    await c.act('gmode', 'man'); await c.act('gsex', 'f'); await c.act('gweeks', '3'); await c.waitForTimeout(400);
    for (let d = 0; d < 3; d++) {
      await c.act('gmadd', String(d)); await c.waitForTimeout(400);
      for (const p of (await c.acts('#sheetBody [data-a=gmpick]')).slice(0, 2)) await c.act('gmpick', p.x);
      await c.act('gmaddn'); await c.waitForTimeout(400);
    }
    const wdOn = () => c.evaluate(() => [...document.querySelectorAll('#sheetBody [data-a=gwd][aria-pressed=true]')].map(b => b.dataset.x).join(','));
    expect(await wdOn()).toBe('0,2,4');
    await send(c); await c.act('close');
    let cp = await mine(c);
    expect(cp.length).toBeGreaterThan(3);
    // a week whose Mon and Wed are both ahead: Wed → Thu, then Mon → Wed
    const today = await c.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
    const mon = cp.find(p => p.date > today && wday(p.date) === 0 && cp.some(x => x.date === plus(p.date, 2)));
    expect(mon, 'a Mon / Wed week ahead').toBeTruthy();
    const wed = cp.find(p => p.date === plus(mon.date, 2)), THU = plus(mon.date, 3), WED = wed.date;
    await move(c, wed.id, THU);
    await move(c, mon.id, WED);
    const names = { [WED]: mon.name, [THU]: wed.name };

    // same weekdays: save and send again → the moves stay, the coach sees «moves kept: 2»
    await save(c);
    await send(c);
    expect(await c.txt('#toast')).toMatch(/(Збережено ваші перенесення|Сохранены ваши переносы|Your moves kept): 2/);
    if (process.env.SHOT) await c.screenshot({ path: process.env.SHOT + '-' + lang + '-saved.png' });
    await c.act('close');
    cp = await mine(c);
    expect(cp.find(p => p.date === mon.date), 'Mon stays empty').toBeFalsy();
    expect(cp.find(p => p.date === WED).name).toBe(names[WED]);
    expect(cp.find(p => p.date === THU).name).toBe(names[THU]);
    await relaunch(m); await m.waitForTimeout(1500);
    const got = (await plans(m)).filter(p => p.wsid);
    expect(got.map(p => p.date).sort(), 'the client has the same days').toEqual(cp.map(p => p.date).sort());

    // new weekdays (Fri → Sat): laid out again, nothing on Thu, nothing kept
    await save(c);
    expect(await wdOn()).toBe('0,2,4');
    await c.act('gwd', '4'); await c.act('gwd', '5'); await c.waitForTimeout(300);
    await send(c);
    expect(await c.txt('#toast')).not.toMatch(/Збережено ваші перенесення|Сохранены ваши переносы|Your moves kept/);
    await c.act('close');
    cp = await mine(c);
    expect(cp.filter(p => p.date > today).every(p => [0, 2, 5].includes(wday(p.date))), 'Mon / Wed / Sat only').toBe(true);
    expect(cp.find(p => p.date === mon.date), 'Mon back').toBeTruthy();
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}

for (const past of [1, 3])
test(`«Складу сам»: a workout moved in the first week past ${past === 1 ? 'the next one' : 'the same one of week 2'} keeps its place after a repeated save`, async ({ phone }) => {
  test.setTimeout(200000);
  const c = await phone({ first: 'Андрій', coach: true, lang: 'uk', ls: clients('Ан') });
  await c.open();
  await save(c);
  await c.act('gmode', 'man'); await c.act('gsex', 'f'); await c.act('gweeks', '3'); await c.waitForTimeout(400);
  for (let d = 0; d < 3; d++) {
    await c.act('gmadd', String(d)); await c.waitForTimeout(400);
    for (const p of (await c.acts('#sheetBody [data-a=gmpick]')).slice(d * 2, d * 2 + 2)) await c.act('gmpick', p.x);
    await c.act('gmaddn'); await c.waitForTimeout(400);
  }
  const done = () => expect.poll(() => c.txt('#sheetBody'), { timeout: 30000 }).toMatch(/Програма готова/);
  await c.act('gman'); await done(); await c.act('close');
  const by = (a, b) => (a.date < b.date ? -1 : 1), a = (await mine(c)).sort(by);
  await move(c, a[0].id, plus(a[past].date, 1));
  const want = (await mine(c)).sort(by).map(p => [p.date, p.name, p.items.map(e => e.x)]);
  await save(c);
  expect(await c.evaluate(() => [...document.querySelectorAll('#sheetBody [data-a=gwd][aria-pressed=true]')].map(b => b.dataset.x).join(','))).toBe('0,2,4');
  await c.act('gman'); await done();
  expect(await c.txt('#toast')).toMatch(/Збережено ваші перенесення: 1/);
  await c.act('close');
  expect((await mine(c)).sort(by).map(p => [p.date, p.name, p.items.map(e => e.x)])).toEqual(want);
});
