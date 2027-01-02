// «Оновимо ціль під нову вагу» (owner 02.01.2027): the own daily target remembers the weight it was counted at; 2 kg away the home screen and «Харчування» offer the new number.
// Nothing changes without a tap. Two devices = two phones, the CloudStorage of one is copied to the other.
const { test: base, expect, BAD } = require('../fixtures');
const NOW = '2027-01-02T12:00:00+02:00';
const moved = off => { const D = Date; window.Date = new Proxy(D, {
  construct: (T, a) => (a.length ? new T(...a) : new T(T.now() + off)), apply: () => new D(D.now() + off).toString(), get: (T, k) => (k === 'now' ? () => T.now() + off : T[k]) }); };
const test = base.extend({ phone: async ({ phone }, use) => use(async ({ now = NOW, ...o } = {}) => { const p = await phone(o); await p.context().addInitScript(moved, Date.parse(now) - Date.now()); return p; }) });
const W = (p, ms) => p.waitForTimeout(ms);
const M0 = { sex: 'm', age: '32', h: '180', w: '90', act: 1, steps: '7500', int: 1, tr: 3, goal: 'loss' };
const F0 = { sex: 'f', age: '30', h: '170', w: '56', act: 1, steps: '7500', int: 1, tr: 0, goal: 'loss' };
const cfg = (bw, x = {}) => JSON.stringify({ rest: 90, demo: false, bw, met: 5, unit: 'kg', ...x });
const day = [{ n: 'Прийом 1', i: [['Яйце куряче', 100, 155, 13, 11, 1.1]] }];
const menu = (() => { const r = {}; for (let d = 0; d < 7; d++) r['cs:mpd_me_' + d] = JSON.stringify(day); return r; })();
const ls = (f, t, bw, x = {}) => ({ tb_food: JSON.stringify(f), 'cs:cfg': cfg(bw ?? +f.w), 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t, ...x }), ...menu });
const me = p => p.store('mpm_me');
const T4 = async p => { const t = (await me(p)).t; return t && [t.k, t.p, t.f, t.c]; };
const food = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_food')));
const num = s => +String(s).replace(/\D/g, '');
const card = p => p.locator('#view .cwc');
const ks = async p => (await card(p).locator('nobr b').innerText()).split('→').map(num);
const tab = async (p, t) => { await p.act('tab', t); await W(p, 300); };
const none = async (p, n) => { for (const t of ['food', 'train']) { await tab(p, t); await expect(card(p), n + ' ' + t).toHaveCount(0); } };
const open = async p => { await tab(p, 'food'); await p.act('fkbju'); await W(p, 400); };
// «Розрахувати» + «Зберегти»
const save = async p => { await open(p); await p.act('mpcalc'); await W(p, 400); await p.act('mptsave'); await W(p, 400); return T4(p); };
const calc = async p => { await open(p); await p.act('mpcalc'); await W(p, 400); const r = await p.evaluate(() => ['tk', 'tp', 'tf', 'tc'].map(x => +document.getElementById(x).value)); await p.act('close'); await W(p, 200); return r; };
// where a weight is written
const meas = async (p, v, d) => { await tab(p, 'prog'); await p.act('ptab', 'meas'); await W(p, 300); await p.act('madd'); await W(p, 400); await p.evaluate(([v, d]) => { d && (document.querySelector('#mdate').value = d); document.querySelector('#m_bw').value = v; }, [v, d]); await p.act('msave'); await W(p, 500); };
const bw = async (p, v) => { await p.act('cal'); await W(p, 300); await p.evaluate(v => { document.querySelector('#bw').value = v; }, v); await p.act('savecal'); await W(p, 400); if (await p.evaluate(() => !document.querySelector('#sheet').hidden)) await p.act('close'); };
const inCalc = async (p, v) => { await open(p); await p.evaluate(v => { document.querySelector('#cwt').value = v; }, v); await p.act('cint', '1'); await p.act('close'); await W(p, 300); };
const inGen = async (p, v) => { await p.act('genopen'); await W(p, 400); if (!(await p.locator('#gw').count())) { await p.evaluate(() => { const e = document.querySelector('.gdsum'); (e.matches('[data-a]') ? e : e.querySelector('[data-a]')).click(); }); await W(p, 300); } await p.evaluate(v => { const e = document.querySelector('#gw'); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, v); await p.act('gshow'); await W(p, 300); await p.act('close'); await W(p, 300); };
const cloud = (a, b, K = ['cfg', 'mpm_me', 'meas']) => a.evaluate(K => K.map(k => [k, localStorage.getItem('cs:' + k)]), K).then(L => b.evaluate(L => L.forEach(([k, v]) => v != null && localStorage.setItem('cs:' + k, v)), L));
const show = async p => { await W(p, 3100); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await W(p, 1500); };

const TX = {
  uk: [d => `Ви вже на ${d} кг легші`, 'Оновимо ціль під нову вагу: ', ' ккал на день', 'Оновити', 'Залишити', 'Вага: 82 → 85 кг'],
  ru: [d => `Вы уже на ${d} кг легче`, 'Обновим цель под новый вес: ', ' ккал в день', 'Обновить', 'Оставить', 'Вес: 82 → 85 кг'],
  en: [d => `You’re already ${d} kg lighter`, 'Let’s update your target for the new weight: ', ' kcal a day', 'Update', 'Keep', 'Weight: 82 → 85 kg'],
};
for (const lang of ['uk', 'ru', 'en']) test('lighter → «Оновити», heavier → a neutral title ' + lang, async ({ phone }) => {
  const X = TX[lang], p = await phone({ lang, ls: ls(M0, null) }); await p.open();
  const a = await save(p); expect((await me(p)).cw.w).toBe(90); await none(p, 'just saved');
  await bw(p, '88,1'); await none(p, '1.9 kg'); await bw(p, '82');
  await tab(p, 'train'); await expect(card(p)).toHaveCount(1); const t = (await card(p).innerText()).replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
  expect(t).toContain(X[0](8)); expect(t).toContain(X[1]); expect(t).toContain(X[2]); expect(t).toContain(X[3]); expect(t).toContain(X[4]); expect(t).not.toMatch(BAD);
  expect((await card(p).locator('.btn').allInnerTexts())).toEqual([X[3], X[4]]);
  const [k0, k1] = await ks(p); expect(k0).toBe(a[0]); expect(k1).toBeLessThan(k0); expect(await T4(p)).toEqual(a); // nothing changed by itself
  const days = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /cs:(mpd_|eat|fx_)/.test(k)).sort()));
  await tab(p, 'food'); await expect(card(p)).toHaveCount(1); expect(await ks(p)).toEqual([k0, k1]);
  await card(p).locator('[data-a=cwup]').tap(); await W(p, 400); await expect(card(p)).toHaveCount(0);
  const b = await T4(p); expect(b[0]).toBe(k1); expect(Math.abs(b[1] * 4 + b[2] * 9 + b[3] * 4 - b[0])).toBeLessThan(12); expect((await me(p)).cw.w).toBe(82);
  expect(num(await p.txt('#view'))).toBeTruthy(); expect((await p.txt('#view')).replace(/[\s\u00a0\u202f,]/g, '')).toContain(String(k1)); // the day card shows it at once
  expect(await p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /cs:(mpd_|eat|fx_)/.test(k)).sort()))).toBe(days);
  await none(p, 'updated'); expect(await calc(p)).toEqual(b); // the calculator gives the same
  await bw(p, '85'); await tab(p, 'train'); await expect(card(p).locator('.cwt')).toHaveText(X[5]); const u = await ks(p); expect(u[0]).toBe(k1); expect(u[1]).toBeGreaterThan(k1);
  await p.open(); await expect(card(p)).toHaveCount(1); // after a restart too
  expect(p.errs).toEqual([]);
});

