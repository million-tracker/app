// Client booking (24.12, docs/zones/coach-client.md «Booking»): coach and client on two phones, the server is tools/e2e/bk-mock.js (API_DIR=<api checkout> → the real Worker module).
// The whole path: schedule → «Открыть запись» → link → order → «Оплата получена» → booking → free / late cancel → no-show → «Начать с клиентом» on the day of a booking (one lesson, not two);
// two memberships side by side (lessons and unlimited), deleting each payment, two phones of the coach, cancel hours of the booking, «Не списувати», a replaced order;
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
const kyiv = n => BK.addD(BK.dayOf('Europe/Kyiv', Math.floor(Date.now() / 1000)), n); // by the calendar: n × 24 h over the change of the clocks is another day late in the evening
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
  await c.act('zapother'); await c.act('zapgom'); await expect.poll(() => c.evaluate(() => !!document.querySelector('#clcardmark'))).toBe(true);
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

const srv = async (api, c) => { const r = await api.bk.call('state', {}, c.uid, '', true); return (Array.isArray(r) ? r[1] : r).coach; };
const row = async (api, c) => { const { bal, uu, lim, tot, until, pend } = (await srv(api, c)).cl[0]; return { bal, uu, lim, tot, until, pend }; };
const payIn = async (c, pk) => { await c.act('clpayadd', 'Олена'); await c.act('clpk', pk); const u = await c.locator('#puntil').inputValue(); await c.act('clpaysave', 'Олена'); await expect.poll(() => queue(c)).toEqual([]); return u; };
const payDel = async (c, i) => { await c.act('clpay', 'Олена'); await c.act('clpaydel', 'Олена|' + i); await c.act('clpaydel', 'Олена|' + i); await expect.poll(() => queue(c)).toEqual([]); };
const lastAdj = api => { const { cl: _, q, ...b } = api.bkLog.filter(x => x.op === 'adj').pop().body; expect(q).toBeTruthy(); return JSON.parse(JSON.stringify(b)); };
const toastHas = (p, re) => expect.poll(() => p.evaluate(() => (document.getElementById('toast') || {}).textContent || '')).toMatch(re);
const ds = async (p, d) => p.evaluate(d => { const [, m, x] = d.split('-'); return `${+x} ${{ uk: ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'] }.uk[m - 1]}`; }, d);

test('lessons, then unlimited: both live side by side; each payment is deleted by itself', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, m, id } = await linked(phone, api, { pay: PAY }); // 3 lessons till +25
  // unlimited by hand: the lessons stay, their end comes first
  expect(await payIn(c, 'm')).toBe(kyiv(30));
  expect(await row(api, c)).toMatchObject({ bal: 3, uu: kyiv(30), lim: { tot: 8, until: kyiv(25) }, tot: 0, until: kyiv(30) });
  await c.act('clpay', 'Олена'); let t = await sheet(c); expect(t).toMatch(/Без ліміту до \d+ /); expect(t).toMatch(/ще 3 заняття до \d+ /); expect(t).toContain('+ 3 заняття'); expect(t).toContain(await ds(c, kyiv(30)));
  // an order of lessons: their end is counted from the end of the unlimited one
  await api.bk.call('buy', { cl: id, pack: 'p8' }, m.uid); await refresh(c); await c.act('zapopen'); await c.locator('#sheetBody [data-a=zaporder]').first().tap(); await toastHas(c, /Оплату прийнято/);
  await expect.poll(async () => (await row(api, c)).lim.until).toBe(kyiv(65)); expect(await row(api, c)).toMatchObject({ bal: 11, uu: kyiv(30), lim: { tot: 11, until: kyiv(65) } });
  await expect.poll(async () => (await cl(c, 'Олена')).pay.hist.length).toBe(3); await c.act('clpay', 'Олена'); t = await sheet(c); expect(t).toMatch(/далі 11 занять до/); expect(t).toContain(await ds(c, kyiv(65)));
  expect((await cl(c, 'Олена')).pay.hist[0].slice(1, 5)).toEqual([4800, '8 тренувань', 'Перевод', kyiv(65)]);
  // the payment form offers the end by the same rule while it is typed in: unlimited + 30 days; 5 lessons never end earlier than the ones there are; 70 days
  await c.act('clpayadd', 'Олена'); await c.act('clpk', 'm'); const U = () => c.locator('#puntil').inputValue(); expect(await U()).toBe(kyiv(60)); await c.locator('#pses').fill('5'); expect(await U()).toBe(kyiv(65)); await c.locator('#pdays').fill('70'); expect(await U()).toBe(kyiv(100)); await c.act('clpw', 'Карта'); expect(await U()).toBe(kyiv(100));
  await refresh(m); t = await sheet(m); expect(t).toMatch(/Без ліміту до \d+ /); expect(t).toMatch(/далі 11 занять до \d+ /); await shot(m, '14-dva-abonementy');
  // the client: a day of the unlimited one takes no lesson, a day after it does
  await book(m, BK.utc('Europe/Kyiv', kyiv(5), '10:00')); expect((await row(api, c)).pend).toBe(0); await m.act('zapbook');
  for (let i = 0; i < 3; i++) await m.act('zappg', '1'); await expect.poll(() => m.locator('#sheetBody [data-a=zapday]:not([disabled])').count()).toBeGreaterThan(0); // 6–8 weeks ahead: after the unlimited one
  const day = await m.evaluate(() => document.querySelector('#sheetBody [data-a=zapday]:not([disabled])').dataset.x); expect(day > kyiv(30)).toBe(true);
  await m.act('zapday', day); await m.locator('#sheetBody [data-a=zaptime]').first().tap(); expect(await sheet(m)).toContain('Якщо не прийти, заняття спишеться'); await m.act('zapgo');
  await expect.poll(() => sheet(m)).toContain('З них уже зайнято записами: 1'); expect((await row(api, c)).pend).toBe(1);
  // the order is deleted: only the lessons change, by a difference
  await refresh(c); await payDel(c, 0); expect(lastAdj(api)).toEqual({ dl: -8, tot: 8, until: kyiv(25) }); expect(await row(api, c)).toMatchObject({ bal: 3, uu: kyiv(30), lim: { tot: 8, until: kyiv(25) } });
  // the unlimited one is deleted: only its day changes
  await payDel(c, 0); expect(lastAdj(api)).toEqual({ uu: null }); expect(await row(api, c)).toMatchObject({ bal: 3, uu: null, lim: { tot: 8, until: kyiv(25) }, tot: 8, until: kyiv(25) });
  const e = await cl(c, 'Олена'); expect([e.pay.left, e.pay.tot, e.pay.until, e.pay.hist.length]).toEqual([3, 8, kyiv(25), 1]); await c.act('clpay', 'Олена'); expect(await sheet(c)).toContain('залишилось 3');
  noErr(c, m);
});

