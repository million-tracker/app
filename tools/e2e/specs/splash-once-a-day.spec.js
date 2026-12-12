// Splash (owner 12.12): «Видео презентация million показывается только 1 раз в день при открытии приложения».
// First open of the local day shows the splash; every next open of the same day opens the app at once (no splash, no blank frame);
// the next day it plays again. Exceptions: an active workout (tb_actm) skips it without using up the day; tb_splash_force=1 always shows it;
// reduced motion shows the final frame (also once a day).
// No fixtures: the shared fixtures mark the splash as seen; here navigator.webdriver is hidden so the real first-IIFE path runs.
const { test, expect, devices } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8')
  .replace(/<script src="https:\/\/telegram.org\/js\/telegram-web-app.js"[^>]*><\/script>/, '');
const URL0 = 'https://million-tracker.github.io/app/';

async function ctxOf(browser, opt = {}) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'uk-UA', timezoneId: 'Europe/Kyiv', ...opt });
  await ctx.route('**/*', r => r.request().url().startsWith(URL0) ? r.fulfill({ body: HTML, contentType: 'text/html; charset=utf-8' }) : r.abort());
  await ctx.addInitScript(() => {
    try { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); } catch {}
    if (!localStorage.getItem('__i')) { localStorage.setItem('__i', '1'); localStorage.setItem('tb_lang', 'uk'); localStorage.setItem('tb_consent', '1'); localStorage.setItem('tb_onb', JSON.stringify({ fresh: 0, hide: 1 })); }
  });
  return ctx;
}
// one "open of the mini app" = a new tab (fresh sessionStorage, like Telegram's WebView)
async function open(ctx, at) {
  const p = await ctx.newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(String(e)));
  await p.clock.install({ time: at });
  await p.goto(URL0, { waitUntil: 'domcontentloaded' });
  const first = await p.evaluate(() => ({ splash: !!document.getElementById('splash'), bg: getComputedStyle(document.body || document.documentElement).backgroundColor }));
  return { p, first };
}
const D1 = new Date('2026-12-12T09:00:00+02:00'), D1b = new Date('2026-12-12T23:30:00+02:00'), D2 = new Date('2026-12-13T00:10:00+02:00');

test('splash once a day: first open shows, next opens of the day skip, next day shows again', async ({ browser }) => {
  const ctx = await ctxOf(browser);
  const a = await open(ctx, D1);
  expect(a.first.splash, 'first open of the day').toBe(true);
  await a.p.clock.runFor(1500);
  expect(await a.p.evaluate(() => !!document.querySelector('#splash canvas'))).toBe(true);
  await a.p.clock.runFor(12000);
  expect(await a.p.evaluate(() => !document.getElementById('splash')), 'splash ends by itself').toBe(true);
  expect(a.p.errs).toEqual([]);
  await a.p.close();

  for (const at of [D1, D1b]) {
    const b = await open(ctx, at);
    expect(b.first.splash, 'second open the same day: no splash').toBe(false);
    // no white / empty frame: the theme background is on the page from the first frame
    expect(b.first.bg).not.toBe('rgb(255, 255, 255)');
    expect(b.first.bg).not.toBe('rgba(0, 0, 0, 0)');
    await b.p.waitForFunction(() => document.querySelector('#view') && document.querySelector('#view').children.length > 0);
    expect(b.p.errs).toEqual([]);
    await b.p.close();
  }

  const c = await open(ctx, D2); // after midnight (local time of the phone)
  expect(c.first.splash, 'next day shows again').toBe(true);
  await c.p.close();
  await ctx.close();
});

test('active workout skips the splash without using up the day; tb_splash_force always shows', async ({ browser }) => {
  const ctx = await ctxOf(browser);
  const p0 = await ctx.newPage(); await p0.goto(URL0, { waitUntil: 'domcontentloaded' });
  await p0.evaluate(() => { localStorage.setItem('tb_actm', JSON.stringify({ id: 'x', s: Date.now(), sets: [] })); localStorage.removeItem('tb_spl_day'); });
  await p0.close();
  const a = await open(ctx, D1);
  expect(a.first.splash, 'workout in progress → straight to the app').toBe(false);
  expect(await a.p.evaluate(() => localStorage.getItem('tb_spl_day'))).toBe(null);
  await a.p.evaluate(() => localStorage.removeItem('tb_actm')); await a.p.close();
  const b = await open(ctx, D1);
  expect(b.first.splash, 'after the workout the first open of the day still shows it').toBe(true);
  await b.p.evaluate(() => localStorage.setItem('tb_splash_force', '1')); await b.p.close();
  const c = await open(ctx, D1);
  expect(c.first.splash, 'tb_splash_force=1 shows it again the same day').toBe(true);
  await c.p.clock.runFor(1500);
  expect(c.p.errs).toEqual([]);
  await ctx.close();
});

test('reduced motion: final frame on the first open of the day, nothing on the second', async ({ browser }) => {
  const ctx = await ctxOf(browser, { reducedMotion: 'reduce' });
  const a = await open(ctx, D1);
  expect(a.first.splash).toBe(true);
  await a.p.clock.runFor(2000);
  expect(await a.p.evaluate(() => !document.getElementById('splash')), 'final frame then closes').toBe(true);
  await a.p.close();
  const b = await open(ctx, D1);
  expect(b.first.splash).toBe(false);
  expect(b.p.errs).toEqual([]);
  await ctx.close();
});
