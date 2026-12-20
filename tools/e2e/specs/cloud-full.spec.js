// 20.12 (a coach's client vanished): Telegram CloudStorage refused every write for days — the store was full of orphan chunks of `plans`
// (Telegram keeps ≤1024 keys per user; orphan generations of plans/cl were never removed) — so every restart loaded the old cloud copy:
// a client added in the meantime and her plans were gone. Now a write that gives up reports the reason to /api/err, removes the orphan
// chunks (os(1)) and writes the key again; the coach keeps the new client after a restart, and «Знайти втрачені плани» is offered.
const { test, expect } = require('../fixtures');

test('CloudStorage full of orphan chunks: the write is retried after cleanup, the new client survives a restart', async ({ phone, api }) => {
  test.setTimeout(240000);
  // tb_house: today's daily cleanup already ran (it would remove the orphans before any write fails)
  const ls = { 'cs:cl': JSON.stringify([{ n: 'Аня', at: Date.now() - 864e5 }]), tb_house: '9999-12-31' };
  for (let i = 0; i < 1030; i++) ls['cs:plans__zz' + (i % 7) + 'ab_' + i] = 'x';
  const c = await phone({ first: 'Марія', coach: true, ls });
  const errs = []; c.on('pageerror', e => errs.push(e.message));
  // Telegram's limit: no write at all while the store holds 1024 keys or more
  await c.addInitScript(() => {
    const t = setInterval(() => {
      const CS = window.Telegram && Telegram.WebApp && Telegram.WebApp.CloudStorage; if (!CS || CS.__full) return;
      const set = CS.setItem.bind(CS); CS.__full = 1; clearInterval(t);
      CS.setItem = (k, v, cb) => Object.keys(localStorage).filter(x => x.startsWith('cs:')).length >= 1024 ? setTimeout(() => cb && cb('STORAGE_KEYS_TOO_MUCH', false), 20) : set(k, v, cb);
    }, 1);
  });
  await c.open(); await c.waitForTimeout(3000);
  await c.act('cladd'); await c.waitForTimeout(400);
  await c.locator('#cln').fill('Ілонка'); await c.act('clsave');
  // ss gives up after its retries (~1 min), then os(1) cleans up and writes again
  await expect.poll(() => c.evaluate(() => (localStorage.getItem('cs:cl') || '').includes('Ілонка')), { timeout: 150000, intervals: [3000] }).toBe(true);
  const keys = await c.evaluate(() => Object.keys(localStorage).filter(x => x.startsWith('cs:plans__zz')).length);
  expect(keys, 'orphan chunks removed').toBe(0);
  await c.waitForTimeout(4000);
  const rep = (api.err || []).map(x => x.m).join('\n');
  expect(rep).toMatch(/cloud-save STORAGE_KEYS_TOO_MUCH keys \d+/);
  await c.goto('https://million-tracker.github.io/app/'); await c.waitForTimeout(4500);
  expect(await c.evaluate(() => window.__ci.we())).toContain('Ілонка');
  expect(await c.txt('#view')).toMatch(/Million поищет|Million пошукає|Million will look/);
  await c.screenshot({ path: '/tmp/cloudfull/1-coach-after-restart-uk.png' });
  expect(errs).toEqual([]);
});