test('unlimited, then lessons; the calendar of the client ends where the membership ends', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, m, id } = await linked(phone, api, {});
  await api.bk.call('buy', { cl: id, pack: 'm' }, m.uid); await refresh(c); await c.act('zapopen'); await c.locator('#sheetBody [data-a=zaporder]').first().tap();
  await expect.poll(async () => (await row(api, c)).uu).toBe(kyiv(30)); await refresh(m); expect(await sheet(m)).toMatch(/Без ліміту до/); expect(await sheet(m)).not.toMatch(/далі|ще \d/);
  // free days after the end are not offered, the screen says why
  const page = async n => { await m.act('zapbook'); for (let i = 0; i < n; i++) await m.act('zappg', '1'); await expect.poll(() => m.evaluate(() => !!document.querySelector('#sheetBody .zapts, #sheetBody .gnote:not([role])'))).toBe(true); return m.evaluate(() => [...document.querySelectorAll('#sheetBody [data-a=zapday]:not([disabled])')].map(b => b.dataset.x)); };
  const pages = async () => [...await page(0), ...await page(1), ...await page(2), ...await page(3)];
  let D = await pages(); expect(D.at(-1)).toBe(kyiv(30)); let ov = 0; for (const n of [1, 2]) { await page(n); ov += /Дні після \d+ .+ — з новим абонементом/.test(await sheet(m)) ? 1 : 0; } expect(ov).toBe(1);
  // lessons by hand: the end offered = after the unlimited one
  expect(await payIn(c, 'p8')).toBe(kyiv(65)); expect(await row(api, c)).toMatchObject({ bal: 8, uu: kyiv(30), lim: { tot: 8, until: kyiv(65) } }); expect((await cl(c, 'Олена')).pay.hist[0][2]).toBe('8 тренувань');
  await c.act('clpay', 'Олена'); expect(await sheet(c)).toMatch(/Без ліміту до \d+[^]*далі 8 занять до/); await refresh(m); D = await pages(); expect(D.at(-1) > kyiv(40)).toBe(true);
  // the earlier payment (unlimited) goes, the lessons stay whole
  await payDel(c, 1); expect(lastAdj(api)).toEqual({ uu: null }); expect(await row(api, c)).toMatchObject({ bal: 8, uu: null, tot: 8, until: kyiv(65) });
  await payDel(c, 0); expect(lastAdj(api)).toEqual({ dl: -8, tot: null, until: null }); expect(await row(api, c)).toMatchObject({ bal: 0, uu: null, tot: null, until: null }); expect((await cl(c, 'Олена')).pay).toBeUndefined();
  // two unlimited ones: the last deleted gives back the day of the first; booking is closed with both alive → the phone keeps both
  await payIn(c, 'm'); expect(await payIn(c, 'm')).toBe(kyiv(60)); await payDel(c, 0); expect(lastAdj(api)).toEqual({ uu: kyiv(30) }); await payIn(c, 'p8');
  await c.act('clcardh', 'Олена'); await c.act('clsec', 'train'); await c.act('zapclose', 'Олена'); await c.act('zapclose', 'Олена'); await refresh(c); expect((await cl(c, 'Олена')).bk).toBeUndefined();
  await c.act('clpay', 'Олена'); expect(await sheet(c)).toMatch(/Без ліміту до \d+[^]*далі 8 занять до/);
  // … and when the unlimited one is over, the lessons are counted
  await c.evaluate(d => { const L = JSON.parse(localStorage.getItem('cs:cl')); L[0].pay.until = d; localStorage.setItem('cs:cl', JSON.stringify(L)); for (const k of Object.keys(localStorage)) if (/^tb_(bk_|q_)/.test(k)) localStorage.removeItem(k); }, kyiv(-1));
  await c.open(); await c.act('clpay', 'Олена'); expect(await sheet(c)).toContain('залишилось 8'); noErr(c, m);
});

test('two phones of the coach: changes add up, nothing is overwritten', async ({ phone, api }) => {
  test.setTimeout(150000);
  const { c, id } = await linked(phone, api, { pay: PAY }); await payIn(c, 'p8'); expect((await row(api, c)).bal).toBe(11);
  const L = await c.evaluate(() => localStorage.getItem('cs:cl')), c2 = await phone({ first: 'Марко', coach: true, ls: { 'cs:cl': L } }), h0 = api.handle;
  api.handle = (p, b, u) => h0(p, b, u === c2.uid ? c.uid : u); await c2.open(); await c2.waitForTimeout(1800); expect((await cl(c2, 'Олена')).pay.left).toBe(11);
  // the first phone has no network: it deletes 8 lessons; the second accepts one more at that time
  let off = true; const h1 = api.handle; api.handle = (p, b, u) => (off && u === c.uid && p.startsWith('/api/bk/') ? [502, {}] : h1(p, b, u));
  await c.act('clpay', 'Олена'); await c.act('clpaydel', 'Олена|0'); await c.act('clpaydel', 'Олена|0'); await c.waitForTimeout(600); expect((await queue(c)).map(x => [x.op, x.dl])).toEqual([['adj', -8]]); expect((await cl(c, 'Олена')).pay.left).toBe(3);
  await payIn(c2, 'one'); expect(await api.bk.bal(id)).toBe(12);
  off = false; await refresh(c); expect(await queue(c)).toEqual([]); expect(await api.bk.bal(id)).toBe(4); await refresh(c2);
  expect((await cl(c, 'Олена')).pay.left).toBe(4); expect((await cl(c2, 'Олена')).pay.left).toBe(4); expect(api.bkLog.some(x => x.op === 'adj' && 'left' in x.body)).toBe(false);
  // both phones delete the same payment: its lessons are taken off once
  const pay = async p => (await cl(p, 'Олена')).pay, L2 = await c2.evaluate(() => localStorage.getItem('cs:cl')), c3 = await phone({ first: 'Марко', coach: true, ls: { 'cs:cl': L2 } }), h2 = api.handle;
  api.handle = (p, b, u) => h2(p, b, u === c3.uid ? c.uid : u); await c3.open(); await c3.waitForTimeout(1800); expect((await pay(c3)).hist[0][1]).toBe(700);
  await payDel(c2, 0); expect(await api.bk.bal(id)).toBe(3); await payDel(c3, 0); expect(await api.bk.bal(id)).toBe(3); await refresh(c3); expect((await pay(c3)).left).toBe(3);
  noErr(c, c2, c3);
});

