// 24.12 (owner's check, items 6, 12, 13): days are counted by the calendar, not by 24 hours: a day of the clock change is 23 or 25 hours long.
const { test, expect } = require('../fixtures');
const fs = require('fs'), path = require('path');
const HTML = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const NT = HTML.replace('const DvL=', () => 'window.__f={get TipL(){return TipL},get RemS(){return RemS},get K(){return K},get gy(){return gy},get o(){return o}};const DvL=');
const J = JSON.stringify, pl = (id, date) => ({ id, date, name: id, items: [{ x: 0, s: [[40, 10]] }] });
const kyiv = t => new Date(t * 1000).toLocaleString('sv-SE', { timeZone: 'Europe/Kyiv' });
test.use({ timezoneId: 'Europe/Kyiv' });
const start = async (phone, now, ls) => { const p = await phone({ html: NT, ls: { 'cs:ex': J(['Жим']), ...ls } }); await p.clock.install({ time: new Date(now) }); await p.open(); await p.waitForTimeout(700); return p; };

for (const [name, now, plans, missed] of [
  ['autumn, 23:30 of the 25-hour day: yesterday is the 30th', '2027-10-31T23:30:00+02:00', ['2027-10-30'], ['p2027-10-30', '2027-11-01 09:00:00']],
  ['spring, 00:30 after the 23-hour day: yesterday is the 28th', '2027-03-29T00:30:00+03:00', ['2027-03-27', '2027-03-28'], ['p2027-03-28', '2027-03-29 19:00:00']],
  ['autumn, the reminder of the next day keeps its hour', '2027-10-30T10:00:00+03:00', ['2027-10-30'], ['p2027-10-30', '2027-10-31 19:00:00']],
  ['spring, the reminder of the next day keeps its hour', '2027-03-27T10:00:00+02:00', ['2027-03-27'], ['p2027-03-27', '2027-03-28 19:00:00']],
  ['an ordinary day', '2027-06-10T10:00:00+03:00', ['2027-06-10'], ['p2027-06-10', '2027-06-11 19:00:00']],
]) test('missed workout reminder: ' + name, async ({ phone, api }) => {
  const h = api.handle, sent = []; api.handle = (p, b, u) => { if (p === '/api/remind') { sent.push(b); return { ok: true }; } return h(p, b, u); };
  const p = await start(phone, now, { 'cs:plans': J(plans.map(d => pl('p' + d, d))), tb_rem: J({ t: '19:00' }) });
  await p.evaluate(async () => { window.__f.K.ready = true; await window.__f.RemS(1); }); await p.waitForTimeout(400);
  const m = ((sent.at(-1) || {}).r || []).filter(r => r[3] === 'm').map(r => [r[2].replace(/\.s$/, ''), kyiv(r[0])]);
  if (now.includes('T23:30')) expect(m).toEqual([]); // 19:00 of today has passed: nothing about yesterday any more
  else expect(m).toEqual([missed]);
  expect(p.errs).toEqual([]);
});

test('«a week without misses» is not given when the first of the seven days was missed (25-hour day)', async ({ phone }) => {
  for (const now of ['2027-10-31T23:30:00+02:00', '2027-10-31T22:30:00+02:00']) {
    const D = ['2027-10-24', '2027-10-26', '2027-10-28'], H = D.slice(1).map((d, i) => ({ id: 'w' + i, s: +new Date(d + 'T18:00:00+03:00'), e: +new Date(d + 'T19:00:00+03:00'), sets: [[0, 60, 10, 0, 5]] }));
    const p = await start(phone, now, { 'cs:plans': J(D.map((d, i) => pl('p' + i, d))), 'cs:idx': J(H.map(x => x.id)), ...Object.fromEntries(H.map(x => ['cs:w_' + x.id, J(x)])) });
    const t = await p.evaluate(() => { const t = window.__f.TipL({ ['pr:2027-10-28']: 1 }); return t && t.k; });
    expect(t, now).not.toBe('wk');
  }
});

test('the food calendar shows the week of the chosen day after the clock change', async ({ phone }) => {
  for (const [now, day] of [['2027-03-29T12:00:00+03:00', '2027-03-29'], ['2027-10-31T12:00:00+02:00', '2027-10-31'], ['2027-11-01T12:00:00+02:00', '2027-11-01']]) {
    const p = await start(phone, now, {}); await p.act('tab', 'food'); await p.act('fcal'); await p.waitForTimeout(400);
    expect(await p.locator(`.mday[data-a=fcd][data-x="${day}"]`).count(), now).toBeGreaterThan(0) /* on the tab and in the sheet */;
    expect(p.errs).toEqual([]);
  }
});

test('«the program is over» is still shown on the 21st day when the clock changed in between', async ({ phone }) => {
  for (const [now, n] of [['2027-11-10T12:00:00+02:00', 1], ['2027-11-11T12:00:00+02:00', 0]]) {
    const p = await start(phone, now, { 'cs:plans': J([{ ...pl('g', '2027-10-20'), gen: 1, done: 'x' }]) });
    expect(await p.evaluate(() => document.querySelectorAll('.kbnote.kbc').length), now).toBe(n);
  }
});
