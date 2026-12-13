// Owner 12.12: «План тренера заменяет все свои планы: тренировок и питание».
// A coach menu (link m<id> or the server inbox) replaces the client's own menu by itself — no «Зробити моїм планом харчування».
// Facts stay: today's eaten meal and written-in product, past fx_ and stored day totals; fx_ of future dates is dropped.
// The same menu again (link reopened, inbox repeat) never overwrites the client's edits; a new send replaces.
// Coach: own link = preview, «Меню доставлено: <ім’я>» on the coach home. Old server (inbox without menus) = link only, no error.
const fs = require('fs');
const { test, expect, BAD } = require('../fixtures');

const SHOTS = process.env.SHOTS || '/tmp/ccmenu';
fs.mkdirSync(SHOTS, { recursive: true });
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const notices = p => p.evaluate(() => [...document.querySelectorAll('#view .ntc')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
const relaunch = async p => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
// the phone runs in Europe/Kyiv (fixtures.js); the runner may be in UTC — take the Kyiv calendar day
const KD = (sh = 0) => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' })); d.setDate(d.getDate() + sh); return d; };
const wd = d => (d.getDay() + 6) % 7;
const week = (meals) => { const o = {}; for (let i = 0; i < 7; i++) o[i] = JSON.parse(JSON.stringify(meals)); return o; };
// a client menu of the coach in storage (mpidx + mpm_ + mpd_), like «Скласти меню» for a client
function clientMenu(who, name, kcal = 300, id = 'mc1') {
  const meals = [{ n: 'Сніданок', i: [['Вівсянка', 100, kcal, 12, 6, 60]] }, { n: 'Обід', i: [['Курка', 200, 165, 31, 4, 0]] }, { n: 'Вечеря', i: [['Риба', 150, 120, 20, 4, 0]] }];
  const ls = { 'cs:mpidx': JSON.stringify([id]), ['cs:mpm_' + id]: JSON.stringify({ id, who, name, t: { k: 2000, p: 150, f: 60, c: 200 } }) };
  const W = week(meals); for (let i = 0; i < 7; i++) ls['cs:mpd_' + id + '_' + i] = JSON.stringify(W[i]);
  return ls;
}
// «Надіслати план харчування» in the client menu; true = the Telegram share dialog opened (link way)
async function sendMenu(c, who) {
  await c.act('clmenu2', who); await c.waitForTimeout(500);
  const n0 = (await c.opened()).length;
  await c.act('mpsend'); await c.waitForTimeout(1800);
  return (await c.opened()).length > n0;
}
// the client's own menu + facts: today meal 0 marked by the old version (ignored for today since 13.12), a product written in today in meal 1, fx_ yesterday (past) and in 3 days (future), stored eatt_ yesterday
function ownMenu() {
  const T = KD(), t = ymd(T), y = ymd(KD(-1)), f = ymd(KD(3)), w = wd(T);
  const ls = { tb_mpfx: '1', 'cs:mpm_me': JSON.stringify({ id: 'me', name: 'Моє меню', t: { k: 2200, p: 140, f: 70, c: 250 } }) };
  const W = week([{ n: 'Прийом 1', i: [['Сирники', 200, 220, 15, 10, 20]] }, { n: 'Прийом 2', i: [['Гречка', 150, 110, 4, 1, 21]] }]);
  W[w][1].i.push(['Яблуко', 150, 52, 0.3, 0.2, 14, 0, 0, t]); // written in today
  for (let i = 0; i < 7; i++) ls['cs:mpd_me_' + i] = JSON.stringify(W[i]);
  ls['cs:eat_' + t] = '[0]'; ls['cs:eat_' + y] = '[1]';
  ls['cs:fx_' + y] = JSON.stringify({ m: { 1: [['Плов', 300, 180, 6, 7, 24]] }, x: [['Кава', 200, 2, 0, 0, 0]] });
  ls['cs:fx_' + f] = JSON.stringify({ m: {}, x: [['Торт', 100, 400, 5, 20, 50]] });
  ls['cs:eatt_' + y] = JSON.stringify({ k: 544, p: 18, f: 21, c: 72, n: 1, m: 2 });
  return { ls, t, y, f, w };
}
// «З’їдено» of the shown day (day card .fbx), first number
const fbx = p => p.evaluate(() => { const e = document.querySelector('#view .fbx'); return e ? +e.innerText.replace(/(\d)\s(\d{3})/g, '$1$2').match(/\d+/)[0] : null; });
const eatenOn = async (m, d) => { await m.act('tab', 'food'); await m.waitForTimeout(400); await m.act('mcd', d); await m.waitForTimeout(500); const k = await fbx(m); await m.act('tab', 'train'); await m.waitForTimeout(300); return k; };
const raw = (m, k) => m.evaluate(k => localStorage.getItem('cs:' + k) || '', k);
const names = L => (L || []).map(x => x.i.map(i => i[0]).join('+'));

test('inbox: the coach menu replaces the own menu by itself; facts stay; repeat keeps edits; coach sees «Меню доставлено»', async ({ phone, api }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, ls: { ...clients('Максим'), ...clientMenu('Максим', 'Сушка') } });
  await c.open();
  const D = ownMenu();
  const m = await phone({ first: 'Максим', un: 'max_mn', ls: D.ls });
  await m.open();
  await access(c, m, 'Максим');
  const k0 = { t: await eatenOn(m, D.t), y: await eatenOn(m, D.y), yT: await raw(m, 'eatt_' + D.y), eat: await raw(m, 'eat_' + D.t) };
  expect(k0.t, 'today: the whole own menu (440 + 165) + written-in apple (78), old mark ignored').toBe(683);
  expect(k0.y, 'yesterday: plov (540) + coffee (4)').toBe(544);

  // coach: inbox delivery, no share dialog
  expect(await sendMenu(c, 'Максим'), 'delivered by the server').toBe(false);
  expect(await c.txt('#sheetBody')).toMatch(/Меню надіслано — з’явиться в клієнта, щойно клієнт відкриє Million/);
  expect((await c.acts('#sheetBody [data-a]')).map(x => x.a)).toEqual(expect.arrayContaining(['ibshare', 'close']));
  const sid = (await c.store('mpm_mc1')).sid;
  expect(sid).toBeTruthy();
  expect(api.bot.some(b => b.k === 'menu' && b.id === 'm' + sid)).toBe(true);
  await c.act('close');

  // client opens the app without a link
  await relaunch(m);
  const me = await m.store('mpm_me');
  expect(me.name, 'own menu replaced').toBe('Сушка');
  expect(me.from).toBe('Андрій');
  expect(api.kv.get('ib:' + m.uid), 'inbox emptied').toEqual([]);
  let N = (await notices(m)).join('\n');
  expect(N).toMatch(/Нове меню від тренера: Андрій\./);
  expect(N).toMatch(/Натисніть, щоб відкрити\. Приймати нічого не потрібно\./);
  expect(N).toMatch(/Замінено ваше меню «Моє меню»/);
  expect(N).not.toMatch(BAD);
  expect(await m.locator('#view .ntc [data-a=ntclose]').first().innerText()).toBe('Закрити');
  await m.screenshot({ path: SHOTS + '/01-klient-povidomlennia.png' });

  // facts unchanged, future fx_ gone, past fx_ kept
  expect(await raw(m, 'fx_' + D.f), 'future fx_ dropped').toBe('');
  expect(JSON.parse(await raw(m, 'fx_' + D.y)).x[0][0]).toBe('Кава');
  expect(await raw(m, 'eatt_' + D.y), 'stored total of yesterday unchanged').toBe(k0.yT);
  expect(await raw(m, 'eat_' + D.t), 'eaten list unchanged').toBe(k0.eat);
  expect(names(await m.store('mpd_me_' + D.w))).toEqual(['Вівсянка', 'Курка', 'Риба']);
  const fxT = JSON.parse(await raw(m, 'fx_' + D.t));
  // today (owner 13.12, menu of the day = eaten): the coach menu replaces today's own menu, the written-in apple stays
  expect(fxT.m[0], 'today: own menu not kept in fx_').toBeUndefined();
  expect(fxT.x.map(i => i[0]), 'written-in apple stays eaten').toEqual(['Яблуко']);
  const cmK = (await m.store('mpd_me_' + D.w)).reduce((a, x) => a + x.i.reduce((b, i) => b + i[1] * i[2] / 100, 0), 0);
  expect(Math.abs(await eatenOn(m, D.t) - Math.round(cmK + 78)), 'today = coach menu of today + apple').toBeLessThanOrEqual(2);
  expect(await eatenOn(m, D.y), 'yesterday eaten kcal unchanged').toBe(k0.y);

  // tap → own nutrition with the coach menu; the old menu can be brought back («Повернути»)
  const k = await m.locator('#view .ntc [data-a=ntopen]').first().getAttribute('data-x');
  await m.act('ntopen', k); await m.waitForTimeout(700);
  const F = await m.txt('#view');
  expect(F).toMatch(/Курка/);
  expect(F).toMatch(/Меню тренера замінило ваше меню/);
  expect(F).not.toMatch(BAD);
  await m.screenshot({ path: SHOTS + '/02-klient-menu-pislia-pryiomu.png' });
  await m.screenshot({ path: SHOTS + '/02b-klient-menu-povna.png', fullPage: true });
  await m.act('tab', 'train');

  // client edit, then the same menu again: link reopened → the edit stays, no second notice
  const st = await m.store('mpd_me_' + D.w); st[2].i[0][0] = 'Тофу';
  await m.evaluate(([k, v]) => localStorage.setItem('cs:' + k, v), ['mpd_me_' + D.w, JSON.stringify(st)]);
  await relaunch(m);
  await m.open('m' + sid); await m.waitForTimeout(900);
  expect((await m.store('mpd_me_' + D.w))[2].i[0][0], 'client edit kept').toBe('Тофу');
  expect(await m.evaluate(() => !!document.querySelector('#view .tlm')), 'link opens Nutrition').toBe(true);
  // the inbox brings the same id again (seen list lost): still kept
  api.kv.set('ib:' + m.uid, [{ id: 'm' + sid, by: c.uid, c: 'Андрій', at: Math.floor(Date.now() / 1000) }]);
  await m.evaluate(() => localStorage.setItem('cs:seen', '[]'));
  await relaunch(m);
  expect((await m.store('mpd_me_' + D.w))[2].i[0][0], 'inbox repeat keeps the edit').toBe('Тофу');
  expect(api.kv.get('ib:' + m.uid)).toEqual([]);
  expect((await m.store('ntf')).filter(n => n.t === 'm').length, 'one notice').toBe(1);

  // coach: «Меню доставлено: Максим»
  await relaunch(c);
  N = (await notices(c)).join('\n');
  expect(N).toMatch(/Меню доставлено: Максим/);
  expect(N).not.toMatch(BAD);
  await c.screenshot({ path: SHOTS + '/03-trener-menu-dostavleno.png' });
  const kc = await c.locator('#view .ntc[data-k^="mg:"] [data-a=ntopen]').first().getAttribute('data-x');
  await c.act('ntopen', kc); await c.waitForTimeout(600);
  expect(await c.txt('#sheetBody')).toMatch(/Максим/);
  await c.act('close');
  // isolation: nothing landed in the coach's own menu
  expect(await c.store('mpm_me')).toBeFalsy();

  // a new send (new id) replaces again
  const cm = clientMenu('Максим', 'Маса', 350);
  await c.evaluate(L => { for (const k in L) localStorage.setItem(k, L[k]); }, cm);
  await relaunch(c);
  expect(await sendMenu(c, 'Максим')).toBe(false);
  await c.act('close');
  await relaunch(m);
  expect((await m.store('mpm_me')).name).toBe('Маса');
  expect((await m.store('mpd_me_' + D.w))[2].i[0][0]).toBe('Риба');
  // a coach menu replaced by a coach menu: no «Замінено ваше меню», the older card is closed
  const N2 = await notices(m);
  expect(N2.filter(x => /Нове меню від тренера/.test(x)).length, 'one menu card').toBe(1);
  expect(N2.join('\n')).toMatch(/«Маса»/);
  expect(N2.join('\n')).not.toMatch(/Замінено ваше меню/);

  // «Повернути» brings back the client's own menu, not the previous coach menu
  await m.act('tab', 'food'); await m.waitForTimeout(400);
  expect(await m.txt('#view')).toMatch(/Меню тренера замінило ваше меню/);
  await m.act('mpundo'); await m.waitForTimeout(300);
  expect((await m.store('mpm_me')).name).toBe('Моє меню');
  expect((await m.store('mpm_me')).from, 'own menu again').toBeFalsy();

  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
  expect(api.log.filter(x => x.st >= 400), 'server errors').toEqual([]);
});