test('past bookings stay until «Очистити список»; the future, charged lessons and the client’s list are not touched', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, m, id } = await linked(phone, api, { pay: { ...PAY, left: 6 } });
  const add = async (n, back) => { const t = BK.utc('Europe/Kyiv', kyiv(n), '10:00'); await api.bk.call('book', { cl: id, t0: t }, c.uid, '', true); const b = (await api.bk.all()).find(x => x.t0 === t); if (back) await api.bk.shift(b.id, -back * 86400); return b.id; };
  await add(1, 21); await add(2, 62); await api.bk.charge(); const fut = await add(3); // 20 and 60 days ago, in 3 days
  const rows = () => c.locator('#sheetBody .zaprow').count(), old = () => c.locator('#sheetBody [data-a=zapold]').count();
  await refresh(c); await c.act('zapopen'); await c.act('zapold'); expect(await sheet(c)).toMatch(/Минулі · 2/); expect(await rows()).toBe(3); expect((await sheet(c)).match(/Проведено · списано/g).length).toBe(2);
  await shot(c, '11-ochystyty-spysok');
  // a phone without a saved copy gets the old ones from the server too
  await c.evaluate(() => localStorage.removeItem('tb_zaps')); await c.open(); await c.waitForTimeout(2500); await c.act('zapopen'); await c.act('zapold'); expect(await sheet(c)).toMatch(/Минулі · 2/); expect((await sheet(c)).match(/Проведено · списано/g).length).toBe(2);
  // the first tap only asks; without a network nothing is cleared and nobody says it is
  // a copy of the version before 26.12 (no clr, only 35 days) gets them once too
  await c.evaluate(() => { const S = JSON.parse(localStorage.getItem('tb_zaps')); delete S.co.clr; S.co.bk = S.co.bk.filter(b => b.t0 > Date.now() / 1000 - 35 * 86400); S.now = Math.floor(Date.now() / 1000) + 5; localStorage.setItem('tb_zaps', JSON.stringify(S)); }); await c.open(); await c.waitForTimeout(2500); await c.act('zapopen'); await c.act('zapold'); expect(await sheet(c)).toMatch(/Минулі · 2/);
  const top = () => c.evaluate(() => Math.round(document.querySelector('[data-a=zapclr]').getBoundingClientRect().top)), y0 = await top();
  await c.act('zapclr'); expect(await sheet(c)).toContain('Натисніть ще раз, щоб очистити'); expect(await top(), 'the button stays under the finger').toBe(y0); expect(await rows()).toBe(3); await shot(c, '12-ochystyty-pytannia');
  api.down = true; await c.act('zapclr'); await expect.poll(() => c.txt('#toast')).toContain('Не вдалося'); expect(await rows()).toBe(3); api.down = false;
  await c.waitForTimeout(500); await c.act('zapclr'); if (/Натисніть ще раз/.test(await sheet(c))) await c.act('zapclr');
  await expect.poll(old).toBe(0); expect(await rows()).toBe(1); expect(await c.locator(`#sheetBody [data-a=zapb][data-x="${fut}"]`).count()).toBe(1); await shot(c, '13-spysok-ochyshcheno');
  expect(await api.bk.bal(id)).toBe(4); expect((await cl(c, 'Олена')).pay.left).toBe(4);
  // after a restart, and on another phone of the coach (no saved copy)
  await c.evaluate(() => localStorage.removeItem('tb_zaps')); await c.open(); await c.waitForTimeout(2500); await c.act('zapopen'); expect(await old()).toBe(0); expect(await rows()).toBe(1);
  await refresh(m); await expect.poll(() => sheet(m)).toContain('Залишилося: 4 заняття'); expect(await sheet(m)).toContain('Проведено');
  noErr(c, m);
});
test('many past bookings are drawn 50 at a time', async ({ phone, api }) => {
  const { c, id } = await linked(phone, api, { pay: { ...PAY, left: 90 } });
  await c.evaluate(id => { const S = JSON.parse(localStorage.getItem('tb_zaps')), n = Math.floor(Date.now() / 1000); for (let i = 0; i < 70; i++) { const t0 = n - (i + 2) * 86400; S.co.bk.push({ id: 'Q' + String(i).padStart(11, '0'), cl: id, t0, t1: t0 + 3600, d: new Date(t0 * 1000).toISOString().slice(0, 10), st: 'd', by: 'c', cut: 12, at: t0 }); } localStorage.setItem('tb_zaps', JSON.stringify(S)); }, id);
  await c.open(); await c.waitForTimeout(2500); await c.act('zapopen'); await c.act('zapold');
  expect(await sheet(c)).toMatch(/Минулі · 70/); expect(await c.locator('#sheetBody .zaprow').count()).toBe(50); await c.act('zapoldm'); expect(await c.locator('#sheetBody .zaprow').count()).toBe(70); expect(await c.locator('#sheetBody [data-a=zapoldm]').count()).toBe(0);
  noErr(c);
});
test('the hours of a free cancel are those of the booking, not of the settings', async ({ phone, api }) => {
  test.setTimeout(150000);
  const { c, m, id } = await linked(phone, api, { pay: { ...PAY, left: 6 } });
  const at = Math.ceil(Date.now() / 6e5) * 600 + 20 * 3600, set = cut => api.bk.call('set', { set: { cut } }, c.uid, '', true), open = async () => { await refresh(m); await m.locator('#sheetBody [data-a=zapcanc]').first().tap(); return sheet(m); };
  // booked with 12 h, then the coach asks for 48 h: this booking is still free 20 h before
  await api.bk.call('book', { cl: id, t0: at }, c.uid, '', true); await set(48); expect(await open()).toContain('Заняття не спишеться'); await m.act('zapcango', '0'); await toastHas(m, /заняття не списано/); expect(await api.bk.bal(id)).toBe(6);
  // booked with 48 h, then 1 h: it stays late
  await api.bk.call('book', { cl: id, t0: at }, c.uid, '', true); await set(1); const t = await open(); expect(t).toContain('Спишеться 1 заняття'); expect(t).toContain('менше ніж 48 год'); await m.act('zapcango', '1'); await toastHas(m, /списано 1 заняття/); expect(await api.bk.bal(id)).toBe(5);
  // changed while the confirm sheet is open: the answer names the new condition
  await refresh(m); await m.act('zapbook'); await expect.poll(() => m.locator('#sheetBody [data-a=zaptime]').count()).toBeGreaterThan(0); await m.act('zaptime', String(BK.utc('Europe/Kyiv', kyiv(1), '19:00'))); expect(await sheet(m)).toMatch(/Скасувати без списання можна до/);
  await set(60); await m.act('zapgo'); await toastHas(m, /Запис є: .+Скасувати без списання вже не можна/);
  // unlimited: a late cancel and leaving take no lesson and do not say so
  await payIn(c, 'm'); expect(await open()).toContain('Це пізнє скасування'); expect(await sheet(m)).not.toMatch(/Спишеться|списати/); await m.act('zapcango', '1'); await toastHas(m, /заняття не списано/); expect(await api.bk.bal(id)).toBe(5);
  await api.bk.call('book', { cl: id, t0: at }, c.uid, '', true); await refresh(m); await m.act('zapleave', id); await m.act('zapleave', id); await expect.poll(() => sheet(m)).toContain('Пізніх скасувань: 1, заняття не спишуться');
  noErr(c, m);
});

