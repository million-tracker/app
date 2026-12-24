// 24.12 (owner's check, items 1, 2, 5, 9–11): two Telegram accounts on one phone with a common localStorage. Before: the second one saw the first one's labs, plans, trash, notices,
// health limits of the generator, and could send the first one's access link. Now everything of the first is put aside and comes back with him.
const { test, expect, URL0 } = require('../fixtures');
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const NT = HTML.replace('const DvL=', () => 'window.__nt=nt;window.__o=o;window.__L=()=>LbL();const DvL=');
const J = JSON.stringify, day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), now = Date.now();
// __acc = B: another id and another CloudStorage (csB:), the same localStorage
const accounts = p => p.addInitScript(() => {
  if (localStorage.getItem('__acc') !== 'B' || !window.Telegram) return;
  const u = { id: 999001, first_name: 'Bob', username: 'bob', language_code: 'uk' }, T = Telegram.WebApp, P = 'csB:', L = localStorage;
  T.initData = 'user=' + encodeURIComponent(JSON.stringify(u)) + '&auth_date=1&hash=test'; T.initDataUnsafe = { user: u, start_param: '', auth_date: 1 };
  T.CloudStorage = { getItem(k, cb) { cb(null, L.getItem(P + k) || ''); }, getItems(ks, cb) { const o = {}; ks.forEach(k => o[k] = L.getItem(P + k) || ''); cb(null, o); }, setItem(k, v, cb) { L.setItem(P + k, v); cb && cb(null, true); },
    removeItem(k, cb) { L.removeItem(P + k); cb && cb(null, true); }, removeItems(ks, cb) { ks.forEach(k => L.removeItem(P + k)); cb && cb(null, true); }, getKeys(cb) { cb(null, Object.keys(L).filter(k => k.startsWith(P)).map(k => k.slice(P.length))); } };
});
const to = (p, acc, cs = {}) => p.evaluate(([a, cs]) => { localStorage.setItem('__acc', a); const n = String(Date.now()); if (a === 'B') for (const [k, v] of Object.entries({ ok16: n, tos1: n, ...cs })) localStorage.setItem('csB:' + k, v); }, [acc, cs]);
const inB = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('csB:') && localStorage.getItem(k).includes('SECRETA')));
const A = () => ({ 'cs:labr': '1', 'cs:ex': J(['Жим лежачи']), 'cs:idx': J(['wa']), 'cs:labs': J([{ id: 'a1', d: '2026-10-01', lab: 'SECRETA', it: [['Glucose', 'glucose', 9.9, 'ммоль/л', 3.9, 5.6]] }]),
  'cs:w_wa': J({ id: 'wa', s: now - 864e5, e: now - 86e6, pname: 'SECRETA-W', sets: [[0, 60, 10, 0, 5]] }), 'cs:plans': J([{ id: 'pa', date: day(3), name: 'SECRETA-P', items: [{ x: 0, s: [[40, 10]] }] }]),
  tb_sh: J({ on: 1, tok: 'SECRETATOKEN', at: now, hs: 'x' }), tb_shq: J([{ ev: { k: 'w', i: 'wa', t: 'SECRETA-W', m: 50, s: 9, v: 4000, u: 'кг', e: [] }, t: now }]),
  tb_ntf: J([{ k: 'pa', t: 'p', at: now, c: 'SECRETA-COACH', d0: day(1), d1: day(1), ids: ['x'], m: 1 }]), tb_gen: J({ sex: 'f', health: ['heart'], note: 'SECRETA-NOTE', goal: 'dry', w: '51' }),
  tb_quar: J([{ k: 'plans', w: 'date', at: now, h: 'qq', d: { name: 'SECRETA-Q' } }]) });
async function useA(p) { await p.open(); await p.waitForTimeout(1200); await p.evaluate(async () => { window.__nt.set('labs', JSON.stringify(await window.__L())); window.__nt.set('plans', JSON.stringify(window.__o.plans)); }); await p.act('delwk', 'wa'); await p.act('delwk', 'wa'); await p.waitForTimeout(3000); }