test('two coach menus in the inbox: only the newest applies, one card; next day a newer one keeps the own menu for «Повернути»', async ({ phone, api }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, ls: { ...clients('Ліна'), ...clientMenu('Ліна', 'Сушка') } });
  await c.open();
  const D = ownMenu();
  const m = await phone({ first: 'Ліна', un: 'lina_mn', ls: D.ls });
  await m.open();
  await access(c, m, 'Ліна');
  const send = async (name, kcal) => {
    await c.evaluate(L => { for (const k in L) localStorage.setItem(k, L[k]); }, clientMenu('Ліна', name, kcal));
    await relaunch(c);
    expect(await sendMenu(c, 'Ліна'), 'delivered by the server').toBe(false);
    await c.act('close');
    return (await c.store('mpm_mc1')).sid;
  };
  // two sends while the client has not opened Million
  const s1 = await send('Сушка', 300), s2 = await send('Маса', 350);
  expect(s1).not.toBe(s2);
  expect(api.kv.get('ib:' + m.uid).map(x => x.id)).toEqual(['m' + s1, 'm' + s2]);

  await relaunch(m);
  let me = await m.store('mpm_me');
  expect(me.name, 'newest menu applied').toBe('Маса');
  expect(me.mid).toBe(s2);
  expect(api.kv.get('ib:' + m.uid), 'both acked').toEqual([]);
  const mpa = JSON.parse(await raw(m, 'mpa'));
  expect(mpa).toEqual(expect.arrayContaining([s1, s2]));
  let N = await notices(m);
  expect(N.filter(x => /Нове меню від тренера/.test(x)).length, 'one card').toBe(1);
  expect(N.join('\n')).toMatch(/«Маса»/);
  expect(N.join('\n')).toMatch(/Замінено ваше меню «Моє меню»/);
  expect(N.join('\n')).not.toMatch(BAD);
  let prev = JSON.parse(await m.evaluate(() => localStorage.getItem('tb_mpprev_me')));
  expect(prev.name, '«Повернути» keeps the own menu').toBe('Моє меню');
  await m.screenshot({ path: SHOTS + '/07-dva-menu-odna-kartka.png' });

  // the older menu by its link later: already accepted, nothing replaced
  await m.open('m' + s1); await m.waitForTimeout(900);
  expect((await m.store('mpm_me')).name, 'older link does not override').toBe('Маса');

  // next day: a newer coach menu over the coach menu
  const s3 = await send('Рельеф', 320);
  await m.clock.install({ time: new Date(Date.now() + 864e5) });
  await relaunch(m);
  me = await m.store('mpm_me');
  expect(me.name).toBe('Рельеф');
  N = await notices(m);
  expect(N.filter(x => /Нове меню від тренера/.test(x)).length, 'one card').toBe(1);
  expect(N.join('\n')).toMatch(/«Рельеф»/);
  expect(N.join('\n'), 'coach menu replaced by a coach menu: no «Замінено»').not.toMatch(/Замінено ваше меню/);
  prev = JSON.parse(await m.evaluate(() => localStorage.getItem('tb_mpprev_me')));
  expect(prev.name, 'still the own menu').toBe('Моє меню');
  await m.act('tab', 'food'); await m.waitForTimeout(400);
  await m.act('mpundo'); await m.waitForTimeout(300);
  me = await m.store('mpm_me');
  expect(me.name, '«Повернути» returns the own menu').toBe('Моє меню');
  expect(me.from).toBeFalsy();
  expect(names(await m.store('mpd_me_' + wd(KD(1))))[0]).toBe('Сирники');
  expect(s3).toBeTruthy();

  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
  expect(api.log.filter(x => x.st >= 400), 'server errors').toEqual([]);
});