for (const how of ['known', 'other phone', 'unlimited']) test(`«Почати з клієнтом» after «Не списувати» (${how}): nothing is charged and the card says so`, async ({ phone, api }) => {
  test.setTimeout(150000);
  const { c, id } = await linked(phone, api, { pay: { ...PAY, left: 6 }, ls: { 'cs:ex': JSON.stringify(['Жим лежачи']), 'cs:plans': JSON.stringify([{ id: 'pO', date: kyiv(0), who: 'Олена', name: 'Груди', items: [{ x: 0, s: [[60, 10]] }] }]) } });
  if (how === 'unlimited') await payIn(c, 'm');
  else {
    await api.bk.call('book', { cl: id, t0: Math.ceil(Date.now() / 6e4) * 60 + 60 }, c.uid, '', true); const b = (await api.bk.all())[0]; await api.bk.shift(b.id, -120); await refresh(c);
    if (how === 'known') { await c.act('zapopen'); await c.act('zapb', b.id); await c.act('zapmk', b.id + '|f'); await toastHas(c, /Заняття не списано/); } else await api.bk.call('mark', { id: b.id, st: 'f' }, c.uid, '', true);
  }
  await c.act('close'); await c.act('cloff', 'Олена'); await c.act('cloffgo', 'pO'); await c.waitForTimeout(500); await c.act('help', 'x'); await c.act('sck', '0:0'); await c.act('restskip');
  if (how === 'known') api.down = ['/api/bk/use']; // the card is right before the answer too
  await H.finish(c); const w = how === 'unlimited' ? /Заняття не списано: діє безліміт\s+Без ліміту до .+ще 6 занять/ : /Заняття не списано: ви позначили «Не списувати»\s+Залишилось 6/;
  await expect.poll(() => sheet(c)).toMatch(w); expect(await sheet(c)).not.toContain('Списано 1 заняття'); api.down = null; await refresh(c); await expect.poll(() => queue(c)).toEqual([]);
  expect(await sheet(c)).toMatch(w); expect(await api.bk.bal(id)).toBe(6); expect((await srv(api, c)).cl[0].bal).toBe(6); noErr(c);
});

test('the client chose another membership: the old order is not paid by mistake; a lesson charged before the unlimited one stays «charged»', async ({ phone, api }) => {
  test.setTimeout(150000);
  const { c, m, id } = await linked(phone, api, { pay: PAY });
  const swap = async (a, b, ok) => { await api.bk.call('buy', { cl: id, pack: a }, m.uid); await refresh(c); await c.act('zapopen'); await c.waitForTimeout(900); await api.bk.call('buy', { cl: id, pack: b }, m.uid); await c.locator(`#sheetBody [data-a=zaporder][data-x$="|${ok}"]`).first().tap(); if (!ok) await c.locator('#sheetBody [data-a=zaporder][data-x$="|0"]').first().tap(); };
  await swap('p8', 'one', 1); await toastHas(c, /Клієнт вибрав інший абонемент: Разове · 700 грн/); expect(await api.bk.bal(id)).toBe(3); await expect.poll(() => sheet(c)).toContain('Разове'); expect(await c.locator('#sheetBody .zapord').count()).toBe(1); expect((await cl(c, 'Олена')).pay.hist.length).toBe(1);
  await swap('one', 'm', 0); await toastHas(c, /Клієнт вибрав інший абонемент: Місяць онлайн/); expect(await api.bk.bal(id)).toBe(3);
  // yesterday's lesson was charged, the unlimited one is bought after it
  await api.bk.call('book', { cl: id, t0: Math.ceil(Date.now() / 6e4) * 60 + 60 }, c.uid, '', true); const b = (await api.bk.all())[0]; await api.bk.shift(b.id, -7200); await api.bk.charge(); expect(await api.bk.bal(id)).toBe(2);
  await refresh(c); await c.act('zapopen'); await c.locator('#sheetBody [data-a=zaporder][data-x$="|1"]').first().tap(); await toastHas(c, /Оплату прийнято/); await refresh(c); expect((await row(api, c)).uu).toBe(kyiv(30)); expect(await sheet(c) + (await c.act('zapold').catch(() => {}), await sheet(c))).toContain('Проведено · списано'); expect(await api.bk.bal(id)).toBe(2);
  noErr(c, m);
});

