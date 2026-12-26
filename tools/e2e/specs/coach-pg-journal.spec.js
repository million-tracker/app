// Rebuild step 3, part 2 (19.12, api docs/sync-design.md): the coach's program for a client goes ALSO to the server journal /api/pg/*.
// The old way (mp: link + inbox) stays as it was: the client gets the program exactly like before. Checks:
// put with the right shape (plan id, date, body without the date, cid, coach name), the link {i, k} on the coach's plans and in the sent pack (field pg),
// a coach edit → edit set with base = known version, the same send again → no new program, a deleted workout → del,
// D1 off (503) / old server (404) → the app works as before, one request per session, nothing shown, no page errors.
const { test, expect, BAD } = require('../fixtures');
const H = require('../helpers');

const clients = (...n) => ({ 'cs:cl': JSON.stringify(n.map(x => ({ n: x, at: Date.now() - 864e5 }))) });
const plans = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('tb_bk_plans') || '[]'); } catch { return []; } });
const relaunch = async (p) => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForTimeout(4500); };
const SHOTS = process.env.SHOTS || '';
// the program starts next Monday: its first week always has free days (a new workout is added to that week)
const MON = (() => { const d = new Date(H.today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d.toISOString().slice(0, 10); })();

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
}
// the pack of the sent link, as the client would read it
const zlib = require('zlib');
const pack = (api, id) => { const t = api.kv.get('mp:' + id).plan.w.slice(1), b = Buffer.from(t.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
  return JSON.parse((t[0] === 'z' ? zlib.inflateRawSync(b) : b).toString('utf8')); };

for (const lang of ['uk', 'ru', 'en']) {
  test(`program to a client also goes to the server journal: put, edit, same send again, delete (${lang})`, async ({ phone, api }) => {
    test.setTimeout(240000);
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Максим') });
    await c.open();
    const m = await phone({ first: 'Максим', un: 'max_pg', lang });
    await m.open();
    await access(c, m, 'Максим');

    await program(c, 'Максим', 1);
    if (SHOTS && lang === 'uk') await c.screenshot({ path: SHOTS + '/1-tren-programa-gotova-uk.png' });
    await expect.poll(() => api.pgLog.filter(x => x.p === '/api/pg/put').length).toBe(1);
    const P = (await plans(c)).filter(p => p.who === 'Максим').sort((a, b) => a.date < b.date ? -1 : 1);
    const put = api.pgLog.find(x => x.p === '/api/pg/put').body;
    expect(put.c).toBe('Андрій');
    expect(put.ci, 'client number').toMatch(/^k[a-z0-9]{6,20}$/);
    expect(put.un).toBe('max_pg');
    expect(put.w.map(x => x.w)).toEqual(P.map(p => p.id));
    expect(put.w.map(x => x.d)).toEqual(P.map(p => p.date));
    for (const x of put.w) { expect(x.b.d, 'no date in the body').toBeUndefined(); expect(Array.isArray(x.b.i) && x.b.i.length).toBeTruthy(); expect(typeof x.b.n).toBe('string'); }
    const pid = [...api.pg.keys()][0], g = api.pg.get(pid);
    expect(g.client, 'recipient found like the inbox').toBe(m.uid);
    // the link is kept on the coach's plans
    await expect.poll(async () => (await plans(c)).filter(p => p.who === 'Максим' && p.pg && p.pg.i === pid && p.pg.k === g.ck && p.pg.v === 1 && p.pg.w === p.id).length).toBe(P.length);
    // and travels in the sent pack (field pg; an older client drops it)
    const wsid = P[0].wsid; expect(wsid).toBeTruthy();
    const pk = pack(api, wsid);
    expect(pk.wk.every(x => x.pg === pid + '.' + g.ck), 'pg in every pack item').toBe(true);

    // the old way is untouched: the client gets the program by herself
    await relaunch(m);
    const got = (await plans(m)).filter(p => !p.who && p.wsid === wsid);
    expect(got.length).toBe(P.length);
    expect(got.some(p => 'pg' in p), 'the client keeps no pg in part 2').toBe(false);

    // the coach changes the comment of the 2nd workout → one edit set with base 1, nothing else
    const fp = P[1];
    const n0 = api.pgLog.length;
    await c.act('pedit', fp.id); await c.waitForTimeout(800);
    const ta = c.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]');
    await ta.fill('Пауза внизу 2 с'); await ta.dispatchEvent('input');
    await c.act('psave');
    await expect.poll(() => api.pgLog.slice(n0).filter(x => x.p === '/api/pg/edit').length, { timeout: 15000 }).toBeGreaterThan(0);
    await c.waitForTimeout(1500);
    const ed = api.pgLog.slice(n0).filter(x => x.p === '/api/pg/edit');
    expect(ed.length).toBe(1);
    expect(ed[0].body.id).toBe(pid);
    expect(ed[0].body.ops.length).toBe(1);
    const op = ed[0].body.ops[0];
    expect(op).toMatchObject({ op: 'set', w: fp.id, base: 1 });
    expect('d' in op, 'a comment goes without the date (22.12): it must not cancel a move of the client').toBe(false);
    expect(op.q).toMatch(/^[A-Za-z0-9_-]{4,32}$/);
    expect(op.b.i[0][2]).toBe('Пауза внизу 2 с');
    expect(JSON.parse(g.w.get(fp.id).b).i[0][2]).toBe('Пауза внизу 2 с');
    await expect.poll(async () => (await plans(c)).find(p => p.id === fp.id).pg.v).toBe(g.n);

    // the week sent again with one new workout of the coach: no new program, the new workout is added to it (add), the others unchanged
    const LAT = { uk: 'Тяга верхнього блока', ru: 'Тяга верхнего блока', en: 'Lat pulldown' };
    // a free day in the week of the first workout, not before it
    const d0 = new Date(P[0].date + 'T12:00:00Z'), sun = new Date(d0); sun.setUTCDate(d0.getUTCDate() + (7 - d0.getUTCDay()) % 7);
    let fd = null; for (const x = new Date(d0); x <= sun; x.setUTCDate(x.getUTCDate() + 1)) { const k = x.toISOString().slice(0, 10); if (!P.some(p => p.date === k)) { fd = k; break; } }
    expect(fd, 'a free day in the first week').toBeTruthy();
    {
      await H.makePlan(c, { name: 'Extra', who: 'Максим', date: fd, ex: [{ n: LAT[lang], s: [[40, 10]] }] });
      const nw = (await plans(c)).find(p => p.who === 'Максим' && p.name === 'Extra');
      expect(nw && !nw.pg).toBeTruthy();
      const n1 = api.pgLog.length, mp1 = api.log.filter(x => x.p === '/api/mplan/put').length;
      await c.act('clplans', 'Максим'); await c.waitForTimeout(500);
      let sent = 0;
      for (const w of await c.acts('#sheetBody [data-a=clwk2]')) {
        if (!(await c.acts('#sheetBody [data-a=wksend]')).some(x => x.x === w.x)) { await c.act('clwk2', w.x); await c.waitForTimeout(300); }
        const ws = (await c.acts('#sheetBody [data-a=wksend]')).find(x => x.x === w.x);
        if (ws) { await c.act('wksend', ws.x); await c.waitForTimeout(3000); sent = 1; break; }
      }
      expect(sent, 'week sent').toBe(1);
      expect(api.log.filter(x => x.p === '/api/mplan/put').length, 'old way: a new week link').toBe(mp1 + 1);
      if (SHOTS && lang === 'uk') await c.screenshot({ path: SHOTS + '/4-tren-tyzhden-nadislano-uk.png' });
      await c.act('close');
      await expect.poll(() => api.pgLog.slice(n1).filter(x => x.p === '/api/pg/edit').length, { timeout: 15000 }).toBeGreaterThan(0);
      await c.waitForTimeout(1000);
      expect(api.pgLog.slice(n1).filter(x => x.p === '/api/pg/put').length, 'no second program').toBe(0);
      expect(api.pg.size).toBe(1);
      const ops = api.pgLog.slice(n1).filter(x => x.p === '/api/pg/edit').flatMap(x => x.body.ops);
      expect(ops.map(o => o.op + ':' + o.w)).toEqual(['add:' + nw.id]);
      expect(g.w.get(nw.id)).toBeTruthy();
      await expect.poll(async () => { const x = (await plans(c)).find(p => p.id === nw.id); return x.pg && x.pg.i === pid && x.pg.v > 1; }).toBe(true);
    }

    // another phone of the coach wrote first (server version newer than the known one): stale → get → once more with the new base, nothing shown
    const sp = P[0]; g.n += 5; g.w.get(sp.id).v = g.n; const vS = g.n;
    const n3 = api.pgLog.length;
    await c.act('pedit', sp.id); await c.waitForTimeout(800);
    const ta2 = c.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]');
    await ta2.fill('Темп 3-1-1'); await ta2.dispatchEvent('input');
    await c.act('psave');
    await expect.poll(() => api.pgLog.slice(n3).filter(x => x.p === '/api/pg/edit').length, { timeout: 15000 }).toBe(2);
    const L3 = api.pgLog.slice(n3).map(x => x.p + ':' + (x.body.ops ? x.body.ops.map(o => o.op + '@' + o.base).join(',') : ''));
    expect(L3).toEqual(['/api/pg/edit:set@1', '/api/pg/get:', '/api/pg/edit:set@' + vS]);
    expect(JSON.parse(g.w.get(sp.id).b).i[0][2]).toBe('Темп 3-1-1');
    expect(await c.txt('body')).not.toMatch(/stale|конфлікт|конфликт|conflict/i);

    // the coach deletes the last workout → del in the program
    const last = P[P.length - 1];
    const n2 = api.pgLog.length;
    await c.act('pedit', last.id); await c.waitForTimeout(500); await c.act('pdel'); await c.act('pdel');
    await expect.poll(() => api.pgLog.slice(n2).filter(x => x.p === '/api/pg/edit' && x.body.ops.some(o => o.op === 'del' && o.w === last.id)).length, { timeout: 15000 }).toBe(1);
    expect(g.w.get(last.id).x).toBe(1);
    await c.waitForTimeout(500);
    expect(await c.evaluate(() => localStorage.getItem('tb_pgd')), 'delete queue empty after the answer').toBeNull();
    expect(await c.txt('body')).not.toMatch(BAD);
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}

for (const [lang, kind] of [['uk', 'off'], ['en', 'off'], ['ru', 'old']]) {
  test(`server without the journal (${kind === 'off' ? 'D1 off, 503' : 'old server, 404'}): the program goes the old way, nothing shown (${lang})`, async ({ phone, api }) => {
    test.setTimeout(200000);
    if (kind === 'off') api.pgOff = true; else api.noPg = true;
    const c = await phone({ first: 'Андрій', coach: true, lang, ls: clients('Максим') });
    await c.open();
    const m = await phone({ first: 'Максим', un: 'max_pg', lang });
    await m.open();
    await access(c, m, 'Максим');
    await program(c, 'Максим', 1);
    const sh = await c.txt('#sheetBody');
    expect(sh).not.toMatch(BAD);
    expect(sh).not.toMatch(/pg|journal|журнал|503|404/i);
    if (SHOTS && lang === 'uk') await c.screenshot({ path: SHOTS + '/2-tren-d1-off-uk.png' });
    await c.act('close');
    const P = (await plans(c)).filter(p => p.who === 'Максим');
    expect(P.length).toBeGreaterThan(1);
    expect(P.some(p => p.pg), 'no link without the journal').toBe(false);
    // an edit after it: the old upd goes, the journal is not asked again in this session
    await c.act('pedit', P[0].id); await c.waitForTimeout(800);
    const ta = c.locator('#sheetBody textarea[data-pc="ex"][data-pi="0"]');
    await ta.fill('Темп 3-1-1'); await ta.dispatchEvent('input');
    await c.act('psave'); await c.waitForTimeout(2500);
    expect((await plans(c)).find(p => p.id === P[0].id).chg, 'change delivered the old way').toBeFalsy();
    // access() opens the app of the coach a second time; a coach with a client asks at every start (26.12, restore-sent.js)
    expect(api.log.filter(x => x.p.startsWith('/api/pg/')).length, 'one request per session, two sessions').toBe(2);
    await relaunch(m);
    expect((await plans(m)).filter(p => !p.who && p.wsid === P[0].wsid).length).toBe(P.length);
    if (SHOTS && lang === 'uk') { await m.screenshot({ path: SHOTS + '/3-klient-otrymav-uk.png' }); }
    expect(c.errs).toEqual([]); expect(m.errs).toEqual([]);
  });
}

// saved data: a broken link on a plan goes to the quarantine (field only), a version as a numeric string is repaired, a good one is untouched
test('saved pg links are checked on load', async ({ phone }) => {
  const d = new Date().toISOString().slice(0, 10);
  const pl = [
    { id: 'pa', date: d, name: 'A', who: 'Максим', items: [{ x: 0, s: [[20, 10]] }], pg: { i: 'Abcdefghijk1', k: 'Kkkkkkkk', w: 'pa', c: '', v: 2, h: 'x' } },
    { id: 'pb', date: d, name: 'B', who: 'Максим', items: [{ x: 0, s: [[20, 10]] }], pg: { i: 'Abcdefghijk1', k: 'Kkkkkkkk', w: 'pb', c: '', v: '3', h: 'x' } },
    { id: 'pc', date: d, name: 'C', who: 'Максим', items: [{ x: 0, s: [[20, 10]] }], pg: 'garbage' },
    { id: 'pd', date: d, name: 'D', who: 'Максим', items: [{ x: 0, s: [[20, 10]] }], pg: { i: 'short', k: 'K', w: 'pd', v: -1 } },
    // the agreed date (22.12): a good one stays, a broken one goes alone, the link stays
    { id: 'pe', date: d, name: 'E', who: 'Максим', items: [{ x: 0, s: [[20, 10]] }], pg: { i: 'Abcdefghijk1', k: 'Kkkkkkkk', w: 'pe', c: '', v: 2, h: 'x', d } },
    { id: 'pf', date: d, name: 'F', who: 'Максим', items: [{ x: 0, s: [[20, 10]] }], pg: { i: 'Abcdefghijk1', k: 'Kkkkkkkk', w: 'pf', c: '', v: 2, h: 'x', d: 'tomorrow' } },
  ];
  const c = await phone({ first: 'Андрій', coach: true, ls: { ...clients('Максим'), 'cs:plans': JSON.stringify(pl) } });
  await c.open();
  await c.waitForTimeout(2000);
  const L = (await c.store('plans')).filter(p => ['pa', 'pb', 'pc', 'pd', 'pe', 'pf'].includes(p.id)).map(p => ({ id: p.id, pg: p.pg }));
  const by = Object.fromEntries(L.map(x => [x.id, x.pg]));
  expect(by.pa).toEqual(pl[0].pg);
  expect(by.pb.v).toBe(3);
  expect(by.pc).toBeUndefined();
  expect(by.pd).toBeUndefined();
  expect(by.pe).toEqual(pl[4].pg);
  expect(by.pf).toEqual({ i: 'Abcdefghijk1', k: 'Kkkkkkkk', w: 'pf', c: '', v: 2, h: 'x' });
  const q = await c.evaluate(() => JSON.parse(localStorage.getItem('tb_quar') || '[]'));
  expect(q.filter(x => x.k === 'plans.pg').length).toBe(2);
  expect(L.length, 'the plans themselves stay').toBe(6);
  expect(c.errs).toEqual([]);
});
