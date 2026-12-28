// 28.12 (owner's list 3): one coach, two devices, one sent workout. Before: the device with an old copy sent the whole workout and took back the other one's date, name and sets;
// two different exercises changed at the same time → one of the changes went away. Now a plan keeps bs (plan-base.js), the server joins, the phone takes the result.
const zlib = require('zlib');
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const EX = { uk: ['Тяга верхнього блока', 'Присідання зі штангою'], ru: ['Тяга верхнего блока', 'Присед со штангой'], en: ['Lat pulldown', 'Barbell squat'] };
const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const relaunch = async p => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4000); };
const dec = w => { const s = w[0] === 'W' ? w.slice(1) : w, u = JSON.parse(zlib.inflateRawSync(Buffer.from(s.slice(1), 'base64url'))); return u.wk || [u]; };
const edit = async (p, id, fn) => { await p.act('pedit', id); await p.waitForTimeout(500); await fn(); await p.act('psave'); await p.waitForTimeout(1800); };
const comment = (p, i, t) => (async () => { const a = p.locator(`#sheetBody textarea[data-pc="ex"][data-pi="${i}"]`); await a.fill(t); await a.dispatchEvent('input'); })();
const kg = p => p.items.map(x => x.s[0][0]);

async function setup(phone, api, lang, links = 1) {
  const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Ан') }); await c.open();
  const m = await phone({ first: 'Ан', un: 'an_s', lang }); await m.open();
  await c.act('clcardh', 'Ан'); await c.act('shask', 'Ан'); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200); await c.act('close');
  const names = await c.evaluate(() => 1) && EX[lang];
  await H.makePlan(c, { name: 'Full A', who: 'Ан', date: day(3), ex: names.map((n, i) => ({ n, s: [[50 + i * 20, 10]] })) });
  const id = (await c.store('plans')).find(p => p.who === 'Ан').id;
  for (let i = 0; i < links; i++) { await c.act('psend', id); await c.waitForTimeout(2500); await c.act('close'); }
  // the second device: the same account, everything as the first one has it now, its cloud does not hear of the changes of the first
  const ls = await c.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k !== '__init')));
  const d = await phone({ first: 'Андрій', coach: true, lang, ls }), h = api.handle; api.handle = (p, b, u) => h(p, b, u === d.uid ? c.uid : u);
  await d.open(); await relaunch(m);
  return { c, d, m, id, get: async p => (await p.store('plans')).find(x => x.id === id), cl: async () => (await m.store('plans')).find(x => x.cpid === id), srv: () => { const v = [...api.kv].filter(([k, v]) => k.startsWith('mp:') && v.plan.k === 'w').pop()[1]; return dec(v.plan.w).find(x => x.id === id); } };
}

for (const lang of ['uk', 'ru', 'en']) test(`an old copy on the second device takes nothing back; both devices and the client get the joined workout (${lang})`, async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, d, m, id, get, cl, srv } = await setup(phone, api, lang);
  expect((await get(c)).bs, 'a sent plan knows its version').toMatch(/^\d+\|/);
  // the first device: another day and weight; the second one still has the old copy and changes the other exercise, the name and a comment later
  await edit(c, id, async () => { await H.setDate(c, day(4)); await H.setSets(c, 0, [[55, 10]]); });
  await edit(d, id, async () => { await d.locator('#pname').fill('Legs'); await H.setSets(d, 1, [[77, 10]]); await comment(d, 1, 'Slow'); });
  const want = { date: day(4), name: 'Legs', kg: [55, 77] }, of = p => ({ date: p.date, name: p.name, kg: kg(p) });
  const s = srv(); expect({ date: s.d, name: s.n, kg: s.i.map(e => e[1][0][0]) }).toEqual(want); expect(s.i[1][2]).toBe('Slow'); expect(s.bs, 'never stored').toBeUndefined();
  const q = await get(d); expect(of(q), 'the second device took the result').toEqual(want); expect(q.chg).toBeFalsy(); expect(q.rv).toBe(s.rv);
  await d.act('pview', id); await d.waitForTimeout(500); expect(await d.txt('#sheetBody')).toContain('Legs'); await d.screenshot({ path: `/tmp/two-dev/${lang}.png` }); await d.act('close');
  // the first device has not heard of it; its next change leaves the second one's in place and brings them here
  await edit(c, id, () => H.setSets(c, 0, [[60, 10]]));
  const r = await get(c); expect(of(r)).toEqual({ ...want, kg: [60, 77] }); expect(r.items[1].c).toBe('Slow');
  await relaunch(m); await m.waitForTimeout(1200);
  expect(of(await cl()), 'the client').toEqual({ ...want, kg: [60, 77] });
  // the journal ends with the same
  await expect.poll(() => { const w = [...api.pg.values()].flatMap(g => [...g.w.values()]).find(x => x.w === id); return w && [w.d, JSON.parse(w.b).i.map(e => e[1][0][0])]; }).toEqual([day(4), [60, 77]]);
  // a restart changes nothing, nothing is sent again
  const n = api.updLog.length; await relaunch(c); expect(of(await get(c))).toEqual({ ...want, kg: [60, 77] }); expect(api.updLog.length).toBe(n);
  for (const p of [c, d, m]) expect(p.errs).toEqual([]);
});

