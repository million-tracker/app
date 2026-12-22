// A finished workout must survive a CloudStorage write that never lands (owner 16.12: «Сегодняшняя офлайн тренировка не сохранилась у Егора»).
// Coach finishes a workout with a client while the report/index writes fail (no signal in the gym, app closed right after «Завершити») →
// next start puts the report back; a report key written but missing from «ridx» comes back; a deleted report never comes back.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

// the phone runs in Europe/Kyiv (fixtures.js), the runner may be in UTC: take the Kyiv calendar day (19.12: failed after midnight Kyiv)
const today = () => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' })); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const EX = { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' };
const seed = (lang, extra = {}) => ({
  'cs:cl': JSON.stringify([{ n: 'Егор', at: Date.now() - 864e5 }]),
  'cs:ex': JSON.stringify([EX[lang]]),
  'cs:plans': JSON.stringify([{ id: 'pE', date: today(), who: 'Егор', name: 'Груди', items: [{ x: 0, s: [[60, 10], [60, 10]] }] }]),
  ...extra,
});
// CloudStorage stops answering for some keys (callback with an error, like Telegram without network)
const failWrites = (p, re) => p.evaluate(re => { const cs = Telegram.WebApp.CloudStorage, R = new RegExp(re); for (const m of ['setItem', 'removeItem']) { const f = cs[m].bind(cs); cs[m] = (k, ...a) => { const cb = a[a.length - 1]; if (R.test(k)) return typeof cb === 'function' && setTimeout(() => cb('NETWORK', false), 30); return f(k, ...a); }; } }, re);
const restored = { uk: /Відновлено тренувань/, ru: /Восстановлено тренировок/, en: /Workouts restored/ };

for (const lang of ['uk', 'ru', 'en']) {
  test(`offline workout with a client survives failed saves (${lang})`, async ({ phone }) => {
    const p = await phone({ first: 'Андрій', coach: true, lang, ls: seed(lang) });
    await p.open();
    await p.act('cloff', 'Егор'); await p.act('cloffgo', 'pE'); await p.waitForTimeout(500);
    await p.act('help', 'x');
    for (const j of [0, 1]) { await p.act('sck', '0:' + j); await p.act('restskip'); }
    await failWrites(p, '^(r_|ridx)');
    await H.finish(p);
    expect(await p.txt('#sheetBody')).toMatch(/Егор/);
    expect(await p.store('ridx')).toBeFalsy(); // nothing reached CloudStorage
    expect(await p.store('act')).toBeFalsy(); // the active workout is already gone
    await p.open(); // Telegram closed and opened again, network is back
    await p.waitForTimeout(800);
    const ridx = await p.store('ridx');
    expect(ridx && ridx.length).toBe(1);
    const r = await p.store('r_' + ridx[0]);
    expect(r.c).toBe('Егор'); expect(r.d).toBe(today()); expect(r.off).toBe(1);
    // since 22.12 («phone first», phone-first.spec.js) the report opens as if it had always been saved: no «restored» message
    expect(await p.txt()).not.toMatch(restored[lang]);
    // the next start finds it in CloudStorage: no second copy, no message
    await p.open(); await p.waitForTimeout(6000);
    expect((await p.store('ridx')).length).toBe(1);
    expect(await p.txt()).not.toMatch(restored[lang]);
    expect(p.errs).toEqual([]);
  });
}

test('report key written but not in the index comes back; a deleted one does not', async ({ phone }) => {
  const ts = Date.now() - 36e5, id = 'r' + ts.toString(36);
  const rep = (id, d) => JSON.stringify({ t: 'r', v: 1, id, at: ts, c: 'Егор', cw: 'Егор', un: '', sn: 1, off: 1, pid: '', n: '', d, m: 50, e: [['Жим лежачи', [[60, 10]], 0]] });
  const p = await phone({ first: 'Андрій', coach: true, ls: seed('uk', { ['cs:r_' + id]: rep(id, today()), 'cs:ridx': JSON.stringify([]) }) });
  await p.open(); await p.waitForTimeout(6500);
  expect(await p.store('ridx')).toEqual([id]); // the daily scan os() finds it (3 s after start)
  // delete it while removeItem fails: the key stays in CloudStorage, but must not return
  await failWrites(p, '^r_');
  await p.act('rdel', id); await p.act('rdel', id);
  expect(await p.store('ridx')).toEqual([]);
  expect(await p.store('r_' + id)).toBeTruthy();
  await p.evaluate(() => localStorage.removeItem('tb_house')); // let the daily scan run again
  await p.open(); await p.waitForTimeout(6500);
  expect(await p.store('ridx')).toEqual([]);
  expect(p.errs).toEqual([]);
});

// 20.12 (owner: «Відновлено тренувань, які не встигли зберегтися: 7» on every start): a phone copy the data check refuses (a report without a client name)
// was restored on every start and its copy renewed by the rewrite, so it never expired. Now such a copy is not restored, and a restore keeps the copy's time.
test('a copy the data check refuses is not restored on every start', async ({ phone }) => {
  const p = await phone({ first: 'Андрій', coach: true });
  await p.open();
  const now = Date.now();
  await p.evaluate(([uid, now]) => {
    const r = (id, c) => JSON.stringify({ id, at: now - 6e5, d: new Date(now).toISOString().slice(0, 10), c, n: 'X', e: [['Жим лежачи', [[50, 10]], null, '']] });
    localStorage.setItem('tb_pj', JSON.stringify({ u: String(uid), k: { r_rbad: [now - 6e5, r('rbad', '')], r_rgood: [now - 6e5, r('rgood', 'Аня')] }, d: {} }));
  }, [p.uid, now]);
  const toast = async () => { await p.goto('https://million-tracker.github.io/app/'); await p.waitForFunction(() => document.querySelector('#view') && document.querySelector('#view').children.length > 0); await p.waitForTimeout(1700); return p.evaluate(() => { const t = document.getElementById('toast'); return t && t.className === 'show' ? t.textContent : ''; }); };
  expect(await toast()).toMatch(/: 1$/);
  expect(await toast(), 'second start: nothing to restore').not.toMatch(/Відновлено тренувань/);
  const j = await p.evaluate(() => JSON.parse(localStorage.getItem('tb_pj')));
  expect(Object.keys(j.k)).toEqual([]);
});
