// Rebuild step 3, part 4 (20.12, api docs/sync-design.md): the COACH reads the journal of his programs (/api/pg/list → get since).
// Checks: a client move held only by the journal (no pm: a copy without sid / wsid) reaches the coach's calendar like a snapshot move
// (cmf «Клієнт переніс з …», toast «{c} переніс тренування»), the coach sends no edit back; done → ✓ (st "done"); hide → nothing changes (as a client delete today);
// the snapshot pm and the journal both carry a move → one move, the date does not jump back to the older pm date (also on a cold start);
// journal off (503) → the move comes through pm as before. No page errors.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const sync = p => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const snapIn = async (c, who) => { await c.act('clhist', who); await c.waitForTimeout(1500); await c.act('close'); }; // «Історія клієнта» reads the client's snapshot again
const SHOTS = process.env.SHOTS || '';
const MON = (() => { const d = new Date(H.today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d.toISOString().slice(0, 10); })();
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const TOAST = { uk: 'Максим переніс тренування', ru: 'Максим перенёс тренировку', en: 'Максим moved a workout' };

async function access(c, m, name) {
  await c.act('clcardh', name); await c.act('shask', name); await c.waitForTimeout(800);
  await m.open(await c.lastLink()); await m.act('shon'); await m.waitForTimeout(1500);
  await c.open(await m.lastLink()); await c.act('shsave'); await c.waitForTimeout(1200);
  await c.act('close');
}
async function program(c, who, weeks) {
  await c.act('clcardh', who); await c.act('clgen', who); await c.waitForTimeout(600);
  await c.act('gsex', 'm'); await c.act('glvl', '0'); await c.act('ggoal', 'mass'); await c.act('gweeks', String(weeks));
  await c.act('gst', MON); await c.act('gshow'); await c.waitForTimeout(500);
  await c.act('gmake', 'send');
  await expect.poll(() => c.txt('#sheetBody'), { timeout: 30000 }).toMatch(/Програма готова|Программа готова|Program ready/);
  await c.act('close');
}
const coachPl = async (c, id) => (await plans(c)).find(p => p.id === id);
const freeDay = (P, from) => { for (let i = 0; i < 21; i++) { const d = addDays(from, i); if (!P.some(p => p.date === d)) return d; } return null; };
// a client action written to the server directly (the client's phone of part 3 does the same through /api/pg/edit)
const kMove = (api, g, w, d) => { const r = g.w.get(w); const f = (r.kdn || 0) > r.v ? r.kd : r.d; r.kd = d; r.kdn = api.pgEv(g, w, 'k', 'mv', { d, f }); };
const coachEdits = (api, c, n0) => api.pgLog.slice(n0).filter(x => x.uid === c.uid && x.p === '/api/pg/edit');

for (const lang of ['uk', 'ru', 'en']) {
  test(`coach sees the journal: client move, done, hide; pm + journal = one move (${lang})`, async ({ phone, api }) => {
    test.setTimeout(300000);
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Максим') });
    await c.open();
    const m = await phone({ first: 'Максим', un: 'max_pc', lang });
    await m.open();
    await access(c, m, 'Максим');
    await program(c, 'Максим', 1);
    await expect.poll(() => api.pg.size).toBe(1);
    const pid = [...api.pg.keys()][0], g = api.pg.get(pid);
    const CP = (await plans(c)).filter(p => p.who === 'Максим').sort((a, b) => a.date < b.date ? -1 : 1);
    expect(CP.length).toBeGreaterThan(2);
    await relaunch(m); // the client claims the program (part 3)
    await expect.poll(() => api.pgLog.some(x => x.uid === m.uid && x.p === '/api/pg/claim'), { timeout: 20000 }).toBe(true);
    expect(g.client).toBe(m.uid);

    // 1. a move only the journal holds (no snapshot pm: as for a copy without sid / wsid, added by the journal): the coach's calendar takes it
    const w1 = CP[1].id, d0 = CP[1].date;
    const d1 = freeDay(CP, addDays(MON, 1));
    kMove(api, g, w1, d1);
    const n1 = api.pgLog.length;
    await sync(c);
    await expect.poll(async () => { const p = await coachPl(c, w1); return [p.date, p.cmf]; }, { timeout: 15000 }).toEqual([d1, d0]);
    await expect.poll(() => c.txt('body')).toContain(TOAST[lang]);
    const gets = api.pgLog.slice(n1).filter(x => x.uid === c.uid && x.p === '/api/pg/get');
    expect(gets.length).toBe(1);
    expect(gets[0].body.since, 'the first get of the session: the whole journal').toBeUndefined();
    await c.waitForTimeout(2500);
    expect(coachEdits(api, c, n1).length, 'the coach sends nothing back').toBe(0);
    expect(g.w.get(w1).d, 'the coach layer stays').toBe(d0);
    // the client card shows the move («Клієнт переніс з …») — screenshot
    await c.act('clcardh', 'Максим'); await c.waitForTimeout(800);
    if (SHOTS && lang === 'uk') await c.screenshot({ path: SHOTS + '/1-trener-kartka-klienta-uk.png' });
    await c.act('clplans', 'Максим'); await c.waitForTimeout(800);
    if (SHOTS && lang === 'uk') await c.screenshot({ path: SHOTS + '/2-trener-klient-perenis-z-zhurnalu-uk.png' });
    await c.act('close');

    // 2. a second sync asks get since n and changes nothing
    const n2 = api.pgLog.length, gn = g.n;
    await sync(c); await c.waitForTimeout(2500);
    const g2 = api.pgLog.slice(n2).filter(x => x.uid === c.uid && x.p === '/api/pg/get');
    expect(g2.length, 'list shows nothing new: no get').toBe(0);
    expect(gn).toBe(g.n);

    // 3. done (the client finished the first workout) → ✓ on the coach's plan; hide (the client deleted the last one) → nothing changes
    const w0 = CP[0].id, wl = CP[CP.length - 1].id;
    { const r = g.w.get(w0); r.dn = 'hDONE01'; r.dnn = api.pgEv(g, w0, 'k', 'done', { r: 'hDONE01', d: r.d }); }
    { const r = g.w.get(wl); r.kx = 1; r.kxn = api.pgEv(g, wl, 'k', 'hide', {}); }
    await sync(c);
    await expect.poll(async () => (await coachPl(c, w0)).st, { timeout: 15000 }).toBe('done');
    const pl = await coachPl(c, wl);
    expect([pl.date, pl.st || null, !!pl.cmf]).toEqual([CP[CP.length - 1].date, null, false]);
    if (SHOTS && lang === 'uk') { await c.act('clplans', 'Максим'); await c.waitForTimeout(800); await c.screenshot({ path: SHOTS + '/3-trener-vykonano-z-zhurnalu-uk.png' }); await c.act('close'); }

    // 4. the client moves the workout again in her app → mv AND the snapshot pm; then a second move only in the journal (her other phone):
    //    the coach takes the journal's date, a later read of the snapshot with the older pm date does not move it back
    await sync(m);
    await expect.poll(async () => { const p = (await plans(m)).find(p => !p.who && p.cpid === w1); return p && p.date; }, { timeout: 15000 }).toBe(d1);
    const K = (await plans(m)).filter(p => !p.who && p.pgk && p.pgk.i === pid);
    const kc = K.find(p => p.cpid === w1);
    const d2 = freeDay([...K, ...CP], addDays(d1, 1));
    await m.act('pedit', kc.id); await H.setDate(m, d2); await m.act('psave'); await m.waitForTimeout(600);
    await sync(m);
    await expect.poll(() => g.w.get(w1).kd, { timeout: 15000 }).toBe(d2);
    await expect.poll(() => { const s = [...api.kv.values()].find(v => v && v.uid === m.uid && v.snap); return !!(s && (s.snap.pm || []).some(x => x[2] === d2)); }, { timeout: 15000 }).toBe(true);
    const d3 = freeDay([...K, ...CP, { date: d2 }], addDays(d2, 1));
    kMove(api, g, w1, d3);
    const n4 = api.pgLog.length;
    // cold start of the coach: the snapshot (start +2.5 s, pm = d2) and the journal (start +3 s, d3) — the calendar goes straight to d3, never shows d2
    await c.goto('https://million-tracker.github.io/app/');
    const seen = new Set();
    for (let i = 0; i < 16; i++) { await c.waitForTimeout(500); const p = await coachPl(c, w1); p && seen.add(p.date); }
    expect((await coachPl(c, w1)).date).toBe(d3);
    expect([...seen].includes(d2), 'no jump through the older pm date').toBe(false);
    await snapIn(c, 'Максим'); await c.waitForTimeout(800);
    expect((await coachPl(c, w1)).date, 'pm (older) does not move it back').toBe(d3);
    await relaunch(c);
    expect((await coachPl(c, w1)).date, 'after a restart too').toBe(d3);
    expect(coachEdits(api, c, n4).length, 'no edit back from the coach').toBe(0);
    // isolation: the coach's own plans and the other fields are untouched; the coach phone never holds a client link
    expect((await plans(c)).some(p => p.pgk)).toBe(false);
    expect((await plans(c)).filter(p => !p.who && p.cmf).length, 'own plans untouched').toBe(0);
    expect(await c.txt('body')).not.toMatch(BAD);
    expect(await c.txt('body')).not.toMatch(/stale|busy|journal|журнал/i);
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}

test('journal off (503): the client move reaches the coach through the snapshot pm as before', async ({ phone, api }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, lang: 'uk', ls: clients('Максим') });
  await c.open();
  const m = await phone({ first: 'Максим', un: 'max_pf', lang: 'uk' });
  await m.open();
  await access(c, m, 'Максим');
  await program(c, 'Максим', 1);
  await expect.poll(() => api.pg.size).toBe(1);
  const CP = (await plans(c)).filter(p => p.who === 'Максим').sort((a, b) => a.date < b.date ? -1 : 1);
  api.pgOff = true;
  await relaunch(m); await relaunch(c);
  const K = (await plans(m)).filter(p => !p.who && p.wsid === CP[0].wsid);
  expect(K.length).toBe(CP.length);
  const kc = K.find(p => p.cpid === CP[1].id), d = freeDay([...K, ...CP], addDays(kc.date, 1));
  await m.act('pedit', kc.id); await H.setDate(m, d); await m.act('psave'); await m.waitForTimeout(600);
  await expect.poll(() => { const s = [...api.kv.values()].find(v => v && v.uid === m.uid && v.snap); return !!(s && (s.snap.pm || []).some(x => x[2] === d)); }, { timeout: 15000 }).toBe(true);
  await snapIn(c, 'Максим');
  await expect.poll(async () => { const p = await coachPl(c, CP[1].id); return [p.date, p.cmf]; }, { timeout: 10000 }).toEqual([d, CP[1].date]);
  await expect.poll(() => c.txt('body')).toContain(TOAST.uk);
  const n = api.log.filter(x => x.uid === c.uid && x.p.startsWith('/api/pg/') && x.st === 503).length;
  expect(n, 'the journal is asked at most once per session').toBeLessThanOrEqual(1);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
});

// bug 22.12 (owner: the client moved the whole week by a day, the coach's calendar kept the old dates): the coach had changed the comments after her move and before he got it.
// The server keeps her date (only the sets are his later change), but the coach's phone took the edit time as «his date is newer» and hid the move for good.
// Then he puts one workout back on the date he sent first: the server took it as «same», she kept hers; now it reaches her.
for (const lang of ['uk', 'ru', 'en']) {
  test(`the coach edits comments of workouts the client has just moved: her dates still reach him; his move back reaches her (${lang})`, async ({ phone, api }) => {
    test.setTimeout(240000);
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Максим') });
    await c.open();
    const m = await phone({ first: 'Максим', un: 'max_ed', lang });
    await m.open();
    await access(c, m, 'Максим');
    await program(c, 'Максим', 1);
    await expect.poll(() => api.pg.size).toBe(1);
    const g = [...api.pg.values()][0];
    const CP = (await plans(c)).filter(p => p.who === 'Максим').sort((a, b) => a.date < b.date ? -1 : 1);
    await relaunch(m);
    await expect.poll(async () => (await plans(m)).filter(p => p.pgk && p.pgk.dv != null).length, { timeout: 20000 }).toBe(CP.length);
    const own = async id => (await plans(m)).find(p => !p.who && p.cpid === id);

    // she moves every workout by a day (from the last one, so the days are free)
    for (const p of [...CP].reverse()) {
      const k = await own(p.id);
      await m.act('pedit', k.id); await H.setDate(m, addDays(p.date, 1)); await m.act('psave'); await m.waitForTimeout(500);
    }
    await sync(m);
    await expect.poll(() => CP.map(p => g.w.get(p.id).kd), { timeout: 15000 }).toEqual(CP.map(p => addDays(p.date, 1)));

    // before his app has read the journal the coach writes a comment into each of them
    await c.waitForTimeout(1200);
    for (const p of CP) {
      await c.act('pedit', p.id); await c.waitForTimeout(400);
      const ta = c.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]');
      await ta.fill('Slow ' + p.id); await ta.dispatchEvent('input');
      await c.act('psave'); await c.waitForTimeout(700);
    }
    await expect.poll(() => CP.every(p => g.w.get(p.id).b.includes('Slow ' + p.id)), { timeout: 15000 }).toBe(true);
    await sync(c);
    await expect.poll(async () => { const P = await plans(c); return CP.map(p => { const x = P.find(y => y.id === p.id); return [x.date, x.cmf]; }); }, { timeout: 15000 })
      .toEqual(CP.map(p => [addDays(p.date, 1), p.date]));
    await expect.poll(async () => { await sync(m); await m.waitForTimeout(700); const P = await plans(m); return CP.map(p => { const x = P.find(y => !y.who && y.cpid === p.id); return [x.date, x.items[0].c]; }); }, { timeout: 20000 })
      .toEqual(CP.map(p => [addDays(p.date, 1), 'Slow ' + p.id]));
    if (SHOTS && lang === 'uk') { await c.act('clcardh', 'Максим'); await c.waitForTimeout(900); await c.screenshot({ path: SHOTS + '/1-trener-perenosy-uk.png' }); await c.act('close'); }

    // the coach puts the first one back
    const p0 = CP[0];
    await c.act('pedit', p0.id); await H.setDate(c, p0.date); await c.act('psave');
    await expect.poll(async () => { await sync(m); await m.waitForTimeout(700); return (await own(p0.id)).date; }, { timeout: 20000 }).toBe(p0.date);
    await sync(c); await c.waitForTimeout(2500);
    expect((await coachPl(c, p0.id)).date, 'stays where he put it').toBe(p0.date);
    expect((await own(p0.id)).items[0].c).toBe('Slow ' + p0.id);
    await relaunch(c);
    expect((await plans(c)).filter(p => p.who === 'Максим').map(p => p.date).sort()).toEqual(CP.map((p, i) => i ? addDays(p.date, 1) : p.date).sort());
    const n = api.pgLog.length; await sync(c); await c.waitForTimeout(2500);
    expect(coachEdits(api, c, n).length, 'no repeated edits').toBe(0);
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}

/* 22.12, QA of the same bug: every way the dates of the two sides could part */
async function pair(phone, api, un) {
  const c = await phone({ first: 'Андрій', coach: true, lang: 'uk', ls: clients('Максим') });
  await c.open();
  const m = await phone({ first: 'Максим', un, lang: 'uk' });
  await m.open();
  await access(c, m, 'Максим');
  await program(c, 'Максим', 1);
  await expect.poll(() => api.pg.size).toBe(1);
  const g = [...api.pg.values()][0];
  const CP = (await plans(c)).filter(p => p.who === 'Максим').sort((a, b) => a.date < b.date ? -1 : 1);
  await relaunch(m);
  await expect.poll(async () => (await plans(m)).filter(p => p.pgk && p.pgk.dv != null).length, { timeout: 20000 }).toBe(CP.length);
  const { id: w, date: d0 } = CP[CP.length - 1];
  const own = async (id = w) => (await plans(m)).find(p => !p.who && p.cpid === id);
  const mmove = async (d, id = w) => {
    await m.act('pedit', (await own(id)).id); await H.setDate(m, d); await m.act('psave'); await m.waitForTimeout(500); await sync(m);
    await expect.poll(() => g.w.get(id).kd, { timeout: 15000 }).toBe(d);
  };
  const cmove = async d => { await c.act('pedit', w); await H.setDate(c, d); await c.act('psave'); await c.waitForTimeout(700); };
  const comment = async t => {
    await c.act('pedit', w); await c.waitForTimeout(400);
    const ta = c.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]');
    await ta.fill(t); await ta.dispatchEvent('input'); await c.act('psave'); await c.waitForTimeout(700);
  };
  // both phones see the date, also after the coach's restart, and nobody sends anything more
  const both = async (d, t) => {
    const see = async () => { await sync(c); await sync(m); await c.waitForTimeout(900); return [(await coachPl(c, w)).date, (await own()).date]; };
    await expect.poll(see, { timeout: 30000, message: t }).toEqual([d, d]);
    await relaunch(c);
    expect(await see(), t + ', after a restart').toEqual([d, d]);
    const n = api.pgLog.length; await sync(c); await sync(m); await c.waitForTimeout(2500);
    expect(api.pgLog.slice(n).filter(x => x.p === '/api/pg/edit').length, 'no repeated edits').toBe(0);
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  };
  return { c, m, g, CP, w, d0, d1: addDays(d0, 1), d2: addDays(d0, 2), own, mmove, cmove, comment, both };
}

// every key that holds the plans; bare = as the version before 22.12 wrote it (no pg.d)
const older = (c, bare) => c.evaluate(bare => { const S = {}; for (const k of ['cs:plans', 'tb_bk_plans', 'tb_plans']) { const v = localStorage.getItem(k); try { S[k] = JSON.stringify(JSON.parse(v).map(p => (bare && p.pg && delete p.pg.d, p))); } catch { S[k] = v; } } return S; }, !!bare);
const putOlder = (c, S) => c.evaluate(S => { for (const k in S) S[k] == null ? localStorage.removeItem(k) : localStorage.setItem(k, S[k]); localStorage.removeItem('tb_bk_pt'); }, S);

test('the coach\'s phone sent her moves back and then opened an older copy of the plans: her dates return by themselves', async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, g, CP, w, d1, mmove, both } = await pair(phone, api, 'max_old');
  const old = await older(c, true);
  for (const p of [...CP].reverse()) await mmove(addDays(p.date, 1), p.id);
  for (const p of CP) { const r = g.w.get(p.id), d = r.kd; r.d = d; r.cdn = r.v = api.pgEv(g, p.id, 'c', 'set', { d, f: d }); }
  await putOlder(c, old);
  expect((await coachPl(c, w)).date, 'the older copy is in place').toBe(CP[CP.length - 1].date);
  await relaunch(c);
  await expect.poll(async () => { const P = await plans(c); return CP.map(p => P.find(y => y.id === p.id).date); }, { timeout: 15000 }).toEqual(CP.map(p => addDays(p.date, 1)));
  expect(CP[CP.length - 1].id).toBe(w);
  await both(d1, 'her date');
});

