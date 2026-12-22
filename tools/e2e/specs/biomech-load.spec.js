// 22.12: the biomechanics page (simulator, 3D, technique review) is its own file biomech.txt, taken 4 s after the start or on opening.
// Also: the fonts of Google do not hold the start.
// Checks: opens before the quiet load; after it one request serves every opening, also without a network; no network → text + «try again»; close while loading; texts in uk / ru / en.
const { test, expect } = require('../fixtures');
const fs = require('fs'), path = require('path');

const SHOTS = process.env.SHOTS || '';
const T = {
  uk: { load: 'Завантажую…', err: 'Немає зв’язку із сервером', again: 'Спробувати ще раз', close: 'Закрити', sim: 'Симулятор' },
  ru: { load: 'Загружаю…', err: 'Нет связи с сервером', again: 'Попробовать ещё раз', close: 'Закрыть', sim: 'Симулятор' },
  en: { load: 'Loading…', err: 'No connection to the server', again: 'Try again', close: 'Close', sim: 'Simulator' },
};
const page = p => p.frameLocator('#bioov iframe');
const count = p => { const n = { v: 0 }; p.on('request', r => { /\/biomech\.txt\?v=[0-9a-f]{10}$/.test(r.url()) && n.v++; }); return n; };

test('the page is not inside index.html', () => {
  const R = path.join(__dirname, '..', '..', '..');
  expect(fs.readFileSync(path.join(R, 'index.html'), 'utf8')).not.toContain('Біомеханіка вправи</title>');
  expect(fs.readFileSync(path.join(R, 'biomech.txt'), 'utf8')).toContain('Біомеханіка вправи</title>');
});

for (const lang of ['uk', 'ru', 'en']) {
  test(`simulator: opens at once, no network → try again, works offline after one load (${lang})`, async ({ phone, api }) => {
    const t = T[lang];
    api.noBio = true;
    const p = await phone({ lang }), n = count(p);
    await p.open();
    await p.act('biofor', 'squat|Присід');
    const box = p.locator('#bioov .biold');
    await expect(box).toContainText(t.err);
    await expect(box.locator('[data-a=biotry]')).toHaveText(t.again);
    await expect(box.locator('[data-a=bioclose]')).toHaveText(t.close);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/biomech-no-network-${lang}.png` });
    await box.locator('[data-a=biotry]').click();
    await expect(box, 'still no network').toContainText(t.err);
    api.noBio = false;
    await box.locator('[data-a=biotry]').click();
    await expect(page(p).locator('#modes')).toContainText(t.sim);
    await expect(page(p).locator('#svg > *').first()).toBeAttached();
    await expect(box).toHaveCount(0);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/biomech-open-${lang}.png` });
    await p.act('bioclose');
    await expect(p.locator('#bioov')).toHaveCount(0);

    // no more requests, the network may be gone
    const k = n.v; api.noBio = true;
    await p.act('biofor', 'rdl|');
    await expect(page(p).locator('#modes')).toContainText(t.sim);
    await p.act('bioclose');
    await p.act('biocoach');
    await expect(page(p).locator('#anv')).toBeVisible();
    await p.act('bioclose');
    expect(n.v).toBe(k);
    expect(p.errs).toEqual([]);
  });
}

test('quiet load after the start: one request; a slow page can be closed while it loads', async ({ phone }) => {
  const p = await phone({ lang: 'uk' }), n = count(p);
  let go; const gate = new Promise(f => (go = f));
  await p.route('**/biomech.txt*', async r => { await gate; await r.fallback(); });
  await p.open();
  await expect.poll(() => n.v, { timeout: 15000 }).toBe(1);
  await p.act('bioopen');
  await expect(p.locator('#bioov .biold')).toHaveText(T.uk.load);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/biomech-loading-uk.png` });
  await p.act('bioclose');
  go(); await p.waitForTimeout(800);
  await expect(p.locator('#bioov'), 'stays closed').toHaveCount(0);
  await p.act('bioopen');
  await expect(page(p).locator('#modes')).toContainText('Симулятор');
  expect(n.v, 'one request for both').toBe(1);
  expect(p.errs).toEqual([]);
});

test('another page instead of biomech.txt is a failure, not a simulator; the network came back → loaded quietly', async ({ phone, api }) => {
  const p = await phone({ lang: 'uk' }), n = count(p);
  let bad = true;
  const html = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
  await p.route('**/biomech.txt*', r => (bad ? r.fulfill({ body: html, contentType: 'text/html; charset=utf-8' }) : r.fallback()));
  await p.open();
  await p.act('bioopen');
  await expect(p.locator('#bioov .biold')).toContainText(T.uk.err);
  await p.act('bioclose');
  bad = false;
  await p.evaluate(() => window.dispatchEvent(new Event('online')));
  await p.waitForTimeout(1000);
  const k = n.v; api.noBio = true;
  await p.act('bioopen');
  await expect(page(p).locator('#modes')).toContainText('Симулятор');
  expect(n.v).toBe(k);
  expect(p.errs).toEqual([]);
});

// 22.12: the stylesheet of Google Fonts stopped every script of the page until Google answered (4 s of a slow answer = 4.8 s to the home screen instead of 1.9 s)
test('Google Fonts do not answer: the home screen opens without them, later they are applied', async ({ phone }) => {
  const p = await phone({ lang: 'uk' });
  let go; const gate = new Promise(f => (go = f));
  await p.route('https://fonts.googleapis.com/**', async r => { await gate; await r.fulfill({ contentType: 'text/css', body: 'body{--fontcheck:1}' }); });
  await p.goto('https://million-tracker.github.io/app/', { waitUntil: 'commit' });
  await expect(p.locator('#view > *').first()).toBeAttached({ timeout: 8000 });
  const v = () => p.evaluate(() => getComputedStyle(document.body).getPropertyValue('--fontcheck').trim());
  expect(await v()).toBe('');
  go();
  await expect.poll(v).toBe('1');
  expect(p.errs).toEqual([]);
});
