// Client ids in the coach ↔ client exchange (rebuild step 2б, 18.12; docs/zones/data.md «cid в обміні»):
// links, requests, replies and the access snapshot carry ci = the client's cid in the coach's list; data that comes back finds the client by ci first,
// then by the old rules (plan id, name, username, former names). An older app on either side (OLD_APP_HTML=<file>, default: the app with CiOn=0)
// keeps working: fields are only added.
const fs = require('fs');
const path = require('path');
const { test, expect, BAD, URL0 } = require('../fixtures');
const H = require('../helpers');

const APP = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const OLD = process.env.OLD_APP_HTML ? fs.readFileSync(process.env.OLD_APP_HTML, 'utf8') : APP.includes('let CiOn=1,') ? APP.replace('let CiOn=1,', 'let CiOn=0,') : null;
const W = (p, ms) => p.waitForTimeout(ms);
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const SHOT = process.env.SHOTS;
const shot = async (p, n) => { if (SHOT) { fs.mkdirSync(SHOT, { recursive: true }); await p.screenshot({ path: path.join(SHOT, n + '.png') }); } };
const LS = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
const reps = c => c.evaluate(() => Object.keys(localStorage).filter(k => /^cs:r_/.test(k)).map(k => JSON.parse(localStorage.getItem(k))));
const cid = async (c, n) => ((await c.store('cl')).find(x => x.n === n) || {}).id;
// payload of a link: inline (a, w, k, e, b, r) or stored on the (mock) server (s, x, q, y); «z» = deflate-raw, «j» = plain JSON, base64url
const zlib = require('zlib');
const Hn = t => JSON.parse((t[0] === 'z' ? zlib.inflateRawSync(Buffer.from(t.slice(1), 'base64url')) : Buffer.from(t.slice(1), 'base64url')).toString('utf8'));
const Zn = o => 'j' + Buffer.from(JSON.stringify(o)).toString('base64url');
async function dec(p, api, l) {
  if (/^[sxqym]/.test(l)) { const v = api.kv.get('mp:' + l.slice(1)); const s = v.plan.w || v.plan.r || null; if (!s) return v.plan; return /^[Wrf]/.test(s) ? Hn(s.slice(1)) : Hn(s); }
  return Hn(l.slice(1));
}
const go = async (p, l) => { await p.goto(URL0 + '?tgsp=' + encodeURIComponent(l)); await W(p, 2200); };
const MEAS = [[day(-1), 0, 0, 0, 0, 0, 0, 0, 72.4, 0, 0, 0]];
async function rename(c, a, b) { await c.act('clcardh', a); await W(c, 400); await c.act('cledit', a); await W(c, 300); await c.locator('#sheetBody #clrn').fill(b); await c.act('cleditsave', a); await W(c, 1200); await c.act('close'); }
async function addClient(c, n) { await c.act('cladd'); await W(c, 300); await c.locator('#sheetBody #cln').fill(n); await c.act('clsave'); await W(c, 600); await c.act('close'); }
async function wellbeing(m) { for (let i = 0; i < 10; i++) await m.act('wpick', i + ':7'); await m.act('wsend'); await W(m, 800); return m.lastLink(); }