test('«Залишити» hides it until 2 kg more; the title counts from the weight of the target', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: ls({ ...M0, pace: 10 }, null) }); await p.open(); const a = await save(p);
  await bw(p, '87'); await tab(p, 'food'); await card(p).locator('[data-a=cwno]').tap(); await W(p, 300); await none(p, 'kept'); expect(await T4(p)).toEqual(a);
  await p.open(); await none(p, 'kept after a restart'); await bw(p, '85,5'); await none(p, '1.5 more'); await bw(p, '85'); await tab(p, 'train'); await expect(card(p).locator('.cwt')).toHaveText('Ви вже на 5 кг легші');
  const k = (await ks(p))[1]; expect((await calc(p))[0]).toBe(k); // the saved pace 10 %
  await bw(p, '89'); await none(p, 'almost the weight of the target'); expect(p.errs).toEqual([]);
});

test('every place where a weight is written; a typing mistake', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: ls(M0, null) }); await p.open(); await save(p);
  for (const [f, v] of [[meas, '86'], [inCalc, '85'], [inGen, '84'], [bw, '83']]) { await f(p, v); await tab(p, 'train'); await expect(card(p).locator('.cwt'), f.name || v).toHaveText(`Ви вже на ${90 - v} кг легші`); await f(p, '90'); await none(p, v + ' corrected'); }
  for (const f of [meas, inCalc, inGen, bw]) for (const v of ['820', '8']) { await f(p, v); if (await p.evaluate(() => !document.querySelector('#sheet').hidden)) await p.act('close'); await none(p, v); }
  // a wrong measurement deleted: the weight before it is back
  await meas(p, '50'); await tab(p, 'train'); await expect(card(p)).toHaveCount(1); await tab(p, 'prog');
  await p.act('mvdel', 'bw|2027-01-02'); await p.act('mvdel', 'bw|2027-01-02'); await W(p, 400); expect((await p.store('cfg')).bw).toBe(90); await p.act('close'); await none(p, 'deleted');
  expect(p.errs).toEqual([]);
});