test('hints on: the client card does not jump when it is drawn again; a closed sheet still tells the result', async ({ phone, api }) => {
  const { c, m, id } = await linked(phone, api, { pay: { ...PAY, left: 6 }, ls: { tb_hints: '1' } });
  const at = BK.utc('Europe/Kyiv', kyiv(4), '10:00'); await api.bk.call('book', { cl: id, t0: at }, c.uid, '', true); await refresh(c);
  await c.act('clcardh', 'Олена'); await c.act('clsec', 'train'); await expect.poll(() => c.locator('#sheetBody .uhint').count()).toBeGreaterThan(0);
  const row = '#sheetBody .zaprow .zapmain', y = () => c.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top), row);
  // the background sync brings a new booking below the first one: the row under the finger stays where it is, in every frame
  await c.evaluate(s => { const p = document.querySelector('.panel'); p.scrollTop += document.querySelector(s).getBoundingClientRect().top - 300; }, row); await c.waitForTimeout(400);
  const y0 = await y(); await c.evaluate(s => { window.__ys = []; const f = () => { const e = document.querySelector(s); e && window.__ys.push(Math.round(e.getBoundingClientRect().top)); window.__yr = requestAnimationFrame(f); }; f(); }, row);
  await api.bk.call('book', { cl: id, t0: at + 86400 }, c.uid, '', true); await refresh(c); await expect.poll(() => c.locator('#sheetBody .zaprow').count()).toBe(2);
  const ys = await c.evaluate(() => { cancelAnimationFrame(window.__yr); return window.__ys; }); expect(Math.max(...ys.map(v => Math.abs(v - y0)))).toBeLessThanOrEqual(2);
  await c.locator(row).first().tap(); await c.waitForTimeout(400); const v = await y(); expect(v).toBeGreaterThan(0); expect(v).toBeLessThan(600); // opened and on the screen
  // slow answer, the sheet is closed meanwhile
  await refresh(m); api.slow = { '/api/bk/book': 1500 }; await m.act('zapbook'); await expect.poll(() => m.evaluate(() => document.querySelectorAll('#sheetBody [data-a=zaptime]').length)).toBeGreaterThan(0);
  await m.act('zaptime', String(BK.utc('Europe/Kyiv', kyiv(5), '11:00'))); await m.act('zapgo'); await m.evaluate(() => document.querySelector('#sheet .scrim, #sheet [data-a=close]')?.click());
  await expect.poll(() => m.txt('#toast'), { timeout: 8000 }).toContain('Запис є'); expect(await m.evaluate(() => document.querySelector('#sheet').hidden)).toBe(true);
  // the calendar is opened again while the answer is on its way: the message has the time that was booked, not what is chosen now
  await m.evaluate(() => { document.getElementById('toast').textContent = ''; }); await m.act('zapbook'); await expect.poll(() => m.evaluate(() => document.querySelectorAll('#sheetBody [data-a=zaptime]').length)).toBeGreaterThan(0);
  await m.act('zaptime', String(BK.utc('Europe/Kyiv', kyiv(6), '12:00'))); await m.act('zapgo'); await m.evaluate(() => document.querySelector('#sheet [data-a=close]').click()); await m.act('zapbook');
  await expect.poll(() => m.txt('#toast'), { timeout: 8000 }).toMatch(/Запис є.*12:00/);
  noErr(c, m);
});

// 27.12: no answer from the server: the app looks for the result several times by itself and never says «it did not work» while it is not known
const toast = (p, re) => expect.poll(() => p.txt('#toast'), { timeout: 20000 }).toMatch(re);
const clean = p => p.evaluate(() => { const t = document.getElementById('toast'); t && (t.textContent = ''); });
const lost = async (p, api, op, f, re) => { await clean(p); api.lost = ['/api/bk/' + op]; await f(); await toast(p, re); api.lost = null; };
const FAIL = /Не вдалося/, UNK = /Не вдалося підтвердити запис. Перевірте розклад пізніше/;
// how the message looks: the toast is on the screen (`shot` hides it)
const shotT = async (p, n) => { if (SHOT) { await p.waitForTimeout(350); await p.screenshot({ path: `${SHOT}/${n}.png` }); } };

