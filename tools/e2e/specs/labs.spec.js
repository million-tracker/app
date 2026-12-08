// «Аналізи»: import of a JSON file (no server needed) → review queue → «Зберегти всі» → summary, statuses,
// one chart for a marker in two units, unit switch, search, delete. data/labs.json is made-up data, not a real person.
const path = require('path');
const { test, expect, BAD } = require('../fixtures');
const FILE = path.join(__dirname, '..', 'data', 'labs.json');
const num = s => s.replace(/[\s  ]/g, '');

async function importLabs(p) {
  await p.act('tab', 'lab'); await p.act('help', 'x');
  await p.act('lbadd');
  await p.locator('#lbf').setInputFiles(FILE); await p.waitForTimeout(1200);
  expect(await p.locator('#sheetBody [data-a=lbsaveall]').count(), 'review of 2 studies').toBe(1);
  await p.act('lbsaveall'); await p.waitForTimeout(600); await p.act('close');
}

test('labs: import, summary, marker in two units, search, delete all', async ({ phone }) => {
  const p = await phone({});
  await p.open();
  await importLabs(p);
  const v = await p.txt('#view');
  expect(v).not.toMatch(BAD);
  expect(num(v), 'latest results: 7 markers').toMatch(/7показн/);
  // ferritin 42 ng/mL is inside the lab range but under 50: «мало для спорту»
  expect(num(v)).toMatch(/1малодляспорту/);
  const marks = (await p.acts('#view [data-a=lbm]')).map(x => x.x);
  expect(marks).toEqual(expect.arrayContaining(['ferritin', 'hemoglobin', 'testosterone_total']));
  // HbA1c is its own marker, not a second «Гемоглобін»
  expect(marks.filter(x => x.startsWith('hemoglobin')).length).toBe(1);

  // testosterone: 5.2 ng/mL (March) and 20.1 nmol/L (September) = one chart, March converted ×3.467
  await p.act('lbm', 'testosterone_total');
  const m = await p.txt('#sheetBody');
  expect(m).toMatch(/18,03/); expect(m).toMatch(/на бланку: 5,2 нг\/мл/);
  expect((await p.acts('#sheetBody [data-a=lbu]')).length, 'unit switch').toBeGreaterThanOrEqual(2);
  await p.act('lbu', 'testosterone_total~ng/ml');
  const m2 = await p.txt('#sheetBody');
  expect(m2).toMatch(/5,2/); expect(m2).not.toMatch(BAD);
  await p.act('close');

  // search: «соэ» (ru) finds «ШОЕ» (uk)
  await p.locator('#lbq').fill('соэ'); await p.waitForTimeout(400);
  const q = await p.txt('#lbbody');
  expect(q).toMatch(/ШОЕ/); expect(q).toMatch(/: 1/);
  await p.act('lbqx');

  // delete all: two taps
  await p.act('lbclr'); await p.act('lbclr'); await p.waitForTimeout(400);
  expect(await p.locator('#view [data-a=lbm]').count(), 'no results after «Видалити всі»').toBe(0);
  expect(p.errs).toEqual([]);
});

for (const lang of ['ru', 'en']) {
  test(`labs in ${lang}: imported results render without broken values`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await importLabs(p);
    expect(await p.txt('#view')).not.toMatch(BAD);
    for (const sec of ['sys', 'st', 'all']) { await p.act('lbsec', sec); expect(await p.txt('#view')).not.toMatch(BAD); }
    await p.act('lbm', 'ferritin');
    expect(await p.txt('#sheetBody')).not.toMatch(BAD);
    expect(p.errs).toEqual([]);
  });
}