test('no offer: a target typed or corrected by hand, from a coach, no data, a workout, no target', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: ls(M0, null) }); await p.open(); await save(p);
  await open(p); await p.evaluate(() => { document.querySelector('#tk').value = 2000; }); await p.act('mptsave'); await W(p, 300); expect((await me(p)).cw).toEqual({ m: 1 }); await bw(p, '80'); await none(p, 'typed'); await p.open(); await none(p, 'typed, restarted');
  await save(p); await bw(p, '75'); await tab(p, 'train'); await expect(card(p)).toHaveCount(1); await p.act('start'); await W(p, 400); await expect(card(p)).toHaveCount(0); await tab(p, 'food'); await expect(card(p)).toHaveCount(0);
  const C = { k: 2000, p: 150, f: 70, c: 190 };
  const q = await phone({ lang: 'uk', ls: ls(M0, C, 90, { from: 'Ірина', mid: 'x' }) }); await q.open(); await bw(q, '80'); await none(q, 'coach'); expect((await me(q)).cw).toBeUndefined(); expect((await me(q)).t).toEqual(C);
  const r = await phone({ lang: 'uk', ls: ls({ goal: 'loss' }, C, 90) }); await r.open(); expect((await me(r)).cw.w).toBe(90); await bw(r, '80'); await none(r, 'no data');
  const s = await phone({ lang: 'uk', ls: ls(M0, null) }); await s.open(); await bw(s, '80'); await none(s, 'no target');
  expect([...p.errs, ...q.errs, ...r.errs, ...s.errs]).toEqual([]);
});

test('a target saved before this version: the weight is remembered silently', async ({ phone }) => {
  const a = await phone({ lang: 'uk', ls: ls(M0, null) }); await a.open(); const t = await save(a), T = { k: t[0], p: t[1], f: t[2], c: t[3] };
  // counted at 90 kg, now 84: no offer for the weight lost before, the target stays; 2 kg more → the offer
  const p = await phone({ lang: 'uk', ls: ls({ ...M0, w: '84' }, T) }); await p.open(); await none(p, 'first start'); const m = await me(p); expect(m.t).toEqual(T); expect(m.cw.w).toBe(84); expect(m.cw.i.goal).toBe('loss');
  await bw(p, '82'); await tab(p, 'train'); await expect(card(p).locator('.cwt')).toHaveText('Ви вже на 2 кг легші'); expect((await ks(p))[0]).toBe(T.k); expect((await ks(p))[1]).toBe((await calc(p))[0]);
  // typed by hand before this version
  const q = await phone({ lang: 'uk', ls: ls(M0, { k: 2000, p: 150, f: 70, c: 190 }) }); await q.open(); await W(q, 300); expect((await me(q)).cw).toEqual({ m: 1 }); await bw(q, '80'); await none(q, 'typed before');
  expect([...a.errs, ...p.errs, ...q.errs]).toEqual([]);
});

