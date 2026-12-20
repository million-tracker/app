// Owner 21.12: coaches' saves stopped after sending plans. Telegram minimizes the mini app when the share window opens; a CloudStorage
// write still running was cut there and left orphan chunks until the store hit 1024 keys. Now the share window waits for the write (≤4 s).
const { test, expect } = require('../fixtures');
const H = require('../helpers');
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);

for (const ms of [2000, 0]) test(`the share window opens only after the plans list is written (write takes ${ms ? ms / 1000 + ' s' : 'forever'})`, async ({ phone }) => {
  test.setTimeout(120000);
  const c = await phone({ first: 'Андрій', coach: true, ls: clients('Ан') });
  await c.open();
  await H.makePlan(c, { name: 'Full A', who: 'Ан', date: day(1), ex: [{ n: 'Присідання', s: [[40, 10]] }] });
  await c.waitForTimeout(1500);
  // CloudStorage answers the plans write late (or never); every open of a link records whether a plans write was still running
  await c.evaluate(ms => {
    const S = Telegram.WebApp.CloudStorage, f = S.setItem.bind(S); window.__pend = 0; window.__at = [];
    S.setItem = (k, v, cb) => { if (!/^plans/.test(k)) return f(k, v, cb); window.__pend++; if (ms) setTimeout(() => { window.__pend--; f(k, v, cb); }, ms); };
    const W = Telegram.WebApp, o = W.openTelegramLink.bind(W); W.openTelegramLink = x => { window.__at.push([window.__pend, Date.now()]); o(x); };
  }, ms);
  const wk = (await c.acts('[data-a=wksend]'))[0] || (await (async () => { await c.act('clplans', 'Ан'); await c.waitForTimeout(500); return (await c.acts('#sheetBody [data-a=wksend]'))[0]; })());
  expect(wk, 'send week button').toBeTruthy();
  const t0 = await c.evaluate(() => Date.now());
  await c.act('wksend', wk.x);
  if (process.env.SHOT && ms) { await c.waitForTimeout(700); await c.screenshot({ path: process.env.SHOT + '-saving.png' }); }
  await expect.poll(() => c.evaluate(() => window.__at.length), { timeout: 15000 }).toBeGreaterThan(0);
  const [pend, at] = (await c.evaluate(() => window.__at))[0];
  if (ms) expect(pend, 'no plans write running when the share window opens').toBe(0);
  else expect(at - t0, 'a write that never finishes holds the window at most ~4 s').toBeLessThan(9000);
  expect(c.errs).toEqual([]);
});
