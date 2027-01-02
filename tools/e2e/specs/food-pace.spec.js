// Fat-loss pace in «Харчування» → «Розрахувати КБЖВ» (owner 01.01.2027): «Million підбере сам» / 10 / 15 / 20 % under «Схуднути». The pick counts at once,
// the daily target changes only with «Зберегти»; a pace below the basal rate is not shown; BMI < 18.5 and under 18 — no pace; without a pace the numbers of main
// (data/food-main.json, made by this file on index.html of 5a6fd521: GEN=1 APP_HTML=<old index.html>).
const fs = require('fs');
const path = require('path');
const { test: base, expect, BAD } = require('../fixtures');

const NOW = '2027-01-02T12:00:00+02:00';
const moved = off => { const D = Date; window.Date = new Proxy(D, {
  construct: (T, a) => (a.length ? new T(...a) : new T(T.now() + off)), apply: () => new D(D.now() + off).toString(), get: (T, k) => (k === 'now' ? () => T.now() + off : T[k]) }); };
const test = base.extend({ phone: async ({ phone }, use) => use(async ({ now = NOW, ...o } = {}) => { const p = await phone(o); await p.context().addInitScript(moved, Date.parse(now) - Date.now()); return p; }) });
const W = (p, ms) => p.waitForTimeout(ms);
const M0 = { sex: 'm', age: '32', h: '180', w: '82', act: 1, steps: '7500', int: 1, tr: 3, goal: 'loss' };
const LOW = { sex: 'f', age: '30', h: '165', w: '60', act: 0, steps: '4000', int: 1, tr: 0, goal: 'loss' }; // 20 % is below the basal rate
const T0 = { k: 2222, p: 150, f: 70, c: 248 };
const ls = (f, t = T0, x = {}) => ({ tb_food: JSON.stringify(f), ...(t ? { 'cs:mpm_me': JSON.stringify({ id: 'me', name: '', t, ...x }) } : {}) });
const food = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_food')));
const target = async p => (await p.store('mpm_me')).t;
const val = p => p.evaluate(() => ['tk', 'tp', 'tf', 'tc'].map(x => +document.getElementById(x).value));
const open = async p => { await p.act('tab', 'food'); await W(p, 400); await p.act('fkbju'); await W(p, 500); };
const pick = async (p, v) => { await p.locator(`#cpace [data-x="${v}"]`).tap(); await W(p, 300); };
const on = p => p.evaluate(() => [...document.querySelectorAll('#cpace [data-a=cpace][aria-pressed=true]')].map(b => +b.dataset.x));
const shown = p => p.evaluate(() => [...document.querySelectorAll('#cpace [data-a=cpace]')].map(b => +b.dataset.x));
const card = async (p, v) => +(await p.locator(`#cpace [data-x="${v}"] .cpk b`).innerText()).replace(/\D/g, '');
const back = async p => { await p.evaluate(() => window.Telegram.WebApp.BackButton._h.slice().forEach(f => f())); await W(p, 400); };
async function type(p, id, v) { // the Million keyboard
  await p.locator(id).tap(); await W(p, 200);
  while (await p.locator(id).inputValue()) await p.locator('#mkp [data-k=bs]').tap();
  for (const c of v) await p.locator(`#mkp [data-k="${c === ',' ? 'dot' : c}"]`).tap();
}
const bmr = f => 10 * f.w + 6.25 * f.h - 5 * f.age + (f.sex === 'f' ? -161 : 5);

