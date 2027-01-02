// Data check on load (owner 17.12, rebuild step 1; docs/zones/data.md): the app opens with 20–30 typical broken records
// (fixtures/dirty-data.json), every tab works with 0 page errors, broken records are repaired or moved to the quarantine tb_quar,
// correct records are untouched byte for byte, «Відкладено записів: N» shows in Settings, the quarantine is in the data export,
// the repair counters go to /api/err without personal data. uk/ru/en, own and coach mode.
const { test, expect, BAD } = require('../fixtures');
const D = require('../dirty');
const W = (p, ms) => p.waitForTimeout(ms);

const raw = (p, k) => p.evaluate(k => localStorage.getItem('cs:' + k), k);
async function tabs(p) {
  for (const t of ['train', 'hist', 'food', 'prog', 'lab', 'train']) {
    await p.act('tab', t); await W(p, 600);
    if (t === 'prog') for (const x of ['meas', 'gr', 'an']) { await p.act('ptab', x); await W(p, 500); }
  }
}

for (const [lang, coach] of [['uk', false], ['uk', true], ['ru', false], ['en', true]]) test(`dirty data ${lang} ${coach ? 'coach' : 'own'}`, async ({ phone, api }) => {
  api.pgOff = true; // the journal is not checked here: its list would drop the link of P16 to a program the mock server does not have (20.12)
  const E = D.entries(true);
  const p = await phone({ lang, coach, ls: E });
  await p.open();
  await W(p, 2500);
  const plans = await p.store('plans');
  await tabs(p);
  expect(p.errs).toEqual([]);
  // the plan of 17.12 (no date) breaks nothing: «Історія» + pedit of every plan
  await p.act('tab', 'hist');
  for (const x of plans) { await p.act('pedit', x.id); await W(p, 200); await p.act('close'); }
  expect(p.errs).toEqual([]);

  const ids = plans.map(x => x.id);
  // correct records: unchanged byte for byte
  const P0 = JSON.parse(E['cs:plans']);
  // (fields starting with «_» are the app's own markers, e.g. _aw of the own-plan weight helper)
  // (cid = the permanent client id of step 2, added once to client plans and reports — docs/zones/data.md «Постоянные номера»)
  const J = x => JSON.stringify(x, (k, v) => k[0] === '_' || k === 'cid' ? undefined : v);
  const cl0 = await p.store('cl'), oleg = cl0.find(c => c.n === 'Олег');
  expect(oleg.id).toMatch(/^k[a-z0-9]+$/);
  expect(J(plans.find(x => x.id === 'P1'))).toBe(J(P0[0]));
  expect(J(plans.find(x => x.id === 'P2'))).toBe(J(P0[1]));
  expect(plans.find(x => x.id === 'P2').cid).toBe(oleg.id);
  expect(await raw(p, 'w_H1')).toBe(E['cs:w_H1']);
  expect(J(JSON.parse(await raw(p, 'r_R1')))).toBe(J(JSON.parse(E['cs:r_R1'])));
  expect(JSON.parse(await raw(p, 'r_R1')).cid).toBe(oleg.id);
  // repaired
  const H1 = JSON.parse(E['cs:w_H1']);
  const pl = id => plans.find(x => x.id === id);
  expect(pl('P4').date).toBe(new Date(H1.s + 0).toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' }));
  expect(pl('P5').date).toBe(D.day(2));
  expect(pl('P6').date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(pl('P9').items.length).toBe(1);
  expect(pl('P10').items[0]).toEqual({ x: 1, s: [[60, 10]] });
  expect(pl('P11').items[0].s).toEqual([[50, 10]]);
  expect(pl('P12').name).toBe('');
  expect(pl('12345')).toBeTruthy();
  expect(pl('P13') && pl('P13').pg).toBeUndefined(); // 19.12: a broken link to the server program — only the field goes
  expect(pl('P13').who).toBe('Олег');
  expect(pl('P14').pg.v).toBe(2); expect(pl('P14').pg.d).toBeUndefined();
  expect(pl('P13') && pl('P13').bs).toBeUndefined(); expect(pl('P13').bo).toBeUndefined(); expect(pl('P13').items[0].k).toBeUndefined(); // 28.12: a broken bs, bo, k
  expect(pl('P15') && pl('P15').pgk).toBeUndefined(); // 20.12: a broken client link to the server program — only the field goes
  expect(pl('P15').cpid).toBe('pX15');
  expect(pl('P16').pgk.dv).toBe(4);
  // quarantined (not in the list any more)
  for (const id of ['P3', 'P7', 'P8']) expect(ids).not.toContain(id);
  expect(ids.filter(x => x === 'P1').length).toBe(1);
  expect(plans.every(x => x && typeof x === 'object' && typeof x.date === 'string' && Array.isArray(x.items))).toBe(true);

  const hidx = await p.store('idx');
  expect(hidx).not.toContain('H3'); expect(hidx).not.toContain('H4');
  expect(await raw(p, 'w_H3')).toBeNull();
  expect(typeof JSON.parse(await raw(p, 'w_H2')).s).toBe('number');
  expect(JSON.parse(await raw(p, 'w_H5')).sets.length).toBe(1);
  expect(JSON.parse(await raw(p, 'w_H7')).id).toBe('H7');
  const ridx = await p.store('ridx');
  expect(ridx).not.toContain('R2'); expect(ridx).not.toContain('R4');
  expect(JSON.parse(await raw(p, 'r_R3')).d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(JSON.parse(await raw(p, 'r_R5')).e.length).toBe(1);
  const cl = await p.store('cl');
  // «олег» = «Олег» (one name, no access token / username of its own): one client, the copy is in the quarantine (step 2)
  expect(cl.map(c => c.n)).toEqual(['Олег', '7']);
  expect(cl[1].bk).toBeUndefined(); // 24.12: a broken booking link — only the field goes
  expect(new Set(cl.map(c => c.id)).size).toBe(2);
  expect(await raw(p, 'act')).toBeFalsy();
  expect(await p.store('mpd_me_0')).toEqual([]);
  expect(await p.store('mpd_me_1')).toEqual([{ n: 'Сніданок', i: [['Яйце', 100]] }]);
  const meas = await p.store('meas');
  expect(meas.length).toBe(2); expect(meas[1][8]).toBe(81.5);
  const labs = await p.store('labs');
  expect(labs.map(x => x.id)).toEqual(['L1', 'L3']);
  expect(JSON.stringify(labs[0])).toBe(JSON.stringify(JSON.parse(E['cs:labs'])[0]));
  expect(labs[1].it.length).toBe(1);
  const gen = await p.evaluate(() => JSON.parse(localStorage.getItem('tb_gen')));
  expect(gen.wd).toBeUndefined(); expect(gen.goal).toBe('mass');

  // quarantine: phone copy + CloudStorage, one entry per broken record, nothing twice after a restart
  const Q = JSON.parse(await p.evaluate(() => localStorage.getItem('tb_quar')));
  const kinds = Q.map(x => x.k + ':' + x.w);
  for (const k of ['plans:date', 'plans:items', 'plans:dup', 'plans:rec', 'plans.item:x', 'plans.set:row', 'plans.pg:pg', 'plans.pgk:pgk', 'hist:s', 'hist:sets', 'hist:json', 'hist.set:row',
    'reps:e', 'reps:c', 'reps.row:row', 'cl:n', 'cl:rec', 'cl:dup', 'act:rec', 'menu.cw:cw', 'menu.day:day', 'menu.meal:i', 'menu.item:row', 'eat:rec', 'meas:row', 'cmeas:client', 'labs:it', 'labs.row:row', 'gen:wd', 'genp:rec', 'ob:sex', 'ob:wd', 'ob:hl', 'ob:pace', 'ob:p0', 'ob:nt', 'ob:tr', 'ob:sd', 'ob:so', 'food:pace', 'food:gk', 'prof:nm'])
    expect(kinds, k).toContain(k);
  expect(Q.find(x => x.k === 'plans' && x.w === 'date').d.id).toBe('P3');
  await W(p, 1500);
  expect(await raw(p, 'quar')).toBeTruthy();
  const n = Q.length;
  // restart: nothing twice; a phone without the local copy gets it back from CloudStorage
  await p.goto(p.url()); await W(p, 2500); await tabs(p);
  expect(JSON.parse(await p.evaluate(() => localStorage.getItem('tb_quar'))).length).toBe(n);
  await p.evaluate(() => localStorage.removeItem('tb_quar'));
  await p.goto(p.url()); await W(p, 2500);
  expect(JSON.parse(await p.evaluate(() => localStorage.getItem('tb_quar'))).length).toBe(n);
  expect(p.errs).toEqual([]);

  // Settings: «Відкладено записів: N» right after the data export row
  await p.act('setopen'); await W(p, 500);
  const row = await p.evaluate(() => { const e = document.querySelector('#sheetBody .dvq'); return e ? [e.innerText, e.previousElementSibling && e.previousElementSibling.dataset.a] : null; });
  expect(row[0]).toContain({ uk: 'Відкладено записів: ', ru: 'Отложено записей: ', en: 'Records set aside: ' }[lang] + n);
  expect(row[1]).toBe('dexp');
  const txt = await p.txt('#sheetBody');
  expect(txt).not.toMatch(BAD);
  // the export carries the quarantine
  let ex = null; const h0 = api.handle; api.handle = (path, body, uid) => { if (path === '/api/export') ex = JSON.parse(body.d); return h0(path, body, uid); };
  await p.act('dexp'); await W(p, 2000);
  expect(ex && Array.isArray(ex.data.quar) && ex.data.quar.length).toBe(n);
  await p.act('close');

  // repair counters reach the error report: entity.field.action only, no names, ids or values
  await W(p, 5000);
  const R = (api.err || []).filter(x => /^data-fix /.test(x.m));
  expect(R.length).toBeGreaterThan(0);
  const all = R.map(x => x.m + ' ' + x.s).join(' ');
  expect(all).toMatch(/plans\.date\.quar=\d/);
  expect(all).not.toMatch(/Олег|Ірина|Ноги|P3|H1|R1|\d{4}-\d{2}-\d{2}/);
  expect(p.errs).toEqual([]);
});

// clean data: nothing is touched, no quarantine, no row in Settings, no report
test('clean data stays as it is', async ({ phone, api }) => {
  const p = await phone({ lang: 'uk' });
  await p.open();
  const H = require('../helpers');
  await H.makePlan(p, { name: 'A', ex: [{ n: 'Тяга верхнього блока', s: [[40, 10]] }] });
  const before = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /^cs:(plans|cl|idx|ridx|meas)$/.test(k)).sort()));
  await p.goto(p.url()); await W(p, 2500); await tabs(p);
  const after = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /^cs:(plans|cl|idx|ridx|meas)$/.test(k)).sort()));
  expect(after).toBe(before);
  expect(await p.evaluate(() => localStorage.getItem('tb_quar') || '[]')).toBe('[]');
  await p.act('setopen'); await W(p, 400);
  expect(await p.locator('#sheetBody .dvq').count()).toBe(0);
  await W(p, 4500);
  expect((api.err || []).filter(x => /^(data-fix|safe )/.test(x.m))).toEqual([]);
  expect(p.errs).toEqual([]);
});

