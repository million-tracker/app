// Owner 17.12: direct link from Instagram to a coach profile — ?startapp=coach_<profile №>__<label> (e.g. coach_12__ig_profile).
// The app opens the public card at once (no catalog list under it), Telegram «Back» → home (the mini app stays open);
// a bad / unknown / hidden number → home, no error. «Записатися» → /api/coach/sign → «Дякую! Тренер напише вам найближчим часом».
// The label itself is written by the server from the signed initData (smoke test in api).
const { test, expect, BAD } = require('../fixtures');
const fs = require('fs'), path = require('path');
// the parser itself, taken from index.html (the app's code lives in its own scope, not on window)
const SRC = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const CoP = eval('(' + /const CoP=(t=>\{.*?\}),CoF=/.exec(SRC)[1] + ')');

const until = () => Math.floor(Date.now() / 1000) + 30 * 864e2;
const KATE = { id: '7001', pid: 12, n: 'Катерина Тренер', f: 'on', sp: ['fit'], exp: 5, pr: '2000 грн', ab: 'Силові тренування онлайн.', u: 'kate_coach', ph: '', ig: '', ls: [], cs: 0 };
const OLA = { id: '7002', pid: 13, n: 'Ola NoUser', f: 'on', sp: ['fit'], exp: 2, pr: '', ab: '', u: '', ph: '+380501112233', ig: '', ls: [], cs: 0 };
function withCoaches(api, { sign } = {}) {
  const h0 = api.handle; api.sign = [];
  api.handle = (p, body, uid) => {
    if (p === '/api/coach/list') return { list: [KATE, OLA] };
    if (p === '/api/coach/me') return { p: String(uid) === KATE.id ? KATE : null, hits: { v: 3, c: 1 }, blocked: false, u: 'kate_coach' };
    if (p === '/api/coach/sign') { api.sign.push({ uid, id: body.id, sp: new URLSearchParams(body.initData).get('user') && body.id }); return sign ? sign(body, uid) : { ok: true, un: 1 }; }
    return h0(p, body, uid);
  };
}
const state = p => p.evaluate(() => ({ open: !document.getElementById('sheet').hidden, kind: document.querySelector('#sheetBody [data-a="cdback"]') ? 'cdp' : '', body: document.getElementById('sheetBody').innerText, closed: window.__closed || 0 }));
const back = p => p.evaluate(() => Telegram.WebApp.BackButton._h.slice(-1)[0]());

test('start_param parser: coach_<№>__<label>', async () => {
  const r = [
    'coach_123__ig_profile', 'coach_123', 'coach_12__ig_profile_extra', 'coach_', 'coach_12__', 'coach_1%2__ig', 'coach_12__ig profile',
    'coach12', 'c7001', 'ig_profile', 'coach_' + '9'.repeat(21) + '__ig', '', null,
  ].map(CoP);
  expect(r).toEqual([
    { id: '123', s: 'ig_profile' }, { id: '123', s: '' }, { id: '12', s: 'ig_profile_extra' }, null, null, null, null,
    null, null, null, null, null, null,
  ]);
});