const TX = {
  uk: ['Million підбере сам', 'Бережно · дефіцит ≈ 10 %', 'Оптимально · дефіцит ≈ 15 %', 'Швидше · дефіцит ≈ 20 %', 'Ваш темп: дефіцит ≈ 10 %'],
  ru: ['Million подберёт сам', 'Бережно · дефицит ≈ 10 %', 'Оптимально · дефицит ≈ 15 %', 'Быстрее · дефицит ≈ 20 %', 'Ваш темп: дефицит ≈ 10 %'],
  en: ['Million picks it', 'Gentle · deficit ≈ 10 %', 'Optimal · deficit ≈ 15 %', 'Faster · deficit ≈ 20 %', 'Your pace: deficit ≈ 10 %'],
};
for (const lang of ['uk', 'ru', 'en']) test('the pick counts at once, saved only by the button, back ' + lang, async ({ phone }) => {
  const p = await phone({ lang, ls: ls(M0) }); await p.open(); await open(p);
  expect(await shown(p)).toEqual([0, 10, 15, 20]); expect(await on(p)).toEqual([0]); // nobody is moved to a pace
  for (let i = 0; i < 4; i++) await expect(p.locator('#cpace button>b').nth(i)).toHaveText(TX[lang][i]);
  expect(await p.txt('#cpace')).not.toMatch(BAD);
  await p.act('mpcalc'); await W(p, 500); const auto = await val(p); expect((await food(p)).pace).toBeUndefined();
  const K = { 0: auto[0] };
  for (const v of [10, 15, 20]) {
    await p.locator(`#cpace [data-x="${v}"]`).scrollIntoViewIfNeeded(); const y = await p.evaluate(() => document.querySelector('.panel').scrollTop);
    await pick(p, v); expect(await on(p)).toEqual([v]); expect((await food(p)).pace).toBe(v);
    const r = await val(p), c = await card(p, v); K[v] = r[0]; expect(c).toBe(r[0]); // the same number on the button and in the fields
    expect(Math.abs(r[1] * 4 + r[2] * 9 + r[3] * 4 - r[0])).toBeLessThan(12);
    expect(Math.abs((await p.evaluate(() => document.querySelector('.panel').scrollTop)) - y)).toBeLessThan(2); // the screen does not jump
    const res = await p.txt('#cres'); expect(res).toContain('≈ ' + v + ' %'); expect(res).not.toContain('15–20'); expect(res).not.toMatch(BAD);
  }
  expect(K[10]).toBeGreaterThan(K[15]); expect(K[15]).toBeGreaterThan(K[20]);
  await pick(p, 10); expect(await p.txt('#cres')).toContain(TX[lang][4]); const ten = await val(p);
  expect(await target(p)).toEqual(T0);
  await back(p); expect(await p.evaluate(() => document.querySelector('#sheet').hidden)).toBe(true); expect(await target(p)).toEqual(T0); // one step, nothing saved
  await p.open(); await open(p); expect(await on(p)).toEqual([10]); expect(await val(p)).toEqual([T0.k, T0.p, T0.f, T0.c]); // after a restart: the pick stays, the target too
  await p.act('mpcalc'); await W(p, 400); expect(await val(p)).toEqual(ten);
  await p.act('mptsave'); await W(p, 400); const t = await target(p); expect([t.k, t.p, t.f, t.c]).toEqual(ten);
  // back to «Million підбере сам»: the old number, no field
  await open(p); await pick(p, 0); expect(await val(p)).toEqual(auto); expect((await food(p)).pace).toBeUndefined(); expect(await p.txt('#cres')).toContain('15–20');
  expect(p.errs).toEqual([]);
});

const TILE = { uk: ['Супроводжує вас до результату: вага меншає — дефіцит калорій стає легшим.', ' Зараз він ≈ 20 %.', '1 980 ккал на день'], ru: ['Сопровождает вас до результата: вес снижается — дефицит калорий становится легче.', ' Сейчас он ≈ 20 %.', '1 980 ккал в день'], en: ['Stays with you to the finish: as your weight drops, the calorie deficit gets lighter.', ' It’s ≈ 20 % now.', '1,980 kcal a day'] };
for (const lang of ['uk', 'ru', 'en']) test('the text of «Million підбере сам» ' + lang, async ({ phone }) => {
  const N = s => s.replace(/[\u00a0\u202f]/g, ' '), p = await phone({ lang, ls: ls(M0) }), b = p.locator('#cpace [data-x="0"]'); await p.open(); await open(p);
  expect(await b.locator('small').innerText()).toBe(TILE[lang][0] + TILE[lang][1]); expect(N(await b.locator('.cpk').innerText())).toBe(TILE[lang][2]);
  await p.evaluate(() => { const e = document.querySelector('#cwt'); e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })); }); expect(await b.locator('small').innerText()).toBe(TILE[lang][0]); await expect(b.locator('.cpk')).toHaveCount(0);
  // the target stopped at the basal rate: the real percent, not 20 (1320 of 1614)
  const q = await phone({ lang, ls: ls(LOW) }); await q.open(); await open(q); expect(await q.locator('#cpace [data-x="0"] small').innerText()).toMatch(/≈ 18 %/); expect(await card(q, 0)).toBe(1320);
  if (lang === 'en') { expect((await p.txt('#cpace .glbl')).toLowerCase()).toBe('weight-loss pace'); expect(await p.txt('[data-a=cgoal][data-x=loss]')).toBe('Weight loss'); }
  expect([...p.errs, ...q.errs]).toEqual([]);
});