// the lessons a client can still book and his active bookings of one time, as the server has them
const pickAt = async (m, t) => { await clean(m); await m.act('zapbook'); await expect.poll(() => m.locator('#sheetBody [data-a=zaptime]').count()).toBeGreaterThan(0); await m.act('zaptime', String(t)); };
const active = async (api, t) => (await api.bk.all()).filter(b => b.t0 === t && b.st === 'b').length;
const at10 = n => BK.utc('Europe/Kyiv', kyiv(n), '10:00');
const left = (m, n) => expect.poll(() => sheet(m)).toContain('Ще можна записатися: ' + n);
// every text the toast has shown
const spy = async p => { const L = []; await p.exposeFunction('__seen', t => { L.push(t); }); await p.evaluate(() => { let e = document.getElementById('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; document.body.appendChild(e); } new MutationObserver(() => window.__seen(e.textContent)).observe(e, { childList: true, characterData: true, subtree: true }); }); return L; };

test('booking: a double tap, lost after saving, saved with a delay, a failed list after a good answer: one booking, one lesson, no error shown', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { m } = await linked(phone, api, { pay: { ...PAY, left: 6 } }), seen = await spy(m);
  // two taps in one moment = one request
  await pickAt(m, at10(2)); api.bkLog = []; await m.evaluate(() => { const b = document.querySelector('#sheetBody [data-a=zapgo]'); b.click(); b.click(); document.querySelector('#sheetBody [data-a=zapgo]').click(); });
  await toast(m, /Запис є: .*10:00/); expect(api.bkLog.filter(x => x.op === 'book').length).toBe(1); expect(await active(api, at10(2))).toBe(1); await left(m, 5);
  // the server has saved, the answer is lost
  await pickAt(m, at10(3)); api.lost = ['/api/bk/book']; await m.act('zapgo'); await toast(m, /Запис є/); await shotT(m, 'obryv-1-zapys-ie'); api.lost = null; expect(await active(api, at10(3))).toBe(1); await left(m, 4);
  // the server saves 2 s after the connection is lost: the first look at the list finds nothing, the next one does
  await pickAt(m, at10(4)); api.bkLog = []; api.late = { '/api/bk/book': 2000 }; await m.act('zapgo'); await toast(m, /Запис є/); api.late = null;
  expect(api.bkLog.filter(x => x.op === 'state').length).toBeGreaterThan(1); expect(await active(api, at10(4))).toBe(1); await left(m, 3);
  // `book` is answered, the list after it is not: the booking is told at once and appears when the connection is back
  await pickAt(m, at10(5)); api.down = ['/api/bk/state']; await m.act('zapgo'); await toast(m, /Запис є/); api.down = null; await refresh(m); await left(m, 2); expect(await active(api, at10(5))).toBe(1);
  expect(seen.filter(t => FAIL.test(t))).toEqual([]);
  noErr(m);
});

test('booking: lost before saving and an unknown result: «could not confirm», the same button again = one booking', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, m, id } = await linked(phone, api, { pay: { ...PAY, left: 6 } });
  // the request has not reached the server; the button is waiting while the app looks for the booking
  await pickAt(m, at10(2)); api.bkLog = []; api.down = ['/api/bk/book']; await m.act('zapgo'); await expect.poll(() => m.locator('#sheetBody [data-a=zapgo]').isDisabled()).toBe(true); expect(await m.txt('#toast')).toBe('');
  await toast(m, UNK); expect(api.bkLog.filter(x => x.op === 'state').length).toBe(3); expect(await active(api, at10(2))).toBe(0); await expect.poll(() => m.locator('#sheetBody [data-a=zapgo]').isDisabled()).toBe(false);
  api.down = null; await clean(m); await m.act('zapgo'); await toast(m, /Запис є/); expect(await active(api, at10(2))).toBe(1); await left(m, 5);
  // saved, then no connection at all; again → the booking that is there, no second lesson
  await pickAt(m, at10(3)); api.lost = ['/api/bk/book']; api.down = ['/api/bk/state']; await m.act('zapgo'); await toast(m, UNK); await shotT(m, 'obryv-2-ne-pidtverdzheno');
  api.lost = api.down = null; await clean(m); await m.act('zapgo'); await toast(m, /Запис є/); expect(await active(api, at10(3))).toBe(1); await left(m, 4);
  // the same, but nobody presses: the booking comes by itself
  await pickAt(m, at10(4)); api.lost = ['/api/bk/book']; api.down = ['/api/bk/state']; await m.act('zapgo'); await toast(m, UNK); api.lost = api.down = null; await m.act('zapme', id); await expect.poll(() => sheet(m)).toMatch(/мої записи · 3/i); await left(m, 3);
  // the coach closes the calendar in between: the repeat still gets the booking, not «closed»
  await pickAt(m, at10(5)); api.lost = ['/api/bk/book']; api.down = ['/api/bk/state']; await m.act('zapgo'); await toast(m, UNK); api.lost = api.down = null;
  await api.bk.call('set', { set: { on: 0 } }, c.uid, 'Марко', true); await clean(m); await m.act('zapgo'); await toast(m, /Запис є/); expect(await active(api, at10(5))).toBe(1);
  noErr(m);
});

test('no answer at all: an old copy on the phone and the settings of another phone are not taken for the result', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, m } = await linked(phone, api, { pay: { ...PAY, left: 6 } }), t = at10(3);
  // the coach has cancelled the booking, the client's phone does not know it yet and books the free time again without a network
  await book(m, t); const b = (await api.bk.all()).find(x => x.st === 'b'); await pickAt(m, t); await api.bk.call('cancel', { id: b.id }, c.uid, '', true);
  api.down = true; await m.act('zapgo'); await toast(m, UNK); expect(await active(api, t)).toBe(0); api.down = null; await clean(m); await m.act('zapgo'); await toast(m, /Запис є/); expect(await active(api, t)).toBe(1);
  // the client cancels, the coach was first: his cancel is told, not «could not confirm»
  await refresh(m); await m.act('zapme'); await m.locator('#sheetBody [data-a=zapcanc]').first().tap(); await api.bk.call('cancel', { id: (await api.bk.all()).find(x => x.st === 'b').id }, c.uid, '', true); await clean(m); api.down = ['/api/bk/cancel']; await m.act('zapcango'); await toast(m, /Запис уже змінився/); api.down = null;
  // another phone of the coach has saved a day off, this one changes the text and gets no answer
  await c.act('close'); await c.act('zapset'); await c.locator('#zaphow').fill('Новий текст'); const v = [await api.bk.call('set', {}, c.uid, 'Марко', true)].flat().pop().set.v;
  await api.bk.call('set', { set: { off: [kyiv(5)], v } }, c.uid, 'Марко', true); api.down = ['/api/bk/set']; await c.act('zapsave'); await expect.poll(() => c.txt('#zaperr'), { timeout: 20000 }).toMatch(/Не вдалося підтвердити зміну/); api.down = null; expect(await c.locator('#zaphow').inputValue()).toBe('Новий текст');
  // saved, nothing came back; the second tap does not blame another phone
  await c.act('close'); await refresh(c); await c.act('zapset'); await c.locator('#zaphow').fill('Ще один текст'); api.lost = ['/api/bk/set']; api.down = ['/api/bk/state']; await c.act('zapsave'); await expect.poll(() => c.txt('#zaperr'), { timeout: 20000 }).toMatch(/Не вдалося підтвердити/);
  api.lost = api.down = null; await clean(c); await c.act('zapsave'); await toast(c, /Налаштування збережено/);
  // the sheet is closed while the app is checking: the result is told anyway
  await c.act('zapset'); await clean(c); api.down = ['/api/bk/set']; await c.locator('#zaphow').fill('Третій'); await c.act('zapsave'); await c.act('close'); await toast(c, /Не вдалося підтвердити зміну/); api.down = null;
  noErr(c, m);
});