const BT = { uk: ['Для вашого зросту цього замало, дефіцит не потрібен. Перейдемо на «Підтримку»: ', 'До 18 років тіло ще росте, дефіцит не потрібен.', 'Вага: 56 → 52 кг', 'Перейти'], ru: ['Для вашего роста этого мало, дефицит не нужен. Перейдём на «Поддержание»: ', 'До 18 лет тело ещё растёт, дефицит не нужен.', 'Вес: 56 → 52 кг', 'Перейти'], en: ['That’s low for your height, no deficit needed. Let’s switch to “Maintain”: ', 'Under 18 the body is still growing, no deficit needed.', 'Weight: 56 → 52 kg', 'Switch'] };
for (const lang of ['uk', 'ru', 'en']) test('BMI below 18.5 and under 18: maintenance instead of a deficit ' + lang, async ({ phone }) => {
  const X = BT[lang], p = await phone({ lang, ls: ls(F0, null) }); await p.open(); const a = await save(p); await bw(p, '52'); await tab(p, 'food');
  await expect(card(p).locator('.cwt')).toHaveText(X[2]); expect((await card(p).innerText()).replace(/[\u00a0\u202f]/g, ' ')).toContain(X[0]); await expect(card(p).locator('[data-a=cwup]')).toHaveText(X[3]);
  const [k0, k1] = await ks(p); expect(k0).toBe(a[0]); expect(k1).toBeGreaterThan(k0); await card(p).locator('[data-a=cwup]').tap(); await W(p, 400);
  expect((await T4(p))[0]).toBe(k1); expect((await food(p)).goal).toBe('keep'); expect((await calc(p))[0]).toBe(k1); await none(p, 'switched');
  const q = await phone({ lang, ls: ls({ ...M0, age: '17' }, null) }); await q.open(); await save(q); await bw(q, '82'); await tab(q, 'train'); expect(await card(q).innerText()).toContain(X[1]); expect(await card(q).innerText()).not.toMatch(/легш|легче|lighter/);
  expect([...p.errs, ...q.errs]).toEqual([]);
});

test('BMI below 18.5 and under 18: no praise with any goal, also after «Перейти»', async ({ phone }) => {
  for (const [f, v, t] of [[{ ...F0, goal: 'keep' }, '52', 'Вага: 56 → 52 кг'], [{ ...F0, goal: 'recomp' }, '52', 'Вага: 56 → 52 кг'], [{ ...M0, age: '17', goal: 'keep' }, '82', 'Вага: 90 → 82 кг'], [{ ...M0, age: '17', goal: 'recomp' }, '82', 'Вага: 90 → 82 кг']]) {
    const p = await phone({ lang: 'uk', ls: ls(f, null) }); await p.open(); await save(p); await bw(p, v); await tab(p, 'train');
    await expect(card(p).locator('.cwt')).toHaveText(t); await expect(card(p).locator('[data-a=cwup]')).toHaveText('Оновити'); expect(await card(p).innerText()).not.toContain('Перейдемо'); // the goal is not changed for them
    await card(p).locator('[data-a=cwup]').tap(); await W(p, 300); expect((await food(p)).goal).toBe(f.goal); expect((await me(p)).cw.i.goal).toBe(f.goal); expect(p.errs).toEqual([]); await p.context().close();
  }
  const p = await phone({ lang: 'uk', ls: ls(F0, null) }); await p.open(); await save(p); await bw(p, '52'); await tab(p, 'train'); await card(p).locator('[data-a=cwup]').tap(); await W(p, 300);
  await bw(p, '48'); await tab(p, 'train'); await expect(card(p).locator('.cwt')).toHaveText('Вага: 52 → 48 кг'); expect(p.errs).toEqual([]);
});

test('calories typed by hand and split by «Розкласти калорії на БЖВ» are the person’s own', async ({ phone }) => {
  const own = {};
  for (const k of ['2000', '1800', '2500']) { // saved now
    const p = await phone({ lang: 'uk', ls: ls(M0, null) }); await p.open(); await open(p); await p.evaluate(k => { document.querySelector('#tk').value = k; }, k); await p.act('mpauto'); await p.act('mptsave'); await W(p, 300);
    own[k] = (await me(p)).t; expect(own[k].k).toBe(+k); expect((await me(p)).cw).toEqual({ m: 1 }); await bw(p, '82'); await none(p, k);
    if (k === '2000') { await bw(p, '90'); await open(p); await p.act('mpcalc'); await W(p, 300); await p.evaluate(() => { document.querySelector('#tk').value = 2200; }); await p.act('mpauto'); await p.act('mptsave'); await W(p, 300); expect((await me(p)).cw).toEqual({ m: 1 }); } // after «Розрахувати»
    expect(p.errs).toEqual([]); await p.context().close();
  }
  for (const k in own) { // saved before this version
    const p = await phone({ lang: 'uk', ls: ls(M0, own[k]) }); await p.open(); await W(p, 300); expect((await me(p)).cw, k).toEqual({ m: 1 }); await bw(p, '82'); await none(p, 'old ' + k); expect((await me(p)).t).toEqual(own[k]); await p.context().close();
  }
});