test('two clients «Олег» and «Олег (2)», both renamed, new clients take the old names: every reply goes to its own client by cid', async ({ phone, api }) => {
  test.setTimeout(240000);
  const c = await phone({ first: 'Андрій', coach: true, ls: LS({ 'cs:ex': ['Жим лежачи'], 'cs:cl': [{ n: 'Олег', at: Date.now() - 864e5 * 5 }, { n: 'Олег (2)', at: Date.now() - 864e5 * 4 }] }) });
  await c.open(); await W(c, 1500);
  const k1 = await cid(c, 'Олег'), k2 = await cid(c, 'Олег (2)');
  expect(k1).toMatch(/^k[a-z0-9]+$/); expect(k2).not.toBe(k1);
  // coach → client: a week for «Олег (2)», a wellbeing request to «Олег», a measurement request and an access request to «Олег (2)»
  await H.makePlan(c, { who: 'Олег (2)', name: 'Олег2 план', ex: [{ n: 'Жим лежачи', s: [[60, 8], [60, 8]] }] });
  await c.act('wksend', (await c.acts('#sheetBody [data-a=wksend]'))[0].x); await W(c, 1200);
  const xl = await c.lastLink();
  expect((await dec(c, api, xl)).wk.map(x => x.ci)).toEqual([k2]);
  await c.act('wreq', 'Олег'); await W(c, 300); const wl = await c.lastLink();
  expect((await dec(c, api, wl)).ci).toBe(k1);
  await c.act('mreq', 'Олег (2)'); await W(c, 300); const kl = await c.lastLink();
  expect((await dec(c, api, kl)).ci).toBe(k2);
  await c.act('shask', 'Олег (2)'); await W(c, 300); const al = await c.lastLink();
  expect((await dec(c, api, al)).ci).toBe(k2);
  // two clients with the same Telegram first name, usernames unknown to the coach
  const m1 = await phone({ first: 'Олег' });
  const m2 = await phone({ first: 'Олег', ls: LS({ 'cs:meas': MEAS }) });
  await m2.open(xl); await W(m2, 1200);
  expect((await m2.store('plans')).filter(p => p.cci === k2).length, 'received coach plan keeps the cid').toBe(1);
  await m1.open(wl); await W(m1, 600);
  const el = await wellbeing(m1);
  expect((await dec(m1, api, el)).ci).toBe(k1);
  await go(m2, kl); await m2.act('msend'); await W(m2, 800); const bl = await m2.lastLink();
  expect((await dec(m2, api, bl)).ci).toBe(k2);
  await go(m2, al); await m2.act('shon'); await W(m2, 1500); const hl = await m2.lastLink();
  expect(hl).toMatch(/^h/);
  expect((await m2.evaluate(() => __ci.cc()))).toEqual([k2]);
  // m2 trains the plan and reports
  await m2.goto(URL0); await W(m2, 1500);
  await H.startPlan(m2);
  for (const j of [0, 1]) { await m2.act('sck', '0:' + j); await m2.act('restskip'); }
  await H.finish(m2);
  await m2.act('report', (await m2.acts('#sheetBody [data-a=report]'))[0].x); await W(m2, 1200);
  const rl = await m2.lastLink();
  expect((await dec(m2, api, rl)).ci).toBe(k2);
  // the coach renames both and adds two other people under the old names
  await rename(c, 'Олег', 'Олег А'); await rename(c, 'Олег (2)', 'Олег Б');
  await addClient(c, 'Олег'); await addClient(c, 'Олег (2)');
  expect((await c.store('cl')).map(x => x.n).sort()).toEqual(['Олег', 'Олег (2)', 'Олег А', 'Олег Б']);
  expect(await cid(c, 'Олег А')).toBe(k1); expect(await cid(c, 'Олег Б')).toBe(k2);
  // wellbeing from m1 (sent as «Олег») → «Олег А», not the new «Олег»
  await go(c, el);
  expect(await c.evaluate(() => document.querySelector('#sheetBody #wwname').value)).toBe('Олег А');
  await c.evaluate(() => document.querySelector('#sheetBody .kclw').scrollIntoView({ block: 'center' })); await W(c, 300);
  await shot(c, 'wellbeing-known-client');
  await c.act('wacc'); await W(c, 800);
  expect(Object.keys(await c.store('cwell'))).toEqual(['Олег А']);
  // measurements from m2 (sent as «Олег (2)») → «Олег Б»
  await go(c, bl);
  expect(await c.evaluate(() => document.querySelector('#sheetBody #mwname').value)).toBe('Олег Б');
  await c.evaluate(() => document.querySelector('#sheetBody .kclw').scrollIntoView({ block: 'center' })); await W(c, 300);
  await shot(c, 'measurements-known-client');
  await c.act('macc'); await W(c, 800);
  expect(Object.keys(await c.store('cmeas'))).toEqual(['Олег Б']);
  // the report → «Олег Б»
  await go(c, rl);
  expect(await c.txt('#sheetBody')).toMatch(/ЗВІТ · ОЛЕГ Б/i);
  await shot(c, 'report-known-client');
  const R = await reps(c);
  expect(R.length).toBe(1); expect(R[0].cid).toBe(k2);
  expect(await c.evaluate(r => __ci.qt(r), R[0])).toBe('Олег Б');
  // access: the snapshot carries the cid → «Це ваш клієнт Олег Б»
  await go(c, hl);
  const t = await c.txt('#sheetBody');
  expect(t).toMatch(/Олег Б/); expect(t).not.toMatch(BAD);
  await shot(c, 'access-known-client');
  expect(await c.evaluate(() => document.querySelector('#sheetBody #shn').value)).toBe('Олег Б');
  await c.act('shsave'); await W(c, 600);
  const cl = await c.store('cl');
  expect(cl.find(x => x.n === 'Олег Б').sh).toBeTruthy(); expect(cl.find(x => x.n === 'Олег (2)').sh).toBeFalsy();
  // the new clients got nothing
  expect(await c.evaluate(() => __ci.nplans('Олег (2)'))).toBe(0);
  for (const p of [c, m1, m2]) expect(p.errs).toEqual([]);
});

