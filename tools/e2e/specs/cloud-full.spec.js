// 20.12 (a coach's client vanished): Telegram CloudStorage refused every write for days — the store was full of orphan chunks of `plans`
// (Telegram keeps ≤1024 keys per user; orphan generations of plans/cl were never removed) — so every restart loaded the old cloud copy:
// a client added in the meantime and her plans were gone. Now a write that gives up reports the reason to /api/err, removes the orphan
// chunks (os(1)) and writes the key again; the coach keeps the new client after a restart, and «Знайти втрачені плани» is offered.
const { test, expect } = require('../fixtures');

test('CloudStorage full of orphan chunks: the write is retried after cleanup, the new client survives a restart', async ({ phone, api }) => {
  test.setTimeout(240000);
  // tb_house: today's daily cleanup already ran (it would remove the orphans before any write fails)
  const ls = { 'cs:cl': JSON.stringify([{ n: 'Аня', at: Date.now() - 864e5 }]), tb_house: '9999-12-31', tb_gc3: '1' };
  for (let i = 0; i < 1030; i++) ls['cs:plans__zz' + (i % 7) + 'ab_' + i] = 'x';
  const c = await phone({ first: 'Марія', coach: true, ls });
  const errs = []; c.on('pageerror', e => errs.push(e.message));
  // Telegram's limit: no write at all while the store holds 1024 keys or more
  await c.addInitScript(() => {
    const t = setInterval(() => {
      const CS = window.Telegram && Telegram.WebApp && Telegram.WebApp.CloudStorage; if (!CS || CS.__full) return;
      const set = CS.setItem.bind(CS), gk = CS.getKeys.bind(CS); CS.__full = 1; clearInterval(t);
      CS.setItem = (k, v, cb) => Object.keys(localStorage).filter(x => x.startsWith('cs:')).length >= 1024 ? setTimeout(() => cb && cb('STORAGE_KEYS_TOO_MUCH', false), 20) : set(k, v, cb);
      // the sweep at start (every start since 21.12 night) could not list the keys this time — so the write fails first
      CS.getKeys = cb => performance.now() > 8000 ? gk(cb) : setTimeout(() => cb('UNKNOWN_ERROR'), 10);
    }, 1);
  });
  await c.open(); await c.waitForTimeout(3000);
  await c.act('cladd'); await c.waitForTimeout(400);
  await c.locator('#cln').fill('Ілонка'); await c.act('clsave');
  // ss gives up after its retries (~1 min), then os(1) cleans up and writes again
  await expect.poll(() => c.evaluate(() => (localStorage.getItem('cs:cl') || '').includes('Ілонка')), { timeout: 150000, intervals: [3000] }).toBe(true);
  const keys = await c.evaluate(() => Object.keys(localStorage).filter(x => x.startsWith('cs:plans__zz')).length);
  expect(keys, 'orphan chunks removed').toBe(0);
  await c.waitForTimeout(4000);
  const rep = (api.err || []).map(x => x.m).join('\n');
  expect(rep).toMatch(/cloud-save STORAGE_KEYS_TOO_MUCH keys \d+/);
  await c.goto('https://million-tracker.github.io/app/'); await c.waitForTimeout(4500);
  expect(await c.evaluate(() => window.__ci.we())).toContain('Ілонка');
  expect(await c.txt('#view')).toMatch(/Million поищет|Million пошукає|Million will look/);
  await c.screenshot({ path: '/tmp/cloudfull/1-coach-after-restart-uk.png' });
  expect(errs).toEqual([]);
});

