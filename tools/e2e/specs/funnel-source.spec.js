// Owner 16.12: the server keeps the first channel label (?start=<label> in the bot, ?startapp=<label> in the mini app) and the
// funnel steps the app reports as one number (fn bits: 1 program, 2 first workout, 4 macros, 8 second, 16 third; coach 32 client,
// 64 client program, 128 plan sent, 256 progress access, 512 first report, 1024 profile). The app must not read a channel label as
// one of its own links (seo → plan «s…», collab_… → coach link «c…»), and sends fn only when a new step appears.
const { test, expect } = require('../fixtures');
const day = (d) => { const t = new Date(Date.now() + d * 864e5); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };

for (const [lang, err] of [['uk', /Не вдалося|Посилання застаріло/], ['ru', /Не удалось|Ссылка устарела/], ['en', /Couldn’t|Could not|link is out of date/i]]) {
  test('channel labels in ?startapp= open the app normally (' + lang + ')', async ({ phone, api }) => {
    test.setTimeout(120000);
    for (const sp of ['seo', 'collab_anna', 'ig_coach', 'olx', 'tg_channel']) {
      const p = await phone({ lang });
      await p.open(sp); await p.waitForTimeout(1200);
      const sheet = await p.locator('#sheetBody').innerText().catch(() => '');
      expect(sheet, sp).not.toMatch(err);
      expect(api.log.filter(x => x.uid === p.uid && /mplan\/get|share\/get/.test(x.p)), sp).toEqual([]);
      expect(p.errs, sp).toEqual([]);
      if (sp === 'seo' && lang === 'uk') await p.screenshot({ path: test.info().outputPath('startapp-seo-uk.png') });
    }
  });
}

test('funnel steps: sent once when a new step appears, not again', async ({ phone, api }) => {
  test.setTimeout(120000);
  const it = [{ x: 0, s: [[16, 10], [16, 10]] }];
  const plans = [{ id: 'p' + Date.now().toString(36), date: day(1), name: 'Своя', items: it },
    { id: 'p' + (Date.now() + 1).toString(36), who: 'Аня', date: day(2), name: 'Ноги', items: it, sent: 1 }];
  const p = await phone({ ls: { 'cs:plans': JSON.stringify(plans), 'cs:cl': JSON.stringify([{ n: 'Аня', at: Date.now() - 864e5 }]) } });
  await p.open(); await p.waitForTimeout(6500);
  const sent = () => api.log.filter(x => x.uid === p.uid && x.fn);
  expect(sent().map(x => x.fn)).toEqual([1 | 32 | 64 | 128]);
  expect(await p.evaluate(() => localStorage.getItem('tb_fn'))).toBe(String(1 | 32 | 64 | 128));
  await p.open(); await p.waitForTimeout(6500);
  expect(sent().length, 'no new step → nothing sent').toBe(1);
  expect(p.errs).toEqual([]);
});

test('funnel steps: nothing is sent without own data', async ({ phone, api }) => {
  test.setTimeout(60000);
  const p = await phone({});
  await p.open(); await p.waitForTimeout(6500);
  expect(api.log.filter(x => x.uid === p.uid && x.fn)).toEqual([]);
  expect(p.errs).toEqual([]);
});