test('a deleted measurement changes the weight only when it was the last one written', async ({ phone }) => {
  const row = (d, v) => [d, 0, 0, 0, 0, 0, 0, 0, v, 0, 0], L = [row('2026-12-01', 84), row('2026-12-10', 82)];
  const del = async (p, d) => { await tab(p, 'prog'); await p.act('ptab', 'meas'); await W(p, 300); for (let i = 0; i < 2; i++) await p.act('mvdel', 'bw|' + d); await W(p, 300); if (await p.evaluate(() => !document.querySelector('#sheet').hidden)) await p.act('close'); return (await p.store('cfg')).bw; };
  const mk = async (bwv, x = {}) => { const p = await phone({ lang: 'uk', ls: { ...ls({ ...M0, w: String(bwv) }, null, bwv), ...x } }); await p.open(); return p; };
  const a = await mk(84, { 'cs:meas': JSON.stringify(L) }); await save(a); expect(await del(a, '2026-12-01')).toBe(84); await none(a, 'an old one'); // typed 84 after both
  const b = await mk(82, { 'cs:meas': JSON.stringify(L) }); expect(await del(b, '2026-12-10')).toBe(82); // the last one, written before this version: not known what was before
  const c = await mk(90); await meas(c, '84'); await bw(c, '84'); expect(await del(c, '2027-01-02')).toBe(84); // the same number typed after it
  const d = await mk(90); await meas(d, '84'); await inCalc(d, '80'); await inCalc(d, '84'); expect(await del(d, '2027-01-02')).toBe(84);
  const e = await mk(90); await meas(e, '84', '2026-12-30'); await meas(e, '84'); expect(await del(e, '2026-12-30')).toBe(84); expect((await e.store('meas')).length).toBe(1); // a newer one with the same number
  const f = await mk(90); await meas(f, '50'); await meas(f, '52'); expect(await del(f, '2027-01-02')).toBe(90); // corrected, then deleted
  for (const p of [a, b, c, d, e, f]) expect(p.errs).toEqual([]);
});

test('gaining: a lower weight is not praised', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: ls({ ...M0, goal: 'mass' }, null) }); await p.open(); await save(p); await bw(p, '86'); await tab(p, 'train'); await expect(card(p).locator('.cwt')).toHaveText('Вага: 90 → 86 кг'); expect(p.errs).toEqual([]);
});

test('two devices: the weight and the target come from the other one', async ({ phone }) => {
  const a = await phone({ lang: 'uk', ls: ls(M0, null) }); await a.open(); await save(a);
  // the second one has no calculator data of its own
  const b = await phone({ lang: 'uk', ls: {} }); await b.open(); await cloud(a, b); await b.open(); await none(b, 'same weight');
  await meas(a, '82'); await cloud(a, b); await tab(b, 'train'); await show(b); await expect(card(b).locator('.cwt')).toHaveText('Ви вже на 8 кг легші'); await tab(a, 'train'); expect(await ks(b)).toEqual(await ks(a));
  await card(a).locator('[data-a=cwup]').tap(); await W(a, 400); const t = await T4(a); await cloud(a, b); await show(b); await expect(card(b)).toHaveCount(0);
  await b.act('tab', 'food'); await W(b, 300); expect((await b.txt('#view')).replace(/[\s\u00a0\u202f]/g, '')).toContain(String(t[0])); expect(await T4(b)).toEqual(t);
  // «Залишити» on one counts on the other; a target changed by hand by an old version there → no offer
  await bw(b, '74'); await tab(b, 'train'); await card(b).locator('[data-a=cwno]').tap(); await W(b, 300); await cloud(b, a); await show(a); await none(a, 'kept there');
  await a.evaluate(() => { const m = JSON.parse(localStorage.getItem('cs:mpm_me')); m.t = { k: 1999, p: 150, f: 70, c: 190 }; delete m.cw.s; localStorage.setItem('cs:mpm_me', JSON.stringify(m)); }); await show(a); await none(a, 'changed by an old version'); expect((await T4(a))[0]).toBe(1999);
  expect([...a.errs, ...b.errs]).toEqual([]);
});

