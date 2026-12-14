// Owner 14.12: the client card said «Доступ відкрито · 19 год тому» for access opened a month ago — that was the time of the client's
// last snapshot update. Now the chip shows the date access was first opened (t0 from /api/share/get); an old server without t0 → no time.
const { test, expect } = require('../fixtures');
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });

test('client card: «Доступ відкрито з <дата>» = first opening, not the last update', async ({ phone, api }) => {
  test.setTimeout(120000);
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Тарас') });
  await c.open();
  await c.act('clcardh', 'Тарас'); await c.act('shask', 'Тарас'); await c.waitForTimeout(800);
  const m = await phone({ first: 'Тарас', un: 'taras_t' });
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(800);
  // access was opened 40 days ago, the client updated it 19 hours ago
  const sht = [...api.kv.entries()].find(([k]) => k.startsWith('sht:'))[1];
  sht.t0 = Math.floor(Date.now() / 1000) - 40 * 86400; sht.snap.at = Date.now() - 19 * 3600e3;
  const want = await c.evaluate(t => { const d = new Date(t * 1e3); return d.getDate() + ' '; }, sht.t0);
  await c.open(); await c.waitForTimeout(2500);
  await c.act('clcardh', 'Тарас'); await c.waitForTimeout(600);
  const chip = (await c.locator('#sheetBody .clacc.on').innerText()).trim();
  expect(chip).toMatch(/^Доступ відкрито з /);
  expect(chip).toContain(want);
  expect(chip).not.toMatch(/тому/);
  await c.screenshot({ path: test.info().outputPath('card-uk.png') });

  // server before 14.12: no t0 → just «Доступ відкрито»
  api.noT0 = true;
  await c.open(); await c.waitForTimeout(2500);
  await c.act('clcardh', 'Тарас'); await c.waitForTimeout(600);
  expect((await c.locator('#sheetBody .clacc.on').innerText()).trim()).toBe('Доступ відкрито');
});

for (const [lang, re] of [['ru', /^Доступ открыт с \d+ \S+/], ['en', /^Access open since \d+ \S+/]]) {
  test('client card chip in ' + lang, async ({ phone }) => {
    test.setTimeout(120000);
    const c = await phone({ first: 'Andrii', coach: true, lang, ls: clients('Taras') });
    await c.open();
    await c.act('clcardh', 'Taras'); await c.act('shask', 'Taras'); await c.waitForTimeout(800);
    const m = await phone({ first: 'Taras', un: 'taras_t', lang });
    await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
    await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(800);
    await c.open(); await c.waitForTimeout(2500);
    await c.act('clcardh', 'Taras'); await c.waitForTimeout(600);
    const chip = c.locator('#sheetBody .clacc.on');
    expect((await chip.innerText()).trim()).toMatch(re);
    const b = await chip.boundingBox(); expect(b.x + b.width).toBeLessThanOrEqual(390);
    await c.screenshot({ path: test.info().outputPath('card-' + lang + '.png') });
  });
}
