// Client booking (24.12, docs/zones/coach-client.md «Booking»): coach and client on two phones, the server is tools/e2e/bk-mock.js (API_DIR=<api checkout> → the real Worker module).
// The whole path: schedule → «Открыть запись» → link → order → «Оплата получена» → booking → free / late cancel → no-show → «Начать с клиентом» on the day of a booking (one lesson, not two);
// payments through the queue without a network and after a restart (once); an old server and an unlinked client: nothing changes; another time zone; every button of the booking sheets in uk/ru/en; Back.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');
const BK = require('../bk-mock');
const DAY = 864e5, SHOT = process.env.SHOTS;
const shot = async (p, n) => { if (SHOT) { await p.waitForTimeout(500); await p.evaluate(() => { const t = document.getElementById('toast'); t && (t.className = ''); }); await p.waitForTimeout(400); await p.screenshot({ path: `${SHOT}/${n}.png` }); } };
const cl = async (p, n) => (await p.evaluate(() => JSON.parse(localStorage.getItem('cs:cl') || localStorage.getItem('tb_bk_cl') || '[]'))).find(c => c.n === n) || {};
const queue = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_zapq') || '[]'));
const sheet = p => p.txt('#sheetBody');
const sync = p => p.evaluate(() => dispatchEvent(new Event('online')));
const kyiv = n => BK.dayOf('Europe/Kyiv', Math.floor(Date.now() / 1000) + n * 86400);
const SET = { on: 1, tz: 'Europe/Kyiv', len: 60, cut: 12, wd: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(d => [d, [['09:00', '13:00'], ['17:00', '20:00']]])), off: [], how: 'Картка 0000 1111 2222 3333, Марко К.', packs: [{ id: 'p8', n: '8 тренувань', s: 8, price: 4800, days: 35 }, { id: 'one', n: 'Разове', s: 1, price: 700, days: 7 }, { id: 'm', n: 'Місяць онлайн', s: 0, price: 2500, days: 30 }] };
const PAY = { pk: 'p8', pn: '8 тренировок', tot: 8, days: 35, left: 3, from: kyiv(-10), until: kyiv(25), prev: null, hist: [[Date.now() - 10 * DAY, 4800, '8 тренировок', 'Карта', kyiv(25)]] };

async function coachPhone(phone, api, { lang = 'uk', set = SET, pay, extra = [], ls = {} } = {}) {
  api.bk = api.bk || BK.make();
  const c = await phone({ first: 'Марко', coach: true, lang, ls: { 'cs:cl': JSON.stringify([{ n: 'Олена', at: Date.now() - DAY, ...(pay ? { pay } : {}) }, ...extra]), ...ls } });
  if (set) await api.bk.call('set', { set: JSON.parse(JSON.stringify(set)) }, c.uid, 'Марко', true);
  await c.open(); await c.waitForTimeout(1800);
  return c;
}
async function linked(phone, api, o = {}) {
  const c = await coachPhone(phone, api, o);
  await c.act('clcardh', 'Олена'); await c.act('zapinv', 'Олена');
  await expect.poll(async () => (await c.lastLink()) || '').toMatch(/^book_/);
  const link = await c.lastLink();
  const m = await phone({ first: 'Олена', lang: o.lang || 'uk', tz: o.tz || 'Europe/Kyiv' });
  await m.open(link);
  await expect.poll(() => m.evaluate(() => !!document.querySelector('#sheetBody .zapbal')), { timeout: 15000 }).toBe(true);
  const id = (await cl(c, 'Олена')).bk.i;
  return { c, m, link, id };
}
const noErr = (...p) => p.forEach(x => expect(x.errs).toEqual([]));
const refresh = async p => { await sync(p); await p.waitForTimeout(1500); };
const book = async (m, at) => { // through the screens; at = seconds
  await m.act('zapbook'); await expect.poll(() => m.evaluate(() => document.querySelectorAll('#sheetBody [data-a=zaptime]').length)).toBeGreaterThan(0);
  await m.act('zaptime', String(at)); await m.act('zapgo');
  await expect.poll(() => m.evaluate(() => !!document.querySelector('#sheetBody .zapbal'))).toBe(true);
};