// The coach's restore path after such a loss: the client is added again and «Знайти втрачені плани» brings back the sent week from the server.
test('after a lost client: add her again, «Знайти втрачені плани» restores the sent workouts', async ({ phone }) => {
  test.setTimeout(200000);
  const day = d => new Date(Date.now() + 2 * 3600e3 + d * 864e5).toISOString().slice(0, 10);
  const old = [{ n: 'Таня', at: 1 }, { n: 'Аня', at: 1 }, { n: 'Оля', at: 1, man: 1 }];
  const plan = { id: 'pold1', date: day(-3), name: 'Спина', who: 'Аня', items: [], sent: 1 };
  const ls = { 'cs:cl': JSON.stringify(old), 'cs:plans': JSON.stringify([plan]) };
  const c = await phone({ first: 'Марія', coach: true, ls });
  const errs = []; c.on('pageerror', e => errs.push(e.message));
  await c.open();
  await c.act('cladd'); await c.waitForTimeout(300); await c.locator('#cln').fill('Ілонка'); await c.act('clsave'); await c.waitForTimeout(500); await c.act('close');
  // next Monday and Tuesday: «send the week» takes one week, tomorrow and the day after may be in two (26.12, a Saturday)
  const mon = 8 - (new Date(day(0)).getUTCDay() || 7);
  for (const [d, n] of [[mon, 'Біцепс стегна · Сідниці'], [mon + 1, 'Спина · Плечі']]) {
    await require('../helpers').makePlan(c, { who: 'Ілонка', name: n, date: day(d), ex: [{ n: 'Жим лежачи', s: [[40, 8]] }] });
  }
  const wk = (await c.acts('#sheetBody [data-a=wksend]'))[0]; expect(wk).toBeTruthy();
  await c.act('wksend', wk.x); await c.waitForTimeout(2000); await c.act('close');
  // the loss: the cloud still holds the copy from before, a failed save was seen
  await c.evaluate(([cl, pl]) => { localStorage.setItem('cs:cl', cl); localStorage.setItem('cs:plans', pl); localStorage.removeItem('tb_bk_pt'); localStorage.setItem('tb_csf', String(Date.now())); }, [ls['cs:cl'], ls['cs:plans']]);
  await c.goto('https://million-tracker.github.io/app/'); await c.waitForTimeout(4500);
  expect(await c.evaluate(() => window.__ci.we())).not.toContain('Ілонка');
  await c.act('cladd'); await c.waitForTimeout(300); await c.locator('#cln').fill('Ілонка'); await c.act('clsave'); await c.waitForTimeout(500); await c.act('close');
  await c.screenshot({ path: '/tmp/cloudfull/2-spysok-knopka-uk.png' });
  await c.act('plrec'); await c.waitForTimeout(2500);
  expect(await c.evaluate(() => [...document.querySelectorAll('#sheetBody select[id^=plg]')].every(x => x.value === '')), '21.12 owner: no client is preselected').toBe(true);
  expect(await c.txt('#sheetBody')).toMatch(/Біцепс стегна/);
  await c.selectOption('#plg0', 'Ілонка');
  await c.screenshot({ path: '/tmp/cloudfull/3-poshuk-planiv-uk.png' });
  await c.act('plrestore'); await c.waitForTimeout(800);
  const back = await c.evaluate(() => JSON.parse(localStorage.getItem('cs:plans')).filter(p => p.who === 'Ілонка').map(p => p.name));
  expect(back.sort()).toEqual(['Біцепс стегна · Сідниці', 'Спина · Плечі']);
  expect(await c.evaluate(() => JSON.parse(localStorage.getItem('cs:plans')).filter(p => p.who === 'Ілонка').every(p => p.sent > 1e12)), 'restored plans keep a real send time (not 1 Jan 1970)').toBe(true);
  await c.act('close'); await c.waitForTimeout(300);
  await c.screenshot({ path: '/tmp/cloudfull/4-ilonka-povernulas-uk.png' });
  // 21.12 owner: the restored week vanished again after closing and opening the app
  await c.goto('https://million-tracker.github.io/app/'); await c.waitForTimeout(5000);
  const after = await c.evaluate(() => JSON.parse(localStorage.getItem('cs:plans')).filter(p => p.who === 'Ілонка').map(p => p.name));
  expect(after.sort(), 'restored plans survive a restart (cloud)').toEqual(['Біцепс стегна · Сідниці', 'Спина · Плечі']);
  await c.act('clcardh', 'Ілонка'); await c.waitForTimeout(800);
  expect(await c.txt('#view'), 'and show in the client calendar').not.toMatch(/(у плані|in plan|в плане) 0/);
  expect(errs).toEqual([]);
});

// 20.12: the daily cleanup had already run today on the old version — the first start of this version runs it at once (os(2)) and reports the key count.
test('first start of this version: orphan chunks removed at once, key count reported', async ({ phone, api }) => {
  const ls = { tb_house: '9999-12-31' };
  for (let i = 0; i < 850; i++) ls['cs:plans__yy' + (i % 9) + 'cd_' + i] = 'x';
  const c = await phone({ first: 'Андрій', coach: true, ls });
  await c.open();
  await expect.poll(() => c.evaluate(() => Object.keys(localStorage).filter(x => x.startsWith('cs:plans__yy')).length), { timeout: 20000 }).toBe(0);
  await expect.poll(() => (api.err || []).map(x => x.m).join('\n'), { timeout: 15000 }).toMatch(/cloud-keys keys \d+/);
  await c.goto('https://million-tracker.github.io/app/'); await c.waitForTimeout(5000);
  expect((api.err || []).filter(x => /cloud-keys/.test(x.m)).length, 'once per phone').toBe(1);
});