test('old server (inbox without menus): link only, no error; own link = preview; client on en; repeat keeps edits', async ({ phone, api }) => {
  test.setTimeout(180000);
  api.noMenuInbox = true;
  const c = await phone({ first: 'Андрій', coach: true, ls: { ...clients('Олег'), ...clientMenu('Олег', 'Cut') } });
  await c.open();
  const m = await phone({ first: 'Олег', un: 'oleg_mn', lang: 'en' });
  await m.open();
  await access(c, m, 'Олег');
  expect(await sendMenu(c, 'Олег'), 'link way: share dialog').toBe(true);
  expect(await c.evaluate(() => document.getElementById('sheet').hidden || !/Не вдалося|Не удалось/.test(document.getElementById('sheetBody').innerText)), 'no error for the user').toBe(true);
  const link = await c.lastLink();
  expect(link).toMatch(/^m/);

  // coach opens his own link: preview only
  await c.open(link); await c.waitForTimeout(800);
  expect(await c.txt('#sheetBody')).toMatch(/Так меню побачить клієнт/);
  expect((await c.acts('#sheetBody [data-a]')).map(x => x.a)).toEqual(['close']);
  expect(await c.store('mpm_me')).toBeFalsy();
  await c.screenshot({ path: SHOTS + '/04-trener-svoie-posylannia.png' });
  await c.act('close');

  // client: link → own menu at once; no own menu before → no «Replaced»
  await m.open(link); await m.waitForTimeout(800);
  expect((await m.store('mpm_me')).name).toBe('Cut');
  expect(await m.evaluate(() => !!document.querySelector('#view .tlm')), 'Nutrition opened').toBe(true);
  await m.act('tab', 'train'); await m.waitForTimeout(300);
  const N = (await notices(m)).join('\n');
  expect(N).toMatch(/Your coach Андрій sent a meal plan\./);
  expect(N).toMatch(/Tap to open\. Nothing to accept\./);
  expect(N).not.toMatch(/Replaced/);
  expect(await m.locator('#view .ntc [data-a=ntclose]').first().innerText()).toBe('Close');
  await m.screenshot({ path: SHOTS + '/05-client-notice-en.png' });
  const w = wd(KD()), st = await m.store('mpd_me_' + w); st[0].i[0][1] = 55;
  await m.evaluate(([k, v]) => localStorage.setItem('cs:' + k, v), ['mpd_me_' + w, JSON.stringify(st)]);
  await m.open(link); await m.waitForTimeout(900);
  expect((await m.store('mpd_me_' + w))[0].i[0][1], 'same link again keeps the edit').toBe(55);
  // closed notice stays closed after a restart
  await m.act('tab', 'train'); await m.waitForTimeout(300);
  const k = await m.locator('#view .ntc [data-a=ntclose]').first().getAttribute('data-x');
  await m.act('ntclose', k);
  await relaunch(m);
  expect((await notices(m)).join('\n')).not.toMatch(/meal plan/);

  expect(c.errs).toEqual([]);
  expect(m.errs).toEqual([]);
  expect(api.log.filter(x => x.st >= 400 && x.p !== '/api/inbox/put'), 'only the old inbox refused the menu').toEqual([]);
});

