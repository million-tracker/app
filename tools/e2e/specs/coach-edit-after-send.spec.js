// Bug 16.12 (owner screenshots, coach «Андрій» → client «Ан»): the coach sent a program, the client opened Million (the plans came in by themselves),
// then the coach changed the comments. The client kept the OLD comments for good: her app compared only exercises and sets of the new version
// with what she had received (co), took a comment-only change as «unchanged» and remembered it as seen (ck). Now the whole coach version is compared (rh).
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const NEW = { uk: 'Лікті ближче до корпусу, пауза внизу 2 с', ru: 'Локти ближе к корпусу, пауза внизу 2 с', en: 'Elbows close to the body, 2 s pause at the bottom' };

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}

for (const lang of ['uk', 'ru', 'en']) {
  test(`coach changes comments after sending: the client gets the new comments (${lang})`, async ({ phone, api }) => {
    test.setTimeout(240000);
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Ан') });
    await c.open();
    const m = await phone({ first: 'Ан', un: 'an_s', lang });
    await m.open();
    await access(c, m, 'Ан');
    await c.act('clcardh', 'Ан'); await c.act('clgen', 'Ан'); await c.waitForTimeout(600);
    await c.act('gsex', 'f'); await c.act('glvl', '0'); await c.act('ggoal', 'mass'); await c.act('gweeks', '1');
    await c.act('gst', H.today()); await c.act('gshow'); await c.waitForTimeout(500);
    await c.act('gmake', 'send');
    await expect.poll(() => c.txt('#sheetBody'), { timeout: 30000 }).toMatch(/Програма готова|Программа готова|Program ready/);
    await c.act('close');

    // the client opens Million right away: the program comes in by itself; on a slow phone network she closes Million
    // before the check for newer versions (/api/mplan/many) answers
    api.slow = { '/api/mplan/many': 9000 };
    await relaunch(m); await m.waitForTimeout(1000);
    api.slow = null;
    const got = (await plans(m)).filter(p => !p.who && p.wsid);
    expect(got.length, 'program received').toBeGreaterThan(1);
    await m.goto('https://million-tracker.github.io/__blank');

    // then the coach changes the comment of the first exercise in the 2nd workout and the workout name of the 3rd stays
    const P = (await plans(c)).filter(p => p.who === 'Ан').sort((a, b) => a.date < b.date ? -1 : 1);
    const fp = P[1];
    await c.act('pedit', fp.id); await c.waitForTimeout(800);
    const ta = c.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]');
    await ta.fill(NEW[lang]); await ta.dispatchEvent('input');
    await c.act('psave'); await c.waitForTimeout(2500);
    const cp = (await plans(c)).find(p => p.id === fp.id);
    expect(cp.items[0].c).toBe(NEW[lang]);
    expect(cp.chg, 'change delivered to the server').toBeFalsy();

    // the client opens Million again: the new comment is there, the other workouts keep theirs
    await relaunch(m); await m.waitForTimeout(1500);
    const after = (await plans(m)).filter(p => !p.who && p.wsid);
    const mine = after.find(p => p.cpid === fp.id);
    expect(mine && mine.items[0].c, 'the client has the new comment').toBe(NEW[lang]);
    for (const q of P.filter(q => q.id !== fp.id)) {
      const x = after.find(p => p.cpid === q.id);
      expect(x && x.items[0].c, 'other workouts keep their comment').toBe(q.items[0].c);
    }
    // and keeps it after another start (not overwritten back)
    await relaunch(m);
    expect((await plans(m)).find(p => p.cpid === fp.id).items[0].c).toBe(NEW[lang]);
    await m.act('pview', mine.id); await m.waitForTimeout(800);
    expect(await m.txt('#sheetBody')).toContain(NEW[lang]);
    await m.screenshot({ path: `/tmp/editsend/client-${lang}.png` });
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}
