// Block «Що працює · Де найважче · Кому обережно» in the open exercise card of a workout (owner 09.12).
const { test, expect } = require('../fixtures');
const H = require('../helpers');
const EX = { squat: { uk: 'Присідання зі штангою', ru: 'Присед со штангой', en: 'Barbell squat' }, bench: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' } };
const HD = { uk: ['Що працює', 'Де найважче', 'Кому обережно', 'Коліна'], ru: ['Что работает', 'Где тяжелее всего', 'Кому осторожно', 'Колени'], en: ['What works', 'Hardest point', 'Take care with', 'Knee'] };
for (const lang of ['uk', 'ru', 'en']) for (const [chip, key] of [[[], 'tb_genp'], [['knee'], 'tb_genp'], [['knee'], 'tb_gen']]) test(`exercise info ${lang} ${chip.join('') || 'none'} ${key}`, async ({ phone }) => {
  const pr = { health: chip, home: 0 };
  const p = await phone({ lang, ls: { [key]: JSON.stringify(key === 'tb_gen' ? pr : { '@me': pr }) } });
  await p.open();
  await H.makePlan(p, { name: 'E2E', ex: [{ n: EX.squat, s: [[60, 8], [60, 8]] }, { n: EX.bench, s: [[70, 8]] }] });
  await H.startPlan(p);
  await p.waitForSelector('.kbx3');
  const t = await p.evaluate(() => document.querySelector('.kbx3').innerText);
  for (const h of HD[lang].slice(0, 3)) expect(t).toContain(h);
  const hl = await p.evaluate(() => document.querySelectorAll('.kbx3 .kbh').length);
  expect(hl).toBe(chip.length ? 1 : 0);
  if (chip.length) expect(await p.evaluate(() => document.querySelector('.kbx3 .kbh').innerText)).toContain(HD[lang][3]);
  await p.click('.kbx3');
  expect(await p.evaluate(() => document.querySelector('.kbx3').classList.contains('kbo'))).toBe(true);
  const CL = { uk: 'Згорнути', ru: 'Свернуть', en: 'Collapse' };
  expect(await p.evaluate(() => document.querySelector('.kbx3 .kbcl').innerText)).toContain(CL[lang]);
  if (process.env.KBSHOT) { await p.evaluate(() => document.querySelector('.kbx3').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); await p.screenshot({ path: `${process.env.KBSHOT}/${lang}-${chip.join('') || 'none'}-open.png` }); }
  await p.click('.kbx3 .kbcl');
  expect(await p.evaluate(() => document.querySelector('.kbx3').classList.contains('kbo'))).toBe(false);
  expect(p.errs).toEqual([]);
});

// Chips with the same advice share one row (owner 10.12): squat + back/knee/heart/vein = 2 rows, not 4.
test('exercise info: same advice of several chips is one row', async ({ phone }) => {
  const p = await phone({ lang: 'uk', ls: { tb_gen: JSON.stringify({ health: ['back', 'knee', 'heart', 'vein'], home: 0 }) } });
  await p.open();
  await H.makePlan(p, { name: 'E2E', ex: [{ n: EX.squat, s: [[60, 8]] }] });
  await H.startPlan(p);
  await p.waitForSelector('.kbx3');
  const rows = await p.evaluate(() => [...document.querySelectorAll('.kbx3 .kbh')].map(e => e.innerText));
  expect(rows.length).toBe(2);
  expect(rows.join('\n')).toMatch(/Спина, грижа · Тиск, серце · Варикоз:/);
  expect(p.errs).toEqual([]);
});
