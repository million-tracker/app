// Bug 16.12 (owner: Mon / Wed / Fri, «Со среды на четверг, с понедельника на среду»): the coach moved two sent workouts, the client's app got both
// moves in one update and checked Mon → Wed against the Wed workout BEFORE that one moved to Thu: «you already have a plan that day», Mon stayed.
// The coach saw Wed / Thu / Fri, the client Mon / Thu / Fri. A workout of the same update that moves away now frees its day.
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
async function move(c, id, date) {
  await c.act('pedit', id); await c.waitForTimeout(600);
  await H.setDate(c, date);
  await c.act('psave'); await c.waitForTimeout(2000);
}

for (const [lang, own] of [['uk', 0], ['ru', 0], ['en', 0], ['uk', 1]]) {
  test(`coach moves two workouts one onto the other's day: the client gets both moves (${lang})` + (own ? ', but Thu has her own plan' : ''), async ({ phone }) => {
    test.setTimeout(240000);
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Ан') });
    await c.open();
    const m = await phone({ first: 'Ан', un: 'an_s', lang });
    await m.open();
    await access(c, m, 'Ан');
    // «Mon / Wed / Fri» of next week (one week link), Thu = the 4th day
    const k = 7 - (new Date(day(0) + 'T12:00:00Z').getUTCDay() + 6) % 7, D = [k, k + 2, k + 4].map(day), THU = day(k + 3), N = ['A', 'B', 'C'];
    for (let i = 0; i < 3; i++) await H.makePlan(c, { name: 'Full ' + N[i], who: 'Ан', date: D[i], ex: [{ n: LAT[lang], s: [[40, 10], [40, 10]] }] });
    await c.act('clplans', 'Ан'); await c.waitForTimeout(500);
    for (const w of await c.acts('#sheetBody [data-a=clwk2]')) {
      if (!(await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('clwk2', w.x); await c.waitForTimeout(300); }
      if ((await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('wksend', w.x); await c.waitForTimeout(2500); }
      await c.act('clplans', 'Ан'); await c.waitForTimeout(300);
    }
    await relaunch(m);
    expect((await plans(m)).filter(p => p.wsid).map(p => p.date).sort()).toEqual(D);
    // QA 16.12: her own plan on Thu blocks Wed → Thu, so Wed stays taken and Mon must stay too (not two workouts on Wed)
    if (own) { await m.act('tab', 'train'); await H.makePlan(m, { name: 'Мій план', date: THU, ex: [{ n: LAT[lang], s: [[30, 10]] }] }); }
    await m.goto('https://million-tracker.github.io/__blank'); // the client is away while the coach moves both

    const cp = (await plans(c)).filter(p => p.who === 'Ан').sort((a, b) => a.date < b.date ? -1 : 1);
    await move(c, cp[1].id, THU); // Wed → Thu
    await move(c, cp[0].id, D[1]);   // Mon → Wed
    const after = (await plans(c)).filter(p => p.who === 'Ан');
    expect(after.map(p => p.date).sort()).toEqual([D[1], THU, D[2]]);
    expect(after.some(p => p.chg), 'both moves sent').toBe(false);

    await relaunch(m); await m.waitForTimeout(1500);
    const got = (await plans(m)).filter(p => p.wsid);
    if (own) {
      expect(Object.fromEntries(got.map(p => [p.name, p.date])), 'blocked moves keep their days').toEqual({ 'Full A': D[0], 'Full B': D[1], 'Full C': D[2] });
      expect((await plans(m)).find(p => p.name === 'Мій план').date).toBe(THU);
      expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
      return;
    }
    expect(Object.fromEntries(got.map(p => [p.name, p.date])), 'the client has the coach\'s days').toEqual({ 'Full A': D[1], 'Full B': THU, 'Full C': D[2] });
    expect(got.some(p => p.cfd), 'no «you already have a plan that day»').toBe(false);
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}