for (const [lang, ok, btn] of [['uk', 'Дякую! Тренер напише вам найближчим часом', 'Записатися'], ['ru', 'Спасибо! Тренер напишет вам в ближайшее время', 'Записаться'], ['en', 'Thank you! The coach will message you soon', 'Sign up']]) {
  test('coach link opens the card, Back → home, «' + btn + '» sends the request (' + lang + ')', async ({ phone, api }) => {
    withCoaches(api);
    const p = await phone({ lang, first: 'Оля', un: 'olia_fan' });
    await p.open('coach_12__ig_profile'); await p.waitForTimeout(800);
    let s = await state(p);
    expect(s.open).toBe(true); expect(s.kind).toBe('cdp');
    expect(s.body).toContain(KATE.n); expect(s.body).not.toMatch(BAD);
    const L = await p.acts('#sheetBody [data-a]');
    expect(L.filter(x => x.a === 'cdsign').map(x => x.t)).toEqual([btn]);
    expect(L.filter(x => x.a === 'cdwrite')).toEqual([]); // owner 18.12: only «Записатися», no «Написати в Telegram»
    // the line under the button says the coach writes first; it fits on iPhone 13 (≤ 2 lines, no horizontal overflow)
    const H = { uk: 'Натисніть «Записатися» — тренер сам напише вам у Telegram.', ru: 'Нажмите «Записаться» — тренер сам напишет вам в Telegram.', en: 'Tap “Sign up” — the coach will message you in Telegram.' }[lang];
    expect((await state(p)).body.replace(/\u00a0/g, ' ')).toContain(H);
    const fit = await p.evaluate(() => { const e = document.querySelector('.cosgh'); const lh = parseFloat(getComputedStyle(e).lineHeight); return { lines: Math.round(e.getBoundingClientRect().height / lh), over: e.scrollWidth > e.clientWidth }; });
    expect(fit.lines).toBeLessThanOrEqual(2); expect(fit.over).toBe(false);
    if (lang === 'uk') await p.screenshot({ path: '/tmp/coachlink/6-card-one-button-uk.png' }).catch(() => {});
    if (lang === 'uk') await p.screenshot({ path: '/tmp/coachlink/1-card-uk.png' }).catch(() => {});
    await p.locator('#sheetBody [data-a="cdsign"]').click(); await p.waitForTimeout(500);
    expect(api.sign.map(x => x.id)).toEqual(['7001']);
    s = await state(p); expect(s.body).toContain(ok); expect(s.body).not.toContain(btn + '\n');
    expect(await p.acts('#sheetBody [data-a="cdsign"]')).toEqual([]);
    if (lang === 'uk') await p.screenshot({ path: '/tmp/coachlink/2-signed-uk.png' }).catch(() => {});
    // «← Усі тренери» inside the card → the list; Back → the card again; Back → home
    await p.locator('#sheetBody [data-a="cdback"]').click(); await p.waitForTimeout(400);
    expect((await state(p)).body).toContain(OLA.n);
    await back(p); await p.waitForTimeout(400);
    expect((await state(p)).kind).toBe('cdp');
    await back(p); await p.waitForTimeout(400);
    s = await state(p); expect(s.open).toBe(false); expect(s.closed).toBe(0);
    expect(await p.locator('#view').innerText()).not.toMatch(BAD);
    if (lang === 'uk') await p.screenshot({ path: '/tmp/coachlink/3-back-home-uk.png' }).catch(() => {});
    expect(p.errs).toEqual([]);
  });
}

// QA 17.12: a NEW user (first launch, no consent yet) — consent sheet first, then the card; Telegram «Back» → home, never the consent sheet again
test('coach link for a new user: consent → card → Back → home', async ({ phone, api }) => {
  withCoaches(api);
  for (const lang of ['uk', 'ru', 'en']) {
    const p = await phone({ lang });
    await p.context().addInitScript(() => { if (location.pathname === '/__blank' || localStorage.getItem('__new')) return; ['cs:ok16', 'cs:tos1', 'tb_consent', 'tb_onb'].forEach(k => localStorage.removeItem(k)); localStorage.setItem('__new', '1'); });
    await p.open('coach_12__ig_profile'); await p.waitForTimeout(800);
    expect(await p.acts('#sheetBody [data-a="consent"]'), lang).toHaveLength(1);
    await p.locator('#sheetBody [data-a="consent"]').click(); await p.waitForTimeout(1200);
    expect((await state(p)).kind, lang).toBe('cdp');
    await back(p); await p.waitForTimeout(400);
    const s = await state(p);
    expect(await p.acts('#sheetBody [data-a="consent"]'), lang).toEqual([]);
    expect(s.open && s.kind, lang).not.toBe('cdp'); expect(s.closed, lang).toBe(0); // home (or the newcomer's «Вітаємо» sheet over it)
    expect(p.errs, lang).toEqual([]);
  }
});

