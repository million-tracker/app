// First entry «Тренуватися самому» as a chat with the Million coach (owner 01.01.2027, docs/zones/design-i18n.md «First entry chat»):
// the whole way in uk/ru/en, «Back» of Telegram on every step, an early answer changed, closed and continued, BMI < 18.5 and age 17 (no fat loss),
// 20 % hidden below the basal rate, «Підтримка», a required health answer, the same norm in «Харчування» (also after «Розрахувати»), the plans are added once,
// tb_food without pace = the old numbers, pounds, broken saved answers, the name stays on the phone.
const { test: base, expect, BAD } = require('../fixtures');
// The program depends on the day and the hour (the first day, cardio days: 7 or 8), so every phone lives on Friday 01.01.2027 from 12:00 Kyiv, whatever the real clock says.
// Only Date is moved: the clock goes on, timers and restarts are real. phone({ now }) = another moment.
const NOW = '2027-01-01T12:00:00+02:00';
const moved = off => { const D = Date; window.Date = new Proxy(D, {
  construct: (T, a) => (a.length ? new T(...a) : new T(T.now() + off)), apply: T => String(new T(T.now() + off)), get: (T, k) => (k === 'now' ? () => T.now() + off : T[k]) }); };
const test = base.extend({ phone: async ({ phone }, use) => use(async ({ now = NOW, ...o } = {}) => { const p = await phone(o); await p.context().addInitScript(moved, Date.parse(now) - Date.now()); return p; }) });
const W = (p, ms) => p.waitForTimeout(ms);
const FRESH = { tb_onb: JSON.stringify({ at: Date.parse(NOW), fresh: 1, hide: 0, w: 0 }) };
const NM = { uk: 'Андрій', ru: 'Андрей', en: 'Andrew' };
const num = s => String(s).replace(/[\s\u00a0\u202f,]/g, '');

const back = async p => { await p.evaluate(() => window.Telegram.WebApp.BackButton._h.slice().forEach(f => f())); await W(p, 450); };
const next = async p => { await W(p, 400); await p.locator('#ob [data-a=obnext]').last().tap(); await W(p, 450); };
const set = async (p, x) => { await p.locator(`#ob [data-x="${x}"]`).tap(); await W(p, 100); };
const ob = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_ob')));
const step = async p => (await ob(p)).s;
const food = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_food')));
const own = p => p.evaluate(() => JSON.parse(localStorage.getItem('tb_bk_plans') || '[]').filter(x => !x.who)); // the phone copy: the cloud keeps long lists in parts
const target = async p => (await p.store('mpm_me')).t;
// typed with the Million keyboard, as a person does
async function type(p, id, v) {
  await p.locator(id).tap(); await W(p, 200);
  while (await p.locator(id).inputValue()) await p.locator('#mkp [data-k=bs]').tap();
  for (const c of v) await p.locator(`#mkp [data-k="${c === ',' ? 'dot' : c}"]`).tap();
}
const done = async p => { await p.locator('#mkp [data-k=main]').tap(); await W(p, 450); }; // «Далі» on the keyboard
async function start(phone, lang = 'uk', o = {}) {
  const p = await phone({ first: NM[lang], lang, ...o, ls: { ...FRESH, ...(o.ls || {}) } });
  await p.open();
  await p.waitForSelector('#sheet [data-a=onbme]', { timeout: 20000 });
  await p.locator('#sheet [data-a=onbme]').tap();
  await p.waitForSelector('#ob');
  return p;
}
async function body(p, { sex = 'm', age = '32', h = '180', w = '82', lb } = {}) {
  await next(p);
  await set(p, 'sex:' + sex); lb && await set(p, 'u:lb');
  await type(p, '#obage', age); await type(p, '#obh', h); await type(p, '#obw', w);
  await done(p);
}
const toGoal = async (p, st) => { await next(p); if (st != null) await slide(p, st); await next(p); };
async function slide(p, i) { const b = await p.locator('#ob .obst').boundingBox(); await p.touchscreen.tap(b.x + b.width * i / 3, b.y + 12); await W(p, 100); }
async function program(p, { lvl, n, pl = 0, hl = ['none'] } = {}) { // from the norm to «Програма готова»
  await next(p); lvl != null && await set(p, 'lvl:' + lvl);
  await next(p); n && await set(p, 'n:' + n);
  await next(p); await next(p); await next(p); await set(p, 'pl:' + pl); await next(p);
  for (const x of hl) await set(p, 'hl:' + x);
  await next(p);
}
// «Харчування» → «Розрахувати КБЖВ» → «Розрахувати»: the same norm
async function recalc(p) {
  await p.act('tab', 'food'); await W(p, 400);
  await p.act('fkbju'); await W(p, 500);
  await p.act('mpcalc'); await W(p, 400);
  return p.evaluate(() => ({ k: +document.querySelector('#tk').value, p: +document.querySelector('#tp').value, f: +document.querySelector('#tf').value, c: +document.querySelector('#tc').value, res: document.querySelector('#cres').innerText }));
}