test('the coach books several times of a client on one sheet: one request; a taken time does not stop the others; a lost answer', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, m, id } = await linked(phone, api, { pay: { ...PAY, left: 2 } }), T = [at10(3), at10(4), at10(5)], btn = t => c.locator(`#sheetBody [data-a=zaptime][data-x="${t}"]`), act = async () => (await api.bk.all()).filter(b => b.st === 'b').length;
  const open = async () => { await clean(c); await c.act('clcardh', 'Олена'); await c.act('zapnew', 'Олена'); await expect.poll(() => c.locator('#sheetBody [data-a=zaptime]').count()).toBeGreaterThan(0); };
  const pick = async t => { const d = `#sheetBody [data-a=zapday][data-x="${BK.dayOf('Europe/Kyiv', t)}"]`; if (!(await c.locator(d).count())) { await c.act('zappg', '1'); await expect.poll(() => c.locator('#sheetBody [data-a=zaptime]').count()).toBeGreaterThan(0); } await c.locator(d).tap(); await btn(t).tap(); };
  await open(); expect(await c.locator('.zappick').count()).toBe(0);
  for (const t of T) { await pick(t); expect(await btn(t).getAttribute('aria-pressed')).toBe('true'); }
  await btn(T[2]).tap(); expect(await c.locator('.zapch').count()).toBe(2); await btn(T[2] + 3600).tap(); expect(await sheet(c)).toMatch(/Вибрано · 3/i); expect(await sheet(c)).toContain('Вільно лише 2 заняття'); await shot(c, '15-kilka-trenuvan'); if (SHOT) { await c.evaluate(() => { const p = document.querySelector('.panel'); p.scrollTop = p.scrollHeight; }); await shot(c, '16-kilka-trenuvan-nyz'); await c.evaluate(() => { document.querySelector('.panel').scrollTop = 0; }); }
  // «another time» joins the same list, also right after typing (the field keeps the focus on iPhone); an overlapping one does not
  await c.evaluate(([d, h]) => { document.querySelector('#zapcd').value = d; const e = document.querySelector('#zapct'); e.value = h; e.focus(); }, [BK.dayOf('Europe/Kyiv', T[0]), '14:30']); await c.act('zapother'); expect(await c.locator('.zapch').count()).toBe(4);
  await c.evaluate(() => { document.querySelector('#zapct').value = '15:00'; }); await c.act('zapother'); await toast(c, /Перетинається/); expect(await c.locator('.zapch').count()).toBe(4);
  await c.locator('.zapch').nth(1).tap(); expect(await c.locator('.zapch').count()).toBe(3);
  await clean(c); api.bkLog = []; await c.evaluate(() => { const b = document.querySelector('#sheetBody [data-a=zapgom]'); b.click(); b.click(); }); await toast(c, /Записано тренувань: 3/); expect(await act()).toBe(3); expect(api.bkLog.filter(x => x.op === 'books').length).toBe(1);
  await expect.poll(() => c.evaluate(() => !!document.querySelector('#clcardmark'))).toBe(true); expect(await c.locator('#sheetBody .zaprow').count()).toBe(3);
  // one of the chosen times is taken before the tap: the rest are booked, the sheet stays and says which one is not
  await open(); await pick(at10(6)); await pick(at10(7)); await api.bk.call('book', { cl: id, t0: at10(6) + 1800 }, c.uid, 'Марко', true); await c.evaluate(() => document.querySelector('#zapct').focus()); await c.act('zapgom'); // the field keeps the focus, the sheet is drawn anyway
  await toast(c, /Записано тренувань: 1\. Не записано, час зайнято або минув: .+10:00/);
  expect(await act()).toBe(5); await expect.poll(() => btn(at10(7)).count()).toBe(0); expect(await c.locator('.zappick').count()).toBe(0);
  // the answer is lost: found in the state; no network at all: the choice stays and the second tap books once
  await open(); await pick(at10(8)); await pick(at10(9)); api.lost = ['/api/bk/books']; await c.act('zapgom'); await toast(c, /Записано тренувань: 2/); api.lost = null; expect(await act()).toBe(7);
  await open(); await pick(at10(10)); await pick(at10(11)); api.down = ['/api/bk/books']; await c.act('zapgom'); await toast(c, /Не вдалося підтвердити запис/); api.down = null; await expect.poll(() => c.locator('.zapch').count()).toBe(2); await clean(c); await c.act('zapgom'); await toast(c, /Записано тренувань: 2/); expect(await act()).toBe(9);
  // a time the client has already and a date after a year are not taken; a booking made before is no proof that a lost request has arrived
  await open(); const other = (d, h) => c.evaluate(([d, h]) => { document.querySelector('#zapcd').value = d; document.querySelector('#zapct').value = h; }, [d, h]);
  await other(BK.dayOf('Europe/Kyiv', at10(9)), '10:00'); await c.act('zapother'); await toast(c, /вже записано на цей час/); await clean(c); await other(BK.dayOf('Europe/Kyiv', at10(380)), '10:00'); await c.act('zapother'); await toast(c, /не далі ніж на рік/); expect(await c.locator('.zapch').count()).toBe(0);
  await pick(at10(12)); await pick(at10(13)); await api.bk.call('book', { cl: id, t0: at10(12) }, c.uid, 'Марко', true); await refresh(c); await clean(c); api.down = ['/api/bk/books']; await c.act('zapgom'); await toast(c, /Не вдалося підтвердити запис/); api.down = null; expect(await c.locator('.zapch').count()).toBe(2); await clean(c); await c.act('zapgom'); await toast(c, /Записано тренувань: 2/); expect(await act()).toBe(11);
  await refresh(m); await m.act('zapme', id); expect(await m.locator('#sheetBody [data-a=zapcanc]').count()).toBe(11); noErr(c, m);
});

test('two clients book one time at the same moment: one booking, the other is told that it is taken and keeps the lesson', async ({ phone, api }) => {
  test.setTimeout(200000);
  const { c, m } = await linked(phone, api, { pay: { ...PAY, left: 6 }, extra: [{ n: 'Ірина', at: Date.now() - DAY, pay: { ...PAY, left: 6 } }] });
  await c.act('clcardh', 'Ірина'); const l0 = await c.lastLink(); await c.act('zapinv', 'Ірина'); await expect.poll(() => c.lastLink()).not.toBe(l0);
  const k = await phone({ first: 'Ірина' }); await k.open(await c.lastLink()); await expect.poll(() => k.evaluate(() => !!document.querySelector('#sheetBody .zapbal')), { timeout: 15000 }).toBe(true);
  for (const [n, lose] of [[2, false], [3, true]]) { // the second time both answers are lost
    const t = at10(n); await pickAt(m, t); await pickAt(k, t); api.lost = lose ? ['/api/bk/book'] : null;
    await Promise.all([m.act('zapgo'), k.act('zapgo')]);
    const re = lose ? /Запис є|Не вдалося підтвердити/ : /Запис є|уже зайнято/; await toast(m, re); await toast(k, re); api.lost = null;
    const T = [await m.txt('#toast'), await k.txt('#toast')]; expect(T.filter(x => /Запис є/.test(x)).length, T.join(' | ')).toBe(1);
    expect((await api.bk.all()).filter(b => b.t0 === t && b.st === 'b').length).toBe(1);
  }
  await refresh(m); await refresh(k); const P = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_zaps')).me[0]); const a = await P(m), b = await P(k); expect([a.bal, b.bal, a.pend + b.pend]).toEqual([6, 6, 2]);
  noErr(c, m, k);
});

