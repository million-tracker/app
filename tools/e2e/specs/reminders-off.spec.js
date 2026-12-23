// Owner 23.12 «{"ok":true,"off":true} проверить на ошибки»: the server took the request, but messages to this person are off (switched off in the bot, or nm = the bot can't write).
const { test, expect } = require('../fixtures');
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const NOTE = {
  uk: { off: 'Нагадування вимкнено в боті', nm: 'Бот не може вам написати', on: 'Нагадаю о 18:15' },
  ru: { off: 'Напоминания выключены в боте', nm: 'Бот не может вам написать', on: 'Напомню в 18:15' },
  en: { off: 'Reminders are off in the bot', nm: 'The bot can’t message you', on: '18:15' },
};
const ls = () => ({
  'cs:ex': JSON.stringify(['Жим лежачи']), 'cs:cfg': JSON.stringify({ demo: false }), 'cs:wa': '1',
  'cs:plans': JSON.stringify([1, 3].map(n => ({ id: 'pl' + n, name: 'День ' + n, date: day(n), items: [{ x: 0, s: [[60, 8], [60, 8]] }] }))),
  'cs:idx': '["h1"]', 'cs:w_h1': JSON.stringify({ id: 'h1', s: Date.now() - 864e5, e: Date.now() - 864e5 + 36e5, sets: [[0, 60, 8, 0, 60]] }),
});
// a small stand-in of the two endpoints and the switches: s = {remOff, tipOff, nm, remV, tipV}, rem / tip = what the server keeps
function wire(api, s) {
  const h = api.handle; Object.assign(api, { s, rem: null, tip: null, calls: [] });
  api.handle = (p, b, u) => {
    if (p === '/api/status' && b.wa) Object.assign(s, { nm: 0, remV: 101, tipV: 101 });
    if (p === '/api/status') return { ...h(p, b, u), tipOff: !!s.tipOff, remOff: !!s.remOff, ...(s.old ? {} : { nm: s.nm || 0, remV: s.remV || 0, tipV: s.tipV || 0 }) };
    const k = p === '/api/remind' ? 'rem' : p === '/api/tip' ? 'tip' : ''; if (!k) return h(p, b, u);
    api.calls.push(k);
    if (s[k + 'Off'] || s.nm) { api[k] = null; return { ok: true, off: true, ...(s[k + 'Off'] || s.old ? {} : { nm: 1 }) }; }
    api[k] = b.cancel ? null : b; return { ok: true };
  };
  api.press = on => { for (const k of ['rem', 'tip']) { s[k + 'Off'] = !on; s[k + 'V'] = (s[k + 'V'] || 100) + 1; if (!on) api[k] = null; } };
}
// every toast of the page (the text stays in #toast after it is gone)
const toasts = p => p.evaluate(() => { window.__t = []; new MutationObserver(() => { const e = document.querySelector('#toast'); e && window.__t.push(e.textContent); }).observe(document.body, { childList: true, characterData: true, subtree: true }); });
const seen = p => p.evaluate(() => window.__t.join('|'));

for (const lang of ['uk', 'ru', 'en'])
  for (const [k, s] of [['off', { remOff: true }], ['nm', { nm: 1 }], ['late', { nm: 1, late: 1 }]])
    test(`reminders are off (${k}): no «I will remind you», the note says why, ${lang}`, async ({ phone, api }) => {
      wire(api, { ...s, ...(s.late ? { nm: 0 } : {}) });
      const p = await phone({ lang, ls: ls() }); await p.open(); s.late && (api.s.nm = 1); // late = the app learns it only from the answer
      await toasts(p); await p.act('rmset'); await p.act('rmt', '19:00'); await p.waitForTimeout(700);
      expect(await seen(p)).not.toContain(NOTE[lang].on);
      expect(await p.txt('#rmb .rms')).toContain(NOTE[lang][k === 'off' ? 'off' : 'nm']);
      if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/nagaduvannia-' + k + '-' + lang + '.png' });
      if (k !== 'off') { await p.locator('#rmb [data-a=rmbot]').click(); expect(await p.opened()).toContain('https://t.me/set_tracker_bot'); }
      expect(api.rem).toBeNull(); expect(p.errs).toEqual([]);
    });

test('reminders are on: the toast comes after the answer; the bot is started again while the sheet is open → the list goes out', async ({ phone, api }) => {
  wire(api, {}); const p = await phone({ ls: ls() }); await p.open(); await toasts(p); await p.act('rmset'); await p.act('rmt', '19:00'); await p.waitForTimeout(500);
  expect(await seen(p)).toContain(NOTE.uk.on); expect(await p.txt('#rmb .rms')).toContain(NOTE.uk.on); expect(api.rem.r.length).toBe(3);
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/nagaduvannia-on-uk.png' });
  api.s.nm = 1; api.rem = null; await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(500);
  expect(await p.txt('#rmb .rms')).toContain(NOTE.uk.nm);
  Object.assign(api.s, { nm: 0, remV: 101, tipV: 101 }); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(700);
  expect(await p.txt('#rmb .rms')).toContain(NOTE.uk.on); expect(api.rem && api.rem.r.length).toBe(3); expect(p.errs).toEqual([]);
});

test('off and on again in the bot while the app is closed: the reminders and the tip are sent again', async ({ phone, api }) => {
  wire(api, {}); const p = await phone({ ls: ls() }); await p.open(); await p.act('rmset'); await p.act('rmt', '19:00'); await p.waitForTimeout(7500);
  expect(api.rem.r.length).toBe(3); expect(api.tip.t).toBeTruthy();
  await p.goto('https://million-tracker.github.io/__blank'); api.press(false); api.press(true); expect(api.rem).toBeNull(); expect(api.tip).toBeNull();
  await p.open(); await p.waitForTimeout(8000);
  expect(api.rem && api.rem.r.length).toBe(3); expect(api.tip && api.tip.t).toBeTruthy();
  const n = api.calls.length; await p.open(); await p.waitForTimeout(8000); expect(api.calls.length).toBe(n); // nothing changed → nothing is sent again
  expect(p.errs).toEqual([]);
});

test('«allow the bot to write» in Telegram: the note goes away and the reminders are sent', async ({ phone, api }) => {
  wire(api, { nm: 1 }); const L = ls(); delete L['cs:wa']; const p = await phone({ ls: L });
  await p.addInitScript(() => { if (window.Telegram) Telegram.WebApp.requestWriteAccess = cb => { window.__wa = cb; }; });
  await p.open(); await p.act('rmset'); await p.act('rmt', '19:00'); await p.waitForFunction(() => window.__wa, null, { timeout: 15000 });
  expect(await p.txt('#rmb .rms')).toContain(NOTE.uk.nm); expect(api.rem).toBeNull();
  await p.evaluate(() => window.__wa(true)); await p.waitForTimeout(1000);
  expect(await p.txt('#rmb .rms')).toContain(NOTE.uk.on); expect(api.rem && api.rem.r.length).toBe(3); expect(p.errs).toEqual([]);
});

test('server before 23.12 (no nm, no switch time): works as before', async ({ phone, api }) => {
  wire(api, { old: 1, remOff: true }); const p = await phone({ ls: ls() }); await p.open(); await p.act('rmset'); await p.act('rmt', '19:00'); await p.waitForTimeout(500);
  expect(await p.txt('#rmb .rms')).toContain(NOTE.uk.off); expect(p.errs).toEqual([]);
});