test('the whole path on two phones', async ({ phone, api }) => {
  test.setTimeout(200000);
  const c = await coachPhone(phone, api, { set: null, pay: PAY });
  // settings from the home row, by hand
  expect(await c.txt('#view')).toContain('Клієнти самі вибирають час');
  await c.locator('#view .zaph').tap(); await c.act('zapset');
  await c.act('zapwd', '6'); await c.act('zapia', 'iv');
  await c.locator('[data-z="iv:0:1"]').fill('13:00'); await c.locator('[data-z="iv:1:0"]').fill('17:00'); await c.locator('[data-z="iv:1:1"]').fill('20:00');
  await c.locator('#zaphow').fill('Картка 0000 1111 2222 3333, Марко К.');
  await c.act('zappx', '1'); // a tap elsewhere keeps what was typed
  expect(await c.locator('#zaphow').inputValue()).toContain('3333');
  await c.evaluate(() => { document.querySelector('.panel').scrollTop = 0; });
  await shot(c, '01-rozklad-trenera');
  await c.act('zapsave'); await expect.poll(() => sheet(c)).toContain('Записати клієнта');
  // client card: open booking → the client is not known to the bot → link
  await c.act('clcardh', 'Олена'); await c.act('zapinv', 'Олена');
  await expect.poll(async () => (await c.lastLink()) || '').toMatch(/^book_[A-Za-z0-9]{12}_[A-Za-z0-9]+$/);
  expect(await sheet(c)).toContain('Клієнт ще не відкрив посилання');
  const e = await cl(c, 'Олена'); expect(e.pay.left).toBe(3); expect(e.pay.tot).toBe(8); expect(e.pay.bk).toBe(1); expect(e.pay.hist.length).toBe(1);
  const m = await phone({ first: 'Олена' }); expect(await m.txt('body')).not.toContain('Запис');
  await m.open(await c.lastLink());
  await expect.poll(() => sheet(m), { timeout: 15000 }).toContain('Залишилося: 3 заняття');
  await m.act('close'); expect(await m.txt('#view .zaph')).toContain('Марко');
  // order → waiting → confirmed once
  await m.act('zapme', e.bk.i); await m.act('zapbuy', e.bk.i); await shot(m, '07-kupivlia-abonementa');
  await m.act('zappk', 'p8'); expect(await sheet(m)).toContain('0000 1111'); await shot(m, '08-oplata-klient');
  await m.act('zapsend'); await expect.poll(() => sheet(m)).toMatch(/чекаємо підтвердження/i);
  expect(await m.locator('#sheetBody [data-a=zapbuy]').count()).toBe(0);
  await c.act('close'); await refresh(c); expect(await c.txt('#view .zaph')).toContain('Оплати чекають підтвердження: 1');
  await c.act('zapopen'); await expect.poll(() => sheet(c)).toContain('Оплату отримано'); await shot(c, '04-pidtverdzhennia-oplaty');
  await c.locator('#sheetBody [data-a=zaporder]').first().tap();
  await expect.poll(async () => (await cl(c, 'Олена')).pay.left).toBe(11);
  let P = (await cl(c, 'Олена')).pay; expect(P.hist.length).toBe(2); expect(P.hist[0][1]).toBe(4800); expect(P.hist[0][3]).toBe('Перевод');
  await refresh(c); await refresh(c); P = (await cl(c, 'Олена')).pay; expect(P.hist.length, 'once').toBe(2);
  await refresh(m); await expect.poll(() => sheet(m)).toContain('Залишилося: 11 занять');
  // booking from the calendar of free days
  const d = kyiv(8), at = BK.utc('Europe/Kyiv', d, '10:00');
  await m.act('zapbook'); await expect.poll(() => m.locator('#sheetBody [data-a=zaptime]').count()).toBeGreaterThan(0);
  const pg = await m.evaluate(d => !!document.querySelector(`#sheetBody [data-a=zapday][data-x="${d}"]`), d); if (!pg) { await m.act('zappg', '1'); await expect.poll(() => m.locator('#sheetBody [data-a=zaptime]').count()).toBeGreaterThan(0); }
  if (new Date(d).getUTCDay() === 0) { /* a closed Sunday is not offered */ expect(await m.locator(`[data-a=zapday][data-x="${d}"]`).isDisabled()).toBe(true); }
  const day = await m.evaluate(() => [...document.querySelectorAll('#sheetBody [data-a=zapday]:not([disabled])')].slice(-1)[0].dataset.x);
  await m.locator(`[data-a=zapday][data-x="${day}"]`).tap(); expect(await m.locator('#sheetBody [data-a=zaptime]').count()).toBe(7); await shot(m, '05-kalendar-kliienta');
  await m.locator('#sheetBody [data-a=zaptime]').nth(1).tap(); expect(await sheet(m)).toMatch(/Скасувати без списання можна до/); await shot(m, '06-pidtverdzhennia-zapysu');
  await m.locator('#sheetBody [data-a=zapgo]').tap();
  await expect.poll(() => sheet(m)).toMatch(/мої записи · 1/i); expect(await sheet(m)).toContain('Записів попереду: 1. Ще можна записатися: 10.');
  // my booking is in the calendar, o.plans is untouched
  await m.act('close'); const plans0 = await m.store('plans'); await m.act('hday', day); expect(await m.txt('#view')).toMatch(/10:00 · Запис/); await shot(m, '09-istoriia-kliienta'); expect(await m.store('plans')).toEqual(plans0);
  // free cancel
  await m.act('zapme', e.bk.i); await m.locator('#sheetBody [data-a=zapcanc]').tap(); expect(await sheet(m)).toContain('Заняття не спишеться'); await m.locator('#sheetBody [data-a=zapcango]').tap();
  await expect.poll(() => sheet(m)).toContain('Скасовано'); expect(await sheet(m)).toContain('Залишилося: 11 занять');
  // Back: one step at a time, the app stays open
  await m.act('zapbook'); await expect.poll(() => m.locator('#sheetBody [data-a=zaptime]').count()).toBeGreaterThan(0); await m.locator('#sheetBody [data-a=zaptime]').first().tap();
  const back = () => m.evaluate(() => window.Telegram.WebApp.BackButton._h.slice(-1)[0]());
  await back(); expect(await m.locator('#sheetBody .zapts').count()).toBe(1); await back(); expect(await m.locator('#sheetBody .zapbal').count()).toBe(1); await back(); expect(await m.evaluate(() => document.getElementById('sheet').hidden)).toBe(true);
  expect(await m.evaluate(() => window.__closed || 0)).toBe(0);
  noErr(c, m);
});