for (const lang of ['uk', 'ru', 'en']) test(`the second account sees and sends nothing of the first; the first gets everything back (${lang})`, async ({ phone, api }) => {
  const puts = [], h = api.handle; api.handle = (p, b, u) => { if (p === '/api/share/put' && /999001/.test(b.initData)) puts.push(b); return h(p, b, u); };
  const p = await phone({ html: NT, lang, ls: A() }); await accounts(p); await useA(p);
  await to(p, 'B', { labr: '1', ex: J(['Присід']), plans: J([{ id: 'pb', date: day(2), name: 'BOB-P', items: [{ x: 0, s: [[50, 5]] }] }]).slice(0, -1) }); // B's plan list is broken: the phone copy would be asked
  await p.open(); await p.waitForTimeout(7000);
  for (const t of ['train', 'hist', 'prog', 'food', 'lab']) { await p.act('tab', t); await p.waitForTimeout(300); expect(await p.txt(), t).not.toContain('SECRETA'); }
  expect(await p.evaluate(() => window.__L())).toEqual([]);
  await p.act('plrec'); await p.waitForTimeout(1500); expect(await p.evaluate(() => window.__o.plans.map(x => x.name))).toEqual(['BOB-P']); await p.act('close');
  await p.act('wtrash'); await p.waitForTimeout(300); expect(await p.txt('#sheetBody')).not.toContain('SECRETA'); await p.act('close');
  await p.act('genopen'); await p.waitForTimeout(400); expect(await p.evaluate(() => !!window.__o.gen)).toBe(true); expect(await p.txt()).not.toContain('SECRETA'); expect(await p.evaluate(() => JSON.stringify(window.__o.gen || {}))).not.toMatch(/SECRETA|heart/);
  await p.act('shsend'); expect((await p.opened()).join()).not.toContain('SECRETATOKEN');
  expect(await inB(p)).toEqual([]); expect(puts).toEqual([]);
  expect(await p.evaluate(() => localStorage.getItem('tb_lang'))).toBe(lang);
  await to(p, 'A'); await p.open(); await p.waitForTimeout(1500);
  expect(await p.evaluate(() => ['tb_gen', 'tb_sh', 'tb_bk_labs', 'tb_bk_wtrash'].map(k => /SECRETA|"tok"/.test(localStorage.getItem(k) || '')))).toEqual([true, true, true, true]);
  expect(await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('acc_') && !k.startsWith('acc_999001_')))).toEqual([]);
  expect(await p.evaluate(() => window.__o.plans.map(x => x.name))).toEqual(['SECRETA-P']);
  expect(p.errs).toEqual([]);
});

test('the first start of the new version: records of an account known by its id are put aside, unknown ones are not mixed into the cloud', async ({ phone }) => {
  const old = { tb_bk_labs: J([{ id: 'a1', d: '2026-10-01', lab: 'SECRETA', it: [['G', 'glucose', 9, '', 1, 2]] }]), tb_bk_plans: J([{ id: 'pa', date: day(3), name: 'SECRETA', items: [] }]), tb_bk_wtrash: J([{ at: now, w: { id: 'wa', s: now, pname: 'SECRETA', sets: [[0, 1, 1, 0, 1]] } }]) };
  for (const more of [{ tb_pj: J({ u: '777', k: {}, d: {} }) }, {}]) {
    const p = await phone({ html: NT, ls: { ...old, ...more, 'cs:labr': '1' } }); await p.open(); await p.waitForTimeout(5000);
    expect(await p.evaluate(() => window.__L())).toEqual([]); await p.act('plrec'); await p.waitForTimeout(1500); await p.act('close'); await p.act('wtrash'); await p.waitForTimeout(300);
    expect(await p.txt('#sheetBody')).not.toContain('SECRETA');
    expect(await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('cs:') && localStorage.getItem(k).includes('SECRETA')))).toEqual([]);
    if (more.tb_pj) expect(await p.evaluate(() => !!localStorage.getItem('acc_777_tb_bk_labs'))).toBe(true);
  }
});

test('the first start of the new version: his own backups made before it still restore', async ({ phone }) => {
  const L = [{ id: 'a1', d: '2026-10-01', lab: 'x', it: [['G', 'glucose', 9, '', 1, 2]] }];
  const p = await phone({ html: NT, ls: { 'cs:labr': '1' } });
  await p.goto(URL0 + '__none').catch(() => {});
  await p.goto('https://million-tracker.github.io/__blank'); await p.evaluate(([u, L]) => { localStorage.removeItem('tb_acc'); localStorage.removeItem('tb_bk_own'); localStorage.setItem('tb_pj', JSON.stringify({ u: String(u), k: {}, d: {} })); localStorage.setItem('tb_bk_labs', L); }, [p.uid, J(L)]);
  await p.open(); expect((await p.evaluate(() => window.__L())).length).toBe(1);
});