test('other goals have no pace; the pick comes back with «Схуднути»', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: ls({ ...M0, pace: 20 }) }); await p.open(); await open(p);
  expect(await on(p)).toEqual([20]);
  for (const g of ['dry', 'recomp', 'keep', 'mass']) {
    await p.act('cgoal', g); await expect(p.locator('#cpace')).toHaveCount(0);
    await p.act('mpcalc'); await W(p, 200); expect(await p.txt('#cres')).not.toContain('Ваш темп');
  }
  await p.act('cgoal', 'loss'); expect(await on(p)).toEqual([20]);
  expect(p.errs).toEqual([]);
});

test('not enough data: the pick is kept, nothing is counted', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: ls({ sex: 'm', age: '32', h: '180', w: '', act: 1, steps: '', tr: 0, goal: 'loss' }) }); await p.open(); await open(p);
  await p.evaluate(() => { document.querySelector('#cwt').value = ''; });
  expect(await shown(p)).toEqual([0, 10, 15, 20]); await pick(p, 10);
  expect(await on(p)).toEqual([10]); expect((await food(p)).pace).toBe(10); expect(await val(p)).toEqual([T0.k, T0.p, T0.f, T0.c]);
  expect(await p.txt('#cpace')).not.toMatch(/ккал|NaN/);
  await type(p, '#cwt', '82'); await p.act('mpcalc'); await expect(p.locator('#cres')).toContainText('скільки кроків');
  await p.act('stepslv', '1'); await W(p, 200); expect(await card(p, 10)).toBeGreaterThan(await card(p, 15)); // the numbers come by themselves
  await p.act('mpcalc'); await W(p, 400); expect((await val(p))[0]).toBe(await card(p, 10));
  expect(p.errs).toEqual([]);
});

test('20 % below the basal rate is not shown; a saved one gives the nearest and says so', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: ls(LOW) }); await p.open(); await open(p);
  expect(await shown(p)).toEqual([0, 10, 15]); expect(await p.txt('#cpace')).toContain('20 % не пропоную: норма була б нижча за базовий обмін.');
  // new data: steps typed with the keyboard, 20 % comes; picked; then the steps go down
  await type(p, '#csteps', '12000'); expect(await shown(p)).toEqual([0, 10, 15, 20]); await pick(p, 20); expect(await on(p)).toEqual([20]);
  await type(p, '#csteps', '4000'); expect(await shown(p)).toEqual([0, 10, 15]); expect(await on(p)).toEqual([15]);
  const say = 'Темп 20 % зараз не підходить: норма була б нижча за базовий обмін. Узято найближчий — 15 %.';
  expect(await p.txt('#cpace')).toContain(say);
  await p.act('mpcalc'); await W(p, 400); const r = await val(p), res = await p.txt('#cres');
  expect(r[0]).toBe(await card(p, 15)); expect(r[0]).toBeGreaterThanOrEqual(bmr(LOW)); expect(res).toContain(say); expect(res).toContain('дефіцит ≈ 15 %'); expect(res).not.toContain('≈ 20 %');
  await pick(p, 15); expect(await val(p)).toEqual(r); expect(await p.txt('#cpace')).not.toContain(say); expect((await food(p)).pace).toBe(15);
  expect(p.errs).toEqual([]);
});