test('late cancel, no-show, «do not charge», another booking of the coach', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, m, id } = await linked(phone, api, { pay: { ...PAY, left: 6 } });
  // the coach books any time from the card
  const t = Math.ceil(Date.now() / 6e5) * 600 + 3 * 3600;
  await c.act('clcardh', 'Олена'); await c.act('zapnew', 'Олена'); await expect.poll(() => c.locator('#sheetBody #zapct').count()).toBe(1);
  await c.evaluate(([d, h]) => { document.querySelector('#zapcd').value = d; document.querySelector('#zapct').value = h; }, [BK.dayOf('Europe/Kyiv', t), new Date(t * 1000).toLocaleTimeString('en-GB', { timeZone: 'Europe/Kyiv', hour: '2-digit', minute: '2-digit' })]);
  await c.act('zapother'); await c.act('zapgo'); await expect.poll(() => c.evaluate(() => !!document.querySelector('#clcardmark'))).toBe(true);
  await expect.poll(() => c.locator('#sheetBody .zaprow').count()).toBe(1); await c.locator('#sheetBody .zaprow').scrollIntoViewIfNeeded(); await shot(c, '03-kartka-kliienta');
  // the client: 3 h before the start with 12 h of free cancel → a warning first, nothing is charged by the first answer
  await refresh(m); await m.locator('#sheetBody [data-a=zapcanc]').tap(); expect(await sheet(m)).toContain('Спишеться 1 заняття'); expect(await sheet(m)).toContain('Після скасування залишиться: 5'); await shot(m, '10-pizne-skasuvannia');
  await m.locator('#sheetBody [data-a=zapcango]').tap(); await expect.poll(() => sheet(m)).toContain('Залишилося: 5 занять'); expect(await sheet(m)).toContain('Пізнє скасування');
  await refresh(c); expect((await cl(c, 'Олена')).pay.left).toBe(5);
  // the coach forgives it
  await c.locator('#sheetBody .zaprow .zapmain').tap(); await c.locator('#sheetBody [data-a=zapmk]').tap(); await expect.poll(async () => (await cl(c, 'Олена')).pay.left).toBe(6);
  // a lesson that ended is charged by the server; no-show stays charged, «do not charge» gives it back
  await api.bk.call('book', { cl: id, t0: t }, c.uid, '', true); const b = (await api.bk.all()).find(x => x.st === 'b'); await api.bk.shift(b.id, -86400); await api.bk.charge();
  await refresh(c); await expect.poll(async () => (await cl(c, 'Олена')).pay.left).toBe(5);
  await c.act('zapopen'); await c.act('zapold'); await c.act('zapb', b.id); await shot(c, '02-zapysy-trenera');
  await c.act('zapmk', b.id + '|n'); await expect.poll(() => sheet(c)).toContain('Не було на тренуванні · списано'); expect((await cl(c, 'Олена')).pay.left).toBe(5);
  await c.act('zapmk', b.id + '|f'); await expect.poll(async () => (await cl(c, 'Олена')).pay.left).toBe(6);
  await c.act('zapmk', b.id + '|d'); await expect.poll(async () => (await cl(c, 'Олена')).pay.left).toBe(5);
  await refresh(m); await expect.poll(() => sheet(m)).toContain('Залишилося: 5 занять');
  // the free time ends while the cancel sheet is open: the server says «late», the sheet asks again
  const t2 = BK.utc('Europe/Kyiv', kyiv(3), '10:00'); await book(m, t2); await m.locator('#sheetBody [data-a=zapcanc]').first().tap(); expect(await sheet(m)).toContain('Заняття не спишеться');
  const b2 = (await api.bk.all()).find(x => x.st === 'b'); await api.bk.shift(b2.id, -(t2 - Math.floor(Date.now() / 1000) - 3600)); await m.locator('#sheetBody [data-a=zapcango]').tap();
  await expect.poll(() => sheet(m)).toContain('Спишеться 1 заняття'); expect(await api.bk.bal(id)).toBe(5);
  noErr(c, m);
});