const blank = async (p, f, a) => { await p.goto('https://million-tracker.github.io/__blank'); return p.evaluate(f, a); };

test('a backup made before it had an owner still restores when only some backups have one', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { 'cs:labr': '1' } });
  await blank(p, ([u, L]) => { for (const k of ['tb_acc']) localStorage.removeItem(k); localStorage.setItem('tb_pj', JSON.stringify({ u, k: {}, d: {} })); localStorage.setItem('tb_bk_own', JSON.stringify({ plans: u })); localStorage.setItem('tb_bk_labs', L); },
    [String(p.uid), J([{ id: 'a1', d: '2026-10-01', lab: 'x', it: [['G', 'glucose', 9, '', 1, 2]] }])]);
  await p.open(); expect((await p.evaluate(() => window.__L())).length).toBe(1);
});

test('a backup of an unknown owner is kept aside when it is replaced', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { tb_bk_plans: J([{ id: 'p1', date: day(3), name: 'KEEP', items: [] }]), 'cs:plans': '[{"id":"zz' } }); await p.open(); await p.waitForTimeout(2500);
  await p.evaluate(() => window.__nt.set('plans', '[]')); await p.waitForTimeout(500);
  expect(await p.evaluate(() => localStorage.getItem('acc_0_tb_bk_plans'))).toContain('KEEP');
});

test('no room to put the records aside: nothing moves, the second account does not see them and gets his own', async ({ phone }) => {
  const p = await phone({ html: NT, ls: {} }); await p.open(); await p.waitForTimeout(800);
  await blank(p, u => { for (const k of Object.keys(localStorage)) /^(tb_|acc_)/.test(k) && localStorage.removeItem(k); localStorage.setItem('tb_spl_day', new Date().toDateString()); localStorage.setItem('acc_' + u + '_tb_prof', '{"t":5,"h":181}'); localStorage.setItem('tb_acc', '777'); localStorage.setItem('tb_gen', JSON.stringify({ health: ['heart'], note: 'SECRETA' })); localStorage.setItem('tb_sh', JSON.stringify({ on: 1, tok: 'SECRETA' }));
    let n = 1 << 20; for (let i = 0; n >= 1; ) try { localStorage.setItem('zz' + i++, 'x'.repeat(n)); } catch { n >>= 1; } }, p.uid);
  await p.open(); await p.waitForTimeout(1500);
  expect(await p.evaluate(() => [localStorage.getItem('tb_gen'), localStorage.getItem('tb_acc')].join())).not.toContain('SECRETA'); expect(await p.evaluate(() => localStorage.getItem('tb_prof'))).toContain('181');
  expect(await blank(p, () => [localStorage.getItem('tb_acc'), /SECRETA/.test(localStorage.getItem('tb_gen')), /SECRETA/.test(localStorage.getItem('tb_sh')), Object.keys(localStorage).filter(k => /^acc_777/.test(k)).length])).toEqual(['777', true, true, 0]);
  expect(p.errs).toEqual([]);
});

test('the app left open while the other account used the phone: writes only to its own records and reloads when it is shown', async ({ phone }) => {
  const p = await phone({ html: NT, ls: { tb_gen: J({ sex: 'f', health: ['heart'], note: 'SECRETA-NOTE' }) } }); await p.open(); await p.waitForTimeout(800);
  await p.act('genopen'); await p.waitForTimeout(400); // the open generator writes tb_gen when the page goes away
  await p.evaluate(u => { window.__old = 1; for (const k of Object.keys(localStorage)) if (/^tb_/.test(k) && !/^tb_(acc|lang|brand|theme|q_|cp|trp|spl)/.test(k)) { localStorage.setItem('acc_' + u + '_' + k, localStorage.getItem(k)); localStorage.removeItem(k); }
    localStorage.setItem('tb_acc', '777'); localStorage.setItem('tb_gen', '{"sex":"m","health":["BOB"],"note":"BOBNOTE"}'); document.dispatchEvent(new Event('visibilitychange')); }, p.uid);
  await expect.poll(() => p.evaluate(() => !window.__old && localStorage.getItem('tb_acc')).catch(() => 0), { timeout: 10000 }).toBe(String(p.uid));
  expect(await p.evaluate(() => [localStorage.getItem('acc_777_tb_gen').includes('BOBNOTE'), localStorage.getItem('tb_gen').includes('SECRETA-NOTE')])).toEqual([true, true]);
});