test('a coach: only the own calculation, the client’s menu and target are untouched', async ({ phone }) => {
  const c = JSON.stringify({ id: 'x1', name: '', who: 'Оля', t: { k: 1700, p: 110, f: 55, c: 190 } });
  const p = await phone({ lang: 'uk', coach: true, ls: { ...ls(M0, null), 'cs:mpm_x1': c, 'cs:mpidx': JSON.stringify(['x1']), tb_food_x1: JSON.stringify(F0) } }); await p.open(); await save(p); const c1 = JSON.stringify(await p.store('mpm_x1')), f1 = await p.evaluate(() => localStorage.getItem('tb_food_x1'));
  await bw(p, '82'); await tab(p, 'food'); await expect(card(p)).toHaveCount(1);
  await p.act('mpsel', 'x1'); await W(p, 300); await expect(card(p)).toHaveCount(0); await p.act('mpsel', 'me'); await W(p, 300);
  await card(p).locator('[data-a=cwup]').tap(); await W(p, 400); expect((await me(p)).cw.w).toBe(82); expect(JSON.stringify(await p.store('mpm_x1'))).toBe(c1); expect(await p.evaluate(() => localStorage.getItem('tb_food_x1'))).toBe(f1);
  // a client's target saved by the coach has nothing of this
  await p.act('mpsel', 'x1'); await p.act('mpkbju'); await W(p, 400); await p.act('mpcalc'); await W(p, 300); await p.act('mptsave'); await W(p, 300); expect((await p.store('mpm_x1')).cw).toBeUndefined();
  expect(p.errs).toEqual([]);
});

test('the first-entry chat keeps the weight with the target', async ({ phone }) => {
  const A0 = { v: 1, s: 'goal', nm: 'Тест', sex: 'm', age: '32', h: '180', wt: '90', u: 'kg', st: 1, goal: 'loss', pace: 15, lvl: 0, n0: 3, wd: [0, 2, 4], sd: '2027-01-04', pl: 0, hl: [] };
  const p = await phone({ lang: 'uk', ls: { tb_onb: JSON.stringify({ at: Date.parse(NOW), fresh: 1, hide: 0, w: 1 }), tb_ob: JSON.stringify(A0) } }); await p.open(); await p.act('onbme'); await W(p, 450);
  for (let i = 0; i < 2; i++) { await p.locator('#ob [data-a=obnext]').last().tap(); await W(p, 850); }
  const m = await me(p); expect([m.cw.w, m.cw.i.pace, m.cw.i.goal]).toEqual([90, 15, 'loss']); expect(m.cw.t).toEqual([m.t.k, m.t.p, m.t.f, m.t.c]); expect(JSON.stringify(m.cw)).not.toContain('gi');
  await p.act('close'); await bw(p, '82'); await tab(p, 'food'); await expect(card(p).locator('.cwt')).toHaveText('Ви вже на 8 кг легші'); expect(p.errs).toEqual([]);
});

test('marks of digestion stay on the phone', async ({ phone }) => {
  const a = await phone({ lang: 'uk', ls: ls({ ...M0, gi: ['panc'] }, null) }); await a.open(); await save(a); const m = await me(a); expect(JSON.stringify(m)).not.toMatch(/panc|"gi"/); expect(m.cw.gx).toBe(1);
  await bw(a, '82'); await tab(a, 'train'); await expect(card(a)).toHaveCount(1); const b = await phone({ lang: 'uk', ls: {} }); await b.open(); await cloud(a, b); await b.open(); await none(b, 'not known there'); expect([...a.errs, ...b.errs]).toEqual([]);
});

for (const width of [360, 390]) for (const th of ['dark', 'ivory']) test(`fits ${width} ${th}`, async ({ phone }) => {
  for (const lang of ['uk', 'ru', 'en']) for (const [f, v] of [[M0, '82'], [F0, '52']]) {
    const p = await phone({ lang, ls: { ...ls(f, null), ...(th === 'ivory' ? { tb_brand: 'ivory' } : {}) } }); await p.setViewportSize({ width, height: 740 }); await p.open(); await save(p); await bw(p, v);
    for (const t of ['train', 'food']) { await tab(p, t); await expect(card(p)).toHaveCount(1);
      expect(await p.evaluate(() => { const c = document.querySelector('.cwc'), P = c.getBoundingClientRect(); return [document.documentElement.scrollWidth - innerWidth > 0, ...[...c.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.right > P.right + .5 || e.tagName === 'BUTTON' && (e.scrollWidth > e.clientWidth || r.height > 64); }).map(e => e.textContent)]; })).toEqual([false]); }
    expect(p.errs).toEqual([]); await p.context().close();
  }
});
