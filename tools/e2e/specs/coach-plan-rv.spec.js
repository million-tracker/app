// Review 16.12, item 4a (owner «по очереди»): every workout a coach sends has a permanent id and a revision rv (grows on any coach change:
// date, name, sets, comments). The client's app matches its copy only by the coach id (cpid) and applies a coach version only when rv grows
// (stored as crv); an equal rv keeps the client's own edits. A pack without rv (older coach app) uses the old check (rh / ck / co).
// Order kept: deleted (del) → match by id → version → day taken (NW: freed by the same update, CF: the client's own plan).
const fs = require('fs');
const path = require('path');
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const APP = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
// older coach app (before 16.12): its packs carry no rv. OLD_COACH_HTML = a file of an older version (e.g. `git show origin/main:index.html`)
const OLD = process.env.OLD_COACH_HTML ? fs.readFileSync(process.env.OLD_COACH_HTML, 'utf8') : (APP.includes(',Wi=t=>{') ? APP.replace(',Wi=t=>{', ',Wi=t=>Wi0(t),WiN=t=>{') : null);

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const away = p => p.goto('https://million-tracker.github.io/__blank');
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const LAT = { uk: 'Тяга верхнього блока', ru: 'Тяга верхнего блока', en: 'Lat pulldown' };
const CM = { uk: 'Пауза внизу 2 с', ru: 'Пауза внизу 2 с', en: '2 s pause at the bottom' };
const recv = async m => (await m.store('plans')).filter(p => !p.who && (p.wsid || p.sid));
const coachP = async c => (await c.store('plans')).filter(p => p.who === 'Ан').sort((a, b) => a.date < b.date ? -1 : 1);

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}
async function edit(p, id, fn) {
  await p.act('pedit', id); await p.waitForTimeout(600);
  await fn(); await p.act('psave'); await p.waitForTimeout(2200);
}
const move = (p, id, date) => edit(p, id, () => H.setDate(p, date));
const comment = (p, id, txt) => edit(p, id, async () => { const ta = p.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]'); await ta.fill(txt); await ta.dispatchEvent('input'); });
const sets = (p, id, arr) => edit(p, id, () => H.setSets(p, 0, arr));
// coach: Mon / Wed / Fri of next week, one week link
async function setup(phone, lang, coachHtml) {
  const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Ан'), ...(coachHtml ? { html: coachHtml } : {}) });
  await c.open();
  const m = await phone({ first: 'Ан', un: 'an_s', lang });
  await m.open();
  await access(c, m, 'Ан');
  const k = 7 - (new Date(day(0) + 'T12:00:00Z').getUTCDay() + 6) % 7, D = [k, k + 2, k + 4, k + 1, k + 3, k + 5].map(day);
  for (const [i, n] of ['A', 'B', 'C'].entries()) await H.makePlan(c, { name: 'Full ' + n, who: 'Ан', date: D[i], ex: [{ n: LAT[lang], s: [[40, 10], [40, 10]] }] });
  await c.act('clplans', 'Ан'); await c.waitForTimeout(500);
  for (const w of await c.acts('#sheetBody [data-a=clwk2]')) {
    if (!(await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('clwk2', w.x); await c.waitForTimeout(300); }
    if ((await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('wksend', w.x); await c.waitForTimeout(2500); }
    await c.act('clplans', 'Ан'); await c.waitForTimeout(300);
  }
  await c.act('close');
  await relaunch(m);
  expect((await recv(m)).map(p => p.date).sort(), 'week received').toEqual(D.slice(0, 3));
  return { c, m, D, MON: D[0], WED: D[1], FRI: D[2], TUE: D[3], THU: D[4], SAT: D[5] };
}
const byName = async m => Object.fromEntries((await recv(m)).map(p => [p.name, p.date]));

for (const lang of ['uk', 'ru', 'en']) {
  test(`coach revision rv: moves, comments, sets, client edits, own plan, delete (${lang})`, async ({ phone, api }) => {
    test.setTimeout(420000);
    // the old path (rv / crv, a coach version replaces the whole copy): with the journal on (20.12, part 3) the server keeps per field the later change — a coach comment after
    // the client's move keeps her date (coach-pg-client.spec.js)
    api.pgOff = true;
    const { c, m, MON, WED, FRI, TUE, THU, SAT } = await setup(phone, lang);
    let cp = await coachP(c);
    expect(cp.every(p => p.id && p.rv > 0), 'every sent workout has an id and rv').toBe(true);
    let got = await recv(m);
    expect(got.every(p => p.cpid && p.crv > 0), 'the client keeps the coach id and rv').toBe(true);
    for (const p of got) expect(p.crv).toBe(cp.find(q => q.id === p.cpid).rv);
    const [A, B, C] = cp;
    await away(m);

    // 1. a move: Fri → Sat (rv grows, the client takes it)
    await move(c, C.id, SAT);
    const rvC = (await coachP(c)).find(p => p.id === C.id).rv;
    expect(rvC, 'a move raises rv').toBeGreaterThan(C.rv);
    expect((await coachP(c)).find(p => p.id === A.id).rv, 'others keep rv').toBe(A.rv);
    await relaunch(m);
    expect(await byName(m)).toEqual({ 'Full A': MON, 'Full B': WED, 'Full C': SAT });
    expect((await recv(m)).find(p => p.cpid === C.id).crv).toBe(rvC);
    await away(m);

    // 2. a comment only (date and sets the same)
    await comment(c, A.id, CM[lang]);
    await relaunch(m);
    got = await recv(m);
    expect(got.find(p => p.cpid === A.id).items[0].c, 'comment-only change arrives').toBe(CM[lang]);
    expect(await byName(m)).toEqual({ 'Full A': MON, 'Full B': WED, 'Full C': SAT });

    // 3. the client moves Mon → Tue herself, the coach changes nothing: it stays at the client (two starts)
    const mA = got.find(p => p.cpid === A.id);
    await m.act('tab', 'train'); await move(m, mA.id, TUE);
    expect((await recv(m)).find(p => p.cpid === A.id).date).toBe(TUE);
    await relaunch(m); await relaunch(m);
    expect((await recv(m)).find(p => p.cpid === A.id).date, 'client edit kept while the coach version is the same').toBe(TUE);
    await away(m);

    // 4. a sets change on Wed arrives; Tue (client's move of Mon) is still kept
    await sets(c, B.id, [[50, 8], [50, 8]]);
    await relaunch(m);
    got = await recv(m);
    expect(got.find(p => p.cpid === B.id).items[0].s.map(s => [s[0], s[1]])).toEqual([[50, 8], [50, 8]]);
    expect(got.find(p => p.cpid === A.id).date, 'another workout\'s update does not undo the client\'s move').toBe(TUE);
    await away(m);

    // 5. the coach then edits the workout the client moved: the coach version wins (back to Mon, new comment)
    await comment(c, A.id, CM[lang] + ' !');
    await relaunch(m);
    const a5 = (await recv(m)).find(p => p.cpid === A.id);
    expect([a5.date, a5.items[0].c], 'newer coach version replaces the client copy').toEqual([MON, CM[lang] + ' !']);

    // 6. her own plan on Thu, the coach moves Wed → Thu: stays on Wed (CF), own plan untouched
    await m.act('tab', 'train'); await H.makePlan(m, { name: 'Мій план', date: THU, ex: [{ n: LAT[lang], s: [[30, 10]] }] });
    await away(m);
    await move(c, B.id, THU);
    await relaunch(m);
    got = await recv(m);
    expect(got.find(p => p.cpid === B.id).date, 'day taken by her own plan').toBe(WED);
    expect(got.find(p => p.cpid === B.id).cfd).toBe(THU);
    expect((await m.store('plans')).find(p => p.name === 'Мій план').date).toBe(THU);
    await away(m);

    // 7. the coach deletes Sat: gone at the client
    await c.act('pedit', C.id); await c.waitForTimeout(500); await c.act('pdel'); await c.act('pdel'); await c.waitForTimeout(2200);
    await relaunch(m);
    expect((await recv(m)).some(p => p.cpid === C.id), 'deleted by the coach').toBe(false);
    expect(Object.keys(await byName(m)).sort()).toEqual(['Full A', 'Full B']);
    await m.screenshot({ path: `/tmp/rv/client-${lang}.png` });
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}

test('coach revision rv: two moves at once (Wed → Thu, Mon → Wed)', async ({ phone }) => {
  test.setTimeout(240000);
  const { c, m, MON, WED, FRI, THU } = await setup(phone, 'uk');
  const [A, B] = await coachP(c);
  await away(m);
  await move(c, B.id, THU); await move(c, A.id, WED);
  await relaunch(m);
  expect(await byName(m)).toEqual({ 'Full A': WED, 'Full B': THU, 'Full C': FRI });
  expect((await recv(m)).some(p => p.cfd)).toBe(false);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

test('coach revision rv: an old client plan without cpid binds once by the single link, then only by id', async ({ phone, api }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, lang: 'uk', ls: clients('Ан') });
  await c.open();
  const m = await phone({ first: 'Ан', un: 'an_s', lang: 'uk' });
  await m.open();
  await access(c, m, 'Ан');
  await H.makePlan(c, { who: 'Ан', name: 'Один', date: day(3), ex: [{ n: LAT.uk, s: [[40, 10]] }] });
  const P = (await coachP(c))[0];
  await c.act('psend', P.id); await c.waitForTimeout(1500); await c.act('close');
  await relaunch(m);
  let mp = (await recv(m)).find(p => p.name === 'Один');
  expect(mp && mp.sid && mp.cpid).toBe(P.id);
  // as saved by a version before 12.12: no cpid, rh, crv
  await away(m);
  await m.evaluate(() => ['cs:plans', 'tb_bk_plans', 'tb_plans'].forEach(k => { let L; try { L = JSON.parse(localStorage.getItem(k)); } catch { return; } if (!Array.isArray(L)) return; L.forEach(p => { if (p.name === 'Один' && !p.who) { delete p.cpid; delete p.rh; delete p.crv; delete p.ck; } }); localStorage.setItem(k, JSON.stringify(L)); }));
  await m.evaluate(() => localStorage.removeItem('tb_bk_pt'));
  await sets(c, P.id, [[45, 8]]);
  api.slow = { '/api/mplan/many': 6000 };
  await relaunch(m);
  expect((await recv(m)).find(p => p.name === 'Один').cpid, 'loaded as an old plan').toBeFalsy();
  api.slow = null; await m.waitForTimeout(9000);
  mp = (await recv(m)).find(p => p.name === 'Один');
  expect(mp.items[0].s.map(s => [s[0], s[1]])).toEqual([[45, 8]]);
  expect(mp.cpid, 'bound to the coach id').toBe(P.id);
  expect(mp.crv).toBe((await coachP(c))[0].rv);
  // after binding: her own move stays while the coach version is the same
  await m.act('tab', 'train'); await move(m, mp.id, day(4));
  await relaunch(m);
  expect((await recv(m)).find(p => p.name === 'Один').date).toBe(day(4));
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

test('coach revision rv: an older coach app (no rv) keeps the old check', async ({ phone }) => {
  test.skip(!OLD, 'no older coach app');
  test.setTimeout(300000);
  const { c, m, MON, WED, FRI, TUE, SAT } = await setup(phone, 'uk', OLD);
  const [A, , C] = await coachP(c);
  expect(A.rv, 'older coach app has no rv').toBeFalsy();
  let got = await recv(m);
  expect(got.every(p => p.cpid && !p.crv && p.rh)).toBe(true);
  // her own move stays (same rh)
  await m.act('tab', 'train'); await move(m, got.find(p => p.cpid === A.id).id, TUE);
  await relaunch(m);
  expect((await recv(m)).find(p => p.cpid === A.id).date).toBe(TUE);
  await away(m);
  // coach changes: a comment and a move still arrive
  await comment(c, A.id, CM.uk); await move(c, C.id, SAT);
  await relaunch(m);
  got = await recv(m);
  expect(got.find(p => p.cpid === A.id).items[0].c).toBe(CM.uk);
  expect(await byName(m)).toEqual({ 'Full A': MON, 'Full B': WED, 'Full C': SAT });
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

// QA 20.12 (app #353): with the journal on, nc and JKsy start together on a cold start (and on a return after 10+ min); nc used to put the coach's
// date first (the old path: a new coach version), JKsy put hers back a moment later — the date jumped and two «Тренер переніс…» toasts showed.
// nc now waits for the journal's answer before it touches a linked copy.
test('journal on: her move stays on a cold start after a coach comment, the date does not jump, no toast', async ({ phone, api }) => {
  test.setTimeout(300000);
  const { c, m, TUE } = await setup(phone, 'uk');
  await expect.poll(async () => (await recv(m)).every(p => p.pgk && p.pgk.s === 1 && p.pgk.dv != null), { timeout: 20000 }).toBe(true);
  const [A] = await coachP(c);
  await m.act('tab', 'train'); await move(m, (await recv(m)).find(p => p.cpid === A.id).id, TUE);
  await m.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect.poll(async () => { const p = (await recv(m)).find(p => p.cpid === A.id); return p.pgk.d; }, { timeout: 15000 }).toBe(TUE);
  await away(m);
  await comment(c, A.id, CM.uk);
  api.slow = { '/api/pg/list': 1500 };
  await m.goto('https://million-tracker.github.io/app/');
  const dates = new Set(); let toast = '';
  for (let i = 0; i < 30; i++) {
    await m.waitForTimeout(300);
    const p = (await recv(m)).find(p => p.cpid === A.id); p && dates.add(p.date);
    toast += ((await m.txt('body')).match(/Тренер переніс[^.]{0,40}/g) || []).join('|');
  }
  api.slow = null;
  const p = (await recv(m)).find(p => p.cpid === A.id);
  expect([p.date, p.items[0].c], 'the coach comment arrives, her date stays').toEqual([TUE, CM.uk]);
  expect([...dates], 'the date never jumps').toEqual([TUE]);
  expect(toast, 'no «coach moved» toast').toBe('');
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});