test('ru texts; saved notices; broken mpa', async ({ phone }) => {
  const m = await phone({ first: 'Ира', lang: 'ru', ls: { 'cs:mpa': '{broken' } });
  await m.open(); await m.waitForTimeout(1500);
  await m.evaluate(() => { localStorage.setItem('tb_ntf', JSON.stringify([{ k: 'm:Txx', t: 'm', at: Date.now(), c: 'Анна', nm: 'Рельеф', ro: '-' }, { k: 'mg:Tyy', t: 'mg', at: Date.now(), n: 'Ира' }])); });
  await relaunch(m);
  const N = (await notices(m)).join('\n');
  expect(N).toMatch(/Новое меню от тренера: Анна\./);
  expect(N).toMatch(/«Рельеф»/);
  expect(N).toMatch(/Заменено ваше меню/);
  expect(N, 'coach notice not on the client home').not.toMatch(/Меню доставлено/);
  expect(await m.locator('#view .ntc [data-a=ntclose]').first().innerText()).toBe('Закрыть');
  await m.screenshot({ path: SHOTS + '/06-client-notice-ru.png' });
  await m.act('ntopen', 'm:Txx'); await m.waitForTimeout(400);
  expect(await m.evaluate(() => !!document.querySelector('#view .fhd, #view .tlm, #view .fgft, #view [data-a=fmenu]'))).toBe(true);
  expect(m.errs).toEqual([]);
});