for (const [lang, bmi, age] of [['uk', /Темп не пропоную: ваша вага вже нижча[\s\S]*«Підтримка» або «Набір»[\s\S]*порадьтеся з лікарем[\s\S]*ІМТ нижче 18,5/, /Темп не пропоную: до 18 років тіло ще росте\. Краще оберіть/], ['ru', /Темп не предлагаю: ваш вес уже ниже[\s\S]*«Поддержание» или «Набор»[\s\S]*обсудите это с врачом[\s\S]*ИМТ ниже 18,5/, /Темп не предлагаю: до 18 лет тело ещё растёт\. Лучше выберите/], ['en', /I don’t offer a pace: your weight[\s\S]*“Maintain” or “Gain”[\s\S]*talk to a doctor[\s\S]*BMI below 18\.5/, /I don’t offer a pace: under 18[\s\S]*better choice/]])
  test('BMI below 18.5 and under 18: no pace, the old calculation, the goal stays ' + lang, async ({ phone }) => {
    for (const [f, re] of [[{ ...M0, w: '59' }, bmi], [{ ...M0, age: '17' }, age]]) {
      const a = await phone({ lang, ls: ls(f) }); await a.open(); await open(a); await a.act('mpcalc'); await W(a, 400); const old = await val(a);
      await expect(a.locator('#cpace [data-a=cpace]')).toHaveCount(0); expect(await a.txt('#cpace')).toMatch(re); expect(await a.txt('#cres')).toMatch(re); expect(await a.txt('#cres')).not.toMatch(/Безпечний темп|Безопасный темп|Safe pace/); // also without a saved pace
      await expect(a.locator('[data-a=cgoal][data-x=loss]')).toHaveAttribute('aria-pressed', 'true');
      const b = await phone({ lang, ls: ls({ ...f, pace: 20 }) }); await b.open(); await open(b); await b.act('mpcalc'); await W(b, 400); // a pace saved before is not used
      await expect(b.locator('#cpace [data-a=cpace]')).toHaveCount(0); expect(await val(b)).toEqual(old); expect(await b.txt('#cres')).not.toContain('≈ 20 %'); expect((await b.txt('#cres')).replace(/\s+/g, ' ')).toMatch(re);
      expect([...a.errs, ...b.errs]).toEqual([]);
    }
    // the edges: 18 years and BMI 18.5 have the pace; typed data switch it at once
    const p = await phone({ lang, ls: ls({ ...M0, age: '18', h: '200', w: '74' }) }); await p.open(); await open(p); expect((await shown(p)).length).toBeGreaterThan(2);
    await type(p, '#cage', '17'); await expect(p.locator('#cpace [data-a=cpace]')).toHaveCount(0); await type(p, '#cage', '30'); expect((await shown(p)).length).toBeGreaterThan(2);
    await type(p, '#cwt', '73,9'); await expect(p.locator('#cpace [data-a=cpace]')).toHaveCount(0);
    expect(p.errs).toEqual([]);
  });

test('the calculation of a coach for a client has no pace', async ({ phone }) => {
  const S = { ...M0, pace: 20 }, c = { 'cs:mpm_x1': JSON.stringify({ id: 'x1', name: '', who: 'Оля', t: null }), 'cs:mpidx': JSON.stringify(['x1']), tb_food_x1: JSON.stringify(S) };
  const own = await phone({ lang: 'uk', ls: ls(M0) }); await own.open(); await open(own); await own.act('mpcalc'); await W(own, 400); const want = await val(own);
  const p = await phone({ lang: 'uk', coach: true, ls: { ...ls({ ...M0, pace: 10 }), ...c } }); await p.open();
  await p.act('home', 'coach'); await W(p, 400); await p.act('tab', 'food'); await W(p, 400);
  await p.evaluate(() => { const b = document.createElement('button'); b.dataset.a = 'mpsel'; b.dataset.x = 'x1'; document.querySelector('#view').append(b); b.click(); b.remove(); }); await W(p, 400);
  await p.evaluate(() => { const b = document.createElement('button'); b.dataset.a = 'mpkbju'; document.querySelector('#view').append(b); b.click(); b.remove(); }); await W(p, 500);
  expect(await p.txt('#sheetBody h3')).toContain('Оля'); await expect(p.locator('[data-a=cgoal][data-x=loss]')).toHaveAttribute('aria-pressed', 'true');
  await expect(p.locator('#cpace')).toHaveCount(0); await p.act('mpcalc'); await W(p, 400);
  expect(await val(p)).toEqual(want); expect(await p.txt('#cres')).not.toContain('Ваш темп'); expect((await food(p)).pace).toBe(10);
  await p.act('cgoal', 'mass'); await expect(p.locator('#cres')).toBeVisible(); expect(await val(p)).toEqual(want); // as before: the result stays
  expect(p.errs).toEqual([]);
});