test('no answer of the server, a change while the older one is on its way, an exercise deleted on the other device', async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, d, id, get, srv } = await setup(phone, api, 'uk');
  // 503: the change waits; meanwhile the other device sends its own; the retry joins both
  const h = api.handle; api.handle = (p, b, u) => (p === '/api/mplan/upd' ? [503, { error: 'busy' }] : h(p, b, u));
  await edit(c, id, () => H.setSets(c, 0, [[55, 10]])); expect((await get(c)).chg).toBeTruthy(); api.handle = h;
  await edit(d, id, () => H.setDate(d, day(5)));
  await c.evaluate(() => window.dispatchEvent(new Event('online'))); await c.waitForTimeout(2500);
  let p = await get(c); expect(p.chg).toBeFalsy(); expect([p.date, kg(p)]).toEqual([day(5), [55, 70]]); expect(srv().d).toBe(day(5));
  // the answer is lost on the way back: the same change goes once more
  api.lost = ['/api/mplan/upd']; await edit(c, id, () => H.setSets(c, 0, [[56, 10]])); api.lost = null;
  await c.evaluate(() => window.dispatchEvent(new Event('online'))); await c.waitForTimeout(2500); p = await get(c); expect(p.chg).toBeFalsy(); expect(kg(p)).toEqual([56, 70]);
  // two quick changes, the first one still on its way
  api.slow = { '/api/mplan/upd': 2500 }; await edit(c, id, () => H.setSets(c, 0, [[57, 10]])); await edit(c, id, () => H.setSets(c, 1, [[71, 10]])); await c.waitForTimeout(5000); api.slow = null;
  p = await get(c); expect(kg(p)).toEqual([57, 71]); expect(p.chg).toBeFalsy(); expect(srv().i.map(e => e[1][0][0])).toEqual([57, 71]);
  // d (old copy) removes the second exercise: the weight of the first stays
  await edit(d, id, () => d.act('prm', '1')); expect(srv().i.map(e => e[1][0][0])).toEqual([57]); expect(kg(await get(d))).toEqual([57]);
  for (const x of [c, d]) expect(x.errs).toEqual([]);
});

test('a workout with two links, one of them does not answer: the change reaches it with the retry', async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, d, id, get } = await setup(phone, api, 'uk', 2);
  const all = () => [...api.kv].filter(([k, v]) => k.startsWith('mp:') && v.plan.k === 'w').map(([, v]) => dec(v.plan.w).find(x => x.id === id).i.map(e => e[1][0][0]));
  expect(all().length).toBe(2);
  await edit(d, id, () => H.setSets(d, 1, [[77, 10]])); expect(all()).toEqual([[50, 77], [50, 77]]);
  const h = api.handle; let n = 0; api.handle = (p, b, u) => (p === '/api/mplan/upd' && n++ === 1 ? [503, { error: 'busy' }] : h(p, b, u));
  await edit(c, id, () => H.setSets(c, 0, [[55, 10]])); api.handle = h; expect((await get(c)).chg).toBeTruthy();
  await edit(d, id, () => H.setSets(d, 1, [[88, 10]]));
  await c.evaluate(() => window.dispatchEvent(new Event('online'))); await c.waitForTimeout(3000);
  expect(all()).toEqual([[55, 88], [55, 88]]); const p = await get(c); expect(kg(p)).toEqual([55, 88]); expect(p.chg).toBeFalsy();
  for (const x of [c, d]) expect(x.errs).toEqual([]);
});

test('a server before 28.12 and a plan saved by an older app: as before', async ({ phone, api }) => {
  test.setTimeout(240000);
  api.oldUpd = true; const { c, m, id, get, cl } = await setup(phone, api, 'uk');
  // bs did not exist: the first start makes it for a plan with nothing unsent
  await c.evaluate(() => { const k = Object.keys(localStorage).filter(k => /plans$/.test(k)); for (const x of k) localStorage.setItem(x, localStorage.getItem(x).replace(/,"bs":"[^"]*"/g, '')); }); await relaunch(c);
  await edit(c, id, () => H.setSets(c, 0, [[55, 10]])); const p = await get(c); expect(kg(p)).toEqual([55, 70]); expect(p.chg).toBeFalsy(); expect(p.bs).toMatch(/^\d+\|/);
  await relaunch(m); expect(kg(await cl())).toEqual([55, 70]); expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});