test('menu taken in an older app version (hash in seen, no mpa) and edited: the same link after the update keeps the edits', async ({ phone, api }) => {
  test.setTimeout(180000);
  api.noInbox = true;
  const c = await phone({ first: 'Андрій', coach: true, ls: { ...clients('Ліна'), ...clientMenu('Ліна', 'Сушка') } });
  await c.open();
  expect(await sendMenu(c, 'Ліна'), 'link way').toBe(true);
  const link = await c.lastLink();
  // the hash of this link as the app keeps it in seen (taken from a phone that opened it)
  const t0 = await phone({ first: 'Тест', un: 'hash_mn' });
  await t0.open(link); await t0.waitForTimeout(1200);
  const h = JSON.parse(await raw(t0, 'seen'))[0];
  expect(h).toBeTruthy();
  // state left by «Зробити моїм планом харчування» (mpacc) of the older app, then an edit by the client
  const meals = [{ n: 'Сніданок', i: [['Тофу', 100, 300, 12, 6, 60]] }, { n: 'Обід', i: [['Курка', 200, 165, 31, 4, 0]] }];
  const ls = { tb_mpfx: '1', 'cs:seen': JSON.stringify([h]), 'cs:mpm_me': JSON.stringify({ id: 'me', name: 'Сушка', from: 'Андрій', t: { k: 2000, p: 150, f: 60, c: 200 } }) };
  for (let i = 0; i < 7; i++) ls['cs:mpd_me_' + i] = JSON.stringify(meals);
  const m = await phone({ first: 'Ліна', un: 'lina_old', ls });
  await m.open(link); await m.waitForTimeout(1200);
  expect((await m.store('mpd_me_0'))[0].i[0][0], 'edit of the menu taken in the older app kept').toBe('Тофу');
  expect(await m.evaluate(() => !!document.querySelector('#view .tlm')), 'link opens Nutrition').toBe(true);
  expect(m.errs).toEqual([]);
  expect(t0.errs).toEqual([]);
});