for (const lang of ['uk', 'ru', 'en']) test(`whole way ${lang}`, async ({ phone, api }) => {
  test.setTimeout(180000);
  const sent = []; const h0 = api.handle; api.handle = (u, b, id) => { sent.push(u + ' ' + JSON.stringify({ ...b, initData: undefined })); return h0(u, b, id); };
  const p = await start(phone, lang, { first: 'Зенон Тестовий' });
  const foreign = { uk: /[ыэъё]/i, ru: /[іїєґ]/i, en: /[а-яіїєґ]/i }[lang];
  const look = async s => {
    expect(await step(p), 'step').toBe(s);
    const t = await p.txt('#ob'); expect(t).not.toMatch(BAD);
    expect(t.replaceAll(name, ''), lang + ' ' + s).not.toMatch(foreign);
    // nothing is cut: no horizontal overflow, the main button is on the screen
    const bad = await p.evaluate(() => [...document.querySelectorAll('#ob button:not(.obbk), #ob .obb, #ob .obc, #ob .obsn span')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.textContent));
    expect(bad).toEqual([]);
    const b = await p.locator('#ob [data-a=obnext]').last().boundingBox(); expect(b.y + b.height).toBeLessThanOrEqual(664);
    expect(await p.evaluate(() => window.Telegram.WebApp.BackButton.isVisible)).toBe(true);
  };
  // «Back»: one step, then forward again with the same answers
  const bf = async (prev, cur) => { await back(p); expect(await step(p)).toBe(prev); await next(p); expect(await step(p)).toBe(cur); };
  let name = 'Зенон';
  expect(await p.locator('#obnm').inputValue()).toBe('Зенон'); // only the first word of the Telegram name
  await look('name');
  await back(p); await expect(p.locator('#sheet [data-a=onbme]')).toBeVisible(); // from the first step — to «З чого почнемо»
  await p.locator('#sheet [data-a=onbme]').tap(); await W(p, 400);
  name = NM[lang]; await p.locator('#obnm').fill(name); await done(p);
  await look('body');
  await next(p); expect(await step(p)).toBe('body'); // nothing is chosen for the person: errors at the fields
  expect(await p.locator('#ob .obf.bad').count()).toBe(3);
  await set(p, 'sex:m');
  await type(p, '#obage', '12'); await type(p, '#obh', '180'); await type(p, '#obw', '82'); await done(p);
  expect(await step(p)).toBe('body'); await expect(p.locator('#ob .obf.bad .err')).toHaveText('16–99');
  await type(p, '#obage', '32');
  // the keyboard does not cover the field
  const fb = await p.locator('#obage').boundingBox(), kb = await p.locator('#mkp').boundingBox(); expect(fb.y + fb.height).toBeLessThan(kb.y);
  await done(p); await look('bmr');
  expect(num(await p.txt('#ob .obbig'))).toContain('1790');
  await back(p); expect(await p.locator('#obw').inputValue()).toBe('82'); await next(p);
  await next(p); await look('act'); await bf('bmr', 'act');
  await next(p); await look('goal'); await expect(p.locator('#ob [data-a=obnext]')).toBeDisabled(); await bf('act', 'goal');
  await set(p, 'goal:loss'); await next(p); await look('pace');
  expect(await p.locator('#ob [role=radio]').count()).toBe(3);
  expect((await p.locator('#ob [role=radio]').allInnerTexts()).map(num).map(x => x.match(/(2100|1980|1870)/)[1])).toEqual(['2100', '1980', '1870']);
  await bf('goal', 'pace');
  await next(p); await look('norm');
  let t = num(await p.locator('#ob .obga').innerText()); expect(t).toContain('1980');
  expect(await target(p)).toEqual({ k: 1980, p: 131, f: 74, c: 198 }); // saved at once
  expect(await p.txt('#ob .obl')).toMatch(/−0[,.]3/);
  await bf('pace', 'norm');
  await next(p); await look('lvl'); await bf('norm', 'lvl');
  await next(p); await look('cnt'); await bf('lvl', 'cnt');
  await next(p); await look('days'); await bf('cnt', 'days');
  const day = { uk: 'П’ятниця, 1 січня', ru: 'Пятница, 1 января', en: 'Friday, 1 January' }[lang];
  await next(p); await look('start'); await bf('days', 'start');
  await expect(p.locator('#ob .obt')).toHaveCount(2); await expect(p.locator('#ob .obt').first()).toContainText(day); await expect(p.locator('#ob .obt').first()).toHaveAttribute('aria-pressed', 'true');
  await p.locator('#ob .obt[data-a=obcm]').tap(); await W(p, 200); expect(await p.txt('#ob .obpb')).not.toMatch(foreign); await back(p); expect(await step(p)).toBe('start'); await expect(p.locator('#ob .obcd')).toHaveCount(0); // «Back» closes the calendar, not the step
  await next(p); await look('place'); await bf('start', 'place'); await expect(p.locator('#ob .obme').last()).toHaveText(day);
  await set(p, 'pl:0'); await next(p); await look('health'); await bf('place', 'health');
  await expect(p.locator('#ob [data-a=obnext]')).toBeDisabled();
  await set(p, 'hl:none'); await next(p); await look('prog'); await bf('health', 'prog');
  expect(await p.txt('#ob .obl')).toMatch(/12 (тренувань|тренировок|workouts).* 7 (кардіо|кардио|cardio)/);
  expect(await own(p)).toEqual([]); // not in the calendar before «Додати в календар»
  await next(p); await look('cal');
  const L = await own(p); expect(L.length).toBe(19); expect(new Set(L.map(x => x.date)).size).toBe(19);
  t = num(await p.txt('#ob .obl')); expect(t).toMatch(/2100/);
  expect(await target(p)).toEqual({ k: 2100, p: 164, f: 74, c: 195 });
  await bf('prog', 'cal'); expect((await own(p)).map(x => x.id)).toEqual(L.map(x => x.id)); // not doubled
  await expect(p.locator('#ob [data-a=obnext]')).toBeDisabled();
  await set(p, 'rm:19:00'); await next(p); await W(p, 600);
  await expect(p.locator('#sheet')).toBeHidden();
  expect(await p.txt('#view h1')).toContain(lang === 'uk' ? 'Андрію' : name);
  expect((await p.store('rem')).t).toBe('19:00');
  expect(await ob(p)).toEqual({ v: 1, dn: 1, at: expect.any(Number) });
  expect(await p.evaluate(() => window.__closed || 0)).toBe(0);
  const r = await recalc(p); expect({ k: r.k, p: r.p, f: r.f, c: r.c }).toEqual({ k: 2100, p: 164, f: 74, c: 195 });
  expect(r.res).toMatch(/≈ 15 %/); expect(r.res).toMatch(/−0[,.]3/); expect(r.res).not.toMatch(/15–20/);
  const g = await p.evaluate(() => JSON.parse(localStorage.getItem('tb_gen')));
  expect([g.goal, g.lvl, g.days, g.home, g.wd]).toEqual(['loss', 0, 3, 0, [0, 2, 4]]);
  // the name stays on the phone
  expect(sent.filter(x => x.includes(NM[lang]))).toEqual([]);
  expect(p.errs).toEqual([]);
});