test('«Почати з клієнтом» on the day of a booking takes one lesson; payments and workouts without a network, after a restart, once', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, id } = await linked(phone, api, { pay: { ...PAY, left: 6 }, ls: { 'cs:ex': JSON.stringify(['Жим лежачи']), 'cs:plans': JSON.stringify([{ id: 'pO', date: kyiv(0), who: 'Олена', name: 'Груди', items: [{ x: 0, s: [[60, 10], [60, 10]] }] }]) } });
  const now = Math.ceil(Date.now() / 6e4) * 60; await api.bk.call('book', { cl: id, t0: now + 60 }, c.uid, '', true); const b = (await api.bk.all())[0]; await api.bk.shift(b.id, -120);
  await refresh(c); await c.act('close');
  await c.act('cloff', 'Олена'); await c.act('cloffgo', 'pO'); await c.waitForTimeout(500); await c.act('help', 'x');
  for (const j of [0, 1]) { await c.act('sck', '0:' + j); await c.act('restskip'); }
  await H.finish(c);
  await expect.poll(() => sheet(c)).toContain('Списано 1 заняття');
  await expect.poll(() => queue(c)).toEqual([]);
  expect((await cl(c, 'Олена')).pay.left).toBe(5); await api.bk.charge(); expect(await api.bk.bal(id)).toBe(5);
  // no network: a payment and its number at once, the queue survives a restart, the answer is lost → still once
  api.down = true; await c.act('clpayadd', 'Олена'); await c.act('clpk', 'p8'); await c.locator('#psum').fill('4500'); await c.act('clpaysave', 'Олена');
  let e = await cl(c, 'Олена'); expect(e.pay.left).toBe(13); expect(e.pay.hist[0][1]).toBe(4500); expect((await queue(c)).length).toBe(1); expect(await sheet(c)).toContain('Зміни збережено на телефоні');
  api.down = ['/api/bk/state']; await c.open(); await c.waitForTimeout(2500); // the payment is taken, the state is not read
  expect(await api.bk.bal(id)).toBe(13); expect(await queue(c)).toEqual([]); expect((await cl(c, 'Олена')).pay.left).toBe(13);
  const h0 = api.handle; let lost = 0; api.down = null; api.handle = async (p, b, u) => { const r = await h0(p, b, u); if (p === '/api/bk/adj' && !lost++) return [502, {}]; return r; };
  await c.act('clpay', 'Олена'); await c.act('clpaydel', 'Олена|0'); await c.act('clpaydel', 'Олена|0');
  await expect.poll(() => api.bk.bal(id)).toBe(5); expect(lost).toBe(1); await refresh(c); await refresh(c);
  expect(await api.bk.bal(id)).toBe(5); expect(await queue(c)).toEqual([]); e = await cl(c, 'Олена'); expect(e.pay.left).toBe(5); expect(e.pay.until).toBe(PAY.until); expect(e.pay.hist.length).toBe(1);
  api.handle = h0;
  // renamed here → the server has the new name; «Закрити запис» → the last numbers stay and are counted on the phone again
  await c.act('clcardh', 'Олена'); await c.act('cledit', 'Олена'); await c.locator('#clrn').fill('Олена К'); await c.act('cleditsave', 'Олена'); await refresh(c);
  await expect.poll(async () => (await api.bk.call('state', {}, c.uid, '', true)).coach?.cl[0].nm ?? (await api.bk.call('state', {}, c.uid, '', true))[1].coach.cl[0].nm).toBe('Олена К');
  await c.act('clsec', 'train'); await c.act('zapclose', 'Олена К'); await c.act('zapclose', 'Олена К'); await refresh(c);
  e = await cl(c, 'Олена К'); expect(e.bk).toBeUndefined(); expect(e.pay.bk).toBeUndefined(); expect(e.pay.left).toBe(5); expect(await queue(c)).toEqual([]);
  noErr(c);
});

