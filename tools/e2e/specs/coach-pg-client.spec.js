// Rebuild step 3, part 3 (20.12, api docs/sync-design.md): the CLIENT reads the coach's program from the server journal /api/pg/* and writes her actions to it.
// The plan still arrives the old way (inbox / link); the pack item carries pg "<id>.<key>" → the client claims the program and keeps the link (pgk) on her copy.
// Checks: claim; a coach date change made only on the server reaches the copy (get); a coach change of the sets too; the client's move → mv
// (and the snapshot pm as before, the coach has no journal view yet); a finished workout → done; a deleted copy → hide; a workout the coach added
// to the program appears like an inbox plan; two programs with one workout → the one with more changes; a forwarded link (taken) → no link;
// D1 off / old server / old coach without pg → all as before, no requests from the client; busy → journal paused for 1 min only. No page errors.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const sync = p => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const SHOTS = process.env.SHOTS || '';
const MON = (() => { const d = new Date(H.today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d.toISOString().slice(0, 10); })();
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const TOAST_MV = { uk: 'Тренер переніс тренування на', ru: 'Тренер перенёс тренировку на', en: 'moved' };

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
const mine = (api, m) => api.pgLog.filter(x => x.uid === m.uid);
const copies = async (m, pid) => (await plans(m)).filter(p => !p.who && p.pgk && p.pgk.i === pid).sort((a, b) => a.date < b.date ? -1 : 1);
const freeDay = (P, from) => { for (let i = 0; i < 14; i++) { const d = addDays(from, i); if (!P.some(p => p.date === d)) return d; } return null; };

for (const lang of ['uk', 'ru', 'en']) {
  test(`client reads the program from the journal: claim, coach date and sets, own move, done, delete, new workout (${lang})`, async ({ phone, api }) => {
    test.setTimeout(300000);
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Максим') });
    await c.open();
    const m = await phone({ first: 'Максим', un: 'max_pk', lang });
    await m.open();
    await access(c, m, 'Максим');
    await program(c, 'Максим', 1);
    await expect.poll(() => api.pg.size).toBe(1);
    const pid = [...api.pg.keys()][0], g = api.pg.get(pid);
    const CP = (await plans(c)).filter(p => p.who === 'Максим').sort((a, b) => a.date < b.date ? -1 : 1);
    expect(CP.length).toBeGreaterThan(2);

    // 1. the client opens Million: the program comes by the inbox as before, the copy keeps the link, the program is claimed
    await relaunch(m);
    await expect.poll(async () => (await copies(m, pid)).filter(p => p.pgk.s === 1).length, { timeout: 20000 }).toBe(CP.length);
    const cl = mine(api, m).find(x => x.p === '/api/pg/claim');
    expect(cl && cl.body).toMatchObject({ id: pid, k: g.ck });
    expect(g.client).toBe(m.uid);
    let K = await copies(m, pid);
    expect(K.map(p => p.cpid)).toEqual(CP.map(p => p.id));
    expect(K.every(p => p.pgk.dv != null && p.pgk.v >= 1 && p.pgk.d === p.date), 'first answer taken').toBe(true);
    expect((await plans(m)).some(p => 'pg' in p), 'the coach field pg never on the client').toBe(false);
    if (SHOTS && lang === 'uk') await m.screenshot({ path: SHOTS + '/1-klient-prohrama-z-zhurnalu-uk.png' });

    // 2. the coach moved a workout (only on the server: the old pack is unchanged) → the copy moves with the next sync
    const w1 = CP[1].id, d1 = freeDay(K, addDays(MON, 0));
    expect(d1).toBeTruthy();
    { const r = g.w.get(w1), n = api.pgEv(g, w1, 'c', 'set', { d: d1, f: r.d }); r.cbn ??= r.v; r.d = d1; r.v = r.cdn = n; }
    await sync(m);
    await expect.poll(async () => (await copies(m, pid)).find(p => p.cpid === w1).date, { timeout: 15000 }).toBe(d1);
    await expect.poll(() => m.txt('body')).toContain(TOAST_MV[lang]);
    if (SHOTS && lang === 'uk') await m.screenshot({ path: SHOTS + '/2-klient-trener-perenis-uk.png' });

    // 3. the coach changed the sets (comment) on the server → the copy takes them
    const w2 = CP[2].id;
    { const r = g.w.get(w2), b = JSON.parse(r.b); b.i[0][2] = 'Пауза 2 с'; r.b = JSON.stringify(b); r.cdn ??= r.v; r.v = r.cbn = api.pgEv(g, w2, 'c', 'set', { b: 1 }); }
    await sync(m);
    await expect.poll(async () => { const p = (await copies(m, pid)).find(p => p.cpid === w2); return p.items[0].c; }, { timeout: 15000 }).toBe('Пауза 2 с');

    // 4. the client moves a workout herself → mv with the known version; the snapshot still carries the move for the coach (pm)
    K = await copies(m, pid);
    const mp = K.find(p => p.cpid === w2), d2 = freeDay(K, addDays(mp.date, 1));
    const n4 = api.pgLog.length;
    await m.act('pedit', mp.id); await H.setDate(m, d2); await m.act('psave'); await m.waitForTimeout(600);
    await sync(m);
    await expect.poll(() => api.pgLog.slice(n4).filter(x => x.uid === m.uid && x.p === '/api/pg/edit').length, { timeout: 15000 }).toBeGreaterThan(0);
    const mv = api.pgLog.slice(n4).filter(x => x.uid === m.uid && x.p === '/api/pg/edit').flatMap(x => x.body.ops);
    expect(mv).toHaveLength(1);
    expect(mv[0]).toMatchObject({ op: 'mv', w: w2, d: d2 });
    expect(mv[0].q).toMatch(/^[A-Za-z0-9_-]{4,32}$/);
    expect(g.w.get(w2).kd).toBe(d2);
    await expect.poll(async () => { const p = (await copies(m, pid)).find(p => p.cpid === w2); return p.date === d2 && p.pgk.d === d2; }).toBe(true);
    // a sync after it changes nothing (no second mv, the date stays)
    const n4b = api.pgLog.length; await sync(m); await m.waitForTimeout(2500);
    expect(api.pgLog.slice(n4b).filter(x => x.uid === m.uid && x.p === '/api/pg/edit').length).toBe(0);
    expect((await copies(m, pid)).find(p => p.cpid === w2).date).toBe(d2);
    const snap = [...api.kv.values()].find(v => v && v.uid === m.uid && v.snap);
    expect(snap && (snap.snap.pm || []).some(x => x[2] === d2), 'the coach still gets the move in the snapshot').toBe(true);

    // per field the later change (server rule): the coach then changes only the comment of the workout she moved → the comment arrives, her date stays
    { const r = g.w.get(w2), b = JSON.parse(r.b); b.i[0][2] = 'Темп 3-1-1'; r.b = JSON.stringify(b); r.cdn ??= r.v; r.v = r.cbn = api.pgEv(g, w2, 'c', 'set', { b: 1 }); }
    await sync(m);
    await expect.poll(async () => { const p = (await copies(m, pid)).find(p => p.cpid === w2); return [p.items[0].c, p.date]; }, { timeout: 15000 }).toEqual(['Темп 3-1-1', d2]);

    // 5. the client finishes the first workout → done with the history workout id
    const w0 = CP[0].id, p0 = (await copies(m, pid)).find(p => p.cpid === w0);
    await m.act('pstart', p0.id); await m.waitForTimeout(800); await m.act('help', 'x');
    const k0 = (await H.cards(m))[0]; await H.openCard(m, k0); await m.act('sck', k0 + ':0'); await m.act('restskip');
    await H.finish(m); await m.act('close');
    await sync(m);
    await expect.poll(() => g.w.get(w0).dn || null, { timeout: 15000 }).toBeTruthy();
    const hid = (await m.store('idx') || []).find(h => h.cpid === w0);
    const dn = mine(api, m).filter(x => x.p === '/api/pg/edit').flatMap(x => x.body.ops).filter(o => o.op === 'done');
    expect(dn).toHaveLength(1);
    expect(dn[0].w).toBe(w0);
    if (hid) expect(dn[0].r).toBe(hid.id);

    // 6. the client deletes a copy → hide, the queue empties after the answer
    const wl = CP[CP.length - 1].id, pl = (await copies(m, pid)).find(p => p.cpid === wl);
    await m.act('pedit', pl.id); await m.waitForTimeout(400); await m.act('pdel'); await m.act('pdel');
    await expect.poll(() => g.w.get(wl).kx || 0, { timeout: 15000 }).toBe(1);
    await expect.poll(() => m.evaluate(() => localStorage.getItem('tb_pgq'))).toBeNull();
    const hd = mine(api, m).filter(x => x.p === '/api/pg/edit').flatMap(x => x.body.ops).filter(o => o.op === 'hide');
    expect(hd.map(o => o.w)).toEqual([wl]);
    await sync(m); await m.waitForTimeout(2000);
    expect((await plans(m)).some(p => !p.who && p.cpid === wl), 'the deleted copy does not come back').toBe(false);

    // 7. the coach added a workout to the program (the old way did not bring it): after 3 min it appears like an inbox plan
    const wn = 'pNEWWORKOUT1', dn2 = freeDay(await plans(m), addDays(MON, 7));
    { const b = JSON.parse(g.w.get(w1).b); b.n = 'Нове тренування'; const n = api.pgEv(g, wn, 'c', 'add', { d: dn2 }); g.w.set(wn, { w: wn, d: dn2, b: JSON.stringify(b), x: 0, v: n, o: 9 }); }
    await sync(m); await m.waitForTimeout(2500);
    expect((await plans(m)).some(p => p.cpid === wn), 'not at once: the old way may still bring it').toBe(false);
    await m.evaluate(([pid, wn]) => { const S = JSON.parse(localStorage.getItem('tb_pgs')); S[pid].nw[wn] = Date.now() - 4e5; localStorage.setItem('tb_pgs', JSON.stringify(S)); }, [pid, wn]);
    await sync(m);
    await expect.poll(async () => { const p = (await plans(m)).find(p => !p.who && p.cpid === wn); return p ? [p.date, p.name, p.pgk && p.pgk.i, p.pgk && p.pgk.s] : null; }, { timeout: 15000 }).toEqual([dn2, 'Нове тренування', pid, 1]);
    const nt = await m.evaluate(() => JSON.parse(localStorage.getItem('tb_ntf') || '[]'));
    expect(nt.some(n => n.t === 'p' && /^p:hg/.test(n.k)), 'a «new plan» notice like the inbox').toBe(true);
    if (SHOTS && lang === 'uk') { await m.act('close'); await m.screenshot({ path: SHOTS + '/3-klient-nove-trenuvannia-uk.png' }); }

    // 8. own section of the coach and other clients: no pgk anywhere on the coach's phone
    expect((await plans(c)).some(p => p.pgk), 'no client link on the coach phone').toBe(false);
    expect(await m.txt('body')).not.toMatch(BAD);
    expect(await m.txt('body')).not.toMatch(/stale|busy|journal|журнал/i);
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}

test('two programs with one workout: the one with more changes wins; a forwarded link (taken) stays without a link', async ({ phone, api }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, lang: 'uk', ls: clients('Максим') });
  await c.open();
  const m = await phone({ first: 'Максим', un: 'max_pd', lang: 'uk' });
  await m.open();
  await access(c, m, 'Максим');
  await program(c, 'Максим', 1);
  await expect.poll(() => api.pg.size).toBe(1);
  const pid = [...api.pg.keys()][0], g = api.pg.get(pid);
  await relaunch(m);
  await expect.poll(async () => (await copies(m, pid)).filter(p => p.pgk.s === 1).length, { timeout: 20000 }).toBeGreaterThan(1);
  // a second program (the coach's put timed out, the next send made another one) holds the first workout too, with more changes and another date
  const K = await copies(m, pid), w = K[0].cpid, d = freeDay(K, addDays(K[0].date, 1));
  const r0 = g.w.get(w), pid2 = 'Q' + pid.slice(1);
  api.pg.set(pid2, { id: pid2, coach: g.coach, client: m.uid, nm: 'dup', cn: 'Андрій', ck: 'Kdup00000', n: g.n + 5, at: g.at + 1, w: new Map([[w, { ...r0, d, v: g.n + 5 }]]), ev: [{ n: g.n + 5, w, by: 'c', op: 'set', d: { d }, at: Math.floor(Date.now() / 1000) }], q: new Map() });
  await sync(m);
  await expect.poll(async () => { const p = (await plans(m)).find(p => !p.who && p.cpid === w); return p && p.pgk && [p.pgk.i, p.date]; }, { timeout: 15000 }).toEqual([pid2, d]);
  const p2 = (await plans(m)).filter(p => !p.who && p.cpid === w);
  expect(p2.length, 'one copy').toBe(1);

  // a forwarded pack: the program already has another recipient → taken → the copy has no link, the old way only
  const m2 = await phone({ first: 'Інна', un: 'inna_pd', lang: 'uk' });
  await m2.open();
  const n0 = api.pgLog.length;
  await m2.open(await c.evaluate(() => { const p = JSON.parse(localStorage.getItem('tb_bk_plans')).find(x => x.who === 'Максим' && x.wsid); return 'x' + p.wsid; }));
  await m2.waitForTimeout(6000);
  const cl2 = api.pgLog.slice(n0).filter(x => x.uid === m2.uid && x.p === '/api/pg/claim');
  expect(cl2.length).toBe(1);
  expect((await plans(m2)).filter(p => !p.who && p.cpid).length, 'the plans arrive the old way').toBeGreaterThan(0);
  expect((await plans(m2)).some(p => p.pgk), 'no link after taken').toBe(false);
  expect(g.client).toBe(m.uid);
  expect(c.errs).toEqual([]); expect(m.errs).toEqual([]); expect(m2.errs).toEqual([]);
});

for (const [lang, kind] of [['uk', 'off'], ['ru', 'old'], ['en', 'oldcoach'], ['uk', 'busy']]) {
  test(`client without the journal (${kind}): the program as before (${lang})`, async ({ phone, api }) => {
    test.setTimeout(200000);
    if (kind === 'off') api.pgOff = true; else if (kind === 'old' || kind === 'oldcoach') api.noPg = true;
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Максим') });
    await c.open();
    const m = await phone({ first: 'Максим', un: 'max_po', lang });
    await m.open();
    await access(c, m, 'Максим');
    await program(c, 'Максим', 1);
    if (kind === 'oldcoach') api.noPg = false; // the coach sent without pg (no journal at that time), the server has it now
    if (kind === 'busy') api.pgBusy = true;
    const CP = (await plans(c)).filter(p => p.who === 'Максим');
    await relaunch(m);
    await expect.poll(async () => (await plans(m)).filter(p => !p.who && p.wsid === CP[0].wsid).length, { timeout: 15000 }).toBe(CP.length);
    await m.waitForTimeout(3000);
    const req = api.log.filter(x => x.uid === m.uid && x.p.startsWith('/api/pg/'));
    if (kind === 'busy') {
      expect(req.length, 'one claim, then paused').toBe(1);
      expect((await plans(m)).filter(p => !p.who && p.pgk && !p.pgk.s).length, 'the link waits for its claim').toBe(CP.length);
      // busy pauses the journal for 1 min only, not for the whole session as off: the next return to the app claims
      api.pgBusy = false; await sync(m);
      await expect.poll(async () => (await plans(m)).filter(p => !p.who && p.pgk && p.pgk.s === 1).length, { timeout: 15000 }).toBe(CP.length);
    } else {
      expect(req.length, 'the client never asks the journal').toBe(0);
      expect((await plans(m)).some(p => p.pgk)).toBe(false);
    }
    // a client move goes the old way (snapshot pm) as before
    const P = (await plans(m)).filter(p => !p.who && p.wsid === CP[0].wsid).sort((a, b) => a.date < b.date ? -1 : 1);
    const d = freeDay(P, addDays(P[0].date, 1));
    await m.act('pedit', P[0].id); await H.setDate(m, d); await m.act('psave'); await m.waitForTimeout(1500);
    expect((await plans(m)).find(p => p.id === P[0].id).date).toBe(d);
    const snap = [...api.kv.values()].find(v => v && v.uid === m.uid && v.snap);
    await expect.poll(() => { const s = [...api.kv.values()].find(v => v && v.uid === m.uid && v.snap); return !!(s && (s.snap.pm || []).some(x => x[2] === d)); }, { timeout: 10000 }).toBe(true);
    void snap;
    expect(await m.txt('body')).not.toMatch(BAD);
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}

// saved data: the client link is checked on load (numeric strings repaired, broken shape or a coach plan with it → field to the quarantine)
test('saved client links (pgk) are checked on load', async ({ phone }) => {
  const d = new Date().toISOString().slice(0, 10);
  const pl = [
    { id: 'ka', date: d, name: 'A', items: [{ x: 0, s: [[20, 10]] }], cpid: 'pA', pgk: { i: 'Abcdefghijk1', k: 'Kkkkkkkk', s: 1, v: 2, dv: 2, bv: 1, d, t: 5 } },
    { id: 'kb', date: d, name: 'B', items: [{ x: 0, s: [[20, 10]] }], cpid: 'pB', pgk: { i: 'Abcdefghijk1', k: '', s: 1, v: '3' } },
    { id: 'kc', date: d, name: 'C', items: [{ x: 0, s: [[20, 10]] }], cpid: 'pC', pgk: 'garbage' },
    { id: 'kd', date: d, name: 'D', who: 'Максим', items: [{ x: 0, s: [[20, 10]] }], pgk: { i: 'Abcdefghijk1', k: 'Kkkkkkkk', s: 0 } },
  ];
  const m = await phone({ first: 'Максим', coach: true, ls: { ...clients('Максим'), 'cs:plans': JSON.stringify(pl) } });
  await m.open();
  await m.waitForTimeout(2000);
  const L = (await m.store('plans')).filter(p => ['ka', 'kb', 'kc', 'kd'].includes(p.id));
  const by = Object.fromEntries(L.map(x => [x.id, x.pgk]));
  expect(by.ka).toEqual(pl[0].pgk);
  expect(by.kb.v).toBe(3);
  expect(by.kc).toBeUndefined();
  expect(by.kd, 'a coach plan never keeps a client link').toBeUndefined();
  const q = await m.evaluate(() => JSON.parse(localStorage.getItem('tb_quar') || '[]'));
  expect(q.filter(x => x.k === 'plans.pgk').length).toBe(2);
  expect(L.length).toBe(4);
  expect(m.errs).toEqual([]);
});