// 21.12 (owner's phone after #358: «cloud-keys keys 1050», then «cloud-save timeout keys 1050» — the cleanup removed nothing): the chunks
// belonged to keys not read in this session or already deleted. A chunk whose base key is gone is removed; for a base that exists, its
// chunk header decides which generation is live, the live chunks stay.
test('first start: orphan chunks of keys not read this session or already deleted are removed, live chunks stay', async ({ phone, api }) => {
  const ls = { tb_house: '9999-12-31', 'cs:zold_a': '@@ch:2:gk', 'cs:zold_a__gk_0': '"a', 'cs:zold_a__gk_1': 'b"' };
  for (let i = 0; i < 400; i++) ls['cs:zold_a__yy' + (i % 9) + '_' + i] = 'x';
  for (let i = 0; i < 400; i++) ls['cs:zgone_' + (i % 20) + '__qq_' + i] = 'x';
  const c = await phone({ first: 'Андрій', coach: true, ls });
  await c.open();
  const left = () => c.evaluate(() => Object.keys(localStorage).filter(x => /^cs:z(old|gone)_.*__/.test(x)).sort());
  await expect.poll(left, { timeout: 25000 }).toEqual(['cs:zold_a__gk_0', 'cs:zold_a__gk_1']);
  expect(await c.evaluate(() => localStorage.getItem('cs:zold_a')), 'the base key stays').toBe('@@ch:2:gk');
  await expect.poll(() => (api.err || []).map(x => x.m).join('\n'), { timeout: 15000 }).toMatch(/cloud-keys keys \d+ rm 800\/800 now \d+ zold_\*~\d+/);
  expect(c.errs).toEqual([]);
});

// 21.12 (owner's phone after #360: «keys 1000 plans~771»): the cleanup skipped every chunk of a key whose write was still running — and the
// write kept retrying because the store was full, so its old chunks were never removed. Now only the running write's own chunks stay.
// Here: the client list is written at every start (ids of step 2) and every write of it is refused while the first-start cleanup runs.
test('a write that keeps failing does not keep its old orphan chunks; removal is checked and the report says what is left', async ({ phone, api }) => {
  test.setTimeout(120000);
  const ls = { 'cs:cl': JSON.stringify([{ n: 'Ан', at: Date.now() - 864e5 }]), tb_house: '9999-12-31' };
  for (let i = 0; i < 850; i++) ls['cs:cl__ww' + (i % 9) + 'ab_' + i] = 'x';
  const c = await phone({ first: 'Андрій', coach: true, ls });
  await c.addInitScript(() => {
    const t = setInterval(() => {
      const CS = window.Telegram && Telegram.WebApp && Telegram.WebApp.CloudStorage; if (!CS || CS.__ref) return;
      const set = CS.setItem.bind(CS); CS.__ref = 1; clearInterval(t); window.__clw = 0;
      CS.setItem = (k, v, cb) => /^cl($|__)/.test(k) ? (window.__clw++, setTimeout(() => cb && cb('STORAGE_KEYS_TOO_MUCH', false), 20)) : set(k, v, cb);
    }, 1);
  });
  await c.open();
  await expect.poll(() => c.evaluate(() => Object.keys(localStorage).filter(x => x.startsWith('cs:cl__ww')).length), { timeout: 30000 }).toBe(0);
  expect(await c.evaluate(() => window.__clw), 'the client list write was running').toBeGreaterThan(0);
  await expect.poll(() => (api.err || []).map(x => x.m).join('\n'), { timeout: 20000 }).toMatch(/cloud-keys keys \d+ rm 850\/850 now \d+ cl~/);
  expect(c.errs).toEqual([]);
});

// 21.12 night (owner: «cloud-save ? keys 600 … plans~364» hours after the store was cleaned to 164 keys): a plans write cut by closing the
// app leaves its chunks, and the daily check skipped plans/cl (only above 600 keys or after a failed write) and ran once a day.
// Now every start sweeps chunks of plans/cl that neither the header in the cloud nor this session calls live.
test('every start removes cut plans/cl chunks; chunks a newer header (another device) points to stay', async ({ phone, api }) => {
  test.setTimeout(90000);
  const plans = JSON.stringify([{ id: 'p1', date: '2026-12-20', name: 'A'.repeat(2500), items: [{ x: 0, s: [[40, 10]] }] }]);
  const ls = { 'cs:cl': JSON.stringify([{ n: 'Ан', at: Date.now() - 864e5 }]), tb_house: '9999-12-31', tb_gc3: '1', 'cs:plans': '@@ch:2:gA' };
  ls['cs:plans__gA_0'] = plans.slice(0, 2000); ls['cs:plans__gA_1'] = plans.slice(2000);
  for (let g = 0; g < 4; g++) for (let i = 0; i < 30; i++) ls['cs:plans__cut' + g + '_' + i] = 'x';
  for (let i = 0; i < 5; i++) ls['cs:cl__cutq_' + i] = 'x';
  const c = await phone({ first: 'Андрій', coach: true, ls });
  // another device writes plans (generation gB) after this phone read them: its chunks must stay
  await c.addInitScript(() => {
    const t = setInterval(() => {
      const CS = window.Telegram && Telegram.WebApp && Telegram.WebApp.CloudStorage; if (!CS || CS.__ref) return;
      const gk = CS.getKeys.bind(CS); CS.__ref = 1; clearInterval(t);
      CS.getKeys = cb => { if (!localStorage.getItem('cs:plans__gB_0')) { const v = localStorage.getItem('cs:plans__gA_0'), w = localStorage.getItem('cs:plans__gA_1'); localStorage.setItem('cs:plans__gB_0', v); localStorage.setItem('cs:plans__gB_1', w); localStorage.setItem('cs:plans', '@@ch:2:gB'); } gk(cb); };
    }, 1);
  });
  await c.open();
  const left = () => c.evaluate(() => Object.keys(localStorage).filter(x => /^cs:(plans|cl)__/.test(x)).sort());
  await expect.poll(left, { timeout: 30000 }).toEqual(['cs:plans__gA_0', 'cs:plans__gA_1', 'cs:plans__gB_0', 'cs:plans__gB_1']);
  expect((api.err || []).filter(x => /cloud-/.test(x.m)), 'a quiet sweep, no report').toEqual([]);
  expect(c.errs).toEqual([]);
});