test('old server, no D1, unlinked client: everything as before', async ({ phone, api }) => {
  test.setTimeout(150000);
  const go = async (n, bk, off) => {
    api.bk = bk; api.bkOff = off;
    const c = await phone({ first: 'Марко', coach: true, ls: { 'cs:cl': JSON.stringify([{ n: 'Олена', at: Date.now() - DAY, pay: PAY }]) } });
    await c.open(); await c.waitForTimeout(1800);
    expect(await c.locator('.zaph').count(), n).toBe(bk && !off ? 1 : 0);
    await c.act('clcardh', 'Олена'); expect(await c.locator('.zapinv').count(), n).toBe(bk && !off ? 1 : 0);
    await c.act('clpay', 'Олена'); const s = await sheet(c);
    await c.act('clpayadd', 'Олена'); await c.act('clpk', 'p12'); await c.act('clpaysave', 'Олена');
    const p = (await cl(c, 'Олена')).pay; await c.act('clpaydel', 'Олена|0'); await c.act('clpaydel', 'Олена|0'); const q = (await cl(c, 'Олена')).pay; noErr(c);
    p.hist[0][0] = 0; return JSON.stringify([s, p, q]);
  };
  const a = await go('404', null), b = await go('503', BK.make(), true), d = await go('new', BK.make());
  expect(b).toBe(a); expect(d).toBe(a);
  expect(JSON.parse(a)[1].left, 'a new payment replaces what was left, as before').toBe(12); expect(JSON.parse(a)[2].left).toBe(3);
  // the link on an old server says so and does not break the start
  api.bk = null; api.bkOff = false; const m = await phone({ first: 'Олена' }); await m.open('book_C00000000001_K000000002'); await expect.poll(() => sheet(m)).toContain('Не вдалося відкрити запис'); noErr(m);
});

test('links: own, taken, key, damaged, no network and again; the first start', async ({ phone, api }) => {
  test.setTimeout(150000);
  const { c, link } = await linked(phone, api);
  const say = async (p, sp, re) => { await p.open(sp); await expect.poll(() => sheet(p), { timeout: 15000 }).toMatch(re); await p.act('close'); };
  await say(c, link, /Це посилання для клієнта/);
  const x = await phone({ first: 'Інша' });
  await say(x, link, /вже відкрила інша людина/); await say(x, link.slice(0, -2) + 'zz', /більше не діє/); await say(x, 'book_1_2', /пошкоджене/);
  expect(await x.locator('.zaph').count()).toBe(0);
  api.down = ['/api/bk/claim']; await say(x, link, /Перевірте зв’язок/); api.down = null;
  noErr(c, x);
});

