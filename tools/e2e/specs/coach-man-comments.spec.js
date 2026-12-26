// Bug 16.12 (owner screenshots, coach «Андрій» → client «Ан»): in «Складу сам» the coach changed the comments of the program days after sending.
// Every SECOND change was lost: the 1st change updated the sent plans, the days are «based» on those plans (bsig) and were rebuilt from them
// on the next save, so the 2nd day got its OLD comment back and the client never got the new one. Now every change stays and reaches the client.
const { test, expect } = require('../fixtures');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const OLD = { uk: 'Старий коментар', ru: 'Старый комментарий', en: 'Old comment' };
const NEW = { uk: 'Новий коментар', ru: 'Новый комментарий', en: 'New comment' };

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}
async function comment(c, d, text) {
  await c.act('gmed', String(d)); await c.waitForTimeout(500);
  const ta = c.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]');
  await ta.fill(text); await ta.dispatchEvent('input');
  await c.act('psave'); await c.waitForTimeout(700);
}
const dayComment = async (c, d) => { await c.act('gmed', String(d)); await c.waitForTimeout(400); const v = await c.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]').inputValue(); await c.act('ptplback'); await c.waitForTimeout(300); return v; };

for (const lang of ['uk', 'ru', 'en']) {
  test(`«Складу сам»: every comment change of the program days stays and reaches the client (${lang})`, async ({ phone }) => {
    test.setTimeout(300000);
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Ан') });
    await c.open();
    const m = await phone({ first: 'Ан', un: 'an_s', lang });
    await m.open();
    await access(c, m, 'Ан');

    // three days, two exercises each, a comment on the first exercise, sent to the client
    await c.act('clcardh', 'Ан'); await c.act('clgen', 'Ан'); await c.waitForTimeout(600);
    await c.act('gmode', 'man'); await c.act('gsex', 'f'); await c.waitForTimeout(400);
    for (let d = 0; d < 3; d++) {
      await c.act('gmadd', String(d)); await c.waitForTimeout(400);
      for (const p of (await c.acts('#sheetBody [data-a=gmpick]')).slice(0, 2)) await c.act('gmpick', p.x);
      await c.act('gmaddn'); await c.waitForTimeout(400);
      await comment(c, d, OLD[lang] + ' ' + (d + 1));
    }
    await c.act('gman', 'send');
    await expect.poll(() => c.txt('#sheetBody'), { timeout: 30000 }).toMatch(/Програма готова|Программа готова|Program ready/);
    await c.act('close');
    await relaunch(m);
    expect((await plans(m)).filter(p => p.wsid).map(p => p.items[0].c)).toEqual([1, 2, 3].map(d => OLD[lang] + ' ' + d));

    // the coach opens the program again and changes all three comments one after another
    await c.act('clcardh', 'Ан'); await c.act('clgen', 'Ан'); await c.waitForTimeout(800);
    for (let d = 0; d < 3; d++) await comment(c, d, NEW[lang] + ' ' + (d + 1));
    if (process.env.SHOT) { await c.act('gmed', '1'); await c.waitForTimeout(400); await c.screenshot({ path: process.env.SHOT + '-' + lang + '-day2.png' }); await c.act('ptplback'); }
    for (let d = 0; d < 3; d++) expect(await dayComment(c, d), 'day ' + (d + 1) + ' keeps the new comment').toBe(NEW[lang] + ' ' + (d + 1));
    const cp = (await plans(c)).filter(p => p.who === 'Ан').sort((a, b) => a.date < b.date ? -1 : 1);
    expect(cp.map(p => p.items[0].c), 'coach plans have the new comments').toEqual([1, 2, 3].map(d => NEW[lang] + ' ' + d));
    expect(cp.some(p => p.chg), 'all changes delivered').toBe(false);
    await c.act('close');

    // the client gets all three without a new link
    await relaunch(m); await m.waitForTimeout(1500);
    expect((await plans(m)).filter(p => p.wsid).map(p => p.items[0].c), 'client has the new comments').toEqual([1, 2, 3].map(d => NEW[lang] + ' ' + d));
    // the coach's client card still shows the plans
    await c.act('clcardh', 'Ан'); await c.waitForTimeout(800);
    // the tile counts all of them; the line under the calendar only those of the shown month (26.12: the third day is in January)
    expect(await c.txt('#sheetBody')).toMatch(/(Заплановані|Запланированные|Planned)\s+3 /);
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}