// 30.12 (owner: two «cloud-save ? keys 450 rm 1/1» in a day, nothing had failed): the daily check is silent below 800 keys, above it says «cloud-keys».
for (const [n, m] of [[440, null], [850, /^cloud-keys keys 850 rm 1\/1 now \d+ /]]) {
  test(`daily check of a healthy store, ${n} keys: ${m ? '«cloud-keys»' : 'no report'}`, async ({ phone, api }) => {
    const old = new Date(Date.now() - 25 * 864e5).toISOString().slice(0, 10);
    const ls = { 'cs:cl': JSON.stringify([{ n: 'Ан', at: Date.now() - 864e5 }]), tb_gc3: '1', ['cs:eatt_' + old]: '[]' };
    for (let i = 0; i < n; i++) ls['cs:mpd_m' + i + '_0'] = '[]';
    const c = await phone({ first: 'Андрій', coach: true, ls });
    await c.open();
    await expect.poll(() => c.evaluate(k => localStorage.getItem(k), 'cs:eatt_' + old), { timeout: 20000 }).toBe(null);
    const rep = () => (api.err || []).map(x => x.m).filter(x => /^cloud-/.test(x));
    if (m) await expect.poll(() => rep().join('\n'), { timeout: 15000 }).toMatch(m);
    else await c.waitForTimeout(6000);
    expect(rep().length).toBe(m ? 1 : 0);
    expect(c.errs).toEqual([]);
  });
}

// 30.12: a write that gave up because the cloud did not answer the reading before it (no refusal, so no reason) says «no answer», not «?».
test('the cloud does not answer the reading before a write: the report says «no answer», the change stays on the phone', async ({ phone, api }) => {
  test.setTimeout(240000);
  const ls = { 'cs:cl': JSON.stringify([{ n: 'Аня', at: Date.now() - 864e5 }]), tb_house: '9999-12-31', tb_gc3: '1' };
  const c = await phone({ first: 'Марія', coach: true, ls });
  await c.addInitScript(() => {
    const t = setInterval(() => {
      const CS = window.Telegram && Telegram.WebApp && Telegram.WebApp.CloudStorage; if (!CS || CS.__na) return;
      const get = CS.getItems.bind(CS); CS.__na = 1; clearInterval(t);
      CS.getItems = (k, cb) => window.__mute && k.includes('cl') ? setTimeout(() => cb('UNKNOWN_ERROR'), 20) : get(k, cb);
    }, 1);
  });
  await c.open(); await c.waitForTimeout(5000);
  await c.evaluate(() => { window.__mute = 1; });
  await c.act('cladd'); await c.waitForTimeout(400);
  await c.locator('#cln').fill('Ілонка'); await c.act('clsave');
  await expect.poll(() => (api.err || []).map(x => x.m).join('\n'), { timeout: 180000, intervals: [3000] }).toMatch(/cloud-save no answer keys \d+/);
  expect(await c.evaluate(() => Object.keys(localStorage).some(k => /^tb_q_.*_cl$/.test(k) && localStorage.getItem(k).includes('Ілонка'))), 'waits on the phone').toBe(true);
  await c.evaluate(() => { window.__mute = 0; window.dispatchEvent(new Event('online')); });
  await expect.poll(() => c.evaluate(() => (localStorage.getItem('cs:cl') || '').includes('Ілонка')), { timeout: 60000 }).toBe(true);
  expect(c.errs).toEqual([]);
});