// another day or a late evening: the program starts later, one more cardio day fits in 4 weeks; the texts say the same as the calendar
for (const [nm, now, first, say] of [
  ['Friday after 21:00', '2027-01-01T21:30:00+02:00', '2027-01-04', 'пн, 4 січ'], ['Sunday after 21:00', '2027-01-03T21:30:00+02:00', '2027-01-04', 'завтра'], ['Saturday', '2027-01-02T12:00:00+02:00', '2027-01-04', 'пн, 4 січ'],
]) test('first day of the program: ' + nm, async ({ phone }) => {
  const p = await start(phone, 'uk', { now });
  await body(p); await toGoal(p); await set(p, 'goal:loss'); await next(p); await next(p); await program(p);
  expect(await step(p)).toBe('prog'); const t = await p.txt('#ob .obl');
  expect(t).toMatch(/12 тренувань і 8 кардіо/); expect(t.toLowerCase()).toContain('перше тренування · ' + say);
  await next(p); expect(await step(p)).toBe('cal');
  const L = (await own(p)).sort((a, b) => (a.date < b.date ? -1 : 1));
  expect([L.length, L.filter(x => /Кардіо/.test(x.name)).length, L[0].date]).toEqual([20, 8, first]);
  expect(L[0].name).not.toMatch(/Кардіо/); expect(await target(p)).toEqual({ k: 2100, p: 164, f: 74, c: 195 });
  await expect(p.locator('#ob .obcal .f')).toHaveText('4');
  expect(p.errs).toEqual([]);
});

test('an early answer changed, closed and continued', async ({ phone }) => {
  test.setTimeout(180000);
  const p = await start(phone);
  await body(p); await toGoal(p, 2); expect((await ob(p)).st).toBe(2);
  await set(p, 'goal:loss'); await next(p); await set(p, 'pace:10'); await next(p);
  const k1 = (await target(p)).k; expect((await food(p)).pace).toBe(10);
  for (let i = 0; i < 5; i++) await back(p); // norm → pace → goal → act → bmr → body
  expect(await step(p)).toBe('body');
  await type(p, '#obw', '95'); await done(p); await next(p); await next(p);
  expect((await ob(p)).goal).toBe('loss'); await next(p); expect((await ob(p)).pace).toBe(10); await next(p);
  const k2 = (await target(p)).k; expect(k2).toBeGreaterThan(k1);
  expect(num(await p.locator('#ob .obga').innerText())).toContain(String(k2));
  expect(await p.txt('#ob .obl')).toContain('95 кг'); expect(await p.txt('#ob .obl')).not.toContain('82 кг');
  await next(p); await set(p, 'lvl:1'); await next(p);
  expect(await p.txt('#ob .obl')).toContain('тричі');
  // closed in the middle: the card «Ваш старт» goes on from the same step
  const go = async () => { await p.open(); await W(p, 1200); await expect(p.locator('#sheet')).toBeHidden(); const b = p.locator('#view .onbl [data-a=onbme]'); await expect(b).toHaveText('Продовжити'); await b.tap(); await W(p, 500); };
  await go(); expect(await step(p)).toBe('cnt');
  await next(p); await set(p, 'wd:5'); await next(p); await next(p); // 4 days → 4 workouts a week
  expect((await ob(p)).wd).toEqual([0, 2, 4, 5]); expect(await p.txt('#ob .obl')).toContain('4 тренування на тиждень');
  await back(p); await back(p); await back(p); await expect(p.locator('#ob [data-x="n:4"]')).toHaveAttribute('aria-pressed', 'true'); await next(p); await next(p); await next(p);
  await set(p, 'pl:1'); await next(p); await set(p, 'hl:knee'); await next(p);
  expect(await step(p)).toBe('prog'); await next(p);
  const L = await own(p), g1 = new Set(L.map(x => x.gen)); expect(g1.size).toBe(1);
  expect(L.filter(x => !/Кардіо/.test(x.name)).length).toBe(16); expect((await food(p)).tr).toBe(4);
  // left before the reminder: the plans are there, the chat still opens at the same step and adds nothing
  await go(); expect(await step(p)).toBe('cal'); expect((await own(p)).length).toBe(L.length);
  // other answers → the program is replaced, not added
  await back(p); await back(p); await set(p, 'hl:none'); await next(p); await next(p);
  const L2 = await own(p); expect(new Set(L2.map(x => x.gen)).size).toBe(1); expect(L2[0].gen).not.toBe(L[0].gen); expect(new Set(L2.map(x => x.date)).size).toBe(L2.length);
  await set(p, 'rm:off'); await next(p); await W(p, 500);
  expect((await p.store('rem')).off).toBe(1);
  await expect(p.locator('#view .onbl [data-a=onbme]')).toHaveCount(0);
  expect(p.errs).toEqual([]);
});

test('no fat loss: BMI below 18.5 and age 17', async ({ phone }) => {
  const p = await start(phone);
  await body(p, { h: '180', w: '59' }); await toGoal(p);
  await expect(p.locator('#ob [data-x="goal:loss"]')).toHaveCount(0);
  expect(await p.txt('#ob .obl')).toMatch(/лікарем[\s\S]*18,5/);
  for (let i = 0; i < 3; i++) await back(p);
  await type(p, '#obage', '17'); await type(p, '#obw', '90'); await done(p); await next(p); await next(p);
  await expect(p.locator('#ob [data-x="goal:loss"]')).toHaveCount(0);
  expect(await p.txt('#ob .obl')).toMatch(/до 18 років/);
  // «loss» picked before, then the age is corrected to 17: the goal is asked again
  for (let i = 0; i < 3; i++) await back(p);
  await type(p, '#obage', '30'); await done(p); await next(p); await next(p); await set(p, 'goal:loss'); await next(p); await next(p); expect(await step(p)).toBe('norm');
  for (let i = 0; i < 5; i++) await back(p);
  await type(p, '#obage', '17'); await done(p); await next(p); await next(p);
  expect(await step(p)).toBe('goal'); await expect(p.locator('#ob [data-a=obnext]')).toBeDisabled();
  await set(p, 'goal:mass'); await next(p); expect(await step(p)).toBe('norm'); expect((await food(p)).pace).toBeUndefined();
  expect(p.errs).toEqual([]);
});