// an active workout without «order» (old or cut save) is repaired, not lost; the safe date parser never throws
test('active workout without order is repaired; z() of a missing date', async ({ phone, api }) => {
  const act = { id: 'wA', s: Date.now() - 6e5, sets: [[0, 60, 10, 0, 30]], plan: [{ x: 0, s: [[60, 10], [60, 10]] }, { x: 2, s: [[40, 12]] }] };
  const p = await phone({ lang: 'uk', ls: { 'cs:ex': JSON.stringify(['Жим лежачи', 'Присідання зі штангою', 'Тяга верхнього блока']), 'cs:act': JSON.stringify(act) } });
  await p.open(); await W(p, 1500);
  const a = await p.store('act');
  expect(a.order).toEqual([0, 2]);
  expect(await p.locator('#view [data-a=finish]').count()).toBeGreaterThan(0);
  expect(p.errs).toEqual([]);
});

// the date parser z() (used by La/E and ~30 places) never throws on a missing date and reports it once (unit check of the code in index.html)
test('z() of a missing date: today, no throw, reported', async () => {
  const html = require('fs').readFileSync(require('path').join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
  const src = html.match(/z=(t=>\{if\(typeof t!="string"\)\{DvBad\("z",t\);.*?return new Date\(e,n-1,s\)\})/)[1];
  const bad = [];
  const z = new Function('DvBad', 'return ' + src)((f, v) => bad.push(f + ':' + typeof v));
  const d = z(undefined), t = new Date();
  expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([t.getFullYear(), t.getMonth(), t.getDate()]);
  expect(z('2026-03-05').getDate()).toBe(5);
  z(null);
  expect(bad).toEqual(['z:undefined', 'z:object']);
});