test('another time zone: the coach’s time is the main one', async ({ phone, api }) => {
  const { m } = await linked(phone, api, { pay: PAY, tz: 'Europe/London' });
  await book(m, BK.utc('Europe/Kyiv', kyiv(2), '10:00')); expect(await sheet(m)).toMatch(/10:00/); expect(await sheet(m)).toMatch(/у вас 08:00/); await m.act('zapbook'); await expect.poll(() => sheet(m)).toContain('Час тренера (Kyiv)');
  noErr(m);
});

test('a broken saved state and queue do not stop the app', async ({ phone, api }) => {
  api.bk = BK.make();
  const c = await phone({ coach: true, ls: { tb_zaps: '{"now":5,"co":{"set":{"wd":{}},"cl":[null,{"id":1}],"bk":[{"t0":"x"}],"ord":7},"me":[{"cl":3}]}', tb_zapq: '[{"q":"abcd","op":"pay","cl":"C00000000001"},5]', 'cs:cl': JSON.stringify([{ n: 'Олена', bk: { i: 5 } }]) } });
  await c.open(); await c.waitForTimeout(2000); await c.act('clcardh', 'Олена'); expect((await cl(c, 'Олена')).bk).toBeUndefined();
  expect(await queue(c)).toEqual([]); expect(await c.evaluate(() => localStorage.getItem('tb_quar') || '')).toContain('zapq'); noErr(c);
});

// tools/button-audit.js runs without Telegram, where booking is hidden: its job for these sheets is done here
for (const lang of ['uk', 'ru', 'en']) test(`every button of the booking sheets ${lang}`, async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, m, id } = await linked(phone, api, { lang, pay: { ...PAY, left: 6 } });
  for (let i = 1; i < 4; i++) await api.bk.call('book', { cl: id, t0: BK.utc('Europe/Kyiv', kyiv(i), '10:00') }, c.uid, '', true);
  await api.bk.shift((await api.bk.all())[0].id, -2 * 86400); await api.bk.call('buy', { cl: id, pack: 'one' }, m.uid, '', false);
  await refresh(c); await refresh(m);
  const cyr = lang === 'en' ? /[а-яёіїєґ]/i : lang === 'uk' ? /[ыэъё]/i : /[іїєґ]/i;
  const own = s => s.replace(/^О$/gm, '').replace(/Олена|Марко( К\.)?|Картка|8 тренувань|Разове|Місяць онлайн/gi, '');
  const walk = async (p, name, open, stop = /^$/) => {
    await open(); await p.waitForTimeout(900);
    const L = [...new Set((await p.acts('#sheetBody [data-a^=zap]')).filter(x => !stop.test(x.a)).map(x => x.a + '\u0001' + x.x))];
    const seen = {}; let n = 0;
    for (const k of L) {
      const [a, x] = k.split('\u0001'); if ((seen[a] = (seen[a] || 0) + 1) > 2) continue;
      await open(); await p.waitForTimeout(500);
      const b = p.locator(`#sheetBody [data-a="${a}"][data-x="${x}"]:not([disabled])`).first(), b1 = x ? b : p.locator(`#sheetBody [data-a="${a}"]:not([disabled])`).first();
      if (!(await b1.count())) continue;
      const h0 = await p.evaluate(() => document.querySelector('#sheetBody').innerHTML + (document.getElementById('toast') || {}).className + window.__opened.length + document.getElementById('sheet').hidden);
      await b1.tap(); await p.waitForTimeout(450); n++;
      const s = await sheet(p); expect(s, `${name} ${a}`).not.toMatch(BAD); expect(own(s), `${name} ${a} ${lang}`).not.toMatch(cyr);
      const h1 = await p.evaluate(() => document.querySelector('#sheetBody').innerHTML + (document.getElementById('toast') || {}).className + window.__opened.length + document.getElementById('sheet').hidden);
      if (x !== '1') expect(h1 === h0 && !['zapday', 'zappg'].includes(a), `NOCHANGE ${name} ${a} ${x}`).toBe(false);
      expect(p.errs, `${name} ${a}`).toEqual([]);
      // nothing sticks out of the phone, no button text is cut
      const wide = await p.evaluate(() => { const b = document.querySelector('#sheetBody'); return b && b.scrollWidth > b.clientWidth + 1 ? b.scrollWidth + '>' + b.clientWidth : ''; }); expect(wide, `${name} ${a}`).toBe('');
    }
    expect(n, name).toBeGreaterThan(0);
  };
  await walk(c, 'zapco', async () => { await c.act('zapopen'); if (!(await c.locator('#sheetBody .zapday').count() > 2)) await c.act('zapold').catch(() => {}); });
  await walk(c, 'zapset', async () => { await c.act('zapset'); });
  await walk(c, 'zapwho', async () => { await c.act('zapwho'); });
  await walk(c, 'zapcal coach', async () => { await c.act('zapnew', 'Олена'); });
  await walk(c, 'card', async () => { await c.act('clcardh', 'Олена'); }, /zapclose/);
  await refresh(m);
  await walk(m, 'zapme', async () => { await m.act('zapme', id); }, /zapleave/);
  await walk(m, 'zapcal', async () => { await m.act('zapme', id); await m.act('zapbook'); });
  await walk(m, 'zapok', async () => { await m.act('zapme', id); await m.act('zapbook'); await m.waitForTimeout(300); await m.act('zaptime', String(BK.utc('Europe/Kyiv', kyiv(6), '12:00'))); });
  await walk(m, 'zapbuy', async () => { await m.act('zapbuy', id); }); await walk(m, 'zappay', async () => { await m.act('zapbuy', id); await m.act('zappk', 'p8'); });
  await m.act('zapme', id); await m.act('zapleave', id); await m.act('zapleave', id); await m.waitForTimeout(800);
  if (await m.locator('#sheetBody [data-a=zapleave]').count()) { await m.act('zapleave', id); await m.waitForTimeout(800); }
  expect(await m.locator('.zaph').count()).toBe(0);
  noErr(c, m);
});