test('20 % below the basal rate is hidden; maintenance; health is required', async ({ phone }) => {
  const p = await start(phone);
  await body(p, { sex: 'f', age: '30', h: '165', w: '60' }); await toGoal(p, 0);
  await set(p, 'goal:loss'); await next(p);
  expect(await p.locator('#ob [role=radio]').count()).toBe(2); await expect(p.locator('#ob [data-x="pace:20"]')).toHaveCount(0);
  await expect(p.locator('#ob [data-x="pace:15"]')).toHaveAttribute('aria-checked', 'true');
  await p.locator('#ob .obph [data-a=obback]').tap(); await W(p, 400); expect(await step(p)).toBe('goal'); // «×» of the sheet
  await set(p, 'goal:keep'); await next(p); expect(await step(p)).toBe('norm');
  await back(p); expect(await step(p)).toBe('goal'); await next(p); // no pace step without fat loss
  await next(p); await next(p); expect(await p.txt('#ob .obl')).toMatch(/2–3 рази на тиждень/); // women: two full-body days and an upper day
  await next(p); await next(p); await next(p); await set(p, 'pl:2'); await next(p);
  const nx = p.locator('#ob [data-a=obnext]');
  await expect(nx).toBeDisabled();
  await set(p, 'hl:back'); await set(p, 'hl:heart'); await expect(nx).toBeEnabled();
  await set(p, 'hl:none'); expect((await ob(p)).hl).toEqual([]); await expect(p.locator('#ob [data-x="hl:back"]')).toHaveAttribute('aria-pressed', 'false');
  await set(p, 'hl:back'); expect((await ob(p)).hl).toEqual(['back']); await expect(p.locator('#ob [data-x="hl:none"]')).toHaveAttribute('aria-pressed', 'false');
  await set(p, 'hl:back'); await expect(nx).toBeDisabled();
  await set(p, 'hl:none'); await next(p); await next(p); expect(await step(p)).toBe('cal');
  const f = await food(p), g = await p.evaluate(() => JSON.parse(localStorage.getItem('tb_gen')));
  expect([f.goal, g.goal, f.tr, f.pace]).toEqual(['keep', 'recomp', 3, undefined]);
  const t = await target(p);
  await p.locator('#obtm').evaluate(e => { e.value = '06:30'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await W(p, 200); expect((await ob(p)).rm).toBe('06:30'); // «Свій час»
  await next(p); await W(p, 400); expect((await p.store('rem')).t).toBe('06:30');
  const r = await recalc(p); expect({ k: r.k, p: r.p, f: r.f, c: r.c }).toEqual(t);
  expect(p.errs).toEqual([]);
});

test('pounds', async ({ phone }) => {
  const p = await start(phone, 'en');
  await body(p, { w: '181', lb: 1 });
  expect(await p.txt('#ob .obl')).toContain('181 lb');
  expect((await p.evaluate(() => JSON.parse(localStorage.getItem('tb_prof')))).w).toBe('82.1');
  await back(p); await set(p, 'u:kg'); expect(await p.locator('#obw').inputValue()).toBe('82.1'); await set(p, 'u:lb'); expect(await p.locator('#obw').inputValue()).toBe('181');
  // the activity slider: arrow keys and dragging
  await next(p); await next(p); const sl = p.locator('#ob .obsl');
  await sl.focus(); await p.keyboard.press('End'); expect((await ob(p)).st).toBe(3); await p.keyboard.press('ArrowLeft'); expect((await ob(p)).st).toBe(2);
  await expect(sl).toHaveAttribute('aria-valuenow', '2'); expect(await p.txt('#ob .obl')).toContain('High activity');
  const b = await p.locator('#ob .obst').boundingBox(); await p.mouse.move(b.x + b.width * 2 / 3, b.y + 12); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2, b.y + 12); await p.mouse.move(b.x + b.width / 3, b.y + 30); await p.mouse.up();
  expect((await ob(p)).st).toBe(1);
  await back(p); await back(p);
  await type(p, '#obw', '40'); await done(p); await expect(p.locator('#ob .obf.bad .err')).toHaveText('67–661 lb');
  await type(p, '#obw', '181'); await done(p); await toGoal(p); await set(p, 'goal:loss'); await next(p); await next(p);
  expect(await p.txt('#ob .obl')).toMatch(/−0\.7 lb/);
  expect((await food(p)).w).toBe('82.1'); // stored in kilograms
  expect(p.errs).toEqual([]);
});

const A0 = { v: 1, nm: 'Тест', sex: 'm', age: '32', h: '180', wt: '82', u: 'kg', st: 1, goal: 'keep', lvl: 0, n0: 3, wd: [0, 2, 4], sd: '2027-01-01', pl: 0, hl: [] };
const at = async (p, o) => { await p.evaluate(v => localStorage.setItem('tb_ob', v), JSON.stringify({ ...A0, ...o })); await p.act('onbme'); await W(p, 450); }; // the chat at a step with these answers
const USED = { tb_onb: JSON.stringify({ at: Date.parse(NOW), fresh: 1, hide: 0, w: 1 }) };

// CI draws with a wider font than Manrope (01.01: «Поддержание» did not fit): wider letters, every step, 360 and 390
for (const lang of ['uk', 'ru', 'en']) test('buttons fit with a wide font ' + lang, async ({ phone }) => {
  const p = await phone({ lang, ls: USED }); await p.open();
  await p.addStyleTag({ content: '.ob, .ob * { letter-spacing: .06em !important; }' });
  for (const width of [360, 390]) {
    await p.setViewportSize({ width, height: 664 });
    for (const s of ['name', 'body', 'bmr', 'act', 'goal', 'pace', 'norm', 'lvl', 'cnt', 'days', 'start', 'cal0', 'place', 'health', 'prog']) {
      if (s === 'cal0') { await at(p, { s: 'start' }); await p.locator('#ob .obt[data-a=obcm]').tap(); await W(p, 200); } else
      await at(p, { s, goal: 'loss', pace: 15 }); if (s !== 'cal0') expect(await step(p)).toBe(s);
      const bad = await p.evaluate(() => {
        const R = e => e.getBoundingClientRect(), L = [...document.querySelectorAll('#ob .obsn span')].map(R);
        return [...document.querySelectorAll('#ob button:not(.obbk), #ob label.obch, #ob .obb, #ob .obme, #ob .obc')].filter(e => e.scrollWidth > e.clientWidth + 1 || R(e).right > innerWidth).map(e => e.textContent)
          .concat(L.some((r, i) => i && r.left < L[i - 1].right + 2) ? ['slider labels'] : []);
      });
      expect(bad, width + ' ' + s).toEqual([]);
    }
  }
  expect(p.errs).toEqual([]);
});

test('an old pull-up bar does not come back; kilograms a week as in «Харчування»', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: { ...USED, tb_gen: JSON.stringify({ goal: 'mass', sex: 'm', lvl: 1, days: 3, wd: [0, 2, 4], home: 2, bar: true, health: [] }) } });
  await p.open();
  await at(p, { s: 'prog', pl: 2, lvl: 1 }); await next(p); expect(await step(p)).toBe('cal');
  expect((await p.evaluate(() => JSON.parse(localStorage.getItem('tb_gen')))).bar).toBe(false);
  const ex = await p.store('ex'), L = await own(p); expect(L.length).toBeGreaterThan(0);
  expect(L.flatMap(x => x.items.map(i => ex[i.x])).filter(x => /підтяг|турник/i.test(x))).toEqual([]);
  // 0.246 kg: one rounding for both screens (was −0,2 in the chat and −0,3 in the calculator)
  const q = await phone({ lang: 'uk', ls: USED }); await q.open();
  await at(q, { s: 'pace', age: '20', h: '165', wt: '55', st: 0, goal: 'loss', pace: 15 }); await next(q); expect(await step(q)).toBe('norm');
  const c = (await q.txt('#ob .obl')).match(/−(\d,\d) кг/)[1], r = await recalc(q);
  expect(r.res).toContain('−' + c + ' кг'); expect(c).toBe('0,3');
  expect([...p.errs, ...q.errs]).toEqual([]);
});