for (const side of ['client-old', 'coach-old']) test('older app on one side: plans, reports, wellbeing and measurements still reach the right client · ' + side, async ({ phone, api }) => {
  test.setTimeout(240000);
  test.skip(!OLD, 'no older app');
  const c = await phone({ first: 'Андрій', coach: true, ls: LS({ 'cs:ex': ['Жим лежачи'], 'cs:cl': [{ n: 'Максим', at: Date.now() - 864e5 }, { n: 'Ірина', at: Date.now() - 864e5 }] }), ...(side === 'coach-old' ? { html: OLD } : {}) });
  await c.open(); await W(c, 1200);
  await H.makePlan(c, { who: 'Максим', name: 'E2E клієнт', ex: [{ n: 'Жим лежачи', s: [[70, 8], [70, 8]] }] });
  await c.act('wksend', (await c.acts('#sheetBody [data-a=wksend]'))[0].x); await W(c, 1200);
  const xl = await c.lastLink();
  const P = await dec(c, api, xl);
  if (side === 'client-old') expect(P.wk[0].ci).toMatch(/^k/); else expect(P.wk[0].ci).toBeUndefined();
  await c.act('wreq', 'Максим'); await W(c, 300); const wl = await c.lastLink();
  await c.act('mreq', 'Максим'); await W(c, 300); const kl = await c.lastLink();
  const m = await phone({ first: 'Макс', un: 'max_t', ls: LS({ 'cs:meas': MEAS }), ...(side === 'client-old' ? { html: OLD } : {}) });
  await m.open(xl); await W(m, 800);
  await H.startPlan(m);
  for (const j of [0, 1]) { await m.act('sck', '0:' + j); await m.act('restskip'); }
  await H.finish(m);
  await m.act('report', (await m.acts('#sheetBody [data-a=report]'))[0].x); await W(m, 1200);
  const rl = await m.lastLink();
  await go(m, wl); const el = await wellbeing(m);
  await go(m, kl); await m.act('msend'); await W(m, 800); const bl = await m.lastLink();
  const RP = await dec(m, api, rl);
  if (side === 'client-old') expect(RP.ci).toBeUndefined(); else expect(RP.ci, 'the old coach sent no cid: nothing to echo').toBeUndefined();
  await go(c, rl);
  // (the default older app = this one with CiOn=0 shows the sender's own name in the header of a report to an older coach; the app before 2а (main) shows «Максим»)
  if (side === 'client-old' || process.env.OLD_APP_HTML) expect(await c.txt('#sheetBody')).toMatch(/ЗВІТ · МАКСИМ/i);
  await go(c, el);
  expect(await c.evaluate(() => (document.querySelector('#sheetBody #wwname') || {}).value)).toBe('Максим');
  await c.act('wacc'); await W(c, 600);
  await go(c, bl);
  expect(await c.evaluate(() => (document.querySelector('#sheetBody #mwname') || {}).value)).toBe('Максим');
  await c.act('macc'); await W(c, 600);
  expect(Object.keys(await c.store('cwell'))).toEqual(['Максим']);
  expect(Object.keys(await c.store('cmeas'))).toEqual(['Максим']);
  expect((await reps(c)).length).toBe(1);
  for (const p of [c, m]) expect(p.errs).toEqual([]);
});