test('coach link: unknown / garbage / other formats → home, no error, no catalog', async ({ phone, api }) => {
  test.setTimeout(120000);
  withCoaches(api);
  for (const sp of ['coach_999__ig_profile', 'coach_', 'coach_%%__ig', 'coach_12__ig profile', 'coachx', 'coach_abc']) {
    const p = await phone({});
    await p.open(sp); await p.waitForTimeout(900);
    const s = await state(p);
    expect(s.open, sp).toBe(false);
    expect(await p.evaluate(() => (document.getElementById('toast') || {}).className || ''), sp).not.toBe('show');
    expect(p.errs, sp).toEqual([]);
  }
  // server down: home, no error
  const p = await phone({}); api.down = ['/api/coach/list'];
  await p.open('coach_12__ig_profile'); await p.waitForTimeout(900);
  expect((await state(p)).open).toBe(false); expect(p.errs).toEqual([]);
  api.down = false;
});

test('coach link without a source; a coach without a username; the catalog id (Telegram id) works too', async ({ phone, api }) => {
  withCoaches(api);
  const p = await phone({});
  await p.open('coach_13'); await p.waitForTimeout(800);
  expect((await state(p)).body).toContain(OLA.n);
  // a coach without a username: «Записатися» is there (the bot reaches the coach by id)
  expect((await p.acts('#sheetBody [data-a]')).map(x => x.a)).toContain('cdsign');
  const q = await phone({}); await q.open('coach_7001__ig_profile'); await q.waitForTimeout(800);
  expect((await state(q)).body).toContain(KATE.n);
  expect(p.errs).toEqual([]); expect(q.errs).toEqual([]);
});

test('«Записатися»: already sent today, no username hint, network error, old server', async ({ phone, api }) => {
  let mode = 'again';
  withCoaches(api, { sign: () => mode === 'again' ? [429, { error: 'again' }] : mode === 'down' ? [502, { error: 'send' }] : [404, { error: 'not found' }] });
  const p = await phone({});
  await p.open('coach_12__ig_profile'); await p.waitForTimeout(800);
  await p.evaluate(() => { Telegram.WebApp.initDataUnsafe.user.username = ''; }); // a person without a Telegram username
  await p.locator('#sheetBody [data-a="cdsign"]').click(); await p.waitForTimeout(500);
  let b = (await state(p)).body;
  expect(b).toContain('Дякую! Тренер напише вам найближчим часом'); expect(b).toContain('Заявку вже надіслано сьогодні.');
  expect(b).toContain('немає імені користувача'); expect(b).not.toContain('Натисніть «Записатися»'); expect(b).not.toContain('напишіть тренеру самі');
  await p.screenshot({ path: '/tmp/coachlink/4-again-nouser-uk.png' }).catch(() => {});
  // error: toast, the button comes back
  const q = await phone({}); mode = 'down';
  await q.open('coach_12__ig_profile'); await q.waitForTimeout(800);
  await q.locator('#sheetBody [data-a="cdsign"]').click(); await q.waitForTimeout(400);
  expect(await q.evaluate(() => document.getElementById('toast').textContent)).toContain('Не вдалося надіслати');
  expect((await q.acts('#sheetBody [data-a="cdsign"]')).length).toBe(1);
  // old server (no /api/coach/sign): opens the chat with the coach as «Написати» did
  mode = 'old'; await q.locator('#sheetBody [data-a="cdsign"]').click(); await q.waitForTimeout(400);
  expect((await q.opened()).some(x => x.includes('t.me/kate_coach'))).toBe(true);
  expect(p.errs).toEqual([]); expect(q.errs).toEqual([]);
});