test('«Для тренера»: the own calculation has the pace', async ({ phone }) => {
  const a = await phone({ lang: 'uk', ls: ls({ ...M0, pace: 10 }) }); await a.open(); await open(a); await a.act('mpcalc'); await W(a, 400); const want = await val(a);
  const p = await phone({ lang: 'uk', coach: true, ls: { ...ls({ ...M0, pace: 10 }), tb_home: 'coach' } }); await p.open(); await open(p);
  expect(await p.txt('#sheetBody h3')).toContain('КБЖВ на день'); expect(await shown(p)).toEqual([0, 10, 15, 20]); expect(await on(p)).toEqual([10]);
  await p.act('mpcalc'); await W(p, 400); expect(await val(p)).toEqual(want);
  await pick(p, 15); expect((await val(p))[0]).toBe(await card(p, 15)); expect(await target(p)).toEqual(T0);
  await p.act('mptsave'); await W(p, 400); expect((await target(p)).k).toBe(2100); expect((await food(p)).pace).toBe(15);
  expect([...a.errs, ...p.errs]).toEqual([]);
});

test('an old result goes away when the goal, the pace or the data change', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: ls({ ...M0, pace: 10 }) }); await p.open(); await open(p);
  const was = [T0.k, T0.p, T0.f, T0.c], gone = async n => { await expect(p.locator('#cres'), n).toBeHidden(); expect(await p.txt('#cwarn'), n).toBe(''); expect(await val(p), n).toEqual(was); };
  const go = async () => { await p.act('mpcalc'); await W(p, 300); await expect(p.locator('#cres')).toBeVisible(); expect(await val(p)).not.toEqual(was); };
  for (const [a, x] of [['cgoal', 'mass'], ['cgoal', 'loss'], ['csex', 'f'], ['ctr', '5'], ['cint', '2'], ['stepslv', '2']]) { await go(); await p.act(a, x); await gone(a + ' ' + x); }
  for (const [f, v] of [['#cwt', '90'], ['#cage', '40'], ['#chgt', '175'], ['#csteps', '8000'], ['#cch', '2']]) { await go(); await type(p, f, v); await gone(f); }
  await go(); await pick(p, 20); expect(await p.txt('#cres')).toContain('≈ 20 %'); expect(await p.txt('#cres')).not.toContain('≈ 10 %'); // the pace counts again
  // the same button, a food mark: nothing changes; a number typed by hand stays; after saving the target is not taken back
  let k = await val(p); await p.act('cgoal', 'loss'); await expect(p.locator('#cres')).toBeVisible(); expect(await val(p)).toEqual(k);
  await p.evaluate(() => { const e = document.querySelector('#tk'); e.value = '1999'; }); await p.act('cgoal', 'keep'); await expect(p.locator('#cres')).toBeHidden(); expect((await val(p))[0]).toBe(1999);
  await p.act('mpcalc'); await W(p, 300); k = await val(p); await p.act('mptsave'); await W(p, 300); await open(p); await p.act('cgoal', 'mass'); await expect(p.locator('#cres')).toBeHidden(); expect(await val(p)).toEqual(k);
  expect(p.errs).toEqual([]);
});