test('unknown sender: after «Це хтось із них?» / the name field the next reply with the same cid finds the client', async ({ phone }) => {
  const c = await phone({ first: 'Андрій', coach: true, ls: LS({ 'cs:ex': ['Жим лежачи'], 'cs:cl': [{ n: 'Олег А', at: Date.now() - 864e5 }, { n: 'Ірина', at: Date.now() - 864e5 }] }) });
  await c.open(); await W(c, 1200);
  const ka = await cid(c, 'Олег А');
  // a cid the coach does not know (the client was deleted and added again, or another phone of the coach)
  const X = 'kzz' + Date.now().toString(36);
  const rep = (cn, d) => 'r' + Zn({ t: 'r', v: 1, c: cn, un: '', pid: '', n: 'Тренування', d, m: 40, e: [['Жим лежачи', [[50, 10], [50, 9]], 0]], ci: X });
  await go(c, rep('Петро', day(-2)));
  expect(await c.evaluate(() => __ci.qt(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^cs:r_/.test(k))))))).toBe('Петро');
  await c.act('close'); await c.act('tab', 'hist'); await W(c, 300); await c.act('hf', 'c:Петро'); await W(c, 600);
  expect(await c.txt('#view')).toMatch(/Петро/);
  await c.evaluate(() => { const b = document.querySelector('#view [data-a=repmerge]'); b && b.scrollIntoView({ block: 'center' }); }); await W(c, 300);
  await shot(c, 'unknown-sender');
  expect(await c.locator('#view [data-a=repmerge]').count()).toBeGreaterThan(0);
  await c.act('repmerge', 'Петро|Олег А'); await W(c, 800);
  const R1 = await reps(c);
  expect(R1.length).toBe(1); expect(R1[0].cid).toBe(ka);
  expect((await c.store('cl')).find(x => x.n === 'Олег А').cx).toEqual([X]);
  expect((await c.store('cl')).some(x => x.n === 'Петро'), 'the implicit client «Петро» is gone').toBe(false);
  // the next report with the same cid under yet another name lands on «Олег А»
  await go(c, rep('Петя', day(-1)));
  expect(await c.txt('#sheetBody')).toMatch(/ЗВІТ · ОЛЕГ А/i);
  const R2 = await reps(c);
  expect(R2.length).toBe(2); expect(R2.every(r => r.cid === ka)).toBe(true);
  // measurements from an unknown sender with a new cid: the coach types the name once
  const Y = 'kyy' + Date.now().toString(36);
  const ms = cn => 'b' + Zn({ v: 1, c: cn, un: '', e: MEAS, ci: Y });
  await go(c, ms('Іра'));
  expect(await c.evaluate(() => document.querySelector('#sheetBody input#mwname[type=hidden]'))).toBeNull();
  await c.locator('#sheetBody #mwname').fill('Ірина'); await c.act('macc'); await W(c, 600);
  expect((await c.store('cl')).find(x => x.n === 'Ірина').cx).toEqual([Y]);
  await go(c, ms('Іруся'));
  expect(await c.evaluate(() => document.querySelector('#sheetBody #mwname').value)).toBe('Ірина');
  expect(c.errs).toEqual([]);
});

test('dirty ci values are ignored: garbage in links, reports, snapshots and the client registry', async ({ phone }) => {
  const c = await phone({ first: 'Андрій', coach: true, ls: LS({
    'cs:ex': ['Жим лежачи'], 'cs:cl': [{ n: 'Аня', at: 1, cx: 'oops' }, { n: 'Оля', at: 2, cx: [5, null, 'kok12345'] }],
    'cs:r_Z1': { id: 'Z1', at: Date.now(), c: 'Аня', d: day(-1), e: [['Жим лежачи', [[40, 10]], 0, '']], ci: { x: 1 } },
    'cs:r_Z2': { id: 'Z2', at: Date.now(), c: 'Оля', d: day(-2), e: [['Жим лежачи', [[40, 10]], 0, '']], ci: ['kok12345', 7] },
    'cs:ridx': ['Z1', 'Z2'],
    tb_cci: '{bad json',
  }) });
  await c.open(); await W(c, 1500);
  const R = await reps(c);
  expect(await c.evaluate(r => __ci.qt(r), R.find(r => r.id === 'Z1'))).toBe('Аня');
  expect(await c.evaluate(r => __ci.qt(r), R.find(r => r.id === 'Z2'))).toBe('Оля');
  for (const ci of [{ a: 1 }, 12345, ['bad', 'k' + 'a'.repeat(40)], null, 'K-UPPER']) {
    const l = 'r' + Zn({ t: 'r', v: 1, c: 'Аня', un: '', pid: '', n: 'X', d: day(-3), m: 10, e: [['Жим лежачи', [[50, 10]], 0]], ci });
    await go(c, l);
    expect(await c.txt('#sheetBody')).toMatch(/ЗВІТ · АНЯ/i);
    await c.act('close');
  }
  expect(await c.evaluate(() => __ci.cc())).toEqual([]);
  for (const t of ['train', 'hist', 'prog']) { await c.act('tab', t); await W(c, 300); expect(await c.txt('#view')).not.toMatch(BAD); }
  expect(c.errs).toEqual([]);
});