test('«Моя анкета»: number and the ready link to copy', async ({ phone, api }) => {
  withCoaches(api);
  const p = await phone({ coach: true, un: 'kate_coach' });
  // this phone plays Kate: /api/coach/me answers her profile for uid 7001 only, so map it
  const h = api.handle; api.handle = (path, body, uid) => path === '/api/status' ? { ...h(path, body, uid), trial: false } : h(path, body, path === '/api/coach/me' ? 7001 : uid);
  await p.open(); await p.act('cdedit'); await p.waitForTimeout(800);
  const b = (await state(p)).body;
  expect(b).toContain('Номер анкети'); expect(b).toContain('№12');
  expect(b).toContain('https://t.me/set_tracker_bot/train?startapp=coach_12__ig_profile');
  expect((await p.acts('#sheetBody [data-a="cdcplnk"]')).length).toBe(1);
  await p.locator('#sheetBody [data-a="cdcplnk"]').click(); await p.waitForTimeout(300);
  expect(await p.locator('#sheetBody [data-a="cdcplnk"]').innerText()).toMatch(/Скопійовано|Виділено/);
  await p.locator('.colk').scrollIntoViewIfNeeded(); await p.screenshot({ path: '/tmp/coachlink/5-my-profile-link-uk.png' }).catch(() => {});
  expect(b).toContain('записалися або відкрили контакти'); expect(b).not.toContain('натиснули «Написати»');
  // own card unchanged: no «Записатися», «Написати в Telegram» as before, plus «Як бачать клієнти» (owner 18.12)
  await p.act('cdopen', '7001'); await p.waitForTimeout(400);
  expect(await p.acts('#sheetBody [data-a="cdsign"]')).toEqual([]);
  expect((await p.acts('#sheetBody [data-a="cdwrite"]')).length).toBe(1);
  expect((await p.acts('#sheetBody [data-a="cdprev"]')).map(x => x.t)).toEqual(['Як бачать клієнти']);
  expect(p.errs).toEqual([]);
});

