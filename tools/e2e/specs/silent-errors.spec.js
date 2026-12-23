// Owner 23.12 «catch {} — проверь на наличие ошибок»: failures that an empty catch hid. The app said «done» although the server or the cloud had refused.
const { test, expect } = require('../fixtures');
const path = require('path');
const day = n => { const d = new Date(Date.now() + 2 * 3600e3 + n * 864e5); return d.toISOString().slice(0, 10); };
const toast = p => p.evaluate(() => { const e = document.querySelector('#toast'); return e ? e.textContent : ''; });
const NO = { uk: 'Не вдалося. Перевірте зв’язок.', ru: 'Не удалось. Проверьте связь.', en: 'Didn’t work. Check your connection.' };
const cl = x => ({ 'cs:cl': JSON.stringify([{ n: 'Тарас', at: Date.now() - 864e5, sh: 'Stok00001', shl: 1, ...x }]) });
const links = api => api.links || [];
const watch = api => { const h = api.handle; api.links = []; api.handle = (p, b, u) => { p === '/api/share/link' && api.links.push(b); return h(p, b, u); }; };

for (const lang of ['uk', 'ru', 'en'])
  test('closing coach access without network: access stays open and the person is told, ' + lang, async ({ phone, api }) => {
    const m = await phone({ lang });
    await m.open(); await m.act('shon'); await m.waitForTimeout(1200);
    const tok = [...api.kv.keys()].find(k => k.startsWith('sht:')); expect(tok).toBeTruthy();
    api.down = ['/api/share/stop'];
    await m.act('shopen'); await m.act('shoff'); await m.act('shoff'); await m.waitForTimeout(400);
    expect(await toast(m)).toBe(NO[lang]);
    expect(await m.locator('#sheetBody [data-a=shoff]').count()).toBe(1);
    await m.screenshot({ path: (process.env.SHOTS || test.info().outputDir) + '/dostup-ne-zakryto-' + lang + '.png' });
    api.down = false;
    await m.act('shoff'); await m.act('shoff'); await m.waitForTimeout(400);
    expect(await m.evaluate(() => localStorage.getItem('tb_shx'))).toBe('1');
    expect(api.log.some(x => x.p === '/api/share/stop' && x.st === 200)).toBe(true);
    expect(m.errs).toEqual([]);
  });

test('deleting a client without network: the server is told at the next start; a client added again is kept', async ({ phone, api }) => {
  watch(api); api.kv.set('sht:Stok00001', { uid: 1, at: 1, snap: { v: 1 } });
  const c = await phone({ coach: true, ls: cl() });
  await c.open(); api.down = ['/api/share/link'];
  await c.act('clcard', 'Тарас'); await c.act('cldel', 'Тарас'); await c.act('cldel', 'Тарас'); await c.waitForTimeout(500);
  expect(await c.evaluate(() => localStorage.getItem('tb_shd'))).toBe('["Stok00001"]');
  api.down = false; api.links = [];
  await c.open(); await c.waitForTimeout(8500);
  expect(links(api).filter(b => b.del && b.tok === 'Stok00001').length).toBe(1);
  expect(await c.evaluate(() => localStorage.getItem('tb_shd'))).toBeNull();
  // the same access is back in the list → the waiting «delete» is dropped
  await c.evaluate(L => { localStorage.setItem('cs:cl', L); localStorage.setItem('tb_shd', '["Stok00001"]'); }, cl()['cs:cl']);
  api.links = []; await c.open(); await c.waitForTimeout(8500);
  expect(links(api).filter(b => b.del).length).toBe(0);
  expect(await c.evaluate(() => localStorage.getItem('tb_shd'))).toBeNull();
  expect(c.errs).toEqual([]);
});

for (const why of ['no network', '401 old session']) test('client notifications switched off, ' + why + ': the server is told at the next start', async ({ phone, api }) => {
  watch(api); api.kv.set('sht:Stok00001', { uid: 1, at: 1, snap: { v: 1 } });
  const c = await phone({ coach: true, ls: cl() });
  await c.open(); await c.act('clcard', 'Тарас'); const h = api.handle;
  if (why === 'no network') api.down = ['/api/share/link']; else api.handle = (p, b, u) => (p === '/api/share/link' ? [401, { error: 'auth' }] : h(p, b, u));
  await c.act('shnot', 'Тарас'); await c.waitForTimeout(600);
  api.down = false; api.handle = h; api.links = [];
  await c.open(); await c.waitForTimeout(8500);
  expect(links(api).filter(b => b.tok === 'Stok00001').map(b => b.off)).toEqual([1]);
  expect(c.errs).toEqual([]);
});