test('days picked by hand are not «suggested»; 7 days', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: USED }); await p.open();
  const last = () => p.locator('#ob .obl .obb').last().innerText();
  await at(p, { s: 'cnt' }); await next(p); expect(await last()).toContain('Пропоную понеділок, середу й п’ятницю');
  for (const d of [0, 2, 4, 1, 3, 6]) await set(p, 'wd:' + d);
  expect(await last()).toContain('Пропоную понеділок'); // the message does not change under the finger
  await next(p); await next(p); expect(await step(p)).toBe('place'); await back(p); await back(p);
  expect(await last()).toMatch(/Ви обрали вівторок, четвер [йі] неділю/); expect(await p.txt('#ob .obl')).not.toContain('Пропоную понеділок');
  await back(p); await next(p); expect(await last()).toContain('Ви обрали вівторок'); // also after «Скільки разів»
  await back(p); await set(p, 'n:4'); await next(p); expect(await last()).toContain('Пропоную понеділок, вівторок, четвер');
  for (const d of [2, 5, 6]) await set(p, 'wd:' + d);
  await next(p); await next(p); await next(p); await next(p); expect(await step(p)).toBe('prog'); await next(p); expect(await step(p)).toBe('cal');
  expect(await p.txt('#ob .obl')).toMatch(/Додав до норми 6 тренувань — більше на тиждень розрахунок не враховує/); expect((await food(p)).tr).toBe(6);
  const t = await target(p); await set(p, 'rm:off'); await next(p); await W(p, 400);
  const r = await recalc(p); expect({ k: r.k, p: r.p, f: r.f, c: r.c }).toEqual(t);
  expect(p.errs).toEqual([]);
});

test('maintenance stays the food goal when the person builds the program again', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: USED }); await p.open();
  await at(p, { s: 'prog' }); await next(p); await set(p, 'rm:off'); await next(p); await W(p, 400);
  expect((await food(p)).goal).toBe('keep');
  const again = async g => { await p.act('genopen'); await W(p, 400); g && await p.act('ggoal', g); await p.act('gshow'); await W(p, 200); await p.act('gmake'); await W(p, 400); await p.act('close'); };
  const goal = async () => { await recalc(p); await p.act('close'); return (await food(p)).goal; };
  await again(); expect(await goal()).toBe('keep');
  await again(); expect(await goal()).toBe('keep'); // and once more
  await again('mass'); expect(await goal()).toBe('mass'); // another goal in the generator → as before
  await again('recomp'); expect(await goal()).toBe('recomp');
  expect(p.errs).toEqual([]);
});

// QA 01.01: an early answer changed after the norm, the app closed before the new norm → «Харчування» never shows the norm of the old answers
const reopen = async p => { await p.open(); await W(p, 300); };
const calc = async p => { const r = await recalc(p); await p.act('close'); return [r.k, r.p, r.f, r.c]; };
const tq = async p => { const t = await target(p); return t ? [t.k, t.p, t.f, t.c] : null; };
for (const [nm, id, v] of [['weight', '#obw', '55'], ['age', '#obage', '17']]) test('fat loss not available any more, closed at once: ' + nm, async ({ phone }) => {
  test.setTimeout(180000);
  const p = await phone({ lang: 'uk', ls: USED }); await p.open();
  for (const typedOnly of [false, true]) {
    await at(p, { s: 'pace', goal: 'loss', pace: 15 }); await next(p); expect(await tq(p)).toEqual([1980, 131, 74, 198]);
    for (let i = 0; i < 5; i++) await back(p);
    await type(p, id, v); typedOnly ? await W(p, 200) : await done(p);
    await reopen(p);
    const f = await food(p); expect([f.goal, f.pace, await tq(p)]).toEqual(['keep', undefined, null]);
    const r = await recalc(p); expect(r.res).not.toMatch(/дефіцит|Безпечний темп/); await p.act('close');
    await p.evaluate(() => localStorage.removeItem('tb_ob'));
  }
  // after the program: its «loss» profile must not bring the goal back
  await at(p, { s: 'prog', goal: 'loss', pace: 15 }); await next(p); expect(await tq(p)).toEqual([2100, 164, 74, 195]);
  await at(p, { ...(await ob(p)), s: 'body' }); await type(p, id, v); await done(p); await reopen(p);
  expect(await tq(p)).toBe(null); const r = await recalc(p); expect((await food(p)).goal).toBe('keep'); expect(r.res).not.toMatch(/дефіцит/);
  expect(p.errs).toEqual([]);
});