test('her move came through the snapshot, the coach puts the date back at once: it stays and reaches her', async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, m, d0, d1, mmove, cmove, both } = await pair(phone, api, 'max_pm');
  await sync(c); await c.waitForTimeout(1500);
  await mmove(d1);
  await expect.poll(() => [...api.kv.values()].some(v => v && v.uid === m.uid && v.snap && (v.snap.pm || []).some(x => x[2] === d1)), { timeout: 15000 }).toBe(true);
  await snapIn(c, 'Максим');
  await cmove(d0);
  await both(d0, 'the coach\'s date');
});

test('the coach puts the date back without the server and restarts: it reaches her later, with his comment', async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, d0, d1, own, mmove, cmove, comment, both } = await pair(phone, api, 'max_off');
  await mmove(d1); await relaunch(c);
  api.pgBusy = true; await cmove(d0); await comment('Slow back'); await relaunch(c); api.pgBusy = false;
  await relaunch(c);
  await both(d0, 'the coach\'s date');
  expect((await own()).items[0].c).toBe('Slow back');
});

test('she moves again while the coach has not seen it: his later date wins, his comment alone does not cancel her move', async ({ phone, api }) => {
  test.setTimeout(300000);
  const { c, d0, d1, d2, own, mmove, cmove, comment, both } = await pair(phone, api, 'max_two');
  await mmove(d1); await relaunch(c);
  await mmove(d2); await comment('Slow two');
  await both(d2, 'her second move');
  expect((await own()).items[0].c).toBe('Slow two');
  await mmove(d1); await c.waitForTimeout(1200);
  api.pgBusy = true; await cmove(d0); await relaunch(c); api.pgBusy = false; await relaunch(c);
  await both(d0, 'the coach\'s later date');
});

