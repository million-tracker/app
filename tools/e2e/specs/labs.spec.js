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

// PDF text layer (09.12): two printed columns of reference groups become two «REF:» lines under the test,
// the patient's name and birth date are not sent (age instead); LH and P-LCR get their own key.
// data/labs-2col.pdf is a made-up sheet.
test('labs: PDF text layer keeps reference columns apart and hides the patient', async ({ phone }) => {
  const p = await phone({ coach: true });
  // pdf.js from the CDN like the app (every other host stays blocked); PDFJS_DIR = a local copy of pdfjs-dist@3.11.174/build where the CDN is not reachable
  await p.route('**/cdn.jsdelivr.net/**', r => process.env.PDFJS_DIR ? r.fulfill({ path: path.join(process.env.PDFJS_DIR, path.basename(new URL(r.request().url()).pathname)), contentType: 'application/javascript' }) : r.continue());
  const sent = [];
  await p.route('**/api/labs/read', r => {
    const b = JSON.parse(r.request().postData() || '{}'); sent.push(b.txt || '');
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': 'https://million-tracker.github.io' },
      body: JSON.stringify({ ok: true, d: '2026-01-05', lab: 'Тест-лаб', items: [{ n: 'Лютеїнізуючий гормон (ЛГ)', k: 'luteinizing_hormone', v: 9.9, u: 'мМО/мл', lo: 0.8, hi: 7.6 }, { n: 'P-LCR коефіцієнт великих тромбоцитів', k: 'p_lcr', v: 31, u: '%', lo: 13, hi: 43 }] }) });
  });
  await p.open();
  await p.act('cllab', 'Тест'); await p.act('lbadd');
  await p.locator('#lbf').setInputFiles(path.join(__dirname, '..', 'data', 'labs-2col.pdf')); await p.waitForTimeout(3000);
  expect(sent.length).toBe(1);
  const tx = sent[0];
  expect(tx).not.toMatch(/Тестенко|10\.03\.2000/);
  expect(tx).toMatch(/Пацієнт: • \| Вік: 25 Стать: Чол\./);
  expect(tx).toMatch(/Лютеїнізуючий гормон \(ЛГ\) сироватка крові \| 9\.9 \| мМО\/мл\nREF: Ф\.ф\.: 1,1-11,6; Л\.ф\.: < 14,7; Постменопауза: 11,3-39,8\nREF: Діти 3 день життя:0,1-2,7; Дорослі чоловіки: 0,8-7,6/);
  await p.act('lbsave'); await p.waitForTimeout(500); await p.act('close');
  const v = await p.txt('#view');
  expect(v).toMatch(/ЛГ/); expect(v).toMatch(/P-LCR \(великі тромбоцити\)/);
  expect(v).not.toMatch(/Тромбоцити/); expect(v).not.toMatch(BAD);
  expect(p.errs).toEqual([]);
});