test('other early answers changed and closed: the norm follows', async ({ phone }) => {
  test.setTimeout(240000);
  const p = await phone({ lang: 'uk', ls: USED }); await p.open();
  const from = async n => { await p.evaluate(() => localStorage.removeItem('tb_ob')); await at(p, { s: 'pace', goal: 'loss', pace: 15 }); await next(p); for (let i = 0; i < n; i++) await back(p); return tq(p); };
  const C = {
    weight: [5, async () => { await type(p, '#obw', '95'); await done(p); }], height: [5, async () => { await type(p, '#obh', '170'); await done(p); }], age: [5, async () => { await type(p, '#obage', '50'); await done(p); }],
    sex: [5, () => set(p, 'sex:f')], activity: [3, () => slide(p, 3)], goal: [2, () => set(p, 'goal:mass')], pace: [1, () => set(p, 'pace:10')],
  };
  for (const [k, [n, f]] of Object.entries(C)) {
    const a = await from(n); await f(); await reopen(p); const t = await tq(p);
    expect(t, k).not.toEqual(a); expect(await calc(p), k).toEqual(t); // the saved target = a fresh calculation from the saved inputs
  }
  // a target typed by the person and a coach's menu stay
  await from(5); await p.act('tab', 'food'); await p.act('fkbju'); await W(p, 300);
  await p.evaluate(() => { for (const [k, v] of Object.entries({ tk: 2222, tp: 150, tf: 70, tc: 250 })) document.querySelector('#' + k).value = v; });
  await p.act('mptsave'); await W(p, 400); expect(await tq(p)).toEqual([2222, 150, 70, 250]);
  await p.act('onbme'); await W(p, 500); await type(p, '#obw', '55'); await done(p); await reopen(p);
  expect(await tq(p)).toEqual([2222, 150, 70, 250]); expect((await food(p)).goal).toBe('keep');
  const c = await phone({ lang: 'uk', ls: { ...USED, 'cs:mpm_me': JSON.stringify({ id: 'me', name: 'Меню', from: 'Тренер', t: { k: 1900, p: 140, f: 60, c: 190 } }) } }); await c.open();
  await at(c, { s: 'pace', goal: 'loss', pace: 15 }); await next(c); for (let i = 0; i < 5; i++) await back(c); await type(c, '#obw', '55'); await done(c); await reopen(c);
  expect(await tq(c)).toEqual([1900, 140, 60, 190]);
  expect([...p.errs, ...c.errs]).toEqual([]);
});

test('every broken field of the saved chat: it opens and goes on', async ({ phone }) => {
  test.setTimeout(480000);
  const p = await phone({ lang: 'uk', ls: USED }); await p.open();
  const C = [{ s: 'place', n0: 1, wd: [3], p0: 'x' }, { s: 'place', n0: 1, wd: [3], p0: [] }, { s: 'health', n0: 1, wd: [3] }, { s: 'days', n0: 1, wd: [], p0: null }, { s: 'cnt', n0: 9, wd: [], p0: [9] }];
  for (const k of ['nm', 'sex', 'age', 'h', 'wt', 'u', 'st', 'goal', 'pace', 'lvl', 'n0', 'wd', 'p0', 'pl', 'hl', 'gid', 'gsg', 'sk', 'tr', 'sd', 'so', 'rm', 'nt']) for (const v of [null, 'zz', { a: 1 }]) C.push({ s: 'prog', goal: 'loss', pace: 15, [k]: v });
  for (const o of C) {
    await p.evaluate(v => { localStorage.setItem('tb_ob', v); localStorage.removeItem('tb_quar'); }, JSON.stringify({ ...A0, ...o })); await p.open();
    await p.act('onbme'); await W(p, 400); const n = JSON.stringify(o);
    await expect(p.locator('#ob'), n).toHaveCount(1); expect(await p.txt('#ob'), n).not.toMatch(BAD);
    const nx = p.locator('#ob [data-a=obnext]').last(), s = await step(p); if (await nx.isEnabled()) { await next(p); expect((await step(p)) !== s || await p.locator('#ob .bad, #ob .err:not(:empty)').count() > 0, n).toBe(true); }
    expect(p.errs, n).toEqual([]);
  }
});

test('a saved «loss» that is not available is asked again', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: USED }); await p.open();
  await at(p, { s: 'cal', goal: 'loss', pace: 15, wt: '55' }); expect(await step(p)).toBe('goal'); expect((await ob(p)).goal).toBeUndefined();
  await expect(p.locator('#ob [data-a=obnext]')).toBeDisabled(); await expect(p.locator('#ob .obl')).not.toContainText('Жир іде');
  expect(p.errs).toEqual([]);
});

// «Коли почнемо?» (owner 02.01): the nearest training day with its date, or a date from the calendar
const pick = async (p, d) => { await p.locator('#ob .obt[data-a=obcm]').tap(); await W(p, 200); while (!(await p.locator(`#ob .obcd [data-x="sd:${d}"]`).count())) { await p.locator('#ob .obcn[data-x="1"]').tap(); await W(p, 150); } await p.locator(`#ob .obcd [data-x="sd:${d}"]`).tap(); await W(p, 200); };
const near = p => p.locator('#ob .obt').first();
const dates = async p => (await own(p)).map(x => x.date + ' ' + x.name + ' ' + x.items.length).sort();