// a comment written in the older copy goes up before the journal is read: the date of the server still comes back (QA 22.12)
test('an older copy of the plans and a comment without the server: her date returns', async ({ phone, api }) => {
  test.setTimeout(240000);
  const { c, m, g, w, d0, d1, own, mmove, comment, both } = await pair(phone, api, 'max_cmt');
  const old = await older(c);
  await mmove(d1); await relaunch(c);
  const r = g.w.get(w); r.d = d1; r.cdn = r.v = api.pgEv(g, w, 'c', 'set', { d: d1, f: d1 });
  // no help from the access snapshot
  const noPm = () => { for (const v of api.kv.values()) if (v && v.snap) delete v.snap.pm; };
  await m.goto('about:blank'); m.errs.length = 0; noPm(); // the blank page has no localStorage: its error is not the app's
  await putOlder(c, old);
  await c.evaluate(() => Object.keys(localStorage).forEach(k => { const v = localStorage.getItem(k); /"pm":\[\[/.test(v) && localStorage.setItem(k, v.replace(/"pm":\[\[.*?\]\]/g, '"pm":[]')); }));
  api.pgBusy = true; await relaunch(c);
  expect((await coachPl(c, w)).date, 'the older copy is open').toBe(d0);
  await comment('Slow old'); api.pgBusy = false; await relaunch(c);
  await expect.poll(async () => { await sync(c); return (await coachPl(c, w)).date; }, { timeout: 20000 }).toBe(d1);
  await relaunch(m);
  await both(d1, 'her date');
  expect((await own()).items[0].c).toBe('Slow old');
});

for (const net of [true, false]) {
  test(`an older copy of the plans and a comment (${net ? 'online' : 'without the server'}): the coach's own move returns`, async ({ phone, api }) => {
    test.setTimeout(240000);
    const { c, d0, own, cmove, comment, both } = await pair(phone, api, 'max_own' + (net ? 1 : 0));
    const old = await older(c), d3 = addDays(d0, 3);
    await cmove(d3); await both(d3, 'moved');
    await putOlder(c, old);
    if (!net) api.pgBusy = true;
    await relaunch(c); await comment('Slow own'); api.pgBusy = false;
    if (!net) await relaunch(c);
    await both(d3, 'his date');
    expect((await own()).items[0].c).toBe('Slow own');
  });
}