test('a lost answer: cancel, order, leave of the client; order, mark, cancel, clear, settings of the coach', async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, m, id } = await linked(phone, api, { pay: { ...PAY, left: 6 } }), at = BK.utc('Europe/Kyiv', kyiv(3), '10:00');
  await book(m, at); await m.locator('#sheetBody [data-a=zapcanc]').tap();
  await lost(m, api, 'cancel', () => m.locator('#sheetBody [data-a=zapcango]').tap(), /Запис скасовано, заняття не списано/); await expect.poll(() => sheet(m)).toContain('Скасовано');
  await m.act('zapbuy', id); await m.act('zappk', 'p8');
  await lost(m, api, 'buy', () => m.act('zapsend'), /Заявку надіслано/); await expect.poll(() => sheet(m)).toMatch(/чекаємо підтвердження/i);
  // the coach
  await refresh(c); await c.act('zapopen'); await expect.poll(() => c.locator('#sheetBody [data-a=zaporder]').count()).toBe(2);
  await lost(c, api, 'order', () => c.locator('#sheetBody [data-a=zaporder]').first().tap(), /Оплату прийнято/); await expect.poll(async () => (await cl(c, 'Олена')).pay.left).toBe(14); expect(await api.bk.bal(id)).toBe(14);
  await api.bk.call('book', { cl: id, t0: at }, c.uid, '', true); const b = (await api.bk.all()).find(x => x.st === 'b'); await api.bk.shift(b.id, -86400 * 4); await api.bk.charge(); await refresh(c);
  await c.act('zapold');
  await lost(c, api, 'mark', () => c.act('zapmk', b.id + '|f'), /Заняття не списано/); expect(await api.bk.bal(id)).toBe(14);
  await api.bk.call('book', { cl: id, t0: at }, c.uid, '', true); await refresh(c); const b2 = (await api.bk.all()).find(x => x.st === 'b');
  await lost(c, api, 'cancel', async () => { await c.act('zapcx', b2.id); await c.act('zapcx', b2.id); }, /Запис скасовано/); expect((await api.bk.all()).find(x => x.id === b2.id).st).toBe('x');
  await lost(c, api, 'clear', async () => { await c.act('zapclr'); await c.act('zapclr'); }, /Список очищено/);
  await c.act('zapset'); await c.locator('#sheetBody [data-z=len]').first().fill('45');
  await lost(c, api, 'set', () => c.act('zapsave'), /Налаштування збережено/);
  await refresh(m); await m.act('zapme', id);
  await lost(m, api, 'leave', async () => { await m.act('zapleave', id); await m.act('zapleave', id); }, /Вас відключено від запису/);
  // no connection at all: neither «done» nor «failed»
  await clean(c); api.down = true; await c.act('zapset'); await c.act('zapsave'); await expect.poll(() => c.txt('#zaperr'), { timeout: 15000 }).toMatch(/Не вдалося підтвердити зміну/); api.down = null;
  noErr(c, m);
});

test('two coaches: the answer about one never asks or charges for the other', async ({ phone, api }) => {
  const { m, id } = await linked(phone, api, { pay: { ...PAY, left: 6 } }), now = Math.floor(Date.now() / 1000);
  // a second coach of the same client
  const c2 = await phone({ first: 'Іван', coach: true, ls: { 'cs:cl': JSON.stringify([{ n: 'Олена', at: Date.now(), pay: { ...PAY, left: 6 } }]) } });
  await api.bk.call('set', { set: JSON.parse(JSON.stringify(SET)) }, c2.uid, 'Іван', true); await c2.open(); await c2.waitForTimeout(1500);
  await c2.act('clcardh', 'Олена'); await c2.act('zapinv', 'Олена'); await expect.poll(async () => (await c2.lastLink()) || '').toMatch(/^book_/);
  await m.open(await c2.lastLink()); const id2 = (await cl(c2, 'Олена')).bk.i; await expect.poll(() => m.evaluate(() => !!document.querySelector('#sheetBody .zapbal')), { timeout: 15000 }).toBe(true);
  // late bookings: one with the first coach, two with the second
  for (const [k, d, h] of [[id, 3, 5], [id2, 3, 6], [id2, 4, 8]]) { const t0 = BK.utc('Europe/Kyiv', kyiv(d), '10:00'), r = [await api.bk.call('book', { cl: k, t0 }, m.uid, 'Олена')].flat().pop(); expect(r.ok, JSON.stringify(r)).toBeTruthy(); await api.bk.shift(r.id, now + h * 3600 - t0); }
  await refresh(m); const bal = await api.bk.bal(id2), txt = () => m.txt('#sheetBody [data-a=zapleave]');
  await m.act('zapme', id2); const calm = await txt();
  await m.act('zapme', id); api.slow = { '/api/bk/leave': 1200 }; await m.act('zapleave', id); await m.act('zapleave', id);
  await m.evaluate(() => document.querySelector('#sheet [data-a=close]').click()); await m.act('zapme', id2);
  await expect.poll(() => m.txt('#toast'), { timeout: 8000 }).toContain('Ви не відключилися'); expect(await txt()).toBe(calm);
  // leaving the second coach asks with his own number
  api.slow = null; await m.act('zapleave', id2); expect(await txt()).not.toContain('спишемо'); await m.act('zapleave', id2);
  await expect.poll(txt).toContain('спишемо 2'); expect(await api.bk.bal(id2)).toBe(bal);
  // the question went away unanswered: the next tap starts from the beginning, without the old number
  await expect.poll(txt, { timeout: 12000 }).not.toContain('спишемо'); await m.act('zapleave', id2); expect(await txt()).not.toContain('спишемо');
  // the question is on, one more late lesson is booked at once: back on the sheet nothing is asked with the old number
  await m.act('zapleave', id2); await expect.poll(txt).toContain('спишемо 2'); await m.act('zapbook'); await expect.poll(() => m.evaluate(() => document.querySelectorAll('#sheetBody [data-a=zaptime]').length)).toBeGreaterThan(0);
  await m.act('zaptime', await m.evaluate(() => document.querySelector('#sheetBody [data-a=zaptime]').dataset.x)); await m.act('zapgo');
  await expect.poll(() => m.evaluate(() => !!document.querySelector('#sheetBody .zapbal')), { timeout: 8000 }).toBe(true); expect(await txt()).toBe(calm); expect(await api.bk.bal(id2)).toBe(bal);
  // and a confirmed leave of the first coach does not close the sheet of the second one
  await m.act('zapme', id); await m.act('zapleave', id); await m.act('zapleave', id); await expect.poll(txt).toContain('спишемо 1');
  api.slow = { '/api/bk/leave': 1200 }; await m.act('zapleave', id); await m.evaluate(() => document.querySelector('#sheet [data-a=close]').click()); await m.act('zapme', id2);
  await expect.poll(() => m.txt('#toast'), { timeout: 8000 }).toContain('Вас відключено'); expect(await txt()).toBe(calm); expect(await api.bk.bal(id2)).toBe(bal);
  noErr(m, c2);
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
  await walk(c, 'zapcal coach, chosen', async () => { await c.act('zapnew', 'Олена'); await expect.poll(() => c.locator('#sheetBody [data-a=zaptime]').count()).toBeGreaterThan(1); for (const n of [0, 1]) await c.locator('#sheetBody [data-a=zaptime]').nth(n).tap(); }, /zapgom/);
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