test('start date: the nearest day, today, tomorrow, another month; the same program as the generator', async ({ phone }) => {
  test.setTimeout(240000);
  const p = await phone({ lang: 'uk', ls: USED, now: '2027-01-02T12:00:00+02:00' }); await p.open(); // Saturday
  for (const [d, say] of [['', 'пн, 4 січ'], ['2027-01-02', 'сьогодні'], ['2027-01-03', 'завтра'], ['2027-02-18', 'чт, 18 лют']]) {
    await p.evaluate(() => localStorage.removeItem('tb_ob')); await at(p, { s: 'start', sd: undefined, goal: 'loss', pace: 15 });
    await expect(near(p)).toContainText('Понеділок, 4 січня'); await expect(near(p)).toContainText('радимо'); await expect(near(p)).toHaveAttribute('aria-pressed', 'true');
    if (d) { await pick(p, d); await expect(near(p)).toHaveAttribute('aria-pressed', 'false'); await expect(p.locator('#ob .obt[data-a=obcm]')).toHaveAttribute('aria-pressed', 'true'); }
    const first = d || '2027-01-04'; expect((await ob(p)).sd).toBe(first);
    await next(p); await next(p); await next(p); expect(await step(p)).toBe('prog');
    expect((await p.txt('#ob .obl')).toLowerCase()).toContain('перше тренування · ' + say);
    await next(p); expect(await step(p)).toBe('cal'); const L = await dates(p); expect(L[0].slice(0, 10)).toBe(first); expect(L.filter(x => !/Кардіо/.test(x)).length).toBe(12);
    const months = [...new Set((await own(p)).map(x => x.date.slice(0, 7)))]; await expect(p.locator('#ob .obc .obcal').last()).toBeVisible();
    const caps = (await p.locator('#ob .obc:has(.obcal) .obcap').allInnerTexts()).join(' ').toLowerCase(); for (const m of months) expect(caps).toContain({ '2027-01': 'січень 2027', '2027-02': 'лютий 2027', '2027-03': 'березень 2027' }[m]);
    await expect(p.locator('#ob .obcal .f')).toHaveText(String(+first.slice(8)));
    await set(p, 'rm:off'); await next(p); await W(p, 300); expect((await food(p)).tr).toBe(3);
    await expect(p.locator('#view .onbnx')).toContainText(d === '2027-01-02' ? 'Сьогодні тренування' : d === '2027-01-03' ? 'нд, 3 січ' : say, { ignoreCase: true });
    // «Million складе» with the same start date
    await p.act('genopen'); await W(p, 400); await p.act('gst', first); await p.act('gshow'); await W(p, 200); await p.act('gmake'); await W(p, 400); await p.act('close');
    expect(await dates(p), d).toEqual(L);
  }
  expect(p.errs).toEqual([]);
});

test('start date: limits of the calendar, after 21:00', async ({ phone }) => {
  const dis = (p, d) => p.locator(`#ob .obcd [data-x="sd:${d}"]`).isDisabled();
  const p = await phone({ lang: 'uk', ls: USED }); await p.open(); // Friday 12:00 = a training day
  await at(p, { s: 'start' }); await expect(near(p)).toContainText('П’ятниця, 1 січня');
  await p.locator('#ob .obt[data-a=obcm]').tap(); await W(p, 200); expect([await dis(p, '2027-01-01'), await dis(p, '2027-01-02')]).toEqual([false, false]); await expect(p.locator('#ob .obcn[data-x="-1"]')).toBeDisabled();
  for (let i = 0; i < 2; i++) { await p.locator('#ob .obcn[data-x="1"]').tap(); await W(p, 150); }
  expect([await dis(p, '2027-03-02'), await dis(p, '2027-03-03')]).toEqual([false, true]); await expect(p.locator('#ob .obcn[data-x="1"]')).toBeDisabled();
  await p.locator('#ob .obpx').tap({ position: { x: 100, y: 40 } }); await W(p, 300); expect(await step(p)).toBe('start'); await expect(p.locator('#ob .obcd')).toHaveCount(0); // a tap outside closes it
  const q = await phone({ lang: 'uk', ls: USED, now: '2027-01-01T21:30:00+02:00' }); await q.open();
  await at(q, { s: 'start', sd: undefined }); await expect(near(q)).toContainText('Понеділок, 4 січня');
  await q.locator('#ob .obt[data-a=obcm]').tap(); await W(q, 200); expect([await dis(q, '2027-01-01'), await dis(q, '2027-01-02')]).toEqual([true, false]);
  expect([...p.errs, ...q.errs]).toEqual([]);
});