// Owner 18.12: «Як анкету бачать клієнти» showed the owner's own card (no «Записатися»). The preview = exactly the client's card:
// one «Записатися» + the line under it, no «Написати в Telegram», no «Поділитися своєю анкетою»; a banner says it is a preview;
// «Записатися» sends nothing (hint toast); «← Моя анкета» and Telegram «Back» return to «Моя анкета» (typed edits kept).
const PV = {
  uk: { sh: 'Поділитися анкетою', shh: 'Це попередній перегляд — клієнт тут поділиться вашою анкетою.', bk: 'Назад', b: 'Записатися', ban: 'Так вашу анкету бачать клієнти', hint: 'Це попередній перегляд — клієнт тут надішле вам заявку.', my: 'Моя анкета', cv: 'Як бачать клієнти', prev: 'Як анкету бачать клієнти' },
  ru: { sh: 'Поделиться анкетой', shh: 'Это предпросмотр — здесь клиент поделится вашей анкетой.', bk: 'Назад', b: 'Записаться', ban: 'Так вашу анкету видят клиенты', hint: 'Это предпросмотр — здесь клиент отправит вам заявку.', my: 'Моя анкета', cv: 'Как видят клиенты', prev: 'Как анкету видят клиенты' },
  en: { sh: 'Share profile', shh: 'This is a preview — here a client shares your profile.', bk: 'Back', b: 'Sign up', ban: 'This is how clients see your profile', hint: 'This is a preview — here a client sends you a request.', my: 'My profile', cv: 'Client view', prev: 'Preview as a client' },
};
for (const lang of ['uk', 'ru', 'en']) {
  test('«Як анкету бачать клієнти»: client view, no request sent, Back → «Моя анкета» (' + lang + ')', async ({ phone, api }) => {
    const T = PV[lang];
    withCoaches(api);
    const p = await phone({ lang, coach: true, un: 'kate_coach' });
    const h = api.handle; api.handle = (path, body, uid) => path === '/api/status' ? { ...h(path, body, uid), trial: false } : h(path, body, path === '/api/coach/me' ? 7001 : uid);
    await p.open(); await p.act('cdedit'); await p.waitForTimeout(800);
    // an unsaved edit in the form survives the trip to the preview and back
    await p.evaluate(() => { const e = document.getElementById('cepr'); e.value = '2500 грн'; e.dispatchEvent(new Event('input', { bubbles: true })); });
    const pv = await p.acts('#sheetBody [data-a="cdprev"]');
    expect(pv.map(x => x.t)).toEqual([T.prev]);
    await p.locator('#sheetBody [data-a="cdprev"]').click(); await p.waitForTimeout(500);
    const L = await p.acts('#sheetBody [data-a]');
    const b = await p.evaluate(() => document.getElementById('sheetBody').innerText.replace(/\u00a0/g, ' '));
    expect(L.filter(x => x.a === 'cdpvsign').map(x => x.t)).toEqual([T.b]);
    expect(L.filter(x => ['cdsign', 'cdwrite', 'cdshare', 'cdprev', 'cdback'].includes(x.a))).toEqual([]);
    // QA 18.12: the client's card has «Поділитися анкетою» too — the preview shows it (no action), the back link says where it goes
    expect(L.filter(x => x.a === 'cdpvshare').map(x => x.t)).toEqual([T.sh]);
    expect(L.filter(x => x.a === 'cdpvx').map(x => x.t)).toEqual(['← ' + T.my]);
    expect(b).toContain(T.ban); expect(b).not.toMatch(BAD);
    expect(await p.locator('#sheetBody .cosgh').count()).toBe(1);
    // the banner and the back link fit on iPhone 13 (one line, no overflow)
    const fit = await p.evaluate(() => { const e = document.querySelector('.cdpvb span'); const lh = parseFloat(getComputedStyle(e).lineHeight) || 20; return { lines: Math.round(e.getBoundingClientRect().height / lh), over: document.querySelector('.cdpvb').scrollWidth > document.querySelector('.cdpvb').clientWidth }; });
    expect(fit.lines).toBeLessThanOrEqual(1); expect(fit.over).toBe(false);
    if (lang === 'uk') await p.screenshot({ path: '/tmp/cprev/2-preview-uk.png' }).catch(() => {});
    await p.locator('#sheetBody [data-a="cdpvsign"]').click(); await p.waitForTimeout(400);
    expect(api.sign).toEqual([]);
    expect(await p.evaluate(() => document.getElementById('toast').textContent)).toContain(T.hint);
    expect((await p.acts('#sheetBody [data-a="cdpvsign"]')).length).toBe(1); // nothing changed on the card
    const op0 = (await p.opened()).length;
    await p.locator('#sheetBody [data-a="cdpvshare"]').click(); await p.waitForTimeout(400);
    expect(await p.evaluate(() => document.getElementById('toast').textContent)).toContain(T.shh);
    expect((await p.opened()).length).toBe(op0); // nothing shared
    expect((await p.acts('#sheetBody [data-a="cdpvshare"]')).length).toBe(1);
    if (lang === 'uk') await p.screenshot({ path: '/tmp/cprev/3-preview-tap-uk.png' }).catch(() => {});
    // «← Моя анкета» inside the sheet → the form with the unsaved edit
    await p.locator('#sheetBody [data-a="cdpvx"]').click(); await p.waitForTimeout(400);
    expect(await p.evaluate(() => (document.getElementById('cepr') || {}).value)).toBe('2500 грн');
    expect((await p.acts('#sheetBody [data-a="cdprev"]')).length).toBe(1);
    // again, now with Telegram «Back»
    await p.locator('#sheetBody [data-a="cdprev"]').click(); await p.waitForTimeout(400);
    await back(p); await p.waitForTimeout(400);
    expect(await p.evaluate(() => (document.getElementById('cepr') || {}).value)).toBe('2500 грн');
    let s = await state(p); expect(s.open).toBe(true); expect(s.closed).toBe(0);
    // own card from the catalog / link: «Як бачать клієнти» → the same preview, Back → the own card
    await p.act('cdopen', '7001'); await p.waitForTimeout(400);
    if (lang === 'uk') await p.screenshot({ path: '/tmp/cprev/1-own-card-uk.png' }).catch(() => {});
    expect((await p.acts('#sheetBody [data-a="cdprev"]')).map(x => x.t)).toEqual([T.cv]);
    await p.locator('#sheetBody [data-a="cdprev"]').click(); await p.waitForTimeout(400);
    expect((await p.acts('#sheetBody [data-a="cdpvsign"]')).length).toBe(1);
    expect((await p.acts('#sheetBody [data-a="cdwrite"]'))).toEqual([]);
    expect((await p.acts('#sheetBody [data-a="cdpvx"]')).map(x => x.t)).toEqual(['← ' + T.bk]);
    expect((await p.acts('#sheetBody [data-a="cdpvshare"]')).map(x => x.t)).toEqual([T.sh]);
    await back(p); await p.waitForTimeout(400);
    expect((await p.acts('#sheetBody [data-a="cdprev"]')).length).toBe(1);
    expect((await p.acts('#sheetBody [data-a="cdwrite"]')).length).toBe(1);
    expect(api.sign).toEqual([]);
    expect(p.errs).toEqual([]);
  });
}