test('food of a past day that could not be read is not replaced by an edit', async ({ phone }) => {
  test.setTimeout(180000);
  const meal = n => [{ n: 'Сніданок', i: [[n, 100, 100, 10, 5, 5]] }], d = day(-12);
  const ls = { tb_mpfx: '1', 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t: { k: 2200, p: 140, f: 70, c: 250 } }), ['cs:fx_' + d]: JSON.stringify({ m: { 0: [['Своє', 200, 100, 10, 5, 5]] }, x: [] }) };
  for (let i = 0; i < 7; i++) ls['cs:mpd_me_' + i] = JSON.stringify(meal('Меню'));
  const p = await phone({ ls });
  await p.open(); await p.act('tab', 'food'); await p.act('fcal'); await p.waitForTimeout(400);
  await p.evaluate(d => { const C = window.Telegram.WebApp.CloudStorage, g = C.getItems; window.__bad = 1; C.getItems = (k, cb) => (window.__bad && k.some(x => x.endsWith(d)) ? cb('fail') : g.call(C, k, cb)); }, d);
  await p.act('mcd', d); await p.waitForTimeout(500);
  await p.act('fdel', '0:0'); await p.waitForTimeout(300);
  expect(await toast(p)).toBe('Завантажуємо…');
  expect((await p.store('fx_' + d)).m[0][0][0]).toBe('Своє');
  await p.evaluate(() => { window.__bad = 0; }); await p.waitForTimeout(12000);
  expect(await p.txt('#view')).toContain('Своє');
  await p.act('fdel', '0:0'); await p.waitForTimeout(500);
  expect((await p.store('fx_' + d)).m[0]).toEqual([]);
  expect(p.errs).toEqual([]);
});

test('labs: one broken file of two is named, the good one is read', async ({ phone }) => {
  const p = await phone({});
  await p.open(); await p.act('tab', 'lab'); await p.act('lbadd'); await p.waitForTimeout(400);
  const good = JSON.stringify([{ d: '2026-11-02', lab: 'Лаб', it: [['Гемоглобін', 'hgb', 150, 'г/л', 130, 170]] }]);
  await p.locator('#lbf').setInputFiles([{ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{broken') }, { name: 'ok.json', mimeType: 'application/json', buffer: Buffer.from(good) }]);
  await p.waitForTimeout(500);
  expect(await toast(p)).toContain('bad.json');
  expect(await p.locator('#sheetBody [data-a=lbsave]').count()).toBeGreaterThan(0);
  expect(p.errs).toEqual([]);
});

test('a case that the server did not delete stays in the list', async ({ phone, api }) => {
  const h = api.handle, K = { id: 'Case000001', st: 'ok', d: {}, ph: {}, th: {} }; let L = [K];
  api.handle = (p, b, u) => (p === '/api/case/mine' ? { list: L } : p === '/api/case/del' ? ((L = []), { ok: true }) : p === '/api/status' ? { ...h(p, b, u), trial: false, coach: 4e9 } : p === '/api/coach/me' ? { p: { id: '1', n: 'Тренер', f: ['on'], g: [], c: '', a: '' } } : h(p, b, u));
  const c = await phone({ coach: true });
  await c.open(); await c.act('cdedit'); await c.waitForTimeout(1200);
  const del = c.locator('#sheetBody [data-a=csdel]'); expect(await del.count()).toBe(1);
  api.down = ['/api/case/del'];
  await c.act('csdel', K.id); await c.act('csdel', K.id); await c.waitForTimeout(400);
  expect(await toast(c)).toBe(NO.uk); expect(await del.count()).toBe(1);
  api.down = false;
  await c.act('csdel', K.id); await c.act('csdel', K.id); await c.waitForTimeout(400);
  expect(await del.count()).toBe(0); expect(c.errs).toEqual([]);
});

test('coach menu: the list of accepted menus could not be read → the client’s menu is not replaced, the menu comes on the next try', async ({ phone, api }) => {
  test.setTimeout(180000);
  const h = api.handle, menu = { name: 'Нове', c: 'Андрій', d: Array.from({ length: 7 }, () => [{ n: 'Сніданок', i: [['Тренерське', 100, 100, 10, 5, 5]] }]), t: { k: 2000, p: 150, f: 60, c: 200 } };
  let acks = 0;
  api.handle = (p, b, u) => (p === '/api/inbox/get' ? { list: acks ? [] : [{ id: 'mMenu000001', c: 'Андрій', at: 5, plan: menu }] } : p === '/api/inbox/ack' ? (acks++, { ok: true }) : h(p, b, u));
  const ls = { tb_mpfx: '1', 'cs:mpm_me': JSON.stringify({ id: 'me', name: 'Правлене', from: 'Андрій', t: { k: 2200, p: 140, f: 70, c: 250 } }) };
  for (let i = 0; i < 7; i++) ls['cs:mpd_me_' + i] = JSON.stringify([{ n: 'Сніданок', i: [['Моє', 100, 100, 10, 5, 5]] }]);
  const p = await phone({ ls });
  await p.addInitScript(() => { const T = window.Telegram; if (!T) return; const C = T.WebApp.CloudStorage, g = C.getItems; window.__bad = 1; C.getItems = (k, cb) => (window.__bad && k.includes('mpa') ? cb('fail') : g.call(C, k, cb)); });
  await p.open(); await p.waitForTimeout(13000);
  expect(acks).toBe(0); expect((await p.store('mpd_me_0'))[0].i[0][0]).toBe('Моє');
  await p.evaluate(() => { window.__bad = 0; document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(3000);
  expect(acks).toBe(1); expect((await p.store('mpd_me_0'))[0].i[0][0]).toBe('Тренерське');
  expect(p.errs).toEqual([]);
});

test('an error in the code of a background task goes to /api/err once, no network does not', async ({ phone, api }) => {
  const p = await phone({});
  api.down = true; await p.open(); await p.waitForTimeout(6000);
  expect(await p.evaluate(() => localStorage.getItem('tb_errd'))).toBeNull();
  api.down = false;
  await p.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get() { throw new TypeError('bg task broke'); } }));
  await p.open(); await p.waitForTimeout(9000);
  expect((api.err || []).filter(e => /bg task broke/.test(e.m)).length).toBe(1);
  expect(p.errs).toEqual([]);
});