test('start date: days changed, restart, a passed date, midnight, a chat saved before the question', async ({ phone }) => {
  test.setTimeout(240000);
  const p = await phone({ lang: 'uk', ls: USED }); await p.open();
  await at(p, { s: 'start' }); await back(p); for (const d of [0, 2, 4, 1]) await set(p, 'wd:' + d); await next(p); // Tuesday only
  await expect(near(p)).toContainText('Вівторок, 5 січня'); expect((await ob(p)).sd).toBe('2027-01-05'); // the proposed date follows the days
  await pick(p, '2027-01-14'); await next(p); await back(p); await back(p); await set(p, 'wd:3'); await next(p);
  expect((await ob(p)).sd).toBe('2027-01-14'); await expect(p.locator('#ob .obt[data-a=obcm]')).toContainText('четвер, 14 січня'); // a date of his own stays
  await next(p); await p.open(); await p.act('onbme'); await W(p, 400); expect(await step(p)).toBe('place'); await expect(p.locator('#ob .obme').last()).toHaveText('Четвер, 14 січня');
  // one day a week has no tile on «Скільки разів»: the coach says what is marked
  await at(p, { s: 'cnt', n0: 1, wd: [2] }); await expect(p.locator('#ob .obnote')).toContainText('1 раз на тиждень (Ср)'); await next(p); expect(await step(p)).toBe('days'); expect((await ob(p)).wd).toEqual([2]);
  // back after a break: the date has passed → asked again; before this question existed → asked, the other answers stay
  for (const [o, txt] of [[{ s: 'health', sd: '2026-12-28', so: 1 }, 1], [{ s: 'prog', sd: '2026-12-31', so: 0 }, 1], [{ s: 'prog', sd: undefined }, 0]]) {
    await p.evaluate(v => localStorage.setItem('tb_ob', v), JSON.stringify({ ...A0, ...o })); await p.open(); await p.act('onbme'); await W(p, 400);
    expect(await step(p)).toBe('start'); expect((await p.txt('#ob .obl')).includes('уже минув')).toBe(!!txt); expect((await ob(p)).sd).toBe('2027-01-01');
    await next(p); await next(p); await next(p); expect(await step(p)).toBe('prog');
  }
  // the program of the previous version is in the calendar: nothing is asked or added again
  await next(p); const L = await own(p), o = await ob(p); delete o.sd; delete o.so; await p.evaluate(v => localStorage.setItem('tb_ob', v), JSON.stringify(o)); await p.open(); await p.act('onbme'); await W(p, 400);
  expect(await step(p)).toBe('cal'); expect((await ob(p)).sd).toBe('2027-01-01'); expect((await own(p)).map(x => x.id)).toEqual(L.map(x => x.id));
  // midnight between «Програма готова» and «Додати в календар»
  const m = await phone({ lang: 'uk', ls: USED, now: '2027-01-01T20:00:00+02:00' }); await m.open(); await at(m, { s: 'prog' }); expect((await m.txt('#ob .obl')).toLowerCase()).toContain('перше тренування · сьогодні');
  await m.evaluate(() => { const D = Date; window.Date = new Proxy(D, { construct: (T, a) => (a.length ? new T(...a) : new T(T.now() + 5 * 36e5)), get: (T, k) => (k === 'now' ? () => T.now() + 5 * 36e5 : T[k]) }); });
  await next(m); expect(await step(m)).toBe('start'); expect(await m.txt('#ob .obl')).toContain('уже минув'); expect(await own(m)).toEqual([]); await expect(near(m)).toContainText('Понеділок, 4 січня');
  for (let i = 0; i < 4; i++) await next(m); expect(await step(m)).toBe('cal'); expect((await dates(m))[0].slice(0, 10)).toBe('2027-01-04');
  expect([...p.errs, ...m.errs]).toEqual([]);
});

test('all days taken off and back; the guide «Почати»; names', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: USED }); await p.open();
  await at(p, { s: 'days' }); for (const d of [0, 2, 4]) await set(p, 'wd:' + d); await expect(p.locator('#ob [data-a=obnext]')).toBeDisabled();
  await back(p); await expect(p.locator('#ob [data-x="n:3"]')).toHaveAttribute('aria-pressed', 'true'); await next(p); expect(await step(p)).toBe('days'); expect((await ob(p)).wd).toEqual([0, 2, 4]);
  // left here, the program is made in the generator → the guide shows «Почати»
  await p.act('close'); await p.act('genopen'); await W(p, 400); await p.act('gshow'); await W(p, 200); await p.act('gmake'); await W(p, 400); await p.act('close');
  await expect(p.locator('#gtip')).toContainText('Натисніть «Почати»', { timeout: 8000 });
  for (const [n, v] of [['Ілля', 'Ілле'], ['Ніколь', 'Ніколь'], ['Мішель', 'Мішель'], ['Адель', 'Адель'], ['Ігор', 'Ігоре'], ['Оля', 'Олю'], ['Андрій', 'Андрію'], ['Марія', 'Маріє']]) {
    await at(p, { s: 'name', nm: n }); await next(p); expect(await p.txt('#ob .obl')).toContain('познайомитися, ' + v + '!');
  }
  expect(p.errs).toEqual([]);
});

// the numbers of the version before 01.01.2027 (37cca4c) for saved inputs without «pace»
for (const [f, e] of require('../data/food-no-pace.json')) test('tb_food without pace: ' + [f.goal, f.sex, f.w, f.tr].join(' '), async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: { tb_food: JSON.stringify(f) } });
  await p.open();
  const r = await recalc(p); expect([r.k, r.p, r.f, r.c]).toEqual(e);
  expect((await food(p)).pace).toBeUndefined();
  expect(p.errs).toEqual([]);
});

test('people who already use Million do not see it; broken saved answers', async ({ phone }) => {
  const a = await phone({ lang: 'uk' }); await a.open(); await W(a, 2500);
  await expect(a.locator('#sheet')).toBeHidden(); await expect(a.locator('#ob')).toHaveCount(0);
  const bad = { v: 1, s: 'health', nm: 'Олена', sex: 'f', age: 30, h: '165', wt: '60', u: 'kg', st: '1', goal: 'keep', pace: 33, lvl: 0, wd: '1,3', sd: '2027-01-04', pl: 9, hl: ['knee', 'zzz'] };
  const b = await phone({ lang: 'uk', ls: { tb_onb: JSON.stringify({ at: Date.parse(NOW), fresh: 1, hide: 0, w: 1 }), tb_ob: JSON.stringify(bad), tb_food: JSON.stringify({ goal: 'loss', pace: '15', age: '30', h: '165', w: '60', sex: 'f', steps: '7500' }), tb_prof: JSON.stringify({ t: 1, nm: { x: 1 } }) } });
  await b.open(); await W(b, 800);
  expect((await food(b)).pace).toBe(15); expect((await b.evaluate(() => JSON.parse(localStorage.getItem('tb_prof')))).nm).toBeUndefined();
  await b.locator('#view .onbl [data-a=onbme]').tap(); await W(b, 500);
  expect(await step(b)).toBe('place'); // the first broken answer after the good ones is asked again
  const q = await b.evaluate(() => JSON.parse(localStorage.getItem('tb_quar')).map(x => x.k + '.' + x.w).sort());
  expect(q).toEqual(['ob.hl', 'ob.pace', 'ob.pl', 'ob.wd', 'prof.nm']);
  const c = await phone({ lang: 'uk', ls: { tb_onb: JSON.stringify({ at: Date.parse(NOW), fresh: 1, hide: 0, w: 1 }), tb_ob: '[1,' } });
  await c.open(); await W(c, 500); await c.locator('#view .onbl [data-a=onbme]').tap(); await W(c, 400); expect(await step(c)).toBe('name');
  expect([...a.errs, ...b.errs, ...c.errs]).toEqual([]);
});