test('a coach’s menu keeps its target and products', async ({ phone }) => {
  const day = JSON.stringify([{ n: 'Прийом 1', i: [['Яйце куряче', 100, 155, 13, 11, 1.1]] }]), d = {}; for (let i = 0; i < 7; i++) d['cs:mpd_me_' + i] = day;
  const p = await phone({ lang: 'uk', ls: { ...ls(M0, T0, { from: 'Ірина', name: 'Меню' }), ...d } }); await p.open(); await open(p);
  await pick(p, 20); await back(p); const m = await p.store('mpm_me'); expect([m.t, m.from]).toEqual([T0, 'Ірина']);
  expect(await p.store('mpd_me_0')).toEqual(JSON.parse(day)); expect(p.errs).toEqual([]);
});

for (const width of [360, 390]) for (const th of ['dark', 'ivory']) test(`fits ${width} ${th}`, async ({ phone }) => {
  for (const lang of ['uk', 'ru', 'en']) for (const f of [{ ...M0, pace: 15 }, { ...LOW, pace: 20 }, { ...M0, w: '59' }]) {
    const p = await phone({ lang, ls: { ...ls(f), ...(th === 'ivory' ? { tb_brand: 'ivory' } : {}) } }); await p.setViewportSize({ width, height: 740 }); await p.open(); await open(p);
    const o = await p.evaluate(() => { const P = document.querySelector('.panel').getBoundingClientRect(); return [...document.querySelectorAll('#cpace *')].filter(e => { const r = e.getBoundingClientRect(); return r.left < P.left || r.right > P.right + .5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; }).map(e => e.textContent); });
    expect(o).toEqual([]);
    for (const b of await p.locator('#cpace button>b').all()) expect((await b.boundingBox()).height).toBeLessThan(24); // one line
    expect(p.errs).toEqual([]); await p.context().close();
  }
});

// saved inputs without «pace»: the numbers of main, to the kilocalorie
const DATA = path.join(__dirname, '../data/food-main.json');
const SET = []; // sex, age, height, weight, steps, strength, goal, intensity, cardio hours
for (const sex of ['m', 'f']) for (const [h, kg] of [[155, 42], [165, 60], [165, 95], [180, 58], [180, 82], [180, 130], [200, 74]]) for (const [age, st, tr, int, ch] of [[17, 4000, 0, 0, ''], [32, 7500, 3, 1, ''], [45, 11000, 2, 2, '1,5'], [70, 3000, 0, 1, '']]) for (const goal of ['loss', 'dry', 'keep', 'recomp', 'mass']) SET.push([sex, age, h, kg, st, tr, goal, int, ch]);
test('no pace: 280 sets of inputs as on main', async ({ phone }) => {
  test.setTimeout(300000);
  const p = await phone({ lang: 'uk', ls: ls(M0) }); await p.open(); await open(p);
  const r = await p.evaluate(S => {
    const q = (a, x) => document.querySelector(`#sheetBody [data-a="${a}"]` + (x == null ? '' : `[data-x="${x}"]`)).click(), F = (id, v) => { document.getElementById(id).value = v; };
    return S.map(([sex, age, h, kg, st, tr, goal, int, ch]) => {
      F('cage', age); F('chgt', h); F('cwt', kg); F('csteps', st); F('cch', ch); q('csex', sex); q('ctr', tr); q('cint', int); q('cgoal', goal); q('mpcalc');
      return [...['tk', 'tp', 'tf', 'tc'].map(x => +document.getElementById(x).value), document.getElementById('cres').innerText.length];
    });
  }, SET);
  if (process.env.GEN) return fs.writeFileSync(DATA, '[\n' + r.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n');
  const e = JSON.parse(fs.readFileSync(DATA, 'utf8')); expect(r.length).toBe(280); const no = s => s[6] === 'loss' && (s[1] < 18 || s[3] / (s[2] / 100) ** 2 < 18.5); // the warning makes the text longer
  SET.forEach((s, i) => expect(r[i].slice(0, no(s) ? 4 : 5), s.join(' ')).toEqual(e[i].slice(0, no(s) ? 4 : 5)));
  expect((await food(p)).pace).toBeUndefined(); expect(p.errs).toEqual([]);
});