test('two devices of the coach: what the server wrote is not a change of a person; the key of the link stays out of the quarantine and the export', async ({ phone }) => {
  const fs = require('fs'), HTML = fs.readFileSync(process.env.APP_HTML || require('path').join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
  const html = HTML.replace('const DvL={}', () => 'window.__f=()=>({SyM,SyS,DxC,DvQA});const DvL={}'); expect(html).not.toBe(HTML);
  const p = await phone({ html, coach: true }); await p.open(); await p.waitForTimeout(3000);
  const c = (left, hist, more = {}) => ({ n: 'Олена', id: 'kaaaabbbb1', at: 1, pay: { ...PAY, bk: 1, left, hist }, bk: { i: 'AAAAAAAAAAAA', k: 'KEYSECRET1', t: 1, o: [] }, ...more });
  const run = (b, m, x) => p.evaluate(([b, m, x]) => { const f = window.__f(), r = f.SyM('cl', f.SyS('cl', JSON.stringify(b)), JSON.stringify(m), JSON.stringify(x), 0, null); return { v: JSON.parse(r.v), q: r.q }; }, [b, m, x]);
  const H1 = [[1, 100, 'a', '', '']], H2 = [[2, 200, 'b', '', ''], ...H1];
  expect(await run([c(8, H1)], [c(7, H1)], [])).toEqual({ v: [], q: [] }); // deleted there, only the balance moved here
  expect((await run([c(8, H1)], [c(7, H2)], [])).v.length, 'a payment typed here stays').toBe(1);
  expect((await run([c(8, H1)], [c(7, H1)], [c(6, H1)])).q, 'only the balance differs: nothing to keep').toEqual([]);
  expect((await run([c(8, H1)], [c(7, H1, { note: 'x' })], [c(6, H1, { note: 'y' })])).q.length).toBe(1);
  const e = await p.evaluate(async c => { const f = window.__f(); f.DvQA('cl', 'dup', c); f.DvQA('cl', 'hole', JSON.stringify([c]).slice(0, -5)); await new Promise(r => setTimeout(r, 2000)); return JSON.stringify(await f.DxC()); }, c(5, H1));
  expect(e.split('AAAAAAAAAAAA').length).toBe(3); expect(e).not.toContain('KEYSECRET1'); noErr(p);
});
