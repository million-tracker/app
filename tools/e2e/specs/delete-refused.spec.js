// 24.12 (owner's check, item 4): CloudStorage answers a removal with (null, false). Before: taken as «deleted», the record came back after a restart / on the second phone.
const { test, expect, URL0 } = require('../fixtures');
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const NT = HTML.replace('const DvL=', () => 'window.__nt=nt;window.__o=o;const DvL=');
const J = JSON.stringify, s = Date.now() - 864e5;
const LS = { 'cs:ex': J(['Жим']), 'cs:idx': J(['wx']), 'cs:w_wx': J({ id: 'wx', s, e: s + 3e6, sets: [[0, 60, 10, 0, 5]] }), 'cs:fx_2026-12-30': '{"m":{},"x":[1]}' };
const refuse = p => p.addInitScript(() => { const C = window.Telegram && Telegram.WebApp.CloudStorage; if (!C) return; for (const m of ['removeItem', 'removeItems']) { const f = C[m]; C[m] = (k, cb) => localStorage.getItem('refuse') ? void (cb && setTimeout(() => cb(null, false), 5)) : f(k, cb); } });
const queue = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('tb_q_')).map(k => k.split('_').slice(3).join('_')).sort());
const cloud = (p, k) => p.evaluate(k => localStorage.getItem('cs:' + k), k);

test('a refused deletion waits on the phone, stays deleted after a restart and is sent again', async ({ phone }) => {
  const p = await phone({ html: NT, ls: LS }); await refuse(p);
  await p.open(); await p.waitForTimeout(1500); await p.evaluate(() => window.__nt.get(['fx_2026-12-30']));
  await p.evaluate(() => { localStorage.setItem('refuse', '1'); window.__nt.del('fx_2026-12-30'); }); await p.act('delwk', 'wx'); await p.act('delwk', 'wx');
  await p.waitForTimeout(1500); expect(await queue(p)).toEqual(['fx_2026-12-30', 'w_wx']);
  await p.goto(URL0); await p.waitForTimeout(6000);
  expect(await p.evaluate(async () => [(await window.__nt.get(['fx_2026-12-30']))['fx_2026-12-30'], window.__o.hist.length])).toEqual(['', 0]);
  expect(await cloud(p, 'w_wx'), 'the cloud still refuses').not.toBeNull();
  await p.evaluate(() => localStorage.removeItem('refuse')); await p.goto(URL0);
  await expect.poll(async () => [await cloud(p, 'w_wx'), await cloud(p, 'fx_2026-12-30'), await queue(p)], { timeout: 15000 }).toEqual([null, null, []]);
  expect(p.errs).toEqual([]);
});

test('«false» for a key that is not in the cloud: the queue is empty, no endless repeats', async ({ phone }) => {
  const p = await phone({ html: NT, ls: LS }); await refuse(p);
  await p.open(); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.setItem('refuse', '1'); window.__nt.del('fx_2026-12-29'); });
  await expect.poll(() => queue(p)).toEqual([]);
});
